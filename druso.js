// 드루소(검투사). 숫자는 crew-data.js의 gladius, charger, cheer와 undefeated, crowdking
// this.crew: near 금빛 원 안의 몬스터 수, cheer 환호(0~1), ringed 여덟 마리 이상 사이에서 버틴 시간, cheers 터뜨린 횟수, again 앙코르까지 남은 시간
Object.assign(GLOW, { arena: [0x7a4410, 0xe8a030, 0xffe49a, 0xffffff], laurel: [0x6a5410, 0xf0cc48, 0xfff6c0, 0xffffff], uproar: [0x7a2c10, 0xf0702c, 0xffe08a, 0xffffff] });
Object.assign(JOB_INK, { undefeated: 'laurel', crowdking: 'uproar' });
Object.assign(SKILL_INK, { gladius: 'arena', charger: 'arena', cheer: 'arena', 'ult-undefeated': 'laurel', 'ult-crowdking': 'uproar' });

CREW.arenafighter = {
  blank: () => ({ near: 0, cheer: 0, ringed: 0, cheers: 0, again: 0 }),
  show() { const c = this.crew; return { near: c.near, cheer: c.cheer }; },
  goals() { return { ringed: Math.floor(this.crew.ringed), cheers: this.crew.cheers }; },
  pace(k) {
    if (k !== 'gladius') return 1;
    const c = CONFIG.gladius;
    return 1 + c.each * Math.min(c.most, Math.max(this.crew.near, this.dueling() ? this.sk('gladius', 'duel') : 0));
  },
  rate() { return 1 + this.perk('pride') * Math.min(10, this.crew.near); },
  acts: { gladius() { return !!this.sweepCut('gladius', { reach: this.reach('gladius'), half: this.slashHalf('gladius'), damage: this.damage('gladius'), push: .4 }); } },
  tend(dt) {
    const c = this.crew, p = this.player, q = CONFIG.cheer, in_ = this.within(p.x, p.y, this.stageSize());
    c.near = in_.length * (this.ult?.c.twice && inside(p, this.ult.x, this.ult.y, this.ult.c.radius) ? this.ult.c.twice : 1);
    c.alone = in_.length === 1 || in_.some(g => BOSSES.includes(g.type));
    if (c.near >= 8) c.ringed += dt;
    if (c.again && !(c.again = Math.max(0, c.again - dt))) this.ovation(this.sk('cheer', 'encore'));
    if (!this.stats.cheer) return;
    const more = (1 + this.sk('cheer', 'faster')) * (1 + this.perk('loud'));
    if (c.near >= q.few || in_.some(g => g.big)) c.cheer += q.fill * Math.min(q.busy, Math.max(c.near, in_.some(g => g.big) ? 5 : 0)) * more * dt; else c.cheer = Math.max(0, c.cheer - q.fade * dt);
    if (c.cheer >= 1) { c.cheer = 0; c.cheers++; this.ovation(1); if (this.sk('cheer', 'encore')) c.again = .5; }
  },
  land() {
    const c = CONFIG.charger, { x, y } = this.player, taunt = this.sk('charger', 'taunt'), bash = this.sk('charger', 'bash'), r = c.blast * this.reachRate() * (1 + this.sk('charger', 'wide'));
    this.booms.push({ x, y, r, k: 'charger', left: .01, push: taunt ? .1 : c.push, damage: this.damage('charger'), art: () => {
      this.flare('wave', x, y, { r, ink: this.inkOf('charger') }); this.shake = Math.max(this.shake, 8); sound('clash');
      if (bash) for (const g of this.within(x, y, r)) g.stun = Math.max(g.stun || 0, bash * (g.big ? .4 : 1));
      if (taunt) { // 도발: 둘레의 몬스터를 끌어당긴다
        this.crew.cheer += .1;
        this.flare('gather', x, y, { r: c.call, ink: this.inkOf('charger') });
        for (const g of this.within(x, y, c.call)) if (!g.big) { const a = Math.atan2(y - g.y, x - g.x), d = Math.max(0, Math.hypot(g.x - x, g.y - y) - 70); g.vx += Math.cos(a) * d * 6; g.vy += Math.sin(a) * d * 6; }
      }
    } });
  },
  draw(over, ground) {
    const c = this.crew, p = this.player, ink = this.inkOf('gladius'), r = this.stageSize(), t = this.time_;
    if (p.fall) return;
    const hot = clamp(c.near / CONFIG.gladius.most, 0, 1);
    ground.fillStyle(ink[1], .05 + .1 * hot).fillCircle(p.x, p.y + 8, r);
    for (let i = 0; i < 24; i++) { const a = TAU * i / 24 + t * (.15 + hot * .5); ground.lineStyle(DOT * (1 + hot), ink[hot > .6 ? 2 : 1], .35 + .5 * hot).strokePoints([0, .5, 1].map(k => spot(p.x, p.y + 8, a + k * .16, r))); }
    if (this.stats.cheer) { // 환호 막대
      const w = 54, x = p.x - w / 2, y = p.y - 60;
      over.fillStyle(0x120d18, .8).fillRect(x - 3, y - 3, w + 6, 11).fillStyle(c.cheer > .8 && t % .3 < .15 ? 0xffffff : ink[2], 1).fillRect(x, y, w * clamp(c.cheer, 0, 1), 5);
    }
  },
};
Object.assign(CREW_KIT, {
  stageSize() { return CONFIG.gladius.ring * (1 + this.sk('gladius', 'stage')); },
  dueling() { return !!this.sk('gladius', 'duel') && !!this.crew.alone; },
  ovation(rate) {
    const r = CONFIG.cheer.radius * this.reachRate() * (1 + this.perk('grand')), p = this.player;
    const n = this.sweepCut('cheer', { reach: r, half: Math.PI, damage: this.damage('cheer') * rate, push: 1.1, spin: true });
    this.flare('wave', p.x, p.y, { r, ink: this.inkOf('cheer') }); sound('ovation');
    if (n && this.sk('cheer', 'blood') && !this.result) { const got = this.mend(Math.min(12, Math.round(n * this.sk('cheer', 'blood')))); if (got) this.number(p.x, p.y - 50, '+' + got, '#7dea8c'); }
  },
});
Object.assign(ULT, {
  undefeated: {
    start(u) { u.x = this.player.x; u.y = this.player.y; sound('ovation'); this.flare('pillar', u.x, u.y, { r: 60, ink: this.tone(GLOW.laurel) }); },
    run(u, dt) {
      every(u, dt, u.c.every, () => {
        const before = this.kills;
        this.flare('wave', u.x, u.y, { r: u.c.radius, ink: this.tone(GLOW.laurel) }); this.shake = Math.max(this.shake, 6); sound('clash');
        for (const g of this.within(u.x, u.y, u.c.radius)) { this.ultHit(g, u.c.rate, Math.atan2(u.y - g.y, u.x - g.x), .5); if (this.result) return; }
        this.countSweep(before);
      });
    },
    draw(u, over, ground) {
      const ink = this.tone(GLOW.laurel), r = u.c.radius * ramp(u.age, 0, .35), s = Math.min(1, u.left * 3);
      ground.fillStyle(0xd8b070, .22 * s).fillCircle(u.x, u.y, r).lineStyle(DOT * 5, ink[0], s).strokeCircle(u.x, u.y, r).lineStyle(DOT * 2, ink[2], s).strokeCircle(u.x, u.y, r);
      for (let i = 0; i < 20; i++) { const a = TAU * i / 20, q = spot(u.x, u.y, a, r), h = 26 + 5 * Math.sin(u.age * 9 + i * 2); over.fillStyle(ink[0], s).fillRect(q.x - 6, q.y - h, 12, h).fillStyle(ink[1], s).fillRect(q.x - 4, q.y - h + 3, 5, h - 3).fillStyle(0xffe08a, s).fillRect(q.x - 3, q.y - h - 7 - 3 * noise(i, Math.floor(u.age * 12)), 6, 8); }
      this.light(u.x, u.y, r * 1.1, ink[1], .5 * s);
    },
  },
  crowdking: {
    start(u) { if (!this.nearest(u.c.reach).length) return false; Object.assign(u, { n: 0, falls: [] }); sound('ovation'); },
    run(u, dt) { this.rainArms(u, dt, .24, this.tone(GLOW.uproar), 'thud'); },
    draw(u, over, ground) { this.drawArms(u, over, ground, .24, this.tone(GLOW.uproar)); },
  },
});
// 하늘에서 쏟아지는 무기: 드루소의 열광, 데인의 전부 던져
const ARM_ART = ['armSword', 'armSpear', 'armAxe'];
Object.assign(CREW_KIT, {
  rainArms(u, dt, fall, ink, tune) {
    const { c } = u, p = this.player, { arena } = CONFIG;
    if (u.left > fall + .1) every(u, dt, c.every, () => {
      const near = this.nearest(c.reach), big = near.find(g => g.big), g = u.n++ % 4 === 0 && big ? big : near[Math.floor(noise(u.n, 9) * near.length)], q = g || spot(p.x, p.y, u.n * 2.4, 60 + 240 * noise(u.n, 4));
      u.falls.push({ x: clamp(q.x, 14, arena.width - 14), y: clamp(q.y, 14, arena.height - 14), in: fall, sx: u.from ? p.x : q.x + 60, sy: u.from ? p.y - 20 : q.y - 340, i: u.n });
    });
    for (const q of [...u.falls]) {
      if ((q.in -= dt) > 0) continue;
      u.falls.splice(u.falls.indexOf(q), 1);
      this.flare(u.from ? 'blast' : 'wave', q.x, q.y, { r: c.blast, ink });
      if (q.i % 3 === 0) sound(tune);
      this.shake = Math.max(this.shake, 4);
      for (const g of this.within(q.x, q.y, c.blast)) { this.ultHit(g, c.rate, Math.atan2(g.y - q.y, g.x - q.x), .5); if (this.result) return; }
    }
  },
  drawArms(u, over, ground, fall, ink) {
    const s = Math.min(1, u.left * 3);
    this.dim(ground, .25 * s);
    for (const q of u.falls || []) {
      const k = 1 - q.in / fall, x = q.sx + (q.x - q.sx) * k, y = q.sy + (q.y - q.sy) * k - (u.from ? Math.sin(Math.PI * k) * 90 : 0), a = u.from ? u.age * 22 + q.i : Math.atan2(q.y - q.sy, q.x - q.sx), at = (f, e) => spot(x, y, a, f, e);
      ground.lineStyle(DOT * 1.5, ink[1], .8 * k).strokeCircle(q.x, q.y, u.c.blast * k);
      over.lineStyle(DOT * 2, 0x6a4424, 1).lineBetween(at(-20, 0).x, at(-20, 0).y, at(6, 0).x, at(6, 0).y).fillStyle(0xdfe8f2, 1).fillPoints(q.i % 3 ? [at(0, 5), at(24, 0), at(0, -5)] : [at(2, 13), at(16, 10), at(16, -10), at(2, -13)], true);
    }
    this.light(this.player.x, this.player.y, 200, ink[1], .5 * s);
  },
});

