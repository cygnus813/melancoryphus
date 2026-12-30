// 궁극기. 숫자는 config.js의 ultimates에 있고, 여기에는 직업마다 하는 일과 그림이 있다
//
// 새 직업에 더하는 법: config.js의 ultimates에 숫자를, 아래 ULT에 같은 이름으로 하는 일을 적는다
//   start(u): 쓰는 순간. false를 돌려주면 쓰지 않고 게이지도 그대로다   run(u, dt): 이어지는 동안 매 프레임
//   end(u): 끝나는 순간   draw(u, 위쪽 펜, 바닥 펜): 이어지는 동안의 그림
// u.c는 config의 숫자, u.age는 지난 시간, u.left는 남은 시간. this는 Arena
// 때릴 때는 this.ultHit(몬스터, 배율, 방향, 밀기), 고를 때는 this.within(x, y, r)
// 이미 있는 숫자로 되는 효과: haste, speed, block(모두 막기), guard(원 안에서 피해 줄이기), dash(대시 쿨타임), giant와 dolls(소환체), extend(처치하면 연장)
for (const job in CONFIG.ultimates) CONFIG['ult-' + job] = CONFIG.ultimates[job]; // 스킬처럼 피해를 셈한다

const every = (u, dt, gap, act) => { u.beat = (u.beat ?? 0) - dt; while (u.beat <= 0) { u.beat += gap; act(); } };
const inside = (o, x, y, r) => Math.hypot(o.x - x, o.y - y) < r;

