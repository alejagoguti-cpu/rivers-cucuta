/**
 * Optimiza las secciones GLB para web y celular: soldado de vértices, simplificación del terreno
 * (meshoptimizer, error geométrico acotado) y compresión Draco (posiciones 16 bits ≈ 3 cm en 1,8 km).
 * Los originales sin comprimir quedan en build/glb_orig/ (se regeneran con los build-*).
 *   node tools/optimizar.mjs [archivo.glb ...]
 */
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, KHRDracoMeshCompression } from '@gltf-transform/extensions';
import { weld, simplify, dedup, prune } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import draco3d from 'draco3dgltf';
import { readdirSync, statSync, mkdirSync, copyFileSync, existsSync } from 'node:fs';

const DIR = 'public/secciones/';
const ORIG = 'build/glb_orig/';
mkdirSync(ORIG, { recursive: true });
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(),
  'draco3d.encoder': await draco3d.createEncoderModule(),
});
await MeshoptSimplifier.ready;
// los impostores de árboles NO se comprimen: sus quads nacen degenerados (4 vértices en la base) y Draco los eliminaría
const lista = (process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(DIR).filter((f) => f.endsWith('.glb'))).filter((f) => !f.startsWith('arboles_') && !f.startsWith('edificios_')); // edificios: su shader de fachada lee TEXCOORD crudos (vanos/pisos y E,N de la foto)
let antes = 0, despues = 0;
for (const f of lista) {
  const p = DIR + f;
  // siempre se parte del original sin comprimir (si existe uno más nuevo en public, ese es el original)
  if (!existsSync(ORIG + f) || statSync(p).mtimeMs > statSync(ORIG + f).mtimeMs + 1000) {
    const doc0 = await io.read(p);
    if (doc0.getRoot().listExtensionsUsed().some((e) => e.extensionName === 'KHR_draco_mesh_compression')) { console.log(f, 'ya comprimido'); continue; }
    copyFileSync(p, ORIG + f);
  }
  const a = statSync(ORIG + f).size;
  const doc = await io.read(ORIG + f);
  // los impostores de árboles tienen 4 vértices por árbol con la misma posición: se sueldan solo idénticos
  await doc.transform(dedup(), weld({ tolerance: f.startsWith('arboles_') ? 0 : 0.0005 }), prune());
  if (f === 'suelo_Terreno.glb') await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio: 0.3, error: 0.0004 }), weld({ tolerance: 0.0005 }));
  doc.createExtension(KHRDracoMeshCompression).setRequired(true).setEncoderOptions({
    method: KHRDracoMeshCompression.EncoderMethod.EDGEBREAKER,
    encodeSpeed: 5, decodeSpeed: 5,
    quantizationVolume: 'mesh',
    quantizationBits: { POSITION: 16, NORMAL: 10, TEX_COORD: 22, COLOR: 8, GENERIC: 12 },
  });
  await io.write(p, doc);
  const b = statSync(p).size;
  antes += a; despues += b;
  console.log(f.padEnd(36), (a / 1024).toFixed(0).padStart(6), '→', (b / 1024).toFixed(0).padStart(6), 'KB');
}
console.log('TOTAL', (antes / 1048576).toFixed(1), '→', (despues / 1048576).toFixed(1), 'MB');
