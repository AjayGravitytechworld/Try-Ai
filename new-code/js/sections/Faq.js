import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default class Faq {
  constructor(main, app) {
    this.main = main;
    this.app = app;
    this.instance = this.main.querySelector('.faq');
    if (!this.instance) return;

    this.list = this.instance.querySelector('.faq_list');
    this.items = [...this.instance.querySelectorAll('.faq_item')];
    this.onClick = (e) => {
      const item = e.target.closest('.faq_aside')?.closest('.faq_item');
      if (item) this.toggle(item);
    };
    this.instance.addEventListener('click', this.onClick);
    this.reserve();
    document.fonts?.ready.then(() => this.resize());
    this.app.on('resize', () => this.resize());
    this.app.on('destroy', () => this.destroy());
  }

  reserve() {
    const prev = this.list.style.minHeight;
    this.list.style.minHeight = '';
    const openH = this.items
      .filter((el) => el.classList.contains('is-open'))
      .reduce((s, el) => s + el.querySelector('.faq_body').offsetHeight, 0);
    const maxAnswerH = Math.max(...this.items.map((el) => el.querySelector('.faq_answer').offsetHeight));
    this.list.style.minHeight = `${this.list.offsetHeight - openH + maxAnswerH}px`;
    return this.list.style.minHeight !== prev;
  }

  resize() {
    if (this.reserve()) ScrollTrigger.refresh();
  }

  toggle(item) {
    const open = !item.classList.contains('is-open');
    if (open) this.keepInView(item);
    this.items.forEach((el) => {
      const active = el === item && open;
      el.classList.toggle('is-open', active);
      el.querySelector('.faq_toggle')?.setAttribute('aria-expanded', String(active));
      el.querySelector('.faq_body').inert = !active;
    });
  }

  keepInView(item) {
    const prev = this.items.find((el) => el !== item && el.classList.contains('is-open'));
    const offset = prev && this.items.indexOf(prev) < this.items.indexOf(item) ? prev.querySelector('.faq_body').offsetHeight : 0;
    const room = this.app.nav?.room ?? 0;
    const top = item.getBoundingClientRect().top - offset;
    if (top < room) this.app.scroll?.lenis?.scrollTo(window.scrollY + top - room, { duration: 0.6 });
  }

  destroy() {
    this.instance?.removeEventListener('click', this.onClick);
  }
}
