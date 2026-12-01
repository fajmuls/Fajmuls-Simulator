# Potong 6 gambar lanjutan (3 Des): ekspedisi, prestise, pakan, jalan tanah dan jalan hijau -> atlas 'lanjut'.
import sys, json, numpy as np
from PIL import Image
sys.path.insert(0, '.')
from asetlib import pack
import newsheets as ns

A = '/mnt/user-data/attachments/d629bee7-afea-55a8-a722-3d5a308dae88/'
def rgb(fn):
    return ns.remove_white(Image.open(A + fn))
def rgba(fn):
    return np.array(Image.open(A + fn).convert('RGBA'))

JOBS = [
 ('ed9101fe-image.png', rgb, [2, 2], ['eksp_pulau', 'eksp_hutan', 'eksp_gurun', 'eksp_es']),
 ('865246b6-image.png', rgb, [4, 4, 4], ['eksp_ransel', 'eksp_teropong', 'eksp_kompas', 'eksp_peta', 'eksp_kamera', 'eksp_tenda', 'eksp_lentera', 'eksp_tali', 'eksp_lencana', 'eksp_botol', 'eksp_kristal', 'eksp_peti']),
 ('a36bc686-image.png', rgb, [5, 5], ['pres_mahkota', 'pres_medali', 'pres_perisai', 'pres_piala', 'pres_lencana_bintang', 'pres_singgasana', 'pres_kado', 'pres_trofi_cakar', 'pres_gulungan', 'pres_mahkota_ajaib']),
 ('ba61cf62-image.png', rgba, [2, 2, 3], ['jalant_lurus', 'jalant_s1', 'jalant_t', 'jalant_s2', 'jalant_y', 'jalant_silang', 'jalant_l']),
 ('6e5fd186-image.png', rgb, [3, 3, 3], ['karung_dedak', 'karung_bagus', 'karung_premium', 'karung_super', 'karung_dewa', 'karung_ikan', 'karung_sayur', 'karung_biji', 'karung_serangga']),
 ('5b29662f-image.png', rgba, [4, 4, 4], ['jalanh_lurus', 'jalanh_datar', 'jalanh_t', 'jalanh_silang', 'jalanh_belok1', 'jalanh_belok2', 'jalanh_s', 'jalanh_bundar', 'jalanh_buntu', 'jalanh_y', 'jalanh_miring', 'jalanh_lengkung']),
]
sprites = {}
for fn, ld, rows, names in JOBS:
    arr = ld(fn)
    out, t = ns.cut(arr, len(names), rows, names)
    print(fn, len(names), 'merge', round(t, 1), {n: im.size for n, im in out.items()})
    if 'eksp_tali' in out:  # bagian dalam gulungan tali berwarna putih -> transparan
        a = np.array(out['eksp_tali']); w = a[..., :3].min(axis=2) >= 215
        a[..., 3] = np.where(w, 0, a[..., 3]); out['eksp_tali'] = Image.fromarray(a, 'RGBA')
    sprites.update(out)
at, fr = pack(sprites, 2048)
at.save('/home/claude/work3/atlas_lanjut.webp', 'WEBP', quality=92, method=6)
json.dump({'file': 'atlas_lanjut.webp', 'w': at.width, 'h': at.height, 'frames': fr}, open('/home/claude/work3/lanjut.json', 'w'))
# lembar kontak untuk dicek
from PIL import ImageDraw
cell = 170; cols = 8; items = list(sprites.items()); rows_n = (len(items) + cols - 1) // cols
S = Image.new('RGBA', (cols * cell, rows_n * (cell + 14)), (200, 200, 210, 255)); d = ImageDraw.Draw(S)
for i, (n, im) in enumerate(items):
    s = min((cell - 6) / im.width, (cell - 6) / im.height); c = im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))))
    cx, cy = (i % cols) * cell, (i // cols) * (cell + 14); S.alpha_composite(c, (cx + 3, cy + 14)); d.text((cx + 2, cy + 1), n, fill=(0, 0, 0, 255))
S.convert('RGB').save('/home/claude/work3/contact.png')
