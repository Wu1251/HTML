import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('style contract: mobile-sub-toggle and promo-strip are defined in components.css', () => {
  const css = readFileSync('assets/css/components.css', 'utf8');
  assert.match(css, /\.mobile-sub-toggle\s*\{/);
  assert.match(css, /\.promo-strip\s*\{/);
});
