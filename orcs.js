// 오크 군락지: 숫자, 도트 그림, 움직이는 규칙. 그림 형식은 graves.js와 같고 규칙은 game.js의 Arena에 더해진다
/* ---------- 숫자 (config.js에 더한다) ---------- */
CONFIG.regions.orc = { name: '오크 군락지', art: 'orc', places: ['orc1', 'orc2', 'orc3'] };
Object.assign(CONFIG.places, {
  orc1: { name: '군락지 어귀',
    foes: '고블린, 고블린 궁수, 오크, 오크 광전사', text: '오크는 느리지만 단단하고 아프게 때립니다. 멧돼지 기수는 벽 끝까지 돌진하니 옆으로 피하세요. 벽에 박으면 한동안 기절합니다.',
    monster: 'goblin', strength: 1.3, health: 1.25, rate: 0.8, boss: 'boar',
    extra: [{ type: 'orc', from: 20, share: 0.15, most: 24 }, { type: 'archer', from: 40, share: 0.05, most: 4 }],
    elites: [{ type: 'berserk', at: 180, health: 48 }, { type: 'berserk', at: 300, health: 70 }, { type: 'berserk', at: 420, health: 92 }] },
  orc2: { name: '오크 훈련장',
    foes: '고블린, 고블린 궁수, 오크, 오크 북잡이', text: '북잡이가 북을 치면 주위 몬스터가 빨라지니 먼저 쓰러뜨리세요. 쌍둥이 투사는 하나가 쓰러지면 남은 쪽이 분노합니다.',
    monster: 'goblin', strength: 1.4, health: 1.35, rate: 0.65, boss: 'twinShield',
    extra: [{ type: 'orc', from: 20, share: 0.3, most: 36 }, { type: 'archer', from: 30, share: 0.06, most: 5 }],
    elites: [{ type: 'drummer', at: 150, health: 38 }, { type: 'drummer', at: 270, health: 56 }, { type: 'drummer', at: 390, health: 74 }] },
  orc3: { name: '대족장의 요새',
    foes: '고블린, 고블린 궁수, 오크, 오크 광전사, 오크 북잡이', text: '절반 가까이가 오크입니다. 대족장이 던진 도끼는 되돌아오니 두 번 피하세요. 체력이 절반 아래로 떨어지면 분노해 오크를 부릅니다.',
    monster: 'goblin', strength: 1.5, health: 1.45, rate: 0.63, boss: 'chief',
    extra: [{ type: 'orc', from: 0, share: 0.45, most: 50 }, { type: 'archer', from: 30, share: 0.08, most: 5 }],
    elites: [{ type: 'berserk', at: 130, health: 48 }, { type: 'drummer', at: 220, health: 50 }, { type: 'berserk', at: 310, health: 78 }, { type: 'drummer', at: 400, health: 78 }] },
});
Object.assign(CONFIG, {
  // 오크: 고블린에 견줘 체력과 힘의 배율. heavy는 밀려나는 정도
  orc: { speed: 5, health: 2.5, strength: 1.5, radius: 17, heavy: 0.6, shards: 4 },
  // 엘리트: 오크 광전사. 체력이 rageBelow 아래면 rage의 속도와 준비 시간으로 두 번 이어서 내려찍는다
  // tall: 머리 위 체력을 그릴 높이
  berserk: { tall: 102, healthPerPoint: 10, strength: 17, speed: 5.4, radius: 28, shards: 15, rageBelow: 0.5, rage: { speed: 6.8, windup: 0.62 },
    smash: { near: 118, from: 66, radius: 92, windup: 0.9, rest: 1.4, damage: 33 } },
  // 엘리트: 오크 북잡이. aura 안의 일반 몬스터와 다른 엘리트가 boost배로 빨라진다. 북을 세게 치면 울림이 줄지어 다가온다
  drummer: { tall: 116, healthPerPoint: 10, strength: 14, speed: 4.8, radius: 28, shards: 15, keep: [230, 330], aura: 330, boost: 1.25,
    wave: { sight: 520, windup: 0.9, count: 5, apart: 82, radius: 54, every: 0.13, time: 0.75, damage: 26, rest: 3.4 } },

  // 보스: 멧돼지 기수. 벽까지 돌진하고, 박으면 dizzy초 동안 기절한다. 체력이 rageBelow 아래면 두 번 이어서 돌진하고 벽을 박을 때 돌이 떨어진다
  boar: { name: '멧돼지 기수', health: 280, healthPerPoint: 10, strength: 17, speed: 6, radius: 46, chase: 1.2, near: 150, rest: 1.1, rageBelow: 0.5,
    rush: { windup: 0.95, again: 0.7, speed: 800, damage: 36 }, dizzy: 3, bump: 0.45,
    tusk: { reach: 195, angle: 130, windup: 0.8, damage: 32 },
    rocks: { count: 6, radius: 62, apart: 170, time: 1.05, damage: 26 },
    callAt: [0.65, 0.3], guards: ['goblin', 'goblin', 'goblin', 'goblin', 'archer', 'archer'] },
  // 보스: 쌍둥이 투사. 형은 방패로 막으며(쉴 때는 내린다) 베거나 밀치고, 동생은 거리를 두고 도끼를 던지거나 뛰어든다. 하나가 쓰러지면 남은 쪽이 분노한다
  twinShield: { name: '쌍둥이 투사', health: 180, tall: 100, healthPerPoint: 10, strength: 16, speed: 5.4, radius: 36, chase: 1, near: 160, rest: 1.7, fury: 1.2,
    sweep: { reach: 190, angle: 120, windup: 0.85, again: 0.55, damage: 32 },
    rush: { windup: 0.85, length: 380, speed: 700, damage: 30, rest: 1.7 } },
  twinAxe: { name: '쌍둥이 투사', health: 170, tall: 100, healthPerPoint: 10, strength: 15, speed: 5.6, radius: 36, keep: [210, 330], chase: 1.5, rest: 1.2, fury: 1.2, draw: 0.75,
    axes: { count: 3, rage: 5, spread: 0.3, speed: 330, size: 15, damage: 24 },
    leap: { windup: 0.7, air: 0.95, radius: 118, damage: 32 } },
  // 보스: 오크 대족장. 가까우면 베고, 멀면 되돌아오는 도끼와 땅 가르기를 번갈아 쓴다. 체력이 rageBelow 아래면 분노해 쉬는 시간이 줄고 더 많이 쓴다
  chief: { name: '오크 대족장', health: 370, healthPerPoint: 10, strength: 19, speed: 5.8, radius: 44, chase: 1.1, near: 190, rest: 1.35, rageBelow: 0.5, hurry: 0.65,
    sweep: { reach: 230, angle: 130, windup: 0.85, again: 0.6, damage: 38 },
    axe: { windup: 0.8, far: 470, half: 26, speed: 430, back: 380, size: 24, damage: 32, fan: 0.5 },
    split: { windup: 0.75, count: 9, apart: 80, every: 0.08, radius: 56, time: 0.7, damage: 34, spread: 0.55 },
    callAt: [0.5, 0.25], guards: 4 },
});

