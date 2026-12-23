import { Renderer, Program, Texture, Mesh, Geometry, Triangle, RenderTarget, Vec2, Vec4 } from 'ogl';
import { hideCanvas } from '../core/gpuIdle.js';
import Fluid from '../gl/Fluid.js';
import { SHAPE_NAMES, SHAPE_WEIGHTS } from '../core/heroShapes.js';

const WEIGHTS = SHAPE_NAMES.map((k) => SHAPE_WEIGHTS[k] ?? 1);
const WEIGHT_SUM = WEIGHTS.reduce((a, b) => a + b, 0);

function pickWeightedShape() {
  let r = Math.random() * WEIGHT_SUM;
  for (let i = 0; i < WEIGHTS.length; i++) {
    r -= WEIGHTS[i];
    if (r < 0) return i;
  }
  return WEIGHTS.length - 1;
}

function createMeta(count, size, params, paletteCount) {
  const arr = new Float32Array(count * 4);
  const baseRadius = size * params.size * 0.5;
  for (let i = 0; i < count; i++) {
    arr[i * 4] = pickWeightedShape();
    arr[i * 4 + 1] = baseRadius * (1 + (Math.random() * 2 - 1) * params.sizeVariance);
    arr[i * 4 + 2] = i % paletteCount;
    arr[i * 4 + 3] = Math.random();
  }
  return arr;
}

function createPositions(count, size, meta, params) {
  const arr = new Float32Array(count * 4);
  const center = size / 2;
  const rim = size * params.rim;
  let maxR = 0;
  for (let i = 0; i < count; i++) maxR = Math.max(maxR, meta[i * 4 + 1]);
  const step = maxR * 2.15;
  let idx = 0;
  for (let y = rim * 0.1 + maxR; idx < count && y < size; y += step) {
    const jitterX = (Math.random() - 0.5) * step * 0.5;
    for (let x = maxR + jitterX; idx < count && x < size; x += step) {
      const r = meta[idx * 4 + 1];
      if (Math.hypot(x - center, y - center) <= rim - r) {
        arr[idx * 4] = x + (Math.random() - 0.5) * step * 0.2;
        arr[idx * 4 + 1] = y + (Math.random() - 0.5) * step * 0.2;
        idx++;
      }
    }
  }
  for (; idx < count; idx++) {
    arr[idx * 4] = center + (Math.random() - 0.5) * size * 0.5;
    arr[idx * 4 + 1] = size * 0.15 + Math.random() * size * 0.3;
  }
  return arr;
}

function createRotations(count) {
  const arr = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) arr[i * 4] = Math.random() * Math.PI * 2;
  return arr;
}

const SIM_VERT = `#version 300 es
precision highp float;
in vec2 position;
in vec2 uv;
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const SIM_FRAG = `#version 300 es
precision highp float;
precision highp sampler2D;

uniform sampler2D uState;
uniform sampler2D uRot;
uniform sampler2D uMeta;
uniform int uCount;
uniform float uT;
uniform float uSize;
uniform float uDt;
uniform float uFrame;
uniform float uGravity;
uniform float uWind;
uniform float uSweep;
uniform float uRelax;
uniform float uContactDamping;
uniform float uContactFriction;
uniform float uSpin;
uniform float uSpinDrag;
uniform float uSpinContactDrag;
uniform float uMaxSpin;
uniform float uSleep;
uniform float uJitter;
uniform float uDrag;
uniform float uRestitution;
uniform float uFriction;
uniform float uMaxSpeed;
uniform float uRim;
uniform float uHandWidth;
uniform float uHandBand;
uniform vec4 uSecond;
uniform vec4 uMinute;
uniform vec4 uHour;
uniform vec4 uPointer;
uniform vec4 uPointerFx;
uniform sampler2D uFluid;
uniform vec4 uFluidFx;
uniform float uPushLimit;

layout(location = 0) out vec4 outState;
layout(location = 1) out vec4 outSpin;

const float PI = 3.141592653589793;
const int MAX_PAIRS = 2048;

uint hashU(uint x) {
  x ^= x >> 16u;
  x *= 0x7feb352du;
  x ^= x >> 15u;
  x *= 0x846ca68bu;
  x ^= x >> 16u;
  return x;
}

