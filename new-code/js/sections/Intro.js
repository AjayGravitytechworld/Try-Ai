import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { mountLottie } from '../core/lottieLoader.js';
import { isTouchDevice } from '../core/Sizes.js';

gsap.registerPlugin(ScrollTrigger, SplitText, MotionPathPlugin);

const MIN_ORBIT_SCALE = 0.45;

export default class Intro {
  constructor(main, app) {
    this.main = main;
    this.app = app;
    this.destroyed = false;
    this.heroSection = this.main.querySelector('.hero');
    this.instance = this.main.querySelector('.intro');
    this.logo = this.instance.querySelector('.intro_logo');
    this.logoParent = this.logo.parentElement;
    this.mark = this.logo.querySelector('.intro_mark');
    if (this.mark) mountLottie(this.mark, { path: '/lotties/logo-loop.json', frame: 21 });
    this.heroSpot = this.heroSection.querySelector('.hero-el_loop');
    this.title = this.instance.querySelector('h2');
    this.label = this.instance.querySelector('.intro_label');
    this.note = this.instance.querySelector('.intro_note');
    this.orbitItems = this.instance.querySelectorAll('.intro-orbit_item');

    const sx = gsap.quickSetter(this.logo, 'scaleX');
    const sy = gsap.quickSetter(this.logo, 'scaleY');
    this.logoScale = (v) => {
      sx(v);
      sy(v);
    };
    this.logoMove = gsap.quickSetter(this.logo, 'y', 'px');

    this.init();
    this.app.on('nav', () => !this.destroyed && this.updateLogoMove(this.scrollReveal?.progress ?? 0));
    this.app.on('resize', () => this.resize());
    this.app.on('destroy', () => this.destroy());
  }

  fitOrbit() {
    const parent = this.logoParent;
    parent.style.removeProperty('--spacing');
    if (!window.matchMedia('(min-width: 1024px)').matches) return;
    const sticky = parent.closest('.intro_sticky');
    const first = sticky?.firstElementChild;
    const track = parent.querySelector('.intro-orbit_track');
    if (!first || !track) return;
    const itemH = Math.max(...[...this.orbitItems].map((el) => el.offsetHeight));
    const total = track.getBoundingClientRect().height + itemH * 1.1;
    const avail = window.innerHeight - first.offsetTop - first.offsetHeight - parseFloat(getComputedStyle(sticky).paddingBottom);
    const sp = parseFloat(getComputedStyle(document.body).fontSize) / 16;
    const scale = Math.max(MIN_ORBIT_SCALE, Math.min(1, (avail - 20 * sp) / total));
    if (scale < 1) parent.style.setProperty('--spacing', `calc(var(--size-font) / var(--size-unit) * ${scale})`);
  }

  createSplits() {
    this.split = new SplitText(this.title, { type: 'lines, words' });
    this.labelSplit = new SplitText(this.label, { type: 'lines, words', aria: 'none' });
    this.noteSplit = new SplitText(this.note, { type: 'lines, words', aria: 'none' });
    const lines = [...this.split.lines, ...this.labelSplit.lines, ...this.noteSplit.lines];
    if (lines.length) gsap.set(lines, { overflow: 'hidden', paddingBottom: '0.1em', marginBottom: '-0.1em' });
  }

