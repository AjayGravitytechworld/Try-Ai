import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);

const MAX_WGHT = 900;
const RADIUS_MULT = 0.9;

export default class WeightHover {
  constructor(instance, app) {
    this.instance = instance;
    this.app = app;
    this.destroyed = false;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduce) return;

    this.onMove = (e) => this.move(e);
    this.onLeave = () => this.chars?.forEach((c) => c.to(this.base));
    this.instance.addEventListener('mouseenter', this.onMove);
    this.instance.addEventListener('mousemove', this.onMove);
    this.instance.addEventListener('mouseleave', this.onLeave);

    document.fonts.ready.then(() => this.build());
    this.app.on('resize', () => this.build());
    this.app.on('destroy', () => this.destroy());
  }

  build() {
    if (this.destroyed) return;
    this.split?.revert();
    this.chars = null;
    if (!this.instance.offsetWidth) return;

    const match = getComputedStyle(this.instance).fontVariationSettings.match(/wght"?\s+([\d.]+)/);
    this.base = match ? parseFloat(match[1]) : 400;
    this.split = new SplitText(this.instance, { type: 'chars' });
    const widths = this.split.chars.map((el) => el.getBoundingClientRect().width);
    this.chars = this.split.chars.map((el, i) => {
      const state = { weight: this.base };
      el.style.width = `${widths[i]}px`;
      el.style.textAlign = 'center';
      return {
        el,
        to: gsap.quickTo(state, 'weight', {
          duration: 0.3,
          ease: 'power2.out',
          onUpdate: () => {
            el.style.fontVariationSettings = `'wght' ${state.weight}`;
          },
        }),
      };
    });
  }

  move(e) {
    if (!this.chars) return;
    const radius = this.instance.offsetWidth * RADIUS_MULT;
    for (const c of this.chars) {
      const r = c.el.getBoundingClientRect();
      const dist = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2);
      c.to(this.base + (MAX_WGHT - this.base) * Math.max(0, 1 - dist / radius));
    }
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.instance.removeEventListener('mouseenter', this.onMove);
    this.instance.removeEventListener('mousemove', this.onMove);
    this.instance.removeEventListener('mouseleave', this.onLeave);
    this.split?.revert();
  }
}
