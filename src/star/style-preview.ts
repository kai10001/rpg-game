import './style-preview.css';
import * as T from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Scene, sceneTiles, sceneFirs } from './scene';
import { makePreviewMaterials, type PreviewStyle } from './preview-materials';
import { loadCharacterAtlases } from '../sprites';
import { fresh } from './state';
import { cell, pos, sites, neighbor, route, interactionRange, type Cell, type Site, type LayoutV2 } from './maps';
import { gone } from './story';
import { chart } from './panels';

const ui = document.querySelector<HTMLElement>('#ui')!;
const canvas = document.querySelector<HTMLCanvasElement>('#world')!;
const layout: LayoutV2 = { version: 2, placements: {} };
const state = fresh();
const all = sites(layout, 'square').filter(p => !gone(state, p));
const title = { hd: '星光微縮劇場', retro: '暖色手繪旅境' };
const labels = all.filter(p => ['elder','well','mira','shop','door','pub','weir','bell','cat','herbs'].includes(p.id));
let mode: PreviewStyle = new URLSearchParams(location.search).get('style') === 'retro' ? 'retro' : 'hd';
let world: Scene;
let composer: EffectComposer;
let post: ShaderPass;
let overview = true;
let messageTimer = 0;
let sizeKey = '';
let from: Cell = state.location, progress = 1, path: Cell[] = [];
const held = new Set<string>();
const control: Record<string,[number,number]> = {
  w:[0,-1], arrowup:[0,-1], s:[0,1], arrowdown:[0,1],
  a:[-1,0], arrowleft:[-1,0], d:[1,0], arrowright:[1,0],
};
const profiles = {
  hd: { sky:0x132a43, fog:0x263e58, start:28, end:65, sun:0xc4ddff, sunPower:2.15,
    hemi:0xb0d1ef, ground:0x777b86, ambient:1.36, exposure:1.22, shadow:1.4 },
  retro: { sky:0x8595b0, fog:0xb6b6bd, start:48, end:84, sun:0xffebc6, sunPower:2.5,
    hemi:0xdff1ff, ground:0xb3b78c, ambient:1.65, exposure:1, shadow:3 },
};
const materials = {
  hd: makePreviewMaterials('hd'),
  retro: makePreviewMaterials('retro'),
};
type Surface = { material: T.MeshLambertMaterial; tile: number };
type Tree = { sprite: T.Sprite; index: number; color: T.Color };
let surfaces: Surface[] = [], trees: Tree[] = [], glows: {sprite:T.Sprite; scale:T.Vector3}[] = [];
let characters: {sprite:T.Sprite; scale:T.Vector3}[] = [];
const moodLights = new T.Group();
const styleLight = (x:number,y:number,z:number,color:number,power:number,distance:number) => {
  const lamp = new T.PointLight(color,power,distance,2);
  lamp.position.set(x,y,z);
  moodLights.add(lamp);
};
function inspectScene() {
  surfaces = []; trees = []; glows = [];
  moodLights.clear();
  world.group.traverse(obj=>{
    if(obj instanceof T.Mesh && obj.material instanceof T.MeshLambertMaterial && obj.material.map) {
      const index=sceneTiles.findIndex(tex=>tex===obj.material.map);
      if(index>=0) surfaces.push({material:obj.material,tile:index});
    }
    if(obj instanceof T.Sprite && obj.material.map) {
      const i=sceneFirs.findIndex(tex=>tex===obj.material.map);
      if(i>=0) trees.push({sprite:obj,index:i,color:obj.material.color.clone()});
      if(obj.material.blending===T.AdditiveBlending) glows.push({sprite:obj,scale:obj.scale.clone()});
    }
  });
  characters=[world.hero,world.friend,...world.actors.values()].map(sprite=>({sprite,scale:sprite.scale.clone()}));
  // Four localized lights add depth to the real square, not a full-screen color overlay.
  styleLight(0,2.1,0,0x55d5ff,22,7.4);
  styleLight(-3,2,-3,0xffa958,17,6.5);
  styleLight(3,2,-3,0xffae67,17,6.5);
  styleLight(4,2,4,0xffc66f,13,5.5);
  world.scene.add(moodLights);
  world.waterMat.uniforms.retro={value:0};
  world.waterMat.fragmentShader=`
    varying vec3 p; uniform float time; uniform float retro;
    void main(){
      float a=sin(p.z*18.+cos(p.x*7.+time*.81)*1.8+time*1.25)+sin(p.x*7.+p.z*25.+time*.54);
      float lines=smoothstep(1.38,1.89,a);
      float glint=pow(max(0.,cos(p.x*3.3+p.z*.9+a*.4)),18.);
      float ripples=.5+.5*sin(p.z*3.+cos(p.x*2.)+time*.65);
      vec3 dark=vec3(.018,.058,.108);
      vec3 light=vec3(.032,.17,.30);
      vec3 moon=mix(dark,light,ripples*.65)+vec3(.05,.16,.26)*lines+vec3(.22,.15,.08)*glint*.6;
      vec3 painted=mix(vec3(.026,.20,.36),vec3(.13,.45,.66),ripples*.7)+vec3(.19,.34,.43)*lines;
      gl_FragColor=vec4(mix(moon,painted,retro),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`;
  world.waterMat.needsUpdate=true;
}
function say(text: string) {
  const node=ui.querySelector<HTMLElement>('.preview-status')!;
  node.textContent=text;
  clearTimeout(messageTimer);
  messageTimer=window.setTimeout(()=>node.textContent='',2600);
}
function apply(modeNext:PreviewStyle, announce=true) {
  mode=modeNext;
  const profile=profiles[mode], hd=mode==='hd', set=materials[mode];
  world.renderer.toneMapping=hd?T.ACESFilmicToneMapping:T.NeutralToneMapping;
  world.renderer.toneMappingExposure=profile.exposure;
  world.scene.background=new T.Color(profile.sky);
  world.scene.fog=new T.Fog(profile.fog,profile.start,profile.end);
  for(const node of world.scene.children) {
    if(node instanceof T.DirectionalLight) {
      node.color.set(profile.sun);node.intensity=profile.sunPower;node.shadow.radius=profile.shadow;
    }
    if(node instanceof T.HemisphereLight) {
      node.color.set(profile.hemi);node.groundColor.set(profile.ground);node.intensity=profile.ambient;
    }
  }
  for(const {material,tile} of surfaces) {
    material.map=set.tiles[tile];material.needsUpdate=true;
  }
  for(const {sprite,index,color} of trees){
    sprite.material.map=set.trees[index];
    sprite.material.color.copy(color).lerp(new T.Color(0xffffff),hd?.27:.77);
    sprite.material.needsUpdate=true;
  }
  for(const {sprite,scale} of glows) sprite.scale.copy(scale).multiplyScalar(hd?1.25:.48);
  for(const {sprite,scale} of characters) {
    sprite.scale.copy(scale);
    if(!hd && sprite.userData.art!=='cat') sprite.scale.x*=1.16;
  }
  world.sparks.visible=hd;
  moodLights.visible=hd;
  world.waterMat.uniforms.retro.value=hd?0:1;
  const root=ui.querySelector<HTMLElement>('.preview')!;
  root.dataset.style=mode;
  ui.querySelector<HTMLElement>('#style-name')!.textContent=title[mode];
  for(const btn of ui.querySelectorAll<HTMLButtonElement>('[data-style-switch]'))
    btn.setAttribute('aria-pressed',String(btn.dataset.styleSwitch===mode));
  const url=new URL(location.href);
  url.searchParams.set('style',mode);
  if (location.protocol === 'http:' || location.protocol === 'https:') history.replaceState(null,'',url);
  if(announce)say(hd?'HD-2D · 像素材質、星光與柔焦':'復古 2.5D · 手繪材質、柔和暖光');
}
function drawUI() {
  ui.innerHTML=`<div class="preview" data-style="${mode}">
    <header class="preview-header preview-panel"><div class="preview-kicker">星燈紀行 · 美術實驗</div><h1>霧鐘村</h1><p id="style-name">${title[mode]}</p></header>
    <nav class="preview-toolbar preview-panel" aria-label="美術風格切換">
      <div class="preview-toggle">
        <button type="button" data-style-switch="hd" aria-pressed="true">A · HD-2D<small>星光微縮劇場</small></button>
        <button type="button" data-style-switch="retro" aria-pressed="false">B · 2.5D<small>暖色手繪旅境</small></button>
      </div>
      <button type="button" class="plain" id="preview-zoom" aria-pressed="true">近景</button>
      <button type="button" class="plain" id="preview-reset">回到廣場</button>
      ${location.protocol==='file:' ? '' : '<a class="plain" href="./">返回遊戲</a>'}
    </nav>
    <div class="preview-labels">${labels.map(p=>`<button type="button" class="preview-label" data-site="${p.id}">${p.name}</button>`).join('')}</div>
    <section class="preview-party" aria-label="試玩隊伍">
      ${['莉恩','洛恩'].map(name=>`<div class="preview-member preview-panel"><strong>${name}</strong>　Lv. 1<div class="preview-bars"><span>HP</span><i></i><span>MP</span><i></i></div></div>`).join('')}
    </section>
    <aside class="preview-help"><div class="preview-map preview-panel"><span>霧鐘村</span>${chart(state,layout,'square',all)}</div><div class="preview-hint preview-panel">WASD / 方向鍵移動 · 點選地面或名牌 · 1 / 2 切換</div></aside>
    <div role="status" class="preview-status preview-panel"></div>
  </div>`;
  ui.querySelectorAll<HTMLButtonElement>('[data-style-switch]').forEach(btn=>btn.onclick=()=>apply(btn.dataset.styleSwitch as PreviewStyle));
  ui.querySelector<HTMLButtonElement>('#preview-zoom')!.onclick=()=>{
    overview=!overview;
    const btn=ui.querySelector<HTMLButtonElement>('#preview-zoom')!;
    btn.textContent=overview?'近景':'廣角';
    btn.setAttribute('aria-pressed',String(overview));
  };
  ui.querySelector<HTMLButtonElement>('#preview-reset')!.onclick=()=>{
    path=[];held.clear();
    state.location=pos('square');
    from=state.location;progress=1;
    world.focus.set(state.location.x,1,state.location.z);
    world.clock=0;
    // Rebuild only the in-memory demo and reset follower trails.
    world.build(state,all);
    inspectScene();
    apply(mode,false);
    say('回到廣場入口');
  };
  for(const el of ui.querySelectorAll<HTMLButtonElement>('[data-site]'))
    el.onclick=()=>navigate(all.find(p=>p.id===el.dataset.site)!);
}
function navigate(p:Cell|Site) {
  const site='id' in p;
  const next=route('square',state.location,p,state.flags,site?interactionRange(p):0);
  if(!next){say('該位置暫時無法到達');return}
  held.clear();path=next;
  if(site)say('前往 '+p.name+' · 美術預覽不觸發劇情');
}
canvas.addEventListener('pointerup',e=>{
  if(!world || e.button!==0) return;
  const point=world.pick(e.clientX,e.clientY,all);
  if(point)navigate(point);
});
window.addEventListener('keydown',e=>{
  if(!world || e.altKey || e.ctrlKey || e.metaKey)return;
  const k=e.key.toLowerCase();
  if(k==='1'||k==='2'){e.preventDefault();apply(k==='1'?'hd':'retro');return}
  if(control[k]){e.preventDefault();held.add(k);path=[];}
});
window.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>held.clear());
function step(dt:number) {
  progress=Math.min(1,progress+dt*4.65);
  if(progress<1)return;
  let p:Cell|undefined;
  for(const key of held){const [x,z]=control[key];p=neighbor('square',state.location,x,z,state.flags);if(p)break;}
  if(!p)p=path.shift();
  if(p){from=state.location;state.location=pos('square',p);progress=0;}
}
function drawScene() {
  const aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight);
  const factor=overview?(aspect>1.2?1.52:1.14):1;
  const camera=world.camera;
  camera.top*=factor;camera.bottom*=factor;camera.left*=factor;camera.right*=factor;
  camera.updateProjectionMatrix();
  if(overview && aspect>1.2){
    const shift=T.MathUtils.clamp(world.focus.z-.15,-4.2,4.2);
    camera.position.z-=shift;
    camera.lookAt(world.focus.x,world.focus.y,world.focus.z-shift);
  }
  if(mode==='hd'){
    const w=canvas.clientWidth,h=canvas.clientHeight,pixelRatio=Math.min(devicePixelRatio,1.35);
    const key=[w,h,pixelRatio].join('/');
    if(key!==sizeKey){sizeKey=key;composer.setPixelRatio(pixelRatio);composer.setSize(w,h);post.uniforms.resolution.value.set(w*pixelRatio,h*pixelRatio);}
    composer.render();
  } else world.renderer.render(world.scene,camera);
}
function markers() {
  const occupied: {left:number;right:number;top:number;bottom:number}[]=[];
  for(const site of labels){
    const tag=ui.querySelector<HTMLButtonElement>('[data-site="'+site.id+'"]')!;
    const p=world.project(site,world.siteHeight(site.id)+.2);
    const close=Math.hypot(site.x-state.location.x,site.z-state.location.z)<(overview?13:8.5);
    tag.hidden=!close || p.x<30 || p.x>canvas.clientWidth-30 || p.y<30 || p.y>canvas.clientHeight-48;
    if(tag.hidden)continue;
    const w=tag.offsetWidth+6,h=tag.offsetHeight+3;
    const candidates=[p.y,p.y-25,p.y+25];
    const y=candidates.find(y=>{
      const box={left:p.x-w/2,right:p.x+w/2,top:y-h,bottom:y};
      if(box.top<20 || occupied.some(b=>box.left<b.right && box.right>b.left && box.top<b.bottom && box.bottom>b.top))return false;
      occupied.push(box);return true;
    });
    if(y===undefined){tag.hidden=true;continue;}
    tag.style.left=p.x+'px';tag.style.top=y+'px';
  }
  const dot=ui.querySelector('#dot');
  dot?.setAttribute('cx',String(state.location.x));dot?.setAttribute('cy',String(state.location.z));
}
let last=0;
function frame(now:number) {
  const dt=last?Math.min(.08,(now-last)/1000):.016;last=now;
  if(!document.hidden) {
    step(dt);
    world.render(state,from,progress,dt,undefined,undefined,drawScene);
    markers();
  }
  requestAnimationFrame(frame);
}
async function start() {
  ui.innerHTML='<div class="preview-header preview-panel">載入霧鐘村美術實驗…</div>';
  await loadCharacterAtlases();
  world=new Scene(canvas);
  world.config(false);
  world.build(state,all);
  inspectScene();
  composer=new EffectComposer(world.renderer);
  composer.addPass(new RenderPass(world.scene,world.camera));
  const bloom=new UnrealBloomPass(new T.Vector2(1,1),.36,.53,.84);
  composer.addPass(bloom);
  post=new ShaderPass({
    uniforms:{tDiffuse:{value:null},resolution:{value:new T.Vector2(1,1)}},
    vertexShader:`varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D tDiffuse; uniform vec2 resolution; varying vec2 vUv;
      void main(){vec2 px=1./resolution;float edge=smoothstep(.23,.52,abs(vUv.y-.48));
      vec3 c=texture2D(tDiffuse,vUv).rgb;
      vec3 soft=(texture2D(tDiffuse,vUv+px*vec2(2.,2.)).rgb+texture2D(tDiffuse,vUv+px*vec2(-2.,2.)).rgb+
      texture2D(tDiffuse,vUv+px*vec2(2.,-2.)).rgb+texture2D(tDiffuse,vUv+px*vec2(-2.,-2.)).rgb)*.25;
      c=mix(c,soft,edge*.58);float vignette=1.-.27*smoothstep(.24,.75,length((vUv-.5)*vec2(1.08,.9)));
      gl_FragColor=vec4(c*vignette,1.);}`,
  });
  composer.addPass(post);
  composer.addPass(new OutputPass());
  drawUI();
  apply(mode,false);
  requestAnimationFrame(frame);
}
void start().catch(error=>{
  console.error(error);
  ui.innerHTML='<div class="preview-header preview-panel">無法載入美術實驗，請確認瀏覽器支援 WebGL 2。<p><a href="./">返回遊戲</a></p></div>';
});
