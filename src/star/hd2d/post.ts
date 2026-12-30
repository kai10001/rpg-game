import * as T from 'three';
import {
  BlendFunction, BloomEffect, DepthOfFieldEffect, Effect, EffectComposer, EffectPass,
  Pass, RenderPass, ToneMappingEffect, ToneMappingMode, VignetteEffect,
} from 'postprocessing';
import type { Pose } from './director';

export type Lens = {
  mode: 'tilt' | 'depth' | 'off';
  focusCenter: number;
  falloff: number;
  bloom: number;
  post: boolean;
};

// Use the same screen-space mask in both directions. Sample the original frame
// in the sharp strip so even tiny details there avoid the half-resolution buffers.
const mask = `
  varying vec2 vUv;
  uniform vec4 band;
  float amount() {
    return smoothstep(0.,band.z,abs(vUv.y-band.x)-band.y*.5);
  }`;
const vertexShader = `
  varying vec2 vUv;
  void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
class TiltShiftPass extends Pass {
  private half = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, depthBuffer: false });
  private soft = this.half.clone();
  private band = new T.Vector4();
  private step = new T.Vector2();
  private blur = new T.ShaderMaterial({
    uniforms: { source: new T.Uniform(null), band: new T.Uniform(this.band), axis: new T.Uniform(this.step) },
    vertexShader, depthTest: false, depthWrite: false,
    fragmentShader: mask + `
      uniform sampler2D source;
      uniform vec2 axis;
      void main() {
        vec2 d=axis*amount()*band.w;
        vec3 sum=texture2D(source,vUv).rgb;
        float weight=1.;
        for(int i=1;i<=7;i++){
          float x=float(i)/3.;
          float w=exp(-.5*x*x);
          sum+=(texture2D(source,vUv+d*x).rgb+texture2D(source,vUv-d*x).rgb)*w;
          weight+=2.*w;
        }
        gl_FragColor=vec4(sum/weight,1.);
      }`,
  });
  private composite = new T.ShaderMaterial({
    uniforms: { source: new T.Uniform(null), band: new T.Uniform(this.band), soft: new T.Uniform(this.soft.texture) },
    vertexShader, depthTest: false, depthWrite: false,
    fragmentShader: mask + `
      uniform sampler2D source, soft;
      void main(){
        gl_FragColor=mix(texture2D(source,vUv),texture2D(soft,vUv),smoothstep(0.,.18,amount()));
      }`,
  });
  constructor() { super('MistbellTiltShift'); }
  configure(center: number, width: number, falloff: number, strength: number) {
    this.band.set(center, width, falloff, strength / 1080);
  }
  override setSize(width: number, height: number) {
    this.half.setSize(Math.ceil(width / 2), Math.ceil(height / 2));
    this.soft.setSize(this.half.width, this.half.height);
  }
  override render(renderer: T.WebGLRenderer, input: T.WebGLRenderTarget, output: T.WebGLRenderTarget) {
    this.fullscreenMaterial = this.blur;
    this.step.set(input.height / input.width, 0);
    this.blur.uniforms.source.value = input.texture;
    renderer.setRenderTarget(this.half);
    renderer.render(this.scene, this.camera);
    this.step.set(0, 1);
    this.blur.uniforms.source.value = this.half.texture;
    renderer.setRenderTarget(this.soft);
    renderer.render(this.scene, this.camera);
    this.fullscreenMaterial = this.composite;
    this.composite.uniforms.source.value = input.texture;
    renderer.setRenderTarget(output);
    renderer.render(this.scene, this.camera);
  }
}

export function createPost(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.PerspectiveCamera) {
  renderer.toneMapping = T.NoToneMapping;
  const composer = new EffectComposer(renderer, { stencilBuffer: true, frameBufferType: T.HalfFloatType });
  const tilt = new TiltShiftPass();
  const bloom = new BloomEffect({
    mipmapBlur: true, radius: .7, levels: 6, luminanceThreshold: 1.18,
    luminanceSmoothing: .12, blendFunction: BlendFunction.ADD,
  });
  const dusk = new T.Uniform(0);
  const grade = new Effect('LanternGrade', `
    uniform float dusk;
    void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
      vec3 c=inputColor.rgb;
      float l=dot(c,vec3(.2126,.7152,.0722));
      vec3 shadow=mix(vec3(.005,.008,.018),vec3(.004,.008,.024),dusk);
      c=mix(vec3(l),c,1.12) * mix(vec3(1.08,.99,.94),vec3(.9,.97,1.09),dusk);
      outputColor=vec4(max(vec3(0.),c)+shadow*exp(-7.*l),inputColor.a);
    }`, { blendFunction: BlendFunction.NORMAL, uniforms: new Map([['dusk', dusk]]) });
  const vignette = new VignetteEffect({ offset: .24, darkness: .52 });
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(tilt);
  composer.addPass(new EffectPass(camera, bloom, vignette, grade,
    new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC })));
  let depth: { effect: DepthOfFieldEffect; pass: EffectPass } | undefined;
  const target = new T.Vector3();
  return {
    resize: (w: number, h: number) => composer.setSize(w, h, false),
    dispose: () => composer.dispose(),
    render(pose: Pose, lens: Lens, night: number, dt: number, strength = 1) {
      if (!lens.post || !strength) {
        renderer.setRenderTarget(null);
        renderer.clear();
        renderer.render(scene, camera);
        return;
      }
      dusk.value = night;
      vignette.darkness = .52 * strength;
      grade.blendMode.opacity.value = strength;
      bloom.intensity = strength * lens.bloom * (.68 + .32 * night);
      tilt.enabled = lens.mode === 'tilt' && pose.blurStrength > 0;
      const useDepth = lens.mode === 'depth' && pose.blurStrength > 0;
      if (useDepth && !depth) {
        const effect = new DepthOfFieldEffect(camera, { resolutionScale: .5 });
        depth = { effect, pass: new EffectPass(camera, effect) };
        composer.addPass(depth.pass, 2);
      }
      if (depth) depth.pass.enabled = useDepth;
      target.fromArray(pose.focusTarget);
      if (useDepth && depth) {
        const { effect } = depth;
        effect.cocMaterial.focusDistance = camera.position.distanceTo(target);
        effect.cocMaterial.focusRange = 1.7 + pose.focusBandWidth * 12;
        effect.bokehScale = pose.blurStrength * strength * .27;
      } else if (tilt.enabled) {
        const center = lens.focusCenter + target.project(camera).y * .5;
        tilt.configure(T.MathUtils.clamp(center, 0, 1), pose.focusBandWidth, lens.falloff, pose.blurStrength * strength);
      }
      composer.render(dt);
    },
  };
}
