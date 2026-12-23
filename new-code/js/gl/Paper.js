import { Renderer, Camera, Transform, Program, Texture, Mesh, Plane, Color, Vec2, Vec3, Quat } from 'ogl';
import gsap from 'gsap';
import { isTouchDevice } from '../core/Sizes.js';
import { hideCanvas, waitForGPUIdle } from '../core/gpuIdle.js';

const VERT = `#version 300 es
in vec3 position;
in vec2 uv;

uniform mat4 modelMatrix;
uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;
uniform vec2 uSize;
uniform vec2 uCorner;
uniform float uFront;
uniform float uRadius;
uniform float uFlap;
uniform float uTension;
uniform float uWave;
uniform float uWaveTime;
uniform float uArc;

out vec2 vUv;
out vec3 vNormal;
out vec3 vPos;

void main() {
  vUv = uv;
  vec2 p = position.xy * uSize;
  vec2 d = -normalize(uCorner * uSize);
  float half_ = (abs(d.x) * uSize.x + abs(d.y) * uSize.y) * 0.5;
  float f = -half_ + uFront * 2.0 * half_;
  float s = f - dot(p, d);
  float lift = uTension * uRadius * 0.45;
  vec3 o = vec3(p, 0.0);
  vec2 n = vec2(0.0, 1.0);

  if (s <= 0.0) {
    if (uTension > 0.0) {
      float w = uRadius * 1.6;
      o.z = lift * exp(s / w);
      n = normalize(vec2(o.z / w, 1.0));
    }
  } else {
    float r = uRadius * (1.0 - 0.35 * uTension);
    float h = r - lift;
    float theta = s / r;
    float a = min(theta, uFlap);
    float run = max(theta - uFlap, 0.0) * r;
    float q = h * sin(a) + run * cos(a);
    o.xy += d * (s - q);
    o.z = r - h * cos(a) + run * sin(a);
    n = vec2(sin(a), cos(a));
  }

  vec3 normal = vec3(d * n.x, n.y);

  if (uWave > 0.0 || uArc > 0.0) {
    vec2 wd = vec2(0.819, 0.574);
    float k = 6.2832 / (uSize.x * 0.8);
    float phase = dot(p, wd) * k + uWaveTime;
    float wave = uWave * (sin(phase) + 0.35 * sin(phase * 2.7 + 1.3));
    float dwave = uWave * k * (cos(phase) + 0.945 * cos(phase * 2.7 + 1.3));
    float hx = uSize.x * 0.5;
    float arc = uArc * (1.0 - (p.x * p.x) / (hx * hx));
    float darc = uArc * (-2.0 * p.x) / (hx * hx);
    vec2 grad = wd * dwave + vec2(darc, 0.0);
    float side = normal.z < 0.0 ? -1.0 : 1.0;
    o.z += wave + arc;
    normal = normalize(vec3(-grad, 1.0)) * side;
  }

  vNormal = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(o, 1.0);
  vPos = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`;

const FRAG = `#version 300 es
precision highp float;

in vec2 vUv;
in vec3 vNormal;
in vec3 vPos;

uniform sampler2D uMap;
uniform vec2 uSize;
uniform vec2 uCorner;
uniform float uCornerRadius;
uniform vec3 uBack;
uniform vec3 uLight;
uniform float uAmbient;
uniform float uWrap;
uniform float uSheen;
uniform float uGrain;
uniform float uAlpha;
uniform float uShadowFront;
uniform float uShadow;
uniform float uShadowWidth;

out vec4 fragColor;

float roundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec2 px = (vUv - 0.5) * uSize;
  float sd = roundedBox(px, uSize * 0.5, uCornerRadius);
  float alpha = (1.0 - smoothstep(-0.75, 0.75, sd)) * uAlpha;
  if (alpha <= 0.002) discard;

  vec3 n = normalize(vNormal);
  if (!gl_FrontFacing) n = -n;
  vec3 base = gl_FrontFacing ? texture(uMap, vUv).rgb : uBack;

  vec3 L = normalize(uLight);
  float diff = clamp((dot(n, L) + uWrap) / (1.0 + uWrap), 0.0, 1.0);
  float shade = mix(uAmbient, 1.0, diff);
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float spec = pow(max(dot(n, H), 0.0), 16.0) * uSheen;
  vec3 col = base * shade + spec;

  if (uShadowFront >= 0.0) {
    vec2 d = -normalize(uCorner * uSize);
    float half_ = (abs(d.x) * uSize.x + abs(d.y) * uSize.y) * 0.5;
    float f = -half_ + uShadowFront * 2.0 * half_;
    float behind = f - dot(px, d);
    float sh = uShadow * exp(-max(behind, 0.0) / uShadowWidth) * step(0.0, behind);
    col *= 1.0 - sh;
  }

  col += (hash(floor(px)) - 0.5) * uGrain;
  fragColor = vec4(col * alpha, alpha);
}`;

