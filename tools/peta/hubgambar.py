# Membuat gambar Peta Utama (hub) dari peta_utama_v1: lantai kayu depan toko diganti rumput dan jalan tanah.
# Pakai: python3 tools/peta/hubgambar.py  -> public/aset/peta_hub.webp (1400x1000)
import numpy as np, colorsys
from PIL import Image, ImageFilter, ImageDraw
src = Image.open('tools/aset/anim_sumber/peta_utama_v1.webp').convert('RGB')
W, H = src.size
a = np.asarray(src).astype(np.float32) / 255
hsv = np.zeros_like(a)
mx = a.max(2); mn = a.min(2); d = mx - mn + 1e-6
r, g, b = a[..., 0], a[..., 1], a[..., 2]
hh = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) / 6
ss = d / (mx + 1e-6)
grass = (hh > 0.17) & (hh < 0.36) & (ss > 0.4) & (mx > 0.4)
dirt = (hh > 0.08) & (hh < 0.13) & (ss > 0.30) & (ss < 0.6) & (mx > 0.7)
BOX = (490, 688, 1000, 982)  # area lantai kayu (gambar)
def tile_from(mask, size, avoid):
    best = None
    ii = mask.astype(np.float32).cumsum(0).cumsum(1)
    ii = np.pad(ii, ((1, 0), (1, 0)))
    gs = a.mean(2)
    for y in range(0, H - size, 6):
        for x in range(0, W - size, 6):
            if x < avoid[2] and x + size > avoid[0] and y < avoid[3] and y + size > avoid[1]: continue
            s = ii[y + size, x + size] - ii[y, x + size] - ii[y + size, x] + ii[y, x]
            if s < size * size * 0.85: continue
            v = gs[y:y + size, x:x + size].std()
            if best is None or v < best[0]: best = (v, x, y)
    return src.crop((best[1], best[2], best[1] + size, best[2] + size)), best
gt, gb = tile_from(grass, 56, (480, 640, 1010, 1000))
dt, db = tile_from(dirt, 32, (480, 640, 1010, 1000))
print('rumput', gb, 'tanah', db)
def mirror_tile(t):
    w, h = t.size
    o = Image.new('RGB', (w * 2, h * 2))
    o.paste(t, (0, 0)); o.paste(t.transpose(Image.FLIP_LEFT_RIGHT), (w, 0))
    o.paste(t.transpose(Image.FLIP_TOP_BOTTOM), (0, h)); o.paste(t.transpose(Image.ROTATE_180), (w, h))
    return o
def fill(tile, box):
    t = mirror_tile(tile); out = Image.new('RGB', (box[2] - box[0], box[3] - box[1]))
    for y in range(0, out.height, t.height):
        for x in range(0, out.width, t.width): out.paste(t, (x, y))
    return out
out = src.copy()
x0, y0, x1, y1 = BOX
patch = fill(gt, BOX)
# jalan tanah dari pintu ke bawah
mask = Image.new('L', (W, H), 0)
dm = ImageDraw.Draw(mask)
dm.rounded_rectangle((700, 684, 790, H + 30), 30, fill=255)
dm.ellipse((660, 676, 830, 720), fill=255)
mask_r = mask.crop(BOX)
dirt_patch = fill(dt, BOX)
edge = mask_r.filter(ImageFilter.MaxFilter(9)); edge_ring = np.asarray(edge).astype(np.float32) / 255 - np.asarray(mask_r).astype(np.float32) / 255
pa = np.asarray(patch).astype(np.float32); da = np.asarray(dirt_patch).astype(np.float32)
m = (np.asarray(mask_r.filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32) / 255)[..., None]
pa = pa * (1 - m) + da * m
ring = np.clip(edge_ring, 0, 1)[..., None]
pa = pa * (1 - ring * 0.8) + np.array([178, 128, 58], np.float32) * ring * 0.8
patch = Image.fromarray(pa.clip(0, 255).astype(np.uint8))
# tepi patch dilunakkan (feather) supaya menyatu dengan pohon di sekitarnya
fm = Image.new('L', (x1 - x0, y1 - y0), 0)
ImageDraw.Draw(fm).rounded_rectangle((10, 6, x1 - x0 - 10, y1 - y0 - 4), 18, fill=255)
fm = fm.filter(ImageFilter.GaussianBlur(7))
out.paste(patch, (x0, y0), fm)
# semak penghias supaya tidak polos: salin semak dari sisi kiri bawah dan kanan bawah gambar
def bush(box, at):
    c = src.crop(box)
    mk = Image.new('L', c.size, 0); ImageDraw.Draw(mk).ellipse((2, 2, c.width - 2, c.height - 2), fill=255)
    out.paste(c, at, mk.filter(ImageFilter.GaussianBlur(3)))
bush((1020, 770, 1100, 840), (905, 705))
bush((1020, 770, 1100, 840), (900, 870))
out = out.resize((1400, 1000), Image.LANCZOS)
out.save('public/aset/peta_hub.webp', quality=92, method=6)
out.save('/tmp/claude-0/-home-claude/d629bee7-afea-55a8-a722-3d5a308dae88/scratchpad/hub_preview.png')
