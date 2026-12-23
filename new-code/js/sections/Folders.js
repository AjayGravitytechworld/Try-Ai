import gsap from 'gsap';
import { bindGridBand } from './gridBand.js';

const STEP_Y = 88;
const BASE_Y = -240;
const INITIAL_COUNT = 12;
const SLIDE_COUNT = 8;
const PAUSE_DUR = 1.4;
const FLIP_MAP = {
  'folder-204': true,
  'folder-205': false,
  'folder-206': true,
  'folder-207': true,
  'folder-208': false,
  'folder-209': true,
  'folder-196': false,
};

const GROUPS = [
  { x: 728, assets: ['folder-204', 'folder-207'] },
  { x: 410, assets: ['folder-205', 'folder-208'] },
  { x: 101, assets: ['folder-206', 'folder-209', 'folder-196'] },
];

export default class Folders {
  constructor(main, app) {
    this.main = main;
    this.app = app;
    this.instance = this.main.querySelector('.folders');
    if (!this.instance) return;

    this.tile = this.instance.querySelector('.folders_tile');
    this.stack = this.instance.querySelector('.folders_stack');
    this.items = [...this.instance.querySelectorAll('.folders_item')].map((el, i) => ({
      el,
      img: el.querySelector('img'),
      label: el.querySelector('.folders_label'),
      slot: i,
    }));
    this.setters = new Map();
    this.assetIndex = GROUPS.map(() => 0);
    this.active = null;
    this.count = 0;
    this.destroyed = false;

    this.init();
    this.app.on('destroy', () => this.destroy());
  }

  init() {
    this.gridTrigger = bindGridBand(this.app, this.instance);
    this.addSpares();
    this.refresh();

    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      this.onMove = (e) => {
        const r = this.tile.getBoundingClientRect();
        const scale = r.width / 910;
        const py = e.clientY - r.top;
        let idx = 0;
        this.tops.forEach((topY, i) => {
          if (topY * scale <= py) idx = i;
        });
        this.items.forEach(({ el }, i) => this.setter(el)(i > idx ? 70 : 0));
      };
      this.onLeave = () => this.items.forEach(({ el }) => this.setter(el)(0));
      this.tile.addEventListener('mousemove', this.onMove);
      this.tile.addEventListener('mouseleave', this.onLeave);
    }

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.observer = new IntersectionObserver(
        ([e]) => (e.isIntersecting ? this.play() : this.active?.pause()),
        { rootMargin: '10%' }
      );
      this.observer.observe(this.tile);
    }
  }

  setter(el) {
    if (!this.setters.has(el)) {
      this.setters.set(el, gsap.quickTo(el, '--hover', { duration: 0.6, ease: 'power3.out' }));
    }
    return this.setters.get(el);
  }

  play() {
    if (this.active) this.active.resume();
    else this.step();
  }

  dress(item, prevAsset) {
    const gIdx = GROUPS.findIndex((g) => g.assets.includes(prevAsset));
    const nextGroup = gIdx < 0 ? item.slot % GROUPS.length : (gIdx + 1) % GROUPS.length;
    const grp = GROUPS[nextGroup];
    const asset = grp.assets[this.assetIndex[nextGroup]++ % grp.assets.length];
    item.asset = asset;
    item.img.src = `/folders/${asset}.svg`;
    item.img.classList.toggle('-scale-x-100', !!FLIP_MAP[asset]);
    if (!item.label) {
      item.label = document.createElement('span');
      item.label.className = 'folders_label absolute top-21 font-hand';
      item.label.textContent = 'Project';
      item.el.append(item.label);
    }
    item.label.style.setProperty('--x', grp.x);
    item.el.style.setProperty('--top', BASE_Y + STEP_Y * item.slot);
  }

  addSpares() {
    const template = this.items[this.items.length - 1].el;
    this.items.forEach((item) => {
      item.asset = (item.img.getAttribute('src').match(/folder-\d+/) || [])[0];
    });
    for (let i = 0; i < SLIDE_COUNT; i++) {
      const clone = template.cloneNode(true);
      const item = { el: clone, img: clone.querySelector('img'), label: clone.querySelector('.folders_label'), slot: INITIAL_COUNT + i };
      this.dress(item, this.items[this.items.length - 1].asset);
      this.stack.append(clone);
      this.items.push(item);
    }
  }

  refresh() {
    this.items.sort((a, b) => a.slot - b.slot);
    this.tops = this.items.map(({ slot }) => BASE_Y + STEP_Y * slot);
  }

  step() {
    this.count++;
    if (this.count % 3 === 0) this.slide(SLIDE_COUNT, 1.5, 0.02);
    else this.slide(gsap.utils.random([2, 3]), 1.1, 0.025);
  }

  slide(count, duration, stagger) {
    const tl = gsap.timeline({
      onComplete: () => {
        this.recycle(count);
        this.step();
      },
    });
    [...this.items].reverse().forEach((item, i) => {
      tl.to(item.el, { '--top': BASE_Y + STEP_Y * (item.slot - count), duration, ease: 'power3.inOut' }, i * stagger);
    });
    tl.to({}, { duration: PAUSE_DUR });
    this.active = tl;
  }

  recycle(count) {
    this.items.forEach((item) => (item.slot -= count));
    const moved = this.items.filter((item) => item.slot < 0).sort((a, b) => a.slot - b.slot);
    const freeSlots = [];
    for (let s = 0; s < 20; s++) {
      if (!this.items.some((item) => item.slot === s)) freeSlots.push(s);
    }
    moved.forEach((item, i) => {
      item.slot = freeSlots[i];
      const prev = this.items.find((x) => x.slot === item.slot - 1);
      this.dress(item, prev?.asset);
    });
    this.items.sort((a, b) => a.slot - b.slot).forEach((item) => this.stack.append(item.el));
    this.refresh();
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.gridTrigger?.kill();
    this.active?.kill();
    this.observer?.disconnect();
    this.tile?.removeEventListener('mousemove', this.onMove);
    this.tile?.removeEventListener('mouseleave', this.onLeave);
  }
}
