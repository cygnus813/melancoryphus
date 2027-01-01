// 다인 플레이: 친구가 만든 것(웅덩이, 모루, 시계바늘, 꽃, 물결, 소환체, 정령, 화살비, 궁극기 등)을 내 화면에도 그린다
// 보내는 쪽은 packKit으로 지금 있는 것을 모으고, 받는 쪽은 "친구의 눈으로 본 장면"(sight)을 만들어 같은 그리기 함수를 그대로 부른다
// 새 캐릭터가 바닥이나 허공에 무엇을 남기면 MATE.lists에 한 줄을 더한다. 피해는 여기와 상관없이 party.js가 보낸다
const MATE = {
  // 이름: [모으기, 되살릴 칸 이름]. 숫자는 소수 둘째 자리까지
  lists: {
    slicks: [s => s.slicks, ['kind', 'x', 'y', 'r', 'left', 'age', 'seed']],
    cinders: [s => s.cinders, ['x', 'y', 'r', 'left', 'age', 'seed']],
    clouds: [s => s.clouds, ['x', 'y', 'left', 'age']],
    rains: [s => s.rains, ['x', 'y', 'r', 'left', 'all', 'age']],
    slag: [s => s.forge.pools, ['x', 'y', 'fly', 'left', 'age', 'seed', 'fx', 'fy'], q => ({ ...q, fx: q.from.x, fy: q.from.y })],
    anvils: [s => s.forge.anvils, ['x', 'y', 'left', 'age', 'ring']],
    blades: [s => s.blades, ['x', 'y', 'age', 'seed', 'stuck'], b => ({ ...b, stuck: b.g ? 1 : 0 })],
    caskets: [s => s.caskets, ['i', 'x', 'y', 'th', 'quick']],
    wraiths: [s => s.wraiths, ['x', 'y', 'left', 'age', 'seed']],
    flights: [s => s.flights, ['x', 'y', 'a', 'v']],
    ringed: [s => s.ringed, ['left']],
    garden: [s => s.garden, ['x', 'y', 'left', 'age', 'size', 'wait', 'snap', 'fed', 'seed', 'tx', 'ty'], f => ({ ...f, tx: f.to?.x, ty: f.to?.y })],
    waves: [s => s.waves, ['x', 'y', 'a', 'gone', 'far', 'half', 'speed', 'age', 'home']],
    passes: [s => s.passes, ['x', 'y', 'a', 'left']],
    castoffs: [s => s.castoffs, ['i', 'x', 'y', 'left', 'age']],
    icicles: [s => s.icicles, ['x', 'y', 'a', 'left']],
    rimes_: [s => s.rimes_, ['x', 'y', 'r', 'left', 'age']],
    scars: [s => s.scars, ['x', 'y', 'a', 'half', 'r', 'left']],
    relics: [s => s.relics, ['x', 'y', 'left', 'age']],
    waters: [s => s.waters, ['x', 'y', 'a', 'len', 'half', 'left', 'age']],
    tendrils: [s => s.tendrils, ['x', 'y', 'r', 'in', 'age'], q => ({ ...q, r: q.g.r })],
    shades: [s => s.shades, ['x', 'y', 'left', 'act', 'flip', 'ult']],
    minions: [s => s.minions, ['kind', 'look', 'x', 'y', 'r', 'hp', 'maxHp', 'walk', 'act', 'aim', 'flip', 'hurt', 'left']],
  },
  most: 48,
  // 몬스터마다 내가 남긴 표시
  marks: { brands: g => g.brands, dust: g => g.dust?.n, wet: g => g.wet?.n, jolts: g => g.jolts, nailed: (g, t) => g.nailed > t, halted: (g, t) => g.halted > t, softTill: (g, t) => g.softTill > t, burn: g => !!g.burn, venom: g => !!g.venom, hexed: g => g.hexed, threadTill: (g, t) => g.threadTill > t, grudged: (g, t) => g.grudged > t },
};

