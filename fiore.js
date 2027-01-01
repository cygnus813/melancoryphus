// 피오레(곡예 도적). 숫자는 crew-data.js의 stiletto, hop, bladerain과 rooftop, knifestorm
// this.crew: n 이어 밟은 수, left 이어 밟을 남은 시간, trod 이번에 밟은 몬스터, air 떠 있는 남은 시간, best 가장 길게 이은 수, behind 등 찌르기의 남은 시간, rains 쏟아지는 칼비
Object.assign(GLOW, { acrobat: [0x1e5a3c, 0x4cc088, 0xd0ffd8, 0xffffff], rooftop: [0x28245c, 0x7a78e8, 0xd8d8ff, 0xffffff], knifestorm: [0x6a4a10, 0xe8b83c, 0xfff3b8, 0xffffff] });
Object.assign(JOB_INK, { rooftop: 'rooftop', knifestorm: 'knifestorm' });
Object.assign(SKILL_INK, { stiletto: 'acrobat', hop: 'acrobat', bladerain: 'acrobat', 'ult-rooftop': 'rooftop', 'ult-knifestorm': 'knifestorm' });
Object.assign(TRAILS, { stilettoFly: ['line', 5, 'acrobat'] });
Object.assign(FLYING, { stiletto: 'stilettoFly' });
Object.assign(EFFECTS, { stilettoFly: { ink: { w: '#ffffff', g: '#c6d2e0', G: '#8294ae', y: '#4cc088', b: '#2c2434' }, art: ['..y......', 'bbyggggw.', 'bbyGGGGgw', '..y......'] } });

CREW.acrobat = {
  blank: () => ({ n: 0, left: 0, trod: [], air: 0, best: 0, behind: 0, rains: [], bossAt: 0 }),
  show() { const c = this.crew; return { n: c.n, left: c.left, air: c.air, rains: c.rains }; },
  goals() { return { hops: this.crew.best, rained: this.slain.bladerain || 0 }; },
  rate(g, k) {
    const c = this.crew;
    return (k === 'stiletto' && c.behind > 0 ? 1 + this.sk('stiletto', 'behind') : 1) * (this.perk('rhythm') ? 1 + Math.min(this.perk('best'), this.perk('rhythm') * c.n) : 1);
  },
  acts: { stiletto() { return this.sting(); } },

  tend(dt) {
    const c = this.crew, p = this.player;
    c.air = Math.max(0, c.air - dt); c.behind = Math.max(0, c.behind - dt);
    for (const q of c.rains) q.age += dt;
    c.rains = c.rains.filter(q => q.age < .75);
    if (c.n && !p.dash && (c.left -= dt) <= 0) { // 땅에 내려왔다
      if (this.stats.bladerain && c.n >= this.rainNeed()) this.rainKnives(c.n);
      c.n = 0; c.trod = [];
    }
  },
  dash(d) { if (this.crew.n) this.safeTill = Math.max(this.safeTill || 0, this.time_ + .3); // 이어 밟는 동안에는 공중에 있다
    if (this.sk('hop', 'leap')) this.player.dash.left *= 1 + Math.min(.6, this.sk('hop', 'leap') * this.crew.n); },
  land() { // 발밑의 몬스터를 밟는다
    const c = this.crew, h = CONFIG.hop, p = this.player;
    if (this.result || this.ult?.still) return;
    const g = this.nearest(h.snap).find(g => g.hp > 0 && (BOSSES.includes(g.type) ? c.bossAt <= this.time_ : !c.trod.includes(g)));
    if (!g) return;
    if (BOSSES.includes(g.type)) c.bossAt = this.time_ + 1; else c.trod.push(g);
    c.n++; c.best = Math.max(c.best, c.n);
    c.left = h.next + this.perk('linger'); c.air = h.safe; c.behind = 2;
    this.safeTill = Math.max(this.safeTill || 0, this.time_ + h.safe);
    this.activeIn = 0;
    this.stompAt(g.x, g.y, this.hopSize(), this.damage('hop') * (1 + this.sk('hop', 'hard')));
    this.number(p.x, p.y - 64, c.n + '번', '#d0ffd8');
    if (this.perk('knives')) for (let i = 0; i < this.perk('knives'); i++) this.launch('stiletto', p.x, p.y, TAU * i / this.perk('knives') + c.n * .4, Infinity).damage = this.damage('stiletto') * 1.2;
  },

  draw(over, ground) {
    const c = this.crew, p = this.player, ink = this.inkOf('hop'), need = this.rainNeed();
    for (const q of c.rains) this.drawRainOf(over, ground, q, this.inkOf('bladerain'));
    if (c.air > 0) { const k = 1 - c.air / CONFIG.hop.safe; ground.lineStyle(DOT * 1.6, ink[2], 1 - k).strokeEllipse(p.x, p.y + 16, 40 + 50 * k, 16 + 20 * k); }
    if (c.n > 0 && !p.fall) {
      ground.lineStyle(DOT * 2, ink[1], .9); // 이어 밟을 남은 시간
      const k = clamp(c.left / (CONFIG.hop.next + this.perk('linger')), 0, 1);
      ground.strokePoints(Array.from({ length: 21 }, (_, i) => { const a = -Math.PI / 2 + TAU * k * i / 20; return { x: p.x + Math.cos(a) * 30, y: p.y + 14 + Math.sin(a) * 13 }; }));
      if (this.stats.bladerain) pips(over, p.x, p.y - 66 - this.liftNow(), need, Math.min(c.n, need), ink);
    }
  },
};

