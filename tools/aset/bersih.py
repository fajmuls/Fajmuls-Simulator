# Hapus serpihan kecil yang menempel di tepi bingkai (sisa objek tetangga) langsung di berkas atlas.
import json, sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
D = sys.argv[1]; apply = len(sys.argv) > 2
a = json.load(open(D + '/atlas.json'))
total = 0
for k, v in a.items():
    if k in ('lanjut',): continue
    im = Image.open(f"{D}/{v['file']}").convert('RGBA'); arr = np.array(im); ch = False
    for n, (x, y, w, h) in v['frames'].items():
        sub = arr[y:y+h, x:x+w]; al = sub[..., 3] > 8
        m = ndi.binary_dilation(al, iterations=2)
        lab, c = ndi.label(m, structure=np.ones((3, 3)))
        if c < 2: continue
        areas = ndi.sum(al, lab, range(1, c + 1)); big = areas.max()
        for i in range(1, c + 1):
            if areas[i-1] >= 0.025 * big: continue
            ys, xs = np.where((lab == i) & al)
            if not len(ys): continue
            touch = xs.min() <= 1 or ys.min() <= 1 or xs.max() >= w - 2 or ys.max() >= h - 2
            bw, bh = xs.max() - xs.min() + 1, ys.max() - ys.min() + 1
            thin = min(bw, bh) <= 14 and max(bw, bh) >= 3 * min(bw, bh)
            if touch and thin:
                print(k, n, 'serpihan', int(areas[i-1]), (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())), 'frame', w, h)
                total += 1
                if apply:
                    sub[..., 3] = np.where((lab == i), 0, sub[..., 3]); ch = True
    if apply and ch: Image.fromarray(arr, 'RGBA').save(f"{D}/{v['file']}", 'WEBP', quality=92, method=6)
print('total', total)
