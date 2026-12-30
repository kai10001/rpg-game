import type { Group } from 'three';
import { decorate, facades, type Facade } from '../scenery';
import { propModel } from '../prop-model';
import type { Art } from '../prop-art';
import type { Box, Light } from './landmarks';
import { cell, height, maps, open, type MapId, type Structure } from './maps';
import { whaleTower } from './whale';
import { fronts, pine, clay } from './buildings';

const beam = 0x452935,
  wood = 0x975037,
  honey = 0xc58753,
  brass = 0xe8ad54,
  ivory = 0xffedc2,
  iron = 0x383548,
  sides = [-1, 1];

export function exterior(
  id: MapId,
  structure: Structure,
  box: Box,
  parent: Group,
  light: Light,
  override?: Facade,
  cured = false,
  roofGroup = parent,
  roofLight = light,
) {
  const [x, z, w, d, kind] = structure,
    key = id + ':' + x + ':' + z;
  const [name, standard, left, right] = fronts[key];
  const finish = override ?? standard;
  const style = typeof finish === 'string' ? finish : undefined;
  const roof = typeof finish === 'string' ? facades[finish][1] : finish;
  const region = maps[id].region,
    tower = kind === 'tower',
    snow = region === 'wind';
  const home = key === 'square:-6:-3',
    pub = key === 'square:6:-3',
    lodge = id === 'trail';
  const clock = tower && (id === 'square' || id === 'station');
  const h = clock ? 6.8 : tower ? 5.1 : home || pub ? 3.55 : style === 'garden' ? 2.77 : 3.05;
  // Recess the wall so the whole porch, including the stalls, fits on blocked tiles.
  const edge = Math.floor(d / 2) + 0.5,
    front = edge - 1.02,
    back = -edge + 0.12;
  const depth = front - back,
    mid = (back + front) / 2,
    half = w / 2;
  const floor = height(id, cell(x, z));
  parent.position.set(x, floor, z);
  roofGroup.position.copy(parent.position);
  if (id === 'reach4') return whaleTower(box, parent, light, roof, roofGroup);
  let group = parent;
  const b = (
    u: number,
    y: number,
    v: number,
    width: number,
    high: number,
    deep: number,
    c: number,
    mat = -1,
    tilt = 0,
    roll = 0,
  ) => box(u, y, v, width, high, deep, c, mat, group, tilt, roll);
  const item = (art: Art, u: number, y: number, v: number, scale = 1) =>
    propModel(art, name, (a, h, c, width, high, deep, color, roll, tilt) =>
      b(
        u + a * scale,
        y + h * scale,
        v + c * scale,
        width * scale,
        high * scale,
        deep * scale,
        color,
        -1,
        tilt,
        roll,
      ),
    );
  const plaster =
    region === 'rail'
      ? 0xd7845d
      : region === 'tide'
        ? 0x9cc9c6
        : snow
          ? 0xc5d5e5
          : tower
            ? 0xb2abbc
            : 0xffddaa;
  const pane = lodge ? 0x567470 : region === 'tide' ? 0x84e5dd : region === 'eclipse' ? 0xc7acff : 0xffc771;
  b(0, h / 2, mid, w, h, depth, lodge ? 0xffce97 : plaster, lodge ? 3 : 4);
  b(0, 0.1, front + 0.44, w + 0.17, 0.2, 1.1, honey);
  for (const t of [0.29, 0.65, h - 0.25, h])
    b(0, t, mid, w + 0.15, 0.14, depth + 0.17, t === 0.29 ? iron : beam);
  for (const side of sides) {
    b(side * (half - 0.08), h / 2, mid, 0.21, h, depth + 0.2, beam);
    b(side * 0.57, 1.28, front + 0.1, 0.14, 2.22, 0.18, beam);
    b(side * (half - 0.36), h - 0.55, front + 0.13, 0.13, 0.95, 0.14, wood, -1, 0, -side * 0.74);
    for (const flank of [true, false]) {
      const u = side * (flank ? half + 0.04 : w * 0.31),
        v = flank ? mid : front + 0.08;
      const unlit = lodge || (key === 'square:10:5' && !flank && side === 1 && !cured);
      const span = !flank && w === 3 ? 0.61 : 0.87;
      b(u, 1.68, v, flank ? 0.1 : span, 1.19, flank ? span : 0.1, beam);
      for (const i of sides)
        for (const j of sides)
          b(
            u + (flank ? side * 0.06 : i * span * 0.21),
            1.68 + j * 0.25,
            v + (flank ? i * span * 0.21 : 0.07),
            flank ? 0.065 : span * 0.33,
            0.41,
            flank ? span * 0.33 : 0.065,
            unlit ? 0x446477 : pane,
            unlit ? -1 : -2,
          );
      b(u, 1.06, v, flank ? 0.24 : span + 0.17, 0.13, flank ? span + 0.17 : 0.28, wood);
      if (!unlit) light(u, 1.62, v + 0.15, 2.24, region === 'tide' ? 0x389aab : 0xff872f);
    }
  }
  b(0, 1.21, front + 0.1, 1.04, 2.02, 0.15, wood);
  for (let i = -2; i <= 2; i++) b(i * 0.19, 1.15, front + 0.19, 0.17, 1.86, 0.055, i % 2 ? roof : beam);
  for (const y of [0.49, 1.78, 2.24]) b(0, y, front + 0.23, y > 2 ? 1.39 : 1, 0.12, 0.12, wood);
  b(0.32, 1, front + 0.31, 0.1, 0.1, 0.1, brass, -2);
  if (style !== 'inn' && style !== 'station') {
    b(0, 2.38, front + 0.36, 1.67, 0.15, 0.93, roof, 8, 0.23);
    b(0, 2.27, front + 0.8, 1.75, 0.09, 0.09, honey);
  }

  group = roofGroup;
  // Overlapping shingle courses and a timber ridge.
  const run = depth / 2 + 0.31,
    rise = (snow ? 1.16 : lodge ? 0.74 : 0.91) * run,
    peak = h + rise;
  for (let j = 0; j < 10; j++)
    b(0, h + ((j + 0.5) * rise) / 10, mid, w, rise / 10 + 0.01, depth * (1 - j / 10), wood);
  for (const side of sides) {
    for (let r = 0; r < 6; r++) {
      const p = (r + 0.5) / 6;
      b(
        0,
        peak + 0.06 - p * rise,
        mid + side * p * run,
        w + 0.55,
        0.17,
        Math.hypot(run, rise) / 5.4,
        snow && r < 2 ? 0xe0f3ff : roof,
        8,
        side * Math.atan2(rise, run),
      );
    }
    b(0, h, mid + side * run, w + 0.62, 0.15, 0.16, beam);
    for (const j of sides)
      b(
        j * (half + 0.21),
        h + rise / 2,
        mid + (side * run) / 2,
        0.14,
        0.22,
        Math.hypot(run, rise) + 0.11,
        snow ? 0xe3f5ff : wood,
        -1,
        side * Math.atan2(rise, run),
      );
  }
  b(0, peak + 0.19, mid, w + 0.71, 0.18, 0.28, snow ? ivory : honey);
  if (style)
    decorate(style, w, depth, h, (a, y, c, width, high, deep, color, lit, roll) =>
      box(a, y, mid + c, width, high, deep, color, lit ? -2 : -1, y >= h ? roofGroup : parent, 0, roll),
    );
  if (!tower && style !== 'forge' && style !== 'mill' && style !== 'garden') {
    const u = -w * 0.29;
    b(u, peak - 0.14, mid - 0.32, 0.54, 1.93, 0.57, lodge ? 0xaba9a3 : 0xe6a189, 4);
    b(u, peak + 0.81, mid - 0.32, 0.72, 0.19, 0.73, beam);
    b(u, peak + 0.92, mid - 0.32, 0.49, 0.08, 0.48, iron);
  }
  if ((home || pub || (id === 'quay' && !tower)) && !override) {
    const u = pub ? 0.65 : 0;
    b(u, h + 0.59, front - 0.42, 1.52, 1.23, 1.17, wood);
    for (let j = 0; j < 5; j++) b(u, h + 1.24 + j * 0.14, front - 0.42, 1.5 - j * 0.3, 0.15, 1.14, wood);
    for (const i of sides) {
      b(u + i * 0.44, h + 1.52, front - 0.38, 0.22, 1.37, 1.55, roof, 8, 0, i * 0.79);
      b(u + i * 0.44, h + 1.52, front + 0.41, 0.22, 1.37, 0.12, honey, -1, 0, i * 0.79);
      b(u + i * 0.19, h + 0.72, front + 0.23, 0.28, 0.63, 0.12, pane, -2);
    }
    b(u, h + 0.28, front + 0.26, 1.14, 0.12, 0.24, beam);
    roofLight(u, h + 0.65, front + 0.39, 2.3, 0xff982e);
  }
  group = parent;
  if (tower) {
    const v = front + 0.18,
      cy = h - 1.5;
    b(0, cy - 1.21, mid, w + 0.28, 0.24, depth + 0.43, beam);
    if (clock || id === 'dial') {
      for (let j = 0; j < 16; j++) {
        const a = (j * Math.PI) / 8;
        b(Math.sin(a) * 0.98, cy + Math.cos(a) * 0.98, v, 0.41, 0.12, 0.13, brass, -1, 0, -a);
      }
      if (clock) {
        for (let j = 0; j < 12; j++) {
          const a = (j * Math.PI) / 6;
          b(Math.sin(a) * 0.81, cy + Math.cos(a) * 0.81, v, 0.07, 0.19, 0.1, ivory, -2, 0, -a);
        }
        if (id === 'station') {
          // One minute behind the 3:00 clock on the ticket office.
          b(0.24, cy, v, 0.51, 0.085, 0.09, brass, -2);
          b(-0.036, cy + 0.334, v + 0.08, 0.074, 0.68, 0.09, ivory, -2, 0, Math.PI / 30);
        } else {
          b(0, cy + 0.35, v, 0.075, 0.72, 0.09, brass, -2);
          b(0.22, cy + 0.18, v + 0.06, 0.075, 0.57, 0.09, brass, -2, 0, -0.87);
        }
      } else {
        b(0, cy, v, 0.82, 0.82, 0.15, pane, -2, 0, Math.PI / 4);
        b(0, cy, v + 0.12, 0.58, 0.58, 0.12, iron, -1, 0, Math.PI / 4);
        light(0, cy, v + 0.31, 2.5, 0xac6cfa);
      }
    } else {
      for (const i of [-1, 0, 1]) {
        b(i * 0.65, cy, v, 0.59, 1.4, 0.15, beam);
        b(i * 0.65, cy, v + 0.1, 0.46, 1.13, 0.08, pane, -2);
        b(i * 0.65, cy, v + 0.17, 0.48, 0.08, 0.09, wood);
      }
      light(0, cy, v + 0.24, 3.15, region === 'tide' ? 0x41cddb : 0xff912e);
    }
    for (const side of sides) {
      b(side * (half + 0.04), cy, mid, 0.11, 1.6, 0.8, beam);
      b(side * (half + 0.1), cy, mid, 0.08, 1.35, 0.55, pane, -2);
    }
  }

  const offset = w * 0.325,
    porch = front + 0.59;
  const planter = (u: number, v: number, size: number) => {
    b(u, 0.36, v, size, 0.37, 0.61, wood);
    b(u, 0.53, v, size + 0.05, 0.09, 0.68, honey);
    for (const i of [-1, 0, 1]) item(i === 0 ? 'herb' : 'flower', u + i * size * 0.3, 0.52, v, 0.63);
  };
  if (home && !override) {
    for (const side of sides) {
      const u = side * 1.06;
      b(u, 2.82, front + 0.38, 0.09, 0.93, 0.08, beam);
      b(u, 2.26, front + 0.38, 0.31, 0.47, 0.3, 0xffdc80, -2);
      for (const y of [2, 2.51]) b(u, y, front + 0.38, 0.43, 0.09, 0.42, brass);
      light(u, 2.26, front + 0.54, 1.63, 0xff9e31);
    }
    b(0, 2.93, front + 0.13, 0.56, 0.56, 0.11, brass, -1, 0, Math.PI / 4);
    b(0, 2.93, front + 0.22, 0.34, 0.34, 0.09, ivory, -2, 0, Math.PI / 4);
    for (let i = 0; i < 3; i++) {
      const u = 1.52 + i * 0.2;
      b(u, h - 0.35, front + 0.3, 0.03, 0.58, 0.035, beam);
      b(u, h - 0.65 - i * 0.06, front + 0.3, 0.09, 0.43 + i * 0.12, 0.1, i === 1 ? brass : ivory);
    }
    item('lantern', -offset, 0.2, porch, 0.9);
    planter(offset, porch, 1.34);
  } else if (pub && !override) {
    item('loaf', -1.44, 0.2, porch, 1.04);
    b(1.49, 0.55, porch, 1.37, 0.7, 0.74, wood);
    for (const i of [-1, 0, 1]) {
      b(1.49 + i * 0.43, 0.93, porch, 0.41, 0.12, 0.74, honey);
      for (const j of [-1, 0, 1])
        b(1.49 + i * 0.43, 1.06, porch + j * 0.21, 0.29, 0.22, 0.19, [0xd45342, 0xf7aa37, 0x8ab351][i + 1]);
    }
    b(0, 2.85, front + 0.17, 1.56, 0.54, 0.15, beam);
    for (const i of [-1, 0, 1]) b(i * 0.32, 2.85, front + 0.29, 0.21, 0.31, 0.08, brass, -1, 0, -0.34);
  } else if (style === 'garden') {
    for (const i of sides) planter(i * offset, porch, w * 0.27);
  } else {
    const scale = w === 3 ? 0.61 : 0.89;
    item(left, -offset, 0.2, porch, scale);
    item(right, offset, 0.2, porch, scale);
  }

  if (lodge) {
    for (const i of sides) {
      b(i * 1.25, 1.66, front + 0.21, 1.05, 0.14, 0.13, honey, -1, 0, i * 0.29);
      for (let j = 0; j < 6; j++) {
        const v = mid - 0.52 + (j % 3) * 0.51,
          y = 0.25 + Math.floor(j / 3) * 0.44;
        b(i * half, y, v, 0.8, 0.42, 0.42, wood);
        b(i * (half + 0.41), y, v, 0.06, 0.31, 0.32, honey);
      }
    }
    for (let j = 0; j < 7; j++) {
      const u = 1.4 + 0.17 * Math.sin(j);
      b(u, h - j * 0.19, front + 0.3, 0.31, 0.35, 0.19, j % 2 ? pine : 0x548348);
    }

  }
  if (key === 'square:-6:7' || key === 'quay:7:-6' || key === 'reach5:10:4') {
    // A sailmaker's rack and a net hung up to mend.
    for (const i of sides) b(i * 1.19, h - 0.14, front + 0.37, 0.16, 0.18, 0.84, wood);
    for (let i = -5; i <= 5; i++) {
      const y = h - 0.17 - 0.28 * Math.cos(i * 0.29);
      b(i * 0.24, y, front + 0.73, 0.26, 0.05, 0.06, brass);
      b(i * 0.24, y - 0.26, front + 0.73, 0.03, 0.48, 0.04, ivory);
      if (i % 2) b(i * 0.24, y - 0.49, front + 0.73, 0.16, 0.2, 0.13, i < 0 ? clay : ivory);
      for (let j = 1; j <= 3; j++) b(i * 0.24, y - j * 0.12, front + 0.73, 0.26, 0.025, 0.03, honey);
    }
  }
  if (snow || key === 'reach3:-10:-5' || key === 'reach27:-10:-5') {
    group = roofGroup;
    b(half - 0.25, peak + 0.49, mid, 0.1, 1.54, 0.1, beam);
    for (let j = 0; j < 4; j++)
      b(
        half - 0.11 + j * 0.23,
        peak + 0.91 + 0.065 * Math.sin(j * 2),
        mid,
        0.24,
        0.45 - j * 0.05,
        0.08,
        id === 'reach17' || !snow ? ivory : clay,
      );
  }

  group = parent;
  // Garden edges occupy the margins of the lot. Keep the path flat and off water or ramps.
  const garden = home || lodge || style === 'garden' || style === 'mill';
  for (const side of sides) {
    for (let j = 0; j < 5; j++) {
      const u = side * (half + 0.07 + 0.06 * Math.sin(j * 7)),
        v = front + 0.21 - j * 0.37;
      if (garden) {
        b(u, 0.29, v, 0.41, 0.39 + 0.16 * Math.cos(j), 0.56, j % 2 ? 0x376650 : 0x53844a);
        if (j % 2 === 0) item('flower', u, 0.39, v, 0.65);
      } else if (snow) b(u, 0.16, v, 0.51, 0.28 + 0.12 * Math.cos(j), 0.6, 0xe4f3ff);
      else if (region === 'tide') {
        b(u, 0.35, v, 0.18, 0.76, 0.18, wood);
        b(u, 0.67, v, 0.22, 0.12, 0.22, ivory);
        b(u, 0.51, v, 0.08, 0.07, 0.39, honey);
      }
    }
  }
  if (key === 'ridge:-7:-8' || key === 'square:6:-9') {
    for (let j = -2; j <= 2; j++) {
      b(j, 0.44, edge + 1, 0.13, 0.89, 0.13, beam);
      b(j, 0.93, edge + 1, 0.18, 0.09, 0.19, snow ? ivory : honey);
    }
    for (const y of [0.36, 0.76]) b(0, y, edge + 1, 4.17, 0.1, 0.09, honey);
  }
  for (let i = 0; i < 3; i++) {
    const p = cell(x, z + Math.ceil(edge) + i);
    if (!open(id, p) || height(id, p) !== floor || (id === 'square' && i>0)) break;
    for (const side of sides) {
      const u = side * 0.34 + Math.sin(i * 5) * 0.09;
      box(
        x + u,
        floor + (snow ? 0.115 : 0.027),
        p.z,
        0.64,
        0.05,
        0.83,
        region === 'tide' ? 0xefceb4 : snow ? 0x98a9bf : 0xffdfb8,
        region === 'tide' ? 3 : snow ? -1 : 0,
      );
      if (snow)
        for (let j = 0; j < 2; j++)
          box(
            x + u * 0.6,
            floor + 0.15,
            p.z + side * 0.18 + j * 0.15,
            0.16,
            0.015,
            j ? 0.09 : 0.16,
            0x5c6875,
          );
      if (garden)
        for (let j = 0; j < 3; j++) {
          const a = x + side * (0.97 + j * 0.19),
            v = p.z + Math.cos(j * 7 + i) * 0.32;
          box(a, floor + 0.055, v, 0.18, 0.11, 0.18, 0x528159);
          box(a, floor + 0.13, v, 0.12, 0.1, 0.11, j === 1 ? ivory : 0xe18c68);
        }
    }
  }
  return Math.max(peak + 1.2, style ? h + 3.9 : 0);
}

