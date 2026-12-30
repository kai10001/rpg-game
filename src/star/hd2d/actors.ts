import * as T from 'three';
import { Scene, texture } from '../scene';

// Keep the native walking/atlas logic as the animation source. Shadow passes
// must sample exactly the frame and cutout currently visible to the camera.
const plane = new T.PlaneGeometry();
export class LitActor {
  readonly mesh: T.Mesh<T.PlaneGeometry, T.MeshStandardMaterial>;
  private depth: T.MeshDepthMaterial;
  private distance: T.MeshDistanceMaterial;
  flipX = false;

  constructor(private source: T.Sprite) {
    const cutout = { map: source.material.map, alphaTest: .45, side: T.DoubleSide };
    this.depth = new T.MeshDepthMaterial({ ...cutout, depthPacking: T.RGBADepthPacking });
    this.distance = new T.MeshDistanceMaterial(cutout);
    this.mesh = new T.Mesh(plane, new T.MeshStandardMaterial({
      ...cutout, roughness: 1, metalness: 0, shadowSide: T.DoubleSide,
    }));
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.customDepthMaterial = this.depth;
    this.mesh.customDistanceMaterial = this.distance;
    this.mesh.layers.enable(1);
    source.parent!.add(this.mesh);
    // Keep the source transform and its animated tools in the hierarchy.
    source.layers.disableAll();
  }

  sync(camera: T.PerspectiveCamera) {
    const { source, mesh } = this;
    mesh.visible = source.visible;
    if (!mesh.visible) return;
    const frame = source.material.map!;
    frame.minFilter = frame.magFilter = T.NearestFilter;
    frame.generateMipmaps = false;
    mesh.material.map = this.depth.map = this.distance.map = frame;
    mesh.material.color.copy(source.material.color);
    // A vertical plane is foreshortened by the downward view. Anchor its feet
    // and compensate in height only, leaving the pixel width unchanged.
    const dx = camera.position.x - source.position.x;
    const dz = camera.position.z - source.position.z;
    const scale = Math.min(1.53, camera.position.distanceTo(source.position) / Math.hypot(dx, dz));
    mesh.rotation.y = Math.atan2(dx, dz);
    mesh.scale.set(source.scale.x * (this.flipX ? -1 : 1), source.scale.y * scale, 1);
    mesh.position.copy(source.position);
    mesh.position.y += (mesh.scale.y - source.scale.y) / 2 + .015;
  }
}

export function lightActors(world: Scene, stagePair = true) {
  const party = [world.hero, world.friend, ...world.followers];
  const townsfolk = world.group.children.filter((o): o is T.Sprite => o instanceof T.Sprite && o.userData.art);
  const actors = [...party, ...townsfolk].map(sprite => new LitActor(sprite));
  let formation = stagePair ? 1 : 0;
  return {
    hero: actors[0],
    update(camera: T.PerspectiveCamera, moving: boolean, dt: number) {
      // Stage the pair side by side until the first step, then rejoin the existing trail.
      if (moving) formation = Math.max(0, formation - dt * 2.3);
      if (formation > 0) {
        world.friend.position.x += 1.35 * formation;
        world.friend.position.z -= 1.41 * formation;
        if (formation > .55) world.friend.material.map = texture('loren', 0, 3);
      }
      for (const actor of actors) actor.sync(camera);
    },
  };
}
