import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { HERO_SHAPES, SHAPE_NAMES, SHAPE_WEIGHTS } from '../core/heroShapes.js';
import { mountLottie } from '../core/lottieLoader.js';
import { isTouchDevice } from '../core/Sizes.js';

gsap.registerPlugin(SplitText, MorphSVGPlugin);

const ROWS = 3;
const MIN_SCALE = 0.4;
const ROW_PAD = 80;
const EXTRA_GAP = 240;
const CYCLE_EVERY = 3;

export class HeroTitle {
  constructor(main, app) {
    this.main = main;
    this.app = app;
    this.destroyed = false;
    this.instance = this.main.querySelector('.hero');
    this.top = this.instance.querySelector('.hero_top');
    this.bottom = this.instance.querySelector('.hero_bottom');
    this.titles = this.instance.querySelectorAll('.hero_title');
    this.colors = ['#c4f041', '#fa8e66', '#9ec3d5', '#aac2aa'];
    this.currentIndex = 0;
    this.steps = 0;
    this.durationEnter = 0.6;
    this.durationLeave = 0.3;

    this.init();
    this.app.on('heroStep', () => this.onStep());
    this.app.on('translate', (v) => v && this.resize());
    this.app.on('resize', () => this.resize());
    this.app.on('destroy', () => this.destroy());
  }

  init() {
    this.fit();
    this.setSize();
    this.labelObserver = new ResizeObserver(() => this.fitLabels());
    this.labelObserver.observe(this.bottom);
    this.setSplits();
  }

  onStep() {
    if (!this.destroyed && ++this.steps % CYCLE_EVERY === 0) this.showNext();
  }

  showNext() {
    this.prevAnimation?.kill();
    this.currentAnimation?.kill();
    const nextIdx = (this.currentIndex + 1) % this.titles.length;
    const prev = this.pieces[this.currentIndex];
    const next = this.pieces[nextIdx];

    this.pieces.forEach((group) => {
      if (group !== prev && group !== next) {
        gsap.killTweensOf(group);
        gsap.set(group, { autoAlpha: 0 });
      }
    });

    if (prev && prev !== next) {
      gsap.set(prev, { '--enter': 0 });
      this.prevAnimation = gsap.timeline({ defaults: { stagger: 0.02, overwrite: 'auto', duration: this.durationLeave } });
      this.prevAnimation.fromTo(prev, { '--leave': 0 }, { '--leave': 1, autoAlpha: 0, stagger: 0.02, overwrite: 'auto' });
    }

    next.forEach((c) => c.style.setProperty('--deg', `${gsap.utils.random(-8, 8, 2)}deg`));
    this.currentAnimation = gsap.timeline({ defaults: { stagger: 0.02, overwrite: 'auto', duration: this.durationEnter } });
    gsap.set(next, { '--leave': 0, color: gsap.utils.random(this.colors) });
    this.currentAnimation.fromTo(
      next,
      { autoAlpha: 0, '--enter': 1 },
      { autoAlpha: 1, '--enter': 0, stagger: 0.02, overwrite: 'auto', delay: 0.2 }
    );
    this.currentAnimation.to(next, { color: '#000', overwrite: 'auto', duration: this.durationEnter * 0.8 }, '<0.05');
    this.currentIndex = nextIdx;
  }

  stop() {
    this.prevAnimation?.kill();
    this.currentAnimation?.kill();
  }

  setSplits() {
    this.splits = [...this.titles].map((el) => new SplitText(el, { type: 'chars', charsClass: 'hero_title-char', aria: 'none' }));
    const plain = !this.splits.some((s) => s.isSplit);
    gsap.set(this.titles, { clearProps: 'all' });
    this.titles.forEach((el) => el.classList.toggle('hero_title-char', plain));
    this.pieces = plain ? [...this.titles].map((el) => [el]) : this.splits.map((s) => s.chars);
    this.pieces.forEach((group, i) => gsap.set(group, i ? { autoAlpha: 0 } : { clearProps: 'opacity,visibility' }));
    if (plain) return;
    const flat = this.pieces.flat();
    const widths = flat.map((el) => el.getBoundingClientRect().width);
    flat.forEach((el, i) => el.style.setProperty('width', `${widths[i]}px`));
  }

