/**
 * Palma real (Roystonea regia) en 3D en las posiciones exactas del levantamiento (puntos "PAL").
 * Tronco liso gris claro con abultamiento y anillos, capitel (crownshaft) verde, ~16 hojas pinnadas
 * arqueadas con foliolos en dos planos (textura de foliolos con transparencia).
 * Salida: public/secciones/palmas.glb
 */
import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'node:fs';
import { Glb } from './glb-writer.mjs';
import { cargarDTM } from './dtm.mjs';

const T = cargarDTM();
const H0 = +T.h0(0, 0).toFixed(2);
const L = JSON.parse(readFileSync('build/levantamiento.json', 'utf8'));
const OFF = 1.74;
const palmas = L.puntos.filter((p) => p[3] === 'PAL');
const rnd = ((s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296))(777);

const G = { tronco: { P: [], N: [], UV: [], C: [], I: [], n: 0 }, capitel: { P: [], N: [], UV: [], C: [], I: [], n: 0 }, hoja: { P: [], N: [], UV: [], C: [], I: [], n: 0 } };
const V = (m, p, nrm, uv, c = [255, 255, 255, 255]) => { const A = G[m]; A.P.push(p[0], p[2], -p[1]); A.N.push(nrm[0], nrm[2], -nrm[1]); A.UV.push(uv[0], uv[1]); A.C.push(...c); return A.n++; };

for (const [e, n, z] of palmas) {
  const z0 = Math.min(z + OFF - H0, T.h(e, n) - H0) - 0.1;
  const H = 9.5 + rnd() * 3.5; // altura del tronco
  const rot = rnd() * Math.PI * 2;
  const lean = [(rnd() - 0.5) * 0.04, (rnd() - 0.5) * 0.04];
  const tono = Math.round(200 + rnd() * 40);
  /* ---- tronco: torno de 14 lados, abultado a media altura ---- */
  const S = 14, R = 24;
  const r = (t) => 0.27 + 0.07 * Math.exp(-((t - 0.32) ** 2) / 0.03) - 0.05 * t;
  const base = G.tronco.n;
  for (let j = 0; j <= R; j++) {
    const t = j / R, zz = z0 + t * H, cx = e + lean[0] * t * H, cy = n + lean[1] * t * H;
    const anillo = 0.85 + 0.15 * Math.abs(Math.sin(t * 60)); // anillos de las hojas caídas
    for (let i = 0; i <= S; i++) {
      const a = (i / S) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      V('tronco', [cx + ca * r(t), cy + sa * r(t), zz], [ca, sa, 0], [i / S, t * H], [Math.round(tono * anillo), Math.round(tono * anillo), Math.round((tono - 8) * anillo), 255]);
    }
  }
  for (let j = 0; j < R; j++) for (let i = 0; i < S; i++) { const a = base + j * (S + 1) + i, b = a + S + 1; G.tronco.I.push(a, a + 1, b + 1, a, b + 1, b); }
  /* ---- capitel verde liso ---- */
  const ct = [e + lean[0] * H, n + lean[1] * H, z0 + H];
  const HC = 1.7, bc = G.capitel.n;
  for (let j = 0; j <= 6; j++) {
    const t = j / 6, rr = 0.24 + 0.05 * Math.sin(t * Math.PI) - 0.08 * t;
    for (let i = 0; i <= S; i++) { const a = (i / S) * Math.PI * 2; V('capitel', [ct[0] + Math.cos(a) * rr, ct[1] + Math.sin(a) * rr, ct[2] + t * HC], [Math.cos(a), Math.sin(a), 0], [i / S, t]); }
  }
  for (let j = 0; j < 6; j++) for (let i = 0; i < S; i++) { const a = bc + j * (S + 1) + i, b = a + S + 1; G.capitel.I.push(a, a + 1, b + 1, a, b + 1, b); }
  /* ---- hojas: raquis arqueado; dos cintas de foliolos en V ---- */
  const top = [ct[0], ct[1], ct[2] + HC];
  const NH = 15;
  for (let h = 0; h < NH; h++) {
    const az = rot + (h / NH) * Math.PI * 2 + (rnd() - 0.5) * 0.3;
    const elev = 0.95 - (h % 3) * 0.32 - rnd() * 0.2; // hojas jóvenes arriba, viejas colgando
    const Lh = 3.4 + rnd() * 0.9, SEG = 10;
    const dir = [Math.cos(az), Math.sin(az)];
    const pts = [];
    for (let k = 0; k <= SEG; k++) {
      const t = k / SEG, s = t * Lh;
      // arco: sube con la elevación inicial y cae por gravedad
      const ang = elev - t * t * 1.9;
      const px = Math.cos(ang), pz = Math.sin(ang);
      const prev = pts.length ? pts[pts.length - 1] : [top[0], top[1], top[2]];
      const dl = Lh / SEG;
      pts.push(k === 0 ? [...top] : [prev[0] + dir[0] * px * dl, prev[1] + dir[1] * px * dl, prev[2] + pz * dl]);
      void s;
    }
    const lat = [-dir[1], dir[0]];
    for (const lado of [-1, 1]) {
      const bh = G.hoja.n;
      for (let k = 0; k <= SEG; k++) {
        const t = k / SEG, w = 0.15 + 0.62 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.9); // ancho de foliolos
        const p = pts[k];
        // foliolos en V (plumosos): cada cinta sube un poco
        const q = [p[0] + lat[0] * lado * w, p[1] + lat[1] * lado * w, p[2] + w * 0.35 - t * 0.1];
        const nn = [lat[0] * lado * -0.3, lat[1] * lado * -0.3, 0.95];
        V('hoja', p, nn, [t, 0.5], [255, 255, 255, 255]);
        V('hoja', q, nn, [t, lado < 0 ? 0 : 1], [255, 255, 255, 255]);
      }
      for (let k = 0; k < SEG; k++) { const a = bh + k * 2; G.hoja.I.push(a, a + 2, a + 3, a, a + 3, a + 1); }
    }
  }
}

