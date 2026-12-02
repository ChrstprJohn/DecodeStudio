import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const events = {};
const connection = {
    effectiveType: '4g', downlink: 10, saveData: false,
    addEventListener(name, handler) { events.connection = handler; }
};
const deferredTile = { dataset: { gallerySrc: '/preview.webp', gallerySrcset: '/preview-small.webp 360w' } };
const track = {
    children: Array(16),
    firstElementChild: { getBoundingClientRect() { return { height: 200 }; } },
    parentElement: {},
    classList: { toggle() {} },
    querySelectorAll() { return deferredTile.dataset.gallerySrc ? [deferredTile] : []; },
    addEventListener(name, handler) { events['track-' + name] = handler; }
};
const gallery = {
    querySelector() { return track; },
    addEventListener(name, handler) { events['gallery-' + name] = handler; },
    contains(target) { return target === track; }
};
const media = { matches: false, addEventListener(name, handler) { events.media = handler; } };
const summary = {
    focus() { events.focused = true; },
    setAttribute(name, value) { events[name] = value; },
    addEventListener(name, handler) { events.menuToggle = handler; }
};
const nav = { children: [], querySelector() { return null; }, querySelectorAll(selector) {
    return selector === 'a' ? [{ addEventListener(name, handler) { events.menuLink = handler; } }] : [];
} };
const pageSection = { inert: false };
const menu = {
    open: false,
    closest() { return { prepend() {}, querySelector() { return null; }, classList: { contains() { return true; }, add() {}, remove() {} } }; },
    querySelector(selector) { return selector === 'summary' ? summary : nav; }
};
const document = {
    documentElement: { classList: { remove() {} } },
    hidden: false,
    createElement() { return { setAttribute() {} }; },
    querySelector(selector) {
        if (selector === 'header details') return menu;
        if (selector === '[data-gallery]') return gallery;
        if (selector === 'main' || selector === 'footer') return pageSection;
        return null;
    },
    addEventListener(name, handler) { events[name] = handler; }
};
let stopped = false;
let progress = 0;
let tweenVars;
const gsap = {
    set() {},
    fromTo(target, from, to) {
    tweenVars = to;
    return {
        paused(value) { stopped = value; },
        progress(value) { if (value === undefined) return progress; progress = value; },
        kill() {}
    };
} };
const context = vm.createContext({
    document, gsap, navigator: { connection }, window: { gsap, matchMedia(query) {
        return query ? { matches: query.includes('reduce'), addEventListener() {} } : media;
    } },
    IntersectionObserver: class {
        constructor(handler, options) {
            events[options?.root ? 'tileIntersection' : 'intersection'] = handler;
        }
        observe() {}
        unobserve() {}
        disconnect() {}
    },
    ResizeObserver: class {
        constructor(handler) { events.resize = handler; }
        observe() {}
    }
});
for (const file of ['site.js', 'hero-animation.js']) {
    if (file === 'hero-animation.js') context.window.matchMedia = () => media;
    vm.runInContext(readFileSync(new URL(`../MyPortfolio/wwwroot/js/${file}`, import.meta.url), 'utf8'), context);
}
assert.equal(tweenVars.x, 1600);
assert.equal(tweenVars.y, -1600);
assert.equal(tweenVars.repeat, -1);
assert.equal(stopped, false);
assert.equal(events['track-pointerenter'], undefined);
assert.equal(events['gallery-focusin'], undefined);
assert.equal(tweenVars.duration, 28);
for (const type of ['slow-2g', '2g', '3g']) {
    connection.effectiveType = type;
    events.connection();
    assert.equal(stopped, true);
    events.tileIntersection([{ target: deferredTile, isIntersecting: true }]);
    assert.equal(deferredTile.src, undefined);
}
connection.effectiveType = '4g';
connection.downlink = 1;
events.connection();
assert.equal(stopped, true);
connection.downlink = 10;
connection.saveData = true;
events.connection();
assert.equal(stopped, true);
connection.saveData = false;
events.connection();
assert.equal(stopped, false);
events.tileIntersection([{ target: deferredTile, isIntersecting: false }]);
assert.equal(deferredTile.src, undefined);
events.tileIntersection([{ target: deferredTile, isIntersecting: true }]);
assert.equal(deferredTile.src, '/preview.webp');
assert.equal(deferredTile.srcset, '/preview-small.webp 360w');
media.matches = true;
events.media();
assert.equal(stopped, true);
media.matches = false;
events.media();
assert.equal(stopped, false);
events.intersection([{ isIntersecting: false }]);
assert.equal(stopped, true);
events.intersection([{ isIntersecting: true }]);
document.hidden = true;
events.visibilitychange();
assert.equal(stopped, true);
document.hidden = false;
events.visibilitychange();
assert.equal(stopped, false);
progress = .4;
track.firstElementChild.getBoundingClientRect = () => ({ height: 400 });
events.resize();
assert.equal(tweenVars.x, 3200);
assert.equal(progress, .4);
media.matches = true;
events.menuToggle({ preventDefault() {} });
assert.equal(menu.open, true);
assert.equal(pageSection.inert, true);
events.menuLink();
assert.equal(menu.open, false);
assert.equal(pageSection.inert, false);
events.menuToggle({ preventDefault() {} });
events.keydown({ key: 'Escape' });
assert.equal(menu.open, false);
assert.equal(events.focused, true);
console.log('PASS: diagonal loop, resize continuity, deferred tiles, connection limits, reduced motion, visibility, and mobile menu.');

// A colored image produces a real palette; unloaded images keep the CSS fallback.
const colors = {};
const pixels = new Uint8ClampedArray([
    255,255,255,255, 48,72,48,255, 48,72,48,255,
    216,240,216,255, 216,240,216,255
]);
const coloredImage = { complete: true, naturalWidth: 100, getAttribute() { return '/uploads/images/custom.png'; } };
const fallbackImage = { complete: true, naturalWidth: 0, getAttribute() { return '/uploads/images/missing.png'; }, addEventListener() {} };
const panel = { style: { setProperty(name, value) { colors[name] = value; } } };
vm.runInNewContext(readFileSync(new URL('../MyPortfolio/wwwroot/js/hero-palette.js', import.meta.url), 'utf8'), {
    document: {
        querySelectorAll() { return [
            { querySelector(selector) { return selector === 'img' ? coloredImage : panel; } },
            { querySelector(selector) { return selector === 'img' ? fallbackImage : panel; } }
        ]; },
        createElement() { return { getContext() { return {
            drawImage() {}, getImageData() { return { data: pixels }; }
        }; } }; }
    }
});
assert.equal(colors['--project-color'], 'rgb(48,72,48)');
assert.equal(colors['--project-accent'], 'rgb(216,240,216)');
console.log('PASS: image palette sampling and unloaded-image fallback.');