const DEG = Math.PI / 180;
const CORNERS = {
  'top-left': [-1, 1],
  'top-right': [1, 1],
  'bottom-left': [-1, -1],
  'bottom-right': [1, -1],
};

const PARAMS = {
  segments: 128,
  corner: 'top-left',
  peekAt: 0.52,
  flapFrom: 180,
  radiusFrom: 64,
  radius: 110,
  radiusGrow: 110,
  radiusLand: 40,
  flap: 180,
  tension: 0,
  duration: 1.25,
  gustFrom: 0.6,
  gustDuration: 1.5,
  windX: 1,
  windLift: 0.45,
  windLiftZ: 140,
  windDepth: 700,
  windSpin: 28,
  windTilt: 26,
  wave: 7,
  waveSpeed: 9,
  arc: 8,
  cornerRadius: 20,
  lightX: -0.35,
  lightY: 0.55,
  lightZ: 1,
  ambient: 0.7,
  wrap: 0.48,
  sheen: 0.05,
  grain: 0,
  backDarken: 0.04,
  shadow: 0.32,
  shadowWidth: 215,
};

const BASE_STATE = { front: 0, gust: 0, shade: 1 };
const CARD_REF = { w: 535, h: 530 };

function drawCardCanvas(canvas, w, h, scale, plan, family) {
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = plan.color;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#000';
  ctx.textBaseline = 'alphabetic';

  const setFont = (size, weight) => {
    ctx.font = `${weight} ${size * scale}px ${family}`;
    ctx.letterSpacing = `${-0.02 * size * scale}px`;
  };
  const metrics = (size) => {
    const m = ctx.measureText('Hg');
    return [m.fontBoundingBoxAscent ?? size * scale * 0.95, m.fontBoundingBoxDescent ?? size * scale * 0.25];
  };
  const topOffset = (size, lh) => {
    const [asc, desc] = metrics(size);
    return (lh * size * scale - asc - desc) / 2 + asc;
  };
  const bottomOffset = (size, lh) => {
    const [asc, desc] = metrics(size);
    return (asc - desc - lh * size * scale) / 2;
  };

  const pad = 40 * scale;
  setFont(28, 600);
  ctx.textAlign = 'left';
  ctx.fillText(plan.title, pad, pad + topOffset(28, 1.3));

  if (plan.note) {
    const noteY = h - 44 * scale;
    setFont(28, 600);
    ctx.textAlign = 'right';
    ctx.globalAlpha = 0.3;
    ctx.fillText(plan.note, pad + 362 * scale, noteY + bottomOffset(28, 0.9));
    ctx.globalAlpha = 1;

    const priceY = h - 32 * scale - 49.2 * scale + 10 * scale;
    setFont(164, 500);
    ctx.textAlign = 'left';
    ctx.fillText(plan.amount, pad, priceY + bottomOffset(164, 0.9));
    setFont(28, 600);
    ctx.textAlign = 'right';
    ctx.fillText(plan.period, pad + 363 * scale, priceY - 12 * scale + bottomOffset(28, 0.9));
    return;
  }

  const priceY = h - pad;
  setFont(164, 500);
  ctx.textAlign = 'left';
  const amtW = ctx.measureText(plan.amount).width;
  ctx.fillText(plan.amount, pad, priceY + bottomOffset(164, 0.9));
  setFont(28, 600);
  ctx.fillText(plan.period, pad + amtW + 4 * scale, priceY - 12 * scale + bottomOffset(28, 0.9));
}

