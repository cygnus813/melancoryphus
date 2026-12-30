// 군터, 루벤, 네리사의 5레벨 갈림길 가운데 시간이 걸리는 효과와 그림. 숫자는 config.js의 forks에 있다
// 피해는 모두 원래 스킬의 이름으로 준다. 몬스터에 붙는 값: softTill 쇠 무르기가 끝나는 시간, waded 물길에서 다시 젖을 수 있는 시간
const FORKED2 = {
  /* ---------- 군터 ---------- */
  // 쇠 무르기: 망치에 맞은 몬스터는 잠깐 더 다친다 (피해는 game.js의 strike)
  soften(g) { if (g.hp > 0 && this.sk('hammer', 'soften')) g.softTill = this.time_ + this.sk('hammer', 'softTime'); },
  // 여진: 친 자리에서 앞으로 땅이 갈라진다. 망치에 이미 맞은 몬스터는 다치지 않는다
  cracking(dt) {
    const f = this.forge;
    for (const q of f.cracks.splice(0)) {
      if ((q.in -= dt) > 0) { f.cracks.push(q); continue; }
      const long = this.sk('hammer', 'length') * this.reachRate(), half = this.sk('hammer', 'half') * this.reachRate(), end = spot(q.x, q.y, q.a, long), damage = q.damage * this.sk('hammer', 'crack'), before = this.kills;
      this.flare('fissure', q.x, q.y, { a: q.a, r: long, half, ink: this.inkOf('hammer') });
      this.shake = Math.max(this.shake, 7);
      for (const g of [...this.goblins]) {
        if (g.z || g.hp <= 0 || q.hit.has(g) || offLine(g, q, end) > half + g.r) continue;
        this.strike(g, damage, q.a, .6, 'hammer');
        if (this.result) return;
      }
      this.countSweep(before);
    }
  },
  // 불기둥 행렬: 첫 불기둥에 이어 앞으로 차례로 솟는다
  march(x, y, a) {
    const { arena } = CONFIG, n = this.sk('pillar', 'march');
    for (let i = 1; i < n; i++) {
      const q = spot(x, y, a, this.sk('pillar', 'apart') * this.reachRate() * i);
      if (q.x < 0 || q.y < 0 || q.x > arena.width || q.y > arena.height) break;
      this.forge.vents.push({ in: this.sk('pillar', 'gap') * i, x: q.x, y: q.y, rate: this.sk('pillar', 'share') });
    }
  },
  // 굳는 쇳물: 웅덩이 위에 검은 딱지가 덮인다
  drawCrust(pen, q, R) {
    for (let i = 0; i < 6; i++) {
      const a = TAU * i / 6 + q.seed, d = R * (.35 + .3 * noise(i, q.seed)), s = R * (.17 + .1 * noise(i, q.seed + 2)), x = q.x + Math.cos(a) * d, y = q.y + 6 + Math.sin(a) * d * .72;
      pen.fillStyle(0x2a2226, 1).fillPoints(Array.from({ length: 5 }, (_, j) => ({ x: x + Math.cos(TAU * j / 5 + a) * s, y: y + Math.sin(TAU * j / 5 + a) * s * .72 })), true);
      pen.fillStyle(0x6a5a58, 1).fillRect(x - s * .5, y - s * .45, s * .8, DOT);
    }
  },

  /* ---------- 루벤 ---------- */
  // 외로운 종: 시계 안에 몬스터가 적을수록 세다
  loneRate(p, r) {
    const lone = this.sk('bell', 'lone');
    return lone ? 1 + lone * clamp(1 - (this.within(p.x, p.y, r).length - 1) / (this.sk('bell', 'crowd') - 1), 0, 1) : 1;
  },
  // 마지막 태엽: 쓰러질 공격을 받으면 다음 프레임에 되감는다. 몬스터를 훑는 도중에 다른 몬스터가 사라지지 않게 미룬다
  springReady() { return !!this.stats.rewind && !!this.sk('rewind', 'spring') && this.time_ >= this.springAt; },
  lastSpring() {
    if (this.sprung) return true;
    if (this.work !== 'clockmaker' || this.result || !this.springReady()) return false;
    this.springAt = this.time_ + this.sk('rewind', 'spring');
    this.sprung = true;
    this.safeTill = this.time_ + CONFIG.rewind.safe;
    this.player.hurt = CONFIG.player.hitCooldown;
    this.say('마지막 태엽');
    return true;
  },
  // 남겨 둔 시계
  leaveRelic(x, y) { this.relics.push({ x, y, left: this.sk('rewind', 'relic'), age: 0 }); if (this.relics.length > 2) this.relics.shift(); },
  relicHands(q) { const c = CONFIG.hands, v = this.sk('rewind', 'spin') * TAU; return [['long', v / c.turn, 1, c.half, 1, .4], ['short', v / c.shortTurn, c.shortReach, c.half * 1.7, c.heavy, .9]].map(([name, speed, reach, half, rate, push]) => ({ name, speed, reach, half, rate, push, a: q.age * speed - Math.PI / 2 })); },
  relicTurn(dt) {
    if (!this.relics.length) return;
    const r = this.clockSize(), damage = this.damage('hands') * this.sk('rewind', 'share');
    this.relics = this.relics.filter(q => { q.age += dt; return (q.left -= dt) > 0; });
    for (const q of this.relics) for (const h of this.relicHands(q)) {
      this.sweepHand('relic-' + h.name, h.a, h.speed * dt, r * h.reach, h.half * (1 + this.stats.range), damage * h.rate, h.push, dt, q);
      if (this.result) return;
    }
  },
  drawRelics() {
    const ink = this.inkOf('rewind'), [deep, mid, light] = ink, r = this.clockSize(), pen = this.ground, p = this.player;
    for (const q of this.relics) {
      const s = Math.min(1, q.age * 6, q.left * 3), x = q.x, y = q.y - 4;
      pen.fillStyle(deep, .16 * s).fillCircle(x, y, r).lineStyle(DOT * 1.4, mid, .6 * s).strokeCircle(x, y, r * (.9 + .1 * s));
      for (let i = 0; i < 12; i++) if (i / 12 < q.left / (q.left + q.age)) { const a = TAU * i / 12 - Math.PI / 2, from = spot(x, y, a, r - (i % 3 ? 9 : 15)), to = spot(x, y, a, r - 3); pen.lineStyle(DOT * (i % 3 ? 1.2 : 2), light, .75 * s).lineBetween(from.x, from.y, to.x, to.y); } // 남은 시간만큼 눈금이 켜져 있다
      if (s > .3) for (const h of this.relicHands(q).reverse()) this.drawHand(x, y, h.a, r * h.reach, h.half * .75, h.speed, ink);
      this.arc.fillStyle(deep, 1).fillCircle(x, y, 7).fillStyle(light, 1).fillCircle(x, y, 4);
    }
    if (this.work === 'clockmaker' && !p.fall && this.springReady()) for (let i = 0; i < 3; i++) this.arc.lineStyle(DOT, i % 2 ? mid : light, .95).strokeEllipse(p.x + 20, p.y + 14 + i * 4, 11, 5); // 감겨 있는 태엽
  },

  /* ---------- 네리사 ---------- */
  // 물길: 해일이 지나간 자리에 물이 남는다. 되돌아오는 해일은 남기지 않는다
  layWater(a, half) {
    const left = this.sk('ebb', 'trail'), p = this.player;
    if (!left) return null;
    const w = { x: p.x, y: p.y, a, len: 0, half: half * this.sk('ebb', 'width'), left, age: 0 };
    this.waters.push(w);
    if (this.waters.length > 6) this.waters.shift();
    return w;
  },
  inWater(o, w, more = 0) { const dx = o.x - w.x, dy = o.y - w.y, cos = Math.cos(w.a), sin = Math.sin(w.a), d = dx * cos + dy * sin; return d > -w.half * .4 - more && d < w.len + more && Math.abs(dy * cos - dx * sin) < w.half + more; },
  wading() { return this.waters?.length && this.waters.some(w => this.inWater(this.player, w)) ? 1 + this.sk('ebb', 'wade') : 1; },
  wetting(dt) {
    if (!this.waters.length) return;
    this.waters = this.waters.filter(w => { w.age += dt; return (w.left -= dt) > 0; });
    for (const g of [...this.goblins]) {
      if (g.z || g.hp <= 0 || (g.waded || 0) > this.time_ || !this.waters.some(w => this.inWater(g, w, g.r * .5))) continue;
      g.waded = this.time_ + this.sk('ebb', 'every');
      this.soak(g, 1);
    }
  },
  drawWater(w) {
    const pen = this.floor, [deep, mid, light, white] = this.tone(GLOW.water), s = Math.min(1, w.age * 5, w.left * 1.5), t = this.time_, n = this.lite ? 12 : 24, back = w.half * .4, len = w.len + back;
    if (len < 20 || s <= 0) return;
    const edge = (i, side, k) => { const v = i / n, cap = Math.min(.5, w.half * .8 / len), e = Math.min(v, 1 - v) / cap, round = e < 1 ? Math.sqrt(Math.max(.04, 1 - (1 - e) ** 2)) : 1; return spot(w.x, w.y + 8, w.a, len * v - back, side * w.half * k * round * (.94 + .06 * Math.sin(i * .9 + t * 2.4 + side))); };
    for (const [k, color, alpha] of [[1.04, deep, .5], [.94, mid, .5], [.7, light, .16]]) pen.fillStyle(color, alpha * s).fillPoints([...Array.from({ length: n + 1 }, (_, i) => edge(i, -1, k)), ...Array.from({ length: n + 1 }, (_, i) => edge(n - i, 1, k))], true);
    for (let i = 0; i < (this.lite ? 5 : 11); i++) { // 흘러가는 잔물결
      const k = (t * .35 + noise(i, 3)) % 1, q = spot(w.x, w.y + 8, w.a, len * (.06 + .88 * k) - back, (noise(i, 5) - .5) * w.half * 1.4), d = 7 + 9 * noise(i, 6);
      pen.lineStyle(DOT, i % 3 ? light : white, .75 * s * Math.sin(k * Math.PI)).lineBetween(q.x - Math.cos(w.a) * d, q.y - Math.sin(w.a) * d, q.x + Math.cos(w.a) * d, q.y + Math.sin(w.a) * d);
    }
  },

  // 쇠 무르기에 걸린 몬스터: 머리 위에 갈라진 쇠 조각
  drawSoft() {
    const pen = this.arc, [deep, mid, light] = GLOW.forge;
    for (const g of this.goblins) if (g.softTill > this.time_ && !g.z && g.hp > 0) {
      const s = Math.min(1, (g.softTill - this.time_) * 3), x = g.x, y = g.y - g.r * 2.2 - 8, d = 7;
      pen.fillStyle(0x140c10, s).fillPoints([{ x, y: y - d - 3 }, { x: x + d + 3, y }, { x, y: y + d + 3 }, { x: x - d - 3, y }], true).fillStyle(mid, s).fillPoints([{ x, y: y - d }, { x: x + d, y }, { x, y: y + d }, { x: x - d, y }], true);
      pen.lineStyle(DOT, 0x140c10, s).strokePoints([{ x: x + 1, y: y - d }, { x: x - 2, y: y - 2 }, { x: x + 3, y: y + 1 }, { x, y: y + d }]).fillStyle(light, s).fillRect(x - 5, y - 1, DOT, DOT);
    }
  },
};

