import json, glob, numpy as np
from PIL import Image
from scipy import ndimage as ndi
from asetlib import pack, comp_boxes, bbox_dist

def remove_white(im):
    a = np.array(im.convert('RGBA')); rgb = a[..., :3].astype(int); w = rgb.min(axis=2)
    cand = w >= 226
    lab, n = ndi.label(cand)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(border))
    ring = ndi.binary_dilation(bg, iterations=2) & ~bg
    alpha = a[..., 3].astype(float)
    alpha[bg] = 0
    # soften fringe: light pixels next to background fade out
    f = np.clip((255 - w[ring]) / 40.0, 0, 1)
    alpha[ring] = alpha[ring] * np.maximum(f, 0.0)
    a[..., 3] = alpha.astype(np.uint8)
    return a

def clusters(arr, N, minarea=350, thr=96):
    al = arr[..., 3]; core = al > thr
    lab, n = ndi.label(core, structure=np.ones((3, 3)))
    boxes = comp_boxes(lab, n)
    G = {i: {'ids': [i], 'box': boxes[i][:4], 'area': boxes[i][4]} for i in boxes}
    def merge(a, b):
        A, B = G[a], G[b]
        A['ids'] += B['ids']; A['area'] += B['area']
        A['box'] = (min(A['box'][0], B['box'][0]), min(A['box'][1], B['box'][1]), max(A['box'][2], B['box'][2]), max(A['box'][3], B['box'][3]))
        del G[b]
    big = [g for g in G if G[g]['area'] >= minarea]
    for g in [g for g in list(G) if G[g]['area'] < minarea]:
        if not big: break
        d, h = min((bbox_dist(G[g]['box'], G[b]['box']), b) for b in big)
        if d < 60: merge(h, g)
        else: del G[g]
    t = 0
    while len(G) > N:
        ks = list(G)
        d, a, b = min((bbox_dist(G[x]['box'], G[y]['box']), x, y) for ii, x in enumerate(ks) for y in ks[ii+1:])
        merge(a, b); t = max(t, d)
    return lab, boxes, (t, G, [G[g]['ids'] for g in G]), len(G)

def cut(arr, N, rows, names, reach=10):
    lab, boxes, best, got = clusters(arr, N)
    if not best: raise SystemExit(f'cluster gagal: dapat {got}, harap {N}')
    t, groups, big = best
    if len(big) != N: raise SystemExit('jumlah kelompok salah')
    # small groups -> attach to nearest big group if close, else drop
    gbox = []
    for g in big:
        gbox.append((min(boxes[k][0] for k in g), min(boxes[k][1] for k in g), max(boxes[k][2] for k in g), max(boxes[k][3] for k in g), g))
    # order into rows
    order = sorted(range(len(gbox)), key=lambda i: (gbox[i][1] + gbox[i][3]) / 2)
    seq = []; p = 0
    for r in rows:
        chunk = sorted(order[p:p + r], key=lambda i: (gbox[i][0] + gbox[i][2]) / 2); seq += chunk; p += r
    owner = {}
    for pos, gi in enumerate(seq):
        for k in gbox[gi][4]: owner[k] = pos
    bigset = {k for _, _, _, _, g in gbox for k in g}
    for k in boxes:
        if k in bigset: continue
        d, gi = min((bbox_dist(boxes[k], gbox[i][:4]), i) for i in range(len(gbox)))
        if d < 60: owner[k] = seq.index(gi)
    dist, (iy, ix) = ndi.distance_transform_edt(lab == 0, return_indices=True)
    near = lab[iy, ix]; near = np.where((dist <= reach) & (arr[..., 3] > 0), near, 0)
    out = {}
    for pos, nm in enumerate(names):
        ids = [k for k, o in owner.items() if o == pos]
        mask = np.isin(near, ids); ys, xs = np.where(mask)
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        sub = arr[y0:y1, x0:x1].copy(); sub[..., 3] = np.where(mask[y0:y1, x0:x1], sub[..., 3], 0)
        out[nm] = Image.fromarray(sub, 'RGBA')
    return out, t

files = sorted(glob.glob('zip/*.png'))
def load(i):
    im = Image.open(files[i])
    return np.array(im.convert('RGBA')) if im.mode == 'RGBA' else remove_white(im)

