import { TRAVELER_ART } from './character-art';
import { sliceCount, sliceDepth, sliceWidth, type SliceStrip } from './sprite-stacks';

const urls = import.meta.glob<string>('./assets/npc-stacks/*.png', { eager: true, import: 'default' });
export const npcStacks = new Map<string, SliceStrip>();

export async function loadNpcStacks() {
  await Promise.all(Object.keys(TRAVELER_ART).map(async kind => {
    const url = urls['./assets/npc-stacks/' + kind + '.png'];
    try {
      if (!url) throw new Error('Missing slice strip');
      const image = new Image();
      image.src = url;
      await image.decode();
      const width = image.naturalWidth, height = image.naturalHeight;
      if (width !== sliceWidth * sliceCount || height !== sliceDepth) throw new Error('Invalid slice strip dimensions');
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d')!;
      context.drawImage(image, 0, 0);
      const rgba = context.getImageData(0, 0, width, height).data;
      const pixels = new Uint32Array(width * height);
      for (let i = 0; i < pixels.length; i++) {
        const j = i * 4;
        if (rgba[j+3]) pixels[i] = (rgba[j+3] << 24) | (rgba[j] << 16) | (rgba[j+1] << 8) | rgba[j+2];
      }
      npcStacks.set(kind, { width, height, count: sliceCount, pixels });
    } catch (error) {
      console.warn('無法載入 NPC 切片，改用原始像素稿', kind, error);
    }
  }));
}
