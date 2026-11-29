// Dungeon: 30 level berurutan (bos tiap kelipatan 5) lalu Menara Abadi tanpa ujung. Level terbuka satu per satu.
// Memakai pet party, energi, dan hadiah dari Petualangan (rpg.js), tapi punya status sendiri di state.dungeon
// (dibuat saat pertama dipakai, tanpa migrasi). Murni logika tanpa DOM.
import { credit } from './ledger.js';
import { mulberry32, hashSeed } from './rng.js';
import { RARITIES, FEEDS, rollRarity, rollSize, feedOpen } from './farm.js';
import { rpgOf, partyPower, winChance, applyLoot, grantXp, lootText } from './rpg.js';

export { lootText };
export const MAX_LEVEL = 30;
export const BOSS_EVERY = 5;

export const REGIONS = [
  { id: 'gua', name: 'Gua Lembap', icon: '🕳️', from: 1, cat: 'kecil', boss: 'Raja Tikus Gua', minRar: 0 },
  { id: 'hutan', name: 'Hutan Gelap', icon: '🌑', from: 6, cat: 'burung', boss: 'Burung Hantu Raksasa', minRar: 1 },
  { id: 'rawa', name: 'Rawa Kabut', icon: '🌫️', from: 11, cat: 'reptil', boss: 'Naga Rawa', minRar: 1 },
  { id: 'gunung', name: 'Gunung Api', icon: '🌋', from: 16, cat: 'reptil', boss: 'Salamander Api', minRar: 2 },
  { id: 'es', name: 'Istana Es', icon: '❄️', from: 21, cat: 'ikan', boss: 'Paus Beku', minRar: 2 },
  { id: 'awan', name: 'Kuil Awan', icon: '⛩️', from: 26, cat: 'burung', boss: 'Phoenix Kuil', minRar: 3 },
];
export const ENDLESS = { id: 'abadi', name: 'Menara Abadi', icon: '🗼', cat: 'ikan', boss: 'Penjaga Menara', minRar: 3 };

export const regionOf = (lv) => REGIONS[Math.min(REGIONS.length - 1, Math.floor((lv - 1) / 5))];
export const isBossLevel = (lv) => lv % BOSS_EVERY === 0;
export const roomsOf = (lv) => (isBossLevel(lv) ? 4 : 3);
const baseOf = (lv) => 5 * Math.pow(1.12, lv - 1);
// Kekuatan musuh di ruang ke-n (1..rooms) level lv; ruang terakhir level bos x1.6.
export const enemyPower = (lv, room) => {
  const boss = isBossLevel(lv) && room === roomsOf(lv);
  return Math.round(baseOf(lv) * (1 + 0.1 * (room - 1)) * (boss ? 1.6 : 1) * 10) / 10;
};
// Menara Abadi: lantai f (1, 2, 3, ...). Bos tiap 5 lantai.
export const endlessPower = (f) => Math.round(baseOf(MAX_LEVEL) * 1.3 * Math.pow(1.07, f - 1) * (f % BOSS_EVERY === 0 ? 1.6 : 1) * 10) / 10;
export const energyCost = (lv) => (lv === 'abadi' || isBossLevel(lv) ? 2 : 1);

export function dungeonOf(e) {
  const s = e.state;
  s.dungeon ||= { cleared: {}, best: 0, run: null, last: null, runs: 0, rolls: 0 };
  const d = s.dungeon;
  d.cleared ||= {};
  return d;
}
export const highestCleared = (d) => Math.max(0, ...Object.keys(d.cleared).map(Number));
export const isUnlocked = (e, lv) => {
  const d = dungeonOf(e);
  if (lv === 'abadi') return !!d.cleared[MAX_LEVEL];
  return Number.isInteger(lv) && lv >= 1 && lv <= MAX_LEVEL && (lv === 1 || !!d.cleared[lv - 1]);
};
export const starsFor = (hp) => (hp >= 70 ? 3 : hp >= 40 ? 2 : 1);

const pickW = (rng, arr, w) => {
  const total = arr.reduce((s, x) => s + w(x), 0);
  let r = rng() * total;
  for (const x of arr) { r -= w(x); if (r <= 0) return x; }
  return arr[arr.length - 1];
};

function roomLoot(e, reg, lv, room, boss, rng) {
  const lvl = lv === 'abadi' ? MAX_LEVEL + room : lv;
  const kind = boss ? 'hewan' : pickW(rng, [['uang', 4], ['bibit', 3], ['pakan', 3], ['hewan', 2]], (x) => x[1])[0];
  if (kind === 'uang') return { k: 'uang', n: Math.round((300 + 150 * lvl) * (boss ? 2 : 1)) };
  if (kind === 'pakan') {
    const open = FEEDS.filter((f) => feedOpen(e, f));
    const f = pickW(rng, open, (x) => 1 + x.luck);
    return { k: 'pakan', id: f.id, n: 1 + (rng() < 0.5 ? 1 : 0) };
  }
  const all = e.unlockedItems();
  const cat = all.filter((it) => it.cat === reg.cat);
  const pool = cat.length ? cat : all;
  const it = pickW(rng, pool, (x) => x.tier);
  if (kind === 'bibit') return { k: 'bibit', id: it.id, n: 1 + (rng() < 0.4 ? 1 : 0) + (boss ? 1 : 0) };
  const luck = 2 + 0.5 * ((e.state.attrs && e.state.attrs.hoki) || 0) + 0.15 * lvl;
  let ri = Math.max(reg.minRar, rollRarity(rng, luck));
  if (boss) ri = Math.min(RARITIES.length - 1, ri + 1);
  return { k: 'hewan', id: it.id, rar: RARITIES[ri].id, size: rollSize(rng, 0.4) };
}

