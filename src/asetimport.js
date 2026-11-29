// Tombol "Pasang aset gambar": muncul hanya bila aset kustom belum ditemukan (belum ada di server dan belum dipasang).
// Pengguna memilih berkas aset.tar.gz dari perangkatnya; isinya disimpan di perangkat (IndexedDB) lalu game dimuat ulang.
import { probeAssets, importPack, ATLAS } from './aset.js';

function mount() {
  const btn = document.createElement('button');
  btn.textContent = 'Pasang aset gambar';
  btn.style.cssText = 'position:fixed;left:8px;bottom:calc(env(safe-area-inset-bottom,0px) + 84px);z-index:60;background:#ffe6a8;color:#3b2a1c;border:3px solid #3b2a1c;border-radius:12px;padding:8px 12px;font:700 13px "Trebuchet MS",system-ui,sans-serif;box-shadow:0 2px 0 #3b2a1c;max-width:70vw';
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.gz,.tgz,.tar.gz,application/gzip,application/x-gzip,application/x-tar,application/octet-stream';
  input.style.display = 'none';
  btn.onclick = () => input.click();
  input.onchange = async () => {
    const f = input.files && input.files[0];
    if (!f) return;
    btn.disabled = true;
    btn.textContent = 'Memasang aset, jangan ditutup...';
    try {
      const n = await importPack(f);
      btn.textContent = `Selesai (${n} berkas). Memuat ulang...`;
      setTimeout(() => location.reload(), 900);
    } catch (err) {
      btn.disabled = false;
      btn.textContent = `Gagal: ${err.message}. Coba lagi`;
    }
  };
  document.body.append(btn, input);
}

if (typeof document !== 'undefined') {
  probeAssets().then(() => {
    if (Object.keys(ATLAS).length) return;
    if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  });
}
