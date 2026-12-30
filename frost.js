// 얼어붙은 왕국: 숫자, 도트 그림, 배경, 움직이는 규칙. 그림 형식은 orcs.js와 같고 규칙은 game.js의 Arena에 더해진다
// 눈보라, 빙판, 한기, 얼음벽처럼 맵 전체에 걸리는 규칙(REALM)도 여기에 있고 핏빛 성채(blood.js)가 함께 쓴다
/* ---------- 숫자 (config.js에 더한다) ---------- */
CONFIG.regions.frost = { name: '얼어붙은 왕국', art: 'frozen', places: ['frost1', 'frost2', 'frost3'] };
// cold: 맞을 때마다 한기가 쌓인다. pack: 일반 몬스터가 한 번에 나오는 수. rate는 나오는 횟수에 곱한다
Object.assign(CONFIG.places, {
  frost1: { name: '눈보라 고개', cold: true, wind: true, pack: 3,
    foes: '서리 늑대, 얼어붙은 병사, 서리 거인', text: '가끔 눈보라가 붑니다. 바람을 등지면 빨라지고 맞서면 느려집니다. 병사가 쓰러진 자리의 얼음은 곧 터지니 물러나세요. 세 번 맞으면 한기로 잠시 느려집니다.',
    monster: 'wolf', strength: 1.5, health: 1.45, rate: 0.36, boss: 'yeti',
    extra: [{ type: 'frozen', from: 15, share: 0.4, most: 26 }],
    elites: [{ type: 'giant', at: 170, health: 52 }, { type: 'giant', at: 290, health: 76 }, { type: 'giant', at: 410, health: 98 }] },
  frost2: { name: '얼어붙은 호수', cold: true, slick: true, pack: 3,
    foes: '서리 늑대, 얼어붙은 병사, 눈꽃 정령, 얼음 주술사', text: '빙판에서는 미끄러지고 대시가 더 멀리 나갑니다. 눈 덮인 길은 미끄럽지 않습니다. 서리뱀은 얼음 밑을 그림자로 다니다 솟아오르고, 그 자리에 구멍이 남습니다.',
    monster: 'wolf', strength: 1.38, health: 1.4, rate: 0.32, boss: 'serpent',
    extra: [{ type: 'flake', from: 40, share: 0.06, most: 4 }, { type: 'frozen', from: 10, share: 0.42, most: 32 }],
    elites: [{ type: 'hexer', at: 170, health: 34 }, { type: 'hexer', at: 290, health: 52 }, { type: 'hexer', at: 410, health: 70 }] },
  frost3: { name: '서리 성채', cold: true, pack: 3,
    foes: '얼어붙은 병사, 서리 늑대, 눈꽃 정령, 서리 거인, 얼음 주술사', text: '서리 여왕은 틈이 하나 있는 얼음 고리로 조여 옵니다. 체력이 절반 아래로 떨어지면 절대영도를 쓰니, 얼음 기둥 뒤의 푸른 그늘로 숨으세요.',
    monster: 'wolf', strength: 1.6, health: 1.5, rate: 0.35, boss: 'queen',
    extra: [{ type: 'flake', from: 30, share: 0.1, most: 6 }, { type: 'frozen', from: 0, share: 0.6, most: 46 }],
    elites: [{ type: 'giant', at: 130, health: 50 }, { type: 'hexer', at: 220, health: 44 }, { type: 'giant', at: 310, health: 82 }, { type: 'hexer', at: 400, health: 70 }] },
});
Object.assign(CONFIG, {
  // 눈보라: first초부터 every초마다 온다. warn초 동안 방향을 알린 뒤 time초 동안 분다. push는 걷는 속도에 더하고 빼는 비율
  gale: { first: 35, every: 30, warn: 2, time: 8, push: 0.4 },
  // 빙판: grip은 가려는 방향으로 돌아서는 빠르기(작을수록 미끄럽다), dash는 대시 길이의 배율
  slick: { grip: 4.2, dash: 1.35 },
  // 한기: hits번 맞으면 time초 동안 slow만큼 느려진다. fade초 동안 맞지 않으면 사라진다
  chilly: { hits: 3, time: 1.3, slow: 0.35, fade: 7 },

  // 서리 늑대: 빠르고 약하다. 고블린에 견줘 체력과 힘의 배율
  wolf: { speed: 6.9, health: 0.6, strength: 0.8, radius: 14 },
  // 얼어붙은 병사: 쓰러지면 얼음이 남아 time초 뒤에 터진다. most: 한꺼번에 남는 최대 수
  frozen: { speed: 4.8, health: 2, strength: 1.4, radius: 16, heavy: 0.65, shards: 5, shatter: { time: 1, radius: 56, damage: 11, most: 5 } },
  // 눈꽃 정령: 고블린 궁수처럼 거리를 지키며 느린 얼음 조각을 쏜다
  flake: { speed: 5, health: 0.9, keep: [210, 310], sight: 400, draw: 0.8, rest: 3, key: 'icicleShot', arrow: { speed: 250, size: 10, damage: 0.7 }, shards: 2 },
  // 엘리트: 서리 거인. 내려친 자리에서 얼음 가시가 줄지어 솟는다. 체력이 rageBelow 아래면 세 줄
  giant: { tall: 108, healthPerPoint: 10, strength: 18, speed: 5, radius: 29, shards: 15, rageBelow: 0.5,
    smash: { near: 210, from: 60, radius: 84, windup: 0.95, rest: 1.6, damage: 34 }, spikes: { count: 6, apart: 66, radius: 42, every: 0.1, time: 0.65, damage: 26, spread: 0.6 } },
  // 엘리트: 얼음 주술사. 캐릭터의 등 뒤에 얼음벽을 세운 뒤 얼음 조각을 부채꼴로 쏜다
  hexer: { tall: 116, healthPerPoint: 10, strength: 14, speed: 5, radius: 27, shards: 15, keep: [230, 330], sight: 460, windup: 0.95, rest: 3.1,
    wall: { count: 4, far: 115, apart: 42, time: 3.4 }, fan: { count: 3, spread: 0.6, speed: 270, size: 10, damage: 19 } },

  // 보스: 설인. 가까우면 팔을 휘두르고, 굴러가며 커지는 눈덩이와 뛰어 내려찍기를 번갈아 쓴다
  yeti: { name: '설인', health: 350, healthPerPoint: 10, strength: 18, speed: 6, radius: 46, chase: 1.1, near: 165, rest: 1.35, rageBelow: 0.5, hurry: 0.7,
    sweep: { reach: 205, angle: 140, windup: 0.85, damage: 34 },
    ball: { windup: 0.85, from: 20, to: 52, grow: 26, speed: 330, damage: 32, fan: 0.5, burst: 96, time: 0.6 },
    leap: { windup: 0.7, air: 0.95, radius: 125, damage: 36 }, chunks: { count: 9, hole: 1.1, speed: 210, size: 11, damage: 22 },
    callAt: [0.65, 0.3], guards: 6 },
  // 보스: 서리뱀. 얼음 밑으로 따라와 발밑에서 솟는다. 솟았던 자리에는 구멍이 남는다
  serpent: { name: '서리뱀', health: 290, healthPerPoint: 10, strength: 18, speed: 0, radius: 44, arrive: 'under', rest: 1.6, rageBelow: 0.5,
    dive: { time: 2, warn: 0.9, follow: 3.2, radius: 100, damage: 32 }, hole: { radius: 48, time: 11, most: 3 },
    breath: { near: 240, reach: 300, angle: 62, windup: 1, again: 0.75, damage: 27 },
    ring: { windup: 0.8, count: 14, hole: 1.2, speed: 185, size: 10, damage: 19 },
    crack: { windup: 0.8, count: 9, apart: 78, every: 0.09, radius: 48, time: 0.8, damage: 25 } },
  // 보스: 서리 여왕. 절대영도는 얼음 기둥이 만든 그늘에서만 피한다
  queen: { name: '서리 여왕', health: 410, healthPerPoint: 10, strength: 18, speed: 5.6, radius: 40, chase: 1.1, near: 165, rest: 1.35, rageBelow: 0.5, hurry: 0.75, windup: 0.8,
    sweep: { reach: 205, angle: 130, windup: 0.85, damage: 34 },
    lances: { count: 7, spread: 1.15, speed: 330, size: 10, damage: 26 },
    cage: { count: 22, far: 270, hole: 1.05, wait: 0.75, speed: 135, size: 10, damage: 28 },
    zero: { time: 3.6, every: 17, pillars: 4, near: 85, far: 165, width: 34, shade: 170, damage: 62 },
    callAt: [0.72, 0.36], guards: [['frozen', 'frozen', 'frozen', 'frozen'], ['frozen', 'flake', 'frozen', 'flake']] },
});