export default class Paper {
  constructor(app, gl, scene, section) {
    this.app = app;
    this.gl = gl;
    this.section = section;
    if (!this.section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    this.sizes = this.app.sizes;
    this.time = this.app.time;
    this.inflow = isTouchDevice();
    this.speed = this.inflow ? 1.7 : 1;
    this.canvas = this.section.querySelector(this.inflow ? '[data-pricing-stage]' : '[data-pricing-canvas]');
    this.target = this.section.querySelector('[data-pricing-sheet]');
    this.family = this.target ? getComputedStyle(this.target).fontFamily : 'sans-serif';
    this.plans = Object.entries(JSON.parse(this.section.dataset.pricingPlans || '{}')).map(([key, val]) => ({
      ...val,
      key,
    }));
    if (!this.canvas || !this.target || this.plans.length < 2) return;

    this.params = { ...PARAMS };
    this.state = { ...BASE_STATE, flap: PARAMS.flapFrom * DEG, radius: PARAMS.radiusFrom };
    this.top = 0;
    this.head = { t: 0 };
    this.ghosts = new Set();
    this.version = 0;
    this.rendered = { w: 0, h: 0 };
    this.quat = new Quat();
    this.pivot = new Vec3();
    this.init();
  }

  get view() {
    return this.inflow
      ? { w: this.section.clientWidth, h: this.section.clientHeight }
      : { w: this.sizes.width, h: this.sizes.height };
  }

  get mesh() {
    return this.sheets?.[this.top]?.mesh;
  }

  get scale() {
    return (this.rect?.width || CARD_REF.w) / CARD_REF.w;
  }

  init() {
    try {
      hideCanvas(this.canvas);
      this.renderer = new Renderer({
        canvas: this.canvas,
        width: this.view.w,
        height: this.view.h,
        dpr: this.inflow ? Math.min(window.devicePixelRatio || 1, 3) : Math.min(this.sizes.pixelRatio, 2),
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        depth: false,
        powerPreference: 'low-power',
      });
    } catch {
      return;
    }

    this.context = this.renderer.gl;
    this.context.clearColor(0, 0, 0, 0);
    this.scene = new Transform();
    this.camera = new Camera(this.context, { fov: 45, aspect: 1, near: 1, far: 3000 });
    this.camera.position.z = 1200;
    this.stage = this.view;
    this.setCamera();
    this.shown = false;
    this.lastSignature = '';
    this.renderedAt = 0;

    this.updateRects();
    this.setProgram();
    this.setGeometry();
    this.setSheets();
    this.layoutObserver = new ResizeObserver(() => {
      this.updateRects();
      this.fitStage();
      this.renderCards();
    });
    this.layoutObserver.observe(document.body);
    this.tl = this.buildTimeline();
    this.section.classList.add('is-gl');
    this.warm();
    Promise.all([document.fonts?.load(`600 48px ${this.family}`), document.fonts?.ready]).then(() =>
      this.renderCards(true)
    );
  }

  setCamera() {
    const { w, h } = this.stage;
    this.camera.fov = Math.atan(h / 2 / 1200) * 2 * (180 / Math.PI);
    this.camera.perspective({ aspect: w / h });
  }

  fitStage() {
    const { w, h } = this.view;
    if (w !== this.stage.w || h !== this.stage.h) {
      this.stage = { w, h };
      this.renderer.setSize(w, h);
      this.setCamera();
      this.lastSignature = '';
    }
  }

  warm() {
    const gl = this.context;
    this.sheets.forEach((s) => (s.mesh.visible = true));
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, 0, 1, 1);
    this.renderer.render({ scene: this.scene, camera: this.camera });
    gl.disable(gl.SCISSOR_TEST);
    this.sheets.forEach((s) => (s.mesh.visible = false));
    this.app.holdLoader?.(waitForGPUIdle(gl));
  }

  show(v) {
    if (v !== this.shown) {
      this.shown = v;
      if (v) this.lastSignature = '';
      this.canvas.classList.toggle('is-shown', v);
    }
  }

  render() {
    const active = gsap.isTweening(this.head) || this.ghosts.size > 0;
    const sig = this.signature();
    const now = performance.now();
    if (!active && sig === this.lastSignature && now - this.renderedAt < 1000) return;
    this.lastSignature = sig;
    this.renderedAt = now;
    this.renderer.render({ scene: this.scene, camera: this.camera });
  }

