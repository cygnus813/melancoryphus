// 마르타(장의사)의 스킬, 효과, 궁극기. 숫자는 config.js의 coffin, snatch, bury, wraith와 promotions, ultimates에 있다
// 관은 마르타를 중심으로 도는 추처럼 움직인다: 걷는 방향의 반대쪽으로 끌려오고, 방향을 틀면 크게 휘둘린다
// this.caskets 관 [{ x, y, th 각도, w 도는 빠르기, r 사슬 길이, spin 남은 회전, quick 빠르기 }], this.load 담긴 수, this.wraiths 유령
Object.assign(GLOW, { funeral: [0x1f4a4c, 0x3f9c8c, 0xb4f4dc, 0xffffff], veilgold: [0x6a5a8a, 0xc8bce4, 0xfff0c0, 0xffffff], wood: [0x4a2c28, 0xa8745a, 0xf0d8b0, 0xffffff] });
Object.assign(JOB_INK, { gravelady: 'funeral', lastrite: 'veilgold' });
Object.assign(SKILL_INK, { coffin: 'wood', snatch: 'wood', bury: 'funeral', wraith: 'funeral', 'ult-gravelady': 'funeral', 'ult-lastrite': 'veilgold' });
const CASKET_ART = { gravelady: 'casketJade', lastrite: 'casketIvory' };

// 관을 도형으로 그린다. a는 머리가 향하는 쪽, long은 길이
function drawCoffin(pen, x, y, a, long, ink, alpha = 1) {
  const shape = (k, color) => pen.fillStyle(color, alpha).fillPoints([[.5, .2], [.24, .34], [-.5, .19], [-.5, -.19], [.24, -.34], [.5, -.2]].map(([d, w]) => spot(x, y, a, d * long * k, w * long * k)), true);
  const bar = (d0, d1, w, color) => pen.fillStyle(color, alpha).fillPoints([spot(x, y, a, d0 * long, w * long), spot(x, y, a, d1 * long, w * long), spot(x, y, a, d1 * long, -w * long), spot(x, y, a, d0 * long, -w * long)], true);
  shape(1.12, 0x1a1016); shape(1, ink[1]); shape(.8, ink[0]);
  bar(-.26, .34, .035, 0xffd75e); bar(.14, .21, .15, 0xffd75e);
}
// 작은 유령
function drawWraith(pen, x, y, t, seed, ink, alpha = 1) {
  const bob = Math.sin(t * 7 + seed) * 3, cx = Math.round(x), cy = Math.round(y - 12 + bob), u = DOT;
  pen.fillStyle(ink[2], alpha).fillRect(cx - 3 * u, cy - 4 * u, 6 * u, 2 * u).fillRect(cx - 4 * u, cy - 3 * u, 8 * u, 7 * u);
  for (let i = 0; i < 3; i++) pen.fillRect(cx + (i * 3 - 4) * u, cy + 4 * u, 2 * u, (1 + (Math.floor(t * 8 + i + seed) % 2)) * u);
  pen.fillStyle(0x10282c, alpha).fillRect(cx - 2 * u, cy - u, 1.4 * u, 2 * u).fillRect(cx + u, cy - u, 1.4 * u, 2 * u);
}

