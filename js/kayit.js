// Oyunu kaldığı yerden sürdürür: konum, can, eldeki silah, araç, saat, yıldız, ekip (P.an)
import { G, T_, P, WA, clamp, save, send, setStars } from './core.js';
import { VT } from './cars.js';
let yer = null, sonV = null, sonr = 0; const r2 = v => Math.round(v * 100) / 100, tam = (...a) => a.every(v => Number.isFinite(v));
const alinir = v => v && v.own && !v.dead && !v.sunk && !v.job && !v.duty && !v.res && !v.iad && !v.npc && !v.unit && VT[v.type] && Math.hypot(v.x - G.me.x, v.z - G.me.z) < 120;
const hava = v => (v.t.heli || v.t.plane) && v.y > G.map.ground(v.x, v.z, v.y + 1) + 1.5;
// her kayıttan hemen önce çağrılır
export function topla() {
  if (!G.kyt) return; const m = G.me, e = P.an || {}, A = P.an = { c: G.net ? e.c : r2(G.clock), al: G.net ? e.al : [...G.taken].slice(-260), g: m.gun, wp: G.jobs.wp ? { x: r2(G.jobs.wp.x), z: r2(G.jobs.wp.z) } : null, fp: G.play.fp ? 1 : 0 };
  for (const v of G.vehs.values()) if (v.mine && v.own && v.yak != null && P.garage[v.mine - 1]) P.garage[v.mine - 1].f = r2(v.yak);
  const ek = G.mah.ekip.filter(p => !p.dead).length; if (ek) A.k = ek; if (m.dead) { A.olu = 1; if (WA.soy) A.so = WA.soy; A.x = r2(m.x); A.z = r2(m.z); return; }
  let v = m.veh; if (v && m.seat == 0) sonV = v; else if (!v && sonV && (!G.vehs.has(sonV.id) || sonV.seats.some(s => s))) sonV = null;
  if (m.y < -100 && m.inside) { const p = m.inside; yer = [p.x + p.nx * 1.6, p.y ?? 0, p.z + p.nz * 1.6, Math.atan2(p.nx, p.nz)]; if (!tam(...yer)) yer = null; } else if (v ? !hava(v) : m.y > -100 && !(m.air > .1) && !m.para) yer = [m.x, m.y, m.z, v ? v.yaw : m.yaw];
  const q = yer || [m.x, m.y, m.z, m.yaw]; A.x = r2(q[0]); A.y = r2(q[1]); A.z = r2(q[2]); A.a = r2(q[3]); A.hp = Math.round(m.hp); if (m.arm > 0) A.zr = Math.round(m.arm); if (WA.stars) { A.s = WA.stars; if (WA.soy) A.so = WA.soy; }
  v = v ? (m.seat == 0 ? v : null) : sonV; if (alinir(v)) A.v = { t: v.type, c: v.col, n: { ...v.tune }, hp: Math.round(v.hp), f: v.yak == null ? null : r2(v.yak), x: r2(v.x), y: r2(v.y), z: r2(v.z), a: r2(v.yaw), m: v.mine || 0, ic: m.veh === v ? 1 : 0 };
}
// oyun başlarken: kayıt varsa oraya koyar, yoksa 0 döner
export function geri() {
  const A = P.an, m = G.me, M = G.map; G.kyt = 1; yer = sonV = null; if (!A) return 0; if (!G.net) { if (tam(A.c)) G.clk = A.c; for (const i of A.al || []) { G.taken.add(i); const v = G.vehs.get(0x40000000 + i); if (v && v.mode == 'parked') G.vehs.delete(v.id); } }
  if (A.fp) G.play.fp = 1; if (A.g && P.wp[A.g]) m.gun = A.g; if (A.wp && tam(A.wp.x, A.wp.z)) G.jobs.wp = A.wp; if (!tam(A.x, A.z) || Math.abs(A.x) > 1600 || Math.abs(A.z) > 1600) return 0;
  if (A.olu) { m.x = A.x; m.z = A.z; m.y = 0; WA.soy = A.so || 0; G.play.respawn(); return 1; }
  const koy = (x, z, a, y) => { G.play.spawn(x, z, a || 0); if (tam(y)) { const g = M.ground(x, z, y + .6); if (g > -50) m.y = g; } }; koy(A.x, A.z, A.a, A.y); m.hp = clamp(A.hp || 100, 10, 100); m.arm = clamp(A.zr || 0, 0, 100);
  const k = A.v; if (k && VT[k.t] && tam(k.x, k.y, k.z, k.a)) { const t = VT[k.t], g = M.ground(k.x, k.z, k.y + 1), su = g < -.2;
    if (su && !t.boat) { if (k.ic) { const r = M.roadNear(k.x, k.z); koy(r.x, r.z, r.a); } } else {
      for (const o of [...G.vehs.values()]) if (Math.hypot(o.x - k.x, o.z - k.z) < 5.5 && !o.seats.some(s => s) && (o.own || o.mode == 'parked')) { if (o.mode == 'parked') { G.taken.add(o.id - 0x40000000); send({ t: 'own', id: o.id }); } G.vehs.delete(o.id); }
      const v = G.sim.spawnCar(k.t, k.x, k.z, k.a, k.c); if (t.boat) v.y = k.y; else v.y = v.py = g; v.tune = k.n || {}; if (tam(k.c)) v.paint(k.c); v.hp = clamp(k.hp || t.hp, t.hp * .15, t.hp * 3); if (k.f != null) v.yak = k.f; v.hb = 1; v.own = true; v.mode = 'free'; if (k.m && P.garage[k.m - 1] && P.garage[k.m - 1].ty == k.t) { v.mine = k.m; v.tune = P.garage[k.m - 1].tn; G.jobs.vmk = v; } G.jobs.vinfo(v); sonV = v;
      if (k.ic) { m.x = v.x; m.y = v.y; m.z = v.z; m.veh = v; m.seat = 0; v.seats[0] = m; G.play.cy = v.yaw; send({ t: 'in', id: v.id, s: 0 }); G.ui.vname(v); } } }
  if (A.s) { setStars(A.s); WA.soy = A.so || 0; WA.var = 1; const n = G.t; WA.seen = { x: m.x, z: m.z }; WA.since = n; WA.nd = n + 6; WA.nh = n + 14; WA.nt = n + 12; WA.nb = n + 25; }
  if (A.k) setTimeout(() => { for (let i = 0; i < Math.min(8, A.k) && G.mah.ekip.length < G.mah.max(); i++) { const a = i * 2.1, p = m.inside && m.y < -100 ? m.inside : m; G.mah.al(G.mah.uye(p.x + Math.sin(a) * 2.2, p.z + Math.cos(a) * 2.2, 0)); } }, 1200);
  return 1;
}
export function hastane(x, z) { let b = null, d = 1e9; for (const p of G.map.pois) { if (p.t != 'hastane') continue; const q = Math.hypot(p.x - x, p.z - z); if (q < d) { d = q; b = p; } } if (b) G.play.spawn(b.x + b.nx * 2.4, b.z + b.nz * 2.4, Math.atan2(b.nx, b.nz)); }
// düzenli kayıt; sekme kapanırken ve arka plana geçerken de yazar
export function kur() { const y = () => { if (G.kyt) save(); }; addEventListener('pagehide', y); addEventListener('beforeunload', y); document.addEventListener('visibilitychange', () => { if (document.visibilityState == 'hidden') y(); }); try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => { }); } catch { } }
export function kayitUp() { const t = performance.now(); if (t - sonr > 3000) { sonr = t; save(); } }