/* ---------- 몬스터 그림 ---------- */
const ORC_INK = { l: '#a3b8a4', g: '#7c9789', d: '#5a746d', e: '#33474a', K: '#17131c', c: '#ffb52e', w: '#f6ecd2', W: '#c9b894', h: '#2e2631', r: '#c8374a', R: '#8f2438', f: '#92755a', F: '#6a5342',
  b: '#7a4c30', B: '#583523', k: '#3a2822', y: '#e8b23e', Y: '#b07a28', m: '#c3cedb', M: '#8593a8', n: '#566076', t: '#8a6240', T: '#64442e', u: '#8b8d9c', U: '#5f6072', s: '#e2cda2', S: '#bda277' };
const inset = (x, s) => '.'.repeat(x) + s, blank = n => Array(n).fill('');
const ORC_BODY = [ // 광전사와 쌍둥이의 몸통. p는 얼굴과 가슴의 물감
  '..l..leeegggeeed..d', '..ll.lgcKgggKcgd.dd', '...lllgcKgggKcgddd', '.....pppgdddgpppd', '.....lwgggggggwd', '.....gwKKKKKKKwd', '.....ggKwKKKwKgd', '......ggggggggd',
  '..llllgggggggggdddd', '.lllllgggggggggddddd', '.llllppggggggppddddd', '.lll.ggppgggppdd.ddd', '.mmm.ggggpppgddd.MMM', '.mmm.ggggggggddd.MMM', '.lgg.bbbbyyybBBB.gdd', '.lgg.bbbbyyybBBB.gdd', '.....bbbb...BBBB', '.....lgg.....gdd', '....lggg.....gddd'];
