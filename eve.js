// 시즌 이벤트 "섣달그믐 밤": 숫자, 도트 그림, 배경, 움직이는 규칙. blood.js 뒤에 읽는다. 화면과 보상은 event.js
/* ---------- 숫자 ---------- */
// 이벤트 맵은 CONFIG.places에 넣지 않는다. 맵 목록, 기록, 다음 맵 열기에 섞이지 않게 한다 (landOf가 찾아 준다)
CONFIG.events = {
  eve: {
    from: [2026, 12, 30], to: [2027, 2, 14],        // 여는 날과 마지막 날(포함)
    looks: [1, 3, 5],                              // 이만큼 깰 때마다 한정 의상을 하나씩 고른다
    steps: [{ silver: 60 }, { souls: 30 }],         // 한 번씩: 어둑시니가 나올 때까지 버티기, 어둑시니 쓰러뜨리기
    // 난이도: 몬스터의 피해와 체력, 깰 때마다 받는 것(win. 판이 끝나면 늘 받는 것에 더해). 깬 횟수는 어느 난이도든 똑같이 센다
    modes: {
      normal: { name: '보통',        damage: 0.45, health: 0.35, win: { silver: 20, souls: 8 } },
      hard:   { name: '어려움',      damage: 0.53, health: 0.4,  win: { silver: 35, souls: 14 } },
      brutal: { name: '매우 어려움', damage: 0.8,  health: 0.5,  win: { silver: 50, souls: 20 } },
    },
    gifts: ['t-eve', 'f-lantern'],                  // 처음 깨면 받는 장식 (decor.js)
    land: { name: '섣달그믐 밤', event: 'eve', lamps: [[560, 370], [1360, 370], [560, 850], [1360, 850]],
      foes: '야광귀, 도깨비불, 탈꾼, 외다리 도깨비, 장승', text: '마을의 등불 네 개가 하나씩 꺼집니다. 꺼진 등불 곁에 2초 서 있으면 다시 켜집니다. 꺼진 등불이 많을수록 어두워지고 몬스터가 강해집니다. 야광귀에게 신발을 뺏기면 그 야광귀를 잡거나 15초가 지날 때까지 대시를 쓸 수 없습니다.',
      monster: 'nightling', strength: 1.85, health: 2.55, rate: 0.62, boss: 'exorcist', mid: { type: 'gloomling', at: 225 },
      extra: [{ type: 'goblinFire', from: 15, share: 0.2, most: 12 }, { type: 'masker', from: 75, share: 0.16, most: 6 }],
      elites: [{ type: 'dokkaebi', at: 135, health: 24 }, { type: 'totem', at: 188, health: 65 }, { type: 'dokkaebi', at: 290, health: 150 }, { type: 'totem', at: 350, health: 170 }, { type: 'dokkaebi', at: 415, health: 210 }] },
  },
};
Object.assign(CONFIG, {
  // 등불: first초 뒤부터 every초마다 하나씩 꺼진다(warn초 동안 깜박인다). 곁(near)에 hold초 서 있으면 켜진다. 꺼진 등불 하나마다 몬스터의 피해 +hurt, 속도 +fast. 빛(glow) 안의 일반 몬스터는 slow만큼 느리다
  lamps: { first: 24, every: 21, warn: 2.5, near: 72, hold: 2, glow: 168, hurt: 0.09, fast: 0.05, slow: 0.18, dusk: [0, 0.2, 0.42, 0.62, 0.84] },

  // 야광귀: 닿으면 신발을 훔쳐 달아난다. 되찾은 뒤 again초 동안은 훔치지 않는다. tire초가 지나면 지쳐서 신발을 버린다
  nightling: { speed: 6.1, health: 1, strength: 0.75, radius: 14, shards: 3, flee: 4.6, again: 10, tire: 15 },
  // 도깨비불: 절반쯤은 가까운 등불로 날아가 불을 끄고 사라진다
  goblinFire: { speed: 5.8, health: 0.6, strength: 0.75, radius: 13, shards: 2, weak: 'water', lamp: 0.6 },
  // 탈꾼: 거리를 두고 긴 소매를 뿌린다
  masker: { speed: 5.4, health: 1.5, strength: 1, radius: 15, shards: 3, keep: [110, 190], sleeve: { sight: 230, length: 250, half: 17, windup: 0.85, damage: 1, rest: 2.4 } },
  // 엘리트: 외다리 도깨비. 연달아 뛰어 내려찍고 방망이를 휘두른다
  dokkaebi: { tall: 132, healthPerPoint: 10, strength: 18, speed: 5.4, radius: 30, shards: 16, near: 400,
    hop: { count: 2, windup: 0.6, again: 0.4, air: 0.85, radius: 76, damage: 23 }, club: { reach: 175, angle: 150, windup: 0.75, damage: 28 }, rest: 2.4 },
  // 엘리트: 장승. 캐릭터 곁에서 솟아나 길을 막고 틈이 있는 충격파를 낸다. far보다 멀어지면 따라 솟는다
  totem: { tall: 168, healthPerPoint: 10, strength: 16, speed: 0, radius: 30, shards: 16, far: 430, sprout: { time: 1.05, radius: 88, damage: 30, off: 130 }, every: 2.5, windup: 0.7,
    wave: { speed: 215, far: 420, half: 11, gaps: 3, gap: 0.42, damage: 27 } },

  // 중간 보스: 어둑시니. 어둠 속에서는 커지고 피해를 절반만 받는다. 켜진 등불의 빛 안에서는 작아지고 피해를 그대로 받는다
  gloomling: { name: '어둑시니', health: 480, healthPerPoint: 10, strength: 17, speed: 5.7, radius: 40, swell: 0.5, grows: 11, shrinks: 2.2, chase: 0.9, rest: 1.35, near: 185, rageBelow: 0.5, hurry: 0.8, windup: 0.7,
    claw: { reach: 205, angle: 130, windup: 0.75, damage: 32 },
    hands: { count: 6, every: 0.38, radius: 56, time: 0.8, damage: 27 },
    ring: { count: 18, hole: 1.05, speed: 200, size: 12, damage: 25 },
    gone: 1.4, from: 125, callAt: [0.66, 0.33], guards: 5 },
  // 마지막 보스: 방상시. 네 눈이 하나씩 빛나며 저마다 다른 공격을 한다. 체력이 절반 아래면 둘이 함께 빛난다
  exorcist: { name: '방상시', health: 1300, healthPerPoint: 10, strength: 19, speed: 5.8, radius: 44, chase: 0.9, near: 165, rest: 1.1, rageBelow: 0.5, hurry: 0.68, windup: 0.9,
    sweep: { reach: 215, angle: 140, windup: 0.8, damage: 40 },
    rush: { windup: 0.75, length: 520, speed: 880, damage: 42, rest: 0.25 }, rushes: 2,
    dial: { parts: 6, safe: 2, times: 3, time: 1.1, again: 0.95, reach: 480, damage: 38 },
    wave: { speed: 230, far: 560, half: 12, gaps: 3, gap: 0.4, damage: 36 }, waves: 3, waveEvery: 0.75,
    hunt: { count: 6, every: 0.4, radius: 56, time: 0.8, damage: 34 }, fan: { count: 7, spread: 1.3, speed: 300, size: 10, damage: 32 },
    callAt: [0.75, 0.5, 0.25], guards: ['masker', 'nightling', 'nightling', 'masker', 'nightling', 'nightling'] },
});

