import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync('/Users/wzh/code/html/pages/product-center.html', 'utf8');
const productsJs = fs.readFileSync('/Users/wzh/code/html/assets/js/products.js', 'utf8');

test('产品中心页应包含顶部横向筛选条容器', () => {
  assert.ok(html.includes('data-product-center-filter'));
});

test('产品中心脚本应支持树折叠与筛选联动', () => {
  assert.ok(productsJs.includes('data-tree-toggle'));
  assert.ok(productsJs.includes('renderCenterFilter'));
  assert.ok(productsJs.includes('categoryFromUrl'));
});

test('产品卡片应包含查看详情按钮层', () => {
  assert.ok(productsJs.includes('product-card-cta'));
  assert.ok(productsJs.includes('查看详情'));
});
