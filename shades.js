// 녹스: 단검, 표식, 그림자 대시, 분신과 궁극기 두 개. 숫자는 config.js의 dagger, brand, shade와 promotions, ultimates에 있다
// 표식은 g.brands(0~3)에 쌓인다. g.mark는 몬스터의 위험 표시이니 헷갈리지 말 것
const KNIFE = { shadowlord: 'knifeShadow', phantom: 'knifePhantom' }; // 전직하면 바뀌는 단검 그림
const BRAND_DOTS = { // 표식 그림: [색, 칸, 줄, 너비, 높이]. 3개가 되면 모양과 색이 함께 바뀐다
  one: [[0x140e1e, 0, 0, 5, 5], [0xff3c3c, 1, 1, 3, 3], [0xffffff, 2, 2, 1, 1]],
  full: [[0x140e1e, 4, 0, 1, 9], [0x140e1e, 3, 1, 3, 7], [0x140e1e, 2, 2, 5, 5], [0x140e1e, 1, 3, 7, 3], [0x140e1e, 0, 4, 9, 1], [0xffd65a, 4, 1, 1, 7], [0xffd65a, 3, 2, 3, 5], [0xffd65a, 2, 3, 5, 3], [0xffd65a, 1, 4, 7, 1], [0xffffff, 3, 4, 3, 1], [0xffffff, 4, 3, 1, 3], [0xff3c3c, 4, 4, 1, 1]],
};

