/**
 * Edificios de detalle junto al lote (referencia: Street View, Av. Panamericana, jun 2021):
 *  - Torre residencial blanca (~24 pisos) al occidente del lote, con podio al oriente.
 *  - Concesionario KIA Motors al norte: vitrina de vidrio con perfilería y franja roja con aviso.
 * Geometría real (losas, antepechos, ventanería, balcones con baranda de vidrio), materiales PBR.
 * Salida: public/secciones/hitos.glb (ENU, glTF Y-up) y build/hitos.json (ids de huellas que reemplaza).
 */
import sharp from 'sharp';
import { writeFileSync } from 'node:fs';
import { Glb } from './glb-writer.mjs';
import { cargarDTM } from './dtm.mjs';

const T = cargarDTM();
const H0 = +T.h0(0, 0).toFixed(2);
const zSuelo = (pts) => Math.min(...pts.map(([e, n]) => T.h(e, n))) - H0;

/* ---------- acumulador por material ---------- */
const MATS = {
  blanco: { baseColorFactor: [0.9, 0.89, 0.86, 1], metallicFactor: 0, roughnessFactor: 0.78 },
  gris: { baseColorFactor: [0.62, 0.63, 0.63, 1], metallicFactor: 0, roughnessFactor: 0.8 },
  vidrio: { baseColorFactor: [0.16, 0.21, 0.24, 1], metallicFactor: 0.75, roughnessFactor: 0.06 },
  vitrina: { baseColorFactor: [0.42, 0.5, 0.52, 0.55], metallicFactor: 0.3, roughnessFactor: 0.04, blend: true },
  baranda: { baseColorFactor: [0.55, 0.65, 0.68, 0.35], metallicFactor: 0.2, roughnessFactor: 0.05, blend: true },
  aluminio: { baseColorFactor: [0.72, 0.73, 0.74, 1], metallicFactor: 0.9, roughnessFactor: 0.32 },
  rojo: { baseColorFactor: [0.7, 0.04, 0.07, 1], metallicFactor: 0.35, roughnessFactor: 0.35 },
  piso: { baseColorFactor: [0.82, 0.81, 0.78, 1], metallicFactor: 0, roughnessFactor: 0.35 },
  teja: { baseColorFactor: [0.66, 0.36, 0.24, 1], metallicFactor: 0, roughnessFactor: 0.85 },
  aviso: { baseColorFactor: [1, 1, 1, 1], metallicFactor: 0.3, roughnessFactor: 0.35, tex: 'aviso' },
  interior: { baseColorFactor: [0.08, 0.08, 0.09, 1], metallicFactor: 0, roughnessFactor: 0.9 },
  concreto: { baseColorFactor: [0.27, 0.28, 0.28, 1], metallicFactor: 0, roughnessFactor: 0.92 },
  concretoClaro: { baseColorFactor: [0.42, 0.43, 0.43, 1], metallicFactor: 0, roughnessFactor: 0.9 },
  ladrillo: { baseColorFactor: [0.52, 0.27, 0.17, 1], metallicFactor: 0, roughnessFactor: 0.9 },
  persiana: { baseColorFactor: [0.55, 0.57, 0.6, 1], metallicFactor: 0.6, roughnessFactor: 0.45 },
  avisoSp: { baseColorFactor: [1, 1, 1, 1], metallicFactor: 0.2, roughnessFactor: 0.5, tex: 'spartan' },
  avisoD1: { baseColorFactor: [1, 1, 1, 1], metallicFactor: 0.2, roughnessFactor: 0.5, tex: 'd1' },
};
const G = Object.fromEntries(Object.keys(MATS).map((k) => [k, { P: [], N: [], UV: [], I: [], n: 0 }]));
const tri = (m, a, b, c, uv = [[0, 0], [1, 0], [1, 1]]) => {
  const A = G[m];
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
  let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1;
  [a, b, c].forEach((p, i) => { A.P.push(p[0], p[2], -p[1]); A.N.push(nx / l, nz / l, -ny / l); A.UV.push(...uv[i]); });
  A.I.push(A.n, A.n + 1, A.n + 2); A.n += 3;
};
// quad a-b-c-d en sentido antihorario visto desde afuera (e, n, u)
const quad = (m, a, b, c, d, uv) => { tri(m, a, b, c, uv && [uv[0], uv[1], uv[2]]); tri(m, a, c, d, uv && [uv[0], uv[2], uv[3]]); };
/** caja orientada: origen o (e,n), eje u (unitario), largo L, fondo D (hacia la normal izquierda), z0..z1 */
function caja(m, o, u, L, D, z0, z1, tapas = true) {
  const v = [-u[1], u[0]];
  const P = (s, t, z) => [o[0] + u[0] * s + v[0] * t, o[1] + u[1] * s + v[1] * t, z];
  const c = [[0, 0], [L, 0], [L, D], [0, D]];
  for (let k = 0; k < 4; k++) { const [s0, t0] = c[k], [s1, t1] = c[(k + 1) % 4]; quad(m, P(s0, t0, z0), P(s1, t1, z0), P(s1, t1, z1), P(s0, t0, z1)); }
  if (tapas) { quad(m, P(0, 0, z1), P(L, 0, z1), P(L, D, z1), P(0, D, z1)); quad(m, P(0, D, z0), P(L, D, z0), P(L, 0, z0), P(0, 0, z0)); }
}
/** panel plano sobre una fachada: s0..s1 a lo largo, z0..z1, a una distancia off de la fachada (hacia afuera = -v) */
function panel(m, o, u, s0, s1, z0, z1, off, uv) {
  const v = [-u[1], u[0]];
  const P = (s, z) => [o[0] + u[0] * s - v[0] * off, o[1] + u[1] * s - v[1] * off, z];
  quad(m, P(s0, z0), P(s1, z0), P(s1, z1), P(s0, z1), uv);
}
const norm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); return [[dx / L, dy / L], L]; };

