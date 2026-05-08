import assert from 'node:assert/strict';
import fs from 'node:fs';

const indexHtml = fs.readFileSync('/Users/wzh/code/html/index.html', 'utf8');
const centerHtml = fs.readFileSync('/Users/wzh/code/html/pages/product-center.html', 'utf8');
const css = fs.readFileSync('/Users/wzh/code/html/assets/css/pages.css', 'utf8');

assert.ok(indexHtml.includes('pages/product-center.html'));
assert.ok(indexHtml.includes('data-home-product-list'));
assert.ok(indexHtml.includes('assets/js/products.js'));
assert.ok(centerHtml.includes('data-product-center-tree'));
assert.ok(css.includes('.pc-home-grid'));
assert.ok(css.includes('.pc-center-layout'));
