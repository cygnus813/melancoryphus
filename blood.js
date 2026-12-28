// 핏빛 성채: 숫자, 도트 그림, 배경, 움직이는 규칙. frost.js의 REALM과 도구를 함께 쓴다
/* ---------- 숫자 (config.js에 더한다) ---------- */
CONFIG.regions.blood = { name: '핏빛 성채', art: 'thrall', places: ['blood1', 'blood2', 'blood3'] };
// thorns: 가시덤불 [x, y, 크기]. candles: 가끔 촛불이 꺼진다. moon: 가끔 붉은 달이 뜬다. packs: 무리로 나오는 몬스터
Object.assign(CONFIG.places, {
  blood1: { name: '가시 정원', pack: 3,
    foes: '흡혈박쥐, 핏빛 하인, 가고일', text: '붉은 장미 덤불에 들어가면 가시에 찔립니다. 흡혈귀는 피를 빨아 체력을 회복하니 맞지 않는 것이 중요합니다. 가고일은 돌이 되면 피해를 절반만 받습니다.',
    monster: 'bat', strength: 1.75, health: 1.7, rate: 0.42, boss: 'greatBat',
    extra: [{ type: 'thrall', from: 10, share: 0.45, most: 34 }],
    elites: [{ type: 'gargoyle', at: 160, health: 50 }, { type: 'gargoyle', at: 280, health: 74 }, { type: 'gargoyle', at: 400, health: 96 }],
    thorns: [[520, 330, 80], [1400, 330, 80], [960, 230, 70], [520, 880, 80], [1400, 880, 80], [960, 980, 70]] },
  blood2: { name: '피의 예배당', candles: true, pack: 3, packs: 'bat',
    foes: '핏빛 하인, 흡혈박쥐, 촛불 시녀, 흡혈 기사', text: '가끔 촛불이 꺼져 가까운 곳만 보입니다. 어두워지기 전에 빈 곳으로 움직이세요. 하인은 쓰러질 때 박쥐로 변하기도 합니다. 대주교는 십자 모양으로 피를 터뜨립니다.',
    monster: 'thrall', strength: 1.75, health: 1.7, rate: 0.55, boss: 'bishop',
    extra: [{ type: 'maid', from: 25, share: 0.08, most: 5 }, { type: 'bat', from: 20, share: 0.2, most: 26 }],
    elites: [{ type: 'vknight', at: 140, health: 46 }, { type: 'vknight', at: 260, health: 68 }, { type: 'vknight', at: 380, health: 90 }] },
  blood3: { name: '백작의 알현실', moon: true, pack: 3, packs: 'bat',
    foes: '핏빛 하인, 흡혈박쥐, 촛불 시녀, 흡혈 기사, 가고일', text: '붉은 달이 뜨면 모든 몬스터가 빨라집니다. 백작이 피의 사슬을 걸면 멀리 달아나 끊으세요. 끊으면 백작이 한동안 비틀거립니다.',
    monster: 'thrall', strength: 1.7, health: 1.7, rate: 0.5, boss: 'vcount',
    extra: [{ type: 'maid', from: 20, share: 0.09, most: 6 }, { type: 'bat', from: 0, share: 0.24, most: 30 }],
    elites: [{ type: 'vknight', at: 120, health: 50 }, { type: 'gargoyle', at: 210, health: 60 }, { type: 'vknight', at: 300, health: 80 }, { type: 'gargoyle', at: 390, health: 90 }] },
});
Object.assign(CONFIG, {
  // 꺼지는 촛불: see는 어두울 때 보이는 거리(그림의 크기). 보스가 나타나면 다시 켜져 꺼지지 않는다
  snuff: { first: 45, every: 38, warn: 2, time: 7, dark: 0.86 },
  // 붉은 달: 떠 있는 동안 몬스터가 fast배로 빨라진다
  redMoon: { first: 40, every: 36, warn: 2, time: 9, fast: 1.2 },

  // 흡혈박쥐: 흔들리며 날아온다
  bat: { speed: 6.9, health: 0.5, strength: 0.8, radius: 13, sway: 62 },
  // 핏빛 하인: turn의 확률로 쓰러질 때 박쥐로 변한다
  thrall: { speed: 5.3, health: 1.7, strength: 1.25, radius: 16, shards: 3, turn: 0.18 },
  // 촛불 시녀: 거리를 지키며 핏방울을 쏜다
  maid: { speed: 5.2, health: 1, keep: [210, 310], sight: 400, draw: 0.8, rest: 2.8, key: 'bloodOrb', arrow: { speed: 270, size: 9, damage: 0.65 }, shards: 2 },
  // drain: 맞힐 때마다 최대 체력에서 이만큼 회복한다
  // 엘리트: 흡혈 기사. 길을 보여 준 뒤 돌진하고, 멈추자마자 벤다
  vknight: { tall: 112, healthPerPoint: 10, strength: 17, speed: 5.6, radius: 28, shards: 15, drain: 0.12, near: 300,
    rush: { windup: 0.75, length: 330, speed: 760, damage: 30, rest: 0.25 }, slash: { reach: 165, angle: 120, windup: 0.6, damage: 30, rest: 1.9 } },
  // 엘리트: 가고일. 돌이 되어 버티다가 날아올라 내려찍는다. 체력이 절반 아래면 두 번
  gargoyle: { tall: 118, healthPerPoint: 10, strength: 17, speed: 5.4, radius: 29, shards: 15, near: 360, stone: 1.1, air: 1, slam: 98, damage: 34, rest: 1.7,
    chips: { count: 7, speed: 200, size: 9, damage: 18 } },

  // 보스: 거대 흡혈박쥐. 연달아 급강하하고 빈틈이 있는 비명을 지른다
  greatBat: { name: '거대 흡혈박쥐', health: 410, healthPerPoint: 10, strength: 17, speed: 6.4, radius: 42, drain: 0.025, chase: 1, rest: 1.4, rageBelow: 0.5, hurry: 0.75,
    rush: { windup: 0.7, length: 480, speed: 860, damage: 34, rest: 0.3 }, swoops: 2,
    shriek: { windup: 0.75, again: 0.65, count: 18, hole: 1.05, speed: 215, size: 12, damage: 25 },
    drop: { windup: 0.6, air: 0.9, radius: 120, damage: 34 },
    callAt: [0.66, 0.33], guards: 7 },
  // 보스: 붉은 대주교. 거리를 두고 피의 십자가, 피 웅덩이, 뒤쫓는 말뚝을 쓴다
  bishop: { name: '붉은 대주교', health: 410, healthPerPoint: 10, strength: 16, speed: 5.4, radius: 38, keep: [190, 320], chase: 1, rest: 1.35, rageBelow: 0.5, hurry: 0.75, windup: 0.8,
    cross: { count: 4, apart: 84, radius: 46, every: 0.12, time: 0.85, damage: 31 },
    pools: { count: 4, apart: 135, radius: 62, time: 0.95, damage: 26, stay: 7 },
    stakes: { count: 6, every: 0.42, radius: 58, time: 0.8, damage: 28 },
    callAt: [0.7, 0.35], guards: [['thrall', 'thrall', 'thrall', 'thrall', 'maid'], ['thrall', 'thrall', 'thrall', 'maid', 'maid']] },
  // 보스: 핏빛 백작. 박쥐 떼로 흩어졌다가 등 뒤에 나타나 벤다. 피의 사슬은 거리를 벌리면 끊긴다
  vcount: { name: '핏빛 백작', health: 430, healthPerPoint: 10, strength: 19, speed: 5.9, radius: 40, drain: 0.02, chase: 1, near: 170, rest: 1.25, rageBelow: 0.5, hurry: 0.75,
    slash: { reach: 215, angle: 125, windup: 0.8, again: 0.55, damage: 36 },
    mist: { time: 0.9, far: 120, windup: 0.75 },
    spears: { windup: 0.8, count: 9, spread: 1.5, speed: 320, size: 10, damage: 27 },
    chain: { most: 330, time: 2.9, away: 130, damage: 34, heal: 0.07, dizzy: 2.6, rest: 0.9 },
    swarm: { time: 2.6, bats: 8 }, rain: { count: 9, spread: 230, radius: 54, every: 0.13, time: 0.9, damage: 28 },
    callAt: [0.75, 0.5, 0.25] },
});