  setProgram() {
    const p = this.params;
    this.material = new Program(this.context, {
      vertex: VERT,
      fragment: FRAG,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      cullFace: false,
      uniforms: {
        uMap: { value: null },
        uSize: { value: new Vec2(CARD_REF.w, CARD_REF.h) },
        uCorner: { value: new Vec2(...CORNERS[p.corner]) },
        uFront: { value: 0 },
        uRadius: { value: p.radiusFrom },
        uFlap: { value: p.flapFrom * DEG },
        uTension: { value: p.tension },
        uWave: { value: 0 },
        uWaveTime: { value: 0 },
        uArc: { value: 0 },
        uCornerRadius: { value: p.cornerRadius },
        uBack: { value: new Color('#000000') },
        uLight: { value: new Vec3(p.lightX, p.lightY, p.lightZ) },
        uAmbient: { value: p.ambient },
        uWrap: { value: p.wrap },
        uSheen: { value: p.sheen },
        uGrain: { value: p.grain },
        uAlpha: { value: 1 },
        uShadowFront: { value: -1 },
        uShadow: { value: p.shadow },
        uShadowWidth: { value: p.shadowWidth },
      },
    });
  }

  setGeometry() {
    const seg = this.params.segments;
    this.geometry?.remove?.();
    this.geometry = new Plane(this.context, { width: 1, height: 1, widthSegments: seg, heightSegments: seg });
    this.sortIndices();
    this.sheets?.forEach((s) => (s.mesh.geometry = this.geometry));
    this.touch();
  }

  sortIndices() {
    const idx = this.geometry.attributes.index.data;
    const pos = this.geometry.attributes.position.data;
    const [cx, cy] = CORNERS[this.params.corner];
    const dx = -cx * (this.rect?.width || CARD_REF.w);
    const dy = -cy * (this.rect?.height || CARD_REF.h);
    const tris = [];
    for (let i = 0; i < idx.length; i += 3) {
      const a = idx[i];
      const b = idx[i + 1];
      const c = idx[i + 2];
      const sx = pos[a * 3] + pos[b * 3] + pos[c * 3];
      const sy = pos[a * 3 + 1] + pos[b * 3 + 1] + pos[c * 3 + 1];
      tris.push([sx * dx + sy * dy, a, b, c]);
    }
    tris.sort((a, b) => b[0] - a[0]);
    tris.forEach((t, i) => {
      idx[i * 3] = t[1];
      idx[i * 3 + 1] = t[2];
      idx[i * 3 + 2] = t[3];
    });
    this.geometry.updateAttribute(this.geometry.attributes.index);
  }

  setSheets() {
    this.sheets = this.plans.map((plan, i) => {
      const canvas = document.createElement('canvas');
      const texture = new Texture(this.context, { image: canvas, anisotropy: 8 });
      const mesh = new Mesh(this.context, {
        geometry: this.geometry,
        program: this.material,
        frustumCulled: false,
        renderOrder: i === this.top ? 6 : 5,
      });
      mesh.visible = false;
      mesh.setParent(this.scene);
      const sheet = { plan, canvas, texture, mesh, back: new Color(plan.color) };
      mesh.onBeforeRender(() => this.bind(sheet));
      return sheet;
    });
    this.renderCards(true);
  }

  bind(sheet) {
    const s = this.state;
    if (this.sheets[this.top] === sheet) {
      this.apply(sheet, s, s.front, s.gust, -1, 0);
    } else {
      this.apply(sheet, s, 0, 0, s.front > 0 ? s.front : -1, this.params.shadow * s.shade);
    }
  }

  apply(sheet, state, front, gust, shadowFront, shadow) {
    const u = this.material.uniforms;
    const p = this.params;
    const sc = this.scale;
    const w = Math.min(1, gust * 3) * (1 - 0.3 * gust);
    u.uMap.value = sheet.texture;
    u.uBack.value = sheet.back;
    u.uFront.value = front;
    u.uFlap.value = state.flap;
    u.uRadius.value = state.radius * sc;
    u.uTension.value = p.tension;
    u.uWave.value = p.wave * sc * w;
    u.uWaveTime.value = (this.time.elapsed / 1000) * p.waveSpeed;
    u.uArc.value = p.arc * sc * w;
    u.uCornerRadius.value = p.cornerRadius * sc;
    u.uShadowWidth.value = p.shadowWidth * sc;
    u.uShadow.value = shadow;
    u.uShadowFront.value = shadowFront;
  }

