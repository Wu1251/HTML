import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

function createClassList() {
  const set = new Set();
  return {
    add(name) { set.add(name); },
    remove(name) { set.delete(name); },
    contains(name) { return set.has(name); }
  };
}

function runMainWithMobileHeader() {
  const header = { classList: createClassList() };
  const listeners = {};
  const windowObj = {
    scrollY: 0,
    innerWidth: 375,
    addEventListener(type, handler) {
      listeners[type] = handler;
    }
  };

  const documentObj = {
    querySelector(selector) {
      if (selector === '.site-header') return header;
      return null;
    },
    querySelectorAll() {
      return [];
    }
  };

  vm.runInNewContext(readFileSync('assets/js/main.js', 'utf8'), {
    window: windowObj,
    document: documentObj,
    setInterval() { return 1; },
    IntersectionObserver: undefined
  });

  return { windowObj, header, listeners };
}

test('main.js exposes scroll direction resolver for mobile header', () => {
  const { windowObj } = runMainWithMobileHeader();
  assert.equal(typeof windowObj.__resolveMobileHeaderState, 'function');
  assert.equal(windowObj.__resolveMobileHeaderState(50, 120), 'hide');
  assert.equal(windowObj.__resolveMobileHeaderState(120, 40), 'show');
  assert.equal(windowObj.__resolveMobileHeaderState(80, 80), 'keep');
});

test('mobile header hides on scroll down and shows on scroll up', () => {
  const { windowObj, header, listeners } = runMainWithMobileHeader();
  assert.equal(typeof listeners.scroll, 'function');

  windowObj.scrollY = 120;
  listeners.scroll();
  assert.equal(header.classList.contains('is-hide-mobile'), true);

  windowObj.scrollY = 40;
  listeners.scroll();
  assert.equal(header.classList.contains('is-hide-mobile'), false);
});

function runMainWithPcPage() {
  const header = { classList: createClassList() };
  const listeners = {};
  const windowObj = {
    scrollY: 0,
    innerWidth: 1280,
    addEventListener(type, handler) {
      listeners[type] = handler;
    }
  };

  const bodyClasses = new Set(['pc-page']);
  const documentObj = {
    body: {
      classList: {
        contains(name) {
          return bodyClasses.has(name);
        },
        add(name) {
          bodyClasses.add(name);
        },
        remove(name) {
          bodyClasses.delete(name);
        }
      }
    },
    querySelector(selector) {
      if (selector === '.site-header') return header;
      return null;
    },
    querySelectorAll() {
      return [];
    }
  };

  vm.runInNewContext(readFileSync('assets/js/main.js', 'utf8'), {
    window: windowObj,
    document: documentObj,
    setInterval() { return 1; },
    IntersectionObserver: undefined
  });

  return { windowObj, header, listeners };
}

test('pc-page 在滚动后也应进入 is-scrolled 状态，避免导航高度策略分叉', () => {
  const { windowObj, header, listeners } = runMainWithPcPage();
  assert.equal(typeof listeners.scroll, 'function');

  windowObj.scrollY = 40;
  listeners.scroll();
  assert.equal(header.classList.contains('is-scrolled'), true);
});
