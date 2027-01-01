// Oda mantığı: hem Cloudflare'de hem evdeki bilgisayarda (yerel.mjs) aynı kod çalışır
// Güvenlik: yalnızca tanınan mesajlar, temizlenmiş alanlarla ve hız sınırıyla iletilir
const metin = (s, n) => String(s ?? '').replace(/[<>&"'`\\\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').slice(0, n);
const S = (v, a, b) => { v = +v; return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : 0; }, I = (v, a, b) => Math.round(S(v, a, b)), U = v => I(v, 0, 4294967295);
const X = v => S(v, -1700, 1700), Y = v => S(v, -260, 1000), N3 = v => Array.isArray(v) ? [X(v[0]), Y(v[1]), X(v[2])] : [0, 0, 0], D3 = v => Array.isArray(v) ? v.slice(0, 3).concat(0, 0, 0).slice(0, 3).map(q => S(q, -60, 60)) : [0, 0, 1], G = v => /^[a-z]{2,12}$/.test(v) ? v : 'tabanca', im = v => Array.isArray(v) ? D3(v).map(q => S(q, -30, 30)) : undefined;
// tür: [saniyede en çok, temizleyici(m, gönderen, oda)]; temizleyici boş dönerse mesaj atılır
const T = {
  chat: [2, m => { const t = metin(m.m, 120).trim(); return t && { m: t }; }], own: [14, m => ({ id: U(m.id) })], del: [150, m => ({ id: U(m.id) })], in: [6, m => ({ id: U(m.id), s: I(m.s, 0, 5) })], out: [6, m => ({ id: U(m.id) })],
  dv: [70, (m, s) => ({ id: U(m.id), n: I(m.n, 0, 400), by: s.id })], dp: [70, (m, s) => ({ id: U(m.id), n: I(m.n, 0, 400), by: s.id, im: im(m.im) })], dm: [40, (m, s, o) => m.to == null || !o.ay.pvp ? null : { n: I(m.n, 0, 210), by: s.id, h: m.h ? 1 : 0, im: im(m.im) }],
  bmp: [60, m => ({ id: U(m.id), x: S(m.x, -25, 25), z: S(m.z, -25, 25), w: S(m.w, -6, 6), i: S(m.i, 0, 40) })], boom: [10, (m, s) => ({ x: X(m.x), y: Y(m.y), z: X(m.z), k: S(m.k, .3, 1.5), by: m.by === s.id ? s.id : null })], rk: [3, m => ({ o: N3(m.o), d: D3(m.d), v: S(m.v, 0, 120), k: S(m.k, .3, 1.5) })], gn: [4, m => ({ o: N3(m.o), d: D3(m.d) })],
  sh: [110, m => ({ o: N3(m.o), d: D3(m.d), g: G(m.g), p: m.p == null ? undefined : U(m.p) })], pun: [6, m => ({ r: m.r ? 1 : 0, s: m.s ? 1 : 0 })], brk: [40, m => ({ id: I(m.id, 0, 20000), x: S(m.x, -60, 60), z: S(m.z, -60, 60) })], suc: [14, m => m.to == null || !/^[a-z]{3,14}$/.test(m.k) ? null : { k: m.k }], skin: [3, m => ({ sk: I(m.sk, 0, 40), ti: I(m.ti, 0, 15), gz: m.gz ? 1 : 0 })],
  vi: [8, m => { const t = {}; if (m.tn && typeof m.tn === 'object') for (const k of Object.keys(m.tn).slice(0, 12)) if (/^[a-z]{2,5}$/.test(k)) t[k] = I(m.tn[k], 0, 3); return { id: U(m.id), c: I(m.c, 0, 16777215), tn: t }; }], fis: [3, m => ({ n: I(m.n, 1, 8), x: X(m.x), y: Y(m.y), z: X(m.z) })], snd: [14, m => m.n === 'horn' ? { n: 'horn', x: X(m.x), y: Y(m.y), z: X(m.z) } : null], not: [2, m => m.k === 'tut' ? { k: 'tut' } : null], ded: [2, m => ({ by: m.by == null ? null : I(m.by, 0, 255) })], alv: [12, m => ({ id: U(m.id), x: X(m.x), z: X(m.z) })], emo: [3, m => ({ k: I(m.k, 0, 9) })], isr: [1, m => ({ x: X(m.x), z: X(m.z) })], par: [2, m => m.to == null || !(m.n >= 1) ? null : { n: I(m.n, 1, 50000) }],
  etk: [12, m => /^[a-z]{2,4}$/.test(m.a) ? { a: m.a, k: I(m.k, 0, 9), st: I(m.st, 0, 9), n: I(m.n, 0, 100000), m: I(m.m, 0, 255), s: I(m.s, 0, 100000), x: X(m.x), z: X(m.z), l: (Array.isArray(m.l) ? m.l : []).slice(0, 24).filter(Array.isArray).map(q => q.slice(0, 4).map(v => I(v, -2000, 2000000))) } : null],
  mlk: [3, m => ({ d: (Array.isArray(m.d) ? m.d : []).slice(0, 30).filter(Array.isArray).map(q => [U(q[0]), I(q[1], 0, 23), metin(q[2], 18), I(q[3], 0, 7)]), a: (Array.isArray(m.a) ? m.a : []).slice(0, 12).filter(Array.isArray).map(q => [I(q[0], 0, 500), I(q[1], -1, 20), I(q[2], 0, 5000), I(q[3], 0, 7)]) })],
  // doğrudan bağlantı karşı tarafa internet adresini gösterir: yalnız gizli odada (tanıdıklar arasında) kurulur
  sig: [90, (m, s, o) => !o.ay.gizli || m.to == null ? null : m.d && typeof m.d.sdp === 'string' && /^(offer|answer)$/.test(m.d.type) ? { d: { type: m.d.type, sdp: m.d.sdp.slice(0, 7000) } } : m.c && typeof m.c.candidate === 'string' ? { c: { candidate: m.c.candidate.slice(0, 500), sdpMid: metin(m.c.sdpMid, 16), sdpMLineIndex: I(m.c.sdpMLineIndex, 0, 8), usernameFragment: metin(m.c.usernameFragment, 40) } } : null],
};
export const MAX = 12;
export class Oda {
  constructor(kod, bitti) { this.kod = kod; this.S = new Map(); this.no = 1; this.bitti = bitti; this.t0 = Date.now(); this.ay = { pvp: 1, gizli: 0 }; this.al = new Set(); this.kr = new Set(); this.yas = []; }
  bilgi() { let a = ''; for (const s of this.S.values()) { a = s.ad; break; } return { k: this.kod, n: a, p: this.S.size, m: MAX, pvp: this.ay.pvp }; }
  kurucu() { for (const s of this.S.values()) return s.id; return 0; }
  gir(q, yolla, kapat) {
    const t = Date.now(), kid = metin(q.c, 40), ip = String(q.ip || '').slice(0, 60); this.yas = this.yas.filter(y => y.t > t); const red = e => { yolla(JSON.stringify({ t: 'err', e })); kapat(); return null; }; if (this.yas.some(y => kid && y.kid === kid || ip && y.ip === ip)) return red('atildi');
    if (this.S.size >= MAX) return red('dolu'); if (!this.S.size) { try { const y = JSON.parse(String(q.y || '{}').slice(0, 200)); this.ay = { pvp: y.pvp ? 1 : 0, gizli: y.gizli ? 1 : 0 }; } catch { } this.t0 = t; this.no = 1; this.al.clear(); this.kr.clear(); }
    while (this.S.has(this.no) || this.no > 250) this.no = this.no > 250 ? 1 : this.no + 1; let inf = {}; try { inf = JSON.parse(String(q.i || '{}').slice(0, 300)) || {}; } catch { } const s = { id: this.no++, ad: metin(q.n, 16).trim() || 'Oyuncu', inf: { sk: I(inf.sk, 0, 40) }, yolla, kapat, kid, ip, say: 0, bay: 0, pen: t, son: t, hz: {}, rap: new Map(), ceza: 0, h: null }; const L = [...this.S.values()].map(o => ({ id: o.id, n: o.ad, i: o.inf })); this.S.set(s.id, s);
    yolla(JSON.stringify({ t: 'hi', id: s.id, now: t, t0: this.t0, ay: this.ay, k: this.kod, kur: this.kurucu(), p: L, al: [...this.al].slice(-600), kr: [...this.kr].slice(-400) })); this.hepsi({ t: 'join', id: s.id, n: s.ad, i: s.inf }, s.id); return s;
  }
  hepsi(o, haric) { const j = JSON.stringify(o); for (const s of this.S.values()) if (s.id !== haric) s.yolla(j); }
  // odadan çıkar: 10 dakika geri giremez. Aynı evden oynayan başkası varsa ev adresi yasaklanmaz
  at(s, neden) { if (this.S.get(s.id) !== s) return; const ev = [...this.S.values()].some(o => o !== s && o.ip === s.ip); this.yas.push({ kid: s.kid, ip: ev ? '' : s.ip, t: Date.now() + 600000 }); s.yolla(JSON.stringify({ t: 'err', e: 'atildi', k: neden })); this.hepsi({ t: 'atl', id: s.id, k: neden }, s.id); this.cik(s); s.kapat(); }
  sucla(s, k) { s.ceza += k; if (s.ceza >= 5) this.at(s, 'hile'); }
  // konum denetimi: sunucudan geçen durum paketlerinde ışınlanma ve imkânsız hız
  konum(s, b) {
    if (b.length < 36) return 0; const D = new DataView(b.buffer, b.byteOffset), f = b[1], x = D.getFloat32(3), y = D.getFloat32(7), z = D.getFloat32(11), v = D.getUint32(25), t = Date.now(); if (!Number.isFinite(x + y + z) || Math.abs(x) > 1750 || Math.abs(z) > 1750 || y < -260 || y > 1300) return 0;
    const a = s.h, o = { x, y, z, v, t, ok: y > -100 && !(f & 2) && !(f & 64) }; if (!a) { s.h = { ...o, b: o }; return 1; } const d = Math.hypot(x - a.x, z - a.z), dt = (t - a.t) / 1000; if (o.ok && a.ok && dt < 1.5 && d > 60 + dt * 130) this.sucla(s, 1);
    const g = a.b, w = (t - g.t) / 1000; let n = g; if (!o.ok || !g.ok || g.v !== v || w > 4) n = o; else if (w >= 1.5) { const h = Math.hypot(x - g.x, z - g.z) / w; if (h > (v ? 170 : f & 12 ? 75 : 17) && d < 60 + dt * 130) this.sucla(s, v ? 1 : .7); n = o; } s.h = { ...o, b: n }; s.ceza = Math.max(0, s.ceza - dt * .03); return 1;
  }
  gelen(s, d) {
    const t = Date.now(); if (this.S.get(s.id) !== s) return; s.son = t; if (t - s.pen > 1000) { s.pen = t; s.say = s.bay = 0; } s.bay += d.length ?? d.byteLength ?? 0; if (++s.say > 300 || s.bay > 900000) { s.kapat(); this.cik(s); return; }
    if (typeof d !== 'string') { const u = new Uint8Array(d); if (u.length > 16000 || u.length < 2) return; const n = u[0]; if (n > MAX || u.length < n + 2) return; const b = new Uint8Array(u.length - n); b[0] = s.id; b.set(u.subarray(n + 1), 1); if (!this.konum(s, b) || this.S.get(s.id) !== s) return; const L = new Set(u.subarray(1, n + 1)); for (const i of L) { const o = i !== s.id && this.S.get(i); o && o.yolla(b); } return; }
    if (d.length > 9000) return; let m; try { m = JSON.parse(d); } catch { return; } if (!m || typeof m !== 'object' || Array.isArray(m) || typeof m.t !== 'string') return; if (m.t === 'ping') { s.yolla(JSON.stringify({ t: 'pong', c: +m.c || 0 })); return; }
    if (m.t === 'at') { const o = this.S.get(m.id); if (o && o !== s && this.kurucu() === s.id) this.at(o, 'kurucu'); return; }
    // hile bildirimi: odanın çoğunluğu (en az iki kişi) aynı oyuncuyu bildirirse çıkarılır
    if (m.t === 'rap') { const o = this.S.get(m.id); if (!o || o === s || t - (s.rt || 0) < 3000) return; s.rt = t; o.rap.set(s.id, t); let n = 0; for (const [i, q] of o.rap) if (t - q < 120000 && this.S.has(i)) n++; if (n >= Math.max(2, Math.ceil((this.S.size - 1) / 2))) this.at(o, 'hile'); return; }
    const K = Object.hasOwn(T, m.t) ? T[m.t] : null; if (!K) return; const h = s.hz[m.t] ||= { n: K[0] * 2, t }; h.n = Math.min(K[0] * 2, h.n + (t - h.t) / 1000 * K[0]); h.t = t; if (h.n < 1) return; h.n--; const c = K[1](m, s, this); if (!c) return;
    // kişi başına saniyelik hasar sınırı
    if (m.t === 'dm') { if (t - (s.dt || 0) > 1000) { s.dt = t; s.dn = 0; } s.dn += c.n; if (s.dn > 700) { this.sucla(s, .5); return; } } if (m.t === 'own' && c.id >= 0x40000000 && c.id < 0x40010000 && this.al.size < 4000) this.al.add(c.id - 0x40000000); if (m.t === 'brk' && this.kr.size < 4000) this.kr.add(c.id); if (m.t === 'skin') s.inf.sk = c.sk; c.t = m.t; c.f = s.id;
    if (m.to != null) { const o = this.S.get(m.to); o && o !== s && o.yolla(JSON.stringify(c)); } else this.hepsi(c, s.id);
  }
  cik(s) { if (this.S.get(s.id) !== s) return; const k = this.kurucu(); this.S.delete(s.id); for (const o of this.S.values()) o.rap.delete(s.id); this.hepsi({ t: 'left', id: s.id }); if (!this.S.size) this.bitti && this.bitti(); else if (k !== this.kurucu()) this.hepsi({ t: 'kur', id: this.kurucu() }); }
  temizle() { const t = Date.now(); for (const s of [...this.S.values()]) if (t - s.son > 20000) { s.kapat(); this.cik(s); } }
}
