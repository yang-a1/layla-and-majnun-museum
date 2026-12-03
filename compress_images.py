"""Convert every PNG in assets/ to a smaller WebP (max 1920px wide).

Run from the project folder:  python compress_images.py
Re-run it whenever you replace a PNG.
"""
from pathlib import Path
from PIL import Image

MAX_WIDTH = 1920
QUALITY = 82

for png in sorted(Path("assets").glob("*.png")):
    im = Image.open(png).convert("RGB")
    if im.width > MAX_WIDTH:
        im = im.resize((MAX_WIDTH, round(im.height * MAX_WIDTH / im.width)), Image.LANCZOS)
    out = png.with_suffix(".webp")
    im.save(out, "WEBP", quality=QUALITY, method=6)
    print(f"{png.name}: {png.stat().st_size/1e6:.1f} MB  ->  {out.name}: {out.stat().st_size/1e6:.2f} MB")
