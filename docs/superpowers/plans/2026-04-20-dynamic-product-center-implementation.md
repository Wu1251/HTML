# 动态产品中心与详情页 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现“首页展览位 + 独立产品中心列表 + 产品详情页”纯动态链路，并修复导航跳转稳定性。

**Architecture:** 使用单一数据源（`data/products.generated.json`）驱动首页、产品中心、详情页三处渲染。导航统一使用原生链接行为与单一 `navHref` 规则，避免脚本拦截差异。产品图片路径统一做 URL 分段编码，确保中文与特殊字符文件名可加载。

**Tech Stack:** 静态 HTML/CSS、Vanilla JS、Node.js（fs/path/url）、JSON 数据文件、Node assert 测试。

---

## File Structure (create/modify map)

- Modify: `tools/build-product-data.mjs` — 保持数据生成规则可复用（必要时补充字段）。
- Modify: `assets/js/layout.js` — 导航链接生成与跳转逻辑统一。
- Modify: `assets/js/products.js` — 首页/产品中心/详情页动态渲染，图片路径编码。
- Modify: `index.html` — 首页产品区恢复动态挂载容器，保留小图展览位结构。
- Modify: `pages/product-center.html` — 恢复动态列表挂载容器与脚本引入顺序。
- Modify: `pages/product-detail.html` — 增加动态详情挂载节点（按 id 渲染）。
- Modify: `assets/css/pages.css` — 首页产品区卡片小图规格与详情页样式补齐。
- Modify: `assets/css/components.css` — 导航可点击区域与层级。
- Create/Modify: `assets/js/products-data.js` — 由构建脚本生成的浏览器可用数据注入文件。
- Test: `tests/dynamic-render-mode.test.mjs`
- Test: `tests/navigation-linking.test.mjs` (new)
- Test: `tests/product-detail-render.test.mjs` (new)

---

### Task 1: 导航跳转链路统一（TDD）

**Files:**
- Modify: `assets/js/layout.js`
- Modify: `assets/css/components.css`
- Test: `tests/navigation-linking.test.mjs`

- [ ] **Step 1: Write the failing test**

```js
// tests/navigation-linking.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';

const js = fs.readFileSync('/Users/wzh/code/html/assets/js/layout.js', 'utf8');

assert.ok(js.includes("function navHref(page)"));
assert.ok(js.includes("return page==='index.html'?'/index.html':'/pages/'+page;"));
assert.ok(js.includes('class="nav-link" href="'+"'+item.href+'"));
assert.ok(!js.includes('addEventListener(\'click\''));
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node /Users/wzh/code/html/tests/navigation-linking.test.mjs`
Expected: FAIL（当前 `layout.js` 仍存在点击拦截或路径规则不一致）。

- [ ] **Step 3: Write minimal implementation**

```js
// assets/js/layout.js (核心片段)
function navHref(page){
  return page==='index.html'?'/index.html':'/pages/'+page;
}

var nav=[
  {k:'index',href:navHref('index.html'),txt:'首页'},
  {k:'product-center',href:navHref('product-center.html'),txt:'产品中心'},
  {k:'solutions',href:navHref('solutions.html'),txt:'解决方案',sub:[{href:navHref('solutions-list.html')},{href:navHref('solution-detail.html')}]},
  {k:'cases',href:navHref('cases.html'),txt:'应用案例',sub:[{href:navHref('cases-list.html')},{href:navHref('case-detail.html')}]},
  {k:'brand-center',href:navHref('brand-center.html'),txt:'品牌中心'},
  {k:'news-center',href:navHref('news-center.html'),txt:'资讯中心',sub:[{href:navHref('news-list.html')},{href:navHref('news-detail.html')}]},
  {k:'service-support',href:navHref('service-support.html'),txt:'服务支持',sub:[{href:navHref('service-item.html')}]},
  {k:'contact',href:navHref('contact.html'),txt:'联系我们'}
];

// 不再绑定 click 强制跳转，完全依赖原生 <a href>
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node /Users/wzh/code/html/tests/navigation-linking.test.mjs`
Expected: PASS。

- [ ] **Step 5: Commit**

```bash
git add assets/js/layout.js assets/css/components.css tests/navigation-linking.test.mjs
git commit -m "fix: unify native nav link routing"
```

---

### Task 2: 产品数据注入与路径编码稳定化（TDD）

**Files:**
- Modify: `tools/build-product-data.mjs`
- Modify: `assets/js/products.js`
- Modify: `assets/js/products-data.js` (generated)
- Test: `tests/build-product-data.test.mjs`
- Test: `tests/product-render.test.mjs`

- [ ] **Step 1: Write the failing test**

```js
// tests/product-render.test.mjs 追加
import assert from 'node:assert/strict';
import fs from 'node:fs';

const productsJs = fs.readFileSync('/Users/wzh/code/html/assets/js/products.js', 'utf8');
assert.ok(productsJs.includes('function encodePath(path)'));
assert.ok(productsJs.includes('encodeURIComponent(part)'));
assert.ok(productsJs.includes('window.__PRODUCT_DATA__'));
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node /Users/wzh/code/html/tests/product-render.test.mjs`
Expected: FAIL（当前实现不完整或缺少编码/注入判断）。

