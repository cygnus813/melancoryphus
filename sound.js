// 소리: 효과음과 배경 음악을 모두 코드로 만들어 낸다. 소리 파일은 없다
/* ---------- 소리를 내는 기계 ---------- */
let audio = null;                     // 처음 누를 때 만든다. 브라우저는 누르기 전에는 소리를 내지 못한다
const volume = { sfx: 7, music: 5, on: true }; // 0~10
try { Object.assign(volume, JSON.parse(localStorage.getItem('sound'))); } catch {}

function makeAudio(ctx) {
  const node = (gain, to) => { const g = ctx.createGain(); g.gain.value = gain; g.connect(to); return g; };
  const limit = ctx.createDynamicsCompressor();
  limit.threshold.value = -8; limit.knee.value = 6; limit.ratio.value = 12; limit.attack.value = .002; limit.release.value = .12; limit.connect(ctx.destination);
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  // 옛날 게임기의 네모난 파형. duty는 위로 올라가 있는 비율
  const pulse = duty => { const n = 24, re = new Float32Array(n), im = new Float32Array(n); for (let k = 1; k < n; k++) re[k] = 2 / (k * Math.PI) * Math.sin(k * Math.PI * duty); return ctx.createPeriodicWave(re, im); };
  return { ctx, noise, sfx: node(0, limit), music: node(0, limit), waves: { square: pulse(.5), thin: pulse(.25), tiny: pulse(.125) }, last: {} };
}
// 음 하나: f에서 to까지 미끄러지며 time초 동안 줄어든다
function tone(a, out, { wave = 'square', f, to = f, time = .1, vol = .2, at = 0, hold = 0, vibrato = 0 }) {
  const t = a.ctx.currentTime + at, o = a.ctx.createOscillator(), g = a.ctx.createGain();
  if (a.waves[wave]) o.setPeriodicWave(a.waves[wave]); else o.type = wave;
  o.frequency.setValueAtTime(f, t);
  if (to !== f) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + time);
  if (vibrato) { const l = a.ctx.createOscillator(), lg = a.ctx.createGain(); l.frequency.value = 5.5; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * .006, t + Math.min(.3, time)); l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + time + .02); }
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .004);
  if (hold) g.gain.setValueAtTime(vol, t + time * hold);
  g.gain.exponentialRampToValueAtTime(vol * .06, t + time); g.gain.linearRampToValueAtTime(0, t + time + .015);
  o.connect(g).connect(out); o.start(t); o.stop(t + time + .02);
}
// 쉭, 쾅 하는 소리: 걸러 낸 잡음
function hiss(a, out, { type = 'bandpass', f = 1000, to = f, q = 1, time = .1, vol = .2, at = 0, rise = .003 }) {
  const t = a.ctx.currentTime + at, s = a.ctx.createBufferSource(), b = a.ctx.createBiquadFilter(), g = a.ctx.createGain();
  s.buffer = a.noise; s.loop = true;
  b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + time);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + rise); g.gain.exponentialRampToValueAtTime(vol * .06, t + time); g.gain.linearRampToValueAtTime(0, t + time + .015);
  s.connect(b).connect(g).connect(out); s.start(t, Math.random() * .5); s.stop(t + time + .02);
}