const SHADES = {
  // 단검: 가까운 몬스터에게 연달아 던진다. 모두 꿰뚫는다
  throwDaggers() {
    if (!this.nearest(this.reach('dagger')).length) return false;
    this.flurry = { left: CONFIG.dagger.count + this.sk('dagger', 'count'), wait: 0 };
    this.flurrying(0);
    return true;
  },
  flurrying(dt) {
    const f = this.flurry, p = this.player;
    if (!f || (f.wait -= dt) > 0) return;
    const near = this.nearest(this.reach('dagger'))[0];
    if (near) p.aim = Math.atan2(near.y - p.y, near.x - p.x);
    p.cast = .16;
    const fan = f.left === 1 ? this.sk('dagger', 'fan') : 0;
    for (let i = 0; i < (fan || 1); i++) this.knife(p.x, p.y, p.aim + (fan ? (i - (fan - 1) / 2) * .2 : 0)); // 부채 단검
    if (dt) sound('dagger');
    f.wait = CONFIG.dagger.gap;
    if (!--f.left) this.flurry = null;
  },
  knife(x, y, a, more) {
    const b = this.launch('dagger', x, y, a, Infinity), wide = 1 + this.sk('dagger', 'wide');
    b.o.setTexture(this.shotSkin(KNIFE[this.job] || 'knife')).setScale(wide / RES);
    return Object.assign(b, { size: b.size * wide * (1 + this.stats.range) }, more);
  },

  // 표식: 스킬을 배운 뒤부터 단검에 맞으면 하나씩 쌓인다
  stamp(g, n = 1) {
    if (this.stats.brand && g.hp > 0) g.brands = Math.min(this.brandMost(), (g.brands || 0) + n);
  },
  // 표식을 모두 터뜨리며 때린다. 터뜨린 수를 돌려준다
  detonate(g, damage, dir, push, k) {
    const n = g.brands || 0, { brand } = CONFIG, before = this.kills, full = n >= brand.most;
    g.brands = 0;
    if (n) {
      damage *= 1 + this.brandWorth(n) * (brand.each + this.sk('brand', 'each'));
      this.flare('slice', g.x, g.y - 8, { r: 22 + n * 9, ink: full ? GLOW.gold : GLOW.scarlet });
      sound(full ? 'burst' : 'hit');
    }
    this.strike(g, damage, dir, push, k);
    if (this.result || !n) return n;
    if (full && this.sk('brand', 'blast')) {
      const r = brand.blast * this.reachRate();
      this.flare('wave', g.x, g.y, { r, ink: this.tone(GLOW.gold) });
      for (const o of this.within(g.x, g.y, r)) if (o !== g && !this.result) this.strike(o, damage * this.sk('brand', 'blast'), Math.atan2(o.y - g.y, o.x - g.x), .4, k);
    }
    if (this.kills > before && this.sk('brand', 'spread')) for (const o of this.within(g.x, g.y, brand.spread * this.reachRate())) this.stamp(o);
    return n;
  },

  // 그림자 대시: steps번까지 모아 둔다. 달리는 동안 받은 피해는 미뤄 두었다가, 아무도 쓰러뜨리지 못했으면 끝날 때 받는다
  shadeSize() { return CONFIG.shade.size * this.reachRate(); },
  shadeDash(dt) {
    const p = this.player, d = p.dash, r = this.shadeSize();
    Object.assign(d.path, { x1: p.x, y1: p.y });
    for (const g of [...this.goblins]) {
      if (g.hp <= 0 || g.z || d.hit.has(g) || Math.hypot(g.x - p.x, g.y - p.y) > g.r + r) continue;
      d.hit.add(g);
      const n = this.detonate(g, this.damage('shade'), Math.atan2(d.y, d.x), .5, 'shade');
      this.shake = Math.max(this.shake, CONFIG.feel.shake * (n ? 1.6 : 1));
      if (n >= CONFIG.brand.most && this.perk('renew') && this.time_ >= this.renewAt) { // 환영 검객: 대시를 돌려받는다
        this.renewAt = this.time_ + this.perk('renew');
        this.steps = Math.min(CONFIG.shade.most, this.steps + 1);
        this.number(p.x, p.y - 56, '대시 회복', '#ffd65a');
      }
      if (this.result) return;
    }
  },
  shadeEnd(d) {
    const p = this.player;
    if (this.result) return;
    if (d.won) { p.hurt = Math.max(p.hurt, .2); this.flare('wave', p.x, p.y, { r: 44, ink: this.tone(GLOW.scarlet) }); }
    else if (d.owed) this.playerHit(d.owed);
    if (this.result) return;
    this.safeTill = Math.max(this.safeTill, this.time_ + CONFIG.shade.safe); // 끝난 뒤 잠깐 피해를 받지 않는다 (ults.js의 immune)
    this.flare('haven', p.x, p.y, { on: p, r: 32, ink: this.tone(GLOW.shade), life: CONFIG.shade.safe });
  },
  refill(dt) { // 모아 둔 대시가 가득 차지 않았으면 하나씩 다시 찬다
    if (this.steps >= CONFIG.shade.most) return void (this.activeIn = 0);
    if (!this.activeIn) this.activeIn = this.activeWait();
    if ((this.activeIn = Math.max(0, this.activeIn - dt))) return;
    this.steps++;
    sound('ready');
  },

  // 그림자 군주의 분신: 대시를 시작한 자리에 남아 단검을 던진다
  leaveShade(x, y, left, more) {
    const p = this.player, o = this.add.image(x, y + 18, p.look + '-stand').setOrigin(.5, 1).setScale(1 / RES).setTintFill(0x5a54e0).setFlipX(p.flip);
    this.shades.push({ x, y, left, wait: .25, o, ...more });
    if (this.shades.length > 12) this.shades.shift().o.destroy();
  },
  tendShades(dt) {
    const c = CONFIG.promotions.shadowlord;
    this.shades = this.shades.filter(s => {
      if ((s.left -= dt) <= 0) { s.o.destroy(); this.burst(s.x, s.y - 10, 0x8f86ff, 8); return false; }
      if ((s.wait -= dt) <= 0 && !this.result) {
        const near = this.goblins.filter(g => !g.z && inside(g, s.x, s.y, this.reach('dagger') + g.r)).sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y));
        if (near.length) { // ult: 궁극기의 분신은 저마다 다른 몬스터를 노린다
          const g = near[(s.ult || 0) % near.length], a = Math.atan2(g.y - s.y, g.x - s.x);
          s.flip = Math.cos(a) < 0; s.wait = s.every || c.every; s.act = .16;
          this.knife(s.x, s.y, a, s.ult === undefined ? { damage: this.damage('dagger') * c.echo } : { from: 'ult-shadowlord', damage: this.damage('ult-shadowlord') });
          sound('dagger');
        } else s.wait = .15;
      }
      s.act = Math.max(0, (s.act || 0) - dt);
      s.o.setTexture(`${this.player.look}-${s.act ? 'strike' : this.time_ % 1.2 < .7 ? 'stand' : 'breathe'}`).setPosition(s.x, s.y + 18).setFlipX(!!s.flip).setDepth(s.y).setAlpha(Math.min(1, s.left * 2) * (.62 + .1 * Math.sin(this.time_ * 7)));
      return true;
    });
  },
  dropShades() { for (const s of this.shades || []) s.o.destroy(); this.shades = []; },

  // 머리 위의 표식. 화면에 보이는 몬스터만 그린다
  drawBrands() {
    const pen = this.arc, { view } = CONFIG, c = this.center;
    for (const g of this.goblins) {
      if (!g.brands || g.z || g.hp <= 0 || Math.abs(g.x - c.x) > view.width / 2 + 30 || Math.abs(g.y - c.y) > view.height / 2 + 60) continue;
      const full = g.brands >= CONFIG.brand.most, dots = full ? BRAND_DOTS.full : BRAND_DOTS.one, w = full ? 9 : 5;
      let top = Math.min(g.y - g.r * 2.4, g.body.y - g.body.displayHeight) - DOT * (full ? 9 : 6);
      if (ELITES.includes(g.type) || g.half) top = Math.min(top, g.y - 66 - DOT * w);
      for (let i = CONFIG.brand.most; i < g.brands; i++) { const x = g.x + (i === CONFIG.brand.most ? -1 : 1) * DOT * 7; for (const [color, a, b, dw, dh] of BRAND_DOTS.one) pen.fillStyle(color, 1).fillRect(x + (a - 2.5) * DOT, top + (b + 2) * DOT, dw * DOT, dh * DOT); } // 깊은 표식
      const n = full ? 1 : g.brands, left = g.x - (n * (w - 1) + 1) * DOT / 2;
      for (let i = 0; i < n; i++) for (const [color, x, y, dw, dh] of dots) pen.fillStyle(color, 1).fillRect(left + (i * (w - 1) + x) * DOT, top + y * DOT, dw * DOT, dh * DOT);
    }
  },
};

