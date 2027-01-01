// 팔크(갑옷 벗는 기사). 숫자는 crew-data.js의 sunder, shed, plates와 ironfort, bareblade
// this.crew: plates 지금 입은 갑옷, fed 다음 갑옷까지 모은 수, plated 다시 입은 횟수, bare 갑옷 없이 싸운 시간, drops 땅에 떨어져 터지기 직전의 갑옷
Object.assign(GLOW, { steelcoat: [0x2c3244, 0x8c98b4, 0xffb060, 0xffffff], fortress: [0x3a4258, 0xa8b4d0, 0xfff0b8, 0xffffff], unbound: [0x6a1c10, 0xf0682c, 0xffd28a, 0xffffff] });
Object.assign(JOB_INK, { ironfort: 'fortress', bareblade: 'unbound' });
Object.assign(SKILL_INK, { sunder: 'steelcoat', shed: 'fire', plates: 'steelcoat', shard: 'steelcoat', 'ult-ironfort': 'fortress', 'ult-bareblade': 'unbound' });
Object.assign(TRAILS, { plateShard: ['line', 7, 'fire'] });
Object.assign(FLYING, { shard: 'plateShard' });
CONFIG.shard = { ...PLAIN, rate: 1, reach: 230, speed: 620, size: 16 }; // 날아가는 조각
CREW_EXTRA.push('shard');
Object.assign(EFFECTS, {
  plateShard: { ink: { a: '#4c5468', A: '#a8b4d0', n: '#2c3244', f: '#ff9c3c' }, art: ['.aAAa..', 'faAAAan', 'ffaAaan', '.faann.'] },
  plateDrop: { ink: { a: '#4c5468', A: '#a8b4d0', n: '#2c3244', f: '#ff9c3c', w: '#ffffff' }, art: ['aa.....nn', 'aAAa.aann', 'aAwAAAaan', 'aAAAffaan', '.aAffaan.', '.aAAaaan.', '..aaann..', '...ann...'] },
});

