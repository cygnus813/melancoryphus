// 둘이서만 하는 맵 "갈라진 달" 세 곳: 숫자, 도트 그림, 배경, 움직이는 규칙. eve.js 뒤에 읽는다. 보상과 교환은 duo-box.js, 두 기기를 잇는 것은 party.js
// 렉이 덜 걸리게 몬스터는 단순한 그림으로 적게 나오고, 하나하나는 조금 더 세다
/* ---------- 숫자 ---------- */
// CONFIG.places에 넣지 않는다. 혼자 하는 맵 목록, 기록, 다음 맵 열기에 섞이지 않게 한다 (landOf가 찾아 준다)
CONFIG.duos = {
  duo1: { name: '달빛 초원', duo: 'moons', plates: [[620, 600], [1300, 600]],
    foes: '달 조각, 별 조각, 달그림자 파수꾼', rule: '두 달빛 자리에 한 사람씩 함께 서면 달빛이 터져 몬스터를 휩쓸고, 두 사람의 체력을 조금 채웁니다.',
    monster: 'moonlet', strength: 1.35, health: 1.7, rate: 0.66, boss: 'moonStag',
    extra: [{ type: 'starling', from: 60, share: 0.14, most: 6 }, { type: 'umbral', from: 200, share: 0.08, most: 5 }],
    elites: [{ type: 'moonGuard', at: 150, health: 24 }, { type: 'moonGuard', at: 270, health: 42 }, { type: 'moonGuard', at: 390, health: 62 }] },
  duo2: { name: '별실 골짜기', duo: 'thread',
    foes: '꼬마 달거미, 별 조각, 그림자 덩치, 달그림자 파수꾼', rule: '두 사람 사이에 별실이 이어집니다. 실에 닿은 몬스터는 피해를 받습니다. 너무 붙거나 멀어지면 실이 끊깁니다.',
    monster: 'webling', strength: 1.4, health: 1.8, rate: 0.7, boss: 'moonSpider',
    extra: [{ type: 'starling', from: 45, share: 0.15, most: 7 }, { type: 'umbral', from: 120, share: 0.12, most: 7 }],
    elites: [{ type: 'moonGuard', at: 140, health: 26 }, { type: 'moonGuard', at: 260, health: 46 }, { type: 'moonGuard', at: 380, health: 68 }] },
  duo3: { name: '개기월식', duo: 'moons', limit: 16, title: '해와 달의 사제',
    foes: '달 조각, 꼬마 달거미, 별 조각, 그림자 덩치, 달그림자 파수꾼', rule: '해의 자리와 달의 자리가 나타나면 16초 안에 한 사람씩 서세요. 늦으면 한동안 어두워져 더 아프게 맞습니다. 두 사제는 함께 쓰러뜨려야 합니다.',
    monster: 'moonlet', strength: 1.4, health: 1.8, rate: 0.68, boss: 'sunPriest',
    extra: [{ type: 'webling', from: 60, share: 0.25, most: 14 }, { type: 'starling', from: 45, share: 0.15, most: 8 }, { type: 'umbral', from: 100, share: 0.12, most: 8 }],
    elites: [{ type: 'moonGuard', at: 130, health: 28 }, { type: 'moonGuard', at: 250, health: 50 }, { type: 'moonGuard', at: 370, health: 74 }] },
};
Object.assign(CONFIG, {
  // 달빛 자리: first초 뒤 처음, 그 뒤로 every초마다 켜진다. 곁(near)에 hold초 함께 서 있으면 터진다
  // small, elite, boss: 최대 체력에서 깎는 비율. dark: 월식의 시간과 더 받는 피해
  moons: { first: 25, every: 38, near: 60, hold: 1.4, small: 0.7, elite: 0.14, boss: 0.035, stun: 1.6, heal: 0.08, dark: { time: 14, hurt: 0.25 } },
  // 별실: 두 사람의 거리가 from과 to 사이일 때 이어진다. every초마다 닿은 몬스터의 최대 체력에서 깎는다
  thread: { from: 70, to: 460, every: 0.3, wide: 9, small: 0.2, elite: 0.006, boss: 0.0011 },

  moonlet:  { speed: 6, health: 1, strength: 0.95, radius: 14, shards: 2 },
  webling:  { speed: 7, health: 0.8, strength: 0.85, radius: 13, shards: 2 },
  starling: { speed: 5.2, health: 1, strength: 0.9, radius: 14, shards: 3, key: 'starShot', keep: [170, 260], sight: 330, draw: 0.95, rest: 2.8, arrow: { speed: 235, size: 9, damage: 1.1 } },
  umbral:   { speed: 4.2, health: 3.2, strength: 1.35, radius: 21, shards: 5 },
  // 엘리트: 발밑을 내려치고, 멀면 틈이 있는 별 고리를 쏜다
  moonGuard: { tall: 128, healthPerPoint: 10, strength: 16, speed: 5.3, radius: 30, shards: 16, near: 210,
    smash: { radius: 88, windup: 0.85, damage: 31 }, ring: { count: 11, hole: 1.1, speed: 185, size: 10, damage: 22, windup: 0.7 }, rest: 1.9 },
  moonStag: { name: '달뿔 사슴', health: 400, healthPerPoint: 10, strength: 17, speed: 6, radius: 42, chase: 1, near: 170, rest: 1.35, rageBelow: 0.5, hurry: 0.75, windup: 0.7,
    horn: { reach: 190, angle: 130, windup: 0.75, damage: 35 }, rush: { windup: 0.75, length: 500, speed: 800, damage: 40, rest: 0.3 }, rushes: 2,
    rain: { count: 5, every: 0.36, radius: 58, time: 1, damage: 32, spread: 80 }, ring: { count: 14, hole: 1.15, speed: 195, size: 10, damage: 28 }, callAt: [0.66, 0.33], guards: ['starling', 'moonlet', 'moonlet', 'starling', 'moonlet'] },
  moonSpider: { name: '달거미', health: 480, healthPerPoint: 10, strength: 17, speed: 6.2, radius: 44, chase: 0.9, near: 170, rest: 1.35, rageBelow: 0.5, hurry: 0.72, windup: 0.65,
    fang: { reach: 185, angle: 120, windup: 0.7, damage: 36 }, leap: { count: 2, radius: 92, air: 0.9, again: 0.35, damage: 39 },
    web: { count: 5, spread: 1.1, speed: 225, size: 10, damage: 28, times: 3, every: 0.5 }, row: { count: 7, gap: 74, every: 0.11, radius: 46, time: 0.95, damage: 32 },
    callAt: [0.75, 0.5, 0.25], guards: ['webling', 'webling', 'webling', 'webling', 'webling', 'webling'] },
  // 해와 달의 사제: 하나가 쓰러져도 rise.time초 안에 다른 하나가 쓰러지지 않으면 rise.health로 일어난다
  sunPriest: { name: '해의 사제', health: 265, healthPerPoint: 10, strength: 16, speed: 5.6, radius: 36, chase: 1, near: 150, rest: 1.6, rageBelow: 0.5, hurry: 0.8, windup: 0.75, rise: { time: 13, health: 0.35 },
    staff: { reach: 170, angle: 120, windup: 0.75, damage: 36 }, fan: { count: 5, spread: 1, speed: 255, size: 10, damage: 30, times: 2, every: 0.55 }, row: { count: 6, gap: 80, every: 0.12, radius: 50, time: 1, damage: 35 } },
  moonPriest: { name: '달의 사제', health: 265, healthPerPoint: 10, strength: 16, speed: 5.6, radius: 36, chase: 1.3, near: 150, rest: 1.6, rageBelow: 0.5, hurry: 0.8, windup: 0.75, rise: { time: 13, health: 0.35 },
    staff: { reach: 170, angle: 120, windup: 0.75, damage: 36 }, ring: { count: 13, hole: 1.15, speed: 190, size: 10, damage: 30 }, rain: { count: 4, every: 0.42, radius: 58, time: 1, damage: 35, spread: 60 } },
});

