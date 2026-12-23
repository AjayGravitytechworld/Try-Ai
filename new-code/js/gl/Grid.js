import { Program, Mesh, Plane, Texture, Vec2, Color } from 'ogl';
import gsap from 'gsap';
import { isTouchDevice } from '../core/Sizes.js';

export const GRID_VERTEX = `#version 300 es
in vec3 position;
uniform mat4 modelMatrix;
uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;
out vec2 vUv;
void main() {
  vUv = position.xy + 0.5;
  vec4 modelPosition = modelMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * viewMatrix * modelPosition;
}`;

export const GRID_FRAGMENT = `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform sampler2D uTrail;
uniform float uCellSize;
uniform float uScroll;
uniform float uThickness;
uniform float uThicknessBoost;
uniform vec3 uColor;
uniform vec3 uColorHot;
uniform float uBaseAlpha;
uniform float uHotAlpha;

uniform float uClipLeft;
uniform float uClipRight;
uniform float uClipTop;
uniform float uClipBottom;

uniform float uRevealOn;
uniform float uRevealT;
uniform float uRevealDur;
uniform float uRevealSpread;
uniform float uRevealOut;
uniform float uRevealStyle;
uniform float uRevealEase;
uniform vec2 uRevealOrigin;
uniform float uRevealSoft;
uniform float uRevealMax;

in vec2 vUv;
out vec4 fragColor;

float maskAt(vec2 px) {
  vec2 lo = vec2(uClipLeft, uClipBottom);
  vec2 hi = uResolution - vec2(uClipRight, uClipTop);
  vec2 inside = step(lo, px) * step(px, hi);
  return inside.x * inside.y;
}

float ease(float t) {
  t = clamp(t, 0.0, 1.0);
  int e = int(uRevealEase + 0.5);
  if (e == 1) return t < 0.5 ? 2.0 * t * t : 1.0 - pow(-2.0 * t + 2.0, 2.0) / 2.0;
  if (e == 2) return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
  if (e == 3) return t < 0.5 ? 8.0 * pow(t, 4.0) : 1.0 - pow(-2.0 * t + 2.0, 4.0) / 2.0;
  if (e == 4) {
    if (t <= 0.0 || t >= 1.0) return t;
    return t < 0.5 ? pow(2.0, 20.0 * t - 10.0) / 2.0 : (2.0 - pow(2.0, -20.0 * t + 10.0)) / 2.0;
  }
  if (e == 5) return 1.0 - pow(1.0 - t, 3.0);
  if (e == 6) return t >= 1.0 ? 1.0 : 1.0 - pow(2.0, -10.0 * t);
  if (e == 7) return -(cos(3.14159265 * t) - 1.0) / 2.0;
  return t;
}

float hash(float n) {
  return fract(sin(n * 127.1 + 311.7) * 43758.5453);
}

float order(int kind, float n, float id) {
  if (kind == 1) return abs(n - 0.5) * 2.0;
  if (kind == 2) return 1.0 - abs(n - 0.5) * 2.0;
  if (kind == 3) return hash(id);
  return n;
}

float along(int origin, float a) {
  if (origin == 1) return 1.0 - a;
  if (origin == 2) return abs(a - 0.5) * 2.0;
  return a;
}

float lineReveal(float n, float id, float a, float len, bool vertical) {
  int style = int(uRevealStyle + 0.5);
  bool hiding = uRevealOut > 0.5;
  bool odd = mod(id, 2.0) > 0.5;
  int kind = 0;
  int origin = hiding ? 1 : 0;
  float at = 0.0;

  if (style == 1) {
    kind = hiding ? 2 : 1;
    origin = 2;
  } else if (style == 2) {
    kind = 1;
    origin = (!odd != hiding) ? 0 : 1;
  } else if (style == 3) {
    kind = vertical ? 1 : 0;
    at = uRevealSpread * (vertical == hiding ? 0.5 : 0.0);
  } else if (style == 4) {
    kind = 3;
    origin = odd ? 1 : 0;
  }

  float delay = at + uRevealSpread * order(kind, clamp(n, 0.0, 1.0), id + (vertical ? 0.0 : 5000.0));
  float p = ease((uRevealT - delay) / max(uRevealDur, 1e-4));
  float s = hiding ? 1.0 - p : p;
  return clamp((s - along(origin, a)) * len, 0.0, 1.0);
}

void main() {
  vec2 px = vUv * uResolution;
  vec2 cell = vec2(px.x, px.y - uScroll) / uCellSize;
  vec2 deriv = fwidth(cell);

  float m = maskAt(px);
  if (m < 0.001) discard;

  float spot = clamp(texture(uTrail, vUv).r, 0.0, 1.0);
  vec2 gridDist = abs(fract(cell - 0.5) - 0.5) / max(deriv, vec2(1e-5));
  float thickness = uThickness + spot * uThicknessBoost;
  float coverV = 1.0 - smoothstep(0.0, 1.0, gridDist.x - (thickness - 1.0));
  float coverH = 1.0 - smoothstep(0.0, 1.0, gridDist.y - (thickness - 1.0));

  if (uRevealOn > 0.5) {
    if (int(uRevealStyle + 0.5) == 5) {
      float d = length(vec2(px.x, uResolution.y - px.y) - uRevealOrigin);
      float r = ease(uRevealT / max(uRevealDur + uRevealSpread, 1e-4)) * uRevealMax;
      float inside = 1.0 - smoothstep(r - uRevealSoft, r, d);
      float keep = uRevealOut > 0.5 ? 1.0 - inside : inside;
      coverV *= keep;
      coverH *= keep;
    } else {
      float idV = floor(cell.x + 0.5);
      float idH = floor(cell.y + 0.5);
      float nV = idV * uCellSize / uResolution.x;
      float nH = 1.0 - (idH * uCellSize + uScroll) / uResolution.y;
      coverV *= lineReveal(nV, idV, 1.0 - vUv.y, uResolution.y, true);
      coverH *= lineReveal(nH, idH, vUv.x, uResolution.x, false);
    }
  }

  float coverage = max(coverV, coverH);
  float alpha = mix(uBaseAlpha, uHotAlpha, spot) * coverage * m;
  if (alpha < 0.001) discard;

  vec3 color = mix(uColor, uColorHot, spot);
  fragColor = vec4(color * alpha, alpha);
}`;