/* ---------- 그림 ---------- */
const EVE_INK = { K: '#120f18', w: '#f7f2e4', W: '#cfc6b4', c: '#ffd84a', C: '#fff3b0', s: '#8f9cc0', S: '#6d799e', h: '#262a40', H: '#1a1d2e', r: '#d8404a', R: '#9c2834', b: '#3f6cb8', B: '#2c4c88', g: '#4a9c74', G: '#347454', y: '#e8b84a', Y: '#a87c2c',
  t: '#9a6a42', T: '#6e482e', k: '#30241f', o: '#e4774e', O: '#b4533a', f: '#6e5240', F: '#503a2e', i: '#7ff0ff', I: '#38b8e0', j: '#2478b8', n: '#e6eefb', N: '#b3c2de', m: '#b8c0cc', M: '#7c8698', d: '#2a2440', D: '#1c182e', p: '#f0a0b0' };
Object.assign(FLIP, { h: 'H', r: 'R', b: 'B', g: 'G', o: 'O', f: 'F', d: 'D', y: 'Y', t: 'T', s: 'S', m: 'M', n: 'N' });
const EVES = {
  // 야광귀: 신발을 훔쳐 달아난다
  nightling: { mid: 8, legs: 15, hand: [16, 11], lift: 2, body: mirrored(['...h....h', '..hh.h.hh', '...hhhhhh', '.hhhhhhhh', '..hhhssss', '.hhhsssss', '..hsccKss', '..hscCKss', '..hsccKss', '..hsssKKK', '...sswKwK', '..ssttttt', '.ss.ttttt', '.ss.ttttt', '.ss.ttktt', '....ss...', '....ss...', '...sss...']),
    tool: [...blank(9), inset(16, '...r'), inset(16, 'r..rr'), inset(16, 'rwwrr'), inset(16, 'rrrrR')] },
  // 도깨비불
  goblinFire: { mid: 6, hand: [6, 6], lift: 0, body: ['.....i.......', '......i...i..', '..i...ii.....', '......iii....', '.....iiii..i.', '....iiIii....', '...iiiIiii...', '..iiCiiiCii..', '.iiCCCiCCCii.', '.iiCKCCCKCiI.', 'iiICKCCCKCIiI', 'iiICCCCCCCIiI', '.iICCKKKCCIi.', '.jIICCCCCIIj.', '..jIIIIIIIj..', '...jjjjjjj...'], tool: [] },
  // 탈꾼: 긴 소매를 뿌린다
  masker: { mid: 8, hand: [17, 11], lift: 2, body: mirrored(['......hhh', '....hhhhh', '...hwwwww', '...wwwwww', '...wKKKww', '...wwwwww', '...wrrwww', '...wrrwrr', '....wwwrr', '.....wwww', '..ggggggy', '.ggggggyy', 'ww.gggggy', 'ww.rrrrrr', 'ww.gggggg', 'ww..ggggg', 'w...wwwww', 'w...wwwww', '....kk...']), tool: [] },
  // 엘리트: 외다리 도깨비
  dokkaebi: { double: true, mid: 11, legs: 20, hand: [23, 15], lift: 2, turn: true, body: mirrored(['....h...h..h', '...hh.hhhhhh', '..hhhhhhhhhh', '...hhhhhhhhh', '..hhhooooooo', '..hhokkkoooo', '...oocKKoooo', '...ooccKoooo', '...ooooooooo', '...oohhhhhOO', '....hhKKKKKK', '....hhhwKKKK', '.ooo.hhhhhhh', 'ooooo.hhhhhh', 'oooooooohhhh', 'ooo.oooooohh', 'ooo.oooooooo', 'ooo.yyyyyyyy', 'ooo.bbbbbbbb', 'oo..bbbbbbbb', '.....bbbbbbb', '........oooo', '........oooo', '........oooo', '.......ooooo']),
    tool: [inset(22, 'tt'), inset(21, 'ttTT'), inset(20, 'wtttTw'), inset(20, 'ttwtTT'), inset(20, 'tttTTT'), inset(20, 'wttwTw'), inset(20, 'ttttTT'), inset(20, 'ttwtTT'), inset(21, 'ttTT'), inset(21, 'wtTw'), inset(21, 'ttTT'), inset(22, 'tT'), inset(22, 'tT'), inset(22, 'tT'), inset(21, 'OOO'), inset(21, 'OOO'), inset(22, 'tT')] },
  // 엘리트: 장승
  totem: { double: true, mid: 8, hand: [8, 8], lift: 0, body: mirrored(['......nnn', '....nnnnn', '...hhhhhh', 'nn.hhhhhh', 'hhhhhhhhh', '...tttttt', '..ttkkktt', '..twwwktt', '.ttwKwktT', '.ttwwwktT', '..tttttTT', '..rrttTTT', '..rrttttt', '..ttKKKKK', '..ttKwKwK', '..ttKKKKK', '..ttKwKwK', '...tttttt', '...tttttt', '...ttwwww', '...ttwKKK', '...ttwwKw', '...ttwKKK', '...ttwwww', '...ttwKwK', '...ttwwKw', '...ttwwww', '...tttttt', '..nnntttt', '.nnnnnnnn']), tool: [] },
  // 중간 보스: 어둑시니. 어둠 속에서 커진다
  gloomling: { double: true, mid: 16, hand: [16, 16], lift: 1, body: mirrored(['...........HHHHHH', '..........HHHHHHH', '..........HHHHHHH', '..........HHHHHHH', '..........mmmmmmm', '...HHHHHHHHHHHHHH', '.HHHHHHHHHHHHHHHH', '...HHHHHHHHHHHHHH', '.......dddddddddd', '......ddddddddddd', '......dddCCCddddd', '.....dddCCCCCdddd', '.....dddCCKKCdddd', '.....dddCCKKCdddd', '......dddCCCddddd', '......ddddddddddd', '....ddddKdddddddd', '..dddddddKKKKKKKK', '.ddddddddKwKKwKKw', '.dddddddddKKKKKKK', 'dddddddddddKwKKwK', 'ddd.ddddddddddddd', 'ddd.ddddddddddddd', 'ddd.ddddddddddddd', 'ddd..dddddddddddd', 'dddd.dddddddddddd', 'd.dd..ddddddddddd', 'd.d...ddddddddddd', '......ddddddddddd', '.....dddddddddddd', '....ddd.dddd.dddd', '...dd...dd....dd.']), tool: [] },
  // 보스: 방상시. 황금 눈 넷의 탈
  exorcist: { double: true, mid: 15, legs: 32, hand: [30, 20], lift: 3, body: mirrored(['.....ff...fff...', '....ffffffffffff', '...fffffffffffff', '..ffffffffffffff', '..ffrrrrrrrrrrrr', '.ffrrrrrrrrrrrrr', '.ffrkkkkrrkkkkrr', '.ffrryyyyrryyyyr', '.ffrryCCyrryCCyr', '.ffrryCKyrryCKyr', '.ffrryyyyrryyyyr', '.ffrrrrrrrrrrrrr', '.fffrrrrrrrrryyy', '.fffrwrrrrrryyyy', '.fffrwwKKKKKKKKK', '..ffrrwKwKwKwKwK', '..fffrrKKKKKKKKK', '...ffrrKwKwKwKwK', '..fffffrrrrrrrrr', '.fffffffwwwwwwww', 'ffffffffdwwwwwww', 'fffffffddddwwwww', 'ffffffdddddddddd', 'dddd.ddddddddddd', 'dddd.ddddddddddd', 'dddd.yyyyyyyyyyy', 'oooo.ddddddddddy', 'ooo..rrrrrrrrrry', '.....rrrrrrrrrrr', '.....rrrrrrrrrrr', '....rrrrrrrrrrrr', '....yyyyyyyyyyyy', '......kkkk......', '.....kkkkk......']),
    tool: [inset(30, 'm'), inset(30, 'm'), inset(29, 'mwM'), inset(29, 'mwM'), inset(29, 'mwM'), inset(29, 'mwM'), inset(28, 'mmwMM'), inset(29, 'yyY'), inset(29, 'rrR'), inset(28, 'r.r.R'), ...Array(15).fill(inset(30, 't')), inset(29, 'OOO'), inset(29, 'OOO'), ...Array(6).fill(inset(30, 'T'))] },
};
for (const key in EVES) {
  const b = EVES[key], ink = { ...BEAST_INK, ...EVE_INK, ...b.ink };
  BEASTS[key] = b.double ? { ...b, ink, mid: b.mid * 2, legs: b.legs && b.legs * 2, lift: b.lift * 2, hand: b.hand.map(v => v * 2), body: doubled(b.body), tool: doubled(b.tool) } : { ...b, ink };
}
FORESTS.eve = { seed: 307, ink: { 1: '#eef3ff', 2: '#b9c6e2', 3: '#8593b8', 4: '#2a2d44', 5: '#3b405e', 6: '#7a4c34', 7: '#573424', 8: '#ffd278', 9: '#e8dcc4', s: '#c23a44', t: '#3a62ac', u: '#5a3a30', S: '#7a4a3a', T: '#985e46' },
  ground: ['#2b3150', '#343b5c', '#3f476b', '#4b547c'], path: ['#3a3444', '#463f50', '#534b5c'], pebble: '#756b7c', tuft: ['#6d7aa4', '#7e8bb4', '#5d6992'], bloom: ['#a9b6d8', '#a9b6d8', '#a9b6d8'],
  leaf: ['#141d30', '#1c2a40', '#2c4256', '#7486ac', '#c2cfea'], leaf2: ['#181c30', '#242b44', '#3a4664', '#8492b6', '#d2dcf2'],
  props: [['house', 16], ['jars', 7], ['sotdae', 4], ['drift', 4], ['house', 16], ['stones', 6], ['drift', 4], ['jars', 7]] };
