// Render the original chamber arrangements. Pass track IDs to render only selected songs.
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, unlinkSync } from 'node:fs';
const destination = new URL('../src/assets/score/', import.meta.url);
mkdirSync(destination, { recursive: true });
const scores = [
  ['star', 80, 50, '05340634', '4698764298645210', '2345'],
  ['bell', 62, 45, '04530251', '7--4--2-3---1---', '70'],
  ['square', 94, 48, '03540534', '0246724543210210', '0472'],
  ['bread', 79, 53, '30450241', '4210212042467532', '0241'],
  ['grove', 102, 50, '40530214', '0479-8762414-210', '0412'],
  ['duel', 136, 47, '05043654', '0244576787564212', '0204'],
  ['wood', 125, 43, '01540314', '7007088954532124', '0442'],
  ['lost', 69, 50, '54230140', '974-082-764-4210', '4120'],
  ['tide', 74, 48, '50214530', '974-524-697-42-0', '4027'],
  ['rail', 111, 47, '03145420', '047676420242-450', '00427204'],
  ['wind', 87, 53, '40523514', '742-454-20-2467-', '04790424'],
  ['ink', 65, 46, '24513054', '2-4-72-10-4-54-2', '4704'],
  ['eclipse', 142, 42, '04051354', '0775678907743421', '02047524'],
  ['dawn', 83, 50, '03425140', '024-67549-742-10', '02474924'],
];
const sr = 32000;
for (const [id, bpm, base, bars, tune, harp] of scores) {
  if (process.argv[2] && !process.argv.slice(2).includes(id)) continue;
  const beat = 60 / bpm,
    length = Math.round(sr * beat * 64);
  const channels = [new Float32Array(length), new Float32Array(length)];
  const freq = (degree) =>
    440 *
    2 **
      ((base +
        (id === 'dawn' ? [0, 2, 4, 5, 7, 9, 11] : [0, 2, 3, 5, 7, 8, 10])[degree % 7] +
        Math.floor(degree / 7) * 12 -
        69) /
        12);
  function note(time, hz, beats, volume, pan, voice) {
    const begin = Math.round(time * beat * sr),
      span = beats * beat;
    for (let j = 0; j < span * sr; j++) {
      const t = j / sr,
        f = t * hz * Math.PI * 2,
        a = t / span;
      const envelope =
        voice === 1
          ? Math.min(1, t * 5) * (1 - a) ** 0.7
          : Math.min(1, t * 95) * (1 - a) ** 2 * Math.exp(-t * (voice === 3 ? 8 : 1.25));
      const sample =
        voice === 3
          ? Math.sin(f * (1 + 0.6 * Math.exp(-22 * t)))
          : Math.sin(f + (voice === 1 ? 0.11 * Math.sin(32 * t) : 0)) +
            0.32 * Math.sin(f * 2.002) +
            0.15 * Math.sin(f * (voice === 2 ? 4.13 : 3)) +
            0.1 * Math.sin(f * 0.997);
      const n = (j + begin) % length;
      channels[0][n] += volume * envelope * sample * (1 - pan);
      channels[1][n] += volume * envelope * sample * (1 + pan);
    }
  }
  for (let i = 0; i < 16; i++) {
    const root = Number(bars[i % 8]),
      rush = bpm >= 120;
    for (const k of [0, 2, 4]) note(i * 4, freq(root + k) / 2, 5.3, 0.069, (k - 2) * 0.18, 1);
    for (let j = 0; j < 8; j++) {
      const t = i * 4 + j * 0.5,
        n = tune[(i * 4 + (j >> 1)) % 16];
      note(t, freq(root + Number(harp[j % harp.length])), 2, 0.052, j % 2 ? 0.3 : -0.3, 0);
      if (j % 2 === 0 && n !== '-')
        note(
          t,
          freq(+n + (i >= 8 ? 7 : 0)),
          2.8,
          0.106,
          0.09,
          ['star', 'bell', 'grove', 'lost', 'tide', 'ink', 'dawn'].includes(id) ? 2 : 0,
        );
      if (rush && j % 3 === 0) note(t, 67, 0.86, 0.135, 0, 3);
      if (j === 0 || (rush && j === 4)) note(t, freq(root) / 2, 2.5, 0.16, -0.08, 0);
      if (j === 3 && i % 2 === 0) note(t, freq(root + 11), 4, 0.046, -0.45, 2);
    }
  }
  const data = new Float32Array(length * 2);
  channels.forEach((ch, k) =>
    ch.forEach(
      (v, i) =>
        (data[2 * i + k] = Math.tanh(
          v + ch[(length + i - Math.round(sr * (0.32 + 0.1 * k))) % length] * 0.24,
        )),
    ),
  );
  if (!data.every(Number.isFinite)) throw Error(id);
  const raw = new URL(id + '-' + process.pid + '.raw', destination);
  writeFileSync(raw, Buffer.from(data.buffer), { flag: 'wx' });
  const cmd = spawnSync('ffmpeg', [
    '-loglevel',
    'error',
    '-y',
    '-f',
    'f32le',
    '-ar',
    String(sr),
    '-ac',
    '2',
    '-i',
    raw.pathname,
    '-b:a',
    '96k',
    new URL(id + '.mp3', destination).pathname,
  ]);
  unlinkSync(raw);
  if (cmd.status !== 0) throw Error(cmd.error?.message ?? cmd.stderr.toString());
  console.log(id, length / sr);
}
