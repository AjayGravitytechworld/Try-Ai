import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSnapper } from './Roadmap.js';

gsap.registerPlugin(ScrollTrigger);

const setXY = (el, { x, y }) => {
  el.style.setProperty('--x', x);
  el.style.setProperty('--y', y);
};

const moveArc = (el, getTarget, { duration, arc = 0, ease = 'power2.inOut' }) => {
  const state = { t: 0 };
  let start = null;
  let end = null;
  const capture = () => {
    start = { x: parseFloat(el.style.getPropertyValue('--x')), y: parseFloat(el.style.getPropertyValue('--y')) };
    end = typeof getTarget === 'function' ? getTarget() : getTarget;
  };
  return gsap.to(state, {
    t: 1,
    duration,
    ease,
    immediateRender: false,
    onStart: capture,
    onUpdate: () => {
      if (!start) capture();
      const { t } = state;
      setXY(el, {
        x: start.x + (end.x - start.x) * t,
        y: start.y + (end.y - start.y) * t - arc * Math.sin(Math.PI * t),
      });
    },
    onComplete: () => {
      start = null;
      end = null;
    },
  });
};

const clickPulse = (el) =>
  gsap
    .timeline()
    .to(el.firstElementChild, { scale: 0.8, duration: 0.1, ease: 'power2.in' })
    .to(el.firstElementChild, { scale: 1, duration: 0.18, ease: 'back.out(2)' });

export class Highlights {
  constructor(main, app) {
    this.main = main;
    this.app = app;
    this.instance = this.main.querySelector('.highlights');
    if (!this.instance) return;

    this.cards = [...this.instance.querySelectorAll('.highlights_card')];
    if (!this.cards.length) return;

    this.cardsWrap = this.instance.querySelector('.highlights_cards');
    this.title = this.instance.querySelector('.highlights_title');
    this.pinOffset = 40;
    this.snap = new ScrollSnapper(this.app, () => this.stops());
    this.tweens = [];
    this.destroyed = false;

    this.build();
    this.app.on('resize', () => this.resize());
    this.app.on('destroy', () => this.destroy());
  }

  build() {
    this.cleanup();
    if (window.innerWidth >= 1024) this.stack();
    this.snapTrigger = ScrollTrigger.create({
      start: () => this.stops()[0],
      end: () => this.stops().at(-1),
      onToggle: (st) => this.snap.watch(st.isActive),
    });
  }

  stack() {
    this.setStackTop();
    const sp = parseFloat(getComputedStyle(document.body).fontSize) / 16;
    const shrunk = !this.fits(20 * sp);
    if (shrunk) {
      this.cardsWrap.style.setProperty('--stack-top', `${20 * sp}px`);
      this.shrink(20 * sp);
    }

    const last = this.cards[this.cards.length - 1];
    this.cards.forEach((card, i) => {
      if (card === last) return;
      this.tweens.push(
        gsap.to(card, {
          scale: 0.82 + i * 0.04,
          rotateX: '-8deg',
          immediateRender: true,
          scrollTrigger: { trigger: card, start: `top ${15 + i * 3}%`, endTrigger: last, end: 'top 6%', scrub: true },
        })
      );
    });

    this.layers = this.cards.slice(0, -1).map((card) => ({
      shade: gsap.quickSetter(card.querySelector('.highlights_trame'), 'opacity'),
      fade: gsap.quickSetter(card.querySelectorAll('.highlights_text, .feature-visual'), 'opacity'),
    }));

    this.stopList = this.stops();
    this.depthTrigger = ScrollTrigger.create({
      start: () => this.stops()[0],
      end: () => this.stops().at(-1),
      onRefresh: (st) => {
        this.stopList = this.stops();
        this.shade(st.scroll());
      },
      onUpdate: (st) => this.shade(st.scroll()),
    });
    this.shade(window.scrollY);

    if (this.title && !shrunk) {
      this.setTitleY = gsap.quickSetter(this.title, 'y', 'px');
      this.onPin = () => this.pinTitle();
      this.onRefresh = () => {
        this.measureTitle();
        this.pinTitle();
      };
      this.lenis = this.app.scroll?.lenis;
      this.lenis?.on('scroll', this.onPin);
      this.app.on('nav.highlights', this.onPin);
      ScrollTrigger.addEventListener('refresh', this.onRefresh);
      this.onRefresh();
    }
  }

  shade(scrollY) {
    const stops = this.stopList;
    const trameStops = [0, 0.075, 0.15, 0.225, 0.3];
    const fadeStops = [1, 0.75, 0.55, 0.4, 0.3];
    const sample = (arr, depth) => {
      const clamped = Math.min(depth, arr.length - 1);
      const i = Math.min(Math.floor(clamped), arr.length - 2);
      return gsap.utils.interpolate(arr[i], arr[i + 1], clamped - i);
    };
    let depth = 0;
    for (let i = this.layers.length - 1; i >= 0; i--) {
      const span = stops[i + 1] - stops[i] || 1;
      depth += gsap.utils.clamp(0, 1, (scrollY - stops[i]) / span);
      this.layers[i].shade(sample(trameStops, depth));
      this.layers[i].fade(sample(fadeStops, depth));
    }
  }

  measureTitle() {
    const curY = Number(gsap.getProperty(this.title, 'y')) || 0;
    this.titleTop = this.title.getBoundingClientRect().top + window.scrollY - curY;
    this.pinDistance = this.getTitlePinDistance();
  }

  pinTitle() {
    const room = this.app.nav?.room ?? 0;
    this.setTitleY(gsap.utils.clamp(0, this.pinDistance, window.scrollY - this.titleTop + this.pinOffset + room));
  }

  reach() {
    const prev = this.cards[Math.max(0, this.cards.length - 2)];
    return (parseFloat(getComputedStyle(prev).top) || 0) + Math.max(...this.cards.map((c) => c.offsetHeight));
  }

  fits(pad) {
    return this.reach() <= window.innerHeight - pad;
  }

  shrink(pad) {
    const avail = window.innerHeight - pad;
    let s = 1;
    for (let i = 0; i < 3 && s > 0.6; i++) {
      const r = this.reach();
      if (r <= avail) return;
      s = Math.max(0.6, (s * avail) / r);
      this.cardsWrap.style.setProperty('--spacing', `calc(var(--size-font) / var(--size-unit) * ${s})`);
    }
  }

  getStackTop() {
    const h = this.title ? this.title.offsetHeight : 0;
    const mb = (this.title && parseFloat(getComputedStyle(this.title).marginBottom)) || 0;
    return this.pinOffset + h + mb;
  }

  setStackTop() {
    this.cardsWrap?.style.setProperty('--stack-top', `${this.getStackTop()}px`);
  }

