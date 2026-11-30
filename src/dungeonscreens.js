// Layar Dungeon: peta level (terbuka satu per satu), pertarungan, dan ringkasan hadiah.
// Gambar memakai atlas aset bila ada (nama bingkai dg_*), cadangannya emoji. Menu -> Dungeon.
import { UI, h, rp } from './ui.js';
import './gearpatch.js';
import { spriteEl } from './aset.js';
import * as rpg from './core/rpg.js';
import * as dg from './core/dungeon.js';

const P = UI.prototype;

P.dungeonSummary = function dungeonSummary() {
  const d = dg.dungeonOf(this.e);
  if (d.run) return 'Sedang berjalan';
  const hi = dg.highestCleared(d);
  return hi >= dg.MAX_LEVEL ? `Tamat · Menara ${d.best}` : `Level ${Math.min(dg.MAX_LEVEL, hi + 1)}/${dg.MAX_LEVEL}`;
};

const star = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
// Bintang bergambar bila aset ada, teks bila tidak.
const starsEl = (n) => {
  const full = spriteEl('dg_bintang_penuh', 14);
  const none = spriteEl('dg_bintang_kosong', 14);
  if (!full || !none) return star(n);
  const w = document.createElement('span');
  w.style.cssText = 'display:inline-flex;gap:1px';
  for (let i = 0; i < 3; i++) w.append((i < n ? spriteEl('dg_bintang_penuh', 14) : spriteEl('dg_bintang_kosong', 14)));
  return w;
};

function runView(ui, e, d) {
  const run = d.run;
  const endless = run.lv === 'abadi';
  const reg = endless ? dg.ENDLESS : dg.regionOf(run.lv);
  const { power: E, boss } = dg.currentEnemy(run);
  const power = rpg.partyPower(e);
  const pc = (a) => Math.round(rpg.winChance(power, E, a) * 100);
  const act = (a) => () => ui.act(() => dg.dungeonStep(e, a), null, a === 'mundur' ? 'coin' : 'ok');
  const total = endless ? '∞' : dg.roomsOf(run.lv);
  const banner = spriteEl(`dg_region_${reg.id}`, 300, 'banner');
  const foe = spriteEl(`${boss ? 'dg_bos' : 'dg_musuh'}_${reg.id}`, boss ? 120 : 96, 'foe');
  return [
    h('div', { class: `card${boss ? ' warn' : ''}` },
      banner ? h('div', { style: 'text-align:center' }, banner) : null,
      h('div', { class: 'card-top' }, h('b', {}, `${reg.icon} ${endless ? `${reg.name} · Lantai ${run.room}` : `Level ${run.lv} · ${reg.name}`}`), h('span', { class: 'badge' }, `Ruang ${run.room}/${total}`)),
      h('div', { class: 'row', style: 'flex-wrap:nowrap;gap:10px;align-items:center' },
        foe || h('div', { style: 'font-size:44px' }, boss ? '👹' : '👾'),
        h('div', { class: 'grow' },
          h('div', { class: 'sub' }, `${boss ? `BOS ${reg.boss}` : 'Musuh'} kekuatan ${E} · party ${power}`),
          h('div', { class: 'sub' }, `HP ${Math.max(0, run.hp)}/100 · ${run.loot.length} hadiah`),
          h('div', { class: 'meter' }, h('i', { style: `width:${Math.max(0, Math.min(100, run.hp))}%` })))),
      h('div', { class: 'row', style: 'gap:8px;margin-top:6px' },
        h('button', { class: 'btn small grow', onClick: act('serang') }, `Serang ${pc('serang')}%`),
        h('button', { class: 'btn small secondary grow', onClick: act('hati') }, `Hati-hati ${pc('hati')}%`)),
      h('button', { class: 'btn small secondary', onClick: act('mundur') }, `Mundur dan bawa pulang (${run.loot.length} hadiah)`),
      h('div', { class: 'sub' }, endless ? 'Tanpa ujung: makin dalam makin kuat. Bos tiap 5 lantai. Lantai terjauh dicatat.' : 'Sisa HP saat tamat menentukan bintang: 70+ = 3★, 40+ = 2★. Kalah hanya membawa separuh hadiah.')),
    run.log.length ? h('div', { class: 'card' }, h('b', {}, 'Catatan'), ...run.log.slice(-6).map((t) => h('div', { class: 'sub' }, t))) : null,
  ];
}

function lastView(ui, d) {
  const l = d.last;
  const name = l.lv === 'abadi' ? 'Menara Abadi' : `Level ${l.lv}`;
  const title = l.reason === 'clear' ? `Tamat! ${name} ${star(l.stars)}` : l.reason === 'mundur' ? `Mundur dari ${name}${l.floors ? ` (lantai ${l.floors})` : ''}` : `Kalah di ${name}`;
  return h('div', { class: `card${l.reason === 'clear' ? ' hero' : ''}` },
    h('b', {}, title),
    l.first ? h('div', { class: 'sub good' }, 'Pertama kali tamat: bonus tambahan didapat!') : null,
    l.mats ? h('div', { class: 'sub good' }, `Bahan bos: ${l.mats} kain + ${l.mats} logam`) : null,
    ...l.loot.map((x) => h('div', { class: 'sub' }, `• ${dg.lootText(x)}`)),
    l.lost ? h('div', { class: 'sub bad' }, `${l.lost} hadiah hilang karena kalah`) : null,
    l.converted ? h('div', { class: 'sub' }, `${l.converted} hewan dijual karena gudang penuh`) : null,
    h('div', { class: 'sub good' }, `Total uang ${rp(l.coins)} · XP pet +${l.xp}${l.ups ? ` · ${l.ups} naik level` : ''}`),
    h('button', { class: 'btn small secondary', onClick: () => { d.last = null; ui.rerender(); } }, 'Tutup'));
}

