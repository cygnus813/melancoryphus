// 에드릭(깃발 기사). 숫자는 crew-data.js의 pike, plant, morale과 vanguard, bulwark
// this.crew: flags 꽂힌 깃발 { x, y, age }, heat 기세, flags_ 옮긴 횟수, held 지금 깃발을 지킨 시간, best 가장 오래 지킨 시간, fly 날아가는 깃발
Object.assign(GLOW, { banner: [0x1c5a44, 0x46c48c, 0xd4ffdc, 0xffffff], charge: [0x8a4010, 0xf09030, 0xffe8a0, 0xffffff], bastion: [0x24508c, 0x58a8e8, 0xd8f4ff, 0xffffff] });
Object.assign(JOB_INK, { vanguard: 'charge', bulwark: 'bastion' });
Object.assign(SKILL_INK, { pike: 'banner', plant: 'banner', morale: 'banner', 'ult-vanguard': 'charge', 'ult-bulwark': 'bastion' });

CREW.bannerman = {
  blank: () => ({ flags: [], heat: 0, moved: 0, held: 0, best: 0, fly: null }),
  show() { const c = this.crew; return { flags: c.flags, heat: c.heat, fly: c.fly }; },
  goals() { return { flags: this.crew.moved, holds: Math.floor(this.crew.best) }; },
  rate() { return 1 + (this.stats.morale ? (CONFIG.morale.each + this.sk('morale', 'each')) * Math.floor(this.crew.heat) : 0); },
  wait(t) { return t * (1 - this.perk('quick')); },
  acts: { pike() {
    const c = CONFIG.pike, home = this.atHome(), long = this.sk('pike', 'long'), sweep = this.sk('pike', 'sweep');
    if (home || sweep) return !!this.sweepCut('pike', { reach: c.round * this.reachRate() * (1 + long * .43), half: Math.PI, damage: this.damage('pike') * (home ? 1 : sweep), push: .5, spin: true });
    return !!this.rowStab('pike', { reach: this.reach('pike') * (1 + long), half: c.half, damage: this.damage('pike'), push: .6 });
  } },
  guard() { return !!(this.ult?.c.heal && inside(this.player, this.ult.x, this.ult.y, this.ult.c.radius)); },
  tend(dt) {
    const c = this.crew, p = this.player, m = CONFIG.morale;
    if (!c.flags.length && !c.fly) c.flags.push({ x: p.x, y: p.y, age: 0 });
    for (const q of c.flags) q.age += dt;
    if (c.fly && (c.fly.in -= dt) <= 0) { const { x, y } = c.fly; c.fly = null; this.plantAt(x, y); }
    const home = this.atHome();
    if (home) { c.held += dt; c.best = Math.max(c.best, c.held); } else c.held = 0;
    if (this.stats.morale) c.heat = clamp(c.heat + (home ? 1 : -1) * dt, 0, m.most + this.sk('morale', 'top') + this.sk('morale', 'hold') + .99);
  },
  dash(d) {
    if (!this.sk('plant', 'thrown')) return;
    const c = CONFIG.plant, p = this.player, { arena } = CONFIG;
    this.crew.fly = { x0: p.x, y0: p.y, x: clamp(p.x + d.x * c.cast, 30, arena.width - 30), y: clamp(p.y + d.y * c.cast, 40, arena.height - 30), in: .18 };
  },
  land() { if (!this.sk('plant', 'thrown')) this.plantAt(this.player.x, this.player.y); },
  draw(over, ground) {
    const c = this.crew, p = this.player, ink = this.inkOf('plant'), r = this.landSize(), t = this.time_, n = Math.floor(c.heat), most = CONFIG.morale.most + this.sk('morale', 'top') + this.sk('morale', 'hold');
    for (const q of c.flags) {
      const k = ramp(q.age, 0, .25), home = inside(p, q.x, q.y, r);
      ground.fillStyle(ink[1], home ? .16 : .08).fillCircle(q.x, q.y, r * k).lineStyle(DOT * 2, ink[home ? 2 : 1], .8).strokeCircle(q.x, q.y, r * k).lineStyle(DOT, ink[1], .5).strokeCircle(q.x, q.y, r * k - 8);
      this.drawFlag(over, q.x, q.y, ink, t, 1, (1 - k) * 60);
      this.light(q.x, q.y, r, ink[1], .3);
    }
    if (c.fly) { const k = 1 - c.fly.in / .18; this.drawFlag(over, c.fly.x0 + (c.fly.x - c.fly.x0) * k, c.fly.y0 + (c.fly.y - c.fly.y0) * k - 50 * Math.sin(Math.PI * k), ink, t, 1, 0); }
    if (this.stats.morale && !p.fall) {
      pips(over, p.x, p.y - 58, most, n, ink, c.heat % 1);
      if (n > 1) for (let i = 0; i < Math.min(6, n); i++) { const k = (t * 1.2 + i / 6) % 1; over.fillStyle(ink[2], (1 - k) * .8).fillRect(p.x + (noise(i, 5) - .5) * 44, p.y + 12 - 54 * k, DOT, DOT * 3); }
    }
  },
};
Object.assign(CREW_KIT, {
  landSize() { return CONFIG.plant.land * (1 + this.sk('plant', 'wide') + this.perk('domain')) * (1 + this.stats.range * .5); },
  atHome() { const p = this.player, r = this.landSize(); return this.crew.flags.some(q => inside(p, q.x, q.y, r)) || !!(this.ult?.c.heal && inside(p, this.ult.x, this.ult.y, this.ult.c.radius)); },
  plantAt(x, y) {
    const c = this.crew, r = this.landSize(), p = CONFIG.plant;
    c.flags = [...(this.sk('plant', 'two') ? c.flags.slice(-1) : []), { x, y, age: 0 }];
    c.moved++; if (!this.sk('morale', 'march')) c.heat = Math.floor(c.heat / 2);
    c.held = 0;
    this.booms.push({ x, y, r, k: 'plant', left: .01, push: p.push, damage: this.damage('plant') * (1 + this.perk('quake')), art: () => { this.flare('wave', x, y, { r, ink: this.inkOf('plant') }); this.flare('sigil', x, y, { r: r * .6, ink: this.inkOf('plant'), points: 5, life: .5 }); this.shake = Math.max(this.shake, 8); sound('flag'); } });
  },
  drawFlag(pen, x, y, ink, t, s = 1, up = 0) {
    const h = 58 * s, top = y - h - up;
    pen.fillStyle(0x1a120c, 1).fillRect(x - 3 * s, top - 2, 6 * s, h + 4).fillStyle(0xb07a48, 1).fillRect(x - 1.5 * s, top, 3 * s, h).fillStyle(0xffe07a, 1).fillRect(x - 3 * s, top - 7 * s, 6 * s, 6 * s);
    for (let i = 0; i < 11; i++) { const w = Math.sin(t * 7 - i * .7) * 2.4 * s * (i / 10), X = x + (3 + i * 3.2) * s, H = (i > 8 ? 9 + (i % 2) * 5 : 23) * s; pen.fillStyle(ink[0], 1).fillRect(X, top + w - 1, 3.4 * s, H + 2).fillStyle(i % 11 > 3 && i < 7 ? ink[2] : ink[1], 1).fillRect(X, top + w + 2, 3.4 * s, H - 4); }
  },
});
Object.assign(ULT, {
  // 전군 진격: 병사들이 달려 나간다
  vanguard: {
    start(u) {
      const p = this.player, near = this.nearest(u.c.reach);
      if (!near.length) return false;
      u.a = p.aim = Math.atan2(near[0].y - p.y, near[0].x - p.x); u.n = 0; u.men = []; sound('flag'); sound('ovation');
    },
    run(u, dt) {
      const { c } = u, p = this.player;
      if (u.left > .5) every(u, dt, c.every, () => {
        const near = this.nearest(c.reach), g = near.find(g => g.big) || near[0];
        if (g) { const to = Math.atan2(g.y - p.y, g.x - p.x); u.a += clamp(Phaser.Math.Angle.Wrap(to - u.a), -.5, .5); }
        const q = spot(p.x, p.y, u.a, -60, (noise(u.n, 3) - .5) * 230);
        u.men.push({ x: q.x, y: q.y, a: u.a, gone: 0, hit: new Set(), i: u.n++ });
        if (u.n % 4 === 0) sound('pike');
      });
      for (const q of u.men) {
        q.x += Math.cos(q.a) * c.speed * dt; q.y += Math.sin(q.a) * c.speed * dt; q.gone += c.speed * dt;
        for (const g of this.within(q.x, q.y, c.size)) { if (q.hit.has(g)) continue; q.hit.add(g); this.ultHit(g, c.rate, q.a, .7); if (this.result) return; }
      }
      u.men = u.men.filter(q => q.gone < 620);
    },
    draw(u, over, ground) {
      const ink = this.tone(GLOW.charge), t = this.time_;
      this.drawFlag(over, this.player.x - 20, this.player.y - 6, ink, t, 1.3, 0);
      for (const q of u.men || []) { // 빛으로 된 병사
        const s = Math.min(1, q.gone / 60, (620 - q.gone) / 120), step = Math.sin(t * 22 + q.i) * 4, at = (f, e) => spot(q.x, q.y - 12, q.a, f, e);
        ground.fillStyle(0x0c0a10, .3 * s).fillEllipse(q.x, q.y + 14, 24, 9);
        over.lineStyle(DOT * 4, ink[1], .35 * s).lineBetween(at(-50, 0).x, at(-50, 0).y, q.x, q.y - 8);
        over.fillStyle(ink[0], s).fillRect(q.x - 9, q.y - 14, 18, 20).fillStyle(ink[1], s).fillRect(q.x - 7, q.y - 12, 14, 14).fillStyle(ink[2], s).fillRect(q.x - 7, q.y - 28, 14, 13).fillStyle(0x3a2010, s).fillRect(q.x - 5, q.y - 22, 10, 3).fillStyle(ink[0], s).fillRect(q.x - 7, q.y + 5 + step, 5, 8).fillRect(q.x + 2, q.y + 5 - step, 5, 8);
        over.lineStyle(DOT * 1.6, 0x8a5a34, s).lineBetween(at(-14, 9).x, at(-14, 9).y, at(30, 9).x, at(30, 9).y).fillStyle(0xffffff, s).fillPoints([at(28, 14), at(44, 9), at(28, 4)], true);
      }
      this.light(this.player.x, this.player.y, 200, ink[1], .5);
    },
  },
  // 불멸의 깃발
  bulwark: {
    start(u) { u.x = this.player.x; u.y = this.player.y; u.grow = 0; sound('flag'); this.flare('pillar', u.x, u.y, { r: 70, ink: this.tone(GLOW.bastion) }); },
    run(u, dt) {
      const { c } = u, p = this.player;
      every(u, dt, c.every, () => {
        const before = this.kills;
        this.flare('wave', u.x, u.y, { r: c.radius, ink: this.tone(GLOW.bastion) }); this.shake = Math.max(this.shake, 8); sound('slam');
        if (inside(p, u.x, u.y, c.radius)) { const got = this.mend(Math.round(p.maxHp * c.heal)); if (got) this.number(p.x, p.y - 50, '+' + got, '#7dea8c'); }
        for (const g of this.within(u.x, u.y, c.radius)) { this.ultHit(g, c.rate, Math.atan2(g.y - u.y, g.x - u.x), .8); if (this.result) return; }
        this.countSweep(before);
      });
    },
    draw(u, over, ground) {
      const ink = this.tone(GLOW.bastion), s = Math.min(1, u.left * 3), r = u.c.radius * ramp(u.age, 0, .3);
      ground.fillStyle(ink[1], .2 * s).fillCircle(u.x, u.y, r).lineStyle(DOT * 4, ink[0], s).strokeCircle(u.x, u.y, r).lineStyle(DOT * 2, ink[2], s).strokeCircle(u.x, u.y, r);
      this.drawFlag(over, u.x, u.y, ink, this.time_, 2.1, (1 - ramp(u.age, 0, .2)) * 260);
      this.light(u.x, u.y, r * 1.2, ink[1], .6 * s);
    },
  },
});
Object.assign(HEROES, { edric: { weapon: 'flagpike', legs: 19, hip: 17, arm: [13, 17], hand: [8, 16], top: 0, cloth: 'Aan',
  ink: { s: '#f0c8a4', S: '#c49474', h: '#d8a04c', H: '#ffd88c', j: '#a06c24', b: '#ece4cc', q: '#2a2226', w: '#ffffff', r: '#ffd75e', R: '#b9862e', a: '#3c6c5c', A: '#6ca890', n: '#1c4438', y: '#ffd75e', k: '#2a2a38', K: '#17131c' }, body: [
    '..............', '....hhhhhh....', '...hHHhhhhj...', '..hHhhhhhhhj..', '..yyyyyyyyyy..', '..hhhhhhhhhj..', '.hhhsssssshhj.', '.hhssssssshhj.', '..hssKssKssj..', '..hssKssKssj..', '..sssssssSss..', '...ssssSSss...', '..rrrrrrrrRR..', '.AAbbbbbbbbnn.', 'AAabbaaaabbann', 'Aaabbayyabbann', 'ssabbaaaabbass', 'ss.bbbbbbbb.ss', '..aaaaaaaaan..', '..qqqq..qqqq..', '..qqq....qqq..', '.kkkk....kkkk.'] } });
