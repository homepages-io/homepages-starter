// The QR encoder (`lib/qr.ts`) and the back cover's symbol (`components/QrCode.tsx`), pinned by:
//   1. an independent oracle: golden matrices and digests from Nayuki's reference
//      implementation, the ISO capacity and alignment tables, and a penalty score written
//      naively from the standard (the oracle's inputs are fixed URLs);
//   2. scannability, by `jsqr`, a decoder sharing no code with the encoder, over the
//      component's own markup rasterized in pure JavaScript;
//   3. the geometry: the 320 ground, the 296.96 box inset 11.52, 10.24 a module at version
//      3, and nothing drawn over the symbol;
//   4. determinism: the encoder is dependency-free and reads no clock or random.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import jsQR from "jsqr";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { QrCode } from "../components/QrCode";
import { encodeQr, qrPath, QR_MAX_BYTES, utf8Bytes, type QrMatrix } from "./qr";

// ── Fixtures ────────────────────────────────────────────────────────────────

const DESIGN_URL = "https://www.adamsand.co"; // 23 bytes
const MID_URL = "https://www.adamsand.co/valuation"; // 33 bytes
const LONG_URL = "https://www.adamsand.co/valuation?utm_source=postcard&utm_campaign=just-sold"; // 76 bytes
const THREE_URLS = [DESIGN_URL, MID_URL, LONG_URL] as const;

/** ISO/IEC 18004 table 7: byte-mode capacity at level H, versions 1 to 10 (index 0 is version 1). */
const BYTE_CAPACITY_H = [7, 14, 24, 34, 44, 58, 64, 84, 98, 119] as const;

/** ISO/IEC 18004 annex E: alignment pattern centre coordinates, versions 1 to 10. */
const ALIGNMENT_CENTRES: readonly (readonly number[])[] = [
  [],
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
  [6, 28, 50],
];

/** The smallest version whose level-H capacity holds `bytes`, from the standard's table. */
function expectedVersion(bytes: number): number {
  const index = BYTE_CAPACITY_H.findIndex((capacity) => capacity >= bytes);
  assert.ok(index >= 0, `${bytes} bytes fit no version`);
  return index + 1;
}

const versionOf = (matrix: QrMatrix): number => (matrix.size - 17) / 4;

/** Nayuki's reference, level H, auto mask, for DESIGN_URL: the symbol the design draws (29 x 29). */
const GOLDEN_DESIGN_URL = [
  "11111110010000101010001111111",
  "10000010011111101010001000001",
  "10111010010010001010101011101",
  "10111010011100011111101011101",
  "10111010101011111001001011101",
  "10000010011000110111101000001",
  "11111110101010101010101111111",
  "00000000101101110001000000000",
  "00110011101111110011011010000",
  "00001101111001011011111111001",
  "01001110011001001110001000110",
  "00111000110001000010000000001",
  "00001010100010011000110100111",
  "11110001010111010001001101101",
  "01000011100110001111110111011",
  "01001000011100100101111011000",
  "00001110100010111100110111000",
  "00100001111110111010100101000",
  "10100010010110001000001101000",
  "00100001100100101011011101111",
  "01101111001001011110111111111",
  "00000000101110110001100011011",
  "11111110100101111011101010110",
  "10000010000100000100100010000",
  "10111010011010110000111111101",
  "10111010101010000011000011010",
  "10111010101100110010100100001",
  "10000010001001000110100011010",
  "11111110000101011100100101010",
];

/** FNV-1a over the rows of the symbol, from Nayuki's reference: the two longer URLs. */
const REFERENCE_DIGESTS: Readonly<Record<string, string>> = {
  [MID_URL]: "2121e2b2",
  [LONG_URL]: "a65de497",
};

const rowsOf = (matrix: QrMatrix): string[] => matrix.modules.map((row) => row.map((dark) => (dark ? "1" : "0")).join(""));

function fnv1a(text: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}

