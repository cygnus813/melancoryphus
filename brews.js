// 모르텐의 병: 던지기, 바닥에 남는 웅덩이, 중독과 전염. 숫자는 config.js의 flask, venom, contagion, fireBrew, iceBrew, healBrew
// 우리 편 웅덩이는 테두리 선이 없고 울퉁불퉁하다. 선이 있는 둥근 웅덩이는 몬스터의 것이다
const BREW = { poison: ['vial', 'poison'], fire: ['vialFire', 'fire'], ice: ['vialIce', 'ice'], heal: ['vialHeal', 'holy'] }; // 병 그림과 색

const BREWS = {
  slickSize() { return CONFIG.flask.radius * this.reachRate() * (1 + this.sk('flask', 'wide')); },
  brewInk(kind) { return kind === 'poison' ? this.tone(GLOW.poison) : GLOW[BREW[kind][1]]; }, // 의상이 바꾸는 것은 독의 색뿐이다
  // 독병: 몬스터가 가장 많이 모인 곳에 던진다. 두 번째 병은 다른 무리에게 던진다. 연금술사는 불, 얼음, 회복 병을 차례로 더 던진다
  throwFlask() {
    const p = this.player, near = this.nearest(this.reach('flask')).slice(0, 40), r = this.slickSize();
    if (!near.length) return false;
    const crowd = list => list.map(g => [near.reduce((n, o) => n + (inside(o, g.x, g.y, r) ? o.big ? 4 : 1 : 0), 0), g]).reduce((a, b) => b[0] > a[0] ? b : a)[1];
    const first = crowd(near), rest = near.filter(g => !inside(g, first.x, first.y, r * 1.3));
    p.aim = Math.atan2(first.y - p.y, first.x - p.x);
    p.cast = .25;
    this.toss('poison', ...this.ahead(first));
    for (let i = 0; i < this.sk('flask', 'count'); i++) {
      if (rest.length) this.toss('poison', ...this.ahead(crowd(rest)));
      else { const q = spot(first.x, first.y, p.aim + Math.PI / 2, r * 1.2); this.toss('poison', q.x, q.y); }
    }
    if (this.perk('mix')) {
      const kind = ['fire', 'ice', 'heal'][this.mixed++ % 3];
      this.toss(kind, ...(kind === 'heal' ? [p.x, p.y] : this.ahead(near[0])));
    }
    return true;
  },
  // 병이 날아가는 동안 몬스터가 다가올 만큼 앞을 노린다
  ahead(g) {
    if (g.state !== 'chase' || g.stun) return [g.x, g.y];
    const { d, a } = this.toPlayer(g), step = Math.min(d * .5, g.speed * CONFIG.speedPerPoint * this.flight(d) * this.slowed(g));
    return [g.x + Math.cos(a) * step, g.y + Math.sin(a) * step];
  },
  flight(d) { return clamp(d / CONFIG.flask.speed, .2, .5); },
  toss(kind, x, y, ult = false) {
    const p = this.player, b = this.launch('flask', p.x, p.y, 0, Infinity);
    b.o.setTexture(kind === 'poison' ? this.shotSkin('vial') : BREW[kind][0]);
    Object.assign(b, { kind, ult, from: { x: p.x, y: p.y - 10 }, to: { x, y }, age: 0, time: this.flight(Math.hypot(x - p.x, y - p.y)) });
  },
  flyFlask(b, dt) {
    const k = Math.min(1, (b.age += dt) / b.time), x = b.from.x + (b.to.x - b.from.x) * k, y = b.from.y + (b.to.y - b.from.y) * k - Math.sin(Math.PI * k) * 64;
    b.a = Math.atan2(y - b.y, x - b.x);
    b.x = x; b.y = y;
    b.o.setPosition(x, y - 10).setRotation(b.age * 13 * (b.to.x < b.from.x ? -1 : 1));
    if (k < 1) return true;
    b.o.destroy();
    if (!this.result) this.smash(b.kind, b.to.x, b.to.y, b.ult);
    return false;
  },
  // 병이 깨진다. ult면 궁극기의 병이라 웅덩이 대신 크게 터진다
  smash(kind, x, y, ult) {
    const { flask, fireBrew, iceBrew, healBrew, ultimates } = CONFIG, ink = this.brewInk(kind), before = this.kills, id = 'ult-alchemist', { rate, big, blast } = ultimates.alchemist;
    const r = ult ? blast : kind === 'poison' ? this.slickSize() : kind === 'fire' ? fireBrew.blast * this.reachRate() : iceBrew.blast * this.reachRate(), better = 1 + this.sk('flask', 'damage');
    sound('glass');
    this.burst(x, y - 6, ink[2], 10);
    this.flare('shatter', x, y, { r: 14, ink });
    if (kind === 'heal') return void this.spill('heal', x, y, healBrew.radius * this.reachRate(), healBrew.time);
    if (kind === 'poison' && !ult) this.spill('poison', x, y, r, flask.time);
    for (const g of this.within(x, y, r)) {
      if (this.result) return;
      if (kind === 'poison') { this.infect(g, this.damage('flask'), this.sickFor()); this.thicken(g); }
      if (kind === 'fire') this.ignite(g, 'fireBrew', this.damage('fireBrew', fireBrew.burnRate) * better, fireBrew.burn);
      if (kind === 'ice') { g.chillLeft = Math.max(g.chillLeft || 0, iceBrew.time); g.chill = g.big ? iceBrew.bigSlow : iceBrew.slow; }
      const dir = Math.atan2(g.y - y, g.x - x);
      if (ult) this.strike(g, this.damage(id, rate) * (g.big ? big : 1), dir, .5, id);
      else if (kind === 'poison') this.strike(g, this.damage('flask', flask.splash), dir, 0, 'flask');
      else this.strike(g, this.damage(kind + 'Brew') * better, dir, kind === 'fire' ? .6 : 0, kind + 'Brew');
    }
    this.countSweep(before);
    if (kind === 'fire') { this.flare('scorch', x, y, { r, ink }); this.flare('blast', x, y, { r, ink }); sound('explode'); }
    else if (kind === 'ice') { this.flare('crystals', x, y, { r, ink }); sound('frost'); }
    else if (ult) this.flare('wave', x, y, { r, ink });
  },
  spill(kind, x, y, r, time) {
    if (this.slicks.length >= 14) this.slicks.shift();
    this.slicks.push({ kind, x, y, r, left: time, age: 0, seed: this.fxCount = (this.fxCount + 41) % 97 });
  },

  // 중독: every초마다 피해를 받는다. 겹치지 않고 더 센 쪽, 더 긴 쪽이 남는다
  sickFor() { return CONFIG.venom.time + this.perk('linger') + this.sk('flask', 'longer'); },
  infect(g, damage, time) {
    const v = g.venom;
    if (v) { v.damage = Math.max(v.damage, damage); v.left = Math.max(v.left, time); }
    else g.venom = { damage, left: time, tick: CONFIG.venom.every * .5 };
  },
  brewing(dt) {
    const p = this.player, { venom, healBrew } = CONFIG;
    this.slicks = this.slicks.filter(o => { o.age += dt; return (o.left -= dt) > 0; });
    if (this.result) return;
    const pools = this.slicks.filter(o => o.kind === 'poison');
    if (pools.length) { const damage = this.damage('flask'), time = this.sickFor(); for (const g of this.goblins) if (!g.z && pools.some(o => inside(g, o.x, o.y, o.r + g.r * .5))) this.infect(g, damage, time); }
    if (this.slicks.some(o => o.kind === 'heal' && inside(p, o.x, o.y, o.r))) {
      this.sip += p.maxHp * healBrew.heal * dt;
      const n = Math.floor(this.sip); this.sip -= n;
      if (n) this.mend(n);
    }
    for (const g of [...this.goblins]) {
      const v = g.venom;
      if (!v || g.hp <= 0) continue;
      v.left -= dt; v.tick -= dt;
      if (v.tick <= 0 && !g.z) { v.tick += venom.every; this.strike(g, v.damage * this.venomRate(v), 0, 0, 'venom'); if (this.result) return; }
      if (v.left <= 0) g.venom = null;
    }
  },
  // 전염: 중독된 몬스터가 쓰러지면 가까운 몬스터에게 독이 옮는다
  spreadFrom(g) {
    if (!g.venom || !this.stats.contagion || this.result) return;
    this.plagueBurst(g);
    const { targets, jump } = CONFIG.contagion, reach = jump * this.reachRate() * (1 + this.sk('contagion', 'jump')) * (1 + this.perk('farther'));
    const prey = this.goblins.filter(o => !o.venom && !o.z && o.hp > 0 && inside(o, g.x, g.y, reach + o.r)).map(o => [Math.hypot(o.x - g.x, o.y - g.y), o]).sort((a, b) => a[0] - b[0]).slice(0, targets + this.sk('contagion', 'targets') + this.perk('more'));
    if (!prey.length) return;
    for (const [, o] of prey) {
      this.infect(o, this.damage('contagion'), this.sickFor());
      this.flare('spores', g.x, g.y, { to: { x: o.x, y: o.y }, ink: this.tone(GLOW.poison) });
    }
    this.spreads += prey.length;
    sound('spread');
  },

  // 바닥의 웅덩이(경험치, 보석, 물약보다 아래에 그린다): 울퉁불퉁한 가장자리, 어두운 가운데, 터지는 거품
  drawSlicks() {
    const pen = this.floor, n = this.lite ? 14 : 24;
    for (const { kind, x, y, r, left, age, seed } of this.slicks) {
      const [deep, mid, light, white] = this.brewInk(kind), s = Math.min(1, left * 2.5), size = r * settle(Math.min(1, age / .18)) * (.85 + .15 * s);
      const edge = (k, w = 0) => Array.from({ length: n }, (_, i) => { const a = TAU * i / n; return { x: x + Math.cos(a) * size * k * (1 + .08 * Math.sin(3 * a + seed + w) + .06 * Math.sin(5 * a + seed * 2)), y: y + Math.sin(a) * size * k * .9 * (1 + .08 * Math.sin(3 * a + seed + w) + .06 * Math.sin(5 * a + seed * 2)) }; });
      pen.fillStyle(deep, .9 * s).fillPoints(edge(1), true).fillStyle(mid, .85 * s).fillPoints(edge(.91), true).fillStyle(deep, .75 * s).fillPoints(edge(.66, age), true);
      for (let i = 0; i < (this.lite ? 4 : 9); i++) {
        const k = (age * (.7 + .5 * noise(i, seed)) + noise(i, seed + 1)) % 1, q = spot(x, y, noise(i, seed + 2 + Math.floor(age * (.7 + .5 * noise(i, seed)) + noise(i, seed + 1))) * TAU, size * .75 * Math.sqrt(noise(i, seed + 5))), d = DOT * (1 + Math.round(2 * Math.sin(k * Math.PI)));
        pen.fillStyle(i % 3 ? light : white, s).fillRect(q.x - d / 2, q.y - d / 2, d, d);
      }
      this.light(x, y, r * 1.3, mid, .45 * s);
    }
  },
};