/* =====================================================================
   TORRE: cuerpo de 24 pisos sobre el borde occidental de la huella 1043
   ===================================================================== */
{
  const A = [-86.65, -7.55], B = [-59.04, 32.49]; // borde occidental (largo ~48,6 m)
  const [u, L] = norm(A, B);
  const v = [-u[1], u[0]];
  // la normal izquierda de A→B apunta al occidente: el cuerpo crece hacia el oriente (-v)
  const D = 17.5;
  const o = [A[0] - v[0] * D, A[1] - v[1] * D]; // esquina, para que el cuerpo quede al oriente del borde
  const z0 = zSuelo([A, B, [o[0], o[1]]]);
  const PISOS = 24, FH = 3.0, Hc = PISOS * FH;
  // núcleo opaco (interior oscuro detrás del vidrio)
  caja('interior', [o[0] + u[0] * 0.6 + v[0] * 0.6, o[1] + u[1] * 0.6 + v[1] * 0.6], u, L - 1.2, D - 1.2, z0, z0 + Hc, false);
  const lados = [ // [origen, eje, largo] de cada fachada, recorrida con el exterior a la derecha
    [o, u, L], [[o[0] + u[0] * L, o[1] + u[1] * L], v, D], [[o[0] + u[0] * L + v[0] * D, o[1] + u[1] * L + v[1] * D], [-u[0], -u[1]], L], [[o[0] + v[0] * D, o[1] + v[1] * D], [-v[0], -v[1]], D],
  ];
  const BAY = 3.4;
  for (let f = 0; f < PISOS; f++) {
    const zb = z0 + f * FH;
    // losa que sobresale (borde de placa)
    caja('blanco', [o[0] - u[0] * 0.2 - v[0] * 0.2, o[1] - u[1] * 0.2 - v[1] * 0.2], u, L + 0.4, D + 0.4, zb + FH - 0.22, zb + FH);
    for (const [so, su, SL] of lados) {
      const nb = Math.max(1, Math.round(SL / BAY)), bw = SL / nb;
      for (let k = 0; k < nb; k++) {
        const s0 = k * bw, s1 = (k + 1) * bw;
        // antepecho blanco 0,95 m, columna/pilastra 0,45 m a cada lado, vidrio retranqueado
        panel('blanco', so, su, s0, s1, zb, zb + 0.95, 0.02);
        panel('blanco', so, su, s0, s0 + 0.45, zb + 0.95, zb + FH - 0.22, 0.02);
        panel('blanco', so, su, s1 - 0.45, s1, zb + 0.95, zb + FH - 0.22, 0.02);
        panel('vidrio', so, su, s0 + 0.45, s1 - 0.45, zb + 0.95, zb + FH - 0.22, -0.12);
        // marco de aluminio
        panel('aluminio', so, su, s0 + 0.45, s1 - 0.45, zb + 0.95, zb + 1.0, -0.1);
        panel('aluminio', so, su, (s0 + s1) / 2 - 0.03, (s0 + s1) / 2 + 0.03, zb + 0.95, zb + FH - 0.22, -0.1);
        // balcones: fachadas largas, bahías alternas, desde el piso 2
        if (SL > 30 && f >= 1 && (k + (f % 2)) % 3 === 0 && k > 0 && k < nb - 1) {
          const vv = [-su[1], su[0]];
          const P0 = [so[0] + su[0] * s0 - vv[0] * 0.0, so[1] + su[1] * s0 - vv[1] * 0.0];
          // placa de balcón 1,4 m en voladizo
          const out = [-vv[0], -vv[1]];
          const bo = [P0[0], P0[1]];
          const Pb = (s, t, z) => [bo[0] + su[0] * s + out[0] * t, bo[1] + su[1] * s + out[1] * t, z];
          const Wb = bw;
          quad('blanco', Pb(0, 0, zb + 0.18), Pb(0, 1.4, zb + 0.18), Pb(Wb, 1.4, zb + 0.18), Pb(Wb, 0, zb + 0.18));
          quad('blanco', Pb(0, 1.4, zb), Pb(0, 1.4, zb + 0.18), Pb(Wb, 1.4, zb + 0.18), Pb(Wb, 1.4, zb));
          quad('blanco', Pb(0, 0, zb), Pb(Wb, 0, zb), Pb(Wb, 1.4, zb), Pb(0, 1.4, zb));
          // baranda de vidrio con pasamanos
          quad('baranda', Pb(0, 1.38, zb + 0.18), Pb(0, 1.38, zb + 1.1), Pb(Wb, 1.38, zb + 1.1), Pb(Wb, 1.38, zb + 0.18));
          quad('baranda', Pb(0, 0, zb + 0.18), Pb(0, 0, zb + 1.1), Pb(0, 1.38, zb + 1.1), Pb(0, 1.38, zb + 0.18));
          quad('baranda', Pb(Wb, 1.38, zb + 0.18), Pb(Wb, 1.38, zb + 1.1), Pb(Wb, 0, zb + 1.1), Pb(Wb, 0, zb + 0.18));
          quad('aluminio', Pb(0, 1.36, zb + 1.1), Pb(0, 1.42, zb + 1.1), Pb(Wb, 1.42, zb + 1.1), Pb(Wb, 1.36, zb + 1.1));
        }
      }
    }
  }
  // remate: antepecho de cubierta y cuarto de máquinas
  const zt = z0 + Hc;
  caja('blanco', [o[0] - u[0] * 0.2 - v[0] * 0.2, o[1] - u[1] * 0.2 - v[1] * 0.2], u, L + 0.4, D + 0.4, zt, zt + 1.1);
  caja('gris', [o[0] + u[0] * (L * 0.38) + v[0] * 4, o[1] + u[1] * (L * 0.38) + v[1] * 4], u, L * 0.24, D - 8, zt, zt + 4.2);
  // podio al oriente: 3 pisos con ventanería y cubierta de teja
  const P2 = [-36.73, 3.5], P1 = [-60.66, -31.21];
  const oP = [o[0] - v[0] * 0.0, o[1] - v[1] * 0.0];
  const [uP, LP] = norm(P1, P2);
  const vP = [-uP[1], uP[0]];
  const DP = 12.5;
  const zp = zSuelo([P1, P2]);
  const HP = 9.6;
  caja('interior', [P1[0] + vP[0] * 0.5 + uP[0] * 0.5, P1[1] + vP[1] * 0.5 + uP[1] * 0.5], uP, LP - 1, DP - 1, zp, zp + HP, false);
  void oP;
  const ladosP = [[P1, uP, LP], [P2, vP, DP], [[P2[0] + vP[0] * DP, P2[1] + vP[1] * DP], [-uP[0], -uP[1]], LP], [[P1[0] + vP[0] * DP, P1[1] + vP[1] * DP], [-vP[0], -vP[1]], DP]];
  for (let f = 0; f < 3; f++) {
    const zb = zp + f * 3.2;
    caja('blanco', [P1[0] - uP[0] * 0.15 - vP[0] * 0.15, P1[1] - uP[1] * 0.15 - vP[1] * 0.15], uP, LP + 0.3, DP + 0.3, zb + 3.0, zb + 3.2);
    for (const [so, su, SL] of ladosP) {
      const nb = Math.max(1, Math.round(SL / 3.6)), bw = SL / nb;
      for (let k = 0; k < nb; k++) {
        const s0 = k * bw, s1 = (k + 1) * bw;
        panel('blanco', so, su, s0, s1, zb, zb + 1.0, 0.02);
        panel('blanco', so, su, s0, s0 + 0.6, zb + 1.0, zb + 3.0, 0.02);
        panel('blanco', so, su, s1 - 0.6, s1, zb + 1.0, zb + 3.0, 0.02);
        panel('vidrio', so, su, s0 + 0.6, s1 - 0.6, zb + 1.0, zb + 3.0, -0.1);
      }
    }
  }
  // cubierta de teja a cuatro aguas
  const c0 = [P1, [P1[0] + uP[0] * LP, P1[1] + uP[1] * LP], [P1[0] + uP[0] * LP + vP[0] * DP, P1[1] + uP[1] * LP + vP[1] * DP], [P1[0] + vP[0] * DP, P1[1] + vP[1] * DP]];
  const zr = zp + HP, cum = 3.2;
  const r1 = [P1[0] + uP[0] * DP / 2 + vP[0] * DP / 2, P1[1] + uP[1] * DP / 2 + vP[1] * DP / 2, zr + cum];
  const r2 = [P1[0] + uP[0] * (LP - DP / 2) + vP[0] * DP / 2, P1[1] + uP[1] * (LP - DP / 2) + vP[1] * DP / 2, zr + cum];
  const C = c0.map(([e, n]) => [e, n, zr]);
  quad('teja', C[0], C[1], r2, r1); tri('teja', C[1], C[2], r2); quad('teja', C[2], C[3], r1, r2); tri('teja', C[3], C[0], r1);
}

