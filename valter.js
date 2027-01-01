// 발터(현상금 사냥꾼). 숫자는 crew-data.js의 crossbow, chase, wanted와 redlist, gamehunter
// this.crew: targets 지금 표적들, left 표적을 쫓을 남은 시간, streak 이어 잡은 수(빨라지는 정도), run 이번에 이은 수, best 가장 길게 이은 수, caught 모두 잡은 수, shots 쏜 횟수
Object.assign(GLOW, { bounty: [0x6a1a1c, 0xd8443c, 0xffc08a, 0xffffff], redlist: [0x7a1420, 0xf0503c, 0xffd28a, 0xffffff], trophy: [0x5a3a14, 0xd09a3c, 0xffe8a8, 0xffffff] });
Object.assign(JOB_INK, { redlist: 'redlist', gamehunter: 'trophy' });
Object.assign(SKILL_INK, { crossbow: 'bounty', chase: 'bounty', wanted: 'bounty', 'ult-redlist': 'redlist', 'ult-gamehunter': 'trophy' });
Object.assign(TRAILS, { bolthead: ['line', 6, 'bounty'], bolthuge: ['line', 12, 'trophy'] });
Object.assign(FLYING, { crossbow: 'bolthead', chase: 'bolthead' });
Object.assign(EFFECTS, {
  bolthead: { ink: { l: '#8a5a34', L: '#5c3820', r: '#d8443c', R: '#8c2224', w: '#ffffff', g: '#c6d2e0' }, art: ['rR.......g..', 'rrlllllllwg.', 'RRLLLLLLLgww', 'rR.......g..'] },
  bolthuge: { ink: { l: '#8a5a34', L: '#5c3820', r: '#ffd75e', R: '#b9862e', w: '#ffffff', g: '#dfe8f2', q: '#8797ad' }, art: ['rrR..........gq...', '.rrR.........wgq..', 'rrrllllllllllwwgq.', 'RRRLLLLLLLLLLwwwgg', 'rrrllllllllllwwgq.', '.rrR.........wgq..', 'rrR..........gq...'] },
});

