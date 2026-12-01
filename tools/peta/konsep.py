"""Konsep peta Pasar Satwa: layout berbasis kode -> PNG.

Menghasilkan (ukuran dunia 1400x1000, digambar 2x = 2800x2000):
  peta_blueprint.png      denah berlabel: zona, jalan, tabrakan, titik penting, kisi koordinat
  peta_konsep.png         pratinjau jadi: rumput, hutan pembatas, jalan, pagar, bangunan, tempat, rak, karakter
  peta_referensi_bersih.png  sama dengan konsep tetapi tanpa karakter/papan (acuan untuk generator gambar)
  peta_hanya_hutan.png    hanya pohon dan semak (untuk memeriksa sebaran)
  mask_depan.png          putih = bagian yang harus tampil DI DEPAN karakter (tajuk pohon, atap)
  anchors.json            semua koordinat (satuan dunia)
Jalankan: python3 tools/peta/konsep.py <folder_keluar>
"""
import json, math, random, sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops

OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/peta'
os.makedirs(OUT, exist_ok=True)
A = 'public/aset/'
S = 2  # skala gambar
WW, WH = 1400, 1000
atlas = json.load(open(A + 'atlas.json'))
_sheets = {}


def frame(name, trim=True):
    for k, v in atlas.items():
        if name in v['frames']:
            if k not in _sheets:
                _sheets[k] = Image.open(A + v['file']).convert('RGBA')
            x, y, w, h = v['frames'][name]
            im = _sheets[k].crop((x, y, x + w, y + h))
            if trim:
                bb = im.getchannel('A').point(lambda p: 255 if p > 20 else 0).getbbox()
                if bb:
                    im = im.crop(bb)
            return im
    raise KeyError(name)


def font(sz):
    for p in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf']:
        if os.path.exists(p):
            return ImageFont.truetype(p, sz)
    return ImageFont.load_default()


# ---------------------------------------------------------------- DATA LAYOUT (satuan dunia)
BOX = {'kolam': (40, 50, 520, 380), 'kandang': (840, 50, 520, 380), 'toko': (464, 696, 472, 274)}
YARDS = {'pasar': (56, 552, 316, 290), 'pet': (1030, 550, 312, 290)}
GATES = {'kolam': (330, 60), 'kandang': (1090, 60)}
PLOTS = {'kolam': [(172, 220), (340, 220)], 'kebun': [(480, 150), (480, 290)], 'kecil': [(930, 160), (930, 315)],
         'burung': [(1090, 160), (1090, 315)], 'reptil': [(1250, 160), (1250, 315)]}
PLOT_SIZE = {'kolam': (140, 100), 'kebun': (116, 80), 'kecil': (104, 110), 'burung': (104, 110), 'reptil': (104, 110)}
PLOT_FRAME = {'kolam': 'tempat_kolam_1', 'kebun': 'tempat_kebun_1', 'kecil': 'tempat_kandang_1', 'burung': 'tempat_sangkar_1', 'reptil': 'tempat_terarium_1'}
RACKS = ['perlengkapan', 'ikan', 'burung', 'reptil', 'kecil']
RACK_Y = 795
rack_x = lambda i: 532 + i * 84
COUNTER = (884, 878)
QUEUE_Y, ROAD_Y, ENTRY_X = 928, 948, 300
BUILD = {'kantor': (700, 232, 220, 160, 'bangunan_balai'), 'pasar': (250, 700, 220, 160, 'bangunan_pasar'),
         'pet': (1150, 700, 200, 170, 'bangunan_rumah_pet'), 'toko': (700, 700, 380, 150, 'bangunan_toko')}
ROADS = [((150, 450), (1250, 450)), ((700, 200), (700, 700)), ((330, 450), (330, 392)), ((1090, 450), (1090, 392)),
         ((415, 450), (415, 760)), ((140, 760), (415, 760)), ((415, 760), (415, 948)), ((100, 948), (470, 948)),
         ((985, 450), (985, 760)), ((985, 760), (1260, 760))]
PLAZA = (700, 360, 118)
SPOTS = {'kolam': (330, 392), 'kandang': (1090, 392), 'toko': (700, 842), 'pasar': (250, 742), 'pet': (1150, 742),
         'kantor': (700, 262), 'npc': (650, 392), 'plaza': (700, 470), 'start': (700, 842)}
