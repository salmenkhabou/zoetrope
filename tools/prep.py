"""prep.py <capture.png> <id>: make the wall, HD and full-page textures from a 1280-wide full-page capture.

assets/screens/<id>.jpg     640 wide, top 2560px of the page  (wall screens)
assets/screens-hd/<id>.jpg  1024 wide, same crop               (the screen that comes off the wall)
assets/full/<id>.jpg        1024 wide, up to 7000px of the page ("Step inside")
"""
import os
import sys

from PIL import Image

src, pid = sys.argv[1], sys.argv[2]
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets")
for d in ("screens", "screens-hd", "full"):
    os.makedirs(os.path.join(root, d), exist_ok=True)
im = Image.open(src).convert("RGB")
w, h = im.size
top = im.crop((0, 0, w, min(h, 2560)))
top.resize((640, round(640 * top.height / w)), Image.LANCZOS).save(f"{root}/screens/{pid}.jpg", quality=76, progressive=True)
top.resize((1024, round(1024 * top.height / w)), Image.LANCZOS).save(f"{root}/screens-hd/{pid}.jpg", quality=80, progressive=True)
full = im.crop((0, 0, w, min(h, 7000)))
full.resize((1024, round(1024 * full.height / w)), Image.LANCZOS).save(f"{root}/full/{pid}.jpg", quality=70, progressive=True)
print(pid, w, h)