Object.assign(HEROES, { druso: { weapon: 'gladius', legs: 19, hip: 17, arm: [13, 17], hand: [8, 16], top: 0, cloth: 'Aan',
  ink: { s: '#d8a078', S: '#a87450', h: '#8a5c18', H: '#ffe0a0', b: '#7c2424', q: '#8a5030', w: '#ffffff', r: '#ffe8a0', a: '#c89030', A: '#ffd070', n: '#8a5c18', y: '#c83030', Y: '#8c1c1c', k: '#1a1620', K: '#17131c', g: '#4a9c48', G: '#8cd468' }, body: [
    '...yyyyyyyy...', '..yyyyyyyyyy..', '...aaAAaaan...', '..aaAaaaaann..', '..arrrrrrrrn..', '..ahhhhhhhhn..', '..ahsssssshn..', '..asssssssSn..', '..asKssKssSn..', '..asKssKssSn..', '..asssssssSn..', '...sssssSSs...', '..yyyyyyyyYY..', '.AAssssssssS..', 'AAasssbbsssSss', 'AaaaabbaaaaaSS', 'ssaabbyybbaass', 'ss.aaaaaaaa.ss', '..aaaaaaaaan..', '..qqqq..qqqq..', '..qqq....qqq..', '.bbbb....bbbb.'] } });
