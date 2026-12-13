// The back cover's QR encoder: a pure, dependency-free TypeScript port of Project Nayuki's
// "QR Code generator library" (https://www.nayuki.io/page/qr-code-generator-library),
// narrowed to byte mode, error correction level H (the most forgiving of print wear) and
// versions 1 to 10, the smallest that holds the URL. The functions keep the reference's
// names so the two read side by side; the output is the reference's, module for module
// (checked over 5000 random inputs, every version, every mask). Added: `utf8Bytes`, `qrPath`
// and flat typed-array grids (for `noUncheckedIndexedAccess`). Pure, with no clock, random
// source, DOM or Node API, since it is bundled into the renderer. The notice below opens with
// `/*!` so a bundler keeps it in the output.

/*!
 * Copyright (c) Project Nayuki. (MIT License)
 * https://www.nayuki.io/page/qr-code-generator-library
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of
 * this software and associated documentation files (the "Software"), to deal in
 * the Software without restriction, including without limitation the rights to
 * use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
 * the Software, and to permit persons to whom the Software is furnished to do so,
 * subject to the following conditions:
 * - The above copyright notice and this permission notice shall be included in
 *   all copies or substantial portions of the Software.
 * - The Software is provided "as is", without warranty of any kind, express or
 *   implied, including but not limited to the warranties of merchantability,
 *   fitness for a particular purpose and noninfringement. In no event shall the
 *   authors or copyright holders be liable for any claim, damages or other
 *   liability, whether in an action of contract, tort or otherwise, arising from,
 *   out of or in connection with the Software or the use or other dealings in the
 *   Software.
 */

/** A QR symbol: `size` x `size` modules, `modules[y][x]` true for a dark module. */
export interface QrMatrix {
  /** Modules per side, 17 + 4 * version: 21 (version 1) up to 57 (version 10). */
  readonly size: number;
  /** Row-major: `modules[y][x]`, the top-left finder pattern starts at (0, 0). No quiet zone. */
  readonly modules: boolean[][];
}

export interface QrOptions {
  /**
   * Force mask pattern 0 to 7. Leave it out for the normal behaviour: all eight are tried
   * and the one with the lowest penalty score wins (ties go to the lowest number). Any
   * mask yields a valid symbol, so this exists for tests.
   */
  readonly mask?: number;
}

export const QR_MIN_VERSION = 1;
export const QR_MAX_VERSION = 10;

// Error correction level H, versions 1 to 10. Index 0 is padding. The ECC codewords per
// block and the block count are the reference's tables, High rows, first eleven entries.
const ECC_CODEWORDS_PER_BLOCK: readonly number[] = [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28];
const NUM_ERROR_CORRECTION_BLOCKS: readonly number[] = [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8];
/** The format-information bits for level H (`Ecc.HIGH.formatBits`). */
const ECC_FORMAT_BITS = 2;

// Penalty weights of the mask rules (ISO/IEC 18004 table 24): runs, 2x2 blocks,
// finder-like patterns, dark/light balance.
const PENALTY_N1 = 3;
const PENALTY_N2 = 3;
const PENALTY_N3 = 40;
const PENALTY_N4 = 10;

/** Bytes of payload a version holds at level H, from the same tables the encoder uses. */
function byteCapacity(version: number): number {
  const usable = numDataCodewords(version) * 8 - 4 - byteCountBits(version);
  return Math.floor(usable / 8);
}

/** The most bytes any supported symbol holds at level H (version 10). */
export const QR_MAX_BYTES: number = byteCapacity(QR_MAX_VERSION);

/**
 * Encode `text` (as UTF-8, byte mode) at error correction level H in the smallest version
 * from 1 to 10 that holds it. Throws a RangeError for an empty string and for more than
 * `QR_MAX_BYTES` bytes.
 */
