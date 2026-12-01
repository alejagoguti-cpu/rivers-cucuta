/**
 * Especies arbóreas típicas de Cúcuta, modeladas en 3D (tronco, ramas, copa con racimos de hojas),
 * para renderizar sus impostores (tools/imp-rc.mjs). Salida: build/trees_rc/<especie>.glb
 * Texturas de hoja/flor dibujadas (SVG → PNG con transparencia) y embebidas en cada GLB.
 */
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { Glb } from './glb-writer.mjs';

const OUT = 'build/trees_rc/';
mkdirSync(OUT, { recursive: true });
let seed = 1;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const R = (a, b) => a + rnd() * (b - a);

/* ---------- texturas de racimo de hojas ---------- */
async function racimo({ hojas, largo, ancho, colores, flores = null, nFlores = 0, folioloso = false }) {
  let s = '';
  const W = 512;
  for (let i = 0; i < hojas; i++) {
    const cx = 256 + (rnd() - 0.5) * 380, cy = 256 + (rnd() - 0.5) * 380;
    if (Math.hypot(cx - 256, cy - 256) > 210) continue;
    const ang = rnd() * 360, L = largo * R(0.75, 1.2), A = ancho * R(0.8, 1.15);
    const col = colores[Math.floor(rnd() * colores.length)];
    if (folioloso) {
      // hoja compuesta: raquis con foliolos pequeños (flamboyán, samán)
      s += `<g transform="translate(${cx},${cy}) rotate(${ang})"><line x1="0" y1="0" x2="${L}" y2="0" stroke="${col}" stroke-width="2.5"/>`;
      for (let k = 6; k < L; k += 6) s += `<ellipse cx="${k}" cy="-5" rx="4.5" ry="2.6" fill="${col}"/><ellipse cx="${k}" cy="5" rx="4.5" ry="2.6" fill="${col}"/>`;
      s += '</g>';
    } else {
      s += `<g transform="translate(${cx},${cy}) rotate(${ang})"><path d="M0,0 Q${L * 0.45},${-A} ${L},0 Q${L * 0.45},${A} 0,0 Z" fill="${col}"/><line x1="2" y1="0" x2="${L * 0.92}" y2="0" stroke="rgba(255,255,230,0.35)" stroke-width="1.1"/></g>`;
    }
  }
  for (let i = 0; i < nFlores; i++) {
    const cx = 256 + (rnd() - 0.5) * 340, cy = 256 + (rnd() - 0.5) * 340;
    if (Math.hypot(cx - 256, cy - 256) > 200) continue;
    const col = flores[Math.floor(rnd() * flores.length)];
    for (let k = 0; k < 5; k++) s += `<circle cx="${cx + R(-9, 9)}" cy="${cy + R(-9, 9)}" r="${R(3.5, 6.5)}" fill="${col}"/>`;
  }
  return sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${W}">${s}</svg>`)).png().toBuffer();
}