CREW.armorknight = {
  blank: () => ({ plates: CONFIG.plates.few, fed: 0, plated: 0, bare: 0, drops: [], shake: 0 }),
  show() { const c = this.crew; return { plates: c.plates, fed: c.fed, shake: c.shake, drops: c.drops }; },
  goals() { return { plated: this.crew.plated, bare: Math.floor(this.crew.bare) }; },
  pace(k) { // 대검은 갑옷이 적을수록 빠르다
    if (k !== 'sunder') return 1;
    const c = CONFIG.sunder, n = this.crew.plates, gone = Math.max(0, this.mostPlates() - n);
    return c.interval / (c.interval + c.slow * Math.min(n, 4)) * (1 + this.sk('sunder', 'light') * gone) * (n ? 1 : 1 + this.perk('rush'));
  },
  step() { return this.crew.plates ? 1 : 1 + this.perk('run'); },
  wait(t) { return this.crew.plates ? t : Math.min(t, CONFIG.shed.empty); },
  rate(g, k) {
    if (k !== 'sunder') return 1;
    const c = CONFIG.sunder, n = Math.min(this.crew.plates, 6);
    return (c.bare + c.heavy * n) * (1 + this.sk('sunder', 'weight') * n) * (1 + this.sk('plates', 'guard') * n);
  },
  acts: { sunder() { return this.sunderCut(); } },

  tend(dt) {
    const c = this.crew;
    c.shake = Math.max(0, c.shake - dt);
    if (!c.plates) c.bare += dt;
    for (const q of c.drops) { q.age += dt; q.left -= dt; }
    c.drops = c.drops.filter(q => q.left > 0);
  },
  dash() { // 갑옷 한 겹을 떠난 자리에 남긴다
    const c = this.crew, p = this.player, keep = this.sk('shed', 'keep'), s = CONFIG.shed;
    if (!c.plates) return;
    this.activeIn = this.activeWait(); // 떨어지기 전의 수로 다시 셈한다
    if (!keep) { c.plates--; c.shake = .3; }
    const { x, y } = p, r = s.blast * this.reachRate() * (1 + this.sk('shed', 'blast')), damage = this.damage('shed') * (keep || 1);
    c.drops.push({ x, y, left: s.wait, age: 0 });
    this.booms.push({ x, y, r, k: 'shed', left: s.wait, push: 1, damage, art: () => {
      this.flare('scorch', x, y, { r, ink: this.tone(GLOW.fire) }); this.flare('blast', x, y, { r, ink: this.inkOf('shed') });
      this.shake = Math.max(this.shake, 9); sound('explode');
      if (this.sk('shed', 'scatter')) for (let i = 0; i < s.shards; i++) { const b = this.launch('shard', x, y, TAU * i / s.shards + .3, Infinity); b.damage = this.damage('shed') * this.sk('shed', 'scatter'); b.from = 'shed'; }
    } });
  },
  slay(g) { this.feedPlate(g.big ? 5 : 1); },
  dealt(g, real) { if (this.bossMax && BOSSES.includes(g.type)) this.feedPlate(real / this.bossMax * 100 * CONFIG.plates.boss); },
  guard() { // 갑옷이 공격을 대신 막는다
    const c = this.crew, p = this.player;
    if (!this.stats.plates || !c.plates) return false;
    c.plates--; c.shake = .35;
    p.hurt = CONFIG.player.hitCooldown;
    sound('block');
    this.number(p.x, p.y - 46, '갑옷', '#cfdbe8');
    this.flare('shatter', p.x, p.y, { r: 30, ink: this.inkOf('plates') });
    const thorns = this.sk('plates', 'thorns');
    if (thorns) { const { x, y } = p, r = CONFIG.plates.thorn * this.reachRate(); this.booms.push({ x, y, r, k: 'plates', left: .01, push: 1, damage: this.damage('plates', thorns), art: () => this.flare('thorns', x, y, { r, ink: this.inkOf('plates') }) }); }
    return true;
  },

  draw(over, ground) {
    const c = this.crew, p = this.player, ink = this.inkOf('plates'), t = this.time_, most = this.mostPlates();
    for (const q of c.drops) { const k = clamp(q.age / CONFIG.shed.wait, 0, 1); ground.fillStyle(0xff9c3c, .25 + .3 * k).fillCircle(q.x, q.y, 20 + 24 * k); over.fillStyle(ink[0], 1).fillRect(q.x - 11, q.y - 16, 22, 20).fillStyle(k > .5 ? 0xfff3b8 : 0xff9c3c, 1).fillRect(q.x - 6, q.y - 11, 12, 10); }
    if (p.fall) return;
    // 몸 둘레를 도는 갑옷 조각: 남은 겹이 그대로 보인다
    for (let i = 0; i < c.plates; i++) {
      const a = t * .9 + TAU * i / c.plates, x = p.x + Math.cos(a) * 31, y = p.y + 2 + Math.sin(a) * 12, pen = Math.sin(a) < 0 ? ground : over;
      pen.fillStyle(0x141822, 1).fillPoints([{ x: x - 8, y: y - 9 }, { x: x + 8, y: y - 9 }, { x: x + 8, y: y + 2 }, { x, y: y + 10 }, { x: x - 8, y: y + 2 }], true)
        .fillStyle(ink[1], 1).fillPoints([{ x: x - 5.5, y: y - 6.5 }, { x: x + 5.5, y: y - 6.5 }, { x: x + 5.5, y: y + 1 }, { x, y: y + 7 }, { x: x - 5.5, y: y + 1 }], true).fillStyle(ink[3], 1).fillRect(x - 4, y - 5, 3, 6);
    }
    if (!c.plates) { // 맨몸: 열기가 오른다
      for (let i = 0; i < 5; i++) { const k = (t * 1.7 + i / 5) % 1; over.fillStyle(i % 2 ? 0xffb060 : 0xff7a3c, 1 - k).fillRect(p.x + (noise(i, 2) - .5) * 34, p.y + 10 - 52 * k, DOT, DOT * 3); }
      this.light(p.x, p.y, 70, 0xff7a3c, .5);
    }
    pips(over, p.x, p.y - 58, most, c.plates, ink, clamp(c.fed / this.plateNeed(), 0, 1));
  },
};