  renderCards(force) {
    if (!this.rect || !this.sheets) return;
    const dpr = this.renderer.dpr;
    const w = Math.max(1, Math.round(this.rect.width * dpr));
    const h = Math.max(1, Math.round(this.rect.height * dpr));
    const copies = this.sheets.map((s) => this.copy(s.plan));
    const key = JSON.stringify(copies);
    if (force || w !== this.rendered.w || h !== this.rendered.h || key !== this.rendered.text) {
      this.rendered = { w, h, text: key };
      this.sheets.forEach((s, i) => {
        drawCardCanvas(s.canvas, w, h, this.scale * dpr, copies[i], this.family);
        s.texture.needsUpdate = true;
      });
      this.backs();
    }
  }

  copy(plan) {
    const el = this.section.querySelector(`[data-plan-price="${plan.key}"]`);
    const read = (sel, fallback) => el?.querySelector(sel)?.textContent.replace(/\s+/g, ' ').trim() ?? fallback;
    return {
      ...plan,
      title: read('.pricing_card-title', plan.title),
      amount: read('.pricing_amount', plan.amount),
      period: read('.pricing_period', plan.period),
      note: read('.pricing_note', plan.note),
    };
  }

  backs() {
    const f = 1 - this.params.backDarken;
    for (const s of this.sheets) {
      const [r, g, b] = new Color(s.plan.color);
      s.back.set(r * f, g * f, b * f);
    }
    this.touch();
  }

  updateRects() {
    this.rect = this.target?.getBoundingClientRect() ?? null;
    this.origin = this.inflow ? this.section.getBoundingClientRect() : { left: 0, top: 0 };
  }

  setScroll() {
    this.updateRects();
  }

  setPosition() {
    if (!this.rect) return;
    const r = this.rect;
    const s = this.state;
    const h = this.sizes.height;
    const inRange = r.bottom > -h && r.top < h + h;
    const x = r.left - this.origin.left + r.width / 2 - this.stage.w / 2;
    const y = this.stage.h / 2 - (r.top - this.origin.top + r.height / 2);

    this.show(inRange || s.gust > 0 || this.ghosts.size > 0);
    this.sheets.forEach((sh, i) => {
      sh.mesh.visible = this.shown;
      this.pose(sh.mesh, i === this.top ? s : BASE_STATE, x, y, r);
    });
    for (const g of this.ghosts) {
      g.mesh.visible = this.shown;
      this.pose(g.mesh, g.state, x, y, r);
    }
    this.material.uniforms.uSize.value.set(r.width, r.height);
  }

  pose(mesh, state, x, y, rect) {
    if (state.gust <= 0) {
      mesh.position.set(x, y, 0);
      mesh.rotation.set(0, 0, 0);
      return;
    }
    const p = this.params;
    const [cx, cy] = CORNERS[p.corner];
    const g = state.gust;
    const g2 = g * g;
    const gInv = 1 - (1 - g) * (1 - g);
    mesh.rotation.set(
      p.windTilt * 0.5 * DEG * Math.sin(g * Math.PI * 2.2 + 0.8),
      p.windTilt * DEG * Math.sin(g * Math.PI * 1.5),
      p.windSpin * DEG * gInv
    );
    this.quat.fromEuler(mesh.rotation);
    this.pivot.set(-cx * rect.width, -cy * rect.height, 0).applyQuaternion(this.quat);
    mesh.position.set(
      x - cx * rect.width - this.pivot.x + g2 * p.windX * (this.stage.w + rect.width),
      y - cy * rect.height - this.pivot.y + gInv * p.windLift * rect.height,
      -this.pivot.z + p.windLiftZ * this.scale * Math.sin(Math.PI * g) - p.windDepth * g2
    );
  }

  detach() {
    const topSheet = this.sheets[this.top];
    const s = this.state;
    const p = this.params;
    const mesh = new Mesh(this.context, {
      geometry: this.geometry,
      program: this.material,
      frustumCulled: false,
      renderOrder: 7,
    });
    mesh.setParent(this.scene);
    const ghost = {
      mesh,
      texture: topSheet.texture,
      back: topSheet.back,
      state: { front: s.front, flap: s.flap, radius: s.radius, gust: s.gust, shade: 0 },
    };
    mesh.onBeforeRender(() => this.apply(ghost, ghost.state, ghost.state.front, ghost.state.gust, -1, 0));
    this.ghosts.add(ghost);
    const dur = Math.max(0.05, (p.gustDuration * (1 - s.gust)) / this.speed);
    gsap.to(ghost.state, { gust: 1, duration: dur, ease: 'none' });
    gsap.to(ghost.state, { front: 1, radius: p.radiusLand, duration: Math.min(dur, 0.5), ease: 'power1.out' });
    gsap.delayedCall(dur, () => this.release(ghost));
  }

