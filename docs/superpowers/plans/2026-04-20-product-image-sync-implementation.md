# 产品图片驱动首页与产品中心同步 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 让首页产品区保留原位置展示，同时与产品中心共享同一份由 `产品图片/**/*.png` 自动生成的数据，并满足推广导向入口。

**Architecture:** 使用“离线生成 + 前端统一渲染”。先通过 Node 脚本扫描图片目录生成 `data/products.generated.json`，再由一个共享前端脚本在首页渲染精选、在产品中心渲染全量。HTML 仅做最小挂载点改造，保留现有版式与 URL。

**Tech Stack:** 静态 HTML/CSS/Vanilla JS、Node.js（内置 fs/path/url）、JSON 数据文件。

---

## File Structure (create/modify map)

- Create: `tools/build-product-data.mjs` — 扫描 `产品图片` 并生成产品 JSON。
- Create: `tests/build-product-data.test.mjs` — 名称清洗与路径解析的单元测试（Node assert）。
- Create: `data/products.generated.json` — 统一产品数据源。
- Create: `assets/js/products.js` — 首页/产品中心共享渲染逻辑。
- Modify: `index.html` — 将首页产品卡改为动态挂载容器，并引入 `assets/js/products.js`。
- Modify: `pages/product-center.html` — 将静态占位卡改为动态容器，并引入 `../assets/js/products.js`。
- Modify: `assets/css/pages.css` — 为动态产品卡补充轻量样式（不改整体视觉骨架）。

---

### Task 1: 构建产品数据生成器

**Files:**
- Create: `tools/build-product-data.mjs`
- Create: `data/products.generated.json`

- [ ] **Step 1: 先写失败测试（约束名称清洗和路径映射）**

```js
// tests/build-product-data.test.mjs (先建最小测试骨架，导入待实现函数)
import assert from 'node:assert/strict';
import { normalizeProductName, toProductRecord } from '../tools/build-product-data.mjs';

assert.equal(normalizeProductName('MF-8（欧宝声）1.png'), 'MF 8（欧宝声）1');
assert.equal(normalizeProductName('AC-12SUB back.png'), 'AC 12SUB back');

const rec = toProductRecord('全频音箱/MF系列/MF-8（欧宝声）1.png');
assert.equal(rec.category, '全频音箱');
assert.equal(rec.series, 'MF系列');
assert.equal(rec.name, 'MF 8（欧宝声）1');
assert.equal(rec.image, '产品图片/全频音箱/MF系列/MF-8（欧宝声）1.png');
```

- [ ] **Step 2: 运行测试确认失败**

Run: `node tests/build-product-data.test.mjs`
Expected: FAIL，报 `does not provide an export named normalizeProductName` 或模块不存在。

- [ ] **Step 3: 写最小实现（扫描 + 清洗 + JSON 输出）**

```js
// tools/build-product-data.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const IMAGE_ROOT = path.join(ROOT, '产品图片');
const OUTPUT = path.join(ROOT, 'data', 'products.generated.json');

function walk(dir) {
  const items = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const item of items) {
    const abs = path.join(dir, item.name);
    if (item.isDirectory()) files.push(...walk(abs));
    if (item.isFile() && item.name.toLowerCase().endsWith('.png')) files.push(abs);
  }
  return files;
}

export function normalizeProductName(filename) {
  const base = filename.replace(/\.png$/i, '');
  return base
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function toProductRecord(relativePath) {
  const parts = relativePath.split('/');
  const filename = parts[parts.length - 1];
  return {
    id: Buffer.from(relativePath).toString('base64url'),
    name: normalizeProductName(filename),
    image: `产品图片/${relativePath}`,
    category: parts[0] || '',
    series: parts[1] || '',
    subseries: parts[2] && parts.length > 3 ? parts[2] : '',
    sourcePath: `产品图片/${relativePath}`
  };
}

export function buildProductData() {
  const pngFiles = walk(IMAGE_ROOT)
    .map(abs => path.relative(IMAGE_ROOT, abs).split(path.sep).join('/'))
    .sort((a, b) => a.localeCompare(b, 'zh-Hans-CN'));

  const products = pngFiles.map(toProductRecord);
  return {
    generatedAt: new Date().toISOString(),
    total: products.length,
    products
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const payload = buildProductData();
  fs.mkdirSync(path.dirname(OUTPUT), { recursive: true });
  fs.writeFileSync(OUTPUT, JSON.stringify(payload, null, 2), 'utf8');
  console.log(`Generated ${payload.total} products -> ${path.relative(ROOT, OUTPUT)}`);
}
```

- [ ] **Step 4: 再跑测试确认通过**

Run: `node tests/build-product-data.test.mjs`
Expected: PASS（无输出或正常退出码 0）。

