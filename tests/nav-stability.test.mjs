import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const navJs = fs.readFileSync('/Users/wzh/code/html/assets/js/nav.js', 'utf8');
const layoutJs = fs.readFileSync('/Users/wzh/code/html/assets/js/layout.js', 'utf8');

test('nav.js 不应再使用全局 capture click 劫持', () => {
  assert.ok(!navJs.includes("document.addEventListener('click'"));
  assert.ok(!navJs.includes('closestNavLink'));
  assert.ok(!navJs.includes('linkFromPoint'));
});

test('layout.js 不应再注入 forceNavigate 强制跳转逻辑', () => {
  assert.ok(!layoutJs.includes('function forceNavigate(link,e)'));
  assert.ok(!layoutJs.includes("querySelectorAll('.main-nav .nav-link')"));
  assert.ok(!layoutJs.includes("querySelectorAll('.mobile-nav a')"));
});