const ORCS = {
  orc: { mid: 9, legs: 19, hand: [18, 16], lift: 3, turn: true, body: [
    '........hhh', '........hhhh', '......lghhhgg', '.....llghhggggd', '....llggggggggd', '.l..leeegggeeed..d', '.ll.lgcKgggKcgd.dd', '..lllgcKgggKcgddd', '....lgggdddgggd', '....lwgggggggwd', '...lgwKKKKKKKwdd', '...gggKwKKKwKgdd', '....ggggggggddd',
    '..ffffffffFFFFFF', '.lffffbbbbbFFFFdd', '.llg.bbbbbbBBB.gdd', '.llg.bbbbbbBBB.gdd', '.gg..yyyyyyYYY', '.....bbbbbbBBB', '.....lgg...gdd', '....lggg...gddd'],
    tool: [...blank(4), inset(18, 'mm'), inset(17, 'mmmt'), inset(16, 'mmMMt'), inset(16, 'mMMMt'), inset(17, 'MMMt'), inset(18, 'MMt'), ...Array(5).fill(inset(20, 't')), inset(17, 'gdddT'), inset(18, 'dddT'), inset(20, 'T'), inset(20, 'T')] },
  // 광전사: 붉은 볏머리와 양날 도끼
  berserk: { double: true, ink: { p: '#d23a4c' }, mid: 10, legs: 21, hand: [20, 18], lift: 3, turn: true, body: ['.........rrr', '........rrrrR', '........rrrrR', '......llrrrRgd', '.....llgrrrRggd', ...ORC_BODY.slice(0, 14), '.lgg.bbbbyyybBBB.gddd', '.lgg.bbbbyyybBBB.gddd', ...ORC_BODY.slice(16)],
    tool: [...blank(4), inset(21, 't'), inset(17, 'mm..t..MM'), inset(17, 'mmmmtMMMM'), inset(17, 'mmmmtMMMM'), inset(17, 'mmmmtMMMM'), inset(17, 'mm..t..MM'), ...Array(8).fill(inset(21, 't')), inset(20, 'ddd'), inset(20, 'ddd'), inset(21, 'T'), inset(21, 'T')] },
  // 북잡이: 짐승 해골을 쓰고 큰 북을 멘다
  drummer: { double: true, mid: 10, legs: 22, hand: [18, 14], lift: 2, turn: false, body: [
    '....r...........r', '....rr...www...rR', '....yrrwwwwwwwrRy', '.....wwwwwwwwwWW', '.....wKKKwwwKKKW', '.....wKKKwwwKKKW', '.....wwwwwKwwwWW', '.....wwKwwwwwKWW', '..l..eweweweweed..d', '..ll.gcKgggggKcd.dd', '...lllgggdddgggddd', '.....lwgggggggwd', '.....gwKKKKKKKwd',
    '..lllffffffffFFFddd', '.lllfffffffffFFFFddd', '.lll..sssssssss..ddd', '.lllsssssssssssSS.dd', '.gg.yssssssssssSY.dd', '....yyyyyyyyyyyYY', '....rryrrryrrrYRR', '....ryryryryrYRYR', '....yrrryrrryRRRY', '....yyyyyyyyyyyYY', '......rrrrrrrRR', '.....lgg.....gdd', '....lggg.....gddd'],
    tool: [...blank(9), '.ss................ss', 'sssS..............sssS', '.st................tS', '..t...............t', '..t...............t', '.gg...............dd', '.gg...............dd'] },
  // 멧돼지 기수
  boar: { double: true, ink: { p: '#9a6a50', P: '#744c3e', q: '#50342f', x: '#e39a8c', X: '#c2766c' }, mid: 14, legs: 26, hand: [21, 11], lift: 2, turn: true, body: [
    inset(13, 'hh'), inset(12, 'hhhh'), inset(10, 'llghhhggd'), inset(8, 'l.leegggeed.d'), inset(8, 'lllcKgggKcddd'), inset(10, 'rrgdddgrr'), inset(10, 'lwgggggwd'), inset(10, 'gwKKKKKwd'), inset(11, 'gggggdd'),
    inset(7, 'mmmfffffffFFMMM'), inset(7, 'mmmfffffffFFMMM'), inset(7, 'lll.bbbbyBB.ddd'), inset(7, 'lgg.bbbyBBB.ddd'),
    inset(4, 'pp..qqqqqqqqqqqqq..PP'), inset(4, 'pppqqqqqqqqqqqqqqqPPP'), inset(4, '.pxpppqqqqqqqqqPPPXP.'), inset(4, '.ppppppppqqqqPPPPPPP'), inset(4, 'pppqqqpppppppPPqqqPPP'), inset(4, 'ppppcKppppppPPPKcPPPP'), inset(4, 'ppppcKpppppPPPPKcPPPP'), inset(4, 'wpppppxxxxxxxXPPPPPPw'), inset(4, 'wwpppxxxxxxxxxXPPPPww'), inset(4, 'wwpppxxKKxxxKKXPPPPww'), inset(4, '.wwppxxKKxxxKKXPPPww.'), inset(4, '..wwpxxxxxxxxXXPPww..'), inset(4, '...ppKKKKKKKKKKKPP...'),
    inset(4, '..pppppppppPPPPPPPP..'), inset(4, '..ppppp.......PPPPP..'), inset(4, '..ppppp.......PPPPP..'), inset(4, '..kkkkk.......kkkkk..')],
    tool: [inset(23, 'm'), inset(22, 'mmM'), inset(22, 'mmM'), inset(22, 'mMM'), inset(23, 't'), inset(23, 'trrr'), inset(23, 'trrrr'), inset(23, 'trrR'), inset(23, 'tRR'), inset(23, 't'), inset(23, 't'), inset(22, 'dd'), inset(22, 'ddd'), ...Array(5).fill(inset(23, 'T'))] },
  // 쌍둥이 투사: 방패를 든 형과 도끼를 던지는 동생
  twinShield: { double: true, ink: { p: '#4f8fd0', b: '#3f5f8c', B: '#2c4468' }, mid: 10, legs: 21, hand: [20, 18], lift: 3, turn: true, body: ['.........nnn', '.......mmmMMM', '......mmmmMMMM', '.....mmmmmMMMMM', '.....mmmmmMMMMM', ...ORC_BODY.slice(0, 10).map((r, i) => i === 0 ? '..l..mmmmmMMMMM..d' : i < 3 ? r.slice(0, 9) + 'mMM' + r.slice(12) : r), '.llllppgggggppddddd', ...ORC_BODY.slice(11)],
    tool: [...blank(9), inset(21, 'm'), inset(20, 'mM'), inset(20, 'mM'), inset(20, 'mM'), 'ttttttttt'.padStart(9).padEnd(20, '.') + 'mM', 'tyttttttyT'.padEnd(20, '.') + 'mM', 'ttttmmtttT'.padEnd(20, '.') + 'mM', 'tttmmmMttT'.padEnd(19, '.') + 'yyyy', 'tttmmMMttT'.padEnd(19, '.') + 'ddd', 'tttmMMMttT'.padEnd(20, '.') + 'T', 'ttttMMtttT', 'tyttttttyT', '.ttttttTT', '..tttTTT'] },
  twinAxe: { double: true, ink: { p: '#f08a30', b: '#94502a', B: '#6a3720' }, mid: 10, legs: 21, hand: [20, 18], lift: 3, turn: false, body: ['.........hhh', '........hhhhh', '.........yyy', '......llggggdd', '.....llggggggdd', ...ORC_BODY.slice(0, 9), '.lllbbgggggggggddddd', '.lllgbbbggggppdddddd', '.lll.gybbygppgdd.ddd', '.mmm.ggggbbygddd.MMM', '.mmm.ggggggbbddd.MMM', ...ORC_BODY.slice(14)],
    tool: [...blank(10), '................mm.m', '...............mmmtMM'.replace('...............', '.................'), 'mm.t.............mmmtMM', 'mmmtM............mMMtMM', 'mmMtM..............Mt', 'mMMtM...............t', '...t................t', '...t................t', '..gg...............ddd', '..ggg..............ddd', '...T................T', '...T................T'].map((r, i) => i === 10 ? '' : r) },
  // 오크 대족장: 늑대 가죽을 쓰고 큰 도끼를 든다
  chief: { double: true, ink: { l: '#8fa78f', g: '#6a8678', d: '#4b645e' , c: '#ff5a3c' }, mid: 15, legs: 28, hand: [28, 22], lift: 4, turn: true, body: [
    inset(8, 'uu...........UU'), inset(8, 'uuu.uuuuuuU.UUU'), inset(8, 'uxuuuuuuuuUUUxU').replace(/x/g, 'F'), inset(8, 'uuuKyuuuuUyKUUU'), inset(8, 'uuuuuuuKKuuUUUU').replace('KKu', 'uuu'), inset(8, 'uuuuuuKKKuuUUUU'), inset(8, 'uwuwuwuwuwuwuwU'),
    inset(8, 'uleeeegggeeeedU'), inset(5, 'l..ulgccKgggKccgdU..d'), inset(5, 'll.ulgccKgggKccgdU.dd'), inset(6, 'lllrrrggdddggrrrddd').slice(0, 24) , inset(8, 'lwwgggggggggwwd'), inset(8, 'gwwKKKKKKKKKwwd'), inset(8, 'gyyKwKKKKKwKyyd'), inset(9, 'gggggggggdddd'),
    inset(3, 'w.uuuuuuuuuuuuUUUUUUUUU.w'), inset(3, 'wuuuuuuuuuuuuuUUUUUUUUUUw'), inset(2, 'uuuuuuuuuuuuuuuUUUUUUUUUUUU'), inset(2, 'rlllluuluugggggUUgUUdddddR'), inset(2, 'rllll.lggggrgggggddd.ddddR'), inset(2, 'rllll.lgggrrrggggddd.ddddR'), inset(2, 'ryyyy.lggggrgggggddd.YYYYR'), inset(2, 'ryyyy.gggggggggggddd.YYYYR'), inset(2, 'rlggg.yyyyywwwyyyYYY.gdddR'), inset(2, 'rlggg.bbbbbwKwKwbBBB.gdddR').replace('wKwKw', 'KwKwb'), inset(2, 'rrrr..bbbbbwwwbbbBBB..RRRR'), inset(2, 'rrrr..bbbbrrrrrbbBBB..RRRR'), inset(2, 'rrrr..bbbbrrrrRbbBBB..RRRR'), inset(2, 'rrr...lggg.rRR..gddd...RRR'), inset(2, 'rr....ffff......FFFF....RR'), inset(7, 'kkkkk......kkkkk')],
    tool: [...blank(5), inset(26, 'm.tT'), inset(25, 'mmmtT.MM'), inset(24, 'mmmMtTMMM'), inset(24, 'mmMMtTMMM'), inset(24, 'mMMMtTMMM'), inset(24, 'mMMMtTMMM'), inset(24, 'mMMMtTMMM'), inset(25, 'MMMtT.MM'), inset(26, 'M.tT'), ...Array(8).fill(inset(28, 'tT')), inset(26, 'gdddd'), inset(26, 'gdddd'), ...Array(5).fill(inset(28, 'tT')), inset(28, 'yY')] },
};
for (const key in ORCS) {
  const b = ORCS[key], ink = { ...BEAST_INK, ...ORC_INK, ...b.ink };
  BEASTS[key] = b.double ? { ...b, ink, mid: b.mid * 2, legs: b.legs * 2, lift: b.lift * 2, hand: b.hand.map(v => v * 2), body: doubled(b.body), tool: doubled(b.tool) } : { ...b, ink };
}