/* ---------- 몬스터 그림 ---------- */
Object.assign(FLIP, { u: 'U', o: 'O', v: 'V', h: 'H', r: 'R' });
const BLOOD_INK = { o: '#6a4a78', O: '#4a3258', p: '#a03a58', P: '#762640', u: '#9a94a8', U: '#6c6680', K: '#17101a', c: '#ff4a4a', w: '#f6ecec', W: '#cdbccb', s: '#ecdcdc', S: '#c4a9b4', n: '#4a3548',
  h: '#3a2c42', H: '#281d30', b: '#4a3a5a', B: '#33273f', r: '#d8344a', R: '#96203a', v: '#b02840', V: '#7a1a30', m: '#8a7c98', M: '#5c5070', y: '#e8b84a', Y: '#a87c2c', t: '#8a6240', T: '#64442e', k: '#2a2030', d: '#ffd98a' };
const BLOODY = {
  bat: { ink: { o: '#8e68a4', O: '#6a4c7e', p: '#c04a6a', P: '#96344e' }, mid: 9, legs: 99, hand: [9, 9], lift: 1, body: mirrored(['......o...', 'o.....oo..', 'oo....oooo', 'ppo..ooooo', 'pppoooocKo', '.ppppoocKo', '..pppooooo', '..p.ppowoo', '....p.oooo', '......oooo', '.......o.o']), tool: [] },
  thrall: { mid: 7, legs: 16, hand: [15, 12], lift: 3, turn: true, body: mirrored(['....hhhh', '...hhhhh', '...hhsss', '...sssss', '...scKss', '...scKss', '...sssss', '...ssKKK', '....swKK', '..bbbwww', '.bbbbbww', '.ss.bbbw', '.ss.bbbb', '.ss.rrrr', '.ss.bbbb', '....bbbb', '....bb..', '....bb..', '...kkk..']),
    tool: [...blank(5), inset(16, 'mm'), inset(16, 'mmM'), inset(16, 'mmM'), inset(16, 'mmM'), inset(16, 'mMM'), inset(16, 'r'), inset(14, 'SSt'), inset(16, 'T')] },
  maid: { mid: 7, hand: [15, 11], lift: 2, body: mirrored(['....w.ww', '...wwwww', '...hhhhh', '..hhhsss', '..hhssss', '..hscKss', '..hscKss', '..hhssss', '..hhssrr', '...h.sss', '...bbwww', '..bbbwww', '.ss.bwww', '.ss.bwww', '....bwww', '...bbwww', '...bbwww', '..bbbbww', '..bbbbbb']),
    tool: [...blank(4), inset(16, 'd'), inset(15, 'dwd'), inset(16, 'd'), inset(16, 'w'), inset(16, 'w'), inset(15, 'yyY'), inset(16, 'y'), inset(14, 'SSy'), inset(16, 'Y')] },
  // 엘리트: 흡혈 기사, 가고일
  vknight: { double: true, mid: 10, legs: 18, hand: [21, 15], lift: 3, turn: true, body: mirrored(['..........r', '........rrr', '......mmmrr', '.....mmmmmm', '.....mmmmmm', '.....mnnnnn', '.....mKccKn', '.....mKccKm', '.....mmmmnn', '......mmmnn', '..rr..mmrrr', '.mmmm.rrrrr', '.mmmmmmmmmy', '.mmm.mmmmyy', '.mm..mmmmmy', '.mm..nnnnnn', '.ss..yyyyyy', '.ss..mmmmmm', '.....mmmm..', '.....mmm...', '.....nnn...', '....nnnn...']),
    tool: [inset(21, 'r'), inset(20, 'rrR'), ...Array(9).fill(inset(20, 'rwR')), inset(20, 'rwR'), inset(18, 'yyyyyYY'), inset(21, 't'), inset(19, 'mmT'), inset(19, 'mmT'), inset(21, 'y')] },
  gargoyle: { double: true, mid: 13, legs: 20, hand: [13, 14], lift: 3, body: mirrored(['.......u......', '.......uu.....', 'u......uuuuuuu', 'uu......uuuuuu', 'uuu....uuuuuuu', 'uuuu...unnnuuu', 'uUuuu..uucKuuu', 'uUuuuu.uucKuuu', 'uUuUuuuuuuuuUU', 'uUuUuuuuuKKKKK', 'uUuUuu.uuKwKKw', 'uU.U.uu.uuuuuu', 'u..U.uuuuuuuuu', '....uuuuuUuuuu', '....uuu.uuUUUU', '....uuu.uuuuuu', '....uuu.uuuUUU', '....UUU.uuuuuu', '....KUK.uuuuuu', '........uuuuuu', '........uuuu..', '........uuu...', '.......uuuu...', '.......KUKU...']), tool: [] },
  // 보스: 거대 흡혈박쥐
  greatBat: { double: true, mid: 19, legs: 99, hand: [19, 14], lift: 2, body: mirrored(['...........o........', '...........oo.......', '.o.........ooo...o..', '.oo........oooooooOO', 'ooo........ooooooooo', 'oppo......oonnnooooo', 'opppo.....ooccKooooo', 'oppppo...oooccKoossS', 'opppppo..ooooooossss', 'oppppppooooooooossKs', 'oppoppppooooooosssss', 'oppoppppppoooKKKKKKK', 'oppoppppppooowwKKwKK', 'opp.oppopppooowKKKKK', 'op..opp.opppoooKrrrr', 'op...op..oppoooorrrr', 'o....o...op.oooooooo', '.........o..osssssss', '............osssssss', '............oossssss', '.............ooossss', '..............oooooo', '..............oo.oo.', '..............KK.KK.']), tool: [] },
  // 보스: 붉은 대주교
  bishop: { double: true, ink: { w: '#f0e4e0', W: '#c8b4ba' }, mid: 11, hand: [23, 19], lift: 3, body: mirrored(['...........r', '..........rr', '.........rry', '........rrry', '.......rryyy', '.......rrrry', '.......rrrry', '.......yyyyy', '.......sssss', '.......snnss', '.......scKss', '.......scKss', '.......sssSS', '.......ssKKK', '........ssss', '....wwwwwwww', '...rrrrwwwwy', '..rrrrrrwwwy', '..rrrrrrrwyy', '..rrr.rrrrwy', '..rrr.rrrrwy', '..rrr.rrrrwy', '..yyy.rrrrwy', '..ss..rrrrwy', '.....rrrrrwy', '.....rrrrrwy', '....rrrrrrwy', '....rrrrrrwy', '....yyyyyyyy']),
    tool: [inset(23, 'yY'), inset(23, 'yY'), inset(23, 'rR'), inset(20, 'yyyrRYYY'), inset(20, 'yyyrRYYY'), inset(23, 'yY'), inset(23, 'yY'), ...Array(13).fill(inset(23, 'tT')), inset(21, 'sstT'), inset(21, 'sstT'), ...Array(6).fill(inset(23, 'tT'))] },
  // 보스: 핏빛 백작
  vcount: { double: true, ink: { S: '#d0b4c0' }, mid: 13, legs: 26, hand: [26, 21], lift: 4, turn: true, body: mirrored(['........hhhhhh', '.......hhhhhhh', '.......hhhhhhh', '.......hhsshhh', '..r....hsssshh', '..rr...hssssss', '..rrr..hsnnnss', '..brrr.sscKsss', '..bbrrrsscKsss', '...bbrrsssssss', '...bbrrrssssSS', '...bbbrrssKKKK', '....bbrrrswsss', '....bbbrrrssss', '...bbbbbrrrwww', '..bbbbbbbrywww', '.bbbbbbbbbbwww', '.bbb.bbbbbbwyw', '.bbb.bbbbbbbww', '.bbb.bbbvvvvww', '.bbb.bbvvvvvyv', '.www.bbvvvvvvv', '.ss..bbvvvvvyv', 'bss..byyyyyyyy', 'bb...bbbbbbbbb', 'bbbb.bbbbbRrrr', 'bbbrRbbbbRrrrr', 'bbbrRbbbbRrrrr', 'bbbrRbbbbRrrrr', 'bbbrRkkkkRrrrr', '.bbrkkkkkRrrrr']),
    tool: [...blank(3), ...Array(15).fill(inset(27, 'w')), inset(25, 'yyyyY'), inset(27, 't'), inset(25, 'SST'), inset(25, 'SST'), inset(27, 'y')] },
};
for (const key in BLOODY) {
  const b = BLOODY[key], ink = { ...BEAST_INK, ...BLOOD_INK, ...b.ink };
  BEASTS[key] = b.double ? { ...b, ink, mid: b.mid * 2, legs: b.legs && b.legs * 2, lift: b.lift * 2, hand: b.hand.map(v => v * 2), body: doubled(b.body), tool: doubled(b.tool) } : { ...b, ink };
}
const BLOOD_DUST = { bat: 0x6a4a78, thrall: 0xd8344a, maid: 0xd8344a, vknight: 0xb02840, gargoyle: 0x9a94a8, greatBat: 0x8a4a78, bishop: 0xd8344a, vcount: 0xb02840 };
RISING.push('bat', 'thrall', 'maid');
Object.assign(EFFECTS, {
  bloodOrb: { ink: { a: '#8f1626', b: '#e0344a', c: '#ff9a9a', w: '#fff0e4' }, art: ['..aaaa...', '.abbbbaa.', 'abbbccbba', 'abbbcwcba', 'abbbccbba', '.abbbbaa.', '..aaaa...'] },
  bloodSpear: { ink: { a: '#8f1626', b: '#e0344a', c: '#ff9a9a', w: '#fff0e4' }, art: ['a.........aab....', '.aaaaaaaaabbbbc..', 'bbbbbbbbbbbcccwww', '.aaaaaaaaabbbbc..', 'a.........aab....'] },
  sonic: { ink: { a: '#a82a5a', b: '#ff6a9a', w: '#ffe4f0' }, art: ['.aab......', '...abb....', '....abbw..', '.....abbw.', '.....abbww', '.....abbw.', '....abbw..', '...abb....', '.aab......'] },
});