/* ---------- geometría ---------- */
function malla() { return { P: [], N: [], UV: [], I: [], n: 0 }; }
function cilindro(m, a, b, r0, r1, lados = 8) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d), z = d.map((v) => v / L);
  const t = Math.abs(z[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  let x = [z[1] * t[2] - z[2] * t[1], z[2] * t[0] - z[0] * t[2], z[0] * t[1] - z[1] * t[0]]; const xl = Math.hypot(...x); x = x.map((v) => v / xl);
  const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
  const base = m.n;
  for (const [p, r, v] of [[a, r0, 0], [b, r1, 1]]) for (let i = 0; i <= lados; i++) {
    const ang = (i / lados) * Math.PI * 2, c = Math.cos(ang), s = Math.sin(ang);
    const nn = [x[0] * c + y[0] * s, x[1] * c + y[1] * s, x[2] * c + y[2] * s];
    m.P.push(p[0] + nn[0] * r, p[1] + nn[1] * r, p[2] + nn[2] * r); m.N.push(...nn); m.UV.push(i / lados, v * L); m.n++;
  }
  for (let i = 0; i < lados; i++) { const a0 = base + i, b0 = a0 + lados + 1; m.I.push(a0, a0 + 1, b0 + 1, a0, b0 + 1, b0); }
}
/** tarjeta de follaje centrada en c, tamaño s, orientación aleatoria; normal = hacia afuera de la copa */
function tarjeta(m, c, s, centro, plana = false) {
  const out = [c[0] - centro[0], c[1] - centro[1], c[2] - centro[2]]; const ol = Math.hypot(...out) || 1; const n = out.map((v) => v / ol);
  // base ortonormal aleatoria
  let u = plana ? [Math.cos(R(0, 6.28)), R(-0.15, 0.15), Math.sin(R(0, 6.28))] : [R(-1, 1), R(-1, 1), R(-1, 1)];
  const ul = Math.hypot(...u); u = u.map((v) => v / ul);
  let v = plana ? [-u[2], 0, u[0]] : [R(-1, 1), R(-1, 1), R(-1, 1)];
  v = v.map((x, i) => x - u[i] * (u[0] * v[0] + u[1] * v[1] + u[2] * v[2])); const vl = Math.hypot(...v) || 1; v = v.map((x) => x / vl);
  if (plana) { u = [u[0], 0, u[2]]; const l2 = Math.hypot(...u); u = u.map((x) => x / l2); const tl = R(0.35, 0.9); v = [-u[2] * Math.cos(tl), Math.sin(tl) * (rnd() < 0.5 ? 1 : -1), u[0] * Math.cos(tl)]; }
  const h = s / 2, base = m.n;
  for (const [a, b, tu, tv] of [[-1, -1, 0, 0], [1, -1, 1, 0], [1, 1, 1, 1], [-1, 1, 0, 1]]) {
    m.P.push(c[0] + (u[0] * a + v[0] * b) * h, c[1] + (u[1] * a + v[1] * b) * h, c[2] + (u[2] * a + v[2] * b) * h);
    const nn = [n[0] * 0.75 + (plana ? 0 : 0), n[1] * 0.75 + 0.25, n[2] * 0.75]; const l = Math.hypot(...nn); m.N.push(nn[0] / l, nn[1] / l, nn[2] / l);
    m.UV.push(tu, tv); m.n++;
  }
  m.I.push(base, base + 1, base + 2, base, base + 2, base + 3);
}
/** punto aleatorio en un elipsoide (y arriba), sesgado hacia la cáscara */
const enElipsoide = (c, rx, ry, rz, shell = 0.55) => { for (;;) { const p = [R(-1, 1), R(-1, 1), R(-1, 1)]; const d = Math.hypot(...p); if (d > 1 || d < shell) continue; return [c[0] + p[0] * rx, c[1] + p[1] * ry, c[2] + p[2] * rz]; } };

async function escribir(nombre, partes) {
  const g = new Glb(); const prims = [];
  for (const pt of partes) {
    const m = pt.m; if (!m.n) continue;
    const mat = { name: pt.nombre, doubleSided: true, pbrMetallicRoughness: { baseColorFactor: pt.color || [1, 1, 1, 1], metallicFactor: 0, roughnessFactor: 0.85 } };
    if (pt.tex) { mat.pbrMetallicRoughness.baseColorTexture = { index: g.image(pt.tex, 'image/png') }; mat.alphaMode = 'MASK'; mat.alphaCutoff = 0.5; }
    g.j.materials.push(mat);
    prims.push({ attributes: { POSITION: g.acc(new Float32Array(m.P), 'VEC3', { target: 34962, minmax: true }), NORMAL: g.acc(new Float32Array(m.N), 'VEC3', { target: 34962 }), TEXCOORD_0: g.acc(new Float32Array(m.UV), 'VEC2', { target: 34962 }) }, indices: g.acc(new Uint32Array(m.I), 'SCALAR', { target: 34963 }), material: g.j.materials.length - 1 });
  }
  g.j.meshes.push({ name: nombre, primitives: prims }); g.j.nodes.push({ name: nombre, mesh: 0 }); g.j.scenes[0].nodes.push(0);
  const b = g.write(OUT + nombre + '.glb');
  console.log(nombre, (b / 1024).toFixed(0), 'KB', partes.map((p) => p.nombre + ':' + p.m.I.length / 3).join(' '));
}

/** árbol frondoso genérico parametrizado */
async function frondoso(nombre, o) {
  seed = o.seed;
  const tronco = malla(), hojas = malla();
  const top = [R(-0.2, 0.2), o.fuste, R(-0.2, 0.2)];
  cilindro(tronco, [0, 0, 0], top, o.rTronco, o.rTronco * 0.7, 10);
  const centro = [top[0], o.fuste + o.ry * o.subeCopa, top[2]];
  // ramas principales hacia la copa
  for (let i = 0; i < o.ramas; i++) {
    const a = (i / o.ramas) * Math.PI * 2 + R(-0.3, 0.3);
    const fin = [centro[0] + Math.cos(a) * o.rx * R(0.45, 0.8), centro[1] + R(-0.2, 0.5) * o.ry, centro[2] + Math.sin(a) * o.rz * R(0.45, 0.8)];
    const medio = [(top[0] + fin[0]) / 2, top[1] + (fin[1] - top[1]) * 0.45, (top[2] + fin[2]) / 2];
    cilindro(tronco, top, medio, o.rTronco * 0.55, o.rTronco * 0.35, 6);
    cilindro(tronco, medio, fin, o.rTronco * 0.35, o.rTronco * 0.12, 5);
  }
  for (let i = 0; i < o.tarjetas; i++) tarjeta(hojas, enElipsoide(centro, o.rx, o.ry, o.rz, o.shell ?? 0.5), o.tam * R(0.8, 1.2), centro, o.plana);
  const tex = await racimo(o.hoja);
  await escribir(nombre, [{ nombre: 'tronco', m: tronco, color: o.colorTronco }, { nombre: 'hojas', m: hojas, tex }]);
}

/* ---------- especies ---------- */
// Mango (Mangifera indica): copa densa en domo, verde oscuro brillante, hoja lanceolada larga
await frondoso('mango', { seed: 11, fuste: 2.4, rTronco: 0.32, ramas: 5, rx: 4.6, ry: 3.6, rz: 4.4, subeCopa: 0.85, tarjetas: 420, tam: 2.0, colorTronco: [0.32, 0.26, 0.21, 1],
  hoja: { hojas: 140, largo: 72, ancho: 13, colores: ['#1f3d17', '#26491b', '#2f5520', '#3a6427', '#1a3313'] } });
// Oití / ficus (Licania tomentosa / Ficus benjamina): copa redonda compacta, hoja pequeña verde medio
await frondoso('oiti', { seed: 23, fuste: 2.0, rTronco: 0.26, ramas: 6, rx: 3.6, ry: 3.4, rz: 3.6, subeCopa: 0.9, tarjetas: 380, tam: 1.6, colorTronco: [0.5, 0.48, 0.44, 1],
  hoja: { hojas: 260, largo: 30, ancho: 9, colores: ['#3d6b2a', '#4a7a31', '#345f24', '#55873a'] } });
// Flamboyán (Delonix regia): paraguas ancho y plano, follaje fino, racimos rojo-naranja
await frondoso('flamboyan', { seed: 37, fuste: 3.2, rTronco: 0.3, ramas: 7, rx: 6.2, ry: 1.9, rz: 6.0, subeCopa: 0.55, tarjetas: 380, tam: 2.4, plana: true, shell: 0.3, colorTronco: [0.42, 0.38, 0.33, 1],
  hoja: { hojas: 230, largo: 70, ancho: 0, folioloso: true, colores: ['#4d7a2c', '#5a8a33', '#3f6a25'], flores: ['#d8341c', '#e2461f', '#c42a17', '#f05a22'], nFlores: 70 } });
// Guayacán amarillo / cañaguate (Handroanthus chrysanthus): copa redondeada, floración amarilla
await frondoso('guayacan', { seed: 41, fuste: 2.8, rTronco: 0.24, ramas: 5, rx: 3.4, ry: 2.8, rz: 3.3, subeCopa: 0.7, tarjetas: 300, tam: 1.7, colorTronco: [0.38, 0.33, 0.27, 1],
  hoja: { hojas: 80, largo: 40, ancho: 12, colores: ['#55782e', '#628536'], flores: ['#f2c21b', '#f7d43a', '#e9b313', '#fbe063'], nFlores: 120 } });
// Almendro (Terminalia catappa): pisos horizontales tipo pagoda, hoja grande, algunas rojizas
{
  seed = 53;
  const tronco = malla(), hojas = malla();
  cilindro(tronco, [0, 0, 0], [0, 9, 0], 0.3, 0.12, 10);
  const centro = [0, 6, 0];
  for (const [y, r] of [[3.6, 5.2], [5.4, 4.4], [7.0, 3.4], [8.4, 2.2]]) {
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + y; cilindro(tronco, [0, y, 0], [Math.cos(a) * r * 0.85, y + 0.3, Math.sin(a) * r * 0.85], 0.12, 0.04, 5); }
    for (let k = 0; k < 70; k++) { const a = R(0, 6.28), d = Math.sqrt(rnd()) * r; tarjeta(hojas, [Math.cos(a) * d, y + R(0, 0.7), Math.sin(a) * d], 1.7 * R(0.8, 1.2), [0, y - 2, 0], true); }
  }
  void centro;
  const tex = await racimo({ hojas: 70, largo: 82, ancho: 34, colores: ['#3f6b22', '#4b7a2a', '#36601e', '#a5481d', '#c25a22'] });
  await escribir('almendro', [{ nombre: 'tronco', m: tronco, color: [0.36, 0.31, 0.26, 1] }, { nombre: 'hojas', m: hojas, tex }]);
}
// Samán (Albizia saman): enorme paraguas, ramas largas, follaje fino
await frondoso('saman', { seed: 67, fuste: 3.0, rTronco: 0.55, ramas: 8, rx: 10, ry: 3.6, rz: 9.5, subeCopa: 0.9, tarjetas: 650, tam: 3.0, plana: true, shell: 0.35, colorTronco: [0.3, 0.27, 0.23, 1],
  hoja: { hojas: 260, largo: 64, ancho: 0, folioloso: true, colores: ['#3e6a24', '#4a7a2c', '#35601f', '#57873a'] } });

