"""Build with Python 3 and Pillow. Run from any directory."""
import json
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from PIL import Image, ImageDraw

out = Path(__file__).resolve().parent
root = out.parent / "extension"
manifest = json.loads((root / "manifest.json").read_text())
(root / "icons").mkdir(exist_ok=True)

# A white speech bubble with rabbit ears and a purple smile.
purple = "#6044c8"
icon = Image.new("RGBA", (512, 512))
pen = ImageDraw.Draw(icon)
pen.rounded_rectangle((0, 0, 511, 511), 132, fill=purple)
for x, tilt in [(126, -18), (280, 18)]:
    ear = Image.new("RGBA", (106, 224))
    ImageDraw.Draw(ear).rounded_rectangle((0, 0, 105, 223), 53, fill="white")
    icon.alpha_composite(ear.rotate(tilt, expand=True), (x-31, 39))
pen.rounded_rectangle((83, 185, 429, 413), 112, fill="white")
pen.polygon([(133, 344), (119, 450), (241, 390)], fill="white")
for x in (187, 325):
    pen.ellipse((x-18, 263, x+18, 309), fill=purple)
pen.arc((215, 277, 297, 350), 15, 165, fill=purple, width=17)
for size, name in manifest["icons"].items():
    size = int(size)
    art = 96 if size == 128 else size
    img = Image.new("RGBA", (size, size))
    img.alpha_composite(icon.resize((art, art), Image.Resampling.LANCZOS), ((size-art)//2,)*2)
    img.save(root / name)
tile = Image.new("RGB", (440, 280), "#f4efff")
draw = ImageDraw.Draw(tile)
for x in (-45, 485):
    for radius in range(85, 186, 25):
        draw.ellipse((x-radius,140-radius,x+radius,140+radius),outline="#dcd0ff",width=3)
badge = icon.resize((160,160), Image.Resampling.LANCZOS)
tile.paste(badge,(140,60),badge)
tile.save(out / "promo.png")
files = ["manifest.json", "index.html", "speak.html", "style.css", "quiz.js",
         "speak.js", "playback.js", *manifest["icons"].values()]
package = out / ("Tabbit-" + manifest["version"] + ".zip")
with ZipFile(package, "w", ZIP_DEFLATED) as archive:
    for name in files:
        archive.write(root / name, name)
with ZipFile(package) as archive:
    assert archive.testzip() is None and set(archive.namelist()) == set(files)
print(package, package.stat().st_size)