/* ---------- 몬스터 그림 ---------- */
const FROST_INK = { w: '#eef4ff', W: '#bccbe6', q: '#8ea2c8', p: '#9fb0d0', P: '#7083aa', o: '#56668c', i: '#b4ecfa', I: '#74bfe6', j: '#4a8cc8', J: '#24487c', K: '#141826', c: '#5ff4ff',
  m: '#b8c6d8', M: '#8092ac', n: '#4d5c78', b: '#4a5c86', B: '#364468', s: '#8fb6de', S: '#6a8fbe', y: '#e8c86a', Y: '#a8843c', f: '#8a6a54', F: '#64493c', t: '#8a6240', T: '#64442e', r: '#d0506a', a: '#d8ecf4', A: '#a4c8dc' };
const FLIP = { w: 'W', p: 'P', i: 'I', m: 'M', b: 'B', s: 'S', y: 'Y', f: 'F', a: 'A', t: 'T' };
// 왼쪽 절반(마지막 칸이 가운데)만 적으면 오른쪽은 한 단계 어두운 색으로 뒤집는다
const mirrored = rows => { const n = Math.max(...rows.map(r => r.length)); return rows.map(r => { r = r.padStart(n, '.'); return r + [...r.slice(0, -1)].reverse().map((ch, i) => i < 2 ? ch : FLIP[ch] || ch).join(''); }); };
const FROSTS = {
  // 서리 늑대
  wolf: { mid: 8, legs: 14, hand: [8, 8], lift: 1, body: mirrored(['..o......', '..oo.....', '..opo....', '..oppoooo', '..ppppooo', '..pccKppo', '.pppcKppp', '.oppppwww', '..oppwwKK', '..oppwwwK', '...opwKKK', '.ooppppww', '.ooppwwww', '..opppwww', '..oppp.pp', '..oppp...', '..wwww...']), tool: [] },
  // 얼어붙은 병사
  frozen: { mid: 7, legs: 17, hand: [17, 13], lift: 3, turn: true, body: mirrored(['.......m', '.....mmm', '....mmmm', '...mmmmm', '...mmmmm', '...nnnnn', '...scKss', '...scKss', '...sssss', '...isKKK', '...i.sss', '.iimmmmm', '.iiimmmm', '.ss.bbbb', '.ss.bbbb', '.ii.yyyy', '....bbbb', '....bb..', '....ss..', '...nnn..']).map((r, y) => y > 11 && y < 15 ? r.slice(0, 9) + 'iI' + r.slice(11) : r),
    tool: [inset(18, 'i'), inset(17, 'iiI'), inset(17, 'iiI'), inset(17, 'iII'), inset(18, 'I'), ...Array(8).fill(inset(18, 't')), inset(15, 'SSST'), ...Array(6).fill(inset(18, 'T'))] },
  // 눈꽃 정령
  flake: { mid: 9, legs: 99, hand: [9, 9], lift: 0, body: mirrored(['.........w', '.......w.w', '....w...ww', '...ww...iw', '..www..iii', '....wwiiii', '.....iiiii', '.w..iiiiii', '..w.iiKiii', 'wwwwiiKiii', '..w.iiiiii', '.w..iiiiKK', '.....iiiii', '....wwiiii', '..www..iii', '...ww...iw', '....w...ww', '.......w.w', '.........w']), tool: [] },
  // 엘리트: 서리 거인
  giant: { double: true, mid: 10, legs: 20, hand: [21, 14], lift: 3, turn: true, body: mirrored(['..i........', '..ii..sssss', '..iiissssss', '...iissssss', '.....swwwss', '.....scKsss', '.....scKsss', '.....sssSSS', '.....wwwwww', '.....wwKKKK', '..ss.wwwwww', '.ssssswwwww', '.ssssswwwww', '.sss.sswwww', '.sss.ssswww', '.iii.ssssww', '.iii.ffffff', '.sss.fffyyy', '.ss..bbbbbb', '.....bbbbb.', '.....sss...', '....ssss...']),
    tool: [...blank(2), inset(21, 'ii'), inset(20, 'iiiI'), inset(19, 'wiiiII'), inset(19, 'iiijII'), inset(19, 'iiiIIj'), inset(19, 'wijIIj'), inset(19, 'iiiIIj'), inset(20, 'iIIj'), inset(20, 'iIIj'), inset(21, 'Ij'), inset(21, 'tT'), inset(21, 'tT'), inset(20, 'SSS'), inset(20, 'SSS'), inset(21, 'tT')] },
  // 엘리트: 얼음 주술사
  hexer: { double: true, ink: { b: '#6a58b0', B: '#46397e' }, mid: 9, hand: [19, 13], lift: 2, body: mirrored(['.........b', '.......bbb', '......bbbb', '.....bbbbb', '.....bbKKK', '....bbKKKK', '....bKcKKK', '....bKcKKK', '....bbKKKK', '...wwwwwww', '..wwwwwwww', '.bbbwwwwww', '.bbbbbbbbi', '.bbb.bbbii', '.bb..bbbii', '.ss..yyyyi', '.....bbbbb', '....bbbbbb', '....bbbbbi', '...bbbbbbb', '...iiiiiii', '...i.i.i.i']),
    tool: [inset(19, 'i'), inset(18, 'iiI'), inset(17, 'iiwII'), inset(17, 'iiiII'), inset(18, 'iII'), inset(17, 'y.I.Y'), inset(17, 'yyyYY'), ...Array(6).fill(inset(19, 't')), inset(17, 'SSST'), inset(17, 'SSST'), ...Array(7).fill(inset(19, 'T'))] },
  // 보스: 설인
  yeti: { double: true, mid: 15, legs: 25, hand: [15, 15], lift: 3, body: mirrored(['...n............', '...nn....wwwwwww', '...nnn.wwwwwwwww', '....nnnwwwwwwwww', '.....nwwwwwwwwww', '......wwwsssssss', '......wwssssssss', '......wsnnnsssss', '......wsscKsssss', '......wsscKssSSS', '......wsssssSKKS', '......wssKKKKKKK', '...wwwwssKwKKKKK', '..wwwwwwsKwKKwKK', '.wwwwwwwwsssssss', '.wwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwww', 'wwwwwwqwwwwwwwww', 'wwwwwwqwwwwsssss', 'wwwwwq.wwwssssss', 'wwwww..wwwssssss', 'wwwwww.wwwssssss', 'wwwwww.wwwwsssss', 'ssssww.wwwwwwwww', 'sssss..wwwwwwwww', 'sKsKs..wwwww....', '.......wwwww....', '.......wwwww....', '......sssssS....', '......sKsKss....']), tool: [] },
  // 보스: 호수의 서리뱀. 얼음 구멍에서 솟아오른다
  serpent: { double: true, legs: 99, ink: { s: '#4aa6b8', S: '#2f7690', n: '#1e4c66' , c: '#ffd75a' }, mid: 15, hand: [15, 15], lift: 0, body: mirrored(['......i........i', '......ii......ii', '...i..iii...iiii', '...ii..iisssssii', '...iii.sssssssss', '....iissssssssss', '..i..isnnnssssss', '..iiisssccKsssss', '...iisssccKsssss', '....isssssssssss', '......sssssKssss', '......ssssssssss', '......KKKKKKKKKK', '......wKKwKKKKKK', '.......KKKKKKKKK', '.......sKwKKwKKK', '.......sssssssss', '........aaaaaaaa', '.......saaaaaaaa', '.......ssAAAAAAA', '.......saaaaaaaa', '.......ssAAAAAAA', '......ssaaaaaaaa', '..i...ssAAAAAAAA', '..ii.sssaaaaaaaa', '.wii.sssAAAAAAAA', 'wwiiiJssaaaaaaaa', 'wwiiJJJJJJJJJJJJ', '.wwiiJJJJJJJJJJJ', '...wwwiiiwwwiiii']), tool: [] },
  // 보스: 서리 여왕
  queen: { double: true, ink: { s: '#a6c2ea', S: '#86a4d4', r: '#c0466a', b: '#3f62b4', B: '#2a4282' }, mid: 13, hand: [26, 18], lift: 3, body: mirrored(['.............i', '.........i...i', '......i..i..ii', '......ii.ii.ii', '......iiiiiiii', '......yyyyyyyi', '.....wwwwwwwww', '....wwwwwwwwww', '....wwwwssssss', '....wwwsssssss', '....wwsnnnssss', '....wwsscKssss', '....wwsscKssss', '....wwssssssss', '....wwwssssSrr', '...wwwwwwsssss', '..iiwwwwwwwSSS', '.iiiiwwwbbbsss', '.iiibwwwbbbbbs', '..ssswwwbbbbii', '..sss.wwbbbbbi', '..sss.wwbbbbbb', '..bbb..wyyyyyy', '..bbb..bbbbbbb', '..sss.bbbbbbbi', '..ss..bbbbbbii', '.....bbbbbbbii', '.....bbbbbbbii', '....bbbbbbbbii', '....bbbbbbbbbi', '...iibbiibbiib', '...iiiiiiiiiii']),
    tool: [inset(26, 'w'), inset(24, 'w.i.w'), inset(25, 'iiI'), inset(23, 'wiiwIIw'), inset(25, 'iII'), inset(24, 'w.I.w'), inset(26, 'w'), inset(25, 'yyY'), ...Array(15).fill(inset(26, 'm')), inset(24, 'SSS'), inset(24, 'SSS'), ...Array(6).fill(inset(26, 'M'))] },
};
for (const key in FROSTS) {
  const b = FROSTS[key], ink = { ...BEAST_INK, ...FROST_INK, ...b.ink };
  BEASTS[key] = b.double ? { ...b, ink, mid: b.mid * 2, legs: b.legs && b.legs * 2, lift: b.lift * 2, hand: b.hand.map(v => v * 2), body: doubled(b.body), tool: doubled(b.tool) } : { ...b, ink };
}

