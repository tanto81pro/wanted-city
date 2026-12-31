// Malzemeler: bütün yüzeyler aynı ışık, ıslaklık ve sis bilgisini paylaşır
import * as T from '../lib/three.module.js';
export const U = { uLamp: { value: null }, uCity: { value: null }, uNoise: { value: null }, uNight: { value: 0 }, uLit: { value: 0 }, uWet: { value: 0 }, uTime: { value: 0 }, uSun: { value: new T.Vector3(0, 1, 0) }, uFogC: { value: new T.Color() }, uFogS: { value: new T.Color() }, uFogD: { value: .0006 }, uFar: { value: 1 }, uSh: { value: 80 }, uFlash: { value: 0 } };
const tl = new T.TextureLoader();
export const tex = (n, srgb, an = 8) => { const t = tl.load('tex/' + n + '.webp'); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = an; if (srgb) t.colorSpace = T.SRGBColorSpace; return t; };
export const canvasTex = (w, h, f, srgb = true, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.cv = c; return t; };
const COMMON = `
uniform sampler2D uLamp,uCity,uNoise;uniform float uNight,uLit,uWet,uTime,uFogD,uFar,uSh,uFlash;uniform vec3 uSun,uFogC,uFogS;varying vec3 vWP;
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec4 city(vec2 p){return texture2D(uCity,p/3072.+.5);}
float farSh(vec3 p){if(uFar<.5||uSun.y<.02)return 1.;float d=length(p.xz-cameraPosition.xz);float w=smoothstep(uSh*.82,uSh*.98,d);if(w<=0.)return 1.;vec3 s=uSun/max(.08,length(uSun.xz));float o=0.;p.y+=.6;for(int i=1;i<=9;i++){float t=float(i*i)*1.35+2.;vec3 q=p+s*t;if(length(s.xz)<.01)break;o=max(o,smoothstep(0.,2.5+t*.05,city(q.xz).r*320.-q.y));}return 1.-o*w;}
vec3 fogIt(vec3 c){vec3 v=vWP-cameraPosition;float d=length(v);v/=d;float hy=clamp(exp(-max(0.,(vWP.y+cameraPosition.y)*.5-20.)/160.),.25,1.);float f=1.-exp(-pow(d*uFogD*hy,1.25));vec3 k=mix(uFogC,uFogS,pow(max(dot(v,uSun),0.),6.));return mix(c,k,clamp(f,0.,1.));}
`;
// o: {wet:0..1 ıslanma, frag:{common,map,rough,normal,emis}, vert:{common,begin}, noLamp}
export function patch(m, o = {}) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, o.uniforms || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;' + (o.vc || '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.vb || '')).replace('#include <project_vertex>', `#include <project_vertex>
{vec4 q=vec4(transformed,1.);
#ifdef USE_INSTANCING
q=instanceMatrix*q;
#endif
vWP=(modelMatrix*q).xyz;}` + (o.vp || ''));
    if (o.vn) s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + o.vn);
    let f = s.fragmentShader; f = f.replace('#include <common>', '#include <common>\n' + COMMON + (o.fc || ''));
    if (o.map) f = f.replace('#include <map_fragment>', '#include <map_fragment>\n' + o.map);
    if (o.rough) f = f.replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n' + o.rough);
    if (o.norm) f = f.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + o.norm);
    if (o.emis) f = f.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + o.emis);
    if (m.isMeshStandardMaterial) {
      f = f.replace('#include <lights_fragment_begin>', T.ShaderChunk.lights_fragment_begin.replace(/(directLight\.color \*= [^\n]*getShadow\( directionalShadowMap[^\n]*)/, '$1\n directLight.color*=wFar;').replace('IncidentLight directLight;', 'IncidentLight directLight;float wFar=farSh(vWP);'));
      const w = o.wet == null ? .35 : o.wet; if (w) f = f.replace('#include <lights_physical_fragment>', `{float up=clamp(inverseTransformDirection(normal,viewMatrix).y,0.,1.);float w=uWet*${w.toFixed(2)}*mix(.45,1.,up)*step(-50.,vWP.y);diffuseColor.rgb*=1.-.42*w;roughnessFactor=mix(roughnessFactor,min(roughnessFactor,.16),w);}\n#include <lights_physical_fragment>`);
      f = f.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
{vec3 wn=inverseTransformDirection(normal,viewMatrix);float out_=step(-50.,vWP.y);vec4 ct=city(vWP.xz);float gy=ct.b*320.;float rel=vWP.y-gy;float sv=mix(1.,mix(ct.g,1.,clamp(rel/45.,0.,1.)),out_);float ao=mix(1.,sv,.62);reflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=mix(1.,ao,.55);
if(uNight>.01&&out_>.5){vec3 L=texture2D(uLamp,(vWP.xz+wn.xz*1.2)/3072.+.5).rgb;L*=L*uNight*8.;L*=smoothstep(15.,4.5,rel)*mix(.55,1.,clamp(wn.y,0.,1.))*(rel<6.8?1.:exp(-(rel-6.8)*.5));reflectedLight.indirectDiffuse+=L*BRDF_Lambert(material.diffuseColor);float gl=pow(1.-material.roughness,2.);reflectedLight.indirectSpecular+=L*gl*.09;}
reflectedLight.indirectDiffuse+=vec3(.7,.8,1.)*uFlash*BRDF_Lambert(material.diffuseColor)*out_;}`);
    }
    f = f.replace('#include <opaque_fragment>', (o.end || '') + (o.noFog ? '' : '\nif(vWP.y>-50.)outgoingLight=fogIt(outgoingLight);') + '\n#include <opaque_fragment>');
    s.fragmentShader = f; m.userData.sh = s;
  };
  m.fog = false; const key = o.key || JSON.stringify([o.wet, o.map, o.rough, o.norm, o.emis, o.vb, o.end, o.noFog].map(x => x ? String(x).length + String(x).slice(0, 60) : 0)); m.customProgramCacheKey = () => 'wc' + key; return m;
}
const std = (p, o) => patch(new T.MeshStandardMaterial(p), o);
export const PERT = `vec3 pn(sampler2D t,vec2 uv,vec3 n,vec3 tx,vec3 ty,float k){vec3 q=texture2D(t,uv).xyz*2.-1.;return normalize(n+(tx*q.x+ty*q.y)*k);}`;

export function makeMats(Q) {
  U.uNoise.value = tex('gurultu'); const M = {}; const X = { asf: { value: tex('asfalt_c', 1, 16) }, asn: { value: tex('asfalt_n', 0, 8) }, kal: { value: tex('kaldirim_c', 1, 16) }, kan: { value: tex('kaldirim_n', 0, 8) }, siv: { value: tex('siva_c', 1) }, sin_: { value: tex('siva_n') }, tug: { value: tex('tugla_c', 1) }, tun: { value: tex('tugla_n') }, cim: { value: tex('cimen_c', 1, 8) }, cin: { value: tex('cimen_n') }, kay: { value: tex('kaya_c', 1) }, kyn: { value: tex('kaya_n') }, kum: { value: tex('kum_c', 1) }, kun: { value: tex('kum_n') }, top_: { value: tex('toprak_c', 1) } }; M.X = X;
  // ---- asfalt: çizgiler shader içinde
  M.road = std({ roughness: .9 }, { key: 'road', wet: 1, uniforms: { asf: X.asf, asn: X.asn }, vc: 'attribute vec4 aR;varying vec4 vR;varying vec2 vL;', vb: 'vR=aR;vL=uv;', fc: 'uniform sampler2D asf,asn;varying vec4 vR;varying vec2 vL;float gPud,gMk;' + PERT + `float ln(float x,float c,float w){float f=fwidth(x)*.75;return smoothstep(w+f,w-f,abs(x-c));}`,
    map: `vec3 A=texture2D(asf,vWP.xz/5.).rgb;vec3 A2=texture2D(asf,vWP.zx/17.3+.37).rgb;vec3 n1=texture2D(uNoise,vWP.xz/61.).rgb;float n2=texture2D(uNoise,vWP.xz/9.7).r;
float lum=dot(A,vec3(.33))*.62+dot(A2,vec3(.33))*.38;vec3 col=mix(vec3(.040,.041,.044),vec3(.150,.148,.146),clamp(lum*1.7+n1.r*.35-.22,0.,1.));float x=vL.x,s=vL.y,hw=vR.x,cls=vR.y,da=vR.z,db=vR.w;float dn=min(da,db);
float ax=abs(x);float lane=cls<1.5&&cls>.5?abs(ax-3.7):9.;float wt=(cls>.5&&cls<1.5)?min(abs(abs(ax-2.)-.8),abs(abs(ax-5.5)-.8)):abs(abs(ax-1.9)-.8);col*=mix(.84,1.,smoothstep(.0,.55,wt));col*=1.+.10*smoothstep(1.2,0.,abs(ax-hw+.5));
float seam=step(.62,h11(floor(s/23.)+floor(hw)*7.+floor(vWP.x/90.)));col=mix(col,vec3(.045),seam*.55*step(abs(fract(s/23.)-.5),.16)*step(x*sign(h11(floor(s/23.))-.5),-.4));
float on=smoothstep(-.1,.1,dn),mk=0.;vec3 mc=vec3(.80,.80,.77);if(hw<50.){
if(cls>.5&&cls<1.5){mk=max(ln(x,.14,.06),ln(x,-.14,.06))*on;mk=max(mk,ln(ax,3.7,.065)*step(fract(s/9.),.42)*on);mk=max(mk,ln(ax,hw-.35,.06)*on);}
else if(cls<.5){mk=ln(x,0.,.06)*step(fract(s/7.),.5)*on;mk=max(mk,ln(ax,hw-2.4,.05)*on*step(9.,dn)*.75);}
else {mk=max(ln(x,0.,.06)*step(fract(s/11.),.45),ln(ax,hw-.4,.065))*on;}
if(cls<1.5){float zb=step(-4.6,dn)*step(dn,-1.5)*step(ax,hw-.5)*smoothstep(.5,.42,abs(fract(x/1.1)-.5)*2.);mk=max(mk,zb);bool inA=da<db;float sd=inA?-x:x;mk=max(mk,step(.1,dn)*step(dn,.55)*step(.15,sd)*step(ax,hw-.4));}}
if(hw<50.&&ax>hw+.05){mk=0.;col=vec3(.34,.33,.31)*(.7+.5*lum);}float wear=smoothstep(.25,.62,n2+lum*.3);mk*=mix(.35,.95,wear);gMk=mk;col=mix(col,mc*(.72+.28*lum),mk);diffuseColor.rgb=col;
float p2=texture2D(uNoise,vWP.xz/43.+.13).r*.65+n2*.35;gPud=smoothstep(.56,.68,p2+.13*smoothstep(1.4,.2,abs(ax-hw)))*uWet;`,
    norm: `{vec3 tx=normalize((viewMatrix*vec4(1.,0.,0.,0.)).xyz),tz=normalize((viewMatrix*vec4(0.,0.,1.,0.)).xyz);normal=pn(asn,vWP.xz/5.,normal,tx,tz,.26*(1.-gPud)*(1.-gMk*.6));if(gPud>.1){float t=uTime*2.2;vec2 q=vWP.xz*1.7;vec2 r=vec2(0.);for(int i=0;i<2;i++){vec2 c=floor(q),f=fract(q)-.5;float h=h21(c+float(i)*17.);float a=fract(t*.5+h);float d=length(f-(vec2(h,fract(h*37.))-.5)*.5);r+=normalize(f+.001)*sin((d-a*.5)*42.)*smoothstep(.06,0.,abs(d-a*.5))*(1.-a);q=q*1.3+5.;}normal=normalize(normal+(tx*r.x+tz*r.y)*.25*gPud*step(.3,uWet));}}`,
    rough: `roughnessFactor=mix(.93,.62,gMk)-lum*.12;` , end: `` });
  { const o = M.road.onBeforeCompile; M.road.onBeforeCompile = s => { o(s); s.fragmentShader = s.fragmentShader.replace('roughnessFactor=mix(roughnessFactor,min(roughnessFactor,.16),w);}', 'roughnessFactor=mix(mix(roughnessFactor,.36,w),.03,gPud);diffuseColor.rgb*=1.-.35*gPud;}'); }; }
  // ---- blok zemini: kaldırım, avlu
  const gnd = (key, tn, nn, sc, o = {}) => std({ roughness: o.r || .88, color: o.c || 0xffffff }, { key, wet: o.wet ?? .8, uniforms: { gt: X[tn], gn: X[nn] }, fc: 'uniform sampler2D gt,gn;' + PERT, map: `{vec3 a=texture2D(gt,vWP.xz/${sc.toFixed(2)}).rgb;float n=texture2D(uNoise,vWP.xz/37.).r,n2=texture2D(uNoise,vWP.xz/7.3).r;diffuseColor.rgb*=a*(.62+.5*n)*(.86+.22*n2);${o.map || ''}}`, norm: `normal=pn(gn,vWP.xz/${sc.toFixed(2)},normal,normalize((viewMatrix*vec4(1.,0.,0.,0.)).xyz),normalize((viewMatrix*vec4(0.,0.,1.,0.)).xyz),${(o.n || .6).toFixed(2)});` });
  M.walk = gnd('walk', 'kal', 'kan', 3.2, { r: .82, c: 0xd9d6d0 }); M.lot = gnd('lot', 'siv', 'sin_', 5, { r: .92, c: 0xa39f98 }); M.grass = gnd('grass', 'cim', 'cin', 3.4, { r: .95, n: .8, wet: .3, map: 'float bg=texture2D(uNoise,vWP.xz/151.).r;diffuseColor.rgb*=mix(vec3(1.25,1.2,.85),vec3(.82,1.02,.72),bg);' }); M.apron = gnd('apron', 'siv', 'sin_', 7, { r: .8, c: 0x8d8d8a, map: 'vec2 g=abs(fract(vWP.xz/8.)-.5);diffuseColor.rgb*=1.-.35*smoothstep(.488,.497,max(g.x,g.y));' });
  M.runway = std({ roughness: .85 }, { key: 'runway', wet: .9, uniforms: { asf: X.asf }, fc: 'uniform sampler2D asf;varying vec2 vL;', vc: 'varying vec2 vL;', vb: 'vL=uv;', map: `{vec3 a=texture2D(asf,vWP.xz/6.).rgb;float n=texture2D(uNoise,vWP.xz/50.).r;vec3 c=vec3(.09)*(.6+a.r*.9)*(.7+.5*n);float x=vL.x,z=vL.y,m=0.;m=max(m,step(abs(z),.35)*step(fract(x/30.),.6)*step(abs(x),285.));m=max(m,step(abs(abs(z)-16.),.3));m=max(m,step(abs(abs(x)-305.),12.)*step(fract(z/3.),.55)*step(abs(z),14.5)*step(.8,abs(z)));m=max(m,step(abs(abs(x)-240.),11.)*step(abs(abs(z)-7.),2.));diffuseColor.rgb=mix(c,vec3(.75),m*.85);}` });
  M.curb = std({ color: 0xb3afa8, roughness: .85, normalMap: X.sin_.value }, { wet: .7 }); M.curb.normalMap.repeat.set(1, 1);
  // ---- arazi
  M.terr = std({ roughness: .96 }, { key: 'terr', wet: .3, uniforms: { cim: X.cim, cin: X.cin, kay: X.kay, kyn: X.kyn, kum: X.kum, kun: X.kun, top_: X.top_ }, fc: 'uniform sampler2D cim,cin,kay,kyn,kum,kun,top_;vec4 gW;' + PERT,
    map: `{vec3 wn=normalize(cross(dFdx(vWP),dFdy(vWP)));if(wn.y<0.)wn=-wn;float n=texture2D(uNoise,vWP.xz/210.).r,n2=texture2D(uNoise,vWP.xz/33.).r,n3=texture2D(uNoise,vWP.zx/770.).r;float sl=1.-wn.y;float rk=smoothstep(.13,.30,sl+n2*.12-.06+max(0.,vWP.y-105.)*.0022);float sd=smoothstep(3.3,2.55,vWP.y+n2*.7-.35);float dr=smoothstep(.5,.68,n*.6+n2*.4+max(0.,vWP.y-60.)*.0018)*(1.-rk);
vec3 g=texture2D(cim,vWP.xz/4.1).rgb,g2=texture2D(cim,vWP.zx/27.).rgb;g=mix(g,g2,.45)*mix(vec3(1.2,1.12,.78),vec3(.74,.95,.66),smoothstep(.35,.65,n3));vec3 r=mix(texture2D(kay,vWP.xz/9.+vWP.y*.05).rgb,texture2D(kay,vec2(vWP.x+vWP.z,vWP.y*1.2)/13.).rgb,.5)*vec3(1.,.97,.93);vec3 t=texture2D(top_,vWP.xz/6.).rgb*1.1,s=texture2D(kum,vWP.xz/6.5).rgb;float wt=smoothstep(.75,.1,vWP.y);s*=mix(1.,.58,wt);vec3 c=mix(g,t*vec3(1.,.96,.78),dr*.75);c=mix(c,r,rk);c=mix(c,s,sd);diffuseColor.rgb=c*(.82+.36*n2);gW=vec4(rk,sd,dr,wt);}`,
    norm: `{vec3 tx=normalize((viewMatrix*vec4(1.,0.,0.,0.)).xyz),tz=normalize((viewMatrix*vec4(0.,0.,1.,0.)).xyz);vec3 a=pn(cin,vWP.xz/4.1,normal,tx,tz,.7),b=pn(kyn,vWP.xz/9.+vWP.y*.05,normal,tx,tz,1.1),c=pn(kun,vWP.xz/6.5,normal,tx,tz,.5);normal=normalize(mix(mix(a,b,gW.x),c,gW.y));}`, rough: 'roughnessFactor=mix(roughnessFactor,.35,gW.y*gW.w);' });
  // ---- cepheler
  M.facade = std({ roughness: .85, metalness: 0 }, { key: 'facade', wet: .5, uniforms: { siv: X.siv, sin_: X.sin_, tug: X.tug, tun: X.tun }, vc: 'attribute vec4 aB;attribute vec3 aC;flat varying vec4 vB;varying vec3 vC;varying vec2 vF;varying vec3 vNw;', vb: 'vB=aB;vC=aC;vF=uv;vNw=normal;', fc: `uniform sampler2D siv,sin_,tug,tun;flat varying vec4 vB;varying vec3 vC;varying vec2 vF;varying vec3 vNw;float gR,gMt,gGl,gBr;vec3 gE,gNq;
float bx(vec2 p,vec4 r,vec2 w){vec2 a=smoothstep(r.xz-w,r.xz+w,p)*smoothstep(r.yw+w,r.yw-w,p);return a.x*a.y;}`,
    map: `{float st=floor(vB.x+.01),shop=step(.4,fract(vB.x+.01)),sd=vB.y;vec2 sz=vB.zw,c=floor(vF),f=fract(vF),fw=max(fwidth(vF)*.7,vec2(.0005));float far=smoothstep(.22,.6,max(fw.x,fw.y));bool gf=vF.y<1.;bool pl=vF.y<0.;float hc=h21(c+sd*97.),hx=h11(c.x+sd*131.);
vec2 wm=vF*sz;vec3 N=normalize(vNw),Tt=normalize(cross(vec3(0.,1.,0.),N));vec3 V=vWP-cameraPosition;vec3 v=vec3(dot(V,Tt),V.y,-dot(V,N));v/=max(.04,v.z);
vec4 r=st<.5?vec4(.27,.73,.29,.80):st<1.5?vec4(.23,.77,.24,.82):st<2.5?vec4(.05,.95,.30,.86):st<3.5?vec4(.025,.975,.035,.965):st<4.5?vec4(.08,.92,.70,.87):st<5.5?vec4(.22,.78,.27,.78):vec4(.12,.88,.10,.82);
if(st<1.5&&hx<.22)r=vec4(.38,.62,.42,.76);if(st>5.5&&hx<.3)r=vec4(.3,.7,.32,.8);bool sf=gf&&shop>.5;if(sf){r=vec4(.05,.95,.10,.70);if(hc<.18)r=vec4(.3,.7,.0,.70);}else if(gf&&st>3.5&&st<4.5&&hc<.4)r=vec4(.12,.88,.0,.42);
float op=pl?0.:bx(f,r,fw);float dp=st>2.5&&st<3.5?.06:.2;vec2 q=f+v.xy*dp/sz;float gl=pl?0.:bx(q,r,fw);float ins=op*gl,rev=op*(1.-gl);
vec2 im=(q-r.xz)*sz,ix=(r.yw-q)*sz;float ed=min(min(im.x,im.y),min(ix.x,ix.y));float fr=1.-smoothstep(.05,.05+fw.x*sz.x,ed);float wd=(r.y-r.x)*sz.x;float ml=(st>2.5&&st<3.5)?0.:smoothstep(.035+fw.x*sz.x,.035,abs(q.x-(r.x+r.y)*.5)*sz.x)*step(1.,wd);if(st>1.5&&st<2.5||sf){float k=abs(fract(q.x*max(1.,floor(sz.x/1.6)))-.5);ml=smoothstep(.47-fw.x*2.,.485,k);}if(st>3.5&&st<4.5&&!sf&&r.z<.1){fr=1.;}fr=max(fr,ml)*(1.-far);
// duvar
vec2 wu=wm/3.;vec3 tx=(st>.5&&st<1.5)?texture2D(tug,wm/2.6).rgb*1.25:texture2D(siv,wu).rgb*1.45;float ns=texture2D(uNoise,vec2(wm.x/19.+sd,wm.y/41.)).r,strk=texture2D(uNoise,vec2(wm.x/2.3+sd*3.,wm.y/47.)).r;vec3 w=vC*tx;if(st>.5&&st<1.5)w=mix(tx,vC*dot(tx,vec3(.4)),.35);w*=.80+.34*ns;w*=mix(1.,.72,smoothstep(.55,.85,strk)*.8);float lip=(st<1.5||st>4.5)?smoothstep(.055,.045,f.y):0.;w*=1.+lip*.22;w*=1.-.35*smoothstep(.0,.03,.03-abs(f.y-.075))*(1.-far)*step(st,1.5);if(st>1.5&&st<2.5){float j=max(smoothstep(.49,.498,abs(f.x-.5)),smoothstep(.49,.498,abs(f.y-.5)));w*=1.-.35*j*(1.-far);}if(st>3.5&&st<4.5){w*=.82+.18*sin(wm.x*18.)*(1.-far);}
if(gf&&!sf&&st<3.5)w*=.82;w*=mix(.62,1.,smoothstep(-.1,.55,vF.y*sz.y/2.4));float sill=smoothstep(.03,.0,abs(f.y-r.z+.02))*step(r.x-.03,f.x)*step(f.x,r.y+.03)*(1.-far)*step(st,1.5);w=mix(w,vec3(.62,.6,.56),sill*.7);w*=1.-.45*smoothstep(.10,.0,(r.z-.035-f.y))*step(f.y,r.z-.035)*step(r.x,f.x)*step(f.x,r.y)*(1.-far)*.6;
float blk=st>2.5&&st<3.5?step(f.y,.2)*step(.5,sd*7.-floor(sd*7.)):0.;
// oda
vec2 p0=(sf?vec2(fract(q.x),q.y):q)*sz;float dz=sf?7.:4.2;vec3 d=v;float tX=((d.x>0.?sz.x:0.)-p0.x)/(abs(d.x)<1e-4?1e-4:d.x),tY=((d.y>0.?sz.y:0.)-p0.y)/(abs(d.y)<1e-4?1e-4:d.y),t=min(min(abs(tX),abs(tY)),dz);tY=abs(tY);vec3 hp=vec3(p0+d.xy*t,t);vec3 wc=.35+.5*vec3(h21(c+3.+sd),h21(c+5.+sd),h21(c+9.+sd));wc=mix(wc,vec3(dot(wc,vec3(.33))),.55);vec3 rm=wc;if(t==tY)rm=d.y>0.?vec3(.8):vec3(.30,.20,.13)*(.7+.3*step(.5,fract(hp.z*3.)));else if(t>=dz-.001){vec2 g=hp.xy/sz;float pic=step(abs(g.x-.3-.4*hc),.12)*step(abs(g.y-.62),.13);rm=mix(rm,vec3(h21(c+21.),h21(c+22.),h21(c+23.))*.6,pic);rm*=1.-.65*step(g.y,.30+.12*h21(c+31.))*step(abs(g.x-.5),.2+.25*hc);}
rm*=mix(1.15,.45,t/dz);float lamp=t==tY&&d.y>0.?smoothstep(.7,.2,length(hp.xz-vec2(sz.x*.5,dz*.4))):0.;
if(sf){float sh=step(.5,fract(hp.y*1.7))*step(1.2,hp.z);rm=mix(rm,rm*(.4+vec3(h21(floor(hp.xy*vec2(5.,1.7))+c),h21(floor(hp.xy*vec2(5.,1.7))+c+7.),h21(floor(hp.xy*vec2(5.,1.7))+c+13.))),sh*.8*step(hp.y,2.3)*(t==tY?0.:1.));}
float lit=step(h21(c+sd*311.+floor(uTime/240.+hc)*.37),sf?.85:uLit*(st>2.5&&st<3.5?.55:.62));vec3 lc=mix(vec3(1.,.72,.42),vec3(.85,.92,1.),step(st>1.5&&st<3.5?.35:.8,h21(c+77.)));if(sf)lc=mix(vec3(1.,.86,.66),vec3(.9,.95,1.),step(.5,hx));float cv=h21(c+41.+sd);float cur=0.;vec3 cc=mix(vec3(.75,.72,.66),wc,.4);if(!sf&&st<2.5||st>4.5){if(cv<.45)cur=step(1.-cv*1.7,(q.y-r.z)/(r.w-r.z));else if(cv<.75)cur=max(step((q.x-r.x)/(r.y-r.x),.22),step(.78,(q.x-r.x)/(r.y-r.x)))*(.8+.2*sin(q.x*sz.x*30.));}
float dayL=mix(.16,.0,uNight);vec3 inC=rm*(dayL+lit*lc*(sf?mix(.45,.62,uNight):uLit*.95));inC+=lamp*lit*lc*2.*max(uLit,sf?.4:0.);inC=mix(inC,cc*(dayL*1.6+lit*lc*uLit*.75),cur);vec3 avg=wc*(dayL*.5+(sf?mix(.3,.55,uNight):uLit*.36*step(hc,.8))*lc*.6);inC=mix(inC,avg,far);
float G=ins*(1.-fr)*(1.-blk);vec3 fcol=st<.5||st>4.5?vec3(.72,.71,.68):st<1.5?vec3(.18,.17,.16):vec3(.06,.065,.07);if(st>3.5&&st<4.5&&r.z<.1)fcol=vec3(.28,.31,.34)*(.8+.2*sin(wm.y*22.));
vec3 tint=st>2.5&&st<3.5?mix(vec3(.30,.42,.52),vec3(.46,.40,.32),step(.6,h11(sd*53.))):vec3(.30,.34,.38);vec3 col=mix(w,w*.55,rev);col=mix(col,fcol,ins*fr);col=mix(col,tint*.5,ins*blk);col=mix(col,st>2.5&&st<3.5?tint:vec3(.03),G);
if(sf&&!pl&&f.y>.74&&f.y<.98){float bk=floor(c.x/3.)*.37+sd*7.;vec3 bc=.5+.5*cos(6.283*(h11(bk+3.)+vec3(0.,.33,.67)));bc=mix(vec3(dot(bc,vec3(.33))),bc,.55)*mix(.05,.26,h11(bk+9.));col=mix(col,bc,1.-far*.5);}
diffuseColor.rgb=col;gGl=G;gBr=(st>.5&&st<1.5)?1.:0.;gR=mix(.88,.05,G);gR=mix(gR,.4,ins*fr);gMt=G*(st>2.5&&st<3.5?.78:.12);gE=inC*G*(st>2.5&&st<3.5?.75:1.);vec2 wob=(vec2(h21(c+61.),h21(c+67.))-.5)*.035;gNq=vec3(wob*G,1.-ins);}`,
    rough: 'roughnessFactor=gR;metalnessFactor=gMt;', norm: `{vec3 N=normalize(vNw),Tt=normalize(cross(vec3(0.,1.,0.),N));vec3 tv=normalize((viewMatrix*vec4(Tt,0.)).xyz),bv=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);vec2 wm=vF*vB.zw;vec3 q=(gBr>.5?texture2D(tun,wm/2.6).xyz:texture2D(sin_,wm/3.).xyz)*2.-1.;normal=normalize(normal+(tv*q.x+bv*q.y)*.7*gNq.z+tv*gNq.x+bv*gNq.y);}`, emis: 'totalEmissiveRadiance+=gE;' });
  M.roof = std({ roughness: .95 }, { key: 'roof', wet: .8, uniforms: { gt: X.siv }, fc: 'uniform sampler2D gt;', map: 'diffuseColor.rgb*=texture2D(gt,vWP.xz/6.).rgb*1.3*(.6+.55*texture2D(uNoise,vWP.xz/21.).r);' }); M.roof.vertexColors = true;
  M.tile = std({ color: 0xa84f30, roughness: .8, side: T.DoubleSide }, { key: 'tile', wet: .5, vc: 'varying vec2 vL;', vb: 'vL=uv;', fc: 'varying vec2 vL;', map: '{float a=fract(vL.y*2.8),b=abs(fract(vL.x*4.4)-.5)*2.;float n=h21(floor(vec2(vL.x*4.4,vL.y*2.8)));float fa=smoothstep(1.4,.2,max(fwidth(vL.x*4.4),fwidth(vL.y*2.8)));diffuseColor.rgb*=mix(.8,(.55+.5*sqrt(max(0.,1.-b*b)))*(.72+.36*a)*(.75+.45*n),fa)*(.75+.45*texture2D(uNoise,vWP.xz/17.).r);}' });
  M.trim = std({ color: 0xffffff, roughness: .82, vertexColors: true, normalMap: X.sin_.value }, { wet: .5 }); M.metal = std({ color: 0x24282c, roughness: .45, metalness: .75 }); M.steel = std({ color: 0xffffff, roughness: .5, metalness: .4, vertexColors: true }); M.galv = std({ color: 0x8b9196, roughness: .42, metalness: .8 }); M.plastic = std({ color: 0xffffff, roughness: .55, vertexColors: true });
  M.lampOn = patch(new T.MeshBasicMaterial({ color: 0xffffff }), { key: 'lampon', end: 'outgoingLight=mix(vec3(.55,.55,.52),vec3(9.,5.6,2.6),uNight);' });
  M.bark = std({ map: tex('kabuk_c', 1), roughness: .95 }, { wet: .5 });
  // ---- deniz
  M.water = std({ color: 0x0b2c38, roughness: .07, metalness: 0, transparent: true }, { key: 'water', wet: 0, map: '', fc: 'float gFo;vec3 gWn;', norm: `{float t=uTime;vec2 p=vWP.xz;float d=length(vWP-cameraPosition);vec2 a=texture2D(uNoise,p/23.+vec2(t*.013,t*.009)).rg-.5,b=texture2D(uNoise,p/7.1-vec2(t*.021,-t*.017)).rg-.5,c=texture2D(uNoise,p/71.+vec2(-t*.006,t*.008)).rg-.5;vec2 n=(a*.32+b*.26*smoothstep(260.,20.,d)+c*.3)*mix(.6,.3,smoothstep(80.,900.,d));gWn=normalize(vec3(n.x,1.,n.y));normal=normalize((viewMatrix*vec4(gWn,0.)).xyz);float hB=city(p).b*320.-0.;float dep=clamp(-(city(p).a*64.-32.),0.,30.);float sh=smoothstep(3.2,.0,dep);float w=sin(dep*3.2-t*1.1+a.x*9.)*.5+.5;gFo=smoothstep(.72,.95,w+b.x*.8)*sh*.75+smoothstep(.35,.0,dep)*.8;diffuseColor.rgb=mix(vec3(.02,.20,.24),vec3(.006,.045,.075),smoothstep(0.,7.,dep));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.85),clamp(gFo,0.,1.));diffuseColor.a=mix(.55,.97,smoothstep(0.,3.5,dep));diffuseColor.a=max(diffuseColor.a,gFo);}`, rough: '' });
  return M;
}
// ---- Gökyüzü
export function makeSky() {
  const u = { ...U, zen: { value: new T.Color() }, hor: { value: new T.Color() }, glow: { value: new T.Color() }, sunC: { value: new T.Color() }, cl: { value: .4 }, clC: { value: new T.Color() }, clD: { value: new T.Color() }, star: { value: 0 }, moon: { value: new T.Vector3(0, 1, 0) }, env: { value: 0 }, gnd: { value: new T.Color() } };
  const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, uniforms: u, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}', fragmentShader: `varying vec3 d;uniform sampler2D uNoise;uniform vec3 zen,hor,glow,sunC,clC,clD,uSun,moon,gnd;uniform float cl,star,uTime,env,uFlash;
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float cf(vec2 p){float a=texture2D(uNoise,p).r*.55+texture2D(uNoise,p*2.7+.3).r*.27+texture2D(uNoise,p*6.1+.7).r*.12+texture2D(uNoise,p*15.).r*.06;return a;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);float s=max(dot(v,uSun),0.);vec3 c=mix(hor,zen,pow(smoothstep(0.,.75,y),.55));c+=glow*(pow(s,5.)*.5*exp(-y*3.)+pow(s,40.)*.35+exp(-y*9.)*.18*pow(s*.5+.5,2.));
if(env<.5){c+=sunC*(smoothstep(.99955,.99975,s)*28.+pow(s,900.)*2.5);float ms=max(dot(v,moon),0.);c+=vec3(.75,.82,1.)*(smoothstep(.99985,.9999,ms)*1.8*(.7+.5*texture2D(uNoise,v.xy*18.).r)+pow(ms,300.)*.10)*star;if(star>.01){vec3 a=v*150.;vec2 q=floor(vec2(atan(v.x,v.z)*160.,v.y*170.));float h=h21(q);vec2 f=fract(vec2(atan(v.x,v.z)*160.,v.y*170.))-.5;c+=vec3(.8,.9,1.)*step(.985,h)*smoothstep(.28,.0,length(f))*star*(h-.985)*70.*(.6+.4*sin(uTime*3.+h*900.))*smoothstep(.02,.2,v.y);}}
if(v.y>.015){vec2 p=v.xz/(v.y+.12)*.075+uTime*.00045;float n=cf(p),n2=cf(p+uSun.xz*.018);float k=smoothstep(.62-cl*.36,.80-cl*.30,n);float li=clamp(.5+(n-n2)*3.2+(1.-k)*.35,0.,1.);vec3 cc=mix(clD,clC,li)+glow*pow(s,8.)*.8*(1.-k*.6);c=mix(c,cc,k*smoothstep(.015,.16,v.y)*.94);}
if(v.y<0.)c=mix(hor,gnd,env>.5?smoothstep(0.,-.12,v.y):smoothstep(0.,-.3,v.y)*.5);c+=uFlash*vec3(.35,.4,.5)*.6;gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  const s = new T.Mesh(new T.SphereGeometry(1, 48, 32), m); s.frustumCulled = false; s.renderOrder = -10; s.scale.setScalar(1000); return s;
}
// Saat -> gökyüzü renkleri
const K = [[-1, [.005, .009, .024], [.022, .030, .055], [0, 0, 0], [0, 0, 0], .0, [.030, .038, .06], [.008, .011, .02]], [-.12, [.012, .022, .06], [.075, .07, .11], [.22, .10, .05], [0, 0, 0], .0, [.09, .07, .09], [.02, .022, .04]], [.0, [.05, .10, .24], [.62, .33, .20], [1.3, .52, .16], [1, .42, .16], 1.7, [1.1, .52, .30], [.16, .13, .18]], [.14, [.10, .22, .52], [.80, .62, .46], [1.1, .62, .28], [1, .66, .36], 4.4, [1.5, 1.12, .82], [.34, .31, .35]], [.38, [.075, .22, .66], [.50, .67, .90], [.42, .36, .28], [1, .90, .76], 5.4, [1.6, 1.55, 1.48], [.52, .56, .63]], [1, [.06, .19, .62], [.42, .61, .90], [.30, .30, .28], [1, .95, .87], 5.8, [1.7, 1.68, 1.64], [.58, .62, .70]]];
export function skyAt(el, cloud) { let i = 0; while (i < K.length - 2 && K[i + 1][0] < el) i++; const a = K[i], b = K[i + 1], t = Math.min(1, Math.max(0, (el - a[0]) / (b[0] - a[0]))), m = k => a[k].map((v, j) => v + (b[k][j] - v) * t); const o = { zen: m(1), hor: m(2), glow: m(3), sun: m(4), int: a[5] + (b[5] - a[5]) * t, clC: m(6), clD: m(7) }; const g = c => { const l = c[0] * .3 + c[1] * .55 + c[2] * .15; return c.map(v => v + (l * .78 - v) * cloud * .88); }; o.zen = g(o.zen).map((v, k) => v + (o.hor[k] * .55 - v) * cloud * .5); o.hor = g(o.hor); o.glow = o.glow.map(v => v * (1 - cloud * .92)); o.int *= 1 - cloud * .86; o.clC = g(o.clC).map(v => v * (1 - cloud * .5)); o.clD = g(o.clD).map(v => v * (1 - cloud * .12)); return o; }