CREW.bountyhunter = {
  blank: () => ({ targets: [], left: 0, streak: 0, run: 0, best: 0, caught: 0, shots: 0, sneak: 0, blows: 0 }),
  show() { const c = this.crew; return { targets: c.targets.map(g => ({ x: g.x, y: g.y, r: g.r })), left: c.left, streak: c.streak }; },
  goals() { return { chain: this.crew.best, bounties: this.crew.caught }; },
  pace() { return 1 + this.crew.streak * (this.stats.wanted ? CONFIG.wanted.each + this.sk('wanted', 'each') : 0); },
  rate(g, k) { // 표적과 엘리트에게 더 아프다
    if (k !== 'crossbow' && k !== 'chase') return 1;
    const mine = this.crew.targets.includes(g);
    return (1 + (mine ? CONFIG.crossbow.marked : 0)) * (1 + (g.big ? this.perk('tough') + (mine ? this.sk('wanted', 'bigger') : 0) : 0));
  },
  acts: { crossbow() { return this.shootBounty(); } },

  tend(dt) {
    const c = this.crew;
    c.targets = c.targets.filter(g => g.hp > 0 && this.goblins.includes(g));
    if ((c.left -= dt) <= 0) { if (c.targets.length && this.stats.wanted) { if (c.streak) this.say('표적을 놓쳤습니다'); c.streak = 0; c.run = 0; } c.targets = []; }
    if (c.targets.length < this.mostTargets() && (!c.targets.length || c.left > 0)) this.postBounty(!c.targets.length);
  },
  slay(g) { if (this.crew.targets.includes(g)) { this.crew.targets.splice(this.crew.targets.indexOf(g), 1); this.claim(g); } },
  hit(b, g) { // 큰 몬스터는 몇 번 맞히면 잡은 것으로 친다
    const c = this.crew;
    if (g.hp > 0 && g.big && c.targets.includes(g) && ++c.blows >= CONFIG.wanted.blows) { c.blows = 0; this.claim(g, true); }
    if (this.sk('crossbow', 'blast') && !b.boomed && (c.targets.includes(g) || b.target === g)) { // 굵은 화살
      b.boomed = true;
      const r = this.sk('crossbow', 'blast') * this.reachRate(), x = g.x, y = g.y;
      this.booms.push({ x, y, r, k: 'crossbow', left: .02, push: .4, damage: this.damage('crossbow') * this.sk('crossbow', 'boom'), art: () => { this.flare('blast', x, y, { r, ink: this.inkOf('crossbow') }); sound('explode'); } });
    }
  },

  dash(d) {
    const a = Math.atan2(d.y, d.x), p = this.player, c = CONFIG.chase, turn = Phaser.Math.Angle.Wrap;
    if (this.sk('chase', 'ambush')) this.crew.sneak = 1;
    const g = this.crew.targets.find(g => Math.abs(turn(Math.atan2(g.y - p.y, g.x - p.x) - a)) < c.facing);
    if (g) { p.dash.left *= c.long; p.dash.prey = g; this.flare('gather', p.x, p.y, { on: p, r: 34, ink: this.inkOf('chase') }); }
  },
  land(d) {
    if (!d.prey || this.result) return;
    const p = this.player, g = d.prey.hp > 0 && this.goblins.includes(d.prey) ? d.prey : this.nearest(CONFIG.chase.reach)[0];
    if (!g) return;
    p.aim = Math.atan2(g.y - p.y, g.x - p.x); p.cast = .25;
    const b = this.launch('chase', p.x, p.y, p.aim, CONFIG.chase.pierce);
    b.target = g;
    if (this.crew.sneak) { this.crew.sneak = 0; b.damage = this.damage('chase') * 2; b.o.setScale(1.5 / RES); }
    sound('crossbow');
  },

  draw(over, ground) {
    const c = this.crew, t = this.time_, ink = this.inkOf('wanted'), learned = !!this.stats.wanted, p = this.player;
    for (const g of c.targets) { // 조준 표시: 남은 시간만큼 좁혀진다
      const k = learned ? clamp(c.left / (CONFIG.wanted.time + this.sk('wanted', 'time')), 0, 1) : 1, r = g.r + 13 + 9 * k + Math.sin(t * 7) * 1.5, y = g.y - 8, hurry = learned && c.left < 2 && t % .3 < .15;
      for (const [w, color] of [[2.6, 0x2a0a0c], [1.3, hurry ? ink[3] : ink[1]]]) {
        over.lineStyle(DOT * w, color, 1).strokeCircle(g.x, y, r);
        for (let i = 0; i < 4; i++) { const a = TAU * i / 4, q = spot(g.x, y, a, r - 7), e = spot(g.x, y, a, r + 9); over.lineBetween(q.x, q.y, e.x, e.y); }
      }
      // 화면 밖의 표적은 둘레에 화살표로 알린다
      const d = Math.hypot(g.x - p.x, g.y - p.y);
      if (d > 250) { const a = Math.atan2(g.y - p.y, g.x - p.x), q = spot(p.x, p.y, a, 58), at = (f, s) => spot(q.x, q.y, a, f, s); over.fillStyle(0x2a0a0c, 1).fillPoints([at(15, 0), at(-8, 11), at(-8, -11)], true).fillStyle(ink[1], 1).fillPoints([at(11, 0), at(-5, 7), at(-5, -7)], true); }
      this.light(g.x, g.y, r * 1.6, ink[1], .4);
    }
    if (learned && !p.fall) pips(over, p.x, p.y - 58, CONFIG.wanted.most + this.perk('steps'), c.streak, this.inkOf('wanted'));
  },
};