// 던지는 도끼
Object.assign(EFFECTS, {
  axe: { ink: { m: '#e6edf5', M: '#93a3b8', t: '#a06a3c', T: '#6a4328', r: '#ff5a4a' }, art: ['...mm.....', '..mmmt....', '.mmmMtt...', 'mmmMM.tt..', 'mMMM...tt.', '.rM.....TT', '..r......T'] },
  axeBig: { ink: { m: '#f0f4fa', M: '#93a3b8', n: '#5c6a80', t: '#a06a3c', T: '#6a4328', r: '#ff5a4a' }, art: ['.....rrrr.......', '...rrmmmmr......', '..rmmmmmMMr.....', '.rmmmmmMMttr....', '.rmmmmMMttMMr...', 'rmmmmMMttMMMMr..', 'rmmmMMttMMMMMr..', 'rmmMMttMMMMMnr..', 'rmMMtt.MMMMnnr..', '.rMttMMMMMnnr...', '..rr.MMMMnnrTT..', '.....rMnnnr.TTT.', '......rrrr...TTT', '..............TT'] },
});

/* ---------- 배경 ---------- */
FORESTS.orc1 = { seed: 127, ground: ['#3a3526', '#443d2a', '#4f4630', '#5b5038'], path: ['#5a4330', '#6d5239', '#806244'], pebble: '#9a7a58', tuft: ['#7c7440', '#90854a', '#686236'], bloom: ['#d8684a', '#e8dcc0', '#c9a040'],
  leaf: ['#4a3626', '#664a32', '#86633f', '#a68052', '#c8a26c'], leaf2: ['#5c2230', '#7c2c3a', '#a03a44', '#c04e50', '#d87060'], edge: ['stake', 'dead1', 'stake', 'dead3'], props: [['bones', 5], ['tent', 16], ['skullpole', 4], ['crate', 8], ['bones', 5], ['fire', 7]] };
