// 소환체: 메리의 인형, 해골, 되살아난 몬스터의 그림과 규칙

/* ---------- 그림 ---------- */
// 오른쪽을 본다. mid: 몸의 가운데 칸, 맨 아래 두 줄이 다리
const DOLLS = {
  knife: { mid: 5, ink: { b: '#d9b98a', B: '#ecd3a8', D: '#b08c5e', K: '#17131c', k: '#2a1c28', O: '#ffffff', r: '#c22f3f', R: '#8a2338', h: '#a8342f', H: '#cf5140', u: '#4e6bb0', U: '#6f8dd6' }, art: [
    '...hHhhh.......',
    '..hHHhhhhh.....',
    '.hHHhhhhhhh..w.',
    '.hBBbbbbbbh..wW',
    '.hOKbbbbrKh..wW',
    '.hKKbbbbKrh..wW',
    '..Bbbbbbbb...wW',
    '..BKbKbKbb...wx',
    '...Bbbbbb...yyY',
    '..UUuKKuu..bbL.',
    '.BUUuuuuubbbD..',
    '.BbUrrruu......',
    '...UuuuuD......',
    '...Bb..bD......',
    '...kk..kk......'] },
  shield: { mid: 6, ink: { b: '#d9b98a', B: '#ecd3a8', D: '#b08c5e', K: '#17131c', k: '#2a1c28', O: '#ffffff', r: '#c22f3f', R: '#8a2338', h: '#8b9bb3', H: '#dbe5ee', u: '#3f7a5c', U: '#5ba37c', e: '#c98a3c', E: '#e8b062', f: '#8f5c24' }, art: [
    '.....HHhh........',
    '...HHHhhhqq......',
    '..HHhhhhhhqq.....',
    '..HhhhhhhhqqEEEe.',
    '..BOKbbbbbEEEeeee',
    '..BKKbbbbEEeeeeef',
    '..BbbbbbbEeKeeKef',
    '..BbKbKbKEeeeeeef',
    '...BbbbbbEeeeeeef',
    '..UUuuuuuEeKeeKef',
    '.UUUuuuuueeeeeff.',
    '.BbUuuruu.eefff..',
    '.BbUuuuuu........',
    '..UUuuuuuu.......',
    '...Bbb.bbD.......',
    '...kkk.kkk.......'] },
  witch: { mid: 6, ink: { b: '#d9b98a', B: '#ecd3a8', D: '#b08c5e', K: '#17131c', k: '#2a1c28', O: '#ffffff', r: '#c22f3f', R: '#8a2338', h: '#e0a83a', H: '#ffd56a', u: '#5a3f9e', U: '#7f62c9', v: '#3b2870', z: '#c89bff' }, art: [
    '......uv.......',
    '....UUuv.......',
    '....Uuuuv......',
    '...UUuuuv....z.',
    '...yyyyyY...zOz',
    '.UUUuuuuuvv..z.',
    '..hBbbbbbh...L.',
    '.hHOKbbOKhh..L.',
    '.hHKKbbKKhh..L.',
    '.hHbbbbbbhh..L.',
    '..hbKbKbKh...L.',
    '...bbbbbb...bb.',
    '...Uuuuuv.bbbb.',
    '..UUuuuuvbb..L.',
    '.BbUuuuuvv...L.',
    '..UUuuuuvv.....',
    '..UuuUuuuvv....',
    '...kk..kk......'] },
  skeleton: { mid: 6, ink: { G: '#f2f0e2', g: '#d6d2bd', q: '#9d9a8a', z: '#5cf0b0', L: '#6b4630', x: '#7f8a92' }, art: [
    '...GGGGgg......',
    '..GGGggggg.....',
    '..GGgggggq...x.',
    '..GzKggzKq..xW.',
    '..GKKggKKq..xW.',
    '..GGgKKggq..xx.',
    '...GKgKgq...xW.',
    '...gggggq...xW.',
    '.....gq....LLLL',
    '..GggggggqqgL..',
    '.G.KgKgKg..qL..',
    '.g.gggggq......',
    '.q.KgKgKq......',
    '....gggq.......',
    '...Gg..gq......',
    '...Gq..gq......',
    '..Ggq..ggq.....'] },
};
const DOLL_POSES = { stand: [0, 0], stepL: [-1, 0], stepR: [1, 0], strike: [0, 2] }; // 드는 다리, 몸이 기우는 칸
// 되살아난 몬스터: 핏기 없는 청록색에 눈이 빛난다
const RISING = ['goblin', 'archer', 'slime', 'small', 'blue', 'toxic', 'undead', 'ghost', 'echo', 'golemS', 'golemM', 'golemL', 'golemR', 'golemBomb', 'golemWard', 'golemBlink', 'turret'];
function ghostly(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), light = (r * .3 + g * .59 + b * .11) / 255;
  if (r > 220 && g > 180 && b < 90) return '#5cf0b0';
  return '#' + [[24, 150], [38, 196], [44, 178]].map(([a, c]) => Math.round(a + (c - a) * light).toString(16).padStart(2, '0')).join('');
}
function dollTextures(s) {
  for (const key in DOLLS) {
    const { mid, ink, art } = DOLLS[key], rows = art.length, half = Math.max(mid, art[0].length - mid) + 3;
    for (const p in DOLL_POSES) {
      const [lift, lean] = DOLL_POSES[p];
      texture(s, `${key}-${p}`, half * 2 * DOT, rows * DOT, g => eachDot(art, (x, y, ch) => {
        const leg = y >= rows - 2, up = leg && lift === (x < mid ? -1 : 1) ? 1 : 0;
        g.fillStyle = shade(ch, ink, x, y, rows); g.fillRect((x - mid + half + (leg ? 0 : lean)) * DOT, (y - up) * DOT, DOT, DOT);
      }));
    }
  }
}