Object.assign(PIECES, {
  house: ['......1111111111111111111111......', '....11111111111111111111111122....', '...1112111211121112111211121122...', '..111411141114111411141114111422..', '.11454145414541454145414541454122.', '4454545454545454545454545454545454', '.44444444444444444444444444444444.', '...679999967999999999769999967....', '...679797967988888889769797967....', '...679999967988787889769999967....', '...679797967988888889769797967....', '...679999967988787889769999967....', '...679999967988888889769999967....', '...677777767777777777767777767....', '..33333333333333333333333333333...', '.1111111111111111111111111111111..'],
  jars: ['....11.......', '...uuuu......', '..STSSSu..11.', '..TSSSSu.uuuu', '..TSSSSuSTSSu', '..SSSSuuTSSSu', '11.uuuu.SSSuu', '1111111111112'],
  sotdae: ['..9.....', '.9999999', '...99999', '....6...', '....6...', '....6...', '....7...', '....6...', '....6...', '....7...', '....6...', '....6...', '....7...', '..1111..'],
  stones: ['.....11.....', '....nmml....', '...1mmlk1...', '...nmmllk...', '..11111111..', '..nmmmmllk..', '.1111111112.', 'nmmmmmmlllkk'],
});
// 등불: 켜진 것과 꺼진 것
const lamp = lit => ['......6......', '.....666.....', '......6......', '...ssssssS...', '..ssssssssS..', '..sssxxxssS..', '..ssxxxxxsS..', '..ssssxsssS..', '..ttttxtttT..', '..tttttttt T.'.replace(' ', ''), '...ttttttT...', '....yyyyY....', '......y......', '......6......', '......6......', '......7......', '......6......', '......7......', '.....111.....', '...1111112...'];
Object.assign(EFFECTS, { lampOn: { ink: { 1: '#eef3ff', 2: '#b9c6e2', 6: '#7a4c34', 7: '#573424', s: '#ff6a5a', S: '#d8404a', x: '#fff3b0', t: '#5a90f0', T: '#3f6cb8', y: '#ffd84a', Y: '#e8b84a' }, art: lamp() },
  lampOff: { ink: { 1: '#b9c6e2', 2: '#8593b8', 6: '#4e3428', 7: '#3a261e', s: '#5e3440', S: '#46262f', x: '#6e5a5a', t: '#34425e', T: '#26304a', y: '#6e5a3a', Y: '#54442c' }, art: lamp() } });

