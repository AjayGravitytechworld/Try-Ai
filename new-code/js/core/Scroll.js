import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default class Scroll {
  constructor() {
    this.lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      prevent: (node) => !!node.closest?.('[data-lenis-prevent]'),
    });

    this.lenis.on('scroll', ScrollTrigger.update);

    this.tickerFn = (time) => {
      this.lenis.raf(time * 1000);
    };
    gsap.ticker.add(this.tickerFn);
    gsap.ticker.lagSmoothing(0);
  }

  destroy() {
    gsap.ticker.remove(this.tickerFn);
    this.lenis.destroy();
  }
}