Object.assign(CREW_KIT, {
  mostPlates() { return (this.stats.plates ? CONFIG.plates.most : CONFIG.plates.few) + this.perk('plus'); },
  plateNeed() { return Math.max(4, CONFIG.plates.need - this.sk('plates', 'less')); },
  feedPlate(n) {
    const c = this.crew, p = this.player, most = this.mostPlates();
    if (c.plates >= most) { c.fed = 0; return; }
    if ((c.fed += n) < this.plateNeed()) return;
    c.fed -= this.plateNeed(); c.plates++; c.plated++;
    this.flare('gather', p.x, p.y, { on: p, r: 34, ink: this.inkOf('plates') });
    sound('plate');
  },
  sunderCut() {
    const p = this.player, c = CONFIG.sunder, n = Math.min(this.crew.plates, 6), reach = this.reach('sunder') + c.longer * n, targets = this.nearest(reach);
    if (!targets.length) return false;
    p.aim = Math.atan2(targets[0].y - p.y, targets[0].x - p.x);
    this.swing = { k: 'sunder', age: 0, side: this.lastSide === 1 ? -1 : 1 };
    this.lastSide = this.swing.side;
    const half = this.slashHalf('sunder'), before = this.kills, damage = this.damage('sunder');
    this.flare('slash', p.x, p.y, { on: p, a: p.aim, r: reach, half, side: this.swing.side, ink: n ? this.inkOf('sunder') : this.tone(GLOW.unbound) });
    for (const g of targets) {
      const dx = g.x - p.x, dy = g.y - p.y, d = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx);
      if (Math.abs(Phaser.Math.Angle.Wrap(a - p.aim)) < half + Math.asin(Math.min(1, g.r / d))) this.strike(g, damage, a, .5 + .25 * n, 'sunder');
      if (this.result) break;
    }
    this.countSweep(before);
    this.freeze = CONFIG.feel.hitStop * (n ? 1 : .4);
    this.shake = Math.max(this.shake, CONFIG.feel.shake * (.5 + .2 * n));
    return true;
  },
});

Object.assign(ULT, {
  // 완전 무장: 모두 막고, 땅을 울리는 일격을 내리친다
  ironfort: {
    start(u) { u.blocks = 0; this.crew.plates = this.mostPlates(); this.crew.fed = 0; sound('plate'); this.flare('pillar', this.player.x, this.player.y, { on: this.player, r: 40, ink: this.tone(GLOW.fortress) }); },
    run(u, dt) {
      const p = this.player, { c } = u;
      every(u, dt, c.every, () => {
        const r = c.reach * this.reachRate(), before = this.kills;
        this.spin = { age: 0, from: p.aim };
        this.flare('wave', p.x, p.y, { r, ink: this.tone(GLOW.fortress) }); this.flare('thorns', p.x, p.y, { r: r * .85, ink: this.tone(GLOW.fortress) });
        this.shake = Math.max(this.shake, 12); this.freeze = .04; sound('slam');
        for (const g of this.within(p.x, p.y, r)) { this.ultHit(g, c.rate, Math.atan2(g.y - p.y, g.x - p.x), 1.3); if (this.result) return; }
        this.countSweep(before);
      });
    },
    draw(u, over, ground) {
      const p = this.player, ink = this.tone(GLOW.fortress), s = Math.min(1, u.left * 3), r = 50 + 3 * Math.sin(u.age * 9);
      for (const [d, color, w] of [[0, ink[0], 6], [0, ink[2], 2.4], [-7, ink[1], 1.4]]) over.lineStyle(DOT * w * s, color, s).strokePoints(Array.from({ length: 7 }, (_, i) => spot(p.x, p.y - 8, TAU * i / 6 + u.age * .8, r + d)));
      ground.fillStyle(ink[1], .2 * s).fillCircle(p.x, p.y, 90);
      this.light(p.x, p.y, 170, ink[2], .6 * s);
    },
  },
  // 해방: 입은 갑옷이 모두 터지고 아주 빠르게 벤다
  bareblade: {
    start(u) {
      const p = this.player, c = this.crew, { x, y } = p, n = c.plates, r = u.c.blast * this.reachRate();
      c.plates = 0; c.fed = 0; u.n = 0;
      this.booms.push({ x, y, r, ult: u.c.rate + u.c.each * n, left: .06, push: 1.6, art: () => { this.flare('scorch', x, y, { r, ink: this.tone(GLOW.fire) }); this.flare('blast', x, y, { r, ink: this.tone(GLOW.unbound) }); this.flare('wave', x, y, { r: r * 1.15, ink: this.tone(GLOW.unbound) }); this.shake = 16; this.freeze = .07; sound('explode'); sound('slam'); } });
    },
    run(u, dt) {
      const p = this.player, { c } = u;
      if (u.age < .25) return;
      every(u, dt, c.every, () => {
        const r = c.reach * this.reachRate(), near = this.nearest(r);
        if (!near.length || this.result) return;
        const a = p.aim = Math.atan2(near[0].y - p.y, near[0].x - p.x), half = 1.25, side = u.n++ % 2 ? 1 : -1, before = this.kills;
        this.swing = { k: 'sunder', age: 0, side };
        this.flare('slash', p.x, p.y, { on: p, a, r, half, side, ink: this.tone(GLOW.unbound) });
        sound('sunder');
        for (const g of near) { const b = Math.atan2(g.y - p.y, g.x - p.x); if (Math.abs(Phaser.Math.Angle.Wrap(b - a)) < half + .2) this.ultHit(g, c.cut, b, .25); if (this.result) return; }
        this.countSweep(before);
      });
    },
    draw(u, over, ground) {
      const p = this.player, ink = this.tone(GLOW.unbound), s = Math.min(1, u.left * 3);
      ground.fillStyle(ink[1], .16 * s).fillCircle(p.x, p.y, 110 + 8 * Math.sin(u.age * 11));
      for (let i = 0; i < 12; i++) { const k = (u.age * 2.4 + noise(i, 3)) % 1; over.fillStyle(ink[i % 2 ? 2 : 1], (1 - k) * s).fillRect(p.x + (noise(i, 1) - .5) * 70, p.y + 16 - 90 * k, DOT, DOT * 5); }
      this.light(p.x, p.y, 180, ink[1], .7 * s);
    },
  },
});