// 몬스터에게서 몬스터로 옮아가는 포자
PAINT.spores = { life: .4, over(pen, f, k) {
  for (let i = 0; i < 7; i++) {
    const w = clamp(k * 1.5 - i * .07, 0, 1), x = f.x + (f.to.x - f.x) * w, y = f.y - 10 + (f.to.y - f.y) * w - Math.sin(Math.PI * w) * (24 + 14 * noise(i, f.seed)), s = DOT * (i < 2 ? 3 : i < 5 ? 2 : 1);
    if (w < 1) pen.fillStyle(f.ink[i < 2 ? 2 : 1], 1).fillRect(x - s / 2, y - s / 2, s, s);
  }
} };

// 역병 군주: 까마귀 떼가 주위를 맴돌며 역병을 퍼뜨린다
ULT.plague = {
  size(u) { return u.c.radius * settle(ramp(u.age, 0, .8)) * Math.min(1, u.left * 3); },
  run(u, dt) {
    const p = this.player, { c } = u;
    every(u, dt, c.every, () => {
      for (const g of this.within(p.x, p.y, ULT.plague.size(u))) {
        if (this.result) return;
        this.infect(g, this.damage('flask'), this.sickFor());
        this.ultHit(g, c.rate);
      }
      sound('spread');
    });
  },
  draw(u, over, ground) {
    const p = this.player, r = ULT.plague.size(u), [deep, mid, light] = this.tone(GLOW.poison), s = Math.min(1, u.left * 2);
    ground.fillStyle(0x16240c, .5 * s).fillCircle(p.x, p.y, r);
    for (let i = 0; i < 26; i++) { const q = spot(p.x, p.y, i * 2.4 + u.age * .9, r * Math.sqrt((i + .5) / 26)); blob(ground.fillStyle(i % 3 ? deep : mid, .3 * s), q.x, q.y, 13 + 9 * noise(i, 3)); }
    for (let i = 0; i < 18; i++) { const k = (u.age * .8 + noise(i, 1)) % 1, q = spot(p.x, p.y, i * 2.4, r * Math.sqrt(noise(i, 2))); over.fillStyle(i % 2 ? light : mid, (1 - k) * s).fillRect(q.x, q.y - 50 * k, DOT * 2, DOT * 2); }
    for (let i = 0; i < u.c.crows; i++) {
      const far = r * (.4 + .55 * noise(i, 7)), a = TAU * i / u.c.crows + u.age * (2.6 - far / r), q = spot(p.x, p.y - 26, a, far), face = -Math.sin(a) > 0 ? 1 : -1, flap = Math.sin(u.age * 20 + i * 1.9), wing = 17 * flap;
      for (const [grow, color] of [[1, 0xa98fe0], [.76, 0x17131f]]) { // 보랏빛 테두리의 검은 까마귀
        const w = 25 * grow;
        over.fillStyle(color, 1).fillPoints([{ x: q.x - 3, y: q.y + 4 * grow }, { x: q.x - w, y: q.y - wing }, { x: q.x + 1, y: q.y - 4 * grow }], true).fillPoints([{ x: q.x - 1, y: q.y - 4 * grow }, { x: q.x + w, y: q.y - wing }, { x: q.x + 3, y: q.y + 4 * grow }], true);
        blob(over, q.x, q.y, 8 * grow);
        blob(over, q.x + face * 9, q.y - 3, 6 * grow);
      }
      over.fillStyle(0xf0e6cb, 1).fillRect(q.x + face * 13 - (face < 0 ? DOT * 2 : 0), q.y - 3, DOT * 2, DOT).fillStyle(light, 1).fillRect(q.x + face * 10 - 1, q.y - 6, DOT, DOT);
    }
    this.light(p.x, p.y, r * 1.2, mid, .6 * s);
  },
};
// 연금술사: 온갖 병을 사방에 쏟아붓는다
ULT.alchemist = {
  run(u, dt) {
    const p = this.player, { c } = u;
    p.cast = .25;
    u.sum = (u.sum || 0) + c.heal / c.time * dt * p.maxHp;
    const n = Math.floor(u.sum); u.sum -= n; this.mend(n);
    every(u, dt, c.every, () => {
      const near = this.nearest(c.reach), i = u.count = (u.count || 0) + 1, g = near.length && near[Math.floor(noise(i, 11) * Math.min(near.length, 24))], q = g ? { x: g.x, y: g.y } : spot(p.x, p.y, i * 2.4, 90 + 110 * noise(i, 4));
      this.toss(['poison', 'fire', 'ice'][i % 3], q.x, q.y, true);
      sound('flask');
    });
  },
  draw(u, over, ground) {
    const p = this.player, s = Math.min(1, u.left * 3, u.age * 5), r = 74, turn = u.age * 1.4, inks = [this.tone(GLOW.poison), GLOW.fire, GLOW.ice], at = i => spot(p.x, p.y + 6, turn + TAU * i / 3, r);
    ground.fillStyle(GLOW.gold[0], .28 * s).fillCircle(p.x, p.y + 6, r).lineStyle(DOT * 2, GLOW.gold[2], s).strokeCircle(p.x, p.y + 6, r).strokePoints([at(0), at(1), at(2)], true).lineStyle(DOT * 1.4, GLOW.gold[1], s).strokeCircle(p.x, p.y + 6, r * .5); // 연성진
    inks.forEach((ink, i) => { const q = at(i); blob(over.fillStyle(ink[1], s), q.x, q.y, 10); blob(over.fillStyle(ink[2], s), q.x, q.y, 5); });
    this.light(p.x, p.y, 150, GLOW.gold[1], .8 * s);
  },
};
