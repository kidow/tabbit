"""Build with Python 3 and Pillow. Run from any directory."""
import json
import re
import sys
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from PIL import Image, ImageDraw

out = Path(__file__).resolve().parent
root = out.parent / "extension"
manifest = json.loads((root / "manifest.json").read_text())
(root / "icons").mkdir(exist_ok=True)

# Match the preview's 100-unit rabbit, supersampled for small toolbar icons.
colors = dict(re.findall(r'--([a-z-]+):\s*(#[\da-fA-F]+);', (root / "colors.css").read_text()))
purple, white = colors["primary"], colors["surface"]
icon = Image.new("RGBA", (1000, 1000))
pen = ImageDraw.Draw(icon)
pen.rounded_rectangle((0, 0, 999, 999), 260, fill=purple)


def curve(a, control, b):
    points = []
    for i in range(101):
        t = i / 100
        points.append(tuple(round((1-t)**2*x + 2*t*(1-t)*y + t*t*z)
                            for x, y, z in zip(a, control, b)))
    return points


def stroke(points, width, color):
    pen.line(points, fill=color, width=width, joint="curve")
    for point in (points[0], points[-1]):
        pen.circle(point, width // 2, fill=color)


pen.polygon([
    (250, 400), *curve((310, 180), (350, 60), (440, 110)),
    *curve((440, 110), (510, 140), (480, 240)), (460, 320), (540, 320),
    *curve((520, 240), (490, 140), (560, 110)),
    *curve((560, 110), (650, 60), (690, 180)),
    *curve((750, 400), (970, 770), (630, 830)), (420, 830), (220, 910),
    *curve((230, 780), (80, 650), (250, 400))
], fill=white)
for side in (-1, 1):
    stroke([(500 + side*110, 200), (500 + side*150, 330)], 60, colors["accent"])
    x = 500 + side*150
    pen.ellipse((x-40, 490, x+40, 590), fill=purple)
stroke(curve((440, 610), (500, 690), (560, 610)), 35, purple)

for size, name in manifest["icons"].items():
    size = int(size)
    art = 96 if size == 128 else size
    img = Image.new("RGBA", (size, size))
    img.alpha_composite(icon.resize((art, art), Image.Resampling.LANCZOS), ((size-art)//2,)*2)
    img.save(root / name)
tile = Image.new("RGB", (440, 280), colors["choice-hover"])
draw = ImageDraw.Draw(tile)
for x in (-45, 485):
    for radius in range(85, 186, 25):
        draw.ellipse((x-radius,140-radius,x+radius,140+radius),outline=colors["primary-soft"],width=3)
badge = icon.resize((160,160), Image.Resampling.LANCZOS)
tile.paste(badge,(140,60),badge)
tile.save(out / "promo.png")
if "--assets-only" in sys.argv:
    sys.exit(0)
files = ["manifest.json", "index.html", "speak.html", "colors.css", "style.css", "quiz.js",
         "speak.js", "playback.js", *manifest["icons"].values()]
package = out / ("Tabbit-" + manifest["version"] + ".zip")
with ZipFile(package, "w", ZIP_DEFLATED) as archive:
    for name in files:
        archive.write(root / name, name)
with ZipFile(package) as archive:
    assert archive.testzip() is None and set(archive.namelist()) == set(files)
print(package, package.stat().st_size)