/* ---------- 배경 ---------- */
const SNOWY = ['#22384e', '#2f5068', '#4a7890', '#a4bfd6', '#e6f0fc'];
const ICE_INK = { 1: '#eaf6ff', 2: '#b0dcf2', 3: '#7ab4dc', 4: '#4c80b0', 5: '#16304e', 6: '#28507a' };
FORESTS.frost1 = { seed: 151, ink: ICE_INK, ground: ['#4a5a7a', '#566888', '#647798', '#7488a8'], path: ['#46506a', '#525c76', '#606a84'], pebble: '#8a94ac', tuft: ['#8fa4c4', '#a0b4d0', '#7f94b6'], bloom: ['#c8daf0', '#c8daf0', '#a8d8f0'], leaf: SNOWY, leaf2: ['#2a3450', '#3c4c70', '#5f7698', '#b0c4dc', '#eef4ff'],
  props: [['snowman', 7], ['icicle', 5], ['drift', 4], ['stone', 7], ['drift', 4], ['cairn', 6]] };
FORESTS.frost2 = { ...FORESTS.frost1, seed: 163, ground: ['#2c5478', '#336088', '#3c6e98', '#487ea8'], path: ['#607a9c', '#7088aa', '#8298b8'], pebble: '#a8bcd4', tuft: ['#5a92ba', '#6aa2c8', '#4e84ac'], bloom: ['#8cc8e4', '#8cc8e4', '#8cc8e4'],
  props: [['crack', 4], ['icicle', 5], ['crack2', 4], ['hole', 4], ['crack', 4], ['icicle', 5]] };
