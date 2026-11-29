// Hadiah harian, misi per kota, Buku Koleksi ekspedisi, dan tantangan mingguan.
// Semuanya disimpan lokal di state.meta (dibuat saat pertama dipakai, tanpa menaikkan versi data).
// Fungsi murni menerima engine `e`; tanggal dikirim dari luar supaya bisa diuji.
import { credit } from './ledger.js';
import { mulberry32, hashSeed } from './rng.js';
import { ITEMS } from './catalog.js';
import { CITIES, DESTS, getCity, getDest } from './world2.js';
import { ZONES } from './rpg.js';

export const newMeta = () => ({
  login: { date: '', streak: 0, best: 0, total: 0 },
  cityQ: {},
  exped: { found: {}, trips: {}, claimed: {} },
  weekly: null,
});

export function metaOf(e) {
  const s = e.state;
  s.meta ||= newMeta();
  const m = s.meta;
  m.login ||= { date: '', streak: 0, best: 0, total: 0 };
  m.cityQ ||= {};
  m.exped ||= { found: {}, trips: {}, claimed: {} };
  return m;
}

const scale = (e) => Math.max(1, e.state.shopLevel + e.state.stars - 1);
const roundTo = (v, k) => Math.max(k, Math.round(v / k) * k);

// ---------- Hadiah login harian (streak 7 hari, memakai tanggal perangkat) ----------
export const LOGIN_DAYS = [
  { day: 1, base: 2000 }, { day: 2, base: 3000 }, { day: 3, base: 4500 }, { day: 4, base: 6000 },
  { day: 5, base: 8000 }, { day: 6, base: 11000 }, { day: 7, base: 20000, points: 1 },
];
export const loginReward = (e, day) => {
  const d = LOGIN_DAYS[day - 1];
  return { cash: roundTo(d.base * (1 + 0.35 * (scale(e) - 1)), 100), points: d.points || 0 };
};
const dayNum = (str) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str || '');
  return m ? Math.round(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000) : null;
};
export const dateKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function loginStatus(e, date) {
  const L = metaOf(e).login;
  const t = dayNum(date);
  const l = dayNum(L.date);
  if (t === null) return { canClaim: false, streak: L.streak, next: 1, reward: loginReward(e, 1), reason: 'bad' };
  if (l !== null && t < l) return { canClaim: false, streak: L.streak, next: (L.streak % 7) + 1, reward: loginReward(e, (L.streak % 7) + 1), reason: 'clock' };
  if (l === t) return { canClaim: false, streak: L.streak, next: (L.streak % 7) + 1, reward: loginReward(e, (L.streak % 7) + 1), reason: 'claimed' };
  const next = l !== null && t - l === 1 ? (L.streak % 7) + 1 : 1;
  return { canClaim: true, streak: L.streak, next, reset: l !== null && t - l > 1 && L.streak > 0, reward: loginReward(e, next) };
}

export function claimLogin(e, date) {
  const st = loginStatus(e, date);
  if (!st.canClaim) throw new Error(st.reason === 'clock' ? 'Tanggal perangkat mundur, hadiah belum bisa diambil' : 'Hadiah hari ini sudah diambil');
  const L = metaOf(e).login;
  L.date = date; L.streak = st.next; L.best = Math.max(L.best, L.streak); L.total += 1;
  credit(e.state.ledger, e.state.day, 'reward', st.reward.cash, `Hadiah login hari ke-${st.next}`);
  if (st.reward.points) e.state.bonusPoints = (e.state.bonusPoints || 0) + st.reward.points;
  return st.reward;
}

// ---------- Misi per kota ----------
export const cityQuests = (c) => {
  const base = c.cost || 120000;
  return [
    { id: 'days', text: 'Buka toko', unit: 'hari', need: 5, reward: Math.round(base * 0.03), get: (st) => st.days },
    { id: 'rev', text: 'Kumpulkan omzet', unit: 'Rp', need: Math.round(base * 0.6), reward: Math.round(base * 0.08), money: true, get: (st) => st.revenue },
    { id: 'best', text: 'Omzet terbaik sehari', unit: 'Rp', need: Math.round(base * 0.08), reward: Math.round(base * 0.05), money: true, get: (st) => st.best },
    { id: 'days2', text: 'Buka toko', unit: 'hari', need: 20, reward: Math.round(base * 0.1), get: (st) => st.days },
  ];
};
export function cityQuestList(e) {
  const m = metaOf(e);
  const cs = e.state.cities;
  return CITIES.filter((c) => cs.owned[c.id]).map((c) => {
    const st = cs.stats[c.id] || { days: 0, revenue: 0, best: 0 };
    return { city: c, quests: cityQuests(c).map((q) => ({ ...q, have: q.get(st), done: q.get(st) >= q.need, claimed: !!m.cityQ[c.id]?.[q.id] })) };
  });
}
export function claimCityQuest(e, cityId, qid) {
  const entry = cityQuestList(e).find((x) => x.city.id === cityId);
  const q = entry?.quests.find((x) => x.id === qid);
  if (!q) throw new Error('Misi tidak ada');
  if (!q.done) throw new Error('Misi belum selesai');
  if (q.claimed) throw new Error('Hadiah sudah diambil');
  const m = metaOf(e);
  (m.cityQ[cityId] ||= {})[qid] = true;
  credit(e.state.ledger, e.state.day, 'reward', q.reward, `Misi ${entry.city.name}`);
  return q.reward;
}

