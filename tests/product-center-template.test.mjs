import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync('/Users/wzh/code/html/pages/product-center.html', 'utf8');

test('产品中心页应接入全站导航并显示页面标题', () => {
  assert.ok(html.includes('data-layout-header'));
  assert.ok(html.includes('pc-page-title'));
  assert.ok(html.includes('产品中心'));
  assert.ok(html.includes('../assets/js/layout.js'));
});

test('产品中心页应提供动态筛选树与动态列表容器', () => {
  assert.ok(html.includes('data-product-center-filter'));
  assert.ok(html.includes('data-product-center-tree'));
  assert.ok(html.includes('data-product-center-list'));
  assert.ok(html.includes('../assets/js/products-data.js'));
  assert.ok(html.includes('../assets/js/products.js'));
});

test('产品中心页应包含右侧悬浮栏和右下固定电话按钮', () => {
  assert.ok(html.includes('免费电话'));
  assert.ok(html.includes('免费咨询'));
  assert.ok(html.includes('pc-fixed-call'));
});

test('产品中心页 Tailwind 配置应使用 tw 前缀并禁用 preflight', () => {
  assert.ok(html.includes('tailwind.config'));
  assert.ok(html.includes("prefix: 'tw-'"));
  assert.ok(html.includes('preflight: false'));
});

test('产品中心主容器不应叠加额外 tw 横向内边距导致与首页对齐偏移', () => {
  assert.ok(!html.includes('tw-px-4'));
  assert.ok(!html.includes('md:tw-px-6'));
  assert.ok(!html.includes('lg:tw-px-8'));
});
