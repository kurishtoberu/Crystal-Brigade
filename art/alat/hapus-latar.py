"""Hapus latar polos lalu potong rapat.
Satu benda: python art/alat/hapus-latar.py masuk.jpeg keluar.png hijau|magenta|biru [tinggi_px] [bersih]
`bersih`: buang semua warna hijau, juga di tengah gambar (api, kaca). Hanya untuk benda tanpa warna hijau.
Lembar berisi 3 (sebaris), 4 (2x2), atau 6 (3x2) benda: beri nama keluaran dipisah koma, urut baris. Skala antar benda dipertahankan,
dan tinggi_px berlaku untuk benda tertinggi."""
import sys
import numpy as np
from PIL import Image, ImageFilter

src, out, key = sys.argv[1:4]
height = int(sys.argv[4]) if len(sys.argv) > 4 else 512
rgb = np.asarray(Image.open(src).convert("RGB")).astype(float)
r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
color, amount = {
    "hijau": ((0, 255, 0), g - np.maximum(r, b)),
    "magenta": ((255, 0, 255), np.minimum(r, b) - g),
    "biru": ((0, 0, 255), b - np.maximum(r, g)),
}[key]
amount = np.clip(amount / 255, 0, 1)
# Hanya piksel di dekat latar yang boleh tembus pandang, supaya warna mirip di dalam gambar aman.
near = Image.fromarray(((amount > 0.7) * 255).astype("uint8")).filter(ImageFilter.MaxFilter(9))
mix = np.where((np.asarray(near) > 0) | (sys.argv[5:6] == ["bersih"]), amount, 0)
mix = np.clip((mix - 0.04) / 0.86, 0, 1)
alpha = 1 - mix
alpha = np.where(alpha < .08, 0, alpha)  # latar yang tidak rata meninggalkan kabut tipis
clean = (rgb - mix[..., None] * np.array(color)) / np.maximum(alpha, 0.05)[..., None]
if key == "hijau":  # cahaya biru di dekat latar hijau meninggalkan pinggiran hijau
    edge = np.asarray(near.resize((near.width // 4, near.height // 4)).filter(ImageFilter.MaxFilter(15)).resize(near.size)) > 0
    clean[..., 1] = np.where(edge, np.minimum(clean[..., 1], np.maximum(clean[..., 0], clean[..., 2])), clean[..., 1])
img = Image.fromarray(np.dstack([np.clip(clean, 0, 255), alpha * 255]).astype("uint8"), "RGBA")
names = out.split(",")
grid = {1: (1, 1), 3: (1, 3), 4: (2, 2), 6: (2, 3)}.get(len(names))  # baris, kolom
if not grid:
    sys.exit("Beri 1, 3, 4, atau 6 nama keluaran.")
def bands(used, count):
    """Potong pada celah kosong terlebar, jadi benda tidak harus pas di garis kisi."""
    idx = np.flatnonzero(used)
    if not idx.size or idx[0] == 0 or idx[-1] == len(used) - 1:
        sys.exit("Gambar kosong, menyentuh tepi, atau warna latar salah.")
    gaps = np.flatnonzero(np.diff(idx) > 4)
    if len(gaps) < count - 1:
        sys.exit("Benda pada lembar tidak terpisah.")
    gaps = sorted(gaps[np.argsort(np.diff(idx)[gaps])[::-1][: count - 1]])
    cuts = [0] + [int(idx[k] + idx[k + 1]) // 2 for k in gaps] + [len(used)]
    return list(zip(cuts, cuts[1:]))


solid = np.asarray(img.getchannel("A")) > 40
parts = []
for top, bottom in bands(solid.any(axis=1), grid[0]):
    for left, right in bands(solid[top:bottom].any(axis=0), grid[1]):
        cell = img.crop((left, top, right, bottom))
        parts.append(cell.crop(cell.getchannel("A").point(lambda a: 255 if a > 40 else 0).getbbox()))
scale = height / max(p.height for p in parts)
for name, part in zip(names, parts):
    part = part.resize((round(part.width * scale), round(part.height * scale)), Image.LANCZOS)
    part.save(name, optimize=True)
    print(name, part.size)