vec2 hash2(uint i, uint seed) {
  uint h = hashU(i * 747796405u + seed * 2891336453u);
  uint k = hashU(h ^ 0x9e3779b9u);
  return vec2(float(h & 0x00ffffffu), float(k & 0x00ffffffu)) / 16777216.0;
}

void hand(vec4 h, vec2 c, float sweep, float w, float band, float r, inout vec2 p, inout vec2 v, inout float av) {
  if (h.w < 0.5) return;
  vec2 dh = vec2(sin(h.x), -cos(h.x));
  vec2 th = vec2(cos(h.x), sin(h.x));
  vec2 rv = p - c;
  float s = dot(rv, dh);
  if (s <= 0.0 || s >= h.z) return;
  vec2 q = rv - s * dh;
  float n = length(q);
  if (n >= w + band) return;
  float side = dot(q, th) >= 0.0 ? 1.0 : -1.0;
  float u = h.y * s;
  float k = sweep * clamp(1.0 - (n - w) / max(band, 1e-3), 0.0, 1.0);
  if (side > 0.0) {
    float vt = dot(v, th);
    if (vt < u) {
      v += th * (u - vt) * k;
      av += (u - vt) * k * 0.5 / r;
    }
  }
  v += th * side * 7200.0 * uDt * k;
}

void clearHand(vec4 h, vec2 c, float w, inout vec2 p) {
  if (h.w < 0.5) return;
  vec2 dh = vec2(sin(h.x), -cos(h.x));
  vec2 th = vec2(cos(h.x), sin(h.x));
  vec2 rv = p - c;
  float s = dot(rv, dh);
  if (s <= 0.0 || s >= h.z) return;
  vec2 q = rv - s * dh;
  if (length(q) >= w) return;
  float side = dot(q, th) >= 0.0 ? 1.0 : -1.0;
  p = c + dh * s + th * side * w;
}