- [ ] **Step 5: 生成数据文件**

Run: `node tools/build-product-data.mjs`
Expected: 输出 `Generated <N> products -> data/products.generated.json`。

- [ ] **Step 6: Commit**

```bash
git add tools/build-product-data.mjs tests/build-product-data.test.mjs data/products.generated.json
git commit -m "feat: generate product catalog from png directory"
```

---

### Task 2: 实现共享前端渲染脚本

**Files:**
- Create: `assets/js/products.js`
- Test: `tests/build-product-data.test.mjs` (可补充纯函数测试)

- [ ] **Step 1: 先写失败测试（渲染模板函数）**

```js
// tests/build-product-data.test.mjs 追加
import { productCardHtml } from '../assets/js/products.js';

const html = productCardHtml({
  id: 'x1',
  name: 'MF 8',
  image: '产品图片/全频音箱/MF系列/MF-8.png',
  category: '全频音箱',
  series: 'MF系列'
}, '../');

assert.ok(html.includes('product-detail.html?id=x1'));
assert.ok(html.includes('MF 8'));
assert.ok(html.includes('全频音箱 / MF系列'));
```

- [ ] **Step 2: 运行测试确认失败**

Run: `node tests/build-product-data.test.mjs`
Expected: FAIL，报 `Cannot find module '../assets/js/products.js'`。

- [ ] **Step 3: 写最小渲染实现（首页精选 + 产品中心全量）**

```js
// assets/js/products.js
(function () {
  function isHomePage() {
    var path = window.location.pathname;
    return path.endsWith('/index.html') || path === '/' || path === '';
  }

  function levelPrefix() {
    return isHomePage() ? '' : '../';
  }

  function detailHref(id, prefix) {
    return prefix + 'pages/product-detail.html?id=' + encodeURIComponent(id);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function imageSrc(path, prefix) {
    return prefix + path;
  }

  function productCardHtml(item, prefix) {
    return '' +
      '<a class="card card-link product-dynamic-card" data-card-link href="' + detailHref(item.id, prefix) + '">' +
      '  <img class="placeholder-image-4x3" src="' + imageSrc(item.image, prefix) + '" alt="' + escapeHtml(item.name) + '">' +
      '  <div class="card-body">' +
      '    <h3 class="product-dynamic-title">' + escapeHtml(item.name) + '</h3>' +
      '    <p class="product-dynamic-meta">' + escapeHtml(item.category) + ' / ' + escapeHtml(item.series) + '</p>' +
      '  </div>' +
      '</a>';
  }

  function renderHome(products, prefix) {
    var root = document.querySelector('[data-home-product-list]');
    if (!root) return;
    var featured = products.slice(0, 5);
    root.innerHTML = featured.map(function (item) { return productCardHtml(item, prefix); }).join('');
  }

  function renderCenter(products, prefix) {
    var root = document.querySelector('[data-product-center-list]');
    if (!root) return;
    root.innerHTML = products.map(function (item) { return productCardHtml(item, prefix); }).join('');
  }

  function init() {
    var prefix = levelPrefix();
    var dataUrl = prefix + 'data/products.generated.json';
    fetch(dataUrl)
      .then(function (res) { return res.json(); })
      .then(function (data) {
        var products = Array.isArray(data.products) ? data.products : [];
        renderHome(products, prefix);
        renderCenter(products, prefix);
      })
      .catch(function () {});
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { productCardHtml };
  }
  if (typeof window !== 'undefined') {
    window.productCardHtml = productCardHtml;
    init();
  }
})();
```

- [ ] **Step 4: 运行测试确认通过**

Run: `node tests/build-product-data.test.mjs`
Expected: PASS。

- [ ] **Step 5: Commit**

```bash
git add assets/js/products.js tests/build-product-data.test.mjs
git commit -m "feat: add shared product renderer for home and center pages"
```

---

### Task 3: 改造首页产品区为动态数据挂载

**Files:**
- Modify: `index.html`

- [ ] **Step 1: 先写失败测试（DOM 挂载点存在）**

```js
// tests/home-template.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync('index.html', 'utf8');
assert.ok(html.includes('data-home-product-list'));
assert.ok(html.includes('assets/js/products.js'));
```

- [ ] **Step 2: 运行测试确认失败**

Run: `node tests/home-template.test.mjs`
Expected: FAIL，提示缺少 `data-home-product-list`。

- [ ] **Step 3: 修改首页 HTML（保留版位，仅替换内容来源）**