/* ---------- 그림 ---------- */
const DUO_INK = { K: '#141022', w: '#eef2ff', W: '#b9c6ea', y: '#ffe08a', Y: '#e0b04a', d: '#8a7ed6', D: '#6a5eb4', c: '#9fe8ff', C: '#5fc0ee', s: '#d8ddf0', S: '#a4acd0', b: '#6f86c8', B: '#4c5f9e', o: '#ffb04a', O: '#d07a2a', n: '#2a2448', N: '#1c1834' };
Object.assign(FLIP, { d: 'D', b: 'B', o: 'O', y: 'Y', n: 'N', s: 'S' });
const PRIEST = ['.......yyyy', '.....yyyyyy', '....yy..www', '....y..wwww', '....y.wwwww', '....y.wKKKK', '....yywKcKK', '.....ywKcKK', '......wwKKK', '...wwwwwwww', '..wwwwwwwyy', '.wwwwwwwyyy', '.wwwwwwwwyy', 'www.wwwwwwy', 'www.wwwwwwy', 'ss..wwwwwwy', '....bbbbbby', '....bbbbbby', '...bbbbbbby', '...bbbbbbby', '...bbbbbbby', '..bbbbbbbbb', '..yyyyyyyyy'];
const DUOS = {
  // 달 조각: 웃는 달덩이
  moonlet: { mid: 7, hand: [7, 7], lift: 2, tool: [], body: mirrored(['....wwww', '..wwwwww', '.wwwwwww', '.wwwwwww', 'wwwKwwww', 'wwwKwwww', 'wwwwwwww', 'wwwwwKKK', '.wwwwwww', '.wwwwwww', '..wwwwww', '..ww.www']) },
  // 꼬마 달거미
  webling: { mid: 9, hand: [9, 7], lift: 2, tool: [], body: mirrored(['..d.......', '.d.d..dddd', '.d..dddddd', 'd..ddddddd', 'd.dddcdddd', '..dddcdddd', '.dddddddKK', 'd.dddddddd', 'd..ddddddd', '.d..d.dddd', '.d.d......', '..d.d.....']) },
  // 별 조각: 별을 쏜다
  starling: { mid: 7, hand: [7, 7], lift: 1, tool: [], body: mirrored(['.......y', '......yy', '......yy', '.....yyy', 'yyyyyyyy', '.yyyyyyy', '..yyKyyy', '...yKyyy', '...yyyKK', '..yyyyyy', '..yyyyyy', '.yyyy.yy', '.yy.....']) },
  // 그림자 덩치
  umbral: { ink: { d: '#4f7fb8', D: '#3a6296' }, mid: 11, hand: [11, 10], lift: 2, tool: [], body: mirrored(['.......ddddd', '.....ddddddd', '...ddddddddd', '..dddddddddd', '..dddddddddd', '.ddddccddddd', '.dddccccdddd', '.ddddccddddd', 'dddddddddddd', 'dddddddddddd', 'dddddddKKKKK', 'dddddddKwKwK', 'dddddddKKKKK', '.ddddddddddd', '.ddddddddddd', '.dddd..ddddd', '..dd....ddd.']) },
  // 엘리트: 달그림자 파수꾼. 초승달 투구와 둥근 몸
  moonGuard: { double: true, mid: 11, legs: 20, hand: [22, 13], lift: 2, turn: true, body: mirrored(['.y..........', '.yy.........', '.yyy....nnnn', '..yyy.nnnnnn', '...yynnnnnnn', '....yynnnnnn', '.....nnnnnnn', '.....nccnnnn', '.....nccnnnn', '......nnnnnn', '...bbbbbbbbb', '..bbbbbbbbbb', '.bbbbbbbbbyy', '.bbbbbbbbyyy', 'bbb.bbbbbbyy', 'bbb.bbbbbbbb', 'ss..bbbbbbbb', 'ss..yyyyyyyy', '....nnnnnnnn', '....nnnnnnnn', '....nnnn.nnn', '....nnn.....', '...ssss.....']),
    tool: [inset(21, 'yyy'), inset(20, 'yyyyY'), inset(20, 'yywyY'), inset(20, 'yyyyY'), inset(21, 'yYY'), ...Array(14).fill(inset(22, 'S'))] },
  // 보스: 달뿔 사슴
  moonStag: { double: true, mid: 16, legs: 25, hand: [16, 16], lift: 3, tool: [], body: mirrored(['..y...y..........', '..y..yy...y......', '.yy..y...yy......', '.y..yy..yy.......', '.yy.y..yy...y....', '..yyy.yy...yy....', '...yyyyy..yy.....', '.....yyyyyy......', '.......yyy..wwwww', '........yywwwwwww', '......ww.wwwwwwww', '.....wwwwwwwwwwyy', '......wwwwccwwwyy', '..........wcKwwww', '..........wccwwww', '...........wwwwww', '...........wwwsss', '............wssKK', '......wwwwwwwssss', '.....wwwwwwwwwwww', '....wwwwwwwwwwsss', '....wwwwwwwwwssss', '....wwwwwwwwsssss', '....wwwwwwwwwssss', '....wwwwwwwwwwwww', '....wwww..wwwwwww', '....wwww....www..', '....www.....www..', '....www.....www..', '....www.....www..', '....KKK.....KKK..']) },
  // 보스: 달거미. 등에 보름달 무늬
  moonSpider: { double: true, mid: 18, hand: [18, 12], lift: 3, tool: [], body: mirrored(['....dd.............', '...d.dd......ddddd', '..d...dd...ddddddd', '..d....dd.dddyyyyyy', '.d..d...dddyyyyyyyy', '.d.ddd..ddyyywwwwww', 'd..d..ddddyywwwwwww', 'd.d....dddyywwwwwww', 'd.d..ddddddyywwwwww', '..d.dd..dddyyywwwww', '.d..d..dddddyyyyyyy', '.d.d...ddddddyyyyyy', 'd..d..dddddddddddd', 'd..d.dd.dccddddddd', 'd..d.d..dccddccddd', '...d.d...dddddccddd', '..d..d....ddddddddd', '..d..d....dddwwdddd', '.....d.....ddwKdddd', '....d.......dwKdddd', '....d.......dw..ddd'].map(r => r.padEnd(19, 'd'))) },
  sunPriest: { double: true, ink: { b: '#d8862e', B: '#a85e1e', w: '#fff1d0', W: '#e4c88e', c: '#ffd84a' }, mid: 10, hand: [22, 14], lift: 3, body: mirrored(PRIEST),
    tool: [inset(21, 'y.y'), inset(20, 'yoooy'), inset(20, 'oowoo'), inset(20, 'yoooy'), inset(21, 'y.y'), ...Array(17).fill(inset(22, 'O'))] },
  moonPriest: { double: true, mid: 10, hand: [22, 14], lift: 3, body: mirrored(PRIEST).map((r, i) => i < 9 ? r.replaceAll('y', 'c').replaceAll('Y', 'C') : r),
    tool: [inset(21, 'ccc'), inset(20, 'cc'), inset(20, 'cw'), inset(20, 'cc'), inset(21, 'ccC'), ...Array(17).fill(inset(22, 'S'))] },
};
for (const key in DUOS) {
  const b = DUOS[key], ink = { ...BEAST_INK, ...DUO_INK, ...b.ink };
  BEASTS[key] = b.double ? { ...b, ink, mid: b.mid * 2, legs: b.legs && b.legs * 2, lift: b.lift * 2, hand: b.hand.map(v => v * 2), body: doubled(b.body), tool: doubled(b.tool) } : { ...b, ink };
}
// 쓰러진 사제: 웅크린 옷자락
for (const key of ['sunPriest', 'moonPriest']) BEASTS[key].down = doubled(mirrored(['.....wwwwww', '...wwwwwwww', '..wwwwwwwyy', '.bbbbbbbbby', 'bbbbbbbbbbb', 'yyyyyyyyyyy']));
Object.assign(EFFECTS, {
  starShot: { ink: { r: '#ff5a6a', y: '#ffe08a', w: '#ffffff' }, art: ['.....r.....', '....ryr....', '....ryr....', 'rrrryyyrrrr', '.ryyywyyyr.', '..ryywyyr..', '..ryyyyyr..', '.ryyyryyyr.', '.ryrr.rryr.', '.rr.....rr.'] },
  sunShot: { ink: { r: '#ff5a4a', y: '#ffb04a', w: '#fff3b0' }, art: ['...rrr...', '.rryyyrr.', '.ryywyyr.', 'ryywwwyyr', 'ryywwwyyr', 'ryywwwyyr', '.ryywyyr.', '.rryyyrr.', '...rrr...'] },
});
RISING.push('moonlet', 'webling', 'starling', 'umbral');
const DUO_DUST = { moonlet: 0xeef2ff, webling: 0x8a80d0, starling: 0xffe08a, umbral: 0x4f7fb8, moonGuard: 0x6f86c8, moonStag: 0xeef2ff, moonSpider: 0x8a80d0, sunPriest: 0xffb04a, moonPriest: 0x9fe8ff };
const DUO_ELITES = ['moonGuard'], DUO_BOSSES = ['moonStag', 'moonSpider', 'sunPriest', 'moonPriest'];
const duoLand = place => CONFIG.duos[place];