/* ---------- 효과음 ---------- */
// t는 음, h는 잡음. gap초 안에는 같은 소리를 다시 내지 않는다
const SFX = {
  slash: { h: [{ f: 900, to: 4200, time: .13, vol: .5, rise: .03 }] },
  reap: { h: [{ f: 500, to: 2600, time: .2, vol: .55, rise: .05 }], t: [{ wave: 'triangle', f: 150, to: 70, time: .18, vol: .26 }] },
  nova: { h: [{ type: 'lowpass', f: 1100, to: 90, time: .45, vol: .7 }], t: [{ wave: 'sawtooth', f: 220, to: 48, time: .4, vol: .13 }, { wave: 'triangle', f: 98, to: 36, time: .4, vol: .36 }] },
  spin: { h: [{ f: 500, to: 3600, time: .34, vol: .55, rise: .1 }], t: [{ wave: 'triangle', f: 180, to: 420, time: .3, vol: .14 }] },
  lance: { h: [{ f: 2600, to: 900, time: .11, vol: .45, rise: .01 }], t: [{ wave: 'triangle', f: 520, to: 200, time: .1, vol: .2 }] },
  chakram: { h: [{ f: 1800, to: 4600, time: .16, vol: .32, rise: .03 }], t: [{ wave: 'sine', f: 1175, to: 1568, time: .14, vol: .12 }] },
  frost: { h: [{ type: 'highpass', f: 5200, to: 1800, time: .35, vol: .24 }], t: [1568, 1175, 880].map((f, i) => ({ wave: 'sine', f, time: .2, vol: .12, at: i * .05 })) },
  flask: { h: [{ f: 700, to: 2200, time: .14, vol: .26, rise: .04 }] },
  glass: { gap: .06, h: [{ type: 'highpass', f: 4200, to: 6800, time: .09, vol: .26 }], t: [{ wave: 'thin', f: 2637, to: 1760, time: .06, vol: .06 }, { wave: 'sine', f: 300, to: 110, time: .16, vol: .16, at: .03 }] },
  spread: { gap: .14, t: [{ wave: 'sine', f: 190, to: 420, time: .1, vol: .12 }, { wave: 'sine', f: 260, to: 560, time: .08, vol: .08, at: .06 }] },
  freeze: { gap: .12, t: [2093, 1568].map((f, i) => ({ wave: 'thin', f, time: .08, vol: .08, at: i * .04 })), h: [{ type: 'highpass', f: 3800, to: 6000, time: .08, vol: .2 }] },
  needle: { t: [{ wave: 'tiny', f: 1320, to: 700, time: .09, vol: .1 }], h: [{ f: 3600, to: 1800, time: .05, vol: .14 }] },
  raise: { gap: .15, t: [{ wave: 'triangle', f: 90, to: 260, time: .35, vol: .2 }, { wave: 'thin', f: 392, to: 311, time: .3, vol: .06 }] },
  dollDown: { gap: .1, h: [{ type: 'lowpass', f: 900, to: 250, time: .14, vol: .3 }], t: [{ wave: 'thin', f: 520, to: 180, time: .16, vol: .09 }] },
  bolt: { t: [{ wave: 'thin', f: 880, to: 420, time: .12, vol: .13 }] },
  fireball: { h: [{ type: 'lowpass', f: 500, to: 1800, time: .26, vol: .5, rise: .05 }], t: [{ wave: 'triangle', f: 260, to: 130, time: .22, vol: .2 }] },
  orbs: { t: [{ wave: 'tiny', f: 1040, to: 620, time: .08, vol: .12 }, { wave: 'tiny', f: 1240, to: 740, time: .08, vol: .1, at: .04 }] },
  shot: { h: [{ f: 3200, to: 1300, time: .07, vol: .3 }], t: [{ wave: 'triangle', f: 640, to: 240, time: .07, vol: .22 }] },
  power: { h: [{ f: 1200, to: 4200, time: .22, vol: .4, rise: .02 }], t: [{ wave: 'thin', f: 330, to: 990, time: .2, vol: .13 }] },
  spirit: { t: [{ wave: 'sine', f: 740, to: 1180, time: .13, vol: .16 }, { wave: 'sine', f: 988, to: 1480, time: .13, vol: .1, at: .04 }] },
  rain: { h: [0, .05, .1, .14].map((at, i) => ({ f: 2600 - i * 300, to: 800, time: .08, vol: .32, at })) },
  electric: { gap: .09, h: [{ type: 'highpass', f: 2400, to: 5200, time: .14, vol: .22 }], t: [{ wave: 'sawtooth', f: 1500, to: 160, time: .13, vol: .1 }, { wave: 'square', f: 240, to: 900, time: .06, vol: .08, at: .05 }] },
  explode: { h: [{ type: 'lowpass', f: 1500, to: 120, time: .38, vol: .75 }], t: [{ wave: 'triangle', f: 150, to: 42, time: .3, vol: .4 }] },
  hit: { gap: .06, h: [{ f: 1500, to: 600, time: .05, vol: .28 }], t: [{ wave: 'square', f: 210, to: 110, time: .05, vol: .09 }] },
  kill: { gap: .07, t: [{ wave: 'thin', f: 420, to: 90, time: .13, vol: .13 }], h: [{ type: 'lowpass', f: 1800, to: 300, time: .1, vol: .24 }] },
  hurt: { t: [{ wave: 'square', f: 300, to: 90, time: .2, vol: .22 }], h: [{ type: 'lowpass', f: 1200, to: 200, time: .16, vol: .45 }] },
  ward: { t: [523, 784].map((f, i) => ({ wave: 'sine', f, time: .25, vol: .16, at: i * .07 })) },
  block: { t: [{ wave: 'sine', f: 1568, to: 1175, time: .28, vol: .2 }, { wave: 'thin', f: 784, to: 392, time: .16, vol: .1 }] },
  shard: { gap: .045, t: [{ wave: 'thin', f: 988, time: .07, vol: .1 }] },
  gem: { t: [1047, 1568, 2093].map((f, i) => ({ wave: 'sine', f, time: .22, vol: .17, at: i * .05 })) },
  potion: { t: [392, 523, 659, 784].map((f, i) => ({ wave: 'sine', f, time: .16, vol: .2, at: i * .06 })) },
  dagger: { gap: .05, h: [{ type: 'highpass', f: 3200, to: 6400, time: .07, vol: .16 }] },
  shade: { h: [{ f: 500, to: 4200, time: .16, vol: .42, rise: .03 }], t: [{ wave: 'triangle', f: 520, to: 130, time: .16, vol: .16 }] },
  burst: { gap: .06, t: [{ wave: 'thin', f: 1760, to: 440, time: .14, vol: .12 }], h: [{ f: 2600, to: 500, time: .16, vol: .3 }] },
  blade: { gap: .05, h: [{ type: 'highpass', f: 1600, to: 4600, time: .13, vol: .24, rise: .02 }] },
  recall: { h: [{ type: 'bandpass', f: 700, to: 5200, time: .34, vol: .5, rise: .12 }], t: [{ wave: 'triangle', f: 520, to: 1560, time: .3, vol: .1 }] },
  sheathe: { gap: .1, h: [{ type: 'highpass', f: 4200, to: 1800, time: .08, vol: .28 }], t: [{ wave: 'sine', f: 2349, time: .22, vol: .07 }] },
  hum: { gap: .2, t: [{ wave: 'sine', f: 988, to: 960, time: .26, vol: .035 }], h: [{ type: 'highpass', f: 3000, to: 5000, time: .1, vol: .06 }] },
  coffin: { gap: .2, h: [{ type: 'bandpass', f: 260, to: 900, time: .34, vol: .4, rise: .12 }], t: [{ wave: 'square', f: 1480, to: 1320, time: .05, vol: .03 }] },
  snatch: { h: [{ type: 'bandpass', f: 380, to: 2100, time: .3, vol: .6, rise: .08 }], t: [{ wave: 'square', f: 1760, to: 1480, time: .07, vol: .05 }, { wave: 'triangle', f: 150, to: 70, time: .2, vol: .2 }] },
  bury: { gap: .1, h: [{ type: 'lowpass', f: 1700, to: 110, time: .5, vol: .7 }], t: [{ wave: 'sine', f: 392, to: 784, time: .5, vol: .12 }, { wave: 'triangle', f: 96, to: 40, time: .4, vol: .4 }] },
  cleave: { gap: .06, h: [{ type: 'bandpass', f: 900, to: 3400, time: .16, vol: .5, rise: .03 }] },
  fan: { gap: .06, h: [{ type: 'bandpass', f: 1500, to: 500, time: .32, vol: .42, rise: .08 }] },
  shout: { gap: .08, h: [{ type: 'lowpass', f: 700, to: 160, time: .24, vol: .5 }], t: [{ wave: 'sawtooth', f: 190, to: 120, time: .22, vol: .12 }] },
  swap: { t: [{ wave: 'triangle', f: 660, to: 990, time: .12, vol: .14 }, { wave: 'square', f: 1320, to: 1980, time: .1, vol: .035 }], h: [{ type: 'highpass', f: 2600, to: 5200, time: .1, vol: .16 }] },
  hammer: { h: [{ f: 300, to: 1500, time: .16, vol: .3, rise: .1 }] },
  clang: { gap: .08, h: [{ type: 'lowpass', f: 1300, to: 90, time: .26, vol: .7 }], t: [{ wave: 'triangle', f: 120, to: 44, time: .24, vol: .4 }, { wave: 'square', f: 1245, to: 1180, time: .16, vol: .05 }, { wave: 'sine', f: 2093, time: .3, vol: .07 }] },
  shoulder: { h: [{ type: 'lowpass', f: 500, to: 1900, time: .22, vol: .5, rise: .04 }], t: [{ wave: 'triangle', f: 150, to: 70, time: .18, vol: .24 }] },
  pillar: { gap: .1, h: [{ type: 'lowpass', f: 1500, to: 120, time: .38, vol: .75 }] },
  slag: { gap: .1, h: [{ f: 1800, to: 500, time: .12, vol: .2 }] },
  hands: { gap: .1, t: [{ wave: 'tiny', f: 1480, to: 1180, time: .035, vol: .07 }], h: [{ f: 2600, to: 1200, time: .05, vol: .16 }] },
  bell: { gap: .1, t: [{ wave: 'sine', f: 392, time: .9, vol: .22 }, { wave: 'sine', f: 942, time: .5, vol: .1 }, { wave: 'triangle', f: 196, time: .7, vol: .14 }] },
  rewind: { h: [{ f: 4200, to: 500, time: .4, vol: .3, rise: .2 }], t: [1568, 1175, 880, 659, 440].map((f, i) => ({ wave: 'thin', f, to: f * 1.2, time: .07, vol: .1, at: i * .06 })) },
  seed: { h: [{ f: 1100, to: 2600, time: .07, vol: .2 }], t: [{ wave: 'triangle', f: 420, to: 760, time: .07, vol: .16 }] },
  bloom: { gap: .1, t: [{ wave: 'sine', f: 330, to: 740, time: .18, vol: .13 }, { wave: 'sine', f: 494, to: 990, time: .14, vol: .08, at: .07 }] },
  bite: { gap: .12, h: [{ type: 'lowpass', f: 1600, to: 400, time: .06, vol: .26 }], t: [{ wave: 'square', f: 190, to: 90, time: .05, vol: .07 }] },
  prune: { gap: .1, h: [{ type: 'highpass', f: 3000, to: 5200, time: .06, vol: .2 }, { f: 1400, to: 700, time: .12, vol: .2, at: .04 }] },
  puff: { gap: .1, h: [{ type: 'lowpass', f: 1300, to: 260, time: .26, vol: .36, rise: .03 }], t: [{ wave: 'sine', f: 520, to: 240, time: .18, vol: .1 }] },
  stream: { h: [{ f: 1500, to: 3400, time: .16, vol: .26, rise: .03 }], t: [{ wave: 'sine', f: 620, to: 1040, time: .1, vol: .07 }] },
  gale: { gap: .3, h: [{ f: 500, to: 1900, time: 1.1, vol: .34, rise: .5 }, { type: 'highpass', f: 2600, to: 4200, time: .9, vol: .1, rise: .4, at: .15 }] },
  tide: { h: [{ type: 'lowpass', f: 350, to: 2400, time: .6, vol: .7, rise: .2 }], t: [{ wave: 'triangle', f: 70, to: 130, time: .5, vol: .3 }] },
  splash: { gap: .1, h: [{ f: 2400, to: 500, time: .32, vol: .5 }], t: [{ wave: 'triangle', f: 130, to: 50, time: .22, vol: .24 }] },
  tendril: { gap: .1, h: [{ type: 'lowpass', f: 700, to: 220, time: .2, vol: .34, rise: .04 }], t: [{ wave: 'triangle', f: 95, to: 210, time: .18, vol: .16 }] },
  ready: { t: [{ wave: 'sine', f: 660, to: 990, time: .09, vol: .09 }] },
  dash: { h: [{ f: 700, to: 2600, time: .2, vol: .4, rise: .05 }] },
  charge: { h: [{ type: 'lowpass', f: 400, to: 2200, time: .3, vol: .55, rise: .06 }], t: [{ wave: 'square', f: 110, to: 260, time: .26, vol: .14 }] },
  ult: { h: [{ f: 300, to: 5200, time: .5, vol: .5, rise: .3 }], t: [392, 587, 784, 1175].map((f, i) => ({ wave: 'square', f, time: i === 3 ? .5 : .1, vol: .13, at: i * .06, hold: .4 })) },
  drum: { gap: .15, h: [{ type: 'lowpass', f: 500, to: 90, time: .22, vol: .6 }], t: [0, .16].map(at => ({ wave: 'sine', f: 130, to: 48, time: .26, vol: .5, at })) },
  slam: { gap: .1, h: [{ type: 'lowpass', f: 900, to: 70, time: .5, vol: .85 }], t: [{ wave: 'triangle', f: 110, to: 32, time: .42, vol: .5 }] },
  enemyShot: { gap: .08, t: [{ wave: 'thin', f: 520, to: 260, time: .1, vol: .09 }] },
  bones: { gap: .08, h: [0, .04, .09].map((at, i) => ({ f: 2400 - i * 500, to: 900, time: .04, vol: .22, at })) },
  lick: { h: [{ f: 700, to: 3000, time: .12, vol: .45 }], t: [{ wave: 'triangle', f: 180, to: 620, time: .12, vol: .24 }] },
  dive: { h: [{ type: 'lowpass', f: 1400, to: 140, time: .5, vol: .5, rise: .05 }], t: [{ wave: 'sine', f: 320, to: 70, time: .45, vol: .2 }] },
  wail: { gap: .2, t: [{ wave: 'thin', f: 880, to: 466, time: .75, vol: .11, vibrato: 1 }, { wave: 'sine', f: 932, to: 494, time: .75, vol: .12, vibrato: 1 }] },
  roar: { t: [{ wave: 'sawtooth', f: 150, to: 58, time: .8, vol: .24 }, { wave: 'square', f: 98, to: 44, time: .8, vol: .16, at: .05 }], h: [{ type: 'lowpass', f: 700, to: 160, time: .8, vol: .4, rise: .1 }] },
  levelup: { t: [523, 659, 784, 1047].map((f, i) => ({ wave: 'square', f, time: i === 3 ? .34 : .1, vol: .14, at: i * .075, hold: .4 })) },
  pick: { t: [{ wave: 'square', f: 659, time: .06, vol: .13 }, { wave: 'square', f: 988, time: .14, vol: .13, at: .06 }] },
  promote: { t: [392, 523, 659, 784, 1047, 1319].flatMap((f, i) => [{ wave: 'square', f, time: i === 5 ? .6 : .13, vol: .13, at: i * .09, hold: .4 }, { wave: 'triangle', f: f / 2, time: i === 5 ? .6 : .13, vol: .16, at: i * .09 }]) },
  click: { t: [{ wave: 'square', f: 520, to: 700, time: .045, vol: .1 }] },
  win: { t: [[523, 0], [523, .14], [523, .28], [698, .42], [659, .7], [698, .84], [784, .98], [1047, 1.26]].flatMap(([f, at], i) => [{ wave: 'square', f, time: i === 7 ? 1.1 : .24, vol: .14, at, hold: .5 }, { wave: 'thin', f: f * .75, time: i === 7 ? 1.1 : .24, vol: .07, at, hold: .5 }, { wave: 'triangle', f: f / 4, time: i === 7 ? 1.1 : .24, vol: .25, at }]) },
  lose: { t: [[440, 0], [392, .28], [349, .56], [294, .84]].flatMap(([f, at], i) => [{ wave: 'square', f, time: i === 3 ? 1.2 : .3, vol: .13, at, hold: .4 }, { wave: 'triangle', f: f / 2, time: i === 3 ? 1.2 : .3, vol: .22, at }]) },
};
let shardStep = 0, shardAt = 0;
function sound(name) {
  if (!audio || !volume.on || !volume.sfx || audio.ctx.state !== 'running') return;
  const s = SFX[name], now = audio.ctx.currentTime;
  if (now - (audio.last[name] ?? -1) < (s.gap || .03)) return;
  audio.last[name] = now;
  let up = 1 + (Math.random() - .5) * (s.gap ? .12 : .05); // 조금씩 달라야 덜 지겹다
  if (name === 'shard') { shardStep = now - shardAt < .5 ? Math.min(shardStep + 1, 12) : 0; shardAt = now; up = 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28][shardStep] / 12); } // 이어서 모으면 음이 올라간다
  if (/levelup|promote|win|lose|pick|potion|gem/.test(name)) up = 1;
  for (const v of s.t || []) tone(audio, audio.sfx, { ...v, f: v.f * up, to: (v.to || v.f) * up });
  for (const v of s.h || []) hiss(audio, audio.sfx, v);
}