Object.assign(EFFECTS, {
  gloomOrb: { ink: { r: '#ff5a6a', d: '#2a2440', D: '#4a3f70', w: '#fff3b0' }, art: ['...rrrrr...', '..rdddddr..', '.rdDDddddr.', 'rdDDdddddr.', 'rdDdwddwddr', 'rdddwddwddr', 'rdddddddddr', '.rdddddddr.', '..rdddddr..', '...rrrrr...'] },
  eveSpear: { ink: { r: '#ff5a4a', y: '#ffd84a', Y: '#e8b84a', w: '#fff3b0', t: '#9a6a42' }, art: ['.........rrr...', 'rrrrrrrrrywwrr.', 'ttttttttYywwwwr', 'rrrrrrrrrywwrr.', '.........rrr...'] },
});
RISING.push('nightling', 'goblinFire', 'masker');
const EVE_DUST = { nightling: 0x8f9cc0, goblinFire: 0x7ff0ff, masker: 0xf7f2e4, dokkaebi: 0xe4774e, totem: 0x9a6a42, gloomling: 0x4a3f70, exorcist: 0xd8404a };
const EVE_ELITES = ['dokkaebi', 'totem'], EVE_BOSSES = ['gloomling', 'exorcist'];
const EVE_SEEN = { gloomling: g => g.state === 'gone' ? 0 : 1, totem: g => g.state === 'under' ? 0 : 1, goblinFire: (g, t) => .85 + Math.sin(t * 9 + g.maxHp) * .15 };
const EYES = [-42, -11, 11, 42]; // 방상시의 네 눈의 자리 (가운데에서 옆으로)
const eventLand = place => CONFIG.events[place]?.land;

