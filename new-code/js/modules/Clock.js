import { HERO_SHAPES, SHAPE_NAMES } from '../core/heroShapes.js';
import { waitForGPUIdle } from '../core/gpuIdle.js';
import ClockWebGL from './ClockWebGL.js';

const PALETTE = ['#bce6fa', '#fa8e66', '#f3bd77', '#c4f041', '#aac2aa', '#e0f661'];
const PARAMS = {
  timeScale: 11,
  count: 84,
  size: 0.07,
  sizeVariance: 0.1,
  drawScale: 1,
  gravity: 2000,
  wind: 0.3,
  sweep: 1.45,
  sweepAll: false,
  relax: 0.7,
  contactDamping: 6,
  contactFriction: 0.5,
  spin: 1.5,
  spinDrag: 3.2,
  spinContactDrag: 7,
  maxSpin: 11,
  sleep: 14,
  jitter: 0,
  drag: 1.5,
  restitution: 0.24,
  friction: 0.23,
  maxSpeed: 1350,
  rim: 0.498,
  handWidth: 1,
  handBand: 0,
  pushLimit: 150,
  pointerRadius: 0.22,
  pointerPush: 0,
  pointerSweep: 0,
  fluidForce: 30,
  fluidSplat: 2500,
  fluidRadius: 0.8,
  fluidCurl: 14,
  fluidFade: 0.95,
};

const HAND_LENGTHS = { hour: 0.55, minute: 0.68, second: 0.86 };
const ROWS = Math.ceil(SHAPE_NAMES.length / 4);

function buildAtlas(cellSize = 128) {
  const canvas = document.createElement('canvas');
  canvas.width = 4 * cellSize;
  canvas.height = ROWS * cellSize;
  const ctx = canvas.getContext('2d');
  const pad = cellSize * 0.02;
  SHAPE_NAMES.forEach((name, idx) => {
    const col = idx % 4;
    const row = Math.floor(idx / 4);
    ctx.save();
    ctx.translate(col * cellSize + pad, row * cellSize + pad);
    ctx.scale((cellSize - pad * 2) / 100, (cellSize - pad * 2) / 100);
    ctx.fillStyle = '#fff';
    ctx.fill(new Path2D(HERO_SHAPES[name]));
    ctx.restore();
  });
  return { canvas, cols: 4, rows: ROWS, count: SHAPE_NAMES.length, cell: cellSize };
}

const FIXED_DT = 1 / 240;
const MAX_STEPS = 8;
const FLUID_IDLE = 2500;
const MAX_TEX = 1024;

export default class Clock {
  constructor(instance, app) {
    this.instance = instance;
    this.app = app;
    this.destroyed = false;
    this.canvas = this.instance.querySelector('.clock_canvas');
    this.handEls = {
      hour: this.instance.querySelector('.clock_hand--hour'),
      minute: this.instance.querySelector('.clock_hand--minute'),
      second: this.instance.querySelector('.clock_hand--second'),
    };
    this.params = { ...PARAMS };
    this.clockMs = Date.now();
    this.hands = {};
    for (const k of Object.keys(HAND_LENGTHS)) {
      this.hands[k] = { angle: 0, omega: 0, length: HAND_LENGTHS[k] };
    }
    this.pointer = { x: 0, y: 0, vx: 0, vy: 0, t: 0, active: false };
    this.fluid = { last: null, splat: null, input: -Infinity };
    this.inView = false;
    this.backend = null;

    this.updateHands();
    this.app.on('destroy', () => this.destroy());
    if (this.canvas) this.app.holdLoader?.(this.init());
  }

