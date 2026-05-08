import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';

test('mobile 导航应输出四个可直接跳转链接且无子菜单按钮', () => {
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

  const windowMock = {
    location: {
      pathname: '/index.html'
    }
  };

  const context = {
    document: documentMock,
    window: windowMock,
    console
  };

  const source = readFileSync(resolve('/Users/wzh/code/html/assets/js/layout.js'), 'utf8');
  vm.runInNewContext(source, context);

  assert.match(headerTarget.innerHTML, /<a class="tw-flex tw-items-center tw-justify-between tw-py-3" href="\.\/index\.html">首页<\/a>/);
  assert.match(headerTarget.innerHTML, /<a class="tw-flex tw-items-center tw-justify-between tw-py-3" href="\.\/pages\/product-center\.html\?expand=all">产品中心<\/a>/);
  assert.match(headerTarget.innerHTML, /<a class="tw-flex tw-items-center tw-justify-between tw-py-3" href="\.\/pages\/brand-center\.html">公司介绍<\/a>/);
  assert.match(headerTarget.innerHTML, /<a class="tw-flex tw-items-center tw-justify-between tw-py-3" href="\.\/pages\/contact\.html">联系我们<\/a>/);
  assert.ok(!headerTarget.innerHTML.includes('mobile-sub-toggle'));
  assert.ok(!headerTarget.innerHTML.includes('data-mobile-sub-trigger'));
  assert.match(headerTarget.innerHTML, /<button class="mobile-toggle" data-mobile-toggle aria-label="打开菜单" aria-expanded="false" aria-controls="mobile-panel"><span><\/span><\/button>/);
  assert.match(headerTarget.innerHTML, /<aside class="mobile-panel" id="mobile-panel" data-mobile-panel>/);
});
