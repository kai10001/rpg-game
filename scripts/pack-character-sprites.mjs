import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const [sourceDirectory] = process.argv.slice(2);
if (!sourceDirectory) throw new Error('Usage: node scripts/pack-character-sprites.mjs DIRECTORY (with npc/ and enemy/)');
const output = 'src/assets/characters';
const cellWidth = 52;
const cellHeight = 64;

// Assign complete silhouettes to atlas slots, including weapons that reach into a gutter.
function findFrames(input, width, height, columns, rows, name) {
  const visited = new Uint8Array(width * height);
  const queue = new Int32Array(visited.length);
  const frames = new Array(columns * rows);
  for (let start = 0; start < visited.length; start++) {
    if (visited[start] || input[start * 4 + 3] < 160) continue;
    let size = 1, left = width, right = 0, top = height, bottom = 0;
    let sumX = 0, sumY = 0;
    queue[0] = start;
    visited[start] = 1;
    for (let index = 0; index < size; index++) {
      const pixel = queue[index], x = pixel % width, y = Math.floor(pixel / width);
      left = Math.min(left, x); right = Math.max(right, x);
      top = Math.min(top, y); bottom = Math.max(bottom, y);
      sumX += x; sumY += y;
      for (const next of [x ? pixel - 1 : -1, x + 1 < width ? pixel + 1 : -1, pixel - width, pixel + width]) {
        if (next < 0 || next >= visited.length || visited[next] || input[next * 4 + 3] < 160) continue;
        queue[size++] = next;
        visited[next] = 1;
      }
    }
    const column = Math.floor(sumX / size * columns / width);
    const row = Math.floor(sumY / size * rows / height);
    const slot = row * columns + column;
    if (!frames[slot] || size > frames[slot].size) {
      frames[slot] = { size, left, top, width: right - left + 1, height: bottom - top + 1, pixels: queue.slice(0, size) };
    }
  }
  for (let slot = 0; slot < frames.length; slot++) {
    const frame = frames[slot];
    if (!frame || frame.size < width * height * .005) throw new Error(`${name}: missing silhouette in slot ${slot + 1}`);
  }
  return frames;
}

mkdirSync(output, { recursive: true });
for (const group of ['npc', 'enemy']) {
  const folder = join(sourceDirectory, group);
  const isNpc = group === 'npc';
  const outputColumns = isNpc ? 1 : 2;
  for (const name of readdirSync(folder).filter(file => file.endsWith('.png'))) {
    const source = join(folder, name);
    const dimensions = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', source], { encoding: 'utf8' }).trim();
    const [width, height] = dimensions.split(',').map(Number);
    const input = execFileSync('ffmpeg', ['-v', 'error', '-i', source, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: width * height * 4 + 1024 });
    const frames = findFrames(input, width, height, 2, isNpc ? 2 : 4, name);
    const atlasWidth = cellWidth * outputColumns;
    const atlasHeight = cellHeight * 4;
    const atlas = Buffer.alloc(atlasWidth * atlasHeight * 4);
    const heightTarget = ({ 'child.png': 49, 'slime.png': 32, 'moth.png': 49, 'raven.png': 49 })[name] ?? 55;
    const widths = frames.map(frame => frame.width);
    const neutralHeights = frames.filter((_, index) => isNpc || index % 2 === 0).map(frame => frame.height);
    const scale = Math.max(Math.max(...widths) / (cellWidth - 4), Math.max(...neutralHeights) / heightTarget,
      ...frames.map(frame => frame.height / (cellHeight - 4)));
    for (const [slot, frame] of frames.entries()) {
      const row = isNpc ? slot : Math.floor(slot / 2);
      const column = isNpc ? 0 : slot % 2;
      const drawnWidth = Math.round(frame.width / scale), drawnHeight = Math.round(frame.height / scale);
      const originX = column * cellWidth + Math.floor((cellWidth - drawnWidth) / 2);
      const originY = (row + 1) * cellHeight - 2 - drawnHeight;
      const mask = new Uint8Array(frame.width * frame.height);
      for (const pixel of frame.pixels) mask[(Math.floor(pixel / width) - frame.top) * frame.width + pixel % width - frame.left] = 1;
      for (let y = 0; y < drawnHeight; y++) {
        for (let x = 0; x < drawnWidth; x++) {
          const fromX = Math.floor((x + .5) * frame.width / drawnWidth);
          const fromY = Math.floor((y + .5) * frame.height / drawnHeight);
          if (!mask[fromY * frame.width + fromX]) continue;
          const from = ((frame.top + fromY) * width + frame.left + fromX) * 4;
          const to = ((originY + y) * atlasWidth + originX + x) * 4;
          for (let channel = 0; channel < 3; channel++) atlas[to + channel] = Math.min(255, Math.round(input[from + channel] / 8) * 8);
          atlas[to + 3] = 255;
        }
      }
    }
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pixel_format', 'rgba', '-video_size', `${atlasWidth}x${atlasHeight}`, '-i', '-', '-frames:v', '1', join(output, name)], { input: atlas });
  }
}
