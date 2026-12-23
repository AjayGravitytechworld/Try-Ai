import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { mountLottie } from './lottieLoader.js';

gsap.registerPlugin(SplitText);

const EASE = 'power3.inOut';
const LOGO_LEFT = '/lotties/logo-left.json';
const LOGO_RIGHT = '/lotties/logo-right.json';
const LOGO_LOOP = '/lotties/logo-loop.json';

const W = 445;
const H = 383;
const LOOP_W = 300;
const SCALE = 0.36;
const LOOP_END = 21;
const REDUCE_FRAME = 20;
const BOX_W = 290;
const BOX_SM = 150;
const MOBILE_MULT = 2;
const LINE_START = 1.4;
const LINE_DUR = 0.9;
const REPEAT_SHIFT = 0.8;

function getSvgCenter(container) {
  const target = container?.querySelector('svg path, svg');
  if (!target) return null;
  const r = target.getBoundingClientRect();
  return r.width ? { cx: r.left + r.width / 2, cy: r.top + r.height / 2, width: r.width } : null;
}

export default class Loader {
  constructor(instance, app) {
    this.instance = instance;
    this.app = app;
    this.sheet = this.instance.querySelector('.loader_sheet');
    this.box = this.instance.querySelector('.loader_box');
    this.frame = this.instance.querySelector('.loader_frame');
    this.dots = [...this.instance.querySelectorAll('.loader_dot')];
    this.linesX = [...this.instance.querySelectorAll('.loader_line-x')];
    this.linesY = [...this.instance.querySelectorAll('.loader_line-y')];
    this.counter = this.instance.querySelector('.loader_counter');
    this.counterValue = this.instance.querySelector('.loader_counter-value');
    this.logo = document.querySelector('.loader_logo');
    this.left = this.logo?.querySelector('.loader_left');
    this.right = document.querySelector('.loader_right');
    this.main = document.querySelector('main');
    this.hero = this.main?.querySelector('.hero_bottom');
    this.reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.rate = 1;
    this.repeat = document.documentElement.classList.contains('is-repeat');
    this.done = false;
    this.animated = !!(this.hero && this.left && this.right) && !this.reduce;
    this.progress = { value: this.animated ? 0 : 100 };
    this.work = { value: 0 };
    this.entered = this.hero && this.left && this.right && !this.repeat ? this.enter() : Promise.resolve();
  }

  count() {
    const val = Math.min(Math.round(this.progress.value), Math.round(this.work.value));
    if (this.counterValue) {
      this.counterValue.textContent = String(val).padStart(3, '0');
    }
  }

  setWork(p) {
    if (this.repeat) return Promise.resolve();
    return new Promise((resolve) => {
      gsap.to(this.work, {
        value: p * 100,
        duration: 0.4,
        ease: 'power1.out',
        overwrite: true,
        onUpdate: () => this.count(),
        onComplete: resolve,
      });
    });
  }

  warm() {
    const lines = this.main?.querySelector('.hero_bottom-lines');
    if (!this.hero || !lines) return Promise.resolve();
    const travels = getComputedStyle(lines).getPropertyValue('--hero-travel').trim() !== '0';
    const mark = this.main.querySelector(travels ? '.intro_mark' : '.hero-el_mark');
    return mark ? mountLottie(mark, { path: LOGO_LOOP, frame: LOOP_END }) : Promise.resolve();
  }

  spacing() {
    return parseFloat(getComputedStyle(document.body).fontSize) / 16;
  }

  place() {
    const rect = this.hero.getBoundingClientRect();
    const mobile = window.matchMedia('(max-width: 479px)').matches;
    const size = Math.min((mobile ? BOX_SM : BOX_W) * this.spacing(), rect.width);

    this.square = {
      left: (window.innerWidth - size) / 2,
      top: (window.innerHeight - size) / 2,
      width: size,
      height: size,
    };

    Object.assign(this.box.style, {
      left: `${this.square.left}px`,
      top: `${this.square.top}px`,
      width: `${size}px`,
      height: `${size}px`,
    });

    const cellW = this.main.querySelector('.hero-el_loop')?.getBoundingClientRect().width || rect.width / 11;
    const markW = ((mobile ? MOBILE_MULT : 1) * SCALE * cellW * W) / LOOP_W;
    const markH = (markW * H) / W;

    this.mark = {
      width: markW,
      height: markH,
      left: this.square.left + (size - markW) / 2,
      top: this.square.top + (size - markH) / 2,
    };

    for (const el of [this.logo, this.right]) {
      Object.assign(el.style, {
        left: `${this.mark.left}px`,
        top: `${this.mark.top}px`,
        width: `${markW}px`,
        height: `${markH}px`,
      });
    }
  }

