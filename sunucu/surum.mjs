// Yayından önce çalıştır: node sunucu/surum.mjs
// Dosyalara sürüm numarası verir. Tarayıcı böylece eski ve yeni dosyaları karıştıramaz.
import fs from 'fs'; import path from 'path'; import crypto from 'crypto';
const kok = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), L = fs.readdirSync(kok + '/js').filter(f => f.endsWith('.js')).sort(), h = crypto.createHash('sha1'); for (const f of L) h.update(fs.readFileSync(kok + '/js/' + f)); h.update(fs.readFileSync(kok + '/stil.css')); const v = h.digest('hex').slice(0, 8);
let s = fs.readFileSync(kok + '/index.html', 'utf8').replace(/<script type="importmap">[\s\S]*?<\/script>\n?/, '').replace(/js\/main\.js(\?v=\w+)?"/, `js/main.js?v=${v}"`).replace(/stil\.css(\?v=\w+)?"/, `stil.css?v=${v}"`);
s = s.replace(/<script type="module"/, `<script type="importmap">${JSON.stringify({ imports: Object.fromEntries(L.map(f => [`./js/${f}`, `./js/${f}?v=${v}`])) })}</script>\n<script type="module"`); fs.writeFileSync(kok + '/index.html', s); console.log('sürüm', v);