  getTitlePinDistance() {
    const last = this.cards[this.cards.length - 1];
    const curY = Number(gsap.getProperty(this.title, 'y')) || 0;
    const top = this.title.getBoundingClientRect().top + window.scrollY - curY;
    const lastTop = last.getBoundingClientRect().top + window.scrollY;
    return Math.max(0, lastTop - this.getStackTop() - (top - this.pinOffset));
  }

  stops() {
    const [top0, top1] = this.cards.slice(0, 2).map((c) => parseFloat(getComputedStyle(c).top) || 0);
    const gap = parseFloat(getComputedStyle(this.cardsWrap).rowGap) || 0;
    let y = this.cardsWrap.getBoundingClientRect().top + window.scrollY;
    return this.cards.map((card, i) => {
      const stop = y - top0 - (top1 - top0) * i;
      y += card.offsetHeight + gap;
      return stop;
    });
  }

  cleanup() {
    this.snap.watch(false);
    this.snapTrigger?.kill();
    this.snapTrigger = null;
    this.depthTrigger?.kill();
    this.depthTrigger = null;
    this.layers = [];
    this.tweens?.forEach((t) => {
      t.scrollTrigger?.kill();
      t.kill();
    });
    this.tweens = [];
    if (this.onPin) {
      this.lenis?.off('scroll', this.onPin);
      this.app.off('nav.highlights');
      ScrollTrigger.removeEventListener('refresh', this.onRefresh);
      this.onPin = null;
    }
    this.cardsWrap?.style.removeProperty('--stack-top');
    this.cardsWrap?.style.removeProperty('--spacing');
    if (this.title) gsap.set(this.title, { clearProps: 'transform' });
    gsap.set(this.cards, { clearProps: 'transform' });
    this.cards.forEach((c) => gsap.set(c.querySelectorAll('.highlights_trame, .highlights_text, .feature-visual'), { clearProps: 'opacity' }));
  }

  resize() {
    if (!this.destroyed) this.build();
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.cleanup();
    this.snap.destroy();
  }
}

const GAUGE_KEYS = ['paid', 'invoiced', 'unbilled', 'inconv'];
const INCOME_KEYS = ['paid', 'invoiced', 'unbilled'];

export class IncomeGauge {
  constructor(main, app) {
    this.main = main;
    this.app = app;
    this.instance = this.main.querySelector('.income-gauge');
    if (!this.instance) return;

    this.goal = Number(this.instance.dataset.goal);
    this.limits = {
      income: [0.3 * this.goal, 0.85 * this.goal],
      step: [0.05 * this.goal, 0.15 * this.goal],
      inconv: [0.05 * this.goal, 0.18 * this.goal],
      segmentMin: 0.03 * this.goal,
      gapMin: 0.03 * this.goal,
    };
    this.segments = GAUGE_KEYS.map((key) => {
      const el = this.instance.querySelector(`.income-gauge_seg[data-key="${key}"]`);
      return { key, el, base: Number(el.dataset.value) };
    });
    this.base = Object.fromEntries(this.segments.map(({ key, base }) => [key, base]));
    this.values = { ...this.base };
    this.labels = Object.fromEntries([...this.instance.querySelectorAll('.income-gauge_value')].map((el) => [el.dataset.key, el]));
    this.needle = this.instance.querySelector('.income-gauge_needle');
    this.counter = this.instance.querySelector('.income-gauge_counter');
    this.percent = this.instance.querySelector('.income-gauge_percent');
    this.chips = [...this.instance.querySelectorAll('.income-gauge_chip')];
    this.active = null;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.render(Object.fromEntries(GAUGE_KEYS.map((k) => [k, 0])));
    this.lightChips(() => false);
    this.observer = new IntersectionObserver(
      ([e]) => (e.isIntersecting ? this.start() : this.active?.pause()),
      { rootMargin: '10%' }
    );
    this.observer.observe(this.instance);
    this.app.on('destroy', () => this.destroy());
  }

  start() {
    if (this.active) {
      this.active.resume();
      return;
    }
    const state = { value: 0 };
    const total = GAUGE_KEYS.reduce((s, k) => s + this.base[k], 0);
    this.active = gsap.to(state, {
      value: total,
      duration: 2.6,
      ease: 'power2.inOut',
      onUpdate: () => {
        let acc = 0;
        const cur = {};
        GAUGE_KEYS.forEach((k) => {
          cur[k] = gsap.utils.clamp(0, this.base[k], state.value - acc);
          acc += this.base[k];
        });
        this.render(cur);
        this.lightChips((k) => cur[k] === this.base[k]);
      },
      onComplete: () => this.wait(1.6),
    });
  }

  wait(sec) {
    this.active = gsap.delayedCall(sec, () => this.drift());
  }

  drift() {
    const big = Math.random() < 0.35;
    const next = this.distribute(this.nextIncome(this.income(this.values), big));
    this.active = gsap.to(this.values, {
      ...next,
      duration: big ? gsap.utils.random(1.6, 2.4) : gsap.utils.random(0.8, 1.3),
      ease: big ? 'power2.inOut' : 'sine.inOut',
      onUpdate: () => this.render(this.values),
      onComplete: () => this.wait(gsap.utils.random(0.5, 1.8)),
    });
  }

  nextIncome(cur, big) {
    const [lo, hi] = this.limits.income;
    const [sMin, sMax] = this.limits.step;
    for (let i = 0; i < 20; i++) {
      const candidate = big ? gsap.utils.random(lo, hi) : cur + (Math.random() < 0.5 ? -1 : 1) * gsap.utils.random(sMin, sMax);
      if (candidate >= lo && candidate <= hi && Math.abs(candidate - cur) >= sMin) return candidate;
    }
    return cur >= (lo + hi) / 2 ? cur - sMin : cur + sMin;
  }

  distribute(target) {
    const parts = INCOME_KEYS.map((k) => this.base[k] * gsap.utils.random(0.8, 1.2));
    const sum = parts.reduce((a, b) => a + b, 0);
    const out = {};
    INCOME_KEYS.forEach((k, i) => (out[k] = Math.max(this.limits.segmentMin, (parts[i] / sum) * target)));
    const maxConv = Math.min(this.limits.inconv[1], this.goal - this.limits.gapMin - target);
    out.inconv = gsap.utils.clamp(this.limits.inconv[0], maxConv, this.base.inconv * gsap.utils.random(0.7, 1.3));
    GAUGE_KEYS.forEach((k) => (out[k] = Math.round(out[k] / 10) * 10));
    return out;
  }

  income(vals) {
    return INCOME_KEYS.reduce((s, k) => s + vals[k], 0);
  }

