// Membuka aset gambar dan suara sebelum build.
// Aset (webp, mp3) terlalu besar untuk dikirim lewat alat commit teks, jadi dikemas dalam SATU berkas
// aset.tar.gz di akar repo. Isinya: folder aset/ (atlas, suara, loading) dan root/ (ikon aplikasi PWA).
// Skrip ini memasukkannya ke public/ supaya ikut terdeploy. Bila berkasnya tidak ada, build tetap lanjut.
import { existsSync, mkdirSync, readdirSync, copyFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const archive = 'aset.tar.gz';
if (!existsSync(archive)) {
  console.log(`[aset] ${archive} tidak ditemukan, dilewati`);
} else {
  try {
    mkdirSync('public', { recursive: true });
    execFileSync('tar', ['-xzf', archive, '-C', 'public'], { stdio: 'inherit' });
    if (existsSync('public/root')) {
      for (const f of readdirSync('public/root')) copyFileSync(`public/root/${f}`, `public/${f}`);
      rmSync('public/root', { recursive: true, force: true });
    }
    console.log('[aset] aset dibuka ke public/aset/ dan ikon aplikasi diperbarui');
  } catch (err) {
    console.warn('[aset] gagal membuka aset, build dilanjutkan tanpa aset kustom:', err.message);
  }
}
