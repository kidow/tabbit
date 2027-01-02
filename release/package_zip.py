import json
from zipfile import ZIP_DEFLATED, ZipFile


def package_extension(root, out):
    manifest = json.loads((root / "manifest.json").read_text())
    files = ["manifest.json", "index.html", "speak.html", "style.css", "colors.css",
             "i18n.js", "locales/en.js", "locales/ko.js",
             "_locales/en/messages.json", "_locales/ko/messages.json",
             "learning.js", "curriculum.js", "korean.js", "japanese.js", "kana.js", "kana.css", "course.js", "spanish.js", "spanish.css", "german.js", "progress.js",
             "quiz.js", "speak.js", "playback.js", "ui.js", "tips.js", *manifest["icons"].values()]
    package = out / ("Tabbit-" + manifest["version"] + ".zip")
    if not package.exists():
        with ZipFile(package, "x", ZIP_DEFLATED) as archive:
            for name in files:
                archive.write(root / name, name)
    with ZipFile(package) as archive:
        if (archive.testzip() or sorted(archive.namelist()) != sorted(files)
                or any(archive.read(n) != (root / n).read_bytes() for n in files)):
            raise ValueError("기존 ZIP과 소스가 다릅니다. 버전을 확인하세요.")
    return package
