import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';

function createClassList() {
  return {
    _set: new Set(),
    add(name) { this._set.add(name); },
    remove(name) { this._set.delete(name); },
    contains(name) { return this._set.has(name); }
  };
}

function createBannerNode() {
  return {
    classList: createClassList(),
    _listeners: {},
    addEventListener(type, handler) {
      this._listeners[type] = this._listeners[type] || [];
      this._listeners[type].push(handler);
    },
    dispatch(type) {
      const handlers = this._listeners[type] || [];
      handlers.forEach((handler) => handler({ type }));
    }
  };
}

function executeMainWithBanner() {
  const slides = [createBannerNode(), createBannerNode(), createBannerNode()];
  const dots = [createBannerNode(), createBannerNode(), createBannerNode()];

  const bannerRoot = {
    querySelectorAll(selector) {
      if (selector === '[data-banner-slide]') return slides;
      if (selector === '[data-banner-dot]') return dots;
      return [];
    }
  };

  let intervalHandler = null;

  const documentMock = {
    querySelector(selector) {
      if (selector === '[data-home-banner]') return bannerRoot;
      if (selector === '.site-header') return null;
      return null;
    },
    querySelectorAll() {
      return [];
    }
  };

  const windowMock = {
    scrollY: 0,
    addEventListener() {}
  };

  const context = {
    document: documentMock,
    window: windowMock,
    Array,
    IntersectionObserver: undefined,
    setInterval(handler) {
      intervalHandler = handler;
      return 1;
    },
    clearInterval() {}
  };

  const source = readFileSync(resolve('/Users/wzh/code/html/assets/js/main.js'), 'utf8');
  vm.runInNewContext(source, context);

  return { slides, dots, intervalHandler };
}

test('homepage banner should initialize and support manual dot switch', () => {
  const { slides, dots } = executeMainWithBanner();

  assert.equal(slides[0].classList.contains('is-active'), true);
  assert.equal(dots[0].classList.contains('is-active'), true);
  assert.equal(slides[1].classList.contains('is-active'), false);

  dots[2].dispatch('click');

  assert.equal(slides[2].classList.contains('is-active'), true);
  assert.equal(dots[2].classList.contains('is-active'), true);
  assert.equal(slides[0].classList.contains('is-active'), false);
});

test('homepage banner should auto-rotate and loop to first slide', () => {
  const { slides, dots, intervalHandler } = executeMainWithBanner();

  assert.equal(typeof intervalHandler, 'function');

  intervalHandler();
  assert.equal(slides[1].classList.contains('is-active'), true);
  assert.equal(dots[1].classList.contains('is-active'), true);

  intervalHandler();
  assert.equal(slides[2].classList.contains('is-active'), true);

  intervalHandler();
  assert.equal(slides[0].classList.contains('is-active'), true);
});

test('homepage should remove blank placeholder sections after product module', () => {
  const html = readFileSync(resolve('/Users/wzh/code/html/index.html'), 'utf8');

  const product = html.indexOf('home-products');

  assert.notEqual(product, -1);
  assert.equal(html.indexOf('home-solutions'), -1);
  assert.equal(html.indexOf('home-cases'), -1);
  assert.equal(html.indexOf('home-news'), -1);
  assert.equal(html.indexOf('home-cta'), -1);
  assert.equal(html.indexOf('placeholder placeholder-block-sm'), -1);
  assert.equal(html.indexOf('placeholder placeholder-block-lg'), -1);
});

test('homepage top banner should reserve promo image carousel slots from pages folder', () => {
  const html = readFileSync(resolve('/Users/wzh/code/html/index.html'), 'utf8');
  const bannerMatch = html.match(/<div class="home-banner" data-home-banner>[\s\S]*?<\/div>\s*<\/div>/);

  assert.ok(bannerMatch, 'home-banner container should exist');

  const bannerHtml = bannerMatch[0];
  const imageMatches = bannerHtml.match(/<img[^>]+src="pages\/[^"]+\.(jpg|jpeg|png|webp|gif|svg)"[^>]*>/g) || [];

  assert.ok(imageMatches.length >= 3, 'home-banner should contain at least 3 promo images from pages folder');
});

test('banner styles should support slide stacking and active visibility', () => {
  const css = readFileSync(resolve('/Users/wzh/code/html/assets/css/pages.css'), 'utf8');
  assert.match(css, /\.home-banner\s*\{/);
  assert.match(css, /\.home-banner-slide\s*\{/);
  assert.match(css, /\.home-banner-slide\.is-active\s*\{/);
  assert.match(css, /\.home-banner-dots\s*\{/);
  assert.match(css, /\.home-banner-dot\.is-active\s*\{/);
  assert.match(css, /aspect-ratio\s*:\s*1920\s*\/\s*720/);
  assert.match(css, /\.hero-banner-shell\s*\{[^}]*width\s*:\s*min\(var\(--container\),calc\(100%\s*-\s*52px\)\)/);
  assert.match(css, /\.hero-banner\s*\{[^}]*margin-bottom\s*:\s*0/);
});
