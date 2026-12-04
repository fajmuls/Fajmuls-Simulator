// Bandingkan varian penyetelan tanpa mengubah kode: node tools/balance-variants.mjs
import { GameEngine, newState } from '../src/core/engine.js';
import { RARITIES, FEEDS, SLOT_COSTS } from '../src/core/farm.js';
import { UPGRADES, ITEMS, STAR_THRESH, SHOP_LEVELS } from '../src/core/catalog.js';
import { makeClock, farmRound, serveDay } from '../tests/farmbot.js';

const base = { mult: RARITIES.map((r) => r.mult), luck: FEEDS.map((f) => f.luck) };
const baseSt = STAR_THRESH.slice(), baseSc = SLOT_COSTS.slice(), baseUnlock = ITEMS.map((i) => i.unlockCost);
const baseShop = SHOP_LEVELS.map((l) => l.cost);
const L = [1, 1.35, 1.9, 2.8, 4, 6, 10];
const variants = {
  V0_kini_(sudah_V10): () => ({ m: base.mult, l: base.luck, st: baseSt, sc: baseSc, un: 1 }),
  V4_landai: () => ({ m: L, l: base.luck, st: baseSt, sc: baseSc, un: 1 }),
  V7_landai_bintang_lahan: () => ({ m: L, l: base.luck, st: [0, 18, 42, 70, 92], sc: [0, 0, 0, 6000, 15000, 40000, 130000, 320000, 700000, 1200000], un: 1 }),
  V9_mahal: () => ({ m: L, l: base.luck, st: [0, 18, 42, 70, 92], sc: [0, 0, 0, 6000, 15000, 40000, 150000, 450000, 1100000, 2200000], un: 'big', shop: [1, 1, 1, 2, 2.5] }),
  V10_mahal2: () => ({ m: L, l: base.luck, st: [0, 18, 42, 70, 92], sc: [0, 0, 0, 6000, 15000, 50000, 220000, 700000, 1800000, 3600000], un: 'big', shop: [1, 1, 1.3, 3, 4] }),
  V8_plus_spesies: () => ({ m: L, l: base.luck, st: [0, 18, 42, 70, 92], sc: [0, 0, 0, 6000, 15000, 40000, 130000, 320000, 700000, 1200000], un: 1.6 }),
};
const checkpoints = [10, 20, 40, 60, 100, 150];
for (const [name, fn] of Object.entries(variants)) {
  const { m, l, st, sc, un, shop } = fn();
  RARITIES.forEach((r, i) => { r.mult = m[i]; }); FEEDS.forEach((f, i) => { f.luck = l[i]; });
  st.forEach((v, i) => { STAR_THRESH[i] = v; }); sc.forEach((v, i) => { SLOT_COSTS[i] = v; }); ITEMS.forEach((it, i) => { it.unlockCost = Math.round(baseUnlock[i] * (un === 'big' ? (baseUnlock[i] >= 100000 ? 2.4 : baseUnlock[i] >= 30000 ? 1.5 : 1) : un)); });
  SHOP_LEVELS.forEach((lv, i) => { lv.cost = Math.round(baseShop[i] * (shop ? shop[i] : 1)); });
  const agg = {}; const stars = {}; const ms = { bintang5: [], toko5: [], lahan10: [], spesies: [], upgrade: [] };
  for (const seed of [1, 2, 3, 4]) {
    const e = new GameEngine(newState(seed)); const clock = makeClock(e);
    const done = {};
    for (let d = 1; d <= 150; d++) {
      for (let r = 0; r < 3; r++) farmRound(e, clock);
      serveDay(e);
      const st = e.state, mark = (k, c) => { if (c && !done[k]) { done[k] = d; ms[k].push(d); } };
      mark('bintang5', st.stars >= 5); mark('toko5', st.shopLevel >= 5); mark('lahan10', st.farm.slots.length >= 10);
      mark('spesies', ITEMS.every((it) => e.isUnlocked(it.id))); mark('upgrade', UPGRADES.every((u) => e.upgradeCost(u.id) === null));
      if (checkpoints.includes(d)) { (agg[d] ||= []).push(e.state.ledger.balance); (stars[d] ||= []).push(e.state.stars); }
    }
  }
  const med = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
  const md = (a) => (a.length ? med(a) : '>150');
  console.log(name.padEnd(14), checkpoints.map((d) => `d${d}:${Math.round(med(agg[d]) / 1000)}k★${med(stars[d])}`).join('  '), '| selesai hari:', Object.entries(ms).map(([k, a]) => `${k}=${md(a)}`).join(' '));
}
