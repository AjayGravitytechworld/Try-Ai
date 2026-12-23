import { Program, Mesh, Plane, RenderTarget, Vec2, Color } from 'ogl';

const BASE_VERT = `
attribute vec2 uv;
attribute vec3 position;

uniform vec2 texelSize;

varying vec2 vUv;
varying vec2 vL;
varying vec2 vR;
varying vec2 vT;
varying vec2 vB;

void main() {
  vUv = uv;
  vL = vUv - vec2(texelSize.x, 0.0);
  vR = vUv + vec2(texelSize.x, 0.0);
  vT = vUv + vec2(0.0, texelSize.y);
  vB = vUv - vec2(0.0, texelSize.y);
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const CLEAR_FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTexture;
uniform float value;
void main() {
  gl_FragColor = value * texture2D(uTexture, vUv);
}`;

const SPLAT_FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTarget;
uniform float aspectRatio;
uniform vec3 color;
uniform vec2 point;
uniform float radius;
void main() {
  vec2 p = vUv - point.xy;
  p.x *= aspectRatio;
  vec3 splat = pow(2.0, -dot(p, p) / radius) * color;
  vec3 base = texture2D(uTarget, vUv).xyz;
  gl_FragColor = vec4(base + splat, 1.0);
}`;

const ADVECTION_FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 texelSize;
uniform float dt;
uniform float dissipation;
void main() {
  vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
  gl_FragColor = dissipation * texture2D(uSource, coord);
  gl_FragColor.a = 1.0;
}`;

const DIVERGENCE_FRAG = `
precision highp float;
varying highp vec2 vUv;
varying highp vec2 vL;
varying highp vec2 vR;
varying highp vec2 vT;
varying highp vec2 vB;
uniform sampler2D uVelocity;
void main() {
  float L = texture2D(uVelocity, vL).x;
  float R = texture2D(uVelocity, vR).x;
  float T = texture2D(uVelocity, vT).y;
  float B = texture2D(uVelocity, vB).y;
  vec2 C = texture2D(uVelocity, vUv).xy;
  if (vL.x < 0.0) { L = -C.x; }
  if (vR.x > 1.0) { R = -C.x; }
  if (vT.y > 1.0) { T = -C.y; }
  if (vB.y < 0.0) { B = -C.y; }
  float div = 0.6 * (R - L + T - B);
  gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
}`;

const CURL_FRAG = `
precision highp float;
varying highp vec2 vUv;
varying highp vec2 vL;
varying highp vec2 vR;
varying highp vec2 vT;
varying highp vec2 vB;
uniform sampler2D uVelocity;
void main() {
  float L = texture2D(uVelocity, vL).y;
  float R = texture2D(uVelocity, vR).y;
  float T = texture2D(uVelocity, vT).x;
  float B = texture2D(uVelocity, vB).x;
  float vorticity = R - L - T + B;
  gl_FragColor = vec4(0.05 * vorticity, 0.0, 0.0, 1.0);
}`;

const VORTICITY_FRAG = `
precision highp float;
varying vec2 vUv;
varying vec2 vL;
varying vec2 vR;
varying vec2 vT;
varying vec2 vB;
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform float curl;
uniform float dt;
void main() {
  float L = texture2D(uCurl, vL).x;
  float R = texture2D(uCurl, vR).x;
  float T = texture2D(uCurl, vT).x;
  float B = texture2D(uCurl, vB).x;
  float C = texture2D(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= curl * C;
  force.y *= -1.0;
  vec2 vel = texture2D(uVelocity, vUv).xy;
  gl_FragColor = vec4(vel + force * dt, 0.0, 1.0);
}`;

const PRESSURE_FRAG = `
precision highp float;
varying highp vec2 vUv;
varying highp vec2 vL;
varying highp vec2 vR;
varying highp vec2 vT;
varying highp vec2 vB;
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
void main() {
  float L = texture2D(uPressure, vL).x;
  float R = texture2D(uPressure, vR).x;
  float T = texture2D(uPressure, vT).x;
  float B = texture2D(uPressure, vB).x;
  float divergence = texture2D(uDivergence, vUv).x;
  float pressure = (L + R + B + T - divergence) * 0.25;
  gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
}`;

const GRADIENT_SUBTRACT_FRAG = `
precision highp float;
varying highp vec2 vUv;
varying highp vec2 vL;
varying highp vec2 vR;
varying highp vec2 vT;
varying highp vec2 vB;
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
void main() {
  float L = texture2D(uPressure, vL).x;
  float R = texture2D(uPressure, vR).x;
  float T = texture2D(uPressure, vT).x;
  float B = texture2D(uPressure, vB).x;
  vec2 velocity = texture2D(uVelocity, vUv).xy;
  velocity.xy -= vec2(R - L, T - B);
  gl_FragColor = vec4(velocity, 0.0, 1.0);
}`;

