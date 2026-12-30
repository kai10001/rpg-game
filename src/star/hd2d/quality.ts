export const tiers = {
  low:    { name: '低', ratio: 1,   pixels: 1050000, shadow: 512,  local: 0,   occluders: 4, radius: .85, silhouette: false, dust: 54 },
  medium: { name: '中', ratio: 1.2, pixels: 1900000, shadow: 1024, local: 128, occluders: Infinity, radius: 1, silhouette: true, dust: 130 },
  high:   { name: '高', ratio: 1.5, pixels: 2950000, shadow: 1536, local: 256, occluders: Infinity, radius: 1, silhouette: true, dust: 230 },
};
export type Quality = keyof typeof tiers;

// Ignore loading/hidden-tab gaps. Two consecutive slow windows lower one tier;
// never persist an automatic decision over the user's selected ceiling.
export class FrameBudget {
  private frames = 0;
  private seconds = 0;
  private slow = 0;
  constructor(public current: Quality) {}
  reset(quality: Quality = this.current) {
    this.current = quality;
    this.frames = this.seconds = this.slow = 0;
  }
  sample(delta: number) {
    if (this.current === 'low') return false;
    if (!(delta > 0 && delta < .5)) { this.reset(); return false; }
    this.frames++;
    this.seconds += delta;
    if (this.seconds < 2) return false;
    this.slow = this.frames / this.seconds < 46 ? this.slow + 1 : 0;
    this.frames = this.seconds = 0;
    if (this.slow < 2) return false;
    this.reset(this.current === 'high' ? 'medium' : 'low');
    return true;
  }
}
