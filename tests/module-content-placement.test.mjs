import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const brand = readFileSync('/Users/wzh/code/html/pages/brand-center.html', 'utf8');
const product = readFileSync('/Users/wzh/code/html/pages/product-center.html', 'utf8');
const contact = readFileSync('/Users/wzh/code/html/pages/contact.html', 'utf8');
const pagesCss = readFileSync('/Users/wzh/code/html/assets/css/pages.css', 'utf8');

test('公司介绍应放在品牌中心页面', () => {
  assert.ok(brand.includes('公司介绍'));
  assert.ok(brand.includes('深圳市星图威科技有限公司，全权负责旗下音响品牌欧宝声（OpelSound）在亚太地区的生产、销售及业务经营，并为相关客户提供方案设计、安装调试、专业培训、产品售后等一站式服务。'));
  assert.ok(brand.includes('欧宝声（OpelSound）秉承了德国人工业设计理念和精益求精，追求优越产品的精神，结合中国人的风格喜好，专门为中国市场量身定制了若干系列产品。深圳市星图威科技有限公司对产品的每一个细节都有要求。'));
  assert.ok(brand.includes('欧宝声（OpelSound）每一款新产品的推出都要花费电声工程师若干年的心血'));
});

test('公司介绍应使用更大字号与更美观字体组合', () => {
  assert.ok(brand.includes('class="container brand-intro"'));
  assert.ok(brand.includes('class="brand-intro-title"'));
  assert.ok(brand.includes('class="brand-intro-content"'));
  assert.ok(pagesCss.includes('.brand-intro{max-width:980px;font-family:"Source Han Sans SC","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif}'));
  assert.ok(pagesCss.includes('.brand-intro-title{margin:0 0 20px;font-size:40px;line-height:1.18;font-weight:700'));
  assert.ok(pagesCss.includes('.brand-intro-content p{margin:0;font-size:19px;line-height:2;letter-spacing:.014em;color:#333}'));
});

test('产品中心页面应包含动态树与动态列表容器', () => {
  assert.ok(product.includes('data-product-center-tree'));
  assert.ok(product.includes('data-product-center-list'));
  assert.ok(product.includes('../assets/js/products-data.js'));
  assert.ok(product.includes('../assets/js/products.js'));
});

test('联系我们页面应包含指定地址与电话', () => {
  assert.ok(contact.includes('联系我们'));
  assert.ok(contact.includes('地址：广东省深圳市龙华区民治街道皇嘉商务中心B1115'));
  assert.ok(contact.includes('电话：18565800075（曾经理）'));
  assert.ok(contact.includes('data-contact-layout'));
  assert.ok(contact.includes('data-contact-map-panel'));
  assert.ok(contact.includes('data-contact-nav-cta'));
  assert.ok(contact.includes('打开地图导航'));
});
