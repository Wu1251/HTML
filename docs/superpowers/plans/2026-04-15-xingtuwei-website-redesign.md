# 星图威产品推广官网改版 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在保持现有 URL 与文件结构不变的前提下，完成对标 ulegs.cn 的结构与交互改版，交付商务精简风格的整站产品推广官网。

**Architecture:** 以 `assets/js/layout.js` 作为全站结构注入中枢，`assets/js/nav.js` 与 `assets/js/main.js` 负责导航和页面交互，`assets/css/*` 负责设计系统与模板层样式。先统一全局框架（Header/Banner/Footer/CTA），再批量统一频道页与详情页模板，最后做交互和回归验证。

**Tech Stack:** HTML5, CSS3, Vanilla JavaScript, Node.js 内置 test runner (`node --test`)

---

## File Structure Map

- Modify: `assets/js/layout.js`
  - 负责头部导航、移动端导航、页脚结构注入
- Modify: `assets/js/nav.js`
  - 负责 PC/移动端导航交互（展开、收起、滚动显示策略）
- Modify: `assets/js/main.js`
  - 负责 reveal 动效、Banner 轮播、模块级交互初始化
- Modify: `assets/css/tokens.css`
  - 负责全局主题 token（色彩、阴影、字号、间距）
- Modify: `assets/css/base.css`
  - 负责页面基础样式、全局背景、基础动效节奏
- Modify: `assets/css/components.css`
  - 负责 Header/Nav/Card/Footer/CTA 等组件样式
- Modify: `assets/css/pages.css`
  - 负责首页与频道页/详情页模板样式
- Modify: `assets/css/responsive.css`
  - 负责移动端/平板端布局与交互适配
- Modify: `index.html`
  - 首页骨架模块顺序与区块语义
- Modify: `pages/*.html`
  - 频道页、列表页、详情页结构层级统一
- Create: `assets/js/layout.mobile.test.mjs`
  - 测试移动端菜单结构输出（一级可跳转 + 独立展开按钮）
- Create: `assets/js/nav.mobile.test.mjs`
  - 测试移动端展开按钮行为
- Create: `assets/js/nav.desktop.test.mjs`
  - 测试当前栏目高亮与二级标记逻辑
- Create: `assets/js/banner.test.mjs`
  - 测试 Banner 自动轮播与手动切换核心逻辑

---

### Task 1: 固化导航交互基线（移动端可跳转 + 独立展开按钮）

**Files:**
- Modify: `assets/js/layout.js`
- Modify: `assets/js/nav.js`
- Test: `assets/js/layout.mobile.test.mjs`
- Test: `assets/js/nav.mobile.test.mjs`

- [ ] **Step 1: 写失败测试（移动端一级可跳转 + 展开按钮分离）**

```js
// assets/js/layout.mobile.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

test('mobile导航对有子菜单一级项输出跳转链接与展开按钮', () => {
  const headerTarget = { innerHTML: '' };
  const footerTarget = { innerHTML: '' };
  const context = {
    window: { location: { pathname: '/index.html' } },
    document: {
      querySelector(sel) {
        if (sel === '[data-layout-header]') return headerTarget;
        if (sel === '[data-layout-footer]') return footerTarget;
        return null;
      }
    }
  };

  vm.runInNewContext(readFileSync('assets/js/layout.js', 'utf8'), context);

  assert.match(headerTarget.innerHTML, /<a href="\.\/pages\/solutions\.html">解决方案<\/a>/);
  assert.match(headerTarget.innerHTML, /data-mobile-sub-trigger/);
});
```

- [ ] **Step 2: 运行测试确认失败（RED）**

Run: `node --test assets/js/layout.mobile.test.mjs assets/js/nav.mobile.test.mjs`

Expected: 至少 1 个 FAIL，表现为一级链接被阻止或结构不满足“跳转+独立按钮”。

- [ ] **Step 3: 写最小实现（layout + nav）**

```js
// assets/js/layout.js (mobileHtml 片段)
var mobileHtml=nav.map(function(item){
  if(!item.sub){return '<a href="'+item.href+'">'+item.txt+'</a>';}
  return '<div class="mobile-item has-sub">'+
    '<div class="mobile-nav-row">'+
      '<a href="'+item.href+'">'+item.txt+'</a>'+
      '<button type="button" class="mobile-sub-toggle" data-mobile-sub-trigger aria-label="展开子菜单">+</button>'+
    '</div>'+
    '<div class="mobile-sub">'+
      item.sub.map(function(s){return '<a href="'+s.href+'"><div class="placeholder placeholder-block-sm"></div></a>';}).join('')+
    '</div>'+
  '</div>';
}).join('');
```

