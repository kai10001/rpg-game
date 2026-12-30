import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readPreset, preset, migrateVisuals, serializeVisuals } from './settings';
import { FrameBudget } from './quality';
import mistbell from './mistbell.json';

test('正式版與實驗場景使用同一份霧鐘村調校，拒絕錯誤版本與型別', () => {
  assert.deepEqual({ version: 1, ...preset }, mistbell);
  for (const patch of [{ version: 8 }, { mode: 'unknown' }, { pitch: 34 }, { fov: NaN },
    { timeOfDay: '0.92' }, { reduced: 1 }, { focusBandWidth: 0 }, { bloom: -1 }])
    assert.throws(() => readPreset({ ...mistbell, ...patch }));
  assert.deepEqual(readPreset({ ...mistbell, extra: 'unused' }), preset);
});

test('未儲存裝置設定時，承接原有 V3 畫質與減少動態選項', () => {
  const legacy = { low: true, still: true };
  const restored = migrateVisuals(null, legacy);
  assert.equal(restored.quality, 'low');
  assert.equal(restored.reduced, true);
  assert.equal(restored.timeOfDay, .92);
  assert.equal(migrateVisuals({ version: 99 }, legacy).quality, 'low');
  assert.equal(migrateVisuals({ version: 1, ...legacy }).reduced, true);
});

test('v1 升級、v3 往返，鏡頭預設與裝置偏好可各自復原', () => {
  const v = migrateVisuals({ ...mistbell, mode: 'depth', pitch: 42, cinematic: false,
    quality: 'medium', strength: .42, maxRotation: 25, storyRotation: 165 });
  const saved = JSON.parse(serializeVisuals(v));
  assert.equal(saved.version, 3);
  assert.equal(saved.preset.version, 1);
  assert.equal(saved.preset.pitch, 42);
  assert.equal(saved.preset.quality, undefined);
  assert.deepEqual(migrateVisuals(saved), v);
  const repaired = migrateVisuals({ ...saved, preset: null, strength: 3, maxRotation: -10, storyRotation: 270 });
  assert.equal(repaired.quality, 'medium');
  assert.equal(repaired.cinematic, false);
  assert.equal(repaired.mode, 'tilt');
  assert.equal(repaired.strength, 1);
  assert.equal(repaired.maxRotation, 0);
  assert.equal(repaired.storyRotation, 180);
});

test('自動調整畫質忽略分頁停頓與偶發掉幀，連續慢幀逐級降低', () => {
  const budget = new FrameBudget('high');
  const frames = (count: number, dt: number) => Array.from({ length: count }, () => budget.sample(dt)).filter(Boolean).length;
  assert.equal(frames(64, 1/32), 0);
  assert.equal(budget.sample(3), false);
  assert.equal(frames(64, 1/32), 0);
  assert.equal(frames(128, 1/64), 0);
  assert.equal(frames(128, 1/32), 1);
  assert.equal(budget.current, 'medium');
  assert.equal(frames(256, 1/32), 1);
  assert.equal(budget.current, 'low');
  budget.reset('high');
  assert.equal(budget.current, 'high');
});

test('v2 遷移保留舊偏好，v3 遮擋設定不混入鏡頭預設', () => {
  const old = { version: 2, quality: 'medium', preset: { ...mistbell, reduced: true }, strength: .63 };
  const v = migrateVisuals(old);
  assert.equal(v.reduced, true);
  assert.equal(v.quality, 'medium');
  assert.equal(v.strength, .63);
  assert.equal(v.occlusion.mode, 'dither');
  assert.equal(v.occlusion.strength, 1);
  Object.assign(v.occlusion, { mode: 'smooth', anchor: 'world', color: '#aaBb02', silhouette: false, roofTime: 0 });
  const saved = JSON.parse(serializeVisuals(v));
  assert.equal(saved.preset.occlusion, undefined);
  assert.deepEqual(migrateVisuals(saved), v);
  assert.equal(migrateVisuals(old).occlusion.mode, 'dither');
});

test('毀損的遮擋偏好逐項修復，顏色必須是六位色碼', () => {
  const v = migrateVisuals({ version: 3, occlusion: { holeRadius: -1, strength: 42, fadeTime: NaN,
    roofTime: 5, color: '" onfocus="', mode: 'wrong', silhouette: 0, anchor: 'world' } });
  assert.deepEqual(v.occlusion, { strength: 1, holeRadius: .3, fadeTime: .25, roofTime: 1.5,
    falloff: .3, color: '#ffcf78', mode: 'dither', silhouette: true, anchor: 'world' });
});