  async enter() {
    this.place();
    this.instance.classList.add('is-ready');
    this.logo.classList.add('is-ready');
    this.right.classList.add('is-ready');

    const lottiesPromise = Promise.all([
      mountLottie(this.left, { path: LOGO_LEFT }),
      mountLottie(this.right, { path: LOGO_RIGHT }),
    ]);

    if (this.reduce) {
      this.anims = await lottiesPromise;
      this.anims.forEach((a) => a?.goToAndStop(REDUCE_FRAME, true));
      return;
    }

    const pad = this.spacing() * 40;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const corners = [
      [pad, pad],
      [vw - pad, pad],
      [vw - pad, vh - pad],
      [pad, vh - pad],
    ];

    this.dots.forEach((dot, i) => {
      const r = dot.getBoundingClientRect();
      gsap.set(dot, {
        x: corners[i][0] - (r.left + r.width / 2),
        y: corners[i][1] - (r.top + r.height / 2),
      });
    });

    gsap.set(this.linesX, { scaleX: 0 });
    gsap.set(this.linesY, { scaleY: 0 });
    gsap.set(this.counter, { autoAlpha: 0 });

    const tl = gsap.timeline().timeScale(this.rate);
    tl.to(this.dots, { x: 0, y: 0, duration: 1.1, ease: EASE, stagger: 0.04 }, 0.1);
    tl.to(this.linesY, { scaleY: 1, duration: 1, ease: EASE }, 0.55);
    tl.to(this.linesX, { scaleX: 1, duration: 1, ease: EASE }, 0.65);
    tl.to(this.frame, { opacity: 1, duration: 0.4, ease: 'power2.out' }, 1.2);
    tl.to(this.counter, { autoAlpha: 1, duration: 0.4, ease: 'power2.out' }, 0.3);
    tl.to(
      this.progress,
      { value: 100, duration: 1.9, ease: 'power2.inOut', onUpdate: () => this.count() },
      0.3
    );

    let logoPromise = Promise.resolve();
    tl.call(() => {
      logoPromise = lottiesPromise.then((anims) => this.playLogo(anims));
    }, null, 0.9);

    await tl.then();
    await logoPromise;
  }

  playLogo(anims) {
    this.anims = anims;
    return Promise.all(
      anims.map((anim) =>
        anim
          ? new Promise((resolve) => {
              anim.addEventListener('complete', resolve);
              anim.setSpeed(this.rate);
              anim.playSegments([anim.firstFrame, anim.firstFrame + LOOP_END], true);
            })
          : Promise.resolve()
      )
    );
  }

