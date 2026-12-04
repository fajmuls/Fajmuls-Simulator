import { describe, it, expect } from 'vitest';
import { NavGrid } from '../src/game/nav.js';
import { INT_SPAWN, INT_EXIT, addInteriorNav } from '../src/game/interiors.js';
import { PLOTS, NAV_W, WORLD, CELL, plotFront, THIEF_ENTRY, SPOTS, rackX, RACK_Y, ENTRY_X, ROAD_Y, QUEUE_Y, slotX, zoneOf } from '../src/game/worldmap.js';
import { CATEGORIES } from '../src/core/catalog.js';

const pathLen = (p, s) => { let a = s; let L = 0; for (const q of p) { L += Math.hypot(q.x - a.x, q.y - a.y); a = q; } return L; };

describe('NavGrid', () => {
  it('menghindari dinding dan lewat celah', () => {
    const g = new NavGrid(200, 100, 10);
    g.addRect(95, 0, 10, 100);
    g.clearRect(95, 40, 10, 20);
    const p = g.find(20, 50, 180, 50);
    expect(p.length).toBeGreaterThan(0);
    expect(p.at(-1)).toMatchObject({ x: 180, y: 50 });
    expect(g.los(20, 20, 180, 20)).toBe(false);
  });
  it('tujuan di dalam dinding diarahkan ke titik terdekat', () => {
    const g = new NavGrid(100, 100, 10);
    g.addRect(40, 40, 20, 20);
    const p = g.find(5, 5, 50, 50);
    expect(g.walkable(p.at(-1).x, p.at(-1).y)).toBe(true);
  });
  it('tujuan terkurung: menuju titik terdekat yang bisa dicapai', () => {
    const g = new NavGrid(100, 100, 10);
    g.addRect(60, 0, 10, 100);
    const p = g.find(10, 50, 90, 50);
    expect(p.at(-1).x).toBeLessThan(60);
  });
});

describe('interior tempat', () => {
  const nav = new NavGrid(NAV_W, WORLD.h, CELL);
  addInteriorNav(nav, CATEGORIES.length, 6);
  const reachFrom = (from, t) => {
    const p = nav.find(from.x, from.y, t.x, t.y);
    const e = p.at(-1);
    return !!e && Math.hypot(e.x - t.x, e.y - t.y) < 8;
  };
  it('titik muncul tiap tempat bisa diinjak', () => {
    for (const k of Object.keys(INT_SPAWN)) expect(nav.walkable(INT_SPAWN[k].x, INT_SPAWN[k].y), k).toBe(true);
    expect(nav.walkable(SPOTS.start.x, SPOTS.start.y)).toBe(true);
  });
  it('pintu keluar tiap tempat bisa dicapai dari titik muncul', () => {
    for (const k of Object.keys(INT_EXIT)) expect(reachFrom(INT_SPAWN[k], { x: INT_EXIT[k].x, y: INT_EXIT[k].y - 10 }), k).toBe(true);
  });
  it('depan setiap lahan bisa dicapai dari kebun', () => {
    for (const hab of Object.keys(PLOTS)) for (const [x, y] of PLOTS[hab]) {
      const f = plotFront(hab, x, y);
      expect(nav.walkable(f.x, f.y), `${hab} ${x},${y} walkable`).toBe(true);
      expect(reachFrom(INT_SPAWN.kebun, f), `${hab} ${x},${y} reach`).toBe(true);
    }
  });
  it('pencuri dari gerbang kebun bisa sampai ke depan setiap lahan', () => {
    expect(nav.walkable(THIEF_ENTRY.x - 14, THIEF_ENTRY.y), 'masuk kiri').toBe(true);
    expect(nav.walkable(THIEF_ENTRY.x + 14, THIEF_ENTRY.y), 'masuk kanan').toBe(true);
    for (const hab of Object.keys(PLOTS)) for (const [x, y] of PLOTS[hab]) {
      const f = plotFront(hab, x, y);
      expect(reachFrom(THIEF_ENTRY, f), `${hab} ${x},${y}`).toBe(true);
    }
  });
  it('depan setiap rak bisa dicapai', () => {
    CATEGORIES.forEach((_, i) => expect(reachFrom(SPOTS.start, { x: rackX(i), y: RACK_Y + 38 }), `rak ${i}`).toBe(true));
  });
  it('posisi antrean pelanggan di dalam toko bisa dilayani', () => {
    for (let k = 0; k < 7; k++) expect(reachFrom(SPOTS.start, { x: slotX(k), y: QUEUE_Y - 48 }), `antre ${k}`).toBe(true);
  });
  it('rak menghalangi garis lurus, pintu toko terbuka', () => {
    expect(nav.walkable(rackX(1), RACK_Y - 10)).toBe(false);
    expect(nav.walkable(ENTRY_X, ROAD_Y)).toBe(true);
  });
  it('zona', () => {
    expect(zoneOf(300, 200)).toBe('kebun');
    expect(zoneOf(700, 850)).toBe('toko');
    expect(zoneOf(700, 450)).toBe('luar');
  });
});
