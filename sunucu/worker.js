// Cloudflare Worker: her oda ayrı bir Durable Object
import { DurableObject } from 'cloudflare:workers';
import { Oda } from './oda.mjs';
const C = { 'access-control-allow-origin': '*', 'content-type': 'application/json', 'cache-control': 'no-store' };
export class OdaDO extends DurableObject {
  liste(b) { return this.env.LISTE.get(this.env.LISTE.idFromName('liste'), { locationHint: 'weur' }).yaz(this.kod, b).catch(() => { }); }
  async fetch(q) {
    const u = new URL(q.url); this.kod = u.searchParams.get('k'); if (!this.o) { this.o = new Oda(this.kod, () => { clearInterval(this.h); this.h = 0; this.ctx.waitUntil(this.liste(null)); }); }
    const [a, b] = Object.values(new WebSocketPair()); b.accept(); try { b.binaryType = 'arraybuffer'; } catch { } const o = this.o, s = o.gir(Object.fromEntries(u.searchParams), d => { try { b.send(d); } catch { } }, () => { try { b.close(1000); } catch { } }); if (s) { const c = () => o.cik(s); b.addEventListener('message', e => { try { o.gelen(s, e.data); } catch (x) { console.error(x); } }); b.addEventListener('close', c); b.addEventListener('error', c); const y = () => { o.temizle(); if (o.S.size) this.ctx.waitUntil(this.liste(o.ay.gizli ? null : o.bilgi())); }; if (!this.h) this.h = setInterval(y, 15000); y(); } return new Response(null, { status: 101, webSocket: a });
  }
}
export class ListeDO extends DurableObject { constructor(c, e) { super(c, e); this.L = new Map(); } yaz(k, b) { b ? this.L.set(k, { ...b, t: Date.now() }) : this.L.delete(k); } oku() { const t = Date.now(); for (const [k, v] of this.L) if (t - v.t > 45000) this.L.delete(k); return [...this.L.values()].map(({ t, ...v }) => v).slice(0, 40); } }
// oyun yalnız kendi sitemizden ve yerel denemeden bağlanır
const IZIN = /^(https:\/\/tanto81pro\.github\.io|http:\/\/localhost(:\d+)?)$/;
export default { async fetch(q, env) { const u = new URL(q.url); if (u.pathname == '/liste') return new Response(JSON.stringify(await env.LISTE.get(env.LISTE.idFromName('liste'), { locationHint: 'weur' }).oku()), { headers: C }); if (u.pathname == '/ws') { if (q.headers.get('upgrade') != 'websocket') return new Response('ws', { status: 426 }); if (!IZIN.test(q.headers.get('origin') || '') || q.url.length > 1200) return new Response('izin yok', { status: 403 }); const k = (u.searchParams.get('k') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12); if (k.length < 3) return new Response('kod', { status: 400 }); u.searchParams.set('k', k); u.searchParams.set('ip', q.headers.get('cf-connecting-ip') || ''); return env.ODA.get(env.ODA.idFromName(k), { locationHint: 'weur' }).fetch(new Request(u, q)); } return new Response('Wanted City oda sunucusu', { headers: { 'access-control-allow-origin': '*' } }); } };