  init() {
    this.fitOrbit();
    this.createSplits();
    this.travels = getComputedStyle(this.heroSection).getPropertyValue('--hero-travel').trim() !== '0';
    this.createHeroScroll();

    this.titleRevealTl = gsap.timeline({ paused: true, defaults: { ease: 'power4', duration: 1 } });
    const groups = [this.labelSplit, this.split].map((s) => s.lines.map((l) => l.querySelectorAll('div')));
    const words = groups.flat().flatMap((g) => [...g]);
    if (words.length) gsap.set(words, { yPercent: 110 });
    for (const g of groups) {
      g.forEach((lineWords, idx) => this.titleRevealTl.to(lineWords, { yPercent: 0, stagger: 0.04 }, idx * 0.05));
    }

    this.titleRevealScroll = ScrollTrigger.create({
      trigger: this.title,
      start: this.travels ? `bottom center+=${this.logoParent.getBoundingClientRect().height * 0.3}px` : 'top 85%',
      onEnter: () => this.titleRevealTl.timeScale(1).play(),
      onLeaveBack: () => {
        if (!this.travels) return;
        const vel = Math.abs(this.app.scroll?.lenis?.velocity || 0);
        this.titleRevealTl.timeScale(gsap.utils.mapRange(0, 30, 1.75, 3, vel)).reverse();
      },
    });

    this.buildOrbit();
    this.orbitsRevealTl = gsap.timeline({
      paused: true,
      defaults: { ease: 'back(1.7)', duration: 1 },
      onStart: () => this.orbitTl?.play(),
      onReverseComplete: () => this.orbitTl?.pause(),
    });
    this.orbitsRevealTl.fromTo(this.orbitItems, { scale: 0 }, { scale: 1, stagger: 0.05 });

    const noteLines = this.noteSplit.lines.map((l) => l.querySelectorAll('div'));
    const noteWords = noteLines.flatMap((g) => [...g]);
    if (noteWords.length) gsap.set(noteWords, { yPercent: 110 });
    noteLines.forEach((lw, idx) => this.orbitsRevealTl.to(lw, { yPercent: 0, ease: 'power4', stagger: 0.04 }, 0.15 + idx * 0.05));

    this.orbitsRevealScroll = ScrollTrigger.create({
      trigger: this.travels ? this.instance : this.logoParent,
      start: this.travels
        ? `bottom bottom+=${window.innerHeight * 1.5 - this.logoParent.getBoundingClientRect().height * 0.2}px`
        : 'top 85%',
      onEnter: () => this.orbitsRevealTl.timeScale(1).play(),
      onLeaveBack: () => {
        if (!this.travels) return;
        const vel = Math.abs(this.app.scroll?.lenis?.velocity || 0);
        this.orbitsRevealTl.timeScale(gsap.utils.mapRange(0, 30, 1.5, 4, vel)).reverse();
      },
    });

    this.stopGrid = ScrollTrigger.create({
      trigger: this.instance,
      start: 'top top',
      onEnter: () => {
        if (this.app.gl?.world?.grid) this.app.gl.world.grid.scrolllUpdateAllow = false;
      },
      onLeaveBack: () => {
        if (this.app.gl?.world?.grid) this.app.gl.world.grid.scrolllUpdateAllow = true;
      },
    });
  }

  createHeroScroll() {
    const scrub = !isTouchDevice() || 0.1;
    this.heroMask = ScrollTrigger.create({
      trigger: this.main,
      start: 'top top-=50',
      end: `+=${window.innerHeight * 0.8}`,
      scrub,
      animation: gsap.fromTo(this.heroSection, { '--hero-mask': 0 }, { '--hero-mask': 1, ease: 'none' }),
    });

    this.updateLogoMove(this.scrollReveal ? this.scrollReveal.progress : 0);
    this.scrollReveal = ScrollTrigger.create({
      trigger: this.main,
      start: 'top top-=50',
      ...(this.travels ? { end: 'bottom bottom+=150%', endTrigger: this.instance } : { end: `+=${window.innerHeight * 0.8}` }),
      scrub,
      animation: gsap.fromTo(this.heroSection, { '--reveal': 0 }, { '--reveal': 1, ease: 'none' }),
      onUpdate: (st) => this.updateLogoMove(st.progress),
    });
  }

  buildOrbit() {
    this.orbitMM?.revert();
    if (!this.orbitItems.length) return;
    gsap.set(this.orbitItems, { clearProps: 'transform' });
    this.orbitMM = gsap.matchMedia();
    this.orbitMM.add('(prefers-reduced-motion: no-preference)', () => {
      const items = gsap.utils.toArray(this.orbitItems);
      this.orbitTl = gsap.timeline({ paused: true });
      items.forEach((item, i) => {
        this.orbitTl.to(
          item,
          {
            duration: 40,
            ease: 'none',
            repeat: -1,
            motionPath: {
              path: '#intro-orbit-path',
              align: '#intro-orbit-path',
              alignOrigin: [0.5, 0.5],
              autoRotate: false,
              start: i / items.length,
              end: i / items.length + 1,
            },
          },
          0
        );
      });
      return () => {
        this.orbitTl?.kill();
        this.orbitTl = null;
      };
    });
  }

  updateLogoMove(progress) {
    if (this.destroyed) return;
    const diff = this.travels ? this.getSizeDifference() : { scale: 1, y: 0 };
    this.logoScale(gsap.utils.interpolate(diff.scale, 1, progress));
    this.logoMove(gsap.utils.interpolate(diff.y, 0, progress));
  }

  getSizeDifference() {
    const a = this.heroSpot.getBoundingClientRect();
    const b = this.logoParent.getBoundingClientRect();
    return { scale: a.height / b.height, y: a.top + a.height / 2 - (b.top + b.height / 2) };
  }

  resize() {
    if (this.destroyed) return;
    this.split?.revert();
    this.labelSplit?.revert();
    this.noteSplit?.revert();
    this.heroMask?.kill();
    this.scrollReveal?.kill();
    this.titleRevealTl?.kill();
    this.titleRevealScroll?.kill();
    this.orbitsRevealTl?.kill();
    this.orbitsRevealScroll?.kill();
    this.orbitMM?.revert();
    this.stopGrid?.kill();
    this.init();
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.heroMask?.kill();
    this.scrollReveal?.kill();
    this.titleRevealScroll?.kill();
    this.orbitsRevealScroll?.kill();
    this.orbitMM?.revert();
    this.stopGrid?.kill();
  }
}
