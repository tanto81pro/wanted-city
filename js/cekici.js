// Çekici: patlamış, bozulmuş ya da yolda bırakılmış araçları trafikle gelip alır, kasasına yükler ve götürür
import * as T from '../lib/three.module.js';
import { G, clamp, lerp, angd, d2, send, rnd } from './core.js';
const mi = Math.min, mx = Math.max, KY = 1.15, KZ = -1.3, IS = [], YK = new Map(); let tk = 0, ip = null;
const yer = (v, lx, lz) => { const s = Math.sin(v.yaw), c = Math.cos(v.yaw); return [v.x + lx * c + lz * s, v.z - lx * s + lz * c]; }, ses = (v, f0, f1, d, k) => G.snd.noise({ x: v.x, y: v.y, z: v.z, f0, f1, d, v: k });
const uzun = b => b.t.l > 3.2 || b.t.m > 4;
// yolu kapatan, kimsenin kullanmadığı araç mı
function aday(v, m) {
  if (!v.own || v.mode == 'parked' || v.mode == 'traffic' || v.mode == 'yuk' || v.cek || v.keep && !(v.son && v.dead && G.t - v.deadT > 16) || v.job || v.res || v.iad || v.mine || v.duty || v.sunk || v.chase || v.unit || v.gone || v.svc || v.t.boat || v.t.heli || v.t.plane || v.t.tank || v.type == 'cekici' || v.seats.some(s => s) || v.speed() > .15) { v.bos = 0; return 0; }
  v.bos = (v.bos || 0) + 1; const d = d2(v, m); if (d > 300 || (v.cekN || 0) > G.t) return 0; if (v.dead) { if (G.t - v.deadT < 9) return 0; } else if (v.ariza) { if (v.bos < 5) return 0; } else if (v.npc || v.ai || v.bos < 30 || d < 14) return 0;
  const r = G.map.roadNear(v.x, v.z), e = G.map.edges[r.e]; if (!e || r.d > e.half + (v.dead ? 3 : -2.1)) return 0; return d + (v.dead ? 0 : 40);
}
function basla(b) { const S = G.sehir, q = S.yer(b.x, b.z, 80, 240); if (!q) { b.cekN = G.t + 5; return; } const v = S.yolla('cekici', q, 'usta', b, -(b.t.l + 5.2)); v.siren = 0; v.sp0 = 1.15; b.keep = 1; b.cek = 1; IS.push({ v, b, st: 0, t: 0, w: 0, bk: 0 }); }
function birak(o, tekrar) { const { b, v } = o; if (o.p) { o.p.gone = 1; o.p = null; } ipKapa(o); if (G.vehs.has(b.id) && !YK.has(b)) { b.keep = 0; b.cek = 0; if (b.mode == 'yuk') { b.mode = 'free'; b.gnd = 0; b.vy = 0; } b.cekN = G.t + tekrar; } if (G.vehs.has(v.id) && !v.dead && !v.seats[0] && v.npc) { v.haz = 0; v.dv0 = 0; v.yukl = 0; G.sehir.git(v); v.cekS = G.t; } o.son = 1; }
function ipCiz(o, x0, y0, z0, x1, y1, z1) { if (!ip) { ip = new T.Line(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(6), 3)), new T.LineBasicMaterial({ color: 0x15171a })); ip.frustumCulled = false; G.sehir.s.add(ip); } const a = ip.geometry.attributes.position; a.setXYZ(0, x0, y0, z0); a.setXYZ(1, x1, y1, z1); a.needsUpdate = true; ip.visible = true; ip.o = o; }
function ipKapa(o) { if (ip && ip.o === o) ip.visible = false; }
function is(o, dt) {
  const { v, b } = o; o.t += dt; b.keep = 1; if (!G.vehs.has(v.id) || v.dead || v.seats[0] || !v.npc || !v.own || !G.vehs.has(b.id) || !b.own) return birak(o, 12); if (o.st < 2 && (b.seats.some(s => s) || b.speed() > 1.5 || b.fire)) return birak(o, 20);
  if (o.st == 0) { if (o.t > 12 && v.var && G.sehir.olay.some(q => q.k == 'itf' && q.b === b)) { o.t -= dt * .5; return; } o.bk = v.speed() < .4 ? o.bk + dt : 0; if (v.var && d2(v, b) < 22 || o.bk > 5 && d2(v, b) < 15) { o.st = 1; o.w = 0; v.dur = 1e6; v.haz = 1; v.cs = 0; ses(v, 700, 160, .12, .5); const [x, z] = yer(v, -v.t.w - .8, 1.6), p = o.p = G.jobs.ped(x, z, 'usta', { ti: 3 }); v.dv0 = 1; const [gx, gz] = yer(v, -v.t.w - .7, -2.2); p.st = 'goto'; p.gx = gx; p.gz = gz; p.gs = 1.5; p.gr = .4; p.onArr = () => { p.yaw = Math.atan2(b.x - p.x, b.z - p.z); }; } else if (o.t > 110 || v.var && d2(v, b) > 22) birak(o, 8); return; }
  v.vx = v.vz = 0; if (v.mode != 'traffic') return birak(o, 8); o.w += dt; const P = o.p; if (P && !P.dead && o.w > 1.6 && (P.at = (P.at || 0) - dt) < 0) { P.at = 1.5; P.view && P.view.play('use'); }
  if (P && P.dead) return birak(o, 15);
  if (o.st == 1) { if (o.w < 1.9) return; if (o.w < 11) for (const q of G.vehs.values()) if (q !== v && q !== b && q.mode != 'parked' && !q.dead && q.speed() > .3 && d2(q, b) < q.t.l + 4.5) return; o.st = 2; v.yukl = 1; o.w = 0; b.mode = 'yuk'; b.haz = 0; b.ai = null; b.ariza = 0; if (b.npc) { b.npc = null; } if (b.dead) b.deadT = mi(b.deadT, G.t - 41); b.vx = b.vz = b.vy = b.wy = 0; const lz = (b.x - v.x) * Math.sin(v.yaw) + (b.z - v.z) * Math.cos(v.yaw); o.a = { x: b.x, y: b.y, z: b.z, yaw: b.yaw, pit: b.pit, rol: b.rol }; o.arka = lz < -v.t.l * .6; o.ters = Math.abs(angd(b.yaw, v.yaw)) > 1.571 ? Math.PI : 0; }
  // vinç: önce kasanın arkasına çekilir, sonra rampadan kasaya çıkar
  const U = uzun(b), A = o.a, hy = v.yaw + o.ters, k = x => x * x * (3 - 2 * x), T1 = o.arka ? 3.2 : 0, T2 = o.arka ? 3 : 4.6, [px, pz] = yer(v, 0, -v.t.l - b.t.l - .25), py = G.map.ground(px, pz, v.y + 1) + .02, hz = U ? -v.t.l - b.t.l + .5 : KZ, hp = U ? .3 : KY, [ex, ez] = yer(v, 0, hz), ey = (U ? py : v.y) + hp;
  if (o.st == 2) {
    if (Math.random() < dt * 9) ses(v, 260, 200, .14, .35); if (o.w < T1) { const q = k(o.w / T1); b.x = lerp(A.x, px, q); b.z = lerp(A.z, pz, q); b.y = lerp(A.y, py, q); b.yaw = A.yaw + angd(A.yaw, hy) * q; b.pit = lerp(A.pit, v.pit, q); b.rol = lerp(A.rol, 0, q); }
    else { const q = k(clamp((o.w - T1) / T2, 0, 1)), f = o.arka ? { x: px, y: py, z: pz, yaw: hy, pit: v.pit, rol: 0 } : A; b.x = lerp(f.x, ex, q); b.z = lerp(f.z, ez, q); b.y = lerp(f.y, ey, q) + (o.arka ? 0 : Math.sin(q * Math.PI) * 1.9); b.yaw = f.yaw + angd(f.yaw, hy) * q; b.pit = lerp(f.pit, v.pit, q) - (o.arka && !U ? Math.sin(q * Math.PI) * .2 * (o.ters ? -1 : 1) : 0); b.rol = lerp(f.rol, 0, q); }
    const [ix, iz] = yer(v, 0, 1.5), on = o.ters ? -1 : 1; ipCiz(o, ix, v.y + (o.arka ? 1.55 : 3.1), iz, b.x + Math.sin(b.yaw) * b.t.l * on * (o.arka ? .95 : 0), b.y + (o.arka ? .45 : b.t.h * 2), b.z + Math.cos(b.yaw) * b.t.l * on * (o.arka ? .95 : 0)); if (o.w > T1 + T2) { o.st = 3; o.w = 0; ipKapa(o); ses(v, 380, 90, .2, .9); YK.set(b, { v, ters: o.ters, U }); b.yuk = 1; v.yukl = 0; if (P) { const [gx, gz] = yer(v, -v.t.w - .6, 1.7); P.gx = gx; P.gz = gz; P.gr = .5; P.st = 'goto'; P.onArr = () => { P.gone = 1; }; } } return;
  }
  if (o.st == 3 && (o.w > 3.5 || P && P.gone)) { if (P) P.gone = 1; o.p = null; birak(o, 0); }
}
// yüklenen araç çekiciyle birlikte gider
function tasi(dt) { for (const [b, o] of YK) { const v = o.v; if (!G.vehs.has(b.id)) { YK.delete(b); continue; } if (!G.vehs.has(v.id)) { YK.delete(b); G.vehs.delete(b.id); send({ t: 'del', id: b.id }); continue; } if (v.dead || !v.own) { YK.delete(b); b.yuk = 0; b.mode = 'free'; b.gnd = 0; b.vy = 1; b.keep = 0; b.cek = 0; b.cekN = G.t + 10; b.deadT ||= G.t; continue; } b.mode = 'yuk'; b.vx = v.vx; b.vz = v.vz;
    if (o.U) { const [hx, hz] = yer(v, 0, -v.t.l + .5), y0 = b.yaw + o.ters, cx = b.x - hx, cz = b.z - hz, a = Math.hypot(cx, cz) > .5 ? Math.atan2(-cx, -cz) : y0; b.yaw = a - o.ters; b.x = hx - Math.sin(a) * b.t.l; b.z = hz - Math.cos(a) * b.t.l; b.y = lerp(b.y, G.map.ground(b.x, b.z, v.y + 2) + .3, mi(1, dt * 8)); b.pit = (o.ters ? 1 : -1) * .05; b.rol = 0; } else { const [x, z] = yer(v, 0, KZ); b.x = x; b.z = z; b.yaw = v.yaw + o.ters; b.pit = o.ters ? -v.pit : v.pit; b.rol = o.ters ? -v.rol : v.rol; b.y = v.y + KY + Math.sin(v.pit) * -KZ; } } }
export function cekUp(dt) {
  tasi(dt); for (const o of IS) if (!o.son) is(o, dt); for (let i = IS.length - 1; i >= 0; i--) if (IS[i].son) IS.splice(i, 1);
  tk -= dt; if (tk > 0) return; tk = 1; const m = G.me; if (!G.sehir || m.y < -100) return; let b = null, bd = 1e9; for (const v of G.vehs.values()) { if (v.cekS) { if (v.own && !v.seats[0] && G.t - v.cekS > 14 && G.sim.gorunmez(v)) v.gone = 1; continue; } const d = aday(v, m); if (d && d < bd) { bd = d; b = v; } } if (b && IS.length < 2) basla(b);
}
