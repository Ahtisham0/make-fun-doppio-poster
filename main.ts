// Doppio poster generator — make.fun bounty
// u-tarekujjaman-make-a-doppio-poster-post-it-on-x-win-2-3ed42401
//
// Node 22, standard library only. Deterministic: no network, no wall clock,
// no randomness. Renders a 1200x675 poster to /output/poster.png and copies
// POST.json to /output/POST.json, where the gate reads it.
//
// CREATIVE (decided in-session): a bold modern poster on Doppio's dark plum,
// with the official logo top-left (cream + coral on dark, per the rules),
// a huge two-line headline "MEETINGS, / NOTED.", a cream transcript card
// showing a Bangla-English mid-sentence switch, and a coral CTA strip with
// the exact "Try free" link. The hook is the contrast: a meeting that notes
// itself, in 60+ languages, with no bot ever joining.

import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';

const W = 1200;
const H = 675;

const CREAM: number[] = [243, 238, 233];
const PLUM: number[] = [43, 33, 64];
const PLUM_DARK: number[] = [23, 18, 38];
const CORAL: number[] = [240, 102, 74];
const PEACH: number[] = [244, 164, 126];
const INK: number[] = [43, 33, 64];
const WHITE: number[] = [255, 255, 255];

// ---------------------------------------------------------------- font ---
// Compact 5x7 bitmap font. Each glyph is 7 rows of 5 bits ('1' = ink).
const FONT: Record<string, string[]> = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  J: ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '10101', '01010'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  a: ['00000', '00000', '01110', '00001', '01111', '10001', '01111'],
  b: ['10000', '10000', '11110', '10001', '10001', '10001', '11110'],
  c: ['00000', '00000', '01110', '10000', '10000', '10001', '01110'],
  d: ['00001', '00001', '01111', '10001', '10001', '10001', '01111'],
  e: ['00000', '00000', '01110', '10001', '11111', '10000', '01110'],
  f: ['00110', '01001', '01000', '11110', '01000', '01000', '01000'],
  g: ['00000', '01111', '10001', '10001', '01111', '00001', '01110'],
  h: ['10000', '10000', '11110', '10001', '10001', '10001', '10001'],
  i: ['00100', '00000', '01100', '00100', '00100', '00100', '01110'],
  j: ['00010', '00000', '00110', '00010', '00010', '10010', '01100'],
  k: ['10000', '10000', '10010', '10100', '11000', '10100', '10010'],
  l: ['01100', '00100', '00100', '00100', '00100', '00100', '01110'],
  m: ['00000', '00000', '11010', '10101', '10101', '10101', '10101'],
  n: ['00000', '00000', '11110', '10001', '10001', '10001', '10001'],
  o: ['00000', '00000', '01110', '10001', '10001', '10001', '01110'],
  p: ['00000', '00000', '11110', '10001', '11110', '10000', '10000'],
  q: ['00000', '00000', '01111', '10001', '01111', '00001', '00001'],
  r: ['00000', '00000', '10110', '11001', '10000', '10000', '10000'],
  s: ['00000', '00000', '01111', '10000', '01110', '00001', '11110'],
  t: ['01000', '01000', '11100', '01000', '01000', '01001', '00110'],
  u: ['00000', '00000', '10001', '10001', '10001', '10011', '01101'],
  v: ['00000', '00000', '10001', '10001', '10001', '01010', '00100'],
  w: ['00000', '00000', '10001', '10101', '10101', '10101', '01010'],
  x: ['00000', '00000', '10001', '01010', '00100', '01010', '10001'],
  y: ['00000', '00000', '10001', '10001', '01111', '00001', '01110'],
  z: ['00000', '00000', '11111', '00010', '00100', '01000', '11111'],
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11111', '00010', '00100', '00010', '00001', '10001', '01110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  ',': ['00000', '00000', '00000', '00000', '01100', '00100', '01000'],
  ':': ['00000', '01100', '01100', '00000', '01100', '01100', '00000'],
  ';': ['00000', '01100', '01100', '00000', '01100', '00100', '01000'],
  '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'],
  '?': ['01110', '10001', '00001', '00010', '00100', '00000', '00100'],
  "'": ['00100', '00100', '01000', '00000', '00000', '00000', '00000'],
  '"': ['01010', '01010', '00000', '00000', '00000', '00000', '00000'],
  '/': ['00001', '00010', '00010', '00100', '01000', '01000', '10000'],
  '@': ['01110', '10001', '10111', '10101', '10110', '10000', '01110'],
  '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  '&': ['01100', '10010', '10100', '01000', '10101', '10010', '01101'],
  '(': ['00010', '00100', '01000', '01000', '01000', '00100', '00010'],
  ')': ['01000', '00100', '00010', '00010', '00010', '00100', '01000'],
  '%': ['11001', '11010', '00010', '00100', '01000', '01011', '10011'],
  '#': ['01010', '01010', '11111', '01010', '11111', '01010', '01010'],
  '=': ['00000', '00000', '11111', '00000', '11111', '00000', '00000'],
  _: ['00000', '00000', '00000', '00000', '00000', '00000', '11111'],
  '*': ['00000', '10001', '01110', '11111', '01110', '10001', '00000'],
  '|': ['00100', '00100', '00100', '00100', '00100', '00100', '00100'],
  '·': ['00000', '00000', '01100', '01100', '01100', '00000', '00000'],
  '•': ['00000', '00000', '01100', '01100', '01100', '00000', '00000'],
  '—': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
};

