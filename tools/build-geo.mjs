// src/geo-datos.ts (H0 y lote) + public/secciones/recorte.json (ámbito modelado, lon/lat)
import { readFileSync, writeFileSync } from 'node:fs';
import { cargarDTM } from './dtm.mjs';
import { toLL } from './geo.mjs';
const T = cargarDTM();
const H0 = +T.h0(0, 0).toFixed(2);
const lote = JSON.parse(readFileSync('build/lote.json', 'utf8'));
writeFileSync('src/geo-datos.ts', `// generado por tools/build-geo.mjs\nexport const H0 = ${H0};\nexport const LOTE: [number, number][] = ${JSON.stringify(lote)};\n`);
const L = 880;
const ring = [[-L, -L], [L, -L], [L, L], [-L, L]].map(([e, n]) => toLL(e, n).map((v) => +v.toFixed(7)));
writeFileSync('public/secciones/recorte.json', JSON.stringify({ clips: [ring] }));
console.log('H0', H0);