FORESTS.frost3 = { seed: 173, ink: ICE_INK, floor: 18, ground: ['#28304a', '#303a56', '#394564', '#445274'], seam: '#1a2036', path: null, carpet: ['#2c4a86', '#3a5ca0', '#a8dcf0'], tuft: ['#7fb4d4', '#94c6e0', '#6a9cc0'], bloom: ['#a8dcf0', '#a8dcf0', '#a8dcf0'],
  leaf: ['#4a78a8', '#6a9cc8', '#94c4e4', '#bce4f6', '#eefaff'], leaf2: ['#2e3a58', '#3a4a6c', '#4e6288', '#6a80a8', '#8ea4c8'], edge: ['pillar'], props: [['icicle', 5], ['statue', 8], ['drift', 4], ['icicle', 5], ['statue', 8], ['icicle', 5]] };
Object.assign(PIECES, {
  icicle: ['.....e.....', '....ed.....', '....ed..e..', '.e..edc.ed.', '.ed.edc.ed.', '.ed.eddced.', '.eddeddcedc', '.edcedccddc', '.edcedccdcb', 'eedcddccdcb', 'edccdccbccb'].map(r => r.replace(/e/g, '1').replace(/d/g, '2').replace(/c/g, '3').replace(/b/g, '4')),
  drift: ['....1111....', '..11111122..', '.1111112222.', '111111222222'],
  snowman: ['....111....', '...11112...', '...1x1x2...', '...11Y22...', '....112....', '..rrrrrrR..', '.111111r22.', '.111x11rR2.', '.11111122..', '.111x11222.', '..1111222..'],
  cairn: ['....111....', '...nmml....', '...mllk....', '..1111111..', '..nmmmllk..', '..mmlllkk..', '.111111122.', 'nmmmmmlllkk', 'mmmlllllkkk'],
  crack: ['1.......1.....', '.11....1......', '...1..1...11..', '....11..11....', '...1..11......', '.11....1......', '1.......11....', '..........1...'],
  crack2: ['......1.....1.', '......1...11..', '..11...1.1....', '1...11.11.....', '......1..11...', '.....1.....11.', '...11.........'],
  hole: ['....1111111....', '..115555555112.', '.15555555555512', '155556665555552', '155555555666552', '.25555555555522', '..222555552222.', '.....22222.....'],
  statue: ['.....1.....', '....222....', '...22233...', '...2x2x3...', '...22233...', '....233....', '..2222333..', '.222223333.', '.22.223.33.', '.22.223.33.', '....223....', '....223....', '...22333...', '.111111111.', '.nmmmmmmlk.', 'nmmmmmmmllk'],
});

const FROST_DUST = { wolf: 0x9fb0d0, frozen: 0xb4ecfa, flake: 0xeef4ff, giant: 0x8fb6de, hexer: 0x6a58b0, yeti: 0xeef4ff, serpent: 0x4aa6b8, queen: 0xb4ecfa };
RISING.push('wolf', 'frozen', 'flake');
Object.assign(EFFECTS, {
  icicleShot: { ink: { r: '#ff5a6a', w: '#ffffff', i: '#b4ecfa', I: '#74bfe6', j: '#4a8cc8' }, art: ['..rrrrrrr....', '.rjIIiiiirr..', 'rjIIIiiiiwwr.', 'rjjIIIiiiiwwr', 'rjIIIiiiiwwr.', '.rjIIiiiirr..', '..rrrrrrr....'] },
  snowball: { ink: { r: '#ff5a6a', w: '#ffffff', W: '#d4e2f6', q: '#a4b8dc' }, art: ['....rrrrr....', '..rrwwwwwrr..', '.rwwwwwwwWWr.', '.rwwwWwwwwWr.', 'rwwwwwwwwWWWr', 'rwwwwwwwwwWWr', 'rwwWwwwwWwWqr', 'rwwwwwwwwWWqr', 'rWwwwwwWWWqqr', '.rWwwWwWWqqr.', '.rWWWWWWqqqr.', '..rrWWqqqrr..', '....rrrrr....'] },
  iceBlock: { ink: { 1: '#eaf6ff', 2: '#b0dcf2', 3: '#7ab4dc', 4: '#4c80b0' }, art: ['.....11..........', '....1122....1....', '....1122...112...', '..1.11223..1122..', '.11211223.111223.', '.112112233111223.', '11221122331122233', '11221122331122233', '11222112233122333', '12222122333222334', '12223122333223344', '22233222334233444', '.2333333344334440'].map(r => r.replace('0', '4')) },
  icePillar: { ink: { 1: '#f4fbff', 2: '#b8e4f8', 3: '#7fbfe8', 4: '#4a86bc' }, art: ['.......11........', '......1122.......', '.....111223......', '....11112233.....', '....11112233..1..', '...111122233.112.', '...111122233.1122', '.1.1111222331122.', '1121111222331123.', '1121111222333123.', '1122111222333223.', '11221112223332233', '11221112223332233', '11221112223333233', '11222112223333233', '12222112223333334', '12222112223333344', '.2223322333334444', '.2233332333444444', '..33333344444444.'] },
});