/* ---------- 배경 음악 ---------- */
// chords: 마디마다 화음, lead: 가락(음/길이, 16이 한 마디, -는 쉼), bass와 arp: 16칸에 울리는 화음의 몇 번째 음인지, drum: k 큰북, s 작은북, h 하이햇
const FOREST = {
  chords: 'Dm A# C Am Dm A# Gm A F C Dm A# F C Gm A'.split(' '),
  lead: 'a4/4 d5/2 e5/2 f5/6 e5/2  d5/6 c5/2 a#4/8  c5/4 e5/2 f5/2 g5/6 f5/2  e5/6 d5/2 c5/4 a4/4  a4/4 d5/2 e5/2 f5/4 a5/4  g5/2 f5/6 d5/8  a#4/4 d5/4 g5/4 f5/4  e5/8 c#5/4 a4/4 '
    + 'f5/4 a5/4 c6/6 a5/2  g5/6 e5/2 c5/8  d5/4 f5/4 a5/6 g5/2  f5/8 d5/8  a5/4 g5/2 f5/2 c5/8  e5/4 g5/4 c6/8  a#5/4 a5/4 g5/4 f5/4  e5/4 c#5/4 a4/8',
  bass: '0..00.0.0..00.2.', arp: '0.1.2.1.3.2.1.2.', drum: 'k.h.s.h.k.hks.h.',
};
const SONGS = {
  title: { bpm: 80, chords: 'Am F C G Am F E E'.split(' '), soft: true,
    lead: 'e5/8 c5/4 a4/4  a5/8 f5/4 c5/4  g5/12 e5/4  d5/16  e5/8 a5/8  c6/6 b5/2 a5/8  g#5/8 b5/8  e5/16', bass: '0.......2.......', arp: '0.1.2.3.2.1.2.1.', drum: '................' },
  forest1: { ...FOREST, bpm: 112 },
  forest2: { ...FOREST, bpm: 118, key: -2, bass: '0.0.0.0.0.0.2.2.', drum: 'k.hhs.h.k.kks.hh' },
  forest3: { ...FOREST, bpm: 124, key: -4, bass: '0.000.000.000.2.', drum: 'k.hks.hkk.hks.ss' },
  swamp: { bpm: 104, chords: 'Em Em C B Em G Am B'.split(' '),
    lead: 'e5/2 -/2 g5/2 -/2 f#5/2 e5/2 b4/4  e5/2 -/2 g5/2 -/2 b5/4 a5/2 g5/2  g5/2 -/2 e5/2 -/2 c5/4 e5/4  d#5/4 f#5/4 b4/8  e5/2 -/2 g5/2 -/2 f#5/2 e5/2 b4/4  d5/2 -/2 g5/2 -/2 b5/8  c6/4 b5/2 a5/2 e5/4 a5/4  b5/4 a5/2 f#5/2 d#5/8',
    bass: '0..2..0...0.2...', arp: '..1...2...1...3.', drum: 'k...s..k..k.s.h.' },
  // 묘지: 느린 종소리 같은 가락에서 시작해, 안으로 들어갈수록 빠르고 무거워진다
  grave1: { bpm: 96, chords: 'Am Am F E Am C Dm E'.split(' '),
    lead: 'a4/6 c5/2 e5/8  d5/4 c5/4 b4/2 c5/2 a4/4  f4/6 a4/2 c5/8  b4/4 g#4/4 e4/8  a4/6 c5/2 e5/6 g5/2  g5/4 e5/4 c5/8  d5/4 f5/4 a5/6 f5/2  e5/8 g#4/8',
    bass: '0.....0...2.....', arp: '0...2...1...3...', drum: 'k.......s..k....' },
  grave2: { bpm: 108, key: -1, chords: 'Am A# Am E F Dm A# E'.split(' '),
    lead: 'a4/2 -/2 e5/2 -/2 d#5/4 e5/4  f5/6 d5/2 a#4/8  a4/2 -/2 e5/2 -/2 c5/4 a4/4  g#4/4 b4/4 e5/8  a5/4 f5/2 c5/2 f5/8  d5/2 -/2 f5/2 -/2 a5/4 f5/4  a#4/4 d5/4 f5/8  e5/4 d5/2 b4/2 g#4/8',
    bass: '0..0....0..2....', arp: '0.2.3.2.0.2.3.2.', drum: 'k..h..k.s..h..h.' },
  grave3: { bpm: 122, key: -3, chords: 'Am F C G Am F Dm E'.split(' '),
    lead: 'a4/2 a4/2 e5/4 d5/2 c5/2 b4/4  c5/6 a4/2 f4/4 a4/4  g4/2 c5/2 e5/4 g5/8  f#5/2 g5/2 d5/4 b4/8  a5/4 e5/2 a5/2 g5/2 e5/2 c5/4  f5/4 c5/4 a4/4 f5/4  d5/2 e5/2 f5/4 a5/8  g#5/4 e5/4 b4/8',
    bass: '0.00..0.0.00..2.', arp: '0.1.2.1.3.2.1.2.', drum: 'k.hks.h.k.kks.hs' },
  boss: { bpm: 148, chords: 'Cm Cm G# A# Cm Fm G# G'.split(' '),
    lead: 'c5/2 d#5/2 g5/4 f#5/2 g5/2 d#5/4  c5/2 d#5/2 g5/4 c6/8  g#5/4 g5/2 f5/2 d#5/4 c5/4  a#4/4 d5/4 f5/4 a#5/4  g5/2 g5/2 d#5/4 c5/2 d#5/2 g5/4  g#5/4 f5/4 c5/4 f5/4  d#5/4 c5/4 g#4/4 c5/4  b4/4 d5/4 g5/8',
    bass: '0.0.0.0.0.0.0.2.', arp: '0123012301230123', drum: 'k.h.s.hkk.k.s.hh' },
};
SONGS.swamp1 = { ...SONGS.swamp, bpm: 98, key: 3, drum: 'k...s...k...s...' };
SONGS.swamp3 = { ...SONGS.swamp, bpm: 112, key: -4, bass: '0..00.0.0..02...', drum: 'k.h.s.hkk.k.s.hh' };
// 오크 군락지: 큰북이 앞장서는 행진곡. 안으로 들어갈수록 빨라진다
SONGS.orc1 = { bpm: 112, key: 0, chords: 'Dm Dm C Dm Dm A# C A'.split(' '),
  lead: 'd5/4 d5/2 f5/2 e5/2 d5/2 a4/4  d5/4 d5/2 f5/2 g5/4 a5/4  g5/4 e5/2 g5/2 c5/8  f5/2 e5/2 d5/4 a4/8  a5/4 a5/2 g5/2 f5/4 d5/4  f5/4 d5/2 f5/2 a#5/8  g5/4 e5/4 c5/4 e5/4  c#5/4 e5/4 a4/8',
  bass: '0...0.0.0...2.0.', arp: '0...1...2...1...', drum: 'k..kk.s.k..kk.s.' };
