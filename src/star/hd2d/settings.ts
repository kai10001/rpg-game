import { readOcclusion, type OcclusionSettings } from './occlusion-data';
import mistbell from './mistbell.json';
import type { Lens } from './post';
import type { Quality } from './quality';

export const visualKey = 'starlight:visuals';
export const limits = {
  fov: [20, 35], pitch: [35, 50], focusCenter: [0, 1], focusBandWidth: [.02, .85],
  blurStrength: [0, 20], falloff: [.05, .6], bloom: [0, 1.5], timeOfDay: [0, 1],
};
export type Options = Lens & { fov: number; pitch: number; focusBandWidth: number; blurStrength: number;
  timeOfDay: number; reduced: boolean; flipX: boolean };
export type Visuals = Options & {
  occlusion: OcclusionSettings;
  quality: Quality; strength: number; cinematic: boolean; maxRotation: number; storyRotation: number;
};

// Presets contain only the lens and scene values. Device quality is a separate preference.
export function readPreset(raw: unknown): Options {
  if (!raw || typeof raw !== 'object') throw new Error('無效的鏡頭預設');
  const p = raw as typeof mistbell;
  const { version, mode, post, flipX, reduced } = p;
  if (version !== 1 || (mode !== 'tilt' && mode !== 'depth' && mode !== 'off') ||
      [post, flipX, reduced].some(v => typeof v !== 'boolean')) throw new Error('無效的鏡頭預設');
  for (const key of Object.keys(limits) as (keyof typeof limits)[]) {
    const value = p[key], [min, max] = limits[key];
    if (!Number.isFinite(value) || value < min || value > max) throw new Error('無效參數 ' + key);
  }
  const { fov, pitch, focusCenter, focusBandWidth, blurStrength, falloff, bloom, timeOfDay } = p;
  return { mode, post, fov, pitch, focusCenter, focusBandWidth, blurStrength, falloff, bloom, timeOfDay, reduced, flipX };
}
export const preset = readPreset(mistbell);
const bounded = (value: unknown, max: number, fallback: number) =>
  typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(0, value)) : fallback;

export function migrateVisuals(raw: unknown, legacy = { low: false, still: false }): Visuals {
  const defaults: Visuals = {
    ...preset, occlusion: readOcclusion(null), reduced: legacy.still || preset.reduced, quality: legacy.low ? 'low' : 'high',
    strength: 1, cinematic: true, maxRotation: 90, storyRotation: 180,
  };
  if (!raw || typeof raw !== 'object') return defaults;
  const p = raw as Record<string, unknown>;
  if (p.version !== 1 && p.version !== 2 && p.version !== 3) return defaults;
  let lens: Options = defaults;
  try { lens = readPreset(p.version === 1 ? p : p.preset); }
  catch { /* Recover device preferences independently of an invalid preset. */ }
  const quality = p.quality === 'low' || p.quality === 'medium' || p.quality === 'high'
    ? p.quality : p.version === 1 && p.low === true ? 'low' : defaults.quality;
  return {
    ...defaults, ...lens, quality, occlusion: readOcclusion(p.version === 3 ? p.occlusion : null),
    reduced: p.version === 1 && p.still === true ? true : lens.reduced,
    strength: bounded(p.strength, 1, 1),
    cinematic: typeof p.cinematic === 'boolean' ? p.cinematic : true,
    maxRotation: bounded(p.maxRotation, 90, 90),
    storyRotation: bounded(p.storyRotation, 180, 180),
  };
}
export function serializeVisuals(v: Visuals) {
  const { occlusion, quality, strength, cinematic, maxRotation, storyRotation, ...lens } = v;
  return JSON.stringify({ version: 3, occlusion, quality, strength, cinematic, maxRotation, storyRotation,
    preset: { version: 1, ...lens } });
}

export function readVisuals(legacy: { low: boolean; still: boolean }) {
  let raw: unknown;
  try { raw = JSON.parse(localStorage.getItem(visualKey) ?? 'null'); } catch { /* Private browsing */ }
  const result = migrateVisuals(raw, { low: legacy.low, still: legacy.still || matchMedia('(prefers-reduced-motion: reduce)').matches });
  if (raw && typeof raw === 'object' && 'version' in raw && (raw.version === 1 || raw.version === 2)) saveVisuals(result);
  return result;
}
export function saveVisuals(v: Visuals) {
  try { localStorage.setItem(visualKey, serializeVisuals(v)); return true; }
  catch { return false; }
}
