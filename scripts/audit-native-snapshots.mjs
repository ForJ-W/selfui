import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inflateSync } from "node:zlib";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const previewRoot = path.join(root, "apps/lab/public/native-previews");
const manifestPath = path.join(previewRoot, "manifest.json");

const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const DARK_MAX_LUMA = 125;
const LIGHT_MIN_LUMA = 80;
const MIN_WIDTH = 100;
const MIN_HEIGHT = 40;
const LIGHT_DARK_EXEMPT_FIXTURES = new Set(["image-viewer--open"]);

function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function decodePngMeanLuma(buffer) {
  if (buffer.length < 24 || !buffer.subarray(0, 8).equals(PNG_SIG)) {
    throw new Error("Invalid PNG signature");
  }
  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idatChunks = [];

  while (offset + 8 <= buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.toString("ascii", offset + 4, offset + 8);
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;
    if (dataEnd + 4 > buffer.length) {
      throw new Error(`Truncated PNG chunk: ${type}`);
    }
    if (type === "IHDR") {
      width = buffer.readUInt32BE(dataStart);
      height = buffer.readUInt32BE(dataStart + 4);
      bitDepth = buffer[dataStart + 8];
      colorType = buffer[dataStart + 9];
    } else if (type === "IDAT") {
      idatChunks.push(buffer.subarray(dataStart, dataEnd));
    } else if (type === "IEND") {
      break;
    }
    offset = dataEnd + 4;
  }

  if (width <= 0 || height <= 0 || idatChunks.length === 0) {
    throw new Error("Incomplete PNG data");
  }
  if ((bitDepth !== 8 && bitDepth !== 16) || (colorType !== 2 && colorType !== 6)) {
    throw new Error(`Unsupported PNG format (bitDepth=${bitDepth}, colorType=${colorType})`);
  }

  const channels = colorType === 6 ? 4 : 3;
  const bytesPerSample = bitDepth / 8;
  const bpp = channels * bytesPerSample;
  const stride = width * bpp;
  const raw = inflateSync(Buffer.concat(idatChunks));
  const expected = height * (1 + stride);
  if (raw.length < expected) {
    throw new Error(`Inflated PNG too short (${raw.length} < ${expected})`);
  }

  const prev = new Uint8Array(stride);
  const curr = new Uint8Array(stride);
  let lumaSum = 0;
  const pixelCount = width * height;

  for (let y = 0; y < height; y++) {
    const rowStart = y * (1 + stride);
    const filter = raw[rowStart];
    for (let x = 0; x < stride; x++) {
      const sample = raw[rowStart + 1 + x];
      const a = x >= bpp ? curr[x - bpp] : 0;
      const b = prev[x];
      const c = x >= bpp ? prev[x - bpp] : 0;
      let val;
      if (filter === 0) val = sample;
      else if (filter === 1) val = (sample + a) & 0xff;
      else if (filter === 2) val = (sample + b) & 0xff;
      else if (filter === 3) val = (sample + ((a + b) >> 1)) & 0xff;
      else if (filter === 4) val = (sample + paethPredictor(a, b, c)) & 0xff;
      else throw new Error(`Unsupported PNG filter ${filter} at row ${y}`);
      curr[x] = val;
    }
    for (let p = 0; p < stride; p += bpp) {
      const r = curr[p];
      const g = curr[p + bytesPerSample];
      const b = curr[p + 2 * bytesPerSample];
      lumaSum += 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }
    prev.set(curr);
  }

  return { width, height, meanLuma: lumaSum / pixelCount };
}

function collectEntries(manifest) {
  const result = [];
  for (const [platform, info] of Object.entries(manifest.platforms ?? {})) {
    const fixtures = info.fixtures ?? {};
    for (const [fixtureId, entries] of Object.entries(fixtures)) {
      if (!Array.isArray(entries)) continue;
      for (const entry of entries) {
        const file = entry.src ?? entry.file ?? entry.path;
        if (!file) continue;
        result.push({
          platform,
          fixtureId,
          state: entry.id ?? entry.state ?? "default",
          theme: entry.theme ?? (file.includes("-dark.") ? "dark" : "light"),
          file,
        });
      }
    }
  }
  return result;
}

