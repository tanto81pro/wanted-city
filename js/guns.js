// Silahlar: modeller ve değerler
import * as T from '../lib/three.module.js';
import { patch } from './mats.js';
import { bx, cy, mrg, colG } from './world.js';
export const GUNS = {
  yumruk: { n: ['Yumruk', 'Fists'], slot: 0, dmg: 14, rng: 1.7, cd: .42, melee: 1 },
  tabanca: { n: ['Tabanca', 'Pistol'], slot: 1, dmg: 24, rng: 90, cd: .19, mag: 12, rel: 1.4, sp: .014, pr: 450, am: 40, ap: 36, snd: 'gun_pistol', kick: .5 },
  magnum: { n: ['Altıpatlar', 'Magnum'], slot: 1, dmg: 62, rng: 120, cd: .55, mag: 6, rel: 2, sp: .010, pr: 3200, am: 90, ap: 18, snd: 'gun_magnum', kick: 1.4 },
  smg: { n: ['Hafif Makineli', 'SMG'], slot: 2, dmg: 17, rng: 75, cd: .075, mag: 32, rel: 1.8, sp: .030, auto: 1, pr: 2600, am: 80, ap: 96, snd: 'gun_smg', kick: .35, drive: 1 },
  tufek: { n: ['Piyade Tüfeği', 'Assault Rifle'], slot: 3, dmg: 29, rng: 170, cd: .10, mag: 30, rel: 2.1, sp: .017, auto: 1, pr: 6800, am: 130, ap: 90, snd: 'gun_rifle', kick: .5, long: 1 },
  pompali: { n: ['Pompalı', 'Shotgun'], slot: 4, dmg: 13, pel: 9, rng: 32, cd: .8, mag: 7, rel: 2.6, sp: .055, pr: 3900, am: 90, ap: 21, snd: 'gun_shotgun', kick: 1.8, long: 1 },
  makineli: { n: ['Ağır Makineli', 'LMG'], slot: 5, dmg: 31, rng: 170, cd: .085, mag: 100, rel: 4, sp: .026, auto: 1, pr: 15500, am: 260, ap: 200, snd: 'gun_lmg', kick: .6, long: 1 },
  keskin: { n: ['Keskin Nişancı', 'Sniper'], slot: 6, dmg: 145, rng: 420, cd: 1.3, mag: 5, rel: 2.8, sp: .001, pr: 12000, am: 220, ap: 15, snd: 'gun_sniper', kick: 2.4, long: 1, zoom: 5 },
  roket: { n: ['Roketatar', 'RPG'], slot: 7, dmg: 0, rng: 300, cd: 1.2, mag: 1, rel: 2.6, sp: .004, pr: 28000, am: 700, ap: 3, snd: 'rpg_launch', kick: 2, long: 1, rocket: 1 },
  bomba: { n: ['El Bombası', 'Grenade'], slot: 8, dmg: 0, rng: 30, cd: 1, mag: 1, rel: .8, sp: 0, pr: 300, am: 300, ap: 1, nade: 1, kick: 0 },
  sopa: { n: ['Beyzbol Sopası', 'Baseball Bat'], slot: 0, dmg: 34, rng: 2.2, cd: .62, melee: 1, pr: 120, am: 0 },
};
export const GK = Object.keys(GUNS);
const M = 0x1a1c1f, M2 = 0x2b2e32, W = 0x5a3a22, G = 0x3e4433, S = 0x8f9499;
const z = (r0, r1, l, x, y, zz, c, s = 10) => cy(r0, r1, l, x, y, zz, c, s, Math.PI / 2);
const grip = (y, zz, a, c = M2, h = .11) => { const g = new T.BoxGeometry(.026, h, .042); g.rotateX(a); g.translate(0, y, zz); return colG(g, c); };
// namlu +z yönünde, kabza orijinde
const D = {
  tabanca: () => [[bx(.027, .032, .19, 0, .052, .055, M), bx(.025, .02, .17, 0, .028, .05, M2), grip(-.02, 0, .22), z(.006, .006, .02, 0, .054, .155, 0x050505), bx(.004, .012, .03, 0, .005, .045, M2), bx(.005, .008, .008, 0, .072, .14, M)], [0, .054, .17], [-.012, -.02, .02], 0],
  magnum: () => [[z(.011, .011, .17, 0, .058, .14, S), bx(.016, .02, .16, 0, .04, .13, S), z(.024, .024, .045, 0, .048, .035, S, 12), bx(.02, .05, .05, 0, .045, -.005, S), grip(-.02, -.018, .3, W, .12), bx(.004, .014, .02, 0, .076, .21, S)], [0, .058, .24], [-.012, -.02, .02], 0],
  smg: () => [[bx(.036, .05, .22, 0, .05, .04, M), z(.009, .009, .1, 0, .055, .19, M), bx(.022, .17, .03, 0, -.055, .075, M2), grip(-.025, -.02, .18), bx(.018, .035, .13, 0, .05, -.13, M2), bx(.02, .07, .012, 0, .035, -.2, M2), bx(.02, .02, .06, 0, .085, .04, M2)], [0, .055, .26], [-.02, -.03, .10], 0],
  tufek: () => [[bx(.038, .06, .24, 0, .05, .05, M2), bx(.042, .046, .2, 0, .055, .26, G), z(.009, .009, .22, 0, .06, .44, M), z(.014, .014, .05, 0, .06, .55, M), bx(.022, .15, .05, 0, -.05, .11, M, -0), grip(-.03, -.03, .25), bx(.03, .045, .2, 0, .045, -.16, G), bx(.032, .1, .025, 0, .025, -.27, M), bx(.02, .03, .1, 0, .1, .03, M), bx(.006, .04, .01, 0, .1, .36, M)], [0, .06, .59], [-.01, .03, .27], 1],
  pompali: () => [[z(.013, .013, .52, 0, .066, .32, M), z(.011, .011, .46, 0, .038, .29, M2), z(.022, .022, .15, 0, .038, .3, W), bx(.034, .06, .2, 0, .05, .02, M), grip(-.02, -.05, .5, W, .1), bx(.03, .05, .2, 0, .02, -.18, W), bx(.032, .085, .025, 0, .008, -.28, M)], [0, .066, .6], [-.01, .02, .3], 1],
  makineli: () => [[bx(.05, .075, .3, 0, .05, .05, M2), z(.013, .013, .4, 0, .06, .4, M), z(.02, .02, .22, 0, .06, .3, M, 8), bx(.075, .1, .1, -.02, -.035, .09, G), grip(-.035, -.05, .25), bx(.035, .06, .2, 0, .045, -.19, M), bx(.036, .11, .03, 0, .02, -.3, M), bx(.012, .02, .12, 0, .12, .05, M), bx(.006, .14, .006, .03, -.02, .5, M), bx(.006, .14, .006, -.03, -.02, .5, M)], [0, .06, .62], [-.01, .02, .26], 1],
  keskin: () => [[z(.011, .009, .6, 0, .058, .45, M), z(.018, .018, .08, 0, .058, .76, M), bx(.036, .05, .28, 0, .045, .06, G), bx(.04, .04, .24, 0, .035, .24, G), grip(-.025, -.05, .4, G), bx(.032, .07, .24, 0, .03, -.2, G), bx(.034, .11, .025, 0, .02, -.33, M), z(.017, .017, .24, 0, .115, .05, M, 14), z(.026, .02, .07, 0, .115, .19, M, 14), z(.022, .022, .04, 0, .115, -.08, M, 14), bx(.01, .03, .02, 0, .085, 0, M), bx(.01, .03, .02, 0, .085, .1, M), bx(.02, .06, .06, 0, -.01, .1, M)], [0, .058, .82], [-.01, .015, .27], 1],
  roket: () => [[z(.045, .045, .95, 0, .09, .05, G, 14), z(.065, .05, .12, 0, .09, -.46, G, 14), z(.0, .055, .16, 0, .09, .72, 0x4a5236, 14), z(.055, .035, .12, 0, .09, .58, 0x4a5236, 14), grip(-.01, 0, .15, W), grip(.0, .2, .05, W), bx(.02, .06, .08, -.05, .14, .05, M)], [0, .09, .8], [-.01, -.01, .2], 1],
  sopa: () => [[z(.013, .015, .30, 0, .0, .02, 0x2a2018, 12), z(.034, .017, .30, 0, 0, .32, 0xb98a4e, 14), z(.036, .034, .24, 0, 0, .59, 0xc0935a, 14), colG(new T.SphereGeometry(.036, 14, 8).scale(1, 1, .6).translate(0, 0, .71), 0xc0935a), z(.021, .021, .018, 0, 0, -.135, 0x9c7440, 12)], [0, 0, .7], [0, 0, -.1], 0],
  bomba: () => [[colG(new T.SphereGeometry(.036, 12, 10).scale(1, 1.2, 1).translate(0, .02, .02), G), cy(.012, .014, .03, 0, .07, .02, S), bx(.008, .06, .012, .02, .05, .02, S)], [0, .02, .05], [0, -.05, .05], 0],
};
const C = {}; let mat = null;
export function gunGeo(k) { if (!mat) mat = patch(new T.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .55 }), { key: 'gun', wet: 0 }); if (!C[k]) { const d = D[k](); C[k] = { geo: mrg(d[0]), mat, mz: d[1], lh: d[2], long: d[3] }; } return C[k]; }
