// Asayiş: başkasının işlediği suçta polis ihbarla gelir, kovalar, kelepçeler, arabaya bindirip götürür
import { G, T_, WA, P, rnd, d2, los, angd, send } from './core.js';
import { yakin } from './polis.js';
const mi = Math.min, silahli = p => p.gun && p.gun != 'sopa' && p.gun != 'yumruk';
const AD = { darp: ['Saldırgan', 'attacker'], ates: ['Silahlı saldırgan', 'gunman'], kapkac: ['Kapkaççı', 'purse snatcher'] };
export class Asayis {
  constructor() { G.asa = this; this.L = []; this.E = []; this.t = 1; }
  // p: suçu işleyen yaya; görev düşmanları ve çete savaşı dışarıda kalır
  suc(p, k) {
    if (!p || p.dead || !p.own || p.cop || p.ek || p.tut || p.y < -100 || p.ms && !p.asa || p.gang && G.mah && G.mah.war) return; const s = p.suc ||= { k, ih: G.t + (k == 'kapkac' ? 2 : rnd(4, 7)) }; s.son = G.t; if (k == 'ates') s.k = k; if (!this.L.includes(p)) this.L.push(p);
  }
  sil(p) { this.L = this.L.filter(q => q !== p); p.suc = null; }
  // ihbar: yakındaki şüpheliye araç, araç giremiyorsa yaya ekip
  ihbar() {
    const m = G.me, S = G.sim; for (const p of [...this.L]) if (p.dead || !G.peds.has(p.id) || !p.tut && (G.t - p.suc.son > 80 || d2(p, m) > 230) && !this.E.some(e => e.C.some(c => c.hd === p))) { p.suc && !p.asa && !p.tut && (p.keep = 0); this.sil(p); }
    if (WA.stars || m.y < -100) return; const bos = this.L.filter(p => !p.tut && p.suc.ih < G.t && !this.E.some(e => hy(e.hx - p.x, e.hz - p.z) < 75)); if (!bos.length || this.E.length >= 2) return; const p = bos.sort((a, b) => d2(a, m) - d2(b, m))[0], q = p.suc.k == 'kapkac' && G.sehir.yer(p.x, p.z, 45, 110) || G.sehir.yer(p.x, p.z, 60, 170), e = { st: 0, t: 0, w: 0, C: [], hx: p.x, hz: p.z, p, k: p.suc.k }; p.keep = 1;
    if (q) { const v = e.v = G.sehir.yolla('polis', q, 'polis', p, 10); v.npc.cop = 1; v.job = 1; e.rt = 2; } else if (!this.yaya(e)) { p.suc.ih = G.t + 5; return; } this.E.push(e); G.ui.note(T_('Biri polisi aradı, ekip geliyor', 'Someone called the police, a unit is on its way'));
  }
  yaya(e) { const c = { x: e.p.x, z: e.p.z, y: e.p.y }; for (let i = 0; i < 2; i++) { const o = yakin(c, 22, 60); if (!o) break; this.memur(e, o.x, o.z, null).y = o.y; } if (!e.C.length) return 0; e.st = 1; e.t = 0; return 1; }
  memur(e, x, z, v) { const c = G.sim.mkCop(x, z, v, { sk: 'polis', rank: 0, gun: 'tabanca' }); c.st = 'asa'; c.keep = 1; c.hp = 110; e.C.push(c); return c; }
  in(e) { const v = e.v, c = Math.cos(v.yaw), s = Math.sin(v.yaw); for (const sd of [1, -1]) { const p = this.memur(e, v.x + c * sd * (v.t.w + .7) + s * .3, v.z - s * sd * (v.t.w + .7) + c * .3, v); p.yaw = Math.atan2(e.p.x - v.x, e.p.z - v.z); } v.npc = null; v.ai = null; if (v.mode == 'traffic') v.dur = 1e6; else { v.mode = 'free'; v.thr = 0; v.hb = 1; } e.st = 1; e.t = 0; G.snd.noise({ x: v.x, y: v.y, z: v.z, f0: 700, f1: 160, d: .12, v: .5 }); G.sokak.say(e.C[0], [['Polis! Kıpırdama!', 'Police! Do not move!'], ['Ellerini kaldır!', 'Hands up!']], 3); }
  update(dt) { if (!G.playing && !G.net) return; this.t -= dt; if (this.t <= 0) { this.t = .8; this.ihbar(); } for (const e of [...this.E]) { e.t += dt; try { if (this.adim(e, dt) === false) this.bitir(e); } catch (h) { console.error(h); this.bitir(e); } } }
  adim(e, dt) {
    const v = e.v, S = G.sim, ok = v && G.vehs.has(v.id) && !v.dead && !v.seats[0]; if (e.p && !e.p.dead) { e.hx = e.p.x; e.hz = e.p.z; }
    if (WA.stars && e.st < 3) return false;
    if (e.st == 0) { if (!ok) return false; const p = e.p; if (p.dead || !G.peds.has(p.id)) return false; const d = d2(v, p); if ((e.rt -= dt) < 0 && v.mode == 'traffic') { e.rt = 4; if (hy(p.x - (e.rx ?? 1e4), p.z - (e.rz ?? 1e4)) > 18) { e.rx = p.x; e.rz = p.z; S.rota(v, p.x, p.z, 8); } } if (d < 24 && v.mode == 'traffic' && !(v.ln && v.ln.j)) v.dur = 1e6; e.w = v.speed() < .5 ? e.w + dt : 0; if (v.var && d < 60 || e.w > .5 && d < 34 || e.w > 4 && d < 75) { this.in(e); return; } if (e.t > 40 && d > 75 || e.t > 65) { if (this.yaya(e)) { G.sehir.git(v); v.npc ||= { sk: 'polis', ti: 0, cop: 1 }; v.job = 0; e.v = null; return; } return e.t < 65; } return; }
    if (e.st == 3) return ok && e.t < 60 && d2(v, G.me) < 170 ? undefined : false;
    e.C = e.C.filter(c => G.peds.has(c.id) && !c.dead && c.st == 'asa'); if (!e.C.length) return false;
    if (e.st == 1) { let is = 0; for (const c of e.C) is |= this.kova(e, c, dt, ok); if (!is && e.C.every(c => !c.es) || e.t > 150) { e.st = 2; e.t = 0; } return; }
    // iş bitti: ekip arabaya döner, tutuklularla gider
    if (e.st == 2) { if (!ok) return false; let n = 0; for (const c of e.C) { c.aim = 0; if (S.walkTo(c, v.x, v.z, 2.6, dt) < 3.7 || e.t > 9) { S.drop(c); send({ t: 'del', id: c.id }); } else n++; } if (!n) { v.npc = { sk: 'polis', ti: 0, cop: 1 }; v.job = 0; G.sehir.git(v); e.st = 3; e.t = 0; e.C = [1]; } return; }
  }
  // tek polis: hedef seç, kovala, kelepçele, götür
  kova(e, c, dt, ok) {
    const S = G.sim, v = e.v; c.t = 0; if (c.es) return this.gotur(e, c, dt, ok); let p = c.hd; if (!p || p.dead || p.tut || !this.L.includes(p)) { p = null; let bd = 95; for (const q of this.L) { if (q.dead || q.tut) continue; const d = d2(q, c) + (e.C.some(o => o !== c && o.hd === q) ? 14 : 0); if (d < bd) { bd = d; p = q; } } c.hd = p; } if (!p) { c.aim = 0; c.v *= .9; return 0; }
    const d = d2(p, c), s = p.suc; s.son = G.t; p.keep = 1; c.lt = (c.lt || 0) - dt; if (c.lt <= 0) { c.lt = .3; c.see = los(c, p); } const ates = silahli(p) && !s.tes;
    if (d < 32 && c.see && !s.tes && !p.asa) { s.tm ??= rnd(3, 6.5); s.tm -= dt / e.C.length; if (p.st != 'asa') { p.st = 'asa'; p.tg = null; if (silahli(p)) { s.yon = c; } else G.sokak.say(p, [['Polis geldi, kaç!', 'Cops, run!'], ['Ben bir şey yapmadım!', 'I did nothing!']], 2); } p.t = 0; if (p.hp < 48 || silahli(p) && s.tm < 0 || !silahli(p) && d < 3.2 && s.tm < 0) { s.tes = 1; p.aim = 0; G.sokak.say(p, [['Tamam, teslim!', 'Okay, I give up!'], ['Ateş etmeyin!', 'Do not shoot!']], 3); } }
    // şüphelinin davranışı: silahlıysa karşılık verir, değilse kaçar; her karede bir kez
    if (p.st == 'asa' && s.kr != G.t) { s.kr = G.t; p.t = 0; if (s.tes) { p.v *= .8; p.aim = 0; } else if (silahli(p)) { p.v *= .9; p.yaw += angd(p.yaw, Math.atan2(c.x - p.x, c.z - p.z)) * mi(1, dt * 8); if (c.see) S.npcFire(p, c, .22, 3, dt); } else { const l = d || 1; S.walkTo(p, p.x + (p.x - c.x) / l * 9, p.z + (p.z - c.z) / l * 9, Math.max(2.9, 4.9 - (s.yor = (s.yor || 0) + dt) * .22), dt); } }
    if (ates && c.see && d < 30) { c.yaw += angd(c.yaw, Math.atan2(p.x - c.x, p.z - c.z)) * mi(1, dt * 8); S.npcFire(c, p, .34, 5, dt); if (d > 12) { const y = c.yaw; S.walkTo(c, p.x, p.z, 2, dt); c.yaw = y; } else c.v *= .9; return 1; }
    c.aim = s.tes && d < 14 ? 1 : 0; c.pit = 0; if (d > 1.25) S.walkTo(c, p.x, p.z, s.tes ? 3 : 6.7, dt); if (d < 1.45 && Math.abs(c.y - p.y) < 1.4) { p.tut = 1; p.enemy = 0; p.gun = null; p.aim = 0; p.st = 'asa'; p.v = 0; p.keep = 1; c.es = p; c.hd = null; c.kl = 1.9; c.aim = 0; P.st.asa = (P.st.asa || 0) + 1; G.snd.play && G.snd.noise({ x: p.x, y: p.y, z: p.z, f0: 3200, f1: 1400, d: .07, v: .5, ft: 'highpass' }); const a = AD[s.k] || AD.darp; G.ui.note(T_(`${a[0]} tutuklandı`, `The ${a[1]} was arrested`), 'grn'); G.sokak.say(c, [['Tutuklusun!', 'You are under arrest!'], ['Karakolda anlatırsın', 'Tell it at the station']], 3); } return 1;
  }
  gotur(e, c, dt, ok) {
    const S = G.sim, p = c.es, v = e.v; if (p.dead || !G.peds.has(p.id)) { c.es = null; return 1; } c.aim = 0; p.t = 0; if (p.veh) { c.es = null; return 1; } p.st = 'asa'; c.esT = (c.esT || 0) + dt;
    if (c.kl > 0) { c.kl -= dt; const x = p.x - Math.sin(p.yaw) * .62, z = p.z - Math.cos(p.yaw) * .62; p.v = 0; if (hy(x - c.x, z - c.z) > .25) S.walkTo(c, x, z, 1.3, dt); else { c.v = 0; c.yaw += angd(c.yaw, p.yaw) * mi(1, dt * 8); } return 1; }
    let gx, gz; if (ok) { const cs = Math.cos(v.yaw), s = Math.sin(v.yaw), sd = e.n ? -1 : 1; gx = v.x + cs * sd * (v.t.w + .55) - s * .75; gz = v.z - s * sd * (v.t.w + .55) - cs * .75; } else { const m = G.me; c.uz ??= Math.atan2(p.x - m.x, p.z - m.z); gx = p.x + Math.sin(c.uz) * 8; gz = p.z + Math.cos(c.uz) * 8; }
    const d = S.walkTo(p, gx, gz, 2.3, dt), x = p.x - Math.sin(p.yaw) * .6 + Math.cos(p.yaw) * .28, z = p.z - Math.cos(p.yaw) * .6 - Math.sin(p.yaw) * .28, k = hy(x - c.x, z - c.z); S.walkTo(c, x, z, k > 1 ? 3.6 : 2.3, dt); if (k < .3) c.yaw += angd(c.yaw, p.yaw) * mi(1, dt * 6);
    if (ok && (d < 1.1 || c.esT > 45)) { const s = e.n ? 3 : 2; e.n = (e.n || 0) + 1; p.veh = v; p.seat = s; p.st = 'ride'; v.seats[s] = p; (e.Y ||= []).push(p); c.es = null; c.esT = 0; G.snd.noise({ x: v.x, y: v.y, z: v.z, f0: 700, f1: 160, d: .12, v: .5 }); if (e.n > 1) { e.st = 2; e.t = 0; for (const o of e.C) o.hd = null; } } else if (!ok && (c.esT > 26 || d2(p, G.me) > 75)) { this.kaldir(p); c.es = null; if (c.esT > 26) c.gone = 1; } return 1;
  }
  kaldir(p) { this.sil(p); if (p.veh) { const i = p.veh.seats.indexOf(p); if (i >= 0) p.veh.seats[i] = null; } G.sim.drop(p); send({ t: 'del', id: p.id }); }
  // ekip dağılır: yolda ise döner, sahadaysa sıradan polis gibi davranır
  bitir(e) {
    this.E = this.E.filter(x => x !== e); const v = e.v; if (e.st == 0 && v && G.vehs.has(v.id) && !v.dead) { v.job = 0; if (!WA.stars) { G.sehir.git(v); v.npc ||= { sk: 'polis', ti: 0, cop: 1 }; } else { v.svc = null; v.keep = 0; } return; } if (v) { v.keep = 0; v.job = 0; v.unit = 1; if (v.seats[0]) v.siren = 0; }
    for (const c of e.C) if (c.id && G.peds.has(c.id)) { c.keep = 0; c.hd = null; if (c.es && !c.es.veh) this.birak(c.es); c.es = null; if (c.st == 'asa') c.st = 'cop'; } for (const p of e.Y || []) if (p.veh) { if (v && v.seats[0] === G.me) { G.jobs.drop(p, v); this.birak(p); } else this.kaldir(p); } for (const p of this.L) if (!p.tut && p.st == 'asa') { p.st = 'flee'; p.fx = G.me.x; p.fz = G.me.z; p.t = 0; }
  }
  birak(p) { p.tut = 0; p.keep = 0; p.st = 'flee'; p.t = 0; p.fx = G.me.x; p.fz = G.me.z; this.sil(p); }
}
function hy(a, b) { return Math.hypot(a, b); }
