import { ECLIPSE_FORM } from './character-art';

import { sliceWidth, sliceDepth, sliceCount, type SliceStrip } from './sprite-stacks';

export { projectStack as projectEnemyStack, sliceWidth, sliceDepth, sliceCount, stackSteps, stackView, stackHeading, type SliceStrip } from './sprite-stacks';

type Shape = 'gel' | 'wing' | 'wood' | 'flame' | 'armor' | 'engine' | 'folio' | 'echo' | 'bell';
type Profile = {
  shape: Shape;
  depth: number;
  back: number;
  trim: number;
};

export const enemyStackProfiles: Record<string, Profile> = {
  slime: { shape: 'gel', depth: 17, back: 0x498d82, trim: 0x99d6b4 },
  moth: { shape: 'wing', depth: 8, back: 0x766887, trim: 0xc8add3 },
  root: { shape: 'wood', depth: 11, back: 0x675042, trim: 0x899860 },
  wisp: { shape: 'flame', depth: 12, back: 0x4d899f, trim: 0xa8e8e2 },
  sentinel: { shape: 'armor', depth: 11, back: 0x4a596a, trim: 0xad7559 },
  raven: { shape: 'wing', depth: 9, back: 0x4a496a, trim: 0x9585ac },
  guardian: { shape: 'wood', depth: 14, back: 0x664936, trim: 0x9a9864 },
  warden: { shape: 'armor', depth: 13, back: 0x34616b, trim: 0x6aaca7 },
  railkeeper: { shape: 'engine', depth: 17, back: 0x364553, trim: 0xb37654 },
  'echo-rook': { shape: 'wing', depth: 11, back: 0x516685, trim: 0xc3ac92 },
  pagekeeper: { shape: 'folio', depth: 11, back: 0x55496d, trim: 0xbea586 },
  'oath-echo': { shape: 'echo', depth: 11, back: 0x515478, trim: 0xa59dc6 },
  eclipse: { shape: 'bell', depth: 15, back: 0x3d435e, trim: 0x9395b2 },
  [ECLIPSE_FORM]: { shape: 'bell', depth: 15, back: 0x5a4151, trim: 0xe18d5a },
};

const ink = 0x1c2030;
const alpha = 0xff000000;
const center = (size: number) => (size - 1) / 2;
const colour = (r: number, g: number, b: number) => (alpha | r << 16 | g << 8 | b) >>> 0;

function mix(a: number, b: number, weight: number) {
  const blend = (shift: number) => Math.round(((a >> shift) & 255) * (1 - weight) + ((b >> shift) & 255) * weight);
  return colour(blend(16), blend(8), blend(0));
}

