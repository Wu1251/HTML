import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync('/Users/wzh/code/html/pages/contact.html', 'utf8');
const css = fs.readFileSync('/Users/wzh/code/html/assets/css/pages.css', 'utf8');
const responsiveCss = fs.readFileSync('/Users/wzh/code/html/assets/css/responsive.css', 'utf8');

test('联系我们页应在PC断点使用双栏而非移动单栏', () => {
  assert.ok(html.includes('data-contact-layout'));
  assert.ok(html.includes('lg:tw-grid-cols-[0.95fr_1.55fr]'));
  assert.ok(html.includes('xl:tw-grid-cols-[0.95fr_1.75fr]'));
  assert.ok(html.includes('contact-layout'));
});

test('左侧信息栏应包含企业联系信息与图标节点', () => {
  assert.ok(html.includes('data-contact-info-panel'));
  assert.ok(html.includes('data-contact-item="address"'));
  assert.ok(html.includes('data-contact-item="phone"'));
  assert.ok(html.includes('data-contact-item="email"'));
  assert.ok(!html.includes('data-contact-item="fax"'));
});

test('右侧应包含可交互地图与放大地图容器', () => {
  assert.ok(html.includes('data-contact-map-panel'));
  assert.ok(html.includes('contact-map-frame'));
  assert.ok(!html.includes('tw-h-[460px] md:tw-h-[620px] xl:tw-h-[700px]'));
  assert.ok(html.includes('iframe'));
  assert.ok(html.includes('allowfullscreen'));
  assert.ok(html.includes('深圳市星图威科技有限公司'));
  assert.ok(html.includes('632951083@qq.com'));
});

test('联系页应保留地图导航按钮与布局锚点', () => {
  assert.ok(html.includes('data-contact-nav-cta'));
  assert.ok(html.includes('打开地图导航'));
  assert.ok(html.includes('data-contact-map-meta'));
  assert.ok(html.includes('data-contact-nav-wrap'));
  assert.ok(html.includes('data-contact-map-footer'));
});

test('联系页样式应包含PC完整地图尺寸与防挤压规则', () => {
  assert.ok(css.includes('.contact-layout{display:grid;'));
  assert.ok(css.includes('gap:28px;align-items:stretch'));
  assert.ok(css.includes('.contact-map-frame{height:680px;min-height:680px}'));
  assert.ok(css.includes('.contact-map-slab{'));
  assert.ok(css.includes('min-width:0;overflow:hidden'));
  assert.ok(css.includes('.contact-info-slab{'));
  assert.ok(css.includes('min-width:320px'));
});

test('中等桌面与平板断点应区分，避免PC误用移动布局', () => {
  assert.match(responsiveCss, /@media \(min-width: 992px\) and \(max-width: 1199px\)\{[\s\S]*\.contact-layout\{grid-template-columns:minmax\(280px,\.95fr\) minmax\(0,1\.4fr\);gap:22px\}/);
  assert.match(responsiveCss, /@media \(min-width: 768px\) and \(max-width: 991px\)\{[\s\S]*\.contact-layout\{grid-template-columns:1fr;gap:18px\}/);
});
