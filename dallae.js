// 달래(탈춤꾼)의 스킬, 효과, 궁극기. 숫자는 config.js의 mask, swap, overlay와 promotions, ultimates에 있다
// this.troupe: at 지금 탈(0 백정탈, 1 각시탈, 2 양반탈), n 이번 탈로 쓰러뜨린 수, left 바뀌기까지 남은 시간, worn 쓴 시간, swaps 바꾼 횟수, cuts 백정탈로 처치, all 세 탈을 함께 쓰는 남은 시간
Object.assign(GLOW, { cleaver: [0x9a2f1c, 0xee6a3c, 0xffc890, 0xffffff], bridal: [0x2a7a4c, 0x5ac884, 0xd4ffe0, 0xffffff], noble: [0x4a5c90, 0x9ab4e4, 0xfff2b8, 0xffffff], goblinface: [0x26407c, 0x4f78d8, 0xffe07a, 0xffffff], festival: [0xc8501c, 0xffa52e, 0xfff0a0, 0xffffff] });
Object.assign(JOB_INK, { jester: 'festival', oni: 'goblinface' });
Object.assign(SKILL_INK, { mask: 'cleaver', overlay: 'festival', 'ult-jester': 'festival', 'ult-oni': 'goblinface' });
const MASKS = [
  { name: '백정탈', ink: 'cleaver', look: '', jest: 'jester', face: ['#b5623c', '#e08a5a', '#1a1420', '#ffffff'] },
  { name: '각시탈', ink: 'bridal', look: 'bridemask', jest: 'jesterBride', face: ['#ffffff', '#ccd2e4', '#1a1420', '#e0444c'] },
  { name: '양반탈', ink: 'noble', look: 'noblemask', jest: 'jesterNoble', face: ['#e8b878', '#b5804c', '#1a1420', '#1a1420'] },
];
const FACE = ['.mmmmm.', 'mttmttm', 'mkkmkkm', 'mmmtmmm', 'mwkkkwm', '.mwwwm.']; // 작은 탈

