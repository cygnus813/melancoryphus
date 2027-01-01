// 오르반, 마르타, 달래, 메리, 레나, 이리스, 모르텐, 녹스, 멜리사의 5레벨 갈림길. 숫자는 config.js의 forks에 있다
// 피해는 모두 원래 스킬의 이름으로 준다. 몬스터에 붙는 값: hexed 터지는 저주까지 맞은 바늘 수, threadTill 저주의 실이 끝나는 시간, grudged 인형의 원한이 끝나는 시간
const FORKED3 = {
  readyForks3() {
    this.passes = [];     // 지나치는 칼: 오르반을 지나 날아가는 칼
    this.replants = 0;    // 이번에 다시 박힐 수 있는 칼의 수
    this.castoffs = [];   // 남겨 둔 탈
    this.aura = null;     // 탈의 기운 { at, left }
    this.scars = [];      // 피의 검흔
    this.icicles = [];    // 얼음 파편
    this.rimes_ = [];     // 서리 지대 (한 번에 하나)
    this.corpseAt = [];   // 시체 폭발이 터진 시간들
    this.lastBig = null;  // 큰 부하가 될 마지막 엘리트
    this.bigIn = 0;       // 보스전에서 큰 부하가 다시 일어날 때까지
  },
  tendForks3(dt) {
    if (this.result) { this.passes = []; this.castoffs = []; this.aura = null; this.scars = []; this.icicles = []; this.rimes_ = []; return; }
    this.passing(dt);
    if (!this.result) this.haunting(dt);
    if (!this.result) this.scarring(dt);
    if (!this.result) this.sharding(dt);
    if (!this.result) this.rimeWalk(dt);
    if (!this.result) this.recallThrall(dt);
  },

  /* ---------- 오르반 ---------- */
  // 지나치는 칼: 돌아온 칼이 멈추지 않고 반대쪽으로 날아간다. 다시 박히는 칼이면 true
  passOn(f) {
    const past = this.sk('recall', 'past');
    if (!past || f.ult) return false;
    const stay = this.replants > 0;
    if (stay) this.replants--;
    this.passes.push({ x: f.x, y: f.y, a: f.a, left: this.sk('recall', 'beyond') * (.75 + .5 * noise(this.passes.length, this.time_)), power: f.power * past, stay: stay ? 1 : 0, hit: new Set() });
    return stay;
  },
  passing(dt) {
    if (!this.passes.length) return;
    const size = CONFIG.recall.size * this.reachRate() * (1 + this.sk('recall', 'wide')), damage = this.damage('recall'), before = this.kills;
    for (const f of [...this.passes]) {
      const from = { x: f.x, y: f.y }, step = Math.min(f.left, CONFIG.recall.speed * .9 * dt);
      f.x += Math.cos(f.a) * step; f.y += Math.sin(f.a) * step;
      for (const g of [...this.goblins]) {
        if (g.z || g.hp <= 0 || f.hit.has(g) || Math.abs(g.x - f.x) > 160 || offLine(g, from, f) > g.r + size) continue;
        f.hit.add(g);
        this.strike(g, damage * f.power, f.a, .3, 'recall');
        if (this.result) return;
      }
      if ((f.left -= step) > .5) continue;
      this.passes.splice(this.passes.indexOf(f), 1);
      if (f.stay) this.plant(f); else this.burst(f.x, f.y - 8, 0xb4c4d4, 4);
    }
    this.countSweep(before);
  },
  // 맞울림: 박힌 칼마다 가장 가까운 칼과 이어진다
  bladePairs() {
    const far = this.sk('hum', 'link') * this.reachRate(), pairs = [];
    if (far) for (const b of this.blades) {
      let best = far, o = null;
      for (const q of this.blades) { const d = Math.hypot(q.x - b.x, q.y - b.y); if (q !== b && d < best && d > 24) { best = d; o = q; } }
      if (o && !pairs.some(([a, c]) => a === o && c === b)) pairs.push([b, o]);
    }
    return pairs;
  },

  /* ---------- 마르타 ---------- */
  // 관 던지기: 관이 대시하는 쪽으로 곧게 나갔다가 끌려온다
  flingBox(q, a) { Object.assign(q, { fling: { a, age: 0, from: q.r, turned: false }, spin: 0, w: 0, th: a }); q.hit.clear(); },
  flying(q, dt) {
    const f = q.fling, c = CONFIG.coffin, far = this.sk('snatch', 'hurl') * this.reachRate(), out = .24, back = .34;
    f.age += dt;
    q.th = f.a;
    if (!f.turned && f.age >= out) {
      f.turned = true; q.hit.clear();
      this.shake = Math.max(this.shake, 6); sound('coffin');
      if (f.lid) { q.r = far; Object.assign(q, { x: this.player.x + Math.cos(f.a) * far, y: this.player.y + 8 + Math.sin(f.a) * far }); this.openLid(f.lid); if (this.result) return; }
    }
    q.r = f.turned ? far + (this.chain(q.i) - far) * ramp(f.age, out, out + back) : f.from + (far - f.from) * settle(f.age / out);
    if (f.age >= out + back) { q.fling = null; q.w = 0; }
  },
  // 눌러 담기: 대시할 때, 더 담은 만큼 세게 터진다
  stuffed() { return this.stats.bury && this.sk('bury', 'hold') && this.load >= this.loadNeed() ? Math.min(this.sk('bury', 'best'), this.sk('bury', 'hold') * this.load / this.loadNeed()) : 0; },

  /* ---------- 달래 ---------- */
  // 탈의 기운: 백정탈은 피해, 각시탈은 이동, 양반탈은 방어. 귀면은 셋을 조금씩 함께 받는다
  auraOf(i) { return !this.aura || this.aura.left <= 0 ? 0 : this.sk('swap', ['might', 'swift', 'calm'][i]) * (this.job === 'oni' ? 1 / 3 : this.aura.at === i ? 1 : 0); },
  maskLeft(was) {
    const p = this.player, t = this.troupe, oni = this.job === 'oni', time = this.sk('swap', 'aura'), stay = this.stats.overlay && this.sk('overlay', 'stay');
    if (time) { this.aura = { at: t.at, left: time }; this.flare('haven', p.x, p.y, { on: p, r: 34, ink: this.maskInk(t.at), life: time }); }
    if (stay) { this.castoffs = [{ i: oni ? 3 : was, x: p.x, y: p.y, left: stay, age: 0, tick: .5 }]; }
  },
  haunting(dt) {
    if (this.aura && (this.aura.left -= dt) <= 0) this.aura = null;
    for (const q of [...this.castoffs]) {
      q.age += dt; q.left -= dt; q.tick -= dt;
      if (q.left <= 0) { this.castoffs.splice(this.castoffs.indexOf(q), 1); this.burst(q.x, q.y - 24, this.maskInk(q.i % 3)[2], 10); continue; }
      if (q.tick > 0) continue;
      q.tick = this.perform(q.i % 3, { at: { x: q.x, y: q.y }, k: 'overlay', rate: this.sk('overlay', 'share'), size: CONFIG.overlay.size * (1 + this.sk('overlay', 'wide')) }) ? this.sk('overlay', 'beat') : .15;
      if (this.result) return;
    }
  },

  /* ---------- 메리 ---------- */
  needled(g) {
    if (g.hp <= 0) return;
    const hex = this.sk('needle', 'hex'), thread = this.sk('needle', 'threadTime');
    if (thread) g.threadTill = this.time_ + thread;
    if (!hex || (g.hexed = (g.hexed || 0) + 1) < hex) return;
    g.hexed = 0;
    const { x, y } = g, r = this.sk('needle', 'blast') * this.reachRate(), ink = this.inkOf('needle');
    this.pop({ x, y, r, k: 'needle', left: .05, push: .3, damage: this.damage('needle') * this.sk('needle', 'boom'), art: () => { this.flare('sigil', x, y, { r, ink, points: 3 }); this.flare('blast', x, y, { r: r * .8, ink }); sound('explode'); } });
  },
  // 몬스터가 더 받는 피해: 저주의 실(소환체), 원망하는 인형(바늘), 탈의 기운
  cursed(g, k) {
    return (g.threadTill > this.time_ && (k === 'doll' || k === 'raise') ? 1 + this.sk('needle', 'thread') : 1) * (g.grudged > this.time_ && k === 'needle' ? 1 + this.sk('doll', 'grudge') : 1) * (1 + (this.aura ? this.auraOf(0) : 0));
  },
  // 시체 폭발: 사라지는 부하가 작게 터진다. 1초에 most번까지
  corpseBlast(m) {
    const size = this.sk('raise', 'corpse');
    if (!size || m.back) return;
    this.corpseAt = this.corpseAt.filter(t => t > this.time_ - 1);
    if (this.corpseAt.length >= this.sk('raise', 'perSecond')) return;
    this.corpseAt.push(this.time_);
    const { x, y } = m, r = size * this.reachRate(), ink = this.tone(GLOW.soul);
    this.pop({ x, y, r, k: 'raise', left: .05, push: .5, damage: this.damage('raise') * this.sk('raise', 'boom'), art: () => { this.flare('blast', x, y, { r, ink }); this.flare('wave', x, y, { r, ink }); sound('explode'); } });
  },
  // 큰 부하: 쓰러뜨린 엘리트가 되살아난다. 한 번에 하나
  enthrall(type, x, y, r) {
    const time = this.sk('raise', 'thrall');
    if (!time || this.result || !this.textures.exists(`risen-${type}-stand`)) return;
    this.lastBig = { type, r };
    if (this.minions.some(m => m.kind === 'brute')) return;
    this.rise('brute', x, y, { look: 'risen-' + type, r: Math.min(r, 30), left: time });
    this.bigIn = time + this.sk('raise', 'rest');
  },
  recallThrall(dt) { // 보스전에는 엘리트가 나오지 않으므로 마지막 큰 부하가 다시 일어난다
    if (!this.boss || !this.lastBig || !this.sk('raise', 'thrall') || !this.perk('undead')) return;
    if ((this.bigIn -= dt) > 0) return;
    const p = this.player, { arena } = CONFIG;
    this.enthrall(this.lastBig.type, clamp(p.x + 60, 30, arena.width - 30), p.y, this.lastBig.r);
  },

  /* ---------- 레나 ---------- */
  // 피의 검흔: 벤 자리가 잠시 뒤 한 번 더 베인다
  scar(half, side) {
    const p = this.player;
    this.scars.push({ x: p.x, y: p.y, a: p.aim, half, r: this.reach('reap'), side: -side, left: this.sk('reap', 'later'), damage: this.damage('reap') * this.sk('reap', 'scar') });
  },
  scarring(dt) {
    for (const q of this.scars.splice(0)) {
      if ((q.left -= dt) > 0) { this.scars.push(q); continue; }
      const before = this.kills;
      this.flare('slash', q.x, q.y, { a: q.a, r: q.r, half: q.half, side: q.side, ink: this.tone(GLOW.blood) });
      for (const g of this.within(q.x, q.y, q.r)) {
        const d = Math.hypot(g.x - q.x, g.y - q.y) || 1, dir = Math.atan2(g.y - q.y, g.x - q.x);
        if (Math.abs(Phaser.Math.Angle.Wrap(dir - q.a)) > q.half + Math.asin(Math.min(1, g.r / d))) continue;
        this.strike(g, q.damage, dir, .3, 'reap');
        if (this.result) return;
      }
      this.countSweep(before);
    }
  },
  // 벼랑 끝: 잃은 체력의 비율
  atBrink() { const p = this.player; return this.sk('nova', 'brink') ? 1 - p.hp / p.maxHp : 0; },

  /* ---------- 이리스 ---------- */
  // 맴도는 고리칼: 가장 먼 곳에서 멈춰 돌며 여러 번 벤다. 빙결사의 타격 수에는 한 번만 들어간다. 맴도는 중이면 true
  loiter(b, dt) {
    const n = this.sk('chakram', 'loiter');
    if (!n || b.back || (b.beats || 0) >= n) return false;
    b.o.setPosition(b.x, b.y - 10).setRotation(b.o.rotation + dt * 30);
    if ((b.beat = (b.beat || 0) - dt) > 0) return true;
    b.beat += this.sk('chakram', 'beat'); b.beats = (b.beats || 0) + 1;
    const r = b.size * this.sk('chakram', 'circle'), damage = this.damage('chakram') * (1 - this.perk('thin')) * this.sk('chakram', 'share'), before = this.kills;
    this.flare('ripple', b.x, b.y, { r, ink: this.inkOf('chakram') });
    for (const g of this.within(b.x, b.y, r)) {
      this.strike(g, damage, 0, 0, 'chakram');
      if (this.result) return false;
      if (g.hp > 0 && !(b.rimed ||= new Set()).has(g)) { b.rimed.add(g); this.rime(g); }
    }
    this.countSweep(before);
    return true;
  },
  // 얼음 파편: 가시가 사방으로 날아가 처음 닿은 몬스터를 찌른다
  burstIce() {
    const n = this.sk('frost', 'shards'), p = this.player, turn = noise(this.time_, 9) * TAU, zone = this.sk('frost', 'zone');
    for (let i = 0; i < n; i++) this.icicles.push({ x: p.x, y: p.y, a: turn + TAU * i / n, left: this.reach('frost') * this.sk('frost', 'fly') });
    if (zone) this.rimes_ = [{ x: p.x, y: p.y, r: this.reach('frost'), left: zone, age: 0, tick: .5 }];
  },
  sharding(dt) {
    if (!this.icicles.length) return;
    const damage = this.damage('frost') * this.sk('frost', 'stab'), step = CONFIG.frost.dart * dt, before = this.kills;
    this.icicles = this.icicles.filter(q => {
      q.x += Math.cos(q.a) * step; q.y += Math.sin(q.a) * step;
      if (this.result || (q.left -= step) <= 0) return false;
      const g = this.goblins.find(o => !o.z && o.hp > 0 && inside(o, q.x, q.y, o.r + 11));
      if (!g) return true;
      this.burst(q.x, q.y - 8, 0xc8f0ff, 5);
      this.strike(g, damage, q.a, .3, 'frost');
      return false;
    });
    this.countSweep(before);
  },
  // 서리 지대: 4초 동안 이리스를 따라다닌다
  rimeWalk(dt) {
    const [z] = this.rimes_, { frost } = CONFIG, p = this.player;
    if (!z) return;
    Object.assign(z, { x: p.x, y: p.y, age: z.age + dt, left: z.left - dt, tick: z.tick - dt });
    if (z.left <= 0) { this.rimes_ = []; return; }
    const near = this.within(z.x, z.y, z.r), bite = z.tick <= 0, damage = this.damage('frost') * this.sk('frost', 'nip');
    if (bite) z.tick += .5;
    for (const g of near) {
      this.drag(g, g.big ? frost.bigSlow + this.sk('frost', 'slow') / 2 : frost.slow + this.sk('frost', 'slow'), .4);
      if (bite) { this.strike(g, damage, 0, 0, 'frost'); if (this.result) return; }
    }
  },

  /* ---------- 모르텐 ---------- */
  // 진한 독: 독병이 깨질 때마다 겹친다
  venomRate(v) { return 1 + this.sk('flask', 'half') * ((v.n || 1) - 1); },
  thicken(g) { const most = this.sk('flask', 'layers'); if (most && g.venom) g.venom.n = Math.min(most, (g.venom.n || 0) + 1); },
  // 역병 폭발: 중독된 몬스터가 쓰러지면 터지고 맞은 몬스터도 중독된다
  plagueBurst(g) {
    const size = this.sk('contagion', 'plague');
    if (!size) return;
    const { x, y } = g, r = size * this.reachRate(), ink = this.tone(GLOW.poison);
    this.pop({ x, y, r, k: 'contagion', left: .14, push: .2, damage: this.damage('contagion') * this.sk('contagion', 'boom'), after: o => this.infect(o, this.damage('contagion'), this.sickFor()),
      art: () => { this.flare('blast', x, y, { r, ink }); this.flare('shatter', x, y, { r: r * .6, ink }); sound('explode'); } });
  },
  weary(g) { return g.venom && this.stats.contagion ? this.sk('contagion', g.big ? 'wearyBig' : 'weary') : 0; },
  sapped(g) { return g.venom && this.stats.contagion ? 1 - this.sk('contagion', 'sap') : 1; },

  /* ---------- 녹스 ---------- */
  // 돌아오는 단검: 끝까지 날아간 단검이 돌아오며 한 번 더 벤다. 돌아가는 중이면 true
  knifeHome(b, dt) {
    if (b.k !== 'dagger' || !this.sk('dagger', 'home') || b.from) return false;
    const p = this.player;
    if (!b.homing) { b.homing = true; b.hit.clear(); b.life = 3; }
    if (Math.hypot(p.x - b.x, p.y - b.y) < PLAYER_R + CONFIG.dagger.speed * dt) return false;
    b.a = Math.atan2(p.y - b.y, p.x - b.x);
    b.o.setRotation(b.a);
    return true;
  },
  brandMost() { return CONFIG.brand.most + this.sk('brand', 'deep'); },
  // 깊은 표식: 셋을 넘은 표식은 약하다
  brandWorth(n) { const { most } = CONFIG.brand; return Math.min(n, most) + Math.max(0, n - most) * this.sk('brand', 'thin'); },

  /* ---------- 멜리사 ---------- */
  // 옮겨 심기: 스친 꽃이 대시를 따라온다
  uproot(f) { const d = this.player.dash; if (this.sk('prune', 'carry') && d && (d.pots ||= []).length < this.sk('prune', 'carry')) { d.pots.push(f); this.potted = d.pots; } },
  replant() {
    const p = this.player, { arena } = CONFIG, pots = this.potted;
    if (!pots) return;
    pots.forEach((f, i) => {
      if (!this.garden.includes(f)) return;
      const a = Math.atan2(-(p.dir?.y || 0), -(p.dir?.x || 1)) + (i - (pots.length - 1) / 2) * 1.1;
      f.x = clamp(p.x + Math.cos(a) * 40, 24, arena.width - 24); f.y = clamp(p.y + Math.sin(a) * 40, 30, arena.height - 24); f.to = null;
      if (!p.dash) { this.flare('petals', f.x, f.y, { r: 40, ink: this.inkOf('flower') }); f.wait = Math.min(f.wait, .1); }
    });
    if (!p.dash) this.potted = null;
  },

  /* ---------- 그리기 ---------- */
  drawForks3() {
    const t = this.time_, over = this.arc, floor = this.floor;
    for (const f of this.passes) { drawBlade(over, f.x, f.y - 8, f.a, 38, this.inkOf('recall')); }
    for (const q of this.castoffs) {
      const s = Math.min(1, q.age * 6, q.left * 3), bob = Math.sin(t * 5) * 4, ink = this.maskInk(q.i % 3);
      floor.fillStyle(ink[0], .35 * s).fillEllipse(q.x, q.y + 10, 46 * s, 18 * s).lineStyle(DOT, ink[1], .8 * s).strokeEllipse(q.x, q.y + 10, 46 * s, 18 * s);
      this.drawFace(over, q.i, q.x, q.y - 22 + bob, 3.4, s);
      this.light(q.x, q.y, 70, ink[1], .5 * s);
    }
    const ice = this.tone(GLOW.ice);
    for (const q of this.icicles) {
      const at = (d, w) => spot(q.x, q.y - 8, q.a, d, w);
      over.fillStyle(0x1a2c48, 1).fillPoints([at(17, 0), at(-2, 7), at(-15, 0), at(-2, -7)], true).fillStyle(ice[1], 1).fillPoints([at(13, 0), at(-2, 4.5), at(-11, 0), at(-2, -4.5)], true).fillStyle(ice[3], 1).fillPoints([at(13, 0), at(-2, -4.5), at(-11, 0)], true);
    }
    for (const z of this.rimes_) {
      const s = Math.min(1, z.age * 4, z.left * 2), R = z.r * (.5 + .5 * s), n = this.lite ? 10 : 18;
      floor.fillStyle(ice[0], .2 * s).fillCircle(z.x, z.y, R).lineStyle(DOT * 1.5, ice[2], .55 * s).strokeCircle(z.x, z.y, R * (.96 + .02 * Math.sin(t * 4)));
      for (let i = 0; i < n; i++) { // 천천히 도는 눈 결정
        const a = TAU * i / n + t * (i % 2 ? .5 : -.35), d = R * (.35 + .6 * noise(i, 4)), q = spot(z.x, z.y, a, d), k = 3 + 3 * noise(i, 7);
        floor.lineStyle(DOT, i % 3 ? ice[2] : ice[3], .8 * s).lineBetween(q.x - k, q.y, q.x + k, q.y).lineBetween(q.x, q.y - k, q.x, q.y + k);
      }
    }
    for (const q of this.scars) { // 곧 다시 베일 자리
      const k = 1 - q.left / (this.sk('reap', 'later') || 1), ink = this.tone(GLOW.blood), line = Array.from({ length: 13 }, (_, i) => spot(q.x, q.y, q.a + q.half * (i / 6 - 1), q.r * .8));
      floor.lineStyle(DOT * (1 + 2 * k), ink[1], .35 + .5 * k).strokePoints(line);
    }
    const dark = GLOW.magic;
    for (const g of this.goblins) {
      if (g.z || g.hp <= 0) continue;
      const y = g.y - g.r * 2.2 - 8;
      for (let i = 0; i < (g.hexed || 0); i++) over.fillStyle(0x140c18, 1).fillRect(g.x - 8 + i * 9, y - 1, 7.5, 7.5).fillStyle(dark[2], 1).fillRect(g.x - 5.5 + i * 9, y + 1.5, 2.5, 2.5);
      if (g.threadTill > t) over.lineStyle(DOT, dark[2], .65).strokeEllipse(g.x, g.y + 2, g.r * 2.1, g.r * .7);
      if (g.grudged > t) over.fillStyle(0x140c18, 1).fillRect(g.x - 5, y - 6, 10, 10).fillStyle(0xff5560, 1).fillRect(g.x - 2.5, y - 3.5, 5, 5);
      for (let i = 1; i < (g.venom?.n || 0); i++) over.fillStyle(0x10200c, 1).fillCircle(g.x - 8 + i * 8, y, 4.5).fillStyle(0xc6ff3d, 1).fillCircle(g.x - 8 + i * 8, y, 2.6);
    }
  },
};

// 맞울림: 두 칼 사이를 잇는 떨리는 칼바람
PAINT.chord = { life: .36, over(pen, f, k) {
  const { to } = f, a = Math.atan2(to.y - f.y, to.x - f.x), d = Math.hypot(to.x - f.x, to.y - f.y), s = 1 - ramp(k, .4, 1);
  for (const [w, ink, phase] of [[9, 1, 0], [6, 2, 2], [2, 3, 4]]) pen.lineStyle(DOT * (ink === 3 ? 1 : 1.8), f.ink[ink], s).strokePoints(Array.from({ length: 13 }, (_, i) => spot(f.x, f.y, a, d * i / 12, Math.sin(i * 1.3 + phase + k * 16) * w * Math.sin(i / 12 * Math.PI))));
} };
