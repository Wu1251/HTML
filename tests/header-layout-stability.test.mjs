import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const componentsCss = fs.readFileSync('/Users/wzh/code/html/assets/css/components.css', 'utf8');
const baseCss = fs.readFileSync('/Users/wzh/code/html/assets/css/base.css', 'utf8');

test('sub-nav 应使用 top:100% 贴合 nav-link 底部', () => {
  assert.ok(componentsCss.includes('.sub-nav{'));
  assert.ok(componentsCss.includes('top:100%'));
  assert.ok(!componentsCss.includes('top:46px'));
});

test('page-main 顶部补偿应固定，滚动不触发二次补偿', () => {
  assert.ok(baseCss.includes('.page-main{padding-top:var(--header-h)}'));
  assert.ok(!baseCss.includes('body.is-header-scrolled .page-main'));
});

test('site-header 滚动态不应再改变 header 高度', () => {
  assert.ok(!componentsCss.includes('.site-header.is-scrolled{\n  height:var(--header-h-scrolled);'));
});