Object.assign(CREW_KIT, {
  // 뛰어올라 떠 있는 높이 (그림만)
  liftNow() { const c = this.crew; return this.work === 'acrobat' && c?.air > 0 ? Math.sin(Math.PI * clamp(c.air / CONFIG.hop.safe, 0, 1)) * CONFIG.hop.high : 0; },
  rainNeed() { return CONFIG.bladerain.need - this.sk('bladerain', 'fewer'); },
  hopSize() { return CONFIG.hop.blast * this.reachRate() * (1 + this.sk('hop', 'wide') + this.sk('hop', 'stomp')); },
  stompAt(x, y, r, damage) {
    this.booms.push({ x, y, r, k: 'hop', left: .01, push: 1, damage, art: () => { for (const g of this.within(x, y, r)) if (!g.big) g.stun = Math.max(g.stun || 0, CONFIG.hop.stun); this.flare('wave', x, y, { r, ink: this.inkOf('hop') }); this.shake = Math.max(this.shake, 5); sound('hop'); } });
  },
  sting() {
    const p = this.player, c = CONFIG.stiletto, toss = this.sk('stiletto', 'toss'), reach = toss ? c.fly * this.reachRate() : this.reach('stiletto'), near = this.nearest(reach);
    if (!near.length) return false;
    const a = p.aim = Math.atan2(near[0].y - p.y, near[0].x - p.x);
    if (toss) { const b = this.launch('stiletto', p.x, p.y, a, toss - 1); b.life = reach * 1.2 / c.speed; p.cast = .2; return true; }
    const damage = this.damage('stiletto'), half = c.fan + c.spread, angles = [a, a - c.fan, a + c.fan];
    this.jab = { angles, reach, age: 0 };
    this.flare('thrust', p.x, p.y, { on: p, angles, r: reach, half: 11, ink: this.crew.behind > 0 && this.sk('stiletto', 'behind') ? this.tone(GLOW.gold) : this.inkOf('stiletto') });
    for (const g of near) { const b = Math.atan2(g.y - p.y, g.x - p.x), d = Math.hypot(g.x - p.x, g.y - p.y) || 1; if (Math.abs(Phaser.Math.Angle.Wrap(b - a)) < half + Math.asin(Math.min(1, g.r / d))) this.strike(g, damage, b, c.push, 'stiletto'); if (this.result) break; }
    return true;
  },
  // 칼비: n번 밟고 내려온 자리
  rainKnives(n) {
    const c = CONFIG.bladerain, { x, y } = this.player, over = Math.max(0, n - c.need), r = c.radius * this.reachRate() * (1 + this.sk('bladerain', 'wide')) * Math.min(2, 1 + this.sk('bladerain', 'grow') * over) * (this.sk('bladerain', 'fewer') ? .85 : 1);
    this.crew.rains.push({ x, y, r, age: 0, seed: n * 7 % 50 });
    this.booms.push({ x, y, r, k: 'bladerain', left: .22, push: .5, damage: this.damage('bladerain') * (1 + c.more * Math.min(c.most, over)), art: () => { this.flare('ripple', x, y, { r, ink: this.inkOf('bladerain') }); this.flare('wave', x, y, { r, ink: this.inkOf('bladerain') }); this.shake = Math.max(this.shake, 10); sound('bladerain'); } });
  },
  drawRainOf(over, ground, q, ink) {
    const n = 22, gone = ramp(q.age, .5, .75);
    ground.fillStyle(ink[1], .2 * (1 - gone)).fillCircle(q.x, q.y, q.r);
    for (let i = 0; i < n; i++) {
      const a = i * 2.4, d = q.r * Math.sqrt((i + .5) / n) * .94, x = q.x + Math.cos(a) * d, y = q.y + Math.sin(a) * d, fall = ramp(q.age, noise(i, q.seed) * .1, .12 + noise(i, q.seed) * .12), up = (1 - fall) * 300;
      if (fall >= 1) ground.fillStyle(0x0c0a10, .4 * (1 - gone)).fillEllipse(x, y + 3, 13, 5);
      over.fillStyle(fall < 1 ? ink[2] : 0x2c2434, (1 - gone) * (fall < 1 ? .5 : 1)).fillRect(x - DOT / 2, y - up - (fall < 1 ? 70 : 24), DOT, fall < 1 ? 56 : 8);
      over.fillStyle(ink[1], 1 - gone).fillRect(x - DOT * 1.5, y - up - 17, DOT * 3, DOT).fillStyle(0xffffff, 1 - gone).fillRect(x - DOT / 2, y - up - 15, DOT, 14);
    }
  },
});

