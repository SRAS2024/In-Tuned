#!/usr/bin/env node
/**
 * Lossless PNG recompression for the documentation screenshots (Node built-ins only).
 *
 *   node tools/screenshots/optimize-png.mjs docs/screenshots/*.png
 *
 * Chromium writes screenshots with fast compression. This re-encodes each 8-bit RGB or
 * RGBA PNG with per-row filter selection and maximum zlib compression, drops an alpha
 * channel that is fully opaque, and keeps the result only if it is smaller AND decodes
 * to exactly the same pixels. Metadata chunks are not copied (screenshots have none).
 */

import fs from 'node:fs';
import zlib from 'node:zlib';

const SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

function crc32(buffer) {
  let crc = ~0;
  for (let i = 0; i < buffer.length; i += 1) {
    crc ^= buffer[i];
    for (let k = 0; k < 8; k += 1) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return ~crc >>> 0;
}

function chunk(type, data) {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(data.length, 0);
  head.write(type, 4, 'latin1');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), data])), 0);
  return Buffer.concat([head, data, crc]);
}

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  return pb <= pc ? b : c;
}

/** Decode an 8-bit, non-interlaced RGB/RGBA PNG to raw pixels. */
function decode(file) {
  const data = fs.readFileSync(file);
  if (!data.subarray(0, 8).equals(SIGNATURE)) throw new Error('not a PNG');
  let pos = 8;
  let header;
  const idat = [];
  while (pos < data.length) {
    const length = data.readUInt32BE(pos);
    const type = data.toString('latin1', pos + 4, pos + 8);
    const body = data.subarray(pos + 8, pos + 8 + length);
    if (type === 'IHDR') {
      header = {
        width: body.readUInt32BE(0), height: body.readUInt32BE(4),
        depth: body[8], colorType: body[9], interlace: body[12],
      };
    } else if (type === 'IDAT') {
      idat.push(body);
    }
    pos += 12 + length;
  }
  if (!header || header.depth !== 8 || header.interlace !== 0 || ![2, 6].includes(header.colorType)) {
    return null; // leave anything unusual alone
  }
  const channels = header.colorType === 6 ? 4 : 3;
  const stride = header.width * channels;
  const inflated = zlib.inflateSync(Buffer.concat(idat));
  const pixels = Buffer.alloc(stride * header.height);
  for (let y = 0; y < header.height; y += 1) {
    const filter = inflated[y * (stride + 1)];
    const src = y * (stride + 1) + 1;
    const out = y * stride;
    for (let x = 0; x < stride; x += 1) {
      const raw = inflated[src + x];
      const a = x >= channels ? pixels[out + x - channels] : 0;
      const b = y > 0 ? pixels[out - stride + x] : 0;
      const c = x >= channels && y > 0 ? pixels[out - stride + x - channels] : 0;
      let value;
      switch (filter) {
        case 0: value = raw; break;
        case 1: value = raw + a; break;
        case 2: value = raw + b; break;
        case 3: value = raw + ((a + b) >> 1); break;
        case 4: value = raw + paeth(a, b, c); break;
        default: throw new Error(`bad filter ${filter}`);
      }
      pixels[out + x] = value & 0xff;
    }
  }
  return { ...header, channels, pixels, size: data.length };
}

function dropOpaqueAlpha(image) {
  if (image.channels !== 4) return image;
  for (let i = 3; i < image.pixels.length; i += 4) if (image.pixels[i] !== 255) return image;
  const rgb = Buffer.alloc((image.pixels.length / 4) * 3);
  for (let i = 0, j = 0; i < image.pixels.length; i += 4, j += 3) {
    rgb[j] = image.pixels[i];
    rgb[j + 1] = image.pixels[i + 1];
    rgb[j + 2] = image.pixels[i + 2];
  }
  return { ...image, channels: 3, colorType: 2, pixels: rgb };
}