const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
const entries = collectEntries(manifest);
if (entries.length === 0) {
  console.error("native:audit failed: no snapshots found in manifest.json");
  process.exit(1);
}

const failures = [];
const stats = new Map();
const dims = new Map();

for (const entry of entries) {
  const fullPath = path.join(previewRoot, entry.file.replace(/^\/?native-previews\//, ""));
  let buffer;
  try {
    buffer = await readFile(fullPath);
  } catch {
    failures.push(`[missing] ${entry.platform} ${entry.file}`);
    continue;
  }

  let decoded;
  try {
    decoded = decodePngMeanLuma(buffer);
  } catch (err) {
    failures.push(`[corrupt] ${entry.platform} ${entry.file}: ${err.message}`);
    continue;
  }

  const { width, height, meanLuma } = decoded;
  if (width < MIN_WIDTH || height < MIN_HEIGHT) {
    failures.push(`[tiny] ${entry.platform} ${entry.file}: ${width}x${height}`);
  }

  const key = `${entry.platform}:${entry.theme}`;
  const current = stats.get(key) ?? { count: 0, minLuma: Infinity, maxLuma: -Infinity };
  current.count += 1;
  current.minLuma = Math.min(current.minLuma, meanLuma);
  current.maxLuma = Math.max(current.maxLuma, meanLuma);
  stats.set(key, current);

  const fixtureKey = `${entry.fixtureId}:${entry.state}:${entry.theme}`;
  const pair = dims.get(fixtureKey) ?? {};
  pair[entry.platform] = { width, height };
  dims.set(fixtureKey, pair);

  const baseName = path.basename(entry.file).replace(/-(light|dark)\.png$/i, "");
  if (entry.theme === "dark" && meanLuma > DARK_MAX_LUMA) {
    failures.push(
      `[dark-light-leak] ${entry.platform} ${entry.file}: meanLuma=${meanLuma.toFixed(1)} > ${DARK_MAX_LUMA}`,
    );
  }
  if (
    entry.theme === "light" &&
    !LIGHT_DARK_EXEMPT_FIXTURES.has(baseName) &&
    meanLuma < LIGHT_MIN_LUMA
  ) {
    failures.push(
      `[light-too-dark] ${entry.platform} ${entry.file}: meanLuma=${meanLuma.toFixed(1)} < ${LIGHT_MIN_LUMA}`,
    );
  }
}

const manifestVersion =
  manifest.version ??
  Object.values(manifest.platforms ?? {}).find((p) => p?.version)?.version ??
  "unknown";
console.log(`native:audit checked ${entries.length} snapshots (manifest version ${manifestVersion}):`);
for (const [key, s] of [...stats.entries()].sort()) {
  console.log(
    `  ${key.padEnd(16)} count=${String(s.count).padStart(3)}  luma=[${s.minLuma.toFixed(1)}, ${s.maxLuma.toFixed(1)}]`,
  );
}

const ratioOutliers = [];
for (const [fixtureKey, pair] of dims.entries()) {
  if (!pair.windows || !pair.android) continue;
  const winAspect = pair.windows.width / pair.windows.height;
  const andAspect = pair.android.width / pair.android.height;
  const ratio = Math.max(winAspect / andAspect, andAspect / winAspect);
  if (ratio > 2.2) {
    ratioOutliers.push({ fixtureKey, ratio: ratio.toFixed(2), win: pair.windows, and: pair.android });
  }
}
if (ratioOutliers.length > 0) {
  console.log(`  aspect outliers (windows vs android, ratio > 2.2): ${ratioOutliers.length}`);
  for (const item of ratioOutliers.slice(0, 10)) {
    console.log(
      `    ${item.fixtureKey}: ratio=${item.ratio} (win=${item.win.width}x${item.win.height}, and=${item.and.width}x${item.and.height})`,
    );
  }
}

if (failures.length > 0) {
  console.error(`\nnative:audit failed (${failures.length} issues):`);
  for (const f of failures) console.error(`  ${f}`);
  process.exit(1);
}

console.log("native:audit passed: 0 missing/corrupt/luma issues.");