const DALLAE = {
  readyMasks() { for (const o of this.kin || []) o.destroy(); this.kin = null; this.troupe = { at: 0, n: 0, left: CONFIG.swap.time, worn: 0, swaps: 0, cuts: 0, all: 0, round: 0, rush: 0 }; },
  maskNeed() { return Math.max(3, CONFIG.swap.need - this.sk('swap', 'less') - this.sk('mask', 'less')); },
  maskTime() { return CONFIG.swap.time * (1 - this.sk('mask', 'sooner')); },
  maskInk(i) { return this.job === 'oni' ? this.tone(GLOW.goblinface) : this.skin ? this.skin.ink : GLOW[MASKS[i].ink]; },
  // 지금 탈에 맞는 모습의 이름 (dress가 부른다)
  maskLook(look) { return this.work !== 'maskdancer' || this.job === 'oni' ? look : MASKS[this.troupe.at][this.job ? 'jest' : 'look']; },
  // 깊은 몰입: 같은 탈을 쓴 시간만큼 세진다
  deepRate() { return 1 + Math.min(this.sk('mask', 'deepest'), this.sk('mask', 'deep') * this.troupe.worn); },

  /* ---------- 탈마다 다른 공격 ---------- */
  maskReach(i, size = 1) { const c = CONFIG.mask; return [c.reach, c.gust, c.shout][i] * this.reachRate() * (1 + this.sk('mask', 'wide')) * size; },
  // i번 탈의 공격. at에서, rate배의 피해로, size배로 크게. hit은 때리는 법 (궁극기가 바꾼다). 때린 몬스터가 없으면 false
  perform(i, { at = this.player, rate = 1, size = 1, k = 'mask', hush = 1, hit } = {}) {
    const c = CONFIG.mask, r = this.maskReach(i, size), near = this.goblins.filter(g => !g.z && g.hp > 0 && inside(g, at.x, at.y, r + g.r)).sort((a, b) => Math.hypot(a.x - at.x, a.y - at.y) - Math.hypot(b.x - at.x, b.y - at.y));
    if (!near.length) return false;
    const a = Math.atan2(near[0].y - at.y, near[0].x - at.x), mine = at === this.player, ink = this.maskInk(i), before = this.kills, wide = 1 + this.sk('mask', 'angle');
    const strike = hit || ((g, n, dir, push) => this.strike(g, this.damage(k) * n * rate * (k === 'mask' ? this.deepRate() : 1), dir, push, k));
    const half = i === 0 ? Math.min(2.95, c.angle * Math.PI / 360 * wide * (1 + this.perk('broad'))) : i === 1 ? c.gustHalf * wide : Math.PI;
    if (mine) { this.player.aim = a; this.player.cast = .22; }
    const side = this.lastSide = -(this.lastSide || 1);
    if (i === 0) {
      if (mine) this.swing = { k: 'mask', age: 0, side };
      this.flare('slash', at.x, at.y, { on: mine ? at : null, a, r, half, side, ink });
      this.shake = Math.max(this.shake, 4);
    } else if (i === 1) this.flare('fanwind', at.x, at.y, { a, r, half, ink });
    else { this.flare('shout', at.x, at.y, { r, ink }); this.shake = Math.max(this.shake, 5); }
    sound(['cleave', 'fan', 'shout'][i]);
    for (const g of near) {
      const dir = Math.atan2(g.y - at.y, g.x - at.x);
      if (i < 2 && Math.abs(Phaser.Math.Angle.Wrap(dir - a)) > half + Math.asin(Math.min(1, g.r / Math.max(g.r, Math.hypot(g.x - at.x, g.y - at.y))))) continue;
      strike(g, [c.cut, c.blow, c.scold][i], dir, [.6, 2.4, .2][i]);
      if (this.result) return true;
      if (i === 2 && g.hp > 0) this.halt(g, c.hush * hush, c.hushBig * hush);
    }
    if (i === 0 && k === 'mask' && !hit) this.troupe.cuts += this.kills - before;
    this.countSweep(before);
    return true;
  },
  dance() {
    const t = this.troupe;
    if (this.job === 'oni') { // 귀면: 넓은 베기에 바람과 호통이 함께 나간다
      if (!this.perform(0)) return this.perform(1, { rate: this.perk('share') });
      for (const i of [1, 2]) { if (this.result) break; this.perform(i, { rate: this.perk('share'), hush: this.perk('hush') }); }
      return true;
    }
    if (t.all > 0) { let any = false; for (const i of [0, 1, 2]) { if (this.result) break; any = this.perform(i, { rate: i === t.at ? 1 : this.perk('chorus') }) || any; } return any; }
    return this.perform(t.at);
  },

  /* ---------- 탈 바꾸기 ---------- */
  clap() { if (this.work === 'maskdancer') this.troupe.n++; },
  dancing(dt) {
    if (this.work !== 'maskdancer' || this.result) return;
    const t = this.troupe;
    t.worn += dt; t.left -= dt; t.all = Math.max(0, t.all - dt); t.rush = Math.max(0, t.rush - dt);
    if (t.rush && this.wait.mask) this.wait.mask = Math.max(0, this.wait.mask - dt * this.sk('swap', 'rush')); // 바꾼 뒤 잠깐 빨라진다
    if (t.n >= this.maskNeed() || t.left <= 0) this.changeMask();
  },
  changeMask() {
    const t = this.troupe, p = this.player, was = t.at, oni = this.job === 'oni';
    Object.assign(t, { at: oni ? 0 : (was + 1) % 3, n: 0, left: this.maskTime(), worn: 0, rush: CONFIG.swap.rush });
    t.swaps++;
    if (this.perk('frenzy') && !t.all && ++t.round >= 3) { t.round = 0; t.all = this.perk('frenzy'); this.say('신명!'); this.flare('sigil', p.x, p.y + 10, { r: 110, ink: this.tone(GLOW.festival), points: 6 }); }
    if (!oni) this.dress();
    const ink = this.maskInk(t.at);
    this.flare('masked', p.x, p.y, { on: p, r: 40, face: oni ? 3 : t.at, ink });
    this.burst(p.x, p.y - 20, ink[2], 10);
    sound('swap');
    if (this.sk('swap', 'mend')) { const n = this.mend(Math.max(1, Math.round(p.maxHp * this.sk('swap', 'mend')))); if (n) this.number(p.x, p.y - 50, `+${n}`, '#7dea8c'); }
    this.maskLeft(was);
    if (!this.stats.overlay) return;
    // 덧쓰기: 앞 탈의 공격이 크게 한 번 더 나간다
    const o = { k: 'overlay', size: CONFIG.overlay.size * (1 + this.sk('overlay', 'wide')) };
    for (const i of oni ? [0, 1, 2] : this.sk('overlay', 'both') ? [was, t.at] : [was]) { this.perform(i, { ...o, rate: oni && i ? .5 : 1, hush: oni ? this.perk('hush') : 1 }); if (this.result) return; }
  },

  /* ---------- 그림 ---------- */
  drawFace(pen, i, x, y, u, alpha = 1) {
    const [m, t, k, w] = i === 3 ? ['#3c62b0', '#7aa4f0', '#101428', '#ffe07a'] : MASKS[i].face, ink = { m, t, k, w };
    pen.fillStyle(0x150f1a, .85 * alpha).fillRect(x - 4.4 * u, y - .9 * u, 8.8 * u, 7.8 * u);
    FACE.forEach((row, j) => { for (let a = 0; a < 7;) { let b = a; while (b < 7 && row[b] === row[a]) b++; if (row[a] !== '.') pen.fillStyle(parseInt(ink[row[a]].slice(1), 16), alpha).fillRect(x + (a - 3.5) * u, y + j * u, (b - a) * u, u); a = b; } });
    if (i === 3) pen.fillStyle(0xffd75e, alpha).fillRect(x - 3.5 * u, y - 2 * u, u, 2 * u).fillRect(x + 2.5 * u, y - 2 * u, u, 2 * u);
  },
  drawMasks() {
    if (this.work !== 'maskdancer' || this.player.fall) return;
    const p = this.player, t = this.troupe, over = this.arc, next = this.job === 'oni' ? 3 : (t.at + 1) % 3, k = Math.max(t.n / this.maskNeed(), 1 - t.left / this.maskTime()), x = p.x, y = p.y - 72, w = 26;
    this.drawFace(over, next, x, y - 6, 2, .95); // 다음 탈
    over.fillStyle(0x150f1a, .9).fillRect(x - w / 2 - 1, y + 9, w + 2, 6).fillStyle(k > .85 ? 0xffffff : this.maskInk(this.job === 'oni' ? 0 : next)[1], 1).fillRect(x - w / 2, y + 10, w * clamp(k, 0, 1), 4);
    if (t.all > 0) { // 신명: 세 탈이 몸 둘레를 돈다
      const s = Math.min(1, t.all * 2);
      for (let i = 0; i < 3; i++) { const q = spot(p.x, p.y, this.time_ * 3 + TAU * i / 3, 46); this.drawFace(over, i, q.x, q.y - 12, 2.4, s); }
      this.light(p.x, p.y, 110, GLOW.festival[1], .6 * s);
    }
  },
};

