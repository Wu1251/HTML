import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

[
  'pages/product-detail.html',
  'pages/solution-detail.html',
  'pages/case-detail.html',
  'pages/news-detail.html',
  'pages/service-item.html'
].forEach((file) => {
  test(`${file} should include detail-top detail-tabs and promo-strip`, () => {
    const html = readFileSync(file, 'utf8');
    assert.match(html, /detail-top/);
    assert.match(html, /detail-tabs/);
    assert.match(html, /promo-strip/);
  });
});