export function encodeQr(text: string, options: QrOptions = {}): QrMatrix {
  const mask = options.mask ?? -1;
  if (!Number.isInteger(mask) || mask < -1 || mask > 7) throw new RangeError("Mask value out of range");
  const bytes = utf8Bytes(text);
  if (bytes.length === 0) throw new RangeError("Nothing to encode");
  let version = QR_MIN_VERSION;
  while (byteCapacity(version) < bytes.length) {
    if (version >= QR_MAX_VERSION) throw new RangeError("Data too long");
    version++;
  }
  return buildSymbol(version, dataCodewordsFor(bytes, version), mask);
}

/**
 * The symbol as ONE SVG path of unit squares, in module units with no quiet zone: each dark
 * module is `M{x} {y}h1v1h-1z`. Integers only, so nothing is rounded; the caller scales it
 * (`transform="scale(m)"`) to the module size it wants.
 */
export function qrPath(matrix: QrMatrix): string {
  const squares: string[] = [];
  matrix.modules.forEach((row, y) => {
    row.forEach((dark, x) => {
      if (dark) squares.push(`M${x} ${y}h1v1h-1z`);
    });
  });
  return squares.join("");
}

/**
 * `text` as UTF-8 bytes. By hand rather than `TextEncoder`/`encodeURI`, so it runs in any
 * JavaScript host the renderer might be. A lone surrogate becomes U+FFFD, as `TextEncoder`
 * does.
 */
export function utf8Bytes(text: string): number[] {
  const out: number[] = [];
  for (const char of text) {
    let cp = char.codePointAt(0) ?? 0xfffd;
    if (cp >= 0xd800 && cp <= 0xdfff) cp = 0xfffd;
    if (cp < 0x80) {
      out.push(cp);
    } else if (cp < 0x800) {
      out.push(0xc0 | (cp >> 6), 0x80 | (cp & 0x3f));
    } else if (cp < 0x10000) {
      out.push(0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
    } else {
      out.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3f), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
    }
  }
  return out;
}

/*---- Data: one byte-mode segment, packed into data codewords ----*/

/** Width of the character-count field of a byte-mode segment: 8 bits up to version 9, 16 from 10. */
function byteCountBits(version: number): number {
  return version <= 9 ? 8 : 16;
}

/**
 * The data codewords (no error correction yet) of one byte-mode segment: mode 0100, the
 * byte count, the bytes, a terminator of up to four zero bits, zero bits up to a byte
 * boundary, then the alternating pad bytes 0xEC and 0x11 up to the version's capacity.
 */
function dataCodewordsFor(bytes: readonly number[], version: number): number[] {
  const bits: number[] = [];
  appendBits(0x4, 4, bits);
  appendBits(bytes.length, byteCountBits(version), bits);
  for (const b of bytes) appendBits(b, 8, bits);

  const capacityBits = numDataCodewords(version) * 8;
  assert(bits.length <= capacityBits);
  appendBits(0, Math.min(4, capacityBits - bits.length), bits);
  appendBits(0, (8 - (bits.length % 8)) % 8, bits);
  for (let pad = 0xec; bits.length < capacityBits; pad ^= 0xec ^ 0x11) appendBits(pad, 8, bits);

  // Pack the bits into bytes, big endian.
  const codewords: number[] = new Array<number>(bits.length / 8).fill(0);
  bits.forEach((bit, i) => {
    codewords[i >>> 3] = (codewords[i >>> 3] ?? 0) | (bit << (7 - (i & 7)));
  });
  return codewords;
}

/** Appends the `len` low-order bits of `val` to `bits`, most significant first. */
function appendBits(val: number, len: number, bits: number[]): void {
  if (len < 0 || len > 31 || val >>> len !== 0) throw new RangeError("Value out of range");
  for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
}

/*---- Version tables ----*/

/**
 * The number of data bits a version holds once every function module is excluded; remainder
 * bits included, so not always a multiple of 8. 208 for version 1.
 */
function numRawDataModules(version: number): number {
  if (version < QR_MIN_VERSION || version > QR_MAX_VERSION) throw new RangeError("Version number out of range");
  let result = (16 * version + 128) * version + 64;
  if (version >= 2) {
    const numAlign = Math.floor(version / 7) + 2;
    result -= (25 * numAlign - 10) * numAlign - 55;
    if (version >= 7) result -= 36;
  }
  return result;
}

