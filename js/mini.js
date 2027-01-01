// Meslek işlerinin el becerisi bölümü: doğru malı seç, basılı tutup tart, tam zamanında bas, sırayla diz
import { G, T_, clamp } from './core.js';
const mx = Math.max;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const kar = L => { for (let i = L.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[L[i], L[j]] = [L[j], L[i]]; } return L; };
export class Mini {
  constructor() {
    const e = this.e = document.createElement('div'); e.id = 'mini'; document.body.append(e); this.o = null;
    e.addEventListener('pointerdown', q => { if (!this.o) return; q.preventDefault(); q.stopPropagation(); const b = q.target.closest('button'); if (b && 'x' in b.dataset) return this.bit(-1); if (b && 'i' in b.dataset) return this.sec(+b.dataset.i); if (b && 'ok' in b.dataset) return this.tamam(); this.bas(1); });
    const u = () => this.o && this.bas(0); addEventListener('pointerup', u); addEventListener('pointercancel', u); e.addEventListener('contextmenu', q => q.preventDefault());
  }
  // o: {t, q, h?, ...}; cb(kalite): 0..1, vazgeçilirse -1
  ac(o, cb) {
    this.o = o; this.cb = cb; this.v = 0; this.n = 0; this.y = 0; this.k = []; this.hold = 0; this.tm = 0; this.son = 0; G.ui.mini = this; G.ui.bz(); G.play.k.KeyE = 0;
    if (o.t == 'zam') this.yeni(); if (o.t == 'sec' || o.t == 'sira' || o.t == 'mal') { this.L = o.L.map((t, i) => [t, i]); if (!o.sabit) kar(this.L); }
    this.ciz(); this.e.classList.add('on'); document.body.classList.add('mn'); G.snd.ui();
  }
  yeni() { const g = this.o.g || .1; this.hd = g + .04 + Math.random() * (1 - 2 * g - .08); }
  bit(q) { const f = this.cb; this.o = null; this.cb = null; G.ui.mini = null; this.e.classList.remove('on'); document.body.classList.remove('mn'); G.ui.bz(); if (q >= 0) G.snd.ui(q > .55 ? 'ok' : 'no'); f && f(q); }
  kapat() { if (this.o) { this.cb = null; this.bit(-1); } }
  tus(c) { if (c == 'Escape') return this.bit(-1); if (/^(Digit|Numpad)[1-9]$/.test(c)) return this.sec(+c.at(-1) - 1); if (c == 'Enter' && this.o.t == 'mal') return this.tamam(); if (c == 'KeyE' || c == 'Space' || c == 'Mouse0' || c == 'Enter') this.o.t == 'mal' && c == 'KeyE' ? this.tamam() : this.bas(1); }
  bas(d) {
    const o = this.o, q = this.hold; this.hold = d; if (o.t == 'zam' && d && !q && !(this.son > 0)) { const ok = Math.abs(this.v - this.hd) < (o.g || .1); this.y += ok ? 1 : 0; this.n++; this.fl(ok); this.son = .32; G.snd.tone(ok ? 760 : 190, ok ? 980 : 130, .09, .16); this.o.ses && this.o.ses(ok); }
    if (o.t == 'tut' && !d && q && this.v > .03) this.tart();
  }
  tart() { const o = this.o, v = this.v, q = v >= o.a && v <= o.b ? 1 : mx(0, 1 - Math.min(Math.abs(v - o.a), Math.abs(v - o.b)) * 4.2); this.hold = 0; this.fl(q > .9); this.bitir(q); }
  bitir(q) { this.don = 1; this.son = .45; this.q = q; }
  sec(i) {
    const o = this.o; if (this.don || !this.L || !this.L[i]) return; const [, k] = this.L[i]; if (o.t == 'sec') { const ok = k == o.d; this.k[i] = ok ? 'ok' : 'no'; this.ciz(); this.fl(ok); if (ok) return this.bitir(mx(0, 1 - this.y * .5)); this.y++; G.snd.ui('no'); if (this.y > 1) this.bitir(0); }
    else if (o.t == 'sira') { if (this.k[i]) return; if (o.S[this.n] == k) { this.k[i] = 'ok'; this.n++; G.snd.tone(520 + this.n * 70, 620 + this.n * 70, .07, .12); this.ciz(); if (this.n >= o.S.length) this.bitir(mx(0, 1 - this.y * .34)); } else { this.y++; this.fl(0); G.snd.ui('no'); if (this.y > 2) this.bitir(0); } }
    else if (o.t == 'mal') { this.k[i] = this.k[i] ? '' : 'ok'; G.snd.ui(); this.ciz(); }
  }
  tamam() { if (this.don) return; const o = this.o; let h = 0; this.L.forEach(([, k], i) => { if (!!this.k[i] != o.W.includes(k)) h++; }); this.fl(!h); this.bitir(mx(0, 1 - h * .4)); }
  fl(ok) { const c = this.e.classList; c.remove('iyi', 'kot'); void this.e.offsetWidth; c.add(ok ? 'iyi' : 'kot'); }
  up(dt) {
    const o = this.o; if (!o) return; this.tm += dt; if (this.son > 0) { this.son -= dt; if (this.don) { if (this.son <= 0) { this.don = 0; this.bit(this.q); } return; } if (o.t == 'zam' && this.son <= 0) { if (this.n >= o.n) { this.don = 0; return this.bit(this.y / o.n); } this.yeni(); this.ciz(); } return; }
    if (o.t == 'zam') { this.fz = (this.fz || 0) + dt * (o.h || 1); const u = this.fz % 2; this.v = u < 1 ? u : 2 - u; }
    if (o.t == 'tut') { if (this.hold) { this.v += dt / (o.s || 2.2); if (this.v >= 1) { this.v = 1; this.tart(); } } }
    const i = this.ib; if (i) i.style.left = this.v * 100 + '%'; if (this.iw) this.iw.style.width = this.v * 100 + '%'; if (this.it && o.f) this.it.textContent = o.f(this.v);
  }
  ciz() {
    const o = this.o, t = G.ui.touchOn; let b = '', h = o.h2 || '';
    if (o.t == 'sec' || o.t == 'sira' || o.t == 'mal') { b = `<div class="mo">${this.L.map(([x], i) => `<button data-i="${i}" class="${this.k[i] || ''}"><kbd>${i + 1}</kbd>${esc(x)}</button>`).join('')}</div>${o.t == 'mal' ? `<button class="mt" data-ok>${T_('Tamam', 'Done')} <kbd>E</kbd></button>` : ''}`; h ||= o.t == 'sec' ? T_('Doğru olanı seç', 'Pick the right one') : o.t == 'sira' ? T_('Yazılan sırayla seç', 'Pick in the written order') : T_('İstenenleri seç, istenmeyeni koyma', 'Add only what was asked for'); }
    if (o.t == 'zam') { const g = o.g || .1; b = `<div class="mb"><i class="yh" style="left:${(this.hd - g) * 100}%;width:${g * 200}%"></i><i class="ib"></i></div><div class="mn">${Array.from({ length: o.n }, (_, i) => `<i class="${i < this.n ? 'd' : ''}"></i>`).join('')}</div>`; h ||= t ? T_('İbre yeşildeyken dokun', 'Tap while the needle is in the green') : T_('İbre yeşildeyken E', 'Press E while the needle is in the green'); }
    if (o.t == 'tut') { b = `<div class="mb"><i class="yh" style="left:${o.a * 100}%;width:${(o.b - o.a) * 100}%"></i><i class="iw"></i></div><div class="mv">${o.f ? esc(o.f(0)) : ''}</div>`; h ||= t ? T_('Basılı tut, yeşile gelince bırak', 'Hold, let go in the green') : T_('E tuşunu basılı tut, yeşile gelince bırak', 'Hold E, let go in the green'); }
    this.e.innerHTML = `<button class="mx" data-x aria-label="${T_('Vazgeç', 'Cancel')}">✕</button><b>${esc(o.q)}</b>${o.s2 ? `<p>${esc(o.s2)}</p>` : ''}${b}<em>${esc(h)}</em>`; const s = c => this.e.querySelector(c); this.ib = s('.ib'); this.iw = s('.iw'); this.it = s('.mv');
  }
}
// isim sorma penceresi
export function adSor(t, v, f) {
  const d = document.createElement('div'); d.id = 'adsor'; d.innerHTML = `<form><b>${esc(t)}</b><input maxlength="18" autocomplete="off" spellcheck="false" value="${esc(v)}"><div><button type="button" class="btn g">${T_('Vazgeç', 'Cancel')}</button><button class="btn">${T_('Tamam', 'OK')}</button></div></form>`; document.body.append(d); const i = d.querySelector('input'), son = s => { d.remove(); G.ui.adO = 0; G.ui.bz(); G.ui.free(0); if (s != null) f(s); }; G.ui.close && G.ui.close(); G.ui.adO = 1; G.ui.bz(); G.ui.free(1);
  for (const k of ['keydown', 'keyup', 'pointerdown', 'mousedown', 'click']) d.addEventListener(k, e => { e.stopPropagation(); if (k == 'keydown' && e.key == 'Escape') son(null); }); d.querySelector('.g').onclick = () => son(null); d.querySelector('form').onsubmit = e => { e.preventDefault(); const s = i.value.trim().slice(0, 18); son(s || v); }; setTimeout(() => { i.focus(); i.select(); }, 50);
}