/** Filter every row with the filter that gives the smallest sum of absolute values. */
function filterRows(image, fixed = -1) {
  const { width, height, channels, pixels } = image;
  const stride = width * channels;
  const out = Buffer.alloc((stride + 1) * height);
  const candidate = [0, 1, 2, 3, 4].map(() => Buffer.alloc(stride));
  for (let y = 0; y < height; y += 1) {
    const row = y * stride;
    let best = 0;
    let bestScore = Infinity;
    for (let f = 0; f < 5; f += 1) {
      if (fixed >= 0 && f !== fixed) continue;
      const buf = candidate[f];
      let score = 0;
      for (let x = 0; x < stride; x += 1) {
        const raw = pixels[row + x];
        const a = x >= channels ? pixels[row + x - channels] : 0;
        const b = y > 0 ? pixels[row - stride + x] : 0;
        const c = x >= channels && y > 0 ? pixels[row - stride + x - channels] : 0;
        let value;
        switch (f) {
          case 0: value = raw; break;
          case 1: value = raw - a; break;
          case 2: value = raw - b; break;
          case 3: value = raw - ((a + b) >> 1); break;
          default: value = raw - paeth(a, b, c); break;
        }
        value &= 0xff;
        buf[x] = value;
        score += value < 128 ? value : 256 - value;
      }
      if (score < bestScore) {
        bestScore = score;
        best = f;
      }
    }
    out[y * (stride + 1)] = best;
    candidate[best].copy(out, y * (stride + 1) + 1);
  }
  return out;
}

function encode(image, filtered, options) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(image.width, 0);
  ihdr.writeUInt32BE(image.height, 4);
  ihdr[8] = 8;
  ihdr[9] = image.colorType;
  const compressed = zlib.deflateSync(filtered, { level: 9, memLevel: 9, ...options });
  return Buffer.concat([SIGNATURE, chunk('IHDR', ihdr), chunk('IDAT', compressed), chunk('IEND', Buffer.alloc(0))]);
}

function optimize(file) {
  const original = decode(file);
  if (!original) return { file, skipped: true };
  const image = dropOpaqueAlpha(original);
  let best = null;
  for (const fixed of [-1, 0, 4, 2]) {
    const filtered = filterRows(image, fixed);
    for (const strategy of [zlib.constants.Z_DEFAULT_STRATEGY, zlib.constants.Z_FILTERED]) {
      const png = encode(image, filtered, { strategy });
      if (!best || png.length < best.length) best = png;
    }
  }
  if (best.length >= original.size) return { file, before: original.size, after: original.size };
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, best);
  const check = decode(tmp);
  if (!check || !check.pixels.equals(image.pixels) || (image !== original && !sameRgb(original, check))) {
    fs.unlinkSync(tmp);
    throw new Error(`${file}: re-encoded pixels differ; original kept`);
  }
  fs.renameSync(tmp, file);
  return { file, before: original.size, after: best.length };
}

function sameRgb(rgba, rgb) {
  for (let i = 0, j = 0; i < rgba.pixels.length; i += 4, j += 3) {
    if (rgba.pixels[i] !== rgb.pixels[j] || rgba.pixels[i + 1] !== rgb.pixels[j + 1] || rgba.pixels[i + 2] !== rgb.pixels[j + 2]) return false;
  }
  return true;
}

const files = process.argv.slice(2).filter((f) => f.endsWith('.png'));
if (!files.length) {
  console.error('usage: node tools/screenshots/optimize-png.mjs <file.png> ...');
  process.exit(2);
}
let before = 0;
let after = 0;
for (const file of files) {
  const result = optimize(file);
  if (result.skipped) {
    console.log(`skipped ${file} (not 8-bit RGB/RGBA)`);
    continue;
  }
  before += result.before;
  after += result.after;
  console.log(`${file}: ${result.before} -> ${result.after} bytes`);
}
console.log(`Total: ${(before / 1048576).toFixed(1)} MB -> ${(after / 1048576).toFixed(1)} MB`);
