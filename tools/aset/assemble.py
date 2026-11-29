import json, pickle, shutil, os, glob
from PIL import Image
from asetlib import pack
import numpy as np
old = json.load(open('old/aset/atlas.json'))
reb = json.load(open('new/rebuilt.json'))
out = {k: dict(v) for k, v in old.items()}
for k, v in reb.items(): out[k] = v
sp = pickle.load(open('new/sprites.pkl', 'rb'))
for k, d in sp.items():
    sprites = {n: Image.frombytes('RGBA', size, b) for n, (b, size) in d.items()}
    at, fr = pack(sprites, 2048)
    f = f'atlas_{k}.webp'; at.save(f'new/aset/{f}', 'WEBP', quality=92, method=6)
    out[k] = {'file': f, 'w': at.width, 'h': at.height, 'frames': fr}
    print(k, at.size, len(fr))
names = {}
for k, v in out.items():
    for n in v['frames']:
        assert n not in names, ('duplikat', n, k, names[n]); names[n] = k
print('total frames', len(names))
json.dump(out, open('new/aset/atlas.json', 'w'), ensure_ascii=False, separators=(',', ':'))
# latar peta dungeon
files = sorted(glob.glob('zip/*.png'))
Image.open(files[11]).convert('RGB').save('new/aset/dungeon_peta.webp', 'WEBP', quality=90, method=6)
# salin berkas lama yang tidak diganti
for f in glob.glob('old/aset/*'):
    b = os.path.basename(f)
    if not os.path.exists('new/aset/' + b): 
        if os.path.isdir(f): shutil.copytree(f, 'new/aset/' + b)
        else: shutil.copy(f, 'new/aset/' + b)
shutil.copytree('old/root', 'new/root', dirs_exist_ok=True)
