// Lector DXF mínimo: entidades de ENTITIES y de BLOCKS (con sus pares código/valor).
import { readFileSync } from 'node:fs';
export function leerDXF(path) {
  const L = readFileSync(path, 'latin1').split(/\r?\n/);
  const pares = [];
  for (let i = 0; i + 1 < L.length; i += 2) pares.push([+L[i].trim(), L[i + 1].trim()]);
  const ents = [], blocks = {};
  let sec = null, blk = null, cur = null;
  const fin = () => { if (cur) { (blk ? blk.ents : ents).push(cur); cur = null; } };
  for (let k = 0; k < pares.length; k++) {
    const [c, v] = pares[k];
    if (c === 0 && v === 'SECTION') { fin(); sec = pares[k + 1][1]; continue; }
    if (c === 0 && v === 'ENDSEC') { fin(); sec = null; continue; }
    if (sec === 'BLOCKS') {
      if (c === 0 && v === 'BLOCK') { fin(); blk = { name: '', base: [0, 0], ents: [] }; cur = null; let j = k + 1; for (; pares[j][0] !== 0; j++) { if (pares[j][0] === 2) blk.name = pares[j][1]; if (pares[j][0] === 10) blk.base[0] = +pares[j][1]; if (pares[j][0] === 20) blk.base[1] = +pares[j][1]; } k = j - 1; continue; }
      if (c === 0 && v === 'ENDBLK') { fin(); if (blk) blocks[blk.name] = blk; blk = null; continue; }
    }
    if (sec !== 'ENTITIES' && sec !== 'BLOCKS') continue;
    if (c === 0) { fin(); cur = { type: v, g: [] }; continue; }
    if (cur) cur.g.push([c, v]);
  }
  fin();
  return { ents, blocks };
}
export const capa = (e) => (e.g.find(([c]) => c === 8) || [0, ''])[1];
export const val = (e, code) => { const p = e.g.find(([c]) => c === code); return p ? p[1] : undefined; };
/** vértices de LWPOLYLINE / POLYLINE(VERTEX no soportado) / LINE */
export function puntos(e) {
  if (e.type === 'LWPOLYLINE') { const xs = e.g.filter(([c]) => c === 10).map(([, v]) => +v), ys = e.g.filter(([c]) => c === 20).map(([, v]) => +v); return xs.map((x, i) => [x, ys[i]]); }
  if (e.type === 'LINE') return [[+val(e, 10), +val(e, 20)], [+val(e, 11), +val(e, 21)]];
  return [];
}
