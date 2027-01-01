// Polisin her yere ulaşması: bina içi, çatı, deniz ve yoldan uzak yerler
import { G, T_, WA, clamp, rnd, d2, angd, los, V3, send, yer } from './core.js';
import { Ped } from './sim.js';
const SIN = [0, 2, 2, 2, 3, 3, 4], ILK = [0, 18, 17, 16, 16, 13, 11];
const say = f => { let n = 0; for (const p of G.peds.values()) if (p.own && p.cop && p.st == 'cop' && !p.dead && f(p)) n++; return n; };
export const rutbe = () => { const s = WA.stars; return s >= 6 ? { sk: 'asker', rank: 2, gun: 'tufek' } : s >= 4 ? { sk: 'swat', rank: 1, gun: 'smg' } : { sk: 'polis', rank: 0, gun: s > 2 ? 'smg' : 'tabanca' }; };
const ses = () => G.snd.noise({ f0: 700, f1: 180, d: .22, v: .6 });
// üzerinde durulan çatı
export function cati(m) { let b = null; if (m.veh || m.y < -100 || m.y - G.map.hAt(m.x, m.z) < 3.5) return null; G.map.near(m.x, m.z, 1, g => { for (const q of g.b) if (Math.abs(q.top - m.y) < 1 && m.x > q.x0 - .5 && m.x < q.x1 + .5 && m.z > q.z0 - .5 && m.z < q.z1 + .5 && G.map.inPoly(m.x, m.z, q.P)) b = q; }); return b; }
export const denizde = m => m.y > -100 && (m.swim || m.veh && m.veh.t.boat) && G.map.deck(m.x, m.z) < -50;
// dışarıdaki polis kapıdan içeri girer; kimse yetişemediyse yeni ekip gelir
function gir(I, p) { const n = rutbe(); if (p) { G.sim.drop(p); send({ t: 'del', id: p.id }); } const q = new Ped(I.x + I.out[0] + rnd(-.3, .3), -200, I.z + I.out[1] - .3, p ? p.sk : n.sk, 0); q.cop = 1; q.st = 'cop'; q.unit = 1; q.rank = p ? p.rank : n.rank; q.gun = p ? p.gun : n.gun; q.hp = p ? p.hp : [90, 150, 180][n.rank]; q.keep = 1; q.yaw = Math.PI; G.peds.set(q.id, q); I.peds.push(q); I.kn = (I.kn || 0) + 1; if (I.kn == 1) G.ui.note(I.kv ? T_('Polis peşinden içeri girdi!', 'The police followed you inside!') : T_('Polis binaya girdi!', 'The police are in the building!'), 'red'); ses(); }
export const icPolis = I => I.peds.filter(p => p.cop && !p.dead && p.st == 'cop').length;
export function iceri(p) { const I = G.inter; if (!I || !I.kov || I.gz > 0 || icPolis(I) >= SIN[WA.stars]) return 0; I.gz = rnd(.9, 1.6); gir(I, p); return 1; }
// bina içindeyken: polis yerini biliyorsa süre işlemez
export function icUp(I, dt) {
  const s = WA.stars; if (!s) { I.kov = 0; I.kt = 0; return; } if (!I.kov) { if (WA.un > 1.2) return; I.kov = s; I.kt = 0; } I.kov = s; WA.un = Math.min(WA.un, 1.5); WA.var = 1; I.gz = Math.max(0, (I.gz || 0) - dt); I.kt += dt;
  const ilk = I.kv ? 4.5 : ILK[s]; if (I.kt < ilk) return; const n = icPolis(I); if (n >= SIN[s]) return; I.ky = (I.ky || 0) - dt; if (I.ky > 0) return; I.ky = (7.4 - s * .4) * ((I.kn || 0) > SIN[s] * 3 ? 2 : 1); gir(I);
}
// sen çıkınca içerideki polisler de peşinden çıkar
export function disari(I, p) { let n = Math.min(4, icPolis(I)); const say0 = n; for (let i = 0; i < n; i++) setTimeout(() => { if (!WA.stars || G.me.dead) return; G.sim.mkCop(p.x + p.nx * 1.1, p.z + p.nz * 1.1, null, rutbe()); ses(); }, 2600 + i * 900); return say0; }
// görünmeden yaklaşılabilecek, hedefe açık bir nokta
export function yakin(c, a = 26, b = 58) { const M = G.map, m = G.me; for (let k = 0; k < 46; k++) { const t = Math.random() * 6.283, r = rnd(a, b), x = c.x + Math.sin(t) * r, z = c.z + Math.cos(t) * r, y = M.ground(x, z, c.y + 3); if (Math.abs(y - c.y) > (k < 24 ? 7 : 20) || y < .3) continue; let ok = 1; M.near(x, z, 1.2, g => { for (const q of g.b) if (q.top > y + .6 && x > q.x0 - .8 && x < q.x1 + .8 && z > q.z0 - .8 && z < q.z1 + .8) ok = 0; }); if (!ok) continue; const o = { x, y, z }; if (!los(o, c, 1.4, 1.2) && (k < 30 || r > 42)) continue; if (m.y > -100 && d2(o, m) < 75 && (x - m.x) * m.lookX + (z - m.z) * m.lookZ > 0 && los(o, m)) continue; return o; } return null; }
export function yaya(n, c) { let k = 0; for (let i = 0; i < n; i++) { const o = yakin(c); if (!o) break; const p = G.sim.mkCop(o.x, o.z, null, rutbe()); p.y = o.y; p.yaw = Math.atan2(c.x - o.x, c.z - o.z); k++; } return k; }
// çatıya merdivenden çıkan ekip
function catiEkip(b) { const m = G.me; for (let k = 0; k < 40; k++) { const x = rnd(b.x0 + .8, b.x1 - .8), z = rnd(b.z0 + .8, b.z1 - .8), d = Math.hypot(x - m.x, z - m.z); if (d < 5 || d > 30 || !G.map.inPoly(x, z, b.P) || Math.abs(G.map.ground(x, z, b.top + .5) - b.top) > .5) continue; if (k < 30 && (x - m.x) * m.lookX + (z - m.z) * m.lookZ > 0) continue; const p = G.sim.mkCop(x, z, null, rutbe()); p.y = b.top; p.yaw = Math.atan2(m.x - x, m.z - z); p.cat = 1; ses(); return 1; } return 0; }
// sahil güvenlik botu
function bot() { const m = G.me, M = G.map; for (let k = 0; k < 40; k++) { const a = Math.random() * 6.283, r = rnd(120, 210), x = m.x + Math.sin(a) * r, z = m.z + Math.cos(a) * r; if (Math.abs(x) > 1480 || Math.abs(z) > 1480 || (x - m.x) * m.lookX + (z - m.z) * m.lookZ > 0 && r < 160) continue; let ok = 1; for (let i = 0; i <= 8; i++) { const q = i / 8; if (M.hAt(x + (m.x - x) * q * .92, z + (m.z - z) * q * .92) > -.8) { ok = 0; break; } } if (!ok && k < 32) continue; if (M.hAt(x, z) > -1.5) continue; const v = G.sim.spawnCar('bot', x, z, a + Math.PI, 0x1f4f9a); v.y = v.py = 0; v.mode = 'free'; v.chase = 1; v.siren = 1; v.unit = 1; const n = rutbe(); v.npc = { cop: 1, sk: n.sk, ti: 0, rank: n.rank, gun: n.gun, n: 2 }; return 1; } return 0; }
export function botSur(v, dt, T0) { const m = G.me, W = WA, S = G.sim, M = G.map, d = d2(v, m), vf = v.fwd(), X = v.x + Math.sin(v.yaw) * (8 + vf), Z = v.z + Math.cos(v.yaw) * (8 + vf), ms = m.veh ? m.veh.speed() : 0, yak = d < 8; if (M.hAt(X, Z) > -.7) { v.kr = 1.6; } if (v.kr > 0) { v.kr -= dt; v.thr = vf > -3 ? -1 : 0; v.stIn = clamp(angd(v.yaw, Math.atan2(T0.x - v.x, T0.z - v.z)) * -1.5, -1, 1); } else S.drive(v, T0.x, T0.z, Math.max(ms + 5, d < 30 ? 8 : 20), dt, 5);
  if (v.see && yak && ms < 4 && W.stars <= 3 && !(m.hostile > 0) && !denizden(m)) { W.bust += dt; if (W.bust > 2.4) G.play.busted(); return; }
  if (v.see && d < 60 && (W.stars >= 3 || m.hostile > 0 && W.stars >= 2)) { v.fcd = (v.fcd ?? 1.6) - dt; if (v.fcd < 0) { v.bu = (v.bu ?? 4) - 1; v.fcd = v.bu > 0 ? .16 : rnd(1.6, 2.8); if (v.bu <= 0) v.bu = 4; const o = new V3(v.x, v.y + 1.9, v.z), q = new V3(m.x + rnd(-1.3, 1.3), m.y + (m.swim ? 1.35 : 1) + rnd(-.5, .7), m.z + rnd(-1.3, 1.3)).sub(o).normalize(), h = S.shotFx(o, q, 'smg', { veh: v }); send({ t: 'sh', o: [o.x, o.y, o.z].map(k => +k.toFixed(1)), d: [q.x, q.y, q.z].map(k => +k.toFixed(3)), g: 'smg' }); if (h && (h.e === m || h.v && h.v === m.veh)) { h.v ? (S.hurtV(h.v, 6, null), Math.random() < .2 && G.play.hurtMe(5)) : G.play.hurtMe(6); } } } }