/** Deterministic URL-looking text of exactly `length` bytes (a seeded generator, never Math.random). */
function urlOfLength(length: number, seed: number): string {
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789-._~/?&=";
  let state = seed >>> 0;
  let out = length >= 16 ? "https://" : "";
  while (out.length < length) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    out += alphabet.charAt(state % alphabet.length);
  }
  return out;
}

// ── A decoder's view: rasterize in pure JavaScript, decode with jsqr ─────────

type Rgb = readonly [number, number, number];
interface Raster {
  readonly width: number;
  readonly height: number;
  readonly data: Uint8ClampedArray;
}

const BLACK: Rgb = [0, 0, 0];
const WHITE: Rgb = [255, 255, 255];
/** The QR well's ground (`--color-ground`), what surrounds the 320 box on the back cover. */
const GROUND: Rgb = [244, 244, 244];
/** The two utilities the component uses, as globals.css defines them: `fill-ground`, `fill-ink`. */
const UTILITY_FILL: Readonly<Record<string, Rgb>> = {
  "fill-ground": [244, 244, 244],
  "fill-ink": [34, 34, 34],
};

function createRaster(width: number, height: number, background: Rgb): Raster {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = background[0];
    data[i + 1] = background[1];
    data[i + 2] = background[2];
    data[i + 3] = 255;
  }
  return { width, height, data };
}

function setPixel(raster: Raster, x: number, y: number, colour: Rgb): void {
  if (x < 0 || y < 0 || x >= raster.width || y >= raster.height) return;
  const i = (y * raster.width + x) * 4;
  raster.data[i] = colour[0];
  raster.data[i + 1] = colour[1];
  raster.data[i + 2] = colour[2];
}

/** The matrix alone: black modules on white, `quiet` modules of white round it, as the standard asks. */
function rasterizeMatrix(matrix: QrMatrix, pxPerModule = 8, quiet = 4): Raster {
  const side = (matrix.size + 2 * quiet) * pxPerModule;
  const raster = createRaster(side, side, WHITE);
  matrix.modules.forEach((row, y) => {
    row.forEach((dark, x) => {
      if (!dark) return;
      for (let dy = 0; dy < pxPerModule; dy++) {
        for (let dx = 0; dx < pxPerModule; dx++) {
          setPixel(raster, (x + quiet) * pxPerModule + dx, (y + quiet) * pxPerModule + dy, BLACK);
        }
      }
    });
  });
  return raster;
}

type Point = readonly [number, number];

/** A path's `d` as polygons: M L H V C Z and their relative forms, beziers flattened into 16 lines. */
function parsePath(d: string): Point[][] {
  const tokens = d.match(/[MmLlHhVvCcZz]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g) ?? [];
  const polygons: Point[][] = [];
  let current: Point[] = [];
  let x = 0;
  let y = 0;
  let startX = 0;
  let startY = 0;
  let command = "";
  let i = 0;
  const next = (): number => {
    const token = tokens[i++];
    assert.ok(token !== undefined, "path ends in the middle of a command");
    return Number(token);
  };
  while (i < tokens.length) {
    const token = tokens[i] ?? "";
    if (/^[A-Za-z]$/.test(token)) {
      command = token;
      i++;
    }
    switch (command) {
      case "M":
      case "m": {
        const dx = next();
        const dy = next();
        x = command === "M" ? dx : x + dx;
        y = command === "M" ? dy : y + dy;
        if (current.length > 0) polygons.push(current);
        current = [[x, y]];
        startX = x;
        startY = y;
        command = command === "M" ? "L" : "l"; // further pairs are line-tos
        break;
      }
      case "L":
      case "l": {
        const dx = next();
        const dy = next();
        x = command === "L" ? dx : x + dx;
        y = command === "L" ? dy : y + dy;
        current.push([x, y]);
        break;
      }
      case "H":
      case "h": {
        const dx = next();
        x = command === "H" ? dx : x + dx;
        current.push([x, y]);
        break;
      }
      case "V":
      case "v": {
        const dy = next();
        y = command === "V" ? dy : y + dy;
        current.push([x, y]);
        break;
      }
      case "C": {
        const x1 = next();
        const y1 = next();
        const x2 = next();
        const y2 = next();
        const x3 = next();
        const y3 = next();
        for (let step = 1; step <= 16; step++) {
          const t = step / 16;
          const u = 1 - t;
          current.push([
            u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3,
            u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3,
          ]);
        }
        x = x3;
        y = y3;
        break;
      }
      case "Z":
      case "z":
        if (current.length > 0) polygons.push(current);
        current = [];
        x = startX;
        y = startY;
        break;
      default:
        assert.fail(`unsupported path command "${command}"`);
    }
  }
  if (current.length > 0) polygons.push(current);
  return polygons;
}

