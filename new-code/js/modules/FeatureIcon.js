import gsap from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(DrawSVGPlugin, CustomEase);

const FRAME = 1 / 30;
const ease = (name, path) => CustomEase.get(name) || CustomEase.create(name, path);

const aeOut = ease('aeOut', '.33,0,.25,1');
const aeInOut = ease('aeInOut', '.33,0,.67,1');
const aeIn = ease('aeIn', '.75,0,.67,1');
const aeSine = ease('aeSine', '.25,0,.75,1');
const aeStrong = ease('aeStrong', '.75,0,.83,1');

const qsa = (el, sel) => [...el.querySelectorAll(sel)];

function layerTransform(el) {
  const d = el.dataset;
  const state = { el, x: +d.x, y: +d.y, r: +d.r, sx: +d.sx, sy: +d.sy };
  state.apply = () =>
    el.setAttribute('transform', `translate(${state.x} ${state.y}) rotate(${state.r}) scale(${state.sx} ${state.sy})`);
  return state;
}

const getLayer = (root, name) => layerTransform(root.querySelector(`[data-l="${name}"]`));
const getLayers = (root, sel) => qsa(root, sel).map(layerTransform);
const applyProps = (target, props) => ({
  ...props,
  onUpdate: () => (Array.isArray(target) ? target.forEach((t) => t.apply()) : target.apply()),
});

const spinVector = (root) => {
  const v = getLayer(root, 'Vector');
  return gsap.to(v, applyProps(v, { r: '+=360', duration: 360 / 69, ease: 'none', repeat: -1 }));
};

const slideLayer = (name, prop, from, to, duration, easeName = 'none', repeatDelay = 0) => (root) => {
  const l = getLayer(root, name);
  l[prop] = from;
  l.apply();
  return gsap.to(l, applyProps(l, { [prop]: to, duration, ease: easeName, repeat: -1, repeatDelay }));
};

const drawCycle = (steps) => (root) => {
  const path = root.querySelector('[data-trim] path');
  const tl = gsap.timeline({ repeat: -1 });
  gsap.set(path, { drawSVG: steps[0].from });
  steps.forEach(({ from, to, duration, ease: e }) =>
    tl.fromTo(path, { drawSVG: from }, { drawSVG: to, duration, ease: e, immediateRender: false })
  );
  return tl;
};

const alignX = (items, gap) => {
  items.sort((a, b) => a.x - b.x);
  const start = items[0].x;
  items.forEach((item, i) => {
    item.x = start + i * gap;
    item.apply();
  });
};

