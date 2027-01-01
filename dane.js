// 데인(떠돌이 용병). 숫자는 crew-data.js의 arms, grab, lastblow와 armsmaster, breaker
// this.crew: arm 든 무기, left 남은 횟수, spare 등에 멘 무기, ground 떨어진 무기 { x, y, arm, age }, count 다음 무기까지 잡은 수, idle 무기 없이 지난 시간, by 무기마다 잡은 수, broken 부순 수, fresh 달인의 남은 횟수
Object.assign(GLOW, { freelance: [0x5c4424, 0xc8a060, 0xffecc0, 0xffffff], armory: [0x3a4a6c, 0x9cb4e0, 0xf0f6ff, 0xffffff], wreck: [0x7a3410, 0xf08030, 0xffdc90, 0xffffff] });
Object.assign(JOB_INK, { armsmaster: 'armory', breaker: 'wreck' });
Object.assign(SKILL_INK, { arms: 'freelance', grab: 'freelance', lastblow: 'wreck', armshot: 'freelance', shrapnel: 'freelance', 'ult-armsmaster': 'armory', 'ult-breaker': 'wreck' });
Object.assign(TRAILS, { armThrown: ['line', 8, 'freelance'], armBolt: ['line', 5, 'freelance'], armShard: ['line', 6, 'fire'] });
Object.assign(FLYING, { grab: 'armThrown', armshot: 'armBolt', shrapnel: 'armShard' });
CONFIG.armshot = { ...PLAIN, rate: 1, reach: 320, speed: 820, size: 14 };
CONFIG.shrapnel = { ...PLAIN, rate: 1, reach: 220, speed: 640, size: 15 };
CREW_EXTRA.push('armshot', 'shrapnel');
Object.assign(EFFECTS, {
  armThrown: { ink: { w: '#ffffff', g: '#c6d2e0', G: '#8294ae', y: '#d99a2b', l: '#7a4a28' }, art: ['...y.........', 'llyyggggggw..', 'llyyGGGGGGGww', '...y.........'] },
  armBolt: { ink: { l: '#8a5a34', w: '#ffffff', g: '#c6d2e0', r: '#c8a060' }, art: ['r.......g.', 'rlllllllgw', 'r.......g.'] },
  armShard: { ink: { w: '#ffffff', g: '#c6d2e0', G: '#8294ae', f: '#ff9c3c' }, art: ['.ggw..', 'fgggww', 'fGGGg.', '.GG...'] },
});
const ARMS = ['sword', 'spear', 'axe', 'xbow'];

