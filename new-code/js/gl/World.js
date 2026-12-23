import Fluid from './Fluid.js';
import Grid from './Grid.js';
import Reveal from './Reveal.js';
import Footer from './Footer.js';
import Paper from './Paper.js';
import { waitForGPUIdle } from '../core/gpuIdle.js';

export default class World {
  constructor(gl, app, scene, main) {
    this.gl = gl;
    this.app = app;
    this.scene = scene;
    this.main = main;
    this.sizes = this.app.sizes;
    this.renderer = this.gl.renderer.instance;
    this.camera = this.gl.camera.instance;
    this.ready = new Promise((resolve) => {
      this.readyResolve = resolve;
    });
    this.init();
  }

  init() {
    if (!this.sizes.isMobile) {
      this.fluid = new Fluid(this.app, this.gl);
    }
    this.grid = new Grid(this.app, this.gl, this.scene);
    this.reveal = new Reveal(this.app, this.gl, this.scene);
    this.footer = new Footer(this.app, this.gl, this.scene, this.main?.querySelector('[data-footer-trigger]'));
    this.paper = new Paper(this.app, this.gl, this.scene, this.main?.querySelector('[data-pricing]'));
    this.warm();
    this.app.holdLoader?.(waitForGPUIdle(this.renderer.gl));
    this.readyResolve();
  }

  warm() {
    const meshes = [this.grid, this.reveal, this.footer].map((m) => m?.mesh).filter((m) => m && !m.visible);
    meshes.forEach((m) => (m.visible = true));
    const ctx = this.renderer.gl;
    ctx.enable(ctx.SCISSOR_TEST);
    ctx.scissor(0, 0, 1, 1);
    this.renderer.render({ scene: this.scene, camera: this.camera });
    ctx.disable(ctx.SCISSOR_TEST);
    meshes.forEach((m) => (m.visible = false));
    if (this.fluid) {
      this.fluid.lastInput = this.app.time?.elapsed ?? 0;
      this.fluid.update();
    }
    ctx.flush();
  }

  setScroll(e) {
    this.grid?.setScroll(e);
    this.footer?.setScroll(e);
    this.paper?.setScroll(e);
  }

  update() {
    const fluidDirty = this.readsFluid() && this.fluid?.update();
    this.grid?.update();
    this.reveal?.update();
    const footerDirty = this.footer?.update();
    this.paper?.update();
    return !!(fluidDirty || footerDirty);
  }

  readsFluid() {
    return !!(this.grid?.mesh?.visible || this.footer?.mesh?.visible);
  }

  signature() {
    const g = this.grid?.material.uniforms;
    const r = this.reveal?.material.uniforms;
    const f = this.footer?.material?.uniforms;
    return [
      this.sizes.width,
      this.sizes.height,
      this.grid?.mesh?.visible,
      g?.uScroll.value,
      g?.uClipLeft.value,
      g?.uClipRight.value,
      g?.uClipTop.value,
      g?.uClipBottom.value,
      g?.uRevealOn.value,
      g?.uRevealT.value,
      this.reveal?.mesh?.visible,
      r?.uProgress.value,
      this.footer?.mesh?.visible,
      f?.uReveal.value,
      f?.uVideoHide.value,
      f?.uHasVideo.value,
    ].join();
  }

  scissor() {
    if (!this.grid?.mesh?.visible || this.reveal?.mesh?.visible || this.footer?.mesh?.visible) return null;
    const u = this.grid.material.uniforms;
    return {
      left: u.uClipLeft.value,
      bottom: u.uClipBottom.value,
      right: this.sizes.width - u.uClipRight.value,
      top: this.sizes.height - u.uClipTop.value,
    };
  }

  onMouseMove(e) {
    if (this.readsFluid()) this.fluid?.getMouse(e);
    else this.fluid?.lastMouse.set(-1, -1);
  }

  resize() {
    this.fluid?.resize();
    this.grid?.resize();
    this.reveal?.resize();
    this.footer?.resize();
    this.paper?.resize();
  }

  destroy() {
    this.fluid?.destroy();
    this.grid?.destroy();
    this.reveal?.destroy();
    this.footer?.destroy();
    this.paper?.destroy();
  }
}
