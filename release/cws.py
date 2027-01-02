# /// script
# requires-python = ">=3.10"
# dependencies = ["google-auth-oauthlib==1.6.0", "keyring==25.7.0"]
# ///
"""Local release CLI. See release/DEPLOY.md."""
import argparse
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import time

from package_zip import package_extension

OUT = Path(__file__).resolve().parent
ROOT = OUT.parent
EXT = ROOT / "extension"
MANIFEST = EXT / "manifest.json"
LOG = ROOT / "CHANGELOG.md"
SCOPE = "https://www.googleapis.com/auth/chromewebstore"
SERVICE = "dev.kidow.tabbit.cws"
BASE = "https://chromewebstore.googleapis.com"


def require(condition, message):
    if not condition:
        raise SystemExit(message)


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT, text=True).strip()


def version():
    return json.loads(MANIFEST.read_text())["version"]


def validate():
    require(git("branch", "--show-current") == "main" and not git("status", "--porcelain"),
            "깨끗한 main 브랜치에서 실행하세요.")
    for path in EXT.glob("*.js"):
        subprocess.run(["node", "--check", path], check=True)
    subprocess.run([sys.executable, OUT / "test_cws.py"], check=True)


def prepare(bump):
    validate()
    old = version()
    major, minor, patch = map(int, old.split("."))
    new = f"{major}.{minor+1}.0" if bump == "minor" else f"{major}.{minor}.{patch+1}"
    require(not git("tag", "-l", "v"+new) and not (OUT / f"Tabbit-{new}.zip").exists(),
            "이미 존재하는 태그 또는 패키지입니다.")
    heading = "## 미배포"
    log = LOG.read_text()
    require(log.partition(heading)[2].split("\n## ")[0].strip(), "미배포 변경 이력이 비어 있습니다.")
    manifest = MANIFEST.read_text()
    marker = f'"version": "{old}"'
    require(manifest.count(marker) == 1, "manifest 버전 확인 필요")
    MANIFEST.write_text(manifest.replace(marker, f'"version": "{new}"'))
    LOG.write_text(log.replace(heading, f"{heading}\n\n## {new}", 1))
    package = package_extension(EXT, OUT)
    git("add", "--", "extension/manifest.json", "CHANGELOG.md")
    git("commit", "-m", "release: Tabbit "+new)
    git("tag", "-a", "v"+new, "-m", "Tabbit "+new)
    print(package)


def keychain():
    from keyring.backends.macOS import Keyring
    return Keyring()


def login(args):
    from google_auth_oauthlib.flow import InstalledAppFlow
    path = args.client.expanduser().resolve()
    require(not path.is_relative_to(ROOT), "OAuth JSON은 저장소 밖에 두세요.")
    client = json.loads(path.read_text()).get("installed", {})
    require(client.get("auth_uri") == "https://accounts.google.com/o/oauth2/auth"
            and client.get("token_uri") == "https://oauth2.googleapis.com/token",
            "Google 데스크톱 앱용 JSON을 확인하세요.")
    flow = InstalledAppFlow.from_client_config({"installed": client}, [SCOPE],
                                               autogenerate_code_verifier=True)
    creds = flow.run_local_server(host="127.0.0.1", port=0, timeout_seconds=240,
                                  authorization_prompt_message=None, prompt="consent",
                                  access_type="offline", success_message="Tabbit OAuth complete. You can close this tab.")
    require(creds.refresh_token, "갱신 토큰이 없습니다. 다시 로그인하세요.")
    info = json.loads(creds.to_json(strip=["token", "expiry", "id_token"]))
    store = Store(creds, args.publisher, args.item)
    print_status(store.status())
    keychain().set_password(SERVICE, "oauth", json.dumps(dict(
        publisher=args.publisher, item=args.item, credentials=info)))
    print("macOS 키체인 저장 완료")


def connect():
    from google.oauth2.credentials import Credentials
    value = keychain().get_password(SERVICE, "oauth")
    require(value, "먼저 login을 실행하세요.")
    data = json.loads(value)
    creds = Credentials.from_authorized_user_info(data["credentials"], [SCOPE])
    return Store(creds, data["publisher"], data["item"])