/* ---------- 맵에 걸리는 규칙 ---------- */
const WINDS = [['오른쪽', 1, 0], ['왼쪽', -1, 0], ['아래쪽', 0, 1], ['위쪽', 0, -1]];
const REALM = {
  readyRealm() {
    for (const o of this.ices || []) o.o.destroy();
    this.ices = [];       // 잠깐 서 있는 얼음벽과 기둥 { wall, o, left, age }
    this.gale = null;     // 부는 바람 { x, y }
    this.galeSaid = this.moonSaid = this.darkSaid = -1;
    this.moon = false;    // 붉은 달이 떠 있는지 (blood.js)
    this.dark = 0;        // 촛불이 꺼진 정도 (blood.js)
    Object.assign(this.player, { slide: { x: 0, y: 0 }, cold: 0, coldFor: 0, numbFor: 0 });
    this.readyEve(); // 등불 (eve.js)
    for (const [x, y, r] of this.land.thorns || []) this.pools.push({ x, y, r, left: Infinity, poison: true }); // 가시덤불은 배경에 그려져 있다
  },
  // 되풀이해서 오는 일. n번째이고, 알리는 중이면 warn, 벌어지는 중이면 on
  turnOf({ first, every, warn, time }) {
    const t = this.time_ - first;
    if (t < 0) return { n: -1 };
    const at = t % every;
    return { n: Math.floor(t / every), at, warn: at < warn, on: at >= warn && at < warn + time };
  },
  tendRealm(dt) {
    const p = this.player, { land } = this;
    if (land.wind) {
      const { n, warn, on } = this.turnOf(CONFIG.gale), [name, x, y] = WINDS[(n * 7 + 1 + (n >> 2)) & 3] || WINDS[0];
      this.gale = warn || on ? { x, y, on } : null;
      if (warn && this.galeSaid !== n) { this.galeSaid = n; this.say(`눈보라가 ${name}으로 분다!`); sound('gale'); }
    }
    if (land.moon) this.moonrise();
    if (land.candles) this.snuff(dt);
    if (land.lamps) this.tendEve(dt);
    p.numbFor = Math.max(0, p.numbFor - dt);
    if (p.cold && (p.coldFor -= dt) <= 0) p.cold = 0;
    this.ices = this.ices.filter(i => {
      i.age += dt; i.left -= dt;
      if (i.left > 0) return true;
      this.burst(i.o.x, i.o.y - 14, 0xb4ecfa, 7);
      sound('glass');
      i.o.destroy();
      this.walls = this.walls.filter(w => w !== i.wall);
      return false;
    });
  },
  addIce(key, x, y, w, h, time) {
    const wall = { x: x - w / 2, y: y - h / 2, w, h };
    this.walls.push(wall);
    this.ices.push({ wall, left: time, age: 0, o: this.add.image(x, y + h / 2, key).setOrigin(.5, 1).setScale(1 / RES).setDepth(y + h / 2) });
  },
  // 맞으면 한기가 쌓인다
  chillPlayer() {
    const p = this.player, { hits, time, fade } = CONFIG.chilly;
    if (!this.land.cold || p.numbFor) return;
    p.coldFor = fade;
    if (++p.cold < hits) return;
    p.cold = 0; p.numbFor = time;
    sound('freeze');
    this.number(p.x, p.y - 70, '한기!', '#9fe4ff');
    this.burst(p.x, p.y - 10, 0xb4ecfa, 10);
  },
  // 이번 프레임에 걷는 거리. 바람과 한기와 빙판이 바꾼다
  stride(dir, v, dt) {
    const p = this.player, { gale, slick, chilly } = CONFIG;
    if (this.gale?.on) v *= 1 + gale.push * (dir.x * this.gale.x + dir.y * this.gale.y);
    if (p.numbFor) v *= 1 - chilly.slow;
    if (!this.land.slick) return [dir.x * v * dt, dir.y * v * dt];
    const s = p.slide;
    if (p.dash) { const glide = this.moveSpeed() * 1.3; s.x = p.dash.x * glide; s.y = p.dash.y * glide; return [0, 0]; }
    if (!v || !this.onIce(p)) { s.x = dir.x * v; s.y = dir.y * v; }
    else { const k = 1 - Math.exp(-slick.grip * dt); s.x += (dir.x * v - s.x) * k; s.y += (dir.y * v - s.y) * k; }
    return [s.x * dt, s.y * dt];
  },
  // 빙판 위인지. 눈 덮인 길의 모양은 forest.js의 onPath와 같다
  onIce({ x, y }) {
    if (!this.land.slick) return false;
    const { arena } = CONFIG, { seed } = FORESTS[this.where], W = Math.round(arena.width / DOT) + EDGE * 2, H = Math.round(arena.height / DOT) + EDGE * 2, X = x / DOT + EDGE, Y = y / DOT + EDGE;
    return Math.min(Math.abs(Y - H * .53 - Math.sin(X / W * 9 + seed) * H * .09), Math.abs(X - W * .5 - Math.sin(Y / H * 7 + seed) * W * .06) + 3) > 17;
  },
  glide(k) { return k !== 'shade' && this.onIce(this.player) ? CONFIG.slick.dash : 1; },
  // 늑대와 박쥐는 무리로 나온다
  packOf(g) {
    const { pack, monster } = this.land;
    if (!pack || g.type !== (this.land.packs || monster)) return;
    for (let i = 1; i < pack; i++) this.addSmall(g.type, clamp(g.x + rand(-46, 46), 16, CONFIG.arena.width - 16), clamp(g.y + rand(-46, 46), 16, CONFIG.arena.height - 16));
  },
  // 쓰러진 뒤에 남는 것
  remains(g) {
    const { shatter: c, turn } = CONFIG[g.type];
    if (c && this.dangers.filter(m => m.soft).length < c.most) this.dangers.push({ x: g.x, y: g.y + 4, r: c.radius, k: 0, time: c.time, age: 0, damage: c.damage, soft: 0xb4ecfa });
    if (turn && Math.random() < turn) { this.addSmall('bat', g.x, g.y).stun = .45; this.burst(g.x, g.y - 10, 0x8f2438, 6); }
  },
  // 작은 폭발: 화면을 크게 흔들지 않는다
  softSlam(m) {
    const p = this.player;
    sound('glass');
    this.shake = Math.max(this.shake, 4);
    this.burst(m.x, m.y, m.soft, 8);
    for (const o of this.standing()) if (Math.hypot(o.x - m.x, o.y - m.y) < m.r) this.hurtMinion(o, m.damage);
    if (!this.result && !this.immune && !p.hurt && Math.hypot(p.x - m.x, p.y - m.y) < m.r + PLAYER_R * .4) this.playerHit(m.damage);
  },
  // 줄지어 솟는 원
  rowOf(g, a, { count, apart, every, radius, time, damage }, from = g.r) {
    for (let i = 1; i <= count; i++) this.later(g.x + Math.cos(a) * (from + i * apart), g.y + Math.sin(a) * (from + i * apart), radius, i * every, time, damage);
  },
  spray(g, key, a, { count, spread, speed, size, damage }) {
    for (let i = 0; i < count; i++) this.fire(g, key, a + (i / (count - 1) - .5) * spread, speed, size, damage);
  },
  callOnce(g, at) { g.calls ??= 0; return g.hp < g.maxHp * at[g.calls] && ++g.calls; },

  drawRealm() {
    const t = this.time_, p = this.player, pen = this.ground, over = this.arc, { view } = CONFIG, c = this.center;
    // 눈: 점 몇 개만 그려 가볍게 한다. 눈보라가 불면 길게 날린다
    if (this.land.wind && c) {
      const w = this.gale, on = w?.on, n = on ? 40 : 16, W = view.width + 80, H = view.height + 80;
      for (let i = 0; i < n; i++) {
        const v = (on ? 620 : 60) * (.7 + noise(i, 3) * .6), vx = on ? w.x * v + 20 : 24, vy = on ? w.y * v + 40 : v, mod = (a, b) => ((a % b) + b) % b;
        const x = c.x - W / 2 + mod(noise(i, 5) * W + t * vx - c.x, W), y = c.y - H / 2 + mod(noise(i, 9) * H + t * vy - c.y, H);
        over.fillStyle(0xeaf4ff, on ? .75 : .5).fillRect(x, y, on && w.x ? DOT * 8 : DOT, on && w.y ? DOT * 8 : DOT);
      }
      if (w && !on && Math.sin(t * 14) > -.3) for (const d of [0, 14]) { // 바람이 불 방향
        const x = p.x + w.x * (46 + d), y = p.y - 6 + w.y * (46 + d), s = 9;
        over.fillStyle(0xeaf4ff, .95).fillTriangle(x + w.x * s, y + w.y * s, x - w.y * s, y + w.x * s, x + w.y * s, y - w.x * s);
      }
    }
    if (p.cold) for (let i = 0; i < p.cold; i++) over.fillStyle(0x9fe4ff, 1).fillRect(p.x - 7 + i * 10, p.y - 50, DOT * 2, DOT * 2);
    if (p.numbFor) pen.lineStyle(DOT * 1.6, 0x9fe4ff, .9).strokeEllipse(p.x, p.y + 16, 46, 20);
    for (const i of this.ices) i.o.setScale(1 / RES, Math.min(1, i.age / .18) / RES).setAlpha(i.left < .6 && Math.sin(t * 40) > 0 ? .6 : 1);
    for (const g of this.goblins) {
      if (g.type === 'serpent' && g.state === 'under') pen.fillStyle(0x0c2038, .62).fillEllipse(g.x, g.y, 120 + Math.sin(t * 7) * 8, 58).fillStyle(0x0c2038, .4).fillEllipse(g.x - 46, g.y + 14, 90, 34);
      if (g.state === 'zero') this.drawZero(g);
    }
    this.drawBlood(pen, over, t);
  },
};