// 궁극기가 기억하는 것에서 보낼 수 있는 것만: 숫자, 자리, 그 목록. 몬스터는 자리만 보낸다
const plain = (v, short, deep = 0) => typeof v !== 'object' ? short(v) : !v || deep > 3 || v instanceof Set || v instanceof Map ? undefined : Array.isArray(v) ? v.slice(-60).map(q => plain(q, short, deep + 1))
  : v.body || v.o ? { x: short(v.x), y: short(v.y), r: short(v.r || 0) } : Object.fromEntries(Object.entries(v).map(([k, q]) => [k, plain(q, short, deep + 1)]));

const packKit = s => {
  const short = v => typeof v === 'number' ? Number.isFinite(v) ? Math.round(v * 100) / 100 : 0 : v === true ? 1 : v ? String(v) : 0, kit = {}, t = s.time_;
  for (const [k, [take, keys, turn = q => q]] of Object.entries(MATE.lists)) { const list = take(s); if (list?.length) kit[k] = list.slice(-MATE.most).map(q => { const o = turn(q); return keys.map(c => short(o[c])); }); }
  if (s.briars.length) kit.briars = s.briars.map(pair => pair.map(f => s.garden.indexOf(f))).filter(([a, b]) => a >= 0 && b >= 0);
  if (s.work === 'clockmaker') kit.clock = ['long', 'short', 'third', 'wind'].map(k => short(s.clock[k]));
  if (s.work === 'blacksmith') kit.heat = s.forge.heat;
  if (s.work === 'undertaker') kit.load = short(s.load);
  if (s.work === 'maskdancer') kit.troupe = ['at', 'n', 'left', 'all'].map(k => short(s.troupe[k]));
  if (CREW[s.work]) kit.crew = plain(s.crewDo('show'), short);
  if (s.stats.spirit && s.sk('spirit', 'shield')) kit.parry = s.parry.map(v => short(Math.max(0, v - t)));
  if (s.activeIn) kit.tired = 1;
  if (s.veil > 0 || s.aegis > 0 || s.ward > 0) kit.ward = s.aegis > 0 ? 3 : s.ward > 1 ? 2 : 1;
  const marks = [], tests = Object.entries(MATE.marks);
  for (const g of s.goblins) if (marks.length < 90 && g.id !== undefined && g.hp > 0) { const row = tests.map(([, f]) => +(f(g, t) || 0)); if (row.some(Boolean)) marks.push([g.id, ...row]); }
  if (marks.length) kit.marks = marks;
  if (s.ult) kit.ult = Object.fromEntries(Object.entries(s.ult).filter(([k, v]) => k !== 'c' && k !== 'id' && v != null).map(([k, v]) => [k, plain(v, short)]).filter(([, v]) => v !== undefined));
  return kit;
};
// 카드로 오른 것. 바뀔 때만 보낸다
const packBuild = s => ({ work: s.work, stats: Object.fromEntries(Object.entries(s.stats).filter(([, v]) => v).map(([k, v]) => [k, Math.round(v * 100) / 100])), grown: s.grown,
  forks: Object.fromEntries(Object.entries(s.forks).map(([k, f]) => [k, CONFIG.forks[k].indexOf(f)])) });