SHOP_WALLS = [(464, 690, 46, 12), (890, 690, 46, 12), (464, 696, 12, 224), (924, 696, 12, 278), (464, 962, 472, 12)]
STAFF_HOME = {'kasir': (840, 862), 'pramuniaga': (560, 856), 'penjaga': (600, 836), 'satpam': (292, 402), 'badut': (680, 430),
              'perawat': (270, 472), 'petani': (1000, 392), 'peramal': (745, 385), 'promotor': (610, 440),
              'pedagang': (600, 866), 'saudagar': (655, 340)}
STAFF_FRAME = {'kasir': 'hero_hitung', 'pramuniaga': 'staf_pramuniaga', 'penjaga': 'staf_penjaga', 'satpam': 'staf_satpam',
               'perawat': 'staf_perawat', 'badut': 'staf_badut', 'petani': 'staf_tukang_kebun', 'promotor': 'staf_pelatih'}

# ---------------------------------------------------------------- UTIL
def sc(v):
    return int(round(v * S))


def paste_bottom(canvas, im, x, y, w=None, h=None, flip=False, fit='contain'):
    """tempel im dengan titik bawah-tengah di (x,y) dunia; w,h = kotak tampil (dunia)."""
    if flip:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    if w is None:
        w = im.width / S
    if h is None:
        h = im.height / S
    s = min(w / im.width, h / im.height)
    dw, dh = max(1, int(im.width * s * S)), max(1, int(im.height * s * S))
    r = im.resize((dw, dh), Image.LANCZOS)
    X, Y = sc(x) - dw // 2, sc(y) - dh
    canvas.alpha_composite(r, (X, Y)) if X >= 0 and Y >= 0 and X + dw <= canvas.width and Y + dh <= canvas.height else _safe(canvas, r, X, Y)
    return (X, Y, dw, dh)


def _safe(canvas, r, X, Y):
    layer = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
    layer.paste(r, (X, Y))
    canvas.alpha_composite(layer)


def road_mask():
    m = Image.new('L', (WW * S, WH * S), 0)
    d = ImageDraw.Draw(m)
    for (x0, y0), (x1, y1) in ROADS:
        d.line([(sc(x0), sc(y0)), (sc(x1), sc(y1))], fill=255, width=sc(72))
        for (x, y) in ((x0, y0), (x1, y1)):
            d.ellipse([sc(x - 36), sc(y - 36), sc(x + 36), sc(y + 36)], fill=255)
    px, py, pr = PLAZA
    d.ellipse([sc(px - pr), sc(py - pr), sc(px + pr), sc(py + pr)], fill=255)
    return m


def rrect(d, box, r, **kw):
    d.rounded_rectangle([sc(box[0]), sc(box[1]), sc(box[0] + box[2]), sc(box[1] + box[3])], radius=sc(r), **kw)


# ---------------------------------------------------------------- POHON: sebaran deterministik
def zones_blocked():
    """daerah bebas pohon (satuan dunia): jalan, area kerja, bangunan, tempat."""
    blocked = Image.new('L', (WW, WH), 0)
    d = ImageDraw.Draw(blocked)
    for (x0, y0), (x1, y1) in ROADS:
        d.line([(x0, y0), (x1, y1)], fill=255, width=130)
    px, py, pr = PLAZA
    d.ellipse([px - pr - 40, py - pr - 40, px + pr + 40, py + pr + 40], fill=255)
    for k in ('kolam', 'kandang'):
        x, y, w, h = BOX[k]
        d.rectangle([x - 14, y - 6, x + w + 14, y + h + 24], fill=255)
    for k, (x, y, w, h) in YARDS.items():
        d.rectangle([x - 20, y - 80, x + w + 20, y + h + 20], fill=255)
    x, y, w, h = BOX['toko']
    d.rectangle([x - 40, y - 150, x + w + 40, y + h + 60], fill=255)
    d.rectangle([610, 90, 790, 250], fill=255)  # balai
    for k, (x, y, w, h, _) in BUILD.items():
        d.rectangle([x - w / 2 - 30, y - h - 20, x + w / 2 + 30, y + 24], fill=255)
    return blocked


