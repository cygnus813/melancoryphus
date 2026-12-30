// 군터(지옥 대장장이)의 스킬, 효과, 궁극기. 숫자는 config.js의 hammer, pillar, slag, shoulder, anvil과 promotions, ultimates에 있다
// this.forge: heat 망치의 열, idle 치지 않은 시간, blow 지금 내리치는 망치, vents 곧 솟을 불기둥, pools 쇳물 웅덩이, anvils 모루
Object.assign(GLOW, { forge: [0x7a2410, 0xf07a1c, 0xffc94a, 0xfff6c8], iron: [0x4a4038, 0xc98a4a, 0xffe2a8, 0xffffff] });
Object.assign(JOB_INK, { furnace: 'forge', anvilmaster: 'iron' });
Object.assign(SKILL_INK, { hammer: 'iron', shoulder: 'iron', anvil: 'iron', pillar: 'forge', slag: 'forge', 'ult-furnace': 'forge', 'ult-anvilmaster': 'iron' });

const GUNTER = {
  readyForge() { // 판을 새로 시작할 때
    for (const v of this.forge?.anvils || []) v.o.destroy();
    this.forge = { heat: 0, idle: 0, n: 0, blow: null, vents: [], cracks: [], pools: [], beat: 0, anvils: [] };
  },
  hot() { return 1 + CONFIG.hammer.hot * this.forge.heat; },
  hammerSize() { return CONFIG.hammer.radius * this.reachRate() * (1 + this.sk('hammer', 'wide')); },
  pillarSize() { return CONFIG.pillar.blast * this.reachRate() * (1 + this.sk('pillar', 'blast')); },
  anvilSize() { return CONFIG.anvil.wave * this.reachRate(); },
  nearAnvils() { const p = this.player; return this.forge.anvils.filter(v => inside(v, p.x, p.y, CONFIG.anvil.near)); },

  // 망치를 들어 올린다. windup초 뒤에 내리친다
  heave() {
    const p = this.player, c = CONFIG.hammer, [near] = this.nearest(this.reach('hammer'));
    let far = c.ahead;
    if (near) { p.aim = Math.atan2(near.y - p.y, near.x - p.x); far = clamp(Math.hypot(near.x - p.x, near.y - p.y), 30, c.ahead * this.reachRate()); }
    else { // 닿는 몬스터가 없어도 모루가 때릴 수 있으면 모루를 친다
      const v = this.nearAnvils().find(v => this.within(v.x, v.y, this.anvilSize()).length);
      if (!v) return false;
      p.aim = Math.atan2(v.y - p.y, v.x - p.x);
    }
    p.cast = c.windup + .2;
    this.forge.blow = { a: p.aim, far, age: 0, done: false };
    return true;
  },
  forging(dt) {
    if (this.work !== 'blacksmith' || this.result) return;
    const f = this.forge, c = CONFIG.hammer;
    f.idle += dt;
    if (f.heat && f.idle > c.rest && !(this.perk('steady') && f.heat >= c.heats)) { f.heat--; f.idle = c.rest - 1; } // 쉬면 식는다
    if (f.blow) {
      f.blow.age += dt;
      if (!f.blow.done && f.blow.age >= c.windup) { f.blow.done = true; this.pound(f.blow); if (this.result) return; }
      if (f.blow.age > c.windup + .2) f.blow = null;
    }
    for (const v of f.vents.splice(0)) {
      if ((v.in -= dt) > 0) { f.vents.push(v); continue; }
      this.erupt(v.x, v.y, v.rate);
      if (this.result) return;
    }
    this.cracking(dt); if (this.result) return;
    for (const v of [...f.anvils]) { v.age += dt; v.ring = Math.max(0, v.ring - dt); if ((v.left -= dt) <= 0) this.dropAnvil(v); }
    this.simmer(dt);
  },
  // 망치가 땅에 닿은 순간
  pound({ a, far }) {
    const p = this.player, f = this.forge, c = CONFIG.hammer, { x, y } = spot(p.x, p.y, a, far), r = this.hammerSize(), full = f.heat >= c.heats, before = this.kills, hot = this.hot(), damage = this.damage('hammer') * hot;
    const vent = full && (!this.perk('steady') || ++f.n % this.perk('each') === 0), anvils = this.nearAnvils();
    this.flare('clang', x, y, { r, heat: f.heat / c.heats, ink: this.inkOf('hammer') });
    sound('clang');
    this.freeze = CONFIG.feel.hitStop; this.shake = Math.max(this.shake, 6 + f.heat);
    const hits = this.within(x, y, r);
    if (vent) { this.erupt(x, y, 1); if (this.result) return; } // 불기둥이 먼저 삼키고, 남은 몬스터를 망치가 친다
    for (const g of hits) if (g.hp > 0) { this.strike(g, damage, Math.atan2(g.y - p.y, g.x - p.x), 1.2, 'hammer'); if (this.result) return; this.soften(g); }
    if (this.sk('hammer', 'crack') && hits.length) f.cracks.push({ in: .1, x, y, a, damage, hit: new Set(hits) });
    for (const v of anvils) { this.ringAnvil(v, hot); if (this.result) return; }
    this.countSweep(before);
    if (this.stats.slag && (hits.length || anvils.length)) this.spatter(x, y, r, vent);
    if (vent) {
      if (this.sk('pillar', 'again')) f.vents.push({ in: .45, x, y, rate: this.sk('pillar', 'again') });
      this.march(x, y, a);
      if (this.sk('slag', 'burst')) this.burstPools(x, y);
      if (!this.perk('steady')) f.heat = 0;
    } else if (!full && (hits.length || anvils.length) && ++f.heat === c.heats) { this.flare('gather', p.x, p.y, { on: p, r: 46, ink: this.tone(GLOW.forge) }); sound('ready'); }
    if (hits.length || anvils.length) f.idle = 0;
  },
  // 불기둥
  erupt(x, y, rate) {
    const c = CONFIG.pillar, r = this.pillarSize(), damage = this.damage('pillar') * rate, burn = this.damage('pillar', c.burnRate), before = this.kills;
    this.flare('geyser', x, y, { r, ink: this.inkOf('pillar') });
    this.flare('scorch', x, y, { r, ink: this.inkOf('pillar') });
    this.burst(x, y - 10, 0xffb83d, 18);
    this.shake = Math.max(this.shake, 11); sound('explode');
    for (const g of this.within(x, y, r)) {
      this.ignite(g, 'pillar', burn, c.burn);
      this.strike(g, damage, Math.atan2(g.y - y, g.x - x), .8, 'pillar');
      if (this.result) return;
    }
    this.countSweep(before);
  },
  // 쇳물: 내리친 자리에서 튀어 가까운 몬스터 밑이나 빈 땅에 떨어진다. 망치가 뜨거울수록 많이 튄다
  spatter(x, y, r, vent) {
    const c = CONFIG.slag, f = this.forge, { arena } = CONFIG, n = 1 + this.sk('slag', 'count') + (f.heat * 2 >= CONFIG.hammer.heats ? 1 : 0) + (vent ? 1 : 0);
    const prey = this.within(x, y, r + c.throw).filter(g => !inside(g, x, y, r * .6)), turn = rand(0, TAU);
    for (let i = 0; i < n; i++) {
      const g = prey.length ? prey.splice(Math.floor(Math.random() * prey.length), 1)[0] : null, q = g || spot(x, y, turn + TAU * i / n, r * .7 + rand(0, 40));
      f.pools.push({ x: clamp(q.x, 20, arena.width - 20), y: clamp(q.y, 20, arena.height - 20), from: { x, y }, fly: c.fly, left: c.time + this.sk('slag', 'time'), age: 0, seed: this.fxCount = (this.fxCount + 41) % 97 });
    }
    if (f.pools.length > c.most) f.pools.splice(0, f.pools.length - c.most);
  },
  simmer(dt) {
    const f = this.forge, c = CONFIG.slag, r = c.radius * this.reachRate();
    f.pools = f.pools.filter(q => q.fly > 0 ? ((q.fly -= dt), true) : ((q.age += dt), (q.left -= dt) > 0));
    if ((f.beat -= dt) > 0) return;
    f.beat += c.every;
    const live = f.pools.filter(q => q.fly <= 0), damage = this.damage('slag'), harden = this.sk('slag', 'harden');
    if (live.length) for (const g of [...this.goblins]) if (!g.z && g.hp > 0 && live.some(q => inside(q, g.x, g.y, r + g.r * .5))) { // 웅덩이가 겹쳐도 한 번만 다친다
      this.strike(g, damage, 0, 0, 'slag');
      if (this.result) return;
      if (harden && g.hp > 0) this.drag(g, harden * (g.big ? .5 : 1), c.every + .2);
    }
  },
  // 쇳물 5레벨: 불기둥이 솟으면 가까운 웅덩이도 함께 터진다
  burstPools(x, y) {
    const f = this.forge, c = CONFIG.slag, r = c.blast * this.reachRate(), hit = new Set(), damage = this.damage('slag', c.blastRate) * this.sk('slag', 'burst');
    for (const q of f.pools.filter(q => q.fly <= 0 && inside(q, x, y, c.link))) {
      f.pools.splice(f.pools.indexOf(q), 1);
      this.flare('geyser', q.x, q.y, { r, ink: this.inkOf('slag') });
      for (const g of this.within(q.x, q.y, r)) if (!hit.has(g)) { hit.add(g); this.strike(g, damage, Math.atan2(g.y - q.y, g.x - q.x), .4, 'slag'); if (this.result) return; }
    }
  },
  // 어깨 밀치기: 대시로 부딪힌 몬스터를 앞으로 밀어낸다. 피해는 그대로 받지만, 밀린 몬스터는 잠깐 군터를 다치게 하지 못한다
  shouldering() {
    const p = this.player, d = p.dash, c = CONFIG.shoulder, a = Math.atan2(d.y, d.x);
    for (const g of [...this.goblins]) {
      if (g.z || g.hp <= 0 || d.hit.has(g) || !inside(g, p.x, p.y, g.r + c.size)) continue;
      d.hit.add(g);
      const side = Math.sign((g.y - p.y) * Math.cos(a) - (g.x - p.x) * Math.sin(a)) || 1;
      this.strike(g, this.damage('shoulder'), a + side * .55, 2.6, 'shoulder');
      if (this.result) return;
      if (!g.big && g.hp > 0) { g.swept = this.time_ + .5; g.stun = Math.max(g.stun, .5); }
      this.shake = Math.max(this.shake, 5);
    }
  },
  shoulderEnd() { const p = this.player; this.flare('wave', p.x, p.y + 8, { r: 46, ink: this.inkOf('shoulder') }); if (this.perk('anvils')) this.setAnvil(p.x, p.y); },
  // 모루의 주인: 대시가 끝난 자리에 모루가 선다
  setAnvil(x, y) {
    const f = this.forge, c = CONFIG.anvil;
    while (f.anvils.length >= c.most) this.dropAnvil(f.anvils[0]);
    f.anvils.push({ x, y: y + 4, left: c.time, age: 0, ring: 0, o: this.add.image(x, y + 16, this.shotSkin('anvil')).setOrigin(.5, 1).setScale(1 / RES).setDepth(y - 2) });
    this.flare('clang', x, y + 6, { r: 40, heat: 0, ink: this.inkOf('anvil') });
    sound('slam');
  },
  dropAnvil(v) { v.o.destroy(); this.forge.anvils.splice(this.forge.anvils.indexOf(v), 1); },
  ringAnvil(v, hot) {
    const r = this.anvilSize(), damage = this.damage('anvil') * hot;
    v.ring = .3;
    this.flare('quake', v.x, v.y, { r, ink: this.inkOf('anvil') });
    for (const g of this.within(v.x, v.y, r)) { this.strike(g, damage, Math.atan2(g.y - v.y, g.x - v.x), .7, 'anvil'); if (this.result) return; }
  },

  /* ---------- 그림 ---------- */
  // 망치를 어깨 뒤로 들었다가 내리친다. effects()가 무기의 자리를 정할 때 부른다
  swingHammer(hold, tool) {
    const p = this.player, { a, age, far } = this.forge.blow, { windup } = CONFIG.hammer, side = Math.cos(a) < 0 ? -1 : 1;
    const up = settle(ramp(age, 0, windup * .6)), down = ramp(age, windup * .6, windup) ** 2, to = a - side * 2.1 * up * (1 - down), reach = 8 + down * Math.max(0, far - 46), lift = 14 * up * (1 - down);
    hold(p.x + Math.cos(to) * reach, p.y - 6 - lift + Math.sin(to) * reach, to, tool.swing);
  },
  drawForge() {
    if (this.work !== 'blacksmith') return;
    const p = this.player, f = this.forge, floor = this.floor, over = this.arc, t = this.time_, ink = this.tone(GLOW.forge), [deep, mid, light, white] = ink, r = CONFIG.slag.radius * this.reachRate();
    const hard = this.sk('slag', 'harden');
    for (const q of f.pools) {
      if (q.fly > 0) { // 튀는 쇳물
        const k = 1 - q.fly / CONFIG.slag.fly;
        for (let i = 0; i < 3; i++) { const w = clamp(k - i * .09, 0, 1), x = q.from.x + (q.x - q.from.x) * w, y = q.from.y + (q.y - q.from.y) * w - Math.sin(w * Math.PI) * 52, s = DOT * (3 - i); over.fillStyle(ink[3 - i], 1).fillRect(x - s / 2, y - s / 2, s, s); }
        continue;
      }
      const s = settle(Math.min(1, q.age / .2)) * Math.min(1, q.left * 2.5), R = r * s;
      for (const [size, color, alpha] of [[1.06, 0x2a1210, .7], [.96, deep, .95], [.74, mid, 1], [.42, light, 1]]) { // 식어 가는 딱지, 그 안의 쇳물
        const line = Array.from({ length: 14 }, (_, i) => { const d = R * size * (.86 + .2 * noise(i, q.seed) + .03 * Math.sin(t * 5 + i * 2)); return { x: q.x + Math.cos(TAU * i / 14) * d, y: q.y + 6 + Math.sin(TAU * i / 14) * d * .72 }; });
        floor.fillStyle(color, alpha).fillPoints(line, true);
      }
      if (hard) this.drawCrust(floor, q, R);
      for (let i = 0; i < 3; i++) { const k = (t * 1.1 + noise(i, q.seed)) % 1, x = q.x + (noise(i, q.seed + 1) - .5) * R * 1.1, d = DOT * (k < .5 ? 2 : 1); over.fillStyle(i % 2 ? light : white, 1 - k).fillRect(x, q.y + 6 - 24 * k, d, d); }
      this.light(q.x, q.y, r * 1.5, mid, .4 * s);
    }
    for (const v of f.anvils) {
      const k = v.ring / .3, near = inside(v, p.x, p.y, CONFIG.anvil.near), drop = 1 - settle(Math.min(1, v.age / .15));
      v.o.setPosition(v.x, v.y + 12 - drop * 60 + (k > .5 ? DOT : 0)).setAlpha(v.left < 2 && Math.sin(t * 20) > .3 ? .5 : 1);
      this.ground.fillStyle(0x0c0a10, .4).fillEllipse(v.x, v.y + 12, 46, 15);
      if (near) this.ground.lineStyle(DOT * 1.2, this.inkOf('anvil')[2], .4 + .2 * Math.sin(t * 5)).strokeEllipse(v.x, v.y + 12, 60, 22); // 칠 수 있는 모루
      if (f.heat) this.light(v.x, v.y, 60, mid, .12 * f.heat + k * .4);
    }
    if (p.fall) return;
    // 망치 머리의 열
    const heats = CONFIG.hammer.heats, h = f.heat / heats, w = p.sword, up = 11.5 * DOT * w.scaleX * RES, hx = w.x + Math.sin(w.rotation) * up, hy = w.y - Math.cos(w.rotation) * up, beat = Math.floor(t * 12);
    if (h) {
      this.light(hx, hy, 34 + 50 * h, mid, .3 + .5 * h);
      for (let i = 0; i < 1 + f.heat * 2; i++) { const k = (t * 1.7 + noise(i, 4)) % 1, d = DOT * (k < .4 ? 2 : 1); over.fillStyle(ink[k < .3 ? 3 : k < .6 ? 2 : 1], 1 - k * .6).fillRect(hx + (noise(i, 7) - .5) * 24, hy + 6 - 26 * k, d, d); }
      if (h >= 1) for (let i = 0; i < 3; i++) { const x = hx + (i - 1) * 8, y = hy + 4, tall = 16 + 12 * noise(i, beat); for (const [s, color] of [[1, mid], [.55, light]]) over.fillStyle(color, .9).fillPoints([{ x: x - 6 * s, y }, { x: x + (noise(i, beat + 1) - .5) * 6, y: y - tall * s }, { x: x + 6 * s, y }], true); }
    }
    // 발밑의 열 눈금
    for (let i = 0; i < heats; i++) {
      const x = p.x + (i - (heats - 1) / 2) * 10, y = p.y + 28, on = i < f.heat, blink = h >= 1 && Math.sin(t * 14) > 0;
      over.fillStyle(0x150f1a, .9).fillRect(x - 4, y - 4, 8, 8).fillStyle(on ? blink ? white : light : 0x4a3c3a, 1).fillRect(x - 2.5, y - 2.5, 5, 5);
    }
  },
};

