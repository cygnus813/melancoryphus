// 오르반(칼무덤지기)의 스킬, 효과, 궁극기. 숫자는 config.js의 blade, recall, hum, ringed, titan과 promotions, ultimates에 있다
// this.blades 땅이나 몬스터에 박힌 칼, this.flights 돌아오는 칼, this.ringed 몸 둘레를 도는 칼(만검의 주인), this.comeback 이번에 불러들인 수
Object.assign(GLOW, { grave: [0x2c4a58, 0x7fa6b8, 0xd8ecf4, 0xffffff], myriad: [0x8a5a14, 0xe8b83c, 0xfff0b0, 0xffffff], titan: [0x2a1420, 0x8c3440, 0xf0cfa0, 0xffffff] });
Object.assign(JOB_INK, { swordlord: 'myriad', greatblade: 'titan' });
Object.assign(SKILL_INK, { blade: 'grave', recall: 'grave', hum: 'grave', ringed: 'myriad', titan: 'titan', 'ult-swordlord': 'myriad', 'ult-greatblade': 'titan' });
Object.assign(TRAILS, { bladeFly: ['line', 6, 'silver'] });

// 칼 한 자루를 도형으로 그린다. (x, y)는 칼의 가운데, a는 칼끝이 향하는 쪽, long은 길이
function drawBlade(pen, x, y, a, long, ink, alpha = 1) {
  const w = long * .1, at = (d, s) => spot(x, y, a, d * long, s * w);
  pen.fillStyle(0x4a3428, alpha).fillPoints([at(-.5, .7), at(-.24, .7), at(-.24, -.7), at(-.5, -.7)], true);
  pen.fillStyle(ink[1], alpha).fillPoints([at(-.22, 1.25), at(.36, 1.05), at(.5, 0), at(-.22, 0)], true);
  pen.fillStyle(ink[3], alpha).fillPoints([at(-.22, 0), at(.5, 0), at(.36, -1.05), at(-.22, -1.25)], true);
  pen.fillStyle(0xffd75e, alpha).fillPoints([at(-.28, 2.5), at(-.2, 2.5), at(-.2, -2.5), at(-.28, -2.5)], true);
}

