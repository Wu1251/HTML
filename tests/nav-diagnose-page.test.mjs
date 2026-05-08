import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

test('导航诊断页应存在并包含一键检测脚本', () => {
  const html = readFileSync(resolve('/Users/wzh/code/html/nav-diagnose.html'), 'utf8');
  assert.match(html, /<title>导航诊断<\/title>/);
  assert.match(html, /id="run-diagnose"/);
  assert.match(html, /\.main-nav \.nav-link, \.mobile-nav a/);
  assert.match(html, /window\.location\.assign\(/);
});
