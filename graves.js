// 늪 입구와 깊은 늪의 새 몬스터, 묘지 몬스터와 묘지 배경의 도트 그림. 글자 한 개가 픽셀 한 개
// double: 엘리트와 보스는 반 크기로 그린 뒤 두 배로 늘리고 모서리를 다듬는다. down: 쓰러져 뼈 무더기가 된 모습
const BONE = { w: '#efe6cf', W: '#c4b698', X: '#94866c', K: '#17131c', c: '#7df0e0', g: '#b7a58a', G: '#7f6a58', k: '#4a3a36', r: '#8a3a3a' };
const RAW = {
  undead: { ink: BONE, mid: 8, legs: 16, hand: [15, 14], lift: 3, turn: true, body: [
    '.....wwwwwww', '....wwwwwwwWW', '...wwwwwwwwWWW', '...wwwwwwwwWWW', '...wKKKwwKKKWW', '...wKcKwwKcKWW', '...wKKKwwKKKWW', '...wwwwKKwwWWW', '....wwwwwwwWW', '....wKwKwKwKW', '.....wwwwwWW',
    '.......wW', '...wwwwwwwWWW', '...w.KwKwKW.W', '...w.wwwwWW.WWW', '.....KwWWK', '.....ww.WW', '....www.WWW'],
  tool: ['', '', '', '', '', '', '...............g', '...............gG', '...............gG', '...............rG', '...............gG', '...............gG', '...............gr', '..............kkkk', '...............WW', '...............k'],
  down: ['.....wwwwww', '....wwwwwwWW', '....wKKwKKWW', '....wKKwKKWW', '.w..wwwKwwWW..w', 'wwwXwKwKwKWXwwWW', '.wwwwwXwwwwWWWW', 'XwwXwwwwXwwwXwWX'] },
  ghost: { ink: { g: '#d8eef6', G: '#a3c4dc', d: '#7d9fc4', K: '#1c2438' }, mid: 8, legs: 0, hand: [0, 0], lift: 0, turn: false, body: [
    '.....gggggg', '...gggggggggG', '..gggggggggggG', '..ggKKggggKKgG', '..ggKKggggKKgGG', '.gggKKggggKKggG', '.gggggggggggggG', '.ggggggKKgggggG', 'ggggggKKKKggggGG', 'ggggggKKKKgggGGG', 'G.ggggGKKggggGG.d', '..gggggggggggGG',
    '..ggggggggggGGd', '...ggggggggGGGd', '...ggg.gggGG.Gd', '....g...gG...d'], tool: [] },
  // 구울: 등이 굽고 팔이 길다
  ghoul: { double: true, ink: { g: '#a9b58c', G: '#7f8d6c', D: '#5b6a55', E: '#414e44', r: '#e8455a', K: '#17131c', w: '#f4ecd6', p: '#6b4a6e', P: '#4c3352' }, mid: 9, legs: 15, hand: [16, 12], lift: 2, turn: false, body: [
    '......ggggg', '....ggggggggG', '.g.gggggggggGG.G', '.ggGEEgggGEEGGGG', '..ggrrKggKrrGGG', '...grrKggKrrGG', '...gggggGggGGG', '...gKwKKwKKwGG', '...gKKKKKKKKGG', '....wgKwKKwGD', '..gggggggggGDDD', '.gggGgggggGGDDDD', '.gg.gGGGGGGDD.DD', '.gg.pppppppPP.DD', 'ggg.ppppppPPP.DDD', 'gg...gg...DD...DD', 'w.w..gg...DD..w.w', '....ggg...DDD'], tool: [] },
  // 해골 기사: 방패 뒤에 숨는다
  knight: { double: true, ink: { ...BONE, m: '#8d9ab4', M: '#5e6a86', n: '#434c66', c: '#ff6a5a', r: '#a8324a', R: '#7a2238', y: '#d8a83e', b: '#6a4632' }, mid: 9, legs: 17, hand: [16, 12], lift: 3, turn: true, body: [
    '......rrr', '.....rrrrRR', '....mmmmmmMR', '...mmmmmmmMMR', '...mmmmmmmmMM', '...mKKKmmKKKM', '...mKcKmmKcKM', '...wKKKwwKKKW', '....wwwKKwwW', '....wKwKwKwW', '...mmwwwwWWMM', 'mmmmmmmmmmMMMM', 'mrrrrmmmmMMM.MMM', 'mrrrrmmmmMMn.WWW', 'mryyRmyymMMn', 'mrryRMbbbyybb', 'mrrRRM.mmMMn', '.mrRM.mm..MM', '..MM..ww..WW', '.....mmm..MMM'],
  tool: ['................w', '................wq', '................wq', '................wq', '................wq', '................wq', '................wq', '................wq', '................wq', '................wq', '................wq', '..............yyyyy', '...............WWW', '................b', '................y'].map(r => r.replace(/w/g, 'm').replace(/q/g, 'n')) },
  // 늪 두꺼비: 연잎을 쓴 큰 두꺼비
  toad: { double: true, ink: { g: '#8fae4a', G: '#6a8a3e', D: '#4c6a36', d: '#c98a3e', b: '#f0e2a8', B: '#cdb878', y: '#ffd83c', K: '#17131c', r: '#e0566a', l: '#4fc08a', L: '#2f8f6c', q: '#f5b8d8', Q: '#e07ab0' }, mid: 14, legs: 20, hand: [0, 0], lift: 0, turn: false, body: [
    '...........q', '..........qQq.lll', '........lllqllllllL', '......llllllllllllLL', '.....ggggLLLLLLLLLGGG', '....gyyyyg.gggg.GyyyyG', '....gyKKyggggggGGyKKyG', '....gyKKyggggggGGyKKyG', '...ggggggggggggggggGGGG', '..gggdgggggKgKgggggdgGGG', '..gggggggggggggggggggGGG', '..KKggggggggggggggggGGKK', '..gKKKKKKKKKKKKKKKKKKKKG', '..ggKrrrrrrrrrrrrrrrrKGG', '..bbbKKKKKKKKKKKKKKKKBBB', '.gbbbbbbbbbbbbbbbbbbbBBGG', 'ggdbbbbbbbbbbbbbbbbbBBBGDG', 'gggbbbbbbbbbbbbbbbbbBBGGDD', 'gggGbbbbbbbbbbbbbbbBBGGGDD', '.gggGbbbbbbbbbbbbbBBGGGDD', '.gggGG............GGGGDD', 'ggggggg..........GGGGGGDD'], tool: [] },
  // 묘지기: 챙 넓은 모자와 긴 수염, 삽과 등불
  keeper: { double: true, ink: { h: '#54485e', H: '#3b3246', b: '#a8324a', K: '#17131c', y: '#ffd75a', w: '#d8d8e0', W: '#a4a6b8', c: '#6d5a4c', C: '#4d3e38', D: '#382d2c', s: '#b7a89a', S: '#8d7f78', k: '#2a2126', m: '#a9b6c8', M: '#74819a', f: '#fff3b8', o: '#e8902e', t: '#8a5a38', T: '#64402a' }, mid: 15, legs: 25, hand: [27, 19], lift: 4, turn: true, body: [
    '............hhhhhhH', '...........hhhhhhhHH', '...........hhhhhhhHH', '...........hhhhhhhHH', '...........bbbbbbbbb', '......hhhhhhhhhhhhhHHHHH', '.....hhhhhhhhhhhhhhHHHHHH', '........KKKKKKKKKKKKKK', '........KKyyKKKKKKyyKK', '........KKyyKKKKKKyyKK', '........sKKKKKKssKKKKS', '........wwwwwwwwwwwwWW', '.......wwwwwwwwwwwwWWWW', '......ccwwwwwwwwwwwWWWCC', '.....cccwwwwwwwwwwWWWcCCC', '.....ccccwwwwwwwwWWWccCCC', '....cccccwwwwwwwWWWcccCCCC', '....ccccccwwwwwWWWccccCCCC', '....ccc.cccwwwWWccccC.CCCCC', '...sss..ccccwWcccccCC..SSSS', '...sKs..cccccccccccCC..SSSS', '..KKKKK.DDDDDyyDDDDDD', '..KfffK.ccccccccccCCC', '..KfooK.cccccccccCCCC', '..KKKKK.ccccccccccCCC', '.........kkkk...kkkkk', '.........kkkk...kkkkk', '........kkkkk...kkkkkk'],
  tool: ['.........................mmmmm', '.........................mmmmM', '.........................mmmmM', '.........................mmmMM', '.........................mmmMM', '..........................mMM', '...........................t', ...Array(12).fill('...........................tT').slice(0, 11), '..........................SSSS', '..........................SSSS', ...Array(6).fill('...........................tT')] },
  // 통곡하는 망령
  banshee: { double: true, ink: { h: '#e8ecf8', H: '#aab4d4', f: '#c4d4e4', F: '#93a8c8', K: '#141626', g: '#6d8fc0', G: '#4a669c', D: '#344a7c', c: '#7df0e0', t: '#c9e0f4' }, mid: 12, legs: 0, hand: [0, 0], lift: 0, turn: false, body: [
    '.........hhhhhhh', '.......hhhhhhhhhhh', '......hhhhhhhhhhhhH', '.....hhhhhhhhhhhhhHH', '.....hhhfffffffhhhHH', '....hhhfffffffffhhhHH', '....hhffKKfffKKffhhHH', '....hhfKKKfffKKKfhhHH', '....hhfKcKfffKcKfhhHH', '....hhffKKfffKKffhhHH', '....hhffcffffffcFhhHH', '....hhhfcfKKKffcFhhHH', '....hhhfffKKKfffhhHHH', '...hhhhhffKKKfFhhhhHH', '...hhhhhhffKfFhhhhHHH', '..hhhhgggggggGGGhhhHH', '..hhfgggtttttGGGGfhHHH', '..hffgggggggggGGGffHHH', '.fff.ggggggggGGGGG.fff', '.ff..ggggggggGGGGG..ff', 'fff..gggggggGGGGGG..fff', 'f.f.ggggggggGGGGGGG.f.f', '....gggggggGGGGGGGG', '...ggggggggGGGGGGGDD', '...gg.ggggGGGGG.GGDD', '...g...ggG..GG...GD', '........g...G.....D'], tool: [] },
  // 해골 왕
  boneKing: { double: true, ink: { ...BONE, y: '#f7c948', Y: '#c98a2b', j: '#8f5d22', c: '#ff5a5a', r: '#7a2f8f', R: '#542068', u: '#54607e', U: '#3b4560', a: '#e23c50', m: '#c9d4e0', M: '#8793ac' }, mid: 12, legs: 26, hand: [22, 23], lift: 4, turn: true, body: [
    '....y....y....y....y', '....yy..yyy..yyy..yY', '....yyyyyayyyyayyyyY', '....yyyyyyyyyyyyyyYY', '....jjjjjjjjjjjjjjjj', '....wwwwwwwwwwwwwwWW', '....wwwwwwwwwwwwwwWW', '....wwKKKKwwwKKKKwWW', '....wKKKKKwwwKKKKKWW', '....wKKccKwwwKccKKWW', '....wwKKKKwwwKKKKwWW', '....wwwwwwwKwwwwwwWW', '.....wwwwwKKKwwwwWW', '......wKwKwKwKwKwW', '......wKwKwKwKwKwW', '.......wwwwwwwwwW', '...yyyuuuuwwwuuuUyyY', '..yyyyuuuuuwuuuUUyyYY', '..yYYyuwwwwwwwwWUyYYY', '..rww.uKKKwwKKKUU.wwR', '.rrww.uwwwwwwwwWU.wwRR', '.rrww.uKKKwwKKKUU.wwRR', '.rrww..yyyyayyyyY.wwRR', '.rrwww.uuuuyuuuUU.wwwR', '.rrrr..uuuuyuuuUU.RRRR', 'rrrrr..uuu...uuUU.RRRRR', 'rrrrr..www...wwWW.RRRRR', 'rrrr...www...wwWW..RRRR', '......yyyy...yyyYY'],
  tool: ['.....................mmm', '.....................mmM', ...Array(18).fill('.....................mmM'), '...................yyyyyyY', '...................jjyyyjj', '.....................wwW', '.....................wwW', '......................a'],
  down: ['....y....y....y....y', '....yy..yyy..yyy..yY', '....yyyyyayyyyayyyyY', '....jjjjjjjjjjjjjjjj', '....wwKKKKwwwKKKKwWW', '....wKKKKKwwwKKKKKWW', '....wwwwwwKKwwwwwwWW', '..w..wKwKwKwKwKwKW..W', '.wwwX.wKwKwKwKwKwXwwWW', 'rrwwwwuuwwXuuUwwwwwWRR', 'rrrwwXwwwuuwwwUUXwwwRRR'] },
};
// 두 배로 늘리며 계단 모서리를 다듬는다 (Scale2x)
function doubled(rows) {
  const at = (x, y) => rows[y]?.[x] || '.', w = Math.max(...rows.map(r => r.length)), out = [];
  for (let y = 0; y < rows.length; y++) {
    let a = '', b = '';
    for (let x = 0; x < w; x++) {
      const e = at(x, y), u = at(x, y - 1), d = at(x, y + 1), l = at(x - 1, y), r = at(x + 1, y), round = u !== d && l !== r && ![e, u, d, l, r].includes('K');
      a += (round && l === u ? l : e) + (round && u === r ? r : e);
      b += (round && l === d ? l : e) + (round && d === r ? r : e);
    }
    out.push(a, b);
  }
  return out;
}
for (const key in RAW) {
  const b = RAW[key], ink = { ...BEAST_INK, ...b.ink };
  BEASTS[key] = b.double ? { ...b, ink, mid: b.mid * 2, legs: b.legs * 2, lift: b.lift * 2, hand: b.hand.map(v => v * 2), body: doubled(b.body), tool: doubled(b.tool), down: b.down && doubled(b.down) } : { ...b, ink };
}
BEASTS.echo = { ...BEASTS.banshee }; // 망령의 환영