  render(vals) {
    let offset = 0;
    this.segments.forEach(({ key, el }) => {
      el.setAttribute('stroke-dasharray', `${vals[key]} ${this.goal}`);
      el.setAttribute('stroke-dashoffset', -offset);
      offset += vals[key];
    });
    const total = this.income(vals);
    this.needle.setAttribute('transform', `rotate(${-180 * (1 - total / this.goal)} 237.5 237.5)`);
    this.counter.textContent = Math.round(total).toLocaleString('en-US');
    this.percent.textContent = `${Math.round((total / this.goal) * 100)}%`;
    const all = GAUGE_KEYS.reduce((s, k) => s + vals[k], 0);
    GAUGE_KEYS.forEach((k) => (this.labels[k].textContent = `$${(vals[k] / 1000).toFixed(2)}k`));
    this.labels.gap.textContent = `$${(Math.min(this.goal - all, this.goal - 10) / 1000).toFixed(2)}k`;
  }

  lightChips(fn) {
    this.chips.forEach((chip, i) => chip.style.setProperty('opacity', fn(GAUGE_KEYS[i]) ? '1' : '0.35'));
  }

  destroy() {
    this.active?.kill();
    this.observer?.disconnect();
  }
}

const PRIORITY_COLORS = {
  Low: '#d9d9d9',
  Normal: 'rgba(158,195,213,0.5)',
  Medium: 'rgba(158,195,213,0.5)',
  Hight: 'rgba(255,110,110,0.5)',
  Urgent: 'rgba(255,110,110,0.5)',
  Approved: 'rgba(170,194,170,0.6)',
};

export class ChaptersBoard {
  constructor(main, app) {
    this.main = main;
    this.app = app;
    this.instance = this.main.querySelector('.chapters');
    if (!this.instance) return;

    const q = (s) => this.instance.querySelector(s);
    this.columns = [...this.instance.querySelectorAll('.chapters_column')];
    this.card = q('.chapters_drag');
    this.cardTag = q('.chapters_drag-tag');
    this.comment = q('.chapters_comment');
    this.you = q('.chapters_you');
    this.client = q('.chapters_client');
    this.tag = q('.chapters_tag');
    this.dropdown = q('.chapters_dropdown');
    this.options = [...this.instance.querySelectorAll('.chapters_option')];
    this.priorities = this.options.map((o) => o.textContent.trim());
    this.cycle = 0;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.set(this.client.firstElementChild, { transformOrigin: '0% 0%' });
    gsap.set(this.you.firstElementChild, { transformOrigin: '50% 0%' });
    gsap.set(this.comment, { scale: 0, autoAlpha: 0 });
    this.build();
    this.observer = new IntersectionObserver(
      ([e]) => (e.isIntersecting ? this.tl.play() : this.tl.pause()),
      { rootMargin: '10%' }
    );
    this.observer.observe(this.instance);
    this.app.on('destroy', () => this.destroy());
  }

  measure() {
    const base = this.instance.getBoundingClientRect();
    const scale = base.width / 635;
    const rect = (el) => {
      const r = el.getBoundingClientRect();
      return { x: (r.left - base.left) / scale, y: (r.top - base.top) / scale, w: r.width / scale, h: r.height / scale };
    };
    const slot = (colIdx, rowIdx) => {
      const cards = [...this.columns[colIdx].querySelectorAll('.chapters_card')].map(rect);
      const step = cards[1] ? cards[1].y - cards[0].y : cards[0].h + 5;
      return { x: cards[0].x, y: cards[0].y + step * rowIdx };
    };
    return { rect, slot };
  }

