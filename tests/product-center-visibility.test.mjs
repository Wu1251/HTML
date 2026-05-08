import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const centerHtml = fs.readFileSync('/Users/wzh/code/html/pages/product-center.html', 'utf8');
const productsJs = fs.readFileSync('/Users/wzh/code/html/assets/js/products.js', 'utf8');

test('产品中心树面板应默认保持可见状态', () => {
  assert.ok(centerHtml.includes('class="card pc-tree-panel is-in"'));
});

test('产品卡片渲染应带 is-in 类避免 reveal 过渡后变空白', () => {
  assert.ok(productsJs.includes('product-dynamic-card is-in'));
});