SONGS.orc2 = { ...SONGS.orc1, bpm: 122, key: -2, bass: '0.0.0.0.0.0.2.0.', arp: '0.1.2.1.0.1.2.1.', drum: 'k.kkk.s.k.kks.ss' };
SONGS.orc3 = { ...SONGS.orc1, bpm: 132, key: -4, bass: '0.000.0.0.000.2.', arp: '0.1.2.1.3.2.1.2.', drum: 'k.kks.hkk.kks.ss' };
// 얼어붙은 왕국: 차갑고 맑은 종소리 같은 가락. 성채로 갈수록 무거워진다
SONGS.frost1 = { bpm: 104, key: 2, chords: 'Am F C G Am F Dm E'.split(' '),
  lead: 'e5/6 a5/2 g5/4 e5/4  f5/6 a5/2 c6/8  g5/4 e5/2 c5/2 e5/8  d5/4 g5/4 b5/8  a5/4 e5/4 c5/4 e5/4  f5/6 e5/2 c5/8  d5/4 f5/4 a5/6 f5/2  e5/4 g#5/4 b4/8',
  bass: '0.....0.0...2...', arp: '0.2.3.2.1.2.3.2.', drum: 'k..h..h.s..h..h.' };
SONGS.frost2 = { ...SONGS.frost1, bpm: 112, key: -1, bass: '0...0.0.0..02...', arp: '0.1.2.3.2.1.2.3.', drum: 'k..h.kh.s..h.kh.' };
SONGS.frost3 = { ...SONGS.frost1, bpm: 124, key: -3, bass: '0.0.0.0.0.00..2.', arp: '0123.1230123.123', drum: 'k.h.s.hkk.h.s.hh' };
// 핏빛 성채: 어두운 성의 오르간. 알현실에서는 몰아친다
SONGS.blood1 = { bpm: 114, key: 0, chords: 'Dm A# Gm A Dm A# C A'.split(' '),
  lead: 'd5/4 f5/2 a5/2 g#5/4 a5/4  a#5/4 a5/2 f5/2 d5/8  g5/4 a#5/4 a5/2 g5/2 d5/4  c#5/4 e5/4 a5/8  f5/2 e5/2 d5/4 a5/4 f5/4  d5/4 f5/4 a#5/8  c6/4 g5/4 e5/4 g5/4  a5/4 g5/2 e5/2 c#5/8',
  bass: '0..00.0.0..00.2.', arp: '0.1.2.1.3.1.2.1.', drum: 'k..hs..hk.khs..h' };
