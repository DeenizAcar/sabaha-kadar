// "Sabaha Kadar" - her kare yalnızca t (saniye) değerine bağlıdır, bu yüzden parçalar aynı anda üretilebilir.
import * as T from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { KATMAN, SURE, YAZI, DAKTILO, IKINCI, YIKIM, YANMA } from './zaman.js';

const W = 1920, H = 1080;
const kis = (x) => Math.min(1, Math.max(0, x)), ara = (a, b, t) => kis((t - a) / (b - a));
const yum = (x) => x * x * (3 - 2 * x), kar = (a, b, t) => a + (b - a) * t;
let _s = 11; const ras = () => ((_s = (_s * 16807) % 2147483647) / 2147483647);

const r = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
r.setSize(W, H, false); r.toneMapping = T.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
const kam = new T.PerspectiveCamera(38, W / H, 0.1, 1500);
const parlak = new T.TextureLoader();
const isikDoku = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const q = g.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.08, 'rgba(255,240,215,.95)'); q.addColorStop(0.2, 'rgba(255,190,110,.35)'); q.addColorStop(0.5, 'rgba(255,150,70,.07)'); q.addColorStop(1, 'rgba(255,140,60,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
const isikSprite = (b, siddet = 1) => { const s = new T.Sprite(new T.SpriteMaterial({ map: isikDoku, blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.material.color.setScalar(siddet); s.scale.setScalar(b); return s; };

// ---------- 1. dünya: yazılar arasında ----------
const D1 = new T.Scene(); D1.background = new T.Color('#030811'); D1.fog = new T.FogExp2('#030811', 0.022);
const isik1 = isikSprite(1.6, 1.6); D1.add(isik1);
const SOZ = ['eve varınca yaz', 'özür dilerim', 'tuzu en son at', 'iyi ki doğdun', 'kapıyı kilitledin mi?', 'x = 4', 'seni bekledim', 'dikkat, köpek var', 'bugün kar yağdı', 'neden olmasın?', 'yarın tekrar dene', 'sevgili günlük', 'E = mc²', 'bir varmış bir yokmuş', 'iki yumurta, bir su bardağı süt', 'haklıydın', 'geç kaldım, kusura bakma', 'burada mıydın?', 'kaybolan kedi aranıyor', 'teşekkür ederim', 'if (açsa) yemek ye', 'anlamadım, bir daha anlat', 'çok güldük', 'iyi yolculuklar', 'annem haklıymış', 'bu şarkıyı dinle', 'sınav nasıl geçti?', 'hoş geldin', 'soldan ikinci kapı', 'unutma', 'güneş doğudan doğar', 'keşke', 'sana bir şey soracağım', 'deniz bugün sakin', 'şimdi ne yapıyorsun?', 'tamam, oldu'];
const sozler = [];
SOZ.forEach((m, i) => {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const g = c.getContext('2d');
  g.font = `${i % 3 ? 'italic ' : ''}300 72px Spectral`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(m, 512, 64, 1000);
  const t = new T.CanvasTexture(c); t.anisotropy = 8;
  for (let k = 0; k < 7; k++) {
    const a = ras() * 6.283, u = 3.2 + ras() ** 1.4 * 20, b = 2.5 + ras() * 4.5;
    const s = new T.Mesh(new T.PlaneGeometry(b * 2, b / 4), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, color: ras() < 0.3 ? '#ffc98a' : '#a9cde6', blending: T.AdditiveBlending, side: T.DoubleSide }));
    s.position.set(Math.cos(a) * u * 1.25, Math.sin(a) * u * 0.8, 6 - ras() * 175); s.userData.f = ras() * 6; D1.add(s); sozler.push(s);
  }
});
const toz = (() => { const n = 26000, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = ras() * 6.283, u = 2.5 + ras() ** 0.7 * 46; p[i * 3] = Math.cos(a) * u; p[i * 3 + 1] = Math.sin(a) * u * 0.7; p[i * 3 + 2] = 10 - ras() * 240; } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); return new T.Points(g, new T.PointsMaterial({ size: 0.07, color: '#7fb2d6', transparent: true, opacity: 0.75, depthWrite: false, blending: T.AdditiveBlending })); })(); D1.add(toz);

