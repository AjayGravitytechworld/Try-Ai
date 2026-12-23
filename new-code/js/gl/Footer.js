import { Program, Texture, Mesh, Plane, Vec2, Color } from 'ogl';

const VERT = `#version 300 es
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

const FRAG = `#version 300 es
precision highp float;

uniform sampler2D uTexture;
uniform float uHasVideo;
uniform vec2 uVideoRes;
uniform float uCellSize;
uniform vec3 uBgColor;
uniform vec3 uBgDot1;
uniform vec3 uBgDot2;
uniform vec3 uFigureColor;
uniform vec3 uCellColor;
uniform vec3 uCrossColor;
uniform float uDepthHi;
uniform float uDepthLo;
uniform float uLumaDark;
uniform float uPackScale;
uniform float uSideOff;
uniform float uJitter;
uniform float uScale;
uniform float uOffsetY;
uniform float uDotSize;
uniform float uArmW;
uniform float uPad;
uniform vec2 uSideCenter;
uniform float uSideWidth;
uniform float uSingle;
uniform float uTime;
uniform float uAnimSpeed;
uniform sampler2D uFluid;
uniform vec2 uViewport;
uniform float uFluidStrength;
uniform float uFluidSwell;
uniform float uPulse;
uniform float uPulseScramble;
uniform float uReveal;
uniform float uRevealJitter;
uniform sampler2D uFireworks;
uniform float uFireworksActive;
uniform float uVideoHide;

in vec2 vUv;
out vec4 fragColor;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

vec3 glyphColor(vec2 cellUv) {
  float vBar = step(abs(cellUv.x - 0.5), uArmW) * step(abs(cellUv.y - 0.5), 0.5 - uPad);
  float hBar = step(abs(cellUv.y - 0.5), uArmW) * step(abs(cellUv.x - 0.5), 0.5 - uPad);
  float crossMask = clamp(vBar + hBar, 0.0, 1.0);
  return mix(uCellColor, uCrossColor, crossMask);
}

