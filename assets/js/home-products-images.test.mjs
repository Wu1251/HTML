import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

test('homepage product exhibition should use images from pages folder', () => {
  const html = readFileSync(resolve('/Users/wzh/code/html/index.html'), 'utf8');

  const productSectionMatch = html.match(/<section class="section home-products">[\s\S]*?<\/section>/);
  assert.ok(productSectionMatch, 'home-products section should exist');

  const productSection = productSectionMatch[0];
  const imageMatches = productSection.match(/<img[^>]+src="pages\/[^"]+\.(jpg|jpeg|png|webp|gif|svg)"[^>]*>/g) || [];

  assert.ok(imageMatches.length >= 5, 'home-products should contain at least 5 product images from pages folder');
});
