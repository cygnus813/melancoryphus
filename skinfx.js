// 의상의 공격 이펙트. 영웅과 전설 의상(fx가 있는 것)을 입으면 공격의 색이 바뀌고 조각이 흩날린다
// 겉모습만 바꾼다. 피해, 범위, 난수(Math.random)는 건드리지 않는다. fx.js의 FX에 더해진다

// 흩날리는 조각. 숫자는 의상의 ink에서 고르는 색(0 어두운 색 ~ 3 가장 밝은 색)
const CHARMS = {
  snow: ['..3..', '3.3.3', '.323.', '3.3.3', '..3..'],
  star: ['..3..', '..2..', '32223', '.222.', '.2.2.'],
  gift: ['.2.2.', '..2..', '11211', '22222', '11211', '11211'],
  bell: ['..3..', '.222.', '.222.', '12221', '11111', '..3..'],
  leaf: ['1.1..', '1111.', '.1221', '11211', '.1.1.'],
  feather: ['...33', '..332', '.332.', '332..', '3....'],
  shard: ['..3..', '.332.', '.321.', '.211.', '..1..'],
  butterfly: ['22.22', '12321', '.131.', '22.22'],
  bat: ['1...1', '11011', '11111', '.1.1.'],
  flame: ['..1..', '.12..', '.121.', '12321', '.131.'],
  cookie: ['.111.', '12131', '11111', '13121', '.111.'],
  moon: ['.33..', '33...', '32...', '32..2', '.222.'],
  lantern: ['..1..', '.333.', '33333', '.222.', '..2..'],
  petal: ['.22.', '2332', '2332', '.22.'],
  candy: ['.33.', '2..3', '...2', '...3', '...2'],
};
// 전설 의상이 바꾸는 탄의 모양 [그림]. 숫자는 위와 같다
const SKIN_SHOTS = {
  bauble: ['....33....', '...3223...', '..111111..', '.11331111.', '1133111111', '2222222222', '3232323232', '1111111110', '.11111100.', '..111000..'],
};
const hex = n => '#' + n.toString(16).padStart(6, '0');

