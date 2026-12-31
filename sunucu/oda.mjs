// Oda mantığı: hem Cloudflare'de hem evdeki bilgisayarda (yerel.mjs) aynı kod çalışır
const metin = (s, n) => String(s ?? '').replace(/[<>&"]/g, '').slice(0, n);
export const MAX = 12;
export class Oda {
  constructor(kod, bitti) { this.kod = kod; this.S = new Map(); this.no = 1; this.bitti = bitti; this.t0 = Date.now(); this.ay = { pvp: 1, gizli: 0 }; this.al = new Set(); this.kr = new Set(); }
  bilgi() { let a = ''; for (const s of this.S.values()) { a = s.ad; break; } return { k: this.kod, n: a, p: this.S.size, m: MAX, pvp: this.ay.pvp }; }
  gir(q, yolla, kapat) {
    if (this.S.size >= MAX) { yolla(JSON.stringify({ t: 'err', e: 'dolu' })); kapat(); return null; } if (!this.S.size) { try { const y = JSON.parse(q.y || '{}'); this.ay = { pvp: y.pvp ? 1 : 0, gizli: y.gizli ? 1 : 0 }; } catch { } this.t0 = Date.now(); this.no = 1; this.al.clear(); this.kr.clear(); }
    while ([...this.S.keys()].includes(this.no) || this.no > 250) this.no = this.no > 250 ? 1 : this.no + 1; let inf = {}; try { inf = JSON.parse(q.i || '{}'); } catch { } const s = { id: this.no++, ad: metin(q.n, 16) || 'Oyuncu', inf: { sk: inf.sk | 0 }, yolla, kapat, say: 0, pen: Date.now(), son: Date.now() }; const L = [...this.S.values()].map(o => ({ id: o.id, n: o.ad, i: o.inf })); this.S.set(s.id, s); yolla(JSON.stringify({ t: 'hi', id: s.id, now: Date.now(), t0: this.t0, ay: this.ay, k: this.kod, p: L, al: [...this.al].slice(-600), kr: [...this.kr].slice(-400) })); this.hepsi({ t: 'join', id: s.id, n: s.ad, i: s.inf }, s.id); return s;
  }
  hepsi(o, haric) { const j = JSON.stringify(o); for (const s of this.S.values()) if (s.id !== haric) s.yolla(j); }
  gelen(s, d) {
    const t = Date.now(); if (this.S.get(s.id) !== s) return; s.son = t; if (t - s.pen > 1000) { s.pen = t; s.say = 0; } if (++s.say > 220) { s.kapat(); this.cik(s); return; }
    if (typeof d !== 'string') { const u = new Uint8Array(d); if (u.length > 16000 || u.length < 2) return; const n = u[0]; if (n > MAX || u.length < n + 2) return; const b = new Uint8Array(u.length - n); b[0] = s.id; b.set(u.subarray(n + 1), 1); for (let i = 0; i < n; i++) { const o = this.S.get(u[i + 1]); o && o.yolla(b); } return; }
    if (d.length > 9000) return; let m; try { m = JSON.parse(d); } catch { return; } if (!m || typeof m !== 'object' || typeof m.t !== 'string') return; if (m.t === 'ping') { s.yolla(JSON.stringify({ t: 'pong', c: m.c })); return; } if (['hi', 'join', 'left', 'err', 'pong'].includes(m.t)) return; if (m.t === 'chat') { m.m = metin(m.m, 120); if (!m.m || t - (s.ct || 0) < 500) return; s.ct = t; } if (m.t === 'own' && m.id >= 0x40000000) this.al.add(m.id - 0x40000000); if (m.t === 'brk') this.kr.add(m.id | 0); if (m.t === 'skin') s.inf.sk = m.sk | 0; m.f = s.id; if (m.to != null) { const o = this.S.get(m.to); delete m.to; o && o.yolla(JSON.stringify(m)); } else this.hepsi(m, s.id);
  }
  cik(s) { if (this.S.get(s.id) !== s) return; this.S.delete(s.id); this.hepsi({ t: 'left', id: s.id }); if (!this.S.size) this.bitti && this.bitti(); }
  temizle() { const t = Date.now(); for (const s of [...this.S.values()]) if (t - s.son > 20000) { s.kapat(); this.cik(s); } }
}
