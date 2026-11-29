import json, re, sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
from asetlib import pack, bbox_dist, comp_boxes

def split_atlas(arr, fr, thr=96, reach=10, attach=70):
    al = arr[..., 3]
    core = al > thr
    lab, n = ndi.label(core, structure=np.ones((3, 3)))
    boxes = comp_boxes(lab, n)
    areas = sorted(b[4] for b in boxes.values())
    big = max(120, 0.04 * float(np.median(areas[len(areas)//2:])))
    def overlap_owner(i):
        x0,y0,x1,y1,_ = boxes[i]; m = (lab[y0:y1, x0:x1] == i); best=None; bv=0
        for nm,(x,y,w,h) in fr.items():
            ix0=max(x,x0); iy0=max(y,y0); ix1=min(x+w,x1); iy1=min(y+h,y1)
            if ix1<=ix0 or iy1<=iy0: continue
            c = int(m[iy0-y0:iy1-y0, ix0-x0:ix1-x0].sum())
            if c > bv: bv=c; best=nm
        return best
    owner = {i: overlap_owner(i) for i in boxes}
    large = [i for i in boxes if boxes[i][4] >= big]
    for i in boxes:
        if boxes[i][4] < big and large:
            j = min(large, key=lambda l: bbox_dist(boxes[i], boxes[l]))
            if bbox_dist(boxes[i], boxes[j]) < attach and (owner[i] is None or owner[i] == owner[j]): owner[i] = owner[j]
            else: owner[i] = None
    dist, (iy, ix) = ndi.distance_transform_edt(lab == 0, return_indices=True)
    near = lab[iy, ix]
    near = np.where((dist <= reach) & (al > 0), near, 0)
    return lab, near, boxes, owner, big

def extract(arr, near, boxes, owner, names):
    sprites = {}; empty = []
    ids_by = {nm: [] for nm in names}
    for i, nm in owner.items():
        if nm in ids_by: ids_by[nm].append(i)
    for nm in names:
        ids = ids_by[nm]
        if not ids: empty.append(nm); continue
        mask = np.isin(near, ids)
        ys, xs = np.where(mask)
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        sub = arr[y0:y1, x0:x1].copy(); sub[..., 3] = np.where(mask[y0:y1, x0:x1], sub[..., 3], 0)
        sprites[nm] = Image.fromarray(sub, 'RGBA')
    return sprites, empty

if __name__ == '__main__':
    a = json.load(open('old/aset/atlas.json'))
    rep = {}
    for k in ['ui','skin','dagang','orang','efek','fitur','tempat']:
        v = a[k]; im = Image.open('old/aset/' + v['file']).convert('RGBA'); arr = np.array(im)
        lab, near, boxes, owner, big = split_atlas(arr, v['frames'])
        sprites, empty = extract(arr, near, boxes, owner, list(v['frames']))
        for nm in empty:
            x,y,w,h = v['frames'][nm]; sprites[nm] = im.crop((x,y,x+w,y+h))
        sprites = {nm: sprites[nm] for nm in v['frames']}
        fam = {}
        for nm in sprites:
            m = re.match(r'^(.*)_(\d+)$', nm)
            if m: fam.setdefault(m.group(1), []).append(nm)
        for f, names in fam.items():
            if len(names) < 2: continue
            W = max(sprites[n_].width for n_ in names); H = max(sprites[n_].height for n_ in names)
            for n_ in names:
                c = Image.new('RGBA', (W, H), (0,0,0,0)); s = sprites[n_]; c.paste(s, ((W-s.width)//2, H-s.height)); sprites[n_] = c
        at, frames = pack(sprites, 2048)
        at.save(f'new/aset/{v["file"]}', 'WEBP', quality=92, method=6)
        rep[k] = {'file': v['file'], 'w': at.width, 'h': at.height, 'frames': frames}
        print(k, 'frames', len(v['frames']), 'cores', len(boxes), 'empty', empty, at.size)
    json.dump(rep, open('new/rebuilt.json', 'w'))
