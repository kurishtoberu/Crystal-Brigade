"""Membuat img/hero-kulit.png: masker kulit tangan pada hero-sprites.png.
Browser melarang getImageData saat game dibuka lewat file://, jadi masker dibuat di sini.
Jalankan ulang dari folder utama bila hero-sprites.png diganti: python art/buat-masker-kulit.py"""
import numpy as np
from PIL import Image, ImageDraw

CLIPS = [  # sama dengan regions.heroes di sprite-art.js
    [(0, 0), (523, 0), (523, 278), (506, 300), (506, 1024), (0, 1024)],
    [(523, 0), (1010, 0), (1010, 1024), (506, 1024), (506, 300), (523, 278)],
    [(1009, 0), (1536, 0), (1536, 1024), (1009, 1024)],
]
CENTERS = [278, 771, 1269]
RECTS = [(34, 489, 82, 77), (122, 406, 51, 53), (372, 251, 49, 62), (439, 184, 80, 98)]

im = np.asarray(Image.open("hero-sprites.png").convert("RGBA")).astype(float)
h, w = im.shape[:2]
area = np.zeros((h, w), bool)
for clip, cx in zip(CLIPS, CENTERS):
    region = Image.new("1", (w, h))
    ImageDraw.Draw(region).polygon(clip, fill=1)
    hands = np.zeros((h, w), bool)
    for x, y, rw, rh in RECTS:
        x += cx - CENTERS[0]
        hands[y:y + rh, max(0, x):x + rw] = True
    area |= hands & np.asarray(region)
R, G, B, A = im.transpose(2, 0, 1)
skin = area & (A > 15) & (R > G * 1.08) & (G > B * 1.07) & (R - B > 18) & (R > 65)
light = np.clip((R * .299 + G * .587 + B * .114) / 190 * 255, 0, 255)
out = np.dstack([light, light, light, np.full((h, w), 255)]) * skin[..., None]
Image.fromarray(out.astype("uint8"), "RGBA").save("img/hero-kulit.png", optimize=True)
print("piksel kulit:", int(skin.sum()))
