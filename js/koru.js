// Hile koruması: diğer oyunculardan gelen her şey önce buradan geçer, imkânsız olan uygulanmaz
import { G, T_, clamp, send } from './core.js';
import { GUNS } from './guns.js';
const mi = Math.min, mx = Math.max, fin = (...a) => a.every(v => Number.isFinite(v)), H3 = v => Array.isArray(v) && v.length == 3 && fin(...v), SUC = new Set(['polisoldur', 'polisvur', 'cinayet', 'ezme', 'dovme', 'ates', 'patlama', 'polisarac']);
const kova = (o, k, hiz, n = 1) => { const t = performance.now() / 1000, q = (o.kv ||= {})[k] ||= { n: hiz * 2, t }; q.n = mi(hiz * 2, q.n + (t - q.t) * hiz); q.t = t; if (q.n < n) return 0; q.n -= n; return 1; };
let vurdum = -99;
// gönderdiğim hasarı hatırlarım: başkası bana ancak o zaman suç yazabilir, can düşmeyen oyuncu fark edilir
export function giden(o, to) { const t = G.t; if (o.t == 'dv' || o.t == 'dp') vurdum = t; if (o.t == 'dm' && to != null) { const p = G.players.get(to); if (p && !p.dead && p.y > -100) { const q = p.od; if (!q || t - q.t > 14) p.od = { t, n: o.n, c: p.hp + p.arm }; else { q.n += o.n; if (p.hp + p.arm < q.c - 8) p.od = null; else if (q.n > 1200 && t - q.t > 8) { p.od = null; supheli(p, 'olumsuz', 2); } } } } }
export function supheli(p, k, n = 1) { if (p.hil) return; const t = G.t; p.cz = mx(0, (p.cz || 0) - (t - (p.czt || t)) * .03) + n; p.czt = t; (p.czk ||= {})[k] = 1; if (p.cz < 4) return; p.hil = 1; send({ t: 'rap', id: p.id }); G.ui.note(T_(`${p.n} hile yapıyor gibi görünüyor. Sana zarar veremez`, `${p.n} appears to be cheating. They can no longer hurt you`), 'red'); }
const uz = (p, x, z) => Math.hypot((p.nt ? p.nt.x : p.x) - x, (p.nt ? p.nt.z : p.z) - z);
const yakinArac = (f, x, z, r) => { for (const v of G.vehs.values()) if (v.owner == f && Math.hypot(v.x - x, v.z - z) < r) return 1; return 0; };
// her mesaj türü için: dönen 0 ise mesaj yok sayılır
const K = {
  dm(m, p) { if (!G.pvp || !p.init || p.dead > 3) return 0; const g = GUNS[p.gun] || GUNS.yumruk, d = uz(p, G.me.x, G.me.z), arac = p.veh && d < 16; if (G.me.y < -100 != p.y < -100) return 0; const en = arac ? 210 : g.melee ? mx(g.dmg, 40) : g.dmg * .55 * 2.6 + 3; if (d > (g.melee ? 8 : g.rng + 25) && !arac) { supheli(p, 'menzil', .5); return 0; } if (m.n > en * 1.15 + 2) { supheli(p, 'hasar', .6); m.n = mi(m.n, en); } if (!kova(p, 'dm', 560, m.n)) { supheli(p, 'hizliates', .3); return 0; } if (m.im && !H3(m.im)) m.im = null; if (m.im) m.im = m.im.map(v => clamp(v, -22, 22)); return 1; },
  dv(m, p) { const v = G.vehs.get(m.id); if (!v || !v.own) return 0; m.n = clamp(+m.n || 0, 0, 400); return uz(p, v.x, v.z) < 460 && kova(p, 'dv', 900, m.n); },
  dp(m, p) { const q = G.peds.get(m.id); if (!q || !q.own) return 0; m.n = clamp(+m.n || 0, 0, 400); if (m.im && !H3(m.im)) m.im = null; return uz(p, q.x, q.z) < 460 && kova(p, 'dp', 1600, m.n); },
  bmp(m, p) { const v = G.vehs.get(m.id); if (!v || !v.own || !fin(m.x, m.z, m.w, m.i)) return 0; m.x = clamp(m.x, -25, 25); m.z = clamp(m.z, -25, 25); m.w = clamp(m.w, -5, 5); m.i = clamp(m.i, 0, 35); return (uz(p, v.x, v.z) < 15 || yakinArac(p.id, v.x, v.z, 13)) && kova(p, 'bmp', 50); },
  boom(m, p) { if (!fin(m.x, m.y, m.z)) return 0; if (uz(p, m.x, m.z) > 420) { supheli(p, 'patlama', .5); return 0; } if (!kova(p, 'boom', 5)) { supheli(p, 'patlama', .3); return 0; } return 1; },
  rk(m, p) { return H3(m.o) && H3(m.d) && fin(m.v) && uz(p, m.o[0], m.o[2]) < 25 && kova(p, 'rk', 2); },
  gn(m, p) { return H3(m.o) && H3(m.d) && uz(p, m.o[0], m.o[2]) < 25 && kova(p, 'gn', 3); },
  sh(m, p) { return H3(m.o) && H3(m.d) && (m.p || uz(p, m.o[0], m.o[2]) < 40) && kova(p, 'sh', 110); },
  // sahibi olmadığı aracı ya da kişiyi silemez, kullandığım ve satın aldığım aracı üstüne alamaz
  own(m, p) { const v = G.vehs.get(m.id); if (!v) return 1; if (v.own && (v.seats.some(s => s === G.me) || v.keep && v.job || v.mine && uz(p, v.x, v.z) > 9)) return 0; return uz(p, v.x, v.z) < 420; },
  del(m, p) { const v = G.vehs.get(m.id) || G.peds.get(m.id); return !v || !v.own && v.owner == p.id; },
  suc(m) { return SUC.has(m.k) && G.t - vurdum < 15; },
  vi(m, p) { const v = G.vehs.get(m.id); if (!v || !(v.owner == p.id || p.veh === v) || !fin(m.c)) return 0; const t = {}; for (const k in m.tn || {}) if (/^[a-z]{2,5}$/.test(k)) t[k] = clamp(m.tn[k] | 0, 0, 3); m.tn = t; return 1; },
  brk(m, p) { const q = G.map.props[m.id]; return !!q && uz(p, q.x, q.z) < 420; }, chat: (m, p) => kova(p, 'chat', 1), etk: (m, p) => kova(p, 'etk', 12), emo: (m, p) => kova(p, 'emo', 1.5), isr: (m, p) => fin(m.x, m.z) && kova(p, 'isr', .5),
  // para gönderme: bir kişiden dakikada en çok 100.000
  par(m, p) { const n = +m.n | 0; if (n < 1 || n > 50000) return 0; const q = p.pr && G.t - p.pr.t < 60 ? p.pr : p.pr = { t: G.t, n: 0 }; if (q.n + n > 100000) return 0; q.n += n; m.n = n; return 1; },
  snd: (m, p) => fin(m.x, m.y, m.z) && uz(p, m.x, m.z) < 420 && kova(p, 'snd', 6), fis: (m, p) => fin(+m.x, +m.y, +m.z) && uz(p, m.x, m.z) < 60 && kova(p, 'fis', 1), mlk: (m, p) => kova(p, 'mlk', 1), skin: (m, p) => kova(p, 'skin', 2), pun: (m, p) => kova(p, 'pun', 5), not: (m, p) => kova(p, 'not', 1), ded: (m, p) => kova(p, 'ded', 1),
};
const ZARAR = new Set(['dm', 'dv', 'dp', 'bmp', 'boom', 'rk', 'gn', 'own', 'suc', 'del', 'fis', 'snd', 'brk', 'vi', 'sh']);
export function bagla(on) { for (const t of Object.keys(K)) { const f = on[t]; if (!f) continue; on[t] = m => { const p = G.players.get(m.f); if (!p || p.hil && ZARAR.has(t)) return; if (K[t](m, p)) f(m); }; } const st = on.state; on.state = m => { const p = G.players.get(m.f); if (!p || !kova(p, 'st', 45)) return; st(m); izle(p); }; }
// hareket denetimi: ışınlanma, imkânsız koşma hızı, uçma
function izle(p) {
  const n = p.nt; if (!n) return; if (!fin(n.x, n.y, n.z) || Math.abs(n.x) > 1750 || Math.abs(n.z) > 1750) { supheli(p, 'konum', 2); n.x = clamp(+n.x || 0, -1500, 1500); n.z = clamp(+n.z || 0, -1500, 1500); n.y = clamp(+n.y || 0, -210, 900); return; }
  const t = n.t, ok = n.y > -100 && !p.dead && !p.rag, v = p.veh ? p.veh.id : 0, a = p.dnt, o = { x: n.x, y: n.y, z: n.z, t, ok, v }; if (!a) { p.dnt = { ...o, b: o, u: 0 }; return; } const dt = t - a.t, d = Math.hypot(n.x - a.x, n.z - a.z); let b = a.b, u = a.u; if (ok && a.ok && dt < 1.5 && d > 60 + dt * 130) { supheli(p, 'isinlanma', 1); b = o; }
  const w = t - b.t; if (!ok || !b.ok || b.v !== v || w > 4) { b = o; u = 0; } else if (w >= 1.5) { const h = Math.hypot(n.x - b.x, n.z - b.z) / w, en = v ? p.veh.t.top * 1.75 + 25 : p.air || p.para ? 75 : 17; if (h > en && d < 60 + dt * 130) supheli(p, 'hiz', .7); if (!v && !p.para && !p.swim) { const g = G.map.ground(n.x, n.z, n.y + 1); u = n.y - g > 4 && n.y - b.y > -1.5 ? u + w : 0; if (u > 4.5) { supheli(p, 'ucma', 1.5); u = 1.5; } } else u = 0; b = o; } p.dnt = { ...o, b, u };
}
