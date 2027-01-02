// Yayalarla konuşma: selam ver, yol sor, iltifat et, takıl. Herkesin huyu farklı: kimi güler, kimi acele eder, kimi kavgaya tutuşur
import { G, P, WA, T_, pick, clamp } from './core.js';
const hy = Math.hypot, yon = (a, b) => { const d = (b - a) % 6.28318; return d > 3.14159 ? d - 6.28318 : d < -3.14159 ? d + 6.28318 : d; };
// huylar: 0 neşeli, 1 aceleci, 2 utangaç, 3 sinirli, 4 şakacı
const SELAM = [
  [['Selam! Hava bugün şahane, değil mi?', 'Hey! Gorgeous day, isn\'t it?'], ['Merhaba! Yüzün gülüyor, ne güzel.', 'Hello! Love that smile.'], ['Aa, selam! İyi ki çıktın dışarı.', 'Oh, hi! Good to see people out.']],
  [['Selam! Kusura bakma, dolmuşu kaçırıyorum.', 'Hi! Sorry, I\'m about to miss my minibus.'], ['Selam selam, acelem var!', 'Hey hey, in a rush!']],
  [['Şey... selam.', 'Uh... hi.'], ['Merhaba. Bana mı dedin?', 'Hello. Did you mean me?']],
  [['Tanışıyor muyuz?', 'Do I know you?'], ['Selam. Ne istiyorsun?', 'Hi. What do you want?']],
  [['Selam! Borç istemeyeceksen konuşalım.', 'Hey! As long as you don\'t want a loan, let\'s talk.'], ['Selam! Sen şu dizideki adam mısın?', 'Hey! Aren\'t you that guy from the TV show?']]];