FORESTS.orc2 = { ...FORESTS.orc1, seed: 131, ground: ['#4a3a2c', '#554332', '#604c38', '#6c5740'], path: ['#6f543a', '#806345', '#917350'], pebble: '#ad8c64', tuft: ['#857044', '#97804c', '#70603a'], edge: ['stake', 'stake', 'stake', 'banner'],
  props: [['target', 7], ['wardrum', 9], ['crate', 8], ['banner', 5], ['bones', 5], ['fire', 7]] };
FORESTS.orc3 = { ...FORESTS.orc1, seed: 139, ground: ['#2c2226', '#36292c', '#403133', '#4b3a3a'], path: ['#51312c', '#653c33', '#7a493b'], pebble: '#99604a', tuft: ['#6a4238', '#7d4c3e', '#573730'], bloom: ['#ff8a3c', '#ffb84a', '#e0523c'], leaf: ['#33262a', '#4a363a', '#664a4a', '#84625c', '#a68272'], leaf2: ['#4c1626', '#6e1e30', '#96283a', '#ba3c44', '#dc6052'],
  edge: ['stake', 'banner', 'stake', 'stake'], props: [['fire', 7], ['skullpole', 4], ['tent', 16], ['wardrum', 9], ['banner', 5], ['skull', 4]] };
Object.assign(PIECES, {
  stake: ['...e........d........e...', '..eed......ddc......eed..', '..edc......dcb......edc..', '.eeddc....dddcb....eeddc.', ...Array(12).fill('.edddcb..eddccb..eddccb..'), 'vvVvvVVvvVvvVVvVvvVVvvVV.', '.edddcb..eddccb..eddccb..', ...Array(8).fill('.edddcb..eddccb..eddccb..'), '.ddccbb..ddccbb..ddccbb..', '.cbbbaa..cbbbaa..cbbbaa..'],
  tent: ['...............gi.....ih', '................gi...ih', '.................giih', '................eDDc', '...............eeDDcc', '..............eeeDDccc', '.............eeedDDcccb', '............eeeddDDcccbb', '...........eeedddDDccccbb', '..........eeeddddDDcccccbb', '.........eeeddddxxxccccccbb', '........EEEDDDDDxxxDDDCCCCCC', '.......eeedddddxxxxxccccccbbb', '......eeeddddddxxxxxcccccccbbb', '.....eeedddddddxxxxxxcccccccbbb', '....eeeddddddddxxxxxxccccccccbbb', '...eeeddddddddxxxxxxxxccccccccbbb', '..eeedddddddddxxxxxxxxcccccccccbbb', '.eeddddddddddxxxxxxxxxxccccccccccbb', '.bbbbbbbbbbbbxxxxxxxxxxbaaaaaaaaaaa'],
  banner: ['....v', '...vvV', '....i', '.jjjjjjjjjh', '..DEEDDDCC', '..DEEDDDCC', '..DEvvvVCC', '..DExvxVCC', '..DEvvvVCC', '..DEDvVDCC', '..DEDDDDCC', '..DDDDDDCC', '..DD.DD.CC', '..D..i..C', '....ih', '....ih', '....ih', '....ih', '....ih', '...gghg'],
  skullpole: ['.vvvv.', 'vvvvvV', 'vxvvxV', 'vvvvVV', '.vxvV.', '..ih..', '.DihC.', 'DDihCC', '..ih..', '..ih..', '..ih..', '..ih..', '.gghg.'],
  crate: ['.jjjjjjjjjji', 'jiiiiiiiiiih', 'jihhhhhhhhih', 'jihiihhhihhh', 'jihhiihihhhh', 'jihhhiihhhhh', 'jihhihiihhhh', 'jihihhhiihhh', 'jiiiiiiiiiih', 'ghggggggggfg'],
  fire: ['......y', '.....yy', '.....yzy...', '...Y.yzyy', '...yyzzyY', '..YyzzzyyY', '..YyzwwzyY', '...yzwwzy', '..hiYzzYih', '.iihgggghii', 'onmhiiihgnml', 'nmllkkkklllm'],
  target: ['....vvvvv', '..vvEEEEEvv', '.vEEvvvvvEEV', '.vEvvEEEvvEV', 'vEEvEEyEEvEEV', '.vEvvEEEvvEV', '.vEEvvvvvEEV', '..vvEEEEEVV', '....VVVVV', '...ih...ih', '..ih.....ih', '.ih.......ih'],
  wardrum: ['...VvvvvvvvvV...', '.VvvvvvvvvvvvvV.', 'YvvvvvvvvvvvvvVY', 'YyyvvvvvvvvvvyyY', 'DDyyyyyyyyyyyyCC', 'DEyDDDyDDDyDDyCB', 'DyEDyDDyDyDDyDyB', 'yEDDDyDDyDDDyCCy', 'yyyyyyyyyyyyyYYY', '.DDDDDDDDDCCCCB.', '..gg........gg..'],
});

