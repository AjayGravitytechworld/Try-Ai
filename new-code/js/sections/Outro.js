import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default class Outro {
  constructor(main, app) {
    this.main = main;
    this.app = app;
    this.instance = this.main.querySelector('.outro');
    if (!this.instance) return;

    this.title = this.instance.querySelector('.outro_title');
    this.line = this.instance.querySelector('.outro_line');
    this.destroyed = false;

    this.fit();
    this.build();
    this.app.on('resize', () => this.resize());
    this.app.on('destroy', () => this.destroy());
  }

  fit() {
    this.title.style.removeProperty('font-size');
    const items = [...this.line.children];
    const fs = parseFloat(getComputedStyle(this.title).fontSize);
    const total = items.reduce((s, el) => s + el.getBoundingClientRect().width, 0);
    const maxW = this.line.clientWidth - 0.25 * fs * (items.length - 1);
    if (total > maxW && total > 0) this.title.style.fontSize = `${(fs * maxW) / total}px`;
  }

  resize() {
    if (this.destroyed) return;
    this.fit();
    this.build();
  }

  build() {
    this.cleanup();
    this.tween = gsap.fromTo(this.title, { '--px': 1 }, { '--px': 0, ease: 'none', paused: true });
    this.scroll = ScrollTrigger.create({
      trigger: this.title,
      start: 'top bottom',
      endTrigger: this.line,
      end: 'top top',
      scrub: true,
      animation: this.tween,
    });
  }

  cleanup() {
    this.scroll?.kill();
    this.tween?.kill();
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.cleanup();
  }
}