  drag(tl, at, target, colIdx, cursor, offset, opts = { duration: 1.2, arc: 22 }) {
    tl.to(this.card, { borderColor: '#ff6e6e', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', scale: 1.04, rotation: -2, duration: 0.25, ease: 'power2.out' }, at)
      .to(this.columns[colIdx], { backgroundColor: 'rgba(0,0,0,0.06)', duration: 0.3 }, at + 0.2)
      .add(moveArc(this.card, target, opts), at + 0.2)
      .add(moveArc(cursor, { x: target.x + offset.x, y: target.y + offset.y }, opts), at + 0.2)
      .to(this.card, { borderColor: 'rgba(255,110,110,0)', boxShadow: '0 4px 12px rgba(0,0,0,0)', scale: 1, rotation: 0, duration: 0.3, ease: 'power2.out' }, at + 0.2 + opts.duration)
      .to(this.columns[colIdx], { backgroundColor: 'rgba(0,0,0,0.02)', duration: 0.4 }, at + 0.2 + opts.duration);
  }

  build() {
    const { rect, slot } = this.measure();
    const s0 = slot(0, 2);
    const s1 = slot(1, 1);
    const s1b = slot(1, 2);
    const s2 = slot(2, 2);
    const s3 = slot(3, 1);
    const tagRect = rect(this.tag);
    const optRects = this.options.map(rect);
    const youOff = { x: 110, y: 48 };
    const clientOff = { x: 64, y: 48 };
    const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y });
    const tagEnd = { x: tagRect.x + tagRect.w - 5, y: tagRect.y + tagRect.h };
    const nextPriority = () => this.priorities[(this.cycle + 1) % this.priorities.length];
    const nextOptPos = () => {
      const r = optRects[(this.cycle + 1) % optRects.length];
      return { x: r.x + 10, y: r.y + r.h / 2 - 2 };
    };

    const loop = gsap.timeline({ repeat: -1, repeatDelay: 0.8, defaults: { ease: 'power2.inOut' }, onRepeat: () => this.cycle++ });
    loop
      .add(moveArc(this.client, nextOptPos, { duration: 0.7, arc: 6 }), 0.2)
      .add(clickPulse(this.client), 1)
      .call(() => this.setTag(this.tag, nextPriority()), null, 1.08)
      .to(this.dropdown, { autoAlpha: 0, duration: 0.25 }, 1.2)
      .add(moveArc(this.you, add(s1b, youOff), { duration: 1, arc: 12 }), 0.4)
      .add(moveArc(this.client, add(s2, clientOff), { duration: 1.2, arc: 16 }), 1.5)
      .add(clickPulse(this.client), 2.8)
      .to(this.comment, { scale: 1, autoAlpha: 1, duration: 0.35, ease: 'back.out(2)' }, 2.9);

    this.drag(loop, 3.5, s3, 3, this.client, clientOff);
    loop
      .call(() => this.setTag(this.cardTag, 'Approved'), null, 5.1)
      .to(this.cardTag, { scale: 1.15, duration: 0.15, yoyo: true, repeat: 1, ease: 'power2.out' }, 5.1)
      .to(this.card, { autoAlpha: 0, duration: 0.35 }, 5.9)
      .add(moveArc(this.client, tagEnd, { duration: 1.4, arc: 18 }), 5.8)
      .add(moveArc(this.you, add(s0, youOff), { duration: 1, arc: 12 }), 5.5)
      .call(() => this.reset(s0), null, 6.3)
      .to(this.card, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(1.5)' }, 6.4);

    this.drag(loop, 7, s1, 1, this.you, youOff, { duration: 1.1, arc: 20 });
    loop.add(clickPulse(this.client), 7.6).to(this.dropdown, { autoAlpha: 1, duration: 0.25 }, 7.7);
    this.drag(loop, 8.9, s2, 2, this.you, youOff);

    this.tl = gsap
      .timeline({ paused: true })
      .add(moveArc(this.card, s2, { duration: 1.1, arc: 12 }), 0)
      .add(moveArc(this.you, add(s2, youOff), { duration: 1.1, arc: 12 }), 0)
      .to(this.card, { borderColor: 'rgba(255,110,110,0)', boxShadow: '0 4px 12px rgba(0,0,0,0)', scale: 1, rotation: 0, duration: 0.3, ease: 'power2.out' }, 1.1)
      .add(loop, 1.5);
  }

  setTag(el, text) {
    el.firstElementChild.textContent = text;
    gsap.to(el, { backgroundColor: PRIORITY_COLORS[text], duration: 0.25 });
  }

  reset(pos) {
    setXY(this.card, pos);
    this.cardTag.firstElementChild.textContent = 'Urgent';
    gsap.set(this.cardTag, { backgroundColor: PRIORITY_COLORS.Urgent, scale: 1 });
    gsap.set(this.comment, { scale: 0, autoAlpha: 0 });
    gsap.set(this.card, { scale: 0.9 });
  }

  destroy() {
    this.tl?.kill();
    this.observer?.disconnect();
  }
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_W = 177.5;
const HALF_MONTH = MONTH_W / 2;
const LANES = [112, 180, 248];
const TODAY_X = 357;
const PROJECTS = ['Brand book', 'Web app', 'Pitch deck', 'Onboarding', 'Icons v2', 'Print kit'];
const BAR_COLORS = ['bg-coral', 'bg-apricot', 'bg-sky', 'bg-main', 'bg-steel', 'bg-sage'];
const BAR_WIDTHS = [220, 260, 300, 340];

export class TimelinePlan {
  constructor(main, app) {
    this.main = main;
    this.app = app;
    this.instance = this.main.querySelector('.timeline');
    if (!this.instance) return;

    const q = (s) => this.instance.querySelector(s);
    this.world = q('.timeline_world');
    this.hatch = q('.timeline_hatch');
    this.free = q('.timeline_free');
    this.start = q('.timeline_start');
    this.you = q('.timeline_you');
    this.template = q('.timeline_bar');
    this.bars = [...this.instance.querySelectorAll('.timeline_bar')].map((el) => ({
      el,
      x: Number(el.dataset.x),
      w: Number(el.dataset.w),
      lane: Number(el.dataset.lane),
      check: el.querySelector('.timeline_check'),
      done: false,
    }));
    this.months = [...this.instance.querySelectorAll('.timeline_month')].map((el) => ({
      el,
      x: Number(el.dataset.x),
      label: el.querySelector('p'),
      line: el.querySelector('.timeline_month-line'),
    }));
    this.lastMonth = MONTHS.indexOf(this.months[this.months.length - 1].label.textContent.trim());
    this.today = new Date(2026, 8, 8);
    this.view = { shift: 0 };
    this.stats = { hours: 60 };
    this.counter = 4;
    this.spawned = 0;
    this.active = null;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.set(this.you.firstElementChild, { transformOrigin: '50% 0%' });
    this.months.forEach((m) => {
      const active = m.label.classList.contains('font-semibold');
      m.label.classList.remove('font-semibold');
      m.weight = active ? 600 : 400;
      m.label.style.fontVariationSettings = `'wght' ${m.weight}`;
      gsap.set(m.label, { color: active ? '#1c1c1a' : '#6b6b66' });
    });
    gsap.set(this.bars.map((b) => b.check), { scale: 0 });

    this.observer = new IntersectionObserver(
      ([e]) => (e.isIntersecting ? this.play() : this.active?.pause()),
      { rootMargin: '10%' }
    );
    this.observer.observe(this.instance);
    this.app.on('destroy', () => this.destroy());
  }

  play() {
    if (this.active) this.active.resume();
    else {
      gsap.to(this.you, { autoAlpha: 1, duration: 0.4 });
      this.step();
    }
  }

  laneEnd(lane) {
    return this.bars
      .filter((b) => b.lane === lane)
      .reduce((m, b) => Math.max(m, b.done ? Math.min(b.x + b.w, TODAY_X) : b.x + b.w), -Infinity);
  }

  freeLanes() {
    return LANES.map((_, i) => i).filter((i) => this.laneEnd(i) <= 361);
  }

  canStartX() {
    return Math.min(...LANES.map((_, i) => Math.max(TODAY_X, this.laneEnd(i))));
  }

  dateAt(x) {
    const d = new Date(this.today);
    d.setDate(d.getDate() + Math.round((x - TODAY_X) / (MONTH_W / 30)));
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  stat(tl, at) {
    const hrs = 15 + 22.5 * this.freeLanes().length;
    const sx = this.canStartX();
    const label = this.dateAt(sx);
    const hx = 40 + sx + 2;
    tl.to(this.stats, { hours: hrs, duration: 0.5, onUpdate: () => (this.free.textContent = Math.round(this.stats.hours)) }, at)
      .call(() => (this.start.textContent = label), null, at)
      .to(this.hatch, { '--x': hx, '--w': 583 - hx, duration: 0.5 }, at);
  }

  spawn(lane) {
    const el = this.template.cloneNode(true);
    const w = BAR_WIDTHS[(this.spawned * 2 + lane) % BAR_WIDTHS.length];
    const x = Math.max(363, this.laneEnd(lane) + 8) + gsap.utils.random(0, 36);
    const name = PROJECTS[this.spawned % PROJECTS.length];
    const col = BAR_COLORS[this.spawned % BAR_COLORS.length];
    this.spawned++;
    el.className = el.className.replace(/bg-\S+/, col);
    el.querySelector('p').textContent = `${name} · ${String(this.counter++).padStart(3, '0')}`;
    el.style.setProperty('--w', w);
    setXY(el, { x, y: LANES[lane] - 14 });
    gsap.set(el, { autoAlpha: 0, opacity: 0, scale: 0.94, transformOrigin: '0% 50%' });
    const check = el.querySelector('.timeline_check');
    gsap.set(check, { scale: 0, autoAlpha: 0 });
    this.world.insertBefore(el, this.months[0].el);
    const bar = { el, x, w, lane, check, done: false };
    this.bars.push(bar);
    return bar;
  }

  step() {
    const tl = gsap.timeline({ onComplete: () => this.step() });
    let t = 0;
    const ready = this.bars.filter((b) => !b.done && b.x + b.w <= 369);
    ready.forEach((bar) => {
      tl.add(moveArc(this.you, { x: 40 + bar.x + bar.w - 8, y: 40 + LANES[bar.lane] + 22 }, { duration: 0.8, arc: 10 }), t);
      t += 0.85;
      tl.add(clickPulse(this.you), t)
        .call(() => (bar.done = true), null, t + 0.1)
        .to(bar.el, { opacity: 0.55, duration: 0.4 }, t + 0.1)
        .to(bar.check, { scale: 1, autoAlpha: 1, duration: 0.35, ease: 'back.out(2)' }, t + 0.15);
      t += 0.7;
    });
    if (ready.length) {
      tl.add(moveArc(this.you, { x: 470, y: 358 }, { duration: 0.7, arc: 8 }), t);
      this.stat(tl, t);
      t += 0.6;
    }

    const free = this.freeLanes();
    let picks = free.filter(() => Math.random() < 0.85);
    if (free.length && !picks.length) picks = [gsap.utils.random(free)];
    const spawned = picks.map((l) => this.spawn(l));
    spawned.forEach((bar) => {
      tl.to(bar.el, { '--y': LANES[bar.lane], scale: 1, autoAlpha: 1, duration: 0.55, ease: 'back.out(1.4)' }, t);
      t += 0.35;
    });
    if (spawned.length) {
      this.stat(tl, t + 0.3);
      t += 0.6;
    }
    t += 0.9;

    const m0 = this.nearest(0);
    const m1 = this.nearest(HALF_MONTH);
    if (m1 !== m0) {
      tl.add(this.emphasize(m0, { weight: 400, color: '#6b6b66' }, 1.3), t);
      tl.add(this.emphasize(m1, { weight: 600, color: '#1c1c1a' }, 1.3), t);
    }
    tl.to(this.view, { shift: HALF_MONTH, duration: 1.3, ease: 'power2.inOut', onUpdate: () => this.world.style.setProperty('--shift', this.view.shift) }, t);
    tl.call(() => this.normalize(), null, t + 1.3);
    this.active = tl;
  }

  normalize() {
    this.view.shift = 0;
    this.world.style.setProperty('--shift', 0);
    this.today.setDate(this.today.getDate() + 15);
    this.bars = this.bars.filter((b) => {
      b.x -= HALF_MONTH;
      if (b.x + b.w < -50) {
        b.el.remove();
        return false;
      }
      setXY(b.el, { x: b.x, y: LANES[b.lane] });
      return true;
    });
    this.months.forEach((m) => {
      m.x -= HALF_MONTH;
      if (m.x < -HALF_MONTH) {
        m.x += MONTH_W * this.months.length;
        this.lastMonth = (this.lastMonth + 1) % MONTHS.length;
        m.label.textContent = MONTHS[this.lastMonth];
      }
      setXY(m.el, { x: m.x, y: 82 });
    });
  }

  nearest(off) {
    return this.months.reduce((best, m) => (Math.abs(m.x - off - TODAY_X) < Math.abs(best.x - off - TODAY_X) ? m : best));
  }

  emphasize(m, { weight, color }, dur) {
    const lineAlpha = weight === 600 ? 0 : 1;
    return gsap
      .timeline()
      .to(m, { weight, duration: dur, ease: 'power2.inOut', onUpdate: () => (m.label.style.fontVariationSettings = `'wght' ${Math.round(m.weight)}`) }, 0)
      .to(m.label, { color, duration: dur, ease: 'power2.inOut' }, 0)
      .to(m.line, { autoAlpha: lineAlpha, duration: dur, ease: 'power2.inOut' }, 0);
  }

  destroy() {
    this.active?.kill();
    this.observer?.disconnect();
  }
}

const REQUEST_SOURCES = {
  chat: { icon: '/highlights/icon-message.svg', color: 'bg-sky' },
  figma: { icon: '/highlights/icon-pencil.svg', color: 'bg-apricot' },
  call: { icon: '/highlights/icon-mic.svg', color: 'bg-lime-light' },
};

const REQUEST_ITEMS = [
  { source: 'chat', quote: 'Can the logo be a bit bigger?', meta: 'via chat · Jul 3', tag: 'included' },
  { source: 'call', quote: 'Add an FAQ block under pricing', meta: 'caught on call · Jul 3 · ', link: 'play 04:32', tag: 'billable · auto-logged' },
  { source: 'figma', quote: 'Swap the hero photo for video', meta: 'comment on Figma · Jul 4', tag: 'billable · $240' },
  { source: 'chat', quote: 'Typo on the About page', meta: 'via chat · Jul 4', tag: 'included' },
  { source: 'chat', quote: 'One more pass on the homepage?', meta: 'via chat · Jul 5', tag: 'included' },
  { source: 'figma', quote: 'Can we add a pricing page?', meta: 'comment on Figma · Jul 6', tag: 'billable · $180' },
  { source: 'call', quote: 'Also add a dark theme', meta: 'caught on call · Jul 6 · ', link: 'play 12:04', tag: 'billable · auto-logged' },
];

export class RequestsFeed {
  constructor(main, app) {
    this.main = main;
    this.app = app;
    this.instance = this.main.querySelector('.requests');
    if (!this.instance) return;

    this.list = this.instance.querySelector('.requests_stack');
    this.rows = [...this.instance.querySelectorAll('.requests_row')];
    this.template = this.rows[0].cloneNode(true);
    this.index = 0;
    this.active = null;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.observer = new IntersectionObserver(
      ([e]) => (e.isIntersecting ? this.play() : this.active?.pause()),
      { rootMargin: '10%' }
    );
    this.observer.observe(this.instance);
    this.app.on('destroy', () => this.destroy());
  }

  play() {
    if (this.active) this.active.resume();
    else this.step();
  }

  create(data) {
    const row = this.template.cloneNode(true);
    const { icon, color } = REQUEST_SOURCES[data.source];
    const iconEl = row.querySelector('.requests_icon');
    iconEl.className = iconEl.className.replace(/bg-\S+/, color);
    iconEl.querySelector('img').src = icon;
    row.querySelector('.requests_quote').textContent = data.quote;
    const meta = row.querySelector('.requests_meta');
    meta.textContent = data.meta;
    if (data.link) {
      const span = document.createElement('span');
      span.className = 'underline';
      span.textContent = data.link;
      meta.append(span);
    }
    row.querySelector('.requests_tag p').textContent = '…';
    setXY(row, { x: 0, y: -41 });
    gsap.set(row, { autoAlpha: 0, rotationX: -55, z: -120, transformOrigin: '50% 100%' });
    this.list.prepend(row);
    return row;
  }

  step() {
    const item = REQUEST_ITEMS[this.index++ % REQUEST_ITEMS.length];
    const row = this.create(item);
    const tag = row.querySelector('.requests_tag');
    const tagText = tag.firstElementChild;
    const money = /\$(\d+)/.exec(item.tag);

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: () => this.step() });
    tl.to(row, { '--y': 52, rotationX: 0, z: 0, autoAlpha: 1, duration: 0.85 }, 0);
    this.rows.forEach((r, i) => {
      const out = i >= 2;
      tl.to(r, { '--y': 52 + (i + 1) * 93, ...(out ? { rotationX: 18, transformOrigin: '50% 0%' } : {}), duration: 0.7 }, 0);
      if (out) tl.to(r, { autoAlpha: 0, duration: 0.4 }, 0.1).call(() => r.remove(), null, 0.7);
    });
    this.rows = [row, ...this.rows.slice(0, 2)];

    tl.to(tag, { scale: 0.6, duration: 0.12, ease: 'power2.in' }, 1)
      .call(() => (tagText.textContent = money ? item.tag.replace(money[0], '$0') : item.tag), null, 1.12)
      .to(tag, { scale: 1, duration: 0.35, ease: 'back.out(2.5)' }, 1.12);

    if (money) {
      const counter = { value: 0 };
      tl.to(
        counter,
        { value: Number(money[1]), duration: 0.6, ease: 'power2.out', onUpdate: () => (tagText.textContent = item.tag.replace(money[0], `$${Math.round(counter.value)}`)) },
        1.15
      );
    }
    tl.to({}, { duration: 2.6 }, 1.5);
    this.active = tl;
  }

  destroy() {
    this.active?.kill();
    this.observer?.disconnect();
  }
}

const AGENT_CONVOS = [
  {
    question: 'What did we agree with Anna about the pricing page?',
    tools: ['search', 'get_meeting'],
    line: 'Anna signed off on a three-tier pricing page.',
    quote: '“Let’s add a pricing page — three tiers, no calculator. Keep it to one screen.”',
    source: 'Anna · Kickoff call · Jul 2 · play 12:04',
    tag: 'from transcript',
  },
  {
    question: 'How many hours went into the Rebrand this week?',
    tools: ['list_time_entries', 'get_project'],
    line: '14h 20m on Rebrand this week, 9h of it on design.',
    quote: null,
    source: 'Timer · Sep 1–5 · 6 sessions',
    tag: 'from time log',
  },
  {
    question: 'What is still open before the Kestrel handoff?',
    tools: ['list_tasks', 'get_project'],
    line: 'Two tasks left: final QA pass and handoff docs.',
    quote: '“Handoff docs by Friday, QA once the dark theme lands.”',
    source: 'You · Standup note · Sep 4',
    tag: 'from tasks',
  },
];

export class AgentChat {
  constructor(main, app) {
    this.main = main;
    this.app = app;
    this.instance = this.main.querySelector('.agent');
    if (!this.instance) return;

    this.thread = this.instance.querySelector('.agent_thread');
    this.templates = ['.agent_user', '.agent_tools', '.agent_answer'].map((s) => this.instance.querySelector(s).cloneNode(true));
    this.shift = 56;
    this.index = 0;
    this.active = null;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.observer = new IntersectionObserver(
      ([e]) => (e.isIntersecting ? this.play() : this.active?.pause()),
      { rootMargin: '10%' }
    );
    this.observer.observe(this.instance);
    this.app.on('destroy', () => this.destroy());
  }

