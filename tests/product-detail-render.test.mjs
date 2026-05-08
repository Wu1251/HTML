import assert from 'node:assert/strict';
import fs from 'node:fs';

const detailHtml = fs.readFileSync('/Users/wzh/code/html/pages/product-detail.html', 'utf8');
const productsJs = fs.readFileSync('/Users/wzh/code/html/assets/js/products.js', 'utf8');

assert.ok(detailHtml.includes('data-product-detail-root'));
assert.ok(productsJs.includes('function renderDetail('));
assert.ok(productsJs.includes('new URLSearchParams(window.location.search)'));