/* ---------- 규칙: game.js의 Arena에 더해진다 ---------- */
const SUMMONS = {
  standing() { return this.minions.filter(m => m.hp > 0); },
  // 지금 소환체를 다루는 스킬: 인형은 소환, 되살아난 몬스터는 부활
  master() { return this.perk('undead') ? 'raise' : 'doll'; },
  minionHp(kind) { return Math.round(this.stats.magic * CONFIG.minions[kind].tough * (1 + this.sk(this.master(), 'tough'))); },
  dismiss() {
    for (const m of this.minions) { m.body.destroy(); m.shadow.destroy(); }
    this.minions = [];
  },

  addMinion(kind, x, y, more = {}) {
    const hp = this.minionHp(kind);
    const m = { kind, look: kind, x, y, r: CONFIG.minions[kind].radius, hp, maxHp: hp, wait: rand(0, .3), hurt: 0, act: 0, walk: rand(0, 6), back: 0, left: Infinity, flip: false, prey: null, ...more,
      shadow: this.add.image(x, y, 'shadow').setDepth(-500).setScale(.75 / RES),
      body: this.add.image(x, y, `${more.look || kind}-stand`).setScale(1 / RES).setOrigin(.5, 1) };
    this.minions.push(m);
    return m;
  },
  // 스킬 레벨과 전직에 맞춰 모자란 인형을 부른다
  callDolls() {
    if (!this.stats.doll || this.perk('undead')) return;
    const want = [...Array(1 + this.sk('doll', 'count')).fill('knife'), ...(this.perk('troupe') || [])], p = this.player;
    for (const kind of new Set(want)) for (let n = want.filter(k => k === kind).length - this.minions.filter(m => m.kind === kind).length; n > 0; n--) {
      const a = rand(0, TAU), m = this.addMinion(kind, p.x + Math.cos(a) * 40, p.y + Math.sin(a) * 40);
      this.burst(m.x, m.y - 10, 0xe9c9ff, 8);
    }
  },
  // 네크로맨서: 인형을 거두고 소환 레벨을 부활 레벨로 옮긴다
  unleash() {
    const { stats, char } = this;
    for (const m of this.standing()) this.burst(m.x, m.y - 10, 0x5cf0b0, 10);
    this.dismiss();
    stats.raise = stats.doll;
    char.skills = char.skills.map(k => k === 'doll' ? 'raise' : k);
    char.focus = ['raise', 'needle'];
    this.wait.raise = 0; this.dealt.raise = 0;
    for (let i = 0; i < 2; i++) this.riseBones();
    setupHud(this);
  },
  riseMost() { return CONFIG.raise.most + this.sk('raise', 'count') + (this.minions.some(m => m.kind === 'brute') ? 1 : 0); }, // 큰 부하는 자리를 차지하지 않는다
  riseBones() {
    const p = this.player, a = rand(0, TAU), { arena } = CONFIG;
    this.rise('skeleton', clamp(p.x + Math.cos(a) * 55, 20, arena.width - 20), clamp(p.y + Math.sin(a) * 55, 20, arena.height - 20), { left: CONFIG.raise.time });
  },
  rise(kind, x, y, more) {
    sound('raise');
    this.addMinion(kind, x, y, more);
    this.flare('sigil', x, y + 8, { r: 40, flat: .5, points: 5, ink: this.tone(GLOW.soul) });
    this.flare('pillar', x, y, { r: 16, tall: 110, ink: this.tone(GLOW.soul) });
    this.burst(x, y - 8, 0x5cf0b0, 10);
  },
  // 쓰러진 일반 몬스터가 확률로 되살아난다
  reviving(g) {
    if (this.perk('undead') && ELITES.includes(g.type)) return this.enthrall(g.type, g.x, g.y, g.r);
    if (!this.perk('undead') || g.big || this.result || this.minions.length >= this.riseMost()) return;
    if (Math.random() < CONFIG.raise.chance + this.sk('raise', 'chance')) this.rise('risen', g.x, g.y, { look: 'risen-' + g.type, r: g.r, left: CONFIG.raise.time, shoot: ['archer', 'golemR', 'turret'].includes(g.type) ? 230 : 0 });
  },

  // 몬스터가 노릴 상대. 보스는 언제나 캐릭터를 노리고, 나머지는 캐릭터보다 가까운 소환체를 노린다. 방패 인형은 멀리서도 끌어모은다
  preyOf(g) {
    const p = this.player;
    if (!this.minions.length || BOSSES.includes(g.type)) return p;
    let best = Math.hypot(p.x - g.x, p.y - g.y), prey = p;
    for (const m of this.minions) if (m.hp > 0) {
      const { taunt } = CONFIG.minions[m.kind], d = Math.hypot(m.x - g.x, m.y - g.y), far = d * (m.kind === 'shield' ? .5 : 1);
      if (d < taunt + g.r && far < best) { best = far; prey = m; }
    }
    return prey;
  },
  // 몬스터와 소환체가 부딪힌다: 서로 밀어내고 소환체가 피해를 받는다
  bumpMinions(g) {
    if (g.z || this.result) return;
    for (const m of this.minions) {
      if (m.hp <= 0) continue;
      const dx = g.x - m.x, dy = g.y - m.y, d = Math.hypot(dx, dy) || .01, touch = m.r + g.r - 3;
      if (d >= touch) continue;
      if (g.big) { m.x = g.x - dx / d * touch; m.y = g.y - dy / d * touch; } else { g.x = m.x + dx / d * touch; g.y = m.y + dy / d * touch; }
      if (!m.hurt && this.sk('doll', 'grudge') && m.back !== undefined && m.left === Infinity) g.grudged = this.time_ + this.sk('doll', 'grudgeTime'); // 원망하는 인형
      if (!m.hurt) this.hurtMinion(m, g.state === 'rush' ? CONFIG[g.type].rush.damage : g.strength);
    }
  },
  hurtMinion(m, power) {
    if (m.hp <= 0 || this.boon('giant')) return;
    m.hp -= Math.max(1, Math.round(power * this.hard.damage));
    m.hurt = CONFIG.player.hitCooldown;
    if (m.hp <= 0) this.dropMinion(m);
  },
  // 쓰러짐: 인형은 잠시 뒤 돌아오고, 되살아난 몬스터와 해골은 사라진다
  dropMinion(m) {
    m.hp = 0; m.prey = null;
    if (m.left !== Infinity) this.corpseBlast(m);
    m.back = m.left === Infinity ? CONFIG.doll.back : 0;
    sound('dollDown');
    this.burst(m.x, m.y - 10, m.back ? 0xd9b98a : 0x5cf0b0, 12);
  },

  moveMinions(dt) {
    if (this.result) return;
    const { arena, minions, speedPerPoint } = CONFIG, p = this.player, k = this.master();
    if (this.perk('undead') && this.boss) { // 보스전에는 되살릴 몬스터가 적으므로 해골이 일어난다
      this.boneIn -= dt;
      if (this.boneIn <= 0) { this.boneIn = CONFIG.raise.bones; if (this.minions.length < this.riseMost()) this.riseBones(); }
    }
    const pace = this.pace(), leash = this.reach(k), count = this.minions.length;
    const chased = new Map(); // 몬스터마다 노리는 소환체 수. 한 마리에 몰리지 않게 한다
    for (const m of this.minions) if (m.prey) chased.set(m.prey, (chased.get(m.prey) || 0) + 1);
    this.minions.forEach((m, i) => {
      const c = minions[m.kind], full = this.minionHp(m.kind), slot = TAU * i / count + .6;
      if (this.result) return;
      if (full > m.maxHp) { if (m.hp > 0) m.hp += full - m.maxHp; m.maxHp = full; } // 마력이 오르면 체력도 는다
      if (m.hp <= 0) {
        if (m.back && !(m.back = Math.max(0, m.back - dt))) {
          Object.assign(m, { hp: m.maxHp, x: p.x + Math.cos(slot) * 40, y: p.y + Math.sin(slot) * 40, hurt: .5, wait: .2 });
          this.burst(m.x, m.y - 10, 0xe9c9ff, 8);
        }
        return;
      }
      m.left -= dt;
      if (m.left <= 0) return this.dropMinion(m);
      if (m.left === Infinity && !this.boon('giant')) { m.hp -= m.maxHp * CONFIG.doll.wither * dt; if (m.hp <= 0) return this.dropMinion(m); } // 인형은 가만히 있어도 닳는다
      m.hurt = Math.max(0, m.hurt - dt); m.wait = Math.max(0, m.wait - dt); m.act = Math.max(0, m.act - dt);
      // 상대 고르기: 가깝고, 메리에게서 너무 멀지 않고, 아직 아무도 노리지 않는 몬스터
      // 한 번 고른 상대는 잠시 지킨다. 매 순간 새로 고르면 두 몬스터 사이에서 갈팡질팡하며 떨린다
      const fits = (g, more) => !g.z && g.hp > 0 && Math.hypot(g.x - p.x, g.y - p.y) - g.r <= leash + more;
      m.think = (m.think || 0) - dt;
      if (m.prey && !(fits(m.prey, 40) && this.goblins.includes(m.prey))) { chased.set(m.prey, chased.get(m.prey) - 1); m.prey = null; }
      if (!m.prey || m.think <= 0) {
        let best = Infinity, next = null;
        for (const g of this.goblins) {
          if (!fits(g, m.prey === g ? 40 : 0)) continue;
          const others = (chased.get(g) || 0) - (m.prey === g ? 1 : 0), score = Math.hypot(g.x - m.x, g.y - m.y) - g.r + (g.big ? 0 : others * 70) - (m.prey === g ? 30 : 0);
          if (score < best) { best = score; next = g; }
        }
        if (next !== m.prey) {
          if (m.prey) chased.set(m.prey, chased.get(m.prey) - 1);
          if (next) chased.set(next, (chased.get(next) || 0) + 1); // 바로 세어, 여럿이 한꺼번에 같은 몬스터로 바꾸지 않게 한다
        }
        m.prey = next; m.think = .4;
      }
      const { prey } = m;
      const shoot = (m.shoot || c.shoot || 0) * this.reachRate(), home = Math.hypot(p.x - m.x, p.y - m.y);
      let tx = p.x + Math.cos(slot) * 48, ty = p.y + Math.sin(slot) * 40, near = 6;
      const d = prey ? Math.hypot(prey.x - m.x, prey.y - m.y) : 0, close = prey ? prey.r + m.r + 8 : 0;
      if (prey && !(shoot && d < shoot)) { tx = prey.x; ty = prey.y; near = shoot ? shoot * .9 : close - 5; }
      const dx = tx - m.x, dy = ty - m.y, far = Math.hypot(dx, dy) || 1;
      // 멈춤과 걷기, 빨리 따라가기는 시작하는 거리와 그치는 거리를 다르게 한다. 같으면 경계에서 끊겨 보인다
      m.run = home > leash || (m.run && home > leash * .75);
      m.go = far > near + (m.go ? 0 : prey ? 4 : 14);
      const v = m.go ? Math.min(c.speed * speedPerPoint * (m.run ? 2 : 1), (far - near) / dt) : 0, turn = 1 - Math.exp(-18 * dt);
      m.vx = (m.vx || 0) + (dx / far * v - (m.vx || 0)) * turn; m.vy = (m.vy || 0) + (dy / far * v - (m.vy || 0)) * turn; // 방향과 빠르기를 부드럽게 바꾼다
      m.x += m.vx * dt; m.y += m.vy * dt;
      if (m.go) m.walk += dt * 14; else m.walk = 0;
      const side = prey ? prey.x - m.x : m.go ? dx : 0;
      if (Math.abs(side) > 5) m.flip = side < 0; // 바로 위아래에 있을 때 좌우로 깜빡이지 않게 한다
      if (prey && c.rate !== 0 && !m.wait && d < (shoot || close)) this.minionHit(m, prey, c, k, shoot, pace);
    });
    if (this.result) return;
    // 소환체끼리 겹치지 않게 조금씩 밀어낸다. 한 번에 밀면 튀어 보인다
    const apart = 1 - Math.exp(-10 * dt);
    for (let i = 0; i < count; i++) for (let j = i + 1; j < this.minions.length; j++) {
      const a = this.minions[i], b = this.minions[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, over = ((a.r + b.r) * .9 - d) * apart;
      if (over <= 0 || a.hp <= 0 || b.hp <= 0) continue;
      a.x -= dx / d * over / 2; a.y -= dy / d * over / 2; b.x += dx / d * over / 2; b.y += dy / d * over / 2;
    }
    this.minions = this.minions.filter(m => {
      m.x = clamp(m.x, m.r, arena.width - m.r); m.y = clamp(m.y, m.r, arena.height - m.r);
      if (m.hp > 0 || m.back) return true;
      m.body.destroy(); m.shadow.destroy();
      return false;
    });
  },
  // 소환체의 공격 한 번.
  minionHit(m, g, c, k, shoot, pace) {
    const full = (c.like ? this.damage(c.like) : this.damage(k, c.rate)) * (this.boon('dolls') || 1), on = o => full * (o.big && !c.like ? CONFIG.minionBig * (this.boon('bigShare') || 1) : 1), damage = on(g), a = Math.atan2(g.y - m.y, g.x - m.x);
    m.wait = c.every / pace; m.act = .16; m.aim = a;
    if (shoot) {
      const b = this.launch('dart', m.x, m.y, a, c.like ? this.piercing(c.like) : 0);
      Object.assign(b, { damage, from: k });
      if (k === 'raise') b.o.setTexture('bone');
    } else {
      const push = .5 + this.sk(k, 'push'), hit = c.fan ? this.goblins.filter(o => o === g || this.inFan(m, a, c.fan, o)) : [g];
      for (const o of hit) if (!this.result) { this.strike(o, on(o), Math.atan2(o.y - m.y, o.x - m.x), push, k); if (this.sk(k, 'tangle') && o.hp > 0) this.drag(o, this.sk(k, o.big ? 'tangleBig' : 'tangle'), this.sk(k, 'tangleTime')); } // 엉키는 실
    }
  },

  // 칼 인형의 좁은 부채꼴 안에 몬스터가 닿는지
  inFan(m, a, [reach, angle], g) {
    const dx = g.x - m.x, dy = g.y - m.y, d = Math.hypot(dx, dy) || 1;
    return !g.z && d - g.r < reach * this.reachRate() * (this.boon('giant') || 1) && Math.abs(Phaser.Math.Angle.Wrap(Math.atan2(dy, dx) - a)) < angle * Math.PI / 360 + Math.asin(Math.min(1, g.r / d)) * .5;
  },

  drawMinions() {
    const p = this.player, t = this.time_;
    for (const m of this.minions) {
      const on = m.hp > 0, c = m.look.startsWith('risen-') ? BEAST_POSES : DOLL_POSES, moving = m.walk > 0;
      m.body.setVisible(on); m.shadow.setVisible(on);
      if (!on) continue;
      const pose = m.act ? 'strike' : moving ? ['stepL', 'stand', 'stepR', 'stand'][Math.floor(m.walk / (Math.PI / 2)) % 4] : 'stand', hop = pose.startsWith('step') && c === DOLL_POSES ? DOT : 0;
      const { fan: cut } = CONFIG.minions[m.kind];
      if (m.act && cut) { // 칼이 지나간 좁은 자국. 얇아지며 사라진다
        const R = cut[0] * this.reachRate() * (this.boon('giant') || 1), half = cut[1] * Math.PI / 360, arc = r => Array.from({ length: 9 }, (_, i) => { const b = m.aim + half * (i / 4 - 1); return { x: m.x + Math.cos(b) * r, y: m.y - 6 + Math.sin(b) * r }; });
        for (const [from, color] of [[.35, 0x7a3fd0], [.55, 0xc9a4ff], [.76, 0xffffff]]) this.arc.fillStyle(color, 1).fillPoints([...arc(R), ...arc(R * (1 - (1 - from) * m.act / .16)).reverse()], true);
      }
      m.shadow.setPosition(m.x, m.y + m.r);
      m.body.setTexture(`${m.look}-${pose}`).setPosition(m.x, m.y + m.r + 2 - hop).setFlipX(m.flip).setDepth(m.y).setScale((this.boon('giant') || 1) / RES);
      m.body.setAlpha(m.left < 3 && Math.floor(t * 8) % 2 ? .5 : 1); // 곧 사라진다
      if (m.hurt > .4) m.body.setTintFill(0xff5560); else m.body.clearTint();
      if (m.hp < m.maxHp) this.arc.fillStyle(0x150f1a, 1).fillRect(m.x - 15, m.y - 34, 30, 7.5).fillStyle(m.left === Infinity ? 0xc39dff : 0x5cf0b0, 1).fillRect(m.x - 12.5, m.y - 31.5, 25 * m.hp / m.maxHp, 2.5);
    }
  },
};