/* ---------- 배경 ---------- */
const BLOOD_PIECES = { briar: ['.i....i..', '..i..ii.r', 'i.ihi..i.', '.iihii.i.', 'r.i.hiii.', '..iihi..i', '.i..hhii.', '...ihh...'], rose: ['...rrr....', '..rrRrr...', '..rRrRr.i.', '...rRr.i..', '.i..h.ii..', '..i.hi....', 'rr.ihh.i..', 'rRi.hhi...', '..i.h.....'] };
Object.assign(PIECES, BLOOD_PIECES, {
  lamp: ['...i...', '..iii..', '.iyyyi.', '.iyzyi.', '.iyzyi.', '.iyyyi.', '..iii..', '...i...', '...h...', '...h...', '...h...', '...h...', '...h...', '..hhh..', '.ghhhg.'],
  crest: ['jjjjjjjjj', '.rrrrrrR.', '.rryyyrR.', '.ryrrryR.', '.rryyyrR.', '.rrryrrR.', '.rryyyrR.', '.rrrrrrR.', '.rrrrrrR.', '.rr.rr.R.', '..r..r...'],
});
// 가시덤불: 어두운 흙 위에 덩굴과 장미가 얽힌다. 자리와 크기는 규칙의 thorns와 같다
function briars(dot, rnd, add, look, x, y, r) {
  const cx = x + EDGE, cy = y + EDGE;
  for (let j = -r; j <= r; j += 2) for (let i = -r; i <= r; i += 2) { const d = Math.hypot(i, j) + rnd() * 3; if (d < r) dot(Math.round(cx + i), Math.round(cy + j), d > r - 4 ? '#5a1c30' : rnd() < .5 ? '#24121e' : '#2c1624', 2, 2); }
  for (let i = 0; i < 46; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * (r - 4); add(rnd() < .4 ? 'rose' : 'briar', cx + Math.cos(a) * d, cy + Math.sin(a) * d + 4); }
}
const NIGHT_WOOD = ['#2a1a24', '#3e2632', '#5a3a48', '#785468', '#987488'];
FORESTS.blood1 = { seed: 191, ground: ['#2a1e30', '#332438', '#3d2b40', '#48334a'], path: ['#4a3a48', '#5a4654', '#6a5462'], pebble: '#8a7080', tuft: ['#5c3a56', '#6c4462', '#4c3048'], bloom: ['#d8344a', '#a82644', '#e8b8c4'], trunk: ['#241a24', '#4a3038', '#6a4850', '#7c5860', '#947078'],
  leaf: NIGHT_WOOD, leaf2: ['#3a1424', '#561c32', '#7c2840', '#a03850', '#c45468'], cap: ['#d8344a', '#96203a'], edge: ['dead1', 'dead2', 'dead3', 'dead4'], props: [['tomb1', 8], ['lamp', 4], ['skull', 4], ['tomb3', 9], ['lamp', 4], ['bones', 5]] };
