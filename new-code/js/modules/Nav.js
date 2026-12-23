import gsap from 'gsap';

const MINI_ON = 100;
const MINI_OFF = 60;
const MINI_PAD = 4;
const MINI_SCALE = 0.7;

export default class Nav {
  constructor(instance, app) {
    this.instance = instance;
    this.app = app;
    this.destroyed = false;
    this.body = document.body;
    this.navBody = this.instance.querySelector('.nav_bar');
    this.slide = this.instance.querySelector('.nav_slide');
    this.reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.logo = this.instance.querySelector('.nav_logo');
    this.onLogo = (e) => {
      if (location.pathname === '/') {
        e.preventDefault();
        this.app.scroll?.lenis?.scrollTo(0, { immediate: this.reduce });
      }
    };
    this.logo?.addEventListener('click', this.onLogo);

    this.links = [...this.instance.querySelectorAll('[data-nav-link]')];
    this.onLink = (e) => {
      const target = document.getElementById(e.currentTarget.dataset.navLink);
      if (target) {
        e.preventDefault();
        this.app.scroll?.lenis?.scrollTo(target, { immediate: this.reduce });
      }
    };
    this.links.forEach((el) => el.addEventListener('click', this.onLink));

    if (this.app.loaded) this.fromHash();
    else this.app.on('loaded', () => this.fromHash());

    this.held = !!(this.app.loader && !this.app.loaded);
    this.state = { shown: this.held ? 0 : 1 };
    this.target = this.state.shown;
    this.space = 0;

    this.init();
    this.app.on('resize', () => this.resize());
    this.app.on('destroy', () => this.destroy());
  }

  init() {
    this.setSize();
    this.render();
    this.mini();
  }

  fromHash() {
    const id = location.hash.slice(1);
    const match = this.links.some((el) => el.dataset.navLink === id) && document.getElementById(id);
    if (match) {
      this.app.scroll?.lenis?.scrollTo(match, { immediate: true, force: true });
      history.replaceState(null, '', location.pathname + location.search);
    }
  }

  mini() {
    this.buildMini();
    this.onMini = () => {
      const active = this.isMini ? window.scrollY > MINI_OFF : window.scrollY > MINI_ON;
      if (active !== !!this.isMini) {
        this.isMini = active;
        this.instance.classList.toggle('is-mini', active);
        this.miniButton?.setAttribute('data-hold', '');
        if (active) this.miniTl.play();
        else this.miniTl.reverse();
      }
    };
    window.addEventListener('scroll', this.onMini, { passive: true });
    this.onMini();
  }

  buildMini() {
    const progress = this.miniTl?.progress() ?? 0;
    this.miniTl?.progress(0).kill();

    const row = this.navBody.firstElementChild;
    const btn = row?.querySelector('.btn');
    if (!btn) return;
    const textWrap = btn.querySelector('.btn_text-wrapper');
    const arrowParent = btn.querySelector('.btn_arrow-parent');
    const arrowIcon = arrowParent.querySelector('.btn_arrow-icon');

    btn.removeAttribute('data-hold');
    gsap.set([row, textWrap], { clearProps: 'padding' });

    const padY = parseFloat(getComputedStyle(textWrap).paddingTop);
    const padX = parseFloat(getComputedStyle(textWrap).paddingLeft);
    const h = textWrap.offsetHeight;
    const miniH = h - 2 * padY * (1 - MINI_SCALE);

    gsap.set(arrowParent, { width: (h * 51) / 60 });
    this.miniButton = btn;

    const padR = parseFloat(getComputedStyle(row).paddingRight);
    const minPad = Math.min(padR, (parseFloat(getComputedStyle(document.body).fontSize) / 16) * MINI_PAD);
    const opts = { duration: 0.4, ease: 'power3.inOut', autoRound: false };

    this.miniTl = gsap
      .timeline({
        paused: true,
        onReverseComplete: () => btn.removeAttribute('data-hold'),
      })
      .to(row, { paddingTop: minPad, paddingBottom: minPad, paddingRight: minPad, ...opts }, 0)
      .to(
        textWrap,
        {
          paddingTop: padY * MINI_SCALE,
          paddingBottom: padY * MINI_SCALE,
          paddingLeft: padX * MINI_SCALE,
          paddingRight: padX * MINI_SCALE,
          ...opts,
        },
        0
      )
      .to(arrowParent, { width: (miniH * 51) / 60, ...opts }, 0)
      .to(arrowIcon, { scale: miniH / h, ...opts }, 0)
      .progress(progress);

    if (this.isMini) this.miniTl.play();
    else if (progress) this.miniTl.reverse();
  }

  setSize() {
    const rect = this.instance.getBoundingClientRect();
    this.room = rect.top + this.navBody.scrollHeight;
    this.body.style.setProperty('--nav-height', `${this.navBody.scrollHeight}px`);
    this.body.style.setProperty('--nav-offset', `${rect.top}px`);
  }

  reveal(rate = 1) {
    if (!this.held) return;
    this.held = false;
    this.apply();
    this.tween?.timeScale(rate);
  }

  apply() {
    const target = this.held ? 0 : 1;
    if (target === this.target) return;
    this.target = target;
    this.tween = gsap.to(this.state, {
      shown: target,
      duration: this.reduce ? 0 : 0.6,
      ease: 'power3.inOut',
      overwrite: true,
      onUpdate: () => this.render(),
    });
  }

  render() {
    const { shown } = this.state;
    this.space = shown * this.room;
    this.slide.style.transform = shown === 1 ? '' : `translate3d(0, ${(shown - 1) * (this.room + 20)}px, 0)`;
    this.app.trigger('nav');
  }

  resize() {
    if (this.destroyed) return;
    this.setSize();
    this.render();
    this.buildMini();
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    gsap.killTweensOf(this.state);
    this.logo?.removeEventListener('click', this.onLogo);
    this.links?.forEach((el) => el.removeEventListener('click', this.onLink));
    if (this.onMini) window.removeEventListener('scroll', this.onMini);
    this.miniTl?.kill();
  }
}
