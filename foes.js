// 늪 입구, 깊은 늪, 묘지의 몬스터와 보스가 움직이는 규칙. game.js의 Arena에 더해진다. 숫자는 config.js에 있다
const FOES = {
  /* ---------- 다시 일어나는 뼈 ---------- */
  // 해골과 해골 왕은 한 번 쓰러져도 뼈 무더기가 되었다가 일어난다. 뼈 무더기는 때릴 수 없고 피해도 주지 않는다
  canRise(g) { return !!CONFIG[g.type].rise && !g.risen && !this.result; },
  collapse(g) {
    Object.assign(g, { risen: true, state: 'down', t: CONFIG[g.type].rise.time, z: .01, hp: 0, mark: null, line: null, cone: null, burn: null, iced: 0, chillLeft: 0, numbLeft: 0 });
    this.burst(g.x, g.y - 10, BLOOD[g.type], g.big ? 40 : 8);
    sound(g.big ? 'slam' : 'bones');
  },
  // 일어나는 중이면 true
  rising(g) {
    if (g.state !== 'down') return false;
    if (g.t > 0) return true;
    Object.assign(g, { z: 0, hp: Math.max(1, Math.round(g.maxHp * CONFIG[g.type].rise.health)), state: 'chase', t: .6 });
    this.burst(g.x, g.y - 10, 0x7df0e0, g.big ? 40 : 6);
    return false;
  },
  undeadAct(g) { this.rising(g); },

  // 유령: 벽을 지나 다가온다. 흐려진 동안에는 빨라지지만 때릴 수도 맞을 수도 없다
  ghostAct(g) {
    const { fade } = CONFIG.ghost;
    if (g.t > 0) return;
    g.faint = !g.faint;
    g.t = g.faint ? fade.time : fade.every * rand(.8, 1.3);
    g.z = g.faint ? .01 : 0;
    g.speed = CONFIG.ghost.speed * (g.faint ? fade.speed : 1);
  },

  // 구울: 웅크렸다가 캐릭터가 있던 곳으로 뛰어든다. 체력이 절반 아래면 두 번 이어서 뛴다
  ghoulAct(g) {
    const { leap } = CONFIG.ghoul, p = g.prey;
    if (g.state === 'landed') { g.state = 'rest'; g.t = --g.jumps > 0 ? .15 : leap.rest; }
    if (g.t > 0) return;
    if (g.state === 'chase') {
      if (this.toPlayer(g).d > leap.near) return;
      g.state = 'charge'; g.t = g.chargeTime = leap.windup; g.jumps = g.hp < g.maxHp * .5 ? 2 : 1;
    } else if (g.state === 'charge') this.startJump(g, p.x, p.y, leap.air, { r: leap.radius, damage: leap.damage, height: 100 });
    else if (g.jumps > 0) { g.state = 'charge'; g.t = g.chargeTime = leap.windup * .6; }
    else { g.state = 'chase'; g.t = 1.2; }
  },

  // 해골 기사: 방패를 들고 다가와 부채꼴로 벤다. 방패를 든 동안에는 피해를 덜 받고, 벤 뒤에는 방패가 내려간다
  guarding(g) { return (g.type === 'knight' && g.state !== 'rest') || g.covered || g.state === 'shine'; },
  knightAct(g) {
    const { slash } = CONFIG.knight, { d, a } = this.toPlayer(g);
    if (g.state === 'windup') { if (this.swung(g, slash.damage)) { g.state = 'rest'; g.t = slash.rest; } }
    else if (g.t > 0) return;
    else if (g.state === 'rest') { g.state = 'chase'; g.t = .5; }
    else if (d < slash.near) this.wind(g, a, slash, slash.windup);
  },

  /* ---------- 보스가 함께 쓰는 동작 ---------- */
  // 부채꼴을 보여 주고 time초 뒤에 벤다
  wind(g, a, { reach, angle }, time) { g.state = 'windup'; g.t = time; g.cone = { x: g.x, y: g.y, a, r: reach, half: angle * Math.PI / 360, k: 0, time }; },
  swung(g, damage) {
    g.cone.k = 1 - g.t / g.cone.time;
    if (g.t > 0) return false;
    this.cleave(g.cone, damage);
    g.cone = null;
    return true;
  },
  rest(g, time) { g.state = 'rest'; g.t = time; },
  // 바닥의 원. wait초 뒤에 나타나고, 터질 때 after를 한다
  later(x, y, r, wait, time, damage, after) {
    const { arena } = CONFIG;
    if (x > 0 && y > 0 && x < arena.width && y < arena.height) this.dangers.push({ x, y, r, k: 0, time, age: -wait, damage, after, rim: [0xc9574a, 0xffe4d0] });
  },
  few(type, most) { return this.goblins.filter(g => g.type === type).length < most; },
  poison(x, y, { radius, time }) { this.pools.push({ x, y, r: radius, left: time, poison: true }); },
  // 둥글게 퍼지는 탄. gap 쪽은 비어 있다
  ring(g, key, count, gap, hole, speed, size, damage) {
    for (let i = 0; i < count; i++) { const a = TAU * i / count; if (Math.abs(Phaser.Math.Angle.Wrap(a - gap)) > hole / 2) this.fire(g, key, a, speed, size, damage); }
  },

  /* ---------- 보스 ---------- */
  // 늪 두꺼비: 긴 혀로 직선을 때리고, 맞으면 끌어당긴 뒤 배로 내려찍는다. 빗나가면 한동안 쉰다. 번갈아 멀리 뛰어 웅덩이를 남긴다
  toadAct(g, dt) {
    const { toad: c } = CONFIG, p = this.player, rage = g.hp < g.maxHp * c.rageBelow;
    g.lick = Math.max(0, (g.lick || 0) - dt);
    if (g.state === 'landed') { if (g.leapt) this.pools.push({ x: g.x, y: g.y + 10, r: c.puddle.radius, left: c.puddle.time }); this.rest(g, g.leapt ? c.rest : .9); g.leapt = false; }
    if (g.state === 'aim') {
      g.line.k = 1 - g.t / c.tongue.windup;
      if (g.t > 0) return;
      const { x, y, a, length } = g.line, dx = p.x - x, dy = p.y - y, f = dx * Math.cos(a) + dy * Math.sin(a), off = Math.abs(dy * Math.cos(a) - dx * Math.sin(a));
      const caught = f > 0 && f < length && off < c.tongue.half + PLAYER_R * .6 && !this.immune && !this.result;
      sound('lick');
      g.lick = .3; g.lickTo = { x: x + Math.cos(a) * (caught ? f : length), y: y + Math.sin(a) * (caught ? f : length) };
      for (const m of this.standing()) { const mx = m.x - x, my = m.y - y, mf = mx * Math.cos(a) + my * Math.sin(a); if (mf > 0 && mf < length && Math.abs(my * Math.cos(a) - mx * Math.sin(a)) < c.tongue.half + m.r) this.hurtMinion(m, c.tongue.damage); }
      g.line = null; g.licks--;
      if (caught) {
        this.playerHit(c.tongue.damage);
        p.yank = { x: x + Math.cos(a) * (g.r + 26), y: y + Math.sin(a) * (g.r + 26), left: .22 };
        g.licks = 0; g.state = 'windup'; g.t = c.belly.windup; g.mark = { x: g.x, y: g.y, r: c.belly.radius, k: 0 };
      } else this.rest(g, g.licks > 0 ? .25 : c.rest);
      return;
    }
    if (g.state === 'windup') {
      g.mark.k = 1 - g.t / c.belly.windup;
      if (g.t > 0) return;
      this.slam(g.mark, c.belly.damage);
      g.mark = null;
      return this.rest(g, c.rest);
    }
    if (g.t > 0) return;
    if (g.state === 'charge') { g.leapt = true; this.startJump(g, ...this.aimNear(g, 60), c.leap.air, { r: c.leap.radius, damage: c.leap.damage }); }
    else if (g.licks > 0) this.aimLick(g);
    else if (g.state === 'rest') { g.state = 'chase'; g.t = c.chase; }
    else if (g.odd = !g.odd) { g.licks = rage ? 2 : 1; this.aimLick(g); }
    else { g.state = 'charge'; g.t = g.chargeTime = c.leap.windup; }
  },
  aimLick(g) {
    const { tongue } = CONFIG.toad;
    g.state = 'aim'; g.t = tongue.windup;
    g.line = { x: g.x, y: g.y, a: this.toPlayer(g).a, length: tongue.length, half: tongue.half, k: 0 };
  },

  // 심연의 슬라임: 독을 뱉거나, 땅속에 숨어 쫓아오다가 발밑에서 솟아오르며 독 방울을 흩뿌린다
  abyssAct(g, dt) {
    const { abyss: c, arena } = CONFIG, p = this.player, rage = g.hp < g.maxHp * c.rageBelow;
    if (g.state === 'landed') this.rest(g, 1);
    if (g.state === 'under') { // 멈출 때까지는 캐릭터를 따라다닌다
      const { mark } = g, locked = g.t < c.dive.warn;
      if (!locked) { const k = 1 - Math.exp(-4 * dt); mark.x += (p.x - mark.x) * k; mark.y += (p.y - mark.y) * k; mark.k = 0; } else mark.k = 1 - g.t / c.dive.warn;
      g.x = clamp(mark.x, g.r, arena.width - g.r); g.y = clamp(mark.y, g.r, arena.height - g.r);
      if (g.t > 0) return;
      g.z = 0; g.mark = null;
      this.slam(mark, c.dive.damage);
      this.burst(g.x, g.y - 20, 0xa45ad0, 30);
      this.ring(g, 'glob', c.ring.count, rand(0, TAU), c.ring.hole, c.ring.speed, c.ring.size, c.ring.damage);
      if (--g.dives > 0) this.rest(g, .5); else this.rest(g, c.rest);
      return;
    }
    if (g.t > 0) return;
    if (g.state === 'sink') { Object.assign(g, { state: 'under', t: c.dive.time, z: .01, burn: null, mark: { x: g.x, y: g.y, r: c.dive.radius, k: 0 } }); return; }
    if (g.dives > 0) return this.sink(g);
    if (g.state === 'rest') { g.state = 'chase'; g.t = c.chase; }
    else if (g.state === 'charge') {
      for (let i = 0; i < c.spit.count; i++) {
        const b = rand(0, TAU), far = i ? rand(.7, 1.25) * c.spit.apart : 0;
        this.later(p.x + Math.cos(b) * far, p.y + Math.sin(b) * far, c.spit.radius, i * .18, c.spit.time, c.spit.damage, m => this.poison(m.x, m.y, c.puddle));
      }
      sound('enemyShot');
      this.rest(g, c.rest * .7);
    } else if (g.odd = !g.odd) { g.dives = rage ? 2 : 1; this.sink(g); }
    else { g.state = 'charge'; g.t = g.chargeTime = c.spit.windup; }
  },
  sink(g) { g.state = 'sink'; g.t = .5; sound('dive'); this.burst(g.x, g.y + 10, 0x40559c, 20); },

  // 묘지기: 가까우면 삽을 휘두르고, 발밑을 차례로 파헤쳐 해골을 꺼내고, 등불의 불씨를 뿌린다. 체력이 줄면 구울을 부른다
  keeperAct(g) {
    const { keeper: c, arena } = CONFIG, { d, a } = this.toPlayer(g), p = this.player;
    if (g.state === 'landed') { this.rest(g, 1); g.calls = 0; }
    if (g.hp < g.maxHp * c.callAt[g.calls]) {
      g.calls++;
      this.addElite('ghoul', clamp(g.x + Math.cos(a) * 90, 60, arena.width - 60), clamp(g.y + Math.sin(a) * 90, 60, arena.height - 60), c.ghoulHealth).t = 1.2;
      this.say('묘지기가 구울을 불러냈다!'); sound('roar');
    }
    if (g.state === 'windup') { if (this.swung(g, c.sweep.damage)) this.rest(g, c.rest); return; }
    if (g.t > 0) return;
    if (g.state === 'rest') { g.state = 'chase'; g.t = c.chase; }
    else if (g.state === 'charge') {
      if (g.odd) for (let i = 0; i < c.dig.count; i++) this.digUp(i * c.dig.every, i % 2 === 0);
      else for (let i = 0; i < c.fan.count; i++) this.fire(g, 'cinder', a + (i / (c.fan.count - 1) - .5) * c.fan.spread, c.fan.speed * (i % 2 ? 1 : .8), c.fan.size, c.fan.damage);
      this.rest(g, c.rest);
    } else if (d < c.near) this.wind(g, a, c.sweep, c.sweep.windup);
    else { g.odd = !g.odd; g.state = 'charge'; g.t = g.chargeTime = c.windup; }
  },
  // 표시가 나타나는 순간 캐릭터가 있는 곳을 판다
  digUp(wait, bones) {
    const { dig } = CONFIG.keeper;
    this.dangers.push({ x: 0, y: 0, r: dig.radius, k: 0, time: dig.time, age: -wait, damage: dig.damage, chase: true, rim: [0xc9574a, 0xffe4d0], after: m => { if (bones && this.few('undead', dig.most)) this.addSmall('undead', m.x, m.y).stun = .5; } });
  },

  // 통곡하는 망령: 빈틈이 있는 울음을 두 번 퍼뜨리고, 사라졌다가 곁에 나타나 할퀸다. 체력이 줄면 환영을 부른다
  bansheeAct(g) {
    const { banshee: c, arena } = CONFIG, { a } = this.toPlayer(g), p = this.player;
    if (g.state === 'landed') { this.rest(g, 1); g.calls = 0; }
    if (g.state === 'windup') { if (this.swung(g, c.claw.damage)) this.rest(g, c.rest); return; }
    if (g.t > 0) return;
    if (g.state === 'gone') { // 곁에 나타나 할퀴기
      const b = rand(0, TAU);
      Object.assign(g, { x: clamp(p.x + Math.cos(b) * c.claw.from, g.r, arena.width - g.r), y: clamp(p.y + Math.sin(b) * c.claw.from, g.r, arena.height - g.r), z: 0 });
      this.burst(g.x, g.y - 20, 0xd8eef6, 16);
      return this.wind(g, Math.atan2(p.y - g.y, p.x - g.x), c.claw, c.claw.windup);
    }
    if (g.hp < g.maxHp * c.callAt[g.calls]) {
      g.calls++;
      for (let i = 0; i < c.echoes; i++) { const b = TAU * i / c.echoes + a, o = this.addSmall('echo', clamp(p.x + Math.cos(b) * 260, 40, arena.width - 40), clamp(p.y + Math.sin(b) * 230, 40, arena.height - 40)); o.hp = o.maxHp = Math.round(c.echoHealth * this.hard.health); o.t = 1 + i * .6; }
      this.say('망령의 환영이 나타났다!'); sound('wail');
    }
    if (g.state === 'rest') { g.state = 'chase'; g.t = c.chase; }
    else if (g.state === 'charge') {
      sound('wail');
      const gap = a + rand(-.9, .9);
      if (--g.wails >= 0) this.ring(g, 'wail', c.wail.count, gap, c.wail.hole, c.wail.speed, c.wail.size, c.wail.damage);
      if (g.wails > 0) g.t = g.chargeTime = c.wail.again; else this.rest(g, c.rest);
    } else if (g.odd = !g.odd) { g.wails = g.hp < g.maxHp * .5 ? 3 : 2; g.state = 'charge'; g.t = g.chargeTime = c.wail.windup; }
    else { g.state = 'gone'; g.t = c.claw.gone; g.z = .01; g.burn = null; sound('dive'); this.burst(g.x, g.y - 20, 0xd8eef6, 16); }
  },
  // 환영: 떨어져서 울음을 하나씩 보낸다
  echoAct(g) {
    const { echo: c } = CONFIG;
    if (g.t > 0 || g.stun) return;
    this.fire(g, 'wail', this.toPlayer(g).a, c.shot.speed, c.shot.size, c.shot.damage);
    g.t = c.rest * rand(.8, 1.2);
  },

  // 해골 왕: 대검으로 베고, 뼈 가시를 줄지어 솟게 한다. 한 번 쓰러지면 다시 일어나 더 거세진다
  boneKingAct(g) {
    const { boneKing: c, arena } = CONFIG, { d, a } = this.toPlayer(g), rage = !!g.risen;
    if (g.state === 'landed') { this.rest(g, 1); g.called = false; }
    if (g.state === 'down') {
      if (this.rising(g)) return;
      this.say('해골 왕이 다시 일어났다!'); sound('roar'); this.shake = 11;
      for (let i = 0; i < c.guards; i++) { const b = TAU * i / c.guards; this.addSmall('undead', clamp(g.x + Math.cos(b) * 110, 20, arena.width - 20), clamp(g.y + Math.sin(b) * 110, 20, arena.height - 20)).stun = .8; }
      return this.rest(g, 1);
    }
    if (g.state === 'windup') {
      if (!this.swung(g, c.sweep.damage)) return;
      if (--g.sweeps > 0) this.wind(g, a, c.sweep, c.sweep.again); else this.rest(g, c.rest);
      return;
    }
    if (g.t > 0) return;
    if (!rage && !g.called && g.hp < g.maxHp * c.callAt) {
      g.called = true;
      this.addElite('knight', clamp(g.x + Math.cos(a) * 100, 60, arena.width - 60), clamp(g.y + Math.sin(a) * 100, 60, arena.height - 60), c.knightHealth);
      this.say('해골 왕이 기사를 불렀다!'); sound('roar');
    }
    if (g.state === 'rest') { g.state = 'chase'; g.t = c.chase * (rage ? .6 : 1); }
    else if (g.state === 'charge') {
      const { spikes } = c, rows = rage ? spikes.rows + 2 : spikes.rows;
      for (let j = 0; j < rows; j++) for (let i = 1; i <= spikes.count; i++) {
        const b = a + (j - (rows - 1) / 2) * spikes.spread, far = g.r + i * spikes.apart;
        this.later(g.x + Math.cos(b) * far, g.y + Math.sin(b) * far, spikes.radius, i * spikes.every, spikes.time, spikes.damage);
      }
      this.rest(g, c.rest);
    } else if (d < c.near && !(rage && (g.odd = !g.odd))) { g.sweeps = rage ? 2 : 1; this.wind(g, a, c.sweep, c.sweep.windup); }
    else { g.state = 'charge'; g.t = g.chargeTime = c.spikes.windup; }
  },

  /* ---------- 돌벽 ---------- */
  buildWalls() {
    for (const o of this.blocks || []) o.destroy();
    this.walls = (this.land.walls || []).map(([x, y, w, h]) => ({ x, y, w, h: h + 14 }));
    this.blocks = (this.land.walls || []).map(([x, y, w, h]) => this.add.image(x, y, wallTexture(this, this.place, w, h)).setOrigin(0).setScale(1 / RES).setDepth(y + h));
  },
  dropWalls() {
    for (const { x, y, w, h } of this.walls) for (let i = 0; i < 5; i++) this.burst(x + w * (i + .5) / 5, y + h / 2, 0x767c94, 7);
    if (this.walls.length) sound('slam');
    for (const o of this.blocks) o.destroy();
    this.walls = []; this.blocks = [];
  },
  // 벽 안으로 들어온 만큼 밀어낸다. 밀어낸 방향을 돌려준다
  outOfWalls(o, r) {
    let side = null;
    for (const w of this.walls) {
      const cx = clamp(o.x, w.x, w.x + w.w), cy = clamp(o.y, w.y, w.y + w.h), dx = o.x - cx, dy = o.y - cy, d = Math.hypot(dx, dy);
      if (d >= r) continue;
      if (d) { o.x = cx + dx / d * r; o.y = cy + dy / d * r; side = { w, x: dx / d, y: dy / d }; continue; }
      // 가운데까지 들어왔으면 가장 가까운 쪽으로 나간다
      const [far, nx, ny] = [[o.x - w.x, -1, 0], [w.x + w.w - o.x, 1, 0], [o.y - w.y, 0, -1], [w.y + w.h - o.y, 0, 1]].sort((a, b) => a[0] - b[0])[0];
      o.x += nx * (far + r); o.y += ny * (far + r);
      side = { w, x: nx, y: ny };
    }
    return side;
  },
  // 벽에 막힌 몬스터는 가까운 끝으로 돌아간다
  aroundWalls(g, step) {
    if (!this.walls.length || g.z || CONFIG[g.type].ghostly) return;
    const side = this.outOfWalls(g, g.r), t = g.prey || this.player;
    if (!side || g.state !== 'chase' || g.stun || (t.x - g.x) * side.x + (t.y - g.y) * side.y >= 0) return;
    const { w, x, y } = side, flat = Math.abs(y) > Math.abs(x), way = (cx, cy) => Math.hypot(cx - g.x, cy - g.y) + Math.hypot(t.x - cx, t.y - cy);
    if (flat) g.x += (way(w.x - g.r, g.y) < way(w.x + w.w + g.r, g.y) ? -1 : 1) * step; else g.y += (way(g.x, w.y - g.r) < way(g.x, w.y + w.h + g.r) ? -1 : 1) * step;
  },
};
