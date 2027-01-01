// 라몬(투우사). 숫자는 crew-data.js의 cape, ole, estoque와 redcape, silverblade
// this.crew: olés 모은 올레, now 지금 비키면 올레가 되는 공격, poke 다음 찌르기까지, grazes 스치며 잡은 수, estocs 꽂은 마지막 칼, flash 올레의 번쩍임
Object.assign(GLOW, { muleta: [0x7a1018, 0xe03a30, 0xffc07a, 0xffffff], crimson: [0x8a1810, 0xf0502c, 0xffd890, 0xffffff], silverbull: [0x4a5470, 0xb8c8e8, 0xf4f8ff, 0xffffff] });
Object.assign(JOB_INK, { redcape: 'crimson', silverblade: 'silverbull' });
Object.assign(SKILL_INK, { cape: 'muleta', ole: 'gold', estoque: 'gold', 'ult-redcape': 'crimson', 'ult-silverblade': 'silverbull' });

CREW.matador = {
  blank: () => ({ oles: 0, now: null, poke: 0, grazes: 0, estocs: 0, flash: 0, sway: 0 }),
  show() { const c = this.crew; return { oles: c.oles, now: c.now ? { sharp: c.now.sharp } : 0, flash: c.flash, sway: c.sway }; },
  goals() { return { grazes: this.crew.grazes, estocs: this.crew.estocs }; },
  wait(t) { return t * (1 - this.sk('ole', 'quick')); },
  acts: { cape() { return this.swirl(); } },
  tend(dt) {
    const c = this.crew;
    c.poke = Math.max(0, c.poke - dt); c.flash = Math.max(0, c.flash - dt); c.sway = Math.max(0, c.sway - dt);
    c.now = this.activeIn || this.player.dash ? null : this.incoming();
  },
  slay(g, k) { if (this.capeNow) this.crew.grazes++; },
  dash() {
    const c = this.crew, hit = c.now || this.incoming();
    if (!hit) return;
    const o = CONFIG.ole, { x, y } = this.player, turn = this.sk('ole', 'turn');
    c.now = null; c.flash = .5; c.oles = Math.min(this.oleNeed(), c.oles + (this.stats.estoque ? 1 : 0));
    this.safeTill = Math.max(this.safeTill || 0, this.time_ + o.safe);
    if (this.sk('ole', 'clap')) this.activeIn = 0;
    this.number(x, y - 64, '올레!', '#ffe07a'); sound('ole');
    this.flare('wave', x, y, { r: 54, ink: this.tone(GLOW.gold) });
    this.booms.push({ x, y, r: o.radius * this.reachRate(), k: 'ole', left: .02, push: .2, damage: this.damage('ole') * (1 + turn), art: () => {
      this.flare('spin', x, y, { a: 0, r: o.radius * this.reachRate(), ink: this.inkOf('cape') });
      for (const g of new Set([...hit, ...this.within(x, y, o.radius)])) if (g.hp > 0) g.stun = Math.max(g.stun || 0, o.stun * (BOSSES.includes(g.type) ? .5 : 1));
      if (turn) for (const g of this.within(x, y, o.radius)) if (!g.big) { const a = Math.atan2(g.y - y, g.x - x); g.vx += Math.cos(a) * 520; g.vy += Math.sin(a) * 520; }
    } });
  },
  guard() { return !!this.ult?.c.radius; },
  hurt() { this.crew.oles = Math.max(0, this.crew.oles - 1); },
  draw(over, ground) {
    const c = this.crew, p = this.player, ink = this.inkOf('cape'), t = this.time_;
    if (p.fall) return;
    ground.lineStyle(DOT, ink[1], .28).strokeCircle(p.x, p.y + 6, this.capeSize() + 17);
    const side = p.flip ? 1 : -1, hot = !!c.now, x = p.x + side * 20, y = p.y - 14, w = c.sway > 0 ? 1.5 : 1; // 망토
    const edge = [[0, -9], [side * 11 * w, -12 + Math.sin(t * 6) * 2], [side * 20 * w, 2 + Math.sin(t * 6 + 1) * 3], [side * 16 * w, 22 + Math.sin(t * 6 + 2) * 3], [side * 3, 20]];
    over.fillStyle(hot ? 0xa85a14 : ink[0], 1).fillPoints(edge.map(([a, b]) => ({ x: x + a * 1.15, y: y + b * 1.12 })), true).fillStyle(hot ? (t % .16 < .08 ? 0xffffff : 0xffe04a) : ink[1], 1).fillPoints(edge.map(([a, b]) => ({ x: x + a, y: y + b })), true).fillStyle(hot ? 0xfff3b8 : ink[2], .8).fillRect(x + side * 7 * w - 1, y - 6, DOT, 20);
    if (c.now?.sharp) { // 비켜야 할 때
      over.lineStyle(DOT * 2.4, 0xffe04a, .95).strokeCircle(p.x, p.y - 4, 34 + 4 * Math.sin(t * 30)); this.light(p.x, p.y, 90, 0xffe04a, .9);
      over.fillStyle(0x2a1a08, 1).fillRect(p.x - 6, p.y - 92, 12, 27).fillStyle(0xffe04a, 1).fillRect(p.x - 3, p.y - 89, 6, 13).fillRect(p.x - 3, p.y - 73, 6, 5);
    }
    if (this.stats.estoque) pips(over, p.x, p.y - 58, this.oleNeed(), c.oles, this.inkOf('estoque'));
    if (c.oles >= this.oleNeed()) for (let i = 0; i < 6; i++) { const k = (t * 1.4 + i / 6) % 1, a = TAU * i / 6 + t, q = spot(p.x, p.y - 8, a, 40 * (1 - k) + 10); over.fillStyle(0xffe88a, k).fillRect(q.x, q.y, DOT, DOT); }
  },
};
Object.assign(CREW_KIT, {
  capeSize() { return CONFIG.cape.near * this.reachRate() * (1 + this.sk('cape', 'wide') - this.sk('cape', 'close')); },
  oleNeed() { return CONFIG.estoque.need - this.perk('fewer'); },
  // soon초 안에 닿을 공격들. 몬스터가 쏜 것과 몸으로 부딪치는 것까지 본다
  incoming() {
    const p = this.player, soon = CONFIG.ole.soon, from = new Set();
    let any = false, sharp = false; // sharp: 몸으로 부딪치는 것이 아닌 공격. 이때만 크게 알린다
    if (this.result || this.ult?.c.radius || this.immune || p.hurt > soon) return null;
    const near = (x, y, r) => Math.hypot(p.x - x, p.y - y) < r + PLAYER_R * .6, turn = Phaser.Math.Angle.Wrap;
    for (const g of this.goblins) {
      if (g.hp <= 0 || g.z || g.stun > .1 || g.state === 'down') continue;
      const dx = p.x - g.x, dy = p.y - g.y, d = Math.hypot(dx, dy), m = g.mark, c = g.cone, l = g.line, due = Math.max(0, g.t) < soon;
      if (m && due && near(m.x, m.y, m.r) || c && due && near(c.x, c.y, c.r) && Math.abs(turn(Math.atan2(p.y - c.y, p.x - c.x) - c.a)) < c.half) { from.add(g); sharp = true; }
      else if (l && (due || g.state === 'rush')) { const a = l.a, x = p.x - l.x, y = p.y - l.y, f = x * Math.cos(a) + y * Math.sin(a); if (f > -20 && f < l.length && Math.abs(y * Math.cos(a) - x * Math.sin(a)) < l.half + PLAYER_R && (g.state !== 'rush' || d < 170)) { from.add(g); sharp = true; } }
      else if (d > g.r + PLAYER_R - 2 && d < g.r + PLAYER_R + 3 + Math.max(0, g.speed) * CONFIG.speedPerPoint * soon * .6) from.add(g);
    }
    for (const m of this.dangers) if (m.time - m.age < soon && m.time > m.age && near(m.x, m.y, m.r)) any = sharp = true;
    for (const w of this.shots) { const dx = p.x - w.x, dy = p.y - w.y, f = dx * Math.cos(w.a) + dy * Math.sin(w.a); if (f > 0 && f < w.speed * soon && Math.abs(dy * Math.cos(w.a) - dx * Math.sin(w.a)) < (w.size || 8) + PLAYER_R) any = sharp = true; }
    return from.size || any ? Object.assign([...from], { sharp }) : null;
  },
  swirl() {
    const c = CONFIG.cape, p = this.player, q = this.crew, t = this.time_, r = this.capeSize(), near = this.nearest(r), again = c.again / this.pace() / (1 + this.sk('cape', 'swift')) / (1 + this.perk('flow'));
    if (q.oles >= this.oleNeed() && this.stats.estoque) { if (this.lastSword()) return true; }
    const fresh = near.filter(g => !(g.caped > t));
    if (!fresh.length) {
      if (near.length || q.poke) return false;
      if (!this.rowStab('cape', { reach: this.reach('cape'), half: c.half, damage: this.damage('cape', c.weak) })) return false;
      q.poke = c.poke / this.pace();
      return true;
    }
    p.aim = Math.atan2(fresh[0].y - p.y, fresh[0].x - p.x); q.sway = .25; q.poke = .5;
    const side = this.lastSide = this.lastSide === 1 ? -1 : 1, damage = this.damage('cape') * (1 + this.sk('cape', 'edge')), before = this.kills;
    this.swing = { k: 'cape', age: 0, side };
    this.flare('slash', p.x, p.y, { on: p, a: p.aim, r: r + 22, half: 1.5, side, ink: this.inkOf('cape') });
    this.capeNow = true;
    for (const g of fresh) { g.caped = t + again; this.strike(g, damage, Math.atan2(g.y - p.y, g.x - p.x), .35, 'cape'); if (this.result) break; }
    this.capeNow = false;
    this.countSweep(before);
    return true;
  },
  // 마지막 칼: 가장 튼튼한 몬스터를 찌른다
  lastSword() {
    const c = CONFIG.estoque, p = this.player, q = this.crew, line = this.sk('estoque', 'line'), reach = (line ? c.long : this.reach('estoque')), g = this.toughest(this.reach('estoque'));
    if (!g) return false;
    const a = Math.atan2(g.y - p.y, g.x - p.x), damage = this.damage('estoque') * (1 + this.perk('keen')) * (g.big ? 1 + this.sk('estoque', 'heart') : 1), ink = this.inkOf('estoque');
    q.oles = 0; q.estocs++;
    sound('estoque'); this.freeze = .07; this.shake = Math.max(this.shake, 14);
    this.flare('slice', g.x, g.y - 8, { r: 60, ink }); this.flare('wave', g.x, g.y, { r: 70, ink });
    if (line) this.rowStab('estoque', { reach, half: c.half, damage, push: 1.4, ink, a }); else { p.aim = a; this.jab = { angles: [a], reach, age: 0 }; this.flare('thrust', p.x, p.y, { on: p, angles: [a], r: Math.hypot(g.x - p.x, g.y - p.y) + 30, half: 20, ink }); this.strike(g, damage, a, 1.4, 'estoque'); for (const o of this.within(g.x, g.y, 46)) { if (this.result) break; if (o !== g) this.strike(o, damage * .5, a, 1, 'estoque'); } }
    return true;
  },
});
Object.assign(ULT, {
  redcape: {
    start(u) { if (!this.nearest(u.c.radius * 1.8).length) return false; sound('ole'); },
    run(u, dt) {
      const { c } = u, p = this.player;
      for (const g of this.goblins) { if (g.big || g.z) continue; const dx = p.x - g.x, dy = p.y - g.y, d = Math.hypot(dx, dy) || 1; if (d > 60 && d < 460) { g.vx += dx / d * 900 * dt - dy / d * 500 * dt; g.vy += dy / d * 900 * dt + dx / d * 500 * dt; } }
      every(u, dt, c.every, () => {
        const before = this.kills;
        this.crew.sway = .25; this.spin = { age: 0, from: p.aim };
        this.flare('spin', p.x, p.y, { on: p, a: u.age * 5, r: c.radius, ink: this.tone(GLOW.crimson) }); sound('spin'); this.shake = Math.max(this.shake, 6);
        this.capeNow = true;
        for (const g of this.within(p.x, p.y, c.radius)) { this.ultHit(g, c.rate, Math.atan2(g.y - p.y, g.x - p.x) + 1.4, .3); if (this.result) { this.capeNow = false; return; } }
        this.capeNow = false; this.countSweep(before);
      });
    },
    draw(u, over, ground) {
      const p = this.player, ink = this.tone(GLOW.crimson), s = Math.min(1, u.left * 3);
      ground.fillStyle(0xe0b070, .2 * s).fillCircle(p.x, p.y, u.c.radius).lineStyle(DOT * 4, ink[0], s).strokeCircle(p.x, p.y, u.c.radius).lineStyle(DOT * 1.5, 0xffe07a, s).strokeCircle(p.x, p.y, u.c.radius - 9);
      for (let j = 0; j < 3; j++) { const a = u.age * 7 + TAU * j / 3, pts = Array.from({ length: 9 }, (_, i) => spot(p.x, p.y, a - i * .14, 90 + 40 * Math.sin(i * .5 + u.age * 8))); over.fillStyle(ink[1], .75 * s).fillPoints([...pts, ...pts.map((q, i) => spot(p.x, p.y, a - i * .14, 52)).reverse()], true); }
      this.light(p.x, p.y, 230, ink[1], .6 * s);
    },
  },
  silverblade: {
    start(u) {
      const p = this.player, g = this.toughest(u.c.reach);
      if (!g) return false;
      const a = Math.atan2(g.y - p.y, g.x - p.x), d = Math.max(0, Math.hypot(g.x - p.x, g.y - p.y) - g.r - 46);
      Object.assign(u, { x0: p.x, y0: p.y, x1: p.x + Math.cos(a) * d, y1: p.y + Math.sin(a) * d, a, hit: 0 });
      u.prey = g; p.aim = a; this.safeTill = this.time_ + u.c.time + .4; sound('ole');
    },
    run(u) {
      const p = this.player, { c } = u, k = ramp(u.age, .3, .48);
      p.x = u.x0 + (u.x1 - u.x0) * k; p.y = u.y0 + (u.y1 - u.y0) * k;
      if (k < 1 || u.hit) return;
      u.hit = 1;
      const ink = this.tone(GLOW.silverbull), g = u.prey.hp > 0 ? u.prey : this.toughest(200), before = this.kills;
      if (!g) return;
      const { x, y } = g;
      this.jab = { angles: [u.a], reach: 120, age: 0 }; this.freeze = .12; this.shake = 20; sound('estoque'); sound('slam');
      this.flare('thrust', u.x0, u.y0, { angles: [u.a], r: Math.hypot(x - u.x0, y - u.y0) + 90, half: 30, ink }); this.flare('slice', x, y - 8, { r: 110, ink }); this.flare('blast', x, y, { r: c.blast, ink });
      this.ultHit(g, c.rate, u.a, 1.5);
      if (!this.result) for (const o of this.within(x, y, c.blast)) { if (o !== g) this.ultHit(o, c.ring, Math.atan2(o.y - y, o.x - x), 1.5); if (this.result) return; }
      this.countSweep(before);
    },
    end() { this.safeTill = this.time_ + .4; },
    draw(u, over, ground) {
      const ink = this.tone(GLOW.silverbull), p = this.player, s = Math.min(1, u.left * 4);
      this.dim(ground, .45 * s);
      if (u.age < .48) { const k = ramp(u.age, 0, .3); over.lineStyle(DOT * (1 + 3 * (1 - k)), ink[2], k).lineBetween(p.x, p.y - 8, u.x1 + Math.cos(u.a) * 60, u.y1 - 8 + Math.sin(u.a) * 60); for (const r of [40, 70]) over.lineStyle(DOT * 1.5, ink[3], k).strokeCircle(u.x1 + Math.cos(u.a) * 60, u.y1 - 8 + Math.sin(u.a) * 60, r * (2 - k)); }
      this.light(p.x, p.y, 180, ink[2], .8 * s);
    },
  },
});
Object.assign(HEROES, { ramon: { weapon: 'estoc', march: true, legs: 19, hip: 17, arm: [13, 17], hand: [8, 16], top: 0, cloth: 'Aan',
  ink: { s: '#f0c8a4', S: '#c49474', h: '#1c1a24', H: '#48445c', j: '#100e16', b: '#c82838', q: '#2a2226', w: '#ffffff', r: '#c82838', R: '#982430', a: '#e8b030', A: '#ffe07a', n: '#a87818', y: '#ffffff', k: '#1a1620', K: '#17131c', p: '#f0e4e8' }, body: [
    '..............', '.kk.kkkkkk.kk.', '.kkkkkkkkkkkk.', '..kHHkkkkkkk..', '..hhhhhhhhhh..', '..hhhhhhhhhj..', '.hhhsssssshhj.', '.hhssssssshhj.', '..hssKssKssj..', '..hssKssKssj..', '..sssssssSss..', '...ssssSSss...', '...wwrrrrww...', '.AAawrrRwaann.', 'AAnaawrwaanann', 'AanaawrwaanaAn', 'ssabbbbbbbbass', 'ss.AaAaAaAa.ss', '..aAaAaAaAan..', '..aaaa..aaaa..', '..ppp....ppp..', '.kkkk....kkkk.'] } });
