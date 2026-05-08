import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const IMAGE_ROOT = path.join(ROOT, '产品图片');
const OUTPUT = path.join(ROOT, 'data', 'products.generated.json');
const INJECT_OUTPUT = path.join(ROOT, 'assets', 'js', 'products-data.js');

function walkPngFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const absPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkPngFiles(absPath));
      continue;
    }
    if (entry.isFile() && entry.name.toLowerCase().endsWith('.png')) {
      files.push(absPath);
    }
  }
  return files;
}

export function normalizeProductName(filename) {
  const baseName = filename.replace(/\.png$/i, '');
  return baseName.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
}

export function toProductRecord(relativePath) {
  const parts = relativePath.split('/');
  const filename = parts[parts.length - 1] || '';
  return {
    id: Buffer.from(relativePath).toString('base64url'),
    name: normalizeProductName(filename),
    image: `产品图片/${relativePath}`,
    category: parts[0] || '',
    series: parts[1] || '',
    subseries: parts[2] && parts.length > 3 ? parts[2] : '',
    sourcePath: `产品图片/${relativePath}`
  };
}

function categoryRank(name) {
  var category = String(name || '');
  if (/音箱|音柱|线阵/.test(category)) return 1;
  if (/调音台/.test(category)) return 9;
  return 5;
}

export function compareByFolderHierarchy(a, b) {
  var left = String(a || '').split('/');
  var right = String(b || '').split('/');

  var rankDiff = categoryRank(left[0]) - categoryRank(right[0]);
  if (rankDiff !== 0) return rankDiff;

  var len = Math.max(left.length, right.length);
  for (var i = 0; i < len; i++) {
    var lv = left[i] || '';
    var rv = right[i] || '';
    if (lv === rv) continue;
    var segCmp = lv.localeCompare(rv, 'zh-Hans-CN', { numeric: true, sensitivity: 'base' });
    if (segCmp !== 0) return segCmp;
  }
  return String(a || '').localeCompare(String(b || ''), 'zh-Hans-CN', { numeric: true, sensitivity: 'base' });
}

export function buildProductData() {
  const files = walkPngFiles(IMAGE_ROOT)
    .map(absPath => path.relative(IMAGE_ROOT, absPath).split(path.sep).join('/'))
    .sort(compareByFolderHierarchy);

  const products = files.map(toProductRecord);
  return {
    generatedAt: new Date().toISOString(),
    total: products.length,
    products
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const payload = buildProductData();
  fs.mkdirSync(path.dirname(OUTPUT), { recursive: true });
  fs.writeFileSync(OUTPUT, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  fs.mkdirSync(path.dirname(INJECT_OUTPUT), { recursive: true });
  fs.writeFileSync(INJECT_OUTPUT, `window.__PRODUCT_DATA__ = ${JSON.stringify(payload)};\n`, 'utf8');
  console.log(`Generated ${payload.total} products -> ${path.relative(ROOT, OUTPUT)}`);
}