  fit() {
    const st = this.bottom.style;
    st.removeProperty('width');
    st.removeProperty('justify-self');
    this.instance.style.removeProperty('height');
    if (!this.top || !window.matchMedia('(min-width: 1024px)').matches) return;

    const cols = parseFloat(getComputedStyle(this.bottom).getPropertyValue('--hero-cols')) || 11;
    const fullCell = (this.bottom.getBoundingClientRect().width + 2) / cols;
    const cs = getComputedStyle(this.instance);
    const sp = parseFloat(getComputedStyle(document.body).fontSize) / 16;
    const avail = this.instance.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - this.top.offsetHeight;
    const cell = Math.min(fullCell, Math.max(fullCell * MIN_SCALE, (avail - ROW_PAD * sp) / ROWS));
    st.setProperty('--cell', `${cell}px`);
    if (cell < fullCell) {
      st.width = `${cell * cols - 2}px`;
      st.justifySelf = 'center';
      return;
    }
    const extra = avail - cell * ROWS - EXTRA_GAP * sp;
    if (extra > 0) this.instance.style.height = `${this.instance.clientHeight - extra / 2}px`;
  }

  setSize() {
    this.bottomRect = this.bottom.getBoundingClientRect();
    this.instance.style.setProperty('--bottom-left', `${-this.bottomRect.left}px`);
    this.bottom.style.setProperty('--offset-top', `${this.bottom.offsetTop}px`);
  }

  fitLabels() {
    const labels = [...this.instance.querySelectorAll('.hero_label-text')];
    this.instance.classList.remove('is-label-fit');
    const vw = document.documentElement.clientWidth;
    const box = this.bottom.getBoundingClientRect();
    const frame = this.bottom.querySelector('.hero_bottom-absolute-parent')?.getBoundingClientRect() || box;
    const scale = Math.min(
      1,
      ...labels.map((el) => {
        const r = el.getBoundingClientRect();
        if (!r.width) return 1;
        const left = r.left + r.width / 2 < vw / 2;
        const pad = parseFloat(getComputedStyle(el)[left ? 'right' : 'left']) || 0;
        return ((left ? r.right - (frame.left - box.left) : vw - r.left - (box.right - frame.right)) - pad) / r.width;
      })
    );
    if (scale >= 1) return;
    this.instance.style.setProperty('--label-size', `${parseFloat(getComputedStyle(labels[0]).fontSize) * scale}px`);
    this.instance.classList.add('is-label-fit');
  }

  resize() {
    if (this.destroyed) return;
    this.fit();
    this.stop();
    this.splits.forEach((s) => s.revert());
    setTimeout(() => this.setSize(), 10);
    this.setSplits();
    this.currentIndex = 0;
    this.steps = 0;
    this.fitLabels();
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.labelObserver?.disconnect();
    this.stop();
  }
}

export class HeroElements {
  constructor(main, app) {
    this.main = main;
    this.app = app;
    this.instance = this.main.querySelector('.hero-el');
    this.destroyed = false;
    this.inView = true;
    this.cells = [];
    this.frameEdges = { left: 0, right: 0 };
    this.frameLift = 0;
    this.fixed = [];
    this.blocked = new Set();
    this.cols = 0;
    this.rows = 0;
    this.steps = [];
    this.movers = [];
    this.forwardSteps = 3;
    this.hRun = 1;
    this.vRun = 2;
    this.verticalBias = 5;
    this.antiBacktrack = true;
    this.breatheCycles = 4;
    this.stepDuration = 0.5;
    this.stepHold = 0.2;
    this.compactHold = 0.8;
    this.stepStagger = 0;
    this.tumble = 0;
    this.liftScale = 1;
    this.shapeChangesPerStep = 2;
    this.spotlightRadius = 100;
    this.spotlightScale = 0.72;

    this.held = !!(this.app.loader && !this.app.loaded);
    if (this.held) {
      this.app.on('revealed', () => this.release());
      this.app.on('loaded', () => this.release());
    }

    this.init();
    this.app.on('resize', () => this.resize());
    this.app.on('destroy', () => this.destroy());
  }

