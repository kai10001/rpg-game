import { ranges, type OcclusionSettings } from './occlusion-data';
import type { OcclusionView } from './occlusion-view';

import GUI from 'lil-gui';
import { limits, readPreset, type Options } from './settings';

export function lensPanel(options: Options, defaults: Options, change: () => void,
  notify: (message: string) => void, visible: boolean) {
  const gui = new GUI({ title: '鏡頭與光影', width: 278 });
  const add = (key: keyof typeof limits, label: string, step = .01) =>
    gui.add(options, key, limits[key][0], limits[key][1], step).name(label);
  add('fov', '視野角度', .5);
  add('pitch', '俯角', .5);
  add('focusCenter', '移軸中心');
  add('focusBandWidth', '清晰帶寬度');
  add('blurStrength', '模糊強度', .1);
  add('falloff', '移軸過渡');
  add('bloom', '燈火泛光');
  add('timeOfDay', '日夜時間', .001);
  gui.add(options, 'flipX').name('莉恩左右翻轉');
  gui.add(options, 'reduced').name('減少動態效果');
  const file = document.createElement('input');
  file.type = 'file';
  file.accept = '.json,application/json';
  file.id = 'file';
  file.hidden = true;
  gui.domElement.append(file);
  const actions = {
    匯出預設() {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify({ version: 1, ...readPreset({ ...options, version: 1 }) }, null, 2)], { type: 'application/json' }));
      a.download = 'mistbell.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    },
    匯入預設() { file.click(); },
    重設參數() { Object.assign(options, defaults); change(); },
  };
  file.onchange = async () => {
    const selected = file.files?.[0];
    if (!selected) return;
    try {
      if (selected.size > 16384) throw new Error();
      const p = readPreset(JSON.parse(await selected.text()));
      Object.assign(options, p);
      change();
      notify('已套用鏡頭預設');
    } catch { notify('無法讀取這份鏡頭預設'); }
    file.value = '';
  };
  for (const k of Object.keys(actions)) gui.add(actions, k as keyof typeof actions);
  gui.onChange(change);
  gui.show(visible);
  return gui;
}

export function occlusionPanel(gui: GUI, o: OcclusionSettings, debug: OcclusionView['debug']) {
  const folder = gui.addFolder('角色遮擋');
  const slider = (key: keyof typeof ranges, name: string) =>
    folder.add(o, key, ...ranges[key], .01).name(name);
  slider('strength', '遮擋強度');
  slider('holeRadius', '半徑（身高倍數）');
  slider('falloff', '柔邊比例');
  slider('fadeTime', '淡化秒數');
  slider('roofTime', '屋頂秒數');
  folder.add(o, 'mode', { 網點: 'dither', 平滑: 'smooth' }).name('模式');
  folder.add(o, 'anchor', { 螢幕: 'screen', 世界: 'world' }).name('網點錨定');
  folder.add(o, 'silhouette').name('剪影');
  folder.addColor(o, 'color').name('剪影顏色');
  folder.add(debug, 'position').name('角色像素座標').listen().disable();
  folder.add(debug, 'quality').name('畫質 / 作用數').listen().disable();
  folder.add(debug, 'programs').name('GPU 程式數').listen().disable();
  const names = document.createElement('div');
  names.style.cssText = 'padding:5px 8px;overflow-wrap:anywhere;line-height:1.5';
  folder.domElement.append(names);
  debug.onObjects = value => { names.textContent = '遮擋物　' + value; };
  debug.onObjects(debug.objects);
}
