import type { Zone } from './occlusion-data';

export type Rect = { left: number; right: number; bottom: number; top: number; near: number; far: number };

// Pixel coordinates, positive view depths. A straddling box is refined by
// the caller with a bounded segment against its world-space box.
export function overlaps(b: Rect, hero: Rect, active: boolean) {
  const margin = (hero.top - hero.bottom) * (active ? .12 : -.025);
  return b.far > 0 && b.near < hero.far && b.right >= hero.left - margin &&
    b.left <= hero.right + margin && b.top >= hero.bottom - margin && b.bottom <= hero.top + margin;
}
export function inside(zone: Zone, x: number, z: number, active: boolean) {
  const pad = active ? .18 : 0;
  return x >= zone.x0 - pad && x <= zone.x1 + pad && z >= zone.z0 - pad && z <= zone.z1 + pad;
}
export class Fade {
  active = false;
  private age = Infinity;
  private t = 0;
  get amount() { return this.t * this.t * (3 - 2 * this.t); }

  update(hit: boolean, dt: number, seconds: number, snap = false) {
    this.age += dt;
    if (hit !== this.active && (snap || this.age >= .1)) {
      this.active = hit;
      this.age = 0;
    }
    if (snap || seconds <= 0) this.t = Number(this.active);
    else this.t = Math.min(1, Math.max(0, this.t + (this.active ? dt : -dt) / seconds));
    return this.amount;
  }
}
