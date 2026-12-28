"""Memotong gambar karakter menjadi lapisan di img/karakter/ (kanvas 1024x1024, posisi sama).
Jalankan dari folder utama: python art/alat/buat-karakter.py
  baju-<nama>.png    baju tanpa kulit dan kepala
  kulit-<gender>.png kepala, lengan, tangan; -warna.png adalah masker untuk diwarnai
  rambut-<nn>.png    rambut abu-abu, diwarnai di game
  baju-<nama>-warna.png masker kulit kaki, hanya untuk baju bersandal
  senjata-<id>.png   senjata tegak, dipotong rapat
  telinga-<gender>   telinga runcing Elyra (+ -warna), digambar di atas rambut
  mekara.png         badan robot utuh; baju-mekara-<nama>.png badan utuh berzirah
  kulit-durgan, janggut (+ -warna), baju-durgan-<nama>  badan, janggut, dan baju dwarf
  baju-wanita-<nama> baju untuk badan wanita, dari art/karakter/wanita-baju-*-asli.jpeg
Semua gambar sumber harus sepose dengan badan-dasar-asli.jpeg."""
import glob
import os
import re
from collections import deque
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

S, OUT = 1024, "img/karakter/"
os.makedirs(OUT, exist_ok=True)


def key(path, size=None):
    """Hapus latar hijau atau magenta (dikenali dari pojok gambar)."""
    im = Image.open(path).convert("RGB")
    if size:
        im = im.resize((size, size), Image.LANCZOS)
    a = np.asarray(im).astype(float)
    r, g, b = a.transpose(2, 0, 1)
    green = g[4, 4] > r[4, 4]
    m = np.clip(((g - np.maximum(r, b)) if green else np.minimum(r, b) - g) / 255, 0, 1)
    near = np.asarray(Image.fromarray(((m > .7) * 255).astype("uint8")).filter(ImageFilter.MaxFilter(7))) > 0
    m = np.clip((np.where(near, m, 0) - .04) / .86, 0, 1)
    bg = np.array([0, 255, 0] if green else [255, 0, 255])
    c = np.clip((a - m[..., None] * bg) / np.maximum(1 - m, .05)[..., None], 0, 255)
    return np.dstack([c, (1 - m) * 255])


def soft(mask, grow=0, blur=.8):
    im = Image.fromarray((mask * 255).astype("uint8"))
    if grow:
        im = im.filter(ImageFilter.MaxFilter(grow * 2 + 1))
    return np.asarray(im.filter(ImageFilter.GaussianBlur(blur))) / 255.


def close(mask, n):
    im = Image.fromarray((mask * 255).astype("uint8"))
    return np.asarray(im.filter(ImageFilter.MaxFilter(n)).filter(ImageFilter.MinFilter(n))) > 0


def pieces(mask):
    """Daftar potongan yang tersambung, sebagai indeks (y, x)."""
    left, found = mask.copy(), []
    S_y, S_x = mask.shape
    for y, x in zip(*np.nonzero(mask)):
        if not left[y, x]:
            continue
        left[y, x], todo, got = False, deque([(y, x)]), []
        while todo:
            q = todo.popleft()
            got.append(q)
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                ny, nx = q[0] + dy, q[1] + dx
                if 0 <= ny < S_y and 0 <= nx < S_x and left[ny, nx]:
                    left[ny, nx] = False
                    todo.append((ny, nx))
        found.append(np.array(got).T)
    return found


def save(name, a):
    a = np.where(a[..., 3:] < 1, 0, a)  # piksel kosong tanpa warna, supaya berkas kecil
    Image.fromarray(np.clip(a, 0, 255).astype("uint8"), "RGBA").save(OUT + name + ".png", optimize=True)


def sat(a):
    return a[..., :3].max(2) - a[..., :3].min(2)