class Store:
    def __init__(self, creds, publisher, item):
        from google.auth.transport.requests import AuthorizedSession
        require(re.fullmatch(r"[\w-]+", publisher) and re.fullmatch("[a-p]{32}", item),
                "게시자 ID와 확장 ID를 확인하세요.")
        self.item = item
        self.path = f"/v2/publishers/{publisher}/items/{item}"
        self.session = AuthorizedSession(creds, max_refresh_attempts=0)

    def call(self, action, **kwargs):
        url = BASE + ("/upload" if action == "upload" else "") + self.path + ":" + action
        response = self.session.request("GET" if action == "fetchStatus" else "POST",
                                        url, timeout=(10, 90), allow_redirects=False, **kwargs)
        require(200 <= response.status_code < 300,
                f"{action} HTTP {response.status_code}. 스토어 대시보드에서 권한과 제출 상태를 확인하세요.")
        return response.json()

    def status(self):
        result = self.call("fetchStatus")
        require(result.get("itemId") == self.item, "스토어 항목 ID가 일치하지 않습니다.")
        return result


def print_status(status):
    for key in ("publishedItemRevisionStatus", "submittedItemRevisionStatus", "lastAsyncUploadState"):
        print(key, status.get(key, "-"))


def check_status(status, target):
    require(not status.get("warned") and not status.get("takenDown"),
            "스토어 정책 경고 또는 게시 중단 상태를 확인하세요.")
    require(status.get("submittedItemRevisionStatus", {}).get("state") in
            (None, "REJECTED", "CANCELLED"), "기존 제출 상태를 확인하세요.")
    require(status.get("lastAsyncUploadState") not in ("IN_PROGRESS", "UPLOAD_IN_PROGRESS"),
            "이전 업로드가 처리 중입니다.")
    for channel in status.get("publishedItemRevisionStatus", {}).get("distributionChannels", []):
        def parts(v):
            return tuple(map(int, v.split("."))) + (0,) * (4 - len(v.split(".")))
        require(parts(target) > parts(channel["crxVersion"]), "게시된 버전보다 높은 버전이 필요합니다.")


def submit(store, package, target):
    check_status(store.status(), target)
    result = store.call("upload", data=package.read_bytes(), headers={"Content-Type": "application/zip"})
    state = result.get("uploadState")
    if state in ("IN_PROGRESS", "UPLOAD_IN_PROGRESS"):
        for _ in range(30):
            time.sleep(4)
            state = store.status().get("lastAsyncUploadState")
            if state in ("SUCCEEDED", "FAILED"):
                break
    else:
        require(result.get("crxVersion") == target, "업로드한 버전을 확인할 수 없습니다.")
    require(state == "SUCCEEDED", "업로드 완료 미확인. 자동 제출을 중단했습니다.")
    check_status(store.status(), target)
    result = store.call("publish", json={"publishType": "DEFAULT_PUBLISH",
                                        "skipReview": False, "blockOnWarnings": True})
    print("심사 제출 응답", result.get("state"))
    require(result.get("state") in ("PENDING_REVIEW", "PUBLISHED", "PUBLISHED_TO_TESTERS"),
            "제출 상태를 확인하세요.")
    print_status(store.status())


def deploy(target):
    validate()
    tag = "v" + target
    require(target == version() and git("cat-file", "-t", tag) == "tag"
            and git("rev-parse", tag+"^{}") == git("rev-parse", "HEAD"),
            "현재 HEAD와 일치하는 배포 태그가 필요합니다.")
    package = package_extension(EXT, OUT)
    store = connect()
    print("대상", store.path, target, flush=True)
    check_status(store.status(), target)
    git("push", "--atomic", "origin", "main", "refs/tags/"+tag)
    submit(store, package, target)


def main():
    os.chdir(ROOT)
    parser = argparse.ArgumentParser()
    commands = parser.add_subparsers(dest="command", required=True)
    auth = commands.add_parser("login")
    auth.add_argument("--client", type=Path, required=True)
    auth.add_argument("--publisher", required=True)
    auth.add_argument("--item", required=True)
    commands.add_parser("status")
    commands.add_parser("logout")
    commands.add_parser("prepare").add_argument("bump", choices=["patch", "minor"])
    commands.add_parser("deploy").add_argument("version")
    args = parser.parse_args()
    if args.command == "login":
        login(args)
    elif args.command == "logout":
        keychain().delete_password(SERVICE, "oauth")
    elif args.command == "status":
        store = connect()
        print(store.path)
        print_status(store.status())
    elif args.command == "prepare":
        prepare(args.bump)
    elif args.command == "deploy":
        deploy(args.version)


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        # OAuth exceptions may include tokens or callback URLs.
        sys.exit(f"{type(error).__name__}: 인증, 네트워크 또는 배포 상태를 확인하세요. 재제출 전 status를 실행하세요.")
