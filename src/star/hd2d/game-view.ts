import * as T from 'three';
import { OcclusionView } from './occlusion-view';
import { maps } from '../maps';
import type { Scene, SceneView } from '../scene';
import { lightActors } from './actors';
import { lightWorld } from './lighting';
import { CameraDirector, type Point, type Pose } from './director';
import { homeShot, view, villageShots } from './shots';
import { createPost } from './post';
import { FrameBudget, tiers } from './quality';
import { BattleView } from './battle-view';
import type { Visuals } from './settings';
import { applyPose, releaseBuffers } from './camera';

export class GameView implements SceneView {
  readonly camera = new T.PerspectiveCamera(28, 1, .5, 155);
  readonly budget: FrameBudget;
  readonly arena: BattleView;
  readonly occlusion: OcclusionView;
  private lighting: ReturnType<typeof lightWorld>;
  private actors?: ReturnType<typeof lightActors>;
  private source?: T.Sprite;
  private post?: ReturnType<typeof createPost>;
  private director = new CameraDirector();
  private pose?: Pose;
  private time: number;
  private dt = 0;
  private distance = 0;
  private lift = .08;
  private dialogue = '';
  private previousDialogue = '';
  private width = 0;
  private height = 0;
  private lost = false;
  get suspended() { return this.lost; }
  private sunrise = false;
  private currentMap = '';
  private enabled = true;
  private depthTarget = new T.Vector3();

  constructor(private world: Scene, readonly settings: Visuals,
    private notify: (text: string) => void, sound: (effect: string) => void) {
    this.budget = new FrameBudget(settings.quality);
    this.time = settings.timeOfDay;
    this.lighting = lightWorld(world);
    this.occlusion = new OcclusionView(world);
    this.arena = new BattleView(world.renderer, settings, sound);
    world.view = this;
    world.renderer.shadowMap.enabled = true;
    world.canvas.addEventListener('webglcontextlost', e => {
      e.preventDefault();
      this.lost = true;
      this.post?.dispose();
      this.post = undefined;
      this.occlusion.dispose();
      releaseBuffers(world.scene);
      this.arena.suspend();
      this.notify('繪圖裝置中斷，正在等待恢復');
    });
    world.canvas.addEventListener('webglcontextrestored', () => {
      this.width = 0;
      this.lost = false;
      this.enabled = true;
      this.budget.reset();
      this.notify('畫面已恢復');
    });
  }

  get cinematic() { return this.settings.cinematic && !this.settings.reduced; }
  reset() {
    this.director.clear();
    this.previousDialogue = '';
    this.pose = undefined;
    this.distance = 0;
    this.time = this.settings.timeOfDay;
    this.budget.reset(this.settings.quality);
  }

  // Only sample frames actually drawn. A slow GPU may reduce this session's
  // effective quality without ever changing the preferred tier in storage.
  begin(delta: number, dt: number, dialogue: string, sunrise: boolean, battle: boolean) {
    if (this.lost) return false;
    this.dt = dt;
    this.dialogue = dialogue;
    this.sunrise = sunrise;
    const { canvas, renderer } = this.world;
    if (this.budget.sample(delta)) this.notify('已自動調整為' + tiers[this.budget.current].name + '畫質');
    const tier = tiers[this.budget.current];
    const w = Math.max(1, canvas.clientWidth), h = Math.max(1, canvas.clientHeight);
    const ratio = Math.min(devicePixelRatio, tier.ratio, Math.sqrt(tier.pixels / (w * h)));
    if (w !== this.width || h !== this.height || renderer.getPixelRatio() !== ratio) {
      this.width = w;
      this.height = h;
      this.camera.aspect = w / h;
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
      this.post?.resize(w, h);
    }
    if (battle) {
      this.arena.draw(dt, this.budget.current);
      return false;
    }
    return true;
  }

  // Scene updates its actors and the authored conversation anchors first.
  // Compute the camera before occlusion, then use that same projection for input.
  prepare() {
    const world = this.world, options = this.settings;
    if (this.source !== world.hero) {
      this.source = world.hero;
      this.actors = lightActors(world, false);
    }
    if (this.currentMap !== world.map) {
      this.currentMap = world.map;
      this.distance = 0;
      this.director.clear();
      this.pose = undefined;
    }
    const intro = this.dialogue === 'intro' && world.map === 'square';
    const speaking = !!this.dialogue && !intro && this.cinematic;
    const inside = maps[world.map].inside;
    const aspect = this.camera.aspect;
    const range = speaking ? (this.dialogue === 'sunrise' ? 23 : 17.8) : inside ? 20.8 : 22.8;
    const distance = range * Math.max(1, (speaking ? .72 : .95) / aspect);
    const offset = speaking ? .46 : .08;
    this.lift = !this.distance || options.reduced ? offset : T.MathUtils.damp(this.lift, offset, 6, this.dt);
    this.distance = !this.distance || options.reduced ? distance : T.MathUtils.damp(this.distance, distance, 6, this.dt);
    const target: Point = [world.focus.x, world.focus.y + this.lift, world.focus.z];
    const aim = this.depthTarget;
    if (!this.pose || !speaking || options.reduced) aim.fromArray(target);
    else aim.lerp(new T.Vector3().fromArray(target), 1 - Math.exp(-this.dt * 5));
    const home: Pose = {
      ...view(target, this.distance, options.pitch, world.angle), fov: options.fov,
      focusTarget: aim.toArray(), focusBandWidth: options.focusBandWidth, blurStrength: options.blurStrength,
    };
    if (!this.cinematic) this.director.clear();
    else if (intro && this.previousDialogue !== 'intro') {
      const hero = world.hero.position.clone();
      hero.y += .4;
      const sequence = villageShots(home, hero.toArray(), aspect, 0);
      this.director.play(this.pose ?? home, sequence, true);
    } else if (!intro && this.previousDialogue === 'intro' && this.pose) {
      this.director.play(this.pose, [homeShot(home, .55)], true);
    }
    this.previousDialogue = this.dialogue;
    this.pose = this.director.update(this.dt, home);
    applyPose(this.camera, this.pose);
    this.actors!.hero.flipX = options.flipX;
    this.actors!.update(this.camera, false, this.dt);
  }

  draw() {
    const o = this.settings;
    // The final dawn is a story cue. It never overwrites the user's time preset.
    this.time = T.MathUtils.damp(this.time, this.sunrise ? .405 : o.timeOfDay, 2.2, this.dt);
    const night = this.lighting(this.time, this.camera, this.budget.current);
    this.occlusion.update(this.camera, this.actors!.hero.mesh, o.occlusion, this.budget.current, o.reduced, this.dt);
    this.occlusion.render(this.camera, () => this.renderScene(night));
  }

  private renderScene(night: number) {
    const { renderer, scene } = this.world;
    const o = this.settings;
    if (this.enabled) {
      try {
        if (!renderer.extensions.has('EXT_color_buffer_float') && !renderer.extensions.has('EXT_color_buffer_half_float'))
          throw new Error('HDR render targets unavailable');
        this.post ??= createPost(renderer, scene, this.camera);
        const lens = this.budget.current === 'low' && o.mode === 'depth' ? { ...o, mode: 'tilt' as const } : o;
        this.post.render(this.pose!, lens, night, this.dt, o.strength);
        return;
      } catch (error) {
        console.warn('HD-2D 後製無法使用', error);
        this.enabled = false;
        this.post?.dispose();
        this.post = undefined;
        this.notify('此裝置無法使用後製，已保留透視與光影');
      }
    }
    renderer.setRenderTarget(null);
    renderer.clear();
    renderer.render(scene, this.camera);
  }
}