FORESTS.blood2 = { seed: 211, floor: 14, ground: ['#2c1c26', '#36222e', '#402a38', '#4c3444'], seam: '#1c1018', path: null, carpet: ['#38162e', '#481c3a', '#a8843c'], tuft: ['#5c3448', '#6c4056', '#4c2a3c'], bloom: ['#d8a83e', '#d8a83e', '#d8a83e'],
  leaf: ['#5a4630', '#8a6a38', '#c4943e', '#e8bc54', '#ffe08a'], leaf2: ['#40283a', '#543448', '#6c485e', '#886078', '#a88094'], edge: ['pillar'], props: [['candle', 3], ['coffin', 12], ['candle', 3], ['crest', 5], ['candle', 3], ['bones', 5]] };
FORESTS.blood3 = { ...FORESTS.blood2, seed: 223, floor: 20, ground: ['#1e1824', '#26202e', '#302838', '#3a3144'], seam: '#120e18', carpet: ['#421426', '#541a30', '#c49a3e'], tuft: ['#4c3048', '#5a3a54', '#40283c'],
  props: [['candle', 3], ['crest', 5], ['urn', 5], ['candle', 3], ['gold', 5], ['skull', 4]] };

/* ---------- 규칙 ---------- */
const BLOOD_FOES = {
  // 흡혈귀가 맞히면 피를 빤다. act가 캐릭터를 다치게 했으면 회복한다
  bitten(g, act) {
    const sore = this.hurtSum, { drain } = CONFIG[g.type];
    act();
    if (!drain || this.hurtSum <= sore || g.hp <= 0 || g.hp >= g.maxHp) return;
    this.drink(g, drain);
  },
  // 한 번 빨면 2초 동안 쉬고, 한 마리가 회복하는 양은 모두 더해 최대 체력의 30%까지다
  drink(g, rate) {
    const n = Math.min(g.maxHp - g.hp, Math.round(g.maxHp * rate), Math.round(g.maxHp * .3 - (g.drunk || 0)));
    if (n <= 0 || g.fullUntil > this.time_) return;
    g.hp += n; g.drunk = (g.drunk || 0) + n; g.fullUntil = this.time_ + 2;
    this.number(g.x, g.y - (CONFIG[g.type].tall || 90), `+${Math.round(n)}`, '#ff8a9a');
    this.burst(g.x, g.y - 20, 0xd8344a, 8);
  },
  hype(g) { return ORC_FOES.hype.call(this, g) * (this.moon ? CONFIG.redMoon.fast : 1); },
  moonrise() {
    const { n, warn, on } = this.turnOf(CONFIG.redMoon);
    if (warn && this.moonSaid !== n) { this.moonSaid = n; this.say('붉은 달이 떠오른다!'); sound('bell'); }
    this.moon = !!on;
  },
  snuff(dt) {
    const { n, warn, on } = this.turnOf(CONFIG.snuff), out = on && !this.boss;
    if (warn && !this.boss && this.darkSaid !== n) { this.darkSaid = n; this.say('촛불이 흔들린다!'); sound('gale'); }
    this.dark = clamp(this.dark + (out ? 1 : -1) * dt * 1.6, 0, 1);
  },

  // 박쥐: 옆으로 흔들리며 다가온다
  batAct(g, dt) {
    if (g.stun || g.state !== 'chase') return;
    const { a } = this.toPlayer(g), v = Math.sin(this.time_ * 4.2 + (g.sway ??= rand(0, TAU))) * CONFIG.bat.sway * this.slowed(g) * dt;
    g.x -= Math.sin(a) * v; g.y += Math.cos(a) * v;
  },
  maidAct(g) { this.archerAct(g); },

  // 흡혈 기사: 길을 보여 주고 돌진한 뒤 곧바로 벤다
  vknightAct(g, dt) {
    const c = CONFIG.vknight, { d, a } = this.toPlayer(g);
    if (g.state === 'aim' || g.state === 'rush') { if (this.rushing(g, dt)) g.cut = true; return; }
    if (g.state === 'windup') { let done; this.bitten(g, () => { done = this.swung(g, c.slash.damage); }); if (done) this.rest(g, c.slash.rest); return; }
    if (g.t > 0) return;
    if (g.cut) { g.cut = false; this.wind(g, a, c.slash, c.slash.windup); }
    else if (g.state === 'rest') { g.state = 'chase'; g.t = .7; }
    else if (d < c.near) this.aimRush(g);
  },

  // 가고일: 다가오다가 돌이 되고(피해 절반), 깨어나며 날아올라 내려찍는다
  gargoyleAct(g) {
    const c = CONFIG.gargoyle;
    if (g.state === 'landed') {
      this.ring(g, 'bloodOrb', c.chips.count, 9, 0, c.chips.speed, c.chips.size, c.chips.damage);
      g.jumps--;
      this.rest(g, g.jumps > 0 ? .3 : c.rest);
    }
    g.covered = g.state === 'charge';
    if (g.t > 0) return;
    if (g.state === 'chase') { if (this.toPlayer(g).d < c.near) { g.jumps = g.hp < g.maxHp * .5 ? 2 : 1; g.state = 'charge'; g.t = g.chargeTime = c.stone; } }
    else if (g.state === 'charge') { g.covered = false; this.startJump(g, ...this.aimNear(g, 26), c.air, { r: c.slam, damage: c.damage, height: 170 }); }
    else if (g.jumps > 0) { g.state = 'charge'; g.t = g.chargeTime = c.stone * .5; }
    else { g.state = 'chase'; g.t = 1; }
  },

  // 거대 흡혈박쥐
  greatBatAct(g, dt) {
    const { greatBat: c } = CONFIG, { a } = this.toPlayer(g), rage = g.hp < g.maxHp * c.rageBelow, soon = rage ? c.hurry : 1;
    if (g.state === 'landed') this.rest(g, g.fell ? c.rest * soon : 1);
    if (g.state === 'aim' || g.state === 'rush') { if (this.rushing(g, dt) && --g.swoops <= 0) this.rest(g, c.rest * soon); return; }
    if (g.t > 0) return;
    if (g.swoops > 0) return this.aimRush(g);
    if (this.callOnce(g, c.callAt)) { this.guardsAround(g, Array(c.guards).fill('bat')); this.say('박쥐 떼가 몰려온다!'); sound('wail'); this.shake = 10; }
    if (g.state === 'rest') { g.state = 'chase'; g.t = c.chase * soon; }
    else if (g.state === 'charge') {
      if (g.turn === 1) {
        sound('wail');
        this.ring(g, 'sonic', c.shriek.count, a + rand(-1, 1), c.shriek.hole, c.shriek.speed, c.shriek.size, c.shriek.damage);
        if (--g.cries > 0) g.t = g.chargeTime = c.shriek.again; else this.rest(g, c.rest * soon);
      } else { g.fell = true; this.startJump(g, ...this.aimNear(g, 30), c.drop.air, { r: c.drop.radius, damage: c.drop.damage, height: 230 }); }
    } else {
      g.turn = ((g.turn ?? -1) + 1) % 3;
      if (!g.turn) { g.swoops = c.swoops + (rage ? 1 : 0); this.aimRush(g); }
      else { g.cries = rage ? 3 : 2; g.state = 'charge'; g.t = g.chargeTime = g.turn === 1 ? c.shriek.windup : c.drop.windup; }
    }
  },

  // 붉은 대주교
  bishopAct(g) {
    const { bishop: c } = CONFIG, p = this.player, rage = g.hp < g.maxHp * c.rageBelow, soon = rage ? c.hurry : 1;
    if (g.state === 'landed') this.rest(g, 1);
    if (g.t > 0) return;
    if (this.callOnce(g, c.callAt)) { this.guardsAround(g, c.guards[g.calls - 1]); this.say('대주교가 신도를 불러냈다!'); sound('raise'); }
    if (g.state === 'rest') { g.state = 'chase'; g.t = c.chase * soon; }
    else if (g.state === 'charge') {
      if (g.turn === 0) { // 캐릭터를 지나는 십자가. 체력이 절반 아래면 기울어진 십자가가 이어진다
        this.crossAt(p.x, p.y, 0, 0);
        if (rage) this.crossAt(p.x, p.y, Math.PI / 4, .75);
      } else if (g.turn === 1) for (let i = 0; i < c.pools.count + (rage ? 2 : 0); i++) {
        const b = rand(0, TAU), far = i ? rand(.7, 1.35) * c.pools.apart : 0;
        this.later(p.x + Math.cos(b) * far, p.y + Math.sin(b) * far, c.pools.radius, i * .14, c.pools.time, c.pools.damage, m => this.pools.push({ x: m.x, y: m.y, r: c.pools.radius * .85, left: c.pools.stay, poison: true, blood: true }));
      } else for (let i = 0; i < c.stakes.count + (rage ? 3 : 0); i++) this.dangers.push({ x: 0, y: 0, r: c.stakes.radius, k: 0, time: c.stakes.time, age: -i * c.stakes.every, damage: c.stakes.damage, chase: true, rim: [0xc9574a, 0xffe4d0] });
      sound('raise');
      this.rest(g, c.rest * soon + (g.turn === 2 ? 1.6 : .5));
    } else { g.turn = ((g.turn ?? -1) + 1) % 3; g.state = 'charge'; g.t = g.chargeTime = c.windup; }
  },
  crossAt(x, y, tilt, wait) {
    const { count, apart, radius, every, time, damage } = CONFIG.bishop.cross;
    this.later(x, y, radius, wait, time, damage);
    for (let j = 0; j < 4; j++) { const b = tilt + TAU * j / 4; for (let i = 1; i <= count; i++) this.later(x + Math.cos(b) * i * apart, y + Math.sin(b) * i * apart, radius, wait + i * every, time, damage); }
  },

  // 핏빛 백작
  vcountAct(g, dt) {
    const { vcount: c, arena } = CONFIG, { d, a } = this.toPlayer(g), p = this.player, rage = g.hp < g.maxHp * c.rageBelow, soon = rage ? c.hurry : 1;
    if (g.state === 'landed') this.rest(g, 1);
    g.dizzy = Math.max(0, (g.dizzy || 0) - dt);
    if (g.state === 'windup') {
      let done; this.bitten(g, () => { done = this.swung(g, c.slash.damage); });
      if (!done) return;
      if (--g.sweeps > 0) this.wind(g, a, c.slash, c.slash.again); else this.rest(g, c.rest * soon);
      return;
    }
    if (g.state === 'bind') { // 피의 사슬: 처음보다 away만큼 멀어지면 끊긴다
      const far = Math.hypot(p.x - g.x, p.y - g.y);
      if (far > g.breakAt) {
        sound('glass'); this.shake = 9; this.say('사슬이 끊겼다! 백작이 비틀거린다'); this.burst((p.x + g.x) / 2, (p.y + g.y) / 2, 0xe0344a, 20);
        g.dizzy = c.chain.dizzy;
        return this.rest(g, c.chain.dizzy);
      }
      if (g.t > 0) return;
      if (!this.immune && !this.result) { this.playerHit(c.chain.damage); this.drink(g, c.chain.heal); }
      return this.rest(g, c.chain.rest);
    }
    if (g.t > 0) return;
    if (g.state === 'gone') { // 안개에서 나타난다
      const b = rand(0, TAU);
      Object.assign(g, { z: 0, x: clamp(p.x + Math.cos(b) * c.mist.far, g.r, arena.width - g.r), y: clamp(p.y + Math.sin(b) * c.mist.far, g.r, arena.height - g.r) });
      this.burst(g.x, g.y - 20, 0x8f2438, 24); sound('dive');
      g.sweeps = rage ? 2 : 1;
      return this.wind(g, Math.atan2(p.y - g.y, p.x - g.x), c.slash, c.mist.windup);
    }
    if (this.callOnce(g, c.callAt)) { // 박쥐 떼로 흩어진다. 그동안 피의 비가 내린다
      this.say('백작이 박쥐 떼로 흩어졌다!'); sound('wail'); this.shake = 11;
      this.guardsAround(g, Array(c.swarm.bats).fill('bat'));
      for (let i = 0; i < c.rain.count; i++) { const b = rand(0, TAU), far = i % 3 ? Math.sqrt(Math.random()) * c.rain.spread : 0; this.later(p.x + Math.cos(b) * far, p.y + Math.sin(b) * far, c.rain.radius, .3 + i * c.rain.every, c.rain.time, c.rain.damage); }
      return this.vanish(g, c.swarm.time);
    }
    if (g.state === 'rest') { g.state = 'chase'; g.t = c.chase * soon; }
    else if (g.state === 'charge') {
      this.spray(g, 'bloodSpear', a, c.spears);
      if (rage && !g.twice) { g.twice = true; g.t = g.chargeTime = .5; return; }
      g.twice = false;
      this.rest(g, c.rest * soon);
    } else if (d < c.near && (g.close = !g.close)) { g.sweeps = rage ? 2 : 1; this.wind(g, a, c.slash, c.slash.windup); }
    else {
      g.turn = ((g.turn ?? -1) + 1) % 3;
      if (g.turn === 2 && d < c.chain.most) { const far = Math.hypot(p.x - g.x, p.y - g.y); Object.assign(g, { state: 'bind', t: c.chain.time, breakAt: Math.max(240, far + c.chain.away) }); this.say('피의 사슬! 멀리 달아나세요'); sound('raise'); }
      else if (g.turn === 1) this.vanish(g, c.mist.time);
      else { g.state = 'charge'; g.t = g.chargeTime = c.spears.windup; }
    }
  },
  vanish(g, time) { Object.assign(g, { state: 'gone', t: time, z: .01, burn: null }); sound('dive'); this.burst(g.x, g.y - 20, 0x6a4a78, 26); },

  drawBlood(pen, over, t) {
    const { view } = CONFIG, c = this.center;
    if (c && this.moon) pen.fillStyle(0xc81e34, .12).fillRect(c.x - view.width / 2 - 20, c.y - view.height / 2 - 20, view.width + 40, view.height + 40);
    for (const g of this.goblins) {
      if (g.type === 'gargoyle' && g.covered) over.lineStyle(DOT, 0xd8d4e4, .7).strokeEllipse(g.x, g.y + g.r * .8, g.r * 2.6, g.r);
      if (g.state !== 'bind') continue;
      const p = this.player, k = 1 - g.t / CONFIG.vcount.chain.time, far = Math.hypot(p.x - g.x, p.y - g.y), n = Math.max(4, Math.round(far / 16)), taut = far / g.breakAt;
      pen.lineStyle(DOT * 1.6, 0x8fdcff, .8).strokeCircle(g.x, g.y, g.breakAt); // 이 밖으로 나가면 끊긴다
      for (let i = 0; i <= n; i++) { const f = i / n, wob = Math.sin(f * 9 + t * 12) * 6 * (1 - taut); over.fillStyle(i % 2 ? 0xff8a9a : 0xc8203a, 1).fillRect(g.x + (p.x - g.x) * f - 3, g.y - 14 + (p.y - g.y) * f + wob - 3, i % 2 ? DOT * 2 : DOT * 3, DOT * 2); }
      pen.fillStyle(0xd8344a, .3).fillCircle(p.x, p.y + 6, 34 * k).lineStyle(DOT * 1.6, 0xff8a70, .95).strokeCircle(p.x, p.y + 6, 34);
    }
    // 촛불이 꺼졌을 때의 어둠: 캐릭터 둘레만 밝은 그림 한 장
    if (this.dark && !this.gloom) this.gloom = gloomImage(this);
    this.gloom?.setVisible(this.dark > 0).setPosition(this.player.x, this.player.y).setAlpha(this.dark * CONFIG.snuff.dark);
  },
};
function gloomImage(s) {
  if (!s.textures.exists('gloom')) {
    const W = 240, H = 160, t = s.textures.createCanvas('gloom', W, H), g = t.getContext();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = clamp((Math.hypot(x + .5 - W / 2, y + .5 - H / 2) - 17) / 13, 0, 1); g.fillStyle = `rgba(10,4,12,${Math.ceil(k * 4) / 4})`; g.fillRect(x, y, 1, 1); }
    t.setFilter(Phaser.Textures.FilterMode.NEAREST);
    t.refresh();
  }
  return s.add.image(0, 0, 'gloom').setScale(10).setDepth(4600);
}
const BLOOD_SEEN = { vcount: g => g.state === 'gone' ? 0 : 1, gargoyle: g => 1 };