CREW.freelance = {
  blank: () => ({ arm: 'sword', left: CONFIG.arms.uses, spare: null, ground: [], count: 0, idle: 0, by: { sword: 0, spear: 0, axe: 0, xbow: 0 }, broken: 0, fresh: 0 }),
  show() { const c = this.crew; return { arm: c.arm, left: c.left, spare: c.spare, ground: c.ground }; },
  goals() { return { four: Math.min(...Object.values(this.crew.by)), broken: this.crew.broken }; },
  pace(k) { return k === 'arms' ? CONFIG.arms.interval / CONFIG.arms.kinds[this.crew.arm].interval : 1; },
  held() { return { weapon: 'dane' + this.crew.arm, hand: this.crew.arm === 'xbow' ? [8, 15] : [8, 16] }; },
  acts: { arms() { return this.useArm(); } },
  tend(dt) {
    const c = this.crew, p = this.player, a = CONFIG.arms;
    for (const q of c.ground) q.age += dt;
    c.idle = c.ground.length ? 0 : c.idle + dt;
    if (c.idle > a.late) { c.idle = 0; this.dropArm(...Object.values(spot(p.x, p.y, Math.random() * TAU, 130))); }
    const near = c.ground.find(q => inside(q, p.x, p.y, CONFIG.grab.near + (p.dash ? 8 : -10)));
    if (near && (p.dash || c.arm === 'fist')) this.takeArm(near);
  },
  slay(g) {
    const c = this.crew, need = Math.max(5, CONFIG.arms.drop - this.sk('grab', 'luck'));
    if (c.arm !== 'fist') c.by[c.arm]++;
    c.count += g.big ? 6 : 1;
    if (c.count >= need) { c.count = 0; this.dropArm(g.x, g.y); }
  },
  hit(b, g) { if (b.k === 'grab' && this.sk('lastblow', 'smash') && !b.boomed) { b.boomed = true; this.burstArm(g.x, g.y, this.sk('lastblow', 'smash')); } },
  draw(over, ground) {
    const c = this.crew, p = this.player, t = this.time_, ink = this.inkOf('arms');
    for (const q of c.ground) {
      const up = 5 + Math.sin(t * 4 + q.x) * 3 + 40 * (1 - ramp(q.age, 0, .25));
      ground.fillStyle(ink[1], .3).fillEllipse(q.x, q.y + 12, 46, 20).lineStyle(DOT * 1.4, ink[2], .6 + .4 * Math.sin(t * 5)).strokeEllipse(q.x, q.y + 12, 46, 20);
      this.drawArm(over, q.x, q.y - up, q.arm, -.9, 1.15);
      this.light(q.x, q.y, 46, ink[2], .5);
      const d = Math.hypot(q.x - p.x, q.y - p.y); // 멀리 있는 무기는 화살표로
      if (d > 300 && c.arm === 'fist') { const a = Math.atan2(q.y - p.y, q.x - p.x), at = (f, s) => spot(p.x + Math.cos(a) * 54, p.y + Math.sin(a) * 54, a, f, s); over.fillStyle(0x1a120c, 1).fillPoints([at(14, 0), at(-7, 10), at(-7, -10)], true).fillStyle(ink[2], 1).fillPoints([at(10, 0), at(-4, 6), at(-4, -6)], true); }
    }
    if (p.fall) return;
    if (c.spare) this.drawArm(ground, p.x - (p.flip ? -12 : 12), p.y - 10, c.spare, p.flip ? -2.1 : -1.1, .9);
    if (c.arm !== 'fist') { const most = this.armUses(); pips(over, p.x, p.y - 58, most, c.left, c.left <= 2 ? this.tone(GLOW.fire) : ink); }
  },
};
Object.assign(CREW_KIT, {
  armUses() { return CONFIG.arms.uses + this.sk('arms', 'uses') + this.perk('uses'); },
  dropArm(x, y) {
    const c = this.crew, { arena } = CONFIG;
    if (c.ground.length >= CONFIG.arms.ground) c.ground.shift();
    const rest = ARMS.filter(a => a !== c.arm && !c.ground.some(q => q.arm === a)), list = rest.length ? rest : ARMS; // 되도록 지금 없는 무기
    c.ground.push({ x: clamp(x, 40, arena.width - 40), y: clamp(y, 40, arena.height - 40), arm: list[Math.floor(Math.random() * list.length)], age: 0 });
  },
  takeArm(q) {
    const c = this.crew, p = this.player, old = c.arm;
    c.ground.splice(c.ground.indexOf(q), 1);
    if (old !== 'fist' && this.sk('grab', 'spare') && !c.spare) c.spare = old;
    else if (old !== 'fist') { // 쓰던 것을 던진다
      const g = this.nearest(CONFIG.grab.reach)[0], a = g ? Math.atan2(g.y - p.y, g.x - p.x) : Math.atan2(p.dir?.y || 0, p.dir?.x || 1);
      const b = this.launch('grab', p.x, p.y, a, CONFIG.grab.pierce + this.sk('grab', 'far'));
      if (this.sk('grab', 'far')) b.life *= 1.7;
      sound('chakram');
    }
    this.holdArm(q.arm); sound('grab');
    this.flare('gather', p.x, p.y, { on: p, r: 32, ink: this.inkOf('grab') });
  },
  holdArm(arm) { const c = this.crew; c.arm = arm; c.left = this.armUses(); c.fresh = this.perk('fresh') ? 4 : 0; this.wait.arms = Math.min(this.wait.arms, .15); this.dress(); },
  useArm() {
    const c = this.crew, q = CONFIG.arms.kinds[c.arm], rate = this.reachRate() * (1 + this.sk('arms', 'reach')), p = this.player;
    const damage = this.damage('arms') * q.rate * (c.fresh > 0 ? 1 + this.perk('fresh') : 1), reach = q.reach * rate, ink = c.fresh > 0 ? this.tone(GLOW.armory) : this.inkOf('arms');
    let n;
    if (c.arm === 'spear') n = this.rowStab('arms', { reach, half: q.half, damage, push: .6, ink });
    else if (c.arm === 'xbow') {
      const g = this.nearest(reach)[0];
      if (!g) return false;
      p.aim = Math.atan2(g.y - p.y, g.x - p.x); p.cast = .25;
      const b = this.launch('armshot', p.x, p.y, p.aim, q.pierce); b.damage = damage; b.from = 'arms'; n = 1;
      sound('crossbow');
    } else n = this.sweepCut('arms', { reach, half: q.angle * Math.PI / 360, damage, push: q.push || .5, ink });
    if (!n) return false;
    c.fresh = Math.max(0, c.fresh - 1);
    if (c.arm !== 'fist' && --c.left <= 0) this.breakArm();
    return true;
  },
  breakArm() {
    const c = this.crew, p = this.player;
    c.broken++;
    if (this.stats.lastblow) this.burstArm(p.x + Math.cos(p.aim) * 60, p.y + Math.sin(p.aim) * 60, 1);
    else { this.flare('shatter', p.x + Math.cos(p.aim) * 40, p.y + Math.sin(p.aim) * 40, { r: 26, ink: this.inkOf('arms') }); sound('block'); }
    if (c.spare) { const arm = c.spare; c.spare = null; this.holdArm(arm); } else { c.arm = 'fist'; c.left = 0; this.dress(); }
  },
  burstArm(x, y, rate) {
    const c = CONFIG.lastblow, r = c.blast * this.reachRate() * (1 + this.sk('lastblow', 'wide') + this.perk('wide')), damage = this.damage('lastblow') * rate * (1 + this.perk('crash')), shards = this.sk('lastblow', 'shards');
    this.booms.push({ x, y, r, k: 'lastblow', left: .02, push: 1.3, damage, art: () => {
      this.flare('scorch', x, y, { r, ink: this.tone(GLOW.fire) }); this.flare('blast', x, y, { r, ink: this.inkOf('lastblow') }); this.flare('shatter', x, y, { r: r * .7, ink: this.inkOf('arms') });
      this.shake = Math.max(this.shake, 11); this.freeze = .03; sound('explode');
      if (shards && rate === 1) for (let i = 0; i < c.shards; i++) { const b = this.launch('shrapnel', x, y, TAU * i / c.shards + .2, Infinity); b.damage = damage * shards * .5; b.from = 'lastblow'; }
    } });
  },
  // 떨어진 무기와 등에 멘 무기
  drawArm(pen, x, y, arm, a, s = 1) {
    const at = (f, e) => spot(x, y, a, f * s, e * s), bar = (f0, f1, w, color) => pen.lineStyle(w * s, color, 1).lineBetween(at(f0, 0).x, at(f0, 0).y, at(f1, 0).x, at(f1, 0).y), poly = (color, ...q) => pen.fillStyle(color, 1).fillPoints(q.map(([f, e]) => at(f, e)), true);
    if (arm === 'sword') { bar(-20, -8, 8, 0x1a120c); bar(-19, -9, 4, 0x8a5a34); poly(0x1a120c, [-9, 11], [-3, 11], [-3, 7], [20, 7], [28, 0], [20, -7], [-3, -7], [-3, -11], [-9, -11]); poly(0xdfe8f2, [-3, 4], [19, 4], [25, 0], [-3, 0]); poly(0x8797ad, [-3, 0], [25, 0], [19, -4], [-3, -4]); poly(0xffd75e, [-7, 9], [-5, 9], [-5, -9], [-7, -9]); }
    else if (arm === 'spear') { bar(-30, 18, 8, 0x1a120c); bar(-29, 17, 4, 0xa06c3c); poly(0x1a120c, [14, 9], [36, 0], [14, -9]); poly(0xffffff, [17, 5], [32, 0], [17, 0]); poly(0x8797ad, [17, 0], [32, 0], [17, -5]); }
    else if (arm === 'axe') { bar(-26, 24, 8, 0x1a120c); bar(-25, 23, 4, 0x8a5a34); poly(0x1a120c, [4, 2], [-1, 19], [24, 19], [19, 2]); poly(0xdfe8f2, [7, 3], [3, 16], [20, 16], [16, 3]); poly(0x1a120c, [4, -2], [-1, -19], [24, -19], [19, -2]); poly(0x8797ad, [7, -3], [3, -16], [20, -16], [16, -3]); }
    else { bar(-16, 18, 9, 0x1a120c); bar(-15, 17, 5, 0x8a5a34); pen.lineStyle(7 * s, 0x1a120c, 1).strokePoints([at(0, 20), at(11, 12), at(14, 0), at(11, -12), at(0, -20)]).lineStyle(3.4 * s, 0xc6d2e0, 1).strokePoints([at(0, 20), at(11, 12), at(14, 0), at(11, -12), at(0, -20)]); pen.lineStyle(1.5, 0xffffff, .9).lineBetween(at(0, 19).x, at(0, 19).y, at(-8, 0).x, at(-8, 0).y).lineBetween(at(0, -19).x, at(0, -19).y, at(-8, 0).x, at(-8, 0).y); }
  },
});
Object.assign(ULT, {
  // 무기고: 네 무기가 둘레를 돌며 차례로 휘둘러진다
  armsmaster: {
    start(u) { if (!this.nearest(u.c.reach * 1.5).length) return false; u.n = 0; sound('grab'); },
    run(u, dt) {
      const { c } = u, p = this.player, ink = this.tone(GLOW.armory);
      every(u, dt, c.every, () => {
        const near = this.nearest(c.reach * (u.n % 4 === 3 ? 2 : 1));
        if (!near.length || this.result) { u.n++; return; }
        const arm = ARMS[u.n++ % 4], g = near.find(g => g.big) || near[0], a = p.aim = Math.atan2(g.y - p.y, g.x - p.x), before = this.kills, r = { sword: 165, spear: 230, axe: 150, xbow: 400 }[arm], line = arm === 'spear' || arm === 'xbow', half = arm === 'axe' ? Math.PI : 1.2;
        if (line) this.flare('thrust', p.x, p.y, { on: p, angles: [a], r, half: arm === 'spear' ? 22 : 9, ink }); else this.flare(arm === 'axe' ? 'spin' : 'slash', p.x, p.y, { on: p, a, r, half, side: u.n % 8 < 4 ? 1 : -1, ink });
        sound(line ? 'lance' : 'slash');
        for (const o of this.nearest(r)) { const dx = o.x - p.x, dy = o.y - p.y; if (line ? dx * Math.cos(a) + dy * Math.sin(a) > 0 && Math.abs(dy * Math.cos(a) - dx * Math.sin(a)) < 24 + o.r : Math.abs(Phaser.Math.Angle.Wrap(Math.atan2(dy, dx) - a)) < half + .2) this.ultHit(o, c.rate * (arm === 'axe' ? 1.4 : 1), Math.atan2(dy, dx), .4); if (this.result) return; }
        this.countSweep(before);
      });
    },
    draw(u, over, ground) {
      const p = this.player, ink = this.tone(GLOW.armory), s = Math.min(1, u.left * 3);
      ground.fillStyle(ink[1], .14 * s).fillCircle(p.x, p.y, 110);
      ARMS.forEach((arm, i) => { const a = u.age * 5 + TAU * i / 4, q = spot(p.x, p.y - 8, a, 66 * ramp(u.age, 0, .2)); this.drawArm(over, q.x, q.y, arm, a + 1.2, 1.2 * s); });
      this.light(p.x, p.y, 190, ink[1], .6 * s);
    },
  },
  breaker: {
    start(u) { if (!this.nearest(u.c.reach).length) return false; Object.assign(u, { n: 0, falls: [], from: 1 }); sound('grab'); },
    run(u, dt) { this.rainArms(u, dt, .3, this.tone(GLOW.wreck), 'explode'); },
    draw(u, over, ground) { this.drawArms(u, over, ground, .3, this.tone(GLOW.wreck)); },
  },
});
Object.assign(HEROES, { dane: { weapon: 'danesword', legs: 19, hip: 17, arm: [13, 17], hand: [8, 16], top: 0, cloth: 'Aan',
  ink: { s: '#ecbc94', S: '#c08c68', h: '#a84c28', H: '#dc7c4c', j: '#702c14', b: '#3c2c20', q: '#4a3828', w: '#7c8088', r: '#f0c040', R: '#b98420', a: '#7c6448', A: '#a88c68', n: '#4c3c28', y: '#d0d4dc', k: '#1a1620', K: '#17131c', x: '#8797ad', X: '#5c6880', t: '#5c3a22' }, body: [
    '..............', '....hhhhhh....', '...hHHhhhhj...', '..hHhhhhhhhj..', '.hrrrrrrrrrrj.', '.hhhsssssshhj.', '.hhsssssssshj.', '.hhsssssssshj.', '..hssKssKssj..', '..hssKssKssj..', '..sssssssSss..', '...sshhhsss...', '.xxtwwwwwwAAA.', 'xxXXtRRrraann.', 'xXXaattaaaannn', 'AaaaabttaaaAnn', 'ssaabbyttbaass', 'ss.aaaaaaat.ss', '..aaaaaaaaan..', '..qqqq..qqqq..', '..qqq....qqq..', '.bbbb....bbbb.'] } });
