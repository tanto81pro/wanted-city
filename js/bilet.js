// Biletler: telefondan yat partisine bilet, iskeleden kalkan servis botu, partiden dönüş
import { G, T_, P, WA, money, fmt, clamp, angd, save } from './core.js';
import { YX, YZ } from './yat.js';
const hy = Math.hypot, FI = [0, 150, 600], AD = [null, ['Parti bileti', 'Party ticket'], ['VIP bilet', 'VIP ticket']];
export class Bilet {
  constructor() { G.bil = this; const p = G.map.piers[0]; this.I = p; this.B = null; this.t = 0; }
  // bu geceki bilet: 0 yok, 1 parti, 2 VIP. Yat senin ise her yer açık
  tur() { return P.yb ? 2 : P.blt && P.blt[0] === G.yat.gun() ? P.blt[1] : 0; }
  acik() { const h = G.hour; return h >= 12 || h < 4; }
  parti() { const h = G.hour; return (h >= 20 || h < 4) && G.W.firt <= .35; }
  sayfa(b) {
    const t = this.tur(), a = this.acik(), f = G.W.firt > .35; if (P.yb) return `<h3>${T_('Biletler', 'Tickets')}</h3><p>${T_('Ay Işığı senin, bilete ihtiyacın yok. Servis botu iskelede seni bekler.', 'You own the Moonlight, no ticket needed. The shuttle boat waits for you at the pier.')}</p>${b('b3', T_('İskeleyi haritada işaretle', 'Mark the pier on the map'))}`;
    return `<h3>${T_('Biletler', 'Tickets')}</h3><p><b>${T_('Ay Işığı yat partisi', 'Moonlight yacht party')}</b><br>${f ? T_('Fırtına yüzünden bu gece parti yok.', 'No party tonight because of the storm.') : a ? T_('Bu gece 20:00 ile 04:00 arası. Servis botu batı iskelesinden kalkar.', 'Tonight from 20:00 to 04:00. The shuttle boat leaves from the west pier.') : T_('Bu gecenin satışı 12:00\'de başlar.', 'Sales for tonight open at 12:00.')}</p>${b('b1', T_('Parti bileti', 'Party ticket'), t >= 1 ? T_('Biletin var', 'You have a ticket') : `${fmt(FI[1])} · ${T_('pist, bar ve alt güverte', 'dance floor, bar and lower deck')}`, t >= 1 || !a || f || P.cash < FI[1])}${b('b2', T_('VIP bilet', 'VIP ticket'), t == 2 ? T_('Biletin var', 'You have a ticket') : `${fmt(FI[2] - (t ? FI[1] : 0))} · ${T_('üst güverte de açık, içkiler bedava', 'upper deck included, free drinks')}`, t == 2 || !a || f || P.cash < FI[2] - (t ? FI[1] : 0))}${b('b3', T_('İskeleyi haritada işaretle', 'Mark the pier on the map'))}`;
  }
  isaret() { G.jobs.wp = { x: this.I.x, z: this.I.z1 - 6 }; G.ui.note(T_('Servis botu iskelesi haritada işaretli', 'The shuttle pier is marked on your map'), 'grn'); }
  al(k, fi = FI[k]) { const t = this.tur(); if (t >= k || !this.acik() || G.W.firt > .35) return 0; const n = k == 2 && t == 1 ? fi - FI[1] : fi; if (P.cash < n) { G.ui.note(T_('Paran yetmiyor', 'Not enough cash'), 'red'); return 0; } money(-n, T_(...AD[k])); P.blt = [G.yat.gun(), k]; P.st.blt = (P.st.blt || 0) + 1; this.hb = this.parti() ? 1 : 0; G.ui.note(this.parti() ? T_('Biletin hazır, parti sürüyor', 'Ticket ready, the party is on') : T_('Biletin hazır, parti 20:00\'de başlıyor', 'Ticket ready, the party starts at 20:00'), 'grn'); G.snd.ui('ok'); save(); return 1; }
  tik(k) { if (k == 'b3') { G.ui.phoneT(0); return this.isaret(); } if (this.al(+k[1]) && !G.jobs.cur) this.isaret(); G.ui.phone && G.ui.app('bil'); }
  // botun iki yanaşma yeri; odadaki her oyuncunun botu ayrı sıraya girer
  rih(k) { const i = G.net ? G.net.id % 3 : 0; return k ? { x: YX - 31.75 - i * 2.6, z: YZ } : { x: this.I.x + this.I.w + 1.3, z: this.I.z1 - 4 - i * 7.5 }; }
  yol(k) { const r = this.rih(k), p = this.rih(0); return k ? [[p.x + 5, this.I.z1 + 16], [YX - 48, YZ - 6], [r.x, r.z]] : [[YX - 46, YZ - 14], [p.x + 9, this.I.z1 + 18], [r.x, r.z]]; }
  kur(k) { const r = this.rih(k), v = G.sim.spawnCar('bot', r.x, r.z, 0, 0x1c2f4a); v.y = v.py = 0; v.mode = 'free'; v.keep = 1; v.job = 1; v.res = 1; v.npc = { sk: 'james', ti: 2 }; v.hb = 1; this.B = { v, k, yl: null, t: 0 }; }
  kaldir() { const B = this.B; if (!B) return; this.B = null; if (G.vehs.has(B.v.id)) { B.v.keep = 0; B.v.job = 0; B.v.res = 0; B.v.gone = 1; } }
  update(dt) {
    if (!G.playing) return; const m = G.me, J = G.jobs, ic = m.y < -100, dp = ic ? 1e9 : hy(m.x - this.I.x, m.z - this.I.z1), dy = ic ? 1e9 : hy(m.x - YX, m.z - YZ); if (this.tur() && !P.yb && !this.hb && this.parti()) { this.hb = 1; G.ui.sub(T_('Ay Işığı', 'The Moonlight'), T_('Parti başladı. Servis botu iskelede seni bekliyor.', 'The party has started. The shuttle boat is waiting at the pier.')); }
    let B = this.B; if (B && (!G.vehs.has(B.v.id) || B.v.dead || B.v.seats[0] || !B.v.own)) { if (G.vehs.has(B.v.id)) { B.v.keep = 0; B.v.job = 0; B.v.res = 0; } B = this.B = null; this.t = 40; } this.t -= dt; const sf = this.parti() || P.yb || G.hour >= 19.3 && G.W.firt <= .35;
    if (!B) { if (this.t < 0 && !WA.stars && (dp < 190 && sf || dy < 130 && G.yat.ustunde)) this.kur(dy < dp ? 1 : 0); return; } const v = B.v, icde = m.veh === v; if (!icde && (dp > 330 && dy > 330 || ic && !B.yl)) { this.kaldir(); return; }
    // oyuncu karşı tarafta ise bot boş gelir
    if (!B.yl && !icde && (B.k ? dp < 45 && sf : dy < 45 && G.yat.ustunde)) { B.w = (B.w || 0) + dt; if (B.w > 1.5) { B.w = 0; B.k ^= 1; B.yl = this.yol(B.k); } } else if (!icde) B.w = 0; if (!B.yl && icde) { B.w = (B.w || 0) + dt; if (B.w > 1.2) { B.w = 0; B.k ^= 1; B.yl = this.yol(B.k); B.yc = 1; G.ui.sub(T_('Kaptan', 'Skipper'), B.k ? T_('Tutun, Ay Işığı\'na gidiyoruz.', 'Hold on, off to the Moonlight.') : T_('İskeleye dönüyoruz.', 'Back to the pier.')); } }
    const q = B.yl ? B.yl[0] : null, r = this.rih(B.k), tx = q ? q[0] : r.x, tz = q ? q[1] : r.z, dx = tx - v.x, dz = tz - v.z, l = hy(dx, dz), son = !B.yl || B.yl.length == 1, sp = son ? Math.min(7, l * .75) : 14.5, k = Math.min(1, dt * (son ? 2.4 : 1.1)), h = l || 1; v.vx += (dx / h * sp - v.vx) * k; v.vz += (dz / h * sp - v.vz) * k; v.wy = 0; v.hb = 0; v.stIn = 0; v.thr = B.yl && !son ? .7 : 0; const hz = hy(v.vx, v.vz), ya = hz > 2.2 && l > 6 ? Math.atan2(v.vx, v.vz) : Math.cos(v.yaw) > 0 ? 0 : Math.PI, da = angd(v.yaw, ya); v.yaw += clamp(da, -dt * 1.1, dt * 1.1) * Math.min(1, Math.abs(da) * 3);
    if (q) { B.t += dt; if (l < (son ? .5 : 11)) { B.yl.shift(); if (!B.yl.length) { B.yl = null; B.t = 0; if (icde) this.in(B); } } else if (B.t > 70) { B.t = 0; const z = B.yl.at(-1); v.x = z[0]; v.z = z[1]; v.vx = v.vz = 0; } return; }
    if (m.veh || m.dead || m.rag || J.cur && !J.cur.is || ic) return; const bu = B.k ? G.yat.ustunde && m.y < 2 && hy(m.x - v.x, m.z - v.z) < 4.6 || m.swim && hy(m.x - v.x, m.z - v.z) < 3 : hy(m.x - v.x, m.z - v.z) < 4.4; if (!bu || l > 1.2 || J.near && (J.cur || B.k && m.swim)) return;
    if (B.k) J.near = { t: T_('Servis botuyla iskeleye dön', 'Take the shuttle back to the pier'), f: () => this.bin(B) }; else J.near = this.tur() ? { t: T_('Servis botuna bin · Ay Işığı', 'Board the shuttle · Moonlight'), f: () => this.bin(B) } : { t: T_(`Parti bileti al · ${fmt(FI[1])}`, `Buy a party ticket · ${fmt(FI[1])}`), f: () => this.al(1) };
  }
  bin(B) { const v = B.v; if (WA.stars) return G.ui.note(T_('Aranırken bot kalkmaz', 'The boat will not leave while you are wanted'), 'red'); G.play.enter(v, 1); B.w = 0; }
  // varınca: bottan iner, güverteye ya da iskeleye çıkar
  in(B) { const m = G.me, v = B.v; G.play.leave(1); if (B.k) { m.x = clamp(v.x + 1.4, YX - 31.6, YX - 25); m.z = clamp(v.z, YZ - 3.5, YZ + 3.5); G.yat.cik(); } else { m.x = this.I.x + this.I.w + .35; m.z = v.z; m.y = .4; G.play.grab({ x: this.I.x + this.I.w - .35, z: v.z, y: this.I.y, dx: -1, dz: 0 }); } }
}