const HAVA = { yag: [['Selam! Şemsiyeyi evde mi unuttun?', 'Hi! Left your umbrella at home?'], ['Merhaba. Gel saçak altına, sırılsıklam oldun.', 'Hello. Get under a roof, you\'re soaked.']], firt: [['Eve gir eve, bu hava şakaya gelmez!', 'Get inside, this weather is no joke!']], gece: [['İyi geceler! Bu saatte dikkatli ol.', 'Good evening! Be careful this late.'], ['Selam! Şehir gece daha güzel, değil mi?', 'Hi! The city looks better at night, doesn\'t it?']] };
const YINE = [['Yine mi sen?', 'You again?'], ['Selamlaştık ya az önce.', 'We just said hello.'], ['Tamam, tamam, selam.', 'Okay, okay, hi.']];
const ILT = [['Ceketin çok yakışmış', 'That jacket suits you'], ['Enerjin harika', 'You\'ve got great energy'], ['Saçların çok güzel olmuş', 'Your hair looks great'], ['Gülüşün güneş gibi', 'Your smile is like sunshine']];
const TESEK = [[['Çok teşekkür ederim, günüm güzelleşti!', 'Thank you so much, you made my day!'], ['Sen de fena değilsin!', 'You\'re not bad yourself!']], [['Sağ ol, sağ ol! Koşmam lazım.', 'Thanks, thanks! Gotta run.']], [['Şey... teşekkürler.', 'Um... thank you.']], [['Hı, sağ ol. Ne satıyorsun?', 'Uh, thanks. What are you selling?']], [['İlk defa biri fark etti! Alkış!', 'Finally someone noticed! Applause!']]];
const TAKIL = [['O saçı sen mi kestin, rüzgâr mı?', 'Did you cut that hair, or did the wind?'], ['Ayakkabıların Nuh Nebi\'den kalma.', 'Those shoes came off the ark.'], ['Bu gömleği perdeden mi diktirdin?', 'Did you make that shirt from a curtain?'], ['Kaplumbağa geçti seni, farkında mısın?', 'A tortoise just passed you, you know?'], ['Gölgen bile senden hızlı yürüyor.', 'Even your shadow walks faster than you.']];
const KIZ = [['Bir daha söyle bakayım!', 'Say that again!'], ['Gel bakalım buraya!', 'Come here, you!'], ['Sen kime laf atıyorsun?', 'Who do you think you\'re talking to?']], KORK = [['Tamam, tamam, gidiyorum!', 'Okay, okay, I\'m going!'], ['Bana bulaşma!', 'Leave me alone!']], CEV = [['Aynaya baktın mı bugün?', 'Have you seen a mirror today?'], ['Espri buysa gülmem için para vermen lazım.', 'If that\'s the joke, you\'ll have to pay me to laugh.'], ['Güldürdün beni, sağ ol.', 'Ha, that was good.'], ['Annem de aynısını diyor.', 'My mum says the same.']];
// yol sorunca anlatılan yerler: [tr, en, x, z, koşul]
const YER = [
  ['Sahilde lunapark var. Dönme dolaba gün batımında bin, şehir ayağının altında.', 'There\'s a funfair on the beach. Ride the wheel at sunset, the whole city is at your feet.', 338, 612],
  ['Akşam dokuz buçuktan sonra batıdaki eski kamyon parkında modifiyeli arabalar toplanıyor.', 'After nine thirty, modified cars gather at the old truck park out west.', -790, 372],
  ['Batı iskelesinde dalış kulübesi var. Açıkta batık bir gemi yatıyormuş.', 'There\'s a dive hut by the west pier. They say a shipwreck lies offshore.', -409, 585],
  ['Doğudaki sazlıkta timsah var. Tahta yoldan sakın ayrılma.', 'There are crocodiles in the marsh out east. Don\'t leave the boardwalk.', 905, 545],
  ['Açıkta bir yat duruyor, geceleri müziği kıyıya kadar geliyor. Tekneyle yanaşabilirsin.', 'There\'s a yacht out there, you can hear the music at night. You can pull up in a boat.', -170, 590],
  ['Eski Mahalle\'de her gün semt pazarı kuruluyor. Akşama doğru git, fiyatlar yarıya iniyor.', 'There\'s a street market in the Old Quarter every day. Go towards evening, prices drop by half.', -478, 320],
  ['Merkez parkındaki kuleye çıktın mı? Cam asansör, tepede rüzgâr, ayağının altında bütün şehir.', 'Been up the tower in Central Park? Glass lift, wind in your face, the whole city below.', 6, 274],
  ['Havaraya bin, caddelerin üstünden denize kadar gidiyor. En önde otur.', 'Take the skyrail, it glides over the avenues down to the sea. Sit at the front.', 25, -28],
  ['Tepelere çık, şehrin en güzel manzarası orada.', 'Go up to the hills, best view of the city.', 120, -610],
  ['Havalimanı adasında küçük uçak satıyorlar. Köprüden geç, sapağı kaçırma.', 'They sell small planes on the airport island. Cross the bridge.', 138, 900]];
