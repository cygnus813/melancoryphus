// 루벤(시계공), 멜리사(식인꽃 정원사), 네리사(파도술사)의 스킬. 숫자는 config.js의 hands~tendril과 promotions에 있고, 궁극기는 ults3.js에 있다
// 몬스터에 붙는 값: handAt 바늘마다 다시 맞을 수 있는 시간, sown 씨앗에 맞은 횟수, dust 꽃가루 독, wet 젖음, swept 해일에 휩쓸려 있는 시간, grabAgain 촉수가 다시 잡을 수 있는 시간
Object.assign(GLOW, {
  brass: [0x7a4c16, 0xd9a03a, 0xffe6a0, 0xffffff], midnight: [0x1c2a6c, 0x4a6ae0, 0xffe6a0, 0xffffff],
  flora: [0x3c1a6c, 0x9a54e8, 0xdcb8ff, 0xffffff], vine: [0x24542c, 0x4f9a3c, 0xb8e87a, 0xffffff],
  water: [0x1e4f9e, 0x2f8fe0, 0x9fe4ff, 0xffffff], deep: [0x10344a, 0x1f8f9a, 0x8ff0e0, 0xffffff],
});
ELEMENT_INK.water = 'water';
Object.assign(JOB_INK, { tollkeeper: 'midnight', mainspring: 'brass', thornqueen: 'vine', pollinator: 'flora', tidequeen: 'water', abyssal: 'deep' });
Object.assign(SKILL_INK, { hands: 'brass', bell: 'brass', rewind: 'brass', seed: 'vine', flower: 'flora', prune: 'flora', vine: 'vine', pollen: 'flora', 'ult-thornqueen': 'flora', 'ult-pollinator': 'flora', tendril: 'deep', 'ult-abyssal': 'deep' });
TRAILS.seed = ['comet', 6, 'vine'];