const MARTA = {
  readyCaskets() { // 판을 새로 시작할 때
    for (const q of this.caskets || []) q.o.destroy();
    this.caskets = []; this.wraiths = []; this.load = 0; this.lid = 0; this.dragged = 0; this.hauledFrom = null; this.haulTo = Math.PI / 2; this.reburst = [];
    if (this.work === 'undertaker') this.addCasket();
  },
  addCasket() {
    const p = this.player, i = this.caskets.length;
    this.caskets.push({ i, x: p.x, y: p.y + 40, th: this.haulTo, w: 0, r: 40, spin: 0, turn: 1, quick: 0, wait: 0, trail: [], hit: new Map(), o: this.add.image(p.x, p.y, 'casket').setScale(1 / RES) });
  },
  // 사슬 길이와 관의 크기
  chain(i = 0) { return CONFIG.coffin.reach * this.reachRate() * (1 + this.perk('longer')) * (i ? 1.35 : 1); },
  casketSize() { return (1 + this.sk('coffin', 'size')) * (1 + this.perk('swell') * Math.min(1, this.load / this.loadNeed())) * (1 + this.stats.range * .5); },
  loadNeed() { return CONFIG.bury.need - this.sk('bury', 'less'); },
  burySize() { return CONFIG.bury.blast * this.reachRate() * (1 + this.sk('bury', 'blast')) * (1 + this.perk('wider')); },

  /* ---------- 끌려오는 관 ---------- */
  // 관이 한동안 느렸으면 스스로 한 바퀴 휘두른다. 가까이에 몬스터가 있을 때만
  selfSwing() {
    const [q] = this.caskets;
    if (!q || this.dragged < .25 || !this.nearest(this.chain() + 60).length) return false;
    for (const v of this.caskets) this.whip(v, TAU, CONFIG.coffin.spin, 'coffin');
    return true;
  },
  whip(q, angle, rate, k) { q.spin = angle; q.rate = rate * (this.sk('coffin', 'slow') ? 1 - this.sk('coffin', 'slow') * .5 : 1); q.k = k; if (Math.abs(q.w) > .5) q.turn = Math.sign(q.w); q.hit.clear(); },
  // 대시로 잡아채기: 관이 크게 반 바퀴 돈다
  snatchBox(d) {
    if (this.work !== 'undertaker') return;
    if (!this.stats.snatch) { const lid = this.stuffed(); if (lid) this.openLid(lid); return; }
    const back = Math.atan2(-d.y, -d.x), hurl = this.sk('snatch', 'hurl'), lid = this.stuffed();
    if (hurl) { this.flingBox(this.caskets[0], back + Math.PI); this.caskets[0].fling.lid = lid; } else if (lid) this.openLid(lid);
    for (const q of hurl ? this.caskets.slice(1) : this.caskets) { const off = Phaser.Math.Angle.Wrap(back - q.th); if (Math.abs(off) > .4) { q.w = 0; q.turn = Math.sign(off); } this.whip(q, Math.PI * (1 + this.sk('snatch', 'turn')), CONFIG.snatch.spin, 'snatch'); }
    sound('snatch');
  },
  haul(dt) {
    if (this.work !== 'undertaker' || this.result || dt <= 0) return;
    const p = this.player, c = CONFIG.coffin, from = this.hauledFrom || { x: p.x, y: p.y }, vx = (p.x - from.x) / dt, vy = (p.y - from.y) / dt, moving = Math.hypot(vx, vy) > 12;
    this.hauledFrom = { x: p.x, y: p.y };
    if (moving) this.haulTo = Math.atan2(-vy, -vx);
    const pace = this.pace() * (1 - this.sk('coffin', 'slow')), before = this.kills;
    let calm = true;
    for (const q of this.caskets) {
      const old = { x: q.x, y: q.y }, big = q.spin > 0 ? q.k === 'snatch' ? 1.35 : 1.12 : 1;
      if (q.fling) { this.flying(q, dt); if (this.result) return; }
      else if (q.spin > 0) { const step = Math.min(q.spin, q.rate * this.pace() * dt); q.th += q.turn * step; q.spin -= step; q.w = q.turn * q.rate * .55; }
      else {
        const off = Phaser.Math.Angle.Wrap(this.haulTo + (q.i ? .5 : 0) - q.th);
        q.w += ((moving ? c.pull * pace * off : 0) - (moving ? c.drag : 4) * q.w) * dt;
        q.th += q.w * dt;
      }
      if (!q.fling) q.r += (this.chain(q.i) * big - q.r) * Math.min(1, 9 * dt);
      q.x = p.x + Math.cos(q.th) * q.r; q.y = p.y + 8 + Math.sin(q.th) * q.r;
      const speed = Math.hypot(q.x - old.x, q.y - old.y) / dt;
      q.quick += (speed - q.quick) * Math.min(1, 20 * dt);
      if (q.quick > c.fast * .75) calm = false;
      q.trail.unshift({ x: q.x, y: q.y }); if (q.trail.length > 9) q.trail.pop();
      this.bump(q, old);
      if (this.result) return;
      if (this.sk('coffin', 'wraith') && (q.wait -= dt) <= 0 && q.quick > 60) { q.wait = CONFIG.wraith.every; this.wraiths.push({ x: q.x, y: q.y, left: CONFIG.wraith.time, age: 0, seed: this.fxCount = (this.fxCount + 41) % 97 }); if (this.wraiths.length > CONFIG.wraith.most) this.wraiths.shift(); }
    }
    this.dragged = calm ? this.dragged + dt : 0;
    this.countSweep(before);
    this.flyWraiths(dt);
    if (this.result) return;
    for (const v of this.reburst.splice(0)) { if ((v.in -= dt) > 0) { this.reburst.push(v); continue; } this.buryBlast(v.x, v.y, v.rate); if (this.result) return; }
    if (this.stats.bury && !this.sk('bury', 'hold') && this.load >= this.loadNeed()) this.openLid();
  },
  // 관이 지나간 자리의 몬스터를 친다. 빠를수록 세다
  bump(q, old) {
    const c = CONFIG.coffin, k = q.fling || q.spin > 0 && q.k === 'snatch' ? 'snatch' : 'coffin', size = c.size * this.casketSize(), force = clamp(q.quick / c.fast, c.least, c.top), damage = this.damage(k) * force, t = this.time_;
    if (q.hit.size > 80) q.hit.clear();
    for (const g of [...this.goblins]) {
      if (g.z || g.hp <= 0 || q.hit.get(g) > t || Math.abs(g.x - q.x) > 200 || offLine(g, old, q) > size + g.r) continue;
      q.hit.set(g, t + c.gap);
      this.strike(g, damage * (q.fling && g.big ? 1 + this.sk('snatch', 'heft') : 1), Math.atan2(g.y - this.player.y, g.x - this.player.x), (.3 + .5 * force) * (1 + this.sk('coffin', 'push')), k);
      if (force > .9) this.shake = Math.max(this.shake, 4);
      if (this.result) return;
    }
  },
  flyWraiths(dt) {
    const c = CONFIG.wraith;
    for (const v of [...this.wraiths]) {
      v.age += dt;
      if ((v.left -= dt) <= 0) { this.wraiths.splice(this.wraiths.indexOf(v), 1); continue; }
      let g = null, best = c.sight;
      for (const o of this.goblins) { const d = Math.hypot(o.x - v.x, o.y - v.y); if (d < best && !o.z && o.hp > 0) { best = d; g = o; } }
      if (!g || v.age < .25) continue;
      const a = Math.atan2(g.y - v.y, g.x - v.x);
      v.x += Math.cos(a) * c.speed * dt; v.y += Math.sin(a) * c.speed * dt;
      if (best > g.r + 14) continue;
      this.wraiths.splice(this.wraiths.indexOf(v), 1);
      this.strike(g, this.damage('wraith'), a, .4, 'wraith');
      if (this.result) return;
    }
  },

  /* ---------- 입관 ---------- */
  // 관으로 쓰러뜨린 몬스터가 담긴다
  mourn(g) { if (this.work === 'undertaker' && this.stats.bury && ['coffin', 'snatch', 'wraith'].includes(this.lastBlow)) this.load += g.big ? 5 : 1; },
  // 보스에게 준 피해로도 찬다
  mournBoss(g, real, k) { if (this.work === 'undertaker' && this.stats.bury && k !== 'bury' && this.bossMax && BOSSES.includes(g.type)) this.load += real / this.bossMax * 100 * CONFIG.bury.boss; },
  openLid(rate = 1) {
    const [q] = this.caskets;
    this.load = 0; this.lid = .5;
    this.buryBlast(q.x, q.y, rate);
    if (!this.result && this.sk('bury', 'again')) this.reburst.push({ in: .5, x: q.x, y: q.y, rate: this.sk('bury', 'again') });
  },
  buryBlast(x, y, rate) {
    const r = this.burySize(), damage = this.damage('bury') * rate, before = this.kills;
    this.flare('burial', x, y, { r, ink: this.inkOf('bury') });
    this.shake = Math.max(this.shake, 13); sound('bury'); sound('explode');
    for (const g of this.within(x, y, r)) { this.strike(g, damage, Math.atan2(g.y - y, g.x - x), 1.2, 'bury'); if (this.result) return; }
    this.countSweep(before);
  },

  /* ---------- 그림 ---------- */
  drawChain(pen, x0, y0, x1, y1, sag = 10) {
    const d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.floor(d / 9));
    for (let i = 1; i < n; i++) { const k = i / n, s = i % 2 ? 5 : 4; pen.fillStyle(0x1c1a24, 1).fillRect(x0 + (x1 - x0) * k - s / 2 - 1, y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * sag - s / 2 - 1, s + 2, s + 2).fillStyle(i % 2 ? 0xc6cedc : 0x7c8598, 1).fillRect(x0 + (x1 - x0) * k - s / 2, y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * sag - s / 2, s, s); }
  },
  drawCaskets() {
    if (this.work !== 'undertaker') return;
    const p = this.player, over = this.arc, ground = this.ground, t = this.time_, ink = this.inkOf('coffin'), soul = this.tone(GLOW.funeral), full = Math.min(1, this.load / this.loadNeed()), size = this.casketSize();
    for (const q of this.caskets) {
      const force = clamp(q.quick / CONFIG.coffin.fast, 0, 1.6), r = CONFIG.coffin.size * size;
      ground.fillStyle(0x0c0a10, .45).fillEllipse(q.x, q.y + 12, r * 2, r * .9);
      if (force > .55 && q.trail?.length > 2) { // 휘두른 자국
        const side = (k, i) => { const v = q.trail[i], a = Math.atan2(v.y - p.y, v.x - p.x), w = r * .95 * (1 - i / q.trail.length); return { x: v.x + Math.cos(a) * w * k, y: v.y + Math.sin(a) * w * k }; };
        const n = q.trail.length - 1;
        for (const [m, color, alpha] of [[1, 0, .45], [.7, 1, .6], [.35, 2, .8]]) over.fillStyle(ink[color], alpha * Math.min(1, (force - .4) * 1.4)).fillStrip?.(Array.from({ length: n }, (_, i) => side(m, i + 1)), Array.from({ length: n }, (_, i) => side(-m, i + 1)));
      }
      this.drawChain(over, p.x, p.y + 2, q.x - Math.cos(q.th) * r * .8, q.y - Math.sin(q.th) * r * .8, 12 * Math.max(0, 1 - force));
      const beat = full > .8 ? Math.sin(t * 24) * 2 * full : 0;
      q.o?.setTexture(this.shotSkin(CASKET_ART[this.job] || 'casket')).setPosition(q.x + beat, q.y).setRotation(q.th - Math.PI / 2).setScale(size / RES).setDepth(q.y).setVisible(true);
      if (full && !q.i) this.light(q.x, q.y, 40 + 60 * full, soul[1], .25 + .5 * full);
    }
    const [q] = this.caskets;
    if (q && this.stats.bury) { // 관 위의 눈금
      const w = 34, y = q.y - 34 * size;
      over.fillStyle(0x150f1a, .9).fillRect(q.x - w / 2 - 2, y - 2, w + 4, 8).fillStyle(full > .8 && Math.sin(t * 16) > 0 ? soul[3] : soul[1], 1).fillRect(q.x - w / 2, y, w * full, 4);
    }
    for (const v of this.wraiths) { const s = Math.min(1, v.left * 2, v.age * 5); drawWraith(over, v.x, v.y, t, v.seed, soul, .85 * s); }
  },
};