void main() {
  ivec2 coord = ivec2(gl_FragCoord.xy);
  int T = int(uT + 0.5);
  int i = coord.y * T + coord.x;
  uint id = uint(i);
  uint frame = uint(uFrame);

  vec4 s = texelFetch(uState, coord, 0);
  vec2 rot = texelFetch(uRot, coord, 0).xy;
  float ri = max(texelFetch(uMeta, coord, 0).y, 1e-3);

  if (i >= uCount) {
    outState = s;
    outSpin = vec4(rot, 0.0, 0.0);
    return;
  }

  vec2 p = s.xy;
  vec2 v = s.zw;
  float ang = rot.x;
  float av = rot.y;

  float dt = uDt;
  vec2 c = vec2(uSize * 0.5);
  float R = uSize * uRim;
  vec2 rv = p - c;
  float r = max(length(rv), 1e-3);
  float phi = atan(rv.x, -rv.y);
  vec2 tcw = vec2(cos(phi), sin(phi));

  vec2 a = vec2(0.0, uGravity);
  float wd = mod(phi - uSecond.x + PI, 2.0 * PI) - PI;
  float angular = 0.12 + 0.88 * pow(1.0 - abs(wd) / PI, 3.0);
  a += tcw * 600.0 * uWind * angular * clamp(r / R, 0.2, 1.0);

  float angAcc = 0.0;
  float contacts = 0.0;
  a += uJitter * (hash2(id, frame) * 2.0 - 1.0);

  if (uPointerFx.w > 0.5) {
    vec2 dv = p - uPointer.xy;
    float pd = length(dv);
    float Rp = uSize * uPointerFx.x;
    if (pd < Rp) {
      float f = pow(1.0 - pd / Rp, 2.0);
      vec2 dir = dv / max(pd, 1e-5);
      if (pd < 1.0) {
        float rnd = hash2(id, frame + 5501u).x * 2.0 * PI;
        dir = vec2(cos(rnd), sin(rnd));
      }
      a += dir * uPointerFx.y * f;
      float ps = length(uPointer.zw);
      if (ps > 1e-4) a += (uPointer.zw / ps) * uPointerFx.z * min(ps, 3.0) * f;
    }
  }

  if (uFluidFx.y > 0.5) {
    vec2 fv = texture(uFluid, vec2(p.x / uSize, 1.0 - p.y / uSize)).xy;
    a += vec2(fv.x, -fv.y) * (uSize / uFluidFx.z) * uFluidFx.x;
  }

  v *= exp(-uDrag * dt);
  v += a * dt;
  av *= exp(-uSpinDrag * dt);

  hand(uSecond, c, uSweep, uHandWidth + ri, uHandBand, ri, p, v, av);
  hand(uMinute, c, uSweep, uHandWidth + ri, uHandBand, ri, p, v, av);
  hand(uHour, c, uSweep, uHandWidth + ri, uHandBand, ri, p, v, av);

  vec2 pOld = s.xy;
  vec2 pPred = p + v * dt;
  vec2 corr = vec2(0.0);
  for (int j = 0; j < MAX_PAIRS; j++) {
    if (j >= uCount) break;
    if (j == i) continue;
    ivec2 jc = ivec2(j % T, j / T);
    vec4 sj = texelFetch(uState, jc, 0);
    float rj = texelFetch(uMeta, jc, 0).y;
    vec2 dv = pPred - sj.xy;
    float d = length(dv);
    float rr = ri + rj;
    if (d >= rr || d <= 1e-4) continue;
    vec2 n = dv / d;
    corr += n * (rr - d) * 0.5;
    vec2 vrel = v - sj.zw;
    vec2 vt = vrel - n * dot(vrel, n);
    corr -= vt * dt * uContactFriction * 0.5;
    float slip = n.x * vt.y - n.y * vt.x;
    angAcc += -slip / ri * uSpin;
    contacts += 1.0;
  }

  vec2 push = corr * uRelax / max(dt, 1e-4);
  float pushSpeed = length(push);
  p = pPred + corr * uRelax;
  v = (pPred - pOld) / max(dt, 1e-4) + (pushSpeed > uPushLimit ? push * (uPushLimit / pushSpeed) : push);
  av += angAcc * dt;
  if (contacts > 0.0) {
    v *= exp(-uContactDamping * dt);
    av *= exp(-uSpinContactDrag * dt);
    if (length(v) < uSleep) {
      v = vec2(0.0);
      av = 0.0;
    }
  }
  ang += av * dt;

  clearHand(uSecond, c, uHandWidth + ri, p);
  clearHand(uMinute, c, uHandWidth + ri, p);
  clearHand(uHour, c, uHandWidth + ri, p);

  float lim = R - ri;
  vec2 rv2 = p - c;
  float r2 = length(rv2);
  if (r2 > lim) {
    vec2 rh = rv2 / max(r2, 1e-5);
    p = c + rh * lim;
    float vr = dot(v, rh);
    if (vr > 0.0) v -= (1.0 + uRestitution) * vr * rh;
    vec2 vrad = rh * dot(v, rh);
    v = vrad + (v - vrad) * (1.0 - 0.5 * uFriction);
    av = dot(v, vec2(-rh.y, rh.x)) / ri;
  }

  av = clamp(av, -uMaxSpin, uMaxSpin);
  float sp = length(v);
  if (sp > uMaxSpeed) v = v / sp * uMaxSpeed;

  if (!(dot(p, p) < 1e12) || !(dot(v, v) < 1e12) || !(abs(ang) < 1e12) || !(abs(av) < 1e12)) {
    vec2 rs = hash2(id, frame + 9871u);
    p = vec2(c.x + (rs.x - 0.5) * uSize * 0.5, uSize * 0.15 + rs.y * uSize * 0.3);
    v = vec2(0.0);
    av = 0.0;
    ang = 0.0;
  }

  outState = vec4(p, v);
  outSpin = vec4(ang, av, 0.0, 0.0);
}`;

const SHAPE_VERT = `#version 300 es
precision highp float;
precision highp sampler2D;

in vec2 position;
in vec2 uv;
in float aIndex;

uniform sampler2D uState;
uniform sampler2D uRot;
uniform sampler2D uMeta;
uniform float uT;
uniform float uSize;
uniform float uDrawScale;
uniform vec2 uAtlasGrid;
uniform vec3 uPalette[6];

out vec2 vUv;
out vec3 vColor;

