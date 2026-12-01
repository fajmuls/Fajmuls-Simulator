# Daftar perombakan peta dan karakter

## Masalah di peta sekarang (lihat `peta_sekarang_pembanding.png`)
1. Peta dirakit dari ratusan potongan: tanah, kotak hijau datar, jalan garis, pagar, pohon acak. Hasilnya tidak menyatu.
2. Zona kolam/kandang berupa kotak hijau polos berbingkai gelap; halaman pasar dan rumah pet berupa kotak tempelan.
3. Pohon baru ditebar acak sehingga ada ruang kosong dan pohon di pinggir jalan.
4. Jalan memotong halaman, ujung jalan membulat aneh, bayangan dan garis tepi tidak seragam.
5. Interior toko hanya persegi krem berbingkai coklat; rak dan kasir tidak "menyatu" dengan lantai.
6. Karakter masih satu gambar diam yang digoyang kode (tidak ada animasi jalan/idle).

## Rencana (yang kamu buat → yang kupasang)
| # | Berkas yang kamu buat | Menggantikan | Catatan |
|---|---|---|---|
| 1 | `peta_utama.png` 2800x2000 | tanah + jalan + pagar + halaman + pohon + dinding/lantai toko + bangunan latar | satu gambar utuh, lihat `01_peta/PROMPT_PETA.md` |
| 2 | `anim_hero_1.png`, `anim_hero_2.png` | pemain diam | 4 arah + aksi |
| 3 | `anim_staf_<id>.png` x11 | karyawan diam | idle/jalan/kerja |
| 4 | `anim_pelanggan_<jenis>_<n>.png` x8 | 36 pelanggan vektor lama | lihat prompt |
| 5 | `anim_npc_pak_pasar.png`, `anim_tikus.png` | NPC dan pencuri diam | |
| 6 | `anim_ambient.png` (opsional) | tidak ada | hidupkan peta |
| 7 | Lahan kosong/terkunci x5 jenis (opsional) | kotak "Lahan baru/Terkunci" | tanah kosong berpagar kecil; satu gambar 5 sel |
| 8 | Papan nama zona x6 tanpa teks (opsional) | label kotak coklat | teks ditulis kode |
| 9 | Rak terkunci x5 (opsional) | kotak gelap "Toko Lv N" | rak berselubung kain/gembok |

## Yang tetap dipakai (sudah ada)
Rak per kategori, kasir, 15 tempat berlevel (kolam/kebun/kandang/sangkar/terarium), hewan, pet, gelembung, efek.

## Perubahan kode yang kulakukan setelah gambarmu jadi
- WorldScene memuat `peta_utama` sebagai satu tekstur (bukan baking canvas) + lapisan `mask_depan`.
- Tabrakan, titik antre, titik karyawan tetap dari `anchors.json` (bila gambarmu menggeser, aku sesuaikan).
- Pemain/karyawan/pelanggan diganti ke animasi lembar sprite; arah kiri = cermin.
