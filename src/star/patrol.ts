import type { Cell } from './maps';

export function patrol(index: number, time: number) {
  const left = index ? -1.8 : -6;
  const right = index ? 5.2 : -3.6;
  const speed = index ? 1.16 : 0.88;
  const travel = (right - left) / speed;
  const leg = travel + (index ? 1.1 : 1.6);
  const phase = (time + travel * 0.5 + index * leg) % (2 * leg);
  const forward = phase < leg;
  const elapsed = phase % leg;
  const distance = Math.min(elapsed, travel) * speed;
  return {
    x: forward ? left + distance : right - distance,
    z: index ? 8 : 2,
    direction: forward ? 1 : 3,
    walking: elapsed < travel,
  };
}

// In tile units, so taps, the radar and contact encounters can all follow the same position.
export function forestPatrol(id: string, home: Cell, time: number) {
  const { x, z } = home;
  if (id === 'echo') return { x: x + 1.14 * Math.sin(time), z: z - 0.42 * (1 - Math.cos(time)) };
  if (id === 'giant') return { x: x + Math.max(-1, Math.min(1, 1.4 * Math.sin(time * 0.57))), z };
  if (id === 'lesson') return { x, z: z + 0.32 * (1 - Math.cos(time * 1.7)) };
  if (id === 'nest') return { x: x + 1.3 * Math.sin(time), z: z + 0.52 * Math.sin(2 * time) };
  if (id === 'raven')
    return { x: x + 2.35 * Math.sin(time * 0.66), z: z - 0.69 * (1 - Math.cos(time * 0.66)) };
}
