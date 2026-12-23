export default class Pricing {
  constructor(main, app) {
    this.main = main;
    this.app = app;
    this.instance = this.main.querySelector('.pricing');
    if (!this.instance) return;

    this.switch = this.instance.querySelector('[data-switch]');
    this.toggle = this.instance.querySelector('.pricing_toggle');
    this.options = [...this.instance.querySelectorAll('[data-plan]')];
    this.prices = [...this.instance.querySelectorAll('[data-plan-price]')];
    this.plan = 'monthly';
    this.hover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    this.onSwitch = () => this.set(this.plan === 'monthly' ? 'yearly' : 'monthly');
    this.onOption = (e) => this.set(e.currentTarget.dataset.plan);
    this.onEnter = () => this.paper?.peek(true);
    this.onLeave = () => this.paper?.peek(false);

    this.switch.addEventListener('click', this.onSwitch);
    this.options.forEach((el) => el.addEventListener('click', this.onOption));
    if (this.hover) {
      this.toggle.addEventListener('mouseenter', this.onEnter);
      this.toggle.addEventListener('mouseleave', this.onLeave);
    }
    this.app.on('destroy', () => this.destroy());
  }

  get paper() {
    return this.app.gl?.world?.paper;
  }

  set(plan) {
    if (plan === this.plan) return;
    this.plan = plan;
    const isYearly = plan === 'yearly';
    this.instance.classList.toggle('is-yearly', isYearly);
    this.switch.setAttribute('aria-checked', String(isYearly));
    this.options.forEach((el) => el.classList.toggle('is-active', el.dataset.plan === plan));
    this.prices.forEach((el) => {
      const active = el.dataset.planPrice === plan;
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-hidden', String(!active));
    });
    this.paper?.flip(isYearly ? 1 : 0);
  }

  destroy() {
    this.switch?.removeEventListener('click', this.onSwitch);
    this.options?.forEach((el) => el.removeEventListener('click', this.onOption));
    this.toggle?.removeEventListener('mouseenter', this.onEnter);
    this.toggle?.removeEventListener('mouseleave', this.onLeave);
  }
}