/** Fill polygons with the nonzero winding rule, sampling each pixel at its centre. */
function fillPolygons(raster: Raster, polygons: readonly (readonly Point[])[], colour: Rgb): void {
  const edges: [number, number, number, number][] = [];
  let minY = Infinity;
  let maxY = -Infinity;
  for (const polygon of polygons) {
    polygon.forEach(([x0, y0], k) => {
      const [x1, y1] = polygon[(k + 1) % polygon.length] ?? [x0, y0];
      minY = Math.min(minY, y0);
      maxY = Math.max(maxY, y0);
      if (y0 !== y1) edges.push([x0, y0, x1, y1]);
    });
  }
  const firstRow = Math.max(0, Math.floor(minY));
  const lastRow = Math.min(raster.height - 1, Math.ceil(maxY));
  for (let row = firstRow; row <= lastRow; row++) {
    const yc = row + 0.5;
    const crossings: { x: number; direction: number }[] = [];
    for (const [x0, y0, x1, y1] of edges) {
      if ((y0 <= yc && yc < y1) || (y1 <= yc && yc < y0)) {
        crossings.push({ x: x0 + ((yc - y0) * (x1 - x0)) / (y1 - y0), direction: y1 > y0 ? 1 : -1 });
      }
    }
    crossings.sort((a, b) => a.x - b.x);
    let winding = 0;
    crossings.forEach((crossing, n) => {
      winding += crossing.direction;
      const following = crossings[n + 1];
      if (winding === 0 || following === undefined) return;
      for (let px = Math.ceil(crossing.x - 0.5); px < Math.ceil(following.x - 0.5); px++) setPixel(raster, px, row, colour);
    });
  }
}

interface SvgElement {
  readonly tag: "rect" | "path";
  readonly attrs: Readonly<Record<string, string>>;
}

/** The `<rect>` and `<path>` elements of the component's markup, in paint order. */
function parseElements(markup: string): SvgElement[] {
  const elements: SvgElement[] = [];
  for (const match of markup.matchAll(/<(rect|path)\b([^>]*)>/g)) {
    const attrs: Record<string, string> = {};
    for (const attr of (match[2] ?? "").matchAll(/([\w-]+)="([^"]*)"/g)) attrs[attr[1] ?? ""] = attr[2] ?? "";
    elements.push({ tag: match[1] === "rect" ? "rect" : "path", attrs });
  }
  return elements;
}

/** `translate(a b)` and `scale(s)`, in order, as [scale, tx, ty]: the only transforms the component writes. */
function parseTransform(transform: string | undefined): readonly [number, number, number] {
  let scale = 1;
  let tx = 0;
  let ty = 0;
  for (const match of (transform ?? "").matchAll(/(translate|scale)\(([^)]*)\)/g)) {
    const args = (match[2] ?? "").trim().split(/[\s,]+/).map(Number);
    if (match[1] === "translate") {
      tx += scale * (args[0] ?? 0);
      ty += scale * (args[1] ?? 0);
    } else {
      scale *= args[0] ?? 1;
    }
  }
  return [scale, tx, ty];
}