const ULT = {
  // 천지 가르기: 화면 끝까지 날아가는 검기
  swordsman: {
    start(u) {
      const a = this.bestLine(u.c.half);
      if (a === null) return false;
      Object.assign(u, { a, hit: new Set() });
      this.flare('gather', this.player.x, this.player.y, { on: this.player, r: 60, ink: this.tone(GLOW.gold) });
    },
    run(u) {
      const p = this.player, { c } = u;
      p.aim = u.a;
      if (u.age < c.windup) return;
      if (!u.from) {
        u.from = { x: p.x, y: p.y };
        this.swing = { k: 'slash', age: 0, side: 1 };
        this.flare('slash', p.x, p.y, { on: p, a: u.a, r: 150, half: 1.5, side: 1, ink: this.tone(GLOW.gold) });
        this.freeze = .08; this.shake = 14; sound('explode');
      }
      const far = (u.age - c.windup) * c.speed, cos = Math.cos(u.a), sin = Math.sin(u.a);
      for (const g of [...this.goblins]) {
        const dx = g.x - u.from.x, dy = g.y - u.from.y, d = dx * cos + dy * sin;
        if (g.z || u.hit.has(g) || d < -40 || d > far || Math.abs(dy * cos - dx * sin) > c.half + g.r) continue;
        u.hit.add(g);
        this.ultHit(g, c.rate, u.a, 1.6);
        if (this.result) return;
      }
    },
    draw(u, over, ground) {
      if (!u.from) return;
      const { c, from, a } = u, far = (u.age - c.windup) * c.speed, [deep, mid, light, white] = this.tone(GLOW.gold), at = (d, w) => spot(from.x, from.y, a, d, w), back = Math.max(0, far - 520);
      ground.fillStyle(0x140c10, .5).fillPoints([at(back, 0), at(far, 13), at(far, -13)], true).fillStyle(light, .8).fillPoints([at(back + 120, 0), at(far, 5), at(far, -5)], true); // 갈라진 땅
      const q = at(far - c.half * .9, 0);
      for (const [r0, color] of [[.45, deep], [.6, mid], [.76, light], [.9, white]]) band(over, q.x, q.y - 6, c.half * 1.25, a - 1.35, a + 1.35, 22, color, 1, w => c.half * 1.25 * (1 - (1 - r0) * Math.sin(w * Math.PI)));
      this.light(q.x, q.y, 170, mid, .8);
    },
  },
  // 사냥의 시간: 빨라지고, 처치할수록 길어진다
  hunter: {
    draw(u, over, ground) {
      const p = this.player, ink = this.tone(GLOW.leaf);
      this.light(p.x, p.y, 130, ink[1], .6);
      for (let i = 0; i < 3; i++) { const k = (u.age * 1.6 + i / 3) % 1; ground.lineStyle(DOT * 1.6, ink[2], 1 - k).strokeEllipse(p.x, p.y + 16, 40 + 90 * k, 17 + 40 * k); }
      for (let i = 0; i < 9; i++) { const k = (u.age * 2.2 + noise(i, 3)) % 1, x = p.x + (noise(i, 1) - .5) * 60; over.fillStyle(ink[i % 2 ? 2 : 1], 1 - k).fillRect(x, p.y + 16 - 74 * k, DOT, DOT * 5); }
    },
  },
  // 운석 낙하: 모인 곳에 떨어지고 불바다가 남는다
  pyro: {
    start(u) { return this.crowdAt(u, u.c.reach, u.c.blast); },
    run(u, dt) {
      const { c, x, y } = u;
      if (u.age < c.delay) return;
      if (!u.landed) {
        u.landed = true;
        for (const g of this.within(x, y, c.blast)) if (!this.result) this.ultHit(g, c.rate, Math.atan2(g.y - y, g.x - x), 2);
        this.flare('scorch', x, y, { r: c.blast * 1.4, ink: this.tone(GLOW.fire) });
        this.flare('blast', x, y, { r: c.blast, ink: this.tone(GLOW.fire) });
        this.flare('wave', x, y, { r: c.blast * 1.35, ink: this.tone(GLOW.fire) });
        this.burst(x, y - 10, 0xffb83d, 40);
        this.freeze = .08; this.shake = 16; sound('explode'); sound('slam');
      }
      every(u, dt, .5, () => { for (const g of this.within(x, y, c.blast * .85)) this.ignite(g, u.id, this.damage(u.id, c.burnRate) * (g.big ? c.big : 1), 1.2); });
    },
    draw(u, over, ground) {
      const { c, x, y } = u, k = Math.min(1, u.age / c.delay), [deep, mid, light, white] = this.tone(GLOW.fire);
      if (k < 1) {
        const mx = x - 300 * (1 - k), my = y - 620 * (1 - k), beat = Math.floor(u.age * 24);
        ground.fillStyle(0x140c10, .45 * k).fillCircle(x, y, c.blast * .8 * k).lineStyle(DOT * 2, light, .9).strokeCircle(x, y, c.blast);
        for (let i = 9; i > 0; i--) blob(over.fillStyle([light, mid, deep][Math.floor((i - 1) / 3)], 1), mx - 17 * i + (noise(i, beat) - .5) * 14, my - 35 * i, 42 - i * 3.6);
        over.fillStyle(0x3a1c1a, 1).fillCircle(mx, my, 40).fillStyle(deep, 1).fillCircle(mx + 5, my + 8, 31).fillStyle(mid, 1).fillCircle(mx + 8, my + 13, 22).fillStyle(white, 1).fillCircle(mx + 10, my + 18, 11);
        return this.light(mx, my, 200, mid, .8);
      }
      const r = c.blast * .85, s = Math.min(1, u.left * 2), beat = Math.floor(u.age * 10);
      ground.fillStyle(0x240a08, .55 * s).fillCircle(x, y, r).fillStyle(deep, .3 * s).fillCircle(x, y, r * .8);
      for (let i = 0; i < 26; i++) { // 바닥의 불길
        const q = spot(x, y, i * 2.4, r * Math.sqrt((i + .5) / 26)), h = (16 + 22 * noise(i, beat)) * s, w = 8 + 4 * noise(i, 2);
        for (const [m, color] of [[1, mid], [.55, light]]) ground.fillStyle(color, .9).fillPoints([{ x: q.x - w * m, y: q.y }, { x: q.x + (noise(i, beat + 1) - .5) * 8, y: q.y - h * m }, { x: q.x + w * m, y: q.y }], true);
      }
      this.light(x, y, r * 1.4, mid, .6 * s);
    },
  },
  // 원소 폭주: 빙글빙글 돌며 원소탄을 쏟아낸다
  elementalist: {
    run(u, dt) {
      const p = this.player, { c } = u;
      p.cast = .25;
      every(u, dt, c.every, () => {
        u.turn = (u.turn || 0) + .37;
        for (let i = 0; i < c.arms; i++) Object.assign(this.launch('orbs', p.x, p.y, u.turn + TAU * i / c.arms, 1), { damage: this.damage(u.id), from: u.id });
        sound('orbs');
      });
    },
    draw(u, over, ground) {
      const p = this.player, inks = [GLOW.fire, GLOW.ice, GLOW.electric, GLOW.wind];
      ground.lineStyle(DOT * 1.6, this.tone(GLOW.magic)[2], .9).strokeCircle(p.x, p.y + 6, 62).strokeCircle(p.x, p.y + 6, 50);
      inks.forEach((ink, i) => { const q = spot(p.x, p.y - 8, u.age * 5 + TAU * i / 4, 46); blob(over.fillStyle(ink[1], 1), q.x, q.y, 11); blob(over.fillStyle(ink[2], 1), q.x, q.y, 6); });
      this.light(p.x, p.y, 150, this.tone(GLOW.magic)[1], .8);
    },
  },
  // 성역: 그 자리에 빛의 원. 안에 있으면 회복하고 피해가 줄어든다
  paladin: {
    start(u) { u.x = this.player.x; u.y = this.player.y; u.sum = 0; },
    run(u, dt) {
      const p = this.player, { c, x, y } = u;
      if (inside(p, x, y, c.radius)) { u.sum += p.maxHp * c.heal * dt; const n = Math.floor(u.sum); u.sum -= n; this.mend(n); }
      every(u, dt, 1, () => {
        this.flare('wave', x, y, { r: c.radius, ink: this.tone(GLOW.holy) });
        for (const g of this.within(x, y, c.radius)) if (!this.result) this.ultHit(g, c.rate, Math.atan2(g.y - y, g.x - x), 1);
      });
    },
    draw(u, over, ground) {
      const { c, x, y } = u, r = c.radius * settle(ramp(u.age, 0, .3)), s = Math.min(1, u.left * 2), [deep, mid, light, white] = this.tone(GLOW.holy);
      ground.fillStyle(mid, .16 * s).fillCircle(x, y, r).lineStyle(DOT * 2.4, light, s).strokeCircle(x, y, r).lineStyle(DOT * 1.4, mid, s).strokeCircle(x, y, r * .86);
      ground.fillStyle(light, .4 * s).fillRect(x - 9, y - r * .6, 18, r * 1.2).fillRect(x - r * .42, y - r * .26, r * .84, 18); // 십자
      for (let i = 0; i < 16; i++) { const q = spot(x, y, TAU * i / 16 + u.age * .3, r), h = (34 + 26 * noise(i, Math.floor(u.age * 6))) * s; over.fillStyle(mid, .35).fillRect(q.x - 6, q.y - h, 12, h).fillStyle(white, .6).fillRect(q.x - DOT / 2, q.y - h * .8, DOT, h * .8); }
      this.light(x, y, r * 1.3, mid, .8 * s);
    },
  },
  // 철벽 반격: 모두 막고, 막은 만큼 센 충격파로 돌려준다
  guardian: {
    start(u) { u.blocks = 0; },
    end(u) {
      const p = this.player, { c } = u;
      for (const g of this.within(p.x, p.y, c.radius)) if (!this.result) this.ultHit(g, c.rate + c.more * Math.min(u.blocks, c.most), Math.atan2(g.y - p.y, g.x - p.x), 2.6);
      this.flare('wave', p.x, p.y, { r: c.radius, ink: this.tone(GLOW.guard) });
      this.flare('thorns', p.x, p.y, { r: c.radius * .85, ink: this.tone(GLOW.guard) });
      this.flare('shatter', p.x, p.y, { r: 60, ink: this.tone(GLOW.guard) });
      p.hurt = Math.max(p.hurt, .3);
      this.freeze = .08; this.shake = 16; sound('slam'); sound('block');
    },
    draw(u, over, ground) {
      const p = this.player, [deep, mid, light, white] = this.tone(GLOW.guard), power = Math.min(1, u.blocks / u.c.most), last = u.left < .8 && Math.sin(u.age * 40) > 0;
      ground.lineStyle(DOT * 1.6, light, .35 + .4 * power).strokeCircle(p.x, p.y, u.c.radius);
      for (let i = 0; i < 4; i++) { const a = u.age * 2.6 + TAU * i / 4; for (const [r0, color] of [[.6, deep], [.72, mid], [.84, light], [.94, white]]) band(over, p.x, p.y - 8, 50 + 10 * power, a - .55, a + .55, 8, last ? white : color, 1, () => (50 + 10 * power) * r0); }
      this.light(p.x, p.y, 110 + 80 * power, mid, .6 + .4 * power);
    },
  },
  // 질풍 난무: 몬스터 사이를 옮겨 다니며 벤다. 끝나면 제자리로 돌아온다
  gale: {
    start(u) {
      const p = this.player;
      if (!this.nearest(u.c.reach).length) return false;
      this.lens = u.home = { x: p.x, y: p.y };
      Object.assign(u, { still: true, seen: new Set(), n: 0 });
    },
    run(u, dt) {
      const p = this.player, { c, home } = u;
      every(u, dt, c.every, () => {
        if (this.result || u.n >= c.cuts) return;
        const near = this.nearest(Infinity).filter(g => inside(g, home.x, home.y, c.reach + g.r)), fresh = near.filter(g => !u.seen.has(g)), g = pickOne((fresh.length ? fresh : near).slice(0, 12));
        u.n++;
        if (!g) return;
        u.seen.add(g);
        const from = { x: p.x, y: p.y }, a = Math.atan2(g.y - p.y, g.x - p.x);
        p.x = clamp(g.x + Math.cos(a) * (g.r + 24), PLAYER_R, CONFIG.arena.width - PLAYER_R);
        p.y = clamp(g.y + Math.sin(a) * (g.r + 24), PLAYER_R, CONFIG.arena.height - PLAYER_R);
        p.aim = a + Math.PI; p.flip = Math.cos(a) > 0;
        this.swing = { k: 'slash', age: 0, side: u.n % 2 ? 1 : -1 };
        this.flare('dashcut', 0, 0, { from, to: { x: p.x, y: p.y }, ink: this.tone(GLOW.gale) });
        this.flare('slice', g.x, g.y - 8, { r: c.radius, ink: this.tone(GLOW.gale) });
        for (const o of this.within(g.x, g.y, c.radius)) if (!this.result) this.ultHit(o, c.rate, a, .5);
        this.shake = 6; sound('slash');
      });
    },
    end(u) {
      const p = this.player;
      Object.assign(p, u.home);
      p.hurt = Math.max(p.hurt, .35);
      this.lens = null;
      this.flare('wave', p.x, p.y, { r: 90, ink: this.tone(GLOW.gale) });
    },
  },
  // 뇌전 질주: 대시를 연달아 쓰고 지나간 자리에 번개가 남는다
  volt: {
    start(u) { u.path = []; this.activeIn = 0; },
    run(u, dt) {
      const p = this.player, { c } = u, last = u.path[u.path.length - 1];
      for (const q of u.path) q.left -= dt;
      u.path = u.path.filter(q => q.left > 0);
      if (!last || !inside(p, last.x, last.y, 30)) u.path.push({ x: p.x, y: p.y, left: c.linger });
      every(u, dt, c.every, () => {
        let any = false;
        for (const g of [...this.goblins]) if (!g.z && !this.result && u.path.some(q => inside(g, q.x, q.y, c.radius + g.r))) { any = true; this.ultHit(g, c.rate); }
        if (any) sound('electric');
      });
    },
    draw(u, over, ground) {
      const p = this.player, [deep, mid, light, white] = this.tone(GLOW.electric), line = [...u.path, { x: p.x, y: p.y }], beat = Math.floor(u.age * 18);
      if (line.length > 1) {
        ground.lineStyle(DOT * 12, deep, .35).strokePoints(line);
        const z = zigzag(line, 13, beat, 3);
        ground.lineStyle(DOT * 3.4, mid, 1).strokePoints(z).lineStyle(DOT * 1.6, light, 1).strokePoints(z).lineStyle(DOT * 1.2, white, 1).strokePoints(zigzag(line, 20, beat + 5, 3));
      }
      for (let i = 0; i < u.path.length; i += 3) this.light(u.path[i].x, u.path[i].y, 60, mid, .5);
      const q = [0, 1, 2, 3].map(i => spot(p.x, p.y - 10, beat + i * 1.7, 14 + 14 * noise(i, beat)));
      over.lineStyle(DOT * 1.4, light, 1).strokePoints(q);
    },
  },
  // 정령왕 소환: 회오리가 몬스터를 끌어모은다
  spiritist: {
    start(u) { return this.crowdAt(u, u.c.reach, u.c.pull); },
    run(u, dt) {
      const { c } = u, prey = this.goblins.filter(g => !g.z).sort((a, b) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y)).find(g => !inside(g, u.x, u.y, 45));
      if (prey) { const a = Math.atan2(prey.y - u.y, prey.x - u.x); u.x += Math.cos(a) * c.speed * dt; u.y += Math.sin(a) * c.speed * dt; }
      for (const g of this.within(u.x, u.y, c.pull)) if (!g.big) {
        const dx = u.x - g.x, dy = u.y - g.y, d = Math.hypot(dx, dy) || 1, v = Math.min(d, c.force * dt);
        g.x += (dx / d - dy / d * .5) * v; g.y += (dy / d + dx / d * .5) * v; // 돌면서 끌려온다
        g.stun = Math.max(g.stun, .1);
      }
      every(u, dt, .5, () => { sound('spirit'); for (const g of this.within(u.x, u.y, c.radius)) if (!this.result) this.ultHit(g, c.rate); });
    },
    draw(u, over, ground) {
      const { x, y, age } = u, s = settle(ramp(age, 0, .5)) * Math.min(1, u.left * 2), [deep, mid, light, white] = this.tone(GLOW.wind);
      for (let i = 0; i < 3; i++) { const k = 1 - (age * .9 + i / 3) % 1; ground.lineStyle(DOT * 1.4, light, (1 - k) * s).strokeEllipse(x, y, u.c.pull * 2 * k, u.c.pull * 1.5 * k); }
      for (let i = 0; i < 9; i++) { // 위로 갈수록 넓은 회오리
        const w = (34 + i * 15) * s, cy = y + 14 - i * 17 * s, cx = x + Math.sin(age * 5 + i * .7) * (3 + i * 1.4);
        over.lineStyle(DOT * 4, i % 2 ? deep : mid, .55).strokeEllipse(cx, cy, w, w * .34);
        const a = age * 11 + i * 1.3, q = { x: cx + Math.cos(a) * w / 2, y: cy + Math.sin(a) * w * .17 };
        over.fillStyle(light, 1).fillRect(q.x - 8, q.y - DOT, 16, DOT * 2).fillStyle(white, 1).fillRect(cx - (q.x - cx) - 5, cy - (q.y - cy) - DOT / 2, 10, DOT);
      }
      const top = y + 14 - 8.6 * 17 * s, cx = x + Math.sin(age * 5 + 5.6) * 14; // 정령왕의 눈
      over.fillStyle(white, s).fillPoints([{ x: cx - 27, y: top - 8 }, { x: cx - 8, y: top }, { x: cx - 22, y: top + 6 }], true).fillPoints([{ x: cx + 27, y: top - 8 }, { x: cx + 8, y: top }, { x: cx + 22, y: top + 6 }], true);
      this.light(x, y, 190, mid, .7 * s);
    },
  },
  // 별을 꿰는 화살: 체력이 가장 많은 몬스터에게 한 발
  marksman: {
    start(u) {
      u.target = this.toughest(u.c.reach);
      if (!u.target) return false;
      u.held = 0;
    },
    run(u, dt) {
      const p = this.player, { c } = u;
      if (u.shot) return;
      if (!this.goblins.includes(u.target)) u.target = this.toughest(c.reach) || u.target;
      const g = u.target;
      u.a = p.aim = Math.atan2(g.y - p.y, g.x - p.x);
      p.cast = .25;
      if (g.z && u.held < 2 && u.age > c.windup - .1) { u.held += dt; u.age -= dt; u.left += dt; return; } // 뛰어오른 보스는 내려올 때까지 겨눈다
      if (u.age < c.windup) return;
      u.shot = { x: p.x, y: p.y, at: u.age };
      const cos = Math.cos(u.a), sin = Math.sin(u.a);
      for (const o of [...this.goblins]) {
        const dx = o.x - p.x, dy = o.y - p.y;
        if (o.z || this.result || dx * cos + dy * sin < 0 || Math.abs(dy * cos - dx * sin) > c.half + o.r) continue;
        this.ultHit(o, o === g ? c.rate : c.side, u.a, 2);
      }
      this.flare('shatter', g.x, g.y, { r: 46, ink: this.tone(GLOW.gold) });
      this.flare('wave', g.x, g.y, { r: 110, ink: this.tone(GLOW.gold) });
      this.freeze = .1; this.shake = 15; sound('power'); sound('explode');
    },
    draw(u, over, ground) {
      const p = this.player, [deep, mid, light, white] = this.tone(GLOW.gold);
      if (!u.shot) {
        const g = u.target, k = Math.min(1, u.age / u.c.windup), r = 74 - 40 * k;
        ground.lineStyle(DOT * 1.2 + DOT * k, light, .35 + .5 * k).lineBetween(p.x, p.y - 6, g.x, g.y - 6);
        over.lineStyle(DOT * 1.8, light, 1).strokeCircle(g.x, g.y - 8, r);
        for (let i = 0; i < 4; i++) { const q = spot(g.x, g.y - 8, u.age * 2 + TAU * i / 4, r); star(over, q.x, q.y, 13, white, u.age * 2, 1); }
        const q = spot(p.x, p.y - 6, u.a || 0, 34);
        star(over, q.x, q.y, 10 + 24 * k, white, u.age * 5, 1);
        return this.light(p.x, p.y, 60 + 90 * k, mid, .8);
      }
      const k = ramp(u.age, u.shot.at, u.shot.at + .4), at = (d, w) => spot(u.shot.x, u.shot.y - 6, u.a, d, w), far = 1100;
      for (const [w, color] of [[30, deep], [21, mid], [12, light], [5, white]]) { const h = w * (1 - k) ** 1.5; if (h > .5) over.fillStyle(color, 1).fillPoints([at(20 + 300 * k, 0), at(120 + 300 * k, h), at(far, h * .7), at(far, -h * .7), at(120 + 300 * k, -h)], true); }
      for (let i = 0; i < 14; i++) { const q = at(80 + i * 62, (noise(i, 2) - .5) * 60 * (.4 + k)); star(over, q.x, q.y, 14 * (1 - k) * (.5 + noise(i, 5)), i % 2 ? white : light, i, 1); }
    },
  },
  // 사형 선고: 표식을 남기고 잠시 뒤 거둔다
  reaper: {
    start() { return !!this.within(this.player.x, this.player.y, 560).length; },
    end(u) {
      const p = this.player, { c } = u;
      sound('reap'); sound('nova');
      this.within(p.x, p.y, c.reach).forEach((g, i) => {
        if (this.result) return;
        if (g.big) this.strike(g, Math.max(this.damage(u.id, c.rate) * c.big, Math.min((g.maxHp - g.hp) * c.lost, this.damage(u.id, c.cap))), 0, 0, u.id);
        else if (g.hp < g.maxHp * c.below) this.strike(g, g.hp + 1, 0, 0, u.id);
        else this.ultHit(g, c.rate);
        if (i < 22) this.flare('slice', g.x, g.y - 10, { r: g.big ? 90 : 46, ink: this.tone(GLOW.blood) });
      });
      this.freeze = .12; this.shake = 14;
    },
    draw(u, over, ground) {
      this.dim(ground, .5 * Math.min(1, u.age * 4));
      const k = u.age / u.c.time, p = this.player;
      for (const g of this.within(p.x, p.y, u.c.reach)) { // 머리 위에서 내려오는 낫
        const r = g.big ? 30 : 18, y = g.y - g.r * 2 - r * 1.1 + 8 * k, doomed = !g.big && g.hp < g.maxHp * u.c.below, grip = g.x + r * .7;
        over.fillStyle(0x150f1a, 1).fillRect(grip - DOT, y - r * .5, DOT * 2.4, r * 1.7).fillStyle(doomed ? 0xffffff : 0xb98a9c, 1).fillRect(grip - DOT / 2, y - r * .4, DOT * 1.4, r * 1.5);
        band(over, g.x + r * .1, y + r * .55, r * 1.15, -2.95, -.75, 9, 0x150f1a, 1, w => r * (1.02 - .62 * w));
        band(over, g.x + r * .1, y + r * .55, r * 1.05, -2.85, -.75, 9, doomed ? 0xf58a9c : 0xa82644, 1, w => r * (1 - .42 * w));
      }
      this.light(p.x, p.y, 120, this.tone(GLOW.blood)[1], .7);
    },
  },
  // 피의 밤: 주위의 체력을 빨아들인다
  nightlord: {
    run(u, dt) {
      const p = this.player, { c } = u;
      every(u, dt, .5, () => {
        const prey = this.within(p.x, p.y, c.radius);
        for (const g of prey) if (!this.result) this.ultHit(g, c.rate);
        if (prey.length && !this.result) { this.mend(Math.ceil(Math.min(c.crowd, prey.reduce((n, g) => n + (g.big ? 4 : 1), 0)) * c.heal * p.maxHp)); sound('needle'); }
      });
    },
    draw(u, over, ground) {
      const p = this.player, { c } = u, [deep, mid, light] = this.tone(GLOW.dark), s = Math.min(1, u.age * 4, u.left * 3), r = c.radius;
      this.dim(ground, .5 * s);
      ground.fillStyle(deep, .3 * s).fillCircle(p.x, p.y, r).lineStyle(DOT * 2, mid, s).strokeCircle(p.x, p.y, r);
      let n = 0;
      for (const g of this.within(p.x, p.y, r)) if (n++ < 24) for (let i = 0; i < 3; i++) { // 몬스터에게서 흘러오는 붉은 방울
        const k = (u.age * 1.7 + i / 3 + noise(n, 1)) % 1, a = Math.atan2(p.y - g.y, p.x - g.x), d = Math.hypot(p.x - g.x, p.y - g.y), q = spot(g.x, g.y - 8, a, d * k, Math.sin(k * Math.PI) * 16 * (n % 2 ? 1 : -1));
        blob(over.fillStyle(i ? this.tone(GLOW.blood)[1] : this.tone(GLOW.blood)[2], 1), q.x, q.y, 6 - 3 * k);
      }
      for (let i = 0; i < 7; i++) { // 맴도는 박쥐
        const q = spot(p.x, p.y - 14, u.age * 2.4 + TAU * i / 7, 74 + 14 * Math.sin(u.age * 3 + i)), flap = Math.sin(u.age * 22 + i) * 6;
        over.fillStyle(0x1a0f2a, 1).fillPoints([{ x: q.x, y: q.y + 5 }, { x: q.x - 15, y: q.y - flap }, { x: q.x - 5, y: q.y - 4 }, { x: q.x + 5, y: q.y - 4 }, { x: q.x + 15, y: q.y - flap }], true).fillStyle(light, 1).fillRect(q.x - DOT, q.y - DOT, DOT * 2, DOT);
      }
      this.light(p.x, p.y, r, mid, .6 * s);
    },
  },
  // 인형극의 막: 인형이 거대해지고 쓰러지지 않는다
  puppeteer: {
    start() {
      const p = this.player;
      for (const m of this.minions) {
        if (m.hp <= 0) Object.assign(m, { x: p.x + rand(-40, 40), y: p.y + rand(-40, 40), back: 0 });
        Object.assign(m, { hp: m.maxHp, wait: .3 });
        this.flare('pillar', m.x, m.y, { r: 20, tall: 170, ink: this.tone(GLOW.dark) });
      }
    },
    end() { for (const m of this.minions) this.burst(m.x, m.y - 20, 0xe9c9ff, 10); },
    draw(u, over) { // 하늘에서 내려온 실
      const [deep, mid, light] = this.tone(GLOW.dark);
      for (const m of this.standing()) {
        for (const w of [-1, 1]) over.lineStyle(DOT, light, .55).lineBetween(m.x + w * 14, m.y - 44, m.x + w * 5, m.y - 420);
        this.light(m.x, m.y, 74, mid, .7);
      }
    },
  },
  // 망자의 행진: 해골이 한꺼번에 일어난다
  necromancer: {
    start(u) {
      const p = this.player, { arena } = CONFIG;
      for (let i = 0; i < u.c.bones; i++) { const q = spot(p.x, p.y, TAU * i / u.c.bones, 88); this.rise('skeleton', clamp(q.x, 20, arena.width - 20), clamp(q.y, 20, arena.height - 20), { left: u.c.time }); }
      this.shake = 10;
    },
    draw(u, over, ground) {
      const s = Math.min(1, u.left), p = this.player, ink = this.tone(GLOW.soul);
      for (const m of this.standing()) { ground.fillStyle(ink[1], .3 * s).fillEllipse(m.x, m.y + m.r, 44, 19); if (m.kind === 'skeleton') { const k = (u.age * 1.4 + noise(m.r, m.walk > 0 ? 1 : 2)) % 1; over.fillStyle(ink[2], 1 - k).fillRect(m.x - 10, m.y - 30 * k, DOT, DOT * 3).fillRect(m.x + 9, m.y - 38 * k, DOT, DOT * 3); } }
      this.light(p.x, p.y, 200, ink[1], .5 * s);
    },
  },
  // 절대 영도: 화면 전체를 얼리고 깨뜨린다
  cryo: {
    start(u) {
      const p = this.player, { c } = u, prey = this.within(p.x, p.y, c.reach);
      if (!prey.length) return false;
      u.prey = prey;
      for (const g of prey) { Object.assign(g, { iced: c.time + .2, iceFor: c.time + .2, iceAgain: this.time_ + c.time + 1, vx: 0, vy: 0 }); if (!g.big) g.stun = Math.max(g.stun, g.iced); }
      this.flare('crystals', p.x, p.y, { r: 150, ink: this.tone(GLOW.ice) });
      this.flare('crystals', p.x, p.y, { r: 300, ink: this.tone(GLOW.ice) });
      sound('freeze'); sound('frost');
    },
    end(u) {
      let n = 0;
      for (const g of u.prey) {
        if (this.result || !this.goblins.includes(g)) continue;
        if (!g.z) this.ultHit(g, u.c.rate);
        g.iced = 0; g.iceFor = 0;
        if (!g.big) g.stun = 0;
        if (n++ < 20) this.flare('shatter', g.x, g.y, { r: g.r + 8, ink: this.tone(GLOW.ice) });
      }
      this.freeze = .1; this.shake = 15; sound('block'); sound('explode');
    },
    draw(u, over, ground) {
      const { view } = CONFIG, c = this.center, s = Math.min(1, u.age * 4);
      ground.fillStyle(0x3f86c8, .3 * s).fillRect(c.x - view.width / 2 - 20, c.y - view.height / 2 - 20, view.width + 40, view.height + 40);
      for (let i = 0; i < 40; i++) { const k = (noise(i, 1) + u.age * .35) % 1, x = c.x + (noise(i, 2) - .5) * view.width + Math.sin(u.age * 2 + i) * 12, y = c.y + (k - .5) * view.height; over.fillStyle(i % 3 ? 0xc8f0ff : 0xffffff, .9 * s).fillRect(x, y, DOT * (1 + i % 2), DOT * (1 + i % 2)); }
    },
  },
  // 칼날 윤무: 고리칼이 주위를 돈다
  dancer: {
    rings(u) { const p = this.player, r = u.c.orbit * (1 + .45 * Math.sin(u.age * 2.6 - 1)) * Math.min(1, u.age * 4, u.left * 4); return Array.from({ length: u.c.count }, (_, i) => spot(p.x, p.y - 4, u.age * 5.2 + TAU * i / u.c.count, r)); },
    run(u) {
      const { c } = u, p = this.player, rings = ULT.dancer.rings.call(this, u);
      let any = false;
      for (const g of this.within(p.x, p.y, c.orbit * 1.5 + c.size)) if (!this.result && this.time_ >= (g.ringAt || 0) && rings.some(q => inside(g, q.x, q.y, c.size + g.r))) {
        g.ringAt = this.time_ + c.every; any = true;
        this.ultHit(g, c.rate, 0, 0);
      }
      if (any) sound('chakram');
    },
    draw(u, over, ground) {
      const [deep, mid, light, white] = this.tone(GLOW.ice), p = this.player, rings = ULT.dancer.rings.call(this, u), r = u.c.size;
      rings.forEach((q, i) => {
        const a = Math.atan2(q.y - p.y + 4, q.x - p.x), d = Math.hypot(q.x - p.x, q.y - p.y + 4);
        for (let j = 1; j < 6; j++) { const t = spot(p.x, p.y - 4, a - j * .1, d); blob(over.fillStyle(j < 3 ? mid : deep, .8), t.x, t.y, r * (.62 - j * .09)); } // 꼬리
        for (let j = 0; j < 4; j++) { const b = u.age * 14 + TAU * j / 4 + i; over.fillStyle(light, 1).fillPoints([spot(q.x, q.y, b, r * 1.15), spot(q.x, q.y, b + .9, r * .7), spot(q.x, q.y, b - .35, r * .6)], true); }
        over.lineStyle(DOT * 2.4, mid, 1).strokeCircle(q.x, q.y, r * .68).lineStyle(DOT * 1.2, white, 1).strokeCircle(q.x, q.y, r * .68);
        if (i % 2) this.light(q.x, q.y, 56, mid, .6);
      });
    },
  },
};
// 순간이동한 길에 남는 바람
PAINT.dashcut = { life: .3, over(pen, f, k) {
  const { from, to } = f, a = Math.atan2(to.y - from.y, to.x - from.x), w = 13 * (1 - k), back = { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k - 8 }, tip = { x: to.x, y: to.y - 8 };
  for (const [s, color] of [[1, f.ink[0]], [.65, f.ink[1]], [.3, f.ink[3]]]) pen.fillStyle(color, 1).fillPoints([back, spot(tip.x, tip.y, a, -20, w * s), tip, spot(tip.x, tip.y, a, -20, -w * s)], true);
} };