// ------------------------------------------------------------- canvas ------
const px = new Uint8Array(W * H * 3);

function setPx(x: number, y: number, c: number[]): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0];
  px[i + 1] = c[1];
  px[i + 2] = c[2];
}

function blendPx(x: number, y: number, c: number[], a: number): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = Math.round(px[i] * (1 - a) + c[0] * a);
  px[i + 1] = Math.round(px[i + 1] * (1 - a) + c[1] * a);
  px[i + 2] = Math.round(px[i + 2] * (1 - a) + c[2] * a);
}

function fillRect(x0: number, y0: number, x1: number, y1: number, c: number[]): void {
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) setPx(x, y, c);
}

function circle(cx: number, cy: number, r: number, c: number[], alpha?: number): void {
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy <= r * r) {
        if (alpha === undefined) setPx(x, y, c);
        else blendPx(x, y, c, alpha);
      }
    }
  }
}

function roundRect(x0: number, y0: number, x1: number, y1: number, r: number, c: number[]): void {
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      let inside = true;
      if (x < x0 + r && y < y0 + r) {
        const dx = x - (x0 + r);
        const dy = y - (y0 + r);
        inside = dx * dx + dy * dy <= r * r;
      } else if (x > x1 - r && y < y0 + r) {
        const dx = x - (x1 - r);
        const dy = y - (y0 + r);
        inside = dx * dx + dy * dy <= r * r;
      } else if (x < x0 + r && y > y1 - r) {
        const dx = x - (x0 + r);
        const dy = y - (y1 - r);
        inside = dx * dx + dy * dy <= r * r;
      } else if (x > x1 - r && y > y1 - r) {
        const dx = x - (x1 - r);
        const dy = y - (y1 - r);
        inside = dx * dx + dy * dy <= r * r;
      }
      if (inside) setPx(x, y, c);
    }
  }
}

// Bresenham line with square thickness.
function line(x0: number, y0: number, x1: number, y1: number, t: number, c: number[]): void {
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;
  let x = x0;
  let y = y0;
  for (let n = 0; n < 4000; n++) {
    fillRect(x - Math.floor(t / 2), y - Math.floor(t / 2), x + Math.ceil(t / 2), y + Math.ceil(t / 2), c);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      x += sx;
    }
    if (e2 < dx) {
      err += dx;
      y += sy;
    }
  }
}

function drawCheck(x: number, y: number, s: number, c: number[]): void {
  line(x, y + s, x + s, y + 2 * s, 2, c);
  line(x + s, y + 2 * s, x + 3 * s, y, 2, c);
}

function text(str: string, x: number, y: number, scale: number, c: number[]): number {
  let cx = x;
  for (const ch of str) {
    const g = FONT[ch] || FONT[' '];
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 5; col++) {
        if (g[row][col] === '1') {
          fillRect(cx + col * scale, y + row * scale, cx + (col + 1) * scale, y + (row + 1) * scale, c);
        }
      }
    }
    cx += 6 * scale;
  }
  return cx;
}

function textWidth(str: string, scale: number): number {
  return str.length * 6 * scale - scale;
}

// ----------------------------------------------------------------- png -----
const CRC_TABLE: number[] = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

function encodePng(): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