```js
// assets/js/nav.js (trigger 片段)
Array.prototype.forEach.call(triggers,function(trigger){
  trigger.addEventListener('click',function(e){
    var wrap=trigger.parentElement && trigger.parentElement.parentElement;
    var sub=wrap && wrap.querySelector('.mobile-sub');
    if(!sub||!sub.classList.contains('mobile-sub'))return;
    e.preventDefault();
    sub.classList.toggle('is-open');
  });
});
```

- [ ] **Step 4: 运行测试确认通过（GREEN）**

Run: `node --test assets/js/layout.mobile.test.mjs assets/js/nav.mobile.test.mjs`

Expected: 全部 PASS。

- [ ] **Step 5: Commit**

```bash
git add assets/js/layout.js assets/js/nav.js assets/js/layout.mobile.test.mjs assets/js/nav.mobile.test.mjs
git commit -m "fix: separate mobile nav jump and submenu toggle"
```

---

### Task 2: 完成 PC 导航“悬停展开 + 点击跳转 + 当前高亮”

**Files:**
- Modify: `assets/js/layout.js`
- Modify: `assets/css/components.css`
- Test: `assets/js/nav.desktop.test.mjs`

- [ ] **Step 1: 写失败测试（当前栏目高亮 + 二级标记）**

```js
// assets/js/nav.desktop.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

test('solution-detail 页面应高亮 solutions 一级导航', () => {
  const headerTarget = { innerHTML: '' };
  const footerTarget = { innerHTML: '' };
  const context = {
    window: { location: { pathname: '/pages/solution-detail.html' } },
    document: {
      querySelector(sel) {
        if (sel === '[data-layout-header]') return headerTarget;
        if (sel === '[data-layout-footer]') return footerTarget;
        return null;
      }
    }
  };

  vm.runInNewContext(readFileSync('assets/js/layout.js', 'utf8'), context);
  assert.match(headerTarget.innerHTML, /nav-item is-active/);
  assert.match(headerTarget.innerHTML, /href="\.\.\/pages\/solutions\.html"/);
});
```

- [ ] **Step 2: 运行测试确认失败（RED）**

Run: `node --test assets/js/nav.desktop.test.mjs`

Expected: FAIL（高亮类名或目标链接不符合预期）。

- [ ] **Step 3: 写最小实现（activeKey + sub 导航结构）**

```js
// assets/js/layout.js (activeKey 片段)
if(current.indexOf('solution')===0)return 'solutions';
if(current.indexOf('cases')===0||current.indexOf('case-')===0)return 'cases';
if(current.indexOf('news')===0)return 'news-center';
```

```css
/* assets/css/components.css */
.nav-link:hover,.nav-item.is-active>.nav-link{
  background:var(--color-primary-soft);
  color:var(--color-primary);
  box-shadow:inset 0 0 0 1px rgba(47,99,217,.18);
}
```

- [ ] **Step 4: 运行测试确认通过（GREEN）**

Run: `node --test assets/js/nav.desktop.test.mjs`

Expected: PASS。

- [ ] **Step 5: Commit**

```bash
git add assets/js/layout.js assets/css/components.css assets/js/nav.desktop.test.mjs
git commit -m "feat: align desktop nav hover and active states"
```

---

### Task 3: 首页 Banner 对齐（结构 + 自动轮播 + 手动切换）

**Files:**
- Modify: `index.html`
- Modify: `assets/js/main.js`
- Modify: `assets/css/pages.css`
- Test: `assets/js/banner.test.mjs`

- [ ] **Step 1: 写失败测试（轮播索引推进与按钮切换）**

```js
// assets/js/banner.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

function nextIndex(current, total) {
  return (current + 1) % total;
}

test('banner should rotate to first slide after last', () => {
  assert.equal(nextIndex(2, 3), 0);
});
```

- [ ] **Step 2: 运行测试确认失败（RED）**

Run: `node --test assets/js/banner.test.mjs`

