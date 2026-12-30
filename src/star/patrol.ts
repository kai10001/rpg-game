import { vigilPatrol } from './vigil';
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
  const shift = vigilPatrol(id,x,z,time);
  if (shift) return shift;
  if (id==='cordPage' || id==='saltCarrier' || id==='bowlPage') {
    const pace = id==='saltCarrier' ? .54 : id==='cordPage' ? .63 : .78;
    return {x:x+Math.max(-1.88,Math.min(1.88,2.6*Math.sin(time*pace))),z};
  }
  if (id==='raid21') return {x:x+1.43*Math.sin(time*1.28), z:z+.81*Math.sin(time*2.56)};
  if (id==='stand21') return {x:x+1.75*Math.sin(time*.81), z:z+.8*Math.cos(time*.81)};
  if (id==='raid22') return {x:x+1.72*Math.sin(time*.9),z:z+.87*Math.sin(time*1.8)};
  if (id==='stand22') return {x:x+1.64*Math.sin(time*.83),z:z+.95*Math.cos(time*.83)};
  if (id==='raid23') return {x:x+1.49*Math.sin(time*1.1),z:z+1.21*Math.sin(time*2.2)};
  if (id==='stand23') return {x:x+2.45*Math.sin(time*.68),z:z+.42*Math.cos(time*.68)};
  // A sack run pauses at each end. The crow picks through cinders below the hearth.
  if (id === 'flourRunner') return { x: x + Math.max(-1.87, Math.min(1.87, 2.72*Math.sin(time*.61))), z };
  if (id === 'raid20') return { x: x + 1.81*Math.sin(time*1.1), z: z + 1.17*Math.sin(time*2.2) };
  if (id === 'stand20') return { x: x + 1.74*Math.sin(time*.76), z: z + .84*Math.cos(time*.76) };
  if (id === 'sortRunner') return { x: x + Math.max(-1.73, Math.min(1.73, 2.42*Math.sin(time*.66))), z };
  if (id === 'raid19') return { x: x + 1.58*Math.sin(time*1.16), z: z + .91*Math.sin(time*2.32) };
  if (id === 'stand19') return { x: x + 1.91*Math.sin(time*.82), z: z + .84*Math.sin(time*1.64) };
  // The sorter stops at each rack. The crab feeds along the grate, outside the public court.
  if (id === 'pageTurner') return { x: x + Math.max(-1.8, Math.min(2.6, 3.1 * Math.sin(time * .58))), z };
  if (id === 'raid18') return { x: x + 1.65 * Math.sin(time * 1.12), z: z - .53 + .53 * Math.cos(time * 2.24) };
  if (id === 'stand18') return { x: x + 1.83 * Math.sin(time * .67), z: z + .78 * Math.sin(time * 1.34) };
  if (id === 'raid17') return { x: x + 1.49 * Math.sin(time * 1.09), z: z - .47 + .45 * Math.cos(time * 2.18) };
  if (id === 'stand17') return { x: x + 1.91 * Math.sin(time * .79), z: z + .78 * Math.sin(time * 1.58) };
  if (id === 'raid16') return { x: x + 1.52 * Math.sin(time * 1.15), z: z + 1.14 * Math.sin(time * 2.3) };
  if (id === 'stand16') return { x: x + 1.72 * Math.cos(time * .68), z: z + .83 * Math.sin(time * .68) };
  if (id === 'raid15') return { x: x + 1.58 * Math.sin(time * 1.22), z: z + .82 * Math.sin(time * 2.44) };
  if (id === 'stand15') return { x: x + 2.21 * Math.cos(time * .69), z: z + .86 * Math.sin(time * .69) };
  if (id === 'raid14') return { x: x + 1.48 * Math.sin(time * 1.04), z: z + .83 * Math.sin(time * 2.08) };
  if (id === 'stand14') return { x: x + 1.86 * Math.cos(time * .7), z: z + .72 * Math.sin(time * .7) };
  if (id === 'raid13') return { x: x + 1.86 * Math.sin(time * .86), z: z + .79 * Math.sin(time * 1.72) };
  if (id === 'stand13') return { x: x + 1.94 * Math.cos(time * .74), z: z + .84 * Math.sin(time * .74) };
  if (id === 'raid12') return { x: x + 1.48 * Math.sin(time * .89), z: z + 1.32 * Math.sin(time * 1.78) };
  if (id === 'stand12') return { x: x + 2.15 * Math.sin(time * .85), z: z + .96 * Math.cos(time * .85) };
  if (id === 'raid11') return { x: x + 1.38 * Math.sin(time * 1.37), z: z + 1.17 * Math.sin(time * 2.74) };
  if (id === 'stand11') return { x: x + 2.08 * Math.cos(time * .76), z: z + 1.31 * Math.sin(time * .76) };
  if (id === 'raid10') return { x: x + 1.5 * Math.sin(time * 1.08), z: z + .67 * Math.cos(time * 1.08) };
  if (id === 'stand10') return { x: x + 1.78 * Math.sin(time * .71), z: z + .86 * Math.sin(time * 1.42) };
  if (id === 'raid9') return { x: x + 1.47 * Math.sin(time * .94), z: z + .64 * Math.sin(time * 1.88) };
  if (id === 'stand9') return { x: x + 1.28 * Math.cos(time * .69), z: z + 1.05 * Math.sin(time * .69) };
  if (id === 'raid8') return { x: x + 1.28 * Math.sin(time), z: z + .45 * Math.cos(time) };
  if (id === 'stand8') return { x: x + 1.84 * Math.sin(time * .83), z: z + .78 * Math.sin(time * 1.66) };
  if (id === 'raid7') return { x: x + 1.29 * Math.sin(time * 1.18), z: z + .86 * Math.cos(time * 1.18) };
  if (id === 'stand7') return { x: x + 1.74 * Math.sin(time * .72), z: z + .65 * Math.sin(time * 1.44) };
  if (id === 'raid6') return { x: x + 1.73 * Math.sin(time * 1.1), z: z + .71 * Math.sin(time * 2.2) };
  if (id === 'stand6') return { x: x + .87 * Math.cos(time * .72), z: z + 1.21 * Math.sin(time * .72) };
  if (id === 'raid5') return { x: x + 1.15 * Math.sin(time * .97), z: z + .82 * Math.cos(time * .97) };
  if (id === 'stand5') return { x: x + 1.25 * Math.sin(time * .68), z: z + .78 * Math.sin(time * 1.36) };
  if (id === 'raid4') return { x: x + 1.43 * Math.sin(time * .81), z: z + .38 * Math.cos(time * .81) };
  if (id === 'stand4') return { x: x + 1.52 * Math.sin(time * 1.17), z: z + .93 * Math.sin(time * 2.34) };
  if (id === 'raid3') return { x: x - 1.46 * Math.sin(time * 1.09), z: z + .79 * Math.sin(time * 2.18) };
  if (id === 'stand3') return { x: x + 1.85 * Math.sin(time * .78), z: z + .81 * Math.cos(time * .78) };
  if (id === 'raid2') return { x: x + 1.25 * Math.sin(time * 1.35), z: z + .84 * Math.sin(time * 2.7) };
  if (id === 'stand2') return { x: x + 1.36 * Math.cos(time * .73), z: z + .8 * Math.sin(time * .73) };
  if (id === 'passPatrol' || id === 'cedarHand' || id === 'linenRunner' || id === 'bellRunner' || id === 'woolHand' || id === 'iceHand' || id === 'freightHand' || id === 'nightSweeper' || id === 'switchHand' || id === 'mintHand' || id === 'trunkHand' || id === 'coalHand' || id === 'lineHand' || id === 'pilotHand' || id === 'rainTailor' || id === 'waterHand' || id === 'cordHand') return { x: x + Math.max(-1.6, Math.min(1.6, 2 * Math.sin(time * .64))), z };
  if (id === 'raid1') return { x: x + 1.38 * Math.sin(time * 1.32), z: z + .88 * Math.sin(time * 2.64) };
  if (id === 'stand1') return { x: x + 1.42 * Math.sin(time * .81), z: z + .69 * Math.cos(time * .81) };
  if (id === 'scaleHand') return { x: x + Math.max(-1.5, Math.min(1.5, 1.95 * Math.sin(time * .61))), z };
  if (id === 'raid0') return { x: x + 1.32 * Math.sin(time), z: z + .73 * Math.sin(2 * time) };
  if (id === 'stand0') return { x: x + 1.34 * Math.sin(time * .65), z: z + .74 * Math.cos(time * .65) };
  if (id === 'oilSlimes') return { x: x + 0.91 * Math.sin(time * 0.98), z: z + 0.85 * Math.sin(time * 1.96) };
  if (id === 'eclipse') return { x: x + 1.48 * Math.sin(time * 0.55), z: z + 0.74 * Math.sin(time * 1.1) };
  if (id === 'starCrows') return { x: x + 1.27 * Math.sin(time * 1.12), z: z + 1.15 * Math.cos(time * 1.12) };
  if (id === 'remnant') return { x: x + 1.18 * Math.sin(time * 0.75), z: z + 0.68 * Math.sin(time * 1.5) };
  if (id === 'bookMoths') return { x: x + 1.08 * Math.sin(time * 1.2), z: z + 0.87 * Math.sin(time * 2.4) };
  if (id === 'pagekeeper')
    return { x: x + 1.65 * Math.sin(time * 0.57), z: z + 0.64 * Math.cos(time * 0.57) };
  if (id === 'spill') return { x: x + 1.46 * Math.sin(time * 0.88), z: z + 0.82 * Math.sin(time * 1.76) };
  if (id === 'binder') return { x: x + Math.max(-2, Math.min(1.65, 2.46 * Math.sin(time * 0.72))), z };
  if (id === 'cliffFlock') return { x: x + 1.22 * Math.sin(time), z: z - 0.58 * (1 - Math.cos(time)) };
  if (id === 'gale') return { x: x + 1.38 * Math.sin(time * 0.76), z: z + 0.56 * Math.sin(time * 1.52) };
  if (id === 'windPack') return { x: x + 1.24 * Math.sin(time * 1.14), z: z + 0.87 * Math.cos(time * 1.14) };
  if (id === 'frost') return { x: x + 1.56 * Math.sin(time * 0.64), z: z + 0.38 * Math.sin(time * 1.28) };
  if (id === 'soupRunner') return { x: x + Math.max(-2, Math.min(2, 2.48 * Math.sin(time * 0.51))), z };
  if (id === 'porter') return { x, z: z + 0.85 * Math.sin(time * 1.4) };
  if (id === 'supper') return { x: x + Math.max(-2, Math.min(2, 2.6 * Math.sin(time * 0.51))), z };
  if (id === 'stowaway') return { x: x + 0.55 * Math.sin(time * 2.2), z: z + 1.68 * Math.sin(time * 1.1) };
  if (id === 'smoke') return { x: x + 1.33 * Math.sin(time * 0.84), z: z + 0.4 * Math.sin(time * 1.68) };
  if (id === 'baggageClerk') return { x: x + Math.max(-2, Math.min(2, 2.65 * Math.sin(time * 0.39))), z };
  if (id === 'silt') return { x: x + 0.94 * Math.sin(time * 0.91), z: z - 0.4 * (1 - Math.cos(time * 0.91)) };
  if (id === 'shells') return { x: x + Math.sin(time * 1.35), z: z + 0.54 * Math.sin(time * 0.68) };
  if (id === 'netEcho') return { x: x + Math.max(-1.8, Math.min(1.8, 2.25 * Math.sin(time * 0.46))), z };
  if (id === 'root') return { x: x + 0.52 * Math.sin(time * 1.6), z: z + 0.91 * Math.sin(time * 0.8) };
  if (id === 'echo') return { x: x + 1.14 * Math.sin(time), z: z - 0.42 * (1 - Math.cos(time)) };
  if (id === 'giant') return { x: x + Math.max(-1, Math.min(1, 1.4 * Math.sin(time * 0.57))), z };
  if (id === 'lesson') return { x, z: z + 0.32 * (1 - Math.cos(time * 1.7)) };
  if (id === 'nest') return { x: x + 1.3 * Math.sin(time), z: z + 0.52 * Math.sin(2 * time) };
  if (id === 'raven')
    return { x: x + 2.35 * Math.sin(time * 0.66), z: z - 0.69 * (1 - Math.cos(time * 0.66)) };
}
