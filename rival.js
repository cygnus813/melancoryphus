// 경쟁전의 규칙: 골렘과 포탑, 무작위 엘리트와 보스, 버틴 시간, 포인트. game.js의 Arena에 더해진다. 숫자는 config.js의 rival
// this.rival은 경쟁하는 방({ id, name })이고, 보통 판에서는 null이다. this.stay는 버틴 시간(초)으로 보스가 있는 동안에는 멈춘다
const { rival: RULE } = CONFIG;
const landOf = place => CONFIG.places[place] || eventLand(place) || duoLand(place) || RULE.land;
const minutesAfter = s => s.bossesDown ? Math.max(0, s.stay - RULE.bossEvery) / 60 : 0; // 첫 보스를 쓰러뜨린 뒤 지난 시간(분)

const RIVAL = {
  startRival() {
    Object.assign(this, { stay: 0, points: 0, bossesDown: 0, elitesSeen: 0, nextElite: RULE.eliteEvery, nextBoss: RULE.bossEvery, lastElite: '', lastBoss: '' });
    if (this.rival) this.hard = { name: RULE.name, damage: RULE.damage, health: RULE.health };
  },
  // 첫 보스가 쓰러진 뒤부터 끝없이 강해진다
  rivalPower() {
    const m = minutesAfter(this), { after } = RULE;
    this.hard.damage = RULE.damage * after.damage ** m;
    this.hard.health = RULE.health * after.health ** m;
  },
  rivalStep(dt) {
    if (this.result) return;
    if (!this.boss) this.stay += dt;
    this.rivalPower();
    for (const g of this.goblins) g.covered = false;
    for (const g of this.goblins) if (g.type === 'golemWard') for (const o of this.goblins) if (o.type !== 'golemWard' && !o.big && Math.hypot(o.x - g.x, o.y - g.y) < CONFIG.golemWard.aura + o.r) o.covered = true;
    this.moveTraps(dt);
  },
  rivalSchedule() {
    if (this.boss) return;
    if (this.stay >= this.nextBoss) {
      this.stay = this.nextBoss; // 멈추는 시간은 누구에게나 같다
      while (this.nextElite <= this.nextBoss) this.nextElite += RULE.eliteEvery; // 보스와 겹치는 엘리트는 나오지 않는다
      this.nextBoss += RULE.bossEvery;
      return this.rivalBoss();
    }
    if (this.stay >= this.nextElite) { this.nextElite += RULE.eliteEvery; this.rivalElite(); }
  },
  // 바로 앞에 나온 것은 빼고 무작위로 고른다
  another(types, last) { const list = types.filter(t => t !== last); return list[Math.floor(Math.random() * list.length)]; },
  bigHealth() { return RULE.health * RULE.after.big ** minutesAfter(this); },
  addGolem(type, x, y, health) {
    const { healthPerPoint, strength, radius, speed } = CONFIG[type];
    return this.addEnemy(type, x, y, { hp: Math.round(health * healthPerPoint * this.bigHealth()), strength, r: radius, speed });
  },
  rivalElite() {
    const { types, health, more } = RULE.elites, type = this.lastElite = this.another(types, this.lastElite), hp = health + more * this.elitesSeen++;
    if (type === 'gTwin') {
      const a = this.addGolem(type, ...this.spawnPoint(), hp * CONFIG.gTwin.half), b = this.addGolem(type, ...this.spawnPoint(), hp * CONFIG.gTwin.half);
      a.twin = b; b.twin = a; b.second = true;
    } else this.addGolem(type, ...this.spawnPoint(), hp);
    this.say(`${withSubject(CONFIG[type].name)} 나타났다!`);
    sound('roar');
  },
  // 남은 골렘이 모두 사라지고(경험치와 포인트 없음) 보스가 떨어진다. 버틴 시간이 멈춘다
  rivalBoss() {
    this.clearGoblins();
    for (const o of this.orbs) o.pull = true;
    const { arena } = CONFIG, { types, more } = RULE.bosses, p = this.player, type = this.lastBoss = this.another(types, this.lastBoss), c = CONFIG[type], side = p.x < arena.width / 2 ? 1 : -1;
    this.boss = this.addGolem(type, clamp(p.x + 230 * side, 80, arena.width - 80), clamp(p.y, 80, arena.height - 80), c.health * (1 + more * this.bossesDown));
    this.bossMax = this.boss.maxHp;
    this.startJump(this.boss, this.boss.x, this.boss.y, 1.6, { drop: true, r: CONFIG.lord.landRadius, damage: CONFIG.lord.landDamage });
    $('boss-name').textContent = c.name;
    this.say(`${withSubject(c.name)} 나타났다! 시간이 멈춘다`);
    sound('roar');
  },
  rivalBossDown(g) {
    this.boss = null; this.bossMax = 0; this.bossesDown++;
    this.clearGoblins(); // 보스가 부른 것도 함께 사라진다
    this.freeze = .25; this.shake = 14;
    this.burst(g.x, g.y - 30, 0xf2c230, 40);
    this.give(g, CONFIG[g.type].points);
    this.drop(g.x, g.y, 'shardRare', { value: 25 });
    this.drop(g.x + 26, g.y + 8, 'potionBig', { heal: RULE.bosses.potion });
    this.spawnIn = 2.5;
    this.say(this.bossesDown === 1 ? '골렘이 점점 강해진다!' : '골렘이 더 강해진다!');
    sound('promote');
  },
  give(g, n) { this.points += n; if (g.big) this.number(g.x, g.y - 60, `포인트 +${n}`, '#8ff0e0'); },
  // 쓰러진 골렘이 주는 것. 보스가 있는 동안에는 시간을 끌어 모으지 못하도록 아무것도 주지 않는다
  rivalKill(g) {
    if (BOSSES.includes(g.type)) return this.rivalBossDown(g);
    const c = CONFIG[g.type];
    if (g.type === 'golemBomb') this.later(g.x, g.y, c.blast.lastRadius, 0, c.blast.last, g.strength * c.blast.damage);
    if (g.twin) { const o = g.twin; g.twin = o.twin = null; if (this.goblins.includes(o)) { o.alone = true; o.speed *= c.rage; o.state = 'chase'; o.t = .5; this.say('남은 쌍둥이가 분노했다!'); } }
    if (this.boss) return;
    this.give(g, c.points);
    this.drop(g.x, g.y, g.big ? 'shardRare' : c.shards ? 'shardBig' : 'shard', { value: c.shards || 1 });
    if (g.big && !g.alone && g.type === 'gTwin') return; // 쌍둥이의 물약은 마지막 하나가 준다
    if (g.big) this.drop(g.x + 26, g.y + 8, 'potionBig', { heal: CONFIG.potionHeal });
    else if (Math.random() < CONFIG.smallPotion.chance) this.drop(g.x + 12, g.y + 6, 'potion', { heal: CONFIG.smallPotion.heal });
  },

  /* ---------- 일반 골렘 ---------- */
  rivalWave() { return RULE.waves[Math.min(Math.floor(this.stay / 60), RULE.waves.length - 1)]; },
  rivalPerMinute() {
    const { waves } = RULE, t = this.stay / 60, i = Math.min(Math.floor(t), waves.length - 1), next = waves[Math.min(i + 1, waves.length - 1)];
    return waves[i].perMinute + (next.perMinute - waves[i].perMinute) * Math.min(1, t - i);
  },
  addRivalGolem() {
    const list = RULE.mix.filter(m => this.stay >= m.from && (!m.most || this.goblins.filter(g => g.type === m.type).length < m.most));
    let at = Math.random() * list.reduce((sum, m) => sum + m.weight, 0);
    const { type } = list.find(m => (at -= m.weight) < 0) || list[0];
    if (type === 'turret') return this.addTurret();
    return this.addSmall(type, ...this.spawnPoint());
  },
  // 포탑은 화면 안의 조금 떨어진 곳에 솟는다. left가 다 되면 저절로 무너진다
  addTurret(x, y) {
    const { arena } = CONFIG, p = this.player, a = rand(0, TAU), far = rand(210, 330);
    x ??= clamp(p.x + Math.cos(a) * far, 60, arena.width - 60); y ??= clamp(p.y + Math.sin(a) * far, 60, arena.height - 60);
    const g = this.addSmall('turret', x, y);
    Object.assign(g, { state: 'guard', t: 1.4, left: CONFIG.turret.life, fixed: { x, y } });
    this.burst(x, y, 0x98a4b2, 14);
    return g;
  },
  turretAct(g, dt) {
    const c = CONFIG.turret;
    if ((g.left -= dt) <= 0) { // 점수 없이 무너진다
      this.goblins.splice(this.goblins.indexOf(g), 1); g.shadow.destroy(); this.burst(g.x, g.y - 10, 0x98a4b2, 14); this.fallen(g);
      return;
    }
    if (g.t > 0) return;
    if (g.state !== 'aim') { g.state = 'aim'; g.t = c.draw; g.a = this.toPlayer(g).a; return; }
    for (let i = 0; i < c.count; i++) this.fire(g, c.key, g.a + (i - (c.count - 1) / 2) * c.spread, c.arrow.speed, c.arrow.size, Math.round(g.strength * c.arrow.damage));
    g.state = 'guard'; g.t = c.rest * rand(.85, 1.2);
  },
  golemRAct(g) { this.archerAct(g); },
  // 폭발 골렘: 다가와서 부풀다가 터진다. 맞아 쓰러져도 잠시 뒤 터진다 (rivalKill)
  golemBombAct(g) {
    const { blast: c } = CONFIG.golemBomb;
    if (g.state === 'chase') { if (this.toPlayer(g).d < c.near && !g.stun) { g.state = 'windup'; g.t = c.windup; g.mark = { x: g.x, y: g.y, r: c.radius, k: 0 }; } return; }
    Object.assign(g.mark, { x: g.x, y: g.y, k: 1 - Math.max(0, g.t) / c.windup });
    if (g.t > 0) return;
    this.goblins.splice(this.goblins.indexOf(g), 1); g.shadow.destroy();
    sound('explode'); this.burst(g.x, g.y - 10, 0xff8a3a, 24); this.fallen(g);
    this.slam(g.mark, g.strength * c.damage);
  },
  // 순간이동 골렘: 캐릭터 곁에 표시를 남기고 그 자리로 옮겨 와 내려친다
  golemBlinkAct(g) {
    const { blink: c } = CONFIG.golemBlink;
    if (g.state === 'windup') {
      g.mark.k = 1 - Math.max(0, g.t) / c.windup;
      if (g.t > 0) return;
      this.burst(g.x, g.y - 14, 0xc8a8ff, 12);
      g.x = g.mark.x; g.y = g.mark.y;
      this.burst(g.x, g.y - 14, 0xff9af0, 12);
      this.slam(g.mark, g.strength * c.damage);
      g.mark = null; g.state = 'rest'; g.t = .7;
    } else if (g.t > 0) return;
    else if (g.state === 'rest') { g.state = 'chase'; g.t = c.every * rand(.8, 1.3); }
    else if (this.toPlayer(g).d < 420) { const [x, y] = this.aimNear(g, c.spread); g.state = 'windup'; g.t = c.windup; g.mark = { x, y, r: c.radius, k: 0 }; sound('dive'); }
  },

  /* ---------- 엘리트 ---------- */
  gMirrorAct(g) {
    const c = CONFIG.gMirror;
    if (g.t > 0) return;
    if (g.state === 'chase') { g.state = 'shine'; g.t = c.shine; sound('freeze'); }
    else if (g.state === 'shine') { g.state = 'charge'; g.t = g.chargeTime = .5; }
    else if (g.state === 'charge') { this.ring(g, 'shardlet', c.ring.count, this.toPlayer(g).a + rand(-1, 1), c.ring.hole, c.ring.speed, c.ring.size, c.ring.damage); this.rest(g, c.rest); }
    else { g.state = 'chase'; g.t = c.chase; }
  },
  // 빛나는 동안 맞으면 파편을 되쏜다
  reflect(g) {
    const { shot, every } = CONFIG.gMirror;
    if (g.state !== 'shine' || this.time_ < (g.backAt || 0)) return;
    g.backAt = this.time_ + every;
    this.fire(g, 'shardlet', this.toPlayer(g).a + rand(-.16, .16), shot.speed, shot.size, shot.damage);
  },
  gMagnetAct(g, dt) {
    const c = CONFIG.gMagnet, p = this.player, { arena } = CONFIG;
    if (g.state === 'windup') {
      Object.assign(g.mark, { k: 1 - Math.max(0, g.t) / c.windup });
      const dx = g.x - p.x, dy = g.y - p.y, d = Math.hypot(dx, dy) || 1;
      if (d < c.reach && !this.immune && !p.dash) { p.x = clamp(p.x + dx / d * c.pull * dt, PLAYER_R, arena.width - PLAYER_R); p.y = clamp(p.y + dy / d * c.pull * dt, PLAYER_R, arena.height - PLAYER_R); }
      if (g.t > 0) return;
      this.slam(g.mark, c.damage);
      g.mark = null;
      return this.rest(g, c.rest);
    }
    if (g.t > 0) return;
    if (g.state === 'rest') { g.state = 'chase'; g.t = c.chase; }
    else if (this.toPlayer(g).d < c.near) { g.state = 'windup'; g.t = c.windup; g.mark = { x: g.x, y: g.y, r: c.radiusOf, k: 0 }; sound('charge'); }
  },
  // 하나는 쫓아오고 다른 하나는 캐릭터의 반대편으로 돌아가, 둘 사이의 번개 줄로 가둔다
  gTwinAct(g, dt) {
    const c = CONFIG.gTwin, o = g.twin, p = this.player, { arena } = CONFIG;
    if (!o) { // 혼자 남으면 돌진한다
      if (g.state === 'flank') { g.state = 'chase'; g.t = .5; }
      if (g.state === 'chase') { if (g.t <= 0 && this.toPlayer(g).d < c.rush.near) this.aimRush(g); }
      else if (g.state === 'rest') { if (g.t <= 0) { g.state = 'chase'; g.t = .9; } }
      else this.rushing(g, dt);
      return;
    }
    if (!g.second) return;
    g.state = 'flank';
    const a = Math.atan2(p.y - o.y, p.x - o.x), tx = clamp(p.x + Math.cos(a) * 170, g.r, arena.width - g.r), ty = clamp(p.y + Math.sin(a) * 170, g.r, arena.height - g.r), dx = tx - g.x, dy = ty - g.y, d = Math.hypot(dx, dy) || 1;
    if (d > 12) { const v = Math.min(d, g.speed * CONFIG.speedPerPoint * 1.25 * this.slowed(g) * dt); g.x += dx / d * v; g.y += dy / d * v; g.walk += dt * 8; }
    if (this.twinBeam(g)) this.struck((x, y, r) => this.nearLine(x, y, o.x, o.y, g.x, g.y) < c.beam.half + r, c.beam.damage);
  },
  twinBeam(g) { const o = g.twin; return !!o && Math.hypot(o.x - g.x, o.y - g.y) < CONFIG.gTwin.beam.most && Math.sin(this.time_ * 1.8) > -.55; }, // 잠깐씩 끊긴다
  gDrillerAct(g, dt) {
    const c = CONFIG.gDriller;
    if (g.state === 'under') {
      if (!this.follows(g, c.dive.warn, dt)) return;
      this.slam(g.mark, c.dive.damage);
      const turn = rand(0, TAU), { rocks } = c;
      for (let j = 0; j < rocks.arms; j++) for (let i = 1; i <= rocks.count; i++) { const a = turn + TAU * j / rocks.arms, far = c.dive.radius * .6 + i * rocks.apart; this.later(g.x + Math.cos(a) * far, g.y + Math.sin(a) * far, rocks.radius, i * rocks.every, rocks.time, rocks.damage); }
      g.z = 0; g.mark = null;
      return this.rest(g, c.rest);
    }
    if (g.t > 0) return;
    if (g.state === 'chase') this.sink(g);
    else if (g.state === 'sink') Object.assign(g, { state: 'under', t: c.dive.time, z: .01, burn: null, mark: { x: g.x, y: g.y, r: c.dive.radius, k: 0 } });
    else { g.state = 'chase'; g.t = c.chase; }
  },
  // 땅속에서 따라온다. warn초 전부터는 멈춰서 솟을 자리를 보여 주고, 솟을 때 true
  follows(g, warn, dt) {
    const { mark } = g, p = this.player, { arena } = CONFIG;
    if (g.t > warn) { const k = 1 - Math.exp(-4 * dt); mark.x += (p.x - mark.x) * k; mark.y += (p.y - mark.y) * k; mark.k = 0; } else mark.k = 1 - Math.max(0, g.t) / warn;
    g.x = clamp(mark.x, g.r, arena.width - g.r); g.y = clamp(mark.y, g.r, arena.height - g.r);
    return g.t <= 0;
  },
  gForgeAct(g) {
    const c = CONFIG.gForge, { arena } = CONFIG, p = this.player;
    if (g.t > 0) return;
    if (g.state === 'chase') { g.state = 'charge'; g.t = g.chargeTime = c.windup; }
    else if (g.state === 'charge') {
      g.turn = ((g.turn ?? -1) + 1) % 3;
      if (g.turn === 0) for (let i = 0; i < c.small; i++) { const a = TAU * i / c.small + rand(0, 1); this.addSmall('golemS', clamp(g.x + Math.cos(a) * 48, 20, arena.width - 20), clamp(g.y + Math.sin(a) * 48, 20, arena.height - 20)).stun = .5; }
      else if (g.turn === 1 && this.few('turret', c.turrets)) this.addTurret();
      else { sound('enemyShot'); for (let i = 0; i < c.lob.count; i++) { const a = rand(0, TAU), far = i ? rand(.7, 1.2) * c.lob.apart : 0; this.later(p.x + Math.cos(a) * far, p.y + Math.sin(a) * far, c.lob.radius, i * .14, c.lob.time, c.lob.damage); } }
      this.rest(g, c.rest);
    } else { g.state = 'chase'; g.t = c.chase; }
  },

  /* ---------- 보스 ---------- */
  // 쉬고 다시 쫓는 부분은 모두 같다. 공격할 차례면 true
  readyBoss(g, c) {
    if (g.state === 'landed') { this.rest(g, 1); return false; }
    if (g.t > 0) return false;
    if (g.state === 'rest') { g.state = 'chase'; g.t = c.chase; return false; }
    return true;
  },
  raged(g) { return g.hp < g.maxHp * CONFIG[g.type].rageBelow; },
  gTitanAct(g) {
    const c = CONFIG.gTitan, { d, a } = this.toPlayer(g), rage = this.raged(g), p = this.player;
    if (g.state === 'windup') {
      if (g.cone) { if (this.swung(g, c.sweep.damage)) this.rest(g, c.rest * .7); return; }
      g.mark.k = 1 - Math.max(0, g.t) / g.mark.time;
      if (g.t > 0) return;
      this.slam(g.mark, c.quake.damage);
      g.mark = null;
      this.quake(g, c.quake);
      if (--g.quakes > 0) this.stomp(g, c.quake.again); else this.rest(g, c.rest);
      return;
    }
    if (!this.readyBoss(g, c)) return;
    if (g.state === 'charge') {
      const { rain } = c, n = rain.count + (rage ? 5 : 0);
      for (let i = 0; i < n; i++) { const b = rand(0, TAU), far = Math.sqrt(Math.random()) * rain.spread; this.later(p.x + Math.cos(b) * far, p.y + Math.sin(b) * far, rain.radius, i * rain.every, rain.time, rain.damage); }
      return this.rest(g, c.rest + .8);
    }
    if (d < c.near && !(g.odd = !g.odd)) return this.wind(g, a, c.sweep, c.sweep.windup);
    if (g.turn = !g.turn) { g.quakes = rage ? 3 : 2; this.stomp(g, c.quake.windup); }
    else { g.state = 'charge'; g.t = g.chargeTime = .7; }
  },
  stomp(g, time) { g.state = 'windup'; g.t = time; g.mark = { x: g.x, y: g.y, r: 95, k: 0, time }; },
  // 퍼지는 충격파. 고리의 틈으로 빠져나가야 한다
  quake(g, c) {
    const turn = rand(0, TAU);
    this.traps.push({ kind: 'wave', x: g.x, y: g.y, r: 80, speed: c.speed, far: c.far, half: c.half, gaps: Array.from({ length: c.gaps }, (_, i) => turn + TAU * i / c.gaps), gap: c.gap, damage: c.damage });
  },
  gPrismAct(g) {
    const c = CONFIG.gPrism, { a } = this.toPlayer(g), rage = this.raged(g), p = this.player;
    if (!this.readyBoss(g, c)) return;
    if (g.state === 'beam') return this.rest(g, c.rest);
    if (g.state !== 'charge') { g.state = 'charge'; g.t = g.chargeTime = .5; return; }
    g.turn = ((g.turn ?? -1) + 1) % 3;
    if (g.turn === 0) {
      const { beam } = c, count = beam.count + (rage ? 1 : 0);
      this.traps.push({ kind: 'beam', from: g, x: g.x, y: g.y, a: a + Math.PI / count, count, age: 0, warn: beam.warn, time: beam.time, turn: beam.turn * (Math.random() < .5 ? -1 : 1), flip: rage, length: beam.length, half: beam.half, damage: beam.damage });
      sound('ult');
      g.state = 'beam'; g.t = beam.warn + beam.time;
    } else if (g.turn === 1) {
      const { cage } = c, hole = Math.floor(rand(0, cage.count)), open = rage ? 1 : 2;
      for (let i = 0; i < cage.count; i++) if ((i - hole + cage.count) % cage.count >= open) { const b = TAU * i / cage.count; this.later(p.x + Math.cos(b) * cage.far, p.y + Math.sin(b) * cage.far, cage.radius, 0, cage.time, cage.damage); }
      this.later(p.x, p.y, cage.center, cage.wait, cage.time, cage.damage);
      this.rest(g, c.rest + .5);
    } else {
      const { fan } = c;
      for (let j = 0; j < (rage ? 2 : 1); j++) for (let i = 0; i < fan.count + j; i++) this.fire(g, 'shardlet', a + (i / (fan.count + j - 1) - .5) * fan.spread, fan.speed * (1 - j * .28), fan.size, fan.damage);
      this.rest(g, c.rest);
    }
  },
  gMagmaAct(g, dt) {
    const c = CONFIG.gMagma, { a } = this.toPlayer(g), rage = this.raged(g), p = this.player;
    if (g.state === 'aim' || g.state === 'rush') {
      if (g.state === 'rush') { g.trail = (g.trail || 0) + c.rush.speed * dt; if (g.trail > c.lava.apart) { g.trail = 0; this.pools.push({ x: g.x, y: g.y + 8, r: c.lava.radius, left: c.lava.time, poison: true, lava: true }); } }
      if (this.rushing(g, dt)) { if (--g.rushes > 0) this.aimRush(g); else this.rest(g, c.rest); }
      return;
    }
    if (!this.readyBoss(g, c)) return;
    if (g.state !== 'charge') { g.state = 'charge'; g.t = g.chargeTime = c.windup; return; }
    if (g.odd = !g.odd) { g.rushes = c.rushes + (rage ? 1 : 0); return this.aimRush(g); }
    // 땅이 한 줄 걸러 갈라지고, 이어서 나머지 줄이 갈라진다
    const { lanes } = c, turn = rand(0, Math.PI), nx = -Math.sin(turn), ny = Math.cos(turn), shift = Math.random() < .5 ? 0 : 1;
    for (let j = 0; j < (rage ? 3 : 2); j++) for (let i = 0; i < lanes.count; i++) {
      const off = ((i - (lanes.count - 1) / 2) * 2 + (j + shift) % 2) * lanes.wide;
      this.traps.push({ kind: 'lane', x: p.x + nx * off - Math.cos(turn) * lanes.length / 2, y: p.y + ny * off - Math.sin(turn) * lanes.length / 2, a: turn, length: lanes.length, half: lanes.wide / 2 - 3, age: -j * lanes.again, time: lanes.time, damage: lanes.damage });
    }
    sound('roar');
    this.rest(g, c.rest + lanes.time + (rage ? 2 : 1) * lanes.again);
  },
  gClockAct(g) {
    const c = CONFIG.gClock, rage = this.raged(g);
    if (!this.readyBoss(g, c)) return;
    if (g.state === 'dial') return this.rest(g, c.rest);
    if (g.state !== 'charge') { g.state = 'charge'; g.t = g.chargeTime = c.windup; return; }
    g.turn = ((g.turn ?? -1) + 1) % 2;
    if (g.turn === 0) { // 시계판: 안전한 칸이 한 칸씩 돌아간다
      const { dial } = c, times = dial.times + (rage ? 2 : 0), start = Math.floor(rand(0, dial.parts)), way = Math.random() < .5 ? 1 : -1, safe = dial.safe - (rage ? 1 : 0);
      for (let j = 0; j < times; j++) for (let i = 0; i < dial.parts; i++) if (((i - start - way * j * 2) % dial.parts + dial.parts) % dial.parts >= safe) this.traps.push({ kind: 'pie', x: g.x, y: g.y, a: (i + .5) * TAU / dial.parts, half: Math.PI / dial.parts, r: dial.reach, age: -j * dial.again, time: dial.time, damage: dial.damage });
      g.state = 'dial'; g.t = dial.time + (times - 1) * dial.again;
      sound('charge');
    } else {
      const { mines } = c;
      for (let i = 0; i < mines.count + (rage ? 4 : 0); i++) this.dangers.push({ x: 0, y: 0, r: mines.radius, k: 0, time: mines.time, age: -i * mines.every, damage: mines.damage, chase: true, rim: [0xc9574a, 0xffe4d0] });
      if (this.few('turret', c.turrets)) this.addTurret();
      this.rest(g, c.rest + 1.2);
    }
  },

  /* ---------- 바닥의 함정: 충격파, 광선, 갈라지는 땅, 시계판 ---------- */
  nearLine(px, py, x, y, x2, y2) { const dx = x2 - x, dy = y2 - y, k = clamp(((px - x) * dx + (py - y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(px - x - dx * k, py - y - dy * k); },
  // 닿은 캐릭터와 소환체를 다치게 한다. inside(x, y, 반지름)
  struck(inside, damage) {
    const p = this.player;
    for (const m of this.standing()) if (!m.hurt && inside(m.x, m.y, m.r * .5)) this.hurtMinion(m, damage);
    if (!this.result && !this.immune && !p.hurt && inside(p.x, p.y, PLAYER_R * .5)) this.playerHit(damage);
  },
  moveTraps(dt) {
    const wrap = Phaser.Math.Angle.Wrap;
    this.traps = this.traps.filter(t => {
      if (this.result) return false;
      if (t.kind === 'wave') {
        t.r += t.speed * dt;
        this.struck((x, y, r) => { const d = Math.hypot(x - t.x, y - t.y); return Math.abs(d - t.r) < t.half + r * .5 && !t.gaps.some(a => Math.abs(wrap(Math.atan2(y - t.y, x - t.x) - a)) < t.gap); }, t.damage);
        return t.r < t.far;
      }
      t.age += dt;
      if (t.kind === 'beam') {
        if (t.from.hp <= 0) return false;
        if (t.age < t.warn) return true;
        const on = t.age - t.warn, way = t.flip && on > t.time / 2 ? -1 : 1;
        t.a += t.turn * way * Math.min(1, on * 2) * dt;
        for (let i = 0; i < t.count; i++) { const a = t.a + TAU * i / t.count; this.struck((x, y, r) => this.nearLine(x, y, t.x, t.y, t.x + Math.cos(a) * t.length, t.y + Math.sin(a) * t.length) < t.half + r, t.damage); }
        return on < t.time;
      }
      if (t.age < t.time) return true;
      this.shake = Math.max(this.shake, 8); sound('slam');
      if (t.kind === 'lane') this.struck((x, y, r) => { const dx = x - t.x, dy = y - t.y, f = dx * Math.cos(t.a) + dy * Math.sin(t.a); return f > 0 && f < t.length && Math.abs(dy * Math.cos(t.a) - dx * Math.sin(t.a)) < t.half + r * .3; }, t.damage);
      else this.struck((x, y) => Math.hypot(x - t.x, y - t.y) < t.r && Math.abs(wrap(Math.atan2(y - t.y, x - t.x) - t.a)) < t.half, t.damage);
      this.traces.push({ ...t, gone: 0 });
      return false;
    });
  },
  // 표시는 다른 위험 표시와 같은 붉은색. 안쪽이 다 차면 터진다
  drawTraps(dt) {
    const pen = this.ground, over = this.arc, red = 0xd8344a, hot = 0xff4a3a, rim = 0xff8a70, t0 = this.time_;
    const strip = ({ x, y, a, length }, w, far = length) => [[0, w], [far, w], [far, -w], [0, -w]].map(([d, s]) => ({ x: x + Math.cos(a) * d - Math.sin(a) * s, y: y + Math.sin(a) * d + Math.cos(a) * s }));
    this.traces = this.traces.filter(t => {
      const k = (t.gone += dt) / .25;
      if (k >= 1) return false;
      pen.fillStyle(0xffd0a8, .75 * (1 - k)).fillPoints(t.kind === 'lane' ? strip(t, t.half * (1 - k * .6)) : fan(t, t.r), true);
      return true;
    });
    for (const t of this.traps) {
      if (t.kind === 'wave') {
        for (let i = 0; i < t.gaps.length; i++) {
          const from = t.gaps[i] + t.gap, to = t.gaps[(i + 1) % t.gaps.length] + (i === t.gaps.length - 1 ? TAU : 0) - t.gap, arc = Array.from({ length: 15 }, (_, n) => { const a = from + (to - from) * n / 14; return { x: t.x + Math.cos(a) * t.r, y: t.y + Math.sin(a) * t.r }; });
          pen.lineStyle(t.half * 2, red, .5).strokePoints(arc, false).lineStyle(t.half, hot, .8).strokePoints(arc, false).lineStyle(DOT * 1.6, 0xffe0c0, 1).strokePoints(arc, false);
        }
        continue;
      }
      if (t.age < 0) continue;
      if (t.kind === 'beam') {
        const on = t.age >= t.warn, k = Math.min(1, t.age / t.warn);
        for (let i = 0; i < t.count; i++) {
          const line = { x: t.x, y: t.y, a: t.a + TAU * i / t.count, length: t.length }, flick = 1 + Math.sin(t0 * 40 + i) * .14;
          if (!on) pen.fillStyle(red, .2).fillPoints(strip(line, t.half), true).fillStyle(hot, .45).fillPoints(strip(line, t.half, t.length * k), true);
          else { over.fillStyle(red, .55).fillPoints(strip(line, t.half * 1.3 * flick), true).fillStyle(0xff7a8a, .9).fillPoints(strip(line, t.half * .8 * flick), true).fillStyle(0xffffff, 1).fillPoints(strip(line, t.half * .32), true); }
        }
        continue;
      }
      const k = Math.min(1, t.age / t.time), full = t.kind === 'lane' ? strip(t, t.half) : fan(t, t.r), fill = t.kind === 'lane' ? strip(t, t.half * k) : fan(t, t.r * k);
      pen.fillStyle(red, .2).fillPoints(full, true).fillStyle(hot, .36).fillPoints(fill, true).lineStyle(DOT * 1.4, rim, .9).strokePoints(full, true, true);
    }
    for (const g of this.goblins) {
      if (g.type === 'golemWard') { // 지켜 주는 범위
        const r = CONFIG.golemWard.aura;
        pen.fillStyle(0x8fd0ff, .07).fillCircle(g.x, g.y, r).lineStyle(DOT, 0x8fd0ff, .4 + Math.sin(t0 * 4) * .15).strokeCircle(g.x, g.y, r);
      }
      if (g.covered) over.lineStyle(DOT, 0x9fdcff, .8).strokeEllipse(g.x, g.y - g.r * .4, g.r * 2.7, g.r * 3);
      if (g.state === 'shine') { const w = 1 + Math.sin(t0 * 14) * .08; over.fillStyle(0xd8f6ff, .16).fillEllipse(g.x, g.y - 22, 112 * w, 124 * w).lineStyle(DOT * 1.6, 0xffffff, .95).strokeEllipse(g.x, g.y - 22, 112 * w, 124 * w); }
      if (g.type === 'gMagnet' && g.state === 'windup') for (let i = 0; i < 3; i++) { const r = CONFIG.gMagnet.reach * (1 - (t0 * .9 + i / 3) % 1); pen.lineStyle(DOT * 1.4, 0xffd23f, .15 + .45 * (1 - r / CONFIG.gMagnet.reach)).strokeCircle(g.x, g.y, r); }
      if (g.second && g.twin) {
        const o = g.twin, on = this.twinBeam(g), n = 10, zig = w => Array.from({ length: n + 1 }, (_, i) => { const k = i / n, s = i % n ? (noise(i, Math.floor(t0 * 18)) - .5) * w : 0, a = Math.atan2(g.y - o.y, g.x - o.x); return { x: o.x + (g.x - o.x) * k - Math.sin(a) * s, y: o.y - 12 + (g.y - o.y) * k + Math.cos(a) * s }; });
        if (on) over.lineStyle(DOT * 4, red, .6).strokePoints(zig(26), false).lineStyle(DOT * 2, 0xffb08a, 1).strokePoints(zig(18), false).lineStyle(DOT * .9, 0xffffff, 1).strokePoints(zig(18), false);
        else over.lineStyle(DOT, 0xffb08a, .3).lineBetween(o.x, o.y - 12, g.x, g.y - 12);
      }
    }
  },
};