Object.assign(HEROES, { falk: { weapon: 'blackblade', legs: 19, hip: 17, arm: [13, 17], hand: [8, 16], top: 0, cloth: 'Aan',
  ink: { 5: '#eab48e', 6: '#c98a64', K: '#17131c', h: '#3a2420', H: '#7a4a34', s: '#3c4458', S: '#2c3244', a: '#4c5468', A: '#8c98b4', n: '#2c3244', y: '#a0a8bc', Y: '#646c84', r: '#1a1620', R: '#a83c2c', k: '#1a1620', e: '#ff9c3c', b: '#a83c2c', q: '#3c4458' }, body: [
    '......bb......',
    '....aabbaa....',
    '...aaAAaaan...',
    '..aaAaaaaann..',
    '..aAaaaaaann..',
    '..aaaAaaaann..',
    '..aaaAaaaann..',
    '..kkkkAkkkkk..',
    '..kkeekeekkk..',
    '..kkkkkkkkkk..',
    '..aakakakann..',
    '...akakakan...',
    '..yyyyyyyyYY..',
    '.AAarrRRraann.',
    'AAaaaRRaaaannn',
    'AaaaaRRaaaaann',
    'ssaaRRyyRRaass',
    'ss.aaaaaaaa.ss',
    '..aaaaaaaaan..',
    '..qqqq..qqqq..',
    '..qqq....qqq..',
    '.kkkk....kkkk.'] } });