const around = a => ((a % TAU) + TAU) % TAU;
// 점에서 선분까지의 거리
const offLine = (o, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, k = clamp(((o.x - a.x) * dx + (o.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(o.x - a.x - dx * k, o.y - a.y - dy * k); };

const HEROES3 = {
  readyHeroes3() { // 판을 새로 시작할 때
    this.clock = { long: -Math.PI / 2, short: -Math.PI / 2, third: 0, gap: 0, echo: 0, wind: 1 };
    this.steppedAt = -9;  // 루벤: 마지막으로 대시한 시간
    this.relics = [];     // 루벤: 되감으며 남겨 둔 시계
    this.springAt = 0;    // 루벤: 마지막 태엽이 다시 감기는 시간
    this.sprung = false;  // 루벤: 다음 프레임에 저절로 되감는다
    this.waters = [];     // 네리사: 해일이 남긴 물길
    this.past = [];       // 루벤: 지난 몇 초의 자리와 체력
    this.safeTill = 0;    // 루벤: 되감은 뒤 이때까지 피해를 받지 않는다 (ults.js의 immune)
    for (const f of this.garden || []) f.o.destroy();
    this.garden = [];     // 멜리사의 식인꽃
    this.spare = 0;       // 멜리사: 돌아온 씨앗
    this.blooms = 0;      // 멜리사: 꽃과 독으로 처치한 수
    this.puffs = [];      // 꽃가루가 곧 터질 자리
    this.briars = [];     // 가시덩굴로 이어진 꽃 두 송이씩
    this.briarIn = 0;
    this.waves = [];      // 네리사의 해일
    this.tendrils = [];   // 심해의 촉수
    this.lastBlow = null; // 마지막으로 쓰러뜨린 스킬
    this.biter = null;    // 지금 물고 있는 꽃
  },
  tendHeroes3(dt) {
    if (this.result) return;
    if (this.work === 'clockmaker') this.clockwork(dt);
    if (this.work === 'gardener') this.gardening(dt);
    if (this.work === 'tidecaller') this.tiding(dt);
  },
  // 대시를 시작한 순간
  dashStart(d) {
    this.steppedAt = this.time_;
    if (this.stats.tide) this.callTide(Math.atan2(d.y, d.x));
  },
  // 몬스터가 쓰러진 순간. k는 쓰러뜨린 스킬
  onKill(g) {
    const k = this.lastBlow;
    if (this.perk('kick')) this.windUp(this.perk('kick'));
    if (this.work !== 'gardener' || this.result) return;
    if (k === 'seed') return this.bloom(g.x, g.y);
    this.blooms++;
    if (this.biter) this.biter.size = Math.min(CONFIG.flower.big, this.biter.size + CONFIG.flower.grow);
    if ((k === 'pollen' || k === 'ult-pollinator') && this.perk('dust')) this.bloom(g.x, g.y);
  },

  /* ---------- 루벤 ---------- */
  clockSize() { return this.reach('hands'); },
  // 태엽 폭주: 느린 동안 바늘이 두껍고 세다
  heft() { const slack = this.perk('slack'); return slack && this.clock.wind < 1 ? 1 + this.perk('thick') * (1 - this.clock.wind) / (1 - slack) : 1; },
  clockwork(dt) {
    const p = this.player, c = CONFIG.hands, k = this.clock;
    this.past.push({ t: this.time_, x: p.x, y: p.y, hp: p.hp });
    while (this.past.length > 1 && this.past[0].t < this.time_ - CONFIG.rewind.back) this.past.shift();
    this.shoving(dt);
    for (const g of this.goblins) if (g.hold && this.time_ >= g.hold.at) { const { time, slow } = g.hold; g.hold = null; if (g.hp > 0 && !g.z) this.halt(g, time, slow); }
    if (this.sprung) { this.sprung = false; p.dash = null; this.turnBack(true); if (this.result) return; }
    this.relicTurn(dt); if (this.result) return;
    if (k.burst) { this.unwind(); if (this.result) return; } // 처치를 세는 중에 터지지 않도록 다음 프레임에 터뜨린다
    if (this.ult?.job === 'mainspring') return; // 바늘 열두 개가 대신 돈다
    const step = TAU * dt * this.pace() * k.wind, r = this.clockSize(), heft = this.heft(), damage = this.damage('hands') * heft, half = c.half * heft * (1 + this.stats.range);
    k.long += step / c.turn; k.short += step / c.shortTurn; k.third += step / c.thirdTurn;
    this.sweepHand('long', k.long, step / c.turn, r, half, damage, .4, dt);
    this.sweepHand('short', k.short, step / c.shortTurn, r * c.shortReach, half * 1.7, damage * c.heavy, .9, dt);
    if (this.sk('hands', 'third')) this.sweepHand('third', k.third, step / c.thirdTurn, r, half * .5, damage * this.sk('hands', 'third'), .1, dt);
    if (this.result) return;
    k.gap += step / c.turn - step / c.shortTurn;
    if (k.gap >= TAU) { k.gap -= TAU; this.toll(1); if (this.sk('bell', 'again')) k.echo = .45; }
    if (k.echo && !(k.echo = Math.max(0, k.echo - dt))) this.toll(this.sk('bell', 'again'));
  },
  // 바늘 하나가 이번 프레임에 지나간 부채꼴 안의 몬스터를 벤다. 한 바퀴에 한 번만 맞는다
  sweepHand(name, a, swept, r, half, damage, push, dt, p = this.player) {
    const before = this.kills, again = TAU / swept * dt * .6;
    let any = false;
    for (const g of this.within(p.x, p.y, r)) {
      if (this.time_ < (g.handAt?.[name] || 0)) continue;
      const dx = g.x - p.x, dy = g.y - p.y, d = Math.hypot(dx, dy), wide = Math.asin(Math.min(1, (half + g.r) / (d || 1)));
      if (around(a + wide - Math.atan2(dy, dx)) > swept + wide * 2) continue;
      (g.handAt ||= {})[name] = this.time_ + again;
      any = true;
      if (g.big && p === this.player && this.perk('nudge')) this.windUp(this.perk('nudge'));
      this.strike(g, damage, Math.atan2(dy, dx), push, 'hands');
      if (this.result) return;
    }
    if (any) sound('hands');
    this.countSweep(before);
  },
  // 종소리: 시계 안에 있는 몬스터가 모두 다친다
  toll(rate) {
    const p = this.player, r = this.clockSize(), damage = this.damage('bell') * rate * this.loneRate(p, r), before = this.kills;
    this.flare('toll', p.x, p.y, { on: p, r, ink: this.inkOf('bell') });
    sound('bell');
    for (const g of this.within(p.x, p.y, r)) {
      this.strike(g, damage, Math.atan2(g.y - p.y, g.x - p.x), .5, 'bell');
      if (this.result) return;
      this.hushLater(g);
    }
    this.countSweep(before);
    this.shake = Math.max(this.shake, 3);
  },
  // 종소리에 맞은 몬스터는 다 밀려난 다음에 멈춘다
  hushLater(g) {
    const time = Math.max(this.sk('bell', 'stun'), this.perk('hush')), lag = .4;
    if (!time || g.hp <= 0) return;
    if (!g.big) g.stun = Math.max(g.stun, lag); // 밀려나는 동안 걸어오지 않는다
    g.hold = { at: this.time_ + lag, time, slow: this.perk('hushBig') };
  },
  // 되감기의 큰 종소리: 원 안의 몬스터를 모두 다치게 하고 원 밖으로 밀어낸다
  greatToll(x, y, r, ink) {
    const { arena } = CONFIG, damage = this.damage('rewind');
    this.flare('scorch', x, y, { r, ink });
    this.flare('toll', x, y, { r, ink });
    this.flare('wave', x, y, { r: r * 1.15, ink });
    for (const g of this.within(x, y, r)) {
      const a = Math.atan2(g.y - y, g.x - x), far = r + g.r + 10;
      this.strike(g, damage, a, 1, 'rewind');
      if (this.result) return;
      if (g.hp <= 0) continue;
      // 공격을 준비하거나 돌진하는 큰 몬스터는 밀지 않는다. 바닥의 위험 표시와 어긋나면 피할 수 없다
      if (!g.big || (['chase', 'rest'].includes(g.state) && !g.mark && !g.line && !g.cone)) {
        // 맵 끝에 막히면 가장 가까운 열린 방향으로 민다
        let to = null;
        for (let i = 0; i < 24 && !to; i++) {
          const q = spot(x, y, a + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * TAU / 24, far);
          if (q.x >= g.r && q.y >= g.r && q.x <= arena.width - g.r && q.y <= arena.height - g.r) to = q;
        }
        to ||= spot(x, y, a, far);
        g.vx = g.vy = 0;
        g.shove = { x, y, a, turn: Math.atan2(Math.sin(Math.atan2(to.y - y, to.x - x) - a), Math.cos(Math.atan2(to.y - y, to.x - x) - a)), from: Math.hypot(g.x - x, g.y - y), far, age: 0 };
        if (!g.big) g.stun = Math.max(g.stun, .6);
      }
      this.hushLater(g);
    }
  },
  // 밀려나는 몬스터를 원 밖까지 옮긴다. 벽 쪽이면 원을 따라 돌아 나간다
  shoving(dt) {
    for (const g of this.goblins) if (g.shove) {
      const v = g.shove, k = settle(Math.min(1, (v.age += dt) / .35)), q = spot(v.x, v.y, v.a + v.turn * k, v.from + (v.far - v.from) * k);
      g.x = q.x; g.y = q.y; g.vx = g.vy = 0;
      if (v.age >= .35 || g.z) g.shove = null;
    }
  },
  // 시간을 멈춘다. 엘리트와 보스는 slow만큼 느려진다
  halt(g, time, slow) {
    if (!time) return;
    if (!g.big) { g.stun = Math.max(g.stun, time); g.vx = g.vy = 0; g.halted = this.time_ + time; }
    else if (slow) this.drag(g, slow, time + .5);
  },
  drag(g, slow, time) { if (!g.chillLeft || g.chill <= slow) { g.chill = slow; g.chillLeft = Math.max(g.chillLeft || 0, time); } },
  // 태엽 폭주: 바늘이 빨라지다가 한계에서 터지고 처음보다 느린 속도로 돌아간다
  windUp(n) {
    const k = this.clock, limit = this.perk('limit');
    if (this.ult || k.wind >= limit) return;
    if ((k.wind += n) >= limit) k.burst = true;
  },
  unwind() {
    const p = this.player, r = this.clockSize(), damage = this.damage('hands') * this.perk('blow'), before = this.kills;
    this.clock.burst = false; this.clock.wind = this.perk('slack');
    this.flare('scorch', p.x, p.y, { r, ink: this.tone(GLOW.brass) });
    this.flare('blast', p.x, p.y, { r, ink: this.tone(GLOW.gold) });
    this.flare('toll', p.x, p.y, { on: p, r, ink: this.tone(GLOW.brass) });
    this.burst(p.x, p.y - 10, 0xffd75a, 26);
    this.shake = 12; this.freeze = .06; sound('explode'); sound('bell');
    for (const g of this.within(p.x, p.y, r)) { this.strike(g, damage, Math.atan2(g.y - p.y, g.x - p.x), 1.4, 'hands'); if (this.result) return; }
    this.countSweep(before);
  },
  // 되감기: 대시한 뒤 잠깐 동안 대시를 한 번 더 누르면 지난 자리로 돌아간다
  canRewind() { return !!this.stats.rewind && !this.wait.rewind && !this.player.dash && !this.ult?.still && !this.result && !this.choices && this.time_ - this.steppedAt < CONFIG.rewind.window; },
  // auto: 마지막 태엽으로 저절로 되감는다. 되감기의 쿨타임은 그대로 둔다
  turnBack(auto) {
    const p = this.player, was = this.past[0] || { x: p.x, y: p.y, hp: p.hp }, c = CONFIG.rewind, from = { x: p.x, y: p.y }, lost = was.hp - p.hp, ink = this.inkOf('rewind'), r = this.clockSize(), before = this.kills;
    p.x = was.x; p.y = was.y; p.yank = null;
    this.safeTill = this.time_ + c.safe;
    this.steppedAt = -9; this.past = [];
    if (auto) p.hp = Math.max(p.hp, Math.round(p.maxHp * this.sk('rewind', 'floor'))); else this.wait.rewind = this.cooldown('rewind');
    if (this.sk('rewind', 'relic')) this.leaveRelic(from.x, from.y);
    const back = lost > 0 ? this.mend(Math.round(lost * (c.heal + this.sk('rewind', 'heal')))) : 0;
    if (back) this.number(p.x, p.y - 50, `+${back}`, '#7dea8c');
    sound('rewind');
    this.flare('rewound', from.x, from.y, { to: { x: p.x, y: p.y }, ink });
    this.flare('dial', p.x, p.y, { r: 56, ink });
    this.flare('haven', p.x, p.y, { on: p, r: 34, ink });
    this.shake = Math.max(this.shake, 9); this.freeze = .05; sound('bell'); sound('explode');
    if (this.sk('rewind', 'leave')) { this.greatToll(from.x, from.y, r, ink); if (this.result) return; }
    this.greatToll(p.x, p.y, r, ink);
    if (this.result) return;
    this.countSweep(before);
  },
  drawClock() {
    this.drawRelics();
    const p = this.player, x = p.x, y = p.y - 4, r = this.clockSize(), k = this.clock, c = CONFIG.hands, ink = this.inkOf('hands'), [deep, mid, light, white] = ink, pen = this.ground, pace = this.pace() * k.wind;
    if (p.fall) return;
    const limit = this.perk('limit'), hot = limit ? ramp(k.wind, 1, limit) : 0, beat = hot > .75 && Math.sin(this.time_ * 26) > 0;
    pen.fillStyle(deep, .1 + hot * .14).fillCircle(x, y, r).lineStyle(DOT * (1.2 + hot), beat ? white : mid, .5 + hot * .3).strokeCircle(x, y, r);
    for (let i = 0; i < 12; i++) { const a = TAU * i / 12 - Math.PI / 2, big = i % 3 === 0, from = spot(x, y, a, r - (big ? 15 : 9)), to = spot(x, y, a, r - 3); pen.lineStyle(DOT * (big ? 2 : 1.2), light, big ? .75 : .45).lineBetween(from.x, from.y, to.x, to.y); }
    if (this.ult?.job === 'mainspring') return;
    const heft = this.heft(), wide = 1 + this.stats.range;
    if (this.sk('hands', 'third')) this.drawHand(x, y, k.third, r, 3, TAU / c.thirdTurn * pace, [mid, light, white, white], true);
    this.drawHand(x, y, k.short, r * c.shortReach, c.half * 1.25 * heft * wide, TAU / c.shortTurn * pace, ink);
    this.drawHand(x, y, k.long, r, c.half * .8 * heft * wide, TAU / c.turn * pace, ink);
    this.arc.fillStyle(deep, 1).fillCircle(x, y, 7).fillStyle(light, 1).fillCircle(x, y, 4);
  },
  // 바늘과 그 뒤로 남는 부드러운 잔상. speed는 1초에 도는 각도
  drawHand(x, y, a, r, half, speed, [deep, mid, light, white], thin) {
    const pen = this.arc, n = this.lite ? 5 : 9, tail = Math.min(2.4, speed * .24);
    if (tail > .06) for (let i = 0; i < n; i++) pen.fillStyle(i > n * .6 ? light : mid, .34 * ((i + 1) / n) ** 1.6).fillPoints([spot(x, y, a - tail * (1 - i / n), 18), spot(x, y, a - tail * (1 - i / n), r * .97), spot(x, y, a - tail * (1 - (i + 1) / n), r * .97), spot(x, y, a - tail * (1 - (i + 1) / n), 18)], true);
    const shape = (s, end) => [spot(x, y, a, 12, half * .55 * s), spot(x, y, a, r * .72, half * s), spot(x, y, a, end), spot(x, y, a, r * .72, -half * s), spot(x, y, a, 12, -half * .55 * s)];
    if (!thin) pen.fillStyle(0x1a1008, .9).fillPoints(shape(1.35, r + 3), true);
    pen.fillStyle(mid, 1).fillPoints(shape(1, r), true).fillStyle(light, 1).fillPoints(shape(.5, r - 4), true);
    if (!thin) { const q = spot(x, y, a, r * .5); pen.fillStyle(deep, 1).fillCircle(q.x, q.y, half * .95).fillStyle(white, 1).fillCircle(q.x, q.y, half * .45); }
    const tip = spot(x, y, a, r * .9);
    this.light(tip.x, tip.y, 40 + half * 2, mid, .5);
  },

  /* ---------- 멜리사 ---------- */
  sowSeeds() {
    const p = this.player, near = this.nearest(this.reach('seed'));
    if (!near.length) return false;
    p.aim = Math.atan2(near[0].y - p.y, near[0].x - p.x);
    p.cast = .25;
    for (let i = 0, n = 1 + this.sk('seed', 'count') + this.spare; i < n; i++) {
      const g = near[i] || near[0];
      this.launch('seed', p.x, p.y, Math.atan2(g.y - p.y, g.x - p.x) + (near[i] ? 0 : (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .2), 0);
    }
    this.spare = 0;
    return true;
  },
  // 엘리트와 보스는 씨앗에 여러 번 맞으면 곁에 꽃이 핀다
  seedHit(g) {
    if (!g.big || g.hp <= 0 || (g.sown = (g.sown || 0) + 1) < CONFIG.seed.tough - this.sk('seed', 'dig')) return;
    g.sown = 0;
    const q = spot(g.x, g.y, Math.atan2(this.player.y - g.y, this.player.x - g.x) + (noise(this.time_, 3) - .5) * 1.6, g.r + 34);
    this.bloom(q.x, q.y);
  },
  bloom(x, y) {
    const { arena, flower } = CONFIG, most = flower.most + this.sk('flower', 'more');
    for (let i = 0; i <= this.sk('flower', 'twin'); i++) {
      const q = { x: clamp(x + i * 40, 24, arena.width - 24), y: clamp(y + i * 10, 30, arena.height - 24) };
      const near = this.garden.reduce((best, f) => !best || Math.hypot(f.x - q.x, f.y - q.y) < Math.hypot(best.x - q.x, best.y - q.y) ? f : best, null);
      if (near && (this.garden.length >= most || inside(near, q.x, q.y, 36))) { this.feed(near, flower.grow / 2); continue; } // 자리가 없으면 가까운 꽃이 자란다
      this.garden.push({ ...q, left: flower.time, age: 0, size: 1, wait: .35, seed: this.fxCount = (this.fxCount + 41) % 97, o: this.add.image(q.x, q.y + 12, this.shotSkin('maneater')).setOrigin(.5, 1).setScale(.01) });
      this.flare('petals', q.x, q.y, { r: 30, ink: this.inkOf('flower') });
      sound('bloom');
    }
  },
  feed(f, grow) { f.left = CONFIG.flower.time; f.size = Math.min(CONFIG.flower.big, f.size + grow); f.fed = .25; },
  flowerSize(f) { return f.size * (1 + this.sk('flower', 'giant')); },
  flowerReach(f) { return this.reach('flower') * (.75 + .25 * f.size) * (1 + this.sk('flower', 'giant') * .6); },
  bite(f, g, damage, k = 'flower') {
    const eat = !g.big && g.hp < g.maxHp * this.sk('flower', 'devour');
    this.biter = f;
    this.strike(g, eat ? Math.max(damage, g.hp) : damage, Math.atan2(g.y - f.y, g.x - f.x), 0, k);
    this.biter = null;
    if (!this.result && this.perk('dust') && g.hp > 0) this.pollinate(g, 1);
  },
  gardening(dt) {
    const p = this.player, { flower, prune, dash } = CONFIG;
    this.replant();
    // 가지치기: 대시로 지난 꽃
    if (p.dash && this.stats.prune) for (const f of this.garden) {
      if ((p.dash.cut ||= new Set()).has(f) || !inside(f, p.x, p.y, prune.near * (1 + this.sk('prune', 'near')))) continue;
      p.dash.cut.add(f);
      this.uproot(f);
      this.feed(f, prune.grow + this.sk('prune', 'grow'));
      this.flare('petals', f.x, f.y, { r: 46, ink: this.inkOf('flower') });
      sound('prune');
      if (!this.sk('prune', 'bite')) continue;
      const damage = this.damage('prune') * this.sk('prune', 'bite') * f.size;
      f.snap = .25;
      for (const g of this.within(f.x, f.y, this.flowerReach(f) * 1.15)) { this.bite(f, g, damage, 'prune'); if (this.result) return; }
    }
    for (const f of [...this.garden]) {
      f.age += dt; f.left -= dt; f.wait -= dt;
      f.snap = Math.max(0, (f.snap || 0) - dt); f.fed = Math.max(0, (f.fed || 0) - dt);
      if (!inside(f, p.x, p.y, flower.leave)) { // 멀리 두고 떠난 꽃은 씨앗으로 돌아온다
        this.spare = Math.min(flower.back, this.spare + 1);
        this.flare('seedback', f.x, f.y, { on: null, to: p, ink: this.inkOf('seed') });
        f.left = 0;
      }
      if (f.left <= 0) { f.o.destroy(); this.garden.splice(this.garden.indexOf(f), 1); continue; }
      if (f.wait > 0) continue;
      const reach = this.flowerReach(f), prey = this.within(f.x, f.y, reach);
      if (!prey.length) { f.wait = .12; continue; }
      const g = prey.reduce((a, b) => Math.hypot(b.x - f.x, b.y - f.y) < Math.hypot(a.x - f.x, a.y - f.y) ? b : a);
      f.wait = flower.every / this.pace(); f.snap = .25; f.to = { x: g.x, y: g.y };
      this.bite(f, g, this.damage('flower') * f.size);
      sound('bite');
      if (this.result) return;
    }
    if (this.perk('vines')) this.briar(dt);
    if (this.perk('dust')) this.pollen(dt);
  },
  // 가시덩굴: 꽃마다 가까운 꽃 하나나 둘과 이어진다
  briar(dt) {
    const c = CONFIG.vine, far = c.far * this.reachRate(), pairs = [];
    for (const f of this.garden) for (const o of this.garden.filter(o => o !== f && inside(o, f.x, f.y, far)).sort((a, b) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y)).slice(0, 2))
      if (pairs.length < c.most && !pairs.some(([a, b]) => a === o && b === f)) pairs.push([f, o]);
    this.briars = pairs;
    if ((this.briarIn -= dt) > 0) return;
    this.briarIn += c.every;
    const damage = this.damage('vine');
    for (const g of [...this.goblins]) if (!g.z && g.hp > 0 && pairs.some(([a, b]) => offLine(g, a, b) < c.half + g.r)) {
      this.drag(g, g.big ? c.bigSlow : c.slow, c.every + .2);
      this.strike(g, damage, 0, 0, 'vine');
      if (this.result) return;
    }
  },
  // 꽃가루 독: 쌓이다가 가득 차면 터진다
  pollinate(g, n) {
    const c = CONFIG.pollen, d = g.dust ||= { n: 0, tick: c.every };
    d.n += n; d.left = c.time;
    if (d.n < c.most) return;
    g.dust = null;
    if (this.puffs.length < 12) this.puffs.push({ g, x: g.x, y: g.y, in: .12 });
  },
  pollen(dt) {
    const c = CONFIG.pollen, r = c.burst * this.reachRate(), one = this.damage('pollen');
    for (const q of this.puffs.splice(0)) {
      if ((q.in -= dt) > 0) { this.puffs.push(q); continue; }
      const { x, y } = q.g.hp > 0 ? q.g : q;
      this.flare('puff', x, y, { r, ink: this.inkOf('pollen') });
      sound('puff');
      for (const g of this.within(x, y, r)) {
        this.strike(g, this.damage('pollen', c.burstRate), Math.atan2(g.y - y, g.x - x), g === q.g ? 0 : .4, 'pollen');
        if (this.result) return;
        if (g !== q.g && g.hp > 0) this.pollinate(g, c.spread);
      }
    }
    for (const g of [...this.goblins]) {
      const d = g.dust;
      if (!d || g.hp <= 0 || g.z) continue;
      d.tick -= dt; d.left -= dt;
      if (d.tick <= 0) { d.tick += c.every; this.strike(g, one * d.n, 0, 0, 'pollen'); if (this.result) return; }
      if (d.left <= 0) g.dust = null;
    }
  },
  drawGarden() {
    const over = this.arc, ground = this.ground, t = this.time_;
    for (const [a, b] of this.briars) if (this.garden.includes(a) && this.garden.includes(b)) this.drawBriar(over, a, b, this.inkOf('vine'));
    for (const f of this.garden) {
      const up = settle(Math.min(1, f.age / .3)) * Math.min(1, f.left * 3), s = this.flowerSize(f) * 1.15 * up, k = f.snap ? Math.sin(f.snap / .25 * Math.PI) : 0, a = f.to ? Math.atan2(f.to.y - f.y, f.to.x - f.x) : 0, far = f.to ? Math.min(30 * s, Math.hypot(f.to.x - f.x, f.to.y - f.y) * .6) : 0;
      const sway = Math.sin(t * 2.6 + f.seed) * 2, open = k > .15 || (f.wait < .2 && f.to);
      ground.fillStyle(0x0c1408, .3 * up).fillEllipse(f.x, f.y + 11, 34 * s, 13 * s);
      f.o.setTexture(this.shotSkin(open ? 'maneaterOpen' : 'maneater')).setPosition(f.x + sway + Math.cos(a) * far * k, f.y + 12 + Math.sin(a) * far * k).setFlipX(!!f.to && f.to.x < f.x).setDepth(f.y + 6).setAngle(sway * 1.6)
        .setScale(s * (1 + k * .25 + (f.fed ? f.fed * 1.4 : 0)) / RES, s * (1 - k * .12 + (f.fed ? f.fed * .8 : 0)) / RES).setAlpha(f.left < 1.5 && Math.sin(t * 22) > .3 ? .55 : 1);
    }
    for (const g of this.goblins) if (g.dust && !g.z && g.hp > 0) for (let i = 0; i < g.dust.n; i++) { // 쌓인 독만큼 보라색 꽃가루가 맴돈다
      const q = spot(g.x, g.y - g.r * .6, t * 2.4 + TAU * i / g.dust.n, g.r + 5); over.fillStyle(GLOW.flora[i % 2 ? 1 : 2], 1).fillRect(q.x - DOT, q.y * 1 - DOT, DOT * 2, DOT * 2);
    }
  },
  // 두 점을 잇는 가시덩굴
  drawBriar(pen, a, b, [deep, mid, light]) {
    const d = Math.hypot(b.x - a.x, b.y - a.y), dir = Math.atan2(b.y - a.y, b.x - a.x), n = Math.max(4, Math.round(d / 16)), at = (i, w = 0) => spot(a.x, a.y + 4, dir, d * i / n, w + Math.sin(i * 1.5 + a.x) * 5);
    const line = Array.from({ length: n + 1 }, (_, i) => at(i));
    pen.lineStyle(DOT * 3.4, deep, 1).strokePoints(line).lineStyle(DOT * 1.8, mid, 1).strokePoints(line);
    for (let i = 1; i < n; i++) { const w = i % 2 ? 1 : -1, q = at(i, w * 11), l = at(i - .3, w * 2), r = at(i + .3, w * 2); pen.fillStyle(i % 3 ? light : GLOW.flora[2], 1).fillPoints([l, q, r], true); }
  },

  /* ---------- 네리사 ---------- */
  // 물줄기: 가장 가까운 몬스터 쪽으로 좁고 길게 뿜는다
  squirt() {
    const p = this.player, c = CONFIG.stream, reach = this.reach('stream'), near = this.nearest(reach), to = g => Math.atan2(g.y - p.y, g.x - p.x), before = this.kills;
    if (!near.length) return false;
    p.aim = to(near[0]); p.cast = .25;
    const half = c.half * (1 + this.sk('stream', 'wide')) * (1 + this.stats.range), damage = this.damage('stream'), angles = [p.aim], torrent = this.sk('stream', 'torrent');
    if (this.sk('stream', 'count')) { const o = near.find(g => Math.abs(Phaser.Math.Angle.Wrap(to(g) - p.aim)) > .5); angles.push(o ? to(o) : p.aim + Math.PI); }
    for (const a of angles) this.flare('jet', p.x, p.y, { on: p, a, r: reach, half, ink: this.inkOf('stream') });
    for (const g of near) {
      const a = angles.find(a => { const dx = g.x - p.x, dy = g.y - p.y; return dx * Math.cos(a) + dy * Math.sin(a) > 0 && Math.abs(dy * Math.cos(a) - dx * Math.sin(a)) < half + g.r; });
      if (a === undefined) continue;
      this.strike(g, damage * (torrent && (g.wet?.n >= c.wets || this.tendrils.some(q => q.g === g)) ? 1 + torrent : 1), a, c.push, 'stream');
      if (this.result) return true;
      this.soak(g, 1);
    }
    this.countSweep(before);
    return true;
  },
  soak(g, n) {
    const c = CONFIG.stream;
    if (g.hp <= 0) return;
    g.wet = { n: Math.min(c.wets, (g.wet?.n || 0) + n + this.perk('drench')), left: c.wetTime };
    if (g.wet.n >= c.wets && this.perk('tendrils')) this.grab(g);
  },
  callTide(a) {
    const p = this.player, c = CONFIG.tide, twin = this.sk('tide', 'twin'), far = c.far * this.reachRate(), half = c.half * (1 + this.sk('tide', 'wide')) * (1 + this.stats.range);
    const ways = twin ? [[a, 1], [a + Math.PI, twin]] : [[a, 1]];
    for (const [b, rate] of ways) this.waves.push({ x: p.x + Math.cos(b) * 30, y: p.y + Math.sin(b) * 30, a: b, gone: 0, far, half, rate, speed: c.speed * (1 - this.sk('tide', 'slow')), age: 0, trail: this.layWater(b, half), hit: new Set(), carried: new Set(), seed: b * 9 });
    this.shake = Math.max(this.shake, 8);
    sound('tide');
  },
  tiding(dt) {
    const p = this.player, { arena, tide, ebb } = CONFIG;
    for (const g of this.goblins) if (g.wet && (g.wet.left -= dt) <= 0) g.wet = null;
    for (const w of [...this.waves]) {
      const step = (p.dash && !w.home ? Math.max(w.speed, CONFIG.dash.speed) : w.speed) * dt, before = this.kills; // 대시하는 동안에는 물결을 타고 함께 달린다
      if (w.home) w.a = Math.atan2(p.y - w.y, p.x - w.x);
      w.age += dt; w.gone += step;
      w.x += Math.cos(w.a) * step; w.y += Math.sin(w.a) * step;
      if (w.trail) w.trail.len = w.gone;
      const cos = Math.cos(w.a), sin = Math.sin(w.a), damage = this.damage('tide') * w.rate;
      const hits = o => { const dx = o.x - w.x, dy = o.y - w.y, d = dx * cos + dy * sin; return d > -46 && d < 26 && Math.abs(dy * cos - dx * sin) < w.half + (o.r || 0); };
      if (this.stats.ebb) for (const o of this.orbs) if (!o.pull && hits(o)) o.pull = true;
      for (const g of [...this.goblins]) {
        if (g.z || g.hp <= 0 || !hits(g)) continue;
        const haul = !w.home && g.state !== 'down' && !g.fixed && (!g.big || (this.sk('tide', 'haul') && ELITES.includes(g.type) && g.state !== 'rush'));
        if (!w.hit.has(g)) {
          w.hit.add(g);
          const wet = g.wet?.n || 0;
          if (haul) w.carried.add(g);
          this.strike(g, damage * (1 + tide.soak * wet) * (g.big ? tide.wall : 1), w.a, 0, 'tide');
          if (this.result) return;
          if (g.hp <= 0) continue;
          g.wet = null;
          if (this.sk('ebb', 'drench')) this.soak(g, CONFIG.stream.wets);
          if (this.sk('ebb', 'slow')) this.drag(g, this.sk('ebb', 'slow') * (g.big ? .5 : 1), 3);
        }
        if (haul) { g.x += cos * step; g.y += sin * step; g.vx = g.vy = 0; if (!g.big) { g.stun = Math.max(g.stun, .15); g.swept = this.time_ + .3; } } // 휩쓸린 동안에는 네리사를 다치게 하지 못한다
      }
      this.countSweep(before);
      const out = w.x < 0 || w.y < 0 || w.x > arena.width || w.y > arena.height;
      if (w.home ? !inside(w, p.x, p.y, 30) && w.gone < 900 : w.gone < w.far && !out) continue;
      this.waves.splice(this.waves.indexOf(w), 1);
      this.breakWave(w, damage * tide.crash);
      if (this.result) return;
      if (this.perk('back') && !w.home) this.waves.push({ ...w, trail: null, home: true, gone: 0, age: 0, a: Math.atan2(p.y - w.y, p.x - w.x), rate: w.rate * this.perk('back'), hit: new Set(), carried: new Set() });
    }
    this.wetting(dt);
    this.gripping(dt);
  },
  // 해일이 부서진다. 휩쓸려 온 몬스터는 한 번 더 다친다
  breakWave(w, damage) {
    this.flare('splash', w.x, w.y, { a: w.a, r: w.half, ink: this.inkOf('tide') });
    if (w.home) return;
    for (const g of w.carried) if (g.hp > 0 && this.goblins.includes(g)) { this.strike(g, damage, w.a, .8, 'tide'); if (this.result) return; }
    this.shake = Math.max(this.shake, 6);
    sound('splash');
  },
  // 심해의 부름: 촉수가 붙잡아 조인다
  grab(g) {
    const c = CONFIG.tendril;
    if (this.tendrils.length >= c.most || this.time_ < (g.grabAgain || 0)) return;
    g.grabAgain = this.time_ + c.times * c.every + c.rest;
    g.wet = null;
    this.tendrils.push({ g, x: g.x, y: g.y, left: c.times, in: c.every * .6, age: 0 });
    sound('tendril');
  },
  gripping(dt) {
    const c = CONFIG.tendril;
    this.tendrils = this.tendrils.filter(q => {
      q.age += dt;
      const { g } = q;
      if (g.hp <= 0 || !this.goblins.includes(g)) return false;
      Object.assign(q, { x: g.x, y: g.y });
      if (g.big) this.drag(g, c.slow, .3); else { g.stun = Math.max(g.stun, .2); g.vx = g.vy = 0; }
      if ((q.in -= dt) > 0 || this.result) return true;
      q.in += c.every; q.left--;
      for (const o of this.within(g.x, g.y, c.blast * this.reachRate())) { this.strike(o, this.damage('tendril') * (o === g ? 1 : c.near), 0, 0, 'tendril'); if (this.result) return false; }
      return q.left > 0;
    });
  },
  drawTides() {
    const over = this.arc, ground = this.ground, t = this.time_, [deep, mid, light, white] = this.tone(GLOW.water);
    for (const w of this.waters) this.drawWater(w);
    for (const w of this.waves) this.drawWave(w);
    for (const g of this.goblins) if (g.wet && !g.z && g.hp > 0) for (let i = 0; i < g.wet.n; i++) { // 젖은 만큼 물방울
      const x = g.x + (i - (g.wet.n - 1) / 2) * 11, y = g.y - g.r * 2.3 - 6 + Math.sin(t * 5 + i) * 1.5;
      over.fillStyle(deep, 1).fillRect(x - DOT * 2, y - DOT, DOT * 4, DOT * 4).fillRect(x - DOT, y - DOT * 3, DOT * 2, DOT * 6.6).fillStyle(mid, 1).fillRect(x - DOT, y - DOT, DOT * 2, DOT * 3).fillStyle(white, 1).fillRect(x - DOT, y, DOT, DOT);
    }
    for (const q of this.tendrils) this.drawTendril(q.x, q.y, q.g.r, q.age, 1 - q.in / CONFIG.tendril.every);
    if (this.stats.tide && !this.activeIn && !this.player.fall) { // 대시가 차면 발밑에 물결이 인다
      const p = this.player; for (const s of [0, .5]) { const k = (t * .8 + s) % 1; ground.lineStyle(DOT * 1.6, light, .8 * (1 - k)).strokeEllipse(p.x, p.y + 16, 30 + 44 * k, 13 + 19 * k); }
      ground.fillStyle(mid, .3).fillEllipse(p.x, p.y + 16, 40, 17);
    }
  },
  // 해일 한 줄: 앞은 흰 거품, 뒤로 갈수록 짙은 물
  drawWave(w) {
    const pen = this.arc, [deep, mid, light, white] = this.tone(GLOW.water), n = this.lite ? 12 : 20, up = settle(Math.min(1, w.age / .16)), s = w.home ? 1 : Math.min(1, (w.far - w.gone) / 40 + .45), half = w.half * up;
    const at = (i, d) => { const v = i / n * 2 - 1; return spot(w.x, w.y - 4, w.a, d - v * v * 34 + 4 * Math.sin(i * 1.4 + w.age * 16), v * half); };
    const line = d => Array.from({ length: n + 1 }, (_, i) => at(i, d(i / n * 2 - 1)));
    for (const [front, back, color, alpha] of [[14, -62, deep, .55], [16, -38, mid, .8], [18, -16, light, .95], [22, 6, white, 1]]) pen.fillStyle(color, alpha * s).fillStrip(line(() => front * s), line(v => back * s * (1 - v * v * .5)));
    for (let i = 0; i < (this.lite ? 8 : 18); i++) { // 튀는 물방울
      const k = (w.age * 2.6 + noise(i, 1)) % 1, q = at(noise(i, 2) * n, 24 + 20 * k), d = DOT * (i % 3 ? 1 : 2); pen.fillStyle(i % 2 ? white : light, 1 - k).fillRect(q.x, q.y - 26 * Math.sin(k * Math.PI), d, d);
    }
    this.light(w.x, w.y, w.half * 1.5, mid, .7);
  },
  // 몬스터를 감은 촉수
  drawTendril(x, y, r, age, squeeze) {
    const pen = this.arc, [deep, mid, light] = this.tone(GLOW.deep), up = settle(Math.min(1, age / .18)), tight = 1 - .16 * Math.sin(Math.PI * clamp(squeeze, 0, 1));
    this.ground.fillStyle(0x06202c, .6 * up).fillEllipse(x, y + r, r * 2.8, r * 1.2);
    for (let i = 0; i < 3; i++) for (const [grow, color] of [[1, deep], [.62, mid]]) pen.fillStyle(color, 1).fillEllipse(x, y + r * (.75 - i * .62) * up, r * 2.5 * tight * (1 - i * .1), r * .42 * grow);
    for (let i = 0; i < 3; i++) for (let j = -1; j < 2; j++) pen.fillStyle(light, 1).fillRect(x + j * r * .75 * tight - 1, y + r * (.75 - i * .62) * up - 1, DOT, DOT);
    const tip = { x: x + r * .9 * Math.sin(age * 6), y: y - r * 1.5 * up }; pen.lineStyle(DOT * 3.4, deep, 1).lineBetween(x + r * .8, y - r * .5, tip.x, tip.y).lineStyle(DOT * 1.8, mid, 1).lineBetween(x + r * .8, y - r * .5, tip.x, tip.y);
  },

  drawHeroes3() {
    if (this.work === 'clockmaker') this.drawClock();
    if (this.work === 'gardener') this.drawGarden();
    if (this.work === 'tidecaller') this.drawTides();
    for (const g of this.goblins) if (g.halted > this.time_ && !g.z) { // 시간이 멈춘 몬스터 위의 작은 시계
      const x = g.x, y = g.y - g.r * 2.4 - 8; this.arc.fillStyle(0x1a1008, 1).fillCircle(x, y, 8).fillStyle(GLOW.brass[2], 1).fillCircle(x, y, 6).lineStyle(DOT, 0x4a2c10, 1).lineBetween(x, y, x, y - 5).lineBetween(x, y, x + 4, y);
    }
  },
};

/* ---------- 그림 ---------- */
Object.assign(PAINT, {
  // 종소리: 시계 안을 채우는 울림
  toll: { life: .55, light: [1.2, .9], over(pen, f, k, x, y) {
    y -= 4;
    for (const [late, color, w] of [[0, 3, 3.4], [.14, 2, 2.6], [.28, 1, 2]]) { const s = ramp(k, late, late + .6); if (s > 0 && s < 1) pen.lineStyle(DOT * w * (1 - s * .6), f.ink[color], 1 - s * .7).strokeCircle(x, y, f.r * settle(s)); }
    for (let i = 0; i < 12; i++) { const a = TAU * i / 12 - Math.PI / 2, d = f.r * (.3 + .62 * settle(k)), q = spot(x, y, a, d); star(pen, q.x, q.y, (i % 3 ? 9 : 15) * (1 - k), f.ink[i % 3 ? 2 : 3], a); }
  }, ground(pen, f, k, x, y) { pen.fillStyle(f.ink[2], .34 * (1 - k)).fillCircle(x, y - 4, f.r); } },
  // 되감기: 거꾸로 도는 시계판
  dial: { life: .6, light: [1.6, .8], over(pen, f, k, x, y) {
    const r = f.r * settle(ramp(k, 0, .3)), s = 1 - ramp(k, .6, 1), a = -Math.PI / 2 - k * TAU * 2;
    pen.lineStyle(DOT * 2, f.ink[1], s).strokeCircle(x, y - 6, r).lineStyle(DOT * 1.2, f.ink[3], s).strokeCircle(x, y - 6, r - 4);
    for (let i = 0; i < 12; i++) { const p = spot(x, y - 6, TAU * i / 12, r - 7), q = spot(x, y - 6, TAU * i / 12, r - 13); pen.lineBetween(p.x, p.y, q.x, q.y); }
    for (const [b, d] of [[a, .8], [a / 3, .5]]) { const q = spot(x, y - 6, b, r * d); pen.lineStyle(DOT * 2, f.ink[2], s).lineBetween(x, y - 6, q.x, q.y); }
  } },
  // 되감은 뒤 피해를 받지 않는 동안 몸을 감싸는 시계 고리. 끝나 갈수록 눈금이 꺼진다
  haven: { life: CONFIG.rewind.safe, light: [1.6, .6], over(pen, f, k, x, y) {
    const r = f.r * settle(ramp(k, 0, .15)), left = 1 - k;
    pen.lineStyle(DOT * 1.6, f.ink[2], .9).strokeCircle(x, y - 14, r).lineStyle(DOT, f.ink[3], .7).strokeCircle(x, y - 14, r - 5);
    for (let i = 0; i < 12; i++) if (i / 12 < left) { const q = spot(x, y - 14, TAU * i / 12 - Math.PI / 2, r); star(pen, q.x, q.y, i % 3 ? 5 : 9, f.ink[3], 0); }
  } },
  rewound: { life: .5, over(pen, f, k) {
    const a = Math.atan2(f.to.y - f.y, f.to.x - f.x), d = Math.hypot(f.to.x - f.x, f.to.y - f.y), n = 14;
    for (let i = 0; i <= n; i++) { const w = i / n, on = clamp(1 - Math.abs(k * 1.5 - w) * 2.4, 0, 1), q = spot(f.x, f.y - 8, a, d * w, Math.sin(w * 9 + k * 8) * 9); if (on) star(pen, q.x, q.y, 13 * on, f.ink[i % 2 ? 2 : 3], k * 6 + i); }
  } },
  // 꽃이 피거나 자랄 때 흩날리는 꽃잎
  petals: { life: .5, light: [1.5, .4], over(pen, f, k, x, y) {
    for (let i = 0; i < 10; i++) { const a = TAU * i / 10 + f.seed, q = spot(x, y - 10, a, f.r * settle(k) * (.6 + .5 * noise(i, f.seed))), s = DOT * (k < .5 ? 2 : 1); pen.fillStyle(f.ink[1 + i % 2], 1 - ramp(k, .6, 1)).fillRect(q.x - s, q.y - s + 14 * k * k, s * 2, s); }
  } },
  seedback: { life: .45, over(pen, f, k) {
    for (let i = 0; i < 4; i++) { const w = clamp(k * 1.3 - i * .08, 0, 1), x = f.x + (f.to.x - f.x) * w, y = f.y - 10 + (f.to.y - f.y) * w - Math.sin(w * Math.PI) * 60, s = DOT * (i ? 2 : 3); pen.fillStyle(f.ink[i ? 1 : 2], 1).fillRect(x - s / 2, y - s / 2, s, s); }
  } },
  // 꽃가루가 터진다: 몽글몽글한 보라색 구름
  puff: { life: .6, light: [1.4, .7], over(pen, f, k, x, y) {
    const r = f.r * settle(ramp(k, 0, .45)), s = 1 - ramp(k, .45, 1);
    for (const [size, color, alpha] of [[1, 0, .5], [.8, 1, .7], [.5, 2, .75]]) for (let i = 0; i < 9; i++) { const q = spot(x, y - 6 - 10 * k, i * 2.4 + f.seed, r * size * (.35 + .6 * noise(i, f.seed))); blob(pen.fillStyle(f.ink[color], alpha * s), q.x, q.y, r * .26 * size * (1.1 - k * .6)); }
    for (let i = 0; i < 12; i++) { const q = spot(x, y - 6, i * 2.4, f.r * settle(k) * (.6 + .45 * noise(i, f.seed + 2))); pen.fillStyle(i % 3 ? f.ink[3] : 0xffe07a, s).fillRect(q.x, q.y - 16 * k, DOT * 2, DOT * 2); }
  } },
  // 물줄기
  jet: { life: .34, light: [.7, .4], over(pen, f, k, x, y) {
    y -= 6;
    const far = f.r * settle(ramp(f.age, 0, .1)), tail = far * ramp(k, .4, 1), n = 12, wave = i => Math.sin(i * 1.3 - f.age * 40) * 3;
    const strip = h => [...Array.from({ length: n + 1 }, (_, i) => spot(x, y, f.a, tail + (far - tail) * i / n, wave(i) + h * (.55 + .45 * i / n))), ...Array.from({ length: n + 1 }, (_, i) => spot(x, y, f.a, tail + (far - tail) * (n - i) / n, wave(n - i) - h * (.55 + .45 * (n - i) / n)))];
    if (far - tail > 14) for (const [h, color, alpha] of [[1, 0, .7], [.74, 1, .95], [.4, 2, 1], [.15, 3, 1]]) pen.fillStyle(f.ink[color], alpha).fillPoints(strip(f.half * h), true);
    const tip = spot(x, y, f.a, far);
    for (let i = 0; i < 9; i++) { const q = spot(tip.x, tip.y, f.a + (noise(i, f.seed) - .5) * 2.6, 30 * k * (.5 + noise(i, f.seed + 1))); pen.fillStyle(f.ink[i % 2 ? 2 : 3], 1 - k).fillRect(q.x, q.y - 16 * Math.sin(k * Math.PI), DOT * 2, DOT * 2); }
  } },
  // 해일이 부서지며 솟는 물보라
  splash: { life: .55, light: [1.3, .6], over(pen, f, k, x, y) {
    for (let i = 0; i < 16; i++) {
      const v = (i + .5) / 8 - 1, q = spot(x, y, f.a, 16 * k + 26 * noise(i, f.seed) * k, v * f.r), h = (34 + 44 * noise(i, f.seed + 1)) * Math.sin(Math.PI * Math.min(1, k * 1.15)) * (1 - v * v * .4), w = 11 * (1 - k * .5);
      if (h > 0) pen.fillStyle(f.ink[1], .85 * (1 - k * .6)).fillPoints([{ x: q.x - w, y: q.y + 6 }, { x: q.x, y: q.y - h }, { x: q.x + w, y: q.y + 6 }], true).fillStyle(f.ink[i % 2 ? 2 : 3], 1).fillRect(q.x - DOT, q.y - h - DOT, DOT * 2, DOT * 3);
    }
  } },
});