/* ---------- 늪 입구와 깊은 늪 ---------- */
FORESTS.swamp1 = { ...FORESTS.swamp, seed: 61, ground: ['#23392c', '#2a4433', '#335039', '#3e5c40'], path: ['#443a2a', '#534733', '#63563d'], pebble: '#83734e', tuft: ['#57864e', '#6a9a56', '#477245'], bloom: ['#f5e07a', '#f5b8d8', '#c8f0ff'],
  leaf: ['#17302a', '#1c3e32', '#275540', '#377050', '#508a60'], leaf2: ['#2a331e', '#374326', '#4c5e30', '#687c3e', '#869a50'], cap: ['#f0a850', '#b0682c'], water: ['#a4e4dc', '#62b0ac', '#428e92', '#33747e', '#285c68'] };
FORESTS.swamp3 = { ...FORESTS.swamp, seed: 71, ground: ['#191d30', '#1e2338', '#252b42', '#2e354e'], path: ['#2c2838', '#373144', '#433b50'], pebble: '#6a5c78', tuft: ['#3f5a78', '#4c6c8a', '#344a68'], bloom: ['#ff7ac0', '#7df0e0', '#b48ae0'],
  leaf: ['#121628', '#171d34', '#212b48', '#2f3e60', '#44587c'], leaf2: ['#241830', '#2f1f3e', '#442c56', '#5f3e74', '#7e5694'], cap: ['#ff7ac0', '#a83a7c'], water: ['#c48af0', '#8450b8', '#5f3892', '#472a72', '#341f58'] };