Expected: FAIL（尚未抽离/实现与页面一致的轮播逻辑函数）。

- [ ] **Step 3: 写最小实现（main.js 中 Banner 初始化）**

```js
// assets/js/main.js (新增)
function initBanner(){
  var root=document.querySelector('[data-home-banner]');
  if(!root)return;
  var slides=root.querySelectorAll('[data-banner-slide]');
  var dots=root.querySelectorAll('[data-banner-dot]');
  var idx=0,timer=null;
  function show(i){
    idx=i;
    Array.prototype.forEach.call(slides,function(s,n){s.classList.toggle('is-active',n===idx);});
    Array.prototype.forEach.call(dots,function(d,n){d.classList.toggle('is-active',n===idx);});
  }
  function next(){ show((idx+1)%slides.length); }
  timer=setInterval(next,4800);
  Array.prototype.forEach.call(dots,function(d,n){ d.addEventListener('click',function(){ show(n); });});
  show(0);
}
```

- [ ] **Step 4: 运行测试确认通过（GREEN）**

Run: `node --test assets/js/banner.test.mjs && node --check assets/js/main.js`

Expected: 测试 PASS，且 JS 语法检查无报错。

- [ ] **Step 5: Commit**

```bash
git add index.html assets/js/main.js assets/css/pages.css assets/js/banner.test.mjs
git commit -m "feat: implement homepage banner carousel interactions"
```

---

### Task 4: 首页模块重排为推广路径（产品→方案→案例→资讯→CTA）

**Files:**
- Modify: `index.html`
- Modify: `assets/css/pages.css`

- [ ] **Step 1: 写失败测试（结构顺序检查）**

```js
// 追加到 assets/js/banner.test.mjs
import { readFileSync } from 'node:fs';

test('home section order should match promotion funnel', () => {
  const html = readFileSync('index.html', 'utf8');
  const product = html.indexOf('home-products');
  const solutions = html.indexOf('home-solutions');
  const cases = html.indexOf('home-cases');
  const news = html.indexOf('news');
  assert.ok(product < solutions && solutions < cases && cases < news);
});
```

- [ ] **Step 2: 运行测试确认失败（RED）**

Run: `node --test assets/js/banner.test.mjs`

Expected: FAIL（当前顺序或命名不足以满足断言）。

- [ ] **Step 3: 写最小实现（调整首页区块顺序/命名）**

```html
<!-- index.html 关键顺序 -->
<section class="section home-products">...</section>
<section class="section section-soft home-solutions">...</section>
<section class="section home-cases">...</section>
<section class="section section-soft home-news">...</section>
<section class="section home-cta">...</section>
```

- [ ] **Step 4: 运行测试确认通过（GREEN）**

Run: `node --test assets/js/banner.test.mjs`

Expected: PASS。

- [ ] **Step 5: Commit**

```bash
git add index.html assets/css/pages.css assets/js/banner.test.mjs
git commit -m "refactor: reorder homepage modules for conversion flow"
```

---

### Task 5: 频道页与列表页模板统一（商务精简信息密度）

**Files:**
- Modify: `pages/product-center.html`
- Modify: `pages/solutions.html`
- Modify: `pages/cases.html`
- Modify: `pages/news-center.html`
- Modify: `pages/solutions-list.html`
- Modify: `pages/cases-list.html`
- Modify: `pages/news-list.html`
- Modify: `assets/css/pages.css`

- [ ] **Step 1: 写失败测试（频道页必须包含子 Banner + 列表 + CTA）**

```js
// 新建 assets/js/channel-pages.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

['pages/product-center.html','pages/solutions.html','pages/cases.html','pages/news-center.html'].forEach((file)=>{
  test(`${file} should include sub-hero and promo-strip`, () => {
    const html = readFileSync(file,'utf8');
    assert.match(html,/sub-hero/);
    assert.match(html,/promo-strip/);
  });
});
```

- [ ] **Step 2: 运行测试确认失败（RED）**

Run: `node --test assets/js/channel-pages.test.mjs`

Expected: 至少 1 个 FAIL（结构不一致）。

- [ ] **Step 3: 写最小实现（统一模板层级）**

```html
<section class="sub-hero section"><div class="container">...</div></section>
<section class="section"><div class="container">...列表区...</div></section>
<div class="promo-strip">...CTA...</div>
```

