import EventEmitter from './EventEmitter.js';

export const isTouchDevice = () =>
  window.matchMedia('(hover: none), (pointer: coarse)').matches || 'ontouchstart' in window;

export default class Sizes extends EventEmitter {
  constructor() {
    super();
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.pixelRatio = Math.min(window.devicePixelRatio, 2);
    this.isMobile = window.innerWidth <= 767;
    this.setScreenHeight();

    window.addEventListener('resize', () => {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.pixelRatio = Math.min(window.devicePixelRatio, 2);
      this.isMobile = window.innerWidth <= 767;
      this.setScreenHeight();
      this.trigger('resize');
    });
  }

  setScreenHeight() {
    document.documentElement.style.setProperty('--screen-h', `${this.height}px`);
  }
}
