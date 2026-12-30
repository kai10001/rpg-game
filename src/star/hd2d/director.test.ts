import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CameraDirector, interpolate, validateShots, type Pose } from './director';
import { villageShots, view, homeShot, attackShot, impactShots } from './shots';
import mistbell from './mistbell.json';

const home: Pose = { ...view([0, 1, 3], 24, 45), fov: 28, focusTarget: [0, 1, 3], focusBandWidth: .26, blurStrength: 9 };
const shots = villageShots(home, home.focusTarget, 1.6);

test('霧鐘村全程沿用預設或手動調校的清晰帶和模糊強度', () => {
  for (const { focusBandWidth, blurStrength } of [mistbell, { focusBandWidth: .4, blurStrength: 0 }]) {
    const pose = { ...home, focusBandWidth, blurStrength };
    for (const shot of villageShots(pose, pose.focusTarget, 1.6)) {
      assert.equal(shot.focusBandWidth, focusBandWidth);
      assert.equal(shot.blurStrength, blurStrength);
    }
  }
});

test('鏡位驗證會拒絕非有限座標、重複鏡名、非法鏡頭和緩動參數', () => {
  validateShots(JSON.parse(JSON.stringify(shots)));
  assert.throws(() => validateShots([shots[0], shots[0]]));
  for (const patch of [{ duration: 0 }, { fov: 36 }, { position: [1, NaN, 3] }, { easing: 'toString' },
    { lookAt: shots[0].position }, { focusTarget: [] }, { blurStrength: -1 }, { focusBandWidth: 2 }])
    assert.throws(() => validateShots([Object.assign({}, shots[0], patch)]));
});
test('推鏡與移焦共用平滑時間軸，起終點不外插', () => {
  const shot = shots[1];
  assert.deepEqual(interpolate(home, shot, -1), home);
  assert.equal(interpolate(home, shot, .5).fov, 26);
  assert.deepEqual(interpolate(home, shot, 2).position, shot.position);
  assert.equal(interpolate(shot, shots[2], .5).focusTarget[2], 1.62);
  assert.ok(interpolate(home, shot, .2).fov > 27.2);
});
test('跨幀保留餘時、事件僅觸發一次，最後回到探索鏡位', () => {
  const events: string[] = [];
  const camera = new CameraDirector(id => events.push(id));
  camera.play(home, shots);
  assert.equal(camera.update(shots[0].duration + shots[1].duration / 2, home).fov, 26);
  assert.equal(camera.update(20, home).position[2], home.position[2]);
  assert.deepEqual(events, shots.map(s => s.id));
  assert.equal(camera.active, false);
  assert.equal(camera.update(0, home), home);
});

test('略過演出後，回程鏡位持續追蹤正在移動的主角', () => {
  const camera = new CameraDirector();
  const next: Pose = { ...home, ...view([4, 1, 5], 24, 45), focusTarget: [4, 1, 5] };
  camera.play(shots[1], [homeShot(home, 1)], true);
  const pose = camera.update(.5, next);
  assert.equal(pose.lookAt[0], 2);
  assert.deepEqual(camera.update(.5, next).position, next.position);
  assert.deepEqual(camera.update(0, next).focusTarget, next.focusTarget);
});

test('劇情、戰鬥遵守旋轉限制，技能與命中的聲音只觸發一次', () => {
  for (const shot of villageShots(home, home.focusTarget, 1.4, 0)) {
    const yaw = Math.atan2(shot.position[0] - shot.lookAt[0], shot.position[2] - shot.lookAt[2]);
    assert.ok(Math.abs(yaw - .29) < 1e-6);
  }
  const events: string[] = [];
  const camera = new CameraDirector(s => events.push(s), e => events.push(e));
  const base = { ...home, ...view([0, 1, 0], 23, 45, 0) };
  const swing = attackShot(base, [-3, 1, -1], 5, true);
  assert.ok(Math.abs(Math.atan2(swing.position[0] - swing.lookAt[0], swing.position[2] - swing.lookAt[2])
    + 5 * Math.PI / 180) < 1e-6);
  camera.play(base, [swing]);
  const hit = camera.update(swing.duration, base);
  camera.play(hit, impactShots(base, [3, 2, 1], true));
  camera.impact('火焰', .8, .05);
  assert.deepEqual(camera.update(.03, base).position, hit.position);
  assert.deepEqual(camera.update(1, base).position, base.position);
  assert.deepEqual(events, ['技能環繞', '命中推近', '火焰', '戰線全景']);
});

test('命中震動依 trauma 平方縮放，取消鏡頭立即解除停頓及震動', () => {
  const shake = (strength: number) => {
    const camera = new CameraDirector();
    camera.impact('斬擊', strength, 0);
    const x = camera.update(.01, home).lookAt[0];
    camera.clear();
    assert.equal(camera.update(.01, home), home);
    return x;
  };
  assert.equal(shake(0), 0);
  assert.ok(Math.abs(shake(.831) / shake(.431) - 4) < 1e-6);
});