Object.assign(PAINT, {
  // 망치가 땅을 친 자국: 금이 가고 불똥이 튄다. heat(0~1)가 높을수록 금이 붉게 달아오른다
  clang: { life: .5, light: [1.3, .7], ground(pen, f, k, x, y) {
    const s = 1 - ramp(k, .5, 1), hot = f.heat > .2;
    pen.fillStyle(0x1a1010, .45 * s).fillEllipse(x, y + 4, f.r * 1.7, f.r * 1.25);
    for (let i = 0; i < 9; i++) {
      const a = TAU * i / 9 + f.seed, far = f.r * (.6 + .5 * noise(i, f.seed)) * settle(ramp(k, 0, .2)), q = spot(x, y, a + .16 * (i % 2 ? 1 : -1), far * .5), e = spot(x, y, a, far);
      for (const [w, color] of [[3.4, 0x140c10], ...(hot ? [[1.8, f.ink[1]], [.9, GLOW.forge[2]]] : [])]) pen.lineStyle(DOT * w, color, s).strokePoints([{ x, y }, q, e]);
    }
  }, over(pen, f, k, x, y) {
    const ring = f.r * settle(ramp(k, 0, .5)), n = 8 + Math.round(f.heat * 10);
    if (k < .6) pen.lineStyle(DOT * 3 * (1 - k), f.ink[2], 1 - k).strokeEllipse(x, y + 2, ring * 2, ring * 1.5);
    if (k < .3) star(pen, x, y - 4, 34 * (1 - k * 2.5), f.ink[3], .4, 1.3);
    for (let i = 0; i < n; i++) { const a = -Math.PI * noise(i, f.seed), v = f.r * (.5 + .8 * noise(i, f.seed + 1)), d = DOT * (k < .5 ? 2 : 1); pen.fillStyle(f.heat ? GLOW.forge[i % 2 ? 2 : 3] : f.ink[i % 2 ? 2 : 3], 1 - k).fillRect(x + Math.cos(a) * v * settle(k) * 1.2, y + Math.sin(a) * v * settle(k) + 70 * k * k, d, d); }
  } },
  // 땅에서 솟는 불기둥
  geyser: { life: .6, wide: true, light: [1.9, 1], over(pen, f, k, x, y) {
    const up = settle(ramp(k, 0, .22)), out = ramp(k, .5, 1), tall = f.r * 2.1 * up, wide = f.r * .52 * (1 - out * .85), beat = Math.floor(f.age * 24);
    for (const [size, color] of [[1, 0], [.8, 1], [.54, 2], [.26, 3]]) {
      const h = tall * (.72 + .28 * size), n = 7, at = (i, side) => ({ x: x + side * wide * size * (1 - .45 * i / n) * (.82 + .36 * noise(i * 2 + (side > 0 ? 1 : 0), beat)), y: y + 10 - h * i / n });
      if (wide > 4) pen.fillStyle(f.ink[color], color ? 1 : .85).fillPoints([...Array.from({ length: n }, (_, i) => at(i, -1)), { x: x + (noise(1, beat) - .5) * 14, y: y + 10 - h * 1.12 }, ...Array.from({ length: n }, (_, i) => at(n - 1 - i, 1))], true);
    }
    for (let i = 0; i < 14; i++) { const a = TAU * i / 14 + f.seed, d = f.r * settle(ramp(k, 0, .4)) * (.75 + .25 * noise(i, f.seed)), q = { x: x + Math.cos(a) * d, y: y + 6 + Math.sin(a) * d * .8 }, h = (14 + 18 * noise(i, beat)) * (1 - k); pen.fillStyle(f.ink[i % 2 ? 1 : 2], 1 - out).fillPoints([{ x: q.x - 7, y: q.y }, { x: q.x, y: q.y - h }, { x: q.x + 7, y: q.y }], true); }
    for (let i = 0; i < 10; i++) { const w = ramp(k, .05 * noise(i, f.seed), 1), d = DOT * (w < .6 ? 2 : 1); pen.fillStyle(f.ink[i % 2 ? 2 : 3], 1 - w).fillRect(x + (noise(i, f.seed + 2) - .5) * f.r * 1.6 * (.4 + w), y - tall * (.5 + .7 * w * noise(i, f.seed + 3)), d, d); }
  }, ground(pen, f, k, x, y) { pen.fillStyle(f.ink[1], .5 * (1 - k)).fillEllipse(x, y + 6, f.r * 2, f.r * 1.6); } },
  // 모루의 충격파: 각진 고리 두 겹
  quake: { life: .5, light: [1.3, .7], over(pen, f, k, x, y) {
    for (const [late, w, color] of [[0, 4, 2], [.16, 2.4, 1]]) {
      const s = ramp(k, late, late + .75); if (s <= 0 || s >= 1) continue;
      const r = f.r * settle(s), line = Array.from({ length: 24 }, (_, i) => { const d = r * (i % 2 ? 1 : .93); return { x: x + Math.cos(TAU * i / 24) * d, y: y + Math.sin(TAU * i / 24) * d }; });
      pen.lineStyle(DOT * w * (1 - s * .6), f.ink[color], 1 - s * .7).strokePoints(line, true);
    }
    if (k < .35) star(pen, x, y - 14, 40 * (1 - k * 2.6), f.ink[3], 0, 1.4);
  }, ground(pen, f, k, x, y) { pen.fillStyle(f.ink[2], .26 * (1 - k)).fillCircle(x, y, f.r * settle(k)); } },
});

