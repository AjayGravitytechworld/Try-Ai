import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { yieldToMain } from '../core/gpuIdle.js';

gsap.registerPlugin(SplitText, MorphSVGPlugin);

const boxSize = (el) => {
  const cs = getComputedStyle(el);
  return { width: parseFloat(cs.width) || 0, height: parseFloat(cs.height) || 0 };
};

export default class Button {
  constructor(instance, app) {
    this.instance = instance;
    this.app = app;
    this.destroyed = false;
    this.textWrapper = this.instance.querySelector('.btn_text-wrapper');
    this.textBgs = this.textWrapper.querySelectorAll('.btn_bg-item');
    this.iconWrapper = this.instance.querySelector('.btn_arrow-parent');
    this.iconBgs = this.iconWrapper.querySelectorAll('.btn_bg-item');
    this.layers = [this.textWrapper, this.iconWrapper].map((w) => [...w.querySelectorAll('.btn_bg-solid, .btn_bg-item')]);
    this.frame = this.instance.closest('[data-button-frame]');
    this.text = this.instance.querySelector('.btn_text');
    const svgs = this.instance.querySelectorAll('svg');
    this.arrowOut = svgs[0]?.querySelector('path');
    this.arrowIn = svgs[1]?.querySelector('path');

    this.arrowDefault = 'M6.82353 2.1L-0.00146866 8.946L1.57353 10.521L8.41953 3.654V9.24H10.5195V0H1.27953V2.1H6.82353Z';
    this.arrowTop = 'M10.167 0.3537L10.167 0.3467L10.174 0.3467L10.174 0.3537L10.167 0.3537Z';
    this.arrowBottom = 'M1.0195 9.4854L1.0244 9.4805L1.0293 9.4854L1.0244 9.4903L1.0195 9.4854Z';

    this.init();
    this.onRebuild = () => this.resize();
    this.instance.addEventListener('button:rebuild', this.onRebuild);
    this.app.on('translate', () => this.resize());
    this.app.on('destroy', () => this.destroy());
  }

  setSizes() {
    this.split?.revert();
    this.iconWrapper.style.width = `${(boxSize(this.iconWrapper).height * 51) / 60}px`;
    const rect = boxSize(this.instance);
    const arrowW = boxSize(this.iconWrapper).width;
    this.instance.style.setProperty('--height', `${rect.height / 2}px`);
    this.instance.style.setProperty('--width', `${rect.width}px`);
    this.instance.style.setProperty('--arrowSize', `${arrowW}px`);

    this.ownLabel ??= !this.instance.hasAttribute('aria-label');
    const rawText = this.text.textContent.replace(/\s+/g, ' ').trim();
    this.split = new SplitText(this.text, { type: 'chars, lines', charsClass: 'btn_char', aria: 'hidden' });
    this.ink = this.split.isSplit ? this.split.chars : [this.text];
    this.text.classList.toggle('is-plain', !this.split.isSplit);
    if (this.ownLabel) {
      if (this.split.isSplit) this.instance.setAttribute('aria-label', rawText);
      else this.instance.removeAttribute('aria-label');
    }
    const widths = this.split.chars.map((c) => boxSize(c).width);
    this.split.chars.forEach((c, i) => c.style.setProperty('width', `${widths[i]}px`));
  }

  init() {
    this.onEnter = () => {
      this.tl?.timeScale(1.25).play();
      this.split?.chars.forEach((c) => c.style.setProperty('--deg', `${gsap.utils.random(-8, 8, 2)}deg`));
    };
    this.onLeave = () => this.tl?.timeScale(1.25).reverse();
    this.instance.addEventListener('mouseenter', this.onEnter);
    this.instance.addEventListener('mouseleave', this.onLeave);

    this.observer = new ResizeObserver(() => {
      if (this.instance.hasAttribute('data-hold') || this.instance.offsetWidth === this.fitted) return;
      if (this.app.loader && !this.app.loaded) yieldToMain().then(() => this.resize());
      else this.resize();
    });
    this.observer.observe(this.instance);
  }

  build() {
    this.setSizes();
    this.tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.inOut', duration: 1 }, onUpdate: () => this.link() });
    gsap.set([...this.textBgs, ...this.iconBgs], { '--progress': 0 });
    gsap.set(this.ink, { '--progress': 0, '--enter': 0, '--leave': 0 });

    this.textBgs.forEach((bg, i) => {
      this.tl.to(bg, { '--progress': 1, duration: 1.5 }, i * 0.04);
    });
    this.iconBgs.forEach((bg, i) => {
      this.tl.to(bg, { '--progress': 1, duration: 1.5 }, i * 0.04);
    });
    this.tl.to(this.ink, { '--progress': 1, stagger: 0.02 }, 0.2);

    this.split.chars.forEach((c, i) => {
      this.tl.to(c, { '--enter': 1, duration: 0.6, ease: 'circ.in' }, i * 0.02 + 0.2);
      this.tl.to(c, { '--leave': 1, duration: 0.4, ease: 'circ.in' }, i * 0.02 + 0.6);
    });

    if (this.arrowOut && this.arrowIn) {
      this.tl.fromTo(this.arrowOut, { morphSVG: this.arrowDefault }, { morphSVG: this.arrowTop, duration: 1 }, 0);
      this.tl.fromTo(this.arrowIn, { morphSVG: this.arrowBottom }, { morphSVG: this.arrowDefault, duration: 1 }, 0.3);
    }
    this.link();
  }

  link() {
    this.layers.forEach((group) =>
      group.forEach((el, i) => el.style.setProperty('--next', group[i + 1]?.style.getPropertyValue('--progress') || 0))
    );
    this.layers[0].slice(1).forEach((el, i) =>
      this.frame?.style.setProperty(`--p${i + 1}`, el.style.getPropertyValue('--progress') || 0)
    );
  }

  resize() {
    if (this.destroyed || !this.instance.offsetWidth) return;
    this.tl?.kill();
    this.build();
    this.fitted = this.instance.offsetWidth;
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.instance.removeEventListener('mouseenter', this.onEnter);
    this.instance.removeEventListener('mouseleave', this.onLeave);
    this.instance.removeEventListener('button:rebuild', this.onRebuild);
    this.observer?.disconnect();
    this.tl?.kill();
    this.split?.revert();
  }
}