// ---------- 2. dünya: deniz, ada, fener ----------
const D2 = new T.Scene(); D2.fog = new T.Fog('#0a1626', 60, 420);
const gunYon = new T.Vector3(), U = { gun: { value: gunYon }, safak: { value: 0 }, t: { value: 0 }, lamba: { value: new T.Vector3() }, lambaG: { value: 0 }, orb: { value: new T.Vector3() }, orbG: { value: 0 }, isinA: { value: 0 }, tekne: { value: new T.Vector3() }, tekneG: { value: 0 } };
const GOK = `uniform vec3 gun;uniform float safak;
float hs(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.71)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=hs(vec3(i,1.)),b=hs(vec3(i+vec2(1,0),1.)),c=hs(vec3(i+vec2(0,1),1.)),d=hs(vec3(i+vec2(1,1),1.));return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*ns(p);p=p*2.03+7.1;a*=.5;}return v;}
vec3 gokR(vec3 d,float yildiz){float y=max(d.y,0.);
 vec3 gece=mix(vec3(.030,.062,.105),vec3(.004,.010,.028),pow(y,.45));
 float yan=pow(max(dot(normalize(vec3(d.x,0.,d.z)),normalize(vec3(gun.x,0.,gun.z)))*.5+.5,0.),2.5);
 vec3 gz=mix(mix(vec3(.32,.26,.42),vec3(1.15,.50,.24),yan),vec3(.10,.22,.45),pow(y,.42));
 vec3 c=mix(gece,gz,safak);
 float g=max(dot(d,gun),0.);c+=vec3(1.,.55,.25)*(pow(g,2600.)*16.+pow(g,90.)*.32+pow(g,8.)*.16)*safak;
 vec2 q=d.xz/(d.y+.16);float bl=smoothstep(.48,.85,fb(q*1.3+3.))*smoothstep(.0,.14,d.y);
 c=mix(c,mix(vec3(.018,.032,.055),mix(vec3(.45,.30,.38),vec3(1.5,.68,.38),yan),safak),bl*.62);
 if(yildiz>0.){vec3 k=d*210.;vec3 h=floor(k);float s=hs(h);float n=length(fract(k)-.5);c+=vec3(.8,.9,1.)*step(.9955,s)*smoothstep(.45,.0,n)*(s-.9955)*330.*(1.-safak)*smoothstep(.02,.25,d.y)*(1.-bl);}
 return c;}`;