/** The 8-bit data (not error correction) codewords of a version at level H. */
function numDataCodewords(version: number): number {
  return (
    Math.floor(numRawDataModules(version) / 8) -
    (ECC_CODEWORDS_PER_BLOCK[version] ?? 0) * (NUM_ERROR_CORRECTION_BLOCKS[version] ?? 0)
  );
}

/** Where the alignment patterns sit on each axis, ascending; none for version 1. */
function alignmentPatternPositions(version: number, size: number): number[] {
  if (version === 1) return [];
  const numAlign = Math.floor(version / 7) + 2;
  const step = Math.floor((version * 8 + numAlign * 3 + 5) / (numAlign * 4 - 4)) * 2;
  const result = [6];
  for (let pos = size - 7; result.length < numAlign; pos -= step) result.splice(1, 0, pos);
  return result;
}

/*---- The symbol: two flat grids, drawn function modules first, then codewords, then a mask ----*/

interface Grid {
  readonly size: number;
  /** 1 for a dark module, indexed `y * size + x`. */
  readonly dark: Uint8Array;
  /** 1 for a function module: never masked, never written by the codeword scan. */
  readonly isFunction: Uint8Array;
}

function buildSymbol(
  version: number,
  dataCodewords: readonly number[],
  requestedMask: number,
): QrMatrix {
  const size = version * 4 + 17;
  const grid: Grid = {
    size,
    dark: new Uint8Array(size * size),
    isFunction: new Uint8Array(size * size),
  };

  drawFunctionPatterns(grid, version);
  const codewords = addEccAndInterleave(dataCodewords, version);
  drawCodewords(grid, version, codewords);

  let mask = requestedMask;
  if (mask === -1) {
    // Automatic mask: score all eight; the lowest penalty wins, the lowest number on a tie.
    let lowest = Infinity;
    mask = 0;
    for (let i = 0; i < 8; i++) {
      applyMask(grid, i);
      drawFormatBits(grid, i);
      const penalty = getPenaltyScore(grid);
      if (penalty < lowest) {
        lowest = penalty;
        mask = i;
      }
      applyMask(grid, i); // XOR again: undoes the mask
    }
  }
  assert(mask >= 0 && mask <= 7);
  applyMask(grid, mask);
  drawFormatBits(grid, mask); // overwrite the format bits of the last trial

  const modules: boolean[][] = [];
  for (let y = 0; y < size; y++) {
    const row: boolean[] = [];
    for (let x = 0; x < size; x++) row.push(grid.dark[y * size + x] === 1);
    modules.push(row);
  }
  return { size, modules };
}

function setFunctionModule(grid: Grid, x: number, y: number, isDark: boolean): void {
  grid.dark[y * grid.size + x] = isDark ? 1 : 0;
  grid.isFunction[y * grid.size + x] = 1;
}

function drawFunctionPatterns(grid: Grid, version: number): void {
  const { size } = grid;
  // Timing patterns.
  for (let i = 0; i < size; i++) {
    setFunctionModule(grid, 6, i, i % 2 === 0);
    setFunctionModule(grid, i, 6, i % 2 === 0);
  }
  // Three finder patterns (every corner but the bottom right; they overwrite some timing modules).
  drawFinderPattern(grid, 3, 3);
  drawFinderPattern(grid, size - 4, 3);
  drawFinderPattern(grid, 3, size - 4);
  // Alignment patterns, except the three that would sit on a finder pattern.
  const positions = alignmentPatternPositions(version, size);
  const last = positions.length - 1;
  positions.forEach((y, i) => {
    positions.forEach((x, j) => {
      if (!((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0))) {
        drawAlignmentPattern(grid, x, y);
      }
    });
  });
  // Configuration data; the mask in the format bits is a dummy until the real one is chosen.
  drawFormatBits(grid, 0);
  drawVersion(grid, version);
}

