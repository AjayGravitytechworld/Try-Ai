import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { isTouchDevice } from '../core/Sizes.js';
import { bindGridBand } from './gridBand.js';

gsap.registerPlugin(ScrollTrigger);

const SNAP_CFG = { idle: 350, pass: 0.3, time: 1 };
const TOUCH_EVENTS = ['touchstart', 'touchend', 'touchcancel'];

export class ScrollSnapper {
  constructor(app, getStops) {
    this.app = app;
    this.stops = getStops;
    this.reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isTouchDevice()) {
      this.onTouch = (e) => {
        this.touching = e.type === 'touchstart';
        if (!this.touching) this.arm();
      };
      TOUCH_EVENTS.forEach((ev) => window.addEventListener(ev, this.onTouch, { passive: true }));
    }
  }

  watch(active) {
    this.off?.();
    this.off = null;
    clearTimeout(this.timer);
    const lenis = this.app.scroll?.lenis;
    if (!active || this.reduce || !lenis) return;
    let last = lenis.targetScroll;
    this.dir = lenis.direction || 1;
    const onScroll = () => {
      if (lenis.targetScroll !== last) {
        this.dir = Math.sign(lenis.targetScroll - last);
        last = lenis.targetScroll;
        this.arm();
      }
    };
    lenis.on('scroll', onScroll);
    this.off = () => lenis.off('scroll', onScroll);
    this.arm();
  }

  arm() {
    if (!this.off) return;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.snap(), SNAP_CFG.idle);
  }

  snap() {
    const lenis = this.app.scroll?.lenis;
    if (this.touching || !lenis || lenis.isStopped || lenis.isLocked) return;
    const stops = this.stops();
    const y = lenis.targetScroll;
    const idx = stops.findIndex((s) => s > y);
    if (idx < 1) return;
    const a = stops[idx - 1];
    const b = stops[idx];
    const span = b - a;
    const frac = (y - a) / span;
    const target = (this.dir > 0 ? frac > SNAP_CFG.pass : 1 - frac <= SNAP_CFG.pass) ? b : a;
    const dist = Math.abs(target - y);
    if (dist > 1) {
      lenis.scrollTo(target, {
        duration: gsap.utils.clamp(0.5, SNAP_CFG.time, (dist / span) * 2),
        easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
      });
    }
  }

  destroy() {
    this.watch(false);
    if (this.onTouch) TOUCH_EVENTS.forEach((ev) => window.removeEventListener(ev, this.onTouch));
  }
}

const GLOW_CFG = { full: 2, rise: 12, fall: 3, reach: 0.6, tint: 6 };
const INTRO_MARGIN = 20;

export default class Roadmap {
  constructor(main, app) {
    this.main = main;
    this.app = app;
    this.instance = this.main.querySelector('.roadmap');
    if (!this.instance) return;

    this.gridTrigger = bindGridBand(
      this.app,
      this.main.querySelector('.pricing') || this.instance,
      this.main.querySelector('.waitlist') || this.instance,
      () => this.pinned(),
      this.instance
    );

    this.wheel = this.instance.querySelector('.roadmap_wheel');
    this.cards = [...this.instance.querySelectorAll('.roadmap_card')];
    if (!this.wheel || this.cards.length < 2) return;

    this.touch = isTouchDevice();
    this.pin = this.instance.querySelector('.roadmap_pin');
    this.intro = this.instance.querySelector('.roadmap_intro');
    this.rings = [...this.instance.querySelectorAll('.roadmap_ring')];
    this.glow = 0;
    this.tick = (_t, deltaTime) => this.spin(Math.min(deltaTime, 100) / 1000);
    this.destroyed = false;
    this.snap = new ScrollSnapper(this.app, () => this.cards.map((_, i) => this.positionOf(i)));
    if (this.touch) this.pin.classList.add('grid-lines');

    this.build();
    this.app.on('resize', () => this.build());
    this.app.on('destroy', () => this.destroy());
  }

  build() {
    this.cleanup();
    const lastIdx = this.cards.length - 1;
    this.stage = this.wheel.parentElement;
    const step = parseFloat(getComputedStyle(this.stage).getPropertyValue('--step'));
    const cardH = Math.max(...this.cards.map((c) => c.offsetHeight));
    const sp = parseFloat(getComputedStyle(document.body).fontSize) / 16;

    this.stage.style.setProperty('--card-h', `${cardH}px`);
    this.stage.style.setProperty('--gap', this.intro ? getComputedStyle(this.intro).marginBottom : '0px');

    const detached = this.intro && !this.fits(cardH, INTRO_MARGIN * sp);
    if (detached) {
      this.instance.prepend(this.intro);
      this.stage.style.setProperty('--gap', '0px');
    }

    const introH = detached ? this.intro.offsetHeight + parseFloat(getComputedStyle(this.intro).marginBottom) : 0;
    const pinH = this.pin.offsetHeight;
    const restH = this.instance.offsetHeight - pinH;

    if (this.touch) this.instance.style.height = `${pinH + Math.round((restH + introH) / 34) * 34}px`;
    else if (detached) this.instance.style.height = `${introH + pinH + restH}px`;

    this.instance.style.setProperty('--hang', `${this.hang(step)}px`);
    this.ring = this.rings.find((r) => getComputedStyle(r).display !== 'none');
    this.gradient = this.ring?.querySelector('linearGradient');
    this.center = (this.ring?.viewBox.baseVal.width || 0) / 2;
    this.radius = this.ring?.querySelector('circle')?.r.baseVal.value || 0;
    this.half = parseFloat(getComputedStyle(this.stage).getPropertyValue('--card')) / 2;
    this.tones = this.cards.map((c) =>
      getComputedStyle(c.firstElementChild)
        .backgroundColor.match(/[\d.]+/g)
        .slice(0, 3)
        .map(Number)
    );

    this.tl = gsap.timeline().to(this.stage, { '--wheel': -step * lastIdx, duration: 1, ease: 'none' });
    this.trigger = ScrollTrigger.create({
      trigger: this.pin,
      start: 'top top',
      endTrigger: this.instance,
      end: 'bottom bottom',
      scrub: !this.touch || 0.1,
      animation: this.tl,
      onToggle: (st) => {
        this.snap.watch(st.isActive);
        this.spinning = st.isActive;
        if (st.isActive && !this.tickerBound) {
          gsap.ticker.add(this.tick);
          this.tickerBound = true;
        }
      },
    });
  }

