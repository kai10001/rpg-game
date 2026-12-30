import type { Point, Pose, Shot } from './director';

export function view(lookAt: Point, distance: number, pitch: number, yaw = 0.29) {
  const rad = pitch * Math.PI / 180;
  const radius = distance * Math.cos(rad);
  const position: Point = [
    lookAt[0] + radius * Math.sin(yaw),
    lookAt[1] + distance * Math.sin(rad),
    lookAt[2] + radius * Math.cos(yaw),
  ];
  return { position, lookAt };
}

export const homeShot = (home: Pose, duration = 2.35): Shot =>
  ({ ...home, id: '回到廣場', easing: 'smoother', duration });

export function villageShots(home: Pose, hero: Point, aspect: number, limit = 180): Shot[] {
  const yaw = Math.atan2(home.position[0] - home.lookAt[0], home.position[2] - home.lookAt[2]);
  const range = limit * Math.PI / 180;
  const turn = (angle: number) => Math.max(yaw - range, Math.min(yaw + range, angle));
  const lamp: Point = [0, 1.72, 0.24];
  const wide = Math.max(1, 1.25 / aspect);
  const close = Math.max(1, .78 / aspect);
  const near: Point = [hero[0] * .98, hero[1], hero[2] - .46];
  // Pull focus before the final reveal. The lamp moves up through the focus band.
  return [
    { ...home, id: '霧鐘村全景', ...view([0, 1.1, .6], 32 * wide, 43, turn(.11)), focusTarget: lamp,
      duration: 2.2, easing: 'smoother' },
    { ...home, id: '推近莉恩', ...view(near, 14.8 * close, 35, turn(.43)), fov: 24, focusTarget: hero,
      duration: 3.1, easing: 'smoother' },
    { ...home, id: '移焦星燈', ...view([near[0] * .28, 1.25, near[2] * .45], 15.5 * close, 36, turn(.33)),
      fov: 24, focusTarget: lamp, duration: 2.6, easing: 'smooth' },
    homeShot(home),
  ];
}

// A short swing toward the attacker, followed by a cut-in centred on the hit.
// Stage coordinates, time in seconds and angles in degrees are plain data.
export function attackShot(home: Pose, attacker: Point, limit: number, skill: boolean): Shot {
  const angle = Math.sign(attacker[0]) * Math.min(limit, skill ? 13 : 4) * Math.PI / 180;
  const focus: Point = [attacker[0] * .16, home.lookAt[1], attacker[2] * .12];
  const offset = home.position.map((v, i) => v - home.lookAt[i]);
  const distance = Math.hypot(...offset);
  const pitch = Math.asin(offset[1] / distance) * 180 / Math.PI;
  return { ...home, ...view(focus, distance * (skill ? .9 : .96), pitch, angle),
    id: skill ? '技能環繞' : '出手', focusTarget: attacker, duration: .28, easing: 'smooth' };
}
export function impactShots(home: Pose, target: Point, skill: boolean): Shot[] {
  const point: Point = [target[0] * .26, home.lookAt[1], target[2] * .15];
  const position = home.position.map((v, i) => point[i] + (v - home.lookAt[i]) * (skill ? .78 : .9)) as Point;
  return [
    { ...home, id: '命中推近', lookAt: point, position, focusTarget: target, duration: .095, easing: 'smooth' },
    { ...homeShot(home, .315), id: '戰線全景' },
  ];
}
