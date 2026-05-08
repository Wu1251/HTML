import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const rootContact = readFileSync('/Users/wzh/code/html/contact.html', 'utf8');
const rootProducts = readFileSync('/Users/wzh/code/html/products.html', 'utf8');

test('根目录联系页应作为 thin entry 跳转到 pages/contact.html', () => {
  assert.ok(rootContact.includes("window.location.replace('pages/contact.html')"));
  assert.ok(rootContact.includes('<link rel="canonical" href="pages/contact.html">'));
});

test('根目录联系页不应再承载完整联系布局', () => {
  assert.ok(!rootContact.includes('data-contact-layout'));
  assert.ok(!rootContact.includes('data-contact-map-panel'));
  assert.ok(!rootContact.includes('data-contact-nav-cta'));
});

test('根入口产品页应保持 thin entry 并跳转到 pages/product-center.html', () => {
  assert.ok(rootProducts.includes("window.location.replace('pages/product-center.html')"));
  assert.ok(rootProducts.includes('<link rel="canonical" href="pages/product-center.html">'));
});

test('应移除冗余产品别名入口文件，保持入口结构整洁', () => {
  assert.equal(existsSync('/Users/wzh/code/html/product.hmtl'), false);
  assert.equal(existsSync('/Users/wzh/code/html/pages/products.html'), false);
});