// 그림자 대시의 길: 몸보다 조금 넓은 어두운 띠와 가는 칼빛
PAINT.shadepath = { life: .5, over(pen, f, k) {
  const { x0, y0, x1, y1 } = f.path, d = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), gone = ramp(k, .4, 1), [deep, mid, light, white] = f.ink, at = (q, w) => spot(x0, y0 - 8, a, q, w);
  if (d < 12) return;
  const tail = d * gone, h = f.r * (1 - gone * .6);
  pen.fillStyle(0x181226, .55 * (1 - gone)).fillPoints([at(tail, 0), at(tail + (d - tail) * .45, h), at(d, h * .8), at(d + 12, 0), at(d, -h * .8), at(tail + (d - tail) * .45, -h)], true);
  for (let i = 0; i < 9; i++) { // 칼빛
    const w = (i / 4 - 1) * h * .92, from = tail + (d - tail) * (.1 + .45 * noise(i, f.seed)), to = d * (.75 + .25 * noise(i, f.seed + 3)), edge = i === 0 || i === 8;
    if (to - from < 8) continue;
    pen.fillStyle(edge ? mid : i % 3 === 0 ? white : i % 2 ? light : mid, 1 - gone).fillPoints([at(from, w), at(to - 6, w + (edge ? 3 : 2)), at(to, w), at(to - 6, w - (edge ? 3 : 2))], true);
  }
}, ground(pen, f, k) {
  const { x0, y0, x1, y1 } = f.path; pen.lineStyle(DOT * 8, 0x140c18, .3 * (1 - k)).lineBetween(x0, y0 + 14, x1, y1 + 14);
} };

