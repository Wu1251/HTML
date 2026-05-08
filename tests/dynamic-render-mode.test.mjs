import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const indexHtmlPath = path.resolve(__dirname, '../index.html');
const indexHtml = fs.readFileSync(indexHtmlPath, 'utf8');

assert.ok(indexHtml.includes('data-home-product-main></div>'));
assert.ok(indexHtml.includes('data-home-product-list></div>'));
assert.ok(indexHtml.includes('assets/js/products-data.js'));
assert.ok(indexHtml.includes('assets/js/products.js'));

assert.ok(!indexHtml.includes('data-home-product-list></div></a><a class="card card-link product-dynamic-card"'));
