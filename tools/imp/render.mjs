// node tools/imp/render.mjs mango,oiti,...  → build/impostors/<sp>/*.png + build/impostors/meta.json
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import puppeteer from 'puppeteer-core';
const ROOT = path.resolve('.'), NM = 'C:/Users/aleja/HLF/node_modules', OUT = path.join(ROOT, 'build/impostors');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream', '.jpg': 'image/jpeg', '.png': 'image/png' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = u.startsWith('/nm/') ? path.join(NM, u.slice(4)) : path.join(ROOT, u); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(8766);
const species = process.argv[2].split(',');
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', protocolTimeout: 600000, args: ['--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist'] });
const mp = path.join(OUT, 'meta.json'); fs.mkdirSync(OUT, { recursive: true });
const meta = fs.existsSync(mp) ? JSON.parse(fs.readFileSync(mp)) : {};
for (const sp of species) {
  const page = await browser.newPage(); page.on('pageerror', (e) => console.log('err', e.message));
  await page.goto('http://localhost:8766/tools/imp/page.html'); await page.waitForFunction('window.ready', { timeout: 60000 });
  const url = fs.existsSync(path.join(ROOT, 'build/ph', sp, sp + '.gltf')) ? '/build/ph/' + sp + '/' + sp + '.gltf' : null;
  const r = await page.evaluate((sp, url) => window.renderSpecies(sp, url), sp, url);
  fs.mkdirSync(path.join(OUT, sp), { recursive: true });
  for (const k of ['side', 'side45', 'side2', 'side135', 'top', 'slice0', 'slice1', 'slice2', 'slice3']) fs.writeFileSync(path.join(OUT, sp, k + '.png'), Buffer.from(r[k].split(',')[1], 'base64'));
  meta[sp] = r.meta; console.log(sp, JSON.stringify(r.meta)); await page.close();
}
fs.writeFileSync(mp, JSON.stringify(meta, null, 1)); await browser.close(); srv.close();