/* ---------- 묘지 ---------- */
// floor: 돌바닥. edge: 경기장을 둘러싸는 조각, props: 바닥에 흩어 놓는 조각 [이름, 그림자 크기]
const MIST = { a: '#4a5164', b: '#5c6478', c: '#737c90', d: '#8e98aa', e: '#aab4c2' }; // 비석의 돌 색
FORESTS.grave1 = { seed: 83, ground: ['#232833', '#29303b', '#313944', '#3b444c'], path: ['#3a3640', '#48424b', '#575058'], pebble: '#7a727a', tuft: ['#56705e', '#66806a', '#475e52'], bloom: ['#c9d4e8', '#a88ae0', '#e8e4f4'],
  leaf: Object.values(MIST), leaf2: ['#2b3a30', '#35473a', '#435a48', '#557058', '#6c886c'], cap: ['#b9a8e0', '#7d68b0'], edge: ['dead1', 'dead2', 'dead3', 'dead4'], props: [['tomb1', 8], ['tomb2', 8], ['cross', 6], ['tomb1', 8], ['tomb3', 9], ['bones', 5]], trunk: ['#262530', '#33323e', '#464552', '#5c5a66', '#74717c'] };
FORESTS.grave2 = { seed: 97, floor: 14, ground: ['#23232f', '#2a2b38', '#323443', '#3b3e4e'], seam: '#181822', path: null, tuft: ['#3f5a4c', '#4a6856', '#364e44'], bloom: ['#8fa8b8', '#8fa8b8', '#8fa8b8'],
  leaf: Object.values(MIST), leaf2: ['#3a3d50', '#464a60', '#575c74', '#6c728a', '#868ca2'], edge: ['pillar'], props: [['bones', 5], ['candle', 3], ['coffin', 12], ['bones', 5], ['skull', 4]], wallInk: ['#1c1c28', '#343648', '#454860', '#5a5f78', '#767c94'] };
