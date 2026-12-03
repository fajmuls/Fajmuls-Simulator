# Memotong sheet animasi (latar putih) menjadi atlas WebP transparan: public/aset/atlas_anim.webp + anim.json
# Pakai: python3 tools/aset/anim.py
import json, numpy as np
from PIL import Image
from scipy import ndimage as ndi
SRC = 'tools/aset/anim_sumber/'
def cells(name, rows):
    im = Image.open(SRC + name + '.webp').convert('RGB'); a = np.asarray(im)
    H, W = a.shape[:2]; ch = H // rows; cw = W // 8
    white = (a.min(2) > 236)
    out = {}
    for r in range(rows):
        for c in range(8):
            sub = a[r*ch:(r+1)*ch, c*cw:(c+1)*cw]; wm = white[r*ch:(r+1)*ch, c*cw:(c+1)*cw]
            lab, n = ndi.label(wm)
            bg = np.zeros_like(wm)
            for i in range(1, n + 1):
                m = lab == i
                if m[0, :].any() or m[-1, :].any() or m[:, 0].any() or m[:, -1].any(): bg |= m
            fg = ~bg
            lab2, n2 = ndi.label(fg)
            if n2 > 1:  # buang serpihan kecil (tepi sel tetangga)
                sizes = ndi.sum(fg, lab2, range(1, n2 + 1)); keep = np.argmax(sizes) + 1
                big = lab2 == keep
                # sertakan komponen lain yang cukup besar dan dekat (bagian tubuh terpisah)
                for i in range(1, n2 + 1):
                    if sizes[i-1] > 0.04 * sizes[keep-1]: big |= lab2 == i
                fg = big
            al = ndi.binary_erosion(fg, iterations=1)
            al = ndi.gaussian_filter(al.astype(np.float32), 0.7)
            rgba = np.dstack([sub, (np.clip(al, 0, 1) * 255).astype(np.uint8)])
            out[(r, c)] = rgba
    return out
def bbox(imgs):
    y0 = x0 = 10**6; y1 = x1 = 0
    for im in imgs:
        ys, xs = np.where(im[..., 3] > 20)
        if len(ys): y0 = min(y0, ys.min()); y1 = max(y1, ys.max()); x0 = min(x0, xs.min()); x1 = max(x1, xs.max())
    return x0, y0, x1 + 1, y1 + 1
sheets = {}  # nama grup -> {frame: rgba}
h1 = cells('hero_1', 4)
want = {'hero_idle_down': (0, 0), 'hero_idle_up': (0, 4), 'hero_idle_side': (1, 0)}
for i in range(7): want[f'hero_walk_side_{i}'] = (1, i + 1)
for i in range(8): want[f'hero_walk_up_{i}'] = (2, i); want[f'hero_walk_down_{i}'] = (3, i)
sheets['hero'] = {k: h1[v] for k, v in want.items()}
STAF = ['kasir', 'pramuniaga', 'badut', 'penjaga', 'satpam', 'perawat', 'petani', 'promotor', 'pedagang', 'saudagar', 'peramal']
for sid in STAF:
    c = cells('staf_' + sid, 3)
    g = {f'st_{sid}_idle': c[(0, 0)]}
    for i in range(7): g[f'st_{sid}_w{i}'] = c[(1, i + 1)]
    sheets['st_' + sid] = g
for k in 'abcd':
    c = cells('pelanggan_' + k, 3)
    g = {f'cu_{k}_idle': c[(0, 0)]}
    for i in range(7): g[f'cu_{k}_w{i}'] = c[(1, i + 1)]
    sheets['cu_' + k] = g
for k, src in {'va': 'vip_a', 'vb': 'vip_b', 'ka': 'kolektor_a', 'kb': 'kolektor_b', 'pa': 'pelit_a', 'pb': 'pelit_b', 'an': 'anak'}.items():
    c = cells(src, 3)
    g = {f'cu_{k}_idle': c[(0, 0)]}
    for i in range(7): g[f'cu_{k}_w{i}'] = c[(1, i + 1)]
    sheets['cu_' + k] = g
c = cells('lansia', 4)  # 2 tokoh x 2 baris; jalan 4 frame (baris kedua tiap tokoh)
for k, r in {'la': 0, 'lb': 2}.items():
    g = {f'cu_{k}_idle': c[(r, 0)]}
    for i in range(4): g[f'cu_{k}_w{i}'] = c[(r + 1, i)]
    sheets['cu_' + k] = g
c = cells('tikus', 2)  # tikus pencuri: lari 6 frame
g = {'tk_idle': c[(0, 0)]}
for i, rc in enumerate([(0, 0), (0, 1), (0, 2), (1, 0), (1, 1), (1, 2)]): g[f'tk_w{i}'] = c[rc]
sheets['tk'] = g
# pasang: tiap grup dipangkas ke kotak gabungan, disusun per baris
meta = {'frames': {}, 'scale': {}}
placed = []; MAXW = 4096
cx = cy = shelf = 0; W = 0
for name, g in sheets.items():
    box = tuple(int(v) for v in bbox(list(g.values())))
    fw, fh = box[2] - box[0], box[3] - box[1]
    bw, bh = 8 * fw, ((len(g) + 7) // 8) * fh
    if cx + bw > MAXW: cx = 0; cy += shelf; shelf = 0
    placed.append((g, box, fw, fh, cx, cy)); cx += bw; shelf = max(shelf, bh); W = max(W, cx)
y = cy + shelf
atlas = Image.new('RGBA', (W, y), (0, 0, 0, 0))
for g, box, fw, fh, x0, y0 in placed:
    for i, (n, im) in enumerate(g.items()):
        x, yy = x0 + (i % 8) * fw, y0 + (i // 8) * fh
        atlas.paste(Image.fromarray(im[box[1]:box[3], box[0]:box[2]]), (x, yy)); meta['frames'][n] = [x, yy, fw, fh]
meta['w'], meta['h'] = W, y
atlas.save('public/aset/atlas_anim.webp', quality=88, method=6)
json.dump(meta, open('public/aset/anim.json', 'w'))
print(len(meta['frames']), atlas.size)