  play() {
    if (this.active) this.active.resume();
    else this.step();
  }

  unit() {
    return this.instance.getBoundingClientRect().width / 635;
  }

  bottom(el) {
    return (el.offsetTop + el.offsetHeight) / this.unit();
  }

  build(item) {
    const [uEl, tEl, aEl] = this.templates.map((n) => n.cloneNode(true));
    const q = (el, s) => el.querySelector(s);
    q(uEl, '.agent_question').textContent = '';
    [...tEl.querySelectorAll('.agent_tool-name')].forEach((el, i) => (el.textContent = item.tools[i]));
    q(aEl, '.agent_line').textContent = item.line;
    q(aEl, '.agent_quote').style.display = item.quote ? '' : 'none';
    q(aEl, '.agent_quote-text').textContent = item.quote || '';
    q(aEl, '.agent_source').textContent = item.source;
    q(aEl, '.agent_tag').textContent = item.tag;
    const nodes = [uEl, tEl, aEl];
    gsap.set(nodes, { autoAlpha: 0, y: 10 });
    this.thread.append(...nodes);
    return {
      user: uEl,
      question: q(uEl, '.agent_question'),
      chips: [...tEl.querySelectorAll('.agent_tool')],
      icons: [...tEl.querySelectorAll('.agent_tool-icon')],
      arrow: q(tEl, '.agent_arrow'),
      answer: aEl,
      spark: q(aEl, '.agent_spark'),
      lines: [q(aEl, '.agent_line'), q(aEl, '.agent_quote'), q(aEl, '.agent_meta')],
    };
  }