def make_trees(seed=11):
    rng = random.Random(seed)
    blocked = zones_blocked()
    bp = blocked.load()
    trees = []

    def ok(x, y, gap, pts):
        if not (0 <= x < WW and 0 <= y < WH) or bp[int(x), int(min(y, WH - 1))]:
            return False
        return all(math.hypot(x - tx, (y - ty) * 1.25) >= gap for tx, ty, *_ in pts)

    kinds = ['dekor_pohon', 'dekor_pinus', 'dekor_pohon_apel']
    # bingkai hutan: dua baris di tepi atas/kiri/kanan/bawah (tidak menutup jalan masuk)
    edge = []
    for x in range(30, WW, 62):
        for row, yy in enumerate((34, 82)):
            edge.append((x + rng.randint(-14, 14) + row * 30, yy + rng.randint(-8, 8)))
    for y in range(120, WH, 70):
        edge.append((24 + rng.randint(-6, 10), y + rng.randint(-10, 10)))
        edge.append((WW - 24 + rng.randint(-10, 6), y + rng.randint(-10, 10)))
        edge.append((70 + rng.randint(-8, 8), y + 35 + rng.randint(-10, 10)))
        edge.append((WW - 70 + rng.randint(-8, 8), y + 35 + rng.randint(-10, 10)))
    for x in range(30, WW, 66):
        edge.append((x + rng.randint(-12, 12), WH - 20 + rng.randint(-6, 6)))
    for (x, y) in edge:
        # tepi dunia boleh menabrak area terblokir hanya bila bukan jalan
        if 0 <= x < WW and 0 <= y < WH and bp[int(x), int(min(y, WH - 1))] and not (y < 70 or x < 40 or x > WW - 40):
            continue
        if all(math.hypot(x - tx, (y - ty)) >= 40 for tx, ty, *_ in trees):
            trees.append((x, y, rng.choice(kinds), rng.uniform(0.9, 1.1)))
    # gerombol di ruang sisa
    for _ in range(4000):
        x, y = rng.uniform(60, WW - 60), rng.uniform(100, WH - 40)
        if ok(x, y, 78, trees):
            trees.append((x, y, rng.choice(kinds), rng.uniform(0.85, 1.1)))
    trees.sort(key=lambda t: t[1])
    bushes = []
    for _ in range(6000):
        x, y = rng.uniform(40, WW - 40), rng.uniform(60, WH - 20)
        if ok(x, y, 50, bushes) and ok(x, y, 26, trees):
            bushes.append((x, y, 'dekor_semak' if rng.random() < .6 else 'dekor_bunga', rng.uniform(.8, 1.1)))
        if len(bushes) >= 60:
            break
    return trees, bushes