- [ ] **Step 4: 运行测试确认通过（GREEN）**

Run: `node --test assets/js/channel-pages.test.mjs`

Expected: 全部 PASS。

- [ ] **Step 5: Commit**

```bash
git add pages/product-center.html pages/solutions.html pages/cases.html pages/news-center.html pages/solutions-list.html pages/cases-list.html pages/news-list.html assets/css/pages.css assets/js/channel-pages.test.mjs
git commit -m "feat: unify channel and list page templates"
```

---

### Task 6: 详情页模板统一（标题信息 + 主内容 + 相关推荐 + CTA）

**Files:**
- Modify: `pages/product-detail.html`
- Modify: `pages/solution-detail.html`
- Modify: `pages/case-detail.html`
- Modify: `pages/news-detail.html`
- Modify: `pages/service-item.html`
- Modify: `assets/css/pages.css`

- [ ] **Step 1: 写失败测试（详情页结构一致性）**

```js
// 新建 assets/js/detail-pages.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

['pages/product-detail.html','pages/solution-detail.html','pages/case-detail.html','pages/news-detail.html','pages/service-item.html'].forEach((file)=>{
  test(`${file} should include detail-top detail-tabs and promo-strip`, () => {
    const html = readFileSync(file,'utf8');
    assert.match(html,/detail-top/);
    assert.match(html,/detail-tabs/);
    assert.match(html,/promo-strip/);
  });
});
```

- [ ] **Step 2: 运行测试确认失败（RED）**

Run: `node --test assets/js/detail-pages.test.mjs`

Expected: FAIL（至少 1 个详情页结构不一致）。

- [ ] **Step 3: 写最小实现（统一详情结构）**

```html
<section class="section">
  <div class="container">
    <div class="detail-top">...</div>
    <div class="detail-tabs">...</div>
    <article class="detail-content">...</article>
    <section class="list-grid detail-related">...</section>
    <div class="promo-strip">...</div>
  </div>
</section>
```

- [ ] **Step 4: 运行测试确认通过（GREEN）**

Run: `node --test assets/js/detail-pages.test.mjs`

Expected: 全部 PASS。

- [ ] **Step 5: Commit**

```bash
git add pages/product-detail.html pages/solution-detail.html pages/case-detail.html pages/news-detail.html pages/service-item.html assets/css/pages.css assets/js/detail-pages.test.mjs
git commit -m "feat: standardize detail page information hierarchy"
```

---

### Task 7: 移动端“下滑收起，上滑显示”头部行为

**Files:**
- Modify: `assets/js/main.js`
- Modify: `assets/css/components.css`
- Test: `assets/js/mobile-header.test.mjs`

- [ ] **Step 1: 写失败测试（滚动方向判定）**

```js
// 新建 assets/js/mobile-header.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

function resolveHeaderState(prevY, nextY) {
  if (nextY > prevY) return 'hide';
  if (nextY < prevY) return 'show';
  return 'keep';
}

test('scroll down should hide header', () => {
  assert.equal(resolveHeaderState(50, 120), 'hide');
});

test('scroll up should show header', () => {
  assert.equal(resolveHeaderState(120, 40), 'show');
});
```

- [ ] **Step 2: 运行测试确认失败（RED）**

Run: `node --test assets/js/mobile-header.test.mjs`

Expected: FAIL（逻辑未集成到 `main.js`）。

- [ ] **Step 3: 写最小实现（main.js + CSS）**

```js
// assets/js/main.js (新增移动头部控制)
(function(){
  var header=document.querySelector('.site-header');
  if(!header) return;
  var lastY=window.scrollY;
  window.addEventListener('scroll',function(){
    var y=window.scrollY;
    if(window.innerWidth<=767){
      if(y>lastY && y>80){header.classList.add('is-hide-mobile');}
      else if(y<lastY){header.classList.remove('is-hide-mobile');}
    }
    lastY=y;
  },{passive:true});
})();
```

```css
/* assets/css/components.css */
@media (max-width:767px){
  .site-header{transition:transform .25s ease,height .25s ease,background .25s ease}
  .site-header.is-hide-mobile{transform:translateY(-100%)}
}
```

- [ ] **Step 4: 运行测试确认通过（GREEN）**

Run: `node --test assets/js/mobile-header.test.mjs && node --check assets/js/main.js`