  prune() {
    const kids = [...this.thread.children];
    const old = kids.filter((el) => this.bottom(el) + this.shift < -10);
    if (!old.length) return;
    const next = kids[old.length];
    if (next) this.shift += next.offsetTop / this.unit();
    old.forEach((el) => el.remove());
    this.thread.style.setProperty('--shift', this.shift);
  }

  scrollTo(tl, el, at, dur = 0.6) {
    const target = Math.min(56, 320 - this.bottom(el));
    tl.to(this, { shift: target, duration: dur, ease: 'power2.inOut', onUpdate: () => this.thread.style.setProperty('--shift', this.shift) }, at);
  }

  step() {
    this.prune();
    const item = AGENT_CONVOS[++this.index % AGENT_CONVOS.length];
    const nodes = this.build(item);
    const typer = { n: 0 };
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: () => this.step() });

    this.scrollTo(tl, nodes.user, 0);
    tl.to(nodes.user, { autoAlpha: 1, y: 0, duration: 0.4 }, 0.35).to(
      typer,
      {
        n: item.question.length,
        duration: item.question.length * 0.028,
        ease: 'none',
        onUpdate: () => (nodes.question.textContent = item.question.slice(0, Math.round(typer.n))),
      },
      0.6
    );

    const tAt = 0.6 + item.question.length * 0.028 + 0.5;
    this.scrollTo(tl, nodes.chips[1].parentElement, tAt, 0.5);
    tl.fromTo(nodes.chips[0], { scale: 0.85 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.35 }, tAt)
      .fromTo(nodes.icons[0], { rotation: 0 }, { rotation: 360, duration: 0.9, ease: 'power1.inOut' }, tAt)
      .to(nodes.arrow, { autoAlpha: 1, y: 0, duration: 0.3 }, tAt + 0.7)
      .fromTo(nodes.chips[1], { scale: 0.85 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.35 }, tAt + 0.9)
      .fromTo(nodes.icons[1], { rotation: 0 }, { rotation: 360, duration: 0.9, ease: 'power1.inOut' }, tAt + 0.9);