Object.assign(RANK, {
  ironfort:  { cloth: ['#ffffff', '#b8c2d8', '#6c7690'], ink: { y: '#ffe07a', Y: '#d99a2b', e: '#ffd75e', b: '#3f63c4', R: '#3f63c4', q: '#8a94ac', s: '#a8b2c8', S: '#6c7690' }, hat: 'bastion', weapon: 'fortblade', hand: [8, 16] },
  bareblade: { cloth: ['#eab48e', '#d0906a', '#9c6244'], ink: { s: '#eab48e', S: '#c98a64', r: '#a83c2c', R: '#a83c2c', y: '#a83c2c', Y: '#7a2418', q: '#3a2c2c' }, hat: 'loosehair', weapon: 'emberblade', hand: [8, 16] },
});
HAT.bastion = [2, 0, 'y..yyyy..y', 'yyyyYYyyyy'];
HAT.loosehair = [1, 0, '...HHHHHh...', '..HHhhhhhhh.', '.HhhhhhhhhhH', '.hhhhhhhhhhh', '.hh5555555hh', '.h55555555hh', '.h55555555hh', '.h55K55K55hh', '.h55K55K55h.', '.h55555556h.', '..55666655..', '...55555....'];
Object.assign(RANK.bareblade.ink, { h: '#3a2420', H: '#7a4a34', K: '#17131c' });
const broad = (edge = 'w') => [`..${edge}....`, `.${edge}gG...`, ...Array(13).fill(`${edge}ggGq..`), 'yyyyyyY', '..ss...', '..ss...', '..lL...', '..yY...'];
Object.assign(WEAPONS, {
  blackblade: { grip: [3, 16], swing: 1.35, ink: { s: '#3c4458', S: '#2c3244', w: '#dfe6f2', g: '#8c98b4', G: '#646c84', q: '#3c4458', y: '#a83c2c', Y: '#6c2018' }, art: broad() },
  fortblade:  { grip: [3, 16], swing: 1.35, ink: { s: '#a8b2c8', S: '#6c7690', w: '#ffffff', g: '#dbe5f6', G: '#a8b4d0', q: '#7886a8', y: '#ffe07a', Y: '#d99a2b' }, art: broad() },
  emberblade: { grip: [3, 16], swing: 1.35, ink: { s: '#eab48e', S: '#c98a64', w: '#fff3b8', g: '#ffb060', G: '#f0682c', q: '#a83418', y: '#3a2420', Y: '#241612' }, art: broad() },
});
Object.assign(TRIM, { fortblade: 'yY', emberblade: 'gGq' });
COSTUMES.falk = [{ id: 'verdigris', name: '청동 갑주', cost: 'plain', ink: { a: '#3c7a6c', A: '#7cc4ac', n: '#1f4a42', y: '#e0a85c', Y: '#a06c2c', e: '#ffe07a', b: '#e0a85c', R: '#e0a85c', q: '#2c5a50', s: '#2c5a50', S: '#1f4a42' }, weapon: { g: '#e0a85c', G: '#b87c34', q: '#7a4c1c', w: '#ffe6b0', y: '#7cc4ac', Y: '#3c7a6c', s: '#2c5a50', S: '#1f4a42' }, over: [] }];

Object.assign(CREW_GOALS, { plated: '갑옷 다시 입기', bare: '갑옷 없이 싸운 초' });
Object.assign(CREW_LINES, { plated: n => `갑옷 ${n}번 다시 입기`, bare: n => `갑옷 없이 ${n}초 싸우기` });
Object.assign(CREW_CARDS, {
  sunder: { name: '대검', skill: true, text: () => '앞을 크게 벱니다. 갑옷이 많으면 느리지만 세고 넓게, 없으면 아주 빠르게 벱니다' },
  shed: { name: '벗어 던지기', skill: true, text: () => `대시하면 갑옷 한 겹이 떨어져 떠난 자리에서 터집니다. 갑옷이 없으면 대시가 ${num(CONFIG.shed.empty)}초 만에 찹니다` },
  plates: { name: '갑옷 네 겹', skill: true, text: () => `갑옷이 ${CONFIG.plates.most}겹까지 늘고, 한 겹이 공격을 한 번 대신 막은 뒤 떨어집니다. ${CONFIG.plates.need}마리를 잡을 때마다 한 겹을 다시 입습니다` },
  ironfort: { job: true, text: () => { const c = CONFIG.promotions.ironfort; return `물리 피해 +${percent(c.bonus)}, 방어 +${c.defense}, 갑옷을 ${c.plus}겹 더 입음`; } },
  bareblade: { job: true, text: () => { const c = CONFIG.promotions.bareblade; return `갑옷이 없으면 공격이 ${percent(c.rush)}, 이동이 ${percent(c.run)} 더 빨라짐`; } },
});
