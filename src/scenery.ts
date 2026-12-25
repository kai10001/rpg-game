export const facades = {
  inn: ['紅帆旅店', 0xb04635],
  mill: ['麥穗風車坊', 0x997038],
  chapel: ['星月禮堂', 0x475797],
  forge: ['赤爐工坊', 0x504956],
  garden: ['蔓花藥草屋', 0x277463],
  studio: ['風鳴修聲棚', 0x516582],
  station: ['銅鐘驛站', 0x326782],
} as const;
export type Facade = keyof typeof facades;
export const isFacade = (v: unknown): v is Facade => typeof v === 'string' && Object.hasOwn(facades, v);
export function facadeOptions(value?: Facade) {
  return (
    '<option value="">原始建築</option>' +
    Object.entries(facades)
      .map(
        ([key, [name]]) =>
          '<option value="' + key + '" ' + (key === value ? 'selected' : '') + '>' + name + '</option>',
      )
      .join('')
  );
}
type Box = (
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: number,
  lit?: boolean,
  roll?: number,
) => void;
const oak = 0x683822,
  wood = 0xb67542,
  gold = 0xf1b44b,
  ivory = 0xffedbf,
  iron = 0x354154,
  mint = 0x43a67b,
  red = 0xc44538,
  blue = 0x70d9ee;
