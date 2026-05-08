import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizeProductName, toProductRecord, compareByFolderHierarchy } from '../tools/build-product-data.mjs';

assert.equal(normalizeProductName('MF-8（欧宝声）1.png'), 'MF 8（欧宝声）1');
assert.equal(normalizeProductName('AC-12SUB back.png'), 'AC 12SUB back');

const rec = toProductRecord('全频音箱/MF系列/MF-8（欧宝声）1.png');
assert.equal(rec.category, '全频音箱');
assert.equal(rec.series, 'MF系列');
assert.equal(rec.name, 'MF 8（欧宝声）1');
assert.equal(rec.image, '产品图片/全频音箱/MF系列/MF-8（欧宝声）1.png');

assert.equal(compareByFolderHierarchy('全频音箱/BT系列/BT-10.png', '全频音箱/BT系列/BT-8.png') > 0, true);
assert.equal(compareByFolderHierarchy('全频音箱/BT系列/BT-8.png', '全频音箱/EN系列/EN-8.png') < 0, true);
assert.equal(compareByFolderHierarchy('全频音箱/BT系列/BT-8.png', '调音台/模拟调音台-M系列/M216USBlogo.png') < 0, true);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const injectedPath = path.resolve(__dirname, '../assets/js/products-data.js');
const injected = fs.readFileSync(injectedPath, 'utf8');
assert.ok(injected.startsWith('window.__PRODUCT_DATA__ = '));
assert.ok(injected.trimEnd().endsWith(';'));
assert.equal(injected.trimEnd().split('\n').length, 1);
