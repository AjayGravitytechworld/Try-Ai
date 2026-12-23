import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';

gsap.registerPlugin(SplitText, MorphSVGPlugin);

const damp = (a, b, lambda, dt) => {
  const f = 1 - Math.exp(-lambda * dt);
  return a + (b - a) * f;
};

const wrapDelta = (val, span) => {
  let d = val % span;
  if (Math.abs(d) > span / 2) d = d > 0 ? d - span : d + span;
  return d;
};

class InfiniteSlider {
  constructor(wrapper, opts = {}) {
    this.config = {
      infinite: true,
      snap: true,
      dragSensitivity: 0.005,
      lerpFactor: 0.3,
      snapStrength: 0.1,
      speedDecay: 0.85,
      ...opts,
    };
    this.wrapper = wrapper;
    this.items = [...wrapper.children];
    this.current = 0;
    this.target = 0;
    this.speed = 0;
    this.currentSlide = 0;
    this.prevSlide = 0;
    this.isDragging = false;
    this.isTouching = false;
    this.lastTime = performance.now();
    this.deltaTime = 0.016;
    this.active = true;
    this.parallaxValues = this.items.map(() => 0);

    this.wrapper.style.cursor = 'grab';
    this.measure();
    this.bind();
  }

  measure() {
    const widths = this.items.map((el) => el.getBoundingClientRect().width);
    this.viewport = { itemWidth: widths[0] ?? 0, wrapperWidth: this.wrapper.clientWidth };
    queueMicrotask(() => this.config.onResize?.(this));
  }

  bind() {
    this.onMouseDown = (e) => this.startDrag(e.clientX);
    this.onMouseMove = (e) => this.moveDrag(e.clientX);
    this.onMouseUp = () => this.endDrag();
    this.onTouchStart = (e) => {
      const t = e.touches[0];
      this.touchStartX = t.clientX;
      this.touchStartY = t.clientY;
      this.scrollDir = undefined;
      this.isTouching = true;
      this.startDrag(t.clientX);
    };
    this.onTouchMove = (e) => {
      if (!this.isTouching) return;
      const t = e.touches[0];
      const dx = Math.abs(t.clientX - this.touchStartX);
      const dy = Math.abs(t.clientY - this.touchStartY);
      if (!this.scrollDir && (dx > 5 || dy > 5)) this.scrollDir = dx > dy ? 'horizontal' : 'vertical';
      if (this.scrollDir === 'horizontal') {
        e.preventDefault();
        this.moveDrag(t.clientX);
      }
    };
    this.onTouchEnd = () => {
      this.isTouching = false;
      this.scrollDir = undefined;
      this.endDrag();
    };
    this.onWheel = (e) => {
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : 0;
      if (Math.abs(delta) > 2) {
        e.preventDefault();
        this.target -= delta * 0.003;
      }
    };

    this.wrapper.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('mouseup', this.onMouseUp);
    this.wrapper.addEventListener('touchstart', this.onTouchStart, { passive: true });
    window.addEventListener('touchmove', this.onTouchMove, { passive: false });
    window.addEventListener('touchend', this.onTouchEnd);
    this.wrapper.addEventListener('wheel', this.onWheel, { passive: false });

    this.ro = new ResizeObserver(() => {
      clearTimeout(this.resizeTimer);
      this.resizeTimer = setTimeout(() => this.measure(), 10);
    });
    this.ro.observe(this.wrapper);
  }

  startDrag(x) {
    this.isDragging = true;
    this.dragStart = x;
    this.dragStartTarget = this.target;
    this.wrapper.style.cursor = 'grabbing';
  }

  moveDrag(x) {
    if (!this.isDragging) return;
    const delta = (x - this.dragStart) * this.config.dragSensitivity;
    this.target = this.dragStartTarget + delta;
  }

  endDrag() {
    if (!this.isDragging) return;
    this.isDragging = false;
    this.wrapper.style.cursor = 'grab';
    if (this.config.snap) this.target = Math.round(this.target);
  }

  init() {
    this.active = true;
    this.lastTime = performance.now();
  }