Object.assign(CREW_KIT, {
  mostTargets() { return 1 + this.sk('wanted', 'crowd') + this.perk('more'); },
  // 새 표적: 엘리트와 보스부터, 그다음은 알맞게 떨어진 몬스터
  postBounty(fresh) {
    const c = this.crew, w = CONFIG.wanted, p = this.player, { arena } = CONFIG;
    const free = this.nearest(w.far).filter(g => !c.targets.includes(g) && g.x > 0 && g.y > 0 && g.x < arena.width && g.y < arena.height);
    const big = free.filter(g => g.big), far = free.filter(g => Math.hypot(g.x - p.x, g.y - p.y) > w.near), pool = big.length ? big : far.length ? far : free;
    if (!pool.length) return;
    const g = pool[Math.floor(Math.random() * Math.min(pool.length, 8))];
    c.targets.push(g); c.blows = 0;
    if (fresh) c.left = w.time + this.sk('wanted', 'time');
    this.flare('sigil', g.x, g.y + 8, { on: g, r: g.r + 26, ink: this.inkOf('wanted'), points: 4, life: .45 });
  },
  // 표적을 잡았다
  claim(g, still) {
    const c = this.crew, w = CONFIG.wanted, learned = !!this.stats.wanted, most = w.most + this.perk('steps');
    c.caught++; c.run++; c.best = Math.max(c.best, c.run);
    if (learned) c.streak = this.sk('wanted', 'top') && g.big && !still ? most : Math.min(most, c.streak + 1);
    c.left = w.time + this.sk('wanted', 'time');
    if (this.sk('chase', 'again')) this.activeIn = 0;
    this.flare('wave', g.x, g.y, { r: 46, ink: this.inkOf('wanted') });
    sound('claim');
  },
  shootBounty() {
    const p = this.player, c = this.crew, near = this.nearest(this.reach('crossbow'));
    if (!near.length) return false;
    const g = near.find(g => c.targets.includes(g)) || near[0], to = q => Math.atan2(q.y - p.y, q.x - p.x), heavy = this.perk('nth') && ++c.shots % this.perk('nth') === 0;
    p.aim = to(g); p.cast = .25;
    const b = this.launch('crossbow', p.x, p.y, p.aim, heavy ? Infinity : this.piercing('crossbow')), base = this.damage('crossbow');
    b.target = g; b.damage = base;
    if (heavy) { b.damage *= this.perk('heavy'); b.size *= 1.8; b.o.setTexture(this.shotSkin('bolthuge')); this.shake = Math.max(this.shake, 4); }
    if (c.sneak) { c.sneak = 0; b.damage *= 2; b.o.setScale((heavy ? 1.2 : 1.5) / RES); }
    if (this.sk('crossbow', 'twin')) { const o = near.find(q => q !== g); const x = this.launch('crossbow', p.x, p.y, o ? to(o) : p.aim + .16, this.piercing('crossbow')); x.damage = base * this.sk('crossbow', 'twin'); }
    return true;
  },
});

