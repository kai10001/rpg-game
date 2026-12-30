import type { Group } from 'three';
import { facades, type Facade } from '../scenery';
import { fronts } from './buildings';
import type { Art } from '../prop-art';
import { propModel } from '../prop-model';
import type { Box, Light } from './landmarks';
import type { MapDefinition, MapId, Structure } from './maps';

const oak = 0x573037,
  wood = 0x995439,
  honey = 0xc07a47,
  brass = 0xefad54,
  linen = 0xffe4b2,
  red = 0xa53442,
  teal = 0x27777b,
  ink = 0x30263e,
  blue = 0x394669;
const sides = [-1, 1];
const bindings = [red, teal, honey, 0x71435c, blue, 0x65865d];

export function room(
  id: MapId,
  { w, d, region, lot, solids }: MapDefinition,
  b: Box,
  light: Light,
  style?: Facade,
) {
  const finish = style ?? (lot ? fronts[lot][1] : id === 'home' ? fronts['square:-6:-3'][1] : red);
  const accent = typeof finish === 'number' ? finish : facades[finish][1];
  const archive = id === 'stacks' || id === 'vault',
    frame = archive ? ink : oak,
    back = -d - 0.5;
  b(
    0,
    1.95,
    back - 0.18,
    2 * w + 1,
    4,
    0.36,
    {
      village: 0xd59a69,
      forest: 0x916846,
      tide: 0x81a89d,
      rail: 0xc88967,
      wind: 0x99adbd,
      ink: 0x625475,
      eclipse: 0x756884,
    }[region],
  );
  for (const y of [0.16, 1.1, 3.8]) b(0, y, back, 2 * w + 1, 0.22, 0.3, frame);
  for (let x = -w; x <= w; x += 2) b(x, 1.95, back, 0.16, 3.8, 0.25, frame);
  b(0, -0.34, 0, 2 * w + 1.3, 0.39, 2 * d + 1.3, frame);
  for (const side of sides) {
    for (const z of id === 'train' ? [-2.75, 2.75] : [0]) {
      const length = id === 'train' ? 3.5 : 2 * d + 1;
      b(side * (w + 0.5), 0.21, z, 0.26, 0.7, length, frame);
      b(side * (w + 0.5), 0.6, z, 0.33, 0.1, length, honey);
    }
    for (const z of id === 'train' ? [-d, d] : [-d, 0, d]) {
      b(side * (w + 0.5), 0.52, z, 0.4, 1.12, 0.4, frame);
      b(side * (w + 0.5), 1.12, z, 0.44, 0.1, 0.44, brass);
    }
    b(0, -0.14, side * (d + 0.51), 2 * w + 1, 0.31, 0.15, wood);
  }
  if (id === 'train') return;
  const rug = (x: number, z: number, width: number, depth: number, color: number) => {
    b(x, 0.008, z, width, 0.02, depth, color);
    for (const side of sides) {
      const u = x + side * (width / 2 - 0.19),
        v = z + side * (depth / 2 - 0.19);
      b(u, 0.022, z, 0.055, 0.009, depth - 0.24, brass);
      b(x, 0.022, v, width - 0.24, 0.009, 0.055, brass);
      for (let i = 0.55; i < depth - 0.3; i += 0.5)
        b(u - side * 0.14, 0.022, z - depth / 2 + i, 0.09, 0.01, 0.15, honey);
      for (let i = 0.12; i < width; i += 0.17)
        b(x - width / 2 + i, 0.01, v + side * 0.23, 0.07, 0.013, 0.12, linen);
      for (const t of sides) {
        const a = u - side * 0.27,
          c = z + t * (depth / 2 - 0.46);
        for (let i = -2; i <= 2; i++)
          b(a, 0.027, c + i * 0.09, 0.45 - Math.abs(i) * 0.18, 0.012, 0.09, brass);
        b(a, 0.035, c, 0.14, 0.01, 0.14, color);
      }
    }
  };
  if (archive) {
    if(id === 'stacks'){
      rug(0, 0, 4.45, 16.5, 0x254661);
      rug(-8, 2.4, 4.3, 5.4, 0x923b43);
      rug(8, 5.7, 4, 3.9, 0x275656);
      rug(8, -4, 4, 3.74, 0x70453e);
    } else {
      rug(0,4.56,3.12,7.82,0x823144);
      rug(-4.36,4.29,4.85,4.28,0x31505e);
      rug(5.28,4.44,4.2,4.34,0x375d60);
    }
    for (const side of sides) {
      b(side * 1.3, 1.8, back + 0.18, 0.36, 3.6, 0.5, frame);
      for (const y of [0.3, 2.95, 3.5]) b(side * 1.3, y, back + 0.18, 0.48, 0.13, 0.59, brass);
      b(side * 1.3, 2.3, back + 0.5, 0.27, 0.56, 0.25, 0xffdd8b, -2);
      light(side * 1.3, 2.3, back + 0.75, 2.6, 0xff964b);
    }
    b(0, 1.6, back + 0.15, 2.4, 3.2, 0.15, 0x201b32);
    b(0, 3.3, back + 0.24, 3.3, 0.23, 0.45, wood);
    return;
  }
  if (lot) {
    const utilitarian = solids.some((s) => ['hull', 'millstone', 'winch', 'press', 'herbBed'].includes(s[4]));
    rug(0, utilitarian ? d - 0.41 : d / 2, 2.47, utilitarian ? 1.62 : d + 1.6, accent);
    for (const [x, z, width, depth, kind] of solids) {
      if (['tea', 'reading', 'dining', 'organ'].includes(kind))
        rug(x, z, width + 0.41, depth + 0.33, region === 'eclipse' ? 0x693457 : 0x38575e);
      if (kind === 'hearth') light(x, 0.83, z + 1.38, 3.9, 0xff6817);
    }
    for (const side of sides) {
      b(side * (w + 0.48), 0.39, 0, 0.29, 0.29, 2 * d, accent);
      b((side * (w + 1.15)) / 2, 0.09, d + 0.51, w - 1.15, 0.27, 0.2, frame);
    }
    if (region === 'rail') {
      b(0, 2.78, back + 0.22, 1.42, 1.42, 0.2, oak);
      b(0, 2.78, back + 0.35, 1.21, 1.21, 0.08, linen);
      for (let i = 0; i < 12; i++)
        b(
          0.5 * Math.sin((i * Math.PI) / 6),
          2.78 + 0.5 * Math.cos((i * Math.PI) / 6),
          back + 0.41,
          0.065,
          0.08,
          0.05,
          wood,
        );
      b(0, 2.99, back + 0.44, 0.06, 0.47, 0.05, ink);
      b(0.14, 2.78, back + 0.44, 0.32, 0.07, 0.05, ink);
    }
    if (region === 'eclipse') {
      for (let j = 0; j < 17; j++)
        b(
          0.95 * Math.cos(j * 2.4),
          2.58 + 0.85 * Math.sin(j * 2.4),
          back + 0.29,
          0.09,
          0.09,
          0.07,
          0xffe9a9,
          -2,
        );
    }
  } else if (id === 'home') {
    rug(-0.55, 0.6, 3, 5.8, 0x993e49);
    rug(3.5, 2, 3.1, 3.6, teal);
  } else {
    rug(0, 2, 2.85, 6.1, 0x823344);
    rug(-4, 2, 4.3, 4.15, 0x376565);
    rug(4, 1, 4.3, 4.15, 0x376565);
    light(-6, 0.84, -2.44, 4, 0xff6e1a);
  }
  const windows = lot
    ? sides
        .map((side) => side * (w - 1.55))
        .filter(
          (x) =>
            !solids.some(
              ([a, z, width, , kind]) =>
                z <= -d + 1 &&
                Math.abs(x - a) < width / 2 + 0.73 &&
                ['hearth', 'organ', 'bellFrame', 'shelf', 'bottles', 'press', 'loom', 'beacon'].includes(
                  kind,
                ),
            ),
        )
    : id === 'home'
      ? [-3.5, 2]
      : [1.55, 5];
  if (lot && !windows.length && region !== 'rail') windows.push(0);
  for (const x of windows) {
    b(x, 2.38, back + 0.16, 2.24, 2.08, 0.22, oak);
    b(
      x,
      2.38,
      back + 0.28,
      1.94,
      1.8,
      0.04,
      region === 'eclipse' ? 0x433978 : region === 'wind' ? 0x8bc7de : 0x508bab,
      -2,
    );
    for (let k = 0; k < 9; k++)
      b(x + 0.86 * Math.sin(k * 17), 2.4 + 0.72 * Math.cos(k * 4), back + 0.32, 0.06, 0.07, 0.03, linen, -2);
    b(x, 2.38, back + 0.33, 0.09, 1.9, 0.1, oak);
    b(x, 2.55, back + 0.33, 2, 0.09, 0.1, oak);
    b(x, 1.35, back + 0.33, 2.6, 0.16, 0.58, wood);
    for (const side of sides) {
      for (let j = 0; j < 3; j++)
        b(
          x + side * (0.8 + j * 0.16),
          2.44,
          back + 0.4 + (j % 2) * 0.06,
          0.17,
          2.14 + j * 0.14,
          0.16,
          accent,
        );
      b(x + side * 0.96, 2.1, back + 0.52, 0.52, 0.1, 0.15, brass);
    }
  }
  for (const x of lot ? [-1.05, 1.05] : id === 'home' ? [-0.8, 4.55] : [-5.9, -2, 3.3, 6.7]) {
    b(x, 3.44, back + 0.64, 0.06, 0.91, 0.06, oak);
    b(x, 2.85, back + 0.64, 0.34, 0.54, 0.34, 0xffd279, -2);
    for (const y of [2.55, 3.15]) b(x, y, back + 0.64, 0.45, 0.1, 0.45, brass);
    light(x, 2.83, back + 0.9, 3.5, 0xff9031);
  }
}

