# Rivers Mall · Cúcuta · contexto urbano 3D

Visor web (CesiumJS) del entorno del lote de Rivers Mall en Cúcuta, con la misma lógica del visor de Hotel La Fontana (github.io/HLF):
contexto modelado dentro de ±880 m y ciudad real de Google por fuera.

- **Edificaciones**: huellas de Google Open Buildings v3 (confianza ≥ 0,68); altura por la longitud de la sombra en la ortofoto Esri z18, calibrada con casas de 2 plantas (`tools/alturas-sombra.mjs`).
- **Terreno**: DTM a partir de muestras de la malla 3D de Google (`tools/medir.mjs` + `tools/dtm.mjs`), con la foto aérea real.
- **Vías, andenes, puentes, río**: OpenStreetMap (`tools/osm-parse.mjs`, `tools/build-suelo.mjs`).
- **Árboles**: copas detectadas en la ortofoto, impostores fotográficos de especies escaneadas (`tools/detectar-arboles.mjs`, `tools/build-arboles.mjs`).
- **Tráfico**: carros sobre la red vial OSM, con sentido de marcha y sentidos únicos (`src/trafico.ts`).

Construir: `npm run build` → `docs/` (GitHub Pages, rama main, carpeta /docs).
