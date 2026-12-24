// Filmin bütün sesi: piyano, yaylı, deniz, bloklar, tuşlar. Örnek dosya yok, her şey hesapla üretilir.
import fs from 'node:fs'; import { SURE, DAKTILO, YIKIM, IKINCI, YANMA } from './zaman.js';
const SR = 48000, N = Math.round(SURE * SR), P2 = Math.PI * 2;
const kuru = [new Float32Array(N), new Float32Array(N)], yanki = [new Float32Array(N), new Float32Array(N)];
let _s = 5; const ras = () => ((_s = (_s * 16807) % 2147483647) / 2147483647), gur = () => ras() * 2 - 1;
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const koy = (t, L, f, pan = 0, k = 1, y = 0.4) => { const b = Math.round(t * SR), n = Math.round(L * SR), l = Math.cos((pan + 1) * Math.PI / 4) * k, r = Math.sin((pan + 1) * Math.PI / 4) * k; for (let i = 0; i < n && b + i < N; i++) { if (b + i < 0) continue; const v = f(i / SR, i); kuru[0][b + i] += v * l; kuru[1][b + i] += v * r; yanki[0][b + i] += v * l * y; yanki[1][b + i] += v * r * y; } };
const piyano = (t, m, g = 0.2, L = 5, pan = (m - 66) / 40) => { const f = hz(m), pr = []; for (let k = 1; k <= 9 && f * k < 9000; k++) pr.push([f * k * Math.sqrt(1 + 0.0004 * k * k), Math.exp(-k * 0.62) * (k % 7 ? 1 : 0.3), 0.7 + k * 0.55 + f / 900, ras() * 0.4]); koy(t, L, (x) => { let v = 0; for (const [q, a, d, h] of pr) v += a * Math.exp(-x * d * 0.62) * Math.sin(P2 * q * x + h); v += gur() * 0.05 * Math.exp(-x * 90); return v * g * Math.min(1, x * 260) * Math.min(1, (L - x) * 6); }, pan, 1, 0.75); };
const yayli = (t, L, notalar, g = 0.05, ac = 1.6, parlak = 1) => { for (const m of notalar) for (const [dt, pan] of [[-0.06, -0.7], [0.05, 0.7], [0, 0]]) { const f = hz(m + dt), h = Array.from({ length: 9 }, (_, i) => ras() * 6.28), vf = 4.4 + ras(); koy(t, L, (x) => { const e = Math.min(1, x / ac) ** 1.5 * Math.min(1, (L - x) / 1.8), vib = Math.sin(P2 * vf * x) * 0.0028 * f / vf * Math.min(1, x / 2); let v = 0; for (let k = 1; k <= 8; k++) v += Math.sin(P2 * f * k * x + h[k] + k * vib) / k * Math.exp(-(k - 1) * (0.75 - 0.35 * parlak * e)); return v * e * g; }, pan, 0.6, 0.8); } };
const bas = (t, L, m, g = 0.16) => koy(t, L, (x) => (Math.sin(P2 * hz(m) * x) + 0.25 * Math.sin(P2 * hz(m) * 2 * x)) * g * Math.min(1, x / 0.5) * Math.min(1, (L - x) / 1.2), 0, 1, 0.1);
const can = (t, m, g = 0.04, pan = gur() * 0.8) => koy(t, 3.5, (x) => Math.sin(P2 * hz(m) * x + 1.4 * Math.exp(-x * 5) * Math.sin(P2 * hz(m) * 3.01 * x)) * Math.exp(-x * 1.7) * g * Math.min(1, x * 300), pan, 1, 1.3);
const tik = (t, g = 0.12) => { const f = 1500 + ras() * 900; let a = 0; koy(t, 0.09, (x) => { a += 0.45 * (gur() - a); return (a * Math.exp(-x * 170) + 0.35 * Math.sin(P2 * f * 0.12 * x) * Math.exp(-x * 75)) * g; }, gur() * 0.15, 1, 0.35); };
const tak = (t, g, pan) => { const f = 150 + ras() * 190; let a = 0; koy(t, 0.35, (x) => { a += 0.25 * (gur() - a); return (Math.sin(P2 * f * x * (1 + 0.25 * Math.exp(-x * 60))) * Math.exp(-x * 26) + 0.5 * Math.sin(P2 * f * 2.7 * x) * Math.exp(-x * 42) + a * 0.9 * Math.exp(-x * 80)) * g; }, pan, 1, 0.45); };

