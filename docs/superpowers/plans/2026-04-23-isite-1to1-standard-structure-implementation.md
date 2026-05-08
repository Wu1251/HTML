# isite 1:1 标准结构改造 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在不改首页与产品中心结构/数据的前提下，完成导航稳定性修复与联系我们页面商务风 1:1 对齐，并保持标准化文件结构可维护。

**Architecture:** 保持现有多页面静态架构（`index.html` + `pages/*.html`），只在导航行为层（`layout.js`/`nav.js`）、header 布局补偿层（`base.css`/`components.css`）和联系页视觉层（`pages/contact.html` + `pages.css`）做最小改动。采用 TDD：先写失败测试，再做最小实现，最后跑冻结区回归，确保首页与产品中心不被破坏。

**Tech Stack:** HTML, CSS, Vanilla JS, Node.js built-in test runner (`node:test`)

---

## File Structure / Responsibilities

- `assets/js/layout.js`
  - 公共头部/底部注入、导航项渲染。
  - 本次去除重复强制跳转兜底，保留标准 `<a href>` 导航。
- `assets/js/nav.js`
  - 移动端菜单开合、遮罩、子菜单展开。
  - 本次删除全局 capture click 劫持和坐标回推命中。
- `assets/css/components.css`
  - header/nav/sub-nav 组件样式。
  - 本次修复 sub-nav 几何缝隙，消除 hover 抖动源。
- `assets/css/base.css`
  - 页面布局基线。
  - 本次固定 `page-main` 顶部补偿，消除滚动态二次补偿跳变。
- `pages/contact.html`
  - 联系我们页面结构。
  - 本次保持 `data-contact-*` 结构不变，只替换视觉类名为商务风语义类。
- `assets/css/pages.css`
  - 联系我们页面的视觉样式（与首页/产品中心冻结区隔离）。
- `tests/nav-stability.test.mjs`（新增）
  - 导航单链路稳定性断言。
- `tests/header-layout-stability.test.mjs`（新增）
  - header/layout 稳定性断言。
- `tests/navigation-linking.test.mjs`（修改）
  - 去除旧的强制跳转断言，改为标准链接断言。
- `tests/main-reveal-guard.test.mjs`（修改）
  - 去除旧的 header 高度变化断言，改为“滚动不改变布局高度”断言。
- `tests/contact-layout.test.mjs`（修改）
  - 改为联系页商务风与模块结构断言。

---

### Task 1: 导航单链路修复（移除重复 click 劫持）

**Files:**
- Create: `tests/nav-stability.test.mjs`
- Modify: `tests/navigation-linking.test.mjs`
- Modify: `assets/js/nav.js`
- Modify: `assets/js/layout.js`
- Test: `tests/nav-stability.test.mjs`, `tests/navigation-linking.test.mjs`

- [ ] **Step 1: 写失败测试（新增导航稳定性测试）**

```js
// tests/nav-stability.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const navJs = fs.readFileSync('/Users/wzh/code/html/assets/js/nav.js', 'utf8');
const layoutJs = fs.readFileSync('/Users/wzh/code/html/assets/js/layout.js', 'utf8');

test('nav.js 不应再使用全局 capture click 劫持', () => {
  assert.ok(!navJs.includes("document.addEventListener('click'"));
  assert.ok(!navJs.includes('closestNavLink'));
  assert.ok(!navJs.includes('linkFromPoint'));
});

test('layout.js 不应再注入 forceNavigate 强制跳转逻辑', () => {
  assert.ok(!layoutJs.includes('function forceNavigate(link,e)'));
  assert.ok(!layoutJs.includes("querySelectorAll('.main-nav .nav-link')"));
  assert.ok(!layoutJs.includes("querySelectorAll('.mobile-nav a')"));
});
```

- [ ] **Step 2: 更新旧测试为标准链接断言（先改成会失败）**

```js
// tests/navigation-linking.test.mjs
// 删除旧断言：function forceNavigate / e.preventDefault / window.location.assign(href)

test('导航链接应保留标准 href 导航（无强制跳转函数）', () => {
  const src = readFileSync('/Users/wzh/code/html/assets/js/layout.js', 'utf8');
  assert.ok(src.includes("href=\"'+item.href+'\""));
  assert.ok(!src.includes('function forceNavigate(link,e)'));
  assert.ok(!src.includes('window.location.assign(href)'));
});
```

