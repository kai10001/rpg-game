import * as T from 'three';
import type { Pose } from './director';

export function applyPose(camera: T.PerspectiveCamera, pose: Pose) {
  camera.fov = pose.fov;
  camera.updateProjectionMatrix();
  camera.position.fromArray(pose.position);
  camera.lookAt(...pose.lookAt);
  camera.updateMatrixWorld();
}

// Dispose while the original GL context is still lost. Otherwise a later
// resize/scene change can ask the restored context to delete obsolete handles.
export function releaseBuffers(scene: T.Scene) {
  scene.traverse(o => {
    if (o instanceof T.DirectionalLight || o instanceof T.PointLight) {
      o.shadow.dispose();
      o.shadow.map = o.shadow.mapPass = null;
    }
    if (o instanceof T.InstancedMesh) o.dispose();
    if (o instanceof T.Mesh || o instanceof T.Sprite || o instanceof T.Points) {
      o.geometry.dispose();
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) m.dispose();
      o.customDepthMaterial?.dispose();
      o.customDistanceMaterial?.dispose();
    }
  });
}