/**
 * The component's markup painted the way the page would paint it: the 320-unit viewBox at
 * `pxPerUnit` pixels a unit, on the cream card with `pad` units of it showing round the box.
 */
function rasterizeSvg(markup: string, pxPerUnit: number, pad: number): Raster {
  const side = Math.round((320 + 2 * pad) * pxPerUnit);
  const raster = createRaster(side, side, GROUND);
  for (const element of parseElements(markup)) {
    const colour = UTILITY_FILL[element.attrs["class"] ?? ""];
    assert.ok(colour !== undefined, `an element painted with no known fill utility: ${element.attrs["class"] ?? "(none)"}`);
    const [scale, tx, ty] = parseTransform(element.attrs["transform"]);
    const toPixels = ([x, y]: Point): Point => [(pad + tx + scale * x) * pxPerUnit, (pad + ty + scale * y) * pxPerUnit];
    if (element.tag === "rect") {
      const x = Number(element.attrs["x"] ?? 0);
      const y = Number(element.attrs["y"] ?? 0);
      const w = Number(element.attrs["width"]);
      const h = Number(element.attrs["height"]);
      fillPolygons(raster, [[toPixels([x, y]), toPixels([x + w, y]), toPixels([x + w, y + h]), toPixels([x, y + h])]], colour);
    } else {
      fillPolygons(raster, parsePath(element.attrs["d"] ?? "").map((polygon) => polygon.map(toPixels)), colour);
    }
  }
  return raster;
}

function decode(raster: Raster): string | null {
  const result = jsQR(raster.data, raster.width, raster.height, { inversionAttempts: "dontInvert" });
  return result === null ? null : result.data;
}

const markupOf = (url: string | null | undefined, className = "size-320"): string =>
  renderToStaticMarkup(createElement(QrCode, { url, className }));

// ── 1. The encoder ───────────────────────────────────────────────────────────

void test("the three URLs land in the versions the level-H table says", () => {
  // 23 bytes: version 3, 29 x 29, the design's own symbol. 33 bytes: version 4 (33 x 33).
  // 76 bytes: version 8 (49 x 49). Level H holds 24, 34 and 84 bytes there.
  const expected: Record<string, number> = { [DESIGN_URL]: 3, [MID_URL]: 4, [LONG_URL]: 8 };
  for (const url of THREE_URLS) {
    const matrix = encodeQr(url);
    const bytes = utf8Bytes(url).length;
    assert.equal(versionOf(matrix), expected[url], `${url}: version`);
    assert.equal(versionOf(matrix), expectedVersion(bytes), `${url} (${bytes} bytes): the standard's table`);
    assert.equal(matrix.size, 17 + 4 * versionOf(matrix));
    assert.equal(matrix.modules.length, matrix.size);
    assert.ok(matrix.modules.every((row) => row.length === matrix.size));
  }
  assert.equal(encodeQr(DESIGN_URL).size, 29);
});

void test("every version fits exactly what the standard says, and no more", () => {
  BYTE_CAPACITY_H.forEach((capacity, index) => {
    const version = index + 1;
    assert.equal(versionOf(encodeQr("a".repeat(capacity))), version, `${capacity} bytes: version ${version}`);
    if (index < BYTE_CAPACITY_H.length - 1) {
      assert.equal(versionOf(encodeQr("a".repeat(capacity + 1))), version + 1, `${capacity + 1} bytes: version ${version + 1}`);
    }
  });
  assert.equal(QR_MAX_BYTES, 119);
  assert.throws(() => encodeQr("a".repeat(QR_MAX_BYTES + 1)), RangeError);
  assert.throws(() => encodeQr(""), RangeError);
  assert.throws(() => encodeQr("a", { mask: 8 }), RangeError);
});