Object.assign(ULT, {
  // 총수배령: 화면의 모두에게 조준 표시가 붙고 화살이 쏟아진다
  redlist: {
    start(u) { if (!this.nearest(u.c.reach).length) return false; u.n = 0; u.shots = []; sound('claim'); },
    run(u, dt) {
      const { c } = u, p = this.player;
      every(u, dt, c.every, () => {
        const near = this.nearest(c.reach);
        if (!near.length || this.result) return;
        const big = near.find(g => g.big), g = u.n++ % 3 === 0 && big ? big : near[Math.floor(noise(u.n, 7) * near.length)];
        u.shots.push({ x: p.x, y: p.y - 10, tx: g.x, ty: g.y - 8, age: 0 });
        this.flare('hit', g.x, g.y - 10, { ink: this.tone(GLOW.redlist), big: true });
        if (u.n % 2) sound('crossbow');
        this.ultHit(g, c.rate, Math.atan2(g.y - p.y, g.x - p.x), .5);
      });
      for (const q of u.shots) q.age += dt;
      u.shots = u.shots.filter(q => q.age < .16);
    },
    draw(u, over, ground) {
      const p = this.player, ink = this.tone(GLOW.redlist), s = Math.min(1, u.left * 3);
      this.dim(ground, .3 * s);
      ground.lineStyle(DOT * 2, ink[1], .6 * s).strokeCircle(p.x, p.y, 120 + 30 * Math.sin(u.age * 5));
      for (const g of this.nearest(u.c.reach).slice(0, 40)) { const r = g.r + 10 + 24 * (1 - settle(Math.min(1, u.age * 3))); over.lineStyle(DOT * 1.2, ink[1], s).strokeCircle(g.x, g.y - 8, r).lineBetween(g.x - r - 6, g.y - 8, g.x - r + 5, g.y - 8).lineBetween(g.x + r - 5, g.y - 8, g.x + r + 6, g.y - 8); }
      for (const q of u.shots || []) { const k = q.age / .16, a = Math.atan2(q.ty - q.y, q.tx - q.x), d = Math.hypot(q.tx - q.x, q.ty - q.y), at = (f, w) => spot(q.x, q.y, a, d * f, w); over.fillStyle(ink[1], .8 * (1 - k)).fillPoints([at(k * .6, 0), at(1, 5), at(1, -5)], true).fillStyle(ink[3], 1 - k).fillPoints([at(.2 + k * .6, 0), at(1, 2), at(1, -2)], true); }
      this.light(p.x, p.y, 200, ink[1], .5 * s);
    },
  },
  // 생사 불문: 가장 튼튼한 몬스터에게 터지는 화살을 퍼붓는다
  gamehunter: {
    start(u) { const g = this.toughest(u.c.reach); if (!g) return false; Object.assign(u, { x: g.x, y: g.y, g, falls: [], n: 0 }); sound('claim'); },
    run(u, dt) {
      const { c } = u, fly = .22;
      if (!(u.g?.hp > 0) || !this.goblins.includes(u.g)) u.g = this.toughest(c.reach);
      if (u.g) { u.x = u.g.x; u.y = u.g.y; }
      if (u.left > fly + .05) every(u, dt, c.every, () => { const a = u.n++ * 2.4; u.falls.push({ x: u.x + Math.cos(a) * 26 * (u.n % 3), y: u.y + Math.sin(a) * 20 * (u.n % 3), in: fly, a: -Math.PI / 2 + (noise(u.n, 3) - .5) * 1.2 }); });
      for (const q of [...u.falls]) {
        if ((q.in -= dt) > 0) continue;
        u.falls.splice(u.falls.indexOf(q), 1);
        this.flare('blast', q.x, q.y, { r: c.blast, ink: this.tone(GLOW.trophy) });
        this.shake = Math.max(this.shake, 7); sound('explode');
        for (const g of this.within(q.x, q.y, c.blast)) { this.ultHit(g, c.rate, Math.atan2(g.y - q.y, g.x - q.x), .5); if (this.result) return; }
      }
    },
    draw(u, over, ground) {
      const ink = this.tone(GLOW.trophy), s = Math.min(1, u.left * 3), { x, y } = u, r = 74 + 50 * (1 - settle(Math.min(1, u.age * 2.5)));
      this.dim(ground, .35 * s);
      for (const [w, color] of [[3.4, 0x2a1a08], [1.8, ink[2]]]) { over.lineStyle(DOT * w, color, s).strokeCircle(x, y - 8, r).strokeCircle(x, y - 8, r * .55); for (let i = 0; i < 4; i++) { const a = TAU * i / 4, q = spot(x, y - 8, a, r * .7), e = spot(x, y - 8, a, r * 1.25); over.lineBetween(q.x, q.y, e.x, e.y); } }
      for (const q of u.falls || []) { const k = q.in / .22, at = (d, w) => spot(q.x, q.y - 8, q.a, 420 * k + d, w); over.fillStyle(ink[1], .7).fillPoints([at(0, 7), at(150, 0), at(0, -7)], true).fillStyle(ink[3], 1).fillPoints([at(-12, 0), at(40, 4), at(40, -4)], true); }
      this.light(x, y, 190, ink[1], .6 * s);
    },
  },
});

Object.assign(HEROES, { valter: { weapon: 'crossbow', legs: 19, hip: 17, arm: [14, 18], hand: [8, 16], top: 0, cloth: 'Aan',
  ink: { s: '#ecc8a8', S: '#bc9474', h: '#3a2c24', H: '#7c5438', j: '#241a14', a: '#7c2c2c', A: '#a84c44', n: '#4c1a1c', w: '#f8f4fc', W: '#bdb2cc', r: '#c83240', y: '#ffd75e', k: '#4a3020' }, body: [
    '...kkkkkk.....',
    '...kHkkkkk....',
    '...rrrrrrr....',
    'kkkkkkkkkkkkkk',
    '..kkkkkkkkkk..',
    '..hhhhhhhhhj..',
    '..hsssssssSh..',
    '..hsssssssSh..',
    '..hsssssssSh..',
    '..hssKssKssh..',
    '..hrrrrrrrrh..',
    '...rrrrrrrr...',
    '....rrrrrr....',
    '...wwwyywww...',
    '.AAaawwwwaann.',
    'AAaaaayyaaaann',
    'AaaaaaaaaaaAnn',
    'wwaaaayyaaaaWW',
    'ssAaaaaaaaanss',
    '..aaa....aaa..',
    '..kkk....kkk..',
    '.kkkk....kkkk.'] } });
