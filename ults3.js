// 루벤, 멜리사, 네리사의 궁극기. 쓰는 법은 ults.js의 머리말과 같다
Object.assign(ULT, {
  // 자정: 시간이 멈추고 종이 열두 번 울린다
  tollkeeper: {
    start(u) { u.rung = 0; },
    run(u, dt) {
      const p = this.player, { c } = u;
      for (const g of this.within(p.x, p.y, 640)) this.halt(g, Math.min(.3, u.left), c.slow);
      every(u, dt, c.time / c.tolls, () => {
        const last = ++u.rung >= c.tolls;
        if (u.rung > c.tolls) return;
        this.flare('toll', p.x, p.y, { on: p, r: c.radius * (last ? 1.15 : 1), ink: this.tone(GLOW.midnight) });
        for (const g of this.within(p.x, p.y, c.radius * (last ? 1.15 : 1))) { this.ultHit(g, c.rate * (last ? 3 : 1), Math.atan2(g.y - p.y, g.x - p.x), last ? 1.4 : 0); if (this.result) return; }
        this.shake = Math.max(this.shake, last ? 13 : 5);
        sound('bell'); if (last) sound('explode');
      });
    },
    draw(u, over, ground) {
      const p = this.player, r = u.c.radius, s = Math.min(1, u.age * 4, u.left * 4), [deep, mid, light, white] = this.tone(GLOW.midnight), y = p.y - 4;
      this.dim(ground, .42 * s);
      ground.fillStyle(deep, .45 * s).fillCircle(p.x, y, r).lineStyle(DOT * 3, light, s).strokeCircle(p.x, y, r).lineStyle(DOT * 1.4, mid, s).strokeCircle(p.x, y, r - 10);
      for (let i = 0; i < 12; i++) { // 울린 만큼 불이 켜진다
        const a = TAU * i / 12 - Math.PI / 2, q = spot(p.x, y, a, r - 26), on = i < u.rung;
        star(ground, q.x, q.y, on ? 17 : 8, on ? light : mid, 0);
        if (on && i % 3 === 0) this.light(q.x, q.y, 60, light, .6);
      }
      const a = -Math.PI / 2 + TAU * u.rung / 12; // 바늘 둘이 열두 시로 모인다
      for (const [b, d, w] of [[a, .74, 5], [-Math.PI / 2, .5, 8]]) over.fillStyle(light, s).fillPoints([spot(p.x, y, b, 20, w * .5), spot(p.x, y, b, r * d * .8, w), spot(p.x, y, b, r * d), spot(p.x, y, b, r * d * .8, -w), spot(p.x, y, b, 20, -w * .5)], true);
      this.light(p.x, p.y, r * .8, mid, .6 * s);
      over.fillStyle(white, s).fillCircle(p.x, y - 58, 3);
    },
  },
  // 태엽 해방: 바늘 열두 개가 빠르게 돌고 마지막에 터진다
  mainspring: {
    turn(u) { return u.age * 2.2 + u.age * u.age * .55; },
    run(u, dt) {
      const p = this.player, { c } = u;
      every(u, dt, c.every, () => { // 바늘이 촘촘해서 안에 있으면 저마다 조금씩 계속 맞는다
        for (const g of this.within(p.x, p.y, c.radius)) { this.ultHit(g, c.rate, Math.atan2(g.y - p.y, g.x - p.x), .15); if (this.result) return; }
        sound('spin');
      });
    },
    end(u) {
      const p = this.player, { c } = u, r = c.radius * 1.35;
      this.flare('scorch', p.x, p.y, { r, ink: this.tone(GLOW.brass) });
      this.flare('blast', p.x, p.y, { r, ink: this.tone(GLOW.gold) });
      this.flare('toll', p.x, p.y, { r, ink: this.tone(GLOW.brass) });
      this.freeze = .1; this.shake = 16; sound('explode'); sound('bell');
      for (const g of this.within(p.x, p.y, r)) { this.ultHit(g, c.last, Math.atan2(g.y - p.y, g.x - p.x), 1.6); if (this.result) return; }
      if (this.perk('slack')) this.clock.wind = 1;
    },
    draw(u, over, ground) {
      const p = this.player, { c } = u, r = c.radius * Math.min(1, u.age * 5), ink = this.tone(GLOW.brass), a = ULT.mainspring.turn(u), speed = 2.2 + u.age * 1.1;
      ground.fillStyle(ink[0], .3).fillCircle(p.x, p.y - 4, r).lineStyle(DOT * 2.4, ink[1], .9).strokeCircle(p.x, p.y - 4, r);
      for (let i = 0; i < 12; i++) { const q = spot(p.x, p.y - 4, TAU * i / 12 - a * .4, r + 5); ground.fillStyle(ink[1], 1).fillRect(q.x - 6, q.y - 6, 12, 12); } // 톱니
      for (let i = 0; i < c.hands; i++) this.drawHand(p.x, p.y - 4, a + TAU * i / c.hands, r * (i % 2 ? .78 : 1), i % 2 ? 7 : 5.5, Math.min(2, speed * .9), ink, !(i % 2) && this.lite);
      this.light(p.x, p.y, r, ink[1], .7);
    },
  },
  // 장미 미궁: 겹겹의 가시 울타리
  thornqueen: {
    size(u) { return u.c.radius * settle(Math.min(1, u.age / .5)); },
    start(u) { u.x = this.player.x; u.y = this.player.y; sound('bloom'); },
    run(u, dt) {
      const { c } = u, r = ULT.thornqueen.size(u);
      for (const g of this.within(u.x, u.y, r)) {
        this.drag(g, g.big ? c.bigSlow : c.slow, .3);
        const d = Math.hypot(g.x - u.x, g.y - u.y); // 울타리를 넘어 나가지 못한다
        if (!g.big && d > r - g.r && d < r + g.r && u.age > .5) { const k = (r - g.r) / d; g.x = u.x + (g.x - u.x) * k; g.y = u.y + (g.y - u.y) * k; }
      }
      every(u, dt, c.every, () => { for (const g of this.within(u.x, u.y, r)) { this.ultHit(g, c.rate); if (this.result) return; } sound('prune'); });
    },
    end(u) { this.flare('petals', u.x, u.y, { r: u.c.radius, ink: this.tone(GLOW.flora) }); },
    draw(u, over, ground) {
      const r = ULT.thornqueen.size(u), s = Math.min(1, u.left * 3), vine = this.tone(GLOW.vine), rose = this.tone(GLOW.flora);
      ground.fillStyle(0x10200c, .45 * s).fillCircle(u.x, u.y, r);
      [[1, 3], [.7, 2], [.42, 1]].forEach(([k, gaps], j) => { // 틈이 난 울타리 세 겹
        const n = Math.round(30 * k), turn = u.age * (j % 2 ? -.35 : .25);
        let last = null;
        for (let i = 0; i <= n; i++) {
          const w = i / n, q = spot(u.x, u.y, w * TAU + turn, r * k + Math.sin(i * 1.7) * 5), gap = (w * gaps) % 1 > .82;
          if (last && !gap) { ground.lineStyle(DOT * 4, vine[0], s).lineBetween(last.x, last.y, q.x, q.y).lineStyle(DOT * 2, vine[1], s).lineBetween(last.x, last.y, q.x, q.y); const t = spot(q.x, q.y, w * TAU + turn, i % 2 ? 11 : -11); ground.lineStyle(DOT * 1.4, vine[2], s).lineBetween(q.x, q.y, t.x, t.y); }
          if (!gap && i % 4 === 1) { blob(over.fillStyle(rose[0], s), q.x, q.y - 4, 10); blob(over.fillStyle(rose[1], s), q.x, q.y - 5, 7); blob(over.fillStyle(rose[2], s), q.x - 1, q.y - 6, 3); }
          last = gap ? null : q;
        }
      });
      this.light(u.x, u.y, r * 1.1, rose[1], .5 * s);
    },
  },
  // 만개: 커다란 꽃들이 꽃가루 독을 뿜는다
  pollinator: {
    start(u) { const p = this.player, { arena } = CONFIG; u.at = Array.from({ length: u.c.flowers }, (_, i) => { const q = spot(p.x, p.y, TAU * i / u.c.flowers, u.c.ring * (i % 2 ? 1.25 : .85)); return { x: clamp(q.x, 30, arena.width - 30), y: clamp(q.y, 30, arena.height - 30) }; }); },
    run(u, dt) {
      const { c } = u;
      every(u, dt, c.every, () => {
        u.n = (u.n || 0) + 1;
        for (const q of u.at.filter((_, i) => (i + u.n) % 2)) {
          this.flare('puff', q.x, q.y, { r: c.blast, ink: this.tone(GLOW.flora) });
          for (const g of this.within(q.x, q.y, c.blast)) { this.ultHit(g, c.rate, Math.atan2(g.y - q.y, g.x - q.x), .1); if (this.result) return; if (g.hp > 0) this.pollinate(g, 2); }
        }
        sound('puff');
      });
    },
    draw(u, over, ground) {
      const [deep, mid, light, white] = this.tone(GLOW.flora), s = settle(Math.min(1, u.age * 3)) * Math.min(1, u.left * 3);
      u.at.forEach((q, i) => {
        const r = 40 * s * (1 + .08 * Math.sin(u.age * 6 + i));
        ground.fillStyle(0x0c1408, .4).fillEllipse(q.x, q.y + 14, r * 2, r * .8);
        for (const [k, color, turn] of [[1, deep, 0], [.86, mid, .3], [.5, light, 0]]) for (let j = 0; j < 7; j++) { const e = spot(q.x, q.y - 6, TAU * j / 7 + turn + u.age * .4, r * k * .72); blob(over.fillStyle(color, 1), e.x, e.y, r * .36 * k); }
        blob(over.fillStyle(0xffd75a, 1), q.x, q.y - 6, r * .26); blob(over.fillStyle(white, 1), q.x - 2, q.y - 8, r * .09);
        this.light(q.x, q.y, 80, mid, .6 * s);
      });
    },
  },
  // 대홍수: 물이 차올라 소용돌이로 끌어모은다
  tidequeen: {
    size(u) { return u.c.radius * settle(Math.min(1, u.age / .6)); },
    run(u, dt) {
      const p = this.player, { c } = u, r = ULT.tidequeen.size(u);
      for (const g of this.within(p.x, p.y, r)) {
        this.drag(g, g.big ? c.bigSlow : c.slow, .3);
        const d = Math.hypot(g.x - p.x, g.y - p.y), a = Math.atan2(g.y - p.y, g.x - p.x);
        if (!g.big && !g.fixed) { const q = spot(p.x, p.y, a + dt * 1.1, d > 105 ? d - c.force * dt : d + 60 * dt); g.x = q.x; g.y = q.y; } // 몸에 닿기 전까지 끌어온다
      }
      for (const o of this.orbs) if (inside(o, p.x, p.y, r)) o.pull = true;
      every(u, dt, c.every, () => { for (const g of this.within(p.x, p.y, r)) { this.ultHit(g, c.rate); if (this.result) return; this.soak(g, 1); } sound('stream'); });
    },
    end(u) {
      const p = this.player, { c } = u;
      for (let i = 0; i < 6; i++) { const q = spot(p.x, p.y, TAU * i / 6, 150); this.flare('splash', q.x, q.y, { a: TAU * i / 6, r: 78, ink: this.tone(GLOW.water) }); }
      this.freeze = .08; this.shake = 14; sound('tide'); sound('splash');
      for (const g of this.within(p.x, p.y, 240)) { this.ultHit(g, c.last, Math.atan2(g.y - p.y, g.x - p.x), 1.5); if (this.result) return; }
    },
    draw(u, over, ground) {
      const p = this.player, r = ULT.tidequeen.size(u), s = Math.min(1, u.left * 3), [deep, mid, light, white] = this.tone(GLOW.water);
      ground.fillStyle(deep, .5 * s).fillCircle(p.x, p.y, r).fillStyle(mid, .28 * s).fillCircle(p.x, p.y, r * .7).fillStyle(deep, .5 * s).fillCircle(p.x, p.y, r * .28);
      for (let i = 0; i < 5; i++) { // 안으로 감기는 물살
        const line = Array.from({ length: 22 }, (_, j) => { const k = j / 21; return spot(p.x, p.y, TAU * i / 5 + u.age * 2.2 + k * 3.4, r * (1 - k * .82)); });
        ground.lineStyle(DOT * 3, light, .55 * s).strokePoints(line).lineStyle(DOT * 1.2, white, .7 * s).strokePoints(line);
      }
      for (let i = 0; i < 26; i++) { const k = (u.age * .7 + noise(i, 1)) % 1, q = spot(p.x, p.y, i * 2.4 + u.age * 1.6 + k * 2, r * (1 - k * .8)), d = DOT * (i % 3 ? 1 : 2); over.fillStyle(i % 2 ? white : light, s * (1 - k)).fillRect(q.x, q.y - 12 * Math.sin(k * 9), d * 2, d); }
      ground.lineStyle(DOT * 3, white, .8 * s).strokePoints(Array.from({ length: 40 }, (_, i) => spot(p.x, p.y, TAU * i / 40, r + 5 * Math.sin(i * 1.9 + u.age * 8))), true);
      this.light(p.x, p.y, r, mid, .5 * s);
    },
  },
  // 크라켄: 거대한 촉수가 차례로 내려친다
  abyssal: {
    start(u) { const p = this.player; if (!this.nearest(u.c.reach).length) return false; u.arms = Array.from({ length: u.c.arms }, (_, i) => ({ a: TAU * i / u.c.arms, hit: null })); u.n = 0; },
    run(u, dt) {
      const p = this.player, { c } = u;
      for (const m of u.arms) if (m.hit && !m.hit.done && (m.hit.age += dt) >= .2) {
        const { x, y } = m.hit, before = this.kills; m.hit.done = true;
        this.flare('wave', x, y, { r: c.blast, ink: this.tone(GLOW.deep) }); this.flare('splash', x, y, { a: Math.PI / 2, r: c.blast * .8, ink: this.tone(GLOW.water) });
        this.shake = Math.max(this.shake, 9); sound('slam');
        for (const g of this.within(x, y, c.blast)) { this.ultHit(g, c.rate, Math.atan2(g.y - y, g.x - x), .7); if (this.result) return; this.soak(g, 1); }
        this.countSweep(before);
      } else if (m.hit?.done && (m.hit.age += dt) > .7) m.hit = null;
      if (u.left < .35) return;
      every(u, dt, c.every, () => { // 몬스터가 모인 곳을 번갈아 고른다
        const near = this.nearest(c.reach), m = u.arms[u.n++ % c.arms];
        if (!near.length || m.hit) return;
        const big = near.find(g => g.big), g = u.n % 2 && big ? big : near[Math.floor(noise(u.n, 5) * Math.min(near.length, 24))];
        m.hit = { x: g.x, y: g.y, age: 0 };
      });
    },
    draw(u, over, ground) {
      const p = this.player, [deep, mid, light] = this.tone(GLOW.deep), s = Math.min(1, u.age * 3, u.left * 4), r = 104;
      ground.fillStyle(0x04141c, .6 * s).fillCircle(p.x, p.y, r + 46);
      ground.lineStyle(DOT * 2, mid, .8 * s).strokePoints(Array.from({ length: 36 }, (_, i) => spot(p.x, p.y, TAU * i / 36, r + 46 + 4 * Math.sin(i * 2 + u.age * 7))), true);
      for (const m of [...u.arms].sort((a, b) => Math.sin(a.a) - Math.sin(b.a))) {
        const root = spot(p.x, p.y, m.a, r), h = m.hit, k = h ? h.age < .2 ? ramp(h.age, 0, .2) ** 2 : 1 - ramp(h.age, .45, .7) : 0;
        const up = { x: root.x + Math.sin(u.age * 3 + m.a * 2) * 16, y: root.y - 128 * s }, tip = h ? { x: up.x + (h.x - up.x) * k, y: up.y + (h.y - up.y) * k } : up, bend = { x: (root.x + tip.x) / 2 + Math.cos(m.a) * 26, y: Math.min(root.y, tip.y) - 40 * s * (1 - k * .3) };
        const line = Array.from({ length: 13 }, (_, i) => { const t = i / 12, q = 1 - t; return { x: q * q * root.x + 2 * q * t * bend.x + t * t * tip.x, y: q * q * root.y + 2 * q * t * bend.y + t * t * tip.y, w: 15 * (1 - t * .72) * s }; });
        ground.fillStyle(0x02080c, .7 * s).fillEllipse(root.x, root.y + 4, 52, 22);
        for (const [grow, color, dx] of [[1.25, 0x041018, 0], [1, deep, 0], [.6, mid, -3]]) for (const q of line) over.fillStyle(color, 1).fillCircle(q.x + dx, q.y, Math.max(2, q.w * grow));
        line.forEach((q, i) => { if (i % 2 && i < 12) over.fillStyle(light, 1).fillCircle(q.x + q.w * .45, q.y, Math.max(1.6, q.w * .24)); });
      }
      this.light(p.x, p.y, 190, mid, .6 * s);
    },
  },
});