Object.assign(ULT, {
  // 공중 묘기: 몬스터를 차례로 밟고 다닌다
  rooftop: {
    start(u) { if (!this.nearest(u.c.reach).length) return false; Object.assign(u, { n: 0, trod: [], path: [] }); this.safeTill = this.time_ + u.c.time; },
    run(u, dt) {
      const p = this.player, { c } = u;
      this.safeTill = Math.max(this.safeTill || 0, this.time_ + .25);
      if (u.to) { const k = Math.min(1, u.hop += dt / (c.every * .92)); p.x = u.from.x + (u.to.x - u.from.x) * k; p.y = u.from.y + (u.to.y - u.from.y) * k; this.crew.air = CONFIG.hop.safe * (1 - k); p.flip = u.to.x < u.from.x; if (k >= 1) { const { x, y } = u.to; u.to = null; const ink = this.tone(GLOW.rooftop); this.flare('wave', x, y, { r: c.blast, ink }); this.flare('slice', x, y - 8, { r: c.blast * .7, ink }); this.shake = Math.max(this.shake, 7); sound('hop'); for (const g of this.within(x, y, c.blast)) { this.ultHit(g, c.rate, Math.atan2(g.y - y, g.x - x), .6); if (this.result) return; } } return; }
      if (u.n >= c.count) { u.left = Math.min(u.left, .1); return; }
      const near = this.nearest(c.reach), g = near.find(g => !u.trod.includes(g) && Math.hypot(g.x - p.x, g.y - p.y) > 60) || near.find(g => !u.trod.includes(g)) || near.find(g => g.big) || near[0];
      if (!g) { u.left = Math.min(u.left, .1); return; }
      u.trod.push(g); u.n++;
      const { arena } = CONFIG;
      u.from = { x: p.x, y: p.y }; u.to = { x: clamp(g.x, PLAYER_R, arena.width - PLAYER_R), y: clamp(g.y, PLAYER_R, arena.height - PLAYER_R) }; u.hop = 0;
      u.path.push({ x0: u.from.x, y0: u.from.y, x1: u.to.x, y1: u.to.y, at: u.age });
    },
    end() { this.crew.air = 0; this.activeIn = 0; this.safeTill = this.time_ + .5; },
    draw(u, over, ground) {
      const ink = this.tone(GLOW.rooftop), s = Math.min(1, u.left * 4);
      this.dim(ground, .3 * s);
      for (const q of u.path || []) { const k = clamp((u.age - q.at) / .8, 0, 1); if (k >= 1) continue; const line = Array.from({ length: 9 }, (_, i) => ({ x: q.x0 + (q.x1 - q.x0) * i / 8, y: q.y0 + (q.y1 - q.y0) * i / 8 - 10 - Math.sin(Math.PI * i / 8) * 46 })); over.lineStyle(DOT * 4 * (1 - k), ink[1], .8).strokePoints(line).lineStyle(DOT * 1.6 * (1 - k), ink[3], 1).strokePoints(line); }
      this.light(this.player.x, this.player.y, 150, ink[1], .7 * s);
    },
  },
  // 천 개의 단도: 화면 가득 단도가 쏟아진다
  knifestorm: {
    start(u) { if (!this.nearest(u.c.reach).length) return false; u.n = 0; u.falls = []; },
    run(u, dt) {
      const { c } = u, p = this.player, { arena } = CONFIG;
      if (u.left > .3) every(u, dt, c.every, () => {
        const near = this.nearest(c.reach), big = near.find(g => g.big), g = u.n++ % 4 === 0 && big ? big : near[Math.floor(noise(u.n, 9) * near.length)], q = g || spot(p.x, p.y, u.n * 2.4, 60 + 240 * noise(u.n, 4));
        u.falls.push({ x: clamp(q.x, 14, arena.width - 14), y: clamp(q.y, 14, arena.height - 14), in: .2 });
      });
      for (const q of [...u.falls]) {
        if ((q.in -= dt) > 0) continue;
        u.falls.splice(u.falls.indexOf(q), 1);
        this.flare('ripple', q.x, q.y, { r: c.blast, ink: this.tone(GLOW.knifestorm) });
        if (u.n % 3 === 0) sound('stiletto');
        this.shake = Math.max(this.shake, 3);
        for (const g of this.within(q.x, q.y, c.blast)) { this.ultHit(g, c.rate, Math.atan2(g.y - q.y, g.x - q.x), .3); if (this.result) return; }
      }
    },
    draw(u, over, ground) {
      const ink = this.tone(GLOW.knifestorm), s = Math.min(1, u.left * 3), p = this.player;
      this.dim(ground, .25 * s);
      for (const q of u.falls || []) { const k = q.in / .2; for (let i = -1; i < 2; i++) { const x = q.x + i * 15, y = q.y - 340 * k - (i ? 20 : 0); over.fillStyle(ink[2], .45).fillRect(x - DOT / 2, y - 80, DOT, 60).fillStyle(ink[1], 1).fillRect(x - DOT * 1.5, y - 20, DOT * 3, DOT).fillStyle(0xffffff, 1).fillRect(x - DOT / 2, y - 18, DOT, 17); } }
      this.light(p.x, p.y, 220, ink[1], .5 * s);
    },
  },
});