// The authored front pose supplies the silhouette. Each family adds its own
// depth profile, rear materials and placement for the thin equipment layers.
export function sculptEnemy(front: Uint8ClampedArray, kind: string): SliceStrip {
  const profile = enemyStackProfiles[kind];
  if (!profile || front.length !== sliceWidth * sliceCount * 4) throw new Error('Invalid enemy front pose');
  const { shape, depth, back, trim } = profile;
  const width = sliceWidth * sliceCount;
  const pixels = new Uint32Array(width * sliceDepth);
  for (let y = 0; y < sliceCount; y++) {
    const layer = sliceCount - 1 - y;
    const row = y * sliceWidth;
    let left = 0, right = sliceWidth - 1;
    while (left < sliceWidth && !front[(row + left) * 4 + 3]) left++;
    while (right > left && !front[(row + right) * 4 + 3]) right--;
    for (let x = left; x <= right; x++) {
      const i = (row + x) * 4;
      if (!front[i + 3]) continue;
      const across = x - center(sliceWidth);
      const raw = (front[i] << 16) | (front[i + 1] << 8) | front[i + 2];
      const distance = Math.abs(across);
      const rowRadius = (right - left + 1) / 2;
      const span = (x - (left + right) / 2) / rowRadius;
      const radius = Math.sqrt(Math.max(0, 1 - span * span));
      let half = depth * (.42 + radius * .58);
      let offset = 0;
      let detail = false;
      switch (shape) {
        case 'gel':
          half = Math.max(2, rowRadius * .82 * radius);
          break;
        case 'flame':
          half *= .58 + .35 * Math.sin(Math.PI * y / sliceCount);
          if (distance > 12 || y < 10 || y > 49) half *= .42;
          offset = (30 - y) * .14;
          break;
        case 'wing':
          if (raw === 0xae8c69 || kind === 'echo-rook' && raw === 0xd4a76b && y < 32) {
            half = 2.2; offset = 10; detail = true;
          } else if (distance > 7) {
            half = Math.max(1, 3.6 - distance * .13);
            offset = -(distance - 7) * .41 + (y - 29) * .1;
            detail = true;
          } else if (y < 26) offset = 3.5;
          else if (y > 42) { offset = -5; half *= .55; }
          break;
        case 'wood':
          if (y < 24 && kind === 'guardian') {
            half = y < 14 ? 1.7 : 3.6;
            offset = (x - center(sliceWidth)) * .21 - 2;
            detail = true;
          } else if (y < 24 && kind === 'root') {
            half *= .62 + .35 * Math.sin(Math.PI * y / 34);
            offset = -2;
          } else if (distance > 11) {
            half *= .36;
            offset = Math.sin(y * .17 + x * .19) * 3;
          } else if (y > 49) half *= .65;
          break;
        case 'armor':
          if (distance > 13 && y < 49) { half = 1.8; offset = 5; detail = true; }
          else if (y > 46) { half *= .66; offset = 1.5; }
          else if (y < 20) { half *= .79; offset = 1; }
          break;
        case 'engine':
          half *= y < 14 ? .5 : y > 45 ? .72 : .96;
          offset = y < 14 ? -4 : y > 31 && y < 47 ? 3 : -1;
          break;
        case 'folio':
          half *= distance > 15 ? .31 : .81;
          offset = distance > 15 ? 2 : 0;
          break;
        case 'echo':
          half *= y > 42 ? .56 : distance > 11 ? .31 : .86;
          offset = y > 42 ? -5 : distance > 11 ? 4 : 0;
          detail = distance > 13 && y < 41;
          break;
        case 'bell':
          half *= y < 22 ? .58 : y > 41 ? 1 : .77;
          if (x > 39 && y > 21 && y < 50) { half = 1.8; offset = 5; detail = true; }
          if (kind === ECLIPSE_FORM && (y < 12 || distance > 14 && y < 44)) {
            half = 1.6; offset = -8; detail = true;
          }
          break;
      }
      const first = Math.max(0, Math.ceil(center(sliceDepth) + offset - half));
      const last = Math.min(sliceDepth - 1, Math.floor(center(sliceDepth) + offset + half));
      let face = raw;
      if (face === ink && (x === left || x === right || y === 0 || !front[i - sliceWidth * 4 + 3])) {
        const inside = (row + x + (x < center(sliceWidth) ? 1 : -1)) * 4;
        face = front[inside + 3] ? (front[inside] << 16) | (front[inside + 1] << 8) | front[inside + 2] : back;
      }
      const band = (shape === 'engine' || shape === 'folio' || shape === 'armor') && (y >= 32 && y <= 34 || y >= 43 && y <= 44);
      const grain = shape === 'wood' && (Math.abs(across - Math.round(Math.sin(y * .15) * 5)) <= 1.5 || distance > 5 && distance < 8);
      const cloth = (shape === 'bell' || shape === 'echo') && y > 29 && Math.abs(distance - (y - 25) * .27) < 2;
      const badge = (shape === 'engine' || shape === 'folio' || shape === 'bell' || shape === 'armor') && Math.abs(y - 27) + distance < 5;
      const shell = shape === 'wood' && kind === 'root' && y < 24 ? trim : back;
      const material = band ? trim : shell;
      const sides = mix(material, face, detail ? .78 : shape === 'gel' || shape === 'flame' ? .46 : .23);
      const rearBase = detail ? mix(face, back, .25) : mix(band ? trim : shell, ink, y > 44 ? .27 : .08);
      const rear = grain || cloth || badge ? mix(rearBase, trim, badge ? .68 : .42) : rearBase;
      const sideLight = mix(sides, trim, .19);
      const sideShade = mix(sides, ink, .17);
      const frontColor = (alpha | face) >>> 0;
      for (let z = first; z <= last; z++) {
        const reach = (z - first) / Math.max(1, last - first);
        const flank = across < -4 && reach > .35 ? sideLight : across > 4 && reach < .65 ? sideShade : sides;
        pixels[z * width + layer * sliceWidth + x] = reach > .79 ? frontColor : reach < .21 ? rear : flank;
      }
    }
  }
  return { width, height: sliceDepth, count: sliceCount, pixels };
}