def is_skin(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return (a[..., 3] > 60) & (r > g * 1.05) & (g > b * 1.03) & (r - b > 24) & (r > 95)


base = key("art/karakter/badan-dasar-asli.jpeg", S)
head = np.zeros((S, S), bool)
head[100:262, 430:610] = True          # kepala sampai dagu, termasuk mata


def skin_area(body):
    """Area kulit pada badan: potongan kulit besar, ditambah garis tepinya."""
    area = np.zeros((S, S), bool)
    raw = is_skin(body)
    raw[560:, 330:] = False
    raw[620:] = False
    for p in pieces(close(raw, 5)):
        if len(p[0]) > 300:
            area[tuple(p)] = True
    area |= head & (body[..., 3] > 0)
    return np.asarray(Image.fromarray((area * 255).astype("uint8")).filter(ImageFilter.MaxFilter(9))) > 0


def cut_outfit(name, o, base, area):
    diff = np.abs(o[..., :3] - base[..., :3]).max(2) * (o[..., 3] / 255) + np.abs(o[..., 3] - base[..., 3])
    smooth = np.asarray(Image.fromarray(np.clip(diff, 0, 255).astype("uint8")).filter(ImageFilter.MedianFilter(5)))
    # Syal krem mirip kulit terangnya, tetapi jauh kurang jenuh.
    ivory = name.endswith("bangsa")     # pelat gading zirah bangsa sangat mirip kulit
    pale = np.abs(sat(o) - sat(base)) > (12 if ivory else 22)
    both = is_skin(o) & is_skin(base)   # bayangan di tepi lengan baju boleh berbeda lebih banyak
    hole = close(area & (smooth < np.where(both, 45 if ivory else 80, 34)) & ~pale, 5) & area
    for p in pieces(hole):             # bintik kecil di syal bukan kulit
        if len(p[0]) < 700:
            hole[tuple(p)] = False
    out = o.copy()
    out[..., 3] *= 1 - soft(hole)
    out[:225][head[:225] & (smooth[:225] < 60)] = 0  # di bawah 225 sudah masuk leher dan syal
    if ivory:         # sisa tepi kepalan yang terpisah dari zirah
        for p in pieces(out[..., 3] > 0):
            if len(p[0]) < 3000:
                out[tuple(p)] = 0
    save("baju-" + name, out)
    if name in ("jubah", "wanita-jubah"):  # hanya baju bersandal
        feet = is_skin(o) & (sat(o) > 48)
        feet[:885] = False
        light = np.clip(o[..., :3] @ [.299, .587, .114] / 212 * 255, 0, 255)
        save("baju-" + name + "-warna", np.dstack([light] * 3 + [soft(close(feet, 3)) * o[..., 3]]))

def cut_skin(name, src, area, part="kulit-"):
    layer = src.copy()
    layer[..., 3] *= soft(area | (head & (src[..., 3] > 0)), 1) if part == "kulit-" else soft(area, 0, .7)
    save(part + name, layer)
    light = np.clip(src[..., :3] @ [.299, .587, .114] / 212 * 255, 0, 255)
    tone = soft(close(is_skin(src) & (layer[..., 3] > 0), 3)) * layer[..., 3]
    save(f"{part}{name}-warna", np.dstack([light] * 3 + [tone]))

area = skin_area(base)
for f in sorted(glob.glob("art/karakter/baju-*-asli.jpeg")):
    cut_outfit(re.search(r"baju-(\w+)-", f)[1], key(f, S), base, area)
slim = key("art/karakter/badan-wanita-asli.jpeg", S)
slim_area = skin_area(slim)

# Elyra: kepala bertelinga runcing. Telinga juga jadi lapisan sendiri supaya tidak tertutup rambut.
EARS = {"pria": [(438, 169), (443, 168), (461, 175), (480, 183), (490, 187), (497, 196), (497, 226), (488, 226), (480, 220), (470, 208), (460, 197), (450, 186), (439, 173)],
        "wanita": [(426, 162), (432, 162), (460, 174), (480, 183), (490, 189), (493, 196), (491, 216), (492, 225), (483, 224), (470, 214), (455, 199), (440, 182), (427, 166)]}


def elf(gender, body):
    src = key(f"art/karakter/elyra-telinga-{gender}-asli.jpeg", S)
    im = Image.new("1", (S, S))
    ImageDraw.Draw(im).polygon(EARS[gender], fill=1)
    ear = np.asarray(im)
    cut_skin(gender, src, ear, "telinga-")
    return np.where((head | ear)[..., None], src, body), ear


man, ear = elf("pria", base)
cut_skin("pria", man, area | ear)
girl, ear = elf("wanita", slim)
cut_skin("wanita", girl, slim_area | ear)
for f in sorted(glob.glob("art/karakter/wanita-baju-*-asli.jpeg")):
    cut_outfit("wanita-" + re.search(r"baju-(\w+)-", f)[1], key(f, S), slim, slim_area)

save("mekara", key("art/karakter/mekara-pria-asli.jpeg", S))
for f in sorted(glob.glob("art/karakter/mekara-baju-*-asli.jpeg")):  # badan utuh, menggantikan mekara.png
    o = key(f, S)
    o[..., 3] = np.where(o[..., 3] < 20, 0, o[..., 3])  # kabut tipis sisa latar
    if "-bara-" in f:  # uap di atas knalpot bercampur latar hijau, dibuang
        steam = np.zeros((S, S), bool)
        steam[190:275, 300:356] = steam[190:252, 586:634] = True
        o[steam & (o[..., 1] > .72 * o[..., 0]) & ((sat(o) > 30) | (o[..., 3] < 200))] = 0
    save("baju-mekara-" + re.search(r"baju-(\w+)-", f)[1], o)
dwarf = key("art/karakter/durgan-kekar-asli.jpeg", S)
dwarf_area = skin_area(dwarf)
cut_skin("durgan", dwarf, dwarf_area)
for f in sorted(glob.glob("art/karakter/durgan-baju-*-asli.jpeg")):
    cut_outfit("durgan-" + re.search(r"baju-(\w+)-", f)[1], key(f, S), dwarf, dwarf_area)
# Janggut digambar di atas baju: bagian yang berbeda dari badan tanpa janggut, beserta cincinnya.
bearded = key("art/karakter/durgan-kekar-janggut-asli.jpeg", S)
changed = np.abs(bearded[..., :3] - dwarf[..., :3]).max(2) + np.abs(bearded[..., 3] - dwarf[..., 3]) > 26
zone = np.zeros((S, S), bool)
zone[185:470, 470:600] = True
hairy = close(zone & changed, 7)
rings = zone & changed & (sat(bearded) > 60)
rings[:290] = False
beard = max(pieces(close(hairy | rings, 5)), key=lambda p: len(p[0]))
mask = np.zeros((S, S), bool)
mask[tuple(beard)] = True
layer = bearded.copy()
layer[..., 3] *= soft(mask, 0, .7)
save("janggut", layer)
gray = np.clip(bearded[..., :3].mean(2) / 215 * 255, 0, 255)
save("janggut-warna", np.dstack([gray] * 3 + [soft(mask & ~rings, 0, .7) * bearded[..., 3]]))

# Rambut: piksel netral di tempat yang tadinya kulit, atau piksel baru di luar badan.
for f in sorted(glob.glob("art/karakter/rambut-*-asli.jpeg")):
    h = key(f, S)
    diff = np.abs(h[..., :3] - base[..., :3]).max(2) + np.abs(h[..., 3] - base[..., 3])
    was_skin = (sat(base) > 42) & (sat(h) < 38)
    seed = (h[..., 3] > 30) & (sat(h) < 42) & (was_skin | (diff > 45))
    seed[520:] = False
    seed[:, 620:] = False
    mask = np.zeros((S, S), bool)
    parts = sorted(pieces(close(seed, 3)), key=lambda p: -len(p[0]))
    for i, p in enumerate(parts):
        if i == 0 or (len(p[0]) > 250 and p[1].mean() < 520):
            mask[tuple(p)] = True
    box = mask[90:530, 180:630]        # irisan: perubahan masuk ke mask
    for p in pieces(~box):             # tutup lubang kecil, bukan wajah
        if len(p[0]) < 120:
            box[tuple(p)] = True
    mask[193:219, 528:568] = False     # mata selalu dari lapisan kulit
    gray = np.clip(h[..., :3].mean(2) / 215 * 255, 0, 255)
    save("rambut-" + re.search(r"rambut-(\d+)", f)[1], np.dstack([gray] * 3 + [soft(mask, 0, .7) * h[..., 3]]))


def weapon(a, name, height):
    solid = a[..., 3] > 40
    ys, xs = np.nonzero(solid)
    im = Image.fromarray(a.astype("uint8"), "RGBA").crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    im.resize((round(im.width * height / im.height), height), Image.LANCZOS).save(OUT + f"senjata-{name}.png", optimize=True)


sheet = key("art/karakter/senjata-1-asli.jpeg")
H, W = sheet.shape[:2]
size = {"kunai": 170, "palu": 330, "kipas": 240, "tombak": 480, "blade": 285, "scepter": 470}
for i, name in enumerate(size):
    row, col = divmod(i, 3)
    weapon(sheet[row * H // 2:(row + 1) * H // 2, col * W // 3:(col + 1) * W // 3], name, size[name])
weapon(key("art/karakter/senjata-2-asli.jpeg"), "wand", 470)

# Latar pertarungan dan minigame. mini.js memotong latar tempur memakai ukuran ini.
for name in ("tempur", "kota", "hutan", "kuil", "puncak", "gua", "lahar", "perang"):
    Image.open(f"art/latar/latar-{name}-asli.jpeg").convert("RGB").resize((1672, 941), Image.LANCZOS).save(f"img/latar/latar-{name}.jpg", quality=86, optimize=True)