/** Two copies of the 15 format bits (level and mask, with their BCH code). */
function drawFormatBits(grid: Grid, mask: number): void {
  const { size } = grid;
  const data = (ECC_FORMAT_BITS << 3) | mask;
  let rem = data;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  const bits = ((data << 10) | rem) ^ 0x5412;
  assert(bits >>> 15 === 0);

  // First copy.
  for (let i = 0; i <= 5; i++) setFunctionModule(grid, 8, i, getBit(bits, i));
  setFunctionModule(grid, 8, 7, getBit(bits, 6));
  setFunctionModule(grid, 8, 8, getBit(bits, 7));
  setFunctionModule(grid, 7, 8, getBit(bits, 8));
  for (let i = 9; i < 15; i++) setFunctionModule(grid, 14 - i, 8, getBit(bits, i));

  // Second copy.
  for (let i = 0; i < 8; i++) setFunctionModule(grid, size - 1 - i, 8, getBit(bits, i));
  for (let i = 8; i < 15; i++) setFunctionModule(grid, 8, size - 15 + i, getBit(bits, i));
  setFunctionModule(grid, 8, size - 8, true); // always dark
}

/** Two copies of the 18 version bits (with their BCH code), for version 7 and up. */
function drawVersion(grid: Grid, version: number): void {
  if (version < 7) return;
  let rem = version;
  for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
  const bits = (version << 12) | rem;
  assert(bits >>> 18 === 0);
  for (let i = 0; i < 18; i++) {
    const color = getBit(bits, i);
    const a = grid.size - 11 + (i % 3);
    const b = Math.floor(i / 3);
    setFunctionModule(grid, a, b, color);
    setFunctionModule(grid, b, a, color);
  }
}

/** A 9 x 9 finder pattern with its separator, centred on (x, y); parts may fall outside. */
function drawFinderPattern(grid: Grid, x: number, y: number): void {
  for (let dy = -4; dy <= 4; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
      const dist = Math.max(Math.abs(dx), Math.abs(dy)); // Chebyshev distance
      const xx = x + dx;
      const yy = y + dy;
      if (xx >= 0 && xx < grid.size && yy >= 0 && yy < grid.size) {
        setFunctionModule(grid, xx, yy, dist !== 2 && dist !== 4);
      }
    }
  }
}

/** A 5 x 5 alignment pattern centred on (x, y). */
function drawAlignmentPattern(grid: Grid, x: number, y: number): void {
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      setFunctionModule(grid, x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
  }
}

/*---- Codewords: Reed-Solomon, interleaving, placement ----*/

/** The data with its Reed-Solomon error correction appended, block by block, then interleaved. */
function addEccAndInterleave(data: readonly number[], version: number): number[] {
  if (data.length !== numDataCodewords(version)) throw new RangeError("Invalid argument");

  const numBlocks = NUM_ERROR_CORRECTION_BLOCKS[version] ?? 0;
  const blockEccLen = ECC_CODEWORDS_PER_BLOCK[version] ?? 0;
  const rawCodewords = Math.floor(numRawDataModules(version) / 8);
  const numShortBlocks = numBlocks - (rawCodewords % numBlocks);
  const shortBlockLen = Math.floor(rawCodewords / numBlocks);

  // Split the data into blocks and append each block's ECC.
  const blocks: number[][] = [];
  const rsDiv = reedSolomonComputeDivisor(blockEccLen);
  for (let i = 0, k = 0; i < numBlocks; i++) {
    const dat = data.slice(k, k + shortBlockLen - blockEccLen + (i < numShortBlocks ? 0 : 1));
    k += dat.length;
    const ecc = reedSolomonComputeRemainder(dat, rsDiv);
    if (i < numShortBlocks) dat.push(0); // placeholder, skipped below
    blocks.push(dat.concat(ecc));
  }

  // Interleave (not concatenate) the bytes of every block.
  const result: number[] = [];
  const longest = blocks[0]?.length ?? 0;
  for (let i = 0; i < longest; i++) {
    blocks.forEach((block, j) => {
      // Skip the padding byte of a short block.
      if (i !== shortBlockLen - blockEccLen || j >= numShortBlocks) {
        result.push(block[i] ?? 0);
      }
    });
  }
  assert(result.length === rawCodewords);
  return result;
}

