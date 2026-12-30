import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inside, overlaps, Fade } from './occlusion';
import { placement, rooftop } from './occlusion-data';
import { cell, maps, open } from '../maps';

const hero = { left: 40, right: 60, bottom: 30, top: 70, near: 19, far: 21 };
const tree = { ...hero, near: 12, far: 18 };

test('螢幕重疊且在鏡頭和主角間才有候選資格', () => {
  assert.ok(overlaps(tree, hero, false));
  for (const patch of [{ near: 22, far: 24 }, { near: -6, far: -1 }, { left: 80 }, { top: 20 }, { bottom: 75 }])
    assert.equal(overlaps({ ...tree, ...patch }, hero, false), false);
});

test('投影遲滯按人物像素高度縮放', () => {
  const edge = { ...tree, left: 62 };
  assert.equal(overlaps(edge, hero, false), false);
  assert.ok(overlaps(edge, hero, true));
  assert.equal(overlaps({ ...edge, left: 65 }, hero, true), false);
});

test('屋頂區域包含可達門口，離開有額外容差，屋身碰撞不變', () => {
  const zone = rooftop('square', -6,-3,5,4,maps.square.occlusion).zone!;
  assert.ok(open('square',cell(-6,0)));
  assert.equal(open('square',cell(-6,-3)), false);
  assert.ok(inside(zone,-6,0,false));
  assert.ok(inside(zone,-6,.72,true));
  assert.equal(inside(zone,-6,.72,false),false);
  assert.equal(inside(zone,-6,1,true),false);
  assert.ok(inside(rooftop('test',3,2,4,3).zone!,3,4,false));
});

test('地圖分類及個別標記可獨立覆寫', () => {
  assert.equal(placement('a',1,2,'partition').occluder.kind,'wall');
  assert.equal(placement('a',1,2,'plant').occluder.kind,'tree');
  const custom = { occluder: { kind: 'none' as const } };
  assert.deepEqual(placement('a',1,2,'tree',{'1:2':custom}), { id:'a:1:2', ...custom });
});

test('最短停留時間抑制來回閃動，反向時沿現有進度退回', () => {
  const f = new Fade();
  assert.ok(f.update(true,.05,.25) > 0);
  const a = f.update(false,.06,.25);
  assert.equal(f.active,true);
  const b = f.update(false,.05,.25);
  assert.equal(f.active,false);
  assert.ok(b > 0 && b < a);
  assert.equal(f.update(false,.25,.25),0);
});

test('淡化插值與幀率無關，重建場景及減少動態可直接同步', () => {
  for (const fps of [30,60,120]) {
    const f = new Fade();
    for (let i = 0; i < fps/2; i++) f.update(true,1/fps,1);
    assert.ok(Math.abs(f.amount-.5) < 1e-6);
    assert.equal(f.update(true,.5,1),1);
    assert.equal(f.update(false,0,.3,true),0);
    assert.equal(f.update(true,0,.3,true),1);
    assert.equal(f.update(false,.11,0),0);
  }
});

test('Low 只切換最近四組材質，停用剪影，結束後還原原材質與陰影', async () => {
  const T = await import('three');
  const { OcclusionView } = await import('./occlusion-view');
  const { occlusionDefaults } = await import('./occlusion-data');
  const camera = new T.PerspectiveCamera(28, 2, .5, 100);
  camera.position.z = 12;
  camera.updateMatrixWorld();
  const hero = new T.Mesh(new T.PlaneGeometry(1,2), new T.MeshStandardMaterial());
  const base = new T.MeshLambertMaterial();
  const depth = new T.MeshDepthMaterial();
  const blockers = [6,1,5,2,4,3,-2,.5].map(z => {
    const obj = new T.Group();
    const mesh = new T.Mesh(new T.BoxGeometry(2,3,.1), base);
    mesh.customDepthMaterial = depth;
    mesh.position.z = z;
    obj.add(mesh);
    return { obj, mesh, id: String(z), occluder: { kind: z === .5 ? 'none' : 'tree' },
      box: new T.Box3(), faded: false };
  });
  const world = { blockers, focus: new T.Vector3(), renderer: {
    getDrawingBufferSize: (size: import('three').Vector2) => size.set(1600,800), info: {},
  } };
  const view = new OcclusionView(world as unknown as import('../scene').Scene);
  const update = (tier: 'high' | 'low') => view.update(camera,hero,occlusionDefaults,tier,true,.016);
  update('high');
  assert.equal(hero.material.stencilWrite, true);
  assert.equal(blockers.filter(b => b.faded).length, 6);
  update('low');
  assert.equal(hero.material.stencilWrite, false);
  assert.equal(view.debug.position, '800, 400');
  assert.equal(view.debug.objects, '1 · 2 · 3 · 4');
  assert.equal(blockers.filter(b => b.faded).length, 4);
  for (const { mesh, faded } of blockers) {
    assert.equal(mesh.material === base, !faded);
    assert.equal(mesh.material.transparent, false);
    assert.equal(mesh.material.depthWrite, true);
    assert.equal(mesh.customDepthMaterial, depth);
  }
  view.dispose();
  assert.ok(blockers.every(b => b.mesh.material === base));
  assert.equal(hero.children.length, 0);
});
