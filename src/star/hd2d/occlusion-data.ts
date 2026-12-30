// Map units in X/Z, seconds for durations, projected actor heights for radii.
export type Occluder = { kind: 'tree' | 'wall' | 'roof' | 'none'; fadeTime?: number; holeRadius?: number };
export type Zone = { x0: number; x1: number; z0: number; z1: number };
export type OcclusionTag = { occluder: Occluder; zone?: Zone };
export type Placement = OcclusionTag & { id: string };

export function placement(map: string, x: number, z: number, kind: string,
  overrides?: Record<string, OcclusionTag>): Placement {
  const key = x + ':' + z;
  const wall = ['house', 'tower', 'partition', 'shelf', 'wardrobe', 'shelter'].includes(kind);
  return { id: map + ':' + key, ...(overrides?.[key] ?? { occluder: { kind: wall ? 'wall' : 'tree' } }) };
}

export function rooftop(map: string, x: number, z: number, w: number, d: number,
  overrides?: Record<string, OcclusionTag>): Placement {
  const key = x + ':' + z + ':roof';
  const edge = Math.floor(d / 2);
  // The doorway is one walkable tile beyond the solid foundation.
  return { id: map + ':' + key, occluder: { kind: 'roof' },
    zone: { x0: x - w / 2, x1: x + w / 2, z0: z - edge - .45, z1: z + edge + 1.55 },
    ...overrides?.[key] };
}

export type OcclusionSettings = {
  strength: number; holeRadius: number; falloff: number; fadeTime: number; roofTime: number;
  mode: 'dither' | 'smooth'; anchor: 'screen' | 'world'; silhouette: boolean; color: string;
};
export const occlusionDefaults: OcclusionSettings = {
  strength: 1, holeRadius: .8, falloff: .3, fadeTime: .25, roofTime: .35,
  mode: 'dither', anchor: 'screen', silhouette: true, color: '#ffcf78',
};
export const ranges = {
  strength: [0, 1], holeRadius: [.3, 2], falloff: [.05, .8], fadeTime: [0, 1.5], roofTime: [0, 1.5],
} as const;

export function readOcclusion(raw: unknown): OcclusionSettings {
  const o = { ...occlusionDefaults };
  if (!raw || typeof raw !== 'object') return o;
  const p = raw as Record<string, unknown>;
  for (const key of Object.keys(ranges) as (keyof typeof ranges)[]) {
    const [lo, hi] = ranges[key], v = p[key];
    if (typeof v === 'number' && Number.isFinite(v)) o[key] = Math.max(lo, Math.min(hi, v));
  }
  if (p.mode === 'smooth') o.mode = p.mode;
  if (p.anchor === 'world') o.anchor = p.anchor;
  if (typeof p.silhouette === 'boolean') o.silhouette = p.silhouette;
  if (typeof p.color === 'string' && /^#[\da-f]{6}$/i.test(p.color)) o.color = p.color;
  return o;
}