void main() {
  int T = int(uT + 0.5);
  int i = int(aIndex);
  ivec2 coord = ivec2(i % T, i / T);

  vec2 p = texelFetch(uState, coord, 0).xy;
  float ang = texelFetch(uRot, coord, 0).x;
  vec4 meta = texelFetch(uMeta, coord, 0);

  float hs = meta.y * uDrawScale;
  float sa = sin(ang);
  float ca = cos(ang);
  vec2 corner = vec2(position.x * ca - position.y * sa, position.x * sa + position.y * ca) * hs;
  vec2 world = p + corner;

  gl_Position = vec4(2.0 * world.x / uSize - 1.0, 1.0 - 2.0 * world.y / uSize, 0.0, 1.0);
  float sh = floor(meta.x + 0.5);
  float col = mod(sh, uAtlasGrid.x);
  float row = floor(sh / uAtlasGrid.x);
  vUv = vec2((col + uv.x) / uAtlasGrid.x, 1.0 - (row + uv.y) / uAtlasGrid.y);
  vColor = uPalette[int(meta.z + 0.5) % 6];
}`;

const SHAPE_FRAG = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
in vec3 vColor;
uniform sampler2D uAtlas;
out vec4 fragColor;
void main() {
  float alpha = texture(uAtlas, vUv).a;
  if (alpha < 0.01) discard;
  fragColor = vec4(vColor * alpha, alpha);
}`;

const QUAD_POS = new Float32Array([-1, -1, 1, -1, 1, 1, -1, 1]);
const QUAD_UV = new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]);
const QUAD_IDX = new Uint16Array([0, 1, 2, 0, 2, 3]);

const nextPow2 = (n) => {
  let t = 1;
  while (t * t < n) t *= 2;
  return t;
};

