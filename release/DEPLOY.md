# Tabbit 스토어 배포

macOS에서 Git, Node.js, uv를 사용한다. 아래 명령은 저장소 루트에서 실행한다.
로그인과 상태 조회는 스토어에 변경을 가하지 않는다.

## 최초 로그인

1. [Google Cloud](https://console.cloud.google.com/apis/library/chromewebstore.googleapis.com)에서 Chrome Web Store API를 사용 설정한다.
2. [Google Auth Platform](https://console.cloud.google.com/auth/clients)에서 OAuth 동의 화면과 데스크톱 앱 클라이언트를 구성한다. 테스트 중이면 스토어 게시자 계정을 테스트 사용자로 추가한다. 요청 범위는 `https://www.googleapis.com/auth/chromewebstore`다.
3. 클라이언트 JSON은 저장소 밖에 보관한다. [개발자 대시보드](https://chrome.google.com/webstore/devconsole)의 게시자 설정과 Tabbit 항목에서 두 ID를 확인한다.
4. 아래 자리표시자를 실제 값으로 바꿔 실행하고 브라우저에서 게시자 계정으로 동의한다.

```sh
uv run release/cws.py login --client "$HOME/Downloads/client_secret.json" --publisher PUBLISHER_ID --item EXTENSION_ID
uv run release/cws.py status
```

로그인에 성공하고 항목 ID가 확인되면 갱신 자격 증명과 대상 ID를 macOS 키체인에 저장한다.
인증이 만료되거나 철회되면 다시 로그인한다. `uv run release/cws.py logout`은 로컬 항목만 삭제한다.
Google 계정의 연결 권한은 별도로 철회할 수 있다. 인증 코드와 JSON 내용은 공유하지 않는다.

## 릴리스 준비

변경 기능을 직접 검증하고 미배포 이력과 코드를 커밋한다. 아이콘을 바꾼 경우 커밋 전에
`python3 release/build.py --assets-only`로 Pillow 기반 이미지를 갱신한다.
다음 명령은 깨끗한 main에서 문법 검사와 모의 테스트를 실행하고 버전과 변경 이력을 갱신한다.
커밋된 확장 파일로 ZIP을 검증하고 로컬 배포 커밋과 주석 태그를 만든다.

```sh
uv run release/cws.py prepare patch
```

기능 추가 시 patch 대신 minor를 사용한다. 이미 준비된 버전은 다시 올리지 않는다.

## 원격 푸시 및 심사 제출

사용자가 푸시와 제출을 요청한 경우에만 아래 VERSION을 준비한 숫자 버전으로 바꿔 실행한다.

```sh
uv run release/cws.py status
uv run release/cws.py deploy VERSION
uv run release/cws.py status
```

대상 ID와 스토어 초안 상태를 먼저 확인한다. 업로드는 기존 초안을 교체할 수 있다.
배포 중 대시보드에서 같은 항목을 수정하지 않는다. main과 해당 태그를 원자적으로 푸시한 뒤 ZIP을 업로드한다.
심사를 생략하지 않고 승인 즉시 게시한다. 스토어 설명과 홍보 이미지는 대시보드에서 별도로 관리한다.

업로드나 심사 요청이 실패해도 푸시된 태그는 유지된다. 응답이 끊기면 상태와 대시보드를 먼저 확인한다.
이미 업로드된 초안은 대시보드에서 검토 후 제출한다. 심사 중이거나 게시된 버전을 재제출하지 않는다.

[API 사용 안내](https://developer.chrome.com/docs/webstore/using-api) · [게시 옵션](https://developer.chrome.com/docs/webstore/api/reference/rest/v2/publishers.items/publish)
