import { maps, cell, open, height, type MapId } from '../src/star/maps';
import { placement, rooftop } from '../src/star/hd2d/occlusion-data';

let slopes = 0, foreground = 0, roofs = 0;
for (const id of Object.keys(maps) as MapId[]) {
  const map = maps[id];
  if (map.inside) continue;
  for (const [x,z,w,d,kind] of map.solids) {
    const tag = placement(id,x,z,kind,map.occlusion);
    if (z > map.d * .45 && (kind === 'tree' || tag.occluder.kind === 'wall')) {
      foreground++;
      console.log('前景高物，建議降低或後移', tag.id, kind);
    }
    if ((kind === 'house' || kind === 'tower') && w > 2) {
      roofs++;
      const { zone } = rooftop(id,x,z,w,d,map.occlusion);
      const door = z + Math.floor(d / 2) + 1;
      if (!zone || x < zone.x0 || x > zone.x1 || door < zone.z0 || door > zone.z1)
        console.warn('門口超出屋頂區域', tag.id);
    }
  }
  for (let z = -map.d; z < map.d; z++) {
    const rising = [];
    for (let x = -map.w; x <= map.w; x++) {
      const back = cell(x,z), front = cell(x,z+1);
      if (open(id,back) && open(id,front) && height(id,front) > height(id,back) + .05) rising.push(x);
    }
    if (rising.length) {
      slopes += rising.length;
      console.log('朝前景升高，請確認視線', id, 'z', z, 'x', rising.join(','));
    }
  }
}
console.log({ roofs, foreground, slopes });