KAT = ['ikan', 'burung', 'reptil', 'kecil', 'perlengkapan']
REG = ['gua', 'hutan', 'rawa', 'gunung', 'es', 'awan', 'abadi']
SHEETS = {
 0: ('ui2', [5, 5], ['tut_panah', 'tut_jari', 'tut_sorot_kuning', 'tut_sorot_biru', 'tut_balon', 'tut_bintang', 'tut_pita', 'tut_terkunci', 'tut_naik_level', 'tut_dipakai']),
 1: ('dungeon', [4, 3], [f'dg_region_{r}' for r in REG]),
 2: ('kota', [4, 4], ['kotaikon_bandung', 'kotaikon_surabaya', 'kotaikon_bali', 'kotaikon_jakarta', 'kotaikon_pusat', 'kota_koper', 'kota_kunci', 'kota_pin']),
 3: ('dungeon', [4, 3], [f'dg_bos_{r}' for r in REG]),
 4: ('ui2', [3, 3], ['hari_banner_selesai', 'hari_banner_rugi', 'hari_banner_untung', 'hari_senja', 'hari_bulan', 'hari_kalender_coret']),
 5: ('peta2', [2, 2, 3], ['jalan_lurus', 'jalan_s1', 'jalan_t', 'jalan_s2', 'jalan_y', 'jalan_silang', 'jalan_l']),
 6: ('ui2', [4, 4], ['bar_hp', 'bar_hp_bos', 'bar_energi', 'lencana_cakar', 'lencana_serang', 'lencana_bertahan', 'lencana_cepat', 'lencana_bintang']),
 7: ('toko', [4, 4], ['curi_mengendap', 'curi_lari', 'curi_tertangkap', 'curi_karung', 'curi_jaring', 'curi_bahaya', 'curi_debu', 'curi_jejak']),
 8: ('ui2', [4, 4], ['ikon_koin_tumpuk', 'ikon_permata', 'ikon_peti_harta', 'ikon_ramuan_hati', 'ikon_exp', 'ikon_gulungan', 'ikon_kunci_emas', 'ikon_mahkota']),
 9: ('dungeon', [4, 4, 4], ['dg_node_kunci', 'dg_node_buka', 'dg_node_tamat', 'dg_node_bos', 'dg_bintang_penuh', 'dg_bintang_kosong', 'dg_jalur_lurus', 'dg_jalur_belok', 'dg_gerbang', 'dg_peti_hadiah', 'dg_peti_bos', 'dg_bendera']),
 10: ('kota', [2, 2, 1], ['kota_bandung', 'kota_surabaya', 'kota_bali', 'kota_jakarta', 'kota_pusat']),
 12: ('toko', [4, 4, 5], ['bubble_besar', 'bubble_sedang', 'bubble_kecil', 'bubble_pikir', 'bubble_pesan', 'bubble_uang', 'bubble_sabar', 'bubble_pergi', 'bubble_tanya', 'bubble_seru', 'bubble_tip', 'bubble_tawar', 'bubble_baru']),
 13: ('peta2', [4, 4, 4], ['peta_kolam', 'peta_kebun', 'peta_kandang', 'peta_karpet_pasar', 'peta_halaman_pet', 'peta_papan_arah', 'peta_jembatan', 'peta_batu', 'peta_rumput', 'peta_bangku', 'peta_sampah', 'peta_patung']),
 14: ('dungeon', [4, 4], ['dg_fx_serang', 'dg_fx_hati', 'dg_fx_menang', 'dg_fx_kalah', 'dg_fx_hp', 'dg_fx_pukul', 'dg_fx_bos', 'dg_fx_selesai']),
 15: ('dungeon', [4, 3], ['mob_slime', 'mob_serigala', 'mob_laba', 'mob_kelelawar', 'mob_babi', 'mob_ular', 'mob_goblin']),
 16: ('ui2', [5, 5, 5], [f'kat_{k}' for k in KAT] + [f'kualitas_{i}' for i in range(1, 6)] + ['ikon_gudang_penuh', 'ikon_stok_habis', 'ikon_rumah_pet', 'lencana_mahkota', 'lencana_berlian']),
 17: ('toko', [5, 5], ['toko_rak_ikan', 'toko_rak_burung', 'toko_rak_reptil', 'toko_rak_kecil', 'toko_rak_perlengkapan', 'toko_kasir', 'toko_pintu', 'toko_karpet', 'toko_papan_harga', 'toko_keranjang']),
 18: ('dungeon', [4, 3], [f'dg_musuh_{r}' for r in REG]),
}
def rowcells(xs_rows, ys):
    out = []
    for r, xs in enumerate(xs_rows):
        for a, b in zip(xs[:-1], xs[1:]): out.append((a, ys[r], b, ys[r + 1]))
    return out
CELLS = {
 0: (rowcells([[0, 290, 590, 905, 1205, 1536], [0, 285, 650, 925, 1235, 1536]], [0, 480, 1024]), ['tut_panah', 'tut_jari', 'tut_sorot_kuning', 'tut_sorot_biru', 'tut_balon', 'tut_bintang', 'tut_pita', 'tut_terkunci', 'tut_naik_level', 'tut_dipakai']),
 3: (rowcells([[0, 415, 775, 1155, 1536], [0, 515, 1090, 1536]], [0, 455, 1024]), [f'dg_bos_{r}' for r in REG]),
 18: (rowcells([[0, 390, 755, 1087, 1536], [0, 495, 1075, 1536]], [0, 455, 1024]), [f'dg_musuh_{r}' for r in REG]),
}
def cut_cells(arr, cells, names):
    out = {}
    for (x0, y0, x1, y1), nm in zip(cells, names):
        sub = arr[y0:y1, x0:x1].copy()
        if nm == 'tut_sorot_kuning':
            w = sub[..., :3].min(axis=2) >= 236
            sub[..., 3] = np.where(w, 0, sub[..., 3])
        ys, xs = np.where(sub[..., 3] > 8)
        sub = sub[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        out[nm] = Image.fromarray(sub, 'RGBA')
    return out

if __name__ == '__main__':
    groups = {}
    for i, (atl, rows, names) in SHEETS.items():
        arr = load(i)
        if i in CELLS: out, t = cut_cells(arr, *CELLS[i]), 'sel'
        else: out, t = cut(arr, len(names), rows, names)
        print(i, atl, len(names), 'merge-dist', t)
        groups.setdefault(atl, {}).update(out)
    import pickle
    pickle.dump({k: {n: (im.tobytes(), im.size) for n, im in v.items()} for k, v in groups.items()}, open('new/sprites.pkl', 'wb'))