const hexRgb = (hex) => {
  const n = parseInt(hex.replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

export default class ClockWebGL {
  constructor(canvas, { size, dpr, count, palette, atlas, params }) {
    this.canvas = canvas;
    this.size = size;
    this.dpr = dpr;
    this.count = Math.max(1, Math.floor(count));
    this.atlas = atlas;
    this.params = params;
    this.paletteCount = palette.length;
    this.palette = [];
    for (let i = 0; i < 6; i++) this.palette.push(...hexRgb(palette[i % palette.length]));
    this.frame = 0;
    this.ready = false;
    this.destroyed = false;
  }

  async init() {
    try {
      const px = Math.round(this.size * this.dpr);
      hideCanvas(this.canvas);
      this.renderer = new Renderer({
        canvas: this.canvas,
        webgl: 2,
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        dpr: 1,
        width: px,
        height: px,
      });
      this.gl = this.renderer.gl;
      this.canvas.style.removeProperty('width');
      this.canvas.style.removeProperty('height');
      if (!this.renderer.isWebgl2 || !this.renderer.getExtension('EXT_color_buffer_float')) return false;

      this.gl.clearColor(0, 0, 0, 0);
      this.T = nextPow2(this.count);
      this.read = this.createTarget();
      this.write = this.createTarget();
      if (!this.isComplete(this.read) || !this.isComplete(this.write)) return false;

      this.metaTexture = this.createDataTexture();
      this.atlasTexture = new Texture(this.gl, {
        image: this.atlas.canvas,
        generateMipmaps: true,
        minFilter: this.gl.LINEAR_MIPMAP_LINEAR,
        magFilter: this.gl.LINEAR,
        premultiplyAlpha: true,
      });
      this.fluid = new Fluid({ sizes: { width: 1, height: 1 } }, { renderer: { instance: this.renderer } });
      this.createUniforms();
      this.createPasses();
      this.respawn();
      this.ready = true;
      return true;
    } catch (err) {
      console.warn('[Clock] WebGL init failed', err);
      return false;
    }
  }

  createTarget() {
    return new RenderTarget(this.gl, {
      width: this.T,
      height: this.T,
      color: 2,
      type: this.gl.FLOAT,
      format: this.gl.RGBA,
      internalFormat: this.gl.RGBA32F,
      minFilter: this.gl.NEAREST,
      magFilter: this.gl.NEAREST,
      depth: false,
      stencil: false,
    });
  }

  createDataTexture() {
    return new Texture(this.gl, {
      image: new Float32Array(this.T * this.T * 4),
      width: this.T,
      height: this.T,
      type: this.gl.FLOAT,
      format: this.gl.RGBA,
      internalFormat: this.gl.RGBA32F,
      minFilter: this.gl.NEAREST,
      magFilter: this.gl.NEAREST,
      generateMipmaps: false,
      flipY: false,
    });
  }

  isComplete(rt) {
    this.renderer.bindFramebuffer(rt);
    const status = this.gl.checkFramebufferStatus(this.gl.FRAMEBUFFER);
    this.renderer.bindFramebuffer();
    return status === this.gl.FRAMEBUFFER_COMPLETE;
  }

  createUniforms() {
    this.u = {
      uState: { value: this.read.textures[0] },
      uRot: { value: this.read.textures[1] },
      uMeta: { value: this.metaTexture },
      uAtlas: { value: this.atlasTexture },
      uAtlasGrid: { value: new Vec2(this.atlas.cols, this.atlas.rows) },
      uPalette: { value: this.palette },
      uCount: { value: this.count },
      uT: { value: this.T },
      uSize: { value: this.size },
      uDrawScale: { value: 1 },
      uDt: { value: 0 },
      uFrame: { value: 0 },
      uGravity: { value: 0 },
      uWind: { value: 0 },
      uSweep: { value: 0 },
      uRelax: { value: 0.6 },
      uContactDamping: { value: 0 },
      uContactFriction: { value: 0 },
      uSpin: { value: 0 },
      uSpinDrag: { value: 0 },
      uSpinContactDrag: { value: 0 },
      uMaxSpin: { value: 15 },
      uSleep: { value: 10 },
      uJitter: { value: 0 },
      uDrag: { value: 0 },
      uRestitution: { value: 0 },
      uFriction: { value: 0 },
      uMaxSpeed: { value: 0 },
      uRim: { value: 0.485 },
      uHandWidth: { value: 4 },
      uHandBand: { value: 14 },
      uSecond: { value: new Vec4() },
      uMinute: { value: new Vec4() },
      uHour: { value: new Vec4() },
      uPointer: { value: new Vec4() },
      uPointerFx: { value: new Vec4() },
      uFluid: { value: this.fluid.velocity.read.texture },
      uFluidFx: { value: new Vec4() },
      uPushLimit: { value: this.params.pushLimit },
    };
  }

  createPasses() {
    const gl = this.gl;
    const u = this.u;
    this.simProgram = new Program(gl, {
      vertex: SIM_VERT,
      fragment: SIM_FRAG,
      uniforms: { ...u },
      depthTest: false,
      depthWrite: false,
    });
    this.simMesh = new Mesh(gl, { geometry: new Triangle(gl), program: this.simProgram, frustumCulled: false });

    this.shapeProgram = new Program(gl, {
      vertex: SHAPE_VERT,
      fragment: SHAPE_FRAG,
      uniforms: {
        uState: u.uState,
        uRot: u.uRot,
        uMeta: u.uMeta,
        uAtlas: u.uAtlas,
        uAtlasGrid: u.uAtlasGrid,
        uPalette: u.uPalette,
        uT: u.uT,
        uSize: u.uSize,
        uDrawScale: u.uDrawScale,
      },
      depthTest: false,
      depthWrite: false,
      cullFace: null,
    });
    this.shapeProgram.setBlendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.shapeProgram.transparent = true;

    const indices = new Float32Array(this.count);
    for (let i = 0; i < this.count; i++) indices[i] = i;
    this.quad = new Geometry(gl, {
      position: { size: 2, data: QUAD_POS },
      uv: { size: 2, data: QUAD_UV },
      index: { size: 1, data: QUAD_IDX },
      aIndex: { size: 1, data: indices, instanced: 1 },
    });
    this.shapeMesh = new Mesh(gl, { geometry: this.quad, program: this.shapeProgram, frustumCulled: false });
  }

  respawn() {
    if (this.destroyed || !this.u) return;
    const meta = createMeta(this.count, this.size, this.params, this.paletteCount);
    const pos = createPositions(this.count, this.size, meta, this.params);
    const rot = createRotations(this.count);
    const pack = (src) => {
      const dst = new Float32Array(this.T * this.T * 4);
      dst.set(src.subarray(0, Math.min(src.length, dst.length)));
      return dst;
    };
    this.upload(this.metaTexture, pack(meta));
    for (const rt of [this.read, this.write]) {
      this.upload(rt.textures[0], pack(pos));
      this.upload(rt.textures[1], pack(rot));
    }
    this.frame = 0;
    this.u.uState.value = this.read.textures[0];
    this.u.uRot.value = this.read.textures[1];
  }

  upload(tex, data) {
    tex.image = data;
    tex.needsUpdate = true;
    tex.update();
  }

  step(dt, { hands, pointer, params, fluid, steps = 1 }) {
    if (!this.ready || this.destroyed) return;
    this.stepFluid(fluid?.dt ?? dt, fluid, params);
    const u = this.u;
    this.frame = (this.frame + 1) % 65536;
    u.uDt.value = dt;
    u.uFrame.value = this.frame;
    u.uSize.value = this.size;
    u.uT.value = this.T;
    u.uCount.value = this.count;
    u.uGravity.value = params.gravity;
    u.uWind.value = params.wind;
    u.uSweep.value = params.sweep;
    u.uRelax.value = params.relax;
    u.uContactDamping.value = params.contactDamping;
    u.uContactFriction.value = params.contactFriction;
    u.uSpin.value = params.spin;
    u.uSpinDrag.value = params.spinDrag;
    u.uSpinContactDrag.value = params.spinContactDrag;
    u.uMaxSpin.value = params.maxSpin;
    u.uSleep.value = params.sleep;
    u.uJitter.value = params.jitter;
    u.uDrag.value = params.drag;
    u.uRestitution.value = params.restitution;
    u.uFriction.value = params.friction;
    u.uMaxSpeed.value = params.maxSpeed;
    u.uRim.value = params.rim;
    u.uHandWidth.value = params.handWidth;
    u.uHandBand.value = params.handBand;
    u.uPushLimit.value = params.pushLimit;

    const half = this.size * 0.5;
    const sweepAll = params.sweepAll ? 1 : 0;
    u.uSecond.value.set(hands.second.angle, hands.second.omega, hands.second.length * half, 1);
    u.uMinute.value.set(hands.minute.angle, hands.minute.omega, hands.minute.length * half, sweepAll);
    u.uHour.value.set(hands.hour.angle, hands.hour.omega, hands.hour.length * half, sweepAll);
    u.uPointer.value.set(pointer.x, pointer.y, pointer.vx, pointer.vy);
    u.uPointerFx.value.set(params.pointerRadius, params.pointerPush, params.pointerSweep, pointer.active ? 1 : 0);
    u.uFluid.value = this.fluid.velocity.read.texture;
    u.uFluidFx.value.set(params.fluidForce, fluid?.active ? 1 : 0, this.fluid.params.simRes, 0);

    for (let i = 0; i < steps; i++) {
      u.uState.value = this.read.textures[0];
      u.uRot.value = this.read.textures[1];
      this.renderer.render({ scene: this.simMesh, target: this.write, clear: false });
      const tmp = this.read;
      this.read = this.write;
      this.write = tmp;
    }
  }

  stepFluid(dt, fluid, params) {
    const f = this.fluid;
    if (fluid?.splat) f.splats.push(fluid.splat);
    if (fluid?.active) {
      f.params.radius = params.fluidRadius;
      f.params.velocityDissipation = params.fluidFade;
      f.vorticityPass.program.uniforms.curl.value = params.fluidCurl;
      f.vorticityPass.program.uniforms.dt.value = dt;
      f.advectionPass.program.uniforms.dt.value = dt;
      f.simulate();
    }
  }

  render() {
    if (!this.ready || this.destroyed) return;
    this.u.uState.value = this.read.textures[0];
    this.u.uRot.value = this.read.textures[1];
    this.u.uSize.value = this.size;
    this.u.uDrawScale.value = this.params.drawScale;
    this.renderer.render({ scene: this.shapeMesh, clear: true });
  }

  resize(size, dpr) {
    if (!this.ready || this.destroyed) return;
    this.size = size;
    this.dpr = dpr;
    const px = Math.round(size * dpr);
    this.canvas.width = px;
    this.canvas.height = px;
    this.renderer.width = px;
    this.renderer.height = px;
    this.renderer.dpr = 1;
    this.u.uSize.value = size;
  }

  disposeTarget(rt) {
    if (!rt) return;
    this.gl.deleteFramebuffer(rt.buffer);
    for (const tex of rt.textures) this.gl.deleteTexture(tex.texture);
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.ready = false;
    if (this.gl) {
      this.simMesh?.geometry.remove();
      this.quad?.remove();
      this.simProgram?.remove();
      this.shapeProgram?.remove();
      this.disposeTarget(this.read);
      this.disposeTarget(this.write);
      if (this.metaTexture) this.gl.deleteTexture(this.metaTexture.texture);
      if (this.atlasTexture) this.gl.deleteTexture(this.atlasTexture.texture);
      this.fluid?.destroy();
      this.renderer.getExtension('WEBGL_lose_context')?.loseContext();
    }
  }
}
