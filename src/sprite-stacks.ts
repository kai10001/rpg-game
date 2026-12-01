export const sliceWidth = 48;
export const sliceDepth = 40;
export const sliceCount = 60;
export const stackView = { width: 68, height: 88, ground: 68 };
export const stackSteps = 48;

export type SliceStrip = { width: number; height: number; count: number; pixels: Uint32Array };

const ink = 0x1c2030;
const alpha = 0xff000000;
const center = (size: number) => (size - 1) / 2;

export function projectStack(strip: SliceStrip, turn: number, elevation: number) {
  const wide = strip.width / strip.count;
  if (strip.count !== sliceCount || wide !== sliceWidth || strip.height !== sliceDepth || strip.pixels.length !== strip.width * strip.height) {
    throw new Error('Invalid character slice strip dimensions');
  }
  const { width, height, ground } = stackView;
  const output = new Uint32Array(width * height);
  const angle = turn % (Math.PI * 2);
  const cosine = Math.cos(angle), sine = Math.sin(angle);
  const c = Math.abs(cosine) < 1e-12 ? 0 : cosine;
  const s = Math.abs(sine) < 1e-12 ? 0 : sine;
  const squash = Math.max(.12, Math.sin(elevation)), spacing = Math.cos(elevation);
  const rows = Math.ceil(Math.hypot(wide, strip.height) * squash / 2);
  const lookup = new Int32Array(width * (2 * rows + 1));
  lookup.fill(-1);
  for (let py = -rows; py <= rows; py++) {
    for (let px = 0; px < width; px++) {
      const sx = px - center(width), sy = py / squash;
      const x = Math.round(sx * c - sy * s + center(wide));
      const y = Math.round(sx * s + sy * c + center(strip.height));
      if (x >= 0 && x < wide && y >= 0 && y < strip.height) lookup[(py + rows) * width + px] = y * strip.width + x;
    }
  }

  for (let layer = 0; layer < strip.count; layer++) {
    const startY = ground - Math.round(layer * spacing) - rows;
    for (let py = 0; py <= rows * 2; py++) {
      const destY = startY + py;
      if (destY < 0 || destY >= height) continue;
      for (let x = 0; x < width; x++) {
        const from = lookup[py * width + x];
        if (from < 0) continue;
        const pixel = strip.pixels[from + layer * wide];
        if (pixel) output[destY * width + x] = pixel;
      }
    }
  }
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < output.length; i++) {
    const x = i % width;
    let pixel = output[i];
    if (!pixel && (output[i - width] || output[i + width] || x > 0 && output[i - 1] || x < width - 1 && output[i + 1])) pixel = alpha | ink;
    if (pixel) {
      rgba[i * 4] = (pixel >>> 16) & 255;
      rgba[i * 4 + 1] = (pixel >>> 8) & 255;
      rgba[i * 4 + 2] = pixel & 255;
      rgba[i * 4 + 3] = 255;
    }
  }
  return rgba;
}

export function stackHeading(angle: number) {
  const step = Math.round(angle * stackSteps / (Math.PI * 2));
  return (step % stackSteps + stackSteps) % stackSteps;
}