Object.assign(ULT, {
  // 지옥 용광로: 땅이 갈라지고 불기둥이 연달아 솟는다
  furnace: {
    start(u) { u.n = 0; if (!this.nearest(u.c.reach).length) return false; },
    run(u, dt) {
      const { c } = u;
      every(u, dt, c.every, () => {
        const near = this.nearest(c.reach), big = near.find(g => g.big), g = u.n++ % 3 === 0 && big ? big : near[Math.floor(noise(u.n, 5) * Math.min(near.length, 24))];
        const p = this.player, { x, y } = g || spot(p.x, p.y, u.n * 2.4, 90 + 130 * noise(u.n, 6)), before = this.kills;
        this.flare('geyser', x, y, { r: c.blast, ink: this.tone(GLOW.forge) });
        this.shake = Math.max(this.shake, 7); sound('explode');
        for (const o of this.within(x, y, c.blast)) { this.ultHit(o, c.rate, Math.atan2(o.y - y, o.x - x), .5); if (this.result) return; }
        this.countSweep(before);
      });
    },
    end() { this.forge.heat = CONFIG.hammer.heats; },
    draw(u, over, ground) {
      const p = this.player, r = u.c.reach * settle(Math.min(1, u.age * 2)), s = Math.min(1, u.left * 3), [deep, mid, light] = this.tone(GLOW.forge);
      this.dim(ground, .3 * s);
      ground.fillStyle(0x2a0e0a, .55 * s).fillCircle(p.x, p.y, r);
      for (let i = 0; i < 12; i++) { // 달아오른 금
        const a = TAU * i / 12 + .2, line = Array.from({ length: 6 }, (_, j) => spot(p.x, p.y, a + (noise(i, j) - .5) * .35, 34 + (r - 34) * j / 5));
        ground.lineStyle(DOT * 4, deep, s).strokePoints(line).lineStyle(DOT * 2, i % 2 ? mid : light, s * (.7 + .3 * Math.sin(u.age * 9 + i))).strokePoints(line);
      }
      ground.lineStyle(DOT * 2.4, mid, .8 * s).strokeCircle(p.x, p.y, r);
      this.light(p.x, p.y, r, mid, .6 * s);
    },
  },
  // 하늘의 모루: 거대한 모루가 떨어지고, 세 번 내리쳐 충격파를 낸다
  anvilmaster: {
    start(u) { u.n = 0; return this.crowdAt(u, u.c.reach, u.c.blast); },
    run(u, dt) {
      const { c, x, y } = u;
      if (u.age < c.delay + u.n * c.gap || u.n > c.rings) return;
      const first = !u.n++, r = first ? c.blast : c.wave, before = this.kills;
      this.flare('clang', x, y, { r, heat: 1, ink: this.tone(GLOW.iron) });
      this.flare('quake', x, y, { r, ink: this.tone(GLOW.iron) });
      u.struck = u.age;
      this.freeze = .07; this.shake = first ? 17 : 12; sound('slam'); sound('clang');
      for (const g of this.within(x, y, r)) { this.ultHit(g, first ? c.rate : c.ringRate, Math.atan2(g.y - y, g.x - x), first ? 1.4 : .5); if (this.result) return; }
      this.countSweep(before);
    },
    draw(u, over, ground) {
      const { c, x, y } = u, k = Math.min(1, u.age / c.delay), s = Math.min(1, u.left * 4), h = 620 * (1 - k * k), hit = u.struck ? Math.max(0, 1 - (u.age - u.struck) * 5) : 0, [deep, mid, light, white] = this.tone(GLOW.iron);
      if (k < 1) ground.fillStyle(0x140c10, .5 * k).fillCircle(x, y, c.blast * k).lineStyle(DOT * 2, light, .9).strokeCircle(x, y, c.blast);
      const by = y - h + hit * 4, box = (l, t, w, d, color, a = 1) => over.fillStyle(color, a * s).fillRect(x + l, by + t, w, d); // 큰 모루
      box(-62, -92, 124, 34, 0x241e22); box(-86, -86, 28, 18, 0x241e22); box(-22, -60, 44, 34, 0x241e22); box(-46, -28, 92, 34, 0x241e22);
      box(-58, -88, 116, 26, 0x6a5e5a); box(-82, -84, 26, 11, 0x6a5e5a); box(-18, -62, 36, 36, 0x50464a); box(-42, -26, 84, 28, 0x5c5254);
      box(-58, -88, 116, 8, hit ? white : light); box(-42, -26, 84, 6, mid);
      if (hit || k < 1) this.light(x, y - 40, 170, GLOW.forge[1], k < 1 ? .5 * k : hit);
    },
  },
});