/* =====================================================================
   KIA MOTORS: vitrina de vidrio de 6,2 m + franja roja con aviso
   ===================================================================== */
// reemplazado por el modelo de Revit de la usuaria (tools/build-kia-revit.mjs)
if (false) {
  const R = [[12.51, 82.45], [-21.6, 106.2], [-45.97, 71.23], [-11.87, 47.47]];
  const z0 = zSuelo(R) + 0.15, HV = 6.2, HF = 2.6, Ht = HV + HF;
  // piso de exhibición (porcelanato) y losa de cubierta
  quad('piso', ...R.map(([e, n]) => [e, n, z0]).reverse());
  quad('blanco', ...R.map(([e, n]) => [e, n, z0 + Ht]));
  // aviso: textura "KIA MOTORS" blanca sobre rojo
  for (let k = 0; k < 4; k++) {
    // el anillo está en sentido horario visto desde arriba: exterior a la izquierda → se recorre al revés
    const a = R[(k + 1) % 4], b = R[k];
    const [u, L] = norm(a, b);
    const v = [-u[1], u[0]];
    void v;
    // vitrina: paños de 1,55 m con perfiles verticales y travesaño a 2,8 m
    const np = Math.round(L / 1.55), pw = L / np;
    panel('vitrina', a, u, 0, L, z0, z0 + HV, 0.0);
    for (let i = 0; i <= np; i++) { const s = i * pw; panel('aluminio', a, u, Math.max(0, s - 0.04), Math.min(L, s + 0.04), z0, z0 + HV, -0.05); }
    panel('aluminio', a, u, 0, L, z0 + 2.78, z0 + 2.86, -0.05);
    panel('aluminio', a, u, 0, L, z0, z0 + 0.12, -0.05);
    // fachada principal (hacia la glorieta, k = 3: lado SE) y lateral (SO, k = 2): franja roja con aviso
    const principal = k === 3 || k === 2;
    if (principal) {
      panel('rojo', a, u, 0, L, z0 + HV, z0 + Ht, -0.35);
      // aviso centrado a la derecha de la fachada (como en la foto)
      panel('aviso', a, u, L * 0.52, L * 0.52 + 11, z0 + HV + 0.55, z0 + HV + 2.05, -0.4, [[0, 0], [1, 0], [1, 1], [0, 1]]);
      // logo KIA a la izquierda
      panel('aviso', a, u, L * 0.12, L * 0.12 + 4.2, z0 + HV + 0.5, z0 + HV + 2.1, -0.4, [[0, 0], [0.35, 0], [0.35, 1], [0, 1]]);
      // canto superior e inferior de la franja
      const vv = [-u[1], u[0]];
      const P = (s, t, z) => [a[0] + u[0] * s - vv[0] * t, a[1] + u[1] * s - vv[1] * t, z];
      quad('rojo', P(0, 0, z0 + Ht), P(0, 0.35, z0 + Ht), P(L, 0.35, z0 + Ht), P(L, 0, z0 + Ht));
      quad('rojo', P(0, 0.35, z0 + HV), P(0, 0, z0 + HV), P(L, 0, z0 + HV), P(L, 0.35, z0 + HV));
    } else {
      panel('blanco', a, u, 0, L, z0 + HV, z0 + Ht, -0.02);
    }
  }
  // columnas interiores y cielo raso oscuro (se ve a través del vidrio)
  quad('interior', ...R.map(([e, n]) => [e, n, z0 + HV - 0.3]));
}