    const aAt = tAt + 1.9;
    this.scrollTo(tl, nodes.answer, aAt, 0.7);
    tl.to(nodes.answer, { autoAlpha: 1, y: 0, duration: 0.5 }, aAt + 0.1)
      .fromTo(nodes.spark, { scale: 0.4, rotation: -90 }, { scale: 1, rotation: 0, duration: 0.6, ease: 'back.out(2)' }, aAt + 0.15)
      .fromTo(nodes.lines, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.15 }, aAt + 0.3)
      .to({}, { duration: 3.2 }, aAt + 1);

    this.active = tl;
  }

  destroy() {
    this.active?.kill();
    this.observer?.disconnect();
  }
}

const DICTATE_SCENES = [
  { app: 'Mail', label: 'Re: Pricing page', color: 'bg-steel', said: 'um| hi|Hi anna|Anna, / the|The pricing page is ready for you to review|review. uh| let|Let me know if anything needs changing|changing. / thanks|Thanks, // stas|Stas' },
  { app: 'Slack', label: '#kestrel-handoff', color: 'bg-coral', said: 'for|For the handoff we need|need: // number| one| +1. the|The qa|QA pass // number| two| +2. uh| the|The docs // number| three| +3. the|The invoice' },
  { app: 'Claude', label: 'New chat', color: 'bg-apricot', said: 'uh| draft|Draft a change request for the extra landing page mark|Mark asked for|for. um| the|The budget is two| thousand| no| wait| two|$2,500. thousand| five| hundred| dollars|' },
  { app: 'Notion', label: 'Kestrel launch', color: 'bg-sage', said: 'uh| move|Move the castrel|Kestrel launch to friday|Friday the twentieth|20th and let the client know|know.' },
];

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeIn2 = (v) => clamp01(v) ** 2;
const easeIn3 = (v) => clamp01(v) ** 3;
const easeOut3 = (v) => 1 - (1 - clamp01(v)) ** 3;
const easeInOut3 = (v) => (clamp01(v) < 0.5 ? 4 * clamp01(v) ** 3 : 1 - (-2 * clamp01(v) + 2) ** 3 / 2);
const smoothstep = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const backOut = (t, s = 1.4) => {
  const k = 1 - clamp01(t);
  return 1 - k * k * ((s + 1) * k - s);
};
const TRAIL_LEVELS = [0.1, 0.4, 0.8, 1, 0.8, 0.4, 0.1, 0];

function parseSaid(str) {
  const out = [];
  let brk = null;
  for (const part of str.split(' ')) {
    if (part === '/' || part === '//') {
      brk = part === '/' ? 'gap' : 'line';
      continue;
    }
    const [raw, clean = raw] = part.startsWith('+') ? [null, part.slice(1)] : part.split('|');
    const tok = { raw, clean: clean || null, brk: null };
    if (tok.clean) {
      tok.brk = brk;
      brk = null;
    }
    out.push(tok);
  }
  return out;
}

function buildTicks(rawTokens, end, hide) {
  const ticks = [];
  let levels = [0, 0, 0, 0, 0];
  let loud = 0;
  let bi = 0;
  let ti = 0;
  for (let t = 0.28; t <= hide + 1e-9; t += 0.08) {
    while (ti < rawTokens.length && rawTokens[ti].at - 0.06 <= t) {
      loud = gsap.utils.random(0.65, 1);
      ti++;
    }
    let val;
    if (t >= end) {
      val = TRAIL_LEVELS[bi++ % TRAIL_LEVELS.length];
    } else {
      val = Math.max(loud * gsap.utils.random(0.6, 1), levels[4] * 0.6);
      loud *= 0.7;
    }
    levels = [...levels.slice(1), val < 0.01 ? 0 : val];
    ticks.push({ at: t, levels });
  }
  return ticks;
}

export class DictationDemo {
  constructor(main, app) {
    this.main = main;
    this.app = app;
    this.instance = this.main.querySelector('.dictate');
    if (!this.instance) return;

    this.instance.classList.add('is-apps');
    const q = (s) => this.instance.querySelector(s);
    this.frame = q('.dictate_frame');
    this.area = q('.dictate_area');
    this.head = { dot: q('.dictate_app-dot'), app: q('.dictate_app'), label: q('.dictate_label') };
    this.pill = q('.dictate_pill');
    this.bars = [...this.instance.querySelectorAll('.dictate_bar')];

    let total = 0;
    this.cycles = DICTATE_SCENES.map((s) => {
      const tokens = parseSaid(s.said);
      const raw = tokens.filter((t) => t.raw !== null);
      raw.forEach((t, i) => (t.at = 0.55 + i * 0.13));
      const end = 0.55 + raw.length * 0.13 + 0.3;
      const morph = end + 0.5;
      const hide = end + 0.65;
      let gi = 0;
      for (const t of tokens) if (t.raw !== null && !t.clean) t.gone = morph + 0.03 * gi++;
      const out = morph + 1.5 + 2.4;
      const c = { ...s, tokens, end, morph, hide, out, ticks: buildTicks(raw, end, hide), start: total, dur: out + 0.4 };
      total += c.dur;
      return c;
    });
    this.duration = total;
    this.state = { t: 0.5 };
    this.shown = -1;
    this.area.replaceChildren();
    this.bars.forEach((b) => (b.style.transform = `scaleY(${3 / 16})`));

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.observer = new IntersectionObserver(
      ([e]) => (e.isIntersecting ? this.play() : this.pause()),
      { rootMargin: '10%' }
    );
    this.observer.observe(this.instance);
    this.app.on('destroy', () => this.destroy());
  }

  play() {
    this.playing = true;
    if (this.active) this.active.resume();
    else {
      document.fonts.ready.then(() => {
        if (this.playing && !this.active) this.begin();
      });
    }
  }

  pause() {
    this.playing = false;
    this.active?.pause();
  }

  begin() {
    this.measure();
    this.active = gsap.fromTo(
      this.state,
      { t: 0 },
      { t: this.duration, duration: this.duration, ease: 'none', repeat: -1, paused: !this.playing, onUpdate: () => this.render(this.state.t) }
    );
    this.active.time(0.5, true);
    this.render(0.5);
  }