const DEFAULTS = {
  simRes: 128,
  dyeRes: 256,
  iterations: 3,
  densityDissipation: 0.95,
  velocityDissipation: 0.95,
  pressureDissipation: 0.8,
  curlStrength: 14,
  radius: 0.35,
  splatForce: 950,
};

export default class Fluid {
  constructor(app, gl) {
    this.app = app;
    this.gl = gl;
    this.ogl = this.gl.renderer.instance;
    this.context = this.ogl.gl;
    this.sizes = this.app.sizes;
    this.time = this.app.time;
    this.params = { ...DEFAULTS };
    this.mouse = new Vec2();
    this.lastMouse = new Vec2(-1, -1);
    this.splats = [];
    this.idleMs = 2500;
    this.lastInput = 0;
    this.outputColor = new Color(1, 1, 1);
    this.init();
  }

  init() {
    this.context.getExtension('EXT_color_buffer_float');
    this.geometry = new Plane(this.context, { width: 2, height: 2 });
    this.createFramebuffers();
    this.createPasses();
    this.gl.fluidTexture = this.density.read.texture;
  }

  createFramebuffers() {
    const { simRes, dyeRes } = this.params;
    const ctx = this.context;
    this.texelSize = new Vec2(1 / simRes, 1 / simRes);
    this.dyeTexelSize = new Vec2(1 / dyeRes, 1 / dyeRes);
    this.density = this.createDoubleFBO(dyeRes, ctx.LINEAR);
    this.velocity = this.createDoubleFBO(simRes, ctx.LINEAR);
    this.pressure = this.createDoubleFBO(simRes, ctx.NEAREST);
    this.curl = this.createFBO(simRes, ctx.NEAREST);
    this.divergence = this.createFBO(simRes, ctx.NEAREST);
  }

  createFBO(size, filter) {
    const ctx = this.context;
    return new RenderTarget(ctx, {
      width: size,
      height: size,
      type: ctx.HALF_FLOAT,
      format: ctx.RGBA,
      internalFormat: ctx.RGBA16F,
      minFilter: filter,
      magFilter: filter,
      depth: false,
      stencil: false,
    });
  }

  createDoubleFBO(size, filter) {
    return {
      read: this.createFBO(size, filter),
      write: this.createFBO(size, filter),
      swap() {
        const tmp = this.read;
        this.read = this.write;
        this.write = tmp;
      },
    };
  }

  createPass(fragment, uniforms) {
    const program = new Program(this.context, {
      vertex: BASE_VERT,
      fragment,
      uniforms,
      depthTest: false,
      depthWrite: false,
    });
    return new Mesh(this.context, { geometry: this.geometry, program, frustumCulled: false });
  }

  createPasses() {
    this.clearPass = this.createPass(CLEAR_FRAG, {
      texelSize: { value: this.texelSize },
      uTexture: { value: null },
      value: { value: this.params.pressureDissipation },
    });
    this.splatPass = this.createPass(SPLAT_FRAG, {
      texelSize: { value: this.texelSize },
      uTarget: { value: null },
      aspectRatio: { value: this.sizes.width / this.sizes.height },
      color: { value: new Color() },
      point: { value: new Vec2() },
      radius: { value: this.params.radius / 100 },
    });
    this.advectionPass = this.createPass(ADVECTION_FRAG, {
      texelSize: { value: this.texelSize },
      uVelocity: { value: null },
      uSource: { value: null },
      dt: { value: 0.016 },
      dissipation: { value: 1 },
    });
    this.divergencePass = this.createPass(DIVERGENCE_FRAG, {
      texelSize: { value: this.texelSize },
      uVelocity: { value: null },
    });
    this.curlPass = this.createPass(CURL_FRAG, {
      texelSize: { value: this.texelSize },
      uVelocity: { value: null },
    });
    this.vorticityPass = this.createPass(VORTICITY_FRAG, {
      texelSize: { value: this.texelSize },
      uVelocity: { value: null },
      uCurl: { value: null },
      curl: { value: this.params.curlStrength },
      dt: { value: 0.016 },
    });
    this.pressurePass = this.createPass(PRESSURE_FRAG, {
      texelSize: { value: this.texelSize },
      uPressure: { value: null },
      uDivergence: { value: null },
    });
    this.gradientSubtractPass = this.createPass(GRADIENT_SUBTRACT_FRAG, {
      texelSize: { value: this.texelSize },
      uPressure: { value: null },
      uVelocity: { value: null },
    });
  }