  spin(dt) {
    if (!this.tl || !this.ring || !dt) return;
    const lastIdx = this.cards.length - 1;
    const pos = this.tl.progress() * lastIdx;
    if (this.k === undefined) this.tone = [...this.tones[Math.round(pos)]];
    const vel = this.k === undefined ? 0 : (pos - this.k) / dt;
    this.k = pos;

    const targetGlow = Math.min(1, Math.abs(vel) / GLOW_CFG.full);
    this.glow += (targetGlow - this.glow) * (1 - Math.exp(-(targetGlow > this.glow ? GLOW_CFG.rise : GLOW_CFG.fall) * dt));
    const dirIdx = vel > 0 ? Math.ceil(pos - 0.02) : Math.floor(pos + 0.02);
    if (Math.abs(vel) > 0.05) this.aim = gsap.utils.clamp(0, lastIdx, dirIdx);

    const targetTone = this.tones[this.aim ?? Math.round(pos)];
    const k = 1 - Math.exp(-GLOW_CFG.tint * dt);
    this.tone.forEach((v, i) => (this.tone[i] = v + (targetTone[i] - v) * k));

    if (!targetGlow && this.glow < 0.002) {
      this.glow = 0;
      if (!this.spinning) this.rest();
    }
    this.light();
  }

  light() {
    const lit = this.glow.toFixed(3);
    if (lit !== this.lit) {
      this.lit = lit;
      this.ring.style.setProperty('--lit', lit);
      const span = this.half + this.glow * GLOW_CFG.reach * this.radius;
      this.gradient?.setAttribute('x1', this.center - span);
      this.gradient?.setAttribute('x2', this.center + span);
    }
    const tint = `rgb(${this.tone.map(Math.round).join(' ')})`;
    if (tint !== this.tint) {
      this.tint = tint;
      this.ring.style.setProperty('--lit-color', tint);
    }
  }

  rest() {
    if (this.tickerBound) {
      gsap.ticker.remove(this.tick);
      this.tickerBound = false;
    }
    this.k = undefined;
    this.aim = undefined;
  }

  fits(cardH, margin) {
    return this.stage.offsetTop + this.wheel.offsetTop + cardH <= this.pin.clientHeight - margin;
  }

  hang(step) {
    const stageW = this.stage.offsetWidth;
    const { offsetLeft: wl, offsetTop: wt, offsetWidth: ww } = this.wheel;
    const [ox, oy] = getComputedStyle(this.wheel).transformOrigin.split(' ').map(parseFloat);
    const cx = wl + ox;
    const cy = wt + oy;
    const rad = (-step * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const bottom = wt + this.cards.at(-2).offsetHeight;
    const pts = [
      [wl, wt],
      [wl + ww, wt],
      [wl + ww, bottom],
      [wl, bottom],
    ].map(([px, py]) => [cx + (px - cx) * cos - (py - cy) * sin, cy + (px - cx) * sin + (py - cy) * cos]);

    let maxY = 0;
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length];
      const dx = q[0] - p[0];
      let t0 = 0;
      let t1 = 1;
      if (dx) {
        const a = -p[0] / dx;
        const b = (stageW - p[0]) / dx;
        t0 = Math.max(0, Math.min(a, b));
        t1 = Math.min(1, Math.max(a, b));
      } else if (p[0] < 0 || p[0] > stageW) return;
      if (t0 <= t1) maxY = Math.max(maxY, p[1] + (q[1] - p[1]) * t0, p[1] + (q[1] - p[1]) * t1);
    });
    return Math.max(0, Math.ceil(maxY - this.stage.offsetHeight));
  }

  pinned() {
    if (!this.trigger) return 0;
    const y = this.app.scroll?.lenis?.animatedScroll ?? window.scrollY;
    return gsap.utils.clamp(0, this.trigger.end - this.trigger.start, y - this.trigger.start);
  }

  positionOf(idx) {
    const { start, end } = this.trigger;
    return start + ((end - start) * idx) / (this.cards.length - 1);
  }

  cleanup() {
    this.snap.watch(false);
    this.trigger?.kill();
    this.tl?.kill();
    this.trigger = null;
    this.tl = null;
    this.rest();
    this.spinning = false;
    this.glow = 0;
    this.lit = null;
    this.tint = null;
    this.ring?.style.removeProperty('--lit');
    this.ring?.style.removeProperty('--lit-color');
    this.stage?.style.removeProperty('--wheel');
    if (this.intro && this.intro.parentElement !== this.pin) this.pin.prepend(this.intro);
    this.instance.style.removeProperty('height');
    this.instance.style.removeProperty('--hang');
    this.stage?.style.removeProperty('--card-h');
    this.stage?.style.removeProperty('--gap');
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.gridTrigger?.kill();
    this.cleanup();
    this.snap.destroy();
  }
}