// Dinghies lie along the canal, outside the walkable bank and clear of the bridge.
export function mooring(x: number, z: number, level: number, side: number, b: Box, oar = true) {
  const bank = x + side * 1.16;
  for (const i of sides) {
    b(bank, level + 0.11, z + i * 1.33, 0.21, 1.23, 0.21, beam);
    b(bank, level + 0.56, z + i * 1.33, 0.24, 0.12, 0.24, honey);
    b(x + side * 0.82, level + 0.33, z + i * 1.33, 0.73, 0.052, 0.05, ivory);
    b(x + i * 0.52, level + 0.18, z, 0.11, 0.53, 3, wood);
    b(x + i * 0.52, level + 0.46, z, 0.14, 0.07, 3.07, honey);
    b(x, level + 0.22, z + i * 1.44, 1.03, 0.5, 0.12, wood);
    b(x, level + 0.33, z + i * 0.76, 1.04, 0.13, 0.39, honey);
    for (let j = 0; j < 3; j++) {
      const length = 0.98 - j * 0.29;
      b(x, level + 0.23 + j * 0.06, z + i * (1.56 + j * 0.15), length, 0.46, 0.16, wood);
    }
  }
  b(x, level + 0.06, z, 1, 0.19, 2.82, beam);
  if (!oar) return;
  b(x - 0.22, level + 0.44, z, 0.09, 0.1, 2.23, ivory);
  b(x - 0.22, level + 0.44, z - 1.12, 0.22, 0.1, 0.47, honey);
  b(x + 0.21, level + 0.62, z + 0.77, 0.28, 0.44, 0.29, 0xffc67a, -2);
  b(x + 0.21, level + 0.88, z + 0.77, 0.36, 0.1, 0.36, iron);
}