  release() {
    if (!this.held) return;
    this.held = false;
    if (this.inView !== false) this.tl?.play();
  }

  init() {
    this.setCells();
    this.setCell();
    if (!this.cells.length) return;
    this.startMask();
    this.mountMark();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.generateCompact();
    this.composeSteps();
    this.build();
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) this.startSpotlight();
    this.startVisibility();
  }

  setCells() {
    const pos = (el) => ({ col: parseInt(el.style.gridColumn, 10) || 1, row: parseInt(el.style.gridRow, 10) || 1 });
    const all = [...this.instance.querySelectorAll('.hero-el_cell')];
    all.forEach((el) => {
      const { col, row } = pos(el);
      el.style.setProperty('--col0', col);
      el.style.setProperty('--row0', row);
      el.style.setProperty('--col', col);
      el.style.setProperty('--row', row);
    });
    this.cells = all
      .filter((el) => !el.classList.contains('hero-el_loop'))
      .map((el) => {
        const { col, row } = pos(el);
        return { el, col0: col, row0: row, col, row, compact: col, svg: el.querySelector('svg'), path: el.querySelector('path'), shape: el.dataset.shape };
      });
    this.fixed = all.filter((el) => el.classList.contains('hero-el_loop')).map(pos);
    this.blocked = new Set(this.fixed.map((p) => `${p.col}:${p.row}`));
    const coords = all.map(pos);
    this.cols = Math.max(...coords.map((p) => p.col));
    this.rows = Math.max(...coords.map((p) => p.row));
    this.box = this.instance.closest('.hero_bottom') || this.instance;
    this.box.style.setProperty('--g', 0);
  }

  setCell() {
    if (!this.box) return;
    this.visibleCols = parseFloat(getComputedStyle(this.box).getPropertyValue('--hero-cols')) || 11;
    const cell = (this.box.getBoundingClientRect().width + 2) / this.visibleCols;
    this.instance.closest('.hero_bottom').style.setProperty('--cell', `${cell}px`);
  }

  generateCompact() {
    const span = this.cols - 2;
    const byRow = new Map();
    this.cells.forEach((c) => {
      if (!byRow.has(c.row0)) byRow.set(c.row0, []);
      byRow.get(c.row0).push(c);
    });
    const fixedByRow = new Map();
    this.fixed.forEach((f) => {
      if (!fixedByRow.has(f.row)) fixedByRow.set(f.row, new Set());
      fixedByRow.get(f.row).add(f.col);
    });
    byRow.forEach((rowCells, row) => {
      rowCells.sort((a, b) => a.col0 - b.col0);
      const fixCols = [...(fixedByRow.get(row) || [])].sort((a, b) => a - b);
      if (!fixCols.length) {
        let start = 2 + Math.floor((span - rowCells.length) / 2);
        rowCells.forEach((c) => (c.compact = start++));
        return;
      }
      const first = fixCols[0];
      const last = fixCols[fixCols.length - 1];
      let c = first - 1;
      rowCells.filter((x) => x.col0 < first).reverse().forEach((x) => (x.compact = c--));
      c = last + 1;
      rowCells.filter((x) => x.col0 > last).forEach((x) => (x.compact = c++));
      rowCells.filter((x) => x.col0 > first && x.col0 < last).forEach((x) => (x.compact = x.col0));
    });
    this.movers = this.cells.filter((c) => c.compact !== c.col0);
  }

  genShuffle() {
    const key = (c, r) => `${c}:${r}`;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const shuffle = (arr) => {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    };
    this.cells.forEach((c) => {
      c.col = c.col0;
      c.row = c.row0;
    });
    const map = new Map();
    this.cells.forEach((c, i) => map.set(key(c.col, c.row), i));
    let lastDir = new Map();
    const empties = () => {
      const out = [];
      for (let r = 1; r <= this.rows; r++) {
        for (let c = 1; c <= this.cols; c++) {
          if (!map.has(key(c, r)) && !this.blocked.has(key(c, r))) out.push([c, r]);
        }
      }
      return out;
    };
    const inBounds = (c, r) => c >= 1 && c <= this.cols && r >= 1 && r <= this.rows;
    const pickDir = (opts, c, r) => {
      const candidates = [];
      opts.forEach(([dx, dy]) => {
        const idx = map.get(key(c + dx, r + dy));
        if (this.antiBacktrack && lastDir.has(idx)) {
          const [px, py] = lastDir.get(idx);
          if (px === dx && py === dy) return;
        }
        candidates.push({ dir: [dx, dy], weight: dy === 0 ? 1 : this.verticalBias });
      });
      if (!candidates.length) return null;
      let total = candidates.reduce((s, x) => s + x.weight, 0);
      let roll = Math.random() * total;
      for (const x of candidates) {
        roll -= x.weight;
        if (roll < 0) return x.dir;
      }
      return candidates[candidates.length - 1].dir;
    };

    const forward = [];
    for (let s = 0; s < this.forwardSteps; s++) {
      const used = new Set();
      const moves = [];
      shuffle(empties()).forEach(([c, r]) => {
        const opts = dirs.filter(([dx, dy]) => map.has(key(c + dx, r + dy)) && !used.has(key(c + dx, r + dy)));
        const dir = pickDir(opts, c, r);
        if (!dir) return;
        const [dx, dy] = dir;
        const maxRun = dy === 0 ? this.hRun : this.vRun;
        let cc = c + dx;
        let rr = r + dy;
        let count = 0;
        while (count < maxRun && inBounds(cc, rr) && map.has(key(cc, rr)) && !used.has(key(cc, rr))) {
          count++;
          moves.push({ index: map.get(key(cc, rr)), fromCol: cc, fromRow: rr, col: cc - dx, row: rr - dy });
          used.add(key(cc, rr));
          cc += dx;
          rr += dy;
        }
      });
      moves.forEach((m) => map.delete(key(m.fromCol, m.fromRow)));
      const nextLast = new Map();
      moves.forEach((m) => {
        map.set(key(m.col, m.row), m.index);
        this.cells[m.index].col = m.col;
        this.cells[m.index].row = m.row;
        nextLast.set(m.index, [m.col - m.fromCol, m.row - m.fromRow]);
      });
      lastDir = nextLast;
      forward.push(moves);
    }

    const back = [];
    for (let i = this.forwardSteps - 1; i >= 0; i--) {
      back.push(forward[i].map((m) => ({ index: m.index, fromCol: m.col, fromRow: m.row, col: m.fromCol, row: m.fromRow })));
    }
    this.cells.forEach((c) => {
      c.col = c.col0;
      c.row = c.row0;
    });
    return [...forward, ...back];
  }

  compactMoves(enter) {
    return this.movers.map((c) => {
      const idx = this.cells.indexOf(c);
      return enter
        ? { index: idx, fromCol: c.col0, fromRow: c.row0, col: c.compact, row: c.row0 }
        : { index: idx, fromCol: c.compact, fromRow: c.row0, col: c.col0, row: c.row0 };
    });
  }

  composeSteps() {
    this.steps = [];
    for (let i = 0; i < this.breatheCycles; i++) {
      const shuffles = this.genShuffle().map((moves) => ({ moves, frame: null, stagger: this.stepStagger, hold: this.stepHold }));
      this.steps.push(
        ...shuffles,
        { moves: this.compactMoves(true), frame: 1, stagger: 0, hold: this.compactHold },
        { moves: this.compactMoves(false), frame: 0, stagger: 0, hold: this.stepHold }
      );
    }
  }

  build() {
    this.tl?.kill();
    this.cells.forEach((c) => {
      c.el.style.setProperty('--col', c.col0);
      c.el.style.setProperty('--row', c.row0);
      c.el.style.setProperty('--s', 1);
      c.el.style.setProperty('--r', 0);
    });
    this.box.style.setProperty('--g', 0);
    this.tl = gsap.timeline({ repeat: -1, paused: this.held, defaults: { duration: this.stepDuration, ease: 'power2.inOut' } });
    let t = 0;
    this.steps.forEach((step) => {
      const end = this.addStep(step.moves, t, step.stagger);
      if (step.frame !== null) this.tl.to(this.box, { '--g': step.frame, duration: this.stepDuration }, t);
      this.tl.call(() => this.morphStep(), null, t);
      this.tl.call(() => this.app.trigger('heroStep'), null, t);
      t = end + step.hold;
    });
  }

  addStep(moves, start, stagger) {
    let end = start;
    moves.forEach((m, i) => {
      const cell = this.cells[m.index];
      const t = start + i * stagger;
      this.tl.to(cell.el, { '--col': m.col, '--row': m.row }, t);
      end = Math.max(end, t + this.stepDuration);
    });
    return end;
  }

  morphStep() {
    const pool = this.cells.filter((c) => c.path);
    const n = Math.min(this.shapeChangesPerStep, pool.length);
    for (let i = 0; i < n; i++) {
      const cell = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
      const nextShape = this.pickShape(cell.shape);
      cell.shape = nextShape;
      gsap.to(cell.path, { morphSVG: HERO_SHAPES[nextShape], duration: this.stepDuration, ease: 'power2.inOut', overwrite: 'auto' });
    }
  }

  pickShape(curr) {
    const opts = SHAPE_NAMES.filter((s) => s !== curr);
    const total = opts.reduce((s, k) => s + (SHAPE_WEIGHTS[k] || 1), 0);
    let roll = Math.random() * total;
    for (const s of opts) {
      roll -= SHAPE_WEIGHTS[s] || 1;
      if (roll < 0) return s;
    }
    return opts[opts.length - 1];
  }

  cacheCenters() {
    for (const c of this.cells) {
      const r = c.svg.getBoundingClientRect();
      c.cx = r.left + r.width / 2;
      c.cy = r.top + r.height / 2;
    }
  }

  startSpotlight() {
    this.mouse = { x: -9999, y: -9999 };
    this.bounds = this.instance.getBoundingClientRect();
    this.spotlightActive = false;
    this.spotFrame = 0;
    this.cells.forEach((c) => {
      const sx = gsap.quickTo(c.svg, 'scaleX', { duration: 0.4, ease: 'power3.out' });
      const sy = gsap.quickTo(c.svg, 'scaleY', { duration: 0.4, ease: 'power3.out' });
      c.scaleTo = (v) => {
        sx(v);
        sy(v);
      };
    });
    this.onPointerMove = (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    };
    this.onScroll = () => {
      this.bounds = this.instance.getBoundingClientRect();
    };
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('scroll', this.onScroll, { passive: true });
    this.spotlightTick = () => {
      if (!this.inView) return;
      const b = this.bounds;
      const r = this.spotlightRadius;
      if (!(this.mouse.x >= b.left - r && this.mouse.x <= b.right + r && this.mouse.y >= b.top - r && this.mouse.y <= b.bottom + r)) {
        if (this.spotlightActive) {
          this.cells.forEach((c) => c.scaleTo(1));
          this.spotlightActive = false;
        }
        return;
      }
      if (!this.spotlightActive) {
        this.cacheCenters();
        this.spotFrame = 0;
        this.spotlightActive = true;
      } else if ((this.spotFrame = (this.spotFrame + 1) & 3) === 0) {
        this.cacheCenters();
      }
      for (const c of this.cells) {
        const d = Math.hypot(c.cx - this.mouse.x, c.cy - this.mouse.y);
        c.scaleTo(gsap.utils.clamp(this.spotlightScale, 1, gsap.utils.mapRange(0, r, this.spotlightScale, 1, d)));
      }
    };
    gsap.ticker.add(this.spotlightTick);
  }

  startVisibility() {
    this.observer = new IntersectionObserver(
      ([e]) => {
        this.inView = e.isIntersecting;
        if (e.isIntersecting && !this.held) this.tl?.play();
        else this.tl?.pause();
      },
      { rootMargin: '120px' }
    );
    this.observer.observe(this.instance);
  }

  startMask() {
    this.yLines = this.box ? [...this.box.querySelectorAll('.hero_bottom-y-line')] : [];
    if (this.yLines.length < 2 || !this.startFrame()) return;
    this.maskLastScroll = null;
    this.maskKey = null;
    this.maskDirtyFrames = 0;
    this.maskTick = () => {
      if (!this.inView) return;
      const sc = this.app.scroll?.lenis?.animatedScroll ?? 0;
      const st = this.heroSection.style;
      const key = `${this.box.style.getPropertyValue('--g')}|${st.getPropertyValue('--reveal')}|${st.getPropertyValue('--hero-mask')}`;
      if (this.maskDirtyFrames > 0 || sc !== this.maskLastScroll || key !== this.maskKey) {
        if (this.maskDirtyFrames > 0) this.maskDirtyFrames--;
        this.maskLastScroll = sc;
        this.maskKey = key;
        this.syncFrame();
        this.syncMask();
      }
    };
    gsap.ticker.add(this.maskTick);
  }

  mountMark() {
    const el = this.instance.querySelector('.hero-el_mark');
    const travels = getComputedStyle(this.instance).getPropertyValue('--hero-travel').trim() !== '0';
    if (el && !travels) mountLottie(el, { path: '/lotties/logo-loop.json', frame: 21 });
  }

  syncMask() {
    if (this.cssGrid) return this.syncCssGrid();
    const grid = this.app.gl?.world?.grid;
    if (!grid || grid.following) return;
    grid.autoClip = false;
    const w = this.app.sizes.width;
    const box = this.box.getBoundingClientRect();
    grid.clip.left = this.frameEdges.left;
    grid.clip.right = w - this.frameEdges.right;
    grid.clip.top = box.bottom - this.frameLift;
    grid.clip.bottom = 0;
  }

  syncCssGrid() {
    const b = this.cssGridBox;
    const clip = `inset(${this.frameBox.bottom - this.frameLift - b.top}px ${b.right - this.frameEdges.right}px 0px ${this.frameEdges.left - b.left}px)`;
    if (clip !== this.cssGridClip) {
      this.cssGridClip = clip;
      this.cssGrid.style.setProperty('--grid-clip', clip);
    }
  }

  measureCssGrid(box, scrollY) {
    const d = this.main.querySelector('.distraction');
    const intro = this.main.querySelector('.intro');
    const endY = d ? d.getBoundingClientRect().top + window.innerHeight : intro?.getBoundingClientRect().bottom;
    const st = this.cssGrid.style;
    if (endY) st.setProperty('--grid-depth', `${endY - box.bottom}px`);
    const r = this.cssGrid.getBoundingClientRect();
    const top = r.top + scrollY;
    const dpr = window.devicePixelRatio || 1;
    this.cssGridBox = { left: r.left, right: r.right, top };
    this.cssGridClip = null;
    st.setProperty('--grid-x', `${-r.left}px`);
    st.setProperty('--grid-y', `${Math.round(top * dpr) / dpr - top}px`);
  }

  startFrame() {
    const abs = this.box.querySelector('.hero_bottom-absolute-parent');
    this.heroSection = this.box.closest('.hero');
    this.clip = this.instance.closest('.hero-el-clip');
    if (!abs || !this.heroSection || !this.clip) return false;
    this.framePieces = [...abs.querySelectorAll('.hero_bottom-x-line, .hero_bottom-y-line, .hero_label')].map((el) => ({
      el,
      x: 0,
      y: 0,
      line: el.classList.contains('hero_bottom-y-line'),
    }));
    this.measureFrame();
    this.syncFrame();
    return true;
  }

  measureFrame() {
    const box = this.box.getBoundingClientRect();
    const clip = this.clip.getBoundingClientRect();
    const sy = window.scrollY;
    const cx = (box.left + box.right) / 2;
    this.frameBox = { left: box.left, right: box.right, bottom: box.bottom + sy };
    this.cssGrid = isTouchDevice() ? this.box.querySelector('.hero_grid') : null;
    if (this.cssGrid) this.measureCssGrid(box, sy);
    this.clipBox = { left: clip.left, right: clip.right };
    this.framePieces.forEach((p) => {
      const r = p.el.getBoundingClientRect();
      const [tx, ty] = getComputedStyle(p.el)
        .translate.split(' ')
        .map((v, i) => (v.endsWith('%') ? (parseFloat(v) / 100) * (i ? r.height : r.width) : parseFloat(v) || 0));
      const lx = r.left - p.x - (tx || 0);
      const ty0 = r.top + sy - p.y - (ty || 0);
      p.side = r.width > box.width ? null : lx + r.width / 2 < cx ? 'left' : 'right';
      p.offX = p.side ? lx - box[p.side] : 0;
      p.low = r.height < box.height && ty0 > box.top + sy + box.height / 2;
      p.offY = ty0 - this.frameBox.bottom;
    });
    const leftLine = this.framePieces.find((p) => p.line && p.side === 'left');
    const rightLine = this.framePieces.find((p) => p.line && p.side === 'right');
    this.frameLines = {
      left: leftLine?.offX ?? 0,
      right: rightLine ? rightLine.offX + rightLine.el.getBoundingClientRect().width : 0,
    };
  }

  syncFrame() {
    const hs = this.heroSection.style;
    const g = parseFloat(this.box.style.getPropertyValue('--g')) || 0;
    const rev = parseFloat(hs.getPropertyValue('--reveal')) || 0;
    const mask = parseFloat(hs.getPropertyValue('--hero-mask')) || 0;
    const cell = parseFloat(this.box.style.getPropertyValue('--cell')) || 0;
    const { left, right, bottom } = this.frameBox;
    const shift = ((g - ((this.cols - this.visibleCols) / 2) * rev) * (right - left)) / this.visibleCols;
    const edges = { left: left + shift, right: right - shift };
    const dpr = window.devicePixelRatio || 1;
    const snap = (v) => Math.round(v * dpr) / dpr;

    this.frameLift = mask * cell * 2;
    this.frameEdges = { left: edges.left + this.frameLines.left, right: edges.right + this.frameLines.right };
    this.framePieces.forEach((p) => {
      const dx = p.side ? snap(edges[p.side] + p.offX) - snap(this.frameBox[p.side] + p.offX) : 0;
      const dy = p.low ? snap(bottom - this.frameLift + p.offY) - snap(bottom + p.offY) : 0;
      if (dx !== p.x || dy !== p.y) {
        p.x = dx;
        p.y = dy;
        p.el.style.transform = dx || dy ? `translate(${dx}px, ${dy}px)` : '';
      }
    });
    const cp = `inset(0px ${this.clipBox.right - snap(edges.right)}px ${this.frameLift}px ${snap(edges.left) - this.clipBox.left}px)`;
    if (cp !== this.clipPath) {
      this.clipPath = cp;
      this.clip.style.clipPath = cp;
    }
  }

  resize() {
    if (this.destroyed) return;
    this.setCell();
    if (this.framePieces) this.measureFrame();
    this.mountMark();
    this.maskDirtyFrames = 30;
    this.bounds = this.instance.getBoundingClientRect();
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.tl?.kill();
    this.observer?.disconnect();
    if (this.spotlightTick) gsap.ticker.remove(this.spotlightTick);
    if (this.maskTick) gsap.ticker.remove(this.maskTick);
    if (this.onPointerMove) window.removeEventListener('pointermove', this.onPointerMove);
    if (this.onScroll) window.removeEventListener('scroll', this.onScroll);
    this.cells.forEach((c) => {
      gsap.killTweensOf(c.path);
      gsap.killTweensOf(c.svg);
    });
  }
}
