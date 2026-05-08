import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { productCardHtml } from '../assets/js/products.shared.mjs';

const html = productCardHtml(
  {
    id: 'x1',
    name: 'MF 8',
    image: '产品图片/全频音箱/MF系列/MF-8.png',
    category: '全频音箱',
    series: 'MF系列'
  },
  ''
);

assert.ok(html.includes('pages/product-detail.html?id=x1'));
assert.ok(html.includes('MF 8'));
assert.ok(html.includes('全频音箱 / MF系列'));

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const productsJsPath = path.resolve(__dirname, '../assets/js/products.js');
const productsJs = fs.readFileSync(productsJsPath, 'utf8');
assert.ok(productsJs.includes('function encodePath(path)'));
assert.ok(productsJs.includes('encodeURIComponent(part)'));
assert.ok(productsJs.includes('window.__PRODUCT_DATA__'));
