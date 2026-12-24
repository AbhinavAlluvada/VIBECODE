"""Normalise chosen character cut-outs into the final 1000x1500 WebP set.

Source cut-outs were collected during production into public/assets/candidates
(not shipped). Run from the project root:  python scripts/process-characters.py
"""

from pathlib import Path
from PIL import Image

SRC = Path('public/assets/candidates')
OUT = Path('public/assets/characters')
OUT.mkdir(parents=True, exist_ok=True)

PICKS = {
    'marin': 'marin-2.png',
    'yor': 'yor-1.png',
    'rem': 'rem2-3.webp',
    'mai': 'mai-2.png',
    'zero-two': 'zero-official-stand.png',
    'asuna': 'asuna2-3.webp',
    'mitsuri': 'mitsuri-1.png',
    'rias': 'rias-1.webp',
}

CANVAS_W, CANVAS_H = 1000, 1500
PAD_TOP, PAD_BOTTOM, PAD_X = 28, 22, 28

for slug, filename in PICKS.items():
    im = Image.open(SRC / filename).convert('RGBA')
    # Trim fringe alpha
    alpha = im.getchannel('A').point(lambda v: 255 if v > 18 else 0)
    bbox = alpha.getbbox()
    if bbox:
        im = im.crop(bbox)
    max_w = CANVAS_W - PAD_X * 2
    max_h = CANVAS_H - PAD_TOP - PAD_BOTTOM
    scale = min(max_w / im.width, max_h / im.height)
    new_w, new_h = max(1, round(im.width * scale)), max(1, round(im.height * scale))
    # For small sources, upscale in two gentle passes to keep edges smooth
    if scale > 1.5:
        mid = im.resize((round(im.width * (scale ** 0.5)), round(im.height * (scale ** 0.5))), Image.LANCZOS)
        resized = mid.resize((new_w, new_h), Image.LANCZOS)
    else:
        resized = im.resize((new_w, new_h), Image.LANCZOS)
    canvas = Image.new('RGBA', (CANVAS_W, CANVAS_H), (0, 0, 0, 0))
    x = (CANVAS_W - new_w) // 2
    y = CANVAS_H - PAD_BOTTOM - new_h
    canvas.alpha_composite(resized, (x, y))
    out = OUT / f'{slug}.webp'
    canvas.save(out, 'WEBP', quality=92, method=6)
    print(f'{slug:8s} <- {filename:26s} bbox={bbox} content={new_w}x{new_h} file={out.stat().st_size // 1024}KB')