/** Writes the codewords, high bit first, over every module that is not a function module. */
function drawCodewords(grid: Grid, version: number, data: readonly number[]): void {
  const { size } = grid;
  if (data.length !== Math.floor(numRawDataModules(version) / 8)) throw new RangeError("Invalid argument");
  let i = 0; // bit index into the data
  // The zigzag scan: column pairs from the right, upward then downward, skipping column 6.
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? size - 1 - vert : vert;
        if (grid.isFunction[y * size + x] !== 1 && i < data.length * 8) {
          grid.dark[y * size + x] = getBit(data[i >>> 3] ?? 0, 7 - (i & 7)) ? 1 : 0;
          i++;
        }
        // Remainder bits (0 to 7) stay light.
      }
    }
  }
  assert(i === data.length * 8);
}

/** The Reed-Solomon generator polynomial of the given degree, leading 1 left out. */
function reedSolomonComputeDivisor(degree: number): number[] {
  if (degree < 1 || degree > 255) throw new RangeError("Degree out of range");
  // Coefficients from the highest power down, so x^3 + 255x^2 + 8x + 93 is [255, 8, 93].
  const result: number[] = new Array<number>(degree - 1).fill(0);
  result.push(1); // start from the monomial x^0

  // Multiply out (x - r^0)(x - r^1)...(x - r^(degree-1)); r = 0x02 generates GF(2^8/0x11D).
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < result.length; j++) {
      result[j] = reedSolomonMultiply(result[j] ?? 0, root);
      if (j + 1 < result.length) result[j] = (result[j] ?? 0) ^ (result[j + 1] ?? 0);
    }
    root = reedSolomonMultiply(root, 0x02);
  }
  return result;
}

/** The remainder of `data` divided by `divisor`: the error correction codewords. */
function reedSolomonComputeRemainder(data: readonly number[], divisor: readonly number[]): number[] {
  const result: number[] = divisor.map(() => 0);
  for (const b of data) {
    const factor = b ^ (result.shift() ?? 0);
    result.push(0);
    divisor.forEach((coef, i) => {
      result[i] = (result[i] ?? 0) ^ reedSolomonMultiply(coef, factor);
    });
  }
  return result;
}

/** The product of two field elements of GF(2^8/0x11D), by Russian peasant multiplication. */
function reedSolomonMultiply(x: number, y: number): number {
  if (x >>> 8 !== 0 || y >>> 8 !== 0) throw new RangeError("Byte out of range");
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  assert(z >>> 8 === 0);
  return z;
}

/*---- Masking and the penalty score ----*/

/** XORs every non-function module with mask pattern `mask`; applying it twice undoes it. */
function applyMask(grid: Grid, mask: number): void {
  if (mask < 0 || mask > 7) throw new RangeError("Mask value out of range");
  const { size } = grid;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let invert: boolean;
      switch (mask) {
        case 0:
          invert = (x + y) % 2 === 0;
          break;
        case 1:
          invert = y % 2 === 0;
          break;
        case 2:
          invert = x % 3 === 0;
          break;
        case 3:
          invert = (x + y) % 3 === 0;
          break;
        case 4:
          invert = (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
          break;
        case 5:
          invert = ((x * y) % 2) + ((x * y) % 3) === 0;
          break;
        case 6:
          invert = (((x * y) % 2) + ((x * y) % 3)) % 2 === 0;
          break;
        default:
          invert = (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
          break;
      }
      const i = y * size + x;
      if (grid.isFunction[i] !== 1 && invert) grid.dark[i] = grid.dark[i] === 1 ? 0 : 1;
    }
  }
}