/* =====================================================================
   FRENTE AL KIA (oriente de la Panamericana): dos torres de concreto gris con balcones
   macizos sobre podio, y el comercial de 2 pisos (oficinas + Spartan / Tiendas D1)
   ===================================================================== */
function torreGris(A, B, D, pisos, matMuro, z0) {
  const [u, L] = norm(A, B); const v = [-u[1], u[0]];
  const o = [A[0] - v[0] * D, A[1] - v[1] * D];
  const FH = 3.0, Hc = pisos * FH;
  caja('interior', [o[0] + u[0] * 0.6 + v[0] * 0.6, o[1] + u[1] * 0.6 + v[1] * 0.6], u, L - 1.2, D - 1.2, z0, z0 + Hc, false);
  const lados = [[o, u, L], [[o[0] + u[0] * L, o[1] + u[1] * L], v, D], [[o[0] + u[0] * L + v[0] * D, o[1] + u[1] * L + v[1] * D], [-u[0], -u[1]], L], [[o[0] + v[0] * D, o[1] + v[1] * D], [-v[0], -v[1]], D]];
  for (let f = 0; f < pisos; f++) {
    const zb = z0 + f * FH;
    caja(matMuro, [o[0] - u[0] * 0.15 - v[0] * 0.15, o[1] - u[1] * 0.15 - v[1] * 0.15], u, L + 0.3, D + 0.3, zb + FH - 0.25, zb + FH);
    for (const [so, su, SL] of lados) {
      const nb = Math.max(1, Math.round(SL / 3.2)), bw = SL / nb;
      for (let k = 0; k < nb; k++) {
        const s0 = k * bw, s1 = (k + 1) * bw;
        const balcon = SL > 20 && f >= 1 && k % 2 === f % 2 && k > 0 && k < nb - 1;
        panel(matMuro, so, su, s0, s0 + 0.55, zb, zb + FH - 0.25, 0.02);
        panel(matMuro, so, su, s1 - 0.55, s1, zb, zb + FH - 0.25, 0.02);
        if (balcon) {
          const vv = [-su[1], su[0]], out = [-vv[0], -vv[1]];
          const P = (s, t, z) => [so[0] + su[0] * s + out[0] * t, so[1] + su[1] * s + out[1] * t, z];
          quad(matMuro, P(s0, 0, zb + 0.15), P(s0, 1.3, zb + 0.15), P(s1, 1.3, zb + 0.15), P(s1, 0, zb + 0.15));
          quad(matMuro, P(s0, 0, zb), P(s1, 0, zb), P(s1, 1.3, zb), P(s0, 1.3, zb));
          quad(matMuro, P(s0, 1.3, zb), P(s0, 1.3, zb + 1.05), P(s1, 1.3, zb + 1.05), P(s1, 1.3, zb));
          quad(matMuro, P(s0, 0, zb), P(s0, 0, zb + 1.05), P(s0, 1.3, zb + 1.05), P(s0, 1.3, zb));
          quad(matMuro, P(s1, 1.3, zb), P(s1, 1.3, zb + 1.05), P(s1, 0, zb + 1.05), P(s1, 0, zb));
          panel('vidrio', so, su, s0 + 0.55, s1 - 0.55, zb + 0.15, zb + FH - 0.25, -0.05);
        } else {
          panel(matMuro, so, su, s0 + 0.55, s1 - 0.55, zb, zb + 0.95, 0.02);
          panel('vidrio', so, su, s0 + 0.55, s1 - 0.55, zb + 0.95, zb + FH - 0.25, -0.12);
          panel('aluminio', so, su, (s0 + s1) / 2 - 0.03, (s0 + s1) / 2 + 0.03, zb + 0.95, zb + FH - 0.25, -0.1);
        }
      }
    }
  }
  const zt = z0 + Hc;
  caja(matMuro, [o[0] - u[0] * 0.15 - v[0] * 0.15, o[1] - u[1] * 0.15 - v[1] * 0.15], u, L + 0.3, D + 0.3, zt, zt + 1.1);
  caja('concreto', [o[0] + u[0] * (L * 0.4) + v[0] * 2.5, o[1] + u[1] * (L * 0.4) + v[1] * 2.5], u, L * 0.2, D - 5, zt, zt + 3.6);
}
{
  // podio común (3 pisos) bajo las dos torres
  const P = [[116.9, 79.8], [130.4, 110.4], [113.1, 118], [99.6, 87.4]];
  const zp = zSuelo(P);
  const [u, L] = norm(P[0], P[1]);
  caja('concretoClaro', P[0], u, L, Math.hypot(P[2][0] - P[1][0], P[2][1] - P[1][1]), zp, zp + 9.5);
  torreGris([96.7, 107.5], [110.7, 139.3], 10.5, 16, 'concreto', zSuelo([[96.7, 107.5], [110.7, 139.3]]));
  torreGris([128.4, 118.0], [141.0, 146.5], 12.0, 18, 'concretoClaro', zSuelo([[128.4, 118.0], [141.0, 146.5]]));
}
{
  // comercial: fachada principal = lado occidental, hacia la Panamericana
  const R = [[107.1, 70.9], [82.5, 81.8], [66, 44.6], [90.5, 33.7]];
  const z0 = zSuelo(R) + 0.15;
  const A = [66, 44.6], B = [82.5, 81.8];
  const [u, L] = norm(A, B); const v = [-u[1], u[0]];
  const D = Math.hypot(R[3][0] - R[2][0], R[3][1] - R[2][1]);
  const o = [A[0] - v[0] * D, A[1] - v[1] * D];
  caja('concretoClaro', o, u, L, D, z0, z0 + 8.2);
  const [uf, Lf] = norm(B, A);
  const corte = Lf * 0.42; // norte: oficinas blancas · sur: Spartan / D1
  for (let s = 0; s < Lf - 0.1; s += 4.2) {
    const s1 = Math.min(Lf, s + 4.2);
    panel('concretoClaro', B, uf, s, s + 0.35, z0, z0 + 4.2, 0.02);
    panel(s > corte && Math.round(s / 4.2) % 3 === 1 ? 'persiana' : 'vidrio', B, uf, s + 0.35, s1, z0, z0 + 3.6, 0.05);
  }
  panel('blanco', B, uf, 0, corte, z0 + 3.6, z0 + 4.4, 0.08);
  for (let s = 0; s < corte; s += 2.6) panel('vidrio', B, uf, s + 0.3, Math.min(corte, s + 2.6) - 0.3, z0 + 5.0, z0 + 7.2, 0.08);
  panel('blanco', B, uf, 0, corte, z0 + 7.2, z0 + 8.4, 0.08);
  panel('rojo', B, uf, corte, Lf, z0 + 3.6, z0 + 4.7, 0.3);
  panel('ladrillo', B, uf, corte, Lf, z0 + 4.7, z0 + 5.6, 0.12);
  panel('vidrio', B, uf, corte, Lf, z0 + 5.6, z0 + 6.6, 0.1);
  panel('ladrillo', B, uf, corte, Lf, z0 + 6.6, z0 + 7.0, 0.12);
  panel('blanco', B, uf, corte, Lf, z0 + 7.0, z0 + 8.6, 0.14);
  const mid = (corte + Lf) / 2;
  panel('blanco', B, uf, mid - 2.2, mid + 2.2, z0 + 8.6, z0 + 10.2, 0.14);
  panel('avisoSp', B, uf, corte + 1.0, mid - 2.6, z0 + 7.3, z0 + 8.3, 0.2, [[0, 1], [1, 1], [1, 0], [0, 0]]);
  panel('avisoSp', B, uf, mid + 2.6, Lf - 1.0, z0 + 7.3, z0 + 8.3, 0.2, [[0, 1], [1, 1], [1, 0], [0, 0]]);
  const sD = corte - 0.4;
  panel('avisoD1', B, uf, sD - 1.1, sD + 1.1, z0 + 4.8, z0 + 7.6, 0.6, [[0, 1], [1, 1], [1, 0], [0, 0]]);
  void o;
}