const PARAMS = {
  cellSize: 34,
  thickness: 1,
  thicknessBoost: 0.5,
  color: '#FF6E6E',
  colorHot: '#FF6E6E',
  baseAlpha: 0.15,
  hotAlpha: 0.4,
};

const STYLES = ['sweep', 'center', 'weave', 'scan', 'random', 'radial'];
const EASES = ['none', 'power2.inOut', 'power3.inOut', 'power4.inOut', 'expo.inOut', 'power3.out', 'expo.out', 'sine.inOut'];

export default class Grid {
  constructor(app, gl, scene) {
    this.app = app;
    this.gl = gl;
    this.scene = scene;
    this.sizes = this.app.sizes;
    this.time = this.app.time;
    this.renderer = this.gl.renderer.instance;
    this.context = this.renderer.gl;
    this.scrolllUpdateAllow = true;
    this.params = { ...PARAMS };
    this.disabled = isTouchDevice();
    this.clip = { left: 0, right: 0, top: 0, bottom: 0 };
    this.autoClip = true;
    this.maskBand = 0;
    this.init();
  }

  init() {
    this.blackTexture = new Texture(this.context, {
      image: new Uint8Array([0, 0, 0, 255]),
      width: 1,
      height: 1,
      generateMipmaps: false,
    });
    this.material = new Program(this.context, {
      vertex: GRID_VERTEX,
      fragment: GRID_FRAGMENT,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      cullFace: false,
      uniforms: {
        uResolution: { value: new Vec2(this.sizes.width, this.sizes.height) },
        uTrail: { value: this.blackTexture },
        uCellSize: { value: this.params.cellSize },
        uScroll: { value: 0 },
        uThickness: { value: this.params.thickness },
        uThicknessBoost: { value: this.params.thicknessBoost },
        uColor: { value: new Color(this.params.color) },
        uColorHot: { value: new Color(this.params.colorHot) },
        uBaseAlpha: { value: this.params.baseAlpha },
        uHotAlpha: { value: this.params.hotAlpha },
        uClipLeft: { value: 0 },
        uClipRight: { value: 0 },
        uClipTop: { value: 0 },
        uClipBottom: { value: 0 },
        uRevealOn: { value: 0 },
        uRevealT: { value: 0 },
        uRevealDur: { value: 1 },
        uRevealSpread: { value: 0.5 },
        uRevealOut: { value: 0 },
        uRevealStyle: { value: 1 },
        uRevealEase: { value: 2 },
        uRevealOrigin: { value: new Vec2() },
        uRevealSoft: { value: 160 },
        uRevealMax: { value: 1 },
      },
    });
    this.geometry = new Plane(this.context, { width: 1, height: 1 });
    this.mesh = new Mesh(this.context, {
      geometry: this.geometry,
      program: this.material,
      frustumCulled: false,
      renderOrder: -1,
    });
    this.mesh.scale.set(this.sizes.width, this.sizes.height, 1);
    this.mesh.position.set(0, 0, 0);
    this.mesh.setParent(this.scene);

    this.collectMaskEls();
    this.updateClip();
    this.layoutObserver = new ResizeObserver(() => this.updateClip());
    this.layoutObserver.observe(document.body);
  }