/* ---------- 배경 ---------- */
FORESTS.duo1 = { seed: 401, ground: ['#223a4e', '#29455a', '#315066', '#3b5e74'], path: ['#4a566e', '#58647c', '#68748a'], pebble: '#98a4b8', tuft: ['#5c8ea4', '#6fa2b4', '#4c7c94'], bloom: ['#d8e8ff', '#ffe9a8', '#b8d0ff'],
  leaf: ['#142438', '#1e3a50', '#2f5a6e', '#5a90a0', '#a0d0d8'], leaf2: ['#1a2440', '#283a60', '#405c8c', '#6c8cbc', '#b4d0ec'], cap: ['#b8d8ff', '#7ea4dc'], props: [['crystals', 6], ['stones', 6], ['crystals', 6], ['rubble', 5]], ink: { r: '#d8ecff', R: '#8fb4e4', 1: '#6fa2b4', 2: '#4c7c94' } };
FORESTS.duo2 = { seed: 419, ground: ['#2a2446', '#322b52', '#3b335f', '#463d6e'], path: ['#403a5e', '#4c456c', '#5a527c'], pebble: '#8880ae', tuft: ['#6a5ca4', '#7a6cb4', '#584c90'], bloom: ['#9fe8ff', '#ffe08a', '#c8b8ff'],
  leaf: ['#1a1434', '#2a2052', '#43357c', '#6a58a8', '#a898dc'], leaf2: ['#141c38', '#22305c', '#365088', '#5c7cb8', '#a0bce8'], cap: ['#9fe8ff', '#5fb0d8'], props: [['crystals', 6], ['rubble', 5], ['crystals', 6], ['stones', 6]], ink: { r: '#c8f0ff', R: '#6cb8e0', 1: '#7a6cb4', 2: '#584c90' } };
