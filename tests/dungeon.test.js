import { describe, it, expect } from 'vitest';
import { GameEngine, newState } from '../src/core/engine.js';
import '../src/gearpatch.js';
import { auditLedger, credit } from '../src/core/ledger.js';
import { validateState, serialize, deserialize } from '../src/core/save.js';
import * as dg from '../src/core/dungeon.js';
import * as rpg from '../src/core/rpg.js';

const mk = (seed = 7) => {
  const e = new GameEngine(newState(seed));
  credit(e.state.ledger, 1, 'reward', 5_000_000, 'modal');
  e.state.pets.owned.push({ id: 900, kind: 'hoki', rarity: 'legendary', lv: 20 });
  e.state.pets.equipped = [900];
  return e;
};
const play = (e, lv, action = 'serang') => { dg.startDungeon(e, lv); let r; for (let i = 0; i < 80; i++) { r = dg.dungeonStep(e, action); if (r.over) break; } return r; };

describe('dungeon', () => {
  it('level terbuka satu per satu dan butuh energi', () => {
    const e = mk();
    expect(dg.isUnlocked(e, 1)).toBe(true);
    expect(dg.isUnlocked(e, 2)).toBe(false);
    expect(() => dg.startDungeon(e, 2)).toThrow(/belum terbuka/);
    expect(dg.isUnlocked(e, 'abadi')).toBe(false);
    const en = rpg.rpgOf(e).energy;
    dg.startDungeon(e, 1);
    expect(rpg.rpgOf(e).energy).toBe(en - 1);
    expect(() => dg.startDungeon(e, 1)).toThrow(/masih berjalan/);
  });
  it('tamat level memberi bintang, membuka level berikut, dan bonus hanya sekali', () => {
    const e = mk();
    const r = play(e, 1);
    expect(r.summary.reason).toBe('clear');
    expect(dg.dungeonOf(e).cleared[1]).toBeGreaterThanOrEqual(1);
    expect(dg.isUnlocked(e, 2)).toBe(true);
    expect(r.summary.first).toBe(true);
    rpg.rpgOf(e).energy = 5;
    const r2 = play(e, 1);
    expect(r2.summary.first).toBe(false);
    expect(auditLedger(e.state.ledger)).toEqual([]);
    expect(validateState(e.state)).toEqual([]);
  });
  it('level 5 adalah bos dengan 4 ruang dan musuh lebih kuat', () => {
    expect(dg.isBossLevel(5)).toBe(true);
    expect(dg.roomsOf(5)).toBe(4);
    expect(dg.roomsOf(4)).toBe(3);
    expect(dg.enemyPower(5, 4)).toBeGreaterThan(dg.enemyPower(5, 3) * 1.4);
    expect(dg.energyCost(5)).toBe(2);
    expect(dg.enemyPower(30, 4)).toBeGreaterThan(dg.enemyPower(1, 3) * 10);
  });
  it('Menara Abadi terbuka setelah level 30 dan mencatat lantai terbaik', () => {
    const e = mk();
    const d = dg.dungeonOf(e);
    for (let i = 1; i <= 30; i++) d.cleared[i] = 1;
    expect(dg.isUnlocked(e, 'abadi')).toBe(true);
    e.state.pets.owned[0].lv = 20;
    dg.startDungeon(e, 'abadi');
    for (let i = 0; i < 6 && d.run; i++) dg.dungeonStep(e, 'serang');
    if (d.run) dg.dungeonStep(e, 'mundur');
    expect(d.run).toBe(null);
    expect(d.best).toBe(d.last.floors);
    expect(d.best).toBeGreaterThan(0);
    expect(validateState(e.state)).toEqual([]);
  });
  it('kalah hanya membawa separuh hadiah; data lolos simpan-muat', () => {
    const e = mk(3);
    e.state.pets.owned[0] = { id: 900, kind: 'hoki', rarity: 'common', lv: 1 };
    const d = dg.dungeonOf(e);
    for (let i = 1; i <= 24; i++) d.cleared[i] = 1;
    dg.startDungeon(e, 25);
    let r; for (let i = 0; i < 40; i++) { r = dg.dungeonStep(e, 'serang'); if (r.over) break; }
    expect(r.over).toBe(true);
    expect(r.summary.reason).toBe('kalah');
    const back = deserialize(serialize(e.state));
    expect(validateState(back)).toEqual([]);
  });
});