Object.assign(RANK, {
  redcape:     { cloth: ['#ff8c6c', '#d8382c', '#841420'], ink: { b: '#ffd75e', r: '#1c1a24', R: '#100e16' }, weapon: 'redestoc', hand: [8, 16] },
  silverblade: { cloth: ['#ffffff', '#a8b8d4', '#5c6c8c'], ink: { b: '#3c4c74', r: '#3c4c74', R: '#24304c' }, weapon: 'silverestoc', hand: [8, 16] },
});
const estocArt = ['..w..', '..w..', '..wg.', '..wg.', '..wg.', '..wg.', '..wg.', '..wg.', '..wg.', '..wg.', '..wg.', '.yyY.', 'y.s.Y', '.yssY', '..yY.'];
Object.assign(WEAPONS, {
  estoc:       { grip: [2, 12], swing: 1.35, ink: { s: '#f0c8a4', S: '#c49474', w: '#ffffff', g: '#a8b8cc', y: '#ffe07a', Y: '#a87818' }, art: estocArt },
  redestoc:    { grip: [2, 12], swing: 1.35, ink: { s: '#f0c8a4', S: '#c49474', w: '#ffe8c8', g: '#ff8c5c', y: '#d8382c', Y: '#841420' }, art: estocArt },
  silverestoc: { grip: [2, 12], swing: 1.35, ink: { s: '#f0c8a4', S: '#c49474', w: '#ffffff', g: '#b8d4ff', y: '#dfe8f8', Y: '#7c8cac' }, art: estocArt },
});
Object.assign(TRIM, { redestoc: 'gyY', silverestoc: 'gyY' });
COSTUMES.ramon = [{ id: 'midnightbull', name: '한밤의 투우사', cost: 'plain', ink: { a: '#2c3c78', A: '#7c94dc', n: '#1a2248', b: '#e8ecf8', r: '#e8ecf8', R: '#a8b0cc', p: '#dfe6f8', h: '#3c3450', H: '#6c6088', j: '#241c34' }, weapon: { y: '#7c94dc', Y: '#2c3c78', g: '#b8c8f0' }, over: [] }];
Object.assign(CREW_GOALS, { grazes: '스치며 처치', estocs: '마지막 칼 꽂기' });
Object.assign(CREW_LINES, { grazes: n => `망토로 ${n}마리 처치`, estocs: n => `마지막 칼 ${n}번 꽂기` });
Object.assign(CREW_CARDS, {
  cape: { name: '망토', skill: true, text: () => `몸 가까이 스친 몬스터를 저절로 벱니다. 같은 몬스터는 ${num(CONFIG.cape.again)}초에 한 번만 벱니다` },
  ole: { name: '올레', skill: true, text: () => `망토가 노랗게 번쩍일 때 대시하면 그 공격을 피하고, 때리려던 몬스터가 ${num(CONFIG.ole.stun)}초 멈춥니다` },
  estoque: { name: '마지막 칼', skill: true, text: () => `올레에 ${CONFIG.estoque.need}번 성공하면 가장 튼튼한 몬스터에게 아주 센 칼을 꽂습니다. 맞으면 모은 횟수가 하나 줄어듭니다` },
  redcape: { job: true, text: () => { const c = CONFIG.promotions.redcape; return `물리 피해 +${percent(c.bonus)}, 같은 몬스터를 ${percent(c.flow)} 더 자주 벰`; } },
  silverblade: { job: true, text: () => { const c = CONFIG.promotions.silverblade; return `물리 피해 +${percent(c.bonus)}, 올레 ${CONFIG.estoque.need - c.fewer}번이면 마지막 칼을 꽂고, 마지막 칼 피해 +${percent(c.keen)}`; } },
});
