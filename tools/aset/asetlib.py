import json, re, numpy as np
from PIL import Image
from scipy import ndimage as ndi

def label_sprites(al, dil):
    m = al > 10
    d = ndi.binary_dilation(m, iterations=dil) if dil else m
    lab, n = ndi.label(d, structure=np.ones((3,3)))
    lab = np.where(m, lab, 0)  # only real pixels carry label
    return lab, n

def comp_boxes(lab, n):
    sl = ndi.find_objects(lab)
    out = {}
    for i, s in enumerate(sl, 1):
        if s is None: continue
        ys, xs = s
        area = int((lab[s] == i).sum())
        out[i] = (xs.start, ys.start, xs.stop, ys.stop, area)
    return out

def bbox_dist(a, b):
    dx = max(b[0]-a[2], a[0]-b[2], 0); dy = max(b[1]-a[3], a[1]-b[3], 0)
    return (dx*dx+dy*dy) ** 0.5

def pack(sprites, width=2048, gap=3):
    """sprites: {name: RGBA Image}. Shelf-pack, tallest first. Returns (atlas, frames)."""
    items = sorted(sprites.items(), key=lambda kv: (-kv[1].height, kv[0]))
    x = y = shelf = 0; pos = {}
    for name, im in items:
        w, h = im.size
        if x + w + gap > width: x = 0; y += shelf + gap; shelf = 0
        pos[name] = (x, y); x += w + gap; shelf = max(shelf, h)
    H = y + shelf
    at = Image.new('RGBA', (width, max(H, 8)), (0, 0, 0, 0))
    fr = {}
    for name, im in sprites.items():
        px, py = pos[name]; at.paste(im, (px, py)); fr[name] = [px, py, im.width, im.height]
    # keep original name order
    return at, {n: fr[n] for n in sprites}