Object.assign(PAINT, {
  // 부채 바람: 멀리 퍼져 나가는 활 모양의 바람 여러 겹
  fanwind: { life: .5, light: [.8, .4], over(pen, f, k, x, y) {
    for (let i = 0; i < 5; i++) {
      const w = ramp(k, i * .09, .6 + i * .1); if (w <= 0 || w >= 1) continue;
      const r = f.r * (.16 + .84 * settle(w)), n = 11, h = f.half * (.75 + .25 * w), line = Array.from({ length: n }, (_, j) => spot(x, y - 6, f.a - h + 2 * h * j / (n - 1), r * (1 - .06 * Math.abs(j - 5) / 5)));
      pen.lineStyle(DOT * (3.4 - 2 * w), f.ink[i % 2 ? 1 : 2], 1 - w).strokePoints(line);
    }
    for (let i = 0; i < 12; i++) { const w = (k * 1.3 + noise(i, f.seed) * .4) % 1, q = spot(x, y - 6, f.a + (noise(i, f.seed + 1) - .5) * 2 * f.half, f.r * w), d = DOT * (i % 3 ? 1.4 : 2.4); pen.fillStyle(f.ink[i % 2 ? 2 : 3], 1 - k).fillRect(q.x, q.y, d, d); }
  }, ground(pen, f, k, x, y) { pen.fillStyle(f.ink[1], .16 * (1 - k)).fillPoints([{ x, y }, ...Array.from({ length: 11 }, (_, j) => spot(x, y, f.a - f.half + 2 * f.half * j / 10, f.r * settle(ramp(k, 0, .5))))], true); } },
  // 호통: 떨리는 둥근 물결
  shout: { life: .5, light: [1.2, .6], over(pen, f, k, x, y) {
    for (let i = 0; i < 4; i++) {
      const w = ramp(k, i * .1, .65 + i * .1); if (w <= 0 || w >= 1) continue;
      const r = f.r * settle(w), n = 40; pen.lineStyle(DOT * (2.8 - 1.8 * w), f.ink[i % 2 ? 1 : 2], 1 - w).strokePoints(Array.from({ length: n }, (_, j) => { const d = r * (1 + (j % 2 ? .025 : -.025)); return { x: x + Math.cos(TAU * j / n) * d, y: y - 4 + Math.sin(TAU * j / n) * d }; }), true);
    }
  }, ground(pen, f, k, x, y) { pen.fillStyle(f.ink[1], .2 * (1 - k)).fillCircle(x, y, f.r * settle(k)); } },
  // 탈을 바꿔 쓰는 순간: 새 탈이 크게 떴다가 얼굴로 내려온다
  masked: { life: .55, light: [2, .6], over(pen, f, k, x, y) {
    const u = 6.5 - 4 * settle(ramp(k, .3, 1)), top = y - 96 + 60 * ramp(k, .35, 1) ** 2;
    pen.lineStyle(DOT * 2 * (1 - k), f.ink[2], 1 - k).strokeCircle(x, y - 6, f.r * (.5 + 1.2 * settle(k)));
    DALLAE.drawFace(pen, f.face, x, top - u * 3, u, 1 - ramp(k, .75, 1));
  } },
});

