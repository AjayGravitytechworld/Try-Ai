import { Renderer, Camera, Transform, Vec2 } from 'ogl';
import EventEmitter from '../core/EventEmitter.js';
import { hasPendingGPU, hideCanvas, showCanvas } from '../core/gpuIdle.js';

class GLCamera {
  constructor(app, gl) {
    this.app = app;
    this.gl = gl;
    this.sizes = this.app.sizes;
    this.fovNum = 1200;
    this.fov = Math.atan(this.sizes.height / 2 / this.fovNum) * 2 * (180 / Math.PI);
    const ctx = this.gl.renderer.instance.gl;
    this.instance = new Camera(ctx, {
      fov: this.fov,
      aspect: this.sizes.width / this.sizes.height,
      near: 1,
      far: 2000,
    });
    this.instance.position.z = this.fovNum;
  }

  resize() {
    this.fov = Math.atan(this.sizes.height / 2 / this.fovNum) * 2 * (180 / Math.PI);
    this.instance.fov = this.fov;
    this.instance.perspective({ aspect: this.sizes.width / this.sizes.height });
  }
}

class GLRenderer {
  constructor(app, gl) {
    this.app = app;
    this.gl = gl;
    this.canvas = this.gl.canvas;
    this.sizes = this.app.sizes;
    this.ratio = Math.min(this.sizes.pixelRatio, 1.5);
    this.scene = this.gl.scene;

    hideCanvas(this.canvas);
    this.instance = new Renderer({
      canvas: this.canvas,
      width: this.sizes.width,
      height: this.sizes.height,
      dpr: this.ratio,
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      powerPreference: 'low-power',
    });
    this.context = this.instance.gl;
    this.context.clearColor(0, 0, 0, 0);
  }

  resize() {
    this.instance.setSize(this.sizes.width, this.sizes.height);
  }

  update(scissor) {
    const cam = this.gl.camera.instance;
    if (!scissor) {
      this.instance.render({ scene: this.scene, camera: cam });
      return;
    }
    const gl = this.context;
    const dpr = this.instance.dpr;
    const x0 = Math.max(0, Math.floor(scissor.left * dpr) - 1);
    const y0 = Math.max(0, Math.floor(scissor.bottom * dpr) - 1);
    const x1 = Math.min(gl.drawingBufferWidth, Math.ceil(scissor.right * dpr) + 1);
    const y1 = Math.min(gl.drawingBufferHeight, Math.ceil(scissor.top * dpr) + 1);
    this.instance.bindFramebuffer();
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (x1 <= x0 || y1 <= y0) return;
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(x0, y0, x1 - x0, y1 - y0);
    this.instance.render({ scene: this.scene, camera: cam, clear: false });
    gl.disable(gl.SCISSOR_TEST);
  }
}

export default class GL extends EventEmitter {
  constructor(canvas, app, main) {
    super();
    this.app = app;
    this.main = main;
    this.scroll = this.app.scroll.lenis;
    this.sizes = this.app.sizes;
    this.canvas = canvas;
    this.scene = new Transform();
    this.loaded = false;
    this.renderer = new GLRenderer(this.app, this);
    this.camera = new GLCamera(this.app, this);
    this.mouse = new Vec2();
    this.paused = false;
    this.contextLost = false;

    this.app.on('tick', () => this.update());
    this.app.on('resize', () => this.resize());
    this.app.on('destroy', () => this.destroy());
    window.addEventListener('mousemove', (e) => this.onMouseMove(e));
    this.scroll.on('scroll', (e) => this.setScroll(e));

    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.contextLost = true;
    });
    this.canvas.addEventListener('webglcontextrestored', () => {
      this.contextLost = false;
      this.renderer.resize();
    });
  }

  onMouseMove(e) {
    this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.mouse.y = (e.clientY / window.innerHeight) * -2 + 1;
    if (!this.paused && this.world && this.loaded) {
      this.world.onMouseMove(e, this.mouse);
    }
  }

  setScroll(e) {
    if (this.world && this.loaded) this.world.setScroll(e);
  }

  resize() {
    this.camera.resize();
    this.renderer.resize();
    if (this.world && this.loaded) {
      setTimeout(() => {
        if (this.world && this.loaded) this.world.resize();
      }, 10);
    }
  }

  update() {
    if (this.contextLost || this.paused || hasPendingGPU()) return;
    if (!this.revealed) {
      showCanvas(this.canvas);
      this.revealed = true;
    }
    const ready = this.world && this.loaded;
    const dirty = ready ? this.world.update() : false;
    const sig = ready ? this.world.signature?.() ?? performance.now() : '';
    const now = performance.now();
    if (!dirty && sig === this.signature && now - this.rendered < 1000) return;
    this.signature = sig;
    this.rendered = now;
    this.renderer.update(ready ? this.world.scissor?.() : null);
  }

  destroy() {
    this.world?.destroy();
    this.world = null;
    this.loaded = false;
  }
}