const ICONS = {
  reusable: spinVector,
  'final-invoice': spinVector,
  'follow-ups': spinVector,
  agreements: drawCycle([
    { from: '0% 0%', to: '0% 100%', duration: 36.67 * FRAME, ease: aeOut },
    { from: '0% 100%', to: '100% 100%', duration: 18.33 * FRAME, ease: aeOut },
  ]),
  'todays-plate': drawCycle([
    { from: '100% 100%', to: '0% 100%', duration: 25.1 * FRAME, ease: aeSine },
    { from: '0% 100%', to: '0% 0%', duration: 26.9 * FRAME, ease: aeOut },
  ]),
  deliverables: drawCycle([
    { from: '100% 100%', to: '0% 100%', duration: 25.44 * FRAME, ease: aeSine },
    { from: '0% 100%', to: '0% 0%', duration: 25.56 * FRAME, ease: aeSine },
  ]),
  'deposit-invoice': (root) => {
    const bars = getLayers(root, '[clip-path] [data-l^="Vector"]');
    bars.sort((a, b) => a.x - b.x);
    const xs = [0, 36, 90, 160, 255, 349, 420, 474];
    const sxs = [0.97, 1.83, 2.38, 3.18, 4.19, 3.18, 2.38, 1.83];
    const xAt = (i) => -589 + 509 * Math.floor(i / 8) + xs[i % 8];
    const sxAt = (i) => sxs[i % 8];
    const state = { p: 0 };
    const update = () =>
      bars.forEach((b, i) => {
        b.x = xAt(i) + (xAt(i + 4) - xAt(i)) * state.p;
        b.sx = sxAt(i) + (sxAt(i + 4) - sxAt(i)) * state.p;
        b.apply();
      });
    bars.forEach((b) => Object.assign(b, { y: 121.04, r: 0, sy: 1 }));
    update();
    return gsap.to(state, { p: 1, duration: 1, ease: aeOut, repeat: -1, repeatDelay: 23 * FRAME, onUpdate: update });
  },
  'client-portal': (root) => {
    alignX(getLayers(root, '[data-l="Null 7"] [data-l]'), 104.15);
    return slideLayer('Null 7', 'x', 294.65, 398.8, 104.15 / 117.8)(root);
  },
  gantt: (root) => {
    alignX(getLayers(root, '[data-l="Null 8"] [data-l]'), 33.43);
    return slideLayer('Null 8', 'x', -29.42, 4.01, 33.43 / 95.4)(root);
  },
  'meetings-hub': (root) => {
    const l2 = getLayer(root, 'Shape Layer 2');
    const l3 = getLayer(root, 'Shape Layer 3');
    const l4 = getLayer(root, 'Shape Layer 4');
    const half = 17.33 * FRAME;
    const hubA = ease('hubA', '.75,0,.83,.76');
    const hubB = ease('hubB', '.17,.13,0,1');
    const hubC = ease('hubC', '.75,0,0,1');
    const lerp = (a, b, p, fn) => a + (b - a) * fn(Math.min(1, Math.max(0, p)));
    const state = { t: 0 };
    const update = () => {
      const { t } = state;
      l2.x = t < half ? lerp(55, 93.81, t / half, hubA) : lerp(93.81, 168.8, (t - half) / half, hubB);
      l3.x = lerp(168.8, 272.54, (t - half) / half, aeOut);
      l4.x = lerp(-51.73, 55, t / half, hubC);
      l2.apply();
      l3.apply();
      l4.apply();
    };
    update();
    return gsap.to(state, {
      t: 2 * half,
      duration: 2 * half,
      ease: 'none',
      repeat: -1,
      repeatDelay: 53 * FRAME - 2 * half,
      onUpdate: update,
    });
  },
  'ai-meeting': (root) => {
    const l = getLayer(root, 'Shape Layer 2');
    const tl = gsap.timeline({ repeat: -1, repeatRefresh: true });
    tl.to(l, applyProps(l, { r: '+=90', duration: 18 * FRAME, ease: aeInOut }), 0);
    tl.to(l, applyProps(l, { r: '+=90', duration: 18 * FRAME, ease: aeInOut }), 27 * FRAME);
    tl.set({}, {}, 53 * FRAME);
    return tl;
  },
  'time-tracking': (root) => {
    const l = getLayer(root, 'Time tracking');
    const tl = gsap.timeline({ repeat: -1 });
    tl.set(l, applyProps(l, { r: 0 }), 0);
    [7, 14, 22, 29, 37, 44].forEach((f, i) =>
      tl.to(l, applyProps(l, { r: (i + 1) * 28, duration: FRAME, ease: 'none' }), f * FRAME)
    );
    tl.set({}, {}, 52 * FRAME);
    return tl;
  },
  dictation: (root) => {
    const bars = qsa(root, '[data-bar]');
    const maxH = [48, 88, 120, 76, 40];
    const state = { t: 0 };
    return gsap.to(state, {
      t: 1,
      duration: 53 * FRAME,
      ease: 'none',
      repeat: -1,
      onUpdate: () =>
        bars.forEach((bar, i) => {
          const wave = 0.5 + 0.5 * Math.sin(2 * Math.PI * (state.t * (i % 2 ? 2 : 1) + i * 0.23));
          const h = 22 + (maxH[i] - 22) * wave;
          bar.setAttribute('height', h.toFixed(2));
          bar.setAttribute('y', ((120 - h) / 2).toFixed(2));
        }),
    });
  },
  'qa-change-log': slideLayer('Null 12', 'x', 130.05, 646.19, 516.14 / 295),
  'handoff-docs': slideLayer('Null 9', 'y', 1, -138.5, 53 * FRAME, aeIn),
  'earnings-forecast': slideLayer('Null 11', 'y', -60.36, 60, 31 * FRAME, aeStrong, 22 * FRAME),
  'capacity-check': slideLayer('Null 10', 'x', 0, 254.67, 52 * FRAME),
  'retro-notes': (root) => {
    const items = getLayers(root, '[clip-path] [data-l]').filter((item) => {
      const hide = +item.el.dataset.i <= 4;
      if (hide) item.el.style.display = 'none';
      return !hide;
    });
    items.sort((a, b) => b.x - a.x);
    const dur = 14.47 * FRAME;
    const tl = gsap.timeline({ repeat: -1 });
    items.forEach((item, i) => {
      const base = { x: item.x, y: 48.27 };
      const t = i * 4.83 * FRAME;
      tl.to(item, applyProps(item, { x: base.x + 142, y: base.y + 144, duration: dur, ease: aeIn }), t);
      tl.fromTo(
        item,
        { x: base.x - 108, y: base.y - 114 },
        applyProps(item, { x: base.x, y: base.y, duration: dur, ease: aeOut, immediateRender: false }),
        t + 24 * FRAME
      );
    });
    tl.set({}, {}, 53 * FRAME);
    return tl;
  },
  pipeline: (root) => {
    const corners = [
      [getLayer(root, 'l top'), 0, 1],
      [getLayer(root, 'r top'), 151, 1],
      [getLayer(root, 'l bottom'), 0, 153],
      [getLayer(root, 'r bottom'), 151, 153],
    ];
    const dur = 18.9 * FRAME;
    const tl = gsap.timeline({ repeat: -1, repeatDelay: FRAME });
    corners.forEach(([l, tx, ty]) => {
      const orig = { x: l.x, y: l.y };
      tl.to(l, applyProps(l, { x: tx, y: ty, duration: dur, ease: aeOut }), 0);
      tl.to(l, applyProps(l, { ...orig, duration: dur, ease: aeOut }), 33.09 * FRAME);
    });
    return tl;
  },
};

export default class FeatureIcon {
  constructor(instance, app) {
    this.instance = instance;
    this.app = app;
    instance.featureIcon = this;
    const builder = ICONS[instance.dataset.icon];
    if (!builder || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    this.tl = builder(instance).pause();
    this.observer = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? this.tl.play() : this.tl.pause()),
      { rootMargin: '50px 0px' }
    );
    this.observer.observe(instance);
    app.on('destroy', () => {
      this.observer.disconnect();
      this.tl.kill();
    });
  }
}