SONGS.blood2 = { ...SONGS.blood1, bpm: 106, key: -5, bass: '0...0...0.0.2.0.', arp: '0.2.1.2.3.2.1.2.', drum: 'k...s..hk..ks..h' };
SONGS.blood3 = { ...SONGS.blood1, bpm: 134, key: -2, bass: '0.00.00.0.00.02.', arp: '0123212301232123', drum: 'k.hks.hkk.hks.hh' };
// 섣달그믐 밤 (이벤트): 북과 종이 울리는 겨울밤의 굿판
SONGS.eve = { bpm: 126, key: 0, chords: 'Am Am G Am F G Am Am'.split(' '),
  lead: 'a4/4 c5/2 d5/2 e5/6 d5/2  c5/2 d5/2 c5/2 a4/2 g4/8  g4/4 a4/2 c5/2 d5/4 e5/4  a5/6 g5/2 e5/8  f5/4 e5/2 d5/2 c5/4 d5/4  g5/4 e5/2 d5/2 e5/8  a5/2 g5/2 e5/4 d5/2 c5/2 d5/4  a4/8 e5/4 a4/4',
  bass: '0..0.00.0..0.02.', arp: '0...2...1...2.1.', drum: 'k..kk.s.k.kk.sks' };
// 고대 골렘 유적 (경쟁전)
SONGS.ruins = { bpm: 116, key: -2, chords: 'Em Em C D Em G A B'.split(' '),
  lead: 'e5/4 b4/2 e5/2 g5/4 f#5/4  e5/6 d5/2 b4/8  c5/4 e5/4 g5/6 e5/2  d5/4 f#5/4 a5/8  b5/4 a5/2 g5/2 e5/4 g5/4  d5/6 g5/2 b5/8  c#5/4 e5/4 a5/6 g5/2  f#5/4 d#5/4 b4/8',
  bass: '0.00.0.00.0.0.2.', arp: '0.2.1.2.3.2.1.2.', drum: 'k..hs.hkk.h.s.hh' };