Object.assign(PAINT, {
  // 뚜껑이 열리며 터지는 관: 둥근 빛과 솟아오르는 유령
  burial: { life: .8, wide: true, light: [1.6, 1], over(pen, f, k, x, y) {
    const r = f.r * settle(ramp(k, 0, .35)), gone = ramp(k, .4, 1), [deep, mid, light, white] = f.ink;
    band(pen, x, y, r, 0, TAU, 32, deep, .55 * (1 - gone), () => r * (.62 + .3 * gone));
    band(pen, x, y, r * .97, 0, TAU, 32, mid, .7 * (1 - gone), () => r * (.8 + .15 * gone));
    pen.lineStyle(DOT * 2.4 * (1 - gone) + 1, light, 1 - gone).strokeCircle(x, y, r).lineStyle(DOT * 1.4, white, 1 - gone).strokeCircle(x, y, r * .9);
    if (k < .2) pen.fillStyle(white, 1).fillCircle(x, y, f.r * .4 * (1 - k * 5));
    for (let i = 0; i < 7; i++) { const a = TAU * i / 7 + f.seed, d = r * (.35 + .5 * noise(i, f.seed)); drawWraith(pen, x + Math.cos(a) * d, y + Math.sin(a) * d * .8 - 60 * k, f.age, i, f.ink, 1 - gone); }
  }, ground(pen, f, k, x, y) { pen.fillStyle(f.ink[0], .5 * (1 - k)).fillCircle(x, y, f.r * settle(ramp(k, 0, .35))); } },
});