  word(txt) {
    const s = document.createElement('span');
    s.className = 'dictate_word';
    s.textContent = txt;
    return s;
  }

  measure() {
    const box = document.createElement('div');
    box.className = 'dictate_measure';
    this.area.append(box);
    const cs = getComputedStyle(this.area);
    const fs = parseFloat(cs.fontSize);
    const lh = parseFloat(cs.lineHeight) / fs;

    for (const c of this.cycles) {
      const pRaw = document.createElement('p');
      const cleanBox = document.createElement('div');
      box.replaceChildren(pRaw, cleanBox);
      const refs = [];
      for (const tok of c.tokens) {
        if (tok.raw !== null) {
          if (pRaw.childNodes.length) pRaw.append(' ');
          refs.push(['a', tok, pRaw, pRaw.appendChild(this.word(tok.raw))]);
        }
      }
      let pClean = null;
      for (const tok of c.tokens) {
        if (!tok.clean) continue;
        if (!pClean || tok.brk) {
          pClean = cleanBox.appendChild(document.createElement('p'));
          if (tok.brk === 'gap') pClean.className = 'dictate_gap';
        } else {
          pClean.append(' ');
        }
        refs.push(['b', tok, cleanBox, pClean.appendChild(this.word(tok.clean))]);
      }
      for (const [key, tok, parent, el] of refs) {
        tok[key] = [(el.offsetLeft - parent.offsetLeft) / fs, (el.offsetTop - parent.offsetTop) / fs];
      }
      const ys = [...new Set(c.tokens.filter((t) => t.clean).map((t) => t.b[1]))].sort((a, b) => a - b);
      let mi = 0;
      for (const tok of c.tokens) {
        if (!tok.clean) continue;
        const targetT = c.morph + 0.8 + 0.1 * ys.indexOf(tok.b[1]);
        if (tok.raw === null) tok.show = targetT - 0.1;
        else {
          tok.move = c.morph + 0.25 + 0.01 * mi++;
          tok.span = targetT - tok.move;
          tok.far = Math.min(1, Math.hypot(tok.b[0] - tok.a[0], tok.b[1] - tok.a[1]) / lh);
        }
      }
    }
    box.remove();
  }

  fill(c) {
    this.head.dot.className = this.head.dot.className.replace(/bg-\w+/, c.color);
    this.head.app.textContent = c.app;
    this.head.label.textContent = c.label;
    for (const tok of c.tokens) {
      tok.el = this.word(tok.raw ?? tok.clean);
      tok.text = tok.el.textContent;
    }
    this.area.replaceChildren(...c.tokens.map((t) => t.el));
  }

  place(tok, x, y, op, blur, alpha, txt) {
    if (txt !== tok.text) {
      tok.el.textContent = txt;
      tok.text = txt;
    }
    tok.el.style.transform = `translate(${x.toFixed(4)}em, ${y.toFixed(4)}em)`;
    tok.el.style.opacity = op;
    tok.el.style.filter = blur > 0.001 ? `blur(${blur.toFixed(4)}em)` : 'none';
    tok.el.style.color = `rgba(28, 28, 26, ${alpha.toFixed(3)})`;
  }

  levels(c, t) {
    let idx = -1;
    while (idx + 1 < c.ticks.length && c.ticks[idx + 1].at <= t) idx++;
    const zero = [0, 0, 0, 0, 0];
    if (idx < 0) return zero;
    const prev = idx ? c.ticks[idx - 1].levels : zero;
    const frac = clamp01((t - c.ticks[idx].at) / 0.08);
    return c.ticks[idx].levels.map((v, i) => prev[i] + (v - prev[i]) * frac);
  }

  render(time) {
    const t = ((time % this.duration) + this.duration) % this.duration;
    const idx = this.cycles.findIndex((c) => t < c.start + c.dur);
    const c = this.cycles[idx];
    const local = t - c.start;
    if (idx !== this.shown) {
      this.fill(c);
      this.shown = idx;
    }

    const fin = easeOut3(local / 0.5);
    const fout = easeIn2((local - c.out) / 0.4);
    const blur = 6 * (1 - fin + fout);
    this.frame.style.opacity = fin * (1 - fout);
    this.frame.style.filter = blur > 0.01 ? `blur(${blur.toFixed(3)}px)` : 'none';
    this.frame.style.transform = `scale(${0.98 + 0.02 * fin - 0.02 * fout})`;

    for (const tok of c.tokens) {
      if (tok.raw === null) {
        const p = easeOut3((local - tok.show) / 0.35);
        this.place(tok, tok.b[0], tok.b[1], p, 0.15 * (1 - p), 1, tok.clean);
        continue;
      }
      const p = easeOut3((local - tok.at) / 0.5);
      if (!tok.clean) {
        const gone = easeIn2((local - tok.gone) / 0.3);
        this.place(tok, tok.a[0], tok.a[1], p * (1 - gone), 0.15 * (1 - p) + 0.15 * gone, 0.4, tok.raw);
        continue;
      }
      const m = easeInOut3((local - tok.move) / tok.span);
      const changed = tok.clean !== tok.raw;
      const mid = smoothstep(0, 0.2, m) * (1 - smoothstep(0.88, 1, m)) * Math.max(tok.far, changed ? 0.7 : 0);
      this.place(
        tok,
        tok.a[0] + (tok.b[0] - tok.a[0]) * m,
        tok.a[1] + (tok.b[1] - tok.a[1]) * m,
        p * (1 - 0.75 * mid),
        0.15 * (1 - p) + 0.14 * mid,
        0.4 + 0.6 * m,
        changed && m >= 0.5 ? tok.clean : tok.raw
      );
    }

    let sc, op, py, pblur;
    if (local < c.hide) {
      const k = backOut(local / 0.5);
      sc = 0.6 + 0.4 * k;
      op = Math.min(1, k);
      py = 6 * (1 - k);
      pblur = Math.max(0, 6 * (1 - k));
    } else {
      const k = easeIn3((local - c.hide) / 0.3);
      sc = 1 - 0.1 * k;
      op = 1 - k;
      py = 0;
      pblur = 4 * k;
    }
    this.pill.style.opacity = op;
    this.pill.style.filter = pblur > 0.01 ? `blur(${pblur.toFixed(3)}px)` : 'none';
    this.pill.style.transform = `translateY(${py.toFixed(3)}px) scale(${sc.toFixed(4)})`;

    const lv = this.levels(c, local);
    this.bars.forEach((b, i) => (b.style.transform = `scaleY(${((3 + 11 * lv[i]) / 16).toFixed(4)})`));
  }

  destroy() {
    this.active?.kill();
    this.observer?.disconnect();
  }
}