  async exit() {
    await this.entered;
    if (this.done || !this.hero || !this.left) return this.finish();
    this.done = true;

    const heroRect = this.hero.getBoundingClientRect();
    const topEl = this.main.querySelector('.hero_top');
    const topLine = this.main.querySelector('.hero_top-line');
    const labels = [...this.main.querySelectorAll('.hero_label')];
    const labelTexts = [...this.main.querySelectorAll('.hero_label-text')];
    const lines = this.main.querySelector('.hero_bottom-lines');
    const travels = getComputedStyle(lines).getPropertyValue('--hero-travel').trim() !== '0';
    const mark = this.main.querySelector(travels ? '.intro_mark' : '.hero-el_mark');

    if (mark) await mountLottie(mark, { path: LOGO_LOOP, frame: LOOP_END });
    this.app.scroll?.lenis?.scrollTo(0, { immediate: true, force: true });

    if (this.reduce) {
      this.main.style.visibility = 'visible';
      await gsap.to(this.instance, { autoAlpha: 0, duration: 0.3 });
      return this.finish();
    }

    const heroText = this.splitHero(topEl);
    const cells = [...this.main.querySelectorAll('.hero-el_cell:not(.hero-el_loop)')];
    const cx = heroRect.left + heroRect.width / 2;
    const cy = heroRect.top + heroRect.height / 2;
    const dists = cells.map((cell) => {
      const r = cell.getBoundingClientRect();
      return Math.hypot(r.left + r.width / 2 - cx, r.top + r.height / 2 - cy);
    });
    const maxDist = Math.hypot(heroRect.width / 2, heroRect.height / 2);

    gsap.set(cells, { '--s': 0 });
    const lineRect = topLine.getBoundingClientRect();
    gsap.set(topLine, { scaleX: 0, transformOrigin: '0 50%' });
    gsap.set([...labels, lines], { autoAlpha: 0 });
    gsap.set(labelTexts, { autoAlpha: 0, y: 6 });
    if (mark && !this.repeat) gsap.set(mark, { autoAlpha: 0 });

    this.main.style.visibility = 'visible';
    this.instance.classList.add('is-clear');
    if (this.repeat) this.uncover();

    const shift = this.repeat ? REPEAT_SHIFT : 0;
    const lineStart = this.repeat ? 0 : LINE_START;
    const easeFn = gsap.parseEase(EASE);
    const crossAt = (px) => {
      const target = gsap.utils.clamp(0, 1, (px - lineRect.left) / lineRect.width);
      let lo = 0;
      let hi = 1;
      for (let i = 0; i < 20; i++) {
        const mid = (lo + hi) / 2;
        if (easeFn(mid) < target) lo = mid;
        else hi = mid;
      }
      return lineStart + LINE_DUR * hi;
    };

    const tl = gsap.timeline().timeScale(this.rate);
    if (this.repeat) {
      tl.to([...labels, lines], { autoAlpha: 1, duration: 0.5, ease: 'power2.out' }, 0);
    } else {
      this.handOff(tl, { hero: heroRect, landing: mark, labels, lines, crossAt });
    }

    const loopBg = this.main.querySelector(travels ? '.intro_logo-bg' : '.hero-el_loop');
    const prop = travels ? 'scale' : '--s';
    const loopTargets = [loopBg, this.repeat && travels && mark].filter(Boolean);
    if (loopBg) gsap.set(loopTargets, { [prop]: 0 });
    if (loopBg) tl.to(loopTargets, { [prop]: 1, duration: 0.7, ease: 'back(1.2)' }, 0.8 - shift);

    tl.to(
      cells,
      {
        '--s': 1,
        duration: 0.7,
        ease: 'back(1.2)',
        stagger: (i) => Math.min(1, dists[i] / maxDist) * 0.45,
      },
      0.85 - shift
    );

    tl.call(() => this.app.trigger('revealed'), null, '>');
    tl.call(() => this.release(), null, this.repeat ? 0 : 1.5);
    tl.call(() => this.app.nav?.reveal(this.rate), null, this.repeat ? 0 : 1.6);

    const animateGroup = (groups, startTime) => {
      groups.forEach((group, idx) => {
        tl.to(group, { yPercent: 0, duration: 1, ease: 'power4', stagger: 0.04 }, startTime + idx * 0.08);
      });
    };
    animateGroup(heroText.title, Math.max(0, crossAt(heroRect.left) - 0.25));
    animateGroup(heroText.copy, '<0.2');

    tl.to(topLine, { scaleX: 1, duration: LINE_DUR, ease: EASE }, lineStart);
    tl.to(labelTexts, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.05 }, 1.7 - shift);