# ---------------------------------------------------------------- PETA KONSEP
def render_concept(with_chars=True):
    base = Image.open(A + 'peta_tanah.webp').convert('RGBA').resize((WW * S, WH * S), Image.LANCZOS)
    C = base.copy()
    d = ImageDraw.Draw(C)
    OL = (59, 42, 28, 255)
    # halaman pasar / pet
    paste_yard = lambda name, box: C.alpha_composite(frame(name, False).resize((sc(box[2]), sc(box[3])), Image.LANCZOS), (sc(box[0]), sc(box[1])))
    paste_yard('peta_karpet_pasar', YARDS['pasar'])
    paste_yard('peta_halaman_pet', YARDS['pet'])
    # jalan tanah bertekstur + garis tepi
    rm = road_mask()
    outer = rm.filter(ImageFilter.MaxFilter(13))
    C.paste(Image.new('RGBA', C.size, OL), (0, 0), outer)
    tex = frame('jalant_lurus', False)
    tex = tex.crop((int(tex.width * .1), int(tex.height * .25), int(tex.width * .45), int(tex.height * .75))).resize((256, 256), Image.LANCZOS)
    tile = Image.new('RGBA', C.size)
    for ty in range(0, C.height, 256):
        for tx in range(0, C.width, 256):
            tile.paste(tex, (tx, ty))
    C.paste(tile, (0, 0), rm)
    # pagar kayu kolam dan kandang
    def fence(box, gate):
        x, y, w, h = box
        segs = [(x, y - 6, w, 12), (x - 6, y, 12, h), (x + w - 6, y, 12, h)]
        gx, gw = gate
        segs += [(x, y + h - 6, gx - gw / 2 - x, 12), (gx + gw / 2, y + h - 6, x + w - (gx + gw / 2), 12)]
        for (sx, sy, sw, sh) in segs:
            horiz = sw >= sh
            if horiz:
                rrect(d, (sx - 2, sy + 1, sw + 4, 10), 3, fill=OL)
                rrect(d, (sx, sy + 2.5, sw, 3), 1.5, fill=(217, 160, 92, 255)); rrect(d, (sx, sy + 6.5, sw, 3), 1.5, fill=(217, 160, 92, 255))
            else:
                rrect(d, (sx + 1, sy - 2, 10, sh + 4), 3, fill=OL)
                rrect(d, (sx + 2.5, sy, 3, sh), 1.5, fill=(217, 160, 92, 255)); rrect(d, (sx + 6.5, sy, 3, sh), 1.5, fill=(217, 160, 92, 255))
            ln = sw if horiz else sh
            n = max(1, round(ln / 44))
            for i in range(n + 1):
                t = ln * i / n
                px, py = (sx + t, sy + 6) if horiz else (sx + 6, sy + t)
                rrect(d, (px - 5, py - 12, 10, 24), 3, fill=OL); rrect(d, (px - 3, py - 10, 6, 20), 2, fill=(201, 138, 75, 255))
    fence(BOX['kolam'], GATES['kolam']); fence(BOX['kandang'], GATES['kandang'])
    # lantai dan dinding toko
    x, y, w, h = BOX['toko']
    rrect(d, (x, y, w, h), 10, fill=OL); rrect(d, (x + 6, y + 6, w - 12, h - 12), 8, fill=(241, 217, 160, 255))
    for px in range(x + 36, x + w - 20, 56):
        d.line([(sc(px), sc(y + 12)), (sc(px), sc(y + h - 12))], fill=(224, 194, 124, 255), width=sc(3))
    for (wx, wy, ww, wh) in SHOP_WALLS:
        rrect(d, (wx - 2, wy - 2, ww + 4, wh + 4), 4, fill=OL); rrect(d, (wx, wy, ww, wh), 3, fill=(217, 160, 92, 255))
    # karpet pintu toko
    paste_bottom(C, frame('toko_karpet'), 700, 712, 84, 40)
    trees, bushes = make_trees()
    parts_back = []
    # semak/bunga dulu, lalu pohon berurutan kedalaman
    for (x, y, k, s) in bushes:
        paste_bottom(C, frame(k), x, y, 60 * s, 46 * s)
    # tempat (lahan)
    for hab, pts in PLOTS.items():
        for (x, y) in pts:
            w, h = PLOT_SIZE[hab]
            im = frame(PLOT_FRAME[hab])
            W = min(158, w * 1.5)
            paste_bottom(C, im, x, y + W * im.height / im.width / 2, W, W * im.height / im.width)
    # plaza: patung, papan arah, lampu
    paste_bottom(C, frame('peta_patung'), 770, 350, 120, 100)
    paste_bottom(C, frame('peta_papan_arah'), 610, 420, 72, 80)
    for lx in (590, 810):
        paste_bottom(C, frame('lampu_taman'), lx, 260, 34, 64)
    # bangunan
    boxes = {}
    for k, (x, y, w, h, fr) in BUILD.items():
        boxes[k] = paste_bottom(C, frame(fr), x, y, w * 1.12, h * 1.12)
    # rak, kasir
    for i, c in enumerate(RACKS):
        paste_bottom(C, frame(f'toko_rak_{c}'), rack_x(i), RACK_Y, 78, 88)
    paste_bottom(C, frame('toko_kasir'), COUNTER[0], COUNTER[1], 80, 72)
    # papan nama zona
    # pohon (urut y)
    tb = []
    for (x, y, k, s) in trees:
        tb.append((y, k, x, s))
    for (y, k, x, s) in sorted(tb):
        tb_ = paste_bottom(C, frame(k), x, y + 26, 86 * s, 104 * s)
    forest_only = None
    if with_chars:
        paste_bottom(C, frame('karakter_jalan_kanan'), *SPOTS['start'], 44, 68)
        paste_bottom(C, frame('staf_manajer'), 650, 392, 44, 68)
        for k, f in STAFF_FRAME.items():
            if k in ('satpam', 'perawat', 'petani', 'badut', 'kasir', 'pramuniaga'):
                paste_bottom(C, frame(f), *STAFF_HOME[k], 34, 58)
        for i, t in enumerate(['biasa', 'pelit', 'vip']):
            paste_bottom(C, frame(f'pelanggan_{t}_normal'), 812 - i * 50, 900, 44, 68)
    return C, trees, bushes, boxes


