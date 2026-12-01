"""Templat lembar animasi (PNG) untuk diberikan ke generator gambar sebagai acuan tata letak.
Jalankan: python3 tools/peta/templat.py <folder_keluar>"""
import sys, os
from PIL import Image, ImageDraw, ImageFont

OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/templat'
os.makedirs(OUT, exist_ok=True)
COLS, CW, CH = 8, 192, 256


def font(sz):
    for p in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf']:
        if os.path.exists(p):
            return ImageFont.truetype(p, sz)
    return ImageFont.load_default()


def make(name, rows, cw=CW, ch=CH, note=''):
    """rows = [(label, jumlah_frame, [nama_frame...] opsional)]; baris dibagi dua bagian bila label berisi '|'."""
    W, H = COLS * cw, len(rows) * ch + 40
    im = Image.new('RGB', (W, H), (255, 255, 255))
    d = ImageDraw.Draw(im)
    f, fs = font(15), font(12)
    d.text((8, 10), f'{name}  |  {COLS} kolom x {len(rows)} baris  |  sel {cw}x{ch} px  |  latar putih polos  |  {note}', fill=(0, 0, 0), font=f)
    for r, row in enumerate(rows):
        y0 = 40 + r * ch
        segs = row  # [(label, count), ...]
        c = 0
        for label, n in segs:
            for i in range(n):
                x0 = (c + i) * cw
                d.rectangle([x0 + 2, y0 + 2, x0 + cw - 3, y0 + ch - 3], outline=(150, 150, 170), width=2)
                # garis tanah (kaki) dan garis tengah
                d.line([x0 + 10, y0 + ch - 22, x0 + cw - 10, y0 + ch - 22], fill=(230, 80, 80), width=2)
                d.line([x0 + cw // 2, y0 + 6, x0 + cw // 2, y0 + ch - 8], fill=(200, 215, 255), width=1)
                d.rectangle([x0 + 40, y0 + 20, x0 + cw - 40, y0 + ch - 22], outline=(190, 210, 190), width=1)
                d.text((x0 + 6, y0 + 5), f'{i + 1}', fill=(90, 90, 90), font=fs)
            d.text((c * cw + 6, y0 + ch - 20), label, fill=(0, 100, 160), font=fs)
            c += n
        for i in range(c, COLS):  # sel tidak dipakai
            x0 = i * cw
            d.rectangle([x0 + 2, y0 + 2, x0 + cw - 3, y0 + ch - 3], fill=(235, 235, 235))
            d.line([x0 + 2, y0 + 2, x0 + cw - 3, y0 + ch - 3], fill=(200, 200, 200), width=2)
            d.line([x0 + cw - 3, y0 + 2, x0 + 2, y0 + ch - 3], fill=(200, 200, 200), width=2)
    im.save(f'{OUT}/{name}.png')


make('template_hero_1', [[('idle depan', 4), ('idle belakang', 4)], [('jalan kanan', 8)], [('jalan belakang', 8)], [('jalan depan', 8)]], note='pemain: gerak')
make('template_hero_2', [[('bawa kotak jalan kanan', 8)], [('layani/terima uang', 4), ('senang', 4)], [('angkat hewan', 4), ('terkejut', 2), ('lelah', 2)], [('rayakan', 4), ('hitung uang', 4)]], note='pemain: aksi')
make('template_staf', [[('idle', 4), ('kerja A', 4)], [('jalan kanan', 8)], [('kerja B', 4), ('senang', 4)]], note='1 karyawan per gambar')
make('template_pelanggan', [[('idle', 4), ('lihat-lihat', 4)], [('jalan kanan', 8)], [('senang', 4), ('kesal', 4)]], note='1 pelanggan per gambar')
make('template_npc', [[('idle', 4), ('bicara', 4)], [('melambai', 4), ('jalan kanan', 4)]], note='Pak Pasar')
make('template_tikus', [[('mengendap', 4), ('lari kanan', 4)], [('lari kanan', 4), ('tertangkap', 4)]], note='pencuri')
make('template_ambient', [[('bendera balai', 4), ('asap cerobong', 4)], [('riak kolam', 6), ('kilau air', 2)], [('kupu-kupu', 6), ('daun jatuh', 2)], [('burung terbang', 6), ('kelopak bunga', 2)]], cw=192, ch=192, note='efek peta berulang')