- [ ] **Step 3: Write minimal implementation**

```js
// assets/js/products.js (核心片段)
function encodePath(path) {
  return String(path || '').split('/').map(function (part) {
    return encodeURIComponent(part);
  }).join('/');
}

function productCardHtml(item, prefix, imageClass) {
  var href = prefix + 'pages/product-detail.html?id=' + encodeURIComponent(item.id);
  var src = prefix + encodePath(item.image);
  // ...
}

function init() {
  var prefix = levelPrefix();
  var inline = window.__PRODUCT_DATA__;
  if (inline && Array.isArray(inline.products)) {
    renderHome(inline.products, prefix);
    renderCenter(inline.products, prefix);
    renderDetail(inline.products, prefix);
    return;
  }
  // fallback fetch...
}
```

- [ ] **Step 4: Regenerate data injection script**

Run: `node /Users/wzh/code/html/tools/build-product-data.mjs && python3 - <<'PY'
import json
from pathlib import Path
base=Path('/Users/wzh/code/html')
obj=json.loads((base/'data/products.generated.json').read_text())
(base/'assets/js/products-data.js').write_text('window.__PRODUCT_DATA__ = '+json.dumps(obj,ensure_ascii=False,separators=(",",":"))+';\n')
print(obj['total'])
PY`
Expected: 输出产品数量（当前应为 320）。

- [ ] **Step 5: Run tests to verify pass**

Run: `node /Users/wzh/code/html/tests/build-product-data.test.mjs && node /Users/wzh/code/html/tests/product-render.test.mjs`
Expected: PASS。

- [ ] **Step 6: Commit**

```bash
git add tools/build-product-data.mjs assets/js/products.js assets/js/products-data.js tests/build-product-data.test.mjs tests/product-render.test.mjs
git commit -m "fix: stabilize dynamic product rendering and encoded image paths"
```

---

### Task 3: 首页展览位恢复小图动态布局（TDD）

**Files:**
- Modify: `index.html`
- Modify: `assets/css/pages.css`
- Test: `tests/dynamic-render-mode.test.mjs`

- [ ] **Step 1: Write the failing test**

```js
// tests/dynamic-render-mode.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';

const indexHtml = fs.readFileSync('/Users/wzh/code/html/index.html', 'utf8');
assert.ok(indexHtml.includes('data-home-product-main></div>'));
assert.ok(indexHtml.includes('data-home-product-list></div>'));
assert.ok(indexHtml.includes('assets/js/products-data.js'));
assert.ok(indexHtml.includes('assets/js/products.js'));
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node /Users/wzh/code/html/tests/dynamic-render-mode.test.mjs`
Expected: FAIL（当前可能仍有静态注入残留）。

- [ ] **Step 3: Write minimal implementation**

```html
<!-- index.html 产品区容器 -->
<div class="product-matrix">
  <div class="product-matrix-main" data-home-product-main></div>
  <div class="product-matrix-side" data-home-product-list></div>
</div>

<script src="assets/js/products-data.js"></script>
<script src="assets/js/products.js"></script>
```

```css
/* assets/css/pages.css 关键约束 */
.product-matrix-main .product-dynamic-card .placeholder-image-16x9{aspect-ratio:4/3;max-height:260px;object-fit:cover}
.product-matrix-side .product-dynamic-card .placeholder-image-4x3{aspect-ratio:4/3;max-height:180px;object-fit:cover}
```

- [ ] **Step 4: Run test to verify pass**

Run: `node /Users/wzh/code/html/tests/dynamic-render-mode.test.mjs`
Expected: PASS。

- [ ] **Step 5: Commit**

```bash
git add index.html assets/css/pages.css tests/dynamic-render-mode.test.mjs
git commit -m "feat: restore dynamic small-tile product showcase on homepage"
```

---

### Task 4: 产品中心全量列表与详情页动态渲染（TDD）

**Files:**
- Modify: `pages/product-center.html`
- Modify: `pages/product-detail.html`
- Modify: `assets/js/products.js`
- Test: `tests/product-center-template.test.mjs`
- Test: `tests/product-detail-render.test.mjs`

- [ ] **Step 1: Write failing tests**

```js
// tests/product-detail-render.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';

const detailHtml = fs.readFileSync('/Users/wzh/code/html/pages/product-detail.html', 'utf8');
const productsJs = fs.readFileSync('/Users/wzh/code/html/assets/js/products.js', 'utf8');

assert.ok(detailHtml.includes('data-product-detail-root'));
assert.ok(productsJs.includes('function renderDetail('));
assert.ok(productsJs.includes("new URLSearchParams(window.location.search)"));
```

- [ ] **Step 2: Run tests to verify fail**