  async init() {
    this.size = this.instance.clientWidth || 460;
    this.dpr = this.pixelRatio();
    const cell = Math.round(Math.min(128, Math.max(48, this.size * this.params.size * this.dpr * 2)));
    this.atlas = buildAtlas(cell);

    const backend = new ClockWebGL(this.canvas, {
      size: this.size,
      dpr: this.dpr,
      count: this.params.count,
      palette: PALETTE,
      atlas: this.atlas,
      params: this.params,
    });
    if (await backend.init()) {
      this.backend = backend;
    } else {
      backend.destroy?.();
    }

    if (this.destroyed) {
      this.backend?.destroy();
      return;
    }
    if (!this.backend) return;

    this.warm();

    if (!this.app.sizes?.isMobile) {
      this.onPointerMove = (e) => {
        const r = this.instance.getBoundingClientRect();
        const now = performance.now();
        const dt = Math.min(now - this.pointer.t, 100);
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        if (this.pointer.t > 0 && dt > 0) {
          this.pointer.vx = (x - this.pointer.x) / dt;
          this.pointer.vy = (y - this.pointer.y) / dt;
        }
        this.pointer.x = x;
        this.pointer.y = y;
        this.pointer.t = now;
        this.pointer.active = true;
        this.feedFluid(x, y, now);
      };
      window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    }

    this.observer = new IntersectionObserver((entries) => {
      this.inView = entries[0].isIntersecting;
    }, { rootMargin: '15%' });
    this.observer.observe(this.instance);

    this.onTick = () => this.update();
    this.onResize = () => this.resize();
    this.app.on('tick', this.onTick);
    this.app.on('resize', this.onResize);
  }

  warm() {
    this.backend.step(FIXED_DT, {
      hands: this.hands,
      pointer: this.pointer,
      params: this.params,
      fluid: { splat: null, active: true, dt: FIXED_DT },
      steps: 1,
    });
    this.backend.render();
    if (this.backend.gl) this.app.holdLoader?.(waitForGPUIdle(this.backend.gl));
  }

  feedFluid(x, y, now) {
    const f = this.fluid;
    if (x < 0 || y < 0 || x > this.size || y > this.size) {
      f.last = null;
      return;
    }
    const nx = x / this.size;
    const ny = 1 - y / this.size;
    if (f.last) {
      const s = this.params.fluidSplat;
      f.splat = {
        x: nx,
        y: ny,
        dx: (f.splat?.dx ?? 0) + (nx - f.last.x) * s,
        dy: (f.splat?.dy ?? 0) + (ny - f.last.y) * s,
      };
      f.input = now;
    }
    f.last = { x: nx, y: ny };
  }

  update() {
    if (this.destroyed || !this.backend || !this.inView) return;
    const dt = Math.min(this.app.time?.delta ?? 16.666, 33) / 1000;
    this.clockMs += dt * 1000 * this.params.timeScale;
    this.updateHands();
    this.simTime = Math.min((this.simTime ?? 0) + dt, FIXED_DT * MAX_STEPS);
    const steps = Math.floor(this.simTime / FIXED_DT);
    this.simTime -= steps * FIXED_DT;
    const fluid = {
      splat: this.fluid.splat,
      active: performance.now() - this.fluid.input < FLUID_IDLE,
      dt,
    };
    this.fluid.splat = null;
    this.backend.step(FIXED_DT, { hands: this.hands, pointer: this.pointer, params: this.params, fluid, steps });
    this.backend.render();
    this.pointer.vx *= 0.85;
    this.pointer.vy *= 0.85;
  }

  updateHands() {
    const d = new Date(this.clockMs);
    const s = d.getSeconds() + d.getMilliseconds() / 1000;
    const m = d.getMinutes() + s / 60;
    const h = (d.getHours() % 12) + m / 60;
    const scale = this.params.timeScale;
    this.setHand('second', (s / 60) * Math.PI * 2, ((Math.PI * 2) / 60) * scale);
    this.setHand('minute', (m / 60) * Math.PI * 2, ((Math.PI * 2) / 3600) * scale);
    this.setHand('hour', (h / 12) * Math.PI * 2, ((Math.PI * 2) / 43200) * scale);
  }

  setHand(name, angle, omega) {
    const hand = this.hands[name];
    hand.angle = angle;
    hand.omega = omega;
    const el = this.handEls[name];
    if (el) el.style.transform = `translateX(-50%) rotate(${angle}rad)`;
  }

  resize() {
    if (this.destroyed || !this.backend) return;
    const w = this.instance.clientWidth;
    if (!w || Math.abs(w - this.size) < 2) return;
    this.size = w;
    this.dpr = this.pixelRatio();
    this.backend.resize(this.size, this.dpr);
  }

  pixelRatio() {
    return Math.min(window.devicePixelRatio || 1, 3, MAX_TEX / this.size);
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.observer?.disconnect();
    if (this.onPointerMove) window.removeEventListener('pointermove', this.onPointerMove);
    this.backend?.destroy();
    this.backend = null;
  }
}