Object.assign(RANK, {
  undefeated: { cloth: ['#fff3b8', '#f0c03c', '#a87818'], ink: { y: '#f4f0e4', Y: '#b8b0a0', b: '#4a1c6c' }, hat: 'laurels', weapon: 'goldgladius', hand: [8, 16] },
  crowdking:  { cloth: ['#ff9c6c', '#d84c2c', '#7c2414'], ink: { y: '#ffd75e', Y: '#c8882c', r: '#fff3b8' }, hat: 'mohawk', weapon: 'redgladius', hand: [8, 16] },
});
HAT.laurels = [1, 4, 'g.........G', 'Gg.......gG', '.Gg.....gG.'];
HAT.mohawk = [2, -3, '..yyyyyy..', '.yyYyyYyy.', '.yYyyYyyy.'];
const shortArt = ['...w...', '..wwG..', '..wgG..', '..wgG..', '..wgG..', '..wgG..', '..wgG..', '..wgG..', '..wgG..', 'yyyyyYY', '..ss...', '..ss...', '..yY...'];
Object.assign(WEAPONS, {
  gladius:     { grip: [3, 11], swing: 1.35, ink: { s: '#d8a078', S: '#a87450', w: '#ffffff', g: '#c6d2e0', G: '#8797ad', y: '#ffd070', Y: '#8a5c18' }, art: shortArt },
  goldgladius: { grip: [3, 11], swing: 1.35, ink: { s: '#d8a078', S: '#a87450', w: '#ffffff', g: '#ffe78f', G: '#d99a2b', y: '#f4f0e4', Y: '#b8b0a0' }, art: shortArt },
  redgladius:  { grip: [3, 11], swing: 1.35, ink: { s: '#d8a078', S: '#a87450', w: '#fff3b8', g: '#ffa05c', G: '#d8482c', y: '#ffd75e', Y: '#c8882c' }, art: shortArt },
});
Object.assign(TRIM, { goldgladius: 'gGy', redgladius: 'gGy' });
COSTUMES.druso = [{ id: 'seagladiator', name: '바다의 검투사', cost: 'plain', ink: { a: '#2c7c9c', A: '#7cd4e0', n: '#1a4a64', y: '#e8f4f4', Y: '#9cc0c8', r: '#c8f4f0', h: '#1a4a64', b: '#1c3c54', q: '#3c6474' }, weapon: { y: '#7cd4e0', Y: '#2c7c9c', g: '#d8f4f4', G: '#7cb4c4' }, over: [] }];
Object.assign(CREW_GOALS, { ringed: '여덟 마리 사이에서 버틴 초', cheers: '환호' });
Object.assign(CREW_LINES, { ringed: n => `여덟 마리 넘는 떼 사이에서 모두 ${n}초 버티기`, cheers: n => `환호 ${n}번 터뜨리기` });
Object.assign(CREW_CARDS, {
  gladius: { name: '검투', skill: true, text: () => `앞을 벱니다. 금빛 원 안의 몬스터 한 마리마다 ${percent(CONFIG.gladius.each)}씩, ${CONFIG.gladius.most}마리까지 공격이 빨라집니다` },
  charger: { name: '밀고 들어가기', skill: true, text: () => '대시가 끝나는 자리에서 둘레의 몬스터를 크게 밀칩니다' },
  cheer: { name: '환호', skill: true, text: () => `원 안에 몬스터가 ${CONFIG.cheer.few}마리 넘게 있으면 환호가 차고, 가득 차면 저절로 크게 한 바퀴 돌아 벱니다` },
  undefeated: { job: true, text: () => { const c = CONFIG.promotions.undefeated; return `물리 피해 +${percent(c.bonus)}, 방어 +${c.defense}, 원 안의 몬스터 한 마리마다 피해 +${percent(c.pride)}`; } },
  crowdking: { job: true, text: () => { const c = CONFIG.promotions.crowdking; return `물리 피해 +${percent(c.bonus)}, 환호가 ${percent(c.loud)} 빨리 차고 ${percent(c.grand)} 넓어짐`; } },
});
