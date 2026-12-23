import { Program, Mesh, Plane, Vec2, Color } from 'ogl';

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

uniform vec2 uResolution;
uniform float uCellSize;
uniform float uProgress;
uniform float uEdge;
uniform float uJitter;
uniform vec2 uDirection;
uniform vec3 uColor;
uniform float uAlpha;

in vec2 vUv;
out vec4 fragColor;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

void main() {
  vec2 px = vUv * uResolution;
  vec2 cell = floor(px / uCellSize);
  vec2 cellCount = max(ceil(uResolution / uCellSize), vec2(1.0));
  vec2 cellPos = (cell + 0.5) / cellCount;

  vec2 dir = normalize(uDirection);
  float lo = min(dir.x, 0.0) + min(dir.y, 0.0);
  float hi = max(dir.x, 0.0) + max(dir.y, 0.0);
  float grad = (dot(cellPos, dir) - lo) / max(hi - lo, 0.0001);

  float rnd = hash(cell);
  float threshold = mix(grad, rnd, uJitter);

  float edge = max(uEdge, 0.0001);
  float p = uProgress * (1.0 + 2.0 * edge) - edge;
  float visible = 1.0 - smoothstep(threshold - edge, threshold + edge, p);

  float a = visible * uAlpha;
  fragColor = vec4(uColor * a, a);
}`;

const PARAMS = {
  cellSize: 160,
  progress: 0,
  edge: 0.5,
  jitter: 0.4,
  color: '#c4f041',
  alpha: 1,
  directionX: -1,
  directionY: 1,
};

export default class Reveal {
  constructor(app, gl, scene) {
    this.app = app;
    this.gl = gl;
    this.scene = scene;
    this.sizes = this.app.sizes;
    this.renderer = this.gl.renderer.instance;
    this.context = this.renderer.gl;
    this.params = { ...PARAMS };
    this.init();
  }

  init() {
    this.material = new Program(this.context, {
      vertex: VERT,
      fragment: FRAG,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      cullFace: false,
      uniforms: {
        uResolution: { value: new Vec2(this.sizes.width, this.sizes.height) },
        uCellSize: { value: this.params.cellSize },
        uProgress: { value: this.params.progress },
        uEdge: { value: this.params.edge },
        uJitter: { value: this.params.jitter },
        uDirection: { value: new Vec2(this.params.directionX, this.params.directionY) },
        uColor: { value: new Color(this.params.color) },
        uAlpha: { value: this.params.alpha },
      },
    });
    this.geometry = new Plane(this.context, { width: 1, height: 1 });
    this.mesh = new Mesh(this.context, {
      geometry: this.geometry,
      program: this.material,
      frustumCulled: false,
      renderOrder: 10,
    });
    this.mesh.scale.set(this.sizes.width, this.sizes.height, 1);
    this.mesh.position.set(0, 0, 0);
    this.mesh.setParent(this.scene);
    this.mesh.visible = false;
  }

  setProgress(p) {
    this.params.progress = p;
    this.material.uniforms.uProgress.value = p;
  }

  update() {}

  resize() {
    this.mesh.scale.set(this.sizes.width, this.sizes.height, 1);
    this.material.uniforms.uResolution.value.set(this.sizes.width, this.sizes.height);
  }

  destroy() {
    this.geometry?.remove?.();
    if (this.mesh) this.scene.removeChild(this.mesh);
  }
}