FORESTS.grave3 = { seed: 109, floor: 18, ground: ['#2a2230', '#32283a', '#3b3044', '#463a50'], seam: '#1c1622', path: null, carpet: ['#5a1f36', '#742a44', '#c9973e'], tuft: ['#5a4a68', '#6a5878', '#4c3e58'], bloom: ['#d8a83e', '#d8a83e', '#d8a83e'],
  leaf: ['#5a4630', '#8a6a38', '#c4943e', '#e8bc54', '#ffe08a'], leaf2: ['#4a3a52', '#584662', '#6c5878', '#867090', '#a48cac'], edge: ['pillar'], props: [['candle', 3], ['urn', 5], ['bones', 5], ['gold', 5], ['skull', 4]] };
Object.assign(PIECES, {
  tomb1: ['...eedd....', '..edddcc...', '.edddddcc..', '.eddddddcb.', '.edbbbbdcb.', '.edddddccb.', '.edbbbddcb.', '.edddddccb.', '.eddddcccb.', '.edddddccb.', 'CcddddcccbD', 'BCCDCCDCCDB'],
  tomb2: ['.eeddddcc..', '.edddddccb.', '.eddbbddcb.', '.edbbbbdcb.', '.eddbbddcb.', '.eddbbddcb.', '.edddddccb.', '.edddaccb..', '.eddadccbb.', 'CedddaccbbD', 'BCCDCCDCCDB'],
  tomb3: ['.....eedd......', '...eedddcc.....', '..eddbbbdcc....', '..eddddddcb....', '..edbbbbdcb....', '..eddddddcb....', '..edddddccb....', '.eeedddddccbb..', '.eddddddcccbb..', 'eedddddddcccbb.', 'cbbbbbbbbbbbba.', 'BCCDCCDCCDCCDB.'],
  cross: ['...ee...', '...dc...', '...dc...', 'eedddccb', 'cccdcbbb', '...dc...', '...dc...', '...dc...', '...dcb..', 'C.edccbD', 'BCCDCDCB'],
  bones: ['.w.....ww', 'www..wwww', '.wwwww.w.', '...wwww..', '.www..www', '..w....w.'].map(r => r.replace(/w/g, 'v')),
  skull: ['.vvvv.', 'vvvvvV', 'vxvvxV', 'vvvvVV', '.vxvV.'],
  candle: ['..y..', '.yzy.', '..y..', '..v..', '.vvV.', '.vvV.', 'vvvVV'],
  coffin: ['....iiiiii......', '..iijjjjiihh....', '.iijjjyjjiihhh..', 'iijjjyyyjjiihhhg', 'iiijjjyjjjiihhhg', 'iiijjjyjjjiihhhg', 'iiiijjyjjiiihhgg', 'gggiijjjjiihhggg', '.gggggggggggggg.'],
  urn: ['..edd..', '...c...', '.eeddc.', 'eddddcb', 'eddddcb', '.dddcb.', '..dcb..', '.ccbbb.'],
  gold: ['.....y....', '...yyzy...', '..yzyyYy..', '.yyyYzyyy.', 'yzyyyyyYyy', 'YYyYYyYYYY'],
  pillar: ['EEEEEEEEEEDDDDDD', 'EDDDDDDDDDCCCCCB', 'DDDDDDDDDCCCCCCB', '.BBBBBBBBBBBBBB.', ...Array(22).fill('..EDDCDDDCCBCB..'), '.EEEEDDDDDCCCCB.', 'EEDDDDDDDCCCCCBB', 'DDDDDDDDCCCCCBBB', 'BBBBBBBBBBBAAAAA'],
});
// 잎이 없는 나무: 가지를 뻗어 만든다
for (let n = 1; n <= 4; n++) {
  const w = 44, h = 46, cells = Array.from({ length: h }, () => Array(w).fill('.'));
  let seed = n * 37; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 5; i++) r();
  const grow = (x, y, a, long, thick) => {
    for (let i = 0; i < long; i++) {
      x += Math.cos(a); y += Math.sin(a); a += (r() - .5) * .28;
      for (let k = 0; k < thick; k++) { const cx = Math.round(x + k - thick / 2), cy = Math.round(y); if (cells[cy]?.[cx]) cells[cy][cx] = 'jihgf'[Math.min(4, Math.floor(k * 4 / thick) + (thick < 3 ? 1 : 0))]; }
    }
    if (thick > 1) for (const s of [-1, 1]) grow(x, y, a + s * (.35 + r() * .5), long * (.6 + r() * .25), thick * .58);
  };
  grow(22, h, -Math.PI / 2, 15, 7);
  for (const s of [-1, 0, 1]) { cells[h - 1][19 + s * 5] = 'g'; cells[h - 1][20 + s * 5] = 'h'; cells[h - 1][24 + s * 4] = 'g'; }
  PIECES['dead' + n] = cells.map(row => row.join(''));
}

