// Layar "Hadiah": login harian (streak 7 hari), tantangan mingguan, misi per kota, dan Buku Koleksi ekspedisi.
// Semua data lokal (tanpa akun/cloud). Menambah metode ke UI.prototype.
import { UI, h, rp } from './ui.js';
import { getItem } from './core/catalog.js';
import { LOGIN_DAYS, loginReward, dateKey } from './core/meta.js';

const P = UI.prototype;

P.hadiahClaimable = function hadiahClaimable() {
  const e = this.e;
  let n = e.loginStatus(dateKey()).canClaim ? 1 : 0;
  n += e.weekly().goals.filter((g) => g.have >= g.need && !g.claimed).length;
  n += e.cityQuests().reduce((a, c) => a + c.quests.filter((q) => q.done && !q.claimed).length, 0);
  n += e.expedBook().reduce((a, b) => a + b.miles.filter((m) => m.done && !m.claimed).length, 0);
  return n;
};
P.hadiahSummary = function hadiahSummary() {
  const st = this.e.loginStatus(dateKey());
  return st.canClaim ? 'Login siap diambil' : `Streak ${st.streak} hari`;
};

// Muncul sekali saat game dibuka bila hadiah login hari ini belum diambil.
P.maybeShowLogin = function maybeShowLogin() {
  try {
    const e = this.e;
    if (!e.state.tutorial?.done) return;
    if (!e.loginStatus(dateKey()).canClaim) return;
    this._hadiahTab = 'login';
    this.openHadiah();
  } catch { /* abaikan */ }
};

P.openHadiah = function openHadiah() {
  this.openSheet('Hadiah', () => {
    const tab = this._hadiahTab || 'login';
    const setTab = (t) => { this._hadiahTab = t; this.rerender(); };
    const tabs = [['login', 'Login'], ['minggu', 'Mingguan'], ['kota', 'Kota'], ['koleksi', 'Koleksi']];
    const out = [h('div', { class: 'row' }, ...tabs.map(([id, label]) => h('button', { class: `btn small grow ${tab === id ? '' : 'secondary'}`, onClick: () => setTab(id) }, label)))];
    out.push(...(tab === 'login' ? this._tabLogin() : tab === 'minggu' ? this._tabMingguan() : tab === 'kota' ? this._tabMisiKota() : this._tabKoleksi()));
    return out;
  });
};

const claimBtn = (ui, label, fn, msg) => h('button', { class: 'btn small', onClick: () => { ui.act(fn, msg, 'reward'); ui.rerender(); } }, label);

P._tabLogin = function _tabLogin() {
  const e = this.e;
  const date = dateKey();
  const st = e.loginStatus(date);
  const L = e.state.meta?.login || { streak: 0, best: 0, total: 0 };
  const cells = LOGIN_DAYS.map((d) => {
    const r = loginReward(e, d.day);
    const done = st.canClaim ? d.day < st.next : d.day <= st.streak;
    const cur = st.canClaim && d.day === st.next;
    return h('div', { class: 'card', style: `padding:6px;text-align:center;${cur ? 'border-color:var(--accent);' : ''}${done ? 'opacity:.55;' : ''}` },
      h('div', { class: 'sub' }, `Hari ${d.day}`), h('b', {}, done ? '✔' : rp(r.cash)), r.points ? h('div', { class: 'sub' }, `+${r.points} poin skill`) : null);
  });
  return [
    h('div', { class: 'card hero' }, h('b', { style: 'font-size:16px' }, '🎁 Hadiah login harian'),
      h('div', { class: 'sub' }, 'Buka game tiap hari untuk menjaga streak. Bolos sehari, streak mulai dari awal. Hadiah tersimpan di perangkat ini saja.'),
      h('div', { class: 'sub' }, `Streak ${L.streak} hari · terbaik ${L.best} · total ${L.total} kali`)),
    h('div', { style: 'display:grid;grid-template-columns:repeat(4,1fr);gap:6px' }, cells),
    st.canClaim
      ? h('button', { class: 'btn', onClick: () => { this.act(() => e.claimLogin(date), (r) => `Hadiah login: ${rp(r.cash)}${r.points ? ' + 1 poin skill' : ''}`, 'coin'); this.rerender(); } },
        `Ambil hadiah hari ke-${st.next}${st.reset ? ' (streak mulai lagi)' : ''}`)
      : h('div', { class: 'card' }, st.reason === 'clock' ? '⚠️ Tanggal perangkat lebih lama dari klaim terakhir. Hadiah menunggu sampai tanggalnya lewat.' : '✅ Hadiah hari ini sudah diambil. Kembali besok!'),
  ];
};