const GRAVES = {
  readyBlades() { // 판을 새로 시작할 때
    for (const b of this.blades || []) b.o.destroy();
    this.blades = []; this.flights = []; this.ringed = []; this.comeback = 0; this.ringTurn = 0;
  },
  mostBlades() { return CONFIG.blade.most + this.perk('more'); },
  humSize() { return CONFIG.hum.radius * this.reachRate() * (1 + this.sk('hum', 'reach')); },

  /* ---------- 칼 던지기 ---------- */
  throwBlade() {
    const p = this.player, c = CONFIG.blade, near = this.nearest(this.reach('blade')), fan = this.sk('blade', 'fan') || 1, stick = this.sk('blade', 'stick');
    if (!near.length) return false;
    p.aim = Math.atan2(near[0].y - p.y, near[0].x - p.x);
    p.cast = .2;
    const go = (a, far) => { const b = this.launch('blade', p.x, p.y, a, stick ? 0 : Infinity); b.life = (stick ? this.reach('blade') : clamp(far, 70, this.reach('blade')) + c.past) / c.speed; };
    for (let i = 0; i < fan; i++) go(p.aim + (i - (fan - 1) / 2) * c.spread, Math.hypot(near[0].x - p.x, near[0].y - p.y));
    for (let i = 1; i <= this.perk('double'); i++) { const g = near[Math.min(near.length - 1, i * 2)]; go(Math.atan2(g.y - p.y, g.x - p.x) + (near.length > 1 ? 0 : .3), Math.hypot(g.x - p.x, g.y - p.y)); } // 만검의 주인: 다른 몬스터에게 한 자루 더
    return true;
  },
  // 날아간 칼이 멈춘 자리에 박힌다. 박힌 칼 갈림길이면 맞은 몬스터의 몸에 박혀 함께 움직인다
  plant(b) {
    const { arena } = CONFIG, g = this.sk('blade', 'stick') ? [...b.hit].find(g => g.hp > 0) : null;
    const x = clamp(g ? g.x : b.x, 14, arena.width - 14), y = clamp(g ? g.y : b.y, 14, arena.height - 14), seed = this.fxCount = (this.fxCount + 41) % 97;
    this.blades.push({ x, y, g, age: 0, seed, o: this.add.image(x, y + 14, this.shotSkin('bladeStuck')).setOrigin(.5, 1).setScale(1.2 / RES).setDepth(y) });
    while (this.blades.length > this.mostBlades()) { const old = this.blades.shift(); old.o.destroy(); this.burst(old.x, old.y - 8, 0xb4c4d4, 4); }
  },

  /* ---------- 불러들이기 ---------- */
  // 대시를 시작하면 박힌 칼이 모두 돌아온다
  callBlades() {
    if (!this.stats.recall || !this.blades.length) return;
    const p = this.player, c = CONFIG.recall, n = this.blades.length;
    this.comeback += n; this.replants = this.sk('recall', 'replant');
    sound('recall');
    this.flare('gather', p.x, p.y, { on: p, r: 54, ink: this.inkOf('recall') });
    for (const b of this.blades.splice(0)) {
      const far = Math.hypot(b.x - p.x, b.y - p.y), hit = new Set();
      b.o.destroy();
      this.flights.push({ x: b.x, y: b.y, a: Math.atan2(p.y - b.y, p.x - b.x), v: Math.max(c.speed, far / c.time), power: 1 + c.far * Math.min(1, far / c.full), hit });
      if (b.g?.hp > 0 && !this.result) { // 몸에 박힌 칼을 뽑는다
        hit.add(b.g);
        this.flare('slice', b.g.x, b.g.y - 10, { r: 34, ink: this.inkOf('recall') });
        this.strike(b.g, this.damage('recall') * this.sk('blade', 'stick'), Math.atan2(p.y - b.y, p.x - b.x), .4, 'recall');
      }
    }
    if (n >= c.many) this.activeIn *= 1 - this.sk('recall', 'refund');
  },
  flyBack(dt) {
    const p = this.player, size = CONFIG.recall.size * this.reachRate() * (1 + this.sk('recall', 'wide')), damage = this.damage('recall'), before = this.kills;
    for (const f of [...this.flights]) {
      const from = { x: f.x, y: f.y }, d = Math.hypot(p.x - f.x, p.y - f.y), step = Math.min(d, f.v * dt);
      f.a = Math.atan2(p.y - f.y, p.x - f.x);
      f.x += Math.cos(f.a) * step; f.y += Math.sin(f.a) * step;
      for (const g of [...this.goblins]) {
        if (g.z || g.hp <= 0 || f.hit.has(g) || Math.abs(g.x - f.x) > 160 || offLine(g, from, f) > g.r + size) continue;
        f.hit.add(g);
        if (f.ult) this.strike(g, this.damage('ult-swordlord', CONFIG.ultimates.swordlord.homeRate) * (g.big ? CONFIG.ultimates.swordlord.big : 1), f.a, .3, 'ult-swordlord');
        else this.strike(g, damage * f.power, f.a, .3, 'recall');
        if (this.result) return;
      }
      if (d > step + 12) continue;
      this.flights.splice(this.flights.indexOf(f), 1);
      if (!this.passOn(f) && this.perk('ring')) { this.ringed.push({ left: this.perk('ring') }); if (this.ringed.length > this.mostBlades()) this.ringed.shift(); }
    }
    this.countSweep(before);
    if (!this.comeback || this.flights.some(f => !f.ult)) return;
    const n = this.comeback;
    this.comeback = 0;
    this.flare('wave', p.x, p.y, { r: 34 + n * 2, ink: this.inkOf('recall') });
    sound('sheathe');
    if (this.perk('titan')) this.raiseTitan(n);
  },

  /* ---------- 칼의 울림 ---------- */
  // 박힌 칼마다 둘레를 벤다. 여러 자루가 겹치면 한 번에 more씩 더 다친다
  humAll() {
    const r = this.humSize(), hit = new Map(), c = CONFIG.hum, pairs = this.bladePairs(), slow = this.sk('hum', 'slow');
    for (const b of this.blades) for (const g of this.within(b.x, b.y, r)) hit.set(g, (hit.get(g) || 0) + 1);
    for (const [a, b] of pairs) for (const g of this.goblins) if (!g.z && g.hp > 0 && offLine(g, a, b) < this.sk('hum', 'half') + g.r) hit.set(g, (hit.get(g) || 0) + 1);
    if (!hit.size) return false;
    for (const [a, b] of pairs) this.flare('chord', a.x, a.y, { to: { x: b.x, y: b.y }, ink: this.inkOf('hum') });
    for (const b of this.blades) this.flare('ripple', b.x, b.y, { r, ink: this.inkOf('hum') });
    const damage = this.damage('hum');
    for (const [g, n] of hit) { this.strike(g, damage * (1 + (c.more + this.sk('hum', 'deeper')) * Math.min(n - 1, c.stack)), 0, 0, 'hum'); if (slow && n > 1 && g.hp > 0) this.drag(g, g.big ? slow / 2 : slow, 1.3); if (this.result) return true; }
    return true;
  },

  /* ---------- 만검의 주인: 도는 칼 ---------- */
  ringSpot(i, n) { const p = this.player; return spot(p.x, p.y - 4, this.ringTurn + TAU * i / n, CONFIG.ringed.radius * this.reachRate()); },
  turnRing(dt) {
    const c = CONFIG.ringed;
    this.ringTurn = (this.ringTurn + TAU / c.turn * dt) % TAU;
    this.ringed = this.ringed.filter(q => (q.left -= dt) > 0);
    const n = this.ringed.length;
    if (!n) return;
    const spots = this.ringed.map((_, i) => this.ringSpot(i, n)), damage = this.damage('ringed');
    for (const g of [...this.goblins]) {
      if (g.z || g.hp <= 0 || g.ringAt > this.time_ || !spots.some(q => inside(g, q.x, q.y, g.r + c.size))) continue;
      g.ringAt = this.time_ + c.every;
      this.strike(g, damage, Math.atan2(g.y - this.player.y, g.x - this.player.x), .3, 'ringed');
      if (this.result) return;
    }
  },

  /* ---------- 거검의 계승자: 합쳐진 칼 ---------- */
  raiseTitan(n) {
    const p = this.player, c = CONFIG.titan, near = this.nearest(c.reach * this.reachRate())[0], a = near ? Math.atan2(near.y - p.y, near.x - p.x) : p.aim, size = Math.min(n, this.mostBlades());
    const long = (c.long + c.longer * size) * this.reachRate(), half = (c.half + c.wider * size) * this.reachRate();
    p.aim = a; p.cast = c.windup + .15;
    this.slam_ = { in: c.windup, a, long, half, rate: c.rate + c.more * size };
    this.flare('titan', p.x, p.y, { on: p, a, r: long, half, wait: c.windup, ink: this.inkOf('titan') });
  },
  dropTitan(dt) {
    const q = this.slam_, p = this.player;
    if (!q || (q.in -= dt) > 0) return;
    this.slam_ = null;
    const end = spot(p.x, p.y, q.a, q.long), damage = this.damage('titan', q.rate), before = this.kills;
    this.shake = Math.max(this.shake, 13); this.freeze = CONFIG.feel.hitStop; sound('slam');
    for (const g of [...this.goblins]) {
      if (g.z || g.hp <= 0 || offLine(g, p, end) > q.half + g.r) continue;
      this.strike(g, damage, q.a, 1.2, 'titan');
      if (this.result) return;
    }
    this.countSweep(before);
  },

  // 매 프레임
  tendBlades(dt) {
    if (this.work !== 'gravekeeper' || this.result) return;
    for (const b of this.blades) {
      b.age += dt;
      if (b.g && !(b.g.hp > 0 && this.goblins.includes(b.g))) b.g = null; // 쓰러지면 그 자리에 떨어진다
      if (b.g) { b.x = b.g.x; b.y = b.g.y; }
    }
    this.flyBack(dt);
    if (!this.result) this.turnRing(dt);
    if (!this.result) this.dropTitan(dt);
  },

  /* ---------- 그림 ---------- */
  drawBlades() {
    if (this.work !== 'gravekeeper') return;
    const t = this.time_, over = this.arc, ground = this.ground, ink = this.inkOf('recall'), ready = !this.activeIn;
    this.blades.forEach((b, i) => {
      const drop = Math.max(0, 1 - b.age / .09), lean = (noise(b.seed, 3) - .5) * .5, stuck = !!b.g, y = b.y + (stuck ? 0 : 14);
      b.o?.setPosition(b.x, y - drop * 14).setRotation(stuck ? lean * 2 : lean).setDepth(b.y + (stuck ? 3 : 0)).setAlpha(1);
      if (!stuck) ground.fillStyle(0x0c0a10, .45).fillEllipse(b.x, b.y + 14, 22, 8);
      if (ready) { // 지금 부르면 돌아온다: 자루가 차례로 반짝인다
        const k = (t * .8 + i * .13) % 1;
        if (k < .22) star(over, b.x - Math.sin(-lean) * 30, y - 31, 11 * Math.sin(k / .22 * Math.PI), ink[3]);
      }
    });
    for (const f of this.flights) {
      const y = f.y - 8, tail = (d, w) => spot(f.x, y, f.a, -d, w);
      over.fillStyle(ink[1], .55).fillPoints([tail(0, 6), tail(74, 0), tail(0, -6)], true).fillStyle(ink[2], .9).fillPoints([tail(0, 3), tail(52, 0), tail(0, -3)], true);
      drawBlade(over, f.x, y, f.a, 38, ink);
      if (this.lit < 12) this.light(f.x, f.y, 40, ink[1], .4);
    }
    const n = this.ringed.length, turn = Math.PI / 2;
    if (n) {
      const p = this.player, r = CONFIG.ringed.radius * this.reachRate(), gold = this.inkOf('ringed');
      ground.lineStyle(DOT * 1.4, gold[1], .35).strokeCircle(p.x, p.y - 4, r);
      this.ringed.forEach((q, i) => { const at = this.ringSpot(i, n), a = this.ringTurn + TAU * i / n + turn; drawBlade(over, at.x, at.y, a, 34, gold, Math.min(1, q.left * 3)); });
      this.light(p.x, p.y, r * 1.3, gold[1], .4);
    }
  },
};