const ULTS = {
  canUlt() { return this.job in CONFIG.ultimates && this.grown >= CONFIG.growth.ultAt; },
  // 게이지를 채운다. 궁극기를 쓰는 동안에는 차지 않는다
  fill(n) {
    if (!this.canUlt() || this.ult || this.result || this.gauge >= 100) return;
    this.gauge = Math.min(100, this.gauge + n * (this.grown >= CONFIG.growth.max ? 1 + CONFIG.growth.faster : 1));
    if (this.gauge >= 100) { this.say('궁극기를 쓸 수 있습니다'); sound('gem'); }
  },
  useUlt() {
    if (!this.canUlt() || this.gauge < 100 || this.ult || this.result || this.choices || this.player.dash) return;
    const { job } = this, c = CONFIG.ultimates[job], { x, y } = this.player, ink = this.tone(GLOW[JOB_INK[job]] || GLOW.holy);
    const u = { job, c, id: 'ult-' + job, age: 0, left: c.time };
    if (ULT[job].start?.call(this, u) === false) return;
    this.ult = u;
    this.gauge = 0;
    this.say(c.name);
    this.flare('sigil', x, y + 10, { r: 130, ink, points: 8 });
    this.flare('pillar', x, y, { on: u.still ? null : this.player, r: 34, ink });
    this.burst(x, y - 14, ink[2], 20);
    this.freeze = Math.max(this.freeze, .1);
    this.shake = Math.max(this.shake, 7);
    sound('ult');
  },
  runUlt(dt) {
    const u = this.ult;
    if (!u || this.result) return;
    u.age += dt; u.left -= dt;
    ULT[u.job].run?.call(this, u, dt);
    if (u.left > 0 || this.result) return;
    ULT[u.job].end?.call(this, u);
    this.ult = null;
  },
  dropUlt() { this.ult = null; this.lens = null; }, // 판이 끝나거나 새로 시작할 때
  drawUlt() { if (this.ult) ULT[this.ult.job].draw?.call(this, this.ult, this.arc, this.ground); },

  // 궁극기의 효과를 묻는 곳
  boon(name) { return this.ult?.c[name] || 0; },
  // 피해를 받지 않는 동안: 방패 돌진, 질풍 난무, 뇌전 질주의 대시
  get immune() { const { dash } = this.player; return !!(dash?.safe || dash?.won || this.ult?.still || this.time_ < this.safeTill || (dash && this.boon('dash'))); },
  // 성역 안에 있는지
  get sheltered() { const u = this.ult; return !!u?.c.guard && inside(this.player, u.x, u.y, u.c.radius); },

  // 엘리트와 보스에게는 피해가 big배
  ultHit(g, rate, dir = 0, push = 0) { this.strike(g, this.damage(this.ult.id, rate) * (g.big ? this.ult.c.big : 1), dir, push, this.ult.id); },
  within(x, y, r) { return this.goblins.filter(g => !g.z && g.hp > 0 && inside(g, x, y, r + g.r)); },
  toughest(reach) { return this.nearest(reach).reduce((best, g) => !best || g.hp > best.hp ? g : best, null); },
  // 몬스터가 가장 많이 모인 곳을 u에 적는다. 큰 몬스터는 여러 마리로 센다
  crowdAt(u, reach, r) {
    const near = this.nearest(reach), worth = g => near.reduce((n, o) => n + (inside(o, g.x, g.y, r) ? o.big ? 10 : 1 : 0), 0);
    if (!near.length) return false;
    const best = near.slice(0, 40).map(g => [worth(g), g]).reduce((a, b) => b[0] > a[0] ? b : a)[1];
    u.x = best.x; u.y = best.y;
  },
  // 가장 많이 꿰뚫는 방향
  bestLine(half) {
    const p = this.player, near = this.nearest(700);
    let best = null, most = 0;
    for (const { x, y } of near.slice(0, 40)) {
      const a = Math.atan2(y - p.y, x - p.x), cos = Math.cos(a), sin = Math.sin(a);
      const n = near.reduce((sum, g) => { const dx = g.x - p.x, dy = g.y - p.y; return sum + (dx * cos + dy * sin > 0 && Math.abs(dy * cos - dx * sin) < half + g.r ? g.big ? 10 : 1 : 0); }, 0);
      if (n > most) { most = n; best = a; }
    }
    return best;
  },
  // 화면을 어둡게 한다
  dim(pen, alpha) { const { view } = CONFIG, c = this.center; pen.fillStyle(0x07040c, alpha).fillRect(c.x - view.width / 2 - 20, c.y - view.height / 2 - 20, view.width + 40, view.height + 40); },
};