Object.assign(RANK, {
  vanguard: { cloth: ['#ffb05c', '#d8642c', '#7c2c14'], ink: { b: '#fff0c8', r: '#d83c30', R: '#8c1c1c' }, hat: 'wings', weapon: 'sunpike', hand: [8, 16] },
  bulwark:  { cloth: ['#8cc4f0', '#3c6cb0', '#1c3464'], ink: { b: '#dfe8f4', r: '#c6d2e0', R: '#8797ad', y: '#c6e8ff' }, hat: 'helm', weapon: 'skypike', hand: [8, 16] },
});
HAT.wings = [0, 1, 'w............w', 'ww..........ww', '.ww........ww.', '..w........w..'];
HAT.helm = [2, 0, '..bbbbbb..', '.bbwwbbbb.', 'bbwbbbbbbb', 'bbbbbbbbbb', 'yyyyyyyyyy'];
const pikeArt = ['.....w....', '....wWw...', '....wWw...', '.....l....', 'fFffFl....', 'ffFfFl....', 'fFyyfl....', 'ffyyFl....', 'fFffFl....', 'f.fF.l....', '.....l....', '.....l....', '.....l....', '.....l....', '.....ss...', '.....ss...', '.....l....', '.....l....'];
Object.assign(WEAPONS, {
  flagpike: { grip: [5, 15], swing: 1.2, ink: { s: '#f0c8a4', S: '#c49474', w: '#ffffff', W: '#a8b8cc', l: '#a06c3c', f: '#46c48c', F: '#2c8c64', y: '#ffe07a' }, art: pikeArt },
  sunpike:  { grip: [5, 15], swing: 1.2, ink: { s: '#f0c8a4', S: '#c49474', w: '#fff8d8', W: '#ffd75e', l: '#7c3c1c', f: '#f09030', F: '#c84c20', y: '#fff3b8' }, art: pikeArt },
  skypike:  { grip: [5, 15], swing: 1.2, ink: { s: '#f0c8a4', S: '#c49474', w: '#ffffff', W: '#a8d8f8', l: '#5c6c84', f: '#58a8e8', F: '#3468a8', y: '#ffffff' }, art: pikeArt },
});
Object.assign(TRIM, { sunpike: 'yfF', skypike: 'yfF' });
COSTUMES.edric = [{ id: 'nightbanner', name: '검은 깃발', cost: 'plain', ink: { a: '#34303c', A: '#68607c', n: '#1c1a24', b: '#8c2430', y: '#e8e4f0', r: '#c8c4d8', R: '#7c788c', h: '#48424c', H: '#7c7488', j: '#26222c', k: '#1a1620' }, weapon: { f: '#48405c', F: '#2c2638', y: '#e8e4f0', l: '#5c5468' }, over: [] }];
Object.assign(CREW_GOALS, { flags: '깃발 옮기기', holds: '깃발 지킨 초' });
Object.assign(CREW_LINES, { flags: n => `깃발 ${n}번 옮기기`, holds: n => `깃발 땅을 떠나지 않고 ${n}초 지키기` });
Object.assign(CREW_CARDS, {
  pike: { name: '깃대 창', skill: true, text: () => '깃발 땅 안에서는 둘레를 모두 베고, 밖에서는 앞만 찌릅니다' },
  plant: { name: '깃발 꽂기', skill: true, text: () => '대시가 끝나는 자리에 깃발을 옮겨 꽂습니다. 땅이 울려 둘레의 몬스터를 밀치고 그곳이 깃발 땅이 됩니다' },
  morale: { name: '기세', skill: true, text: () => `깃발 땅 안에 있으면 1초마다 피해가 ${percent(CONFIG.morale.each)}씩, ${CONFIG.morale.most}칸까지 오릅니다. 나가면 줄고, 깃발을 옮기면 반이 남습니다` },
  vanguard: { job: true, text: () => { const c = CONFIG.promotions.vanguard; return `물리 피해 +${percent(c.bonus)}, 대시 쿨타임 ${percent(c.quick)} 감소, 깃발 꽂기 피해 +${percent(c.quake)}`; } },
  bulwark: { job: true, text: () => { const c = CONFIG.promotions.bulwark; return `물리 피해 +${percent(c.bonus)}, 방어 +${c.defense}, 깃발 땅이 ${percent(c.domain)} 넓어짐`; } },
});
