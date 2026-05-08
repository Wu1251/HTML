import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync('/Users/wzh/code/html/index.html', 'utf8');
const productsJs = fs.readFileSync('/Users/wzh/code/html/assets/js/products.js', 'utf8');
const pagesCss = fs.readFileSync('/Users/wzh/code/html/assets/css/pages.css', 'utf8');
const baseCss = fs.readFileSync('/Users/wzh/code/html/assets/css/base.css', 'utf8');

assert.ok(html.includes('data-home-banner'));
assert.ok(html.includes('data-banner-slide'));
assert.ok(html.includes('data-banner-dot'));
assert.ok(html.includes('data-home-product-main'));
assert.ok(html.includes('data-home-product-list'));
assert.ok(html.includes('assets/js/products.js'));
assert.ok(html.includes('assets/js/products-data.js'));
assert.ok(!html.includes('home-solutions'));
assert.ok(!html.includes('home-cases'));
assert.ok(!html.includes('home-news'));
assert.ok(!html.includes('home-cta'));

[
  '欧宝声LA线阵',
  '欧宝声AC线性音柱',
  '欧宝声BT系列音箱',
  '欧宝声EN系列音箱',
  '欧宝声NLP数字音频处理器',
  '欧宝声CS线性吸顶音箱',
  '欧宝声M系列调音台',
  '欧宝声数字功率放大器'
].forEach((name) => assert.ok(productsJs.includes(name), `missing home series: ${name}`));

[
  '产品图片/线阵音箱/LA系列/LA-208.png',
  '产品图片/音柱/AC有源超低音/AC-12SUB.png',
  '产品图片/全频音箱/BT系列/BT-8-15.png',
  '产品图片/全频音箱/EN系列/EN-8-10-12-15.png',
  '产品图片/音频处理器/数字音频处理器NLP-D系列/NLP-D88S不带网络.png',
  '产品图片/吸顶音箱/CS系列/吸顶音箱.png',
  '产品图片/调音台/模拟调音台-M系列/M216USBlogo.png',
  '产品图片/功放/模拟功放TA-超低音系列/TA-2400-21200.png',
  'home-horizontal-products',
  'grid-template-columns:repeat(4,minmax(0,1fr))',
  'height:168px',
  'pages/product-center.html?expand=all',
  "return 'path=' + encodeURIComponent(part);",
  'scroll-padding-top:calc(var(--header-h) + 10px)',
  '[id]{scroll-margin-top:calc(var(--header-h) + 10px)}'
].forEach((token) => assert.ok((productsJs + pagesCss + baseCss).includes(token), `missing home mapping: ${token}`));

assert.ok(!productsJs.includes('pages/product-detail.html?series='));