def render_forest(trees, bushes):
    C = Image.open(A + 'peta_tanah.webp').convert('RGBA').resize((WW * S, WH * S), Image.LANCZOS)
    for (x, y, k, s) in bushes:
        paste_bottom(C, frame(k), x, y, 60 * s, 46 * s)
    for (x, y, k, s) in sorted(trees, key=lambda t: t[1]):
        paste_bottom(C, frame(k), x, y + 26, 86 * s, 104 * s)
    return C


def render_mask(trees, boxes):
    """putih = di depan karakter: tajuk pohon (60% atas) dan atap bangunan (45% atas)."""
    M = Image.new('L', (WW * S, WH * S), 0)
    d = ImageDraw.Draw(M)
    for (x, y, k, s) in trees:
        w, h = 86 * s, 104 * s
        d.ellipse([sc(x - w * .45), sc(y + 26 - h), sc(x + w * .45), sc(y + 26 - h * .38)], fill=255)
    for k, (X, Y, dw, dh) in boxes.items():
        d.rectangle([X, Y, X + dw, Y + int(dh * .45)], fill=255)
    return M


# ---------------------------------------------------------------- BLUEPRINT
def render_blueprint():
    B = Image.new('RGBA', (WW * S, WH * S), (246, 240, 224, 255))
    d = ImageDraw.Draw(B, 'RGBA')
    f1, f2 = font(26), font(18)
    # kisi tiap 100
    for gx in range(0, WW + 1, 100):
        d.line([(sc(gx), 0), (sc(gx), WH * S)], fill=(0, 0, 0, 40), width=2)
        d.text((sc(gx) + 4, 4), str(gx), fill=(0, 0, 0, 150), font=f2)
    for gy in range(0, WH + 1, 100):
        d.line([(0, sc(gy)), (WW * S, sc(gy))], fill=(0, 0, 0, 40), width=2)
        d.text((4, sc(gy) + 4), str(gy), fill=(0, 0, 0, 150), font=f2)
    O = Image.new('RGBA', B.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(O)
    # bingkai hutan
    d.rectangle([0, 0, WW * S, sc(110)], fill=(34, 120, 50, 70)); d.rectangle([0, 0, sc(95), WH * S], fill=(34, 120, 50, 70))
    d.rectangle([sc(WW - 95), 0, WW * S, WH * S], fill=(34, 120, 50, 70)); d.rectangle([0, sc(WH - 45), WW * S, WH * S], fill=(34, 120, 50, 70))
    d.text((sc(430), sc(12)), 'HUTAN PEMBATAS (pohon sudah menyatu di gambar peta)', fill=(20, 90, 35, 255), font=f2)
    # zona
    def zone(box, col, label):
        x, y, w, h = box
        d.rectangle([sc(x), sc(y), sc(x + w), sc(y + h)], fill=col + (60,), outline=col + (255,), width=4)
        d.text((sc(x) + 10, sc(y) + 8), label, fill=col + (255,), font=f1)
    zone(BOX['kolam'], (30, 110, 200), 'ZONA KOLAM & KEBUN (dipagar, gerbang di bawah)')
    zone(BOX['kandang'], (200, 100, 30), 'ZONA KANDANG SATWA (dipagar, gerbang di bawah)')
    zone(YARDS['pasar'], (160, 60, 160), 'HALAMAN PASAR'); zone(YARDS['pet'], (160, 60, 160), 'HALAMAN RUMAH PET')
    zone(BOX['toko'], (180, 60, 60), 'INTERIOR TOKO (dalam ruangan, lantai kayu)')
    # jalan
    rm = road_mask()
    O.paste(Image.new('RGBA', B.size, (225, 190, 120, 200)), (0, 0), rm)
    for (x0, y0), (x1, y1) in ROADS:
        d.line([(sc(x0), sc(y0)), (sc(x1), sc(y1))], fill=(120, 80, 30, 255), width=3)
    d.text((sc(520), sc(425)), 'JALAN UTAMA (lebar 72)', fill=(90, 55, 15, 255), font=f2)
    # tabrakan
    def solid(b, label=None):
        x, y, w, h = b
        d.rectangle([sc(x), sc(y), sc(x + w), sc(y + h)], fill=(220, 40, 40, 90), outline=(200, 0, 0, 255), width=3)
        if label:
            d.text((sc(x) + 6, sc(y) + 4), label, fill=(150, 0, 0, 255), font=f2)
    for k, (x, y, w, h, _) in BUILD.items():
        pass
    solid((600, 110, 200, 122), 'BALAI PASAR'); solid((150, 570, 200, 126), 'PASAR'); solid((1060, 560, 180, 136), 'RUMAH PET')
    solid((510, 560, 166, 136), 'TOKO kiri'); solid((724, 560, 166, 136), 'TOKO kanan')
    for hab, pts in PLOTS.items():
        w, h = PLOT_SIZE[hab]
        for i, (x, y) in enumerate(pts):
            solid((x - w / 2, y - h / 2, w, h), f'{hab} {i+1}')
    for i, c in enumerate(RACKS):
        solid((rack_x(i) - 38, 738, 76, 56), f'rak {c}')
    solid((COUNTER[0] - 28, COUNTER[1] - 34, 56, 36), 'KASIR')
    for (wx, wy, ww, wh) in SHOP_WALLS:
        solid((wx, wy, ww, wh))
    # titik penting
    def pin(x, y, label, col=(20, 20, 20), r=9):
        d.ellipse([sc(x - r), sc(y - r), sc(x + r), sc(y + r)], fill=col + (255,), outline=(255, 255, 255, 255), width=3)
        d.text((sc(x) + 16, sc(y) - 10), label, fill=col + (255,), font=f2)
    for n, (x, y) in SPOTS.items():
        pin(x, y, f'titik {n} ({x},{y})', (0, 90, 160))
    for k, (x, y) in STAFF_HOME.items():
        pin(x, y, f'karyawan {k}', (110, 40, 150), 6)
    for i in range(5):
        pin(812 - i * 50, 900, f'antre {i+1}' if i == 0 else '', (30, 120, 60), 6)
    pin(ENTRY_X, ROAD_Y, f'pintu masuk pelanggan ({ENTRY_X},{ROAD_Y})', (30, 120, 60))
    # bangunan (garis kaki)
    for k, (x, y, w, h, _) in BUILD.items():
        d.rectangle([sc(x - w / 2), sc(y - h), sc(x + w / 2), sc(y)], outline=(0, 0, 0, 200), width=3)
        d.text((sc(x - w / 2) + 6, sc(y - h) + 6), f'gambar {k}: {w}x{h}', fill=(0, 0, 0, 255), font=f2)
    d.rectangle([0, 0, WW * S - 1, WH * S - 1], outline=(0, 0, 0, 255), width=6)
    d.text((sc(20), sc(975)), 'Satuan = unit dunia (1400x1000). Gambar akhir 2800x2000 (x2). Merah = tidak bisa dilewati, krem = jalan, biru = titik penting.', fill=(0, 0, 0, 255), font=f2)
    B.alpha_composite(O)
    return B


if __name__ == '__main__':
    C, trees, bushes, boxes = render_concept(True)
    C.convert('RGB').save(f'{OUT}/peta_konsep.png')
    Cc, _, _, boxes2 = render_concept(False)
    Cc.convert('RGB').save(f'{OUT}/peta_referensi_bersih.png')
    render_forest(trees, bushes).convert('RGB').save(f'{OUT}/peta_hanya_hutan.png')
    render_blueprint().convert('RGB').save(f'{OUT}/peta_blueprint.png')
    render_mask(trees, boxes).save(f'{OUT}/mask_depan.png')
    json.dump({'world': [WW, WH], 'scale_gambar': S, 'box': BOX, 'yards': YARDS, 'gates': GATES, 'plots': PLOTS, 'plot_size': PLOT_SIZE,
               'racks': {c: [rack_x(i), RACK_Y] for i, c in enumerate(RACKS)}, 'counter': COUNTER, 'queue_y': QUEUE_Y, 'road_y': ROAD_Y,
               'entry_x': ENTRY_X, 'buildings': {k: {'x': v[0], 'y_bawah': v[1], 'w': v[2], 'h': v[3]} for k, v in BUILD.items()},
               'roads': ROADS, 'plaza': PLAZA, 'spots': SPOTS, 'staff_home': STAFF_HOME, 'shop_walls': SHOP_WALLS,
               'pohon': [[round(x), round(y), k] for x, y, k, s in trees], 'semak': [[round(x), round(y), k] for x, y, k, s in bushes]},
              open(f'{OUT}/anchors.json', 'w'), indent=1)
    print('pohon', len(trees), 'semak/bunga', len(bushes))