/* ---- textura de foliolos (hoja pinnada vista de un lado): u a lo largo, v de lado a lado ---- */
let foliolos = '';
for (let i = 0; i < 90; i++) {
  const x = 6 + i * 11.3, ang = 14 + (i % 2) * 8;
  const largo = 118 - Math.abs(i - 45) * 0.9;
  for (const sgn of [-1, 1]) {
    const x2 = x + Math.cos((ang * Math.PI) / 180) * largo * 0.55, y2 = 128 + sgn * Math.sin(((70 - ang) * Math.PI) / 180) * largo;
    const g = 80 + ((i * 37) % 40);
    foliolos += `<path d="M${x},128 Q${(x + x2) / 2 + 6},${(128 + y2) / 2} ${x2},${y2}" stroke="rgb(${g - 20},${g + 40},${Math.round(g * 0.4)})" stroke-width="${4.2 - Math.abs(i - 45) * 0.03}" stroke-linecap="round" fill="none"/>`;
  }
}
const hojaPng = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="256"><rect width="1024" height="256" fill="none"/>${foliolos}<line x1="0" y1="128" x2="1024" y2="128" stroke="#7d8a3a" stroke-width="5"/></svg>`)).png().toBuffer();

const g = new Glb();
const tex = g.image(hojaPng, 'image/png');
const mats = {
  tronco: { doubleSided: true, pbrMetallicRoughness: { baseColorFactor: [0.86, 0.85, 0.81, 1], metallicFactor: 0, roughnessFactor: 0.8 } },
  capitel: { pbrMetallicRoughness: { baseColorFactor: [0.33, 0.47, 0.18, 1], metallicFactor: 0, roughnessFactor: 0.55 } },
  hoja: { alphaMode: 'MASK', alphaCutoff: 0.4, doubleSided: true, pbrMetallicRoughness: { baseColorFactor: [1.0, 1.0, 0.92, 1], baseColorTexture: { index: tex }, metallicFactor: 0, roughnessFactor: 0.7 } },
};
const prims = [];
for (const [k, m] of Object.entries(mats)) {
  const A = G[k]; if (!A.n) continue;
  g.j.materials.push({ name: k, ...m });
  prims.push({ attributes: { POSITION: g.acc(new Float32Array(A.P), 'VEC3', { target: 34962, minmax: true }), NORMAL: g.acc(new Float32Array(A.N), 'VEC3', { target: 34962 }), TEXCOORD_0: g.acc(new Float32Array(A.UV), 'VEC2', { target: 34962 }), COLOR_0: g.acc(new Uint8Array(A.C), 'VEC4', { target: 34962, normalized: true }) }, indices: g.acc(new Uint32Array(A.I), 'SCALAR', { target: 34963 }), material: g.j.materials.length - 1 });
}
g.j.meshes.push({ name: 'Palmas', primitives: prims });
g.j.nodes.push({ name: 'Palmas', mesh: 0 });
g.j.scenes[0].nodes.push(0);
const bytes = g.write('public/secciones/palmas.glb');
writeFileSync('build/palmas.json', JSON.stringify(palmas.map((p) => [p[0], p[1]])));
console.log('palmas', palmas.length, (bytes / 1024).toFixed(0), 'KB');
