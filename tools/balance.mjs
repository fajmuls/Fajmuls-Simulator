// Simulasi keseimbangan: pemain otomatis bertani lalu melayani toko. Jalankan: node tools/balance.mjs [hari] [seed]
import { GameEngine, newState } from '../src/core/engine.js';
import { makeClock, farmRound, serveDay } from '../tests/farmbot.js';

const days = Number(process.argv[2] || 40), seed = Number(process.argv[3] || 1);
const e = new GameEngine(newState(seed)); const clock = makeClock(e);
const rows = [];
const withSkills = process.env.SKILLS === '1'; // bot ikut menghabiskan poin skill (termurah dulu)
import { SKILLS } from '../src/core/catalog.js';
const spend = () => { for (let k = 0; k < 40; k++) { const c = SKILLS.filter((x) => !e.canLearn(x.id)).sort((a, b) => e.skillCostNext(a.id) - e.skillCostNext(b.id))[0]; if (!c) break; e.learnSkill(c.id); } };
for (let d = 1; d <= days; d++) {
  for (let r = 0; r < 3; r++) farmRound(e, clock);
  if (withSkills) spend();
  const before = e.state.ledger.balance;
  const sm = serveDay(e);
  rows.push({ d, cash: e.state.ledger.balance, rev: Math.round(sm.revenue ?? 0), cust: sm.customers, served: sm.served, lost: sm.lost, rent: sm.rent ?? '', stars: e.state.stars, rep: +e.state.reputation.toFixed(1), animals: e.state.farm.animals.length, slots: e.state.farm.slots.length, arrears: e.state.arrears });
}
console.log('hari  kas      pendapatan  pelanggan(layani/hilang)  bintang rep  hewan  lahan  tunggakan');
for (const r of rows.filter((r, i) => i < 10 || r.d % 5 === 0)) console.log(String(r.d).padEnd(5), String(r.cash).padEnd(8), String(r.rev).padEnd(11), `${r.cust}(${r.served}/${r.lost})`.padEnd(25), String(r.stars).padEnd(7), String(r.rep).padEnd(5), String(r.animals).padEnd(6), String(r.slots).padEnd(6), r.arrears);