  update() {
    const now = performance.now();
    this.deltaTime = Math.min((now - this.lastTime) / 1000, 0.1) || 0.016;
    this.lastTime = now;

    if (!this.isDragging && this.config.snap) {
      const nearest = Math.round(this.target);
      this.target += (nearest - this.target) * this.config.snapStrength;
    }

    this.current = damp(this.current, this.target, 1 / this.config.lerpFactor, this.deltaTime);

    const n = this.items.length;
    const idx = ((Math.round(-this.current) % n) + n) % n;
    if (idx !== this.currentSlide) {
      this.prevSlide = this.currentSlide;
      this.currentSlide = idx;
      this.config.onSlideChange?.(this.currentSlide, this.prevSlide);
    }

    const itemW = this.viewport.itemWidth || 1;
    this.parallaxValues = this.items.map((el, i) => {
      const val = this.current + i;
      const wrapped = wrapDelta(val, n);
      const tx = (wrapped - i) * itemW;
      el.style.transform = `translateX(${tx}px)`;
      return wrapped;
    });
  }

  goToNext() {
    this.target = Math.round(this.target - 1);
  }

  goToPrev() {
    this.target = Math.round(this.target + 1);
  }

  destroy() {
    clearTimeout(this.resizeTimer);
    this.ro?.disconnect();
    this.wrapper.removeEventListener('mousedown', this.onMouseDown);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('mouseup', this.onMouseUp);
    this.wrapper.removeEventListener('touchstart', this.onTouchStart);
    window.removeEventListener('touchmove', this.onTouchMove);
    window.removeEventListener('touchend', this.onTouchEnd);
    this.wrapper.removeEventListener('wheel', this.onWheel);
  }
}

const AUTOPLAY_MS = 5000;
const ARROW_DEFAULT = 'M6.82353 2.1L-0.00146866 8.946L1.57353 10.521L8.41953 3.654V9.24H10.5195V0H1.27953V2.1H6.82353Z';
const ARROW_TOP = 'M10.167 0.3537L10.167 0.3467L10.174 0.3467L10.174 0.3537L10.167 0.3537Z';
const ARROW_BOTTOM = 'M1.0195 9.4854L1.0244 9.4805L1.0293 9.4854L1.0244 9.4903L1.0195 9.4854Z';

export default class Testimonials {
  constructor(main, app) {
    this.main = main;
    this.app = app;
    this.instance = this.main.querySelector('.testimonials');
    if (!this.instance) return;

    this.stage = this.instance.querySelector('.testimonials_stage');
    this.track = this.instance.querySelector('.testimonials_track');
    this.strip = this.instance.querySelector('.testimonials_strip');
    this.status = this.instance.querySelector('[data-status]');
    this.slides = [...this.track.children].map((el) => ({
      element: el,
      wire: el.querySelector('.testimonials_layer--wire'),
      paper: el.querySelector('.testimonials_layer--paper'),
      img: el.querySelector('.testimonials_img'),
      texts: [...el.querySelectorAll('.testimonials_layer--paper :is(.testimonials_title, .testimonials_quote)')],
      row: el.querySelector('.testimonials_layer--paper .testimonials_row'),
      side: el.querySelector('.testimonials_layer--paper .testimonials_side'),
      foot: el.querySelector('.testimonials_layer--paper .testimonials_plate--foot'),
      feet: [...el.querySelectorAll('.testimonials_plate--foot')],
      outlines: [...el.querySelectorAll('.testimonials_outline path')],
      lines: [],
      clip: '',
      shift: '',
    }));

    this.count = this.slides.length;
    this.total = Number(this.track.dataset.total) || this.count;
    this.index = 0;
    this.sleeping = true;
    this.wait = 0;
    this.hovered = false;
    this.focused = false;
    this.reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.slider = new InfiniteSlider(this.track, {
      infinite: true,
      snap: true,
      lerpFactor: this.reduce ? 0.05 : 0.3,
      onSlideChange: (next, prev) => this.change(next, prev),
      onResize: () => this.measure(),
    });

    this.split();
    this.bind();
    this.hover();
    this.observe();
    if (this.app.loaded) this.prime();
    else this.app.on('loaded', () => this.prime());
    this.app.on('translate', (v) => v && this.split());
    this.app.on('destroy', () => this.destroy());
  }

