export type Point = [number, number, number];
export type Pose = {
  position: Point;
  lookAt: Point;
  fov: number;
  focusTarget: Point;
  focusBandWidth: number;
  blurStrength: number;
};
const curves = {
  linear: (t: number) => t,
  smooth: (t: number) => t * t * (3 - 2 * t),
  smoother: (t: number) => t ** 3 * (t * (6 * t - 15) + 10),
};
export type Shot = Pose & { id: string; duration: number; easing: keyof typeof curves };
const point = (v: unknown): v is Point => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);
const within = (v: number, lo: number, hi: number) => Number.isFinite(v) && v >= lo && v <= hi;

export function validateShots(shots: Shot[]) {
  const ids = new Set<string>();
  for (const s of shots) {
    if (!s || typeof s.id !== 'string' || !s.id.trim() || ids.has(s.id) ||
      !point(s.position) || !point(s.lookAt) || !point(s.focusTarget) ||
      s.position.every((v, i) => v === s.lookAt[i]) ||
      !within(s.fov, 20, 35) || !within(s.focusBandWidth, 0, 1) ||
      !within(s.blurStrength, 0, 20) || !Number.isFinite(s.duration) || s.duration <= 0 ||
      !Object.hasOwn(curves, s.easing)) throw new Error('無效鏡位 ' + s?.id);
    ids.add(s.id);
  }
}

export function interpolate(from: Pose, to: Shot, progress: number): Pose {
  const t = curves[to.easing](Math.min(1, Math.max(0, progress)));
  const mix = (a: number, b: number) => (1 - t) * a + t * b;
  const blend = (a: Point, b: Point): Point => [mix(a[0], b[0]), mix(a[1], b[1]), mix(a[2], b[2])];
  return {
    position: blend(from.position, to.position), lookAt: blend(from.lookAt, to.lookAt),
    focusTarget: blend(from.focusTarget, to.focusTarget), fov: mix(from.fov, to.fov),
    focusBandWidth: mix(from.focusBandWidth, to.focusBandWidth),
    blurStrength: mix(from.blurStrength, to.blurStrength),
  };
}

// Durations and deltas are in seconds. Carry leftover time across shot boundaries.
export class CameraDirector {
  private shots: Shot[] = [];
  private start!: Pose;
  private elapsed = 0;
  private followHome = false;
  private freeze = 0;
  private trauma = 0;
  private clock = 0;
  constructor(private onShotStart?: (id: string) => void, private onImpact?: (effect: string) => void) {}
  get active() { return this.shots.length > 0; }
  clear() {
    this.shots = [];
    this.elapsed = this.freeze = this.trauma = 0;
  }
  impact(effect: string, strength: number, hitStop: number) {
    this.onImpact?.(effect);
    this.trauma = Math.max(0, Math.min(1, strength));
    this.freeze = Math.max(0, hitStop);
  }
  play(start: Pose, shots: Shot[], followHome = false) {
    this.followHome = followHome;
    validateShots(shots);
    this.shots = [...shots];
    this.start = start;
    this.elapsed = 0;
    if (this.active) this.onShotStart?.(this.shots[0].id);
  }
  update(dt: number, explore: Pose): Pose {
    const paused = Math.min(this.freeze, Math.max(0, dt));
    this.freeze -= paused;
    dt = Math.max(0, dt - paused);
    const pose = this.advance(dt, explore);
    this.clock += dt;
    this.trauma = Math.max(0, this.trauma - dt * 3.1);
    if (this.trauma === 0 || this.freeze > 0) return pose;
    const amount = this.trauma ** 2 * .16;
    const [x, y, z] = pose.lookAt;
    return { ...pose, lookAt: [x + Math.sin(this.clock * 98) * amount, y + Math.sin(this.clock * 121) * amount, z] };
  }
  private advance(dt: number, explore: Pose): Pose {
    if (!this.active) return explore;
    this.elapsed += Math.max(dt, 0);
    while (this.active) {
      // If a cutscene is skipped, walking may resume during its return.
      // Blend to the live exploration anchor rather than a stale tile.
      const shot = this.followHome && this.shots.length === 1
        ? { ...this.shots[0], ...explore } : this.shots[0];
      if (this.elapsed < shot.duration) return interpolate(this.start, shot, this.elapsed / shot.duration);
      this.start = shot;
      this.elapsed -= shot.duration;
      this.shots.shift();
      if (this.active) this.onShotStart?.(this.shots[0].id);
    }
    return this.start;
  }
}