// daktilo
for (const [a, , m, h] of DAKTILO) for (let i = 0; i < m.length; i++) if (m[i] !== ' ') tik(a + (i + 1) * h + ras() * 0.015, 0.5 + ras() * 0.16);
// doğuş
yayli(11.2, 11.5, [57, 64, 69], 0.022, 3, 0.3); can(12.3, 88, 0.05, 0); can(12.7, 83, 0.03, -0.3);
piyano(14.2, 69, 0.2); piyano(15.4, 64, 0.13); piyano(17.6, 72, 0.18); piyano(18.8, 71, 0.15); piyano(20, 64, 0.14);
// kelimeler: Am F C G
[[21, 45, [57, 64, 67, 72]], [24.6, 41, [57, 60, 65, 72]], [28.2, 48, [55, 60, 64, 71]], [31.8, 43, [55, 59, 62, 69]]].forEach(([t, b, n], i) => { yayli(t, 5, n, 0.024 + i * 0.004, 1.4, 0.5); bas(t, 4.4, b, 0.12); [0, 0.6, 1.2, 1.8, 2.4, 3].forEach((d, j) => piyano(t + d, n[(j * 2 + i) % 4] + 12, 0.10 + 0.02 * i, 3)); });
for (let t = 21.5; t < 34.5; t += 0.24 + ras() * 0.3) can(t, [81, 84, 86, 88, 91, 93][Math.floor(ras() * 6)], 0.010 + 0.016 * ras());
// deniz
{ let a = 0, b = 0, c = 0, a2 = 0, b2 = 0; for (let i = Math.round(35.5 * SR); i < 88 * SR; i++) { const t = i / SR, e = Math.min(1, (t - 35.5) / 3, (88 - t) / 3), w = 0.45 + 0.35 * Math.sin(P2 * t / 7.3) + 0.2 * Math.sin(P2 * t / 4.1 + 1), w2 = 0.45 + 0.35 * Math.sin(P2 * t / 6.1 + 2); const n = gur(), m = gur(); a += 0.05 * (n - a); b += 0.012 * (n - b); a2 += 0.05 * (m - a2); b2 += 0.012 * (m - b2); c += 0.3 * (gur() - c); kuru[0][i] += e * ((a - b) * 0.20 * w + b * 0.35 + c * 0.010 * w * w); kuru[1][i] += e * ((a2 - b2) * 0.20 * w2 + b2 * 0.35 + c * 0.010 * w2 * w2); } }
// ilk deneme: umutlu, gittikçe sıkışan
[[37.2, 45, [57, 60, 64]], [40, 41, [57, 60, 65]], [42.6, 43, [55, 59, 62, 67]], [44.8, 44, [56, 59, 64, 68]]].forEach(([t, b, n], i) => { yayli(t, 3.6, n, 0.026 + i * 0.006, 1, 0.5); bas(t, 2.9, b, 0.13); });
for (let i = 0, t = 40.2; t < 46.3; i++, t += 0.3) piyano(t, [69, 72, 76, 72, 77, 72, 74, 79][i % 8] + (t > 44.8 ? -1 : 0), 0.08 + i * 0.004, 1.6);
for (let i = 0; i < 95; i++) tak(41.0 + ras() * 5.5, 0.07 + ras() * 0.05, gur() * 0.5);
// yıkım
{ let a = 0, b = 0; koy(YIKIM, 4.5, (x) => { a += (0.10 * Math.exp(-x * 1.2) + 0.01) * (gur() - a); b += 0.02 * (a - b); return (a * 1.1 + b * 4) * Math.min(1, x / 0.7) * Math.exp(-Math.max(0, x - 0.8) * 1.5) * 0.75; }, 0, 1, 0.4); for (let i = 0; i < 130; i++) tak(YIKIM + 0.25 + ras() ** 0.8 * 2.4, 0.10 + ras() * 0.13, gur() * 0.8); koy(YIKIM + 0.9, 3, (x) => Math.sin(P2 * (46 * x + 10 * (1 - Math.exp(-x * 5)))) * Math.exp(-x * 2.1) * 0.5, 0, 1, 0.3); }
piyano(48.6, 57, 0.17); piyano(49.8, 56, 0.13); piyano(51.6, 57, 0.2); piyano(51.6, 64, 0.14);
// ikinci deneme: aynı tema, bu kez yükseliyor
[[52, 41, [60, 65, 69]], [54, 43, [59, 62, 67, 71]], [56, 45, [60, 64, 69, 72]], [57.8, 43, [59, 65, 67, 74]]].forEach(([t, b, n], i) => { yayli(t, 2.9, n, 0.030 + i * 0.010, 0.9, 0.7); bas(t, 2.2, b, 0.15 + i * 0.015); });
for (let i = 0, t = 52; t < 59.3; i++, t += 0.25) piyano(t, [69, 72, 77, 81, 71, 74, 79, 83, 72, 76, 81, 84, 74, 77, 79, 86][(Math.floor(i / 2) % 4) + 4 * Math.min(3, Math.floor((t - 52) / 1.95))], 0.09 + i * 0.004, 1.8);
for (let i = 0; i < 150; i++) tak(IKINCI + 1.1 + ras() * 6.3, 0.06 + ras() * 0.05, gur() * 0.5);
// fener yanar
{ let a = 0; koy(YANMA - 1.2, 1.4, (x) => { a += (0.02 + 0.25 * (x / 1.4) ** 2) * (gur() - a); return a * (x / 1.4) ** 2 * 0.35; }, 0, 1, 0.6); koy(YANMA, 5, (x) => (Math.sin(P2 * 65.4 * x) + 0.4 * Math.sin(P2 * 32.7 * x)) * Math.exp(-x * 1.0) * 0.42 * Math.min(1, x * 60), 0, 1, 0.5); }
[48, 55, 60, 64, 67, 72, 76, 84].forEach((m, i) => piyano(YANMA + i * 0.035, m, 0.24, 7)); yayli(YANMA, 6.2, [60, 64, 67, 72, 76, 79], 0.050, 0.5, 1); bas(YANMA, 6, 36, 0.24); [91, 96, 88, 98].forEach((m, i) => can(YANMA + 0.2 + i * 0.33, m, 0.04));
[[61.5, 79], [62.3, 76], [63.1, 74], [64.3, 72]].forEach(([t, m]) => piyano(t, m, 0.19));
yayli(65, 5.6, [57, 64, 69, 71], 0.030, 1.2, 0.4); bas(65, 5, 45, 0.13); piyano(66, 71, 0.17); piyano(67.4, 69, 0.13);
// sabah
[[70, 41, [60, 65, 69, 76], 3.6], [73.2, 48, [60, 64, 67, 76], 3.6], [76.4, 43, [59, 62, 67, 74], 3.4], [79.4, 45, [60, 64, 69, 72], 2.6], [81.6, 41, [57, 65, 69, 72, 77], 2.8], [84, 48, [55, 60, 64, 67, 76, 79], 5.4]].forEach(([t, b, n, L], i) => { yayli(t, L + 0.6, n, 0.026 + i * 0.0045, 1.1, 0.5 + i * 0.1); bas(t, L, b, 0.14 + i * 0.012); [0, 0.8, 1.6, 2.4].forEach((d, j) => d < L - 0.6 && piyano(t + d, n[(j + 1) % n.length] + 12, 0.13 + i * 0.01, 4)); });
[[74.6, 79], [75.6, 76], [77.2, 74], [80, 72], [81.6, 77], [82.6, 76], [83.2, 74], [84, 72], [84, 84]].forEach(([t, m]) => piyano(t, m, 0.22, 5));
for (const [t, p] of [[72.6, -0.6], [73.1, -0.5], [77.9, 0.7], [78.35, 0.65], [78.7, 0.6], [82.9, -0.2]]) koy(t, 0.42, (x) => { const f = 1150 + 900 * Math.sin(Math.PI * Math.min(1, x / 0.36)) ** 1.5; koy.h = (x === 0 ? 0 : koy.h) + f / SR; return (Math.sin(P2 * koy.h) + 0.35 * Math.sin(P2 * 2 * koy.h)) * Math.sin(Math.PI * x / 0.42) ** 1.4 * 0.028; }, p, 1, 2.2);
// son
piyano(90.4, 76, 0.16); piyano(91.2, 74, 0.14); [48, 55, 60, 64, 67, 72].forEach((m, i) => piyano(92.5 + i * 0.07, m, 0.19, 5.4)); yayli(92.5, 5.2, [60, 64, 67], 0.022, 1, 0.3);

