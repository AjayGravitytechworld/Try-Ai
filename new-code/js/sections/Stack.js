import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { mountLottie } from '../core/lottieLoader.js';
import { isTouchDevice } from '../core/Sizes.js';

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);

const LINK_STAGGER = 0.08;
const ROTATE_DELAY = 1.5;
const LOGO_FRAMES = 21;
const ORBIT_DURATION = 1.2;
const ORBIT_PAUSE = 2.4;
const CLIP_START = 'inset(-20% 100% -20% 0%)';
const CLIP_END = 'inset(-20% 0% -20% 0%)';

export default class Stack {
  constructor(main, app) {
    this.main = main;
    this.app = app;
    this.instance = this.main.querySelector('.stack');
    if (!this.instance) return;

    this.cells = this.instance.querySelector('.stack_cells');
    this.cards = [...this.instance.querySelectorAll('.stack_app[data-app]')];
    this.touch = isTouchDevice();
    this.hover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    this.wide = window.matchMedia('(min-width: 480px)');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.destroyed = false;

    this.initLinks();
    const mark = this.instance.querySelector('.stack_mark');
    if (mark) this.markReady = mountLottie(mark, { path: '/lotties/logo.json', frame: reduce ? 20 : 0 });

    if (reduce) {
      gsap.set(this.instance.querySelectorAll('[data-plus]'), { autoAlpha: 1 });
    } else {
      this.initHead();
      this.initLines();
      this.initCards();
      this.initRotation();
      this.initLoop();
      this.initOffer();
    }

    this.app.on('resize', () => this.resize());
    this.app.on('destroy', () => this.destroy());
  }

  initHead() {
    const title = this.instance.querySelector('.stack_title');
    const note = this.instance.querySelector('.stack_note');
    this.split = new SplitText(title, { type: 'lines, words' });
    this.headTl = gsap.timeline({ paused: true }).fromTo(note, { clipPath: CLIP_START }, { clipPath: CLIP_END, duration: 0.7, ease: 'power2.inOut' }, 0);
    if (this.split.isSplit) {
      gsap.set(this.split.lines, { overflow: 'hidden', paddingBottom: '0.1em', marginBottom: '-0.1em' });
      this.headTl.fromTo(this.split.words, { yPercent: 110 }, { yPercent: 0, duration: 1, ease: 'power4', stagger: 0.04 }, 0.2);
    }
    this.headScroll = ScrollTrigger.create({
      trigger: title,
      start: 'top 85%',
      once: true,
      onEnter: () => this.headTl.play(),
    });
  }

  killHead() {
    this.headScroll?.kill();
    this.headTl?.kill();
    this.split?.revert();
  }

  initLines() {
    this.killLines();
    if (this.touch) return;
    const w = this.cells.offsetWidth;
    const cellW = w / (parseFloat(getComputedStyle(this.cells).getPropertyValue('--cols')) || 8);
    const mid = w / 2;
    const lines = [...this.instance.querySelectorAll('.stack_vline, .stack_tail, .stack_hline')].filter((el) => el.offsetParent);
    if (!lines.length) return;

    const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
    lines.forEach((el) => {
      if (el.classList.contains('stack_hline')) {
        tl.fromTo(el, { scaleX: 0 }, { scaleX: 1, duration: cellW }, el.offsetTop);
      } else {
        tl.fromTo(el, { scaleY: 0 }, { scaleY: 1, duration: el.offsetHeight }, el.offsetTop + (Math.abs(el.offsetLeft - mid) / mid) * cellW);
      }
    });
    this.linesTl = tl;
    this.linesScroll = ScrollTrigger.create({
      trigger: this.cells,
      start: 'top 90%',
      end: `+=${tl.duration()}`,
      scrub: true,
      animation: tl,
    });
  }

  killLines() {
    this.linesScroll?.kill();
    this.linesTl?.kill();
    this.linesScroll = this.linesTl = null;
  }