void test("UTF-8 bytes match TextEncoder, so a non-ASCII URL is counted and encoded right", () => {
  const encoder = new TextEncoder();
  for (const text of ["", "a", "é", "€", "𝄞", "https://www.adamsand.co/café?q=日本", "\ud800", "x\udc00y", "\u{10ffff}"]) {
    assert.deepEqual(utf8Bytes(text), [...encoder.encode(text)], JSON.stringify(text));
  }
});

void test("the design URL's symbol matches Nayuki's reference module for module", () => {
  assert.deepEqual(rowsOf(encodeQr(DESIGN_URL)), GOLDEN_DESIGN_URL);
  for (const [url, digest] of Object.entries(REFERENCE_DIGESTS)) {
    assert.equal(fnv1a(rowsOf(encodeQr(url)).join("\n")), digest, url);
  }
});

/** The function patterns, checked from the standard's figures rather than from the encoder's code. */
function assertFunctionPatterns(matrix: QrMatrix): void {
  const { size } = matrix;
  const version = versionOf(matrix);
  const at = (x: number, y: number): boolean => matrix.modules[y]?.[x] === true;
  const label = `version ${version}`;

  // Finder patterns: 7 x 7, dark border, light ring, dark 3 x 3 core; light separators round them.
  for (const [fx, fy] of [
    [0, 0],
    [size - 7, 0],
    [0, size - 7],
  ] as const) {
    for (let dy = 0; dy < 7; dy++) {
      for (let dx = 0; dx < 7; dx++) {
        const ring = Math.max(Math.abs(dx - 3), Math.abs(dy - 3));
        assert.equal(at(fx + dx, fy + dy), ring !== 2, `${label}: finder at (${fx}, ${fy}), module (${dx}, ${dy})`);
      }
    }
  }
  for (let i = 0; i < 8; i++) {
    assert.equal(at(7, i), false, `${label}: separator right of the top-left finder`);
    assert.equal(at(i, 7), false, `${label}: separator below the top-left finder`);
    assert.equal(at(size - 8, i), false, `${label}: separator left of the top-right finder`);
    assert.equal(at(size - 1 - i, 7), false, `${label}: separator below the top-right finder`);
    assert.equal(at(i, size - 8), false, `${label}: separator above the bottom-left finder`);
    assert.equal(at(7, size - 1 - i), false, `${label}: separator right of the bottom-left finder`);
  }

  // Timing patterns alternate, dark first, between the finders; the dark module sits at (8, size - 8).
  for (let i = 8; i < size - 8; i++) {
    assert.equal(at(i, 6), i % 2 === 0, `${label}: horizontal timing, module ${i}`);
    assert.equal(at(6, i), i % 2 === 0, `${label}: vertical timing, module ${i}`);
  }
  assert.equal(at(8, size - 8), true, `${label}: the always-dark module`);

  // Alignment patterns: 5 x 5, dark border, light ring, dark centre; never on a finder.
  const centres = ALIGNMENT_CENTRES[version - 1] ?? [];
  const last = centres.length - 1;
  centres.forEach((cy, i) => {
    centres.forEach((cx, j) => {
      if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) return;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const ring = Math.max(Math.abs(dx), Math.abs(dy));
          assert.equal(at(cx + dx, cy + dy), ring !== 1, `${label}: alignment pattern at (${cx}, ${cy}), module (${dx}, ${dy})`);
        }
      }
    });
  });
}

/** Both copies of the 15 format bits, read the way the standard lays them out (bit 0 is the least significant). */
function readFormatBits(matrix: QrMatrix): { first: number; second: number } {
  const { size } = matrix;
  const bit = (x: number, y: number): number => (matrix.modules[y]?.[x] === true ? 1 : 0);
  let first = 0;
  for (let i = 0; i <= 5; i++) first |= bit(8, i) << i;
  first |= bit(8, 7) << 6;
  first |= bit(8, 8) << 7;
  first |= bit(7, 8) << 8;
  for (let i = 9; i < 15; i++) first |= bit(14 - i, 8) << i;
  let second = 0;
  for (let i = 0; i < 8; i++) second |= bit(size - 1 - i, 8) << i;
  for (let i = 8; i < 15; i++) second |= bit(8, size - 15 + i) << i;
  return { first, second };
}

