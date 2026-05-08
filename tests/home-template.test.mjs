import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync('/Users/wzh/code/html/index.html', 'utf8');

test('首页应保留主视觉和产品模块容器', () => {
  assert.ok(html.includes('home-banner'));
  assert.ok(html.includes('home-products'));
  assert.ok(html.includes('data-home-product-main'));
  assert.ok(html.includes('data-home-product-list'));
});

test('首页应接入动态产品数据脚本', () => {
  assert.ok(html.includes('assets/js/products-data.js'));
  assert.ok(html.includes('assets/js/products.js'));
});

test('首页应包含产品中心入口并移除空白占位模块', () => {
  assert.ok(html.includes('pages/product-center.html'));
  assert.ok(!html.includes('home-solutions'));
  assert.ok(!html.includes('home-cases'));
  assert.ok(!html.includes('home-news'));
  assert.ok(!html.includes('home-cta'));
  assert.ok(!html.includes('placeholder placeholder-block-sm'));
  assert.ok(!html.includes('placeholder placeholder-block-lg'));
});
