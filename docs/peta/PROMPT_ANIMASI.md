# Prompt animasi (lembar sprite)

Semua lembar: **8 kolom**, sel **192 x 256 px** (karakter berdiri), **latar putih polos #FFFFFF**, tanpa garis kisi,
tanpa teks, tanpa bayangan di lantai. Kaki selalu menyentuh **garis tanah** sel (garis merah di templat), badan di tengah sel,
tidak ada bagian keluar sel. Gaya SAMA dengan aset yang sudah ada (chibi kartun, outline coklat tua tebal #3b2a1c, warna cerah).
Unggah templat yang sesuai sebagai acuan tata letak dan tulis "keep the exact grid of the template".
Arah kiri tidak dibuat (aku cerminkan arah kanan). Jumlah frame per baris ada di templat. Nama berkas: lihat tiap bagian.

## Prompt dasar (ganti bagian [..])
```
Game sprite sheet, 8 columns grid exactly like the attached template, each cell 192x256 px, pure white background,
chibi cartoon character [DESKRIPSI KARAKTER], thick dark-brown outline, cel shading, consistent proportions and colours
in every frame, feet on the red ground line, character centred, no shadow, no text, no grid lines.
Rows (left to right):
[ISI BARIS DARI TABEL KARAKTER DI BAWAH]
```

## 1. Pemain (2 lembar) — `anim_hero_1.png`, `anim_hero_2.png`
Deskripsi: samakan dengan `karakter_depan` yang sudah ada (anak laki-laki, rambut coklat, kaos hijau, celemek toko).
- Lembar 1 (4 baris): idle depan x4 + idle belakang x4 | jalan kanan x8 | jalan belakang x8 | jalan depan x8.
  Jalan = siklus 8 frame mulus (kontak, turun, lewat, naik); lengan berayun berlawanan dengan kaki.
- Lembar 2 (4 baris): jalan kanan sambil membawa kotak hewan x8 | melayani/menerima uang x4 + senang x4 |
  mengangkat hewan x4 + terkejut x2 + lelah x2 | merayakan (lompat) x4 + menghitung uang x4.

## 2. Karyawan (11 lembar, tiap lembar 3 baris) — `anim_staf_<id>.png`
Baris: **idle x4 + kerja A x4** | **jalan kanan x8** | **kerja B x4 + senang x4**.
| id (nama berkas) | Tampilan | Kerja A | Kerja B |
|---|---|---|---|
| kasir | kemeja putih, rompi coklat, topi visor hijau | mengetik di mesin kasir | menghitung uang kertas |
| pramuniaga | celemek hijau, rambut diikat | menyapa sambil membungkuk | menunjuk rak |
| badut | kostum badut warna-warni, hidung merah | juggling 3 bola | menari dan melambai |
| penjaga | rompi gudang oranye, topi keras | mencatat di papan klip | mengangkat kardus |
| satpam | seragam biru tua, topi polisi, peluit | berdiri tegap mengawasi | meniup peluit |
| perawat | jas putih, palang merah di saku | memberi makan hewan dari mangkuk | mengelus hewan kecil |
| petani | topi jerami, overall, boots | menyiram dengan ember | memanen sayur |
| promotor | jaket merah, megafon | berteriak lewat megafon | membagi brosur |
| pedagang | topi pedagang, tas kulit | menawarkan barang | menghitung koin |
| saudagar | jubah mewah ungu, topi emas | memeriksa permata dengan kaca pembesar | tersenyum puas memegang peti kecil |
| peramal | jubah ungu bintang, bola kristal | melihat bola kristal | merentangkan tangan (sihir) |

## 3. Pelanggan (4 jenis x 2 tampilan = 8 lembar) — `anim_pelanggan_<jenis>_<1|2>.png`
Baris: **idle x4 + lihat-lihat x4** | **jalan kanan x8** | **senang x4 + kesal x4** (kesal = menghentak kaki, urat marah).
Jenis: `biasa` (warga biasa, kaos), `pelit` (kacamata, dompet kecil, alis tebal), `vip` (jas mewah, topi tinggi, tas emas),
`kolektor` (rompi penuh saku, kacamata bulat, lup). Tampilan 1 dan 2 harus beda rambut dan baju (3 warna kulit beragam).

## 4. Pak Pasar (NPC cerita) — `anim_npc_pak_pasar.png` (2 baris)
Baris: idle x4 + bicara x4 | melambai x4 + jalan kanan x4. Deskripsi: samakan dengan `staf_manajer` (jas rapi, kacamata).

## 5. Tikus pencuri — `anim_tikus.png` (2 baris, sel 192x256)
Baris: mengendap x4 + lari kanan x4 | lari kanan x4 + tertangkap jaring x4. Samakan dengan `curi_mengendap`.

## 6. Efek peta berulang (opsional) — `anim_ambient.png` (sel 192x192, 4 baris)
bendera balai x4 + asap cerobong x4 | riak kolam x6 + kilau air x2 | kupu-kupu x6 + daun jatuh x2 | burung terbang x6 + kelopak bunga x2.
Efek kecil, boleh transparan (latar putih akan kuhapus).

## Tahap lanjut (belum perlu sekarang)
Pet (12 jenis: idle x4 + senang x4 | jalan x8), hewan penghuni lahan yang bergerak (berenang/melompat), 12 pelanggan langganan.

## Cara aku memasangnya
Setelah lembar jadi, aku potong per sel (mesin sudah punya alat potong), susun ke atlas `anim`, dan ganti gambar diam di
WorldScene dengan animasi: pemain (4 arah), karyawan (idle/jalan/kerja menurut tugas), pelanggan (jalan/antre/senang/kesal).