Object.assign(ULT, {
  // 관들의 원무: 관 여러 개가 사슬에 묶여 크게 돈다
  gravelady: {
    start(u) { u.turn = 0; u.hit = new Map(); },
    run(u, dt) {
      const p = this.player, { c } = u, r = c.ring * settle(Math.min(1, u.age * 2.5)), t = this.time_;
      u.turn += TAU / c.turn * dt;
      const spots = Array.from({ length: c.count }, (_, i) => spot(p.x, p.y, u.turn + TAU * i / c.count, r));
      for (const g of [...this.goblins]) {
        if (g.z || g.hp <= 0 || u.hit.get(g) > t || !spots.some(q => inside(g, q.x, q.y, c.size + g.r))) continue;
        u.hit.set(g, t + c.every);
        this.ultHit(g, c.rate, Math.atan2(g.y - p.y, g.x - p.x), .9);
        this.shake = Math.max(this.shake, 4);
        if (this.result) return;
      }
      every(u, dt, .42, () => sound('coffin'));
    },
    draw(u, over, ground) {
      const p = this.player, { c } = u, r = c.ring * settle(Math.min(1, u.age * 2.5)), s = Math.min(1, u.left * 4), ink = this.tone(GLOW.funeral), n = c.count;
      this.dim(ground, .22 * s);
      ground.fillStyle(ink[0], .3 * s).fillCircle(p.x, p.y, r + 34).lineStyle(DOT * 1.6, ink[1], .7 * s).strokeCircle(p.x, p.y, r);
      for (let i = 0; i < n; i++) {
        const a = (u.turn || 0) + TAU * i / n, q = spot(p.x, p.y, a, r);
        band(over, p.x, p.y, r + 30, a - .75, a - .08, 10, ink[1], .5 * s, w => r + 30 - 58 * w);
        band(over, p.x, p.y, r + 30, a - .5, a - .08, 8, ink[2], .6 * s, w => r + 30 - 16 * w);
        this.drawChain(over, p.x, p.y, q.x - Math.cos(a) * 26, q.y - Math.sin(a) * 26, 0);
        drawCoffin(over, q.x, q.y, a + Math.PI, 66, ink, s);
      }
      this.light(p.x, p.y, r * 1.3, ink[1], .6 * s);
    },
  },
  // 장례식: 거대한 관이 솟아 몬스터를 빨아들인 뒤 닫히고 터진다
  lastrite: {
    start(u) { return this.crowdAt(u, u.c.reach, u.c.blast * .7); },
    run(u, dt) {
      const { c, x, y } = u;
      if (u.age < c.rise) return;
      if (!u.up) { u.up = true; this.shake = 12; sound('slam'); this.flare('scorch', x, y, { r: 110, ink: this.tone(GLOW.veilgold) }); }
      if (u.age < c.close) {
        for (const g of this.within(x, y, c.pull)) if (!g.big && g.state !== 'down') { const dx = x - g.x, dy = y - g.y, d = Math.hypot(dx, dy) || 1, v = Math.min(c.speed, d * 6); g.stun = Math.max(g.stun, .12); g.vx = dx / d * v; g.vy = dy / d * v; }
        return;
      }
      if (!u.shut) { u.shut = true; this.shake = 8; sound('snatch'); }
      if (u.age < c.boom || u.done) return;
      u.done = true;
      const before = this.kills;
      this.flare('burial', x, y, { r: c.blast, ink: this.tone(GLOW.veilgold) });
      this.flare('wave', x, y, { r: c.blast * 1.2, ink: this.tone(GLOW.veilgold) });
      this.freeze = .09; this.shake = 20; sound('bury'); sound('explode');
      for (const g of this.within(x, y, c.blast)) { this.ultHit(g, c.rate, Math.atan2(g.y - y, g.x - x), 1.8); if (this.result) return; }
      this.countSweep(before);
    },
    draw(u, over, ground) {
      const { c, x, y } = u, ink = this.tone(GLOW.veilgold), up = settle(ramp(u.age, 0, c.rise)), open = u.age > c.rise && u.age < c.close, s = u.done ? Math.max(0, 1 - (u.age - c.boom) * 5) : 1, beat = u.shut && !u.done ? Math.sin(u.age * 70) * 4 : 0;
      this.dim(ground, .35 * Math.min(1, u.left * 3));
      if (!u.done) {
        ground.fillStyle(0x0a0710, .7).fillEllipse(x, y + 10, 170 * up, 80 * up).lineStyle(DOT * 1.6, ink[1], .8).strokeCircle(x, y, c.blast * up);
        if (open) for (let i = 0; i < 18; i++) { const k = (u.age * 1.5 + noise(i, 3)) % 1, a = TAU * noise(i, 7) + k * 1.8, q = spot(x, y, a, c.pull * (1 - k)), e = spot(x, y, a + .14, c.pull * (1 - k) + 34); over.lineStyle(DOT * 1.8, ink[i % 2 ? 1 : 2], k).lineBetween(q.x, q.y, e.x, e.y); } // 빨려 드는 바람
      }
      if (!s) return;
      const cy = y - 78 * up + 10;
      drawCoffin(over, x + beat, cy, -Math.PI / 2, 190 * up, ink, s);
      if (open) { drawCoffin(over, x, cy, -Math.PI / 2, 146, [0x0a0710, 0x1c1430], 1); drawCoffin(over, x + 88, cy + 6, -Math.PI / 2 + .22, 180, ink, 1); for (let i = 0; i < 3; i++) drawWraith(over, x - 22 + i * 22, cy + 14 * Math.sin(u.age * 5 + i * 2), u.age, i, ink, .9); }
      this.light(x, y, c.blast, ink[1], .6);
    },
  },
});