    await tl.then();
    heroText.revert();
    gsap.set([topLine, ...labels, ...labelTexts, lines], { clearProps: 'all' });
    if (mark) gsap.set(mark, { clearProps: 'opacity,visibility,transform' });
    if (loopBg) gsap.set(loopBg, { clearProps: travels ? 'all' : '--s' });
    this.finish();
  }

  handOff(tl, { hero, landing, labels, lines, crossAt }) {
    const src = getSvgCenter(this.left);
    const dst = landing ? getSvgCenter(landing) : null;
    const cx = src ? src.cx : this.mark.left + this.mark.width / 2;
    const cy = src ? src.cy : this.mark.top + this.mark.height / 2;
    const sc = dst && src ? dst.width / src.width : 1;
    const tx = dst ? dst.cx : hero.left + hero.width / 2;
    const ty = dst ? dst.cy : hero.top + hero.height / 2;
    const rightAnim = this.anims?.[1];

    tl.to(this.counter, { autoAlpha: 0, duration: 0.3, ease: 'power2.in' }, 0);
    tl.call(
      () => {
        if (rightAnim) {
          rightAnim.setSpeed(this.rate * 1.5);
          rightAnim.playSegments([rightAnim.firstFrame + REDUCE_FRAME, rightAnim.firstFrame], true);
        }
      },
      null,
      0
    );
    tl.to(this.frame, { opacity: 0, duration: 0.5, ease: 'power2.out' }, 0.3);

    const trail = this.trail();
    tl.to(
      trail.edges,
      { l: hero.left, t: hero.top, r: hero.right, b: hero.bottom, duration: 0.8, ease: EASE, onUpdate: trail.update },
      0.3
    );
    tl.to(
      this.logo,
      {
        x: tx - cx,
        y: ty - cy,
        scale: sc,
        transformOrigin: `${cx - this.mark.left}px ${cy - this.mark.top}px`,
        duration: 0.8,
        ease: EASE,
      },
      0.3
    );

    tl.to(this.sheet, { yPercent: -100, duration: 1, ease: EASE }, 0.6);
    tl.set([...labels, lines], { autoAlpha: 1 }, 1.5);
    tl.set([...this.linesX, this.frame, ...this.dots], { autoAlpha: 0 }, 1.5);
    if (landing) tl.set(landing, { autoAlpha: 1 }, 1.5);
    tl.set(this.logo, { autoAlpha: 0 }, 1.5);

    const yLine = lines.querySelector('.hero_bottom-y-line');
    const prog = this.linesY.map(() => ({ t: 0 }));
    const clip = (el, y) => {
      el.style.clipPath = `inset(0 0 ${el.getBoundingClientRect().bottom - y}px 0)`;
    };
    const updateLines = () => {
      const topY = yLine?.getBoundingClientRect().top || 0;
      this.linesY.forEach((el, idx) => clip(el, topY * (1 - prog[idx].t)));
    };
    tl.eventCallback('onUpdate', () => tl.time() >= 1.5 && updateLines());
    prog.forEach((p, idx) => tl.to(p, { t: 1, duration: 0.4, ease: 'power3.out' }, crossAt(idx ? hero.right : hero.left)));
  }

  trail() {
    const dpr = window.devicePixelRatio || 1;
    const snap = (v) => Math.round(v * dpr) / dpr;
    const { left, top, width, height } = this.square;
    const base = { l: left, t: top, r: left + width, b: top + height };
    const edges = { ...base };

    const bind = (el, key, prop) =>
      key && {
        key,
        off: el.getBoundingClientRect()[prop] - base[key],
        set: gsap.quickSetter(el, prop === 'left' ? 'x' : 'y', 'px'),
      };

    const items = [
      ...this.linesX.map((el, i) => [el, null, i ? 'b' : 't']),
      ...this.linesY.map((el, i) => [el, i ? 'r' : 'l', null]),
      ...this.dots.map((el, i) => [el, i === 1 || i === 2 ? 'r' : 'l', i < 2 ? 't' : 'b']),
      [this.frame, 'l', 't'],
    ].map(([el, kx, ky]) => [bind(el, kx, 'left'), bind(el, ky, 'top')]);

    const fRect = this.frame.getBoundingClientRect();
    const fOff = { l: fRect.left - base.l, t: fRect.top - base.t, r: fRect.right - base.r, b: fRect.bottom - base.b };
    const setW = gsap.quickSetter(this.frame, 'width', 'px');
    const setH = gsap.quickSetter(this.frame, 'height', 'px');
    const apply = (item) => item && item.set(snap(edges[item.key] + item.off) - snap(base[item.key] + item.off));

    return {
      edges,
      update: () => {
        items.forEach(([x, y]) => {
          apply(x);
          apply(y);
        });
        setW(snap(edges.r + fOff.r) - snap(edges.l + fOff.l));
        setH(snap(edges.b + fOff.b) - snap(edges.t + fOff.t));
      },
    };
  }

  splitHero(topEl) {
    const firstTitle = topEl.querySelector('.hero_title');
    const titlesWrap = topEl.querySelector('.hero_titles');
    const extraTitles = titlesWrap ? [...titlesWrap.children] : [];
    const h1Line = topEl.querySelector('.h1')?.children || [];
    const subhead = topEl.querySelector('h2');

    const firstChars = firstTitle ? [...firstTitle.querySelectorAll('.hero_title-char')] : [];
    const subSplit = subhead ? new SplitText(subhead, { type: 'lines, words' }) : null;

    const clips = [firstTitle, ...extraTitles, ...h1Line, ...(subSplit?.lines || [])].filter(Boolean);
    const titleWords = [firstChars.length ? firstChars : firstTitle ? [firstTitle] : [], ...(h1Line.length ? [[...h1Line]] : [])].filter(
      (g) => g?.length
    );
    const copyWords = (subSplit?.lines || []).map((line) => [...line.children]);
    const allWords = [...titleWords, ...copyWords].flat();

    gsap.set(clips, { clipPath: 'inset(-50% -100vw -0.2em -100vw)' });
    gsap.set(allWords, { yPercent: 130 });

    return {
      title: titleWords,
      copy: copyWords,
      revert: () => {
        gsap.set([...clips, ...allWords], { clearProps: 'clipPath,transform' });
        subSplit?.revert();
      },
    };
  }

  release() {
    document.documentElement.classList.remove('is-loading');
    this.app.scroll?.lenis?.start();
  }

  finish() {
    this.main.style.visibility = 'visible';
    this.release();
    this.app.nav?.reveal();
    this.anims?.forEach((a) => a?.destroy());
    this.uncover();
  }

  uncover() {
    this.instance?.remove();
    this.logo?.remove();
    this.right?.remove();
    document.documentElement.classList.remove('is-repeat');
  }
}