Object.assign(HEROES, { fiore: { weapon: 'dirk', two: 'reverse', march: true, legs: 18, hip: 16, arm: [13, 16], hand: [8, 15], top: 1, cloth: 'Aan',
  ink: { 1: '#4a48b0', 2: '#2c2a66', 3: '#1a1838', r: '#e0485a', R: '#a82638', s: '#f2cba8', S: '#cf9f7c', h: '#2c2434', H: '#54465e', j: '#1a1420', a: '#3c8c5c', A: '#7ccc94', n: '#205838', b: '#3a3040', B: '#5c5064', w: '#ffffff', W: '#ccd2e4', y: '#ffd75e', k: '#1a1620' }, body: [
    '..........yy..',
    '....aaaaaayy..',
    '..aaAAaaaaaa..',
    '..hHHhhhhhhj..',
    '..hhhhhhhhhj..',
    '.hhsssssssshj.',
    '.hhsssssssshj.',
    '.hkkKkkKkkkhj.',
    '.hhssKssKsshj.',
    '.hhssssssSshj.',
    '.hh.ssSSss.hj.',
    'aa..ssssss....',
    '.aaAAwwwwaan..',
    '.wWaawwwaaWw..',
    'sswaaawaaaawss',
    'ss.bbbybbbb.ss',
    '...BbbybbbB...',
    '..BBbbbbbbbB..',
    '..bbbb..bbbb..',
    '..www....www..',
    '..nnn....nnn..',
    '.nnnn....nnnn.'] } });