  prime() {
    if (this.primed) return;
    this.primed = true;
    this.slides.forEach(({ img }) => {
      if (img) {
        img.loading = 'eager';
        img.decode().catch(() => null);
      }
    });
  }

  split() {
    this.splits = this.slides.flatMap((slide, idx) => {
      const grouped = slide.texts.map(() => []);
      return slide.texts.map((el, j) =>
        SplitText.create(el, {
          type: 'lines',
          mask: 'lines',
          aria: 'none',
          autoSplit: true,
          onSplit: (inst) => {
            grouped[j] = inst.lines;
            slide.lines = grouped.flat();
            gsap.set(inst.lines, { yPercent: idx === this.index ? 0 : 110 });
          },
        })
      );
    });
    this.plain = !this.splits.some((s) => s.isSplit);
    this.slides.forEach((slide, idx) => {
      if (this.plain) slide.lines = [];
      gsap.set(slide.texts, this.plain ? { autoAlpha: idx === this.index ? 1 : 0 } : { clearProps: 'opacity,visibility' });
    });
  }

  bind() {
    this.onPrev = () => this.go(() => this.slider.goToPrev());
    this.onNext = () => this.go(() => this.slider.goToNext());
    this.onWake = () => this.wake();
    this.onDown = (e) => {
      this.downX = e.clientX;
      this.wait = 0;
      this.wake();
    };
    this.onClick = (e) => {
      if (Math.abs(e.clientX - this.downX) > 6) return;
      const idx = this.slides.findIndex((s) => s.element.contains(e.target));
      const offset = Math.round(this.slider.parallaxValues?.[idx] ?? 0);
      if (offset) this.go(() => (this.slider.target = Math.round(this.slider.target) - offset));
    };
    this.onKey = (e) => {
      if (e.key === 'ArrowLeft') this.onPrev();
      else if (e.key === 'ArrowRight') this.onNext();
      else return;
      e.preventDefault();
    };
    this.onEnter = () => {
      this.hovered = true;
    };
    this.onLeave = () => {
      this.hovered = false;
      this.wait = 0;
    };
    this.onFocus = () => {
      this.focused = true;
    };
    this.onBlur = (e) => {
      if (!this.instance.contains(e.relatedTarget)) {
        this.focused = false;
        this.wait = 0;
      }
    };

    this.prev = this.instance.querySelector('[data-dir="prev"]');
    this.next = this.instance.querySelector('[data-dir="next"]');
    this.prev.addEventListener('click', this.onPrev);
    this.next.addEventListener('click', this.onNext);
    this.track.addEventListener('pointerdown', this.onDown);
    this.track.addEventListener('click', this.onClick);
    this.track.addEventListener('wheel', this.onWake, { passive: true });
    this.instance.addEventListener('keydown', this.onKey);
    this.stage?.addEventListener('mouseenter', this.onEnter);
    this.stage?.addEventListener('mouseleave', this.onLeave);
    this.instance.addEventListener('focusin', this.onFocus);
    this.instance.addEventListener('focusout', this.onBlur);
  }

  hover() {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    this.hovers = [this.prev, this.next].map((btn) => {
      const bgs = [...btn.querySelectorAll('.btn_bg-solid, .btn_bg-item')];
      const [pathOut, pathIn] = btn.querySelectorAll('.testimonials_glyph path');
      const syncNext = () =>
        bgs.forEach((el, i) => el.style.setProperty('--next', bgs[i + 1]?.style.getPropertyValue('--progress') || 0));
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.inOut', duration: 1 }, onUpdate: syncNext });
      bgs.slice(1).forEach((bg, i) => tl.fromTo(bg, { '--progress': 0 }, { '--progress': 1, duration: 1.5 }, i * 0.04));
      if (pathOut && pathIn) {
        tl.fromTo(pathOut, { morphSVG: ARROW_DEFAULT }, { morphSVG: ARROW_TOP, duration: 1 }, 0);
        tl.fromTo(pathIn, { morphSVG: ARROW_BOTTOM }, { morphSVG: ARROW_DEFAULT, duration: 1 }, 0.3);
      }
      syncNext();
      const enter = () => tl.timeScale(1.25).play();
      const leave = () => tl.timeScale(1.25).reverse();
      btn.addEventListener('mouseenter', enter);
      btn.addEventListener('mouseleave', leave);
      return { button: btn, tl, enter, leave };
    });
  }