const denizden = m => m.veh && (m.veh.t.heli || m.veh.t.plane);
// her kare: temas kurulmadan kaçılamaz, ulaşılamayan yere uygun ekip gider. Dönen değer: {heli: en az helikopter sayısı, kara: kara aracı yollansın mı}
export function ulas(dt) {
  const W = WA, m = G.me, c = yer(m), s = W.stars, R = { heli: 0, kara: 1 }; W.gs = (W.gs || 0) + dt; const S = W.seen || c;
  if (!W.var) { let v0 = 0; for (const p of G.peds.values()) if (p.own && p.cop && p.st == 'cop' && !p.dead && Math.hypot(p.x - S.x, p.z - S.z) < 45) v0 = 1; for (const v of G.vehs.values()) if (v.own && v.chase && !v.dead && Math.hypot(v.x - S.x, v.z - S.z) < 55) v0 = 1; if (v0 || W.gs > 45) W.var = 1; else W.un = Math.min(W.un, 2.4); }
  if (m.y < -100) return R; W.yt = (W.yt || 0) - dt;
  const b = cati(m); if (b) { R.kara = s > 1 ? 1 : 0; W.ct = (W.ct || 0) + dt; if (s >= 2) R.heli = 1; if (W.un < 14 && W.ct > ILK[s] * .7 && W.yt <= 0) { W.yt = 5.5; if (say(p => p.y > m.y - 2 && d2(p, m) < 40) < Math.min(4, SIN[s])) { if (!catiEkip(b)) R.heli = 1; else if (!W.cn) { W.cn = 1; G.ui.note(T_('Polis çatıya çıkıyor!', 'The police are coming up to the roof!'), 'red'); } } } return R; } W.ct = 0; W.cn = 0;
  if (denizde(m)) { R.kara = 0; if (s >= 3) R.heli = 1; let n = 0; for (const v of G.vehs.values()) if (v.own && v.chase && v.t.boat && !v.dead && d2(v, m) < 330) n++; if (W.yt <= 0 && n < (s > 3 ? 2 : 1)) { W.yt = 6; if (!bot()) R.heli = 1; else if (!W.bn) { W.bn = 1; G.ui.note(T_('Sahil güvenlik geliyor', 'The coast guard is coming'), 'red'); } } return R; } W.bn = 0;
  if (m.veh && (m.veh.t.heli || m.veh.t.plane) && !m.veh.gnd && s >= 2) R.heli = 1;
  // yoldan uzakta ya da araçların giremediği yerde: yaya ekip
  if (W.yt <= 0 && W.un < 16) { W.yt = 2; const k = { x: S.x, z: S.z, y: d2(S, m) < 12 ? m.y : G.map.ground(S.x, S.z, m.y + 2) }, n = say(p => Math.hypot(p.x - S.x, p.z - S.z) < 60 && Math.abs(p.y - k.y) < 20 && !(p.tk > 1)); if (!n && W.gs > ILK[s] + 3 && !(m.veh && m.veh.speed() > 7)) { if (yaya(Math.min(3, 1 + (s >> 1)), k)) W.yt = 11; else if (s >= 2) R.heli = 1; } } return R;
}
