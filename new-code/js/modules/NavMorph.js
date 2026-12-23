import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const COMPACT_START = 150;

export default class NavMorph {
  constructor(instance, app) {
    this.instance = instance;
    this.app = app;
    this.destroyed = false;
    this.isOpen = false;
    this.nav = this.instance.closest('.nav');
    this.bar = this.instance.querySelector('.nav_bar');
    this.panel = this.instance.querySelector('.nav_panel');
    this.panelOutro = this.panel.querySelector('.nav_outro');
    this.lines = this.panel.querySelectorAll('.nav_line');
    this.linesX = this.panel.querySelectorAll('.nav_line-x');
    this.linesY = this.panel.querySelectorAll('.nav_line-y');
    this.dots = this.panel.querySelectorAll('.nav_dot');
    this.legal = this.nav.querySelector('.nav_legal');
    this.reveals = this.instance.querySelectorAll('[data-overlay-reveal]');
    this.trigger = document.querySelector('[data-footer-trigger]');
    this.opener = document.querySelector('[data-footer-open]');
    this.dimensions = { closed: 0, open: 0, openW: 0, barH: 0, shift: 0, legalShift: 0, viewH: 0 };

    this.onKey = (e) => {
      if (e.key === 'Escape' && this.isOpen) this.close();
    };
    this.onWindowResize = () => {
      this.resizeFrame ||= requestAnimationFrame(() => {
        this.resizeFrame = null;
        if (window.innerHeight !== this.dimensions.viewH) this.remeasure();
      });
    };

    document.addEventListener('keydown', this.onKey);
    window.addEventListener('resize', this.onWindowResize);

    if (this.trigger) {
      this.scrollTrigger = ScrollTrigger.create({
        trigger: this.opener || this.trigger,
        start: this.opener?.dataset.footerOpen || 'top 55%',
        onEnter: () => {
          if (this.app.loaded || !this.app.loader) this.open();
        },
        onLeaveBack: () => this.close(),
      });
    }

    this.compactTrigger = ScrollTrigger.create({
      start: COMPACT_START,
      end: 'max',
      onUpdate: (st) => this.setCompact(st.progress > 0),
      onRefresh: (st) => this.setCompact(st.progress > 0),
    });

    this.fit();
    this.app.on('resize', () => this.resize());
    this.app.on('destroy', () => this.destroy());
  }

  setCompact(v) {
    if (this.compact === v) return;
    this.compact = v;
    this.instance.classList.toggle('is-compact', v);
    this.fitButton();
  }

  fit() {
    this.fitButton();
    const links = this.bar.querySelector('.nav_links');
    const row = links?.parentElement;
    this.compactFit = 0;
    if (links?.offsetWidth) {
      const cs = getComputedStyle(row);
      const side = Math.max(
        parseFloat(cs.paddingLeft) + row.firstElementChild.offsetWidth,
        parseFloat(cs.paddingRight) + row.lastElementChild.offsetWidth
      );
      this.compactFit = links.offsetWidth + 2 * (side + (parseFloat(getComputedStyle(links).columnGap) || 0));
    }
    this.instance.style.setProperty('--compact-fit', `${this.compactFit}px`);
  }

  fitButton() {
    const row = this.bar.firstElementChild;
    const cta = row?.lastElementChild;
    const text = cta?.querySelector('.btn_text');
    if (!text) return;
    this.instance.classList.remove('is-cta-fit');
    const cs = getComputedStyle(row);
    const avail = row.clientWidth - parseFloat(cs.paddingRight) - 2 * parseFloat(cs.paddingLeft) - row.firstElementChild.offsetWidth;
    const overflow = cta.offsetWidth - avail;
    if (overflow <= 0 || !text.offsetWidth) return;
    const fs = parseFloat(getComputedStyle(text).fontSize);
    this.instance.style.setProperty('--nav-cta-size', `${fs * Math.max(0.6, 1 - overflow / text.offsetWidth)}px`);
    this.instance.classList.add('is-cta-fit');
  }

  restWidth() {
    const w = this.nav.clientWidth;
    return this.compact ? Math.min(Math.max(this.legal.offsetWidth, this.compactFit), w) : w;
  }

  setPanel() {
    if (this.panelOutro) this.panelOutro.hidden = false;
    const scope = this.panelOutro || this.instance;
    this.reveals = scope.querySelectorAll('[data-overlay-reveal]');
    scope.querySelectorAll('.btn').forEach((btn) => btn.dispatchEvent(new Event('button:rebuild')));
  }

  measure() {
    const style = this.instance.style;
    const barStyle = this.bar.style;
    const prev = { height: style.height, width: style.width, bar: barStyle.height };
    const wasActive = this.instance.classList.contains('is-active');

    this.instance.classList.remove('is-active');
    style.height = '';
    barStyle.height = '';
    this.dimensions.closed = this.instance.offsetHeight;
    this.dimensions.barH = this.bar.offsetHeight;
    this.dimensions.openW = this.legal.offsetWidth;

    this.instance.classList.add('is-active');
    style.height = 'auto';
    style.width = `${this.dimensions.openW}px`;
    barStyle.height = '0px';
    this.dimensions.open = this.instance.offsetHeight;

    style.height = prev.height;
    style.width = prev.width;
    barStyle.height = prev.bar;
    this.instance.classList.toggle('is-active', wasActive);

    const totalH = this.dimensions.open + 1 + this.legal.offsetHeight;
    const navTop = this.nav.getBoundingClientRect().top;
    this.dimensions.viewH = window.innerHeight;
    const centerTop = (window.innerHeight - totalH) / 2;
    this.dimensions.shift = centerTop - navTop;
    this.dimensions.legalShift = centerTop + this.dimensions.open + 1 - navTop;
  }