const MateSight = {
  // 친구의 눈으로 본 장면: 친구의 능력치와 그림을 쓰고, 나머지(그리는 펜, 시간, 화면)는 내 장면의 것을 쓴다
  make(s, m) {
    const g = Object.create(s), work = jobOf(m.who), pools = m.see?.pools || {};
    Object.assign(g, { who: m.who, work, job: m.job, char: heroOf(m.who, work, 1), stats: { range: 0, haste: 0 }, forks: {}, grown: 1, ult: null, bolts: [], goblins: [], charms: [], ward: 0, veil: 0, aegis: 0, activeIn: 0, parry: [],
      light: (...a) => s.light(...a), dim: () => {}, // 어두운 화면은 쓴 사람만
      pools, player: { x: m.x, y: m.y, aim: 0, walk: 0, look: m.look, body: m.body, sword: m.sword, off: m.off, dash: null, fall: 0, hp: 1, maxHp: 1 } });
    for (const k of Object.keys(MATE.lists)) g[k] = [];
    g.briars = []; g.pets = pools.pets || []; g.forge = { heat: 0, pools: [], anvils: [] }; g.clock = { long: 0, short: 0, third: 0, wind: 1 }; g.load = 0; g.troupe = { at: 0, n: 0, left: 1, all: 0 };
    g.crew = CREW[work]?.blank() || {}; g.booms = [];
    g.wearFx(m.wear);
    return g;
  },
  build(m, o) {
    const g = m.see, num = v => typeof v === 'number' && Number.isFinite(v) ? v : 0;
    if (!g || !o || o.work !== g.work) return;
    g.stats = { range: 0, haste: 0 };
    for (const k of Object.keys(o.stats || {})) g.stats[k] = CONFIG.skills[k] ? clamp(Math.floor(num(o.stats[k])), 0, CONFIG.skills[k].length) : num(o.stats[k]);
    g.grown = clamp(num(o.grown), 1, CONFIG.growth.max); g.forks = {};
    for (const [k, i] of Object.entries(o.forks || {})) if (CONFIG.forks[k]?.[i]) g.forks[k] = CONFIG.forks[k][i];
  },
  // 받은 것을 되살린다
  read(s, m, kit) {
    const g = m.see, old = g.minions;
    for (const [k, [, keys]] of Object.entries(MATE.lists)) g[k] = (kit[k] || []).slice(0, MATE.most).map(row => Object.fromEntries(keys.map((c, i) => [c, row[i]])));
    g.minions.forEach((q, i) => { const w = old[i]; q.tx = q.x; q.ty = q.y; if (w && w.look === q.look && Math.hypot(w.x - q.x, w.y - q.y) < 200) { q.x = w.x; q.y = w.y; } if (!q.left) q.left = Infinity; });
    for (const q of g.rains) if (q.all) delete q.left; // 이어지는 화살비는 forks.js가 그린다
    for (const q of g.waves) q.home = !!q.home;
    for (const q of g.slag) q.from = { x: q.fx, y: q.fy };
    for (const f of g.garden) f.to = f.tx || f.ty ? { x: f.tx, y: f.ty } : null;
    for (const q of g.tendrils) q.g = { r: q.r };
    for (const q of g.shades) if (!q.ult && kit.ult?.job !== 'shadowlord') delete q.ult;
    g.briars = (kit.briars || []).map(([a, b]) => [g.garden[a], g.garden[b]]).filter(([a, b]) => a && b);
    g.forge = { heat: kit.heat || 0, pools: g.slag, anvils: g.anvils };
    g.load = kit.load || 0;
    if (CREW[g.work]) g.crew = { ...CREW[g.work].blank(), ...kit.crew };
    { const [at = 0, n = 0, left = 1, all = 0] = kit.troupe || []; g.troupe = { at: clamp(at | 0, 0, 2), n, left, all }; }
    if (g.work === 'maskdancer' && g.job !== 'oni') m.look = heroLook(s, m.who, MASKS[g.troupe.at][g.job ? 'jest' : 'look'], m.wear); // 지금 쓴 탈
    if (kit.clock) { const [long, short, third, wind] = kit.clock; Object.assign(g.clock, { long, short, third, wind }); }
    g.parry = (kit.parry || []).map(v => v + s.time_); g.activeIn = kit.tired || 0;
    g.aegis = kit.ward === 3 ? 1 : 0; g.ward = kit.ward === 1 || kit.ward === 2 ? kit.ward : 0;
    const names = Object.keys(MATE.marks), num = { brands: 1, jolts: 1, hexed: 1 };
    g.marked = (kit.marks || []).map(([id, ...row]) => ({ id, more: Object.fromEntries(names.map((k, i) => [k, num[k] ? row[i] : ['nailed', 'halted', 'softTill', 'threadTill', 'grudged'].includes(k) ? row[i] ? s.time_ + .5 : 0 : row[i] ? { n: row[i] } : null])) }));
    const c = CONFIG.ultimates[kit.ult?.job];
    g.ult = c && kit.ult.job === g.job ? { ...kit.ult, c, id: 'ult-' + g.job } : null;
    g.fresh = 0;
  },
  // 그림 한 벌을 돌려쓴다
  image(s, m, name, i, key, make) {
    const list = m.see.pools[name] ||= [];
    if (!list[i]) { list[i] = make(s.add.image(-99, -99, key)); m.art.push(list[i]); }
    return list[i].setVisible(true);
  },
  spareRest(m, name, n) { for (const o of (m.see.pools[name] || []).slice(n)) o.setVisible(false); },
  draw(s, m, dt) {
    const g = m.see, p = g.player;
    if (!g) return;
    if ((g.fresh = (g.fresh || 0) + dt) > 1.5) this.read(s, m, {}); // 소식이 끊기면 지운다
    Object.assign(p, { x: m.x, y: m.y, look: m.look, body: m.body, sword: m.sword, fall: m.down ? 1 : 0, flip: !!m.flip, hp: m.hp, maxHp: m.maxHp });
    // 다음 소식이 올 때까지 조금씩 이어 움직인다
    for (const k of ['slicks', 'cinders', 'clouds', 'rains', 'slag', 'anvils', 'garden', 'waves', 'tendrils', 'shades', 'minions', 'blades', 'ringed', 'wraiths', 'relics', 'waters', 'castoffs', 'rimes_', 'scars']) for (const q of g[k]) {
      if (q.fly > 0) q.fly -= dt; else if (q.age !== undefined) q.age += dt;
      if (q.left !== undefined && !(q.fly > 0)) q.left = Math.max(0, q.left - dt);
      if (q.ring) q.ring = Math.max(0, q.ring - dt);
      if (q.all) q.all = Math.max(0, q.all - dt);
      if (q.act) q.act = Math.max(0, q.act - dt);
      if (q.in) q.in = Math.max(0, q.in - dt);
    }
    for (const w of g.waves) { w.x += Math.cos(w.a) * w.speed * dt; w.y += Math.sin(w.a) * w.speed * dt; w.gone += w.speed * dt; }
    for (const f of g.flights) { const d = Math.hypot(p.x - f.x, p.y - f.y), step = Math.min(d, f.v * dt); f.a = Math.atan2(p.y - f.y, p.x - f.x); f.x += Math.cos(f.a) * step; f.y += Math.sin(f.a) * step; }
    for (const [list, v] of [[g.passes, CONFIG.recall.speed * .9], [g.icicles, CONFIG.frost.dart]]) for (const q of list) { q.x += Math.cos(q.a) * v * dt; q.y += Math.sin(q.a) * v * dt; }
    for (const z of g.rimes_) { z.x = p.x; z.y = p.y; }
    if (g.ringed.length) g.ringTurn = (g.ringTurn || 0) + TAU / CONFIG.ringed.turn * dt;
    const ease = 1 - Math.exp(-15 * dt);
    for (const q of g.minions) { q.x += (q.tx - q.x) * ease; q.y += (q.ty - q.y) * ease; if (q.walk) q.walk += dt * 12; }
    if (g.ult) { g.ult.age += dt; g.ult.left -= dt; if (g.ult.left <= 0) g.ult = null; }
    if (g.work === 'clockmaker') { const k = g.clock, c = CONFIG.hands, pace = g.pace() * k.wind; k.long += TAU / c.turn * pace * dt; k.short += TAU / c.shortTurn * pace * dt; k.third += TAU / c.thirdTurn * pace * dt; }
    // 그림이 있는 것에 그림을 나눠 준다
    const flat = o => o.setOrigin(.5, 1).setScale(1 / RES);
    g.garden.forEach((f, i) => { f.o = this.image(s, m, 'garden', i, 'maneater', flat); }); this.spareRest(m, 'garden', g.garden.length);
    g.blades.forEach((b, i) => { b.g = b.stuck ? {} : null; b.o = this.image(s, m, 'blades', i, 'bladeStuck', flat).setTexture(g.shotSkin('bladeStuck')); }); this.spareRest(m, 'blades', g.blades.length);
    g.caskets.forEach((q, i) => { q.o = this.image(s, m, 'caskets', i, 'casket', o => o.setScale(1 / RES)); }); this.spareRest(m, 'caskets', g.caskets.length);
    g.anvils.forEach((v, i) => { v.o = this.image(s, m, 'anvils', i, 'anvil', flat).setTexture(g.shotSkin('anvil')).setDepth(v.y - 6); }); this.spareRest(m, 'anvils', g.anvils.length);
    g.shades.forEach((q, i) => {
      const o = this.image(s, m, 'shades', i, m.look + '-stand', flat);
      o.setTexture(`${m.look}-${q.act ? 'strike' : s.time_ % 1.2 < .7 ? 'stand' : 'breathe'}`).setTintFill(0x5a54e0).setPosition(q.x, q.y + 18).setFlipX(!!q.flip).setDepth(q.y).setAlpha(Math.min(1, q.left * 2) * .62);
    });
    this.spareRest(m, 'shades', g.shades.length);
    g.minions = g.minions.filter(q => s.textures.exists(q.look + '-stand'));
    g.minions.forEach((q, i) => { q.body = this.image(s, m, 'dolls', i, q.look + '-stand', flat); q.shadow = this.image(s, m, 'dollShadows', i, 'shadow', o => o.setDepth(-500).setScale(.75 / RES)); });
    this.spareRest(m, 'dolls', g.minions.length); this.spareRest(m, 'dollShadows', g.minions.length);
    const spirits = m.down ? [] : g.spirits();
    spirits.forEach((at, i) => this.image(s, m, 'pets', i, 'spirit', o => o.setScale(1 / RES)).setPosition(at.x, at.y - 10 + (Math.sin(s.time_ * 5 + i * 2) > 0 ? DOT : 0)).setFlipX(at.x < p.x).setDepth(at.y + 8));
    this.spareRest(m, 'pets', spirits.length);
    // 표시가 있는 몬스터만 친구의 눈으로 다시 본다
    const mobs = s.coop.mobs;
    g.goblins = (g.marked || []).map(({ id, more }) => { const q = mobs.get(id); return q && q.hp > 0 && !q.away ? Object.assign(Object.create(q), more, { numbLeft: 0 }) : null; }).filter(Boolean);
    this.paint(g, dt);
  },
  // 그리기 함수 하나가 잘못되어도 게임은 멈추지 않는다
  paint(g, dt) {
    const once = (name, run) => { try { run(); } catch (e) { if (!g.broken) { g.broken = name; console.error('친구의 그림', name, e); } } };
    once('명령', () => g.drawMinions());
    if (g.job && g.dressed) g.light(g.player.x, g.player.y + 12, 48, (GLOW[JOB_INK[g.job]] || GLOW.holy)[1], .55);
    once('상태', () => g.ailments());
    once('표식', () => g.drawBrands());
    once('대장간', () => g.drawForge());
    once('칼무덤', () => g.drawBlades());
    once('관', () => g.drawCaskets());
    once('탈', () => g.drawMasks());
    once('새 영웅', () => g.crewDo('draw', g.arc, g.ground));
    once('세 영웅', () => g.drawHeroes3());
    once('갈림길', () => g.drawForks());
    once('웅덩이', () => g.drawSlicks());
    once('화살비', () => g.drawRains());
    once('궁극기', () => { if (g.ult) { g.goblins = g.coop.mobs ? [...g.coop.mobs.values()].filter(q => !q.away) : []; g.drawUlt(); } });
  },
};