// 하늘에서 내려오는 큰 칼. (x, y)는 칼끝이 닿는 곳, tall은 길이
function drawKingBlade(pen, x, y, tall, ink, alpha = 1) {
  const w = tall * .11, at = (sx, up) => ({ x: x + sx * w, y: y - up * tall }), shape = (color, ...points) => pen.fillStyle(color, alpha).fillPoints(points, true);
  shape(0x150f1a, at(-1.25, .1), at(0, -.02), at(1.25, .1), at(1.25, .74), at(-1.25, .74));
  shape(ink[1], at(-1, .11), at(0, 0), at(0, .74), at(-1, .74));
  shape(0xd8dce8, at(0, 0), at(1, .11), at(1, .74), at(0, .74));
  shape(ink[3], at(-.18, .06), at(.18, .06), at(.18, .72), at(-.18, .72));
  shape(0x150f1a, at(-3, .72), at(3, .72), at(3, .8), at(-3, .8));
  shape(0xffd75e, at(-2.8, .735), at(2.8, .735), at(2.8, .785), at(-2.8, .785));
  shape(0x3a2430, at(-.42, .8), at(.42, .8), at(.42, .95), at(-.42, .95));
  shape(0xffd75e, at(-.75, .95), at(.75, .95), at(.75, 1), at(-.75, 1));
}