// 그림자 군단: 분신들이 둘러서서 단검을 퍼붓고, 마지막에 가운데를 가로지르며 벤다
ULT.shadowlord = {
  start(u) {
    const p = this.player, { arena } = CONFIG;
    for (let i = 0; i < u.c.count; i++) {
      const q = spot(p.x, p.y, TAU * i / u.c.count - .5, u.c.ring), x = clamp(q.x, PLAYER_R, arena.width - PLAYER_R), y = clamp(q.y, PLAYER_R, arena.height - PLAYER_R);
      this.leaveShade(x, y, u.c.time, { ult: i, every: u.c.every, wait: .2 + i * .06 });
      this.flare('pillar', x, y, { r: 16, tall: 120, ink: this.tone(GLOW.shade) });
    }
  },
  end(u) {
    const p = this.player, { c } = u;
    for (let i = 0; i < c.count; i++) {
      const a = TAU * i / c.count - .5, from = spot(p.x, p.y, a, c.cross), to = spot(p.x, p.y, a + Math.PI, c.cross * .8);
      this.flare('shadepath', from.x, from.y, { path: { x0: from.x, y0: from.y, x1: to.x, y1: to.y }, r: 20, ink: this.tone(GLOW.shade) });
    }
    this.flare('wave', p.x, p.y, { r: c.cross, ink: this.tone(GLOW.shade) });
    for (const g of this.within(p.x, p.y, c.cross)) if (!this.result) this.detonate(g, this.damage(u.id, c.last) * (g.big ? c.big : 1), Math.atan2(g.y - p.y, g.x - p.x), 1.2, u.id);
    this.freeze = .08; this.shake = 14; sound('explode'); sound('shade');
  },
  draw(u, over, ground) {
    const p = this.player, s = Math.min(1, u.age * 4, u.left * 3), [deep, mid, light] = this.tone(GLOW.shade);
    for (const q of this.shades) if (q.ult !== undefined) { ground.fillStyle(deep, .5 * s).fillEllipse(q.x, q.y + 16, 46, 20); this.light(q.x, q.y, 60, mid, .6 * s); }
    ground.lineStyle(DOT * 1.4, light, .5 * s).strokeCircle(p.x, p.y, 40 + 8 * Math.sin(u.age * 6));
  },
};
// 환영 일섬: 사라진 채 모든 몬스터 사이를 지나며 표식을 새기고, 한꺼번에 터뜨린다
ULT.phantom = {
  start(u) {
    const p = this.player, prey = this.nearest(u.c.reach);
    if (!prey.length) return false;
    Object.assign(u, { still: true, prey, at: { x: p.x, y: p.y }, n: 0 });
  },
  run(u, dt) {
    const p = this.player;
    every(u, dt, u.c.every, () => { // 가까운 순서로 번갈아 오가며 새긴다
      const left = u.prey.filter(g => !u.done?.has(g) && g.hp > 0 && this.goblins.includes(g)), g = left.length ? left[u.n % 2 ? left.length - 1 : 0] : pickOne(u.prey);
      if (u.left < .3) return;
      u.n++;
      (u.done ||= new Set()).add(g);
      const to = spot(g.x, g.y, Math.atan2(g.y - u.at.y, g.x - u.at.x), g.r + 26);
      this.flare('dashcut', 0, 0, { from: u.at, to, ink: this.tone(GLOW.silver) });
      u.at = to;
      sound('dagger');
    });
    for (const g of u.prey) if (u.done?.has(g) && (g.brands || 0) < CONFIG.brand.most) this.stamp(g, CONFIG.brand.most);
    p.hurt = 0;
  },
  end(u) {
    const p = this.player;
    for (const g of u.prey) {
      if (this.result) break;
      if (!this.goblins.includes(g) || g.z) continue;
      this.detonate(g, this.damage(u.id, u.c.rate) * (g.big ? u.c.big : 1), Math.atan2(g.y - p.y, g.x - p.x), 1, u.id);
    }
    p.hurt = Math.max(p.hurt, .35);
    this.steps = CONFIG.shade.most;
    this.flare('wave', p.x, p.y, { r: 200, ink: this.tone(GLOW.gold) });
    this.freeze = .1; this.shake = 15; sound('explode'); sound('burst');
  },
  draw(u, over, ground) {
    const p = this.player;
    this.dim(ground, .5 * Math.min(1, u.age * 6, u.left * 5));
    p.body.setAlpha(.18); p.sword.setVisible(false); p.off.setVisible(false); // 끝나면 effects가 다시 보이게 한다
  },
};