FORESTS.duo3 = { ...FORESTS.ruins, seed: 433, ground: ['#241f38', '#2c2643', '#352e4f', '#40385d'], seam: '#151024', glyph: ['#5a4a86', '#9fb4f0', '#e0b04a'], tuft: ['#54487c', '#62558c', '#463b6a'],
  leaf: ['#3a3454', '#514a70', '#6c648e', '#8e86ae', '#b8b0d4'], cap: ['#ffd88a', '#c8963e'], props: [['rubble', 5], ['crystals', 6], ['rubble', 5], ['stones', 6]], ink: { 1: '#62558c', 2: '#463b6a' } };

/* ---------- 규칙 ---------- */
const DUO = {
  readyDuo() {
    const { duo, plates, limit } = this.land;
    this.duo = null;
    if (!duo) return;
    this.duo = { kind: duo, plates: plates || [], limit: limit || 0, wait: CONFIG.moons.first, open: false, hold: 0, left: 0, dark: 0, tick: 0, tight: false };
    this.hard = { ...this.hard }; this.duoHurt = this.hard.damage;
  },
  // 살아 있는 두 사람. 혼자 남았으면 하나
  duoPair() {
    const c = this.coop, me = this.hero || this.player, m = c?.on && !c.solo ? c.mate : null;
    return [this.down || me.hp <= 0 ? null : me, m && !m.down && m.hp > 0 ? m : null].filter(Boolean);
  },
  duoAlone() { return !this.coop?.on || this.coop.solo; },
  duoLeads() { return this.duoAlone() || this.coop.role === 'host'; }, // 일이 벌어지는 때는 방장이 정한다
  tendDuo(dt) {
    const d = this.duo;
    if (!d || this.result) return;
    d.kind === 'thread' ? this.tendThread(d, dt) : this.tendMoons(d, dt);
  },
  // 몬스터를 최대 체력의 비율로 깎는다. 처치는 누구의 것도 아니다
  duoHit(g, { small, elite, boss }) {
    g.hp -= g.maxHp * (BOSSES.includes(g.type) ? boss : g.big ? elite : small); g.flash = .12;
    if (g.hp <= .001) this.duoKill ? this.duoKill(g) : this.kill(g);
  },

  /* ---------- 달빛 자리 ---------- */
  tendMoons(d, dt) {
    const c = CONFIG.moons, lead = this.duoLeads(), pair = this.duoPair(), alone = this.duoAlone();
    d.dark = Math.max(0, d.dark - dt);
    this.hard.damage = this.duoHurt * (d.dark ? 1 + c.dark.hurt : 1);
    if (!d.open) {
      d.wait -= dt;
      if (lead && d.wait <= 0) this.moonsOpen(this.land.plates || this.moonSpots());
      return;
    }
    const on = d.plates.map(([x, y]) => pair.some(p => Math.hypot(p.x - x, p.y - y) < c.near));
    d.on = on;
    d.hold = clamp(d.hold + ((alone ? on.some(Boolean) : on.every(Boolean)) ? dt : -dt * 1.5), 0, c.hold);
    if (d.limit && (alone || pair.length > 1)) d.left -= dt; // 친구가 쓰러져 있는 동안에는 기다린다
    if (!lead) return;
    if (d.hold >= c.hold) this.moonsBurst();
    else if (d.limit && d.left <= 0) this.moonsMiss();
  },
  // 월식: 두 사람의 가운데에서 양쪽으로 떨어진 두 곳
  moonSpots() {
    const { arena } = CONFIG, pair = this.duoPair(), p = pair[0] || this.player, q = pair[1] || p, a = rand(0, TAU), far = rand(210, 270);
    const cx = clamp((p.x + q.x) / 2, 380, arena.width - 380), cy = clamp((p.y + q.y) / 2, 330, arena.height - 330);
    return [1, -1].map(k => [Math.round(cx + Math.cos(a) * far * k), Math.round(cy + Math.sin(a) * far * k)]);
  },
  moonsOpen(plates) {
    const d = this.duo;
    if (!d) return;
    Object.assign(d, { plates, open: true, hold: 0, left: d.limit, on: [] });
    this.tellMate?.({ k: 'duo', at: 'open', plates });
    this.say(d.limit ? '해와 달의 자리가 나타났다! 한 사람씩 서세요' : '달빛이 차올랐다! 두 자리에 함께 서세요');
    sound('bell');
  },
  moonsBurst() {
    const c = CONFIG.moons, d = this.duo, p = this.hero || this.player;
    if (!d) return;
    Object.assign(d, { open: false, wait: c.every, hold: 0 });
    this.tellMate?.({ k: 'duo', at: 'burst' });
    sound('promote'); this.shake = Math.max(this.shake, 8);
    for (const [x, y] of d.plates) { this.flare('wave', x, y, { r: 330, ink: GLOW.holy }); this.burst(x, y - 10, 0xbfe0ff, 20); }
    if (!this.down && p.hp > 0) { const n = Math.min(p.maxHp - p.hp, Math.round(p.maxHp * c.heal)); if (n > 0) { p.hp += n; this.number(p.x, p.y - 50, `+${n}`, '#7dea8c'); } }
    if (!this.duoLeads()) return;
    for (const g of [...this.goblins]) if (g.state !== 'down' && !(g.z > 100)) { if (!g.big) g.stun = Math.max(g.stun, c.stun); this.duoHit(g, c); }
  },
  moonsMiss() {
    const c = CONFIG.moons, d = this.duo;
    if (!d) return;
    Object.assign(d, { open: false, wait: c.every - 8, hold: 0, dark: c.dark.time });
    this.tellMate?.({ k: 'duo', at: 'miss' });
    this.say('월식이 시작됐다! 한동안 더 아프게 맞습니다'); sound('wail');
  },
  hearDuo(o) { if (o.at === 'open') this.moonsOpen(o.plates); else if (o.at === 'burst') this.moonsBurst(); else if (o.at === 'miss') this.moonsMiss(); },

  /* ---------- 별실 ---------- */
  tendThread(d, dt) {
    const c = CONFIG.thread, [a, b] = this.duoPair(), far = b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
    d.tight = !!b && far > c.from && far < c.to;
    if (!d.tight || !this.duoLeads() || (d.tick -= dt) > 0) return;
    d.tick = c.every;
    for (const g of [...this.goblins]) if (g.state !== 'down' && !(g.z > 30) && this.nearLine(g.x, g.y, a.x, a.y, b.x, b.y) < g.r + c.wide) this.duoHit(g, c);
  },

  drawDuo() {
    const d = this.duo, t = this.time_, pen = this.ground, over = this.arc;
    if (!d || !this.center) return;
    for (const g of this.goblins) if (g.state === 'down' && g.type in DUO_RISE) { // 다시 일어날 때까지 남은 시간
      const k = clamp(g.t / CONFIG[g.type].rise.time, 0, 1);
      over.fillStyle(0x150f1a, .9).fillRect(g.x - 42, g.y - 58, 84, 11).fillStyle(0x9fe8ff, 1).fillRect(g.x - 39, g.y - 55, 78 * k, 5);
    }
    if (d.kind === 'thread') {
      const [a, b] = this.duoPair();
      if (!b || !d.tight) return;
      const n = 12, line = Array.from({ length: n + 1 }, (_, i) => { const f = i / n, s = Math.sin(f * 14 + t * 6) * 5 * Math.sin(f * Math.PI), w = Math.atan2(b.y - a.y, b.x - a.x); return { x: a.x + (b.x - a.x) * f - Math.sin(w) * s, y: a.y - 4 + (b.y - a.y) * f + Math.cos(w) * s }; });
      over.lineStyle(DOT * 4.5, 0x6fc0ff, .28).strokePoints(line, false).lineStyle(DOT * 1.4, 0xeafaff, .95).strokePoints(line, false);
      const f = t * .7 % 1; over.fillStyle(0xffe9a8, 1).fillRect(a.x + (b.x - a.x) * f - 4, a.y - 8 + (b.y - a.y) * f, 8, 8);
      return;
    }
    const c = CONFIG.moons, { view } = CONFIG;
    if (d.dark) over.fillStyle(0x0c0620, .3 * Math.min(1, d.dark)).fillRect(this.center.x - view.width / 2 - 20, this.center.y - view.height / 2 - 20, view.width + 40, view.height + 40); // 월식
    d.plates.forEach(([x, y], i) => {
      if (!d.open && d.limit) return;
      const tone = d.limit && i === 0 ? 0xffd75a : 0xa8d8ff, on = d.open && d.on?.[i], w = d.open ? .6 + Math.sin(t * 5) * .25 : .22;
      pen.fillStyle(tone, d.open ? on ? .34 : .16 : .05).fillCircle(x, y, c.near).lineStyle(DOT * 1.6, tone, w).strokeCircle(x, y, c.near).lineStyle(DOT, tone, w * .7).strokeCircle(x, y, c.near * .62);
      if (!d.open) { pen.fillStyle(tone, .2).fillCircle(x, y, c.near * clamp(1 - d.wait / c.every, 0, 1)); return; } // 차오르는 달
      if (d.hold) pen.fillStyle(0xffffff, .3).fillCircle(x, y, c.near * d.hold / c.hold);
      if (d.limit) over.fillStyle(0x150f1a, .9).fillRect(x - 36, y - 84, 72, 10).fillStyle(tone, 1).fillRect(x - 33, y - 81, 66 * clamp(d.left / d.limit, 0, 1), 4);
      if (!on) this.pointMoon(x, y, tone);
    });
  },
  // 화면 밖의 자리 방향
  pointMoon(x, y, tone) {
    const { view } = CONFIG, c = this.center, dx = x - c.x, dy = y - c.y, k = Math.min((view.width / 2 - 34) / Math.abs(dx || 1), (view.height / 2 - 34) / Math.abs(dy || 1));
    if (k < .94) this.arc.fillStyle(0x150f1a, 1).fillCircle(c.x + dx * k, c.y + dy * k, 14).fillStyle(tone, 1).fillCircle(c.x + dx * k, c.y + dy * k, 9);
  },

  /* ---------- 몬스터 ---------- */
  starlingAct(g) { this.archerAct(g); },
  moonGuardAct(g) {
    const { moonGuard: c } = CONFIG, { d, a } = this.toPlayer(g);
    if (g.state === 'windup') {
      g.mark.k = clamp(1 - g.t / c.smash.windup, 0, 1);
      if (g.t > 0) return;
      this.slam(g.mark, c.smash.damage); g.mark = null; this.rest(g, c.rest);
    } else if (g.t > 0) return;
    else if (g.state === 'rest') { g.state = 'chase'; g.t = .8; }
    else if (g.state === 'charge') { const r = c.ring; this.ring(g, 'starShot', r.count, a + rand(-1, 1), r.hole, r.speed, r.size, r.damage); this.rest(g, c.rest); }
    else if (d < c.near) { const [x, y] = this.aimNear(g, 24); g.state = 'windup'; g.t = c.smash.windup; g.mark = { x, y, r: c.smash.radius, k: 0 }; }
    else { g.state = 'charge'; g.t = g.chargeTime = c.ring.windup; }
  },
  // 차례로 나타나는 원. 친구의 화면에도 하나씩 보낸다 (danger)
  tendDrops(g, dt) {
    if (!g.drops?.length) return;
    for (const o of g.drops) if ((o.in -= dt) <= 0) { const [x, y] = o.at ? this.nearTo(o.at, o.spread) : [o.x, o.y]; this.danger(x, y, o.r, o.time, o.damage); }
    g.drops = g.drops.filter(o => o.in > 0);
  },
  nearTo(p, spread) { const { arena } = CONFIG, a = rand(0, TAU), far = Math.sqrt(Math.random()) * spread; return [clamp(p.x + Math.cos(a) * far, 10, arena.width - 10), clamp(p.y + Math.sin(a) * far, 10, arena.height - 10)]; },
  rainOn(g, { count, every, radius, time, damage, spread }, more = 0) { // 두 사람의 발밑을 차례로
    (g.drops ||= []);
    for (const p of this.duoPair()) for (let i = 0; i < count + more; i++) g.drops.push({ in: i * every + .01, at: p, spread: i ? spread : 10, r: radius, time, damage });
    sound('raise');
  },
  rowTo(g, a, { count, gap, every, radius, time, damage }) { // 한 줄로 뻗는 원
    (g.drops ||= []);
    for (let i = 1; i <= count; i++) g.drops.push({ in: i * every, x: g.x + Math.cos(a) * gap * i, y: g.y + Math.sin(a) * gap * i, r: radius, time, damage });
  },
  // 여러 번 나누어 쏘는 부채
  tendFans(g, dt, key, c) {
    if (!g.fans || (g.fanIn -= dt) > 0) return;
    g.fans--; g.fanIn = c.every;
    this.spray(g, key, this.toPlayer(g).a + (g.fans % 2 ? .12 : 0), c);
  },
  moonStagAct(g, dt) {
    const { moonStag: c } = CONFIG, { d, a } = this.toPlayer(g), rage = g.hp < g.maxHp * c.rageBelow, soon = rage ? c.hurry : 1;
    this.tendDrops(g, dt);
    if (g.state === 'landed') this.rest(g, 1);
    if (g.state === 'aim' || g.state === 'rush') { if (this.rushing(g, dt)) { if (--g.rushes > 0) this.aimRush(g); else this.rest(g, c.rest * soon); } return; }
    if (g.state === 'windup') { if (this.swung(g, c.horn.damage)) this.rest(g, c.rest * soon); return; }
    if (g.t > 0) return;
    if (this.callOnce(g, c.callAt)) { this.guardsAround(g, c.guards); this.say('달뿔 사슴이 별을 부른다!'); sound('roar'); }
    if (g.state === 'rest') { g.state = 'chase'; g.t = c.chase * soon; }
    else if (g.state === 'charge') {
      if (g.turn === 0) { g.rushes = c.rushes + (rage ? 1 : 0); return this.aimRush(g); }
      if (g.turn === 1) { this.rainOn(g, c.rain, rage ? 2 : 0); return this.rest(g, c.rest * soon + 1); }
      const r = c.ring; this.ring(g, 'starShot', r.count, a + rand(-1, 1), r.hole, r.speed, r.size, r.damage); this.rest(g, c.rest * soon);
    } else if (d < c.near && (g.close = !g.close)) this.wind(g, a, c.horn, c.horn.windup);
    else { g.turn = ((g.turn ?? -1) + 1) % 3; g.state = 'charge'; g.t = g.chargeTime = c.windup; }
  },
  moonSpiderAct(g, dt) {
    const { moonSpider: c } = CONFIG, { d, a } = this.toPlayer(g), rage = g.hp < g.maxHp * c.rageBelow, soon = rage ? c.hurry : 1;
    this.tendDrops(g, dt); this.tendFans(g, dt, 'starShot', c.web);
    if (g.state === 'landed') { if (--g.leaps > 0) { g.state = 'charge'; g.t = g.chargeTime = c.leap.again; } else this.rest(g, c.rest * soon); return; }
    if (g.state === 'windup') { if (this.swung(g, c.fang.damage)) this.rest(g, c.rest * soon); return; }
    if (g.t > 0) return;
    if (this.callOnce(g, c.callAt)) { this.guardsAround(g, c.guards); this.say('알에서 꼬마 달거미가 쏟아진다!'); sound('roar'); }
    if (g.state === 'rest') { g.state = 'chase'; g.t = c.chase * soon; }
    else if (g.state === 'charge') {
      if (g.turn === 0) return this.startJump(g, ...this.aimNear(g, 34), c.leap.air, { r: c.leap.radius, damage: c.leap.damage, height: 170 });
      if (g.turn === 1) { g.fans = c.web.times + (rage ? 1 : 0); g.fanIn = 0; return this.rest(g, c.rest * soon + c.web.every * c.web.times); }
      for (const p of this.duoPair()) { const b = Math.atan2(p.y - g.y, p.x - g.x); for (const k of rage ? [-.45, 0, .45] : [0]) this.rowTo(g, b + k, c.row); }
      sound('raise'); this.rest(g, c.rest * soon + .8);
    } else if (d < c.near && (g.close = !g.close)) this.wind(g, a, c.fang, c.fang.windup);
    else { g.turn = ((g.turn ?? -1) + 1) % 3; g.leaps = c.leap.count + (rage ? 1 : 0); g.state = 'charge'; g.t = g.chargeTime = c.windup; }
  },

  /* ---------- 해와 달의 사제 ---------- */
  twinOf(g) { return this.goblins.find(o => o !== g && o.type in DUO_RISE); },
  // 다른 하나가 서 있으면 다시 일어난다. 혼자 남은 판에서는 일어나지 않는다
  canRise(g) { if (!(g.type in DUO_RISE)) return FOES.canRise.call(this, g); const o = this.twinOf(g); return !this.result && !this.duoAlone() && !!o && o.state !== 'down'; },
  collapse(g) {
    FOES.collapse.call(this, g);
    if (!(g.type in DUO_RISE)) return;
    g.drops = []; g.fans = 0;
    this.say(`${CONFIG[g.type].name}가 쓰러졌다! ${CONFIG[g.type].rise.time}초 안에 다른 사제도 쓰러뜨리세요`);
  },
  sunPriestAct(g, dt) {
    if (g.state === 'landed' && !g.called) { // 반대쪽에 달의 사제가 내려온다
      g.called = true;
      const { arena, moonPriest: c, lord } = CONFIG, p = this.player, side = g.x > p.x ? -1 : 1;
      const o = this.addElite('moonPriest', clamp(p.x + side * 240, 80, arena.width - 80), clamp(p.y, 80, arena.height - 80), c.health);
      this.bossMax += o.maxHp;
      this.startJump(o, o.x, o.y, 1.3, { drop: true, r: lord.landRadius, damage: lord.landDamage });
    }
    this.priestAct(g, dt, CONFIG.sunPriest);
  },
  moonPriestAct(g, dt) { this.priestAct(g, dt, CONFIG.moonPriest); },
  priestAct(g, dt, c) {
    const o = this.twinOf(g);
    if (g.state === 'down' && !o) return this.kill(g); // 둘 다 쓰러졌다
    if (this.rising(g)) return;
    const { d, a } = this.toPlayer(g), rage = !o || o.state === 'down', soon = rage ? c.hurry : 1;
    this.tendDrops(g, dt); if (c.fan) this.tendFans(g, dt, 'sunShot', c.fan);
    if (g.state === 'landed') this.rest(g, c === CONFIG.sunPriest ? 1 : 1.7);
    if (g.state === 'windup') { if (this.swung(g, c.staff.damage)) this.rest(g, c.rest * soon); return; }
    if (g.t > 0) return;
    if (g.state === 'rest') { g.state = 'chase'; g.t = c.chase * soon; }
    else if (g.state === 'charge') {
      if (c.fan) {
        if (g.turn) { for (let i = 0; i < 4; i++) this.rowTo(g, a + i * Math.PI / 2, c.row); sound('raise'); }
        else { g.fans = c.fan.times + (rage ? 1 : 0); g.fanIn = 0; }
      } else if (g.turn) { const r = c.ring; this.ring(g, 'starShot', r.count, a + rand(-1, 1), r.hole, r.speed, r.size, r.damage); }
      else this.rainOn(g, c.rain, rage ? 1 : 0);
      this.rest(g, c.rest * soon + .6);
    } else if (d < c.near && (g.close = !g.close)) this.wind(g, a, c.staff, c.staff.windup);
    else { g.turn = g.turn ? 0 : 1; g.state = 'charge'; g.t = g.chargeTime = c.windup; }
  },
};
const DUO_RISE = { sunPriest: 1, moonPriest: 1 };