```html
<!-- index.html: product-matrix 内侧卡区改为挂载容器 -->
<div class="product-matrix">
  <a class="card card-link product-matrix-main" data-card-link href="pages/product-center.html">
    <img class="placeholder-image-16x9" src="pages/e3b18982ca65080b37685dc965c3fa86.jpg" alt="产品中心入口">
    <div class="card-body">
      <h3 class="product-dynamic-title">产品中心</h3>
      <p class="product-dynamic-meta">查看全部产品并快速筛选</p>
    </div>
  </a>
  <div class="product-matrix-side" data-home-product-list></div>
</div>

<!-- 底部 script 增加 products.js -->
<script src="assets/js/products.js"></script>
```

- [ ] **Step 4: 再跑测试确认通过**

Run: `node tests/home-template.test.mjs`
Expected: PASS。

- [ ] **Step 5: Commit**

```bash
git add index.html tests/home-template.test.mjs
git commit -m "feat: wire home product section to generated product data"
```

---

### Task 4: 改造产品中心页为全量动态列表

**Files:**
- Modify: `pages/product-center.html`

- [ ] **Step 1: 先写失败测试（中心页挂载点存在）**

```js
// tests/product-center-template.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync('pages/product-center.html', 'utf8');
assert.ok(html.includes('data-product-center-list'));
assert.ok(html.includes('../assets/js/products.js'));
```

- [ ] **Step 2: 运行测试确认失败**

Run: `node tests/product-center-template.test.mjs`
Expected: FAIL，提示缺少 `data-product-center-list`。

- [ ] **Step 3: 修改产品中心 HTML（占位卡替换为动态容器）**

```html
<!-- pages/product-center.html: 保留 section 与 filter-row，替换 grid 区 -->
<div class="grid grid-4" data-product-center-list></div>

<!-- 底部 script 增加 products.js -->
<script src="../assets/js/products.js"></script>
```

- [ ] **Step 4: 再跑测试确认通过**

Run: `node tests/product-center-template.test.mjs`
Expected: PASS。

- [ ] **Step 5: Commit**

```bash
git add pages/product-center.html tests/product-center-template.test.mjs
git commit -m "feat: render full product center list from shared data source"
```

---

### Task 5: 样式补齐与推广入口验证

**Files:**
- Modify: `assets/css/pages.css`
- Modify: `index.html` (若需 CTA 文案微调)
- Test: `tests/ui-smoke.test.mjs`

- [ ] **Step 1: 先写失败测试（关键类名与 CTA 存在）**

```js
// tests/ui-smoke.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';

const home = fs.readFileSync('index.html', 'utf8');
const center = fs.readFileSync('pages/product-center.html', 'utf8');
const css = fs.readFileSync('assets/css/pages.css', 'utf8');

assert.ok(home.includes('pages/product-center.html'));
assert.ok(home.includes('data-home-product-list'));
assert.ok(center.includes('data-product-center-list'));
assert.ok(css.includes('.product-dynamic-card'));
```

- [ ] **Step 2: 运行测试确认失败**

Run: `node tests/ui-smoke.test.mjs`
Expected: FAIL，提示缺少 `.product-dynamic-card`。

- [ ] **Step 3: 添加最小样式确保视觉不破版**

```css
/* assets/css/pages.css */
.product-dynamic-card .card-body { padding: 14px 16px; }
.product-dynamic-title { margin: 0; font-size: 16px; line-height: 1.4; }
.product-dynamic-meta { margin: 8px 0 0; color: var(--text-subtle); font-size: 13px; }
.product-matrix-side[data-home-product-list] { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 16px; }
```

- [ ] **Step 4: 运行全部测试**

Run: `node tests/build-product-data.test.mjs && node tests/home-template.test.mjs && node tests/product-center-template.test.mjs && node tests/ui-smoke.test.mjs`
Expected: 全部 PASS。

- [ ] **Step 5: 手工验收（浏览器）**

Run: `python3 -m http.server 8080`
Expected:
- 打开 `http://localhost:8080/index.html`：首页产品区仍在原位置，右侧为动态产品卡，含“产品中心”强引导。
- 打开 `http://localhost:8080/pages/product-center.html`：全量产品卡可见。
- 观察 `back/组合/logo/中性` 命名图片均已出现。

- [ ] **Step 6: Commit**

```bash
git add assets/css/pages.css index.html pages/product-center.html tests/ui-smoke.test.mjs
git commit -m "feat: finalize product sync UX and promotion entry"
```

---

## Self-Review

- **Spec coverage:**
  - 首页原位展示：Task 3
  - 首页与产品中心统一数据：Task 1 + Task 2 + Task 4
  - 来源为 `产品图片/**/*.png`：Task 1
  - 全量展示不筛除：Task 1 + Task 4
  - 推广入口强化：Task 3 + Task 5
- **Placeholder scan:** 已移除 TBD/TODO/“自行处理”等占位描述。
- **Type consistency:** 数据字段统一使用 `id/name/image/category/series/subseries/sourcePath`，渲染与测试一致。
