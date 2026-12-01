// node tools/medir.mjs  -> build/medidas.json  (requiere vite dev en 5174)
import puppeteer from 'puppeteer-core';
import fs, { readFileSync, writeFileSync } from 'node:fs';
const H = JSON.parse(readFileSync('build/huellas.json', 'utf8'));
const LA = 7.880597, LO = -72.488668, mx = 110270, my = 111320; // m por grado aprox (lon a 7.88°: 110270)
// puntos por edificio: interior (centroide + 4 hacia vértices al 50%) y anillo exterior a 3 m
const pts = [], meta = [];
for (const r of H) {
  const n = r.length - 1; let cx = 0, cy = 0; for (let i = 0; i < n; i++) { cx += r[i][0]; cy += r[i][1]; } cx /= n; cy /= n;
  const ins = [[cx, cy]]; for (let k = 0; k < n; k += Math.max(1, Math.floor(n / 4))) ins.push([cx + (r[k][0] - cx) * 0.55, cy + (r[k][1] - cy) * 0.55]);
  const ext = []; for (let k = 0; k < n; k++) { const dx = (r[k][0] - cx) * mx, dy = (r[k][1] - cy) * my, d = Math.hypot(dx, dy) || 1; ext.push([r[k][0] + dx / d * 3 / mx, r[k][1] + dy / d * 3 / my]); }
  meta.push([pts.length, ins.length, ext.length]); pts.push(...ins, ...ext);
}
// rejilla de terreno cada 8 m en 1800 m
const G = 8, N = Math.round(1800 / G) + 1, g0 = pts.length;
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) pts.push([LO + (i * G - 900) / mx, LA + (j * G - 900) / my]);
console.log('puntos', pts.length);
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', protocolTimeout: 3600000, args: ['--no-sandbox', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
page.on('console', (m) => { if (m.type() === 'error') console.log('err', m.text().slice(0, 200)); });
await page.goto('http://127.0.0.1:5174/rivers-cucuta/medir.html', { timeout: 120000 });
await page.waitForFunction('window.__READY__||window.__ERR__', { timeout: 120000 });
const err = await page.evaluate('window.__ERR__'); if (err) { console.log(err); process.exit(1); }
const PART='build/medidas_parcial.json';
let h = fs.existsSync(PART) ? JSON.parse(fs.readFileSync(PART,'utf8')) : [];
const B = 2000;
while (h.length < pts.length) {
  try {
    const r = await page.evaluate((p) => window.__sample(p), pts.slice(h.length, h.length + B));
    h.push(...r); fs.writeFileSync(PART, JSON.stringify(h)); console.log(h.length + '/' + pts.length);
  } catch (e) {
    console.log('reintento', String(e.message).slice(0, 60));
    await page.goto('http://127.0.0.1:5174/rivers-cucuta/medir.html', { timeout: 120000 });
    await page.waitForFunction('window.__READY__||window.__ERR__', { timeout: 120000 });
  }
}
writeFileSync('build/medidas.json', JSON.stringify({ meta, g0, G, N, h }));
console.log('ok', h.filter((x) => x === null).length, 'nulos');
await browser.close();
