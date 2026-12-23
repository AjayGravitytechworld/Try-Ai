import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

export default class Features {
  constructor(main, app) {
    this.main = main;
    this.app = app;
    this.instance = this.main.querySelector('.features');
    if (!this.instance) return;
    this.cards = [...this.instance.querySelectorAll('.features_card')];
    if (!this.cards.length) return;

    this.destroyed = false;
    this.init();
    this.initDescriptions();
    this.initAccordion();
    this.app.on('translate', (v) => v && this.resize());
    this.app.on('resize', () => this.resize());
    this.app.on('destroy', () => this.destroy());
  }

  init() {
    this.mm = gsap.matchMedia();
    this.mm.add('(min-width: 1024px)', () => {
      gsap.set(this.cards, { transformOrigin: 'top center' });
      this.instance.querySelectorAll('.features_grid').forEach((grid) => {
        gsap.set(grid, { perspective: 900 });
        grid.querySelectorAll('.features_card').forEach((card, i) => {
          ScrollTrigger.create({
            trigger: card,
            start: 'top bottom',
            onEnter: () => {
              gsap.set(card, { rotationX: -65, z: -500, opacity: 0 });
              gsap.to(card, { rotationX: 0, z: 0, opacity: 1, duration: 0.9, ease: 'power3.out', delay: (i % 3) * 0.05 });
            },
          });
        });
      });
      return () => {
        gsap.killTweensOf(this.cards);
        gsap.set(this.cards, { clearProps: 'transform,opacity' });
      };
    });
  }

  initAccordion() {
    this.items = [...this.instance.querySelectorAll('.features_item')];
    this.items.forEach((item) => item.querySelector('.features_aside')?.addEventListener('click', () => this.toggle(item)));
  }

  toggle(item) {
    if (!window.matchMedia('(max-width: 1023px)').matches) return;
    const open = !item.classList.contains('is-open');
    if (open) this.scrollTo(item);
    this.items.forEach((el) => {
      const active = el === item && open;
      el.classList.toggle('is-open', active);
      el.querySelector('.features_toggle')?.setAttribute('aria-expanded', String(active));
    });
    if (open) this.reveal(item);
    clearTimeout(this.refreshTimer);
    this.refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 650);
  }

  reveal(item) {
    gsap.fromTo(
      item.querySelectorAll('.features_card'),
      { rotationX: -65, z: -500, opacity: 0 },
      { rotationX: 0, z: 0, opacity: 1, duration: 0.9, ease: 'power3.out', stagger: 0.05, overwrite: true, clearProps: 'transform,opacity' }
    );
  }

  scrollTo(item) {
    const prev = this.items.find((el) => el !== item && el.classList.contains('is-open'));
    const offset = prev && this.items.indexOf(prev) < this.items.indexOf(item) ? prev.querySelector('.features_body').offsetHeight : 0;
    const pad = (parseFloat(getComputedStyle(document.body).fontSize) / 16) * 20;
    const y = item.getBoundingClientRect().top + window.scrollY - offset - (this.app.nav?.room ?? 0) - pad;
    this.app.scroll?.lenis?.scrollTo(y, { duration: 0.6 });
  }

  initDescriptions() {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduce) return;

    this.descriptions = this.cards
      .map((card) => {
        const desc = card.querySelector('.features_card-desc');
        if (!desc) return null;
        const note = card.querySelector('.features_card-note');
        const swap = card.querySelector('.features_card-swap');
        swap.classList.add('is-swap');

        const splits = [note, desc].filter(Boolean).map((el) => new SplitText(el, { type: 'lines, words', aria: 'none' }));
        const lines = splits.flatMap((s) => s.lines);
        if (lines.length) gsap.set(lines, { overflow: 'hidden', paddingBottom: '0.1em', marginBottom: '-0.1em' });

        const descSplit = splits[splits.length - 1];
        const noteWords = note ? splits[0].words : [];
        const tl = gsap.timeline({ paused: true, defaults: { ease: 'power4', duration: 0.8 } });
        const dDur = 0.35;
        const st = 0.02;

        if (!descSplit.isSplit) {
          if (note) tl.to(note, { yPercent: -40, autoAlpha: 0, duration: dDur, ease: 'power2.in' }, 0);
          tl.fromTo(desc, { yPercent: 40, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1 }, note ? dDur : 0);
        }
        if (noteWords.length) tl.to(noteWords, { yPercent: -110, duration: dDur, ease: 'power2.in', stagger: st }, 0);
        const start = noteWords.length ? dDur + st * (noteWords.length - 1) : 0;
        descSplit.lines.forEach((line, i) => {
          tl.fromTo(line.querySelectorAll('div'), { yPercent: 110 }, { yPercent: 0, stagger: 0.03 }, start + i * 0.05);
        });

        const enter = () => tl.timeScale(1).play();
        const leave = () => tl.timeScale(1.6).reverse();
        card.addEventListener('mouseenter', enter);
        card.addEventListener('mouseleave', leave);
        return { card, swap, splits, tl, enter, leave, texts: [note, desc].filter(Boolean) };
      })
      .filter(Boolean);
  }

  killDescriptions() {
    this.descriptions?.forEach(({ card, swap, splits, tl, enter, leave, texts }) => {
      card.removeEventListener('mouseenter', enter);
      card.removeEventListener('mouseleave', leave);
      tl.kill();
      splits.forEach((s) => s.revert());
      gsap.set(texts, { clearProps: 'opacity,visibility,transform' });
      swap.classList.remove('is-swap');
    });
    this.descriptions = null;
  }

  resize() {
    if (this.destroyed) return;
    this.killDescriptions();
    this.initDescriptions();
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.killDescriptions();
    this.mm?.revert();
  }
}
