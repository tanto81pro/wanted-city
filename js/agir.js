// Kutu gövdeli araçlar: kamyonet kasalı minibüs, dolmuş, ambulans, otobüs, kamyon, çekici ve itfaiye kabinleri.
// Gövde, yan profilden süpürülür: çatı yuvarlak omuzlu, tekerlek yuvaları gerçekten oyuktur. Camlar ve farlar yuz.js'te kabuğa oturur.
import * as T from '../lib/three.module.js';
import { P } from './cars.js';
import { mrg } from './world.js';
const mix = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const PT = [255, 90, 70, 0], BK = [0, 10, 200, 0], w1 = [1, 1, 1], kara = [.014, .014, .016];
// o: {p: [[z, y]...] arkadan öne çatı çizgisi, w, y0 alt kenar, rc omuz yarıçapı, ark: [[z, r, yc]], th yana yatıklık, uc burun daralması, bow burun kavisi, oz(y) ön yüz eğimi}
export function govde(o, l) {
  const { p, w, y0, rc = .11, ark = [], th = .05, uc = .05, ua = .02, bow = .12, abow = .03, oz = () => 0, crown = .03 } = o, n = p.length, zr = p[0][0], zf = p[n - 1][0];
  const lin = z => { if (z <= zr) return p[0][1]; for (let i = 1; i < n; i++) if (z <= p[i][0]) return mix(p[i - 1][1], p[i][1], (z - p[i - 1][0]) / (p[i][0] - p[i - 1][0])); return p[n - 1][1]; }, yt = z => { let s = 0; for (let k = -2; k < 3; k++) s += lin(Math.min(zf, Math.max(zr, z + k * .025))); return s / 5; };
  const Z = []; for (let z = zr, a = l ? .55 : .2; z < zf; z += a) Z.push(z); Z.push(zf); for (const [z] of p) for (const d of l ? [0] : [-.05, 0, .05]) if (z + d > zr && z + d < zf) Z.push(z + d); for (const d of l ? [.06] : [.015, .035, .06, .10, .15, .20, .30]) Z.push(zr + d, zf - d);
  let S = Z.filter(z => !ark.some(([a, r]) => Math.abs(z - a) < r + .01)).map(z => [z, y0]); for (const [a, r, yc] of ark) { S.push([a - r - 2e-4, y0], [a + r + 2e-4, y0]); const k = l ? 5 : 12; for (let i = 0; i <= k; i++) { const q = Math.PI * (1 - i / k); S.push([a + Math.cos(q) * r, yc + Math.sin(q) * r]); } } S.sort((a, b) => a[0] - b[0]);
  const ic = z => (1 - uc * sm(zf - .55, zf, z) - .085 * sm(zf - .24, zf, z) ** 2) * (1 - ua * (1 - sm(zr, zr + .5, z)) - .03 * (1 - sm(zr, zr + .12, z)) ** 2), WX = (y, z, yT) => w * (1 - th * sm(1.0, 2.6, y)) * ic(z), BZ = (x, y, z) => z + oz(y) * sm(zf - .9, zf, z) - bow * (x / w) ** 2 * sm(zf - .8, zf, z) + abow * (x / w) ** 2 * (1 - sm(zr, zr + .6, z));
  const ns = l ? 2 : 7, nc = l ? 2 : 5, nt = l ? 1 : 3, pos = [], I = [], M = 2 * (ns + nc + nt) + 1, kes = (z, yb) => { const yT = yt(z), R = Math.min(rc, (yT - yb) * .45), yS = yT - R, Wc = WX(yS, z), L = []; for (let i = 0; i < ns; i++) { const y = mix(yb, yS, i / (ns - .0)); L.push([WX(y, z), y]); } for (let i = 0; i <= nc; i++) { const a = i / nc * Math.PI / 2; L.push([Wc - R + R * Math.cos(a), yS + R * Math.sin(a)]); } for (let i = 1; i <= nt; i++) { const x = (Wc - R) * (1 - i / nt); L.push([x, yT + crown * (1 - (x / (Wc - R)) ** 2)]); } const A = L.map(([x, y]) => [x, y]); for (let i = L.length - 2; i >= 0; i--) A.push([-L[i][0], L[i][1]]); return A; };
  for (const [z, yb] of S) for (const [x, y] of kes(z, yb)) pos.push(x, y, BZ(x, y, z)); const C = ns + nc + nt + (ns + nc + nt); for (let j = 0; j < S.length - 1; j++) for (let i = 0; i < C; i++) { const a = j * M + i, b = a + 1, c = a + M, d = c + 1; I.push(a, c, b, b, c, d); }
  const yap = (pos, I, m, c) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(I); g.computeVertexNormals(); return P(g, m, c); };
  const G = [yap(pos, yon(pos, I), PT, w1)];
  // ön ve arka yüz
  for (const [z, sg] of [[zf, 1], [zr, -1]]) { const nu = l ? 4 : 12, nv = l ? 4 : 12, q = [], X = [], yT = yt(z), yb = y0, R = Math.min(rc, (yT - yb) * .45), yS = yT - R, Wc = WX(yS, z); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const t = j / nv, s = i / nu * 2 - 1, y = mix(yb, yT, t), hx = y <= yS ? WX(y, z) : Wc - R + Math.sqrt(Math.max(0, R * R - (y - yS) ** 2)), x = hx * s, yy = j == nv ? yT + crown * (1 - s * s) : y, e = Math.max(Math.abs(s), Math.abs(2 * t - 1)) ** 6; q.push(x, yy, BZ(x, y, z) + sg * .03 * (1 - e)); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; sg > 0 ? X.push(a, b, d, a, d, c) : X.push(a, d, b, a, c, d); } G.push(yap(q, X, PT, w1)); }
  // taban ve tekerlek yuvasının içi
  const q = [], X = []; for (const [z, yb] of S) { const x = WX(yb, z); q.push(x, yb, BZ(x, yb, z), -x, yb, BZ(x, yb, z)); } for (let j = 0; j < S.length - 1; j++) { const a = j * 2; X.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } G.push(yap(q, X, BK, kara)); return mrg(G);
}
// sarım yönü: sağ yandaki üçgenin dışarı baktığından emin olur
function yon(p, I) { for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], nx = uy * vz - uz * vy; if (Math.abs(nx) < 1e-5 || Math.abs(p[a]) < .5) continue; if (nx * p[a] < 0) for (let k = 0; k < I.length; k += 3) { const q = I[k + 1]; I[k + 1] = I[k + 2]; I[k + 2] = q; } break; } return I; }
// gövde ölçüleri: [profil, yarı genişlik, alt kenar, tekerlek yuvaları ve geri kalanı]
export const AGIR = {
  van: { p: [[-2.70, 2.26], [-2.62, 2.36], [.95, 2.38], [1.28, 2.31], [2.00, 1.45], [2.14, 1.36], [2.56, 1.18], [2.70, 1.06]], w: .99, y0: .30, ark: [[-1.65, .46, .38], [1.85, .46, .38]], bow: .17, oz: y => .05 * (1 - sm(.56, .62, y)) - .06 * sm(.74, 1.04, y) },
  dolmus: { p: [[-3.10, 2.48], [-3.02, 2.58], [1.42, 2.60], [1.74, 2.53], [2.40, 1.52], [2.54, 1.43], [2.96, 1.22], [3.10, 1.08]], w: 1.02, y0: .30, ark: [[-2.05, .46, .38], [2.25, .46, .38]], bow: .17, oz: y => .05 * (1 - sm(.56, .62, y)) - .06 * sm(.74, 1.04, y) },
  ambulans: { p: [[-2.90, 2.50], [-2.82, 2.60], [1.20, 2.62], [1.50, 2.54], [2.20, 1.50], [2.34, 1.40], [2.76, 1.20], [2.90, 1.07]], w: 1.02, y0: .30, ark: [[-1.85, .46, .38], [2.05, .46, .38]], bow: .17, oz: y => .05 * (1 - sm(.56, .62, y)) - .06 * sm(.74, 1.04, y) },
  otobus: { p: [[-5.60, 2.84], [-5.48, 2.98], [5.24, 3.00], [5.50, 2.95], [5.60, 2.86]], w: 1.25, y0: .33, rc: .15, ark: [[-3.0, .60, .5], [3.2, .60, .5]], th: .03, uc: .03, bow: .20, oz: y => -.24 * sm(1.1, 2.9, y) },
  kamyon: { p: [[1.72, 2.60], [1.80, 2.69], [3.18, 2.71], [3.44, 2.62], [3.80, 1.60], [3.88, 1.50]], w: 1.15, y0: .50, rc: .13, ark: [[2.6, .60, .5]], th: .05, uc: .04, bow: .13, oz: y => .04 * (1 - sm(.84, .90, y)) },
  itfaiye: { p: [[1.52, 2.60], [1.60, 2.68], [3.28, 2.70], [3.54, 2.62], [3.88, 1.66], [3.96, 1.54]], w: 1.17, y0: .48, rc: .13, ark: [[2.55, .60, .5]], th: .05, uc: .04, bow: .13, oz: y => .04 * (1 - sm(.84, .90, y)) },
};
AGIR.cekici = AGIR.kamyon;