Object.assign(RANK, {
  armsmaster: { cloth: ['#c8d8f8', '#6c84b8', '#34466c'], ink: { w: '#f0f4fc', r: '#dfe8f2', x: '#ffe07a', X: '#c8902c' }, weapon: 'danesword', hand: [8, 16] },
  breaker:    { cloth: ['#e08c5c', '#9c4828', '#54200f'], ink: { w: '#2c2420', r: '#e04830', x: '#4c4450', X: '#2c2830', b: '#1c1614' }, weapon: 'danesword', hand: [8, 16] },
});
const DANE_INK = { s: '#ecbc94', S: '#c08c68', w: '#ffffff', g: '#c6d2e0', G: '#8797ad', l: '#a06c3c', L: '#6c4424', y: '#f0c040', Y: '#b98420' };
Object.assign(WEAPONS, {
  danesword: { grip: [3, 13], swing: 1.35, ink: DANE_INK, art: ['...w...', '..wgG..', '..wgG..', '..wgG..', '..wgG..', '..wgG..', '..wgG..', '..wgG..', '..wgG..', '..wgG..', '..wgG..', 'yyyyYYY', '..ss...', '..ss...', '..lL...', '..yY...'] },
  danespear: { grip: [2, 14], swing: 1.35, ink: DANE_INK, art: ['..w..', '.wgG.', '.wgG.', '.wgG.', 'rrlrr', '..l..', '..L..', '..l..', '..l..', '..l..', '..l..', '..L..', '..ss.', '..ss.', '..l..', '..l..', '..L..'].map(r => r.replaceAll('r', 'y')) },
  daneaxe:   { grip: [4, 13], swing: 1.45, ink: DANE_INK, art: ['.w..l..w.', 'wgg.l.ggw', 'wgGgLgGgw', 'wgGGlGGgw', 'wgGgLgGgw', 'wgg.l.ggw', '.w..l..w.', '....l....', '....L....', '....l....', '....l....', '....ss...', '....ss...', '....l....', '....y....'] },
  danexbow:  { grip: [1.5, 4.5], bow: true, swing: 1, ink: DANE_INK, art: ['..gG......', '...gG.....', '....gG....', 'yllllgGww.', 'LssLLLgGGw', '.ss..gG...', '....gG....', '...gG.....'] },
  danefist:  { grip: [1, 1], swing: 1, ink: DANE_INK, art: ['sss', 'ssS', '.S.'] },
});
COSTUMES.dane = [{ id: 'snowmerc', name: '설원의 용병', cost: 'plain', ink: { a: '#dfe6f0', A: '#ffffff', n: '#98a8c0', w: '#5c84b4', h: '#e0d4bc', H: '#fffaf0', j: '#a89c84', r: '#5c84b4', R: '#34547c', q: '#7c8ca4', b: '#4c5870', t: '#5c84b4', x: '#a8c8e8', X: '#6c90b8' }, weapon: null, over: [] }];
Object.assign(CREW_GOALS, { four: '네 무기로 각각 처치', broken: '부순 무기' });
Object.assign(CREW_LINES, { four: n => `검, 창, 도끼, 석궁으로 각각 ${n}마리 처치`, broken: n => `무기 ${n}개 부수기` });
Object.assign(CREW_CARDS, {
  arms: { name: '주운 무기', skill: true, text: () => `든 무기로 싸웁니다. 검은 넓게, 창은 길게, 도끼는 세게, 석궁은 멀리. ${CONFIG.arms.uses}번 쓰면 부서지고, 새로 주울 때까지 맨손입니다` },
  grab: { name: '집어 들기', skill: true, text: () => `대시로 떨어진 무기 위를 지나면 바꿔 들고, 쓰던 것은 몬스터에게 던집니다. 몬스터를 ${CONFIG.arms.drop}마리 잡을 때마다 무기가 떨어집니다` },
  lastblow: { name: '마지막 일격', skill: true, text: () => '무기를 마지막으로 쓸 때 무기가 부서지며 크게 터집니다. 그 전에 바꿔 들면 터지지 않습니다' },
  armsmaster: { job: true, text: () => { const c = CONFIG.promotions.armsmaster; return `물리 피해 +${percent(c.bonus)}, 무기를 ${c.uses}번 더 쓰고, 새로 든 무기의 처음 네 번은 피해 +${percent(c.fresh)}`; } },
  breaker: { job: true, text: () => { const c = CONFIG.promotions.breaker; return `물리 피해 +${percent(c.bonus)}, 마지막 일격의 피해 +${percent(c.crash)}, 범위 +${percent(c.wide)}`; } },
});