RISING.push('orc');
const ORC_DUST = { orc: 0x7c9789, berserk: 0xc8374a, drummer: 0xe8b23e, boar: 0x9a6a50, twinShield: 0x7c9789, twinAxe: 0x7c9789, chief: 0x7c9789 };

/* ---------- 규칙 ---------- */
const ORC_FOES = {
  // 오크 광전사: 쫓기 → 도끼 들기(원 표시) → 내려찍기 → 쉬기. 분노하면 빨라지고 두 번 이어서 찍는다
  berserkAct(g) {
    const { smash, rage, rageBelow } = CONFIG.berserk, { d, a } = this.toPlayer(g);
    if (!g.angry && g.hp < g.maxHp * rageBelow) { g.angry = true; g.speed = rage.speed; this.burst(g.x, g.y - 30, 0xff5a3c, 20); sound('roar'); }
    if (g.state === 'windup') {
      g.mark.k = 1 - g.t / g.windTime;
      if (g.t > 0) return;
      this.slam(g.mark, smash.damage);
      g.mark = null;
      if (--g.chops > 0) this.chop(g, a, rage.windup); else this.rest(g, smash.rest);
    } else if (g.t > 0) return;
    else if (g.state === 'rest') { g.state = 'chase'; g.t = .7; }
    else if (d < smash.near) { g.chops = g.angry ? 2 : 1; this.chop(g, a, g.angry ? rage.windup : smash.windup); }
  },
  chop(g, a, time) {
    const { from, radius } = CONFIG.berserk.smash;
    g.state = 'windup'; g.t = g.windTime = time;
    g.mark = { x: g.x + Math.cos(a) * from, y: g.y + Math.sin(a) * from, r: radius, k: 0 };
  },

  // 오크 북잡이: 거리를 두고 북을 쳐 주위를 빠르게 한다. 북을 치는 동안에는 언제나 효과가 있다
  drummerAct(g) {
    const { aura, wave } = CONFIG.drummer, { d, a } = this.toPlayer(g);
    for (const o of this.goblins) if (o !== g && !BOSSES.includes(o.type) && Math.hypot(o.x - g.x, o.y - g.y) < aura + o.r) o.hyped = this.time_ + .15;
    if (g.t > 0) return;
    if (g.state === 'rest') { g.state = 'chase'; g.t = wave.rest * rand(.85, 1.15); }
    else if (g.state === 'charge') {
      sound('drum'); this.shake = Math.max(this.shake, 6);
      for (let i = 1; i <= wave.count; i++) { const far = g.r + i * wave.apart; this.later(g.x + Math.cos(a) * far, g.y + Math.sin(a) * far, wave.radius, i * wave.every, wave.time, wave.damage); }
      this.rest(g, .7);
    } else if (d < wave.sight) { g.state = 'charge'; g.t = g.chargeTime = wave.windup; }
  },
  hype(g) { return g.hyped > this.time_ ? CONFIG.drummer.boost : 1; },

  // 멧돼지 기수
  boarAct(g, dt) {
    const { boar: c, arena } = CONFIG, { d, a } = this.toPlayer(g), p = this.player, rage = g.hp < g.maxHp * c.rageBelow;
    if (g.state === 'landed') { this.rest(g, 1); g.calls = 0; }
    if (g.state === 'aim') {
      g.line.k = 1 - g.t / g.aimTime;
      if (g.t <= 0) { g.state = 'rush'; g.t = g.line.length / c.rush.speed; sound('charge'); }
      return;
    }
    if (g.state === 'rush') {
      g.x = clamp(g.x + Math.cos(g.line.a) * c.rush.speed * dt, g.r, arena.width - g.r);
      g.y = clamp(g.y + Math.sin(g.line.a) * c.rush.speed * dt, g.r, arena.height - g.r);
      if (this.bits.length < 180) this.burst(g.x, g.y + g.r * .7, 0x9a7a58, 1);
      if (g.t > 0) return;
      g.line = null; // 벽에 박았다
      sound('slam'); this.shake = 13; this.burst(g.x, g.y - 20, 0xc9b6a8, 26);
      if (rage) for (let i = 0; i < c.rocks.count; i++) { const b = rand(0, TAU), far = i ? rand(.5, 1.2) * c.rocks.apart : 0; this.later(p.x + Math.cos(b) * far, p.y + Math.sin(b) * far, c.rocks.radius, .25 + i * .1, c.rocks.time, c.rocks.damage); }
      if (--g.rushes > 0) return this.rest(g, c.bump);
      this.rest(g, c.dizzy); g.dizzy = c.dizzy;
      return;
    }
    g.dizzy = Math.max(0, (g.dizzy || 0) - dt);
    if (g.state === 'windup') { if (this.swung(g, c.tusk.damage)) this.rest(g, c.rest); return; }
    if (g.t > 0) return;
    if (g.hp < g.maxHp * c.callAt[g.calls]) {
      g.calls++;
      this.guardsAround(g, c.guards);
      this.say('멧돼지 기수가 고블린을 불렀다!'); sound('roar');
    }
    if (g.rushes > 0) this.aimWall(g, a, c.rush.again);
    else if (g.state === 'rest') { g.state = 'chase'; g.t = c.chase; }
    else if (d < c.near && !(g.odd = !g.odd)) this.wind(g, a, c.tusk, c.tusk.windup);
    else { g.rushes = rage ? 2 : 1; this.aimWall(g, a, c.rush.windup); }
  },
  // 그 방향의 벽까지 길을 보여 준다
  aimWall(g, a, time) {
    const { arena } = CONFIG, cx = Math.cos(a), cy = Math.sin(a), room = (at, dir, size) => Math.abs(dir) < 1e-6 ? Infinity : ((dir > 0 ? size - g.r : g.r) - at) / dir;
    g.state = 'aim'; g.t = g.aimTime = time;
    g.line = { x: g.x, y: g.y, a, length: Math.max(240, Math.min(room(g.x, cx, arena.width), room(g.y, cy, arena.height))), half: g.r, k: 0 };
  },
  guardsAround(g, types) {
    const { arena } = CONFIG;
    types.forEach((type, i) => { const b = TAU * i / types.length; this.addSmall(type, clamp(g.x + Math.cos(b) * 105, 20, arena.width - 20), clamp(g.y + Math.sin(b) * 105, 20, arena.height - 20)).stun = .7; });
  },

  // 쌍둥이 투사: 형이 내려앉으면 캐릭터의 반대쪽에 동생이 떨어진다. 하나가 쓰러지면 남은 쪽이 분노한다
  callTwin(g) {
    const { arena, twinAxe: c, lord } = CONFIG, p = this.player, side = g.x > p.x ? -1 : 1;
    const x = clamp(p.x + 260 * side, 80, arena.width - 80), y = clamp(p.y - 40, 80, arena.height - 80), o = this.addElite('twinAxe', x, y, c.health);
    this.bossMax += o.maxHp;
    g.pair = o; o.pair = g;
    this.startJump(o, x, y, 1.1, { drop: true, r: lord.landRadius, damage: lord.landDamage });
  },
  enraged(g) {
    if (!g.fury && g.pair && g.pair.hp <= 0) {
      g.fury = true; g.covered = false; g.speed = CONFIG[g.type].speed * CONFIG[g.type].fury;
      this.say('남은 투사가 분노했다!'); sound('roar'); this.shake = 10; this.burst(g.x, g.y - 30, 0xff5a3c, 30);
    }
    return !!g.fury;
  },
  twinShieldAct(g, dt) {
    const { twinShield: c } = CONFIG, { d, a } = this.toPlayer(g);
    if (g.state === 'landed') { this.rest(g, 1.2); if (!g.pair) this.callTwin(g); }
    const rage = this.enraged(g);
    g.covered = !rage && g.state !== 'rest'; // 분노하면 방패로 막지 않는다
    if (g.state === 'aim' || g.state === 'rush') { if (this.rushing(g, dt) && rage) g.t = c.rest * .6; return; }
    if (g.state === 'windup') {
      if (!this.swung(g, c.sweep.damage)) return;
      if (--g.sweeps > 0) this.wind(g, a, c.sweep, c.sweep.again); else this.rest(g, c.rest * (rage ? .7 : 1));
    } else if (g.t > 0) return;
    else if (g.state === 'rest') { g.state = 'chase'; g.t = c.chase * (rage ? .6 : 1); }
    else if (d < c.near) { g.sweeps = rage ? 2 : 1; this.wind(g, a, c.sweep, c.sweep.windup); }
    else this.aimRush(g);
  },
  twinAxeAct(g) {
    const { twinAxe: c } = CONFIG, rage = this.enraged(g);
    if (g.state === 'landed') this.rest(g, --g.jumps > 0 ? .2 : c.rest);
    if (g.t > 0) return;
    if (g.state === 'aim') {
      const { axes } = c, n = rage ? axes.rage : axes.count;
      for (let i = 0; i < n; i++) this.spinAxe(g, g.a + (i - (n - 1) / 2) * axes.spread, axes.speed, axes.size, axes.damage);
      this.rest(g, c.rest * (rage ? .7 : 1));
    } else if (g.state === 'charge') this.startJump(g, ...this.aimNear(g, 40), c.leap.air, { r: c.leap.radius, damage: c.leap.damage });
    else if (g.jumps > 0) { g.state = 'charge'; g.t = g.chargeTime = c.leap.windup * .7; }
    else if (g.state === 'rest') { g.state = 'chase'; g.t = c.chase * (rage ? .6 : 1); }
    else if (g.odd = !g.odd) { g.state = 'aim'; g.t = c.draw; g.a = this.toPlayer(g).a; }
    else { g.jumps = rage ? 2 : 1; g.state = 'charge'; g.t = g.chargeTime = c.leap.windup; }
  },

  // 도끼: 돌면서 날아간다. back이 있으면 far만큼 간 뒤 던진 몬스터에게 돌아온다. moveShots가 매 프레임 steer를 부른다
  spinAxe(g, a, speed, size, damage, back) {
    this.fire(g, back ? 'axeBig' : 'axe', a, speed, size, damage);
    const s = this.shots.at(-1), { arena } = CONFIG;
    s.steer = dt => {
      s.o.rotation += dt * 16;
      if (!back) return;
      if (!s.home) {
        const nx = s.x + Math.cos(s.a) * s.speed * dt, ny = s.y + Math.sin(s.a) * s.speed * dt;
        if ((back.far -= s.speed * dt) <= 0 || nx < 12 || ny < 12 || nx > arena.width - 12 || ny > arena.height - 12) { s.home = true; s.speed = back.speed; }
      }
      if (s.home) { s.a = Math.atan2(g.y - s.y, g.x - s.x); if (Math.hypot(g.x - s.x, g.y - s.y) < g.r || g.hp <= 0) s.life = 0; }
    };
    return s;
  },

  // 오크 대족장
  chiefAct(g) {
    const { chief: c } = CONFIG, { d, a } = this.toPlayer(g), rage = g.hp < g.maxHp * c.rageBelow, soon = rage ? c.hurry : 1;
    if (g.state === 'landed') { this.rest(g, 1); g.calls = 0; }
    if (g.hp < g.maxHp * c.callAt[g.calls]) {
      this.guardsAround(g, Array(c.guards).fill('orc'));
      this.say(g.calls++ ? '대족장이 오크를 더 불렀다!' : '대족장이 분노해 오크를 불렀다!'); sound('roar'); this.shake = 11;
      this.burst(g.x, g.y - 40, 0xff5a3c, 36);
    }
    if (g.state === 'windup') {
      if (!this.swung(g, c.sweep.damage)) return;
      if (--g.sweeps > 0) this.wind(g, a, c.sweep, c.sweep.again); else this.rest(g, c.rest * soon);
      return;
    }
    if (g.state === 'aim') { // 도끼 던지기
      g.line.k = 1 - g.t / c.axe.windup;
      if (g.t > 0) return;
      for (const off of rage ? [-c.axe.fan, 0, c.axe.fan] : [0]) this.spinAxe(g, g.line.a + off, c.axe.speed, c.axe.size, c.axe.damage, { far: c.axe.far, speed: c.axe.back });
      g.line = null;
      return this.rest(g, c.rest * soon + .6);
    }
    if (g.t > 0) return;
    if (g.state === 'rest') { g.state = 'chase'; g.t = c.chase * soon; }
    else if (g.state === 'charge') { // 땅 가르기
      const { split } = c;
      sound('slam'); this.shake = 11;
      for (const off of rage ? [-split.spread, 0, split.spread] : [0]) for (let i = 1; i <= split.count; i++) {
        const far = g.r + i * split.apart - 20, b = a + off, zig = (i % 2 ? 1 : -1) * 14;
        this.later(g.x + Math.cos(b) * far - Math.sin(b) * zig, g.y + Math.sin(b) * far + Math.cos(b) * zig, split.radius, i * split.every, split.time, split.damage);
      }
      this.rest(g, c.rest * soon);
    } else if (d < c.near && !(rage && (g.far = !g.far))) { g.sweeps = rage ? 2 : 1; this.wind(g, a, c.sweep, c.sweep.windup); }
    else if (g.odd = !g.odd) { g.state = 'aim'; g.t = c.axe.windup; g.line = { x: g.x, y: g.y, a, length: c.axe.far, half: c.axe.half, k: 0 }; }
    else { g.state = 'charge'; g.t = g.chargeTime = c.split.windup; }
  },

  // 북소리가 닿는 범위, 빨라진 몬스터, 기절한 멧돼지, 분노한 몬스터의 표시
  drawOrcs() {
    const t = this.time_, pen = this.ground, over = this.arc;
    for (const g of this.goblins) {
      if (g.type === 'drummer') {
        const { aura } = CONFIG.drummer, k = t * 1.1 % 1;
        pen.fillStyle(0xe8b23e, .05).fillCircle(g.x, g.y, aura).lineStyle(DOT, 0xe8b23e, .4).strokeCircle(g.x, g.y, aura).lineStyle(DOT * 1.6, 0xffd75a, .45 * (1 - k)).strokeCircle(g.x, g.y, aura * k);
      }
      if (g.hyped > t && !g.z) { const y = g.y - g.r * (g.big ? 3.2 : 2.4) - Math.abs(Math.sin(t * 9 + g.r)) * 4; for (const j of [0, 6]) over.fillStyle(0xffd75a, 1).fillRect(g.x - DOT / 2, y + j, DOT, DOT).fillRect(g.x - DOT * 1.5, y + j + DOT, DOT, DOT).fillRect(g.x + DOT / 2, y + j + DOT, DOT, DOT); }
      if (g.dizzy) for (let i = 0; i < 4; i++) { const b = t * 4 + TAU * i / 4, x = g.x + Math.cos(b) * 34, y = g.y - 118 + Math.sin(b) * 9; over.fillStyle(0xffd75a, 1).fillRect(x - DOT * 1.5, y - DOT / 2, DOT * 3, DOT).fillRect(x - DOT / 2, y - DOT * 1.5, DOT, DOT * 3); }
      if ((g.angry || g.fury || (g.type === 'chief' && g.hp < g.maxHp * CONFIG.chief.rageBelow)) && !g.z) pen.fillStyle(0xff4a3a, .16 + Math.sin(t * 9) * .06).fillEllipse(g.x, g.y + g.r * .8, g.r * 3.4, g.r * 1.5);
    }
  },
};
