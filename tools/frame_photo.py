"""Put a photo inside the same camera-viewfinder frame the videos use.

Usage:  python3 tools/frame_photo.py <photo.jpg> <output.jpg> [crop]
  crop: 0 = keep the top of the photo, 1 = keep the bottom, 0.5 = middle (default)
Needs Pillow:  pip3 install pillow
"""
import os, sys
from PIL import Image, ImageDraw
src, out = sys.argv[1], sys.argv[2]
yoff = float(sys.argv[3]) if len(sys.argv) > 3 else 0.5
ref = os.path.join(os.path.dirname(os.path.abspath(__file__)), "viewfinder-bar.png")
W, H = 1280, 720
BG = (17, 17, 17)
L, T, R, B, RAD = 57, 17, 1223, 621, 14          # picture area in the viewfinder
canvas = Image.new("RGB", (W, H), BG)
# bottom settings bar (battery, shutter, aperture, ISO) copied from a real clip frame
refim = Image.open(ref).convert("RGB")
canvas.paste(refim, (0, H - refim.height))
# photo, scaled to cover the picture area; yoff = 0..1 picks which part of the height to keep
pw, ph = R - L, B - T
photo = Image.open(src).convert("RGB")
s = max(pw / photo.width, ph / photo.height)
photo = photo.resize((round(photo.width * s), round(photo.height * s)), Image.LANCZOS)
top = round((photo.height - ph) * yoff); left = (photo.width - pw) // 2
photo = photo.crop((left, top, left + pw, top + ph))
mask = Image.new("L", (pw, ph), 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, pw - 1, ph - 1), RAD, fill=255)
canvas.paste(photo, (L, T), mask)
# viewfinder brackets
d = ImageDraw.Draw(canvas); C = (12, 14, 16); th = 4
def corner(x, y, dx, dy, arm):
    d.rectangle((min(x, x + dx * arm), y, max(x, x + dx * arm), y + dy * th) if dy > 0 else (min(x, x + dx * arm), y + dy * th, max(x, x + dx * arm), y), fill=C)
    d.rectangle((x, min(y, y + dy * arm), x + dx * th, max(y, y + dy * arm)) if dx > 0 else (x + dx * th, min(y, y + dy * arm), x, max(y, y + dy * arm)), fill=C)
cy = (T + B) // 2
for (x0, y0, x1, y1, arm) in [(89, cy - 269, 1192, cy + 269, 59), (397, cy - 130, 884, cy + 130, 28)]:
    corner(x0, y0, 1, 1, arm); corner(x1, y0, -1, 1, arm); corner(x0, y1, 1, -1, arm); corner(x1, y1, -1, -1, arm)
canvas.save(out, quality=90)
print(out, canvas.size)
