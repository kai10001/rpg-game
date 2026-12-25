import type { Settings } from './state';
const tracks = import.meta.glob<string>('../assets/score/*.mp3', { eager: true, import: 'default' });
export class Sound {
  private ctx?: AudioContext;
  private volume?: GainNode;
  private ambience?: GainNode;
  private music?: GainNode;
  private song?: HTMLAudioElement;
  private zone = '';
  constructor() {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        void this.ctx?.suspend().catch(() => {});
        this.song?.pause();
      } else {
        this.resume();
      }
    });
  }
  private resume() {
    void this.ctx?.resume().catch(() => {});
    if (this.song?.paused) void this.song.play().catch(() => {});
  }
  start(settings: Settings) {
    if (this.ctx) return this.resume();
    try {
      this.ctx = new AudioContext();
    } catch {
      return;
    }
    const ac = this.ctx;
    this.volume = ac.createGain();
    this.volume.connect(ac.destination);
    this.ambience = ac.createGain();
    this.ambience.connect(ac.destination);
    const noise = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
    const values = noise.getChannelData(0);
    for (let i = 0; i < values.length; i++) values[i] = Math.random() - 0.5;
    const stream = ac.createBufferSource();
    stream.buffer = noise;
    stream.loop = true;
    const filter = ac.createBiquadFilter();
    filter.frequency.value = 630;
    stream.connect(filter);
    filter.connect(this.ambience);
    stream.start();
    this.change('star', settings);
  }
  change(id: string, s: Settings) {
    const ac = this.ctx;
    if (!ac) return;
    const now = ac.currentTime;
    this.volume!.gain.value = s.fx / 450;
    this.ambience!.gain.value = ['square', 'grove', 'wood'].includes(id) ? s.ambient / 380 : 0;
    if (id !== this.zone) {
      const old = this.song;
      if (old) {
        const gain = this.music!;
        gain.gain.setTargetAtTime(0, now, 0.16);
        setTimeout(() => {
          old.pause();
          old.removeAttribute('src');
          old.load();
          gain.disconnect();
        }, 850);
      }
      this.zone = id;
      const song = (this.song = new Audio(tracks['../assets/score/' + id + '.mp3']));
      song.loop = true;
      const mix = (this.music = ac.createGain());
      mix.gain.value = 0;
      ac.createMediaElementSource(song).connect(mix);
      mix.connect(ac.destination);
      if (!document.hidden) void song.play().catch(() => {});
    }
    this.music!.gain.setTargetAtTime(s.music / 100, now, 0.22);
  }
  tone(freq = 710, duration = 0.16, delay = 0, kind: OscillatorType = 'sine') {
    const ac = this.ctx;
    if (!ac) return;
    const t = ac.currentTime + delay,
      g = ac.createGain(),
      o = ac.createOscillator();
    o.type = kind;
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(kind === 'triangle' ? freq * 0.34 : freq * 0.99, t + duration);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.44, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, t + duration);
    o.connect(g);
    g.connect(this.volume!);
    o.start(t);
    o.onended = () => {
      o.disconnect();
      g.disconnect();
    };
    o.stop(t + duration);
  }
  bell(freq = 440) {
    this.tone(freq, 2);
    this.tone(freq * 2.02, 1.2, 0.02);
    this.tone(freq * 3.1, 0.42);
  }
}