// -------------------------------------------------------------- poster -----
function drawPoster(): void {
  // Background: vertical plum gradient.
  for (let y = 0; y < H; y++) {
    const t = y / (H - 1);
    const c = [
      Math.round(PLUM[0] * (1 - t) + PLUM_DARK[0] * t),
      Math.round(PLUM[1] * (1 - t) + PLUM_DARK[1] * t),
      Math.round(PLUM[2] * (1 - t) + PLUM_DARK[2] * t),
    ];
    for (let x = 0; x < W; x++) setPx(x, y, c);
  }
  // Soft decorative glows.
  circle(1150, 40, 260, CORAL, 0.1);
  circle(60, 660, 220, PEACH, 0.08);
  circle(700, 640, 150, CORAL, 0.06);

  // Official Doppio logo (dark-background variant: #3B2C56 -> cream).
  // SVG viewBox 330x100 scaled 0.9, placed at (48, 40).
  const lx = 48;
  const ly = 40;
  const s = 0.9;
  const c1x = lx + 42 * s;
  const c1y = ly + 46 * s;
  const r1 = 26 * s;
  const c2x = lx + 62 * s;
  const c2y = ly + 58 * s;
  const r2 = 22 * s;
  circle(c1x, c1y, r1, CREAM);
  circle(c2x, c2y, r2, CORAL);
  // Peach overlap: pixels inside both circles turn peach.
  for (let y = Math.floor(c2y - r2); y <= Math.ceil(c2y + r2); y++) {
    for (let x = Math.floor(c2x - r2); x <= Math.ceil(c2x + r2); x++) {
      const d2 = (x - c2x) * (x - c2x) + (y - c2y) * (y - c2y);
      const d1 = (x - c1x) * (x - c1x) + (y - c1y) * (y - c1y);
      if (d2 <= r2 * r2 && d1 <= r1 * r1) setPx(x, y, PEACH);
    }
  }
  // Wordmark: "Dop" cream, "p" coral, "io" cream, Outfit-700 style block type.
  let wx = lx + 100 * s;
  const wy = ly + 16;
  wx = text('Dop', wx, wy, 7, CREAM);
  wx = text('p', wx, wy, 7, CORAL);
  wx = text('io', wx, wy, 7, CREAM);

  // Headline.
  text('MEETINGS,', 56, 190, 11, CREAM);
  text('NOTED.', 56, 290, 11, CORAL);
  // Subline.
  text('in 60+ languages,', 56, 404, 4, PEACH);
  text('even mid-sentence.', 56, 444, 4, CREAM);
  // Trust bullets.
  drawCheck(56, 512, 4, CORAL);
  text('No bot joins.', 84, 504, 3, CREAM);
  drawCheck(56, 548, 4, CORAL);
  text('Audio never kept.', 84, 540, 3, CREAM);

  // Sound-wave motif under the bullets.
  const wave = [10, 18, 26, 14, 30, 20, 8, 24, 16, 28, 12, 22];
  for (let i = 0; i < wave.length; i++) {
    const bw = 8;
    const bx = 56 + i * 14;
    const bh = wave[i];
    fillRect(bx, 592 - bh, bx + bw, 592, PEACH);
  }

  // Transcript card (right).
  const cx0 = 720;
  const cy0 = 170;
  const cx1 = 1144;
  const cy1 = 560;
  roundRect(cx0, cy0, cx1, cy1, 18, CREAM);
  circle(cx0 + 40, cy0 + 34, 7, CORAL);
  text('LIVE TRANSCRIPT', cx0 + 58, cy0 + 22, 3, INK);
  text('A: Budget ta approve,', cx0 + 24, cy0 + 72, 2, INK);
  text("let's ship it Friday.", cx0 + 24, cy0 + 92, 2, INK);
  text('B: Notes are already', cx0 + 24, cy0 + 122, 2, INK);
  text('in the doc. Done.', cx0 + 24, cy0 + 142, 2, INK);
  fillRect(cx0 + 24, cy0 + 172, cx1 - 24, cy0 + 174, [200, 190, 180]);
  text('SUMMARY + ACTIONS', cx0 + 24, cy0 + 192, 3, INK);
  drawCheck(cx0 + 24, cy0 + 232, 3, CORAL);
  text('Summary ready in seconds', cx0 + 44, cy0 + 226, 2, INK);
  drawCheck(cx0 + 24, cy0 + 262, 3, CORAL);
  text('3 action items assigned', cx0 + 44, cy0 + 256, 2, INK);
  drawCheck(cx0 + 24, cy0 + 292, 3, CORAL);
  text('Ask Doppio - timestamps', cx0 + 44, cy0 + 286, 2, INK);
  drawCheck(cx0 + 24, cy0 + 322, 3, CORAL);
  text('Speaker labels on', cx0 + 44, cy0 + 316, 2, INK);
  // Language tag pill.
  roundRect(cx0 + 24, cy0 + 344, cx0 + 24 + 336, cy0 + 344 + 30, 15, PEACH);
  text('Bangla + English mid-sentence', cx0 + 36, cy0 + 351, 2, INK);

  // CTA strip.
  fillRect(0, 596, W, H, CORAL);
  const cta = 'Try free: heydoppio.com/?ref=makefun';
  const cw = textWidth(cta, 4);
  text(cta, Math.floor((W - cw) / 2), 610, 4, PLUM_DARK);
  const sub = '@heydoppio  |  Free  |  2 hours a month  |  No card';
  const sw = textWidth(sub, 2);
  text(sub, Math.floor((W - sw) / 2), 650, 2, CREAM);
}

// ------------------------------------------------------------------ main ---
const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(OUTPUT_DIR, { recursive: true });
drawPoster();
writeFileSync(join(OUTPUT_DIR, 'poster.png'), encodePng());
try {
  copyFileSync(join(BOT_DIR, 'POST.json'), join(OUTPUT_DIR, 'POST.json'));
} catch (err) {
  console.error(`POST.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