export function startDungeon(e, lv) {
  const d = dungeonOf(e);
  const r = rpgOf(e);
  if (d.run) throw new Error('Dungeon masih berjalan');
  if (r.run) throw new Error('Selesaikan Petualangan dulu');
  if (!isUnlocked(e, lv)) throw new Error('Level belum terbuka. Tamatkan level sebelumnya');
  if (partyPower(e) <= 0) throw new Error('Pasang minimal 1 pet di tab Inventori');
  const cost = energyCost(lv);
  if (r.energy < cost) throw new Error(`Energi kurang (butuh ${cost}). Pulih +2 tiap hari`);
  r.energy -= cost;
  d.runs += 1;
  d.last = null;
  d.run = { lv, room: 1, hp: 100, loot: [], log: [lv === 'abadi' ? 'Masuk Menara Abadi' : `Masuk Level ${lv}`], won: 0 };
  return d.run;
}

export const currentEnemy = (run) => {
  if (run.lv === 'abadi') return { power: endlessPower(run.room), boss: run.room % BOSS_EVERY === 0 };
  return { power: enemyPower(run.lv, run.room), boss: isBossLevel(run.lv) && run.room === roomsOf(run.lv) };
};

function finish(e, reason) {
  const d = dungeonOf(e);
  const run = d.run;
  const endless = run.lv === 'abadi';
  const keep = reason === 'kalah' ? Math.ceil(run.loot.length / 2) : run.loot.length;
  const got = applyLoot(e, run.loot.slice(0, keep));
  let stars = 0;
  let first = false;
  let bonus = 0;
  let mats = 0;
  if (!endless && reason === 'clear') {
    stars = starsFor(run.hp);
    const prev = d.cleared[run.lv] || 0;
    first = prev === 0;
    d.cleared[run.lv] = Math.max(prev, stars);
    if (first) {
      bonus = 2500 * run.lv * stars;
      credit(e.state.ledger, e.state.day, 'reward', bonus, `Bonus tamat Dungeon Level ${run.lv}`);
      if (isBossLevel(run.lv) && e.state.gear && e.state.gear.mats) {
        mats = 1 + Math.floor(run.lv / 10);
        e.state.gear.mats.kain = (e.state.gear.mats.kain || 0) + mats;
        e.state.gear.mats.logam = (e.state.gear.mats.logam || 0) + mats;
      }
    }
  }
  if (endless) {
    const reached = run.won;
    if (reached > d.best) d.best = reached;
  }
  const xp = Math.max(1, Math.round((6 + run.won * 4) * (reason === 'kalah' ? 0.5 : 1)));
  const ups = grantXp(e, xp);
  d.last = { lv: run.lv, reason, stars, first, loot: run.loot.slice(0, keep), lost: run.loot.length - keep, coins: got.coins + bonus, converted: got.converted, xp, ups: ups.length, mats, floors: endless ? run.won : 0 };
  d.run = null;
  if (e.noteMeta) e.noteMeta('rpg', { zone: 'dungeon', reason, won: run.won });
  return { over: true, summary: d.last };
}

// action: 'serang' | 'hati' | 'mundur'
export function dungeonStep(e, action) {
  const d = dungeonOf(e);
  const run = d.run;
  if (!run) throw new Error('Tidak ada dungeon yang berjalan');
  if (action === 'mundur') return finish(e, 'mundur');
  if (action !== 'serang' && action !== 'hati') throw new Error('Aksi tidak dikenal');
  const endless = run.lv === 'abadi';
  const reg = endless ? ENDLESS : regionOf(run.lv);
  const { power: E, boss } = currentEnemy(run);
  const P = partyPower(e);
  const rng = mulberry32(hashSeed(e.state.seed, 'dng', d.rolls));
  d.rolls += 1;
  if (rng() < winChance(P, E, action)) {
    run.won += 1;
    const n = boss ? 3 : 1;
    const items = [];
    for (let i = 0; i < n; i++) items.push(roomLoot(e, reg, run.lv, run.room, boss, rng));
    run.loot.push(...items);
    run.hp = Math.min(100, run.hp + 8);
    run.log.push(`Ruang ${run.room}: ${boss ? reg.boss : 'musuh'} kalah! ${items.map(lootText).join(', ')}`);
    if (!endless && run.room >= roomsOf(run.lv)) return finish(e, 'clear');
    run.room += 1;
    if (run.log.length > 12) run.log.splice(0, run.log.length - 12);
    return { win: true, over: false };
  }
  run.hp -= (action === 'hati' ? 15 : 30) + Math.round(rng() * 10);
  run.log.push(`Ruang ${run.room}: kalah bertarung, HP berkurang`);
  if (run.log.length > 12) run.log.splice(0, run.log.length - 12);
  if (run.hp <= 0) return finish(e, 'kalah');
  return { win: false, over: false };
}