- [ ] **Step 3: 运行测试确认失败**

Run: `node --test tests/nav-stability.test.mjs tests/navigation-linking.test.mjs`

Expected: FAIL（当前代码中仍有全局 click 劫持与 forceNavigate）。

- [ ] **Step 4: 最小实现（删除重复劫持逻辑）**

```js
// assets/js/nav.js
// 保留移动菜单开关、遮罩关闭、子菜单展开
// 删除以下整段：
// - function closestNavLink(...)
// - function linkFromPoint(...)
// - document.addEventListener('click', ..., true)
```

```js
// assets/js/layout.js
// 删除以下整段：
// - function forceNavigate(link,e){...}
// - navLinks query + click 监听
// - mobileLinks query + click 监听
// 保留原有 navHref()、activeKey()、header/footer 注入和 href 输出
```

- [ ] **Step 5: 运行测试确认通过并提交**

Run: `node --test tests/nav-stability.test.mjs tests/navigation-linking.test.mjs`

Expected: PASS。

```bash
git add tests/nav-stability.test.mjs tests/navigation-linking.test.mjs assets/js/nav.js assets/js/layout.js
git commit -m "fix: remove duplicate nav click hijacking and keep standard anchor navigation"
```

---

### Task 2: 修复产品中心抖动与切页跳动（header/layout 稳定化）

**Files:**
- Create: `tests/header-layout-stability.test.mjs`
- Modify: `tests/main-reveal-guard.test.mjs`
- Modify: `assets/css/components.css`
- Modify: `assets/css/base.css`
- Test: `tests/header-layout-stability.test.mjs`, `tests/main-reveal-guard.test.mjs`

- [ ] **Step 1: 写失败测试（sub-nav 贴边 + 单一顶部补偿）**

```js
// tests/header-layout-stability.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const componentsCss = fs.readFileSync('/Users/wzh/code/html/assets/css/components.css', 'utf8');
const baseCss = fs.readFileSync('/Users/wzh/code/html/assets/css/base.css', 'utf8');

test('sub-nav 应使用 top:100% 贴合 nav-link 底部', () => {
  assert.ok(componentsCss.includes('.sub-nav{'));
  assert.ok(componentsCss.includes('top:100%'));
  assert.ok(!componentsCss.includes('top:46px'));
});

test('page-main 顶部补偿应固定，滚动不触发二次补偿', () => {
  assert.ok(baseCss.includes('.page-main{padding-top:var(--header-h)}'));
  assert.ok(!baseCss.includes('body.is-header-scrolled .page-main'));
});
```

- [ ] **Step 2: 调整旧测试断言（移除“滚动改高度”预期）**

```js
// tests/main-reveal-guard.test.mjs
// 替换最后一个测试断言：
assert.ok(!componentsCss.includes('.site-header.is-scrolled{height:var(--header-h-scrolled)'));
```

- [ ] **Step 3: 运行测试确认失败**

Run: `node --test tests/header-layout-stability.test.mjs tests/main-reveal-guard.test.mjs`

Expected: FAIL（当前仍有 `top:46px` 和滚动补偿规则）。

- [ ] **Step 4: 最小实现（仅改布局稳定相关规则）**

```css
/* assets/css/components.css */
.sub-nav{
  position:absolute;
  top:100%;
  left:0;
  min-width:var(--subnav-min-w);
  padding:var(--subnav-pad);
  background:rgba(255,255,255,.99);
  border:1px solid rgba(230,50,46,.14);
  border-radius:var(--card-radius);
  box-shadow:var(--shadow-md);
  opacity:0;
  visibility:hidden;
  transform:translateY(8px);
  transition:.2s ease;
}

.site-header.is-scrolled{
  border-color:rgba(230,50,46,.18);
  box-shadow:var(--shadow-sm);
  background:rgba(255,255,255,.98);
}
```

```css
/* assets/css/base.css */
.page-main{padding-top:var(--header-h)}
/* 删除：body.is-header-scrolled .page-main{padding-top:var(--header-h-scrolled)} */
```

