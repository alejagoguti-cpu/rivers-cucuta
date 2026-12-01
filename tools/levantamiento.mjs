/**
 * Levantamiento topográfico Rivers Country (DWG → DXF con accoreconsole) → build/levantamiento.json en ENU.
 * Puntos con descripción (TN, BRD, V, AND, PAL, ARB, MURO…), polilíneas 3D por capa (_VIA, _AND, _SRDN, _LINDER…),
 * curvas de nivel, árboles (bloque "49"), postes. Origen CTM12 (EPSG:9377).
 */
import { writeFileSync } from 'node:fs';
import { leerDXF, capa, val } from './dxf.mjs';
import { ctm12ALonLat } from './ctm12.mjs';
import { toENU } from './geo.mjs';

const D = leerDXF(process.argv[2]);
const enu = (x, y) => { const [lo, la] = ctm12ALonLat(x, y); return toENU(lo, la); };

// puntos COGO: insert *U21 (capa 0) + su descripción (MTEXT C-ANNO más cercano)
const pts = D.ents.filter((e) => e.type === 'INSERT' && val(e, 2) === '*U21').map((e) => ({ x: +val(e, 10), y: +val(e, 20), z: +val(e, 30) }));
const textos = D.ents.filter((e) => e.type === 'MTEXT' && capa(e) === 'C-ANNO').map((e) => ({ x: +val(e, 10), y: +val(e, 20), t: String(val(e, 1)) }));
const desc = textos.filter((t) => !/^[\d.]+$/.test(t.t));
for (const p of pts) {
  let best = null, bd = 4;
  for (const t of desc) { const d = Math.hypot(t.x - p.x, t.y - p.y); if (d < bd) { bd = d; best = t; } }
  p.d = best ? best.t : '';
}
const puntos = pts.map((p) => { const [e, n] = enu(p.x, p.y); return [e, n, +p.z.toFixed(3), p.d]; });

// polilíneas: LWPOLYLINE (elevación 38) y POLYLINE 3D (VERTEX siguientes)
const lineas = [];
for (let i = 0; i < D.ents.length; i++) {
  const e = D.ents[i], L = capa(e);
  if (L.startsWith('C-ROAD') || L === 'TEXTO' || L === 'MARCO' || L === 'GRILLA' || L === 'rotulo' || L === 'departamento' || L === 'limite_municipal') continue;
  if (e.type === 'LWPOLYLINE') {
    const xs = e.g.filter(([c]) => c === 10).map(([, v]) => +v), ys = e.g.filter(([c]) => c === 20).map(([, v]) => +v), z = +(val(e, 38) || 0);
    const cerrada = (+(val(e, 70) || 0) & 1) === 1;
    lineas.push({ capa: L, cerrada, p: xs.map((x, k) => [...enu(x, ys[k]), z]) });
  } else if (e.type === 'POLYLINE') {
    const p = []; let j = i + 1;
    for (; j < D.ents.length && D.ents[j].type === 'VERTEX'; j++) { const v = D.ents[j]; p.push([...enu(+val(v, 10), +val(v, 20)), +(val(v, 30) || 0)]); }
    lineas.push({ capa: L, cerrada: (+(val(e, 70) || 0) & 1) === 1, p });
    i = j;
  } else if (e.type === 'LINE' && !L.startsWith('C-')) {
    lineas.push({ capa: L, cerrada: false, p: [[...enu(+val(e, 10), +val(e, 20)), +(val(e, 30) || 0)], [...enu(+val(e, 11), +val(e, 21)), +(val(e, 31) || 0)]] });
  }
}
const arboles = D.ents.filter((e) => e.type === 'INSERT' && val(e, 2) === '49').map((e) => [...enu(+val(e, 10), +val(e, 20)), +(val(e, 30) || 0), +(val(e, 41) || 1)]);
const postes = D.ents.filter((e) => e.type === 'INSERT' && capa(e) === 'POSTE LUZ').map((e) => [...enu(+val(e, 10), +val(e, 20)), +(val(e, 30) || 0)]);
const nombres = D.ents.filter((e) => e.type === 'MTEXT' && capa(e) === 'Layer10').map((e) => [...enu(+val(e, 10), +val(e, 20)), String(val(e, 1)).replace(/\\p[^;]*;|\\P/g, ' ').trim()]);
writeFileSync('build/levantamiento.json', JSON.stringify({ puntos, lineas, arboles, postes, nombres }));
const c = new Map(); for (const l of lineas) c.set(l.capa, (c.get(l.capa) || 0) + 1);
console.log('puntos', puntos.length, '· PAL', puntos.filter((p) => p[3] === 'PAL').length, '· árboles bloque', arboles.length, '· postes', postes.length);
console.log('líneas por capa', [...c].map(([k, n]) => k + ':' + n).join(' '));
const ex = puntos.map((p) => p[0]), ny = puntos.map((p) => p[1]);
console.log('extensión ENU E', Math.min(...ex).toFixed(0), Math.max(...ex).toFixed(0), 'N', Math.min(...ny).toFixed(0), Math.max(...ny).toFixed(0));
console.log('árboles bloque (primeros)', JSON.stringify(arboles.slice(0, 4).map((a) => a.map((v) => +v.toFixed(1)))));
console.log(nombres.map((n) => n[3] + ' @' + n[0].toFixed(0) + ',' + n[1].toFixed(0)).join(' | '));