  initCards() {
    const stats = this.instance.querySelectorAll('.stack_stat');
    const syncText = this.instance.querySelector('.stack_sync-text');
    const dots = this.instance.querySelectorAll('.stack_dot');
    const plus = this.instance.querySelectorAll('[data-plus]');

    this.totalEl = this.instance.querySelector('[data-total]');
    this.loginsEl = this.instance.querySelector('[data-logins]');
    this.loginForms = [...this.instance.querySelectorAll('[data-logins-label] [data-form]')];
    this.live = this.cards.map((el) => ({ value: 'upNext' in el.dataset ? 0 : Number(el.dataset.price) }));
    this.count = { cards: 0 };
    this.shown = { total: null, logins: null };

    const tl = gsap.timeline({ paused: true, onUpdate: () => this.renderCount() });
    tl.fromTo(stats, { autoAlpha: 0, yPercent: 25 }, { autoAlpha: 1, yPercent: 0, duration: 0.5, ease: 'power2.out' }, 0);
    this.cards.forEach((card, i) => {
      const t = 0.15 + i * 0.35;
      tl.fromTo(card, { autoAlpha: 0, scale: 0.55, rotate: i % 2 ? 6 : -6 }, { autoAlpha: 1, scale: 1, rotate: 0, duration: 0.6, ease: 'back.out(1.6)' }, t);
      tl.fromTo(this.count, { cards: i }, { cards: i + 1, duration: 0.3, ease: 'power1.out', immediateRender: false }, t + 0.15);
    });
    this.cardsReady = tl.duration();
    tl.fromTo(syncText, { autoAlpha: 0, yPercent: 25 }, { autoAlpha: 1, yPercent: 0, duration: 0.5, ease: 'power2.out' }, '>-0.2');
    tl.fromTo(dots, { scale: 0 }, { scale: 1, duration: 0.3, stagger: 0.08, ease: 'back.out(2)' }, '<0.1');
    tl.fromTo(plus, { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(2)' }, this.cardsReady);

    this.cardsTl = tl;
    this.cardsScroll = ScrollTrigger.create(
      this.touch
        ? { trigger: this.cells, start: 'top 75%', onEnter: () => tl.play() }
        : { trigger: this.cells, start: 'top 85%', end: 'top 25%', scrub: true, animation: tl }
    );
  }

  renderCount() {
    const c = this.count.cards;
    const total = Math.round(this.live.reduce((sum, item, i) => sum + item.value * gsap.utils.clamp(0, 1, c - i), 0));
    const logins = Math.round(c);
    if (total !== this.shown.total) {
      this.totalEl.textContent = total.toLocaleString('en-US');
      this.shown.total = total;
    }
    if (logins !== this.shown.logins) {
      this.loginsEl.textContent = logins;
      this.loginForms.forEach((el) => (el.hidden = (el.dataset.form === 'one') !== (logins === 1)));
      this.shown.logins = logins;
    }
    if (this.active && !this.cardsShown()) this.hide();
  }

  cardsShown() {
    return !this.cardsTl || this.cardsTl.time() >= this.cardsReady;
  }

  initRotation() {
    this.pools = this.cards.map((el) => JSON.parse(el.dataset.brands));
    this.brandIndex = this.cards.map(() => 0);
    this.rotateAt = 0;
    this.rotateObserver = new IntersectionObserver(
      ([e]) => {
        this.rotating = e.isIntersecting;
        if (this.rotating) this.scheduleRotate(ROTATE_DELAY);
        else this.rotateCall?.kill();
      },
      { rootMargin: '10%' }
    );
    this.rotateObserver.observe(this.cells);
  }

  scheduleRotate(delay) {
    this.rotateCall?.kill();
    if (this.rotating) this.rotateCall = gsap.delayedCall(delay, () => this.rotate());
  }

  rotate() {
    if (!this.cardsShown()) {
      this.scheduleRotate(0.6);
      return;
    }
    let idx = this.rotateAt % this.cards.length;
    if (this.cards[idx].dataset.app === this.active) idx = (idx + 1) % this.cards.length;
    this.rotateAt = idx + 1;

    const pool = this.pools[idx];
    const nextIdx = (this.brandIndex[idx] + 1) % pool.length;
    const [name, price] = pool[nextIdx];
    const card = this.cards[idx];
    this.brandIndex[idx] = nextIdx;

    this.swapText(card.querySelector('.stack_app-name'), name);
    this.swapText(card.querySelector('.stack_app-price'), `$${price.toLocaleString('en-US')}/yr`);
    gsap.to(this.live[idx], {
      value: 'upNext' in card.dataset ? 0 : price,
      duration: 0.45,
      ease: 'power2.inOut',
      onUpdate: () => this.renderCount(),
    });
    this.scheduleRotate(ROTATE_DELAY);
  }

  swapText(container, text) {
    const cur = container.firstElementChild;
    if (!cur || container.children.length > 1) return;
    const next = cur.cloneNode();
    next.textContent = text;
    container.append(next);
    gsap.set(next, { position: 'absolute', left: 0, top: 0, yPercent: 110 });
    gsap
      .timeline({
        onComplete: () => {
          cur.remove();
          gsap.set(next, { clearProps: 'position,left,top,transform' });
        },
      })
      .to(cur, { yPercent: -110, autoAlpha: 0, duration: 0.25, ease: 'power2.in' }, 0)
      .to(next, { yPercent: 0, duration: 0.4, ease: 'power3.out' }, 0.08);
  }

  initLinks() {
    this.active = null;
    this.linkEls = [];
    const tl = gsap.timeline({ paused: true, onReverseComplete: () => gsap.set(this.linkEls, { autoAlpha: 0 }) });
    this.instance.querySelectorAll('.stack_link').forEach((el, i) => {
      const note = this.instance.querySelector(`.stack_link-note[data-link="${el.dataset.link}"]`);
      const [line, arrow] = el.querySelectorAll('path');
      const t = i * LINK_STAGGER;
      this.linkEls.push(el, note);
      tl.fromTo(line, { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.6, ease: 'power2.inOut' }, t);
      tl.fromTo(arrow, { autoAlpha: 0, drawSVG: '0%' }, { autoAlpha: 1, drawSVG: '100%', duration: 0.2, ease: 'power1.out' }, t + 0.6);
      tl.fromTo(note, { clipPath: CLIP_START }, { clipPath: CLIP_END, duration: 0.55, ease: 'power2.inOut' }, t + 0.2);
    });
    this.linksTl = tl;
    this.onEnter = (e) => this.show(e.currentTarget.dataset.app);
    this.onLeave = () => {
      this.hideCall?.kill();
      this.hideCall = gsap.delayedCall(0.12, () => this.hide());
    };
    this.onTap = (e) => (this.active ? this.hide() : this.show(e.currentTarget.dataset.app));

    for (const card of this.cards) {
      if (this.hover) {
        card.addEventListener('mouseenter', this.onEnter);
        card.addEventListener('mouseleave', this.onLeave);
      } else {
        card.addEventListener('click', this.onTap);
      }
    }
  }

  show(app) {
    this.hideCall?.kill();
    if (!this.wide.matches) return;
    this.cards.forEach((c) => c.classList.toggle('is-active', c.dataset.app === app));
    const wasActive = !!this.active;
    this.active = app;
    if (!wasActive) {
      gsap.set(this.linkEls, { autoAlpha: 1 });
      this.linksTl.timeScale(1).play();
    }
  }

  hide() {
    if (!this.active) return;
    this.active = null;
    this.linksTl.timeScale(2.5).reverse();
    this.cards.forEach((c) => c.classList.remove('is-active'));
  }

  initLoop() {
    this.loop = this.instance.querySelector('.stack_loop');
    this.ring = this.loop.querySelector('.stack_ring');
    this.nodes = [...this.loop.querySelectorAll('.stack_node')];
    this.pills = this.nodes.map((n) => n.firstElementChild);
    const mark = this.loop.querySelector('.stack_mark');
    const hubPill = this.loop.querySelector('.stack_hub .stack_pill');
    this.measureNodes();

    const tl = gsap.timeline({ paused: true, onComplete: () => this.startOrbit() });
    tl.fromTo(this.ring, { autoAlpha: 0, scale: 0.15, rotate: -120 }, { autoAlpha: 1, scale: 1, rotate: 0, duration: 1.6, ease: 'expo.out' }, 0);
    for (const side of this.instance.querySelectorAll('.stack_side')) {
      const [a, b] = side.querySelectorAll('.stack_line-in');
      tl.fromTo(a, { yPercent: 115 }, { yPercent: 0, duration: 1.2, ease: 'expo.out' }, 0.1);
      tl.fromTo(b, { yPercent: -115 }, { yPercent: 0, duration: 1.2, ease: 'expo.out' }, 0.1);
    }
    gsap.set(mark, { autoAlpha: 0 });
    tl.call(() => this.drawMark(mark), null, 0.25);
    tl.fromTo(hubPill, { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: 'back.out(2)' }, 0.5);
    this.nodes.forEach((node, i) => {
      tl.fromTo(this.pills[i], { autoAlpha: 0, scale: 0.4, x: -node.bx, y: -node.by }, { autoAlpha: 1, scale: 1, x: 0, y: 0, duration: 0.7, ease: 'back.out(1.4)' }, 0.75 + i * 0.09);
    });

    this.loopTl = tl;
    const play = () => tl.play();
    this.loopScroll = ScrollTrigger.create({ trigger: this.loop, start: 'top 75%', onEnter: play, onLeave: play });
  }

  drawMark(mark) {
    this.markReady?.then((anim) => {
      if (anim && !this.destroyed) {
        gsap.set(mark, { autoAlpha: 1 });
        anim.playSegments([anim.firstFrame, anim.firstFrame + LOGO_FRAMES], true);
      }
    });
  }

  measureNodes() {
    for (const n of this.nodes ?? []) {
      const cs = getComputedStyle(n);
      n.bx = parseFloat(cs.left);
      n.by = parseFloat(cs.top);
    }
  }

  startOrbit() {
    this.loopScroll?.kill();
    if (this.orbit) return;
    this.angle = { value: 0 };
    this.setRing = gsap.quickSetter(this.ring, 'rotate', 'deg');
    this.setters = this.pills.map((p) => [gsap.quickSetter(p, 'x', 'px'), gsap.quickSetter(p, 'y', 'px')]);
    this.orbit = gsap.timeline({ repeat: -1 });
    for (let i = 1; i <= 6; i++) {
      this.orbit.to(this.angle, { value: i * 60, duration: ORBIT_DURATION, ease: 'power3.inOut', onUpdate: () => this.renderOrbit() }, `+=${ORBIT_PAUSE}`);
    }
    this.orbitObserver = new IntersectionObserver(
      ([e]) => (e.isIntersecting ? this.orbit.resume() : this.orbit.pause()),
      { rootMargin: '10%' }
    );
    this.orbitObserver.observe(this.ring);
  }

  renderOrbit() {
    const rad = (this.angle.value * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    this.setRing(this.angle.value);
    this.nodes.forEach((n, i) => {
      const [sx, sy] = this.setters[i];
      sx(n.bx * cos - n.by * sin - n.bx);
      sy(n.bx * sin + n.by * cos - n.by);
    });
  }

  initOffer() {
    const badge = this.instance.querySelector('.stack_badge');
    const stem = this.instance.querySelector('.stack_stem');
    const dot = this.instance.querySelector('.stack_stem-dot');
    const card = this.instance.querySelector('.stack_app--loopsii');
    const priceEl = card.querySelector('[data-loopsii-price]');
    const target = Number(priceEl.textContent.replace(/\D/g, ''));

    gsap.set([badge, card], { autoAlpha: 0 });
    gsap.set(stem, { scaleY: 0 });
    gsap.set(dot, { scale: 0 });

    this.offerScroll = ScrollTrigger.create({
      trigger: card,
      start: 'top 90%',
      once: true,
      onEnter: () => {
        const counter = { value: Math.round(this.live.reduce((s, item) => s + item.value, 0)) };
        this.offerTl = gsap
          .timeline()
          .fromTo(badge, { autoAlpha: 0, scale: 0.4, rotate: -30 }, { autoAlpha: 1, scale: 1, rotate: 0, duration: 0.7, ease: 'back.out(1.7)' }, 0)
          .fromTo(stem, { scaleY: 0 }, { scaleY: 1, duration: 0.4, ease: 'power2.out' }, 0.4)
          .fromTo(dot, { scale: 0 }, { scale: 1, duration: 0.35, ease: 'back.out(2.5)' }, 0.7)
          .fromTo(card, { autoAlpha: 0, scale: 0.55, rotate: 4 }, { autoAlpha: 1, scale: 1, rotate: 0, duration: 0.7, ease: 'back.out(1.6)' }, 0.8)
          .to(counter, { value: target, duration: 1.1, ease: 'power2.inOut', onUpdate: () => (priceEl.textContent = Math.round(counter.value).toLocaleString('en-US')) }, 1.1);
      },
    });
  }

  resize() {
    if (this.destroyed) return;
    this.measureNodes();
    if (this.orbit) this.renderOrbit();
    if (this.linesTl) this.initLines();
    if (this.headTl) {
      const done = this.headTl.progress() === 1;
      this.killHead();
      this.initHead();
      if (done) {
        this.headScroll.kill();
        this.headTl.progress(1);
      }
    }
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.hideCall?.kill();
    this.rotateCall?.kill();
    this.rotateObserver?.disconnect();
    this.orbitObserver?.disconnect();
    if (this.live) gsap.killTweensOf(this.live);
    this.linksTl?.kill();
    this.cards?.forEach((c) => {
      c.removeEventListener('mouseenter', this.onEnter);
      c.removeEventListener('mouseleave', this.onLeave);
      c.removeEventListener('click', this.onTap);
    });
    this.killHead();
    this.killLines();
    this.cardsScroll?.kill();
    this.cardsTl?.kill();
    this.loopScroll?.kill();
    this.loopTl?.kill();
    this.orbit?.kill();
    this.offerScroll?.kill();
    this.offerTl?.kill();
    this.markReady?.then((a) => a?.destroy());
  }
}