/* ---------- 몬스터와 보스의 규칙 ---------- */
const FROST_FOES = {
  flakeAct(g) { this.archerAct(g); },

  // 서리 거인: 쫓기 → 얼음 몽둥이 들기 → 내려찍기, 그 자리에서 가시가 뻗는다 → 쉬기
  giantAct(g) {
    const { smash, spikes, rageBelow } = CONFIG.giant, { d, a } = this.toPlayer(g);
    if (g.state === 'windup') {
      g.mark.k = 1 - g.t / smash.windup;
      if (g.t > 0) return;
      this.slam(g.mark, smash.damage);
      g.mark = null;
      for (const off of g.hp < g.maxHp * rageBelow ? [-spikes.spread, 0, spikes.spread] : [0]) this.rowOf(g, g.way + off, spikes, smash.from + 30);
      this.rest(g, smash.rest);
    } else if (g.t > 0) return;
    else if (g.state === 'rest') { g.state = 'chase'; g.t = .8; }
    else if (d < smash.near) { g.state = 'windup'; g.t = smash.windup; g.way = a; g.mark = { x: g.x + Math.cos(a) * smash.from, y: g.y + Math.sin(a) * smash.from, r: smash.radius, k: 0 }; }
  },

  // 얼음 주술사: 등 뒤에 얼음벽을 세워 길을 막고, 이어서 얼음 조각을 쏜다
  hexerAct(g) {
    const { hexer: c, arena } = CONFIG, { d, a } = this.toPlayer(g), p = g.prey;
    if (g.t > 0) return;
    if (g.state === 'rest') { g.state = 'chase'; g.t = c.rest * rand(.85, 1.15); }
    else if (g.state === 'charge') {
      if (g.odd) {
        const { wall } = c, x = p.x + Math.cos(a) * wall.far, y = p.y + Math.sin(a) * wall.far;
        for (let i = 0; i < wall.count; i++) { // 가운데가 조금 물러난 활 모양
          const k = i - (wall.count - 1) / 2, bend = Math.abs(k) * -14, wx = x - Math.sin(a) * k * wall.apart + Math.cos(a) * bend, wy = y + Math.cos(a) * k * wall.apart + Math.sin(a) * bend;
          if (wx > 20 && wy > 20 && wx < arena.width - 20 && wy < arena.height - 20) this.addIce('iceBlock', wx, wy, 38, 18, wall.time);
        }
        sound('freeze');
        g.odd = false; g.t = g.chargeTime = c.windup * .8; // 벽 다음에는 곧바로 쏜다
        return;
      }
      this.spray(g, 'icicleShot', a, c.fan);
      this.rest(g, .6);
    } else if (d < c.sight) { g.state = 'charge'; g.odd = true; g.t = g.chargeTime = c.windup; }
  },

  // 설인
  yetiAct(g) {
    const { yeti: c, arena } = CONFIG, { d, a } = this.toPlayer(g), rage = g.hp < g.maxHp * c.rageBelow, soon = rage ? c.hurry : 1;
    if (g.state === 'landed') {
      if (g.jumps) { this.ring(g, 'icicleShot', c.chunks.count, a + rand(-.7, .7), c.chunks.hole, c.chunks.speed, c.chunks.size, c.chunks.damage); g.jumps--; }
      this.rest(g, g.jumps ? .25 : c.rest * soon);
    }
    if (g.state === 'windup') { if (this.swung(g, c.sweep.damage)) this.rest(g, c.rest * soon); return; }
    if (g.state === 'aim') {
      g.line.k = 1 - g.t / c.ball.windup;
      if (g.t > 0) return;
      for (const off of rage ? [-c.ball.fan, 0, c.ball.fan] : [0]) this.rollBall(g, g.line.a + off, c.ball);
      g.line = null;
      return this.rest(g, c.rest * soon);
    }
    if (g.t > 0) return;
    if (g.state === 'charge') return this.startJump(g, ...this.aimNear(g, 40), c.leap.air, { r: c.leap.radius, damage: c.leap.damage });
    if (g.jumps) { g.state = 'charge'; g.t = g.chargeTime = c.leap.windup * .6; return; }
    if (this.callOnce(g, c.callAt)) { this.guardsAround(g, Array(c.guards).fill('wolf')); this.say('설인이 서리 늑대를 불렀다!'); sound('roar'); this.shake = 11; }
    if (g.state === 'rest') { g.state = 'chase'; g.t = c.chase * soon; }
    else if (d < c.near && (g.close = !g.close)) this.wind(g, a, c.sweep, c.sweep.windup);
    else if (g.odd = !g.odd) { this.aimWall(g, a, c.ball.windup); g.line.half = c.ball.to * .8; }
    else { g.jumps = rage ? 2 : 1; g.state = 'charge'; g.t = g.chargeTime = c.leap.windup; }
  },
  // 눈덩이: 구르면서 커지고 벽에 닿으면 터진다
  rollBall(g, a, c) {
    this.fire(g, 'snowball', a, c.speed, c.from, c.damage);
    const s = this.shots.at(-1), { arena } = CONFIG;
    s.life = 9;
    s.steer = dt => {
      s.size = Math.min(c.to, s.size + c.grow * dt);
      s.o.setScale(s.size / 15 / RES).rotation += dt * 7;
      if (s.x > 26 && s.y > 26 && s.x < arena.width - 26 && s.y < arena.height - 26) return;
      s.life = 0;
      this.later(clamp(s.x, 8, arena.width - 8), clamp(s.y, 8, arena.height - 8), c.burst, 0, c.time, c.damage);
    };
  },

  // 서리뱀: 물속으로 따라와 솟고 → 숨결, 얼음 고리, 갈라지는 얼음 가운데 두셋 → 다시 숨는다
  underArrive(g) { Object.assign(g, { state: 'under', t: CONFIG.serpent.dive.time + .6, z: .01, damage: 0, mark: { x: g.x, y: g.y, r: CONFIG.serpent.dive.radius, k: 0 } }); },
  serpentAct(g, dt) {
    const { serpent: c, arena } = CONFIG, { d, a } = this.toPlayer(g), p = this.player, rage = g.hp < g.maxHp * c.rageBelow;
    g.vx = g.vy = 0;
    if (g.state === 'under') {
      const { mark } = g;
      if (g.t > c.dive.warn) { const k = 1 - Math.exp(-c.dive.follow * dt); mark.x += (p.x - mark.x) * k; mark.y += (p.y - mark.y) * k; mark.k = 0; } else mark.k = 1 - g.t / c.dive.warn;
      g.x = mark.x = clamp(mark.x, g.r, arena.width - g.r); g.y = mark.y = clamp(mark.y, g.r, arena.height - g.r);
      if (g.t > 0) return;
      g.z = 0; g.mark = null;
      this.slam(mark, c.dive.damage);
      this.burst(g.x, g.y - 20, 0xb4ecfa, 34); sound('splash');
      g.moves = --g.dives > 0 ? 0 : rage ? 3 : 2;
      return this.rest(g, g.moves ? .8 : .45);
    }
    if (g.state === 'windup') {
      if (!this.swung(g, c.breath.damage)) return;
      if (--g.sweeps > 0) this.wind(g, a, c.breath, c.breath.again); else this.rest(g, c.rest);
      return;
    }
    if (g.t > 0) return;
    if (g.state === 'sink') {
      this.leaveHole(g);
      Object.assign(g, { state: 'under', t: c.dive.time, z: .01, burn: null, mark: { x: g.x, y: g.y, r: c.dive.radius, k: 0 } });
    } else if (g.state === 'charge') {
      if (g.odd) { this.ring(g, 'icicleShot', c.ring.count, a + rand(-1, 1), c.ring.hole, c.ring.speed, c.ring.size, c.ring.damage); if (rage) this.ring(g, 'icicleShot', c.ring.count, a + rand(-1, 1), c.ring.hole * 1.2, c.ring.speed * .65, c.ring.size, c.ring.damage); }
      else { sound('slam'); for (const off of rage ? [-.5, 0, .5] : [0]) this.rowOf(g, a + off, c.crack); }
      this.rest(g, c.rest);
    } else if (!(g.moves > 0)) { if (!(g.dives > 0)) g.dives = rage ? 2 : 1; g.state = 'sink'; g.t = .5; sound('dive'); this.burst(g.x, g.y + 14, 0x74bfe6, 20); }
    else {
      g.moves--;
      if (d < c.breath.near && (g.close = !g.close)) { g.sweeps = rage ? 2 : 1; this.wind(g, a, c.breath, c.breath.windup); }
      else { g.odd = !g.odd; g.state = 'charge'; g.t = g.chargeTime = c[g.odd ? 'ring' : 'crack'].windup; }
    }
  },
  leaveHole(g) {
    const { hole } = CONFIG.serpent, old = this.pools.filter(o => o.hole);
    if (old.length >= hole.most) old[0].left = Math.min(old[0].left, .4);
    this.pools.push({ x: g.x, y: g.y + 12, r: hole.radius, left: hole.time, poison: true, hole: true });
  },

  // 서리 여왕
  queenAct(g, dt) {
    const { queen: c } = CONFIG, { d, a } = this.toPlayer(g), rage = g.hp < g.maxHp * c.rageBelow, soon = rage ? c.hurry : 1;
    if (g.state === 'landed') { this.rest(g, 1); g.zeroIn = 0; }
    if (rage) g.zeroIn = Math.max(0, g.zeroIn - dt);
    if (g.state === 'windup') { if (this.swung(g, c.sweep.damage)) this.rest(g, c.rest * soon); return; }
    if (g.state === 'zero') { if (g.t <= 0) this.zeroHit(g); return; }
    if (g.t > 0) return;
    if (this.callOnce(g, c.callAt)) { this.guardsAround(g, c.guards[g.calls - 1]); this.say('서리 여왕이 병사를 깨웠다!'); sound('raise'); }
    if (g.state === 'rest') {
      if (rage && !g.zeroIn && this.zeroStart(g)) return;
      g.state = 'chase'; g.t = c.chase * soon;
    } else if (g.state === 'charge') {
      if (g.odd) this.cage(g, c.cage);
      else { this.spray(g, 'icicleShot', a, c.lances); if (rage && !g.twice) { g.twice = true; g.t = g.chargeTime = .5; return; } }
      g.twice = false;
      this.rest(g, c.rest * soon + (g.odd ? .9 : 0));
    } else if (d < c.near && (g.close = !g.close)) this.wind(g, a, c.sweep, c.sweep.windup);
    else { g.odd = !g.odd; g.state = 'charge'; g.t = g.chargeTime = c.windup; }
  },
  // 얼음 고리: 캐릭터를 둘러싸고 잠시 멈췄다가 조여 온다. 한 곳은 비어 있다
  cage(g, { count, far, hole, wait, speed, size, damage }) {
    const p = this.player, gap = rand(0, TAU);
    for (let i = 0; i < count; i++) {
      const b = TAU * i / count;
      if (Math.abs(Phaser.Math.Angle.Wrap(b - gap)) < hole / 2) continue;
      this.fire(g, 'icicleShot', b + Math.PI, 0, size, damage);
      const s = this.shots.at(-1);
      Object.assign(s, { x: p.x + Math.cos(b) * far, y: p.y + Math.sin(b) * far, wait, life: wait + (far - 20) / speed });
      s.steer = dt => { if ((s.wait -= dt) <= 0) s.speed = speed; };
    }
    sound('freeze');
  },
  // 절대영도: 얼음 기둥을 세우고 힘을 모은다. 기둥 뒤가 아니면 크게 다친다. 숨을 곳이 모자라면 쓰지 않는다
  zeroStart(g) {
    const { zero: c } = CONFIG.queen, { arena } = CONFIG, p = this.player, spots = [], inside = (x, y, m) => x > m && y > m && x < arena.width - m && y < arena.height - m;
    for (let i = 0; i < 90 && spots.length < c.pillars; i++) {
      const b = rand(0, TAU), far = rand(c.near, c.far), x = p.x + Math.cos(b) * far, y = p.y + Math.sin(b) * far, away = Math.hypot(x - g.x, y - g.y), ux = (x - g.x) / away, uy = (y - g.y) / away;
      if (away > g.r + 45 && inside(x, y, 40) && inside(x + ux * 70, y + uy * 70, 20) && spots.every(o => Math.hypot(o.x - x, o.y - y) > 105)) spots.push({ x, y, a: Math.atan2(uy, ux) });
    }
    if (spots.length < 2) return false;
    for (const s of this.shots) s.o.destroy();
    this.shots = []; this.dangers = [];
    for (const { x, y } of spots) this.addIce('icePillar', x, y, 34, 16, c.time + .25);
    Object.assign(g, { state: 'zero', t: c.time, spots, zeroIn: c.every });
    this.say('절대영도! 얼음 기둥 뒤로 숨으세요'); sound('gale'); sound('roar');
    return true;
  },
  shaded({ x, y }, spots, { shade, width }) {
    return spots.some(o => { const dx = x - o.x, dy = y - o.y, f = dx * Math.cos(o.a) + dy * Math.sin(o.a); return f > 0 && f < shade && Math.abs(dy * Math.cos(o.a) - dx * Math.sin(o.a)) < width; });
  },
  zeroHit(g) {
    const { zero: c } = CONFIG.queen, p = this.player;
    sound('explode'); sound('freeze'); this.shake = 16;
    this.flare('wave', g.x, g.y, { r: 620, ink: GLOW.frost || GLOW.guard });
    this.burst(g.x, g.y - 20, 0xb4ecfa, 40);
    if (!this.result && !this.immune && !this.shaded(p, g.spots, c)) this.playerHit(c.damage);
    g.spots = null;
    this.rest(g, 1.6);
  },
  drawZero(g) {
    const { zero: c } = CONFIG.queen, { view } = CONFIG, pen = this.ground, k = 1 - g.t / c.time, m = this.center;
    pen.fillStyle(0xd8344a, .1 + k * .2).fillRect(m.x - view.width / 2 - 20, m.y - view.height / 2 - 20, view.width + 40, view.height + 40);
    for (const { x, y, a } of g.spots) {
      const at = (f, w) => ({ x: x + Math.cos(a) * f - Math.sin(a) * w, y: y + Math.sin(a) * f + Math.cos(a) * w }), strip = [at(0, c.width), at(c.shade, c.width), at(c.shade, -c.width), at(0, -c.width)];
      pen.fillStyle(0x2f8fe0, .75).fillPoints(strip, true).lineStyle(DOT * 1.6, 0xd4f4ff, 1).strokePoints(strip, true);
    }
    pen.lineStyle(DOT * 2, 0xff8a70, .95).strokeCircle(g.x, g.y, 30 + 200 * (1 - k));
  },
};
const FROST_SEEN = { serpent: g => g.state === 'under' ? 0 : g.state === 'sink' ? Math.max(0, g.t / .5) : 1 };