Object.assign(ULT, {
  // 한마당: 세 탈의 분신이 나와 함께 춤추며 공격한다
  jester: {
    start(u) {
      const costume = wornBy(this.who);
      u.looks = MASKS.map(m => heroLook(this, this.who, m.jest, costume));
      this.kin = [0, 1, 2].map(i => this.add.image(-99, -99, u.looks[i] + '-stand').setOrigin(.5, 1).setScale(1 / RES));
      u.n = 0; u.act = [0, 0, 0];
    },
    run(u, dt) {
      const { c } = u;
      u.act = u.act.map(v => Math.max(0, v - dt));
      every(u, dt, c.every, () => {
        const i = u.n++ % 3, at = ULT.jester.place.call(this, u, i);
        if (this.result) return;
        u.act[i] = .3;
        this.perform(i, { at, size: c.size, hit: (g, n, dir, push) => this.ultHit(g, c.rate * n, dir, push) });
      });
    },
    place(u, i) { const p = this.player, { arena } = CONFIG, q = spot(p.x, p.y, u.age * 1.5 + TAU * i / 3, u.c.ring * settle(Math.min(1, u.age * 3))); return { x: clamp(q.x, 14, arena.width - 14), y: clamp(q.y, 14, arena.height - 14) }; },
    end() { for (const o of this.kin || []) o.destroy(); this.kin = null; },
    draw(u, over, ground) {
      const p = this.player, ink = this.tone(GLOW.festival), s = Math.min(1, u.left * 3), inks = MASKS.map(m => GLOW[m.ink][1]);
      ground.lineStyle(DOT * 1.8, ink[1], .7 * s).strokeCircle(p.x, p.y + 10, u.c.ring).fillStyle(ink[1], .1 * s).fillCircle(p.x, p.y + 10, u.c.ring);
      for (let i = 0; i < 3; i++) {
        const q = ULT.jester.place.call(this, u, i), hop = Math.abs(Math.sin(u.age * 9 + i)) * 8, o = Object.hasOwn(this, 'kin') && this.kin?.[i];
        ground.fillStyle(0x0c0a10, .45).fillEllipse(q.x, q.y + 16, 34, 12);
        if (o?.setTexture) o.setTexture(`${u.looks[i]}-${u.act[i] > 0 ? 'strike' : Math.sin(u.age * 9 + i) > 0 ? 'stepL' : 'stepR'}`).setPosition(q.x, q.y + 18 - hop).setDepth(q.y).setFlipX(q.x < p.x).setAlpha(.9 * s);
        else this.drawFace(over, i, q.x, q.y - 30 - hop, 5, s); // 친구의 화면에서는 큰 탈로 보인다
        for (let j = 0; j < 4; j++) { const w = noise(j, Math.floor(u.age * 10) + i), e = spot(q.x, q.y - 26, TAU * w, 26 + 14 * w); over.fillStyle(inks[i], .8 * s).fillRect(e.x, e.y, DOT * 1.6, DOT * 1.6); }
        this.light(q.x, q.y, 70, inks[i], .6 * s);
      }
    },
  },
  // 도깨비 놀음: 거대한 도깨비 탈이 세 번 물어뜯는다
  oni: {
    start(u) { u.n = 0; return this.crowdAt(u, u.c.reach, u.c.blast); },
    run(u) {
      const { c } = u;
      if (u.n >= c.bites || u.age < c.delay + u.n * c.gap) return;
      const { x, y } = u, before = this.kills;
      u.n++; u.bit = u.age;
      this.flare('thorns', x, y, { r: c.blast, ink: this.tone(GLOW.goblinface) });
      this.flare('wave', x, y, { r: c.blast * 1.1, ink: this.tone(GLOW.goblinface) });
      this.freeze = .06; this.shake = 15; sound('slam'); sound('shout');
      for (const g of this.within(x, y, c.blast)) { this.ultHit(g, c.rate, Math.atan2(g.y - y, g.x - x), .4); if (this.result) return; }
      this.countSweep(before);
      const now = { x, y };
      if (u.n < c.bites && this.crowdAt(u, c.reach, c.blast) === false) Object.assign(u, now); // 다음에 물 곳
    },
    draw(u, over, ground) {
      const { c } = u, last = u.bit || 0, wait = u.n ? c.gap : c.delay, k = clamp((u.age - last) / wait, 0, 1), s = Math.min(1, u.left * 3, u.age * 5), ink = this.tone(GLOW.goblinface), done = u.n >= c.bites;
      const x = u.x, y = u.y, open = done ? 0 : k < .75 ? Math.min(1, k * 2.2) : 1 - (k - .75) * 4, R = c.blast * .95, a = s * .96, tip = open * R * .62;
      this.dim(ground, .3 * s);
      ground.fillStyle(ink[0], .35 * s).fillCircle(x, y, c.blast).lineStyle(DOT * 2, ink[2], .8 * s).strokeCircle(x, y, c.blast);
      const box = (l, t, w, h, color) => over.fillStyle(color, a).fillRect(x + l * R, y + t * R, w * R, h * R), top = -tip / R, low = tip / R;
      // 윗머리: 뿔, 이마, 눈, 윗니
      for (const sx of [-1, 1]) over.fillStyle(0xffd75e, a).fillPoints([{ x: x + sx * .72 * R, y: y + (top - .62) * R }, { x: x + sx * .5 * R, y: y + (top - .66) * R }, { x: x + sx * .8 * R, y: y + (top - 1.12) * R }], true);
      box(-.86, top - .68, 1.72, .7, 0x101428); box(-.8, top - .62, 1.6, .6, ink[1]); box(-.8, top - .14, 1.6, .12, ink[0]);
      for (const sx of [-1, 1]) { box(sx * .42 - .2, top - .46, .4, .2, 0x101428); box(sx * .42 - .08, top - .42, .16, .13, 0xffe07a); }
      box(-.12, top - .34, .24, .2, 0x7aa4f0);
      for (let i = 0; i < 6; i++) over.fillStyle(0xffffff, a).fillPoints([{ x: x + (-.72 + i * .24) * R, y: y + (top - .02) * R }, { x: x + (-.6 + i * .24) * R, y: y + (top + .2) * R }, { x: x + (-.48 + i * .24) * R, y: y + (top - .02) * R }], true);
      // 아래턱
      box(-.7, low - .02, 1.4, .36, 0x101428); box(-.64, low + .02, 1.28, .26, ink[1]);
      for (let i = 0; i < 5; i++) over.fillStyle(0xffffff, a).fillPoints([{ x: x + (-.6 + i * .24) * R, y: y + (low + .04) * R }, { x: x + (-.48 + i * .24) * R, y: y + (low - .17) * R }, { x: x + (-.36 + i * .24) * R, y: y + (low + .04) * R }], true);
      this.light(x, y, c.blast * 1.3, ink[1], .7 * s);
    },
  },
});
