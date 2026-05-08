import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';

function createElement(attrs = {}) {
  return {
    attrs,
    classList: {
      _set: new Set(),
      add(name) { this._set.add(name); },
      remove(name) { this._set.delete(name); },
      contains(name) { return this._set.has(name); }
    },
    style: {},
    _listeners: {},
    addEventListener(type, handler) {
      this._listeners[type] = this._listeners[type] || [];
      this._listeners[type].push(handler);
    },
    dispatchEvent(event) {
      const handlers = this._listeners[event.type] || [];
      handlers.forEach((fn) => fn(event));
      return !event.defaultPrevented;
    },
    getAttribute(name) {
      return this.attrs[name];
    },
    setAttribute(name, value) {
      this.attrs[name] = value;
    }
  };
}

function createEvent(type) {
  return {
    type,
    defaultPrevented: false,
    preventDefault() {
      this.defaultPrevented = true;
    }
  };
}

function executeNavScript(initialOverflow = '', innerWidth = 390) {
  const toggle = createElement({ 'data-mobile-toggle': '' });
  const backdrop = createElement({ 'data-mobile-backdrop': '' });
  const panel = createElement({ 'data-mobile-panel': '' });

  panel.querySelectorAll = function querySelectorAll(selector) {
    if (selector === '[data-mobile-sub-trigger]') return [];
    return [];
  };

  const listeners = {};

  const documentMock = {
    body: { style: { overflow: initialOverflow } },
    querySelector(selector) {
      if (selector === '[data-mobile-toggle]') return toggle;
      if (selector === '[data-mobile-panel]') return panel;
      if (selector === '[data-mobile-backdrop]') return backdrop;
      if (selector === '[data-layout-header]') return null;
      return null;
    }
  };

  const context = {
    document: documentMock,
    window: {
      location: {},
      innerWidth,
      addEventListener(type, handler) {
        listeners[type] = listeners[type] || [];
        listeners[type].push(handler);
      }
    },
    Array,
    console
  };

  const source = readFileSync(resolve('/Users/wzh/code/html/assets/js/nav.js'), 'utf8');
  vm.runInNewContext(source, context);

  return {
    toggle,
    panel,
    backdrop,
    body: documentMock.body,
    source,
    listeners,
    setWidth(nextWidth) {
      context.window.innerWidth = nextWidth;
      (listeners.resize || []).forEach((handler) => handler());
    }
  };
}

test('无子菜单触发器时，脚本初始化不应报错', () => {
  const { toggle, panel, backdrop } = executeNavScript();
  assert.ok(toggle);
  assert.ok(panel);
  assert.ok(backdrop);
});

test('主菜单开关应同步 panel/backdrop 状态并恢复 body overflow 原值', () => {
  const { toggle, panel, backdrop, body } = executeNavScript('auto');

  assert.equal(toggle.getAttribute('aria-expanded'), 'false');
  assert.equal(panel.getAttribute('id'), 'mobile-panel');
  assert.equal(toggle.getAttribute('aria-controls'), 'mobile-panel');

  toggle.dispatchEvent(createEvent('click'));
  assert.equal(panel.classList.contains('is-open'), true);
  assert.equal(backdrop.classList.contains('is-open'), true);
  assert.equal(toggle.getAttribute('aria-expanded'), 'true');
  assert.equal(body.style.overflow, 'hidden');

  toggle.dispatchEvent(createEvent('click'));
  assert.equal(panel.classList.contains('is-open'), false);
  assert.equal(backdrop.classList.contains('is-open'), false);
  assert.equal(toggle.getAttribute('aria-expanded'), 'false');
  assert.equal(body.style.overflow, 'auto');
});

test('导航脚本不应拦截主导航原生链接跳转', () => {
  const { source } = executeNavScript();
  assert.ok(!source.includes("headerRoot.addEventListener('click'"));
  assert.ok(!source.includes('window.location.assign(href)'));
  assert.ok(!source.includes('e.preventDefault();\n    if(window.location&&typeof window.location.assign==='));
});

test('从移动端切回桌面时应自动回收移动菜单状态', () => {
  const { toggle, panel, backdrop, body, setWidth, listeners } = executeNavScript('auto', 390);
  toggle.dispatchEvent(createEvent('click'));
  assert.equal(panel.classList.contains('is-open'), true);
  assert.equal(backdrop.classList.contains('is-open'), true);

  assert.ok(Array.isArray(listeners.resize));
  assert.ok(listeners.resize.length > 0);
  setWidth(1280);

  assert.equal(panel.classList.contains('is-open'), false);
  assert.equal(backdrop.classList.contains('is-open'), false);
  assert.equal(body.style.overflow, 'auto');
  assert.equal(toggle.getAttribute('aria-expanded'), 'false');
});