/* ---------- 규칙 ---------- */
const EVE = {
  readyEve() {
    for (const l of this.lamps || []) { l.o.destroy(); l.glow.destroy(); }
    this.lamps = []; this.thief = null; this.safeUntil = 0; this.lag = 0; this.midDone = false; this.duskNow = 0; this.duskIn = 0;
    this.nightfall?.setVisible(false);
    const { lamps, event } = this.land, c = CONFIG.lamps;
    if (!lamps) return;
    this.eveHard = CONFIG.events[event].modes[eventMode]; // 고른 난이도 (event.js)
    this.hard = { ...this.eveHard };
    this.snuffIn = c.first;
    lampTextures(this);
    for (const [x, y] of lamps) this.lamps.push({ x, y, lit: true, hold: 0, warn: 0,
      glow: this.add.image(x, y - 14, 'lampGlow').setScale(c.glow * 2 / 128).setDepth(-290).setBlendMode('ADD'),
      o: this.add.image(x, y + 18, 'lampOn').setScale(1.4 / RES).setOrigin(.5, 1).setDepth(y + 18) });
  },
  unlit() { return this.lamps.filter(l => !l.lit).length; },
  inLight({ x, y }) { return this.lamps.some(l => l.lit && Math.hypot(l.x - x, l.y - y) < CONFIG.lamps.glow); },
  tendEve(dt) {
    const c = CONFIG.lamps, p = this.player, hard = this.eveHard;
    this.moveTraps(dt);
    if (this.result) return;
    if (!this.boss || this.boss.type !== 'gloomling') this.snuffIn -= dt;
    if (this.snuffIn <= c.warn && !this.flickers) { this.flickers = this.pickLamp(); if (this.flickers) sound('gale'); }
    if (this.snuffIn <= 0) { if (this.flickers) this.snuffLamp(this.flickers); this.flickers = null; this.snuffIn = c.every; }
    for (const l of this.lamps) {
      if (l.lit) { l.hold = 0; continue; }
      const by = Math.hypot(l.x - p.x, l.y - p.y) < c.near;
      l.hold = Math.max(0, l.hold + (by ? dt : -dt));
      if (l.hold >= c.hold) this.lightLamp(l);
    }
    const n = this.unlit();
    this.hard.damage = hard.damage * (1 + c.hurt * n);
    this.duskNow += clamp(c.dusk[n] - this.duskNow, -dt * .9, dt * .9);
    if (this.thief && this.time_ - this.thiefAt > CONFIG.nightling.tire) { this.thief.state = 'chase'; this.thief.speed = CONFIG.nightling.speed; this.shoesBack(); }
    if (this.thief && !this.goblins.includes(this.thief)) this.shoesBack();
  },
  pickLamp() { const lit = this.lamps.filter(l => l.lit); return lit[Math.floor(Math.random() * lit.length)]; },
  snuffLamp(l) {
    if (!l.lit) return;
    l.lit = false; l.hold = 0; if (this.flickers === l) this.flickers = null;
    sound('dive'); this.burst(l.x, l.y - 20, 0x5a90f0, 12);
    const n = this.unlit();
    this.say(n === this.lamps.length ? '모든 등불이 꺼졌다!' : '등불이 꺼졌다!');
  },
  lightLamp(l) {
    l.lit = true; l.hold = 0;
    sound('ready');
    this.burst(l.x, l.y - 20, 0xffd84a, 22);
    this.flare('wave', l.x, l.y, { r: CONFIG.lamps.glow, ink: GLOW.holy });
  },
  hype(g) {
    const c = CONFIG.lamps, v = BLOOD_FOES.hype.call(this, g);
    return this.lamps.length ? v * (1 + c.fast * this.unlit()) * (!g.big && this.inLight(g) ? 1 - c.slow : 1) : v;
  },

  // 신발 도둑
  bitten(g, act) {
    const sore = this.hurtSum;
    BLOOD_FOES.bitten.call(this, g, act);
    if (g.type !== 'nightling' || this.hurtSum <= sore || this.thief || this.result || this.time_ < this.safeUntil) return;
    this.thief = g; this.thiefAt = this.time_; g.state = 'flee'; g.speed = CONFIG.nightling.flee;
    sound('wail');
    this.say('신발을 뺏겼다! 야광귀를 잡으세요');
  },
  shoesBack() {
    this.thief = null; this.safeUntil = this.time_ + CONFIG.nightling.again;
    if (this.result) return;
    sound('ready');
    this.number(this.player.x, this.player.y - 60, '신발을 되찾았다!', '#ffe07a');
  },
  barefoot() { return !!this.thief; },
  nightlingAct(g, dt) {
    if (g.state !== 'flee' || g.stun) return;
    const p = this.player, { arena } = CONFIG, cx = arena.width / 2, cy = arena.height / 2, away = Math.atan2(g.y - p.y, g.x - p.x), edge = Math.min(g.x, arena.width - g.x, g.y, arena.height - g.y);
    // 벽에 가까우면 옆으로 돌아 달아난다
    const side = Math.sin(Math.atan2(cy - g.y, cx - g.x) - away) > 0 ? 1 : -1, a = away + (edge < 130 ? side * (1 - edge / 130) * 1.5 : 0), v = g.speed * CONFIG.speedPerPoint * this.slowed(g) * dt;
    g.x += Math.cos(a) * v; g.y += Math.sin(a) * v; g.walk += dt * 15;
  },
  // 도깨비불이 노리는 등불
  preyOf(g) {
    if (g.type === 'goblinFire' && (g.hunts ??= Math.random() < CONFIG.goblinFire.lamp)) {
      const l = this.lamps.filter(l => l.lit).sort((a, b) => Math.hypot(a.x - g.x, a.y - g.y) - Math.hypot(b.x - g.x, b.y - g.y))[0];
      if (l) return { x: l.x, y: l.y, hp: 1, lamp: l };
    }
    return SUMMONS.preyOf.call(this, g);
  },
  goblinFireAct(g) {
    const l = g.prey.lamp;
    if (!l?.lit || Math.hypot(l.x - g.x, l.y - g.y) > 30) return;
    this.snuffLamp(l);
    this.goblins.splice(this.goblins.indexOf(g), 1); g.shadow.destroy(); this.burst(g.x, g.y - 10, 0x7ff0ff, 10); this.fallen(g);
  },
  maskerAct(g) {
    const { sleeve: c } = CONFIG.masker, { d, a } = this.toPlayer(g);
    if (g.state === 'aim') {
      if (g.stun) { g.line = null; g.state = 'chase'; g.t = .8; return; } // 맞으면 끊긴다
      g.line.k = 1 - Math.max(0, g.t) / c.windup;
      if (g.t > 0) return;
      const { x, y, a: way } = g.line, x2 = x + Math.cos(way) * c.length, y2 = y + Math.sin(way) * c.length;
      this.struck((px, py, r) => this.nearLine(px, py, x, y, x2, y2) < c.half + r, Math.round(g.strength * c.damage));
      sound('slash'); g.lash = { x, y, a: way, left: .22 };
      g.line = null; g.state = 'chase'; g.t = c.rest * rand(.85, 1.2);
    } else if (g.t <= 0 && !g.stun && d < c.sight) { g.state = 'aim'; g.t = c.windup; g.line = { x: g.x, y: g.y, a, length: c.length, half: c.half, k: 0 }; }
  },

  dokkaebiAct(g) {
    const { dokkaebi: c } = CONFIG, { d, a } = this.toPlayer(g);
    if (g.state === 'landed') { g.hops--; if (g.hops > 0) { g.state = 'charge'; g.t = g.chargeTime = c.hop.again; } else this.wind(g, a, c.club, c.club.windup); return; }
    if (g.state === 'windup') { if (this.swung(g, c.club.damage)) this.rest(g, c.rest); return; }
    if (g.t > 0) return;
    if (g.state === 'rest') { g.state = 'chase'; g.t = .8; }
    else if (g.state === 'charge') this.startJump(g, ...this.aimNear(g, 34), c.hop.air, { r: c.hop.radius, damage: c.hop.damage, height: 150 });
    else if (d < c.near) { g.hops = c.hop.count + (g.hp < g.maxHp * .5 ? 1 : 0); g.state = 'charge'; g.t = g.chargeTime = c.hop.windup; }
  },

  totemAct(g) {
    const { totem: c, arena } = CONFIG, p = this.player;
    if (g.state === 'chase') { this.totemDive(g); return; }
    if (g.state === 'under') {
      g.mark.k = 1 - Math.max(0, g.t) / c.sprout.time;
      if (g.t > 0) return;
      g.z = 0; g.fixed = { x: g.x, y: g.y };
      this.slam(g.mark, c.sprout.damage); g.mark = null;
      this.burst(g.x, g.y, 0xe6eefb, 24);
      g.state = 'guard'; g.t = .7; g.waves = 0;
      return;
    }
    if (g.t > 0) return;
    if (g.state === 'charge') {
      sound('drum'); this.shake = Math.max(this.shake, 7);
      this.quake(g, c.wave);
      g.state = 'guard'; g.t = c.every; g.waves++;
    } else if (Math.hypot(p.x - g.x, p.y - g.y) > c.far || g.waves >= 5) this.totemDive(g);
    else { g.state = 'charge'; g.t = g.chargeTime = c.windup; }
  },
  // 캐릭터가 가는 앞쪽에서 솟는다
  totemDive(g) {
    const { sprout: rise } = CONFIG.totem, { arena } = CONFIG, p = this.player, dir = p.dir || { x: 1, y: 0 }, a = Math.atan2(dir.y, dir.x) + rand(-.6, .6);
    this.burst(g.x, g.y, 0x9a6a42, 14); sound('dive');
    const x = clamp(p.x + Math.cos(a) * rise.off, 50, arena.width - 50), y = clamp(p.y + Math.sin(a) * rise.off, 70, arena.height - 50);
    Object.assign(g, { fixed: null, x, y, state: 'under', t: rise.time, z: .01, burn: null, mark: { x, y, r: rise.radius, k: 0 } });
  },

  /* ---------- 어둑시니 ---------- */
  midTime() {
    const { arena } = CONFIG, { type } = this.land.mid, c = CONFIG[type], p = this.player, side = p.x < arena.width / 2 ? 1 : -1;
    this.clearGoblins();
    for (const o of this.orbs) o.pull = true;
    this.midFrom = this.time_; this.midDone = true; this.flickers = null;
    this.boss = this.addElite(type, clamp(p.x + 250 * side, 90, arena.width - 90), clamp(p.y, 90, arena.height - 90), c.health);
    this.bossMax = this.boss.maxHp;
    this.startJump(this.boss, this.boss.x, this.boss.y, 1.6, { drop: true, r: CONFIG.lord.landRadius, damage: CONFIG.lord.landDamage });
    $('boss-name').textContent = c.name;
    this.say('어둑시니가 나타났다! 빛으로 끌어들이세요');
    sound('roar');
    eventStep(this, 0);
  },
  midDown(g) {
    this.lag = this.time_ - this.midFrom; // 어둑시니와 싸운 시간만큼 다음 일정이 미뤄진다
    this.boss = null; this.bossMax = 0;
    this.clearGoblins();
    this.freeze = .25; this.shake = 14;
    this.burst(g.x, g.y - 30, 0xffe07a, 40);
    this.reward(g, 'elite');
    this.drop(g.x, g.y, 'shardRare', { value: 28 });
    this.drop(g.x + 26, g.y + 8, 'potionBig', { heal: CONFIG.potionHeal });
    for (const l of this.lamps) if (!l.lit) this.lightLamp(l);
    this.snuffIn = CONFIG.lamps.every; this.spawnIn = 2.5;
    $('boss-name').textContent = CONFIG[this.land.boss].name;
    this.say('어둑시니가 흩어졌다! 등불이 되살아난다');
    sound('promote');
    eventStep(this, 1);
  },
  gloomlingAct(g, dt) {
    const { gloomling: c, arena } = CONFIG, p = this.player, { d, a } = this.toPlayer(g), lit = this.inLight(g), rage = g.hp < g.maxHp * c.rageBelow, soon = rage ? c.hurry : 1;
    g.swell = clamp((g.swell || 0) + (lit ? -dt / c.shrinks : dt / c.grows), 0, 1);
    g.size = 1 + g.swell * c.swell; g.r = c.radius * g.size; g.covered = !lit;
    if (g.state === 'landed') this.rest(g, 1);
    if (g.state === 'windup') { if (this.swung(g, c.claw.damage)) this.rest(g, c.rest * soon); return; }
    if (g.t > 0) return;
    if (g.state === 'gone') {
      const b = rand(0, TAU);
      Object.assign(g, { z: 0, x: clamp(p.x + Math.cos(b) * c.from, g.r, arena.width - g.r), y: clamp(p.y + Math.sin(b) * c.from, g.r, arena.height - g.r) });
      this.burst(g.x, g.y - 20, 0x4a3f70, 24);
      return this.wind(g, Math.atan2(p.y - g.y, p.x - g.x), { ...c.claw, reach: c.claw.reach * g.size }, c.claw.windup);
    }
    if (this.callOnce(g, c.callAt)) { // 등불을 모두 삼키고 사라진다
      for (const l of this.lamps) this.snuffLamp(l);
      this.say('어둑시니가 등불을 모두 삼켰다!'); sound('wail'); this.shake = 11;
      this.guardsAround(g, Array(c.guards).fill('nightling'));
      Object.assign(g, { state: 'gone', t: c.gone, z: .01, burn: null });
      return;
    }
    if (g.state === 'rest') { g.state = 'chase'; g.t = c.chase * soon; }
    else if (g.state === 'charge') {
      if (g.turn === 0) { this.ring(g, 'gloomOrb', c.ring.count, a + rand(-1, 1), c.ring.hole, c.ring.speed, c.ring.size, c.ring.damage); sound('wail'); if (rage && !g.twice) { g.twice = true; g.t = g.chargeTime = .65; return; } }
      else if (g.turn === 1) this.hunt({ ...c.hands, count: c.hands.count + (rage ? 2 : 0) });
      else { const l = this.lamps.filter(l => l.lit).sort((x, y) => Math.hypot(x.x - g.x, x.y - g.y) - Math.hypot(y.x - g.x, y.y - g.y)).at(-1); if (l && this.unlit() < 3) this.snuffLamp(l); } // 가장 먼 등불을 끈다
      g.twice = false;
      this.rest(g, c.rest * soon + (g.turn === 1 ? 1 : 0));
    } else if (d < c.near * g.size && (g.close = !g.close)) this.wind(g, a, { ...c.claw, reach: c.claw.reach * g.size }, c.claw.windup);
    else { g.turn = ((g.turn ?? -1) + 1) % 3; g.state = 'charge'; g.t = g.chargeTime = c.windup; }
  },
  // 발밑을 차례로 노리는 원
  hunt({ count, every, radius, time, damage }) { for (let i = 0; i < count; i++) this.dangers.push({ x: 0, y: 0, r: radius, k: 0, time, age: -i * every, damage, chase: true, rim: [0xc9574a, 0xffe4d0] }); sound('raise'); },

  /* ---------- 방상시 ---------- */
  exorcistAct(g, dt) {
    const { exorcist: c } = CONFIG, { d, a } = this.toPlayer(g), rage = g.hp < g.maxHp * c.rageBelow, soon = rage ? c.hurry : 1;
    if (g.state === 'landed') { this.rest(g, 1); g.eyes = null; }
    if (g.state === 'aim' || g.state === 'rush') { if (this.rushing(g, dt)) { if (--g.rushes > 0) this.aimRush(g); else this.eyesShut(g, c.rest * soon); } return; }
    if (g.state === 'windup') { if (this.swung(g, c.sweep.damage)) this.rest(g, c.rest * soon); return; }
    if (g.quakes > 0 && (g.quakeIn -= dt) <= 0) { g.quakes--; g.quakeIn = c.waveEvery; sound('drum'); this.shake = Math.max(this.shake, 7); this.quake(g, c.wave); }
    if (g.t > 0) return;
    if (g.state === 'dial') return this.eyesShut(g, c.rest * soon);
    if (this.callOnce(g, c.callAt)) {
      this.guardsAround(g, c.guards); this.say('방상시가 탈꾼을 불러 모은다!'); sound('roar'); this.shake = 11;
      const l = this.pickLamp(); if (l) this.snuffLamp(l);
    }
    if (g.state === 'rest') { g.state = 'chase'; g.t = c.chase * soon; }
    else if (g.state === 'charge') this.openEyes(g, rage);
    else if (d < c.near && (g.close = !g.close)) this.wind(g, a, c.sweep, c.sweep.windup);
    else {
      if (!g.next?.length) g.next = Phaser.Utils.Array.Shuffle(rage ? [[0, 3], [2, 3], [0, 2], [1, 3]] : [[0], [1], [2], [3]]);
      g.eyes = g.next.pop();
      if (rage && g.eyes.length === 1) g.eyes = [...g.eyes, g.eyes[0] === 3 ? 0 : 3];
      g.state = 'charge'; g.t = g.chargeTime = c.windup; sound('bell');
    }
  },
  eyesShut(g, time) { g.eyes = null; this.rest(g, time); },
  // 눈 0: 창 돌진, 1: 돌아가는 부채꼴, 2: 북소리 충격파, 3: 뒤쫓는 원과 창 부채. 둘이 함께면 뒤쫓는 원은 적게
  openEyes(g, rage) {
    const { exorcist: c } = CONFIG, { a } = this.toPlayer(g), has = i => g.eyes.includes(i), both = g.eyes.length > 1;
    let wait = 0;
    if (has(3)) { this.hunt({ ...c.hunt, count: both ? 4 : c.hunt.count }); if (!both) this.spray(g, 'eveSpear', a, c.fan); wait = 1.3; }
    if (has(2)) { g.quakes = both ? 2 : c.waves; g.quakeIn = 0; wait = Math.max(wait, g.quakes * c.waveEvery + .4); }
    if (has(1)) {
      const { dial } = c, start = Math.floor(rand(0, dial.parts)), way = Math.random() < .5 ? 1 : -1, times = dial.times + (rage ? 1 : 0);
      for (let j = 0; j < times; j++) for (let i = 0; i < dial.parts; i++) if (((i - start - way * j) % dial.parts + dial.parts) % dial.parts >= dial.safe) this.traps.push({ kind: 'pie', x: g.x, y: g.y, a: (i + .5) * TAU / dial.parts, half: Math.PI / dial.parts, r: dial.reach, age: -j * dial.again, time: dial.time, damage: dial.damage });
      wait = Math.max(wait, dial.time + (times - 1) * dial.again); sound('charge');
    }
    if (has(0)) { g.rushes = c.rushes + (rage && !both ? 1 : 0); return this.aimRush(g); }
    g.state = 'dial'; g.t = wait;
  },

  /* ---------- 그리기 ---------- */
  drawEve() {
    if (!this.lamps.length) return;
    const t = this.time_, p = this.player, pen = this.ground, over = this.arc, c = CONFIG.lamps, { view } = CONFIG, m = this.center;
    for (const l of this.lamps) {
      const weak = this.flickers === l && Math.sin(t * 34) > 0, on = l.lit && !weak;
      l.o.setTexture(on ? 'lampOn' : 'lampOff');
      l.glow.setVisible(on).setAlpha(.9 + Math.sin(t * 5 + l.x) * .1);
      if (l.lit) continue;
      pen.lineStyle(DOT * 1.4, 0xffe07a, .55 + Math.sin(t * 5) * .25).strokeCircle(l.x, l.y, c.near); // 여기 서 있으면 켜진다
      if (l.hold) { const k = l.hold / c.hold; over.fillStyle(0x150f1a, .9).fillRect(l.x - 27, l.y - 62, 54, 11).fillStyle(0xffd84a, 1).fillRect(l.x - 24, l.y - 59, 48 * k, 5); }
      this.pointLamp(l);
    }
    if (m) for (let i = 0; i < 16; i++) { // 눈
      const W = view.width + 40, H = view.height + 40, mod = (a, b) => ((a % b) + b) % b;
      over.fillStyle(0xeaf4ff, .5).fillRect(m.x - W / 2 + mod(noise(i, 5) * W + t * 16 - m.x, W), m.y - H / 2 + mod(noise(i, 9) * H + t * (38 + i * 3) - m.y, H), DOT, DOT);
    }
    for (const g of this.goblins) {
      if (g === this.thief) { over.lineStyle(DOT * 1.6, 0xffe07a, 1).strokeEllipse(g.x, g.y + 12, 46, 20); const y = g.y - 58 + Math.sin(t * 8) * 4; over.fillStyle(0xffe07a, 1).fillTriangle(g.x - 9, y, g.x + 9, y, g.x, y + 11); this.pointTo(g); }
      if (g.lash && (g.lash.left -= 1 / 60) > 0) { const { x, y, a, left } = g.lash, k = left / .22, len = CONFIG.masker.sleeve.length * Math.min(1, (1 - k) * 4 + .3), wave = Array.from({ length: 13 }, (_, i) => { const f = i / 12, s = Math.sin(f * 9 - (1 - k) * 8) * 11 * f; return { x: x + Math.cos(a) * len * f - Math.sin(a) * s, y: y - 6 + Math.sin(a) * len * f + Math.cos(a) * s }; }); over.lineStyle(DOT * 5, 0xcfc6b4, k).strokePoints(wave, false).lineStyle(DOT * 2.4, 0xffffff, k).strokePoints(wave, false); }
      if (g.eyes && g.type === 'exorcist') for (const i of g.eyes) { // 빛나는 눈
        const x = g.x + EYES[i], y = g.y + g.r - 128 - g.z, w = 7 + Math.sin(t * 22 + i) * 2;
        over.fillStyle(0xffe07a, .35).fillCircle(x, y, w * 2.4).fillStyle(0xffffff, 1).fillRect(x - w, y - w / 2, w * 2, w).fillRect(x - w / 2, y - w, w, w * 2);
      }
    }
    this.drawDusk(m, view);
  },
  // 어둠: 거친 네모 칸 그림 한 장을 다시 칠한다. 캐릭터와 켜진 등불 둘레만 밝다
  drawDusk(m, view) {
    if (!m) return;
    const on = this.duskNow > .02;
    const old = this.nightfall?.dusk; // 화면이 넓어지면 더 크게 다시 만든다
    if (on && old && (old.W * old.SIZE < view.width + 30 || old.H * old.SIZE < view.height + 30)) { this.nightfall.destroy(); this.textures.remove('dusk'); this.nightfall = null; }
    if (on && !this.nightfall) this.nightfall = duskImage(this, view);
    this.nightfall?.setVisible(on);
    if (!on || this.time_ < this.duskIn && this.time_ > this.duskIn - 1) return;
    this.duskIn = this.time_ + .03;
    const { W, H, SIZE, g, data, t } = this.nightfall.dusk, x0 = Math.floor((m.x - W * SIZE / 2) / SIZE) * SIZE, y0 = Math.floor((m.y - H * SIZE / 2) / SIZE) * SIZE, p = this.player;
    const holes = [[p.x, p.y - 8, 175 - this.duskNow * 40], ...this.lamps.filter(l => l.lit).map(l => [l.x, l.y - 14, CONFIG.lamps.glow])], px = data.data;
    for (let j = 0, i = 3; j < H; j++) for (let k = 0; k < W; k++, i += 4) {
      const x = x0 + (k + .5) * SIZE, y = y0 + (j + .5) * SIZE;
      let v = 1;
      for (const [hx, hy, r] of holes) { const q = (Math.hypot(x - hx, y - hy) - r * .85) / (r * .55); if (q < v) v = q; }
      px[i] = v <= 0 ? 0 : Math.ceil(v * 5) / 5 * this.duskNow * 255;
    }
    g.putImageData(data, 0, 0); t.refresh();
    this.nightfall.setPosition(x0, y0);
  },
  // 화면 밖의 꺼진 등불 방향
  pointLamp(l) {
    const { view } = CONFIG, c = this.center, dx = l.x - c.x, dy = l.y - c.y, hw = view.width / 2 - 30, hh = view.height / 2 - 30, k = Math.min(hw / Math.abs(dx || 1), hh / Math.abs(dy || 1));
    if (k > .94) return;
    const x = c.x + dx * k, y = c.y + dy * k;
    this.arc.fillStyle(0x150f1a, 1).fillRect(x - 10, y - 12, 20, 24).fillStyle(0xffd84a, 1).fillRect(x - 6, y - 8, 12, 8).fillStyle(0x5a90f0, 1).fillRect(x - 6, y, 12, 8);
  },
};
function duskImage(s, view) {
  const SIZE = 10, W = Math.ceil(view.width / SIZE) + 8, H = Math.ceil(view.height / SIZE) + 8, t = s.textures.createCanvas('dusk', W, H), g = t.getContext(), data = g.createImageData(W, H);
  for (let i = 0; i < W * H * 4; i += 4) { data.data[i] = 7; data.data[i + 1] = 6; data.data[i + 2] = 18; }
  t.setFilter(Phaser.Textures.FilterMode.NEAREST);
  return Object.assign(s.add.image(0, 0, 'dusk').setOrigin(0).setScale(SIZE).setDepth(4600), { dusk: { W, H, SIZE, t, g, data } });
}
function lampTextures(s) {
  if (s.textures.exists('lampGlow')) return;
  const t = s.textures.createCanvas('lampGlow', 128, 128), g = t.getContext();
  for (let y = 0; y < 128; y += 2) for (let x = 0; x < 128; x += 2) { const d = Math.hypot(x - 63, y - 63) / 64; if (d < 1) { g.fillStyle = `rgba(255,205,110,${d > .94 ? .34 : Math.floor((1 - d) * 5) / 5 * .32 + .07})`; g.fillRect(x, y, 2, 2); } }
  t.setFilter(Phaser.Textures.FilterMode.NEAREST);
  t.refresh();
}