  release(ghost) {
    gsap.killTweensOf(ghost.state);
    this.scene.removeChild(ghost.mesh);
    this.ghosts.delete(ghost);
    this.touch();
  }

  touch() {
    this.version++;
  }

  rebuild(keep) {
    const frac = keep && this.tl ? this.head.t / this.tl.duration() : 0;
    gsap.killTweensOf(this.head);
    this.tl?.kill();
    this.tl = this.buildTimeline();
    this.head.t = frac * this.tl.duration();
    this.tl.time(this.head.t);
  }

  buildTimeline() {
    const p = this.params;
    const s = this.state;
    Object.assign(s, BASE_STATE, { flap: p.flapFrom * DEG, radius: p.radiusFrom });
    return gsap
      .timeline({ paused: true })
      .fromTo(s, { front: 0 }, { front: 1, duration: p.duration, ease: 'power2.inOut' }, 0)
      .fromTo(
        s,
        { flap: p.flapFrom * DEG, radius: p.radiusFrom },
        { flap: p.flap * DEG, radius: p.radius + p.radiusGrow, duration: p.duration * 0.4, ease: 'power2.out' },
        0
      )
      .to(s, { radius: p.radiusLand, duration: p.duration * 0.3, ease: 'power2.inOut' }, p.duration * 0.4)
      .fromTo(s, { shade: 1 }, { shade: 0, duration: p.duration * 0.15, ease: 'power1.inOut' }, p.duration * 0.45)
      .fromTo(s, { gust: 0 }, { gust: 1, duration: p.gustDuration, ease: 'none' }, p.duration * p.gustFrom);
  }

  drive(target, duration, ease, onComplete) {
    gsap.killTweensOf(this.head);
    gsap.to(this.head, {
      t: target,
      duration,
      ease,
      onUpdate: () => {
        this.tl.time(this.head.t);
        this.touch();
      },
      onComplete,
    });
  }

  peek(enter) {
    if (!this.sheets || this.playing) return;
    const p = this.params;
    this.drive(enter ? p.peekAt * p.duration : 0, enter ? 0.7 : 0.55, enter ? 'power3.out' : 'power2.inOut');
  }

  flip(idx) {
    if (!this.sheets) return;
    if (this.playing) {
      if (this.heading === idx) return;
      if (this.state.gust > 0) {
        this.detach();
        this.settle(this.heading);
        this.flip(idx);
        return;
      }
      this.heading = this.top;
      this.drive(0, this.head.t / this.speed, 'none', () => this.settle(this.top));
      return;
    }
    if (idx === this.top) return;
    const dur = this.tl.duration();
    this.playing = true;
    this.heading = idx;
    this.drive(dur, (dur - this.head.t) / this.speed, 'none', () => this.settle(idx));
  }

  settle(idx) {
    this.top = idx;
    this.heading = null;
    this.playing = false;
    this.rebuild();
    this.sheets.forEach((s, i) => (s.mesh.renderOrder = i === idx ? 6 : 5));
    this.touch();
  }

  update() {
    if (this.sheets) {
      this.setPosition();
      if (this.shown) this.render();
    }
    return false;
  }

  signature() {
    if (!this.sheets) return '';
    const s = this.state;
    const m = this.mesh;
    return [this.version, m?.visible, this.top, s.front, s.flap, s.radius, s.gust, s.shade, m?.position.x, m?.position.y].join();
  }

  resize() {
    if (!this.sheets) return;
    this.updateRects();
    this.fitStage();
    this.renderCards();
    this.sortIndices();
    this.lastSignature = '';
  }

  destroy() {
    this.layoutObserver?.disconnect();
    if (this.head) gsap.killTweensOf(this.head);
    this.ghosts?.forEach((g) => this.release(g));
    this.tl?.kill();
    for (const s of this.sheets ?? []) {
      this.scene.removeChild(s.mesh);
      if (s.texture.texture) this.context.deleteTexture(s.texture.texture);
    }
    this.geometry?.remove?.();
    this.material?.remove?.();
    this.context?.getExtension('WEBGL_lose_context')?.loseContext();
    this.sheets = null;
    this.canvas?.classList.remove('is-shown');
    this.section?.classList.remove('is-gl');
  }
}