function node(ui, e, lv, sel) {
  const d = dg.dungeonOf(e);
  const st = d.cleared[lv] || 0;
  const open = dg.isUnlocked(e, lv);
  const boss = dg.isBossLevel(lv);
  const kind = !open ? 'kunci' : st ? 'tamat' : boss ? 'bos' : 'buka';
  const sp = spriteEl(`dg_node_${kind}`, 44);
  const label = !open ? '🔒' : boss ? '👹' : st ? '✔' : '▶';
  return h('button', { class: `btn small ${sel === lv ? '' : 'secondary'}`, style: 'min-width:56px;padding:6px 4px;display:grid;justify-items:center;gap:0', disabled: !open, onClick: () => { ui._dgSel = lv; ui.rerender(); } },
    sp || h('span', { style: 'font-size:18px' }, label), h('b', {}, `${lv}`), h('span', { class: 'sub' }, st ? starsEl(st) : boss ? 'BOS' : ' '));
}

P.openDungeon = function openDungeon() {
  this.openSheet('Dungeon', () => {
    const e = this.e;
    const d = dg.dungeonOf(e);
    const r = rpg.rpgOf(e);
    const power = rpg.partyPower(e);
    const out = [h('div', { class: 'card hero' },
      h('div', { class: 'card-top' }, h('b', {}, `Energi ${r.energy}/${rpg.maxEnergy(e)}`), h('span', { class: 'badge' }, `Kekuatan party ${power}`)),
      h('div', { class: 'sub' }, 'Tamatkan level berurutan untuk membuka yang berikutnya. Bos di level 5, 10, 15, ... Setelah level 30 terbuka Menara Abadi. Energi dipakai bersama Petualangan.'))];
    if (power <= 0) out.push(h('div', { class: 'card warn' }, h('b', {}, 'Belum ada pet dipasang'), h('div', { class: 'sub' }, 'Pasang pet di rumah Pet dulu.')));
    if (d.run) { out.push(...runView(this, e, d).filter(Boolean)); return out; }
    if (d.last) out.push(lastView(this, d));
    const hi = dg.highestCleared(d);
    const sel = this._dgSel && dg.isUnlocked(e, this._dgSel) ? this._dgSel : Math.min(dg.MAX_LEVEL, hi + 1);
    for (const reg of dg.REGIONS) {
      out.push(h('h3', { class: 'sec' }, `${reg.icon} ${reg.name} · Level ${reg.from}-${reg.from + 4}`));
      out.push(h('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap' }, [0, 1, 2, 3, 4].map((i) => node(this, e, reg.from + i, sel))));
    }
    const ab = dg.isUnlocked(e, 'abadi');
    out.push(h('h3', { class: 'sec' }, `${dg.ENDLESS.icon} ${dg.ENDLESS.name}`));
    out.push(h('div', { class: 'card' }, h('div', { class: 'card-top' }, h('b', {}, ab ? `Lantai terjauh: ${d.best}` : '🔒 Tamatkan Level 30'),
      h('button', { class: 'btn small', disabled: !ab, onClick: () => { this._dgSel = 'abadi'; this.rerender(); } }, 'Pilih'))));
    // Detail level terpilih
    const lv = this._dgSel === 'abadi' && ab ? 'abadi' : sel;
    const endless = lv === 'abadi';
    const reg = endless ? dg.ENDLESS : dg.regionOf(lv);
    const rooms = endless ? 'tanpa batas' : `${dg.roomsOf(lv)} ruang`;
    const E = endless ? dg.endlessPower(1) : dg.enemyPower(lv, dg.roomsOf(lv));
    const chance = Math.round(rpg.winChance(power, E) * 100);
    const cost = dg.energyCost(lv);
    out.push(h('div', { class: `card${!endless && dg.isBossLevel(lv) ? ' warn' : ''}` },
      h('div', { class: 'card-top' }, h('b', {}, endless ? `${reg.icon} ${reg.name}` : `${reg.icon} Level ${lv}${dg.isBossLevel(lv) ? ' · BOS' : ''}`), h('span', { class: 'badge' }, `${cost} energi`)),
      h('div', { class: 'sub' }, `${rooms} · ${dg.isBossLevel(lv) && !endless ? `bos ${reg.boss} kekuatan ${E}` : `musuh terkuat ${E}`} · peluang ruang terakhir ± ${chance}%`),
      h('div', { class: 'sub' }, endless ? 'Hadiah: uang, bibit, pakan, hewan langka tiap ruang. Bos tiap 5 lantai.' : 'Hadiah: uang, bibit, pakan, hewan. Pertama kali tamat: bonus uang sesuai bintang' + (dg.isBossLevel(lv) ? ' + bahan Perlengkapan.' : '.')),
      h('button', { class: 'btn', disabled: power <= 0 || r.energy < cost, onClick: () => { this.act(() => dg.startDungeon(e, lv), `Masuk ${endless ? 'Menara Abadi' : `Level ${lv}`}`, 'ok'); this.rerender(); } }, r.energy < cost ? 'Energi kurang' : 'Masuk')));
    return out;
  });
};
