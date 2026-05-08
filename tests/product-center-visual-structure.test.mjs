import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync('/Users/wzh/code/html/pages/product-center.html', 'utf8');

test('产品中心应采用树+列表双栏结构', () => {
  const layoutCount = (html.match(/class="pc-center-layout"/g) || []).length;
  const treeCount = (html.match(/data-product-center-tree/g) || []).length;
  const listCount = (html.match(/data-product-center-list/g) || []).length;
  assert.equal(layoutCount, 1);
  assert.equal(treeCount, 1);
  assert.equal(listCount, 1);
});

test('产品中心页应包含统一风格页头标题', () => {
  assert.ok(html.includes('sub-hero section'));
  assert.ok(html.includes('pc-page-title'));
});

test('产品中心应保留统一风格容器类名', () => {
  assert.ok(html.includes('pc-home-grid'));
  assert.ok(html.includes('pc-uniform-grid'));
});