Object.assign(RANK, {
  redlist:    { cloth: ['#f0604c', '#c42c34', '#7a1420'], ink: { k: '#2a1a20', H: '#5c4450', r: '#ffd75e' }, weapon: 'redbow', hand: [8, 16] },
  gamehunter: { cloth: ['#b08a54', '#7a5a34', '#4a341c'], ink: { k: '#3a2a1c', r: '#e8dcc0', H: '#6c5030' }, hat: 'antlers', weapon: 'hugebow', hand: [8, 16] },
});
HAT.antlers = [-1, -4, 'w............w', 'w.w........w.w', '.ww........ww.', '..ww......ww..'];
const crossArt = ['..gG......', '...gG.....', '.y..gG....', 'yllllgGww.', 'LssLLLgGGw', '.ss..gG...', '....gG....', '...gG.....'];
Object.assign(WEAPONS, {
  crossbow: { grip: [1.5, 4.5], bow: true, swing: 1, ink: { l: '#8a5a34', L: '#5c3820', g: '#8797ad', G: '#c6d2e0', w: '#ffffff', y: '#d8443c' }, art: crossArt },
  redbow:   { grip: [1.5, 4.5], bow: true, swing: 1, ink: { l: '#5a2026', L: '#38141a', g: '#e8504a', G: '#ffb08a', w: '#fff3b8', y: '#ffd75e' }, art: crossArt },
  hugebow:  { grip: [2.5, 5.5], bow: true, swing: 1, ink: { l: '#8a5a34', L: '#5c3820', g: '#b9862e', G: '#ffd75e', w: '#ffffff', y: '#e8dcc0' }, art: ['...gG.......', '....gG......', '.....gG.....', '.y....gG....', 'yyllllgGwww.', 'LssLLLLgGGww', '.ss...gG....', '.....gG.....', '....gG......', '...gG.......'] },
});
Object.assign(TRIM, { redbow: 'Ggy', hugebow: 'Ggy' });
COSTUMES.valter = [{ id: 'nightwatch', name: '밤거리 감시자', cost: 'plain', ink: { a: '#2f3c5c', A: '#566a98', n: '#1a2238', k: '#1c2230', H: '#46526e', r: '#8fc4f0', w: '#dfe8f4', W: '#a4b0c8', y: '#cfe0ff' }, weapon: { l: '#46526e', L: '#2a3248', y: '#8fc4f0' }, over: [] }];

Object.assign(CREW_GOALS, { chain: '표적 이어 잡기', bounties: '표적 잡기' });
Object.assign(CREW_LINES, { chain: n => `표적 ${n}번 이어 잡기`, bounties: n => `표적 ${n}번 잡기` });
Object.assign(CREW_CARDS, {
  crossbow: { name: '석궁', skill: true, text: () => `석궁을 쏘아 ${CONFIG.crossbow.pierce}마리를 꿰뚫습니다. 붉은 표적이 가까우면 표적부터 쏘고, 표적은 ${percent(CONFIG.crossbow.marked)} 더 아프게 맞습니다` },
  chase: { name: '추적', skill: true, text: () => '표적 쪽으로 대시하면 더 멀리 가고, 멈추는 순간 강한 화살을 한 발 더 쏩니다' },
  wanted: { name: '현상 수배', skill: true, text: () => `표적을 ${CONFIG.wanted.time}초 안에 잡으면 다음 표적이 생기고 사격이 ${percent(CONFIG.wanted.each)}씩, ${CONFIG.wanted.most}번까지 빨라집니다. 엘리트와 보스는 ${CONFIG.wanted.blows}번 맞히면 잡은 것으로 칩니다` },
  redlist: { job: true, text: () => { const c = CONFIG.promotions.redlist; return `물리 피해 +${percent(c.bonus)}, 표적이 ${c.more}마리 늘고 사격이 ${CONFIG.wanted.most + c.steps}번까지 빨라짐`; } },
  gamehunter: { job: true, text: () => { const c = CONFIG.promotions.gamehunter; return `물리 피해 +${percent(c.bonus)}, ${c.nth}번째 사격마다 모두 꿰뚫는 큰 화살을 쏨. 엘리트와 보스에게 주는 피해 +${percent(c.tough)}`; } },
});