  renderPass(scene, target) {
    this.ogl.render({ scene, target, frustumCull: false, clear: false });
  }

  splat({ x, y, dx, dy }) {
    const u = this.splatPass.program.uniforms;
    u.uTarget.value = this.velocity.read.texture;
    u.aspectRatio.value = this.sizes.width / this.sizes.height;
    u.point.value.set(x, y);
    u.color.value.set(dx, dy, 1);
    u.radius.value = this.params.radius / 100;
    this.renderPass(this.splatPass, this.velocity.write);
    this.velocity.swap();

    u.uTarget.value = this.density.read.texture;
    u.color.value.copy(this.outputColor);
    this.renderPass(this.splatPass, this.density.write);
    this.density.swap();
  }

  simulate() {
    for (let i = this.splats.length - 1; i >= 0; i--) {
      this.splat(this.splats.splice(i, 1)[0]);
    }

    this.curlPass.program.uniforms.uVelocity.value = this.velocity.read.texture;
    this.renderPass(this.curlPass, this.curl);

    this.vorticityPass.program.uniforms.uVelocity.value = this.velocity.read.texture;
    this.vorticityPass.program.uniforms.uCurl.value = this.curl.texture;
    this.renderPass(this.vorticityPass, this.velocity.write);
    this.velocity.swap();

    this.divergencePass.program.uniforms.uVelocity.value = this.velocity.read.texture;
    this.renderPass(this.divergencePass, this.divergence);

    this.clearPass.program.uniforms.uTexture.value = this.pressure.read.texture;
    this.clearPass.program.uniforms.value.value = this.params.pressureDissipation;
    this.renderPass(this.clearPass, this.pressure.write);
    this.pressure.swap();

    this.pressurePass.program.uniforms.uDivergence.value = this.divergence.texture;
    for (let i = 0; i < this.params.iterations; i++) {
      this.pressurePass.program.uniforms.uPressure.value = this.pressure.read.texture;
      this.renderPass(this.pressurePass, this.pressure.write);
      this.pressure.swap();
    }

    this.gradientSubtractPass.program.uniforms.uPressure.value = this.pressure.read.texture;
    this.gradientSubtractPass.program.uniforms.uVelocity.value = this.velocity.read.texture;
    this.renderPass(this.gradientSubtractPass, this.velocity.write);
    this.velocity.swap();

    this.advectionPass.program.uniforms.uVelocity.value = this.velocity.read.texture;
    this.advectionPass.program.uniforms.uSource.value = this.velocity.read.texture;
    this.advectionPass.program.uniforms.dissipation.value = this.params.velocityDissipation;
    this.renderPass(this.advectionPass, this.velocity.write);
    this.velocity.swap();

    this.advectionPass.program.uniforms.uVelocity.value = this.velocity.read.texture;
    this.advectionPass.program.uniforms.uSource.value = this.density.read.texture;
    this.advectionPass.program.uniforms.dissipation.value = this.params.densityDissipation;
    this.renderPass(this.advectionPass, this.density.write);
    this.density.swap();

    this.gl.fluidTexture = this.density.read.texture;
  }

  update() {
    if ((this.time?.elapsed ?? 0) - this.lastInput > this.idleMs && this.splats.length === 0) return false;
    const dt = Math.min((this.time?.delta ?? 16) * 0.001, 0.033);
    this.advectionPass.program.uniforms.dt.value = dt;
    this.vorticityPass.program.uniforms.dt.value = dt;
    this.simulate();
    return true;
  }

  getMouse(e) {
    const x = e.clientX / this.sizes.width;
    const y = 1 - e.clientY / this.sizes.height;
    if (this.lastMouse.x < 0) {
      this.lastMouse.set(x, y);
      return;
    }
    const dx = (x - this.lastMouse.x) * this.params.splatForce;
    const dy = (y - this.lastMouse.y) * this.params.splatForce;
    this.lastMouse.set(x, y);
    if (Math.abs(dx) > 0 || Math.abs(dy) > 0) {
      this.splats.push({ x, y, dx, dy });
      this.lastInput = this.time?.elapsed ?? 0;
    }
  }

  resize() {
    this.splatPass.program.uniforms.aspectRatio.value = this.sizes.width / this.sizes.height;
  }

  destroy() {
    this.gl.fluidTexture = null;
  }
}
