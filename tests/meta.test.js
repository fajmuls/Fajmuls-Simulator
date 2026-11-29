import { describe, it, expect } from 'vitest';
import { GameEngine, newState } from '../src/core/engine.js';
import '../src/gearpatch.js';
import { auditLedger, credit } from '../src/core/ledger.js';
import { validateState, serialize, deserialize } from '../src/core/save.js';
import * as rpg from '../src/core/rpg.js';

const mk = (seed = 3) => { const e = new GameEngine(newState(seed)); credit(e.state.ledger, 1, 'reward', 9_000_000, 'modal tes'); return e; };
const day = (e) => { e.startDay(); return e.endDay(); };

describe('hadiah login harian', () => {
  it('streak naik tiap hari berurutan, reset bila bolos, dan tidak bisa diambil dua kali', () => {
    const e = mk();
    const c0 = e.state.ledger.balance;
    e.claimLogin('2026-11-01');
    expect(e.state.ledger.balance).toBeGreaterThan(c0);
    expect(() => e.claimLogin('2026-11-01')).toThrow();
    e.claimLogin('2026-11-02');
    expect(e.state.meta.login.streak).toBe(2);
    e.claimLogin('2026-11-05'); // bolos
    expect(e.state.meta.login.streak).toBe(1);
    expect(e.state.meta.login.best).toBe(2);
    expect(auditLedger(e.state.ledger)).toEqual([]);
    expect(validateState(e.state)).toEqual([]);
  });
  it('hari ke-7 memberi poin skill dan putaran kembali ke 1; jam mundur ditolak', () => {
    const e = mk();
    const p0 = e.state.bonusPoints || 0;
    for (let d = 1; d <= 7; d++) e.claimLogin(`2026-12-0${d}`);
    expect(e.state.meta.login.streak).toBe(7);
    expect(e.state.bonusPoints).toBe(p0 + 1);
    e.claimLogin('2026-12-08');
    expect(e.state.meta.login.streak).toBe(1);
    expect(() => e.claimLogin('2026-12-01')).toThrow(/mundur/);
    expect(e.loginStatus('bukan-tanggal').canClaim).toBe(false);
  });
});

describe('misi kota', () => {
  it('hadiah hanya bisa diambil setelah selesai dan sekali saja', () => {
    const e = mk();
    const home = e.cityQuests()[0];
    expect(home.city.id).toBe('pusat');
    expect(() => e.claimCityQuest('pusat', 'days')).toThrow(/belum/);
    for (let i = 0; i < 5; i++) day(e);
    const b = e.state.ledger.balance;
    e.claimCityQuest('pusat', 'days');
    expect(e.state.ledger.balance).toBeGreaterThan(b);
    expect(() => e.claimCityQuest('pusat', 'days')).toThrow(/sudah/);
    expect(auditLedger(e.state.ledger)).toEqual([]);
  });
});

describe('koleksi ekspedisi dan tantangan mingguan', () => {
  it('ekspedisi sukses mencatat spesies dan menaikkan tantangan', () => {
    const e = mk(11);
    e.state.crew.licenses.kasir = true;
    e.state.crew.hired.push({ uid: e.state.crew.nextUid++, type: 'kasir', lvl: 3 });
    e.state.shopLevel = 5;
    for (const id of ['perkutut', 'kenari', 'kelinci', 'marmut']) e.state.species[id] = true;
    e.state.stars = 5;
    for (let t = 0; t < 12; t++) { e.sendExpedition(e.state.crew.hired[0].uid, 'hutan', 1); day(e); }
    const hutan = e.expedBook().find((b) => b.dest.id === 'hutan');
    expect(hutan.trips).toBeGreaterThan(0);
    expect(hutan.found.length).toBeGreaterThan(0);
    const w = e.weekly();
    expect(w.goals.some((g) => g.kind === 'exped')).toBe(true);
    expect(validateState(e.state)).toEqual([]);
  });
  it('tantangan Petualangan terisi dari run dan hadiah hanya sekali', () => {
    const e = mk(4);
    const w = e.weekly();
    const g = w.goals.find((x) => x.kind === 'rev');
    g.have = g.need;
    const b = e.state.ledger.balance;
    e.claimWeekly(g.id);
    expect(e.state.ledger.balance).toBe(b + g.reward);
    expect(() => e.claimWeekly(g.id)).toThrow();
    expect(() => e.claimWeekly('bonus')).toThrow();
    for (const x of w.goals) { x.have = x.need; if (!x.claimed) e.claimWeekly(x.id); }
    e.claimWeekly('bonus');
    expect(() => e.claimWeekly('bonus')).toThrow();
    expect(auditLedger(e.state.ledger)).toEqual([]);
  });
  it('minggu berganti membuat tantangan baru, dan data lolos simpan-muat', () => {
    const e = mk(5);
    const w1 = e.weekly().week;
    e.state.day = 8;
    expect(e.weekly().week).toBe(w1 + 1);
    const back = deserialize(serialize(e.state));
    expect(validateState(back)).toEqual([]);
    expect(back.meta.weekly.week).toBe(w1 + 1);
  });
  it('catatan run Petualangan menaikkan tantangan runs/wins', () => {
    const e = mk(6);
    const w = e.weekly();
    w.goals[0] = { id: 'g1', kind: 'runs', text: 't', need: 2, reward: 1000, have: 0, claimed: false };
    e.noteMeta('rpg', { zone: rpg.ZONES[0].id, reason: 'mundur', won: 1 });
    e.noteMeta('rpg', { zone: rpg.ZONES[0].id, reason: 'clear', won: 4 });
    expect(e.weekly().goals[0].have).toBe(2);
  });
});
