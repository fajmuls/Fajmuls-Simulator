// Suara dan musik dari berkas MP3 buatan pengguna (server /aset/audio/ atau paket yang dipasang dalam game).
// Menggantikan suara sintetis di audio.js. Bila berkasnya belum ada, suara sintetis lama dipakai sebagai cadangan.
import { audio } from './audio.js';
import { probeAssets, assetUrl, hasPack, hasFile } from './aset.js';

// nama suara di game -> berkas
const SFX = {
  click: 'SFX_Klik', buy: 'SFX_Koin', coin: 'SFX_Koin', ok: 'SFX_Panen', panen: 'SFX_Panen',
  err: 'SFX_Kalah', bad: 'SFX_Kalah', kalah: 'SFX_Kalah', star: 'SFX_Menang', menang: 'SFX_Menang',
  upgrade: 'SFX_Level_Up', open: 'SFX_Toko_Buka', close: 'SFX_Toko_Buka', day: 'SFX_Toko_Buka',
  telur: 'SFX_Telur_Retak', help: 'SFX_Pertolongan',
  kucing: 'SFX_Hewan_Kucing', anjing: 'SFX_Hewan_Anjing', burung: 'SFX_Hewan_Burung',
  hatch: 'SFX_Hatch', notif: 'SFX_Notifikasi', reward: 'SFX_Reward',
};
const BGM = { menu: 'BGM_Menu', toko: 'BGM_Toko', petualangan: 'BGM_Petualangan' };

let avail = null; // null = sedang dicek, true = berkas ada, false = tidak ada
let unlocked = false;
let track = 'menu';
let lastCoin = 0;
const bgmEls = {};
const sfxEls = {};

const el = (map, name, loop) => {
  if (!map[name]) { const a = new Audio(assetUrl(`audio/${name}.mp3`)); a.preload = 'auto'; a.loop = !!loop; map[name] = a; }
  return map[name];
};

function applyBgm() {
  if (!avail) return;
  for (const name of Object.values(BGM)) {
    const a = el(bgmEls, name, true);
    const want = unlocked && !audio.muted && !document.hidden && name === BGM[track];
    a.volume = Math.max(0, Math.min(1, audio.musicVol * 0.6));
    if (want) { if (a.paused) a.play().catch(() => {}); } else if (!a.paused) a.pause();
  }
}

const play0 = audio.play.bind(audio);
audio.play = function play(name) {
  if (avail === false) return play0(name);
  if (!avail) return undefined;
  if (this.muted || this.sfxVol <= 0) return undefined;
  const f = SFX[name];
  if (!f) return undefined;
  if (f === 'SFX_Koin') { const now = Date.now(); if (now - lastCoin < 70) return undefined; lastCoin = now; }
  const a = el(sfxEls, f).cloneNode();
  a.volume = Math.max(0, Math.min(1, this.sfxVol));
  a.play().catch(() => {});
  return undefined;
};

// Dipanggil oleh peta: menu (idle), toko (hari berjalan), petualangan (sedang di dungeon).
audio.setTrack = function setTrack(t) {
  if (!BGM[t] || track === t) return;
  track = t;
  applyBgm();
};

const start0 = audio.startMusic.bind(audio);
audio.startMusic = function startMusic() { if (avail === false) start0(); };

const unlock0 = audio.unlock.bind(audio);
audio.unlock = function unlock() {
  const r = unlock0();
  unlocked = true;
  applyBgm();
  return r;
};

const vol0 = audio.applyVolumes.bind(audio);
audio.applyVolumes = function applyVolumes() { vol0(); applyBgm(); };

if (typeof document !== 'undefined') document.addEventListener('visibilitychange', applyBgm);

// Cek ketersediaan setelah daftar aset dikenali: paket terpasang, atau berkas di server.
probeAssets()
  .then(async () => {
    if (hasPack()) return hasFile('audio/SFX_Klik.mp3');
    try {
      const r = await fetch(assetUrl('audio/SFX_Klik.mp3'), { method: 'HEAD' });
      return r.ok && /audio/.test(r.headers.get('content-type') || '');
    } catch { return false; }
  })
  .catch(() => false)
  .then((v) => {
    avail = !!v;
    if (avail) { audio.stopMusic(); applyBgm(); } else if (unlocked) start0();
  });