  open() {
    if (this.isOpen || this.destroyed) return;
    const wasActive = this.instance.classList.contains('is-active');
    if (!wasActive) this.setPanel();
    this.measure();
    this.isOpen = true;

    gsap.set(this.instance, { height: this.instance.offsetHeight, width: this.instance.offsetWidth });
    this.instance.classList.add('is-open', 'is-active');
    this.panel.setAttribute('aria-hidden', 'false');

    if (!wasActive) {
      gsap.set(this.reveals, { autoAlpha: 0, yPercent: 24 });
      gsap.set(this.legal, { autoAlpha: 0, y: this.dimensions.legalShift + 24 });
      gsap.set(this.linesY, { scaleY: 0 });
      gsap.set(this.linesX, { scaleX: 0 });
      gsap.set(this.dots, { scale: 0 });
    }

    this.tl?.kill();
    this.tl = gsap.timeline();
    this.tl.to(this.bar, { autoAlpha: 0, duration: 0.2, ease: 'power2.out' }, 0);
    this.tl.to(
      this.instance,
      { height: this.dimensions.open, width: this.dimensions.openW, y: this.dimensions.shift, duration: 0.9, ease: 'power3.inOut' },
      0.05
    );
    this.tl.to(this.bar, { height: 0, duration: 0.9, ease: 'power3.inOut' }, 0.05);
    this.tl.to(this.reveals, { autoAlpha: 1, yPercent: 0, duration: 0.7, ease: 'expo.out', stagger: 0.04 }, 0.45);
    this.tl.to(this.linesY, { scaleY: 1, autoAlpha: 1, duration: 0.8, ease: 'power3.inOut' }, 0);
    this.tl.to(this.linesX, { scaleX: 1, autoAlpha: 1, duration: 0.6, ease: 'power3.inOut', stagger: 0.15 }, 0.15);
    this.tl.to(
      this.dots,
      { scale: 1, autoAlpha: 1, duration: 0.4, ease: 'back.out(3)', stagger: (i) => Math.floor(i / 2) * 0.15 },
      0.62
    );
    this.tl.to(this.legal, { autoAlpha: 1, y: this.dimensions.legalShift, duration: 0.6, ease: 'expo.out' }, 0.8);
  }

  close() {
    if (!this.isOpen || this.destroyed) return;
    this.isOpen = false;
    this.instance.classList.remove('is-open');
    this.tl?.kill();
    this.tl = gsap.timeline({
      onComplete: () => {
        this.instance.classList.remove('is-active');
        this.panel.setAttribute('aria-hidden', 'true');
        gsap.set(this.instance, { clearProps: 'height,width,y' });
        gsap.set(this.bar, { clearProps: 'height,opacity,visibility' });
        gsap.set(this.legal, { clearProps: 'y,opacity,visibility' });
        gsap.set([...this.lines, ...this.dots], { clearProps: 'all' });
      },
    });
    this.tl.to([this.legal, ...this.lines, ...this.dots], { autoAlpha: 0, duration: 0.2, ease: 'power2.in' }, 0);
    this.tl.to(this.reveals, { autoAlpha: 0, yPercent: 10, duration: 0.25, ease: 'power2.in', stagger: { each: 0.01, from: 'end' } }, 0);
    this.tl.to(
      this.instance,
      { height: this.dimensions.closed, width: this.restWidth(), y: 0, duration: 0.6, ease: 'power3.inOut' },
      0.1
    );
    this.tl.to(this.bar, { height: this.dimensions.barH, duration: 0.6, ease: 'power3.inOut' }, 0.1);
    this.tl.to(this.bar, { autoAlpha: 1, duration: 0.25, ease: 'power2.out' }, 0.5);
  }

  remeasure() {
    if (!this.isOpen) return;
    this.measure();
    gsap.to(this.instance, {
      height: this.dimensions.open,
      width: this.dimensions.openW,
      y: this.dimensions.shift,
      duration: 0.5,
      ease: 'expo.inOut',
      overwrite: 'auto',
    });
    gsap.to(this.legal, { y: this.dimensions.legalShift, duration: 0.5, ease: 'expo.inOut', overwrite: 'auto' });
  }

  resize() {
    if (this.destroyed) return;
    this.fit();
    if (this.isOpen) {
      this.measure();
      gsap.set(this.instance, { height: this.dimensions.open, width: this.dimensions.openW, y: this.dimensions.shift });
      gsap.set(this.legal, { y: this.dimensions.legalShift });
    }
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.tl?.kill();
    this.scrollTrigger?.kill();
    this.compactTrigger?.kill();
    document.removeEventListener('keydown', this.onKey);
    window.removeEventListener('resize', this.onWindowResize);
    cancelAnimationFrame(this.resizeFrame);
  }
}