/* ---------- palmas ---------- */
async function palma(nombre, o) {
  seed = o.seed;
  const tronco = malla(), hojas = malla(), extra = malla();
  for (let t = 0; t < o.tallos; t++) {
    const a0 = R(0, 6.28), off = o.tallos > 1 ? [Math.cos(a0) * R(0.1, 0.6), 0, Math.sin(a0) * R(0.1, 0.6)] : [0, 0, 0];
    const H = o.alto * R(0.7, 1.05), curva = o.curva * R(0.6, 1.2), dirc = R(0, 6.28);
    let prev = off; const SEG = 10;
    for (let k = 1; k <= SEG; k++) {
      const f = k / SEG; const p = [off[0] + Math.cos(dirc) * curva * f * f, H * f, off[2] + Math.sin(dirc) * curva * f * f];
      cilindro(tronco, prev, p, o.r * (1 - 0.25 * (f - 0.1)), o.r * (1 - 0.25 * f), 8); prev = p;
    }
    const top = prev;
    if (o.capitel) cilindro(extra, top, [top[0], top[1] + 1.4, top[2]], o.r * 0.95, o.r * 0.7, 8);
    const corona = o.capitel ? [top[0], top[1] + 1.4, top[2]] : top;
    if (o.cocos) for (let c = 0; c < 6; c++) { const a = R(0, 6.28); const cc = [corona[0] + Math.cos(a) * 0.35, corona[1] - 0.3, corona[2] + Math.sin(a) * 0.35]; cilindro(extra, [cc[0], cc[1] - 0.15, cc[2]], [cc[0], cc[1] + 0.15, cc[2]], 0.16, 0.16, 6); }
    for (let h = 0; h < o.hojas; h++) {
      const az = (h / o.hojas) * Math.PI * 2 + R(-0.2, 0.2), elev = R(-0.2, 0.9), L = o.largo * R(0.8, 1.1), SEGH = 9;
      const dir = [Math.cos(az), Math.sin(az)], lat = [-dir[1], dir[0]];
      let p = [...corona]; const pts = [p];
      for (let k = 1; k <= SEGH; k++) { const f = k / SEGH, ang = elev - f * f * o.caida; p = [p[0] + dir[0] * Math.cos(ang) * (L / SEGH), p[1] + Math.sin(ang) * (L / SEGH), p[2] + dir[1] * Math.cos(ang) * (L / SEGH)]; pts.push(p); }
      for (const lado of [-1, 1]) {
        const b = hojas.n;
        pts.forEach((q, k) => { const f = k / SEGH, w = o.ancho * Math.sin(Math.min(1, f * 1.1) * Math.PI * 0.92); hojas.P.push(q[0], q[1], q[2], q[0] + lat[0] * lado * w, q[1] - w * 0.35, q[2] + lat[1] * lado * w); hojas.N.push(0, 1, 0, 0, 1, 0); hojas.UV.push(f, 0.5, f, lado < 0 ? 0 : 1); hojas.n += 2; });
        for (let k = 0; k < SEGH; k++) { const a = b + k * 2; hojas.I.push(a, a + 2, a + 3, a, a + 3, a + 1); }
      }
    }
  }
  let fol = '';
  for (let i = 0; i < 80; i++) { const x = 6 + i * 12.7; for (const s of [-1, 1]) { const y2 = 128 + s * (110 - Math.abs(i - 40) * 0.8); fol += `<path d="M${x},128 Q${x + 18},${(128 + y2) / 2} ${x + 30},${y2}" stroke="${o.verde[i % o.verde.length]}" stroke-width="${o.grosor}" stroke-linecap="round" fill="none"/>`; } }
  const tex = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="256">${fol}<line x1="0" y1="128" x2="1024" y2="128" stroke="#8a8f45" stroke-width="5"/></svg>`)).png().toBuffer();
  await escribir(nombre, [{ nombre: 'tronco', m: tronco, color: o.colorTronco }, { nombre: 'extra', m: extra, color: o.colorExtra }, { nombre: 'hojas', m: hojas, tex }]);
}
await palma('cocotero', { seed: 71, tallos: 1, alto: 11, curva: 2.6, r: 0.2, hojas: 18, largo: 4.6, ancho: 0.75, caida: 2.2, cocos: true, grosor: 6, verde: ['#4a7423', '#57842b', '#3f6a1e'], colorTronco: [0.55, 0.49, 0.41, 1], colorExtra: [0.42, 0.5, 0.2, 1] });
await palma('areca', { seed: 83, tallos: 8, alto: 4.5, curva: 1.0, r: 0.06, hojas: 7, largo: 2.2, ancho: 0.42, caida: 1.6, grosor: 5, verde: ['#6c9230', '#7ba238', '#5d8228'], colorTronco: [0.62, 0.66, 0.38, 1], colorExtra: [0.6, 0.6, 0.3, 1] });
await palma('palma_real', { seed: 97, tallos: 1, alto: 11, curva: 0.2, r: 0.3, hojas: 15, largo: 3.9, ancho: 0.8, caida: 1.9, capitel: true, grosor: 6, verde: ['#3f6c22', '#4b7a29', '#36611d'], colorTronco: [0.78, 0.77, 0.73, 1], colorExtra: [0.34, 0.48, 0.19, 1] });
