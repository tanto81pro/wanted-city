// Kayıt koruması: para yalnız oyunun verdiği yollarla artar, kayıt dosyası elle değiştirilemez
const mx = Math.max; let son = null, izin = 0;
export const kazanc = n => { izin += mx(0, n); };
export function kontrol(P) { if (son != null && (!Number.isFinite(P.cash) || P.cash > son + izin + 1)) P.cash = Math.round(son + izin); son = P.cash; izin = 0; }
const ozet = s => { let a = 0x811c9dc5 ^ s.length, b = 0x9e3779b9; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = Math.imul(b + c ^ a >>> 13, 0x5bd1e995); } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
const imza = s => ozet('kutu' + s + [...s.slice(0, 40)].reverse().join('') + 'serce');
export function yaz(store, p) { const { im, ...q } = p, s = JSON.stringify(q), h = imza(s); const ok = store.set('kayit', { ...q, im: h }); const t = Date.now(); if (ok && t - (yaz.t || 0) > 20000) { yaz.t = t; store.set('yedek', { s, h }); } return ok; }
// kurcalanmış kayıtta son sağlam yedeğe dönülür. Eski sürümden kalan imzasız kayıt makul artış sınırında kabul edilir
export function oku(store) {
  const k = store.get('kayit', null), y = store.get('yedek', null); let yd = null; try { if (y && y.s && imza(y.s) == y.h) yd = JSON.parse(y.s); } catch { } if (!k || typeof k != 'object') return yd || {}; const { im, ...q } = k; if (im && imza(JSON.stringify(q)) == im || !yd) return q; const dk = mx(0, ((q.st && q.st.sure || 0) - (yd.st && yd.st.sure || 0)) / 60), fark = (+q.cash || 0) + (+q.bank || 0) - (+yd.cash || 0) - (+yd.bank || 0); return fark <= 60000 + dk * 4000 && dk < 600 && !im ? q : yd;
}