  observe() {
    this.tick = (_t, deltaTime) => {
      this.autoplay(deltaTime);
      this.update();
    };
    this.observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          this.prime();
          if (!this.tickerBound) {
            gsap.ticker.add(this.tick);
            this.tickerBound = true;
          }
          this.wait = 0;
          this.wake();
        } else if (this.tickerBound) {
          gsap.ticker.remove(this.tick);
          this.tickerBound = false;
        }
      },
      { rootMargin: '100px 0px' }
    );
    this.observer.observe(this.instance);
  }

  go(fn) {
    this.wait = 0;
    this.wake();
    fn();
  }

  autoplay(deltaMs) {
    if (this.reduce || this.hovered || this.focused || this.slider.isDragging) return;
    this.wait += Math.min(deltaMs || 0, 100);
    if (this.wait >= AUTOPLAY_MS) this.go(() => this.slider.goToNext());
  }

  wake() {
    if (!this.sleeping) return;
    this.sleeping = false;
    this.slider.init();
  }

  update() {
    if (this.sleeping) return;
    this.slider.update();
    this.render();
    const { target, current, isDragging } = this.slider;
    if (!isDragging && Math.abs(target - current) < 1e-4 && Math.abs(target - Math.round(target)) < 1e-4) {
      this.sleeping = true;
    }
  }

  measure() {
    const first = this.slides[0]?.paper;
    if (!first) return;
    this.slot = this.slider.viewport.itemWidth;
    this.card = parseFloat(getComputedStyle(first).width);
    this.lens = this.card / 2 + parseFloat(getComputedStyle(this.stage).paddingTop);
    this.slider.config.dragSensitivity = 1 / this.slot;
    this.slides.forEach((s) => this.shape(s));
    this.render();
  }

  shape({ paper, row, side, foot, feet, outlines }) {
    const num = (el, prop) => parseFloat(getComputedStyle(el)[prop]);
    const w = num(paper, 'width');
    const h = num(paper, 'height');
    const rowH = num(row, 'height');
    const sideW = num(side, 'width');
    const r = num(foot, 'borderBottomLeftRadius');
    const o = 0.5;
    const rad = (r - o).toFixed(2);
    const pt = (x, y) => `${x.toFixed(2)} ${y.toFixed(2)}`;
    const arc = (x, y) => `A${rad} ${rad} 0 0 1 ${pt(x, y)}`;

    const d = [
      `M${pt(sideW + r, o)}`,
      `L${pt(w - r, o)}`,
      arc(w - o, r),
      `L${pt(w - o, rowH - r)}`,
      arc(w - r, rowH - o),
      `L${pt(w - r, rowH + o)}`,
      arc(w - o, rowH + r),
      `L${pt(w - o, h - r)}`,
      arc(w - r, h - o),
      `L${pt(r, h - o)}`,
      arc(o, h - r),
      `L${pt(o, sideW + r)}`,
      arc(r, sideW + o),
      `L${pt(sideW + o, sideW + o)}`,
      `L${pt(sideW + o, r)}`,
      arc(sideW + r, o),
      'Z',
    ].join('');

    feet.forEach((el) => el.style.setProperty('--top', `${rowH}px`));
    outlines.forEach((path) => path.setAttribute('d', d));
  }

  render() {
    const pvals = this.slider.parallaxValues;
    if (!pvals || !this.slot) return;

    this.slides.forEach((slide, i) => {
      const p = pvals[i];
      const left = p * this.slot - this.card / 2;
      const clipL = Math.min(this.card, Math.max(0, -this.lens - left));
      const clipR = Math.min(this.card, Math.max(0, left + this.card - this.lens));
      const hidden = clipL + clipR >= this.card - 0.5;
      const clip = hidden ? 'none' : `inset(0 ${clipR.toFixed(2)}px 0 ${clipL.toFixed(2)}px)`;

      if (clip !== slide.clip) {
        slide.clip = clip;
        slide.paper.style.visibility = hidden ? 'hidden' : 'visible';
        if (!hidden) slide.paper.style.clipPath = clip;
        const fullPaper = !hidden && clipL + clipR === 0;
        slide.wire.style.visibility = fullPaper ? 'hidden' : 'visible';
        slide.wire.style.clipPath =
          hidden || fullPaper
            ? 'none'
            : clipL > 0
            ? `inset(0 ${(this.card - clipL).toFixed(2)}px 0 0)`
            : `inset(0 0 0 ${(this.card - clipR).toFixed(2)}px)`;
      }

      const clamped = Math.max(-1, Math.min(1, p));
      const shift = `translate3d(${(clamped * -12).toFixed(2)}%, 0, 0) scale(${(1 + Math.abs(clamped) * 0.3).toFixed(3)})`;
      if (shift !== slide.shift && slide.img) {
        slide.shift = shift;
        slide.img.style.transform = shift;
      }
    });

    const cur = ((-this.slider.current % this.total) + this.total) % this.total;
    this.strip.style.transform = `translate3d(0, ${(-cur).toFixed(3)}em, 0)`;
  }

  change(next, prev) {
    this.index = next;
    const nextSlide = this.slides[next];
    const prevSlide = this.slides[prev];

    if (this.plain) {
      if (prevSlide && prevSlide !== nextSlide) {
        gsap.to(prevSlide.texts, { autoAlpha: 0, duration: this.reduce ? 0 : 0.3, ease: 'power2.in', overwrite: true });
      }
      gsap.to(nextSlide.texts, {
        autoAlpha: 1,
        duration: this.reduce ? 0 : 0.6,
        ease: 'power2.out',
        stagger: 0.06,
        delay: this.reduce ? 0 : 0.12,
        overwrite: true,
      });
    }

    if (prevSlide) {
      gsap.to(prevSlide.lines, {
        yPercent: -110,
        duration: this.reduce ? 0 : 0.45,
        ease: 'power3.in',
        stagger: 0.02,
        overwrite: true,
        onComplete: () => gsap.set(prevSlide.lines, { yPercent: 110 }),
      });
    }

    gsap.to(nextSlide.lines, {
      yPercent: 0,
      duration: this.reduce ? 0 : 1.1,
      ease: 'expo.out',
      stagger: 0.06,
      delay: this.reduce ? 0 : 0.12,
      overwrite: true,
    });

    this.slides.forEach((s, i) => {
      if (i === next) s.element.removeAttribute('aria-hidden');
      else s.element.setAttribute('aria-hidden', 'true');
    });

    this.status.textContent = `${(next % this.total) + 1} of ${this.total}`;
  }

  destroy() {
    if (this.tickerBound) gsap.ticker.remove(this.tick);
    this.observer?.disconnect();
    this.splits?.forEach((s) => s.revert());
    this.slider?.destroy();
    this.prev?.removeEventListener('click', this.onPrev);
    this.next?.removeEventListener('click', this.onNext);
    this.track?.removeEventListener('pointerdown', this.onDown);
    this.track?.removeEventListener('click', this.onClick);
    this.track?.removeEventListener('wheel', this.onWake);
    this.instance?.removeEventListener('keydown', this.onKey);
    this.stage?.removeEventListener('mouseenter', this.onEnter);
    this.stage?.removeEventListener('mouseleave', this.onLeave);
    this.instance?.removeEventListener('focusin', this.onFocus);
    this.instance?.removeEventListener('focusout', this.onBlur);
    this.hovers?.forEach(({ button, tl, enter, leave }) => {
      tl.kill();
      button.removeEventListener('mouseenter', enter);
      button.removeEventListener('mouseleave', leave);
    });
  }
}