// 돌바닥: 네모난 돌을 어긋나게 깔고, 양탄자가 있으면 가운데로 십자로 지난다
function stoneFloor(dot, rnd, look, cloud, W, H) {
  const { floor: n, ground, seam, carpet } = look;
  dot(0, 0, seam, W, H);
  for (let j = 0; j * n < H; j++) for (let i = -1; i * n * 1.5 < W; i++) {
    const w = n * 1.5, x = Math.round(i * w + (j % 2) * w / 2), y = j * n, v = clamp(Math.floor((cloud(Math.max(0, x), y) - .22) * 7 + rnd() * .9 - .3), 0, 3), color = ground[v];
    dot(x, y, color, w - 1, n - 1); dot(x, y, tint(color, 1.13), w - 1, 1); dot(x, y + n - 2, tint(color, .88), w - 1, 1);
    if (rnd() < .16) { let cx = x + 3 + Math.floor(rnd() * (w - 8)), cy = y + 1; for (let k = 0; k < n - 3; k++) { dot(cx, cy++, seam); cx += Math.floor(rnd() * 3) - 1; } } // 금
  }
  if (!carpet) return;
  const mx = W >> 1, my = H >> 1, half = 15;
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) {
    const d = Math.min(Math.abs(x - mx), Math.abs(y - my));
    if (d > half) continue;
    const torn = d > half - 3 && rnd() < .12;
    if (!torn) dot(x, y, d > half - 2 ? tint(carpet[0], .8) : d > half - 5 && d < half - 2 ? carpet[2] : (Math.abs(x - mx) + Math.abs(y - my)) % 24 < 3 ? carpet[0] : carpet[1], 2, 2);
  }
}
// 낮은 돌벽 하나의 그림. 크기는 게임 거리
function wallTexture(s, place, w, h) {
  const name = `wall-${place}-${w}-${h}`, [edge, front, side, top, lit] = FORESTS[place].wallInk, W = Math.round(w / DOT), H = Math.round(h / DOT), up = 9;
  if (!s.textures.exists(name)) texture(s, name, W * DOT, (H + up) * DOT, g => {
    const dot = (x, y, c, a = 1, b = 1) => { g.fillStyle = c; g.fillRect(x * DOT, y * DOT, a * DOT, b * DOT); };
    dot(0, 0, edge, W, H + up); dot(1, 1, top, W - 2, H - 2); dot(1, 1, lit, W - 2, 1); dot(1, 1, lit, 1, H - 2);
    for (let x = 6; x < W - 3; x += 11) dot(x, 2, side, 1, H - 4);                   // 윗면의 이음매
    for (let j = 0; j < 3; j++) for (let x = 1 - (j % 2) * 5; x < W - 1; x += 10) { const a = Math.max(1, x), b = Math.min(W - 1, x + 9); if (b > a) { dot(a, H + j * 3, j ? front : side, b - a, 2); dot(a, H + j * 3, side, b - a, 1); } } // 앞면의 벽돌
  });
  return name;
}
