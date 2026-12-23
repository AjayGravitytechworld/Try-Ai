import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Renderer, Program, Texture, Mesh, Triangle, RenderTarget, Vec2 } from 'ogl';
import { isTouchDevice } from '../core/Sizes.js';
import { hideCanvas, waitForGPUIdle } from '../core/gpuIdle.js';

gsap.registerPlugin(ScrollTrigger);

const PHOTO_VERT = `#version 300 es
in vec2 position;
in vec2 uv;
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const BLUR_FRAG = `#version 300 es
precision highp float;
uniform sampler2D tMap;
uniform vec2 uStep;
uniform float uSigma;
in vec2 vUv;
out vec4 fragColor;
void main() {
  int radius = int(ceil(uSigma * 3.0));
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = -radius; i <= radius; i++) {
    float weight = exp(-0.5 * float(i * i) / (uSigma * uSigma));
    sum += texture(tMap, vUv + uStep * float(i)).rgb * weight;
    total += weight;
  }
  fragColor = vec4(sum / total, 1.0);
}`;

const PHOTO_FRAG = `#version 300 es
precision highp float;
uniform sampler2D tMap;
uniform vec2 uScale;
uniform vec2 uCenter;
uniform float uShade;
in vec2 vUv;
out vec4 fragColor;
void main() {
  vec3 color = texture(tMap, (vUv - 0.5) * uScale + uCenter).rgb * uShade;
  color += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  fragColor = vec4(color, 1.0);
}`;

class BlurredPhoto {
  constructor(canvas, app) {
    this.canvas = canvas;
    this.app = app;
    this.params = { blur: 35.5, zoom: 1, shade: 0.41, x: 0.495, y: 0.529 };
    this.destroyed = false;
    if (app.loader && !app.loaded) app.holdLoader?.(this.load());
    else this.observe();
  }

  observe() {
    if (this.destroyed || this.io) return;
    this.io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          this.io.disconnect();
          this.load();
        }
      },
      { rootMargin: '100% 0px' }
    );
    this.io.observe(this.canvas);
  }

  async load() {
    const img = new Image();
    img.src = this.canvas.dataset.src;
    await img.decode().catch(() => null);
    if (this.destroyed || !img.naturalWidth) return;

    hideCanvas(this.canvas);
    this.renderer = new Renderer({
      canvas: this.canvas,
      dpr: 0.5,
      alpha: false,
      antialias: false,
      depth: false,
      powerPreference: 'low-power',
    });
    const gl = this.renderer.gl;
    const size = { width: img.naturalWidth, height: img.naturalHeight, depth: false };
    this.size = size;
    this.aspect = size.width / size.height;
    this.geometry = new Triangle(gl);
    this.source = new Texture(gl, { image: img, generateMipmaps: false });
    this.pass = new RenderTarget(gl, size);
    this.baked = new RenderTarget(gl, size);

    this.blur = new Program(gl, {
      vertex: PHOTO_VERT,
      fragment: BLUR_FRAG,
      depthTest: false,
      depthWrite: false,
      uniforms: { tMap: { value: this.source }, uStep: { value: new Vec2() }, uSigma: { value: 1 } },
    });
    this.blurMesh = new Mesh(gl, { geometry: this.geometry, program: this.blur });

    this.program = new Program(gl, {
      vertex: PHOTO_VERT,
      fragment: PHOTO_FRAG,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tMap: { value: this.baked.texture },
        uScale: { value: new Vec2(1, 1) },
        uCenter: { value: new Vec2(0.5, 0.5) },
        uShade: { value: this.params.shade },
      },
    });
    this.mesh = new Mesh(gl, { geometry: this.geometry, program: this.program });

    this.bake();
    this.blur.remove();
    gl.deleteTexture(this.source.texture);
    gl.deleteTexture(this.pass.texture.texture);
    gl.deleteFramebuffer(this.pass.buffer);

    this.app.holdLoader?.(waitForGPUIdle(gl));
    this.observer = new ResizeObserver(() => this.draw());
    this.observer.observe(this.canvas.parentElement);
    this.draw();
  }

  bake() {
    const { width: w, height: h } = this.size;
    const u = this.blur.uniforms;
    u.uSigma.value = Math.max(0.01, (this.params.blur * w) / (1920 * this.params.zoom));
    u.tMap.value = this.source;
    u.uStep.value.set(1 / w, 0);
    this.renderer.render({ scene: this.blurMesh, target: this.pass });
    u.tMap.value = this.pass.texture;
    u.uStep.value.set(0, 1 / h);
    this.renderer.render({ scene: this.blurMesh, target: this.baked });
  }

  draw() {
    const { offsetWidth: w, offsetHeight: h } = this.canvas.parentElement;
    if (this.destroyed || !this.renderer || !w || !h) return;
    const ratio = this.aspect / (w / h);
    const scale = Math.max(this.params.zoom, ratio);
    const sx = 1 / scale;
    const sy = ratio / scale;
    const u = this.program.uniforms;
    u.uScale.value.set(sx, sy);
    u.uCenter.value.set(
      Math.min(Math.max(this.params.x, sx / 2), 1 - sx / 2),
      Math.min(Math.max(this.params.y, sy / 2), 1 - sy / 2)
    );
    u.uShade.value = this.params.shade;
    this.renderer.setSize(w, h);
    this.renderer.render({ scene: this.mesh });
    this.canvas.classList.add('is-ready');
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.io?.disconnect();
    this.observer?.disconnect();
    this.renderer?.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}

const NAV_PAD = 40;
const MIN_TAG_SCALE = 0.6;

export default class Distraction {
  constructor(main, app) {
    this.main = main;
    this.app = app;
    this.instance = this.main.querySelector('.distraction');
    this.titleWrapper = this.instance.querySelector('.title_wrapper');
    this.titles = this.titleWrapper.querySelectorAll('p');
    this.container = this.instance.querySelector('.container');
    this.wrapper = this.instance.querySelector('.distraction_wrapper');
    this.parenthesis = this.instance.querySelectorAll('.parenthesis');
    this.tags = this.instance.querySelectorAll('.inner-tag');
    this.tagsWrapper = this.instance.querySelector('.distraction_tags');
    this.overlay = this.main.querySelector('.intro_overlay');
    this.nav = document.querySelector('.nav');
    this.navBar = this.nav?.querySelector('.nav_bar');
    this.destroyed = false;

    const canvas = this.instance.querySelector('.distraction_photo');
    if (canvas) this.photo = new BlurredPhoto(canvas, app);

    this.init();
    this.app.on('resize', () => this.resize());
    this.app.on('destroy', () => this.destroy());
  }

  init() {
    gsap.set(this.wrapper, { '--intro': 1, '--leave': 0 });
    const elems = [...this.titles, ...this.titleWrapper.querySelectorAll(':scope > .pointer-events-none > div')];
    gsap.set([...this.tags, ...this.parenthesis], { clearProps: 'transform,opacity,visibility' });
    gsap.set(elems, { clearProps: 'transform' });
    gsap.set(this.titleWrapper, { width: 'auto', height: 'auto' });

    this.fitTags();
    const before = elems.map((el) => el.getBoundingClientRect());
    const padX = gsap.getProperty(this.container, 'paddingLeft') * 2;
    const inset = padX * (parseFloat(getComputedStyle(this.wrapper).getPropertyValue('--frame-inset')) || 1);
    const fs = gsap.getProperty(this.titles[0], 'fontSize');
    const p0 = this.parenthesis[0].parentElement.getBoundingClientRect();
    const gap = this.parenthesis[1].parentElement.getBoundingClientRect().left - p0.right;
    const tagsH = this.tagsWrapper.getBoundingClientRect().height;
    const mobile = window.matchMedia('(max-width: 479px)').matches;
    const expandedH = mobile
      ? tagsH + [...this.titles].reduce((s, el) => s + el.getBoundingClientRect().height, 0) + padX + fs * 2.2
      : tagsH + this.titleWrapper.getBoundingClientRect().height + padX - this.tags[0].getBoundingClientRect().height * 2 - fs * 0.2;

    gsap.set(this.titleWrapper, { width: window.innerWidth - inset, height: expandedH });
    const after = elems.map((el) => el.getBoundingClientRect());

    this.tl = gsap.timeline({ paused: true, defaults: { ease: 'power4', force3D: true } });
    this.tl.fromTo(elems, { x: (i) => before[i].left - after[i].left, y: (i) => before[i].top - after[i].top }, { x: 0, y: 0 });
    this.tl.fromTo(
      this.parenthesis[0],
      { x: '0px', y: '0px' },
      {
        x: `${this.tags[0].getBoundingClientRect().left - p0.left - p0.width - gap}px`,
        y: `${-tagsH / 2 + fs * 0.38}px`,
      },
      '<'
    );
    this.tl.fromTo(
      this.parenthesis[1],
      { x: '0px', y: '0px' },
      {
        x: `${this.tags[this.tags.length - 1].getBoundingClientRect().right + gap - this.parenthesis[1].parentElement.getBoundingClientRect().left}px`,
        y: `${tagsH / 2 - fs * 0.38}px`,
      },
      '<'
    );

    const centerIdx = Array.from(this.tags).findIndex((el) => el.textContent.includes('Just one more change'));
    this.tl.fromTo(
      this.tags,
      { opacity: 0, scale: 0.01, force3D: true },
      { opacity: 1, scale: 1, duration: 0.4, ease: 'back(1.2)', stagger: { each: 0.02, from: centerIdx >= 0 ? centerIdx : 'center' } },
      '<'
    );

    const touch = isTouchDevice();
    this.scroll = ScrollTrigger.create({
      trigger: this.instance,
      start: 'top top',
      end: mobile ? 'bottom bottom' : 'bottom bottom+=50%',
      scrub: !touch || 0.1,
      animation: this.tl,
      onEnter: () => {
        if (this.app.gl?.world) {
          this.app.gl.world.grid.mesh.visible = false;
          this.app.gl.world.reveal.mesh.visible = true;
        }
      },
      onLeaveBack: () => {
        if (this.app.gl?.world) {
          this.app.gl.world.grid.resetReveal();
          this.app.gl.world.grid.mesh.visible = true;
          this.app.gl.world.reveal.mesh.visible = false;
        }
      },
    });

    this.leaveTl = gsap.timeline({ paused: true, defaults: { ease: 'none', duration: 1 } });
    this.leaveTl.fromTo(this.wrapper, { '--leave': 0 }, { '--leave': 1 });
    this.leaveScroll = ScrollTrigger.create({
      trigger: this.instance,
      start: 'bottom bottom',
      end: '+=100%',
      scrub: !touch || 0.1,
      animation: this.leaveTl,
    });

    this.revealTl = gsap.timeline({ paused: true, defaults: { ease: 'none', duration: 1 } });
    this.revealTl.fromTo(this.wrapper, { '--intro': 0 }, { '--intro': 1 });
    if (this.overlay) this.revealTl.fromTo(this.overlay, { '--progress': 0 }, { '--progress': 0.6, duration: 0.6 }, '<');

    const ratio = 1.05;
    const inv = (y) => window.innerHeight - (window.innerHeight - y) / ratio;
    this.navEnter = ScrollTrigger.create({
      trigger: this.instance,
      start: () => `top ${(this.navBand().bottom + NAV_PAD) / ratio}`,
      end: () => `top ${(this.navBand().top - NAV_PAD) / ratio}`,
      onUpdate: () => this.invert(),
      onRefresh: () => this.invert(),
    });
    this.navLeave = ScrollTrigger.create({
      trigger: this.instance,
      start: () => `bottom ${inv(this.navBand().bottom + NAV_PAD)}`,
      end: () => `bottom ${inv(this.navBand().top - NAV_PAD)}`,
      onUpdate: () => this.invert(),
      onRefresh: () => this.invert(),
    });
    this.invert();

    this.revealScroll = ScrollTrigger.create({
      trigger: this.instance,
      start: 'top bottom',
      end: 'top top',
      scrub: !touch || 0.1,
      animation: this.revealTl,
    });
  }

  fitTags() {
    this.tagsWrapper.style.removeProperty('--spacing');
    if (!window.matchMedia('(min-width: 1024px)').matches) return;
    const padX = gsap.getProperty(this.container, 'paddingLeft') * 2;
    const fs = gsap.getProperty(this.titles[0], 'fontSize');
    const sp = parseFloat(getComputedStyle(document.body).fontSize) / 16;
    const limit = window.innerHeight - 40 * sp;
    let scale = 1;
    for (let i = 0; i < 3 && scale > MIN_TAG_SCALE; i++) {
      const tagH = this.tagsWrapper.getBoundingClientRect().height - this.tags[0].getBoundingClientRect().height * 2;
      const total = tagH + this.titleWrapper.getBoundingClientRect().height + padX - fs * 0.2;
      if (total <= limit) return;
      scale = Math.max(MIN_TAG_SCALE, (scale * (tagH - (total - limit))) / tagH);
      this.tagsWrapper.style.setProperty('--spacing', `calc(var(--size-font) / var(--size-unit) * ${scale})`);
    }
  }

  navBand() {
    const top = this.nav?.offsetTop ?? 0;
    return { top, bottom: top + (this.navBar?.offsetHeight ?? 0) };
  }

  invert() {
    if (this.destroyed) return;
    const e = this.navEnter?.progress ?? 0;
    const l = this.navLeave?.progress ?? 0;
    const val = (e > 0 && e < 1) || (l > 0 && l < 1) ? this.cover() : e === 1 && l === 0 ? 1 : 0;
    const rounded = Math.round(val * 1000) / 1000;
    if (rounded !== this.inverse) {
      this.inverse = rounded;
      this.nav?.style.setProperty('--nav-inverse', rounded);
    }
  }

  cover() {
    if (!this.navBar) return 0;
    const nb = this.navBar.getBoundingClientRect();
    const wb = this.wrapper.getBoundingClientRect();
    const overlap = Math.min(nb.bottom, wb.bottom) - Math.max(nb.top, wb.top);
    return gsap.utils.clamp(0, 1, overlap / nb.height);
  }

  resize() {
    if (this.destroyed) return;
    this.navEnter?.kill();
    this.navLeave?.kill();
    this.tl?.kill();
    this.scroll?.kill();
    this.leaveTl?.kill();
    this.leaveScroll?.kill();
    this.revealTl?.kill();
    this.revealScroll?.kill();
    this.init();
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.navEnter?.kill();
    this.navLeave?.kill();
    this.nav?.style.removeProperty('--nav-inverse');
    this.photo?.destroy();
  }
}