export function decorate(style: Facade, w: number, d: number, h: number, b: Box) {
  const front = d / 2 + 0.44,
    roof = facades[style][1];
  if (style === 'studio') {
    b(0, h + 1.94, 0, 0.17, 1.16, 0.17, gold);
    b(0, h + 2.52, 0, 1.02, 0.18, 0.2, gold);
    for (const side of [-1, 1]) {
      b(side * 0.42, h + 3.11, 0, 0.17, 1.24, 0.2, blue, true);
      for (let i = 0; i < 4; i++) {
        const length = 0.44 + i * 0.16;
        b(side * (0.79 + 0.24 * i), h - 0.37 - length / 2, front, 0.15, length, 0.15, i % 2 ? gold : ivory);
      }
    }
  }
  if (style === 'mill') {
    b(0, h + 0.75, front, 0.35, 0.35, 1.1, oak);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + 0.48;
      for (const [r, width, c] of [
        [0.95, 0.11, oak],
        [1.25, 0.38, ivory],
        [1.78, 0.43, gold],
      ])
        b(
          -Math.sin(a) * r,
          h + 0.75 + Math.cos(a) * r,
          front + 0.5,
          width,
          c === oak ? 1.9 : c === gold ? 0.12 : 1.08,
          0.1,
          c,
          false,
          a,
        );
    }
    b(0, h + 0.75, front + 0.6, 0.4, 0.4, 0.23, gold);
  }
  if (style === 'chapel' || style === 'station') {
    const top = h + 2.15;
    b(0, top - 0.95, 0, 1.46, 2.2, 1.46, ivory);
    for (let j = 0; j < 5; j++) b(0, top + 0.2 + j * 0.28, 0, 2 - j * 0.39, 0.3, 2 - j * 0.39, roof);
    b(0, top + 1.68, 0, 0.21, 0.65, 0.21, gold, true);
    if (style === 'chapel') {
      b(0, top - 0.44, 0.74, 0.88, 1, 0.09, iron);
      b(0, top - 0.42, 0.83, 0.47, 0.54, 0.15, gold);
      b(0, top - 0.7, 0.83, 0.72, 0.12, 0.19, gold, true);
      b(0, top - 0.84, 0.83, 0.13, 0.2, 0.14, wood);
    } else {
      b(0, top - 0.45, 0.8, 1, 1, 0.15, ivory, true);
      b(0, top - 0.28, 0.9, 0.07, 0.41, 0.08, iron);
      b(0.14, top - 0.45, 0.9, 0.34, 0.07, 0.08, iron);
    }
  }
  if (style === 'forge') {
    for (const side of [-1, 1]) {
      const x = side * w * 0.31,
        y = h + (side < 0 ? 2.4 : 1.85);
      b(x, y - 1, 0, 0.77, 2.35, 0.81, 0x843f36);
      for (const t of [0, -0.7]) b(x, y + t, 0, 0.96, 0.18, 0.99, iron);
      b(x, y + 0.19, 0, 0.63, 0.1, 0.65, 0xff6928, true);
    }
    b(0, 2.3, front, 1.32, 0.46, 0.16, iron);
    b(0, 2.3, front + 0.1, 0.87, 0.12, 0.1, 0xff9b37, true);
  }
  if (style === 'inn' || style === 'station') {
    for (let j = -4; j <= 4; j++) {
      const x = (j * w) / 9,
        c = j % 2 === 0 ? roof : ivory;
      b(x, 2.33, front, w / 9, 0.14, 1.14, c);
      b(x, 2.17, front + 0.54, w / 9, 0.27, 0.11, c);
    }
    for (const side of [-1, 1]) b(side * w * 0.45, 1.13, front + 0.46, 0.12, 2.28, 0.12, oak);
    if (style === 'inn')
      for (const side of [-1, 1]) {
        b(side * 0.76, 1.82, front + 0.48, 0.31, 0.49, 0.31, 0xffaf54, true);
        b(side * 0.76, 1.55, front + 0.48, 0.33, 0.08, 0.33, oak);
      }
  }
  if (style === 'garden') {
    for (const side of [-1, 1]) {
      b(side * w * 0.3, 1, front - 0.14, 1.15, 0.35, 0.5, wood);
      for (let j = 0; j < 7; j++) {
        const x = side * (w * 0.3 + Math.min(j - 1, 1) * 0.34),
          y = 1.28 + Math.max(j - 2, 0) * 0.32;
        b(x, y, front, 0.42, 0.42, 0.35, j % 2 ? mint : 0x23573e);
        b(x + 0.09 * ((j % 3) - 1), y + 0.08, front + 0.19, 0.21, 0.22, 0.14, j % 2 ? 0xff839f : gold, true);
      }
    }
  }
}
export function furniture(art: string, b: Box) {
  const seat = art === 'chair' || art === 'stools';
  const w = art === 'chair' ? 0.72 : 1.38,
    h = seat ? 0.48 : 0.73;
  for (const side of [-1, 1]) {
    for (const z of [-0.27, 0.27]) b((w / 2 - 0.1) * side, h / 2, z, 0.12, h, 0.12, oak);
    if (art === 'chair') b(0.26 * side, 0.85, -0.27, 0.12, 0.8, 0.11, oak);
  }
  b(0, h, 0, w, 0.14, 0.81, wood);
  if (art === 'chair') b(0, 1.1, -0.27, w, 0.24, 0.1, wood);
  if (seat) return;
  if (art === 'tea') {
    b(0.23, 1, 0, 0.36, 0.34, 0.36, ivory);
    b(0.23, 1.2, 0, 0.27, 0.09, 0.27, gold);
    b(0.45, 1.05, 0, 0.16, 0.18, 0.12, wood);
    b(0.01, 1.07, 0, 0.17, 0.1, 0.12, ivory, false, -0.6);
    for (const z of [-0.18, 0.19]) {
      b(-0.38, 0.93, z, 0.19, 0.19, 0.19, ivory);
      b(-0.38, 1.03, z, 0.14, 0.02, 0.14, oak);
    }
  } else {
    b(0.31, 0.88, 0, 0.48, 0.15, 0.55, red);
    b(0.31, 0.97, 0, 0.44, 0.05, 0.51, ivory);
    b(-0.32, 0.82, 0, 0.55, 0.05, 0.62, ivory);
    b(-0.32, 0.86, 0, 0.14, 0.03, 0.14, red);
  }
}
