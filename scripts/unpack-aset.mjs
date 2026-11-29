// Membuka aset gambar dan suara sebelum build.
// Aset (webp, mp3) terlalu besar untuk dikirim lewat alat commit teks, jadi dikemas dalam SATU berkas
// aset.tar.gz di akar repo. Skrip ini memasukkannya ke public/aset/ supaya ikut terdeploy.
// Bila berkasnya tidak ada, build tetap lanjut dan game memakai cadangan.
import { existsSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const archive = 'aset.tar.gz';
if (!existsSync(archive)) {
  console.log(`[aset] ${archive} tidak ditemukan, dilewati`);
} else {
  try {
    mkdirSync('public', { recursive: true });
    execFileSync('tar', ['-xzf', archive, '-C', 'public'], { stdio: 'inherit' });
    console.log('[aset] aset dibuka ke public/aset/');
  } catch (err) {
    console.warn('[aset] gagal membuka aset, build dilanjutkan tanpa aset kustom:', err.message);
  }
}
