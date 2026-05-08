import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

function renderHeader(pathname) {
  const headerTarget = {
    innerHTML: '',
    querySelectorAll() {
      return [];
    }
  };
  const footerTarget = { innerHTML: '' };

  const documentMock = {
    querySelector(selector) {
      if (selector === '[data-layout-header]') return headerTarget;
      if (selector === '[data-layout-footer]') return footerTarget;
      return null;
    }
  };

  const context = {
    window: { location: { pathname }, __PRODUCT_DATA__: { products: [
      { sourcePath: '产品图片/线阵音箱/LA系列/LA-208.png' },
      { sourcePath: '产品图片/全频音箱/BT系列/BT-8-15.png' }
    ] } },
    document: documentMock,
    Array,
    console
  };

  const source = readFileSync('/Users/wzh/code/html/assets/js/layout.js', 'utf8');
  vm.runInNewContext(source, context);
  return headerTarget.innerHTML;
}

test('导航应仅保留首页、产品中心、公司介绍、联系我们四个一级项', () => {
  const headerHTML = renderHeader('/index.html');
  assert.match(headerHTML, /href="\.\/index\.html">首页<\/a>/);
  assert.match(headerHTML, /href="\.\/pages\/product-center\.html\?expand=all">产品中心<\/a>/);
  assert.match(headerHTML, /href="\.\/pages\/brand-center\.html">公司介绍<\/a>/);
  assert.match(headerHTML, /href="\.\/pages\/contact\.html">联系我们<\/a>/);
  assert.equal((headerHTML.match(/class="nav-link/g) || []).length, 4);
});

test('从 /pages 下渲染导航应使用 ../ 前缀且仍为四项', () => {
  const headerHTML = renderHeader('/pages/product-center.html');
  assert.match(headerHTML, /href="\.\.\/index\.html">首页<\/a>/);
  assert.match(headerHTML, /href="\.\.\/pages\/product-center\.html\?expand=all">产品中心<\/a>/);
  assert.match(headerHTML, /href="\.\.\/pages\/brand-center\.html">公司介绍<\/a>/);
  assert.match(headerHTML, /href="\.\.\/pages\/contact\.html">联系我们<\/a>/);
  assert.equal((headerHTML.match(/class="nav-link/g) || []).length, 4);
});

test('导航不应再渲染子菜单结构，避免抖动和误触', () => {
  const headerHTML = renderHeader('/index.html');
  assert.ok(!headerHTML.includes('class="sub-nav'));
  assert.ok(!headerHTML.includes('has-sub'));
  assert.ok(!headerHTML.includes('product-tree-subnav'));
});

test('导航链接应保留标准 href 导航（无强制跳转函数）', () => {
  const src = readFileSync('/Users/wzh/code/html/assets/js/layout.js', 'utf8');
  assert.ok(src.includes('<a class="nav-link'));
  assert.ok(!src.includes('function forceNavigate(link,e)'));
  assert.ok(!src.includes("querySelectorAll('.main-nav .nav-link')"));
  assert.ok(!src.includes("querySelectorAll('.mobile-nav a')"));
  assert.ok(!src.includes('window.location.assign(href)'));
});