void main() {
  vec2 px = vUv * uViewport;
  vec2 cell = floor(px / uCellSize);
  vec2 cellUv = fract(px / uCellSize);

  vec2 sub = floor(cellUv * 2.0);
  vec2 subUv = fract(cellUv * 2.0);
  float checker = mod(cell.x + cell.y + sub.x + sub.y, 2.0);
  vec3 dotCol = mix(uBgDot1, uBgDot2, checker);
  float mask = step(max(abs(subUv.x - 0.5), abs(subUv.y - 0.5)), uDotSize);
  vec3 col = mix(uBgColor, dotCol, mask);

  vec2 cellCenter = (cell + 0.5) * uCellSize;
  float h = hash(cell + floor(uTime * uAnimSpeed) + floor(uPulse * uPulseScramble));

  vec2 fluidUv = cellCenter / uViewport;
  float energy = texture(uFluid, fluidUv).r;
  if (energy * uFluidStrength > 0.3 + h * 0.6) col = glyphColor(cellUv);

  if (uHasVideo > 0.5 && hash(cell * 2.17 + 5.3) >= uVideoHide) {
    float halfW = uViewport.x * 0.5;
    float sideIdx = uSingle > 0.5 || cellCenter.x < halfW ? 0.0 : 1.0;

    float s = min(uSideWidth / uVideoRes.x, uViewport.y / uVideoRes.y) * uScale;
    vec2 vidSize = uVideoRes * s;
    float centerX = mix(uSideCenter.x, uSideCenter.y, sideIdx);
    vec2 offset = vec2(centerX - vidSize.x * 0.5, (uViewport.y - vidSize.y) * uOffsetY);
    vec2 vidUv = (cellCenter - offset) / vidSize;

    if (vidUv.x >= 0.0 && vidUv.x <= 1.0 && vidUv.y >= 0.0 && vidUv.y <= 1.0) {
      vidUv.x = clamp(vidUv.x, 0.006, 0.994);
      float paneX = sideIdx * uSideOff + vidUv.x * uPackScale;
      vec3 vidCol = texture(uTexture, vec2(paneX, vidUv.y)).rgb;
      float depth = texture(uTexture, vec2(paneX + uPackScale, vidUv.y)).r;

      depth += (h - 0.5) * uJitter + energy * uFluidSwell;
      float luma = dot(vidCol, vec3(0.299, 0.587, 0.114));

      if (depth > uDepthHi) {
        if (luma < uLumaDark) col = glyphColor(cellUv);
        else col = uFigureColor;
      } else if (depth > uDepthLo) {
        col = glyphColor(cellUv);
      }
    }
  }

  float fwCell = 0.0;
  if (uFireworksActive > 0.5) {
    vec4 fw = texture(uFireworks, fluidUv);
    if (fw.a > 0.35 + h * 0.4) {
      col = fw.rgb / max(fw.a, 0.001);
      fwCell = 1.0;
    } else if (fw.a > 0.12 + h * 0.2) {
      col = glyphColor(cellUv);
      fwCell = 1.0;
    }
  }

  float grad = cellCenter.y / uViewport.y;
  float rh = hash(cell * 1.37 + 13.7);
  float revealT = mix(grad, rh, uRevealJitter);
  float alpha = max(step(revealT, uReveal), fwCell);
  fragColor = vec4(col * alpha, alpha);
}`;

const PARAMS = {
  cellSize: 8,
  bgColor: '#b1d3fe',
  bgDot1: '#9fc0f2',
  bgDot2: '#c9dcff',
  figureColor: '#ffc2aa',
  cellColor: '#aac2aa',
  crossColor: '#ffffff',
  depthHi: 0.49,
  depthLo: 0.22,
  lumaDark: 0.53,
  jitter: 0.26,
  scale: 1,
  offsetY: 0.5,
  dotSize: 0.35,
  armW: 0.07,
  pad: 0.16,
  animSpeed: 0,
  fluidStrength: 0.6,
  fluidSwell: 0.12,
  pulseStrength: 1,
  pulseDecay: 0.92,
  pulseScramble: 14,
  typeSplats: 6,
  typeRadius: 58,
  typeForce: 500,
  revealJitter: 0.61,
  revealSpan: 1,
};

export default class Footer {
  constructor(app, gl, scene, section) {
    this.app = app;
    this.gl = gl;
    this.scene = scene;
    this.section = section;
    if (!this.section) return;
    this.sizes = this.app.sizes;
    this.time = this.app.time;
    this.renderer = this.gl.renderer.instance;
    this.context = this.renderer.gl;
    this.params = { ...PARAMS };
    this.init();
  }

  init() {
    this.updateRects();
    this.blackTexture = new Texture(this.context, {
      image: new Uint8Array([0, 0, 0, 255]),
      width: 1,
      height: 1,
      generateMipmaps: false,
    });
    this.material = new Program(this.context, {
      vertex: VERT,
      fragment: FRAG,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      cullFace: false,
      uniforms: {
        uTexture: { value: this.blackTexture },
        uHasVideo: { value: 0 },
        uVideoRes: { value: new Vec2(960, 534) },
        uCellSize: { value: this.params.cellSize },
        uBgColor: { value: new Color(this.params.bgColor) },
        uBgDot1: { value: new Color(this.params.bgDot1) },
        uBgDot2: { value: new Color(this.params.bgDot2) },
        uFigureColor: { value: new Color(this.params.figureColor) },
        uCellColor: { value: new Color(this.params.cellColor) },
        uCrossColor: { value: new Color(this.params.crossColor) },
        uDepthHi: { value: this.params.depthHi },
        uDepthLo: { value: this.params.depthLo },
        uLumaDark: { value: this.params.lumaDark },
        uPackScale: { value: 0.5 },
        uSideOff: { value: 0 },
        uJitter: { value: this.params.jitter },
        uScale: { value: this.params.scale },
        uOffsetY: { value: this.params.offsetY },
        uDotSize: { value: this.params.dotSize },
        uArmW: { value: this.params.armW },
        uPad: { value: this.params.pad },
        uSideCenter: { value: new Vec2(this.sizes.width * 0.25, this.sizes.width * 0.75) },
        uSideWidth: { value: this.sizes.width * 0.5 },
        uSingle: { value: 0 },
        uTime: { value: 0 },
        uAnimSpeed: { value: this.params.animSpeed },
        uFluid: { value: this.blackTexture },
        uViewport: { value: new Vec2(this.sizes.width, this.sizes.height) },
        uFluidStrength: { value: this.params.fluidStrength },
        uFluidSwell: { value: this.params.fluidSwell },
        uPulse: { value: 0 },
        uPulseScramble: { value: this.params.pulseScramble },
        uReveal: { value: 0 },
        uRevealJitter: { value: this.params.revealJitter },
        uFireworks: { value: this.blackTexture },
        uFireworksActive: { value: 0 },
        uVideoHide: { value: 0 },
      },
    });

    this.geometry = new Plane(this.context, { width: 1, height: 1 });
    this.mesh = new Mesh(this.context, {
      geometry: this.geometry,
      program: this.material,
      frustumCulled: false,
      renderOrder: 0,
    });
    this.mesh.scale.set(this.sizes.width, this.sizes.height, 1);
    this.mesh.setParent(this.scene);

    this.setSideCenters();
    this.setPosition();
    this.setVideo();
    this.setTyping();

    this.layoutObserver = new ResizeObserver(() => {
      this.updateRects();
      this.setSideCenters();
    });
    this.layoutObserver.observe(document.body);
  }

  updateRects() {
    if (this.section) this.rects = this.section.getBoundingClientRect();
  }

  setScroll() {
    this.updateRects();
  }

  setSideCenters() {
    const w = this.sizes.width;
    const u = this.material.uniforms;
    const single = window.matchMedia('(max-width: 1023px)').matches;
    u.uSingle.value = single ? 1 : 0;
    if (single) {
      u.uSideCenter.value.set(w * 0.5, w * 0.5);
      u.uSideWidth.value = w;
      return;
    }
    const legal = document.querySelector('.nav_legal');
    const sideW = legal ? Math.max((w - legal.offsetWidth) * 0.5, 0) : w * 0.5;
    u.uSideCenter.value.set(sideW * 0.5, w - sideW * 0.5);
    u.uSideWidth.value = sideW;
  }

  setPosition() {
    if (!this.mesh || !this.rects) return;
    const visible = this.rects.bottom > 0 && this.rects.top < this.sizes.height;
    this.mesh.visible = visible;
    const t = (this.sizes.height - this.rects.top) / (this.sizes.height * this.params.revealSpan);
    this.material.uniforms.uReveal.value = Math.min(Math.max(t, 0), 1) * 1.02;
  }

  setVideo() {
    const v = document.createElement('video');
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.autoplay = false;
    v.preload = 'metadata';
    v.crossOrigin = 'anonymous';
    this.video = v;

    this.texture = new Texture(this.context, {
      generateMipmaps: false,
      minFilter: this.context.LINEAR,
      magFilter: this.context.LINEAR,
    });
    this.material.uniforms.uTexture.value = this.texture;
    this.textureBound = false;
    this.videoFrameReady = false;
    this.lastVideoTime = -1;
    this.hasRVFC = 'requestVideoFrameCallback' in v;
    if (this.hasRVFC) {
      const cb = () => {
        this.videoFrameReady = true;
        this.rvfcId = v.requestVideoFrameCallback(cb);
      };
      this.rvfcId = v.requestVideoFrameCallback(cb);
    }

    this.observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        this.sectionInView = e.isIntersecting;
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      });
    });
    this.observer.observe(this.section);

    this.nearObserver = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          this.nearObserver.disconnect();
          v.preload = 'auto';
          v.src = this.section.dataset.footerVideo || '/video/footer.mp4';
          if (this.sectionInView) v.play().catch(() => {});
        }
      },
      { rootMargin: '300% 0px' }
    );
    this.nearObserver.observe(this.section);
  }

  setTyping() {
    this.pulse = 0;
    this.onType = (e) => {
      if (!e.target.matches('input')) return;
      const r = e.target.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      this.pulse = 1;
      const fluid = this.gl.world?.fluid;
      if (!fluid) return;
      const count = Math.round(this.params.typeSplats);
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + Math.random() * 0.6;
        fluid.splats.push({
          x: (cx + Math.cos(a) * this.params.typeRadius) / this.sizes.width,
          y: 1 - (cy + Math.sin(a) * this.params.typeRadius) / this.sizes.height,
          dx: Math.cos(a) * this.params.typeForce,
          dy: -Math.sin(a) * this.params.typeForce,
        });
      }
      fluid.lastInput = this.time?.elapsed ?? 0;
    };
    document.addEventListener('input', this.onType);
  }

  update() {
    if (!this.mesh) return false;
    this.setPosition();
    if (!this.mesh.visible) return false;

    const u = this.material.uniforms;
    u.uTime.value = this.time.elapsed * 0.001;
    u.uFluid.value = this.gl.fluidTexture || this.blackTexture;
    this.pulse *= this.params.pulseDecay;
    u.uPulse.value = this.pulse * this.params.pulseStrength;

    const active = this.pulse > 0.001 || u.uFireworksActive.value > 0.5;
    if (!this.video || this.video.readyState < 2) return active;

    if (!this.textureBound) {
      this.texture.image = this.video;
      this.textureBound = true;
    }

    let updated = false;
    if (this.hasRVFC) {
      if (this.videoFrameReady) {
        this.texture.needsUpdate = true;
        this.videoFrameReady = false;
        updated = true;
      }
    } else if (this.video.currentTime !== this.lastVideoTime) {
      this.lastVideoTime = this.video.currentTime;
      this.texture.needsUpdate = true;
      updated = true;
    }

    if (this.video.videoWidth && u.uHasVideo.value < 0.5) {
      const dual = this.video.videoWidth / this.video.videoHeight > 2;
      u.uPackScale.value = dual ? 0.25 : 0.5;
      u.uSideOff.value = dual ? 0.5 : 0;
      u.uVideoRes.value.set(this.video.videoWidth * (dual ? 0.25 : 0.5), this.video.videoHeight);
      u.uHasVideo.value = 1;
    }
    return active || updated;
  }

  resize() {
    if (!this.mesh) return;
    this.mesh.scale.set(this.sizes.width, this.sizes.height, 1);
    this.material.uniforms.uViewport.value.set(this.sizes.width, this.sizes.height);
    this.updateRects();
    this.setSideCenters();
  }

  destroy() {
    this.observer?.disconnect();
    this.nearObserver?.disconnect();
    this.layoutObserver?.disconnect();
    if (this.onType) document.removeEventListener('input', this.onType);
    if (this.video) {
      if (this.hasRVFC && this.rvfcId) this.video.cancelVideoFrameCallback(this.rvfcId);
      this.video.pause();
      this.video.src = '';
      this.video.load();
    }
    this.geometry?.remove?.();
    if (this.mesh) this.scene.removeChild(this.mesh);
  }
}
