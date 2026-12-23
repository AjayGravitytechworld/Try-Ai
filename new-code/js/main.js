import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import EventEmitter from './core/EventEmitter.js';
import Sizes from './core/Sizes.js';
import Time from './core/Time.js';
import Scroll from './core/Scroll.js';
import Loader from './core/Loader.js';
import { yieldToMain } from './core/gpuIdle.js';

import GL from './gl/GL.js';
import World from './gl/World.js';

import Nav from './modules/Nav.js';
import NavMorph from './modules/NavMorph.js';
import Button from './modules/Button.js';
import WeightHover from './modules/WeightHover.js';
import FeatureIcon from './modules/FeatureIcon.js';
import Clock from './modules/Clock.js';
import Testimonials from './modules/Testimonials.js';
import Pricing from './modules/Pricing.js';
import Counter from './modules/Counter.js';
import Cookies from './modules/Cookies.js';
import AppDemoMount from './modules/AppDemo.js';

import { HeroTitle, HeroElements } from './sections/Hero.js';
import Intro from './sections/Intro.js';
import Distraction from './sections/Distraction.js';
import AppDemoSection from './sections/AppDemoSection.js';
import Stack from './sections/Stack.js';
import {
  Highlights,
  IncomeGauge,
  ChaptersBoard,
  TimelinePlan,
  RequestsFeed,
  AgentChat,
  DictationDemo,
} from './sections/Highlights.js';
import Folders from './sections/Folders.js';
import Features from './sections/Features.js';
import Roadmap from './sections/Roadmap.js';
import Faq from './sections/Faq.js';
import Outro from './sections/Outro.js';

gsap.registerPlugin(ScrollTrigger);

const MODULES = {
  AppDemoMount,
  Button,
  Clock,
  Cookies,
  Counter,
  FeatureIcon,
  NavMorph,
  WeightHover,
};

const SECTIONS = [
  ['hero', HeroTitle],
  ['heroElements', HeroElements],
  ['intro', Intro],
  ['distraction', Distraction],
  ['appDemo', AppDemoSection],
  ['stack', Stack],
  ['highlights', Highlights],
  ['incomeGauge', IncomeGauge],
  ['chaptersBoard', ChaptersBoard],
  ['timelinePlan', TimelinePlan],
  ['requestsFeed', RequestsFeed],
  ['agentChat', AgentChat],
  ['dictationDemo', DictationDemo],
  ['features', Features],
  ['testimonials', Testimonials],
  ['folders', Folders],
  ['roadmap', Roadmap],
  ['pricing', Pricing],
  ['faq', Faq],
  ['outro', Outro],
];

const nextFrames = (n) =>
  new Promise((resolve) => {
    const step = (k) => (k ? requestAnimationFrame(() => step(k - 1)) : resolve());
    step(n);
  });

const windowLoaded = () =>
  document.readyState === 'complete'
    ? Promise.resolve()
    : new Promise((resolve) => window.addEventListener('load', resolve, { once: true }));

class App extends EventEmitter {
  constructor() {
    super();
    history.scrollRestoration = 'manual';
    this.holds = [];
    const loaderEl = document.querySelector('[data-loader]');
    if (loaderEl) this.loader = new Loader(loaderEl, this);
    this.loadFonts().then(() => this.init());
  }

  async loadFonts() {
    await document.fonts.ready;
  }

  async init() {
    const main = document.querySelector('main');
    if (!main) return;
    if (!this.loader) main.style.visibility = 'visible';

    this.loader?.setWork(0.15);
    this.scroll = new Scroll();
    if (this.loader) this.scroll.lenis.stop();
    this.sizes = new Sizes();
    this.time = new Time();

    const navEl = document.querySelector('.nav');
    if (navEl) this.nav = new Nav(navEl, this);
    this.loader?.setWork(0.25);

    const canvas = document.querySelector('.canvas');
    if (canvas) {
      this.gl = new GL(canvas, this, main);
      this.world = new World(this.gl, this, this.gl.scene, main);
      await this.world.ready;
      this.gl.world = this.world;
      this.gl.loaded = true;
    }

    this.loader?.setWork(0.45);
    this.sizes.on('resize', () => this.trigger('resize'));
    this.time.on('tick', () => this.trigger('tick'));

    for (let i = 0; i < SECTIONS.length; i++) {
      await yieldToMain();
      const [key, SectionCls] = SECTIONS[i];
      try {
        this[key] = new SectionCls(main, this);
      } catch (err) {
        console.warn(`Section ${key} init failed:`, err);
      }
      this.loader?.setWork(0.45 + ((i + 1) / SECTIONS.length) * 0.3);
    }

    await this.loadModules(document);
    this.loader?.setWork(0.85);

    if (this.loader) {
      await this.settle(main);
      await this.loader.setWork(1);
      await this.loader.exit();
    }

    this.loaded = true;
    this.trigger('loaded');
    ScrollTrigger.refresh();
  }

  async loadModules(root) {
    const nodes = [...root.querySelectorAll('[data-module]')];
    for (const el of nodes) {
      const names = el.getAttribute('data-module').split(/\s+/).filter(Boolean);
      for (const name of names) {
        const Cls = MODULES[name];
        if (!Cls) continue;
        try {
          new Cls(el, this, root);
        } catch (err) {
          console.warn(`Module ${name} failed:`, err);
        }
        await yieldToMain();
      }
    }
  }

  holdLoader(promise) {
    if (this.loader && !this.loaded) {
      this.holds.push(Promise.resolve(promise).catch(() => null));
    }
  }

  async settle(main) {
    main.style.visibility = 'visible';
    await this.loader.warm();
    this.loader.setWork(0.9);
    const timeout = new Promise((r) => setTimeout(r, Math.max(0, 6000 - performance.now())));
    await Promise.race([Promise.all([windowLoaded(), ...this.holds]), timeout]);
    const imgs = [...main.querySelectorAll('img')].filter(
      (img) => img.loading !== 'lazy' && img.getClientRects().length > 0 && img.getBoundingClientRect().top < window.innerHeight
    );
    await Promise.race([Promise.allSettled(imgs.map((img) => img.decode())), timeout]);
    ScrollTrigger.refresh();
    await nextFrames(2);
  }
}

new App();