Object.assign(PAINT, {
  // 여진: 친 자리에서 앞으로 뻗는 갈라진 땅과 솟는 바위
  fissure: { life: .75, wide: true, light: [1.2, .6], ground(pen, f, k, x, y) {
    const s = 1 - ramp(k, .5, 1), far = f.r * settle(ramp(k, 0, .22)), n = 9, line = Array.from({ length: n + 1 }, (_, i) => spot(x, y + 4, f.a, far * i / n, i && i < n ? (noise(i, f.seed) - .5) * f.half * 1.1 : 0));
    for (const [w, color] of [[7, 0x140c10], [3.6, GLOW.forge[1]], [1.4, GLOW.forge[2]]]) pen.lineStyle(DOT * w, color, s).strokePoints(line);
    for (let i = 1; i < n; i++) { const e = spot(line[i].x, line[i].y, f.a + (i % 2 ? .9 : -.9), f.half * (.6 + .5 * noise(i, f.seed + 1))); pen.lineStyle(DOT * 2.4, 0x140c10, s).lineBetween(line[i].x, line[i].y, e.x, e.y); }
  }, over(pen, f, k, x, y) {
    for (let i = 0; i < 12; i++) {
      const w = ramp(k, i * .018, i * .018 + .5), q = spot(x, y + 4, f.a, f.r * (i + .6) / 12, (i % 2 ? 1 : -1) * f.half * (.25 + .5 * noise(i, f.seed))), h = (20 + 16 * noise(i, f.seed + 2)) * Math.sin(w * Math.PI), d = 6 + 4 * noise(i, f.seed + 3);
      if (h > 2) pen.fillStyle(0x241a1c, 1).fillPoints([{ x: q.x - d - 2, y: q.y + 3 }, { x: q.x + 1, y: q.y - h - 4 }, { x: q.x + d + 2, y: q.y + 3 }], true).fillStyle(f.ink[1], 1).fillPoints([{ x: q.x - d, y: q.y + 1 }, { x: q.x, y: q.y - h }, { x: q.x + d, y: q.y + 1 }], true).fillStyle(f.ink[2], 1).fillPoints([{ x: q.x - d, y: q.y + 1 }, { x: q.x, y: q.y - h }, { x: q.x - d * .2, y: q.y + 1 }], true);
    }
  } },
});