Object.assign(RANK, {
  rooftop:    { cloth: ['#8a88f0', '#4a48b0', '#282660'], ink: { 1: '#4a48b0', 2: '#2c2a66', 3: '#1a1838', w: '#2c2a4c', W: '#1c1a34', y: '#d8d8ff', b: '#22203c', B: '#3a3860' }, hat: 'gloom', weapon: 'nightdirk', hand: [8, 15], two: 'reverse' },
  knifestorm: { cloth: ['#ffe9a0', '#e0a83c', '#9a6a1c'], ink: { b: '#7a2430', B: '#a83c48', y: '#ffffff' }, hat: 'plume', weapon: 'golddirk', hand: [8, 15], two: 'reverse' },
});
HAT.plume = [1, -2, '........rr..', '.......rRr..', '......rRr...'];
Object.assign(RANK.knifestorm.ink, { r: '#e0485a', R: '#a82638' });
const dirkArt = ['..w..', '..w..', '.wG..', '.wGq.', '.wGq.', '.wGq.', 'yyyYY', '.ss..', '.ss..', '..y..'];
Object.assign(WEAPONS, {
  dirk:      { grip: [2, 7], swing: 1.3, ink: { s: '#f2cba8', S: '#cf9f7c', G: '#c6d2e0', q: '#8294ae', y: '#4cc088', Y: '#205838' }, art: dirkArt },
  nightdirk: { grip: [2, 7], swing: 1.3, ink: { s: '#f2cba8', S: '#cf9f7c', w: '#e8e8ff', G: '#a8a6ff', q: '#5a58c8', y: '#3a3860', Y: '#22203c' }, art: dirkArt },
  golddirk:  { grip: [2, 7], swing: 1.3, ink: { s: '#f2cba8', S: '#cf9f7c', w: '#fffbe8', G: '#ffe07a', q: '#d99a2b', y: '#e0485a', Y: '#a82638' }, art: dirkArt },
});
Object.assign(TRIM, { nightdirk: 'Gq', golddirk: 'Gq' });
COSTUMES.fiore = [{ id: 'circus', name: '붉은 천막의 별', cost: 'plain', ink: { a: '#d83c44', A: '#ff8c7c', n: '#8a1c2c', h: '#e0a04c', H: '#ffd08a', j: '#a06c24', b: '#f4ecd8', B: '#ffffff', k: '#5a1c3c', y: '#ffe07a' }, weapon: { y: '#d83c44', Y: '#8a1c2c' }, over: [[4, 16, 'n'], [9, 16, 'n'], [6, 17, 'n']] }];

Object.assign(CREW_GOALS, { hops: '이어 밟기', rained: '칼비로 처치' });
Object.assign(CREW_LINES, { hops: n => `몬스터 ${n}마리 이어 밟기`, rained: n => `칼비로 ${n}마리 처치` });
Object.assign(CREW_CARDS, {
  stiletto: { name: '단도', skill: true, text: () => '가까운 몬스터를 세 갈래로 빠르게 찌릅니다' },
  hop: { name: '밟고 뛰기', skill: true, text: () => `대시가 몬스터 위에서 끝나면 밟고 튀어 오르며 둘레를 멈추게 하고 대시가 바로 다시 찹니다. ${num(CONFIG.hop.next)}초 안에 다시 밟으면 이어지고, 이어 밟는 동안 같은 몬스터는 한 번만 밟습니다` },
  bladerain: { name: '칼비', skill: true, text: () => `${CONFIG.bladerain.need}번 이상 이어 밟고 땅에 내려오면 둘레에 단도가 쏟아집니다. 많이 밟을수록 셉니다` },
  rooftop: { job: true, text: () => { const c = CONFIG.promotions.rooftop; return `물리 피해 +${percent(c.bonus)}, 이어 밟는 시간이 ${num(c.linger)}초 늘고, 한 번 밟을 때마다 피해가 ${percent(c.rhythm)}씩 ${percent(c.best)}까지 늘어남`; } },
  knifestorm: { job: true, text: () => { const c = CONFIG.promotions.knifestorm; return `물리 피해 +${percent(c.bonus)}, 밟을 때마다 단도 ${c.knives}자루가 사방으로 날아감`; } },
});