/**
 * The penalty score of the grid as it stands (ISO/IEC 18004 section 7.8.3.1): long runs of
 * one colour, 2 x 2 blocks, finder-like patterns, and an unbalanced dark/light ratio. The
 * lower the better; the encoder keeps the mask that scores lowest.
 */
function getPenaltyScore(grid: Grid): number {
  const { size, dark } = grid;
  const isDark = (x: number, y: number): boolean => dark[y * size + x] === 1;
  let result = 0;

  // Runs of one colour and finder-like patterns, along every row and then every column.
  for (let line = 0; line < 2 * size; line++) {
    const alongRow = line < size;
    const fixed = alongRow ? line : line - size;
    let runColor = false;
    let runLen = 0;
    const runHistory = [0, 0, 0, 0, 0, 0, 0];
    for (let i = 0; i < size; i++) {
      const color = alongRow ? isDark(i, fixed) : isDark(fixed, i);
      if (color === runColor) {
        runLen++;
        if (runLen === 5) result += PENALTY_N1;
        else if (runLen > 5) result++;
      } else {
        finderPenaltyAddHistory(runLen, runHistory, size);
        if (!runColor) result += finderPenaltyCountPatterns(runHistory, size) * PENALTY_N3;
        runColor = color;
        runLen = 1;
      }
    }
    result += finderPenaltyTerminateAndCount(runColor, runLen, runHistory, size) * PENALTY_N3;
  }

  // 2 x 2 blocks of one colour.
  for (let y = 0; y < size - 1; y++) {
    for (let x = 0; x < size - 1; x++) {
      const color = isDark(x, y);
      if (color === isDark(x + 1, y) && color === isDark(x, y + 1) && color === isDark(x + 1, y + 1)) {
        result += PENALTY_N2;
      }
    }
  }

  // Balance of dark and light modules.
  let darkCount = 0;
  for (let i = 0; i < dark.length; i++) darkCount += dark[i] === 1 ? 1 : 0;
  const total = size * size; // size is odd, so dark / total is never exactly 1/2
  // The smallest k >= 0 such that (45 - 5k)% <= dark / total <= (55 + 5k)%.
  const k = Math.ceil(Math.abs(darkCount * 20 - total * 10) / total) - 1;
  assert(k >= 0 && k <= 9);
  result += k * PENALTY_N4;
  return result;
}

/** 0, 1 or 2: the finder-like patterns that end at the light run just added to the history. */
function finderPenaltyCountPatterns(runHistory: readonly number[], size: number): number {
  const [h0 = 0, n = 0, h2 = 0, h3 = 0, h4 = 0, h5 = 0, h6 = 0] = runHistory;
  assert(n <= size * 3);
  const core = n > 0 && h2 === n && h3 === n * 3 && h4 === n && h5 === n;
  return (core && h0 >= n * 4 && h6 >= n ? 1 : 0) + (core && h6 >= n * 4 && h0 >= n ? 1 : 0);
}

/** Called at the end of a row or column: closes the last run (the light border counts) and counts. */
function finderPenaltyTerminateAndCount(
  currentRunColor: boolean,
  currentRunLength: number,
  runHistory: number[],
  size: number,
): number {
  let length = currentRunLength;
  if (currentRunColor) {
    // Terminate the dark run.
    finderPenaltyAddHistory(length, runHistory, size);
    length = 0;
  }
  length += size; // the light border past the end
  finderPenaltyAddHistory(length, runHistory, size);
  return finderPenaltyCountPatterns(runHistory, size);
}

/** Pushes a run length to the front of the history and drops the oldest. */
function finderPenaltyAddHistory(currentRunLength: number, runHistory: number[], size: number): void {
  let length = currentRunLength;
  if ((runHistory[0] ?? 0) === 0) length += size; // the light border before the start
  runHistory.pop();
  runHistory.unshift(length);
}

/*---- Helpers ----*/

/** True iff bit `i` of `x` is 1. */
function getBit(x: number, i: number): boolean {
  return ((x >>> i) & 1) !== 0;
}

function assert(condition: boolean): void {
  if (!condition) throw new Error("Assertion error");
}
