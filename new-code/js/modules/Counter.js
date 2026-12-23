export default class Counter {
  constructor(instance, app) {
    this.instance = instance;
    this.app = app;
    this.destroyed = false;
    this.target = parseInt(this.instance.textContent.replace(/\D/g, ''), 10) || 333;
    this.instance.textContent = '0';

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          obs.disconnect();
          this.animate(this.target);
        }
      },
      { threshold: 0.2 }
    );
    obs.observe(this.instance);
    this.app.on('destroy', () => {
      this.destroyed = true;
      obs.disconnect();
    });
  }

  animate(target) {
    const start = performance.now();
    const tick = (now) => {
      if (this.destroyed) return;
      const p = Math.min((now - start) / 1400, 1);
      const eased = 1 - (1 - p) ** 3;
      this.instance.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}