/* ---------- 달조각으로 바꾸는 의상과 장식 ---------- */
// pass: 상점에서 팔지 않는다. duo: 다인 플레이의 교환소에서만 (duo-box.js)
COSTUMES.johnson.push({ id: 'sunknight', name: '해의 기사', cost: 'epic', pass: true, duo: true,
  ink: { h: '#e8a83a', H: '#ffd76a', b: '#c07a24', n: '#5a3a1c', e: '#ffd75a', r: '#f1e6cc', R: '#cdb88c', G: '#fff0b8', g: '#f0bc4a', q: '#b87a24', L: '#4a3020', l: '#6a4628', y: '#ffffff', Y: '#e0d0b0', '1': '#fff6c8', '2': '#ffc63e', '3': '#d98a1c' },
  over: [[6, -4, '1'], [3, -3, '2..1..2'], [3, -2, '12.1.21'], [2, -1, '322222223'], [6, 14, '121'], [6, 13, '.2'], [6, 15, '.2']],
  weapon: { w: '#fffbe0', W: '#ffd75a', x: '#d98a1c', y: '#fff0b8', Y: '#b87a24' },
  fx: { ink: [0xa8641a, 0xf0a832, 0xffe27a, 0xffffff], charm: 'star', note: '햇살 같은 금빛 궤적과 별 조각' } });
COSTUMES.jaina.push({ id: 'moonwitch', name: '달의 마녀', cost: 'epic', pass: true, duo: true,
  ink: { U: '#dfe8ff', u: '#a4b8ea', v: '#5f74b4', r: '#8fd8ff', R: '#4a9ad0', h: '#4a4a86', H: '#7474b8', y: '#fff3b8', Y: '#d8bc6a', '1': '#fff3b8', '2': '#ffffff', '3': '#8fd8ff' },
  over: [[7, -4, '.11'], [6, -3, '11'], [6, -2, '1'], [6, -1, '11'], [7, 0, '.11'], [3, 5, '3....3'], [2, 18, '2.....3'], [4, 20, '3...2..3'], [2, 22, '2..3...2']],
  weapon: { o: '#fff3b8', O: '#d8bc6a', f: '#ffffff', l: '#a4b8ea', L: '#5f74b4', y: '#dfe8ff', Y: '#a4b8ea' },
  fx: { ink: [0x3a56a8, 0x7fa8f0, 0xdff0ff, 0xffffff], charm: 'moon', note: '은은한 달빛 마법과 초승달 조각' } });