const NAMES = ['c', 'c#', 'd', 'd#', 'e', 'f', 'f#', 'g', 'g#', 'a', 'a#', 'b'];
const pitch = midi => 440 * 2 ** ((midi - 69) / 12);
const midiOf = n => NAMES.indexOf(n.slice(0, -1)) + 12 * (Number(n.at(-1)) + 1);
const chordOf = c => { const minor = c.endsWith('m'), root = NAMES.indexOf((minor ? c.slice(0, -1) : c).toLowerCase()); return [root, root + (minor ? 3 : 4), root + 7, root + 12]; };
// 둘이서만 하는 맵 (duo.js)
SONGS.duo1 = { ...SONGS.frost1, bpm: 110, key: 5 };
SONGS.duo2 = { ...SONGS.blood2, bpm: 112, key: 1 };
SONGS.duo3 = { ...SONGS.eve, bpm: 132, key: -3 };
for (const k in SONGS) { // 가락을 칸 번호로 풀어 놓는다
  const s = SONGS[k]; let at = 0;
  s.notes = {}; s.key ||= 0;
  for (const n of s.lead.trim().split(/\s+/)) { const [name, len] = n.split('/'); if (name !== '-') s.notes[at] = [midiOf(name) + s.key, +len]; at += +len; }
  s.length = s.chords.length * 16;
}
// 한 칸(16분음표)의 소리를 모두 낸다. at초 뒤에 울린다
function playStep(a, out, s, step, at) {
  const beat = 15 / s.bpm, i = step % 16, chord = chordOf(s.chords[step >> 4]).map(n => n + s.key), quiet = s.soft ? .7 : 1;
  const lead = s.notes[step], bass = s.bass[i], arp = s.arp[i], drum = s.drum[i];
  if (lead) tone(a, out, { wave: s.soft ? 'triangle' : 'square', f: pitch(lead[0]), time: beat * lead[1] * .96, vol: s.soft ? .2 : .1, at, hold: .55, vibrato: lead[1] > 4 });
  if (bass !== '.') tone(a, out, { wave: 'triangle', f: pitch(36 + chord[bass]), time: beat * (s.soft ? 7 : 1.8), vol: .3 * quiet, at, hold: .5 });
  if (arp !== '.') tone(a, out, { wave: 'thin', f: pitch(60 + chord[arp]), time: beat * 1.7, vol: .035, at });
  if (drum === 'k') tone(a, out, { wave: 'sine', f: 150, to: 45, time: .13, vol: .42, at });
  if (drum === 's') hiss(a, out, { f: 1900, to: 1200, q: .6, time: .11, vol: .2, at });
  if (drum === 'h') hiss(a, out, { type: 'highpass', f: 7000, time: .035, vol: .07, at });
}
let playing = null, wanted = null; // playing: { song, out, step, next }
function music(name) {
  if (wanted === name) return;
  wanted = name;
  startMusic();
}
function startMusic() {
  if (!audio) return;
  const t = audio.ctx.currentTime;
  if (playing) { const { out } = playing; out.gain.setTargetAtTime(0, t, .12); setTimeout(() => out.disconnect(), 1200); playing = null; }
  if (!wanted) return;
  const out = audio.ctx.createGain();
  out.connect(audio.music);
  playing = { song: SONGS[wanted], out, step: 0, next: t + .25 };
}
// 조금 앞의 소리까지 미리 걸어 두어, 게임이 잠깐 느려져도 박자가 밀리지 않는다
function beat() {
  if (!playing || audio.ctx.state !== 'running') return;
  const now = audio.ctx.currentTime, p = playing;
  if (p.next < now) p.next = now + .05;
  while (p.next < now + .35) {
    if (volume.on && volume.music) playStep(audio, p.out, p.song, p.step, p.next - now);
    p.next += 15 / p.song.bpm;
    p.step = (p.step + 1) % p.song.length;
  }
}
let hushed = false; // 일시정지와 카드 고르기 중에는 음악을 줄인다
function mix() {
  if (!audio) return;
  const t = audio.ctx.currentTime, on = volume.on ? 1 : 0;
  audio.sfx.gain.setTargetAtTime(on * (volume.sfx / 10) ** 1.6 * 1.8, t, .03);
  audio.music.gain.setTargetAtTime(on * (volume.music / 10) ** 1.6 * (hushed ? .4 : 1), t, .08);
}
function hush(on) { if (hushed !== on) { hushed = on; mix(); } }
function setVolume(change) {
  Object.assign(volume, change);
  try { localStorage.setItem('sound', JSON.stringify(volume)); } catch {}
  mix();
}
// 처음 누를 때 소리를 켜고, 전화나 화면 전환으로 멈췄으면 다시 켠다
function wakeAudio() {
  const make = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!make) return;
  if (!audio) { try { audio = makeAudio(new make()); } catch { return; } setInterval(beat, 90); mix(); startMusic(); }
  if (audio.ctx.state !== 'running') audio.ctx.resume?.()?.catch?.(() => {});
}