const gok = new T.Mesh(new T.SphereGeometry(900, 64, 32), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: U, vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 v;${GOK}void main(){gl_FragColor=vec4(gokR(normalize(v),1.),1.);}` })); D2.add(gok);
const deniz = new T.Mesh(new T.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: `varying vec3 w;uniform float t,lambaG,orbG,isinA,tekneG;uniform vec3 lamba,orb,tekne;${GOK}
float dal(vec2 p){float v=0.;v+=sin(dot(p,vec2(.21,.13))+t*.9)*.5;v+=sin(dot(p,vec2(-.17,.31))+t*1.15)*.35;v+=(fb(p*.55+vec2(t*.22,t*.13))-.5)*1.5;v+=(fb(p*1.9-vec2(t*.3,-t*.2))-.5)*.5;return v;}
vec3 par(vec3 L,vec3 rf,float s){return vec3(pow(max(dot(rf,normalize(L-w)),0.),s));}
void main(){float u=distance(cameraPosition,w);vec2 p=w.xz;float e=.12+u*.004;float h=dal(p);float k=.32/(1.+u*.02);
vec3 n=normalize(vec3(-(dal(p+vec2(e,0.))-h)/e*k,1.,-(dal(p+vec2(0.,e))-h)/e*k));vec3 V=normalize(w-cameraPosition);vec3 rf=reflect(V,n);rf.y=abs(rf.y);
float fr=.03+.97*pow(1.-max(dot(-V,n),0.),5.);vec3 c=mix(mix(vec3(.003,.012,.020),vec3(.035,.075,.105),safak),gokR(normalize(rf),0.),fr);
c+=vec3(1.,.62,.28)*(par(orb,rf,130.)*1.6*orbG+orbG*.10/(1.+pow(distance(orb,w),2.)*.05));
c+=vec3(1.,.72,.42)*par(tekne,rf,420.)*1.2*tekneG;
c+=vec3(1.,.80,.52)*par(lamba,rf,260.)*1.6*lambaG;
vec2 d=w.xz-lamba.xz;float L=length(d);float a=atan(d.y,d.x)-isinA;a=abs(mod(a+1.5708,3.14159)-1.5708);
c+=vec3(1.,.78,.48)*smoothstep(.085,.0,a)*lambaG*.20*(1.+2.*max(n.x*d.x/L+n.z*d.y/L,0.))*smoothstep(7.,16.,L)*exp(-L*.009);
float ki=length(w.xz*vec2(1.,1.05));float kp=smoothstep(12.6+h*.35,10.3,ki)*smoothstep(.40,.62,fb(p*2.2+t*.12)+.1*sin(ki*3.-t*1.5));c+=kp*mix(vec3(.05,.08,.10),vec3(.62,.50,.48),safak)*.55;
float sis=1.-exp(-pow(u*.0032,1.5));c=mix(c,gokR(normalize(vec3(V.x,.012,V.z)),0.),sis);gl_FragColor=vec4(c,1.);}` })); D2.add(deniz);

const yer = (x, z) => { const u = Math.hypot(x, z * 1.05), a = Math.atan2(z, x); const k = 9.6 + Math.sin(a * 3 + 1) * 1.1 + Math.sin(a * 7) * 0.5; const s = kis(1 - (u - 3.6) / (k - 3.6)); return -1.6 + 2.9 * (u < 3.6 ? 1 : yum(s)) + (u > 3.6 ? (Math.sin(x * 2.1) * Math.cos(z * 1.7) * 0.22 + Math.sin(x * 4.7 + z * 3.9) * 0.1) * Math.min(1, (u - 3.6) / 2) : 0); };
{ const g = new T.PlaneGeometry(30, 30, 110, 110).rotateX(-Math.PI / 2), p = g.attributes.position, c = []; const ot = new T.Color('#5d6f45'), kaya = new T.Color('#6f6a68'), q = new T.Color(); for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (ras() - 0.5) * 0.12, z = p.getZ(i) + (ras() - 0.5) * 0.12, y = yer(x, z); p.setXYZ(i, x, y, z); q.copy(kaya).lerp(ot, yum(ara(0.35, 1.15, y + (ras() - 0.5) * 0.4))); c.push(q.r, q.g, q.b); } g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true })); m.receiveShadow = m.castShadow = true; D2.add(m); }
for (let i = 0; i < 70; i++) { const a = ras() * 6.283, u = 7 + ras() * 4.6, b = 0.25 + ras() ** 3 * 1.3; const m = new T.Mesh(new T.IcosahedronGeometry(b, 0), new T.MeshStandardMaterial({ color: ['#615d5e', '#74706c', '#565a5e'][i % 3], roughness: 1, flatShading: true })); const x = Math.cos(a) * u, z = Math.sin(a) * u; m.position.set(x, yer(x, z) + b * 0.2, z); m.rotation.set(ras() * 6, ras() * 6, ras() * 6); m.scale.y = 0.7; m.castShadow = m.receiveShadow = true; D2.add(m); }

// bloklar: halka halka örülen kule
const BL = [], TABAN = 1.3, YUK = 0.62;
for (let k = 0; k < KATMAN; k++) { const u = kar(1.95, 1.2, k / (KATMAN - 1)), n = 13; for (let i = 0; i < n; i++) { const a = ((i + (k % 2) * 0.5) / n) * 6.2832; BL.push({ k, p: new T.Vector3(Math.cos(a) * u, TABAN + YUK * (k + 0.5), Math.sin(a) * u), a, s: [(2 * Math.PI * u) / n * 0.97, YUK * 0.95, 0.42], c: Math.floor(k / 3) % 2 ? '#c8452e' : '#efe6d6' }); } }
const ust = TABAN + YUK * KATMAN;
for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.2832; BL.push({ k: KATMAN, p: new T.Vector3(Math.cos(a) * 1.35, ust + 0.1, Math.sin(a) * 1.35), a, s: [0.62, 0.18, 1.0], c: '#39434a' }); }
for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.2832; BL.push({ k: KATMAN + 1, p: new T.Vector3(Math.cos(a) * 1.78, ust + 0.5, Math.sin(a) * 1.78), a, s: [0.07, 0.62, 0.07], c: '#39434a' }); }
for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * 6.2832; BL.push({ k: KATMAN + 2, p: new T.Vector3(Math.cos(a) * 0.86, ust + 0.95, Math.sin(a) * 0.86), a, s: [0.09, 1.5, 0.09], c: '#39434a' }); }
for (let k = 0; k < 4; k++) { const u = [1.0, 0.76, 0.5, 0.2][k], n = [12, 10, 7, 4][k]; for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832; BL.push({ k: KATMAN + 3 + k, p: new T.Vector3(Math.cos(a) * u * 0.8, ust + 1.8 + k * 0.23, Math.sin(a) * u * 0.8), a, s: [(6.2832 * u) / n * 0.95, 0.24, 0.45], c: '#c8452e' }); } }
const MAXK = KATMAN + 6, N = BL.length;
const blok = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ roughness: 0.85 }), N); blok.castShadow = blok.receiveShadow = true; blok.frustumCulled = false; D2.add(blok);
const Y = new T.Vector3(0, 1, 0);
BL.forEach((b, i) => { blok.setColorAt(i, new T.Color(b.c).multiplyScalar(0.86 + ras() * 0.2)); b.q = new T.Quaternion().setFromAxisAngle(Y, Math.PI / 2 - b.a); const a = ras() * 6.283, u = 12 + ras() * 9; b.bas = new T.Vector3(Math.cos(a) * u, -1.5, Math.sin(a) * u); b.bq = new T.Quaternion().setFromEuler(new T.Euler(ras() * 6, ras() * 6, ras() * 6)); b.r = ras(); });
const BIR = KATMAN - 3; // ilk denemede ulaşılan kat
BL.forEach((b) => { b.t1 = 40 + (b.k / BIR) * 5.2 + b.r * 0.5; b.t2 = IKINCI + (b.k / MAXK) * 6.0 + b.r * 0.45; });
// ilk kule gittikçe eğilir
const egri = (b) => { const s = Math.pow(b.k / BIR, 2) * 1.25; return new T.Vector3(b.p.x + s, b.p.y - s * 0.12, b.p.z + s * 0.35); };
// yıkılma simülasyonu: küre çarpışmalı, sabit adımlı, kareler saklanır
const DT = 1 / 60, ADIM = Math.round((IKINCI + 7.2 - YIKIM) / DT), kayit = [];
{ const hr = BL.filter((b) => b.k < BIR), st = hr.map((b) => ({ b, p: egri(b), v: new T.Vector3(), q: b.q.clone(), w: new T.Vector3(ras() - 0.5, ras() - 0.5, ras() - 0.5).multiplyScalar(2), r: Math.min(0.36, b.s[0] * 0.42) }));
  st.forEach((o) => { const g = o.b.k / BIR; o.v.set(2.6 * g * g + (ras() - 0.5) * 0.5, 0, 0.9 * g * g + (ras() - 0.5) * 0.5); });
  const d = new T.Vector3(), dq = new T.Quaternion(), e = new T.Euler();
  for (let a = 0; a < ADIM; a++) { const sn = a * DT;
    for (const o of st) { const gec = 0.0 + (1 - o.b.k / BIR) * 0.55; if (sn < gec) continue; o.v.y -= 9.8 * DT; o.p.addScaledVector(o.v, DT); const y = yer(o.p.x, o.p.z) + o.r * 0.75; if (o.p.y < y) { o.p.y = y; if (o.v.y < 0) o.v.y *= -0.28; o.v.x *= 0.90; o.v.z *= 0.90; const ex = 0.3; o.v.x += (yer(o.p.x - ex, o.p.z) - yer(o.p.x + ex, o.p.z)) * 0.10; o.v.z += (yer(o.p.x, o.p.z - ex) - yer(o.p.x, o.p.z + ex)) * 0.10; o.w.multiplyScalar(0.90); } else { o.w.x += o.v.z * 0.03; o.w.z -= o.v.x * 0.03; }
      e.set(o.w.x * DT, o.w.y * DT, o.w.z * DT); o.q.premultiply(dq.setFromEuler(e)); }
    if (sn > 0.25) for (let i = 0; i < st.length; i++) for (let j = i + 1; j < st.length; j++) { const A = st[i], B = st[j]; if (Math.abs(A.p.y - B.p.y) > 0.8) continue; d.subVectors(B.p, A.p); const m = A.r + B.r, L = d.length(); if (L < m && L > 1e-4) { d.multiplyScalar((m - L) / L * 0.25); A.p.sub(d); B.p.add(d); d.multiplyScalar(3); A.v.sub(d); B.v.add(d); } }
    if (a % 2 === 0) kayit.push(st.map((o) => [o.p.clone(), o.q.clone()])); }
  hr.forEach((b, i) => (b.kir = i)); }
const kir = (b, t) => { const a = kis((t - YIKIM) / (ADIM * DT)) * (kayit.length - 1), i = Math.min(kayit.length - 1, Math.round(a)); return kayit[i][b.kir]; };
const O = new T.Object3D(), pp = new T.Vector3(), qq = new T.Quaternion();
function bloklar(t) { BL.forEach((b, i) => { let gor = true;
  const uc = (p0, q0, p1, q1, t1, sure) => { const e = yum(ara(t1, t1 + sure, t)); pp.lerpVectors(p0, p1, e); pp.y += Math.sin(e * Math.PI) * (1.4 + b.r * 1.6); const s = (1 - e) * 2.2; pp.x += Math.sin(e * 5 + b.r * 6) * s * e; pp.z += Math.cos(e * 5 + b.r * 6) * s * e; qq.slerpQuaternions(q0, q1, yum(e)); };
  if (t < YIKIM) { if (b.k >= BIR) gor = false; else uc(b.bas, b.bq, egri(b), b.q, b.t1, 1.1); }
  else if (b.kir !== undefined) { const [p, q] = kir(b, Math.min(t, b.t2)); if (t < b.t2) { pp.copy(p); qq.copy(q); } else uc(p, q, b.p, b.q, b.t2, 1.1); }
  else { if (t < b.t2) gor = false; uc(b.bas, b.bq, b.p, b.q, b.t2, 1.1); }
  O.position.copy(pp); O.quaternion.copy(qq); O.scale.set(...(gor ? b.s : [0, 0, 0])); O.updateMatrix(); blok.setMatrixAt(i, O.matrix); }); blok.instanceMatrix.needsUpdate = true; }

const cam = new T.Mesh(new T.CylinderGeometry(0.8, 0.8, 1.4, 16, 1, true), new T.MeshStandardMaterial({ color: '#ffe2b0', transparent: true, opacity: 0.18, side: T.DoubleSide, depthWrite: false })); cam.position.y = ust + 0.95; D2.add(cam);
const LP = new T.Vector3(0, ust + 0.95, 0); U.lamba.value.copy(LP);
const lambaS = isikSprite(7, 1.4); lambaS.position.copy(LP); D2.add(lambaS);
const isin = new T.Group(); isin.position.copy(LP);
for (const y of [0, Math.PI]) { const g = new T.CylinderGeometry(6.5, 0.32, 110, 40, 1, true).translate(0, 55, 0).rotateZ(-Math.PI / 2); const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { g: U.lambaG }, vertexShader: 'varying float l;varying vec3 n,v;void main(){l=position.x/110.;vec4 q=modelViewMatrix*vec4(position,1.);v=normalize(-q.xyz);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*q;}', fragmentShader: 'uniform float g;varying float l;varying vec3 n,v;void main(){float k=pow(abs(dot(normalize(n),v)),1.8);gl_FragColor=vec4(vec3(1.,.80,.50)*k*g*.34*pow(max(1.-l,0.),1.7)*smoothstep(1.,.9,l),1.);}' })); m.rotation.y = y; isin.add(m); } D2.add(isin);

const orb = isikSprite(2.2, 1.7); D2.add(orb); const orbI = new T.PointLight('#ffae5c', 0, 40, 1.7); orbI.castShadow = true; orbI.shadow.mapSize.set(1024, 1024); orbI.shadow.bias = -0.004; D2.add(orbI);
const ay = new T.DirectionalLight('#86aee0', 0.5); ay.position.set(-30, 40, 25); D2.add(ay);
const gunI = new T.DirectionalLight('#ff9d62', 0); gunI.castShadow = true; gunI.shadow.mapSize.set(2048, 2048); Object.assign(gunI.shadow.camera, { left: -16, right: 16, top: 18, bottom: -10, far: 160 }); gunI.shadow.bias = -0.001; gunI.shadow.normalBias = 0.05; D2.add(gunI, gunI.target);
const ortam = new T.HemisphereLight('#27415f', '#0b1016', 1); D2.add(ortam);
// tekne
const tekne = new T.Group(); { const sh = new T.Shape(); sh.moveTo(-1.5, 0.45); sh.lineTo(1.9, 0.62); sh.lineTo(1.3, -0.3); sh.lineTo(-1.25, -0.3); const g = new T.ExtrudeGeometry(sh, { depth: 1.0, bevelEnabled: true, bevelSize: 0.16, bevelThickness: 0.16, bevelSegments: 2 }).translate(0, 0, -0.5); const ah = new T.MeshStandardMaterial({ color: '#e9dfcf', roughness: 0.8 }); const go = new T.Mesh(g, ah), kb = new T.Mesh(new T.BoxGeometry(0.95, 0.75, 0.8), new T.MeshStandardMaterial({ color: '#2f6f86' })), di = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 1.9), ah); kb.position.set(-0.45, 0.85, 0); di.position.set(0.35, 1.4, 0); tekne.add(go, kb, di); tekne.traverse((m) => (m.castShadow = m.receiveShadow = true)); } const tekneS = isikSprite(1.5, 1.2); tekneS.position.set(0.35, 2.35, 0); tekne.add(tekneS); D2.add(tekne);

// ---------- son işlem ----------
const hedef = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, samples: 4 });
const com = new EffectComposer(r, hedef); const rp = new RenderPass(D1, kam); com.addPass(rp); const bl = new UnrealBloomPass(new T.Vector2(W / 2, H / 2), 0.5, 0.65, 0.75); com.addPass(bl); com.addPass(new OutputPass());
const tuval = document.createElement('canvas'); tuval.width = W; tuval.height = H; document.body.append(tuval); const g2 = tuval.getContext('2d', { alpha: false });
const vin = g2.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.08); vin.addColorStop(0, 'rgba(0,0,0,0)'); vin.addColorStop(1, 'rgba(0,0,0,.55)');
const gren = document.createElement('canvas'); gren.width = gren.height = 256; { const x = gren.getContext('2d'), d = x.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = ras() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); } const grenP = g2.createPattern(gren, 'repeat');

const imlec = (x, y, h, a) => { g2.fillStyle = `rgba(255,190,120,${a})`; g2.shadowColor = 'rgba(255,150,70,.9)'; g2.shadowBlur = 26; g2.fillRect(x, y, 5, h); g2.shadowBlur = 0; };
function ciz(t) {
  let karart = 0, sahne = null;
  if (t >= 11.6 && t < 36) sahne = D1; else if (t >= 36 && t < 87.5) sahne = D2;
  if (sahne === D1) {
    const git = yum(ara(20.5, 37.5, t)), z = -git * 158;
    kam.fov = 50; kam.position.set(Math.sin(t * 0.22) * 0.9 * git, Math.cos(t * 0.19) * 0.6 * git, 9 + z); kam.lookAt(Math.sin(t * 0.3) * 1.2 * git, 0, z - 14);
    const dogus = yum(ara(11.6, 13.4, t)); isik1.position.set(Math.sin(t * 1.1) * 0.9 * git, Math.cos(t * 0.8) * 0.5 * git + Math.sin(t * 1.6) * 0.06, z); isik1.scale.setScalar(kar(0.35, 1.7, dogus) * (1 + Math.sin(t * 2.4) * 0.06)); isik1.material.opacity = dogus;
    const ac = yum(ara(20, 24.5, t)); toz.material.opacity = 0.75 * ac;
    for (const s of sozler) { const u = s.position.distanceTo(isik1.position), k = s.position.distanceTo(kam.position); s.material.opacity = ac * kis(0.13 + 1.1 * Math.exp(-u * 0.13)) * kis((k - 2.5) / 4); const ek = s.position.clone().project(kam); s.material.opacity *= kar(1, kis((ek.y + 0.52) / 0.16), kis((t - 22.5) / 1.5)); s.quaternion.copy(kam.quaternion); }
    karart = Math.max(ara(34.4, 35.9, t)); bl.strength = 0.55; bl.threshold = 0.75; r.toneMappingExposure = 1;
  }
  if (sahne === D2) {
    const s = yum(ara(68, 84, t)), ya = kar(-0.10, 0.075, ara(69, 86, t));
    U.t.value = t; U.safak.value = s; gunYon.set(-0.755 * Math.cos(ya), Math.sin(ya), -0.655 * Math.cos(ya)).normalize();
    const yan = yum(ara(YANMA, YANMA + 0.9, t)) * (t > YANMA && t < YANMA + 0.9 ? 0.75 + 0.25 * Math.sin(t * 60) : 1), lg = yan * (1 - yum(ara(76, 83, t)));
    tekne.scale.setScalar(0.85); U.lambaG.value = lg; const ia = -0.9 + (t - YANMA) * 0.52; isin.rotation.y = -ia; U.isinA.value = ia; lambaS.material.opacity = lg; lambaS.scale.setScalar(5 + 3.5 * Math.pow(Math.abs(Math.cos(ia - Math.atan2(kam.position.z, kam.position.x))), 24)); isin.visible = lg > 0.002; cam.visible = t > IKINCI + 6; cam.material.emissive.set('#ffb860'); cam.material.emissiveIntensity = lg * 0.8;
    bloklar(t);
    // ışığın yolu: örerken katın çevresinde döner, sonunda lambaya girer, sabah denize karışır
    const kat = t < YIKIM ? ara(40, 45.8, t) * BIR : ara(IKINCI, IKINCI + 6.6, t) * MAXK; let y = TABAN + 0.9 + kat * YUK, u = 3.6, a = t * 1.7;
    if (t < 40) { const g = yum(ara(36, 40, t)); y = kar(7, TABAN + 0.9, g); u = kar(16, 3.6, g); a = 40 * 1.7 - (40 - t) * 0.5; }
    const sar = Math.exp(-Math.pow((t - 48.5) / 1.6, 2)); if (t >= YIKIM && t < IKINCI) { y = kar(TABAN + 0.9 + BIR * YUK, TABAN + 0.9, yum(ara(YIKIM + 0.4, IKINCI, t))); u = kar(3.6, 5.6, sar); a = YIKIM * 1.7 + (t - YIKIM) * 0.35; const b2 = IKINCI * 1.7, fark = b2 - (YIKIM * 1.7 + (IKINCI - YIKIM) * 0.35); a += fark * yum(ara(IKINCI - 2, IKINCI, t)); }
    const gir = yum(ara(IKINCI + 5.8, YANMA, t)); u *= 1 - gir; y = kar(y, LP.y, gir);
    orb.position.set(Math.cos(a) * u, y + Math.sin(t * 2.1) * 0.08, Math.sin(a) * u);
    let og = 1 - yum(ara(YANMA - 0.2, YANMA + 0.5, t)); const cik = ara(77, 86, t); if (t > 76.5) { og = Math.sin(Math.PI * kis(cik)) ** 0.7 * 0.9; orb.position.set(kar(0, -18, yum(cik)), kar(LP.y, 3.6, yum(cik)) + Math.sin(cik * 7) * 0.5, kar(0, -30, yum(cik))); }
    orb.material.opacity = og; orbI.position.copy(orb.position); orbI.intensity = og * (t > 76 ? 10 : 70) * (1 - 0.45 * sar); U.orb.value.copy(orb.position); U.orbG.value = og; orb.scale.setScalar(2.2 * (1 - 0.3 * sar));
    // tekne
    const tk = ara(60, 86, t), tx = kar(62, 13.5, 1 - (1 - tk) ** 1.5), tz = kar(-60, 7.5, 1 - (1 - tk) ** 1.7); tekne.visible = t > 59.5; tekne.position.set(tx, 0.28 + Math.sin(t * 1.3) * 0.09, tz); tekne.rotation.set(Math.sin(t * 1.1) * 0.05, Math.atan2(-(67.5), -48) + Math.PI + 1.9 - 1.9, Math.sin(t * 1.5) * 0.04); tekneS.material.opacity = yum(ara(60, 62, t)) * (1 - s * 0.7); U.tekne.value.set(tx, 2.6, tz); U.tekneG.value = tekneS.material.opacity;
    { const e = 0.02, t2 = kis(tk + e); const nx = kar(62, 13.5, 1 - (1 - t2) ** 1.5) - tx, nz = kar(-60, 7.5, 1 - (1 - t2) ** 1.7) - tz; if (Math.hypot(nx, nz) > 1e-3) tekne.userData.y = Math.atan2(-nz, nx); tekne.rotation.y = tekne.userData.y ?? -2.2; }
    gunI.position.copy(gunYon).multiplyScalar(70).add(new T.Vector3(0, 6, 0)); gunI.target.position.set(0, 4, 0); gunI.intensity = 5 * yum(ara(72, 84, t)); ay.intensity = kar(0.75, 0.25, s);
    ortam.color.set('#35587f').lerp(new T.Color('#c39aa6'), s); ortam.groundColor.set('#10181f').lerp(new T.Color('#4b4a55'), s); ortam.intensity = kar(1.5, 2.3, s); D2.fog.color.set('#0b1828').lerp(new T.Color('#b57a68'), s);
    // kamera
    const K = [[36, 30, 5.5, 30, 0, 3.4, 0, 40], [42, 17, 4.2, 19, 0, 4.6, 0, 40], [46.2, 13, 3.4, 18.5, 0.6, 5.2, 0, 42], [50, 11, 2.7, 15, 1.2, 2.2, 0.5, 40], [54, 6, 3.0, 19, 0, 5.0, 0, 42], [58, -4, 4.2, 22, 0, 7.4, 0, 42], [63, -9, 6.5, 33, 3, 7.0, 0, 44], [70, 8, 4.6, 38, 3, 6.4, 0, 42], [78, 18, 3.6, 33, 1.5, 6.2, 0, 40], [88, 21, 3.2, 28, 1.0, 6.4, 0, 38]];
    let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const al = (j, n) => K[kis2(j, K.length - 1)][n], f = kis((t - K[i][0]) / (K[i + 1][0] - K[i][0])); const cr = (n) => { const a = al(i - 1, n), b = al(i, n), c = al(i + 1, n), d = al(i + 2, n); return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))); };
    const sr = t > YIKIM + 0.5 ? Math.exp(-(t - YIKIM - 0.5) * 1.6) * 0.10 : 0; kam.position.set(cr(1) + Math.sin(t * 47) * sr, cr(2) + Math.sin(t * 61) * sr, cr(3)); kam.lookAt(cr(4), cr(5), cr(6)); kam.fov = cr(7);
    karart = Math.max(1 - ara(36, 38, t), ara(85.3, 87.3, t)); bl.strength = kar(0.6, 0.16, s); bl.threshold = kar(0.75, 1.0, s); r.toneMappingExposure = kar(1.08, 0.8, s);
  }
  g2.globalAlpha = 1; g2.globalCompositeOperation = 'source-over'; g2.fillStyle = '#020509'; g2.fillRect(0, 0, W, H);
  if (sahne) { kam.updateProjectionMatrix(); rp.scene = sahne; com.render(); g2.globalAlpha = 1 - karart; g2.drawImage(r.domElement, 0, 0); g2.globalAlpha = 1; g2.fillStyle = vin; g2.fillRect(0, 0, W, H); }
  // yazılar
  g2.textBaseline = 'alphabetic';
  { let o = 0; for (const [a, b] of YAZI) o = Math.max(o, yum(ara(a, a + 0.7, t)) * (1 - yum(ara(b - 0.6, b, t)))); if (o && sahne === D2) { const q = g2.createLinearGradient(0, H - 330, 0, H); q.addColorStop(0, 'rgba(6,12,22,0)'); q.addColorStop(0.6, `rgba(6,12,22,${0.5 * o})`); q.addColorStop(1, `rgba(6,12,22,${0.62 * o})`); g2.fillStyle = q; g2.fillRect(0, H - 330, W, 330); } }
  for (const [a, b, m] of YAZI) { const o = yum(ara(a, a + 0.7, t)) * (1 - yum(ara(b - 0.6, b, t))); if (o <= 0) continue; g2.globalAlpha = o; g2.textAlign = 'center'; g2.font = '400 58px Spectral'; g2.shadowColor = 'rgba(0,0,0,.85)'; g2.shadowBlur = 22; g2.fillStyle = '#fff6e8'; g2.fillText(m, W / 2, H - 118); g2.fillText(m, W / 2, H - 118); g2.shadowBlur = 0; }
  g2.globalAlpha = 1; g2.textAlign = 'left';
  let son = null;
  for (const [a, b, m, hz, y] of DAKTILO) { if (t < a || t > b) continue; const n = Math.min(m.length, Math.floor((t - a) / hz)), o = 1 - yum(ara(b - 0.8, b, t)); g2.font = '300 76px Spectral'; const tam = g2.measureText(m).width, x = W / 2 - tam / 2; g2.fillStyle = `rgba(255,246,232,${o})`; g2.fillText(m.slice(0, n), x, y); son = [x + g2.measureText(m.slice(0, n)).width + 9, y - 58, n < m.length, o]; }
  if (t < 1) son = [W / 2, 400 - 58, false, 1];
  if (son && t < 10.9) imlec(son[0], son[1], 72, son[2] || Math.sin(t * 6.5) > -0.2 ? 1 : 0.08);
  if (t >= 10.9 && t < 13) { const e = yum(ara(10.9, 12.2, t)), x0 = son ? son[0] : 1130; ciz.x = ciz.x ?? 0; const bx = SONX(), h = kar(72, 5, e); imlec(kar(bx, W / 2 - 2, e), kar(SONY - 58, H / 2 - 2, e), h, 1 - yum(ara(12.2, 13, t))); }
  if (t > 87.5 && t < 92.3) { if (!son) son = [W / 2, H / 2 - 58, false, 1]; imlec(son[0], son[1], 72, (son[2] || Math.sin(t * 6.5) > -0.2 ? 1 : 0.08) * (1 - ara(91.6, 92.3, t))); }
  if (t > 92.4) { const o = yum(ara(92.4, 93.6, t)) * (1 - yum(ara(SURE - 1.3, SURE - 0.2, t))); g2.globalAlpha = o; g2.textAlign = 'center'; g2.fillStyle = '#fff6e8'; g2.font = '300 132px Spectral'; g2.fillText('Sabaha Kadar', W / 2, H / 2 + 10); g2.font = '400 32px Spectral'; g2.fillStyle = '#c9b79d'; g2.fillText('Yazan ve üreten: Claude. Görüntü, ses ve müzik kodla üretildi.', W / 2, H / 2 + 96); g2.globalAlpha = 1; }
  g2.globalCompositeOperation = 'overlay'; g2.globalAlpha = 0.055; const k = Math.round(t * 30); g2.save(); g2.translate((k * 97) % 256 - 256, (k * 61) % 256 - 256); g2.fillStyle = grenP; g2.fillRect(0, 0, W + 256, H + 256); g2.restore(); g2.globalAlpha = 1; g2.globalCompositeOperation = 'source-over';
}
const kis2 = (j, m) => Math.min(m, Math.max(0, j));
const SONY = DAKTILO[2][4]; const SONX = () => { g2.font = '300 76px Spectral'; const w = g2.measureText(DAKTILO[2][2]).width; return W / 2 + w / 2 + 9; };
window.kare = async (t) => { ciz(t); const b = await new Promise((c) => tuval.toBlob(c, 'image/jpeg', 0.95)); return b; };
window.parca = async (a, b, fps, no) => { for (let i = a; i < b; i++) { const bl = await window.kare(i / fps); await fetch(`/kare?no=${no}`, { method: 'POST', body: bl }); } };
window.hazir = true;