Object.assign(FX, {
  wearFx(costume) {
    this.skin = costume?.fx ? { ...costume.fx, id: costume.id, legend: costume.cost === 'legend' } : null;
    this.dressed = !!costume;
  },
  // 우리 편 효과의 색: 이펙트가 있는 의상이면 그 의상의 색
  tone(ink) { return this.skin ? this.skin.ink : ink; },
  // 날아가는 것의 그림. 의상의 색으로 다시 칠하거나 다른 모양으로 바꾼다
  shotSkin(key) {
    const { skin } = this, raw = EFFECTS[key];
    if (!skin || !raw) return key;
    const name = `${key}@${this.who}-${skin.id}`;
    if (this.textures.exists(name)) return name;
    const shape = SKIN_SHOTS[skin.shots?.[key]], art = shape || raw.art;
    const bright = c => [1, 3, 5].reduce((n, i, j) => n + parseInt(c.slice(i, i + 2), 16) * [.3, .59, .11][j], 0);
    const order = Object.keys(raw.ink).sort((a, b) => bright(raw.ink[a]) - bright(raw.ink[b])), top = Math.max(1, order.length - 1);
    const inks = shape ? Object.fromEntries(skin.ink.map((c, i) => [i, hex(c)])) : Object.fromEntries(order.map((ch, i) => [ch, hex(skin.ink[Math.round(i / top * 3)])]));
    texture(this, name, art[0].length * DOT, art.length * DOT, g => art.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') { g.fillStyle = inks[ch]; g.fillRect(x * DOT, y * DOT, DOT, DOT); } })));
    return name;
  },
  charm(x, y, vx, vy, life, low) {
    if (this.charms.length >= (this.lite ? 14 : 46)) return;
    this.charms.push({ x, y, vx, vy, life, low, age: 0, shape: this.skin.charm });
  },
  // 효과가 나올 때 조각을 뿌린다. 넓은 효과는 가장자리에, 칼과 창은 지나간 자리에
  scatter(m) {
    const { x, y } = m.on || m, s = m.seed, more = this.skin.legend ? 1.6 : 1, n = k => Math.round(k * more);
    const fling = (a, d, v, life) => { const q = spot(x, y - 8, a, d); this.charm(q.x, q.y, Math.cos(a) * v, Math.sin(a) * v - 24, life); };
    if (m.kind === 'slash') for (let i = 0, k = n(5); i < k; i++) fling(m.a - m.half + 2 * m.half * (i + noise(i, s)) / k, m.r * (.6 + .4 * noise(i, s + 1)), 46, .5 + .3 * noise(i, s + 2));
    else if (m.kind === 'spin') for (let i = 0, k = n(9); i < k; i++) fling(TAU * i / k + s, m.r * (.6 + .4 * noise(i, s)), 60, .7);
    else if (m.kind === 'thrust') for (const a of m.angles) for (let i = 0, k = n(4); i < k; i++) { const q = spot(x, y - 8, a, m.r * (.35 + .65 * (i + 1) / k), (i % 2 ? 1 : -1) * m.half), b = a + (i % 2 ? 1.2 : -1.2); this.charm(q.x, q.y, Math.cos(b) * 55, Math.sin(b) * 55 - 20, .55); }
    else if (['blast', 'thorns', 'crystals', 'wave', 'shatter', 'pillar'].includes(m.kind)) for (let i = 0, k = n(6); i < k; i++) fling(TAU * i / k + s, m.r * (.35 + .5 * noise(i, s)), 70, .75);
    else if (m.kind === 'thunder') for (const q of m.points.slice(1)) this.charm(q.x, q.y - 14, 0, -46, .6);
    else if (m.kind === 'hit' && m.big) this.charm(x, y - 8, (noise(s, 3) - .5) * 60, -80, .7); // 쓰러진 몬스터에게서 하나 튀어나온다
  },
  // 매 프레임: 조각을 움직여 그린다
  drawCharms(dt) {
    const p = this.player, { skin } = this;
    // 의상을 입고 전직하면 옷이 그대로라, 발밑에 직업 색의 빛을 비춰 알아보게 한다
    if (this.dressed && this.job) this.light(p.x, p.y + 12, 48, (GLOW[JOB_INK[this.job]] || GLOW.holy)[1], .55);
    if (!skin) { this.charms = []; return; }
    const beat = Math.floor(this.time_ * 3.3), step = beat !== this.charmBeat;
    this.charmBeat = beat;
    for (const b of this.bolts) if (step || !b.charmed) { b.charmed = true; this.charm(b.x, b.y - 10, 0, 18, .5); }
    if (skin.legend && step && !p.fall && !this.lite) {
      if (p.walk) this.charm(p.x + (beat % 2 ? 7 : -7), p.y + 17, 0, 0, 1.4, true); // 발자국
      else this.charm(p.x + (noise(beat, 5) - .5) * 64, p.y + 8 - 30 * noise(beat, 6), 0, -26, 1);
    }
    this.charms = this.charms.filter(c => {
      const k = (c.age += dt) / c.life;
      if (k >= 1) return false;
      c.x += c.vx * dt; c.y += c.vy * dt; c.vx *= 1 - 2 * dt; if (!c.low) c.vy += 70 * dt;
      if (this.shots.some(q => Math.abs(q.x - c.x) < 30 && Math.abs(q.y - 10 - c.y) < 30)) return true; // 몬스터가 쏜 것 가까이에서는 숨긴다
      glyph(c.low ? this.ground : this.arc, CHARMS[c.shape], c.x, c.y, skin.ink, c.low ? .55 * (1 - k) : k > .75 ? .5 : 1);
      return true;
    });
  },
});
// 조각 하나를 픽셀 칸에 맞춰 그린다
function glyph(pen, art, x, y, ink, alpha = 1) {
  const left = Math.round(x / DOT - art[0].length / 2), top = Math.round(y / DOT - art.length / 2);
  art.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') pen.fillStyle(ink[ch], alpha).fillRect((left + i) * DOT, (top + j) * DOT, DOT, DOT); }));
}
