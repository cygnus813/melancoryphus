// 로덴(마검의 주인). 숫자는 crew-data.js의 hungry, pull, feast와 devoured, mastered
// this.crew: belly 칼의 배(0~30), idle 마지막으로 잡은 뒤 지난 시간, bite 다음에 물 때까지, feast 포식의 남은 시간, added 늘어난 시간, feasts 포식한 횟수, fed 배를 비우지 않은 시간, best, sip 달인이 모은 먹이
Object.assign(GLOW, { cursed: [0x4a0c20, 0xd02840, 0xff9c8c, 0xffffff], devour: [0x5c0818, 0xf0302c, 0xffc08a, 0xffffff], tamed: [0x2c2a6c, 0x7c78f0, 0xdcd8ff, 0xffffff] });
Object.assign(JOB_INK, { devoured: 'devour', mastered: 'tamed' });
Object.assign(SKILL_INK, { hungry: 'cursed', pull: 'cursed', feast: 'devour', 'ult-devoured': 'devour', 'ult-mastered': 'tamed' });

CREW.cursedblade = {
  blank: () => ({ belly: CONFIG.hungry.start, idle: 0, bite: 0, feast: 0, added: 0, feasts: 0, fed: 0, best: 0, sip: 0 }),
  show() { const c = this.crew; return { belly: c.belly, feast: c.feast }; },
  goals() { return { feasts: this.crew.feasts, fed: Math.floor(this.crew.best) }; },
  pace(k) { return k === 'hungry' && this.crew.feast > 0 ? 1 + CONFIG.feast.haste : 1; },
  rate(g, k) { return k === 'hungry' ? (1 + CONFIG.hungry.fatter * this.fullness()) * (this.crew.feast > 0 ? 1 + CONFIG.feast.fury + this.sk('feast', 'rage') : 1) : 1; },
  wait(t) { return t * (1 - this.sk('pull', 'quick')); },
  acts: { hungry() { return !!this.sweepCut('hungry', { reach: this.bladeReach(), half: this.slashHalf('hungry') * (this.crew.feast > 0 ? 1.25 : 1), damage: this.damage('hungry'), push: .5, ink: this.inkOf(this.crew.feast > 0 ? 'feast' : 'hungry') }); } },
  tend(dt) {
    const c = this.crew, h = CONFIG.hungry, p = this.player, tame = this.sk('hungry', 'tame');
    c.idle += dt;
    if (c.belly > 0) { c.fed += dt; c.best = Math.max(c.best, c.fed); } else c.fed = 0;
    if (c.feast > 0) {
      if ((c.feast -= dt) <= 0) this.endFeast();
    } else {
      if (c.idle > h.idle) c.belly = Math.max(0, c.belly - h.starve * (1 + this.sk('hungry', 'rush')) * (tame ? .5 : 1) * dt);
      if (!c.belly && !tame && !this.perk('calm') && (c.bite -= dt) <= 0 && p.hp > 1 && !this.ult) { // 배고픈 칼이 주인을 문다
        c.bite = h.every;
        const n = Math.min(p.hp - 1, Math.max(1, Math.round(p.maxHp * h.bite)));
        p.hp -= n; this.number(p.x, p.y - 46, '-' + n, '#ff8a70'); this.flare('slice', p.x, p.y - 8, { on: p, r: 20, ink: this.inkOf('hungry') }); sound('bite');
      }
    }
    if (p.dash?.led) { // 끌려가며 벤다
      const d = p.dash, r = CONFIG.pull.size * (1 + this.sk('pull', 'wide')), a = Math.atan2(d.y, d.x);
      for (const g of this.within(p.x, p.y, r)) {
        if (d.hit.has(g)) continue;
        d.hit.add(g);
        if (this.sk('pull', 'eat') && !d.ate && !g.big) { d.ate = true; this.feed(this.sk('pull', 'eat')); this.number(g.x, g.y - 40, '꿀꺽', '#ff9c8c'); sound('gulp'); this.strike(g, g.hp + 1, a, 0, 'pull'); }
        else this.strike(g, this.damage('pull'), a, .4, 'pull');
        if (this.result) return;
      }
    }
  },
  dash() {
    const p = this.player, d = p.dash, c = CONFIG.pull;
    d.led = true;
    if (!this.sk('pull', 'rein')) {
      const q = {}, near = this.nearest(c.sense);
      if (near.length) { this.crowdAt(q, c.sense, 90); const dx = q.x - p.x, dy = q.y - p.y, n = Math.hypot(dx, dy); if (n > 20) { d.x = dx / n; d.y = dy / n; } }
    }
    this.flare('thrust', p.x, p.y, { on: p, angles: [Math.atan2(d.y, d.x)], r: 110, half: 22, ink: this.inkOf('pull') }); sound('pull');
  },
  slay(g) { this.crew.idle = 0; this.feed(g.big ? CONFIG.hungry.big : 1); if (this.crew.feast > 0 && this.sk('feast', 'endless') && this.crew.added < 5) { this.crew.feast += this.sk('feast', 'endless'); this.crew.added += this.sk('feast', 'endless'); } },
  dealt(g, real) { if (this.bossMax && BOSSES.includes(g.type)) { this.crew.idle = 0; this.feed(real / this.bossMax * 100 * CONFIG.hungry.boss); } else if (g.big) this.crew.idle = 0; },
  draw(over, ground) {
    const c = this.crew, p = this.player, ink = this.inkOf('hungry'), t = this.time_, k = this.fullness(), fed = c.feast > 0;
    if (p.fall) return;
    const w = 54, x = p.x - w / 2, y = p.y - 60, empty = c.belly <= 0;
    over.fillStyle(empty && t % .4 < .2 ? 0xc02030 : 0x120d18, .85).fillRect(x - 3, y - 3, w + 6, 11).fillStyle(fed ? (t % .2 < .1 ? 0xffffff : 0xffc08a) : ink[1], 1).fillRect(x, y, w * (fed ? clamp(c.feast / this.feastTime(), 0, 1) : k), 5);
    // 칼의 기운: 배부를수록 길다
    const size = (fed ? 1.5 : .3 + k) * 46, a = -Math.PI / 2 + (p.flip ? -.5 : .5) + Math.sin(t * 2) * .08, root = spot(p.x + (p.flip ? -18 : 18), p.y - 14, a, 20);
    if (!this.swing) for (let i = 0; i < 7; i++) { const q = spot(root.x, root.y, a, size * i / 7, Math.sin(t * 9 + i * 1.3) * (3 + i * .5)), s = (1 - i / 7) * (fed ? 13 : 8); over.fillStyle(i % 2 ? ink[1] : ink[0], .75).fillRect(q.x - s / 2, q.y - s / 2, s, s); }
    this.light(p.x, p.y, 60 + 60 * k + (fed ? 60 : 0), ink[1], .35 + .3 * k);
    if (fed) { ground.fillStyle(ink[1], .12 + .05 * Math.sin(t * 12)).fillCircle(p.x, p.y, this.bladeReach()); for (let i = 0; i < 10; i++) { const u = (t * 1.6 + i / 10) % 1, q = spot(p.x, p.y, i * 2.4, this.bladeReach() * (1 - u)); over.fillStyle(ink[2], u).fillRect(q.x, q.y, DOT, DOT * 2); } }
  },
};
Object.assign(CREW_KIT, {
  fullness() { return this.crew.feast > 0 ? 1 : clamp(this.crew.belly / CONFIG.hungry.full, 0, 1); },
  feastTime() { return CONFIG.feast.time + this.sk('feast', 'longer') + this.perk('glee'); },
  bladeReach() { const h = CONFIG.hungry; return (h.reach + h.longer * this.fullness() * (1 + this.sk('hungry', 'glut'))) * this.reachRate() * (this.crew.feast > 0 ? 1 + CONFIG.feast.grow : 1); },
  feed(n) {
    const c = this.crew, h = CONFIG.hungry, p = this.player;
    if (this.perk('sip') && (c.sip += n) >= this.perk('sip')) { this.mend(Math.floor(c.sip / this.perk('sip'))); c.sip %= this.perk('sip'); }
    if (c.feast > 0) return;
    c.belly = Math.min(h.full, c.belly + n); c.bite = h.every;
    if (c.belly >= h.full && this.stats.feast) {
      c.feast = this.feastTime(); c.added = 0; c.feasts++; this.wait.hungry = 0;
      this.flare('pillar', p.x, p.y, { on: p, r: 46, ink: this.inkOf('feast') }); this.shake = Math.max(this.shake, 12); sound('feast');
    }
  },
  endFeast() {
    const c = this.crew, p = this.player, { x, y } = p, r = CONFIG.feast.blast * this.reachRate();
    c.feast = 0; c.belly = CONFIG.hungry.full / 2; c.idle = 0;
    if (this.sk('feast', 'bite')) this.booms.push({ x, y, r, k: 'feast', left: .02, push: 1.2, damage: this.damage('feast'), art: () => { this.flare('thorns', x, y, { r, ink: this.inkOf('feast') }); this.flare('wave', x, y, { r, ink: this.inkOf('feast') }); this.shake = 14; this.freeze = .05; sound('gulp'); sound('slam'); } });
  },
});
// 마검 그림: 뿌리에서 끝까지 이빨이 난 칼
function drawCursed(pen, x, y, a, long, wide, ink, s = 1, t = 0) {
  const at = (f, e) => spot(x, y, a, f * long, e * wide), edge = side => Array.from({ length: 9 }, (_, i) => at(.12 + i * .095, side * (i % 2 ? .36 : .62) * (1 - i * .045)));
  pen.fillStyle(0x140a12, s).fillPoints([at(.06, .5), ...edge(1), at(1.02, 0), ...edge(-1).reverse(), at(.06, -.5)], true);
  pen.fillStyle(ink[0], s).fillPoints([at(.1, .34), at(.84, .2), at(.97, 0), at(.84, -.2), at(.1, -.34)], true).fillStyle(ink[1], s).fillPoints([at(.12, .16), at(.8, .1), at(.95, 0), at(.8, -.1), at(.12, -.16)], true);
  for (let i = 0; i < 5; i++) { const q = at(.2 + i * .15, Math.sin(t * 8 + i) * .07), d = wide * .1; pen.fillStyle(ink[i === 1 ? 3 : 2], s).fillRect(q.x - d / 2, q.y - d / 2, d, d); }
  pen.fillStyle(0x140a12, s).fillPoints([at(.05, .9), at(.11, .8), at(.11, -.8), at(.05, -.9)], true).fillStyle(0x140a12, s).fillPoints([at(-.06, .16), at(.06, .16), at(.06, -.16), at(-.06, -.16)], true);
}
Object.assign(ULT, {
  // 마검 해방: 거대한 칼이 돌며 벤다
  devoured: {
    start(u) { u.a = this.player.aim || 0; u.hit = new Map(); sound('feast'); this.flare('pillar', this.player.x, this.player.y, { on: this.player, r: 70, ink: this.tone(GLOW.devour) }); },
    run(u, dt) {
      const { c } = u, p = this.player, step = TAU / c.turn * dt * ramp(u.age, 0, .4);
      if (Math.floor(u.a / TAU) !== Math.floor((u.a + step) / TAU)) sound('spin');
      const from = u.a; u.a += step;
      this.shake = Math.max(this.shake, 3);
      const before = this.kills;
      for (const g of this.within(p.x, p.y, c.reach)) {
        const d = Math.hypot(g.x - p.x, g.y - p.y) || 1, off = Phaser.Math.Angle.Wrap(Math.atan2(g.y - p.y, g.x - p.x) - from), pad = Math.asin(Math.min(1, (g.r + 30) / d));
        if (off < -pad || off > step + pad || (u.hit.get(g) || 0) > u.age) continue;
        u.hit.set(g, u.age + c.turn * .6);
        this.ultHit(g, c.rate, u.a + Math.PI / 2, .7); if (this.result) return;
      }
      this.countSweep(before);
    },
    draw(u, over, ground) {
      const p = this.player, ink = this.tone(GLOW.devour), s = Math.min(1, u.left * 3), long = u.c.reach * ramp(u.age, 0, .35) * Math.min(1, u.left * 4);
      this.dim(ground, .35 * s);
      for (let i = 1; i < 8; i++) { const a = (u.a || 0) - i * .11, q = [spot(p.x, p.y - 6, a, long * .96), spot(p.x, p.y - 6, a + .12, long * .96), spot(p.x, p.y - 6, a + .12, long * .3), spot(p.x, p.y - 6, a, long * .3)]; over.fillStyle(ink[i < 3 ? 2 : 1], (.5 - i * .06) * s).fillPoints(q, true); }
      drawCursed(over, p.x, p.y - 6, u.a || 0, long, 92, ink, s, this.time_);
      this.light(p.x, p.y, long * .9, ink[1], .6 * s);
    },
  },
  // 복종: 칼이 스스로 날아다닌다
  mastered: {
    start(u) { const p = this.player; Object.assign(u, { x: p.x, y: p.y - 20, a: -Math.PI / 2, trail: [] }); u.hit = new Map(); sound('pull'); },
    run(u, dt) {
      const { c } = u, p = this.player, speed = c.speed * (u.left < .5 ? 1.2 : 1);
      const far = this.goblins.filter(g => !g.z && g.hp > 0 && inside(g, p.x, p.y, c.reach)), free = far.filter(g => (u.hit.get(g) || 0) <= u.age);
      const g = u.left < .5 ? null : free.sort((a, b) => Math.hypot(a.x - u.x, a.y - u.y) * (a.big ? .4 : 1) - Math.hypot(b.x - u.x, b.y - u.y) * (b.big ? .4 : 1))[0], to = g || { x: p.x, y: p.y - 20 }, want = Math.atan2(to.y - u.y, to.x - u.x);
      u.a += clamp(Phaser.Math.Angle.Wrap(want - u.a), -16 * dt, 16 * dt);
      const go = Math.min(speed * dt, g ? Infinity : Math.hypot(to.x - u.x, to.y - u.y));
      u.x += Math.cos(u.a) * go; u.y += Math.sin(u.a) * go;
      u.trail = [...u.trail, { x: u.x, y: u.y }].slice(-9);
      const before = this.kills;
      for (const o of this.within(u.x, u.y, c.size)) { if ((u.hit.get(o) || 0) > u.age) continue; u.hit.set(o, u.age + .22); this.ultHit(o, c.rate, u.a, .3); if (Math.random() < .3) sound('slash'); if (this.result) return; }
      this.countSweep(before);
    },
    draw(u, over, ground) {
      const ink = this.tone(GLOW.tamed), s = Math.min(1, u.left * 3);
      this.dim(ground, .25 * s);
      (u.trail || []).forEach((q, i, l) => i && over.lineStyle(DOT * i * 1.4, ink[i > 5 ? 2 : 1], .09 * i * s).lineBetween(l[i - 1].x, l[i - 1].y, q.x, q.y));
      const q = spot(u.x ?? 0, u.y ?? 0, u.a || 0, -44);
      drawCursed(over, q.x, q.y, u.a || 0, 96, 30, ink, s, this.time_);
      this.light(u.x ?? 0, u.y ?? 0, 120, ink[1], .7 * s);
    },
  },
});
Object.assign(HEROES, { roden: { weapon: 'cursed', legs: 19, hip: 17, arm: [13, 17], hand: [8, 16], top: 0, cloth: 'Aan',
  ink: { s: '#e8d0c4', S: '#b89c94', h: '#1c1826', H: '#4c4460', j: '#100c18', b: '#1c1826', q: '#20222e', w: '#8c1c30', W: '#e03048', r: '#f0c040', R: '#b98420', a: '#3c4050', A: '#646c84', n: '#20222e', y: '#e03048', k: '#1a1620', e: '#e03048', K: '#17131c', g: '#5c1020', G: '#ff6a5c' }, body: [
    '..............', '....hhhhhh....', '...hHHhhhhWj..', '..hHhhhhhhWj..', '.hHhhhhhhhhhj.', '.hhhsssssshhj.', '.hhsssssssshj.', '.hhsssssssshj.', '..hssKssessj..', '..hssKssessj..', '..sssssssgss..', '...ssssSSss...', '.wwwwwwwwwwww.', '.aawwWWWwwwgg.', 'aaaaawwaaaaggg', 'AaaaabbaaaaGgG', 'ssaabbyybbaggg', 'ss.aaaaaaaa.gG', '..aaaaaaaaan..', '..qqqq..qqqq..', '..qqq....qqq..', '.bbbb....bbbb.'] } });
