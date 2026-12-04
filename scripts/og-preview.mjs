// Renders the social preview card (docs/og-preview.png, 1200 x 630) with headless Chrome.
// Node stdlib only. Usage: node scripts/og-preview.mjs
// Env: CHROME_PATH points at a Chrome or Chromium binary when it is not in the default location.
// On macOS, keep the render off the foreground:
//   taskpolicy -c background nice -n 15 node scripts/og-preview.mjs
//
// The card markup below is served on 127.0.0.1, captured at 2x device scale and box filtered
// down to 1200 x 630, so the PNG depends only on this file, the installed fonts and the Chrome
// build. A throwaway Chrome profile in one temp folder is removed on exit, together with the
// local server, whether the run succeeds or fails.

import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { inflateSync, deflateSync } from 'node:zlib';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const OUTPUT = join(ROOT, 'docs', 'og-preview.png');
const WIDTH = 1200;
const HEIGHT = 630;
const SCALE = 2;

const CARD = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Chipper-8 preview card</title>
<style>
  html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; }
  body { background: #12100c; color: #ede3ce; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; }
  .art { position: absolute; inset: 0; width: 1200px; height: 630px; }
  .card { position: relative; box-sizing: border-box; width: 1200px; height: 630px; padding: 66px 72px 56px; display: flex; flex-direction: column; }
  h1 { margin: 0; max-width: 630px; font-family: Menlo, "Courier New", Consolas, monospace; font-size: 88px; line-height: 1.02; font-weight: 800; letter-spacing: -0.055em; text-transform: uppercase; }
  h1 em { font-style: normal; color: #ffb000; }
  .chips { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 34px; max-width: 620px; }
  .chip { padding: 10px 18px; border: 1.5px solid #574b35; border-radius: 3px; background: #181510; color: #d9cbae; font-size: 20px; font-weight: 700; font-family: Menlo, "Courier New", Consolas, monospace; }
  .brand { display: flex; align-items: center; gap: 16px; margin-top: auto; }
  .brand svg { display: block; }
  .brand .name { font-size: 35px; font-weight: 800; letter-spacing: -0.02em; }
  .url { margin-left: auto; font: 500 22px Menlo, "Courier New", Consolas, monospace; color: #aa9e84; }
</style>
</head>
<body>
<svg class="art" viewBox="0 0 1200 630" aria-hidden="true">
  <rect x="704" y="72" width="424" height="486" rx="10" fill="#181510" stroke="#574b35" stroke-width="2"/>
  <g>
    <rect x="736" y="104" width="256" height="176" rx="5" fill="#100b03" stroke="#c98800" stroke-width="3"/>
    <g fill="#ffb000">
      <rect x="756" y="124" width="16" height="16"/><rect x="788" y="124" width="16" height="16"/><rect x="820" y="124" width="16" height="16"/>
      <rect x="772" y="156" width="16" height="16"/><rect x="804" y="156" width="16" height="16"/><rect x="836" y="156" width="16" height="16"/><rect x="900" y="156" width="16" height="16"/>
      <rect x="756" y="188" width="16" height="16"/><rect x="820" y="188" width="16" height="16"/><rect x="868" y="188" width="16" height="16"/><rect x="932" y="188" width="16" height="16"/>
      <rect x="788" y="220" width="16" height="16"/><rect x="852" y="220" width="16" height="16"/><rect x="916" y="220" width="16" height="16"/>
      <rect x="756" y="252" width="16" height="16"/><rect x="804" y="252" width="16" height="16"/><rect x="884" y="252" width="16" height="16"/><rect x="948" y="252" width="16" height="16"/>
    </g>
    <path d="M736 104H992V280H736Z" fill="none" stroke="#ffb000" stroke-width="1" opacity="0.24"/>
  </g>
  <g font-family="Menlo, Courier New, Consolas, monospace" font-size="18" fill="#ede3ce">
    <text x="1020" y="126">V0</text><rect x="1052" y="112" width="44" height="16" fill="#ffb000"/>
    <text x="1020" y="160">V1</text><rect x="1052" y="146" width="30" height="16" fill="#7a5c12"/>
    <text x="1020" y="194">PC</text><rect x="1052" y="180" width="52" height="16" fill="#ffb000" opacity="0.85"/>
    <text x="1020" y="228">DT</text><rect x="1052" y="214" width="22" height="16" fill="#7a5c12"/>
    <text x="1020" y="262">I</text><rect x="1052" y="248" width="60" height="16" fill="#ffb000" opacity="0.75"/>
  </g>
  <g>
    <rect x="736" y="312" width="352" height="116" rx="5" fill="#0d0b08" stroke="#574b35" stroke-width="2"/>
    <g stroke="#383124" stroke-width="2">
      <path d="M780 312V428M824 312V428M868 312V428M912 312V428M956 312V428M1000 312V428M1044 312V428"/>
      <path d="M736 350H1088M736 389H1088"/>
    </g>
    <g fill="#ffb000">
      <rect x="736" y="312" width="44" height="38" opacity="0.95"/><rect x="824" y="350" width="44" height="39" opacity="0.8"/><rect x="912" y="312" width="44" height="38" opacity="0.9"/><rect x="1000" y="389" width="44" height="39" opacity="0.75"/>
      <rect x="780" y="389" width="44" height="39" opacity="0.55"/><rect x="956" y="350" width="44" height="39" opacity="0.95"/>
    </g>
    <path d="M758 370H806L824 334H872L890 408H938L956 370H1030" fill="none" stroke="#ede3ce" stroke-width="4" stroke-linejoin="round"/>
  </g>
  <g font-family="Menlo, Courier New, Consolas, monospace" font-size="18" fill="#aa9e84">
    <text x="744" y="478">0200  6A 04  71 05  A2 18</text>
    <text x="744" y="510">0206  D0 45  12 06  00 E0</text>
  </g>
</svg>
<main class="card">
  <h1>Chipper<br><em>-8</em></h1>
  <div class="chips">
    <span class="chip">35 opcode VM</span>
    <span class="chip">256-step rewind</span>
    <span class="chip">Quirk matrix</span>
  </div>
  <div class="brand">
    <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><rect width="48" height="48" rx="7" fill="#181510" stroke="#574b35" stroke-width="2"/><rect x="10" y="10" width="28" height="18" fill="#100b03" stroke="#c98800" stroke-width="2"/><rect x="14" y="14" width="5" height="5" fill="#ffb000"/><rect x="23" y="14" width="5" height="5" fill="#ffb000"/><rect x="18" y="21" width="5" height="5" fill="#ffb000"/><path d="M12 36h24" stroke="#ffb000" stroke-width="3"/></svg>
    <span class="name">Chipper-8</span>
    <span class="url">aariv.xyz/chipper-8</span>
  </div>
</main>
</body>
</html>`;

/* ---------- PNG codec (8 bit RGB and RGBA, no interlacing) ---------- */

const SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const CRC_TABLE = new Int32Array(256);
for (let n = 0; n < 256; n += 1) {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[n] = c;
}
function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i += 1) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}
function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}

function decodePng(buf) {
  if (!buf.subarray(0, 8).equals(SIGNATURE)) throw new Error('not a PNG file');
  let width = 0;
  let height = 0;
  let channels = 0;
  const idat = [];
  for (let offset = 8; offset + 12 <= buf.length;) {
    const length = buf.readUInt32BE(offset);
    const type = buf.toString('ascii', offset + 4, offset + 8);
    const data = buf.subarray(offset + 8, offset + 8 + length);
    if (crc32(buf.subarray(offset + 4, offset + 8 + length)) !== buf.readUInt32BE(offset + 8 + length)) {
      throw new Error(`corrupt ${type} chunk`);
    }
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      const depth = data[8];
      const colorType = data[9];
      if (depth !== 8 || (colorType !== 2 && colorType !== 6)) throw new Error(`unsupported PNG format: depth ${depth}, type ${colorType}`);
      if (data[10] !== 0 || data[11] !== 0 || data[12] !== 0) throw new Error('unsupported PNG compression, filter or interlace');
      channels = colorType === 2 ? 3 : 4;
    } else if (type === 'IDAT') {
      idat.push(data);
    } else if (type === 'IEND') {
      break;
    }
    offset += 12 + length;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * channels;
  const pixels = Buffer.alloc(height * stride);
  let pos = 0;
  for (let y = 0; y < height; y += 1) {
    const filter = raw[pos];
    pos += 1;
    const row = pixels.subarray(y * stride, (y + 1) * stride);
    const prior = y ? pixels.subarray((y - 1) * stride, y * stride) : null;
    raw.copy(row, 0, pos, pos + stride);
    pos += stride;
    for (let x = 0; x < stride; x += 1) {
      const left = x >= channels ? row[x - channels] : 0;
      const up = prior ? prior[x] : 0;
      const corner = prior && x >= channels ? prior[x - channels] : 0;
      if (filter === 1) row[x] = (row[x] + left) & 0xff;
      else if (filter === 2) row[x] = (row[x] + up) & 0xff;
      else if (filter === 3) row[x] = (row[x] + ((left + up) >> 1)) & 0xff;
      else if (filter === 4) row[x] = (row[x] + paeth(left, up, corner)) & 0xff;
      else if (filter !== 0) throw new Error(`unsupported PNG filter ${filter}`);
    }
  }
  return { width, height, channels, pixels };
}

function encodePng({ width, height, channels, pixels }) {
  const stride = width * channels;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0;
    pixels.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = channels === 3 ? 2 : 6;
  return Buffer.concat([
    SIGNATURE,
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/* Averages each SCALE x SCALE block. Colors are weighted by alpha so transparent edges stay clean. */
function downsample(image) {
  const { channels, pixels } = image;
  const width = image.width / SCALE;
  const height = image.height / SCALE;
  const opaque = channels === 3 || !pixels.some((v, i) => i % 4 === 3 && v !== 255);
  const outChannels = opaque ? 3 : 4;
  const out = Buffer.alloc(width * height * outChannels);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let dy = 0; dy < SCALE; dy += 1) {
        for (let dx = 0; dx < SCALE; dx += 1) {
          const i = ((y * SCALE + dy) * image.width + x * SCALE + dx) * channels;
          const alpha = channels === 4 ? pixels[i + 3] : 255;
          r += pixels[i] * alpha;
          g += pixels[i + 1] * alpha;
          b += pixels[i + 2] * alpha;
          a += alpha;
        }
      }
      const o = (y * width + x) * outChannels;
      out[o] = Math.round(r / a);
      out[o + 1] = Math.round(g / a);
      out[o + 2] = Math.round(b / a);
      if (outChannels === 4) out[o + 3] = Math.round(a / (SCALE * SCALE));
    }
  }
  return { width, height, channels: outChannels, pixels: out };
}

/* ---------- Capture ---------- */

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  const found = candidates.find((p) => existsSync(p));
  if (!found) throw new Error('Chrome not found; set CHROME_PATH to a Chrome or Chromium binary');
  return found;
}

function serveCard(html) {
  const body = Buffer.from(html, 'utf8');
  const server = createServer((req, res) => {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'content-length': body.length });
    res.end(body);
  });
  return new Promise((resolvePromise, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolvePromise({ server, url: `http://127.0.0.1:${server.address().port}/` }));
  });
}

let activeChrome = null;

function capture(url, workDir) {
  const shot = join(workDir, 'capture.png');
  const args = [
    '--headless=new',
    `--user-data-dir=${join(workDir, 'profile')}`,
    `--screenshot=${shot}`,
    `--window-size=${WIDTH},${HEIGHT}`,
    `--force-device-scale-factor=${SCALE}`,
    '--hide-scrollbars',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--disable-sync',
    '--disable-background-networking',
    '--disable-component-update',
    '--metrics-recording-only',
    '--mute-audio',
    '--lang=en-US',
    '--virtual-time-budget=2000',
    '--run-all-compositor-stages-before-draw',
    url,
  ];
  return new Promise((resolvePromise, reject) => {
    const chrome = spawn(findChrome(), args, { stdio: 'ignore' });
    activeChrome = chrome;
    const timer = setTimeout(() => {
      chrome.kill('SIGKILL');
      reject(new Error('Chrome capture timed out'));
    }, 60000);
    chrome.once('error', (err) => {
      clearTimeout(timer);
      if (activeChrome === chrome) activeChrome = null;
      reject(err);
    });
    chrome.once('exit', (code) => {
      clearTimeout(timer);
      if (activeChrome === chrome) activeChrome = null;
      if (code === 0 && existsSync(shot)) resolvePromise(readFileSync(shot));
      else reject(new Error(`Chrome capture failed (exit ${code})`));
    });
  });
}

async function main() {
  const workDir = mkdtempSync(join(tmpdir(), 'og-preview-'));
  let handle = null;
  try {
    handle = await serveCard(CARD);
    const shot = await capture(handle.url, workDir);
    const image = decodePng(shot);
    if (image.width !== WIDTH * SCALE || image.height !== HEIGHT * SCALE) {
      throw new Error(`captured ${image.width}x${image.height}, expected ${WIDTH * SCALE}x${HEIGHT * SCALE}`);
    }
    const png = encodePng(downsample(image));
    mkdirSync(dirname(OUTPUT), { recursive: true });
    writeFileSync(OUTPUT, png);
    console.log(`${OUTPUT} ${WIDTH}x${HEIGHT} ${png.length} bytes sha256 ${createHash('sha256').update(png).digest('hex')}`);
  } finally {
    if (handle) {
      handle.server.closeAllConnections();
      await new Promise((done) => handle.server.close(done));
    }
    rmSync(workDir, { recursive: true, force: true });
  }
}

let shuttingDown = false;
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    if (shuttingDown) return;
    shuttingDown = true;
    if (activeChrome) activeChrome.kill('SIGTERM');
    process.exitCode = 130;
  });
}

main().catch((err) => {
  console.error(err.message);
  process.exitCode = shuttingDown ? 130 : 1;
});
