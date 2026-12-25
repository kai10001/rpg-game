import type { Art } from './prop-art';
import { furniture } from './scenery';

type Part = (
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: number,
  roll: number,
  tilt: number,
) => void;
const oak = 0x603932,
  cedar = 0x975c3d,
  brass = 0xca9148,
  iron = 0x393440,
  slate = 0x666379,
  stone = 0x9d9290,
  silver = 0xb2bec4,
  linen = 0xe8d3a9,
  ink = 0x443044,
  wine = 0x973b3a,
  moss = 0x476442,
  leaf = 0x789853,
  teal = 0x427b82,
  ice = 0x87c9ce;
const sides = [-1, 1];
export function propModel(art: Art, name: string, part: Part) {
  const lean = name.includes('歪燈') ? -0.24 : 0;
  let top = 0,
    radius = 0;
  const b = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    roll = 0,
    tilt = 0,
  ) => {
    if (lean && y > 0.26) {
      const dx = x * Math.cos(lean) - (y - 0.26) * Math.sin(lean);
      y = 0.26 + x * Math.sin(lean) + (y - 0.26) * Math.cos(lean);
      x = dx;
      roll += lean;
    }
    part(x, y, z, w, h, d, color, roll, tilt);
    const span = Math.abs(Math.cos(roll)) * h + Math.abs(Math.sin(roll)) * w;
    top = Math.max(top, y + (Math.abs(Math.cos(tilt)) * span + Math.abs(Math.sin(tilt)) * d) / 2);
    radius = Math.max(
      radius,
      Math.abs(x) + (Math.abs(Math.cos(roll)) * w + Math.abs(Math.sin(roll)) * h) / 2,
      Math.abs(z) + (Math.abs(Math.sin(tilt)) * span + Math.abs(Math.cos(tilt)) * d) / 2,
    );
  };
  const post = (x = 0, h = 1.2, z = 0) => {
    b(x, 0.09, z, 0.34, 0.18, 0.38, slate);
    b(x, h / 2, z, 0.13, h, 0.14, oak);
    b(x, h - 0.09, z, 0.16, 0.055, 0.17, brass);
  };
  const stand = (w = 1.1, h = 0.62) => {
    for (const i of sides) {
      b(i * w * 0.36, h / 2, 0, 0.12, h, 0.41, oak);
      b(i * w * 0.36, 0.07, 0, 0.2, 0.14, 0.68, cedar);
    }
    b(0, h - 0.07, 0, w, 0.14, 0.68, cedar);
    b(0, h - 0.13, 0.34, w, 0.04, 0.035, brass);
  };
  const base = (w = 1) => {
    b(0, 0.1, 0, w, 0.2, w * 0.72, slate);
    b(0, 0.22, 0, w * 0.88, 0.08, w * 0.63, stone);
  };
  const hoop = (r: number, y: number, c: number, broken = false) => {
    for (let i = 0; i < 12; i++) {
      if (broken && i % 6 === 0) continue;
      const a = (i * Math.PI) / 6;
      b(-Math.sin(a) * r, y + Math.cos(a) * r, 0, r * 0.56, 0.075, 0.1, c, a);
    }
  };
  const vessel = (x: number, y: number, r: number, c: number, fill: number) => {
    b(x, y + 0.06, 0, r * 1.3, 0.12, r * 1.3, c);
    b(x, y + 0.18, 0, r * 1.8, 0.18, r * 1.8, c);
    b(x, y + 0.28, 0, r * 2, 0.06, r * 2, c);
    b(x, y + 0.315, 0, r * 1.65, 0.025, r * 1.65, fill);
  };
  const bell = (x: number, y: number, c: number) => {
    b(x, y, 0, 0.23, 0.25, 0.22, c);
    b(x, y - 0.13, 0, 0.33, 0.07, 0.31, brass);
    b(x, y - 0.216, 0, 0.066, 0.105, 0.066, iron);
  };
  const herb = (x: number, y: number, flower: boolean) => {
    for (const i of [-1, 0, 1]) {
      b(x + i * 0.13, y + 0.21, i * 0.08, 0.09, 0.47, 0.105, moss, -i * 0.56);
      b(x + i * 0.21, y + 0.36, i * 0.08, 0.16, 0.25, 0.14, leaf, -i * 0.6);
    }
    for (const i of sides) b(x + i * 0.08, y + 0.54, 0, 0.19, 0.18, 0.19, flower ? 0xcf7080 : ice, i * 0.47);
    b(x, y + 0.58, 0.09, 0.1, 0.12, 0.09, flower ? brass : linen);
  };
  switch (art) {
    case 'table':
    case 'chair':
    case 'tea':
    case 'stools':
      furniture(art, (x, y, z, w, h, d, c, _, roll) => b(x, y, z, w, h, d, c, roll));
      if (/失物|招領/.test(name)) b(-0.38, 0.99, 0, 0.32, 0.27, 0.28, teal);
      break;
    case 'chat':
      for (const i of sides) {
        b(i * 0.44, 0.2, 0, 0.11, 0.4, 0.33, oak);
        b(i * 0.44, 0.42, 0, 0.44, 0.12, 0.5, cedar);
        b(i * 0.44, 0.51, 0, 0.39, 0.07, 0.45, i < 0 ? wine : teal);
      }
      break;
    case 'letter':
    case 'book':
    case 'ticket':
    case 'library':
    case 'paper':
    case 'map':
      stand();
      b(0, 0.8, 0, 0.94, 0.09, 0.66, oak, 0, 0.52);
      b(0, 0.675, 0.295, 0.96, 0.09, 0.08, brass);
      if (art === 'book') {
        for (const i of sides) {
          b(0.206 * i, 0.88, 0.04, 0.408, 0.105, 0.55, linen, i * 0.09, 0.52);
          for (let j = 0; j < 3; j++)
            b(0.205 * i, 0.995 - j * 0.05, -0.058 + j * 0.087, 0.255, 0.012, 0.025, ink, 0, 0.52);
        }
        if (name.includes('食譜')) {
          for (const i of sides) b(i * 0.458, 0.723, 0.173, 0.075, 0.114, 0.142, leaf);
        }
        b(0, 0.948, 0.118, 0.045, 0.015, 0.61, wine, 0, 0.52);
      } else {
        const card = art === 'ticket' || art === 'library';
        b(0, 0.879, 0.04, card ? 0.61 : 0.76, 0.05, card ? 0.35 : 0.53, linen, 0, 0.52);
        if (art === 'letter') {
          for (const i of sides) b(i * 0.163, 0.94, -0.027, 0.362, 0.018, 0.024, cedar, i * 0.4, 0.52);
          b(0, 0.919, 0.062, 0.13, 0.043, 0.13, wine, 0.54, 0.52);
        } else if (art === 'map') {
          for (const i of [-1, 0, 1]) b(i * 0.16, 0.915, 0.06, 0.205, 0.016, 0.055, teal, i * 0.41, 0.52);
          b(0.23, 0.936, 0.049, 0.085, 0.04, 0.085, wine, 0, 0.52);
        } else {
          if (!name.includes('無字'))
            for (let j = 0; j < 3; j++)
              b(-0.075, 0.958 - j * 0.041, -0.022 + j * 0.071, 0.32 - j * 0.037, 0.013, 0.022, ink, 0, 0.52);
          b(0.207, 0.91, 0.08, 0.08, 0.024, card ? 0.33 : 0.13, art === 'library' ? teal : wine, 0, 0.52);
        }
      }
      break;
    case 'sign':
    case 'board':
      post(0, 1.35);
      for (const i of [-1, 0, 1]) b(0, 1 + i * 0.21, 0.1, 1.27, 0.2, 0.13, i ? cedar : oak);
      if (art === 'board') {
        b(0, 1, 0.18, 0.85, 0.55, 0.03, linen);
        for (let j = 0; j < 4; j++) b(-0.06, 1.16 - j * 0.11, 0.205, 0.54, 0.026, 0.016, oak);
        b(0.3, 0.84, 0.215, 0.09, 0.09, 0.023, wine);
      } else for (const i of sides) b(0.14, 1 + i * 0.08, 0.19, 0.39, 0.067, 0.03, linen, -i * 0.44);
      break;
    case 'boat':
      b(0, 0.14, 0, 0.75, 0.18, 0.41, stone);
      for (const i of sides) {
        b(i * 0.435, 0.304, 0, 0.44, 0.14, 0.38, linen, i * 0.56);
        b(0, 0.34, i * 0.19, 0.88, 0.21, 0.05, linen, 0, i * 0.34);
        b(i * 0.098, 0.453, 0, 0.083, 0.435, 0.11, 0xffebbc, i * 0.56);
      }
      break;
    case 'chime':
    case 'bell':
    case 'harness':
    case 'music':
      for (const i of sides) post(i * 0.48, 1.5);
      b(0, 1.49, 0, 1.32, 0.13, 0.24, cedar);
      b(0, 1.58, 0, 1.42, 0.07, 0.36, iron);
      if (art === 'chime' || art === 'music') {
        for (let i = -2; i <= 2; i++) {
          const h = 0.39 + (i + 2) * 0.096;
          b(i * 0.18, 1.31, 0, 0.028, 0.27, 0.028, oak);
          b(i * 0.18, 1.19 - h / 2, 0, 0.098, h, 0.11, art === 'music' ? brass : silver);
        }
      } else {
        b(0, 1.25, 0, 0.045, 0.43, 0.045, art === 'harness' ? wine : oak);
        bell(0, 0.98, brass);
        b(0, 0.59, 0, 0.081, 0.34, 0.05, wine);
      }
      break;
    case 'herb':
    case 'flower':
    case 'field':
      if (art === 'field') {
        b(0, 0.08, 0, 1.4, 0.16, 0.66, oak);
        for (let i = -1; i <= 1; i++) herb(i * 0.41, 0.16, false);
      } else herb(0, 0.04, art === 'flower');
      break;
    case 'wick':
    case 'lantern':
    case 'candles':
      base(0.74);
      if (art === 'lantern') {
        b(0, 0.31, 0, 0.52, 0.11, 0.52, iron);
        b(0, 0.65, 0, 0.38, 0.59, 0.38, name.includes('沒點') ? slate : 0xe3a656);
        for (const i of sides) for (const j of sides) b(i * 0.21, 0.65, j * 0.21, 0.064, 0.61, 0.064, oak);
        b(0, 0.97, 0, 0.58, 0.11, 0.58, iron);
        b(0, 1.07, 0, 0.34, 0.12, 0.34, brass);
        hoop(0.129, 1.22, iron);
      } else {
        const dye = name.includes('紅') ? wine : name.includes('藍') ? teal : linen;
        for (const i of art === 'wick' ? [0] : [-1, 0, 1]) {
          const h = 0.53 - i * 0.13;
          b(i * 0.19, 0.26 + h / 2, 0, 0.155, h, 0.155, dye);
          b(i * 0.19, 0.31 + h, 0, 0.035, 0.1, 0.035, ink);
        }
        b(0, 0.31, 0, 0.59, 0.09, 0.42, brass);
      }
      break;
    case 'fire':
      for (let i = 0; i < 8; i++)
        b(
          0.53 * Math.sin((i * Math.PI) / 4),
          0.12,
          0.53 * Math.cos((i * Math.PI) / 4),
          0.27,
          0.22,
          0.27,
          slate,
        );
      for (const i of sides) {
        b(i * 0.16, 0.32, 0, 0.16, 0.77, 0.14, oak, i * 0.57);
        b(i * 0.11, 0.5, 0, 0.19, 0.53, 0.28, 0xd05722, i * 0.28);
      }
      b(0, 0.66, 0, 0.145, 0.72, 0.14, 0xffb743, -0.19);
      break;
    case 'meal':
    case 'loaf':
      stand(1.34);
      b(0, 0.638, 0, 1.23, 0.034, 0.6, wine);
      for (const i of sides) {
        if (art === 'meal') {
          vessel(i * 0.31, 0.65, 0.23, linen, cedar);
          b(i * 0.31, 0.99, 0, 0.18, 0.075, 0.19, leaf);
        } else
          for (let j = 0; j < 3; j++) {
            const x = i * (0.095 + j * 0.19);
            b(x, 0.77, 0, 0.166, 0.24, 0.42, 0xb56d32);
            b(x, 0.92, 0, 0.166, 0.11, 0.29, 0xe1a34f);
          }
      }
      break;
    case 'gauge':
    case 'water':
    case 'ice':
    case 'trough':
      for (let i = -2; i <= 2; i++)
        b(
          i * 0.25,
          0.1 + 0.025 * (i % 2),
          0,
          0.252,
          0.14,
          0.68 - Math.abs(i) * 0.081,
          art === 'ice' ? ice : teal,
        );
      if (art === 'gauge') {
        b(0, 0.74, 0, 0.23, 1.48, 0.19, linen);
        for (let i = 0; i < 10; i++)
          b(-0.024, 0.34 + i * 0.11, 0.103, i % 3 ? 0.08 : 0.18, 0.035, 0.02, i % 3 ? ink : wine);
      } else if (art === 'trough') {
        for (const i of sides) b(0, 0.18, i * 0.38, 1.37, 0.36, 0.13, stone);
        b(0, 0.33, 0, 0.11, 0.42, 0.73, iron);
      } else if (art === 'ice') {
        for (const i of sides) b(i * 0.31, 0.23, i * 0.09, 0.42, 0.18, 0.38, 0xcee2e4, i * 0.13);
      } else for (const i of sides) b(i * 0.25, 0.18, 0, 0.24, 0.025, 0.057, ice);
      break;
    case 'ladder':
    case 'doorframe':
    case 'door':
      for (const i of sides) b(i * 0.42, 0.95, 0, 0.13, 1.9, 0.16, art === 'ladder' ? moss : oak);
      if (art === 'ladder') for (let i = 0; i < 7; i++) b(0, 0.18 + i * 0.255, 0, 0.86, 0.09, 0.13, cedar);
      else {
        b(0, 1.87, 0, 1.17, 0.17, 0.28, oak);
        if (art === 'door') b(0, 0.91, 0, 0.76, 1.78, 0.12, cedar);
        for (let i = 0; i < 5; i++) b(0.41, 0.72 + i * 0.17, 0.09, 0.12, 0.026, 0.025, linen);
      }
      break;

    case 'house':
    case 'millHouse': {
      const hut = art === 'millHouse' || name.includes('工棚');
      const w = hut ? 1.78 : 1.07,
        h = hut ? 1.44 : 0.74,
        d = hut ? 1.22 : 0.77;
      b(0, h / 2, 0, w, h, d, cedar);
      for (let j = 1; j < 6; j++) {
        b(0, (j * h) / 6, 0, w + 0.02, 0.027, d + 0.02, oak);
      }
      if (art === 'millHouse') {
        b(0.49, h + 0.18, -0.29, 0.28, 0.88, 0.32, slate);
        b(0.49, h + 0.64, -0.29, 0.36, 0.099, 0.39, stone);
      }
      for (const i of sides) {
        b(i * w * 0.47, h / 2, d / 2, 0.094, h, 0.12, oak);
        b(i * w * 0.264, h + w * 0.128, 0, w * 0.67, 0.13, d + 0.34, hut ? slate : wine, -i * 0.51);
      }
      b(0, h + w * 0.29, 0, 0.13, 0.14, d + 0.39, oak);
      if (!name.includes('工棚')) b(0, h * 0.38, d / 2 + 0.025, w * 0.44, h * 0.76, 0.08, iron);
      else for (let i = -2; i <= 2; i++) b(i * 0.293, h / 2, d / 2 + 0.04, 0.056, h, 0.087, oak);
      if (hut && !name.includes('工棚')) {
        for (const i of sides) {
          b(i * 0.61, 0.83, 0.651, 0.296, 0.414, 0.073, iron);
          b(i * 0.61, 0.83, 0.69, 0.221, 0.326, 0.035, brass);
          b(i * 0.61, 0.83, 0.72, 0.035, 0.35, 0.036, oak);
        }
      }
      if (!hut) b(0, h * 0.87, d / 2 + 0.054, 0.29, 0.087, 0.075, linen);
      break;
    }
    case 'wall':
    case 'stone':
      base(1.32);
      b(0, 0.87, 0, 1.05, 1.24, 0.34, slate);
      b(0, 1.5, 0, 1.22, 0.15, 0.51, stone);
      if (art === 'wall') {
        for (const i of sides) {
          b(i * 0.26, 0.872, 0.18, 0.483, 1.1, 0.06, teal);
          b(i * 0.243, 0.73, 0.23, 0.48, 0.18, 0.055, stone, -i * 0.6);
        }
        b(-0.22, 1.15, 0.23, 0.24, 0.24, 0.065, brass, 0.78);
        for (let i = 0; i < 4; i++)
          b((i % 2) * 0.055, 0.443 + i * 0.289, 0.23, 0.052, 0.35, 0.045, iron, i % 2 ? 0.335 : -0.335);
      } else {
        b(0, 1.12, 0.188, 0.32, 0.32, 0.07, brass, 0.785);
        b(0, 1.12, 0.224, 0.195, 0.195, 0.055, teal, 0.785);
        for (let i = 0; i < 3; i++) b(0, 0.52 + i * 0.119, 0.18, 0.49 + 0.07 * i, 0.033, 0.045, stone);
      }
      break;
    case 'mail':
      post(0, 0.85);
      b(0, 1, 0, 0.66, 0.79, 0.53, wine);
      b(0, 1.406, 0, 0.77, 0.13, 0.62, iron);
      b(0, 1.19, 0.28, 0.51, 0.09, 0.049, iron);
      b(0, 0.882, 0.289, 0.44, 0.247, 0.041, linen);
      b(0, 0.882, 0.331, 0.079, 0.079, 0.035, wine, 0.78);
      break;
    case 'rack':
    case 'window':
    case 'frame':
    case 'string':
    case 'abacus':
      for (const i of sides) {
        post(i * 0.52, 1.46);
        b(0, 0.94 + i * 0.48, 0, 1.19, 0.114, 0.22, cedar);
      }
      if (art === 'window' || art === 'frame') {
        b(0, 0.94, 0, 0.96, 0.91, 0.09, art === 'window' ? 0xeaa85c : slate);
        if (art === 'window') {
          b(0, 0.94, 0.076, 0.055, 0.94, 0.07, oak);
          b(0, 0.94, 0.076, 0.96, 0.055, 0.07, oak);
        } else if (name.includes('留影')) {
          b(0, 1.08, 0.062, 0.25, 0.25, 0.04, linen);
          b(0, 0.76, 0.062, 0.44, 0.31, 0.04, teal);
        }
      } else if (art === 'rack') {
        b(0, 0.42, 0, 1.26, 0.098, 0.52, cedar);
        for (let i = -1; i <= 1; i++) {
          b(i * 0.31, 1.34, 0.09, 0.043, 0.16, 0.1, brass);
          if (name.includes('杯')) b(i * 0.31, 0.59, 0, 0.205, 0.26, 0.21, linen);
        }
      } else
        for (let i = -2; i <= 2; i++) {
          b(i * 0.181, 0.94, 0, 0.027, 0.95, 0.04, brass);
          if (art === 'abacus')
            for (let j = 0; j < 4; j++)
              b(
                i * 0.181,
                0.58 + j * 0.115 + (j > 1 + (i % 2) ? 0.31 : 0),
                0,
                0.139,
                0.093,
                0.14,
                j % 2 ? brass : wine,
              );
        }
      break;
    case 'fork':
    case 'pliers':
    case 'reed':
    case 'lever':
      base(0.93);
      b(0, 0.37, 0, 0.46, 0.22, 0.37, iron);
      if (art === 'lever') {
        b(0.099, 0.83, 0, 0.09, 0.94, 0.11, silver, -0.27);
        b(0.224, 1.255, 0, 0.38, 0.16, 0.18, wine);
      } else if (art === 'reed') {
        b(-0.1, 0.63, 0, 0.12, 0.52, 0.1, brass, 0.22);
        b(0.16, 0.452, 0.144, 0.109, 0.48, 0.07, brass, -0.91);
      } else if (art === 'pliers') {
        for (const i of sides) {
          b(i * 0.123, 0.707, 0, 0.105, 0.73, 0.13, teal, i * 0.44);
          b(i * 0.108, 1.159, 0, 0.095, 0.33, 0.121, iron, i * 0.28);
        }
        b(0, 1, 0.1, 0.135, 0.135, 0.075, brass);
      } else {
        b(0, 0.685, 0, 0.11, 0.51, 0.11, iron);
        b(0, 0.9, 0, 0.547, 0.116, 0.11, silver);
        for (const i of sides) b(i * 0.22, 1.21, 0, 0.111, 0.72, 0.11, name.includes('鏽') ? cedar : silver);
      }
      break;
    case 'horn':
    case 'flute':
    case 'organ':
      stand(art === 'organ' ? 1.46 : 1.07);
      if (art === 'organ') {
        b(0, 0.86, -0.12, 1.29, 0.51, 0.38, oak);
        for (let i = 0; i < 4; i++) {
          const h = 0.43 + i * 0.172;
          b(i * 0.278 - 0.417, 1.11 + h / 2, -0.12, 0.18, h, 0.18, brass);
          b(i * 0.278 - 0.417, 1.08 + h, -0.12, 0.215, 0.07, 0.215, iron);
        }
        for (let i = 0; i < 9; i++) b(i * 0.13 - 0.52, 0.88, 0.187, 0.111, 0.074, 0.297, linen);
        for (const i of [-3, -2, 0, 2, 3]) b(i * 0.13 - 0.061, 0.933, 0.129, 0.069, 0.056, 0.17, iron);
      } else if (art === 'flute') {
        b(0, 0.81, 0, 0.66, 0.38, 0.39, wine);
        for (let i = -1; i <= 1; i++) {
          b(i * 0.21, 1.24, 0, 0.087, 0.71 + i * 0.145, 0.098, oak);
          b(i * 0.21, 1.56 + i * 0.072, 0, 0.13, 0.074, 0.13, brass);
        }
      } else {
        const c = name.includes('羊角') ? linen : brass;
        for (let i = 0; i < 6; i++) {
          const r = 0.092 + i * 0.054;
          b(-0.36 + i * 0.138, 0.712 + i * i * 0.011, 0, 0.163, r, r, c, i * 0.133);
        }
        b(0.406, 1.058, 0, 0.059, 0.283, 0.282, ink, 0.61);
      }
      break;
    case 'wheel':
    case 'compass':
    case 'rope':
    case 'ring':
    case 'split':
    case 'pendant':
    case 'dog':
    case 'tag': {
      const dial = art === 'wheel' || art === 'compass';
      const r = dial ? 0.535 : art === 'rope' ? 0.359 : 0.253;
      const cy = 0.37 + r;
      base(dial ? 1.28 : 0.87);
      b(0, cy * 0.5 + 0.13, -0.09, 0.147, cy - 0.13, 0.15, iron);
      hoop(
        r,
        cy,
        art === 'rope' ? cedar : art === 'pendant' || art === 'dog' ? silver : brass,
        art === 'split',
      );
      if (dial) {
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          b(-Math.sin(a) * r, cy + Math.cos(a) * r, 0.067, 0.069, 0.146, 0.065, linen, a);
        }
        if (art === 'wheel') {
          hoop(0.301, cy, silver);
          b(0, cy, 0.09, 0.79, 0.063, 0.086, brass, 0.52);
          b(0.24, cy + 0.139, 0.15, 0.124, 0.124, 0.07, ice, 0.78);
        } else {
          for (const i of sides)
            b(i * 0.13, cy + i * 0.172, 0.073, 0.092, 0.432, 0.069, i === 1 ? wine : linen, -0.646);
        }
        b(0, cy, 0.15, 0.159, 0.159, 0.097, teal, 0.785);
      } else if (art === 'pendant' || art === 'dog' || art === 'tag') {
        b(
          0,
          cy - 0.16,
          0.075,
          0.285,
          0.334,
          0.091,
          art === 'dog' ? cedar : silver,
          art === 'pendant' ? 0.78 : 0.12,
        );
        b(0, cy - 0.16, 0.138, 0.137, 0.089, 0.056, teal);
      }
      break;
    }
    case 'star':
      base(0.88);
      for (const a of [0.785, -0.785]) b(0, 0.69, 0, 0.46, 0.46, 0.32, teal, a);
      b(0, 0.69, 0.181, 0.178, 0.72, 0.134, ice);
      b(0, 0.69, 0.181, 0.72, 0.178, 0.134, ice);
      b(0, 0.69, 0.27, 0.236, 0.236, 0.07, linen, 0.785);
      break;
    case 'pipe':
      base(1.29);
      for (const i of sides) {
        b(i * 0.43, 0.659, 0, 0.253, 0.81, 0.25, teal);
        b(i * 0.43, 0.485, 0, 0.305, 0.122, 0.31, brass);
      }
      b(0, 1, 0, 1.12, 0.26, 0.26, teal);
      b(0, 1, 0.181, 0.37, 0.37, 0.24, brass);
      b(0, 1, 0.312, 0.245, 0.245, 0.063, iron);
      break;
    case 'tracks':
    case 'mud':
      if (art === 'mud') b(0, 0.051, 0, 1.05, 0.095, 0.82, cedar);
      for (const i of sides) {
        b(i * 0.186, 0.113, i * 0.141, 0.179, 0.076, 0.289, oak);
        b(i * 0.186, 0.113, i * 0.141 + 0.211, 0.136, 0.076, 0.092, oak);
      }
      break;
    case 'flag':
    case 'cloth':
    case 'fabric':
      for (const i of sides) post(i * 0.63, 1.57);
      b(0, 1.52, 0, 1.43, 0.072, 0.076, oak);
      for (let i = -2; i <= 2; i++) {
        if (art === 'cloth' && i === 0) continue;
        b(i * 0.216, 1.052, 0.053 * (i % 2), 0.22, 0.925 - 0.055 * (i % 2), 0.062, i % 2 ? linen : 0xcabb9e);
      }
      if (art === 'fabric') b(0, 0.72, 0.118, 1.106, 0.091, 0.064, name.includes('凍') ? ice : wine);
      break;
    case 'bed':
      stand(1.66, 0.4);
      b(0, 0.52, 0, 1.61, 0.247, 0.743, linen);
      b(0.203, 0.676, 0, 1.17, 0.145, 0.786, teal);
      b(-0.585, 0.69, 0, 0.338, 0.187, 0.631, 0xf5dfb7);
      b(-0.798, 0.61, 0, 0.092, 0.798, 0.866, cedar);
      break;

    case 'tub':
    case 'bucket':
    case 'drum':
    case 'nest': {
      const r = art === 'bucket' ? 0.27 : 0.438;
      const h = art === 'nest' ? 0.23 : art === 'tub' ? 0.379 : 0.635;
      if (art === 'tub') b(0, 0.061, 0, 1.09, 0.115, 0.966, teal);
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        b(
          Math.sin(a) * r * 0.807,
          h * 0.5 + 0.08,
          Math.cos(a) * r * 0.807,
          r * 0.683,
          h,
          r * 0.683,
          art === 'drum' ? wine : i % 2 ? cedar : oak,
        );
      }
      if (art === 'nest') {
        for (const i of sides) b(i * 0.098, 0.233, 0, 0.155, 0.22, 0.169, linen, i * 0.38);
      } else {
        for (const i of sides)
          b(0, 0.076 + h * 0.5 + i * h * 0.37, 0, r * 2, 0.06, r * 2, art === 'drum' ? brass : iron);
        if (art === 'bucket') hoop(r, 0.719, iron);
        if (art === 'drum') b(0, h + 0.098, 0, r * 1.91, 0.067, r * 1.91, linen);
      }
      break;
    }
    case 'soup':
    case 'cup':
    case 'jar':
      stand();
      if (art === 'jar') {
        b(0, 0.842, 0, 0.451, 0.445, 0.45, iron);
        b(0, 1.094, 0, 0.31, 0.1, 0.31, slate);
        b(0, 1.19, 0, 0.375, 0.12, 0.375, cedar);
        b(0, 0.89, 0.233, 0.219, 0.189, 0.031, linen);
      } else {
        vessel(0, 0.62, art === 'cup' ? 0.18 : 0.29, linen, art === 'cup' ? oak : 0xd18736);
        if (art === 'cup') {
          b(0.245, 0.79, 0, 0.057, 0.185, 0.095, linen);
          for (const i of sides) b(0.198, 0.79 + i * 0.083, 0, 0.114, 0.05, 0.079, linen);
        } else
          for (const i of sides) b(i * 0.104, 0.952, i * 0.065, 0.093, 0.045, 0.081, i === 1 ? leaf : wine);
      }
      break;
    case 'fish':
    case 'shell':
    case 'brush':
    case 'glove':
    case 'yarn':
    case 'type':
    case 'bag':
      stand();
      if (art === 'fish') {
        for (const i of sides) b(0, 0.73, i * 0.109, 0.634, 0.194, 0.151, silver);
        b(0, 0.817, 0, 0.561, 0.051, 0.086, wine);
        b(-0.219, 0.818, 0.104, 0.066, 0.056, 0.055, iron);
        b(0.358, 0.756, 0, 0.251, 0.085, 0.441, teal);
      } else if (art === 'shell') {
        for (const i of sides)
          for (let j = 0; j < 3; j++)
            b(
              i * (0.108 + j * 0.114),
              0.743,
              0,
              0.115,
              0.26 - j * 0.05,
              0.412 - j * 0.08,
              j % 2 ? stone : linen,
            );
      } else if (art === 'brush') {
        for (let i = -3; i <= 3; i++) b(i * 0.095, 0.715, 0, 0.072, 0.19, 0.27, linen);
        b(0, 0.857, 0, 0.768, 0.1, 0.343, cedar);
        b(0, 0.977, 0, 0.361, 0.15, 0.161, oak);
      } else if (art === 'glove') {
        for (const i of sides) {
          b(i * 0.23, 0.73, 0, 0.253, 0.19, 0.293, cedar);
          b(i * 0.23, 0.733, 0.176, 0.294, 0.206, 0.112, teal);
          for (let j = 0; j < 4; j++) b(i * (0.122 + j * 0.071), 0.717, -0.196, 0.057, 0.13, 0.188, cedar);
          b(i * 0.079, 0.72, 0, 0.09, 0.12, 0.145, cedar);
        }
      } else if (art === 'yarn') {
        for (let i = -1; i <= 1; i++) {
          b(i * 0.29, 0.79, 0, 0.247, 0.33, 0.289, i && name.includes('三束') ? teal : wine);
          b(i * 0.29, 0.79, 0, 0.265, 0.061, 0.307, linen);
        }
      } else if (art === 'type') {
        for (let i = -1; i <= 1; i++) {
          b(i * 0.247, 0.802, 0, 0.229, 0.363, 0.271, iron);
          b(i * 0.247, 0.997, 0, 0.162, 0.041, 0.051, silver);
          b(i * 0.247, 0.987, 0.055, 0.058, 0.047, 0.144, silver);
        }
      } else {
        b(0, 0.902, 0, 0.753, 0.572, 0.473, oak);
        b(0, 1.069, 0.108, 0.784, 0.252, 0.366, cedar);
        for (const i of sides) {
          b(i * 0.224, 0.948, 0.3, 0.085, 0.49, 0.05, iron);
          b(i * 0.224, 0.969, 0.332, 0.117, 0.104, 0.038, brass);
        }
        b(0, 1.25, 0, 0.464, 0.121, 0.124, oak);
      }
      break;
    default:
      art satisfies never;
  }
  return { height: top, radius };
}