/** The format information is a BCH(15,5) codeword, XORed with 0x5412: its five data bits are level and mask. */
function readFormat(matrix: QrMatrix): { level: number; mask: number } {
  const { first, second } = readFormatBits(matrix);
  assert.equal(first, second, "the two copies of the format information agree");
  const bits = first ^ 0x5412;
  const data = bits >>> 10;
  let remainder = data << 10;
  for (let i = 14; i >= 10; i--) if ((remainder >>> i) & 1) remainder ^= 0x537 << (i - 10);
  assert.equal(bits & 0x3ff, remainder, "the format bits carry a valid BCH code");
  return { level: data >>> 3, mask: data & 7 };
}

void test("the function patterns are in place at every version, and the level is H", () => {
  for (let version = 1; version <= 10; version++) {
    const matrix = encodeQr(urlOfLength(BYTE_CAPACITY_H[version - 1] ?? 1, version));
    assert.equal(versionOf(matrix), version);
    assertFunctionPatterns(matrix);
    assert.equal(readFormat(matrix).level, 0b10, `version ${version}: format level bits are H (10)`);
  }
  for (const url of THREE_URLS) assertFunctionPatterns(encodeQr(url));
  // Version 7 and up carry two copies of the version information beside the finders.
  const v7 = encodeQr(urlOfLength(64, 7));
  const versionBits = (read: (i: number) => boolean): number => {
    let bits = 0;
    for (let i = 0; i < 18; i++) if (read(i)) bits |= 1 << i;
    return bits;
  };
  const { size } = v7;
  const a = versionBits((i) => v7.modules[Math.floor(i / 3)]?.[size - 11 + (i % 3)] === true);
  const b = versionBits((i) => v7.modules[size - 11 + (i % 3)]?.[Math.floor(i / 3)] === true);
  assert.equal(a, b, "the two copies of the version information agree");
  assert.equal(a >>> 12, 7, "and say version 7");
});

