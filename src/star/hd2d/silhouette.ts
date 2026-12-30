import * as T from 'three';
import type { LitActor } from './actors';

// Draw after all opaque blockers. A visible hero texel claims stencil bit 0.
// Hidden texels get one flat-color redraw, without writing depth or shadows.
export function silhouette(hero: LitActor['mesh']) {
  const material = new T.MeshBasicMaterial({
    side: T.DoubleSide, map: hero.material.map, alphaTest: hero.material.alphaTest,
    depthWrite: false, depthFunc: T.GreaterDepth, fog: false,
    stencilWrite: true, stencilRef: 1, stencilFuncMask: 1, stencilWriteMask: 1,
    stencilFunc: T.NotEqualStencilFunc, stencilZPass: T.ReplaceStencilOp,
  });
  material.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>',
      'diffuseColor.a *= texture2D(map, vMapUv).a;');
  };
  const ghost = new T.Mesh(hero.geometry, material);
  hero.add(ghost);
  hero.renderOrder = 100;
  ghost.renderOrder = 101;
  Object.assign(hero.material, { stencilRef: 1, stencilWriteMask: 1, stencilZPass: T.ReplaceStencilOp });
  return {
    sync(enabled: boolean, color: string) {
      ghost.visible = hero.material.stencilWrite = enabled;
      if (enabled) {
        material.color.set(color);
        material.map = hero.material.map;
      }
    },
    dispose() {
      hero.remove(ghost);
      hero.material.stencilWrite = false;
      material.dispose();
    },
  };
}