// ---------- Buku Koleksi ekspedisi ----------
export const destPool = (d) => ITEMS.filter((i) => d.cats.includes(i.cat) && i.tier >= 2);
export const EXPED_MILES = [
  { id: 'm1', text: 'Temukan 3 spesies', mult: 10, need: () => 3 },
  { id: 'm2', text: 'Temukan separuh spesies', mult: 20, need: (n) => Math.ceil(n / 2) },
  { id: 'm3', text: 'Lengkapi semua spesies', mult: 50, need: (n) => n },
];
export function expedBook(e) {
  const m = metaOf(e).exped;
  return DESTS.map((d) => {
    const pool = destPool(d);
    const found = Object.keys(m.found[d.id] || {}).filter((id) => pool.some((p) => p.id === id));
    return {
      dest: d, pool, found, trips: m.trips[d.id] || 0,
      miles: EXPED_MILES.map((x) => ({ ...x, need: x.need(pool.length), reward: d.cost * x.mult, done: found.length >= x.need(pool.length), claimed: !!m.claimed[`${d.id}:${x.id}`] })),
    };
  });
}
export function claimExpedMilestone(e, destId, mid) {
  const b = expedBook(e).find((x) => x.dest.id === destId);
  const x = b?.miles.find((y) => y.id === mid);
  if (!x) throw new Error('Pencapaian tidak ada');
  if (!x.done) throw new Error('Belum tercapai');
  if (x.claimed) throw new Error('Hadiah sudah diambil');
  metaOf(e).exped.claimed[`${destId}:${mid}`] = true;
  credit(e.state.ledger, e.state.day, 'reward', x.reward, `Koleksi ${b.dest.name}`);
  return x.reward;
}

// ---------- Tantangan mingguan (minggu = 7 hari permainan) ----------
export const weekOf = (day) => Math.floor((Math.max(1, day) - 1) / 7);
function makeWeek(e) {
  const s = e.state;
  const week = weekOf(s.day);
  const rng = mulberry32(hashSeed(s.seed, 'weekly', week));
  const avg = Math.max(5000, Math.round((s.stats.revenue || 0) / Math.max(1, s.day - 1)));
  const zone = ZONES[Math.floor(rng() * ZONES.length)];
  const goals = [];
  const pickA = rng();
  if (pickA < 0.34) goals.push({ id: 'g1', kind: 'runs', text: 'Selesaikan petualangan', need: 2 + Math.floor(rng() * 3), reward: roundTo(avg * 2, 500) });
  else if (pickA < 0.67) goals.push({ id: 'g1', kind: 'wins', text: 'Kalahkan musuh di Petualangan', need: 6 + Math.floor(rng() * 7), reward: roundTo(avg * 2, 500) });
  else goals.push({ id: 'g1', kind: 'clear', text: `Tamatkan ${zone.name}`, need: 1, zone: zone.id, reward: roundTo(avg * 3, 500) });
  goals.push({ id: 'g2', kind: 'exped', text: 'Selesaikan ekspedisi yang berhasil', need: 1 + Math.floor(rng() * 2), reward: roundTo(avg * 2, 500) });
  goals.push({ id: 'g3', kind: 'rev', text: 'Raih omzet minggu ini', need: roundTo(avg * 7 * 1.1, 500), money: true, reward: roundTo(avg * 3, 500) });
  return { week, goals: goals.map((g) => ({ ...g, have: 0, claimed: false })), bonus: roundTo(avg * 4, 500), bonusClaimed: false };
}
export function weeklyOf(e) {
  const m = metaOf(e);
  if (!m.weekly || m.weekly.week !== weekOf(e.state.day)) m.weekly = makeWeek(e);
  return m.weekly;
}
export function claimWeekly(e, goalId) {
  const w = weeklyOf(e);
  if (goalId === 'bonus') {
    if (w.bonusClaimed) throw new Error('Bonus sudah diambil');
    if (!w.goals.every((g) => g.claimed)) throw new Error('Ambil dulu semua hadiah tantangan');
    w.bonusClaimed = true;
    credit(e.state.ledger, e.state.day, 'reward', w.bonus, 'Bonus tantangan mingguan');
    return w.bonus;
  }
  const g = w.goals.find((x) => x.id === goalId);
  if (!g) throw new Error('Tantangan tidak ada');
  if (g.have < g.need) throw new Error('Tantangan belum selesai');
  if (g.claimed) throw new Error('Hadiah sudah diambil');
  g.claimed = true;
  credit(e.state.ledger, e.state.day, 'reward', g.reward, 'Tantangan mingguan');
  return g.reward;
}

// Dipanggil dari engine/rpg saat ada kejadian. Selalu aman (tidak melempar).
export function note(e, kind, data = {}) {
  try {
    const m = metaOf(e);
    const w = weeklyOf(e);
    const add = (k, n, zone) => { for (const g of w.goals) if (g.kind === k && (!g.zone || g.zone === zone)) g.have = Math.min(g.need, g.have + n); };
    if (kind === 'day') add('rev', Math.max(0, data.revenue || 0));
    else if (kind === 'rpg') {
      add('runs', 1);
      add('wins', data.won || 0);
      if (data.reason === 'clear') add('clear', 1, data.zone);
    } else if (kind === 'exped' && !data.failed) {
      add('exped', 1);
      const d = getDest(data.dest);
      if (d) {
        m.exped.trips[d.id] = (m.exped.trips[d.id] || 0) + 1;
        const f = (m.exped.found[d.id] ||= {});
        for (const a of data.animals || []) f[a.itemId] = true;
      }
    }
  } catch { /* hadiah tambahan tidak boleh merusak alur permainan */ }
}
export { getCity };
