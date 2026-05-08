import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

[
  'pages/solutions.html',
  'pages/cases.html',
  'pages/news-center.html'
].forEach((file) => {
  test(`${file} should include sub-hero and promo-strip`, () => {
    const html = readFileSync(file, 'utf8');
    assert.match(html, /sub-hero/);
    assert.match(html, /promo-strip/);
  });
});