// yankı: 8 hatlı geri beslemeli gecikme ağı
{ const u = [1931, 2213, 2521, 2903, 3259, 3581, 3989, 4337].map((x) => Math.round(x * 1.35)), h = u.map((n) => new Float32Array(n)), i_ = u.map(() => 0), lp = u.map(() => 0), o = new Float32Array(8); let hl = 0, hr = 0; for (let i = 0; i < N; i++) { let top = 0; for (let k = 0; k < 8; k++) { const v = h[k][i_[k]]; lp[k] += 0.38 * (v - lp[k]); o[k] = lp[k]; top += o[k]; } const l = (o[0] - o[2] + o[4] - o[6]) * 0.34, r = (o[1] - o[3] + o[5] - o[7]) * 0.34; hl += 0.012 * (l - hl); hr += 0.012 * (r - hr); kuru[0][i] += l - hl; kuru[1][i] += r - hr; for (let k = 0; k < 8; k++) { h[k][i_[k]] = (k % 2 ? yanki[1][i] : yanki[0][i]) * 0.5 + (o[k] - top * 0.25) * 0.86; i_[k] = (i_[k] + 1) % u[k]; } } }
let tepe = 0; for (const k of kuru) for (let i = 0; i < N; i++) { k[i] = Math.tanh(k[i] * 1.15); tepe = Math.max(tepe, Math.abs(k[i])); }
const buf = Buffer.alloc(44 + N * 4); buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { const s = Math.min(1, (SURE - i / SR) / 1.2) / tepe * 0.89; buf.writeInt16LE(Math.round(kuru[0][i] * s * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(kuru[1][i] * s * 32767), 46 + i * 4); }
fs.writeFileSync('cikti/ses.wav', buf);