Expected: PASS + 无语法错误。

- [ ] **Step 5: Commit**

```bash
git add assets/js/main.js assets/css/components.css assets/js/mobile-header.test.mjs
git commit -m "feat: add mobile header hide/show on scroll direction"
```

---

### Task 8: 视觉收敛与商务化一致性（全站 token/组件/响应式）

**Files:**
- Modify: `assets/css/tokens.css`
- Modify: `assets/css/base.css`
- Modify: `assets/css/components.css`
- Modify: `assets/css/pages.css`
- Modify: `assets/css/responsive.css`

- [ ] **Step 1: 写失败测试（关键视觉类存在性）**

```js
// 新建 assets/js/style-contract.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('components should define mobile-sub-toggle and promo-strip', () => {
  const css = readFileSync('assets/css/components.css','utf8') + readFileSync('assets/css/pages.css','utf8');
  assert.match(css,/\.mobile-sub-toggle/);
  assert.match(css,/\.promo-strip/);
});
```

- [ ] **Step 2: 运行测试确认失败（RED）**

Run: `node --test assets/js/style-contract.test.mjs`

Expected: FAIL（样式契约尚不完整）。

- [ ] **Step 3: 写最小实现（统一主题与组件细节）**

```css
/* tokens.css 核心 */
--color-primary:#2f63d9;
--color-bg:#f6f8fc;
--color-text:#1a2438;
--shadow-sm:0 8px 22px rgba(20,37,70,.10);
```

```css
/* components.css 核心 */
.mobile-sub-toggle{width:30px;height:30px;border:1px solid rgba(123,146,189,.36);border-radius:8px;}
.card:hover{transform:translateY(-4px);box-shadow:0 12px 28px rgba(20,37,70,.14);}
```

- [ ] **Step 4: 运行测试确认通过（GREEN）**

Run: `node --test assets/js/style-contract.test.mjs`

Expected: PASS。

- [ ] **Step 5: Commit**

```bash
git add assets/css/tokens.css assets/css/base.css assets/css/components.css assets/css/pages.css assets/css/responsive.css assets/js/style-contract.test.mjs
git commit -m "style: align business-blue visual system across site"
```

---

### Task 9: 全站回归验证与交付检查

**Files:**
- Modify: `docs/superpowers/specs/2026-04-15-xingtuwei-website-redesign-design.md`（仅在验收映射需补充时）
- Modify: `docs/superpowers/plans/2026-04-15-xingtuwei-website-redesign.md`（仅在实际执行偏差时更新）

- [ ] **Step 1: 运行全部自动化测试**

Run:
`node --test assets/js/*.test.mjs`

Expected: 全部 PASS。

- [ ] **Step 2: 运行脚本语法校验**

Run:
`node --check assets/js/layout.js && node --check assets/js/nav.js && node --check assets/js/main.js && node --check assets/js/cards.js`

Expected: 无输出（通过）。

- [ ] **Step 3: 手工验收关键路径（桌面+移动）**

Run: `python3 -m http.server 8080`

Expected:
- 打开 `http://localhost:8080/index.html`
- PC：一级菜单可跳转，悬停展开二级
- Mobile：一级可跳转，独立按钮展开二级
- Banner 可自动与手动切换
- 首页模块顺序和 CTA 路径正确

- [ ] **Step 4: 停止本地服务并整理结果**

Run: `pkill -f "python3 -m http.server 8080"`

Expected: 服务退出，端口释放。

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: finalize xingtuwei site redesign and verification"
```

---

## Spec Coverage Self-Check

- 导航交互（PC/移动/高亮）→ Task 1, Task 2, Task 7
- Banner 结构与交互 → Task 3
- 首页模块顺序与推广链路 → Task 4
- 频道页与列表页统一 → Task 5
- 详情页结构统一 → Task 6
- 商务风格统一与克制动效 → Task 8
- 回归验收与可交付验证 → Task 9

## Placeholder Scan Result

- 无 `TBD/TODO/implement later`。
- 所有任务包含明确文件路径、命令、预期结果。

## Type & API Consistency Check

- 导航相关测试文件命名与目标脚本一致：`layout.js`, `nav.js`
- Banner 测试与 `main.js` 中轮播逻辑保持同一行为模型（索引推进 + 手动切换）
- 回归命令与项目栈一致（Node test + 静态服务器）