- [ ] **Step 5: 运行测试确认通过并提交**

Run: `node --test tests/header-layout-stability.test.mjs tests/main-reveal-guard.test.mjs`

Expected: PASS。

```bash
git add tests/header-layout-stability.test.mjs tests/main-reveal-guard.test.mjs assets/css/components.css assets/css/base.css
git commit -m "fix: stabilize submenu geometry and header layout compensation"
```

---

### Task 3: 联系我们页面对齐 isite 商务风（仅改联系页视觉层）

**Files:**
- Modify: `tests/contact-layout.test.mjs`
- Modify: `pages/contact.html`
- Modify: `assets/css/pages.css`
- Test: `tests/contact-layout.test.mjs`

- [ ] **Step 1: 重写失败测试（结构不变 + 商务风关键样式）**

```js
// tests/contact-layout.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync('/Users/wzh/code/html/pages/contact.html', 'utf8');
const css = fs.readFileSync('/Users/wzh/code/html/assets/css/pages.css', 'utf8');

test('联系页应保留 data-contact 结构锚点', () => {
  assert.ok(html.includes('data-contact-layout'));
  assert.ok(html.includes('data-contact-info-panel'));
  assert.ok(html.includes('data-contact-map-panel'));
  assert.ok(html.includes('data-contact-map-footer'));
  assert.ok(html.includes('data-contact-nav-cta'));
});

test('联系页应使用商务风语义类', () => {
  assert.ok(html.includes('contact-title'));
  assert.ok(html.includes('contact-subtitle'));
  assert.ok(html.includes('contact-company'));
});

test('联系页样式应为浅灰底+轻边框+低阴影', () => {
  assert.ok(css.includes('.contact-page-main{'));
  assert.ok(css.includes('background:#f8f8f8'));
  assert.ok(css.includes('.contact-info-slab{'));
  assert.ok(css.includes('.contact-map-slab{'));
  assert.ok(css.includes('box-shadow:0 2px 8px rgba(0,0,0,.06)'));
});
```

- [ ] **Step 2: 运行测试确认失败**

Run: `node --test tests/contact-layout.test.mjs`

Expected: FAIL（当前 HTML/CSS 尚无这些语义类与商务风细节）。

- [ ] **Step 3: 最小实现（结构不动，替换联系页语义类）**

```html
<!-- pages/contact.html：替换标题与公司名称类，不改 data-contact-* -->
<h1 class="contact-title">联系我们</h1>
<p class="contact-subtitle">欢迎咨询产品、渠道合作与项目支持，我们将在工作时间尽快回复。</p>
<h2 class="contact-company">深圳市星图威科技有限公司</h2>
<p class="contact-company-en">Shenzhen Xingtuwei Technology Co., Ltd.</p>
```

```css
/* assets/css/pages.css：仅修改 contact 相关区块 */
.contact-page-main{background:#f8f8f8}
.contact-page-heading .contact-title{margin:0;font-size:30px;line-height:1.25;font-weight:500;color:#222}
.contact-page-heading .contact-subtitle{margin-top:8px;font-size:16px;line-height:1.7;color:#666;max-width:720px}
.contact-info-slab{background:#f8f8f8;border:1px solid rgba(0,0,0,.10);border-radius:10px;box-shadow:0 2px 8px rgba(0,0,0,.06)}
.contact-map-slab{background:#fff;border:1px solid rgba(0,0,0,.10);border-radius:10px;box-shadow:0 2px 8px rgba(0,0,0,.06)}
[data-contact-map-footer]{background:#fff;border-top:1px solid rgba(0,0,0,.08);box-shadow:none}
```

- [ ] **Step 4: 运行测试确认通过**

Run: `node --test tests/contact-layout.test.mjs`

Expected: PASS。

- [ ] **Step 5: 提交本任务**

```bash
git add tests/contact-layout.test.mjs pages/contact.html assets/css/pages.css
git commit -m "feat: align contact page to isite business visual language"
```

---

### Task 4: 冻结区回归（首页与产品中心零结构改动）

