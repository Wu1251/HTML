import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const mainJs = fs.readFileSync('/Users/wzh/code/html/assets/js/main.js', 'utf8');
const tokensCss = fs.readFileSync('/Users/wzh/code/html/assets/css/tokens.css', 'utf8');
const componentsCss = fs.readFileSync('/Users/wzh/code/html/assets/css/components.css', 'utf8');

test('产品中心页应跳过 reveal 初始化避免内容闪现后隐藏', () => {
  assert.ok(mainJs.includes("document.body.classList.contains('pc-page')"));
  assert.ok(mainJs.includes('if(isProductCenterPage){return;}'));
});

test('导航脚本应包含移动端隐藏态回收逻辑，避免页面切换残留位移', () => {
  assert.ok(mainJs.includes("document.body.classList.contains('pc-page')"));
  assert.ok(mainJs.includes("header.classList.remove('is-hide-mobile');"));
});

test('基础样式应提供滚动条槽位兜底避免横向跳变', () => {
  const baseCss = fs.readFileSync('/Users/wzh/code/html/assets/css/base.css', 'utf8');
  assert.ok(baseCss.includes('scrollbar-gutter:stable both-edges'));
  assert.ok(baseCss.includes('overflow-y:scroll'));
});

test('导航高度令牌应保持首页既有基线，滚动态不改变布局高度', () => {
  assert.ok(tokensCss.includes('--header-h:76px'));
  assert.ok(tokensCss.includes('--header-h-scrolled:64px'));
  assert.ok(!componentsCss.includes('.site-header.is-scrolled{height:var(--header-h-scrolled)'));
});