P._tabMingguan = function _tabMingguan() {
  const e = this.e;
  const w = e.weekly();
  const out = [h('div', { class: 'card hero' }, h('b', { style: 'font-size:16px' }, `🏆 Tantangan minggu ke-${w.week + 1}`),
    h('div', { class: 'sub' }, 'Satu minggu = 7 hari permainan. Hadiah yang belum diambil hangus saat minggu berganti.'))];
  for (const g of w.goals) {
    const pct = Math.min(100, Math.round((g.have / g.need) * 100));
    const ready = g.have >= g.need && !g.claimed;
    out.push(h('div', { class: 'card' },
      h('div', { class: 'card-top' }, h('b', {}, g.text), g.claimed ? h('span', { class: 'price' }, '✔ Diambil') : ready ? claimBtn(this, `Ambil ${rp(g.reward)}`, () => e.claimWeekly(g.id), `Hadiah: ${rp(g.reward)}`) : h('span', { class: 'price' }, rp(g.reward))),
      h('div', { class: 'sub' }, g.money ? `${rp(g.have)} / ${rp(g.need)}` : `${g.have} / ${g.need}`),
      h('div', { class: 'bar' }, h('i', { style: `width:${pct}%` }))));
  }
  const all = w.goals.every((g) => g.claimed);
  out.push(h('div', { class: 'card' }, h('div', { class: 'card-top' }, h('b', {}, '🎉 Bonus semua tantangan'),
    w.bonusClaimed ? h('span', { class: 'price' }, '✔ Diambil') : all ? claimBtn(this, `Ambil ${rp(w.bonus)}`, () => e.claimWeekly('bonus'), `Bonus: ${rp(w.bonus)}`) : h('span', { class: 'price' }, rp(w.bonus))),
    h('div', { class: 'sub' }, 'Ambil hadiah ketiga tantangan dulu.')));
  return out;
};

P._tabMisiKota = function _tabMisiKota() {
  const e = this.e;
  const out = [h('div', { class: 'card' }, h('div', { class: 'sub' }, 'Tiap cabang punya misi sendiri. Misi terhitung dari hari kamu berjualan di kota itu dan diulang tiap musim baru (prestise).'))];
  for (const { city, quests } of e.cityQuests()) {
    out.push(h('h3', { class: 'sec' }, `${city.icon} ${city.name}`));
    for (const q of quests) {
      const pct = Math.min(100, Math.round((q.have / q.need) * 100));
      out.push(h('div', { class: 'card' },
        h('div', { class: 'card-top' }, h('b', {}, `${q.text} ${q.money ? rp(q.need) : `${q.need} ${q.unit}`}`),
          q.claimed ? h('span', { class: 'price' }, '✔') : q.done ? claimBtn(this, `Ambil ${rp(q.reward)}`, () => e.claimCityQuest(city.id, q.id), `Hadiah: ${rp(q.reward)}`) : h('span', { class: 'price' }, rp(q.reward))),
        h('div', { class: 'sub' }, q.money ? `${rp(Math.min(q.have, q.need))} / ${rp(q.need)}` : `${Math.min(q.have, q.need)} / ${q.need}`),
        h('div', { class: 'bar' }, h('i', { style: `width:${pct}%` }))));
    }
  }
  return out;
};

P._tabKoleksi = function _tabKoleksi() {
  const e = this.e;
  const out = [h('div', { class: 'card' }, h('div', { class: 'sub' }, 'Buku Koleksi Ekspedisi: spesies yang dibawa pulang karyawan dicatat per tujuan. Lengkapi untuk hadiah besar. Koleksi tetap ada setelah prestise.'))];
  for (const b of e.expedBook()) {
    out.push(h('h3', { class: 'sec' }, `${b.dest.icon} ${b.dest.name} · ${b.found.length}/${b.pool.length} spesies · ${b.trips}x ekspedisi`));
    out.push(h('div', { class: 'card' }, h('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' }, b.pool.map((i) => {
      const got = b.found.includes(i.id);
      return h('span', { class: 'rar', style: `border-color:${got ? 'var(--accent)' : 'var(--line)'};opacity:${got ? 1 : 0.5}` }, got ? getItem(i.id).name : '???');
    }))));
    for (const m of b.miles) {
      out.push(h('div', { class: 'card' }, h('div', { class: 'card-top' }, h('b', {}, `${m.text} (${m.need})`),
        m.claimed ? h('span', { class: 'price' }, '✔') : m.done ? claimBtn(this, `Ambil ${rp(m.reward)}`, () => e.claimExpedMilestone(b.dest.id, m.id), `Hadiah: ${rp(m.reward)}`) : h('span', { class: 'price' }, rp(m.reward)))));
    }
  }
  return out;
};