**Files:**
- Modify: `tests/home-template.test.mjs`
- Modify: `tests/product-center-template.test.mjs`
- Test: `tests/home-template.test.mjs`, `tests/product-center-template.test.mjs`, `tests/product-center-visual-structure.test.mjs`, `tests/product-center-interaction.test.mjs`, `tests/product-center-visibility.test.mjs`, `tests/ui-smoke.test.mjs`

- [ ] **Step 1: 补充首页冻结断言（先写失败）**

```js
// tests/home-template.test.mjs 追加
assert.ok(html.includes('data-home-banner'));
assert.ok(html.includes('data-banner-slide'));
assert.ok(html.includes('data-banner-dot'));
assert.ok(html.includes('data-home-product-main'));
assert.ok(html.includes('data-home-product-list'));
```

- [ ] **Step 2: 补充产品中心冻结断言（先写失败）**

```js
// tests/product-center-template.test.mjs 追加
assert.ok(html.includes('data-product-center-filter'));
assert.ok(html.includes('data-product-center-tree'));
assert.ok(html.includes('data-product-center-list'));
assert.ok(html.includes('pc-center-layout'));
assert.ok(html.includes('pc-uniform-grid'));
```

- [ ] **Step 3: 运行冻结测试并对齐断言**

Run: `node --test tests/home-template.test.mjs tests/product-center-template.test.mjs`

Expected: PASS；如失败，仅修正测试断言写法，不改冻结区实现文件。

- [ ] **Step 4: 跑产品中心与烟测回归**

Run: `node --test tests/product-center-visual-structure.test.mjs tests/product-center-interaction.test.mjs tests/product-center-visibility.test.mjs tests/ui-smoke.test.mjs`

Expected: PASS。

- [ ] **Step 5: 提交本任务**

```bash
git add tests/home-template.test.mjs tests/product-center-template.test.mjs tests/product-center-visual-structure.test.mjs tests/product-center-interaction.test.mjs tests/product-center-visibility.test.mjs tests/ui-smoke.test.mjs
git commit -m "test: lock homepage and product-center frozen structure"
```

---

### Task 5: 全量验证与交付检查

**Files:**
- Modify: `index.html`（仅当入口异常时）
- Modify: `contact.html`（保持 thin entry 跳转）
- Test: `tests/contact-root-path-cleanliness.test.mjs`, `tests/nav-diagnose-page.test.mjs`, 以及前述新增/修改测试

- [ ] **Step 1: 运行入口与导航回归**

Run: `node --test tests/contact-root-path-cleanliness.test.mjs tests/navigation-linking.test.mjs tests/nav-diagnose-page.test.mjs tests/nav-stability.test.mjs tests/header-layout-stability.test.mjs`

Expected: PASS。

- [ ] **Step 2: 运行页面结构关键回归**

Run: `node --test tests/home-template.test.mjs tests/contact-layout.test.mjs tests/product-center-template.test.mjs tests/product-center-visual-structure.test.mjs tests/product-center-interaction.test.mjs tests/product-center-visibility.test.mjs tests/ui-smoke.test.mjs`

Expected: PASS。

- [ ] **Step 3: 本地人工浏览验证（必须）**

Run:
```bash
python3 -m http.server 8080
```

Manual checks:
1. `http://localhost:8080/index.html` 首页视觉、布局、轮播、内容与现状一致。
2. 导航固定顶部；点击“产品中心”无抖动。
3. 点击“联系我们”稳定跳转，不消失、不误跳。
4. `http://localhost:8080/pages/contact.html` 模块顺序与商务风符合目标。
5. 首页→产品中心→联系我们→首页往返无错位/塌陷/跳动。

- [ ] **Step 4: 提交最终集成变更**

```bash
git add index.html contact.html pages/contact.html assets/css/base.css assets/css/components.css assets/css/pages.css assets/js/layout.js assets/js/nav.js tests/nav-stability.test.mjs tests/header-layout-stability.test.mjs tests/navigation-linking.test.mjs tests/main-reveal-guard.test.mjs tests/contact-layout.test.mjs tests/home-template.test.mjs tests/product-center-template.test.mjs
git commit -m "fix: deliver stable top nav and isite-aligned contact page while preserving frozen modules"
```