Object.assign(PAINT, {
  // 칼의 울림: 박힌 칼 둘레로 퍼지는 가는 칼바람
  ripple: { life: .36, over(pen, f, k, x, y) {
    const r = f.r * (.45 + .55 * settle(k)), turn = f.seed + k * 2.6;
    for (let i = 0; i < 3; i++) {
      const a = turn + TAU * i / 3, line = Array.from({ length: 7 }, (_, j) => spot(x, y, a + j * .16, r * (.9 + .1 * j / 6)));
      pen.lineStyle(DOT * 2.2 * (1 - k), f.ink[i ? 1 : 2], 1 - k * .7).strokePoints(line);
    }
  }, ground(pen, f, k, x, y) { pen.fillStyle(f.ink[1], .16 * (1 - k)).fillCircle(x, y, f.r * settle(k)); } },
  // 합쳐진 거대한 칼: 들었다가(wait) 앞으로 내리친다
  titan: { life: .62, light: [1, .8], over(pen, f, k, x, y) {
    const side = Math.cos(f.a) < 0 ? -1 : 1, up = settle(ramp(f.age, 0, f.wait * .6)), down = ramp(f.age, f.wait * .6, f.wait) ** 2, a = f.a - side * 2 * (1 - down), gone = ramp(f.age, f.wait + .1, .62);
    const long = f.r * (.45 + .55 * up), q = spot(x, y - 6, a, long * .5);
    if (down > 0 && gone < 1) { // 내려온 자국
      const from = f.a - side * 2, n = 14;
      for (const [size, color, alpha] of [[1, 0, .5], [.9, 1, .6], [.97, 2, .9]]) pen.fillStyle(f.ink[color], alpha * (1 - gone)).fillPoints([...Array.from({ length: n }, (_, i) => spot(x, y - 6, from + (a - from) * i / (n - 1), f.r * size)), ...Array.from({ length: n }, (_, i) => spot(x, y - 6, a - (a - from) * i / (n - 1), f.r * (size - .3 * (1 - i / n))))], true);
    }
    drawBlade(pen, q.x, q.y, a, long, f.ink, 1 - gone);
    if (down >= 1) for (let i = 0; i < 12; i++) { const w = ramp(f.age, f.wait, .62), d = f.r * (.2 + .8 * noise(i, f.seed)), s = (i % 2 ? 1 : -1) * f.half * (.3 + w * 1.1 * noise(i, f.seed + 1)), e = spot(x, y, f.a, d, s), z = DOT * (w < .5 ? 3 : 1.5); pen.fillStyle(f.ink[i % 3 ? 2 : 3], 1 - w).fillRect(e.x, e.y - 40 * w * (1 - w), z, z); }
  }, ground(pen, f, k, x, y) {
    if (f.age < f.wait) return;
    const s = 1 - ramp(f.age, f.wait + .1, .62), at = (d, w) => spot(x, y + 6, f.a, d * f.r, w * f.half);
    pen.fillStyle(0x140c10, .6 * s).fillPoints([at(.05, 0), at(.5, .8), at(1, .3), at(1.05, 0), at(1, -.3), at(.5, -.8)], true).fillStyle(f.ink[2], .6 * s).fillPoints([at(.1, 0), at(.6, .22), at(1, 0), at(.6, -.22)], true);
  } },
});