/* ---------- aviso ---------- */
const avisoPng = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="140">
<rect width="1024" height="140" fill="#b30a12"/>
<g fill="none" stroke="#fff" stroke-width="10"><ellipse cx="180" cy="70" rx="160" ry="52"/></g>
<text x="180" y="92" text-anchor="middle" font-family="Arial Black, Arial" font-weight="900" font-size="64" fill="#fff" letter-spacing="6">KIA</text>
<text x="690" y="96" text-anchor="middle" font-family="Arial, Helvetica" font-weight="700" font-size="74" fill="#fff" letter-spacing="3">KIA MOTORS</text>
</svg>`)).png().toBuffer();

/* ---------- escritura ---------- */
const g = new Glb();
const avisoTex = g.image(avisoPng, 'image/png');
const spPng = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="128"><rect width="1024" height="128" fill="#efe6d2"/><rect x="6" y="6" width="1012" height="116" fill="none" stroke="#6b4a2a" stroke-width="6"/><text x="512" y="94" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="84" fill="#6b3d1e" letter-spacing="10">SPARTAN</text></svg>`)).png().toBuffer();
const d1Png = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="256" height="320"><rect width="256" height="320" fill="#ffffff"/><rect x="10" y="10" width="236" height="300" fill="#e30613"/><rect x="28" y="28" width="200" height="200" fill="#ffffff"/><text x="128" y="170" text-anchor="middle" font-family="Arial Black, Arial" font-weight="900" font-size="120" fill="#e30613">D1</text><text x="128" y="285" text-anchor="middle" font-family="Arial" font-weight="700" font-size="34" fill="#ffffff">Tiendas</text></svg>`)).png().toBuffer();
const spTex = g.image(spPng, 'image/png'), d1Tex = g.image(d1Png, 'image/png');

const prims = [];
for (const [k, m] of Object.entries(MATS)) {
  const A = G[k]; if (!A.n) continue;
  const mat = { name: k, doubleSided: true, pbrMetallicRoughness: { baseColorFactor: m.baseColorFactor, metallicFactor: m.metallicFactor, roughnessFactor: m.roughnessFactor } };
  if (m.blend) mat.alphaMode = 'BLEND';
  if (m.tex) mat.pbrMetallicRoughness.baseColorTexture = { index: m.tex === 'spartan' ? spTex : m.tex === 'd1' ? d1Tex : avisoTex };
  g.j.materials.push(mat);
  prims.push({ attributes: { POSITION: g.acc(new Float32Array(A.P), 'VEC3', { target: 34962, minmax: true }), NORMAL: g.acc(new Float32Array(A.N), 'VEC3', { target: 34962 }), TEXCOORD_0: g.acc(new Float32Array(A.UV), 'VEC2', { target: 34962 }) }, indices: g.acc(new Uint32Array(A.I), 'SCALAR', { target: 34963 }), material: g.j.materials.length - 1 });
}
g.j.meshes.push({ name: 'Hitos', primitives: prims });
g.j.nodes.push({ name: 'Hitos', mesh: 0 });
g.j.scenes[0].nodes.push(0);
const bytes = g.write('public/secciones/hitos.glb');
writeFileSync('build/hitos.json', JSON.stringify({ reemplaza: [1043, 4181, 286] }));
console.log('hitos.glb', (bytes / 1024).toFixed(0), 'KB ·', Object.entries(G).map(([k, a]) => k + ':' + a.I.length / 3).join(' '));
