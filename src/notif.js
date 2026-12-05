// Notifikasi panen siap (best effort). Dijadwalkan saat aplikasi pindah ke latar belakang; hanya jalan selama
// browser/PWA masih hidup di latar. Tidak mengubah state game.
const KEY = 'fajmuls:notif';
let timer = null;

export const notifSupported = () => typeof Notification !== 'undefined';
export const notifOn = () => { try { return localStorage.getItem(KEY) === '1' && notifSupported() && Notification.permission === 'granted'; } catch { return false; } };

export async function setNotif(on) {
  if (!notifSupported()) return false;
  if (on && Notification.permission !== 'granted') { const p = await Notification.requestPermission(); if (p !== 'granted') on = false; }
  try { localStorage.setItem(KEY, on ? '1' : '0'); } catch { /* abaikan */ }
  return on;
}

const nextReady = (engine) => {
  let best = Infinity;
  for (const slot of engine.state.farm.slots) for (const s of slot || []) if (s.readyAt > engine.now() && s.readyAt < best) best = s.readyAt;
  return best === Infinity ? null : best - engine.now();
};

async function fire() {
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    const opts = { body: 'Ada hewan yang siap dipanen di Kebun.', icon: 'icon-192.png', tag: 'panen' };
    if (reg) reg.showNotification('Pasar Satwa', opts); else new Notification('Pasar Satwa', opts);
  } catch { /* abaikan */ }
}

export function initNotif(engine) {
  document.addEventListener('visibilitychange', () => {
    clearTimeout(timer);
    if (!document.hidden || !notifOn()) return;
    const ms = nextReady(engine);
    if (ms != null && ms < 6 * 3600e3) timer = setTimeout(fire, Math.max(1000, ms));
  });
}
