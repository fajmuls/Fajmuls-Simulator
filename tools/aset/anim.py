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
frames = {}
h1 = cells('hero_1', 4)
want = {'hero_idle_down': (0, 0), 'hero_idle_up': (0, 4), 'hero_idle_side': (1, 0)}
for i in range(7): want[f'hero_walk_side_{i}'] = (1, i + 1)
for i in range(8): want[f'hero_walk_up_{i}'] = (2, i); want[f'hero_walk_down_{i}'] = (3, i)
box = tuple(int(v) for v in bbox([h1[v] for v in want.values()]))
print('bbox', box)
frames.update({k: h1[v][box[1]:box[3], box[0]:box[2]] for k, v in want.items()})
# pasang ke satu atlas (rak sederhana)
names = list(frames); fw = box[2] - box[0]; fh = box[3] - box[1]
cols = 8; rows = (len(names) + cols - 1) // cols
atlas = Image.new('RGBA', (cols * fw, rows * fh), (0, 0, 0, 0)); meta = {'w': cols * fw, 'h': rows * fh, 'frames': {}}
for i, n in enumerate(names):
    x, y = (i % cols) * fw, (i // cols) * fh
    atlas.paste(Image.fromarray(frames[n]), (x, y)); meta['frames'][n] = [x, y, fw, fh]
atlas.save('public/aset/atlas_anim.webp', quality=90, method=6)
json.dump(meta, open('public/aset/anim.json', 'w'))
atlas.save('/tmp/claude-0/-home-claude/d629bee7-afea-55a8-a722-3d5a308dae88/scratchpad/anim_prev.png')
print(len(names), atlas.size)
