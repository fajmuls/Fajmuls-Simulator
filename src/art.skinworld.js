// Lapisan kulit gambar untuk ikon statistik dan event (art.world.js). Lihat art.skin.js.
import * as base from '/src/art.world.js';
import { frameSVG } from './aset.js';

export * from '/src/art.world.js';

const STAT_FRAME = {
  sound: 'hud_suara_on', mute: 'hud_suara_off', quest: 'menu_misi', story: 'menu_cerita', harvest: 'hud_panen',
  stop: 'hud_jeda', play: 'hud_kec_1', coin: 'hud_koin', star: 'hud_bintang', heart: 'hud_reputasi', day: 'hud_hari',
  clock: 'hud_jam', energy: 'hud_energi', check: 'hud_centang', warn: 'hud_panen',
};
export function statIconSVG(name, ...rest) {
  const f = STAT_FRAME[name];
  return (f && frameSVG(f, 96)) || base.statIconSVG(name, ...rest);
}

// Ikon event: dicocokkan dari id event; yang tidak dikenal memakai gambar lama.
const eventFrame = (id) => {
  const k = String(id).toLowerCase();
  if (k === 'cerah' || k.includes('biasa')) return 'event_biasa';
  if (k.includes('subur') || k.includes('panen')) return 'event_subur';
  if (k.includes('lomba') || k.includes('kontes')) return 'event_lomba';
  if (k.includes('hujan') || k.includes('badai')) return 'event_hujan';
  if (k.includes('festival') || k.includes('pesta')) return 'event_festival';
  if (k.includes('libur')) return 'event_libur';
  if (k.includes('murah') || k.includes('diskon') || k.includes('obral') || k.includes('grosir')) return 'event_pasar_murah';
  if (k.includes('inspeksi') || k.includes('pajak') || k.includes('periksa')) return 'event_inspeksi';
  return null;
};
export const EVENT_ICONS = new Proxy(base.EVENT_ICONS, {
  get(target, key) {
    if (typeof key !== 'string') return target[key];
    const f = eventFrame(key);
    return (f && frameSVG(f, 96)) || target[key];
  },
});

// Pak Pasar (NPC cerita) memakai gambar manajer.
export function npcSVG(...rest) {
  return frameSVG('staf_manajer', 96) || base.npcSVG(...rest);
}