export class Laf {
  constructor() { G.laf = this; this.k = null; this.t = 0; this.sy = 0; }
  huy(p) { let h = 0; for (const c of String(p.id)) h = (h * 31 + c.charCodeAt(0)) % 997; return h % 5; }
  uygun(p) { return p.own && !p.dead && !p.cop && !p.enemy && !p.ms && !p.ek && !p.veh && p.gang == null && !p.rol && (p.st == 'walk' || p.st == 'stand' || p.st == 'sit') && !(G.t < (p.lafK || 0)); }
  // önümde, üç adım içindeki yaya
  bul(r = 2.5) { const m = G.me; if (!G.playing || m.veh || m.dead || m.rag || m.tr || m.swim || m.para || G.inter || m.v > 2.6 || WA.stars || (m.gun && m.gun != 'yumruk')) return null; if (this.k && this.uygun(this.k) && hy(this.k.x - m.x, this.k.z - m.z) < 3.4) return this.k; let b = null, bd = r; for (const p of G.peds.values()) { const d = hy(p.x - m.x, p.z - m.z); if (d < bd && Math.abs(p.y - m.y) < 1.2 && Math.abs(yon(m.yaw, Math.atan2(p.x - m.x, p.z - m.z))) < 1.1 && this.uygun(p)) { b = p; bd = d; } } return b; }
  near() { const p = this.bul(); if (!p) return null; const n = p.laf || 0; if (n > 3) return null; const L = [['Selam ver', 'Say hi'], ['Yol sor', 'Ask around'], ['İltifat et', 'Compliment'], ['Takıl', 'Tease']][n]; return { t: T_(L[0], L[1]) + (n < 3 && !G.ui.touchOn ? T_(' · L: takıl', ' · L: tease') : ''), f: () => this.et(p, n) }; }
  dur(p, w = 6.5) { p.st = 'stand'; p.idle = 'talk'; p.w = w; p.t = 0; p.phn = 0; this.t = w; G.me.yaw = Math.atan2(p.x - G.me.x, p.z - G.me.z); if (this.k !== p) { this.k = p; this.kam = .9; } }
  de(p, L, s = 3.2) { p.sayT = 0; for (const b of G.sokak.bub) if (b.p === p) b.t = 0; setTimeout(() => G.sokak.say(p, L, s), 380); }
  ben(L) { G.ui.sub(T_('Sen', 'You'), T_(L[0], L[1])); }
  et(p, n) {
    const h = this.huy(p), v = G.me.view, W = G.W; if (n == 3) return this.satas(p); this.dur(p, n == 1 ? 8 : 6); v && v.play(n == 1 ? 'talk' : 'wave', 1.25); const eski = p.lafS && G.t - p.lafS < 60; p.laf = n + 1;
    if (n == 0) { P.st.sel = (P.st.sel || 0) + 1; const g = G.hour >= 21.5 || G.hour < 5; this.de(p, eski ? YINE : W.firt > .5 ? HAVA.firt : W.rain > .4 && Math.random() < .7 ? HAVA.yag : g && Math.random() < .5 ? HAVA.gece : SELAM[h]); p.lafS = G.t; if (h == 1) p.w = this.t = 3.4; }
    else if (n == 1) { this.sy = (this.sy + 1 + (Math.random() * (YER.length - 1) | 0)) % YER.length; const y = YER[this.sy]; if (h == 3) { this.de(p, [['Ben turist danışma mıyım?', 'Do I look like a tourist office?']]); return; } this.de(p, [[y[0], y[1]]], 6.5); setTimeout(() => { G.jobs.wp = { x: y[2], z: y[3] }; G.ui.rtT = 0; G.ui.note(T_('Anlattığı yer haritada işaretlendi', 'The place is marked on your map'), 'grn'); }, 2600); }
    else { this.ben(pick(ILT)); this.de(p, TESEK[h], 3.4); }
  }
  satas(p) {
    p = p || this.bul(3); if (!p || (p.laf || 0) > 4) return; const h = this.huy(p), v = G.me.view; this.dur(p, 3); v && v.play('no', 1.2); this.ben(pick(TAKIL)); p.laf = 5; p.lafK = G.t + 25; const z = Math.random(), kiz = h == 3 ? .8 : h == 0 ? .25 : h == 4 ? .12 : .38, kor = h == 2 ? .55 : h == 1 ? .35 : .12;
    setTimeout(() => { if (p.dead || p.st != 'stand') return; if (z < kiz) { this.de(p, KIZ, 2.2); setTimeout(() => { if (!p.dead && p.st == 'stand') { p.st = 'fight'; p.t = 0; p.tg = null; } }, 1300); } else if (z < kiz + kor) { this.de(p, KORK, 2); setTimeout(() => { if (!p.dead && p.st == 'stand') { p.st = 'flee'; p.fx = G.me.x; p.fz = G.me.z; p.t = 6; } }, 700); } else this.de(p, CEV, 3); }, 1200);
  }
  update(dt) { const p = this.k, m = G.me; if (!m.veh && G.playing && G.play.hit('KeyL')) this.satas(); if (!p) return; this.t -= dt; if (this.t <= 0 || p.dead || p.st != 'stand' || hy(p.x - m.x, p.z - m.z) > 6) { this.k = null; return; } p.yaw += yon(p.yaw, Math.atan2(m.x - p.x, m.z - p.z)) * clamp(dt * 7, 0, 1); if (this.kam > 0) { this.kam -= dt; const a = Math.atan2(p.x - m.x, p.z - m.z) - .5; G.play.cy += yon(G.play.cy, a) * clamp(dt * 4, 0, 1); G.play.cp += (-.04 - G.play.cp) * clamp(dt * 3, 0, 1); } }
}