export function fixture(
  id: MapId,
  [x, z, w, d, kind, ...models]: Structure,
  box: Box,
  parent: Group,
  light: Light,
) {
  parent.position.set(x, 0, z);
  if (d > w && kind !== 'tea') parent.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2;
  const span = Math.max(w, d);
  const b = (u: number, y: number, v: number, a: number, h: number, depth: number, color: number, mat = -1) =>
    box(u, y, v, a, h, depth, color, mat, parent);
  const model = (art: Art, u: number, y: number, v: number, scale = 1, facing = 1) =>
    propModel(art, '', (dx, dy, dz, a, h, depth, color, roll, tilt) =>
      box(
        u + dx * scale * facing,
        y + dy * scale,
        v + dz * scale * facing,
        a * scale,
        h * scale,
        depth * scale,
        color,
        -1,
        parent,
        tilt * facing,
        roll * facing,
      ),
    );
  const table = (width: number, depth: number, v = 0) => {
    for (const i of sides)
      for (const j of sides) b(i * (width / 2 - 0.17), 0.4, v + j * (depth / 2 - 0.13), 0.15, 0.8, 0.15, oak);
    b(0, 0.7, v, width - 0.1, 0.18, depth - 0.1, oak);
    b(0, 0.82, v, width, 0.14, depth, honey);
  };
  const candles = (u: number, y: number, v: number) => {
    model('candles', u, y, v, 0.78);
    light(u, y + 0.75, v + 0.12, 1.22, 0xff8d22);
    for (let i = -1; i <= 1; i++) {
      b(u + i * 0.15, y + 0.76 - i * 0.1, v, 0.063, 0.14, 0.07, 0xffca50, -2);
      b(u + i * 0.15, y + 0.73 - i * 0.1, v, 0.09, 0.08, 0.085, linen, -2);
    }
  };
  const pile = (u: number, y: number, v: number, count: number) => {
    for (let i = 0; i < count; i++) {
      const offset = u + (i % 2) * 0.07;
      b(offset, y + i * 0.15 + 0.07, v, 0.59, 0.145, 0.43, bindings[(i + count) % 6]);
      b(offset, y + i * 0.15 + 0.07, v + 0.05, 0.54, 0.085, 0.37, linen);
    }
  };
  const paper = (u: number, y: number, v: number) => {
    b(u, y + 0.026, v, 0.57, 0.05, 0.43, linen);
    b(u, y + 0.06, v, 0.11, 0.03, 0.11, red);
  };
  const bottle = (u: number, y: number, v: number, color: number) => {
    b(u, y + 0.19, v, 0.21, 0.38, 0.21, color);
    b(u, y + 0.46, v, 0.095, 0.19, 0.1, color);
    b(u, y + 0.56, v, 0.12, 0.06, 0.12, brass);
    b(u, y + 0.21, v + 0.11, 0.15, 0.13, 0.02, linen);
  };
  const cup = (u: number, y: number, v: number) => {
    b(u, y + 0.13, v, 0.25, 0.26, 0.25, linen);
    b(u, y + 0.265, v, 0.19, 0.02, 0.19, oak);
    b(u + 0.16, y + 0.15, v, 0.1, 0.13, 0.09, honey);
  };
  const bag = (u: number, y: number, v: number, color: number) => {
    b(u, y + 0.31, v, 1.03, 0.62, 0.58, color);
    b(u, y + 0.66, v, 0.35, 0.1, 0.1, ink);
    for (const i of sides) {
      b(u + i * 0.32, y + 0.31, v, 0.09, 0.65, 0.61, oak);
      b(u + i * 0.32, y + 0.38, v + 0.31, 0.14, 0.11, 0.04, brass);
    }
  };
  switch (kind) {
    case 'display':
      model(models[0], 0, 0, 0, 0.84);
      break;
    case 'tools':
      table(2.96, 0.94);
      for (const [i, art] of models.entries()) {
        const u = (i - 1) * 0.93;
        const stand = [
          'jar',
          'fish',
          'shell',
          'brush',
          'glove',
          'bag',
          'ticket',
          'type',
          'cup',
          'loaf',
          'book',
          'horn',
          'flute',
          'map',
        ].includes(art);
        const scale = art === 'fabric' ? 0.57 : 0.78;
        // Strip the small freestanding support when the tool already sits on a bench.
        propModel(art, '', (a, y, v, width, h, depth, color, roll, tilt) => {
          if (stand && y < 0.62) return;
          box(
            u + a * scale,
            0.89 + (y - (stand ? 0.62 : 0)) * scale,
            v * scale,
            width * scale,
            h * scale,
            depth * scale,
            color,
            -1,
            parent,
            tilt,
            roll,
          );
        });
        if (art === 'lantern') light(u, 1.38, 0.17, 2.4, 0xff9636);
        b(u, 0.42, 0.03, 0.84, 0.69, 0.73, wood);
        b(u, 0.53, 0.41, 0.72, 0.28, 0.04, honey);
        b(u, 0.55, 0.46, 0.17, 0.07, 0.09, brass);
      }
      break;
    case 'plantRack':
      for (const i of sides) b(i * 1.32, 0.84, -0.22, 0.12, 1.68, 0.16, oak);
      for (const y of [0.33, 1.22]) {
        b(0, y, 0, 2.91, 0.14, 0.88, honey);
        for (let i = -2; i <= 2; i++) {
          b(i * 0.53, y + 0.22, 0, 0.44, 0.31, 0.41, wood);
          model(i % 2 ? 'flower' : 'herb', i * 0.53, y + 0.32, 0, 0.73);
        }
      }
      break;
    case 'sacks':
      for (let i = -1; i <= 1; i++) {
        const h = i ? 0.81 : 1;
        b(i * 0.94, h / 2, 0, 0.86, h, 0.83, linen);
        b(i * 0.94, h, 0, 0.67, 0.18, 0.57, 0xe0b276);
        b(i * 0.94, h + 0.12, 0, 0.41, 0.1, 0.38, oak);
        b(i * 0.94, h + 0.23, 0, 0.52, 0.19, 0.43, linen);
        b(i * 0.94, 0.44, 0.42, 0.41, 0.31, 0.03, i ? red : teal);
      }
      break;
    case 'hull':
      for (const i of sides) {
        for (const j of sides) b(i * 1.36, 0.39, j * 0.72, 0.22, 0.78, 0.21, oak);
        b(i * 1.36, 0.57, 0, 0.26, 0.22, 2.41, honey);
      }
      for (let i = -5; i <= 5; i++) {
        const half = 1.02 - 0.03 * i * i,
          u = i * 0.434,
          y = 0.75 + i * i * 0.015;
        b(u, y, 0, 0.43, 0.17, half * 2, wood);
        for (const side of sides) {
          b(u, y + 0.39, side * half, 0.44, 0.77, 0.14, honey);
          b(u, y + 0.81, side * half, 0.45, 0.12, 0.19, teal);
        }
        if (i % 3 === 0) b(u, y + 0.59, 0, 0.39, 0.12, half * 2, oak);
      }
      model('bucket', 1.91, 0, 1, 0.9);
      break;
    case 'loom':
      for (const i of sides) {
        b(i * 1.22, 1.26, -0.54, 0.16, 2.52, 0.21, wood);
        b(i * 1.22, 0.48, 0, 0.14, 0.96, 1.43, oak);
        b(0, 1.58 + i * 0.79, -0.52, 2.89, 0.19, 0.25, honey);
      }
      for (let i = -8; i <= 8; i++) {
        const dye = i % 4 ? (x < 0 ? teal : red) : linen;
        b(i * 0.13, 1.59, -0.46, 0.084, 1.54, 0.08, dye);
        b(i * 0.13, 0.86, 0.19, 0.131, 0.06, 1.37, dye);
        b(i * 0.13, 0.61, 0.84, 0.129, 0.5, 0.08, dye);
      }
      for (const y of [1.22, 1.36]) b(0, y, -0.31, 2.35, 0.07, 0.1, brass);
      b(0, 0.29, 1.22, 1.64, 0.58, 0.45, wood);
      break;
    case 'press':
      table(2.8, 1.92);
      for (const i of sides) b(i * 1.09, 1.69, 0, 0.26, 2.07, 0.48, oak);
      b(0, 2.51, 0, 2.75, 0.29, 0.55, wood);
      b(0, 2.13, 0, 0.32, 1.78, 0.33, ink);
      for (let i = 0; i < 7; i++) b(0, 1.51 + i * 0.19, 0, 0.38, 0.08, 0.41, brass);
      b(0, 1.29, 0, 1.78, 0.28, 1.16, ink);
      b(0.53, 2.91, 0, 2.13, 0.11, 0.13, honey);
      if (id.startsWith('room-reach8-') || id === 'stacks') {
        for (let i = 0; i < 6; i++) b(i * 0.29 - 0.75, 0.95, 0.64, 0.2, 0.11, 0.2, brass);
      } else b(0, 0.93, 0.39, 1.3, 0.05, 1.12, linen);
      break;
    case 'organ':
      model('organ', 0, 0, -0.49, 1.55);
      model('chair', 0, 0, 0.91, 1.2, -1);
      break;
    case 'bellFrame':
      model('bell', 0, 0, -0.38, 1.94);
      model('rope', 0.82, 0, 0.85, 0.85);
      break;
    case 'beacon':
      for (let i = 0; i < 4; i++) b(0, 0.17 + i * 0.31, 0, 2.52 - i * 0.29, 0.34, 2.52 - i * 0.29, blue, 4);
      for (const i of sides) for (const j of sides) b(i * 0.71, 2.13, j * 0.71, 0.1, 2, 0.1, brass);
      b(0, 2.15, 0, 1.07, 1.55, 1.07, 0xffe498, -2);
      for (let i = 0; i < 5; i++) b(0, 1.45 + i * 0.34, 0, 1.61, 0.088, 1.61, honey);
      b(0, 3.03, 0, 1.86, 0.21, 1.86, teal);
      light(0, 2.21, 0.89, 4.18, 0xffb433);
      break;
    case 'scope':
      for (const i of sides) box(i * 0.43, 0.83, 0, 0.18, 1.9, 0.28, wood, -1, parent, 0, i * 0.48);
      b(0, 0.83, 0.41, 0.18, 1.66, 0.2, honey);
      for (let i = -3; i <= 3; i++) {
        const r = 0.51 + i * 0.067;
        box(i * 0.34, 2.08 + i * 0.16, 0, 0.43, r, r, i % 2 ? brass : blue, -1, parent, 0, 0.44);
      }
      box(1.24, 2.66, 0, 0.09, 0.59, 0.61, 0x8ae6fa, -2, parent, 0, 0.44);
      model('stools', -0.83, 0, 0.89, 0.69);
      break;
    case 'millstone':
    case 'winch':
      if (kind === 'millstone') {
        for (let i = -2; i <= 2; i++) {
          const width = 2.82 - 0.27 * i * i;
          b(0, 0.48, i * 0.52, width, 0.96, 0.52, 0xb5a7a2, 4);
          b(0, 1.15, i * 0.52, width, 0.28, 0.52, 0xdab597, 4);
        }
        b(0, 2.04, 0, 0.35, 1.66, 0.37, oak);
        b(0, 1.76, 0, 2.61, 0.19, 0.22, wood);
        for (let i = 0; i < 4; i++) b(0, 2.36 + i * 0.19, 0, 0.64 + i * 0.32, 0.2, 0.62 + i * 0.32, honey);
      } else {
        for (const i of sides) b(i * 1.11, 0.87, 0, 0.29, 1.74, 1.29, wood);
        for (let i = -5; i <= 5; i++) b(i * 0.17, 1, 0, 0.135, 1.11, 1.12, honey);
        model('wheel', 0, 0, 0.96, 1.03);
      }
      break;
    case 'altar':
      table(2.96, 0.94);
      b(0, 0.93, 0, 0.95, 0.05, 0.96, blue);
      b(0, 0.6, 0.48, 0.95, 0.68, 0.04, blue);
      for (const i of sides) candles(i, 0.91, 0);
      model('ring', 0, 0.96, 0, 1.04);
      break;
    case 'shelter':
      for (const i of sides) {
        // A ridge tent, open to the fire. Two rolls and one patched bed inside.
        box(i * 0.73, 1.18, 0, 0.13, 2.72, 2.64, 0xc38546, -1, parent, 0, i * 0.56);
        for (const j of sides) box(i * 0.73, 1.18, j * 1.32, 0.15, 2.77, 0.12, oak, -1, parent, 0, i * 0.56);
        b(i * 0.48, 0.15, 0.21, 0.82, 0.21, 1.93, i === 1 ? teal : red);
        b(i * 0.48, 0.29, -0.59, 0.75, 0.19, 0.42, linen);
        b(i * 0.48, 0.27, 0.73, 0.81, 0.05, 0.14, honey);
        b(i * 0.48, 0.24, 1.08, 0.84, 0.27, 0.32, i === 1 ? blue : wood);
      }
      for (let i = 0; i < 8; i++) b(0, 0.16 + i * 0.28, -1.22, 2.78 - i * 0.34, 0.29, 0.08, 0x965839);
      b(0, 2.36, 0, 0.2, 0.19, 3, oak);
      b(0, 0.28, 0.38, 0.24, 0.035, 0.28, linen);
      bag(-1.11, 0.05, 1.13, red);
      break;
    case 'stump':
      b(0, 0.26, 0, 0.65, 0.52, 0.61, oak);
      b(0, 0.54, 0, 0.68, 0.06, 0.64, honey);
      b(0, 0.58, 0, 0.42, 0.026, 0.39, wood);
      if (z === -4) model('rope', 0, 0.58, 0, 0.62);
      break;
    case 'cookfire':
      for (let j = 0; j < 9; j++)
        b(Math.cos(j * 0.698) * 0.51, 0.12, Math.sin(j * 0.698) * 0.44, 0.27, 0.23, 0.24, 0x62616d);
      for (const i of sides) {
        box(i * 0.33, 0.76, 0, 0.08, 1.63, 0.08, oak, -1, parent, 0, i * 0.39);
        box(i * 0.11, 0.34, 0, 0.19, 0.59, 0.21, 0xf85a24, -2, parent, 0, i * -0.23);
      }
      b(0, 0.29, 0.15, 0.24, 0.37, 0.18, 0xffd45b, -2);
      b(0, 1.21, 0, 0.05, 0.52, 0.05, ink);
      b(0, 0.78, 0, 0.54, 0.36, 0.49, ink);
      b(0, 0.96, 0, 0.62, 0.08, 0.55, 0x5c5250);
      b(0, 1.01, 0, 0.47, 0.04, 0.39, 0xc66931);
      light(0, 0.42, 0.24, 4.6, 0xff7117);
      break;
    case 'hollow':
      b(0, 1, -0.24, 1.71, 2, 0.88, oak);
      for (const i of sides) {
        b(i * 0.76, 1, 0.27, 0.35, 2, 0.53, wood);
        box(i * 0.87, 2.14, 0, 0.26, 1.54, 0.36, oak, -1, parent, 0, i * -0.72);
        b(i * 0.91, 0.19, 0.39, 0.32, 0.38, 1.37, oak);
      }
      b(0, 0.92, 0.26, 1.19, 1.66, 0.17, ink);
      b(0, 0.11, 0.68, 1.3, 0.21, 0.95, wood);
      for (let j = 0; j < 4; j++) b(0, 1.48 + j * 0.23, 0.44, 0.68 + j * 0.31, 0.24, 0.29, wood);
      for (let j = 0; j < 8; j++)
        b(0.48 * Math.sin(j * 2.4), 2.29 + j * 0.055, 0.42 * Math.cos(j * 2.4), 0.61, 0.09, 0.14, honey);
      b(0, 2.84, -0.12, 0.18, 0.32, 0.19, linen);
      b(-0.22, 2.75, 0.11, 0.18, 0.31, 0.19, linen);
      break;
    case 'streetLamp':
      b(0, 0.31, 0, 0.54, 0.62, 0.54, 0xb9afb3, 4);
      b(0, 0.69, 0, 0.57, 0.16, 0.57, oak);
      b(0, 0.98, 0, 0.34, 0.47, 0.34, 0xffde94, -2);
      b(0, 1.28, 0, 0.58, 0.14, 0.58, 0x394154);
      light(0, 0.97, 0.22, 2.8, 0xff9832);
      break;
    case 'starBase':
      b(0, 0.11, 0, 2.94, 0.22, 0.97, 0xafa099, 0);
      b(0, 0.32, 0, 2.58, 0.25, 0.86, 0xa99a99, 4);
      b(0, 0.48, 0, 2.74, 0.1, 0.94, brass);
      for (const i of sides) {
        b(i * 1.02, 0.69, 0, 0.62, 0.32, 0.68, wood);
        for (let j = -1; j <= 1; j++) model(j ? 'herb' : 'flower', i * 1.02 + j * 0.17, 0.76, j * 0.1, 0.66);
      }
      break;
    case 'pushcart':
      b(0, 0.51, 0, 2.81, 0.37, 0.79, oak);
      for (const i of sides) {
        b(i * 0.91, 0.38, 0.43, 0.73, 0.72, 0.14, ink);
        b(i * 0.91, 0.38, 0.51, 0.54, 0.53, 0.07, wood);
        b(i * 0.91, 0.38, 0.57, 0.19, 0.19, 0.08, brass);
        if (!models.includes('fabric')) b(i * 1.32, 1.26, -0.27, 0.12, 2.4, 0.12, oak);
      }
      b(0, 0.79, 0, 2.96, 0.17, 0.96, honey);
      if (models.includes('fabric')) {
        for (let i = -1; i <= 1; i++) {
          for (let j = 0; j < 3 - i; j++)
            b(i * .87, .96 + j * .17, 0, .8, .17, .74, j % 2 ? linen : i ? 0x247377 : red);
          b(i * .87, 1.14 - i * .085, 0, .085, .55 - i * .17, .78, wood);
        }
        break;
      }
      for (let i = -3; i <= 3; i++) {
        const dye = i % 2 ? 0x247377 : linen;
        box(i * 0.43, 2.39, 0, 0.44, 0.12, 1.12, dye, -1, parent, 0.23);
        b(i * 0.43, 2.16, 0.53, 0.429, 0.26, 0.08, dye);
        b(i * 0.43, 2.03, 0.53, 0.31, 0.09, 0.08, dye);
      }
      for (let i = 0; i < 3; i++) bottle(-1 + i * 0.29, 0.88, 0, bindings[i]);
      bag(0.16, 0.88, 0, red);
      model('lantern', 1, 0.87, 0, 0.73);
      light(1, 1.39, 0.14, 1.4, 0xffae38);
      break;
    case 'herbRack':
      table(2.95, 0.84);
      for (const i of sides) b(i * 1.33, 1, -0.28, 0.14, 2, 0.14, wood);
      b(0, 1.93, -0.27, 2.93, 0.11, 0.12, honey);
      for (let i = -2; i <= 2; i++) {
        const y = 1.63 + (i % 2) * 0.07;
        b(i * 0.48, 1.77, -0.23, 0.04, 0.32, 0.04, brass);
        for (let j = -1; j <= 1; j++)
          box(
            i * 0.48 + j * 0.085,
            y - 0.17,
            -0.21,
            0.11,
            0.42,
            0.17,
            i % 2 ? 0x729742 : 0x377360,
            -1,
            parent,
            0,
            j * 0.36,
          );
        b(i * 0.48, y, -0.21, 0.23, 0.08, 0.19, linen);
      }
      bottle(-0.9, 0.89, 0.2, teal);
      cup(0.68, 0.89, 0.15);
      break;
    case 'postbox':
      model('mail', 0, 0, 0, 1.08);
      break;
    case 'wheat':
    case 'herbBed':
      b(0, 0.14, 0, span, 0.28, 0.89, oak);
      for (const i of sides) {
        b(0, 0.27, i * 0.43, span, 0.14, 0.1, honey);
        b(i * (span / 2 - 0.1), 0.45, -0.35, 0.13, 0.9, 0.13, wood);
      }
      b(0, 0.74, -0.35, span, 0.1, 0.08, wood);
      for (let i = -3; i <= 3; i++) {
        if (kind === 'wheat') {
          for (const j of sides) {
            const h = 0.95 + Math.sin(i * 3 + j) * 0.15;
            b(i * 0.41, h / 2 + 0.19, j * 0.14, 0.07, h, 0.07, brass);
            b(i * 0.41, h + 0.16, j * 0.14, 0.18, 0.42, 0.19, linen);
          }
        } else model((i + z) % 3 ? 'herb' : 'flower', i * 0.4, 0.25, (i % 2) * 0.15, 1.02);
      }
      break;
    case 'pew':
    case 'bench':
      if (kind === 'pew') parent.rotation.y = Math.PI;
      for (const i of sides) {
        b(i * 1.15, 0.3, 0, 0.19, 0.6, 0.71, ink);
        b(i * 1.15, 0.86, -0.32, 0.12, 0.82, 0.14, ink);
        b(0, 0.96 + i * 0.13, -0.32, 2.84, 0.22, 0.11, wood);
        b(0, 0.6, i * 0.19, 2.86, 0.13, 0.36, honey);
      }
      if (kind === 'pew') b(0, 0.69, 0.04, 2.61, 0.09, 0.55, blue);
      else if (z === 4 || z === -3) bag(-0.68, 0.67, 0.05, teal);
      else if (z === -1) cup(-0.79, 0.67, 0.02);
      else if (z % 2 || id === 'station') paper(0.84, 0.67, 0);
      break;
    case 'timber':
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 6 - i; j++) {
          const u = (j - (5 - i) / 2) * 0.44,
            y = 0.22 + i * 0.39;
          b(u, y, 0, 0.41, 0.39, 0.9, oak);
          b(u, y, 0.46, 0.33, 0.31, 0.04, honey);
        }
      b(0, 1.24, 0, 2.8, 0.14, 0.99, id === 'ridge' ? 0xe2f4ff : wood);
      break;
    case 'plant':
      b(0, 0.26, 0, 0.55, 0.52, 0.55, wood);
      b(0, 0.52, 0, 0.69, 0.16, 0.69, honey);
      model('flower', 0, 0.5, 0, 1.46);
      break;
    case 'bed':
      model('bed', -0.04, 0, 0, 1.62);
      b(0.24, 1.22, 0, 0.12, 0.03, 0.52, brass);
      b(0.24, 1.22, 0, 0.43, 0.03, 0.11, brass);
      b(0.24, 1.24, 0, 0.25, 0.03, 0.25, linen);
      for (const i of sides) {
        b(-1.32, 0.8, i * 0.67, 0.14, 1.6, 0.14, oak);
        b(-1.32, 1.62, i * 0.67, 0.19, 0.12, 0.19, brass);
        b(0.98 + i * 0.11, 1.22, 0, 0.065, 0.032, 1.27, linen);
      }
      break;
    case 'wardrobe':
      b(0, 1.14, 0, 1.84, 2.28, 0.79, oak);
      for (const i of sides) {
        b(i * 0.43, 1.21, 0.4, 0.81, 1.92, 0.1, wood);
        b(i * 0.43, 1.43, 0.45, 0.63, 1.25, 0.04, honey);
        b(i * 0.14, 1.06, 0.52, 0.1, 0.11, 0.13, brass);
      }
      b(0, 2.31, 0, 2, 0.14, 0.94, honey);
      break;
    case 'tea':
      model('tea', 0, 0, 0, 1.24);
      for (const i of sides) model('chair', i * 0.34, 0, i, 1, -i);
      break;
    case 'workbench':
      table(2.86, 0.92);
      model('lantern', -0.83, 0.89, 0, 0.95);
      model('wick', 0.18, 0.89, 0, 0.8);
      bottle(0.92, 0.89, -0.18, teal);
      bottle(1.16, 0.89, 0.13, red);
      break;
    case 'desk':
      table(2.9, 1.22, 0.76);
      model('chair', -0.26, 0, -0.37, 1.14);
      b(0.94, 0.46, 0.76, 0.74, 0.8, 1.04, oak);
      for (let i = 0; i < 3; i++) {
        b(0.94, 0.19 + i * 0.22, 1.29, 0.68, 0.19, 0.1, wood);
        b(0.94, 0.19 + i * 0.22, 1.36, 0.16, 0.06, 0.06, brass);
      }
      candles(-1.02, 0.89, 0.84);
      paper(-0.26, 0.89, 0.54);
      paper(-0.09, 0.94, 0.77);
      pile(0.88, 0.89, 0.96, 3);
      b(0.56, 1, 0.39, 0.24, 0.22, 0.24, ink);
      box(0.66, 1.28, 0.39, 0.06, 0.56, 0.065, linen, -1, parent, 0, -0.43);
      if (id === 'vault') model('fabric', 0.2, 0, -1.2);
      else if (id === 'home') {
        // One letter for each year of waiting, including the one open on the stand.
        for (let i = 0; i < 4; i++) paper(-0.94 + (i % 2) * 0.04, 0.89 + i * 0.08, 0.41);
      }
      break;
    case 'bar':
    case 'counter':
      table(w - 0.05, 0.92);
      b(0, 0.36, 0, w - 0.21, 0.65, 0.74, oak);
      for (let i = 0; i < w; i++) b(i - w / 2 + 0.5, 0.37, 0.38, 0.83, 0.51, 0.08, wood);
      b(0, 0.13, 0.44, w - 0.12, 0.07, 0.06, brass);
      if (kind === 'bar') {
        b(-0.94, 0.91, 0, 1.73, 0.04, 0.8, red);
        for (const i of sides) {
          const u = -0.94 + i * 0.42;
          b(u, 1.04, 0, 0.69, 0.23, 0.53, 0xd4792e);
          b(u, 1.2, 0, 0.57, 0.11, 0.4, 0xf9b955);
          for (const j of [-1, 0, 1]) b(u + j * 0.17, 1.26, 0, 0.06, 0.035, 0.24, linen);
        }
        cup(0.4, 0.89, 0.1);
        cup(0.97, 0.89, -0.08);
        bottle(1.86, 0.89, 0, teal);
        bottle(2.18, 0.89, -0.16, red);
      } else if (id === 'stacks' && x>0) {
        for (const i of sides) bottle(i*.25,.89,0,i<0?teal:red);
        bag(-.91,.89,.04,wood);
        cup(.99,.89,0);
      } else {
        pile(0.52 - w / 2, 0.89, 0, 4);
        paper(-0.15, 0.89, 0.06);
        if (w > 3) {
          bag(1.75, 0.89, 0, teal);
          cup(0.69, 0.89, -0.13);
          pile(-1.18, 0.89, 0.1, 2);
        } else candles(0.9, 0.89, 0);
      }
      break;
    case 'hearth':
      b(0, 1.97, -0.83, 1.96, 3.94, 1.23, 0xe1b4a0, 4);
      b(0, 0.95, 0, 2.82, 1.9, 1.66, 0xffdfbd, 4);
      b(0, 0.94, 0.86, 1.92, 1.52, 0.12, 0x251925);
      b(0, 1.93, 0, 3, 0.22, 1.98, wood);
      b(0, 0.12, 0.92, 2.88, 0.24, 1.08, 0x90706a);
      for (let i = -2; i <= 2; i++) {
        b(i * 0.32, 0.35, 1.13, 0.29, 0.23, 0.66, oak);
        const h = [0.49, 0.78, 1.03, 0.62, 0.86][i + 2];
        b(i * 0.28, 0.46 + h / 2, 1.06, 0.29, h, 0.21, 0xff6916, -2);
        b(i * 0.28, 0.46 + h / 4, 1.2, 0.23, h / 2, 0.11, 0xffde61, -2);
      }
      candles(-1, 2.04, 0.51);
      break;
    case 'kegs':
      for (let j = (1 - w) / 2; j < w / 2; j++) {
        b(j, 0.55, 0, 0.91, 1.1, 0.82, wood);
        for (const y of [0.15, 0.93]) b(j, y, 0, 0.96, 0.12, 0.88, ink);
        b(j, 1.1, 0, 0.84, 0.06, 0.77, honey);
        b(j, 0.55, 0.48, 0.15, 0.14, 0.16, brass);
      }
      break;
    case 'dining':
    case 'reading':
      table(2.86, 1.24);
      b(0, 0.91, 0, 0.64, 0.035, 1.29, kind === 'dining' ? red : teal);
      for (const i of sides) {
        model('chair', i * 0.83, 0, i * 1.04, 1, -i);
        if (kind === 'dining') {
          model('chair', -i * 0.83, 0, i * 1.04, 1, -i);
          b(i * 0.84, 0.93, i * 0.2, 0.58, 0.08, 0.51, linen);
          b(i * 0.84, 1, i * 0.2, 0.39, 0.12, 0.3, i < 0 ? honey : 0xd57032);
          cup(i * 1.07, 0.89, -i * 0.32);
        } else {
          pile(i * 0.92, 0.89, -i * 0.29, i < 0 ? 2 : 4);
          paper(i * 0.76, 0.89, i * 0.28);
        }
      }
      if (id === 'stacks') {
        cup(-.49,.92,.21);
        b(.55,.94,.13,.42,.045,.41,linen);
        b(.55,1.045,.13,.34,.18,.26,honey);
        for (const i of sides) b(.55+i*.075,1.14,.13,.043,.025,.16,linen);
      }
      if (kind === 'dining' && x > 0) bottle(0, 0.93, 0, teal);
      else candles(0, 0.93, 0);
      break;
    case 'luggage':
      for (const i of sides) bag(i * 0.61, 0, 0, i < 0 ? wood : teal);
      bag(0.45, 0.64, 0, red);
      if (d > w) {
        b(0, 0.62, -0.56, 2.83, 1.24, 0.79, oak);
        b(0, 1.3, -0.56, 2.93, 0.13, 0.84, honey);
        bag(-0.62, 1.37, -0.54, blue);
      }
      break;
    case 'booth': {
      const side = Math.sign(z);
      parent.position.z -= side * 0.19;
      for (const i of sides) {
        const u = i * 1.6;
        b(u, 0.27, 0, 1.12, 0.54, 2.52, oak);
        b(i * 2.09, 0.89, 0, 0.22, 1.65, 2.53, wood);
        b(i * 2.09, 1.75, 0, 0.26, 0.09, 2.57, brass);
        for (const j of sides) {
          b(u, 0.6, j * 0.61, 1.03, 0.17, 1.19, teal);
          b(i * 1.89, 1.11, j * 0.61, 0.21, 0.89, 1.18, teal);
          b(i * 1.86, 1.53, j * 0.61, 0.26, 0.27, 0.76, linen);
        }
        for (const j of sides) b(u, 0.84, j * 1.24, 1.13, 0.15, 0.13, honey);
      }
      const service = x === -11 ? 'cup' : z < 0 ? 'tea' : 'meal';
      model(service, 0, 0, side * 0.68, 1.16);
      if (x === -11) paper(1.43, 0.69, -0.65);
      else if (z > 0) bag(-1.4, 0.7, 0.58, honey);
      else pile(-1.42, 0.69, 0.58, 2);
      break;
    }
    case 'controls':
      b(0, 0.53, 0, 4.85, 1.06, 1.72, ink);
      b(0, 1.07, 0, 4.9, 0.13, 1.77, wood);
      for (let j = -2; j <= 2; j++) {
        b(j * 0.89, 1.52, -0.18, 0.79, 0.77, 0.32, oak);
        b(j * 0.89, 1.52, 0, 0.6, 0.52, 0.06, linen);
        box(j * 0.89, 1.47, 0.06, 0.05, 0.32, 0.05, red, -1, parent, 0, j * 0.43);
        b(j * 0.89, 1.32, 0.42, 0.09, 0.39, 0.09, brass);
        b(j * 0.89, 1.57, 0.42, 0.26, 0.16, 0.18, j % 2 ? red : teal);
      }
      break;
    case 'cart':
      for (const i of sides) {
        b(i * 1.08, 0.14, 0, 0.28, 0.28, 0.65, ink);
        b(i * 1.23, 0.73, 0, 0.09, 1.17, 0.71, wood);
      }
      for (const y of [0.28, 0.87]) {
        b(0, y, 0, 2.68, 0.1, 0.77, honey);
        for (let i = -1; i <= 1; i++) pile(i * 0.74, y + 0.05, 0, y < 0.5 ? 3 : 2 + i);
      }
      break;
    case 'drying':
      table(span - 0.14, 0.89);
      for (const i of sides) b(i * 2.31, 1.54, -0.21, 0.1, 1.45, 0.13, oak);
      b(0, 2.14, -0.21, 4.7, 0.04, 0.04, brass);
      for (let i = -2; i <= 2; i++) {
        b(
          i * 0.81,
          1.72,
          -0.21,
          0.66,
          0.81,
          0.04,
          id.startsWith('room-reach3-') || id.startsWith('room-reach13-')
            ? bindings[i + 2]
            : i % 2
              ? linen
              : 0xfff2d9,
        );
        b(i * 0.81, 2.12, -0.18, 0.09, 0.18, 0.09, wood);
        if (i % 2) paper(i * 0.87, 0.89, 0.18);
      }
      break;
    case 'shelf':
    case 'bottles':
    case 'drawers':
    case 'mail': {
      const wall = z === -8;
      const rows = wall ? 6 : kind === 'shelf' || kind === 'bottles' ? 4 : 2;
      const step = kind === 'bottles' ? 0.71 : 0.59;
      const top = rows * step + 0.15;
      b(0, (top - 0.08) / 2, 0, span - 0.1, top - 0.08, 0.25, oak);
      for (const i of sides) b(i * (span / 2 - 0.1), (top - 0.08) / 2, 0, 0.15, top - 0.08, 0.91, wood);
      for (let j = 0; j <= rows; j++) {
        const y = j * step + 0.15;
        b(0, y - 0.05, 0, span, 0.1, 0.94, j === rows ? honey : wood);
        if (j === rows) break;
        for (let k = 0; k < span; k++) {
          const u = k - span / 2 + 0.5,
            n = 7 * k + 11 * j;
          if (kind === 'shelf') {
            for (let i = -2; i <= 2; i++) {
              const a = u + i * 0.167,
                h = 0.31 + ((n + i + 2) % 5) * 0.038;
              b(a, y + h / 2, 0, 0.154, h, 0.7, bindings[(n + i + 2) % 6]);
              if (i % 2) b(a, y + 0.1, 0, 0.158, 0.04, 0.72, brass);
            }
          } else if (kind === 'bottles') {
            for (let i = -1; i <= 1; i++)
              if ((n + i) % 5) bottle(u + i * 0.25, y, 0.28, bindings[(n + i + 1) % 6]);
          } else if (kind === 'mail' && n % 4 !== 0) {
            b(u - 0.44, y + 0.24, 0, 0.07, 0.5, 0.84, wood);
            const h = 0.15 + (n % 3) * 0.1;
            b(u, y + h / 2, 0.29, 0.62, h, 0.43, linen);
            b(u, y + h / 2, 0.29, 0.09, h + 0.025, 0.46, red);
          } else {
            b(u, y + 0.24, 0.27, 0.85, 0.44, 0.35, n % 3 ? wood : honey);
            b(u, y + 0.3, 0.46, 0.32, 0.13, 0.04, linen);
            b(u, y + 0.14, 0.48, 0.18, 0.07, 0.09, brass);
          }
        }
      }
      if (kind === 'shelf' && !wall) {
        for (const i of sides) {
          b(i * (span / 2 - 0.015), 1.76, 0, 0.06, 0.54, 0.6, brass);
          b((i * span) / 2, 1.76, 0, 0.09, 0.43, 0.5, teal);
          for (let j = 0; j < (x < 0 ? 1 : 2); j++)
            b((i * span) / 2, 1.76, j * 0.16 - (x < 0 ? 0 : 0.08), 0.11, 0.27, 0.05, linen);
        }
      }
      if (kind === 'drawers') {
        pile(-1.6, top, 0, 3);
        if (id === 'stacks') bag(0.93, top, 0, red);
        else candles(1.95, top, 0);
      }
      break;
    }
  }
}
