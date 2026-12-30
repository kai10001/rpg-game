import * as T from 'three';

export function frameUniforms() {
  return {
    uPlayerScreenPos: new T.Uniform(new T.Vector2()),
    uTime: new T.Uniform(0),
    uAnchorOffset: new T.Uniform(new T.Vector2()),
    uStage: new T.Uniform(0),
    uBehind: new T.Uniform<T.Texture | null>(null),
  };
}
export function groupUniforms(frame: ReturnType<typeof frameUniforms>) {
  return { ...frame, uHoleRadius: new T.Uniform(0), uFalloff: new T.Uniform(0), uFade: new T.Uniform(0) };
}

// One threshold per sightline, even through many overlapping shingle layers.
// Do not animate the matrix with uTime. Movement must not reseed the pattern.
const chunk = `
uniform vec2 uPlayerScreenPos, uAnchorOffset;
uniform float uHoleRadius, uFalloff, uFade, uTime;
uniform int uStage;
uniform highp sampler2D uBehind;
float coverage() {
  if (uHoleRadius <= 0.0) return uFade;
  vec2 delta = gl_FragCoord.xy - uPlayerScreenPos;
  float d2 = dot(delta, delta);
  if (d2 >= uHoleRadius * uHoleRadius) return 0.0;
  return uFade * (1.0 - smoothstep(uHoleRadius - uFalloff, uHoleRadius, sqrt(d2)));
}
float bayer4() {
  const mat4 table = mat4(0.,8.,2.,10., 12.,4.,14.,6., 3.,11.,1.,9., 15.,7.,13.,5.);
  ivec2 p = ivec2(mod(floor(gl_FragCoord.xy + uAnchorOffset), 4.0));
  return (table[p.y][p.x] + .5) / 16.0;
}
`;

export function twin(source: T.Material, uniforms: ReturnType<typeof groupUniforms>) {
  const material = source.clone();
  material.transparent = false;
  material.depthWrite = true;
  const key = source.customProgramCacheKey() + ':occlusion-v1';
  material.customProgramCacheKey = () => key;
  material.onBeforeCompile = (shader, renderer) => {
    // Material.clone omits custom hooks (including lightWorld's HDR clamp).
    source.onBeforeCompile(shader, renderer);
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = chunk + shader.fragmentShader
      .replace('#include <clipping_planes_fragment>', `
        #include <clipping_planes_fragment>
        float cut = coverage();
        if (cut > 0.0) {
          if (uStage == 1 || cut >= 1.0) discard;
          if (uStage == 0 && cut > bayer4()) discard;
        }`)
      .replace('#include <fog_fragment>', `
        #include <fog_fragment>
        if (uStage == 2 && cut > 0.0) {
          vec4 behind = texelFetch(uBehind, ivec2(gl_FragCoord.xy), 0);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, linearToOutputTexel(behind).rgb, cut);
        }
        gl_FragColor.a = 1.0;`);
  };
  return material;
}
