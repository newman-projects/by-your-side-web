// Renders every pages/*.html to png/*.png with headless Chrome (no npm deps).
// Usage: node design/mockups/render.mjs [page-name ...]
import { spawn } from 'node:child_process';
import { readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';

const here = dirname(fileURLToPath(import.meta.url));
const pagesDir = join(here, 'pages');
const outDir = join(here, 'png');
mkdirSync(outDir, { recursive: true });

const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9333;
const only = process.argv.slice(2);
const pages = readdirSync(pagesDir).filter(f => f.endsWith('.html'))
  .filter(f => !only.length || only.includes(f.replace('.html', '')));

const chrome = spawn(CHROME, [
  '--headless=new', `--remote-debugging-port=${PORT}`, '--hide-scrollbars',
  `--user-data-dir=${join(tmpdir(), 'bys-mockup-chrome')}`, '--no-first-run', 'about:blank',
], { stdio: 'ignore' });

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function target() {
  for (let i = 0; i < 50; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const page = list.find(t => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(200);
  }
  throw new Error('Chrome did not start');
}

const ws = new WebSocket(await target());
await new Promise(r => ws.addEventListener('open', r, { once: true }));
let id = 0; const pending = new Map(); const waiters = [];
ws.addEventListener('message', ev => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  else if (m.method) waiters.filter(w => w.method === m.method).forEach(w => w.resolve(m));
});
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const once = method => new Promise(resolve => waiters.push({ method, resolve }));

await send('Page.enable');
// still images show the final state of every animation
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
for (const file of pages) {
  const name = file.replace('.html', '');
  const mobile = name.endsWith('-mobile');
  const width = mobile ? 390 : 1440;
  await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: mobile ? 2 : 1, mobile });
  const loaded = once('Page.loadEventFired');
  await send('Page.navigate', { url: pathToFileURL(join(pagesDir, file)).href });
  await loaded;
  await send('Runtime.evaluate', { expression: 'document.fonts.ready', awaitPromise: true });
  await sleep(300);
  const { result } = await send('Runtime.evaluate', { expression: 'JSON.stringify([Math.ceil(document.documentElement.scrollHeight), document.documentElement.scrollWidth, innerWidth])', returnByValue: true });
  const [height, sw, iw] = JSON.parse(result.result.value);
  if (sw > iw) console.log(`  warning: ${name} is ${sw}px wide in a ${iw}px window`);
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: mobile ? 2 : 1, mobile });
  await sleep(150);
  await send('Runtime.evaluate', { expression: 'window.scrollTo(0,0)' });
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false, clip: { x: 0, y: 0, width, height, scale: 1 } });
  writeFileSync(join(outDir, `${name}.png`), Buffer.from(shot.result.data, 'base64'));
  console.log(`${name}.png  ${width}x${height}`);
}
ws.close(); chrome.kill();