Object.assign(ULT, {
  // 칼의 비: 칼이 쏟아져 박히고, 끝나면 한꺼번에 돌아온다
  swordlord: {
    start(u) { if (!this.nearest(u.c.reach).length) return false; u.n = 0; u.falls = []; u.down = []; },
    run(u, dt) {
      const p = this.player, { c } = u, { arena } = CONFIG;
      if (u.left > c.fall) every(u, dt, c.every, () => {
        const near = this.nearest(c.reach), big = near.find(g => g.big), g = u.n++ % 4 === 0 && big ? big : near[Math.floor(noise(u.n, 5) * Math.min(near.length, 30))];
        const q = g || spot(p.x, p.y, u.n * 2.4, 80 + 200 * noise(u.n, 6));
        u.falls.push({ x: clamp(q.x, 14, arena.width - 14), y: clamp(q.y, 14, arena.height - 14), in: c.fall });
      });
      for (const q of [...u.falls]) {
        if ((q.in -= dt) > 0) continue;
        u.falls.splice(u.falls.indexOf(q), 1);
        u.down.push({ x: q.x, y: q.y });
        this.flare('ripple', q.x, q.y, { r: c.blast, ink: this.tone(GLOW.myriad) });
        this.shake = Math.max(this.shake, 4); sound('blade');
        for (const g of this.within(q.x, q.y, c.blast)) { this.ultHit(g, c.rate, Math.atan2(g.y - q.y, g.x - q.x), .3); if (this.result) return; }
      }
    },
    end(u) {
      const p = this.player;
      for (const q of u.down) this.flights.push({ x: q.x, y: q.y, a: 0, v: Math.max(CONFIG.recall.speed, Math.hypot(q.x - p.x, q.y - p.y) / CONFIG.recall.time), power: 1, hit: new Set(), ult: true });
      this.shake = 12; sound('recall');
      this.flare('gather', p.x, p.y, { on: p, r: 120, ink: this.tone(GLOW.myriad) });
    },
    draw(u, over, ground) {
      const p = this.player, ink = this.tone(GLOW.myriad), s = Math.min(1, u.left * 3);
      this.dim(ground, .25 * s);
      ground.lineStyle(DOT * 1.8, ink[1], .5 * s).strokeCircle(p.x, p.y, u.c.reach * settle(Math.min(1, u.age * 2)));
      for (const q of u.down || []) { ground.fillStyle(0x0c0a10, .45).fillEllipse(q.x, q.y + 8, 22, 8); drawBlade(over, q.x, q.y - 8, Math.PI / 2, 36, ink); }
      for (const q of u.falls || []) {
        const k = q.in / u.c.fall, y = q.y - 8 - 420 * k;
        ground.fillStyle(ink[1], .3 * (1 - k)).fillCircle(q.x, q.y, u.c.blast * (1 - k));
        over.fillStyle(ink[2], .5).fillPoints([{ x: q.x - 5, y }, { x: q.x, y: y - 110 }, { x: q.x + 5, y }], true);
        drawBlade(over, q.x, y, Math.PI / 2, 40, ink);
      }
      this.light(p.x, p.y, 200, ink[1], .5 * s);
    },
  },
  // 무덤의 왕검: 화면만 한 칼이 떨어져 박히고, 충격파를 낸다
  greatblade: {
    start(u) { u.n = 0; return this.crowdAt(u, u.c.reach, u.c.blast); },
    run(u) {
      const { c, x, y } = u;
      if (u.age < c.delay + u.n * c.gap || u.n > c.rings) return;
      const first = !u.n++, r = first ? c.blast : c.wave, before = this.kills;
      u.struck = u.age;
      if (first) this.flare('scorch', x, y, { r: c.blast * 1.3, ink: this.tone(GLOW.titan) });
      this.flare('wave', x, y, { r, ink: this.tone(GLOW.titan) });
      this.flare('ripple', x, y, { r, ink: this.tone(GLOW.titan), life: .5 });
      this.freeze = first ? .09 : 0; this.shake = first ? 18 : 9; sound(first ? 'slam' : 'hum'); if (first) sound('explode');
      for (const g of this.within(x, y, r)) { this.ultHit(g, first ? c.rate : c.ringRate, Math.atan2(g.y - y, g.x - x), first ? 1.6 : .5); if (this.result) return; }
      this.countSweep(before);
    },
    draw(u, over, ground) {
      const { c, x, y } = u, k = Math.min(1, u.age / c.delay), s = Math.min(1, u.left * 3), hit = u.struck ? Math.max(0, 1 - (u.age - u.struck) * 4) : 0, ink = this.tone(GLOW.titan);
      this.dim(ground, .35 * s);
      if (k < 1) ground.fillStyle(0x140c10, .5 * k).fillCircle(x, y, c.blast * k).lineStyle(DOT * 2, ink[2], .9).strokeCircle(x, y, c.blast);
      else for (let i = 0; i < 10; i++) { const a = TAU * i / 10 + .3, far = c.blast * (.6 + .5 * noise(i, 4)), q = spot(x, y, a + .14, far * .5), e = spot(x, y, a, far); for (const [w, color] of [[4, 0x140c10], [1.6, ink[2]]]) ground.lineStyle(DOT * w, color, s * (color === ink[2] ? .5 + .5 * hit : 1)).strokePoints([{ x, y }, q, e]); }
      drawKingBlade(over, x, y + 14 - 640 * (1 - k * k) + hit * 5, 400, ink, s);
      this.light(x, y, c.wave, ink[2], .4 * s + .5 * hit);
    },
  },
});