  collectMaskEls() {
    this.heroEl = document.querySelector('[data-module="Hero"]') || document.querySelector('.hero');
    this.heroBottom = document.querySelector('.hero_bottom');
    this.maskBand = (this.heroEl && parseFloat(getComputedStyle(this.heroEl).paddingBottom)) || 0;
  }

  updateClip() {
    if (!this.autoClip || !this.heroBottom) return;
    const rect = this.heroBottom.getBoundingClientRect();
    const w = this.sizes.width;
    const h = this.sizes.height;
    this.clip.left = rect.left - 1;
    this.clip.right = w - (rect.right + 1);
    this.clip.top = rect.bottom;
    this.clip.bottom = h - (rect.bottom + this.maskBand);
  }

  setScroll() {
    this.updateClip();
  }

  update() {
    if (this.disabled && this.mesh) this.mesh.visible = false;
    if (!this.mesh?.visible) return;
    const u = this.material.uniforms;
    u.uClipLeft.value = this.clip.left;
    u.uClipRight.value = this.clip.right;
    u.uClipTop.value = this.clip.top;
    u.uClipBottom.value = this.clip.bottom;
    if (this.following) {
      u.uScroll.value = (this.app.scroll?.lenis?.animatedScroll || 0) - this.hold;
    } else if (this.scrolllUpdateAllow) {
      u.uScroll.value = this.app.scroll?.lenis?.animatedScroll || 0;
    }
    u.uTrail.value = this.gl.fluidTexture || this.blackTexture;
  }

  band(top, bottom, hold = 0) {
    const u = this.material.uniforms;
    if (!this.following) this.keptScroll = u.uScroll.value;
    this.following = true;
    this.hold = hold;
    this.mesh.visible = true;
    this.autoClip = false;
    this.resetReveal();
    const cell = u.uCellSize.value;
    const base = this.sizes.height - ((this.app.scroll?.lenis?.animatedScroll || 0) - hold);
    const clipTop = base - (Math.ceil((base - top) / cell - 0.5) + 0.5) * cell;
    const clipBot = base - (Math.floor((base - bottom) / cell - 0.5) + 0.5) * cell;
    Object.assign(this.clip, {
      left: 0,
      right: 0,
      top: Math.max(0, clipTop),
      bottom: Math.max(0, this.sizes.height - clipBot),
    });
  }

  unband() {
    if (!this.following) return;
    this.following = false;
    this.mesh.visible = false;
    this.material.uniforms.uScroll.value = this.keptScroll;
    Object.assign(this.clip, { left: 0, right: 0, top: 0, bottom: 0 });
  }

  setReveal({ style = 'center', out = false, duration = 1, spread = 0.5, ease = 'power3.inOut', origin, soft = 160 } = {}) {
    const u = this.material.uniforms;
    const w = this.sizes.width;
    const h = this.sizes.height;
    const ox = origin?.x ?? w / 2;
    const oy = origin?.y ?? h / 2;
    this.revealTween?.kill();
    u.uRevealOn.value = 1;
    u.uRevealOut.value = out ? 1 : 0;
    u.uRevealStyle.value = Math.max(0, STYLES.indexOf(style));
    u.uRevealEase.value = Math.max(0, EASES.indexOf(ease));
    u.uRevealDur.value = duration;
    u.uRevealSpread.value = spread;
    u.uRevealOrigin.value.set(ox, oy);
    u.uRevealSoft.value = soft;
    u.uRevealMax.value = Math.hypot(Math.max(ox, w - ox), Math.max(oy, h - oy)) + soft;
    return duration + spread * (style === 'scan' ? 1.5 : 1);
  }

  play(opts = {}) {
    const u = this.material.uniforms;
    const total = this.setReveal(opts);
    u.uRevealT.value = 0;
    this.revealTween = gsap.to(u.uRevealT, { value: total, duration: total, ease: 'none' });
    return this.revealTween;
  }

  show(opts) {
    this.mesh.visible = true;
    this.autoClip = false;
    Object.assign(this.clip, { left: 0, right: 0, top: 0, bottom: 0 });
    return this.play({ ...opts, out: false });
  }

  hide(opts) {
    const tw = this.play({ ...opts, out: true });
    tw.eventCallback('onComplete', () => {
      this.mesh.visible = false;
      this.resetReveal();
    });
    return tw;
  }

  resetReveal() {
    this.revealTween?.kill();
    this.material.uniforms.uRevealOn.value = 0;
  }

  resize() {
    this.disabled = isTouchDevice();
    this.mesh.scale.set(this.sizes.width, this.sizes.height, 1);
    this.material.uniforms.uResolution.value.set(this.sizes.width, this.sizes.height);
    this.collectMaskEls();
    this.updateClip();
  }

  destroy() {
    this.revealTween?.kill();
    this.layoutObserver?.disconnect();
    this.geometry?.remove?.();
    if (this.mesh) this.scene.removeChild(this.mesh);
  }
}
