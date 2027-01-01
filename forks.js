// 줄리, 닉, 엘레노어의 5레벨 갈림길 가운데 시간이 걸리는 효과. 숫자는 config.js의 forks에 있다
// 피해는 모두 원래 스킬의 이름으로 준다(처치 수, 속성, 피해 표가 그대로 맞는다)
// 몬스터에 붙는 값: seared 불의 길에 다시 데일 수 있는 시간, jolts 벼락까지 맞은 번개 수, cutAt 수호 정령에게 다시 베일 수 있는 시간
TRAILS.sleet = ['comet', 6, 'ice'];
TRAILS.fused = ['flame', 17, 'magic'];

const FORKED = {
  readyForks() { // 판을 새로 시작할 때
    this.readyForks3();
    this.pops = [];       // 곧 터질 자리: 연쇄 폭발, 폭발 실드, 벼락
    this.cinders = [];    // 불의 길
    this.clouds = [];     // 번개 구름
    this.fuse = 0;        // 융합탄: 원소탄을 쏜 횟수
    this.orbAs = null;    // 세 원소: 지금 맞고 있는 탄의 속성
    this.parry = [];      // 수호 정령마다 다시 막을 수 있는 시간
  },
  tendForks(dt) {
    if (this.result) { this.tendForks3(dt); this.cinders = []; this.clouds = []; this.pops = []; return; }
    this.popping(dt);
    this.searing(dt);
    this.clouding(dt);
    this.warding();
    this.tendForks3(dt);
  },

  // 잠깐 뒤에 터진다. 몬스터를 훑는 도중에 다른 몬스터가 사라지지 않게 미뤄 둔다
  pop(o) { if (this.pops.length < 24) this.pops.push(o); },
  popping(dt) {
    for (const o of this.pops) o.left -= dt;
    const now = this.pops.filter(o => o.left <= 0);
    if (!now.length) return;
    this.pops = this.pops.filter(o => o.left > 0);
    for (const { x, y, r, k, damage, push, art, after } of now) {
      const before = this.kills;
      art();
      for (const g of this.within(x, y, r)) { if (this.result) return; this.strike(g, damage, Math.atan2(g.y - y, g.x - x), push, k); if (after && g.hp > 0) after(g); }
      this.countSweep(before);
    }
  },

  // 연쇄 폭발: 파이어볼의 폭발로 쓰러진 몬스터가 한 번 더 터진다. 여기서 쓰러진 몬스터는 다시 터지지 않는다
  chainBlast(fallen) {
    const f = this.forks.fireball, r = f.chain * CONFIG.fireball.blast * this.reachRate(), ink = this.tone(GLOW.fire);
    for (const { x, y } of fallen.slice(0, f.most)) this.pop({ x, y, r, k: 'fireball', left: .16, push: .4, damage: this.damage('fireball') * f.share,
      art: () => { this.flare('blast', x, y, { r, ink }); this.burst(x, y - 10, ink[2], 6); sound('explode'); } });
  },

  // 불의 길: 파이어볼이 지나간 자리에 불이 남는다
  layCinder(b) {
    const last = b.laid;
    if (last && Math.hypot(last.x - b.x, last.y - b.y) < 30) return;
    b.laid = { x: b.x, y: b.y };
    this.cinders.push({ x: b.x, y: b.y + 8, r: this.sk('fireball', 'wide') * this.reachRate(), age: 0, left: this.sk('fireball', 'path'), seed: this.cinders.length * 7 % 97 });
    if (this.cinders.length > 60) this.cinders.shift();
  },
  searing(dt) {
    if (!this.cinders.length) return;
    this.cinders = this.cinders.filter(c => { c.age += dt; return (c.left -= dt) > 0; });
    const damage = this.damage('fireball') * this.sk('fireball', 'heat'), before = this.kills;
    for (const g of [...this.goblins]) {
      if (g.z || g.hp <= 0 || (g.seared || 0) > this.time_ || !this.cinders.some(c => Math.hypot(c.x - g.x, c.y - g.y) < c.r + g.r * .6)) continue;
      g.seared = this.time_ + .5;
      this.strike(g, damage, 0, 0, 'fireball');
      if (this.result) return;
    }
    this.countSweep(before);
  },

  // 폭발 실드: 깨지는 순간 주위가 크게 터진다
  wardBlast() {
    const { x, y } = this.player, r = this.sk('ward', 'radius') * this.reachRate(), ink = this.tone(GLOW.guard);
    this.pop({ x, y, r, k: 'ward', left: .01, push: 0, damage: this.damage('ward', this.sk('ward', 'boom')),
      art: () => { this.flare('blast', x, y, { r, ink }); this.flare('scorch', x, y, { r, ink }); sound('explode'); this.shake = Math.max(this.shake, 9); } });
  },

  // 융합탄: 원소탄을 모두 뭉친 큰 탄 하나
  fuseOrbs(a, n) {
    const b = this.launch('orbs', this.player.x, this.player.y, a, 0);
    b.o.setTexture(this.shotSkin('fused'));
    Object.assign(b, { size: 20, fused: this.damage('orbs') * n * this.sk('orbs', 'share') });
  },
  fusedBlast(b) {
    const r = this.sk('orbs', 'blast') * this.reachRate(), before = this.kills, { x, y } = b;
    this.flare('sigil', x, y, { r, ink: this.tone(GLOW.magic) });
    this.flare('blast', x, y, { r, ink: this.tone(this.char.element === 'fire' ? GLOW.fire : GLOW.magic) });
    this.flare('wave', x, y, { r: r * 1.15, ink: this.tone(GLOW.electric) });
    this.shake = Math.max(this.shake, CONFIG.feel.shake * 1.4);
    sound('explode');
    for (const g of this.within(x, y, r)) { this.strike(g, b.fused, Math.atan2(g.y - y, g.x - x), .9, 'orbs'); if (this.result) return; }
    this.countSweep(before);
  },

  // 벼락: 인챈트의 번개를 every번 맞은 몬스터에게 떨어진다
  jolt(g) {
    const every = this.sk('shock', 'every');
    if (!every || (g.jolts = (g.jolts || 0) + 1) < every) return;
    g.jolts = 0;
    const { x, y } = g, r = this.sk('shock', 'blast') * this.reachRate(), ink = this.tone(GLOW.electric);
    this.pop({ x, y, r, k: 'shock', left: .12, push: 0, damage: this.damage('shock') * this.sk('shock', 'smite'), art: () => {
      for (const s of [-16, 0, 16]) this.flare('thunder', x, y, { ink, points: [{ x: x + s * 3, y: y - 330 }, { x: x + s, y: y - 10 }] });
      this.flare('pillar', x, y, { r: 26, tall: 330, ink });
      this.flare('wave', x, y, { r, ink });
      this.shake = Math.max(this.shake, 6);
      sound('electric');
    } });
  },

  // 번개 구름: 번개가 마지막에 닿은 자리에 남는다
  gatherCloud(x, y) {
    if (this.clouds.length > 2) this.clouds.shift();
    this.clouds.push({ x, y, age: 0, left: this.sk('electric', 'cloud'), tick: .4 });
  },
  clouding(dt) {
    if (!this.clouds.length) return;
    this.clouds = this.clouds.filter(c => { c.age += dt; return (c.left -= dt) > 0; });
    const f = this.forks.electric, r = f.radius * this.reachRate(), ink = this.tone(GLOW.electric);
    for (const c of this.clouds) {
      if ((c.tick -= dt) > 0) continue;
      c.tick += .5;
      const hit = this.within(c.x, c.y, r).sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y)).slice(0, f.bolts), before = this.kills;
      for (const g of hit) {
        this.flare('thunder', c.x, c.y, { ink, points: [{ x: c.x + (g.x - c.x) * .3, y: c.y - 96 }, { x: g.x, y: g.y - 10 }] });
        this.strike(g, this.damage('electric') * f.share, 0, 0, 'electric');
        if (this.result) return;
      }
      if (hit.length) sound('electric');
      this.countSweep(before);
    }
  },

  // 바람길: 화살이 지나는 길 쪽으로 몬스터를 끌어당긴다. 화살 하나에 한 번씩
  windPull(b) {
    const wide = this.sk('power', 'draft') * this.reachRate(), cos = Math.cos(b.a), sin = Math.sin(b.a);
    b.drawn ||= new Set();
    for (const g of this.goblins) {
      if (g.big || g.z || g.hp <= 0 || g.state === 'down' || b.drawn.has(g)) continue;
      const dx = g.x - b.x, dy = g.y - b.y, along = dx * cos + dy * sin, off = dy * cos - dx * sin;
      if (along > 95 || along < -40 || Math.abs(off) > wide + g.r) continue;
      b.drawn.add(g);
      const v = -off * 8;
      g.stun = Math.max(g.stun, .3); g.vx = -sin * v; g.vy = cos * v;
    }
  },

  // 수호 정령: 닿은 몬스터를 베고 날아오는 공격을 막는다
  warding() {
    const f = this.forks.spirit;
    if (!f?.shield || !this.stats.spirit) return;
    const ink = this.tone(GLOW.wind), damage = this.damage('spirit') * f.share, before = this.kills;
    this.spirits().forEach((s, i) => {
      for (const g of this.within(s.x, s.y, 16)) {
        if (this.result) return;
        if ((g.cutAt || 0) > this.time_) continue;
        g.cutAt = this.time_ + .6;
        this.flare('slice', g.x, g.y - 10, { r: 26, ink });
        this.strike(g, damage, Math.atan2(g.y - this.player.y, g.x - this.player.x), .25, 'spirit');
      }
      if ((this.parry[i] || 0) > this.time_) return;
      const at = this.shots.findIndex(q => Math.hypot(q.x - s.x, q.y - s.y) < q.size + 26);
      if (at < 0) return;
      const [q] = this.shots.splice(at, 1);
      q.o.destroy();
      this.parry[i] = this.time_ + f.rest;
      this.flare('shatter', q.x, q.y, { r: 16, ink });
      this.flare('hit', q.x, q.y - 10, { ink, big: true });
      sound('block');
    });
    this.countSweep(before);
  },

  // 따라가는 비: 구름이 몬스터가 모인 쪽으로 천천히 움직이며 beat초마다 쏟아진다
  rainOn(m, dt) {
    m.age += dt; m.all -= dt;
    const near = this.goblins.filter(g => !g.z && g.hp > 0).map(g => [Math.hypot(g.x - m.x, g.y - m.y), g]).filter(([d]) => d < 330).sort((a, b) => a[0] - b[0]).slice(0, 8);
    if (near.length) {
      const x = near.reduce((n, [, g]) => n + g.x, 0) / near.length, y = near.reduce((n, [, g]) => n + g.y, 0) / near.length, d = Math.hypot(x - m.x, y - m.y);
      const step = Math.min(d, 150 * dt);
      if (d > 1) { m.x += (x - m.x) / d * step; m.y += (y - m.y) / d * step; }
    }
    if ((m.tick -= dt) <= 0) {
      m.tick += m.beat;
      const before = this.kills;
      for (const g of this.within(m.x, m.y, m.r)) { if (this.result) break; this.strike(g, this.damage('rain') * m.rate, 0, 0, 'rain'); }
      this.countSweep(before);
      sound('rain');
      this.flare('arrows', m.x, m.y, { r: m.r });
    }
    return m.all > 0;
  },
  // 못 박기: 발이 묶인다. 엘리트와 보스는 느려진다
  nail(g) {
    const f = this.forks.rain;
    if (!f?.pin || g.hp <= 0) return;
    if (g.big) this.drag(g, f.slow, f.pinBig); else if (g.state !== 'down') { g.stun = Math.max(g.stun, f.pin); g.vx = g.vy = 0; }
    g.nailed = this.time_ + (g.big ? f.pinBig : f.pin);
  },

  // 그리기. 웅덩이와 같은 층(floor)은 떨어진 물건보다 아래라 경험치가 가려지지 않는다
  drawForks() {
    this.drawSoft(); // 군터 (forks2.js)
    this.drawForks3(); // 나머지 (forks3.js)
    const t = this.time_, floor = this.floor, pen = this.arc, fire = this.tone(GLOW.fire), bolt = this.tone(GLOW.electric), wind = this.tone(GLOW.wind);
    for (const c of this.cinders) {
      const s = Math.min(1, c.age * 6, c.left * 2), beat = Math.floor(t * 10) + c.seed;
      floor.fillStyle(0x140c10, .4 * s).fillEllipse(c.x, c.y, c.r * 2 * s, c.r * 1.3 * s).fillStyle(fire[0], .55 * s).fillEllipse(c.x, c.y, c.r * 1.7 * s, c.r * s);
      for (let i = 0; i < 4; i++) {
        const x = c.x + (noise(i, c.seed) - .5) * c.r * 1.5, y = c.y + (noise(i, c.seed + 3) - .5) * c.r * .7, h = (12 + 14 * noise(i, beat)) * s, w = 6 * s;
        if (h > 3) [[1, 1], [.62, 2], [.3, 3]].forEach(([q, ink]) => floor.fillStyle(fire[ink], 1).fillTriangle(x - w * q, y + 3, x + w * q, y + 3, x + (noise(i, beat + 1) - .5) * 6, y - h * q));
      }
      if (c.seed % 3 === 0) this.light(c.x, c.y, 54, fire[1], .4 * s);
    }
    if (this.clouds.length) {
      const r = this.sk('electric', 'radius') * this.reachRate();
      for (const c of this.clouds) {
        const s = Math.min(1, c.age * 5, c.left * 3), y = c.y - 104 + Math.sin(t * 3) * 3;
        floor.lineStyle(DOT * 1.4, bolt[1], .55 * s).strokeEllipse(c.x, c.y + 8, r * 2, r * 1.5).fillStyle(bolt[0], .14 * s).fillEllipse(c.x, c.y + 8, r * 2, r * 1.5);
        for (const [up, color] of [[0, 0x2c3350], [-5, 0x4c5880], [-11, 0x8290bc]]) for (const [x, q, w] of [[-34, 6, 17], [-14, -3, 23], [12, -5, 25], [35, 5, 17]])
          pen.fillStyle(color, .92 * s).fillEllipse(c.x + x * s, y + q + up, w * 2 * s * (1 + up / 30), w * 1.35 * s * (1 + up / 30));
        this.light(c.x, c.y, r, bolt[1], .5 * s);
      }
    }
    for (const g of this.goblins) if (g.jolts && this.sk('shock', 'every')) // 벼락까지 남은 수
      for (let i = 0; i < g.jolts; i++) pen.fillStyle(bolt[2], 1).fillRect(g.x - 9 + i * 10, g.y - g.r * 2 - 22, DOT * 1.6, DOT * 1.6);
    for (const g of this.goblins) if (g.nailed > t) for (const s of [-1, 1]) { // 발에 박힌 화살
      const x = g.x + s * g.r * .7, y = g.y + g.r * .9;
      pen.fillStyle(0xb98a4e, 1).fillRect(x, y - 20, DOT, 20).fillStyle(0xa8f0cc, 1).fillRect(x - DOT, y - 24, DOT * 3, DOT * 2);
    }
    if (this.sk('spirit', 'shield')) this.spirits().forEach((q, i) => {
      const ready = (this.parry[i] || 0) <= t, a = t * 9 + i;
      for (const turn of [0, Math.PI]) pen.lineStyle(DOT * (ready ? 1.8 : 1), wind[ready ? 2 : 1], ready ? .95 : .5).strokePoints(Array.from({ length: 6 }, (_, j) => ({ x: q.x + Math.cos(a + turn + j * .28) * 20, y: q.y - 8 + Math.sin(a + turn + j * .28) * 20 })));
    });
    for (const m of this.rains) if (m.all) {
      const s = Math.min(1, m.age * 5, m.all * 3);
      this.ground.fillStyle(0x6fd0a0, .14 * s).fillCircle(m.x, m.y, m.r).lineStyle(DOT * 1.4, 0xa8f0cc, .7 * s).strokeCircle(m.x, m.y, m.r);
      for (let i = 0; i < 16; i++) {
        const k = (m.age * 2.4 + noise(i, 3)) % 1, n = Math.floor(m.age * 2.4 + noise(i, 3)), a = noise(i, n) * TAU, d = m.r * Math.sqrt(noise(i, n + 9)), x = m.x + Math.cos(a) * d, y = m.y + Math.sin(a) * d - (1 - k) * 230;
        pen.fillStyle(0xb98a4e, s).fillRect(x, y - 32, DOT, 26).fillStyle(0xffffff, s).fillRect(x - DOT, y - 8, DOT * 3, DOT * 2);
      }
    }
  },
};