/** The mask penalty of ISO/IEC 18004 7.8.3, written plainly from the standard's text (N1 to N4). */
function penaltyScore(matrix: QrMatrix): number {
  const { size, modules } = matrix;
  const lines: string[] = [];
  for (let y = 0; y < size; y++) lines.push((modules[y] ?? []).map((dark) => (dark ? "1" : "0")).join(""));
  for (let x = 0; x < size; x++) lines.push(modules.map((row) => (row[x] === true ? "1" : "0")).join(""));

  let score = 0;
  for (const line of lines) {
    // N1: five or more of one colour in a row or column, 3 + (length - 5).
    for (const run of line.match(/0+|1+/g) ?? []) if (run.length >= 5) score += 3 + (run.length - 5);
    // N3: dark 1, light 1, dark 3, light 1, dark 1 with four light modules before or after (the quiet zone is light).
    const padded = `0000${line}0000`;
    for (const pattern of ["000010111010", "010111010000"]) {
      for (let at = padded.indexOf(pattern); at !== -1; at = padded.indexOf(pattern, at + 1)) score += 40;
    }
  }
  // N2: every 2 x 2 block of one colour.
  for (let y = 0; y < size - 1; y++) {
    for (let x = 0; x < size - 1; x++) {
      const colour = modules[y]?.[x];
      if (colour === modules[y]?.[x + 1] && colour === modules[y + 1]?.[x] && colour === modules[y + 1]?.[x + 1]) score += 3;
    }
  }
  // N4: 10 points for each whole 5% the dark share is away from 50% (an exact multiple counts the lower step).
  const dark = modules.reduce((sum, row) => sum + row.filter(Boolean).length, 0);
  const total = size * size;
  score += (Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * 10;
  return score;
}

void test("the mask is the one with the lowest penalty score, and the format bits say so", () => {
  for (const url of THREE_URLS) {
    const scores = [0, 1, 2, 3, 4, 5, 6, 7].map((mask) => penaltyScore(encodeQr(url, { mask })));
    const best = scores.indexOf(Math.min(...scores)); // the lowest number on a tie, as the reference does
    assert.deepEqual(encodeQr(url), encodeQr(url, { mask: best }), `${url}: scores ${scores.join(" ")}`);
    assert.equal(readFormat(encodeQr(url)).mask, best, `${url}: the mask in the format information`);
  }
  // Every mask is a valid symbol of the same version; they differ from each other.
  const masked = [0, 1, 2, 3, 4, 5, 6, 7].map((mask) => rowsOf(encodeQr(DESIGN_URL, { mask })).join(""));
  assert.equal(new Set(masked).size, 8);
});

void test("qrPath is one path of unit squares, one per dark module", () => {
  for (const url of THREE_URLS) {
    const matrix = encodeQr(url);
    const path = qrPath(matrix);
    assert.match(path, /^(M\d+ \d+h1v1h-1z)+$/);
    const squares = [...path.matchAll(/M(\d+) (\d+)h1v1h-1z/g)].map((m) => `${m[1] ?? ""},${m[2] ?? ""}`);
    const dark: string[] = [];
    matrix.modules.forEach((row, y) => row.forEach((isDark, x) => isDark && dark.push(`${x},${y}`)));
    assert.deepEqual(squares, dark, url);
  }
});

void test("two encodes of the same input are identical, and so is the component's markup", () => {
  for (const url of THREE_URLS) {
    assert.deepEqual(encodeQr(url), encodeQr(url));
    assert.equal(markupOf(url), markupOf(url));
  }
});

void test("lib/qr.ts imports nothing and reads no clock, random source or host API", () => {
  const source = readFileSync(new URL("./qr.ts", import.meta.url), "utf8");
  // Strip comments so the notes about what is NOT used do not trip the scan.
  const code = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
  assert.doesNotMatch(code, /^\s*import\s/m, "no imports: dependency-free");
  assert.doesNotMatch(code, /\brequire\s*\(/);
  for (const banned of ["Date", "Math.random", "performance", "crypto", "process", "window", "document", "navigator", "fetch", "TextEncoder"]) {
    assert.ok(!new RegExp(`\\b${banned.replace(".", "\\.")}\\b`).test(code), `${banned} appears in lib/qr.ts`);
  }
});

// ── 2. Scannability: jsqr reads what the encoder wrote ───────────────────────

void test("jsqr decodes the three URLs from the bare symbol", () => {
  for (const url of THREE_URLS) {
    assert.equal(decode(rasterizeMatrix(encodeQr(url))), url);
  }
});

void test("jsqr decodes a payload of every length class at every version, bare", () => {
  for (let version = 1; version <= 10; version++) {
    const capacity = BYTE_CAPACITY_H[version - 1] ?? 1;
    const smallest = version === 1 ? 1 : (BYTE_CAPACITY_H[version - 2] ?? 0) + 1;
    for (const length of [smallest, Math.floor((smallest + capacity) / 2), capacity]) {
      const url = urlOfLength(length, 31 * version + length);
      const matrix = encodeQr(url);
      assert.equal(versionOf(matrix), version, `${length} bytes`);
      assert.equal(decode(rasterizeMatrix(matrix)), url, `version ${version}, ${length} bytes`);
    }
  }
});

void test("jsqr decodes non-ASCII text (UTF-8) from the bare symbol", () => {
  const url = "https://www.adamsand.co/café";
  assert.equal(decode(rasterizeMatrix(encodeQr(url))), url);
});

// ── 3. The component ─────────────────────────────────────────────────────────

void test("the component renders nothing without something to point at", () => {
  assert.equal(QrCode({ url: "" }), null);
  assert.equal(QrCode({ url: "   " }), null);
  assert.equal(QrCode({ url: null }), null);
  assert.equal(QrCode({ url: undefined }), null);
  assert.equal(markupOf(""), "");
  assert.equal(markupOf(undefined), "");
  // One byte past what version 10 holds at level H: nothing, not an exception out of a print render.
  assert.equal(QrCode({ url: "https://www.adamsand.co/" + "a".repeat(QR_MAX_BYTES - 23) }), null);
  assert.notEqual(QrCode({ url: "https://www.adamsand.co/" + "a".repeat(QR_MAX_BYTES - 24) }), null);
  // Surrounding whitespace is not part of the address.
  assert.equal(markupOf("  https://www.adamsand.co \n"), markupOf(DESIGN_URL));
});

void test("the component draws the design's symbol: ground and a 296.96 box inset 11.52, 10.24 modules, nothing over it", () => {
  const markup = markupOf(DESIGN_URL);
  assert.match(markup, /^<svg viewBox="0 0 320 320" aria-hidden="true" class="size-320">/);
  assert.ok(markup.endsWith("</svg>"));
  // Vector, token colours, no inline style, nothing rasterized.
  assert.doesNotMatch(markup, /style=|#[0-9a-fA-F]{3,8}\b|<image|<foreignObject|<use|rgb|filter|mask/i);
  assert.doesNotMatch(markup, /fill="/, "colour comes from the fill utilities, not an attribute");

  const [ground, symbol, ...rest] = parseElements(markup);
  assert.equal(rest.length, 0, "no badge or logo over the symbol");
  assert.ok(ground && symbol);

  // 320 x 320 white ground, a plain square.
  assert.equal(ground.tag, "rect");
  assert.deepEqual(ground.attrs, { width: "320", height: "320", class: "fill-ground" });

  // The symbol: one path of unit squares in ink, in a 296.96 box inset 11.52: 29 modules of 10.24.
  assert.equal(symbol.tag, "path");
  assert.equal(symbol.attrs["class"], "fill-ink");
  assert.equal(symbol.attrs["transform"], "translate(11.52 11.52) scale(10.24)");
  assert.equal(symbol.attrs["d"], qrPath(encodeQr(DESIGN_URL)));
  assert.equal(29 * 10.24, 296.96);
});

void test("the module shrinks with the version, and only the ground and the symbol are drawn", () => {
  for (let version = 1; version <= 10; version++) {
    const url = urlOfLength(BYTE_CAPACITY_H[version - 1] ?? 1, 17 * version);
    const elements = parseElements(markupOf(url));
    assert.equal(elements.length, 2, `version ${version}: ground and symbol only`);
    const symbol = elements[1];
    assert.ok(symbol);
    const size = 17 + 4 * version;
    const [scale, tx, ty] = parseTransform(symbol.attrs["transform"]);
    assert.ok(Math.abs(scale - 296.96 / size) < 1e-6, `version ${version}: module ${scale}`);
    assert.equal(tx, 11.52);
    assert.equal(ty, 11.52);
  }
});

void test("jsqr decodes the component's drawing of the three URLs", () => {
  for (const url of THREE_URLS) {
    const raster = rasterizeSvg(markupOf(url), 2, 24);
    assert.equal(decode(raster), url, url);
  }
});

void test("jsqr decodes the component's drawing at every version, several URLs each", () => {
  for (let version = 1; version <= 10; version++) {
    const capacity = BYTE_CAPACITY_H[version - 1] ?? 1;
    const smallest = version === 1 ? 1 : (BYTE_CAPACITY_H[version - 2] ?? 0) + 1;
    [smallest, Math.floor((smallest + capacity) / 2), capacity].forEach((length, n) => {
      const url = urlOfLength(length, 1009 * version + 7 * n);
      assert.equal(decode(rasterizeSvg(markupOf(url), 2, 24)), url, `version ${version}, ${length} bytes: ${url}`);
    });
  }
});
