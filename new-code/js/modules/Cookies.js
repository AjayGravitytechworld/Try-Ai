import gsap from 'gsap';

const KEY = 'loopsii-cookies';

export default class Cookies {
  constructor(instance, app) {
    this.instance = instance;
    this.app = app;
    this.card = this.instance.querySelector('.cookies_card');
    this.button = this.instance.querySelector('.cookies_ok');
    this.reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (this.accepted()) {
      this.instance.remove();
      return;
    }

    this.onOk = () => this.dismiss();
    this.button?.addEventListener('click', this.onOk);
    if (this.app.loaded) this.show();
    else this.app.on('loaded', () => this.show());
  }

  accepted() {
    try {
      return localStorage.getItem(KEY) === '1';
    } catch {
      return false;
    }
  }

  show() {
    if (this.shown || !this.instance.isConnected) return;
    this.shown = true;
    gsap.fromTo(
      this.card,
      { yPercent: 120, autoAlpha: 0 },
      { yPercent: 0, autoAlpha: 1, duration: this.reduce ? 0 : 1, ease: 'power4', delay: 0.4 }
    );
  }

  dismiss() {
    try {
      localStorage.setItem(KEY, '1');
    } catch {}
    this.button?.removeEventListener('click', this.onOk);
    gsap.killTweensOf(this.card);
    gsap.to(this.card, {
      yPercent: 120,
      autoAlpha: 0,
      duration: this.reduce ? 0 : 0.6,
      ease: 'power3.in',
      onComplete: () => this.instance.remove(),
    });
  }
}
