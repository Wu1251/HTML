import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';

function executeLayout(pathname) {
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
    window: {
      location: {
        pathname
      }
    },
    document: documentMock,
    Array,
    console
  };

  const source = readFileSync(resolve('/Users/wzh/code/html/assets/js/layout.js'), 'utf8');
  vm.runInNewContext(source, context);

  return { headerHTML: headerTarget.innerHTML };
}

const componentsCss = readFileSync(resolve('/Users/wzh/code/html/assets/css/components.css'), 'utf8');
const responsiveCss = readFileSync(resolve('/Users/wzh/code/html/assets/css/responsive.css'), 'utf8');

test('PC 导航应仅渲染四个一级项（首页/产品中心/公司介绍/联系我们）', () => {
  const { headerHTML } = executeLayout('/index.html');
  assert.equal((headerHTML.match(/class="nav-link/g) || []).length, 4);
  assert.match(headerHTML, /href="\.\/index\.html">首页<\/a>/);
  assert.match(headerHTML, /href="\.\/pages\/product-center\.html\?expand=all">产品中心<\/a>/);
  assert.match(headerHTML, /href="\.\/pages\/brand-center\.html">公司介绍<\/a>/);
  assert.match(headerHTML, /href="\.\/pages\/contact\.html">联系我们<\/a>/);
});

test('从 /pages 下渲染时，导航链接应使用 ../ 前缀', () => {
  const { headerHTML } = executeLayout('/pages/contact.html');
  assert.match(headerHTML, /href="\.\.\/index\.html">首页<\/a>/);
  assert.match(headerHTML, /href="\.\.\/pages\/product-center\.html\?expand=all">产品中心<\/a>/);
  assert.match(headerHTML, /href="\.\.\/pages\/brand-center\.html">公司介绍<\/a>/);
  assert.match(headerHTML, /href="\.\.\/pages\/contact\.html">联系我们<\/a>/);
});

test('导航不应输出 has-sub/sub-nav 结构，避免悬停抖动源', () => {
  const { headerHTML } = executeLayout('/index.html');
  assert.ok(!headerHTML.includes('has-sub'));
  assert.ok(!headerHTML.includes('class="sub-nav'));
  assert.ok(!headerHTML.includes('product-tree-subnav'));
});

test('桌面端应强制隐藏移动面板和遮罩，避免覆盖导航', () => {
  assert.match(componentsCss, /@media \(min-width:768px\)\{[\s\S]*\.mobile-panel\{display:none !important\}/);
  assert.match(componentsCss, /@media \(min-width:768px\)\{[\s\S]*\.mobile-backdrop\{display:none !important\}/);
});

test('中等桌面宽度应显示主导航并隐藏移动按钮', () => {
  assert.match(responsiveCss, /@media \(min-width: 992px\) and \(max-width: 1199px\)\{[\s\S]*\.main-nav\{display:flex\}/);
  assert.match(responsiveCss, /@media \(min-width: 992px\) and \(max-width: 1199px\)\{[\s\S]*\.mobile-toggle\{display:none\}/);
});
