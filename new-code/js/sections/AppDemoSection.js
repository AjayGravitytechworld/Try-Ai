import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const REVEAL_RANGE = [0.15, 0.8];
const TITLE_BASE = 74;
const TITLE_MAX = 110;
const TITLE_WIDTH_RATIO = 0.9;

export default class AppDemoSection {
  constructor(main, app) {
    this.main = main;
    this.app = app;
    this.instance = this.main.querySelector('.app-demo--pinned');
    if (!this.instance) return;

    this.block = this.instance.querySelector('.app-demo_title');
    this.title = this.block.querySelector('.app-demo_heading .h2');
    this.stage = this.instance.querySelector('.app-demo_stage');
    this.cta = this.instance.querySelector('.dash-cta');
    this.destroyed = false;

    this.build();
    this.app.on('resize', () => !this.destroyed && this.build());
    this.app.on('destroy', () => this.destroy());
  }

  build() {
    this.cleanup();
    if (!this.instance.getClientRects().length) return;

    gsap.set(this.title, { xPercent: -50, yPercent: -50 });
    this.measure();
    this.revealTl = gsap.timeline({ paused: true });
    this.revealTl.fromTo(this.title, { '--progress': 0 }, { '--progress': 1, duration: 0.8, ease: 'none' });
    this.revealScroll = ScrollTrigger.create({
      trigger: this.instance,
      start: 'top top-=45%',
      end: '+=65%',
      scrub: true,
      animation: this.revealTl,
      onRefresh: () => this.measure(),
    });

    this.buildFade();
    this.buildPulse();
    this.buildWatch();
  }

  buildWatch() {
    let h = this.stage.offsetHeight;
    this.stageObserver = new ResizeObserver(() => {
      const nh = this.stage.offsetHeight;
      if (nh !== h) {
        h = nh;
        clearTimeout(this.refreshTimer);
        this.refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 150);
      }
    });
    this.stageObserver.observe(this.stage);
  }

  buildFade() {
    const reveal = this.app.gl?.world?.reveal;
    if (!reveal) return;
    this.bgTween = gsap.fromTo(
      reveal.mesh.program.uniforms.uProgress,
      { value: REVEAL_RANGE[0] },
      { value: REVEAL_RANGE[1], ease: 'none', paused: true }
    );
    this.bgScroll = ScrollTrigger.create({
      trigger: this.stage,
      start: 'top bottom',
      end: 'top top',
      scrub: true,
      animation: this.bgTween,
      onEnterBack: () => {
        reveal.mesh.visible = true;
      },
      onLeave: () => {
        reveal.mesh.visible = false;
      },
    });
    const sync = () => {
      if ((this.bgScroll?.progress ?? 0) >= 1) reveal.mesh.visible = false;
    };
    sync();
    this.settleTimer = setTimeout(sync, 120);
  }

  buildPulse() {
    if (!this.cta) return;
    this.pulseObserver = new IntersectionObserver(([e]) => this.cta.classList.toggle('is-paused', !e.isIntersecting));
    this.pulseObserver.observe(this.cta);
  }

  measure() {
    const prev = parseFloat(gsap.getProperty(this.title, '--progress')) || 0;
    gsap.set(this.title, { '--progress': 1 });
    this.instance.style.setProperty('--app-demo-block', `${this.block.getBoundingClientRect().height}px`);
    const w = this.title.getBoundingClientRect().width;
    const boost = w ? Math.min(TITLE_MAX, Math.max(0, TITLE_BASE * ((window.innerWidth * TITLE_WIDTH_RATIO) / w - 1))) : TITLE_MAX;
    this.instance.style.setProperty('--app-demo-boost', boost.toFixed(2));
    gsap.set(this.title, { '--progress': prev });
  }

  cleanup() {
    this.revealScroll?.kill();
    this.revealTl?.kill();
    this.bgScroll?.kill();
    this.bgTween?.kill();
    this.pulseObserver?.disconnect();
    this.stageObserver?.disconnect();
    clearTimeout(this.refreshTimer);
    clearTimeout(this.settleTimer);
    this.revealTl = this.bgTween = null;
    this.revealScroll = this.bgScroll = this.pulseObserver = this.stageObserver = null;
    gsap.set(this.title, { clearProps: 'transform,--progress' });
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.cleanup();
  }
}