Object.assign(RANK, {
  devoured: { cloth: ['#8c2434', '#4c1020', '#240810'], ink: { h: '#e8e0e8', H: '#ffffff', j: '#a09cac', K: '#e03048', w: '#d83c30', W: '#ffb08a' }, hat: 'fangs', weapon: 'bloodcursed', hand: [8, 16] },
  mastered: { cloth: ['#a8a8d8', '#5c5ca0', '#2c2c5c'], ink: { w: '#dcd8ff', W: '#ffffff', e: '#9c98ff', g: '#3c3a8c', G: '#b8b4ff', y: '#dcd8ff' }, hat: 'mooncrown', weapon: 'tamedblade', hand: [8, 16] },
});
HAT.fangs = [1, -3, 'G..........G', 'GG........GG', '.gG......Gg.', '..gg....gg..'];
HAT.mooncrown = [3, -1, '.r..r..r', '.rrrrrrr', '.RRRRRRR'];
const cursedArt = ['...k...', '..krk..', '..krk..', '.kdrk..', '.krdkk.', '..krdk.', '.kkrrk.', '.kdrk..', '.krdkk.', '..krdk.', '.kkrrk.', '..kRrk.', 'kkkkkkk', 'kgrRrgk', '.kssk..', '..ss...', '..kgk..', '..kkk..'];
Object.assign(WEAPONS, {
  cursed:      { grip: [3, 15], swing: 1.5, ink: { s: '#5c1020', S: '#3c0a14', k: '#1c1420', d: '#5c1020', r: '#e03048', R: '#ff9090', g: '#484058' }, art: cursedArt },
  bloodcursed: { grip: [3, 15], swing: 1.5, ink: { s: '#5c1020', S: '#3c0a14', k: '#2c0810', d: '#8c1420', r: '#ff4838', R: '#ffe0a0', g: '#7c2434' }, art: cursedArt },
  tamedblade:  { grip: [3, 15], swing: 1.5, ink: { s: '#3c3a8c', S: '#2a2860', k: '#1c1a3c', d: '#3c3a8c', r: '#8c88ff', R: '#ffffff', g: '#c8a040' }, art: cursedArt },
});
Object.assign(TRIM, { bloodcursed: 'Rrd', tamedblade: 'Rrd' });
COSTUMES.roden = [{ id: 'whitewolf', name: '백야의 검객', cost: 'plain', ink: { a: '#dfe2ee', A: '#ffffff', n: '#9ca4bc', w: '#3c6c9c', W: '#8cc8f0', h: '#c8ccdc', H: '#ffffff', j: '#8c94ac', b: '#3c4c6c', q: '#5c6884', g: '#2c5c84', G: '#8cd4ff', e: '#4c9cdc', y: '#8cc8f0' }, weapon: { d: '#2c5c84', r: '#5cb4f0', R: '#e0f6ff', k: '#1c2c44', g: '#8c94ac', s: '#2c5c84' }, over: [] }];
Object.assign(CREW_GOALS, { feasts: '포식', fed: '배를 비우지 않고 버틴 초' });
Object.assign(CREW_LINES, { feasts: n => `포식 ${n}번 하기`, fed: n => `칼의 배를 비우지 않고 ${n}초 버티기` });
Object.assign(CREW_CARDS, {
  hungry: { name: '굶주린 칼', skill: true, text: () => `앞을 크게 벱니다. 잡을수록 칼이 배불러 길고 세지고, ${num(CONFIG.hungry.idle)}초 넘게 못 잡으면 배가 꺼집니다. 배가 비면 칼이 주인을 뭅니다` },
  pull: { name: '칼이 이끄는 대로', skill: true, text: () => '대시하면 칼이 가까운 떼 쪽으로 이끌고, 길에 있는 몬스터를 벱니다. 가까이에 떼가 없으면 누른 방향으로 갑니다' },
  feast: { name: '포식', skill: true, text: () => `칼의 배가 가득 차면 ${num(CONFIG.feast.time)}초 동안 칼이 훨씬 커지고 빨라집니다. 끝나면 배가 반으로 줄어듭니다` },
  devoured: { job: true, text: () => { const c = CONFIG.promotions.devoured; return `물리 피해 +${percent(c.bonus)}, 포식이 ${num(c.glee)}초 길어짐`; } },
  mastered: { job: true, text: () => { const c = CONFIG.promotions.mastered; return `물리 피해 +${percent(c.bonus)}, 칼이 주인을 물지 않고, 몬스터 ${c.sip}마리를 먹을 때마다 체력 1 회복`; } },
});