Run: `node /Users/wzh/code/html/tests/product-center-template.test.mjs && node /Users/wzh/code/html/tests/product-detail-render.test.mjs`
Expected: FAIL（详情动态挂载未完整）。

- [ ] **Step 3: Write minimal implementation**

```html
<!-- pages/product-center.html -->
<div class="grid grid-4" data-product-center-list></div>
<script src="../assets/js/products-data.js"></script>
<script src="../assets/js/products.js"></script>
```

```html
<!-- pages/product-detail.html 中新增 -->
<section class="section">
  <div class="container" data-product-detail-root></div>
</section>
```

```js
// assets/js/products.js (核心片段)
function renderDetail(products, prefix){
  var root = document.querySelector('[data-product-detail-root]');
  if(!root) return;
  var params = new URLSearchParams(window.location.search);
  var id = params.get('id') || '';
  var item = products.find(function(p){ return p.id === id; });
  if(!item){
    root.innerHTML = '<div class="card" style="padding:20px;">产品不存在或已下线。<a href="'+prefix+'pages/product-center.html">返回产品中心</a></div>';
    return;
  }
  root.innerHTML = '<article class="card product-detail-dynamic">'
    + '<img class="placeholder-image-4x3" src="'+(prefix + encodePath(item.image))+'" alt="'+escapeHtml(item.name)+'">'
    + '<div class="card-body"><h1>'+escapeHtml(item.name)+'</h1><p>'+escapeHtml(item.category)+' / '+escapeHtml(item.series)+'</p><p>来源：'+escapeHtml(item.sourcePath)+'</p></div>'
    + '</article>';
}
```

- [ ] **Step 4: Run tests to verify pass**

Run: `node /Users/wzh/code/html/tests/product-center-template.test.mjs && node /Users/wzh/code/html/tests/product-detail-render.test.mjs`
Expected: PASS。

- [ ] **Step 5: Commit**

```bash
git add pages/product-center.html pages/product-detail.html assets/js/products.js tests/product-center-template.test.mjs tests/product-detail-render.test.mjs
git commit -m "feat: implement dynamic product center list and detail rendering"
```

---

### Task 5: 端到端回归与发布前验证

**Files:**
- Modify: `tests/ui-smoke.test.mjs`
- Verify only: `index.html`, `pages/product-center.html`, `pages/product-detail.html`, `assets/js/layout.js`, `assets/js/products.js`

- [ ] **Step 1: Add failing smoke assertions**

```js
// tests/ui-smoke.test.mjs 追加关键断言
import assert from 'node:assert/strict';
import fs from 'node:fs';

const indexHtml = fs.readFileSync('/Users/wzh/code/html/index.html', 'utf8');
const centerHtml = fs.readFileSync('/Users/wzh/code/html/pages/product-center.html', 'utf8');
const layoutJs = fs.readFileSync('/Users/wzh/code/html/assets/js/layout.js', 'utf8');

assert.ok(indexHtml.includes('assets/js/products.js'));
assert.ok(centerHtml.includes('data-product-center-list'));
assert.ok(layoutJs.includes('/pages/product-center.html'));
```

- [ ] **Step 2: Run smoke test and verify fail if missing**

Run: `node /Users/wzh/code/html/tests/ui-smoke.test.mjs`
Expected: 若任一关键链路缺失则 FAIL。

- [ ] **Step 3: Run full verification**

Run: `node /Users/wzh/code/html/tests/build-product-data.test.mjs && node /Users/wzh/code/html/tests/product-render.test.mjs && node /Users/wzh/code/html/tests/dynamic-render-mode.test.mjs && node /Users/wzh/code/html/tests/navigation-linking.test.mjs && node /Users/wzh/code/html/tests/product-center-template.test.mjs && node /Users/wzh/code/html/tests/product-detail-render.test.mjs && node /Users/wzh/code/html/tests/ui-smoke.test.mjs`
Expected: 全部 PASS。

- [ ] **Step 4: Manual browser verification**

Run: `python3 -m http.server 8080`
Expected:
- `http://localhost:8080/index.html`：导航“产品中心”可跳转；首页产品区小图展览位显示。
- `http://localhost:8080/pages/product-center.html`：全量产品可见（320条）。
- 点击任一卡片进入 `product-detail.html?id=...`，详情正常。

- [ ] **Step 5: Commit**

```bash
git add tests/ui-smoke.test.mjs
git commit -m "test: add dynamic product flow regression coverage"
```

---

## Self-Review

- **Spec coverage:**
  - 首页展览位（小图）→ Task 3
  - 独立产品中心列表 → Task 4
  - 列表点击详情页 → Task 4
  - 单一数据源 `产品图片/**/*.png` → Task 2
  - 导航与 Banner 链接逻辑统一 → Task 1
  - 空数据/无效 id 边界处理 → Task 4
- **Placeholder scan:** 无 TBD/TODO/“后续补充再实现”类占位步骤。
- **Type consistency:** 数据字段统一使用 `id/name/image/category/series/subseries/sourcePath`；详情和列表渲染一致引用。
