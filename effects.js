// 공격 효과와 줍는 것(경험치 조각, 보석, 물약)의 도트 그림. 글자 한 개가 픽셀 한 개. 날아가는 것은 오른쪽을 향한다
const mirror = rows => [...rows, ...rows.slice(0, -1).reverse()]; // 위쪽 반만 그리고 아래로 뒤집는다
const SHARD = { b: '#c9f6fa', a: '#5fe0ef', c: '#38c6d9', C: '#1f93ab' };
const GLASS = { g: '#cfe3ec', G: '#9fbccb', w: '#ffffff', r: '#f0475c', R: '#c02a44', p: '#ff8d97', k: '#a87443', K: '#7a4f2c' };
const CHEST = ['.bbbbbbbbbbbb.', 'bllmllllllmllb', 'blLmLLLLLLmLLb', 'blLmLLLLLLmLLb', 'bbbbbbkkbbbbbb', 'mmmmmmkKmmmmmm', 'bLLmLLkKLLmLLb', 'bLLmLLLLLLmLLb', 'bLLmLLLLLLmLLb', 'bDDmDDDDDDmDDb', 'bbbbbbbbbbbbbb'];
const EFFECTS = {
  // 활
  shot: { ink: { g: '#6fcf72', G: '#3f9a4c', l: '#b98a4e', w: '#ffffff', W: '#cfe0ea' }, art: mirror(['gg............w..', '.GGg..........ww.', '..Gllllllllllwwww']) },
  power: { ink: { y: '#ffd75a', Y: '#e8a02e', f: '#fff6c4', w: '#ffffff' }, art: mirror([
    'YY...............Y......', '.YyY.............yY.....', '..YyyY....Y......yyyY...', 'Y..YyyyYyyyyyyyyyyfffyY.', '.YyyfffffffffffffffwwwfY']) },
  // 모르텐의 병
  ...Object.fromEntries(Object.entries({ vial: ['#c6ff3d', '#79d42a', '#3f8f22'], vialFire: ['#ffc24a', '#ff6a3a', '#c93524'], vialIce: ['#c8f0ff', '#8be4ff', '#3f9fe0'], vialHeal: ['#ffffff', '#fff0b0', '#e8bd4a'] })
    .map(([key, [t, T, u]]) => [key, { ink: { l: '#7a4a2c', g: '#d8f0dc', G: '#a9cdb4', w: '#ffffff', t, T, u }, art: ['..ll..', '..gG..', '.gtTG.', 'gtwTTG', 'gtTTuG', 'gTTuuG', '.GGGG.'] }])),
  // 녹스의 단검. 전직하면 색이 바뀐다
  ...Object.fromEntries(Object.entries({ knife: ['#ffffff', '#c3d0e0', '#8b9bb3', '#f7c948', '#e02c3a'], knifeShadow: ['#ffffff', '#b9b4ff', '#5a50d8', '#8f86ff', '#2b2a6a'], knifePhantom: ['#ffffff', '#ffd0c4', '#ff5a50', '#dfe3f0', '#9c1a30'] })
    .map(([key, [w, W, x, y, r]]) => [key, { ink: { w, W, x, y, r }, art: ['..y.......', '..yWWWWw..', 'rryWWWWWWw', '..yxxxxx..', '..y.......'] }])),
  // 오르반의 칼: 땅에 박힌 것과 날아가는 것
  bladeStuck: { ink: { g: '#c6d2e0', G: '#ffffff', q: '#8294ae', y: '#ffd75e', Y: '#b9862e', b: '#5a4030' }, art: ['..y..', '..b..', '..b..', 'yyyYY', '.GGg.', '.Ggq.', '.Ggq.', '.Ggq.', '.Ggq.', '.Ggq.'] },
  bladeFly: { ink: { g: '#c6d2e0', G: '#ffffff', q: '#8294ae', y: '#ffd75e', Y: '#b9862e', b: '#5a4030' }, art: ['...Y........', '...Ygqqqqqq.', 'ybbyGggggggg', '...yGGGGGGG.', '...y........'] },
  // 마르타의 관. 전직하면 색이 바뀐다
  casket: { ink: { a: '#5c3a34', A: '#8a5a48', n: '#38221f', y: '#ffd75e', Y: '#b9862e', k: '#1a1016' }, art: ['...kkkkkkkk...', '..kAAAAAAank..', '.kAAaaaaaaank.', '.kAaaayyaaank.', 'kAaaaayYaaaank', 'kAaayyyyyyaank', 'kAaayYyYYYaank', 'kAaaaayYaaaank', '.kAaaayYaaank.', '.kAaaayYaaank.', '.kAaaayYaaank.', '..kAaaaaaank..', '..kAaaaaaank..', '..kAaaaaaank..', '...kAaaaank...', '...kAaaaank...', '...kAnnnnnk...', '....kkkkkk....'] },
  casketJade: { ink: { a: '#2f6a64', A: '#58a898', n: '#1a4040', y: '#ffd75e', Y: '#b9862e', k: '#1a1016' }, art: ['...kkkkkkkk...', '..kAAAAAAank..', '.kAAaaaaaaank.', '.kAaaayyaaank.', 'kAaaaayYaaaank', 'kAaayyyyyyaank', 'kAaayYyYYYaank', 'kAaaaayYaaaank', '.kAaaayYaaank.', '.kAaaayYaaank.', '.kAaaayYaaank.', '..kAaaaaaank..', '..kAaaaaaank..', '..kAaaaaaank..', '...kAaaaank...', '...kAaaaank...', '...kAnnnnnk...', '....kkkkkk....'] },
  casketIvory: { ink: { a: '#cfc6dc', A: '#ffffff', n: '#9488ac', y: '#e0a83c', Y: '#9a6a1c', k: '#1a1016' }, art: ['...kkkkkkkk...', '..kAAAAAAank..', '.kAAaaaaaaank.', '.kAaaayyaaank.', 'kAaaaayYaaaank', 'kAaayyyyyyaank', 'kAaayYyYYYaank', 'kAaaaayYaaaank', '.kAaaayYaaank.', '.kAaaayYaaank.', '.kAaaayYaaank.', '..kAaaaaaank..', '..kAaaaaaank..', '..kAaaaaaank..', '...kAaaaank...', '...kAaaaank...', '...kAnnnnnk...', '....kkkkkk....'] },
  // 모루의 주인의 모루
  anvil: { ink: { w: '#fff0cc', G: '#a89c98', g: '#7c706e', q: '#544a4c', k: '#2c2428', o: '#ff9a3c', y: '#ffd75e' }, art: ['..wwwwwwwwwwwwww', 'wwGGGGGGGGGGGGGq', '.GggggggoyogggqK'.replace('K', 'q'), '..qqggggyoygqqq.', '....kqggggqk....', '.....qgggqk.....', '.....qgggqk.....', '....qGgggggqk...', '...GGgggggggqk..', '..qqqqqqqqqqqkk.'] },
  // 멜리사의 씨앗과 식인꽃
  seed: { ink: { g: '#b8e87a', G: '#4f9a3c', l: '#8a5a2a', L: '#5a3718', w: '#f0ffd8' }, art: ['.gg......', 'gG.gllL..', '..GllwllL', 'gG.gllL..', '.gg......'] },
  maneater: { ink: { r: '#b07cf4', R: '#7440c4', d: '#4a2488', w: '#fff6ff', k: '#24083c', g: '#3a6430', G: '#8cc454' }, art: ['..rrrr..rr..', '.rRwwRrrwwr.', 'rrwkkwwkkwrr', 'rRkkkkkkkkRr', 'rrwkkwwkkwrd', '.dRwwRrrwwd.', '..dddd..dd..', '....gG......', '.gg.gG..gg..', 'gGGggGggGGg.', '..ggGGgg....'] },
  maneaterOpen: { ink: { r: '#c394ff', R: '#7440c4', d: '#4a2488', w: '#fff6ff', k: '#24083c', p: '#9a54e8', g: '#3a6430', G: '#8cc454' }, art: ['.rr.rrrr.rr.', 'rRRrRRRRrRRr', 'rRwRwRwRwRRr', 'rRkwkwkwkwRr', 'rRkkkkkkkkRr', 'rRkkppppkkRr', 'dRwkwkwkwkRd', '.dRwRwRwRwd.', '..dddddddd..', '....gG......', '.gg.gG..gg..', 'gGGggGggGGg.', '..ggGGgg....'] },
  // 정령과 바람 탄
  wisp: { ink: { a: '#2fa587', b: '#5fe0b8', c: '#a8f7dd', w: '#ffffff' }, art: mirror(['......a.abbbb..', '..a..aabbccccb.', '....abbbccwwccb', 'a.aabbbccwwwwcb']) },
  spirit: { ink: { a: '#3fbf9c', b: '#7cebc8', c: '#c4fbe8', K: '#17131c' }, art: ['....b.....', '...bb.....', '..bbcbb...', '.bbccccbb.', '.bcKccKcb.', 'bbcKccKcbb', 'abbccccbba', '.abbbbbba.', '..aabba...', '.....aa...'] },
  // 마법
  bolt: { ink: { a: '#5a3bc4', b: '#8f6bff', c: '#c3adff', w: '#ffffff' }, art: mirror(['.......aabbba...', '...a..abbccccb..', '.....abbccwwccb.', 'a..aabbbcwwwwcb.']) },
  fireball: { ink: { r: '#c93a1c', o: '#f4672a', y: '#ffb13d', f: '#ffe88a', w: '#fffbe0' }, art: mirror([
    '...r.....rrooor....', '......r.roooooor...', '.r...rroooyyyyoor..', '...rrooooyyffyyoor.', 'r...rooyyyffwfffyor', '..rroooyyffwwwffyor']) },
  spark: { ink: { a: '#3f8fe8', b: '#8fd2ff', y: '#ffe04a', f: '#fff6b8', w: '#ffffff' }, art: mirror(['...a...ayyy..', '.a...abyyffy.', '...abbyyfwwfy', 'aabbbyyffwwfy']) },
  ember: { ink: { r: '#d9481f', o: '#ff7f2e', y: '#ffc24a', f: '#fff0a8' }, art: mirror(['...r...rooo..', '.r...rooyyyo.', '...rrooyyffyo', 'rrroooyyfffyo']) },
  sleet: { ink: { r: '#2f6fc0', o: '#6fc4f0', y: '#c8f0ff', f: '#ffffff' }, art: mirror(['...r...rooo..', '.r...rooyyyo.', '...rrooyyffyo', 'rrroooyyfffyo']) },
  // 융합탄: 세 원소가 섞인 큰 구슬
  fused: { ink: { r: '#d9481f', o: '#ffc24a', b: '#4aa8ff', c: '#b8f0ff', v: '#8f6bff', w: '#ffffff' }, art: ['......rrrooo......', '...rrrooooooobb...', '..rroovvvvvvobbb..', '.rroovvvwwvvvcbbb.', '.roovvwwwwwwvvcbb.', 'rroovwwwwwwwwvccbb', 'rrovvwwwwwwwwvvcbb', 'rrovvwwwwwwwwvvcbb', 'rrovvwwwwwwwwvvcbb', 'rroovwwwwwwwwvccbb', '.roovvwwwwwwvvcbb.', '.rroovvvwwvvvccbb.', '..rroovvvvvvccbb..', '...rroooccccbbb...', '......ooocbb......'] },
  // 검기: 앞이 볼록한 초승달
  edge: { ink: { a: '#8f9bb8', b: '#d3dbea', w: '#ffffff' }, art: mirror(Array.from({ length: 14 }, (_, i) => {
    const y = (13.5 - i) / 14, far = Math.round(17 * Math.sqrt(1 - y * y)), near = Math.round(11 * Math.sqrt(Math.max(0, 1 - y * y * 1.05)));
    return Array.from({ length: 18 }, (_, x) => x >= near && x <= far ? far - x < 2 ? 'w' : far - x < 4 ? 'b' : 'a' : '.').join('');
  })) },
  surge: { ink: { a: '#3f8fe8', b: '#8fd2ff', y: '#ffe04a', f: '#fffbd0' }, art: mirror([
    'aa..............', '.abba...........', '...bbyyb........', '....abyyyb......', '..a...byyfyb....', '.......byyffyb..', '....a...byyffyb.', '........abyyffyb', '.a.......byyfffy', '...a.....byyfffy', '.........byyyffy']) },
  // 몬스터가 쏘는 것: 붉은빛이라 바로 눈에 띈다
  arrow: { ink: { r: '#ff5a5a', R: '#b8283c', l: '#7a4a2c', w: '#fff1dc', o: '#ffb08a' }, art: mirror(['rr........o..', '.RRllllllloww']) },
  hex: { ink: { a: '#8f1f6b', b: '#e0459f', c: '#ff9ad2', w: '#ffffff' }, art: mirror(['...aaaaa...', '.a.bbbbb.a.', '..bbcccbb..', 'abbcwwccbba', 'abbcwwwcbba', 'abccwwwccba']) },
  // 새 보스들의 탄: 독 방울, 등불의 불씨, 망령의 울음
  glob: { ink: { a: '#7a1f5a', b: '#d4649f', c: '#ffa8d8', w: '#ffffff' }, art: mirror(['....aaaa..', '.a.abbbba.', '..abbccbba', 'a.abccwcba', '..abccwcba']) },
  cinder: { ink: { r: '#c9281c', o: '#ff6a2a', y: '#ffc24a', f: '#fff6c8' }, art: mirror(['...rrr....', '.rroooor..', 'r.ooyyyor.', '.rooyffyor']) },
  wail: { ink: { a: '#b82a4a', b: '#ff6a80', w: '#ffe4ea' }, art: mirror(['.aabb......', '...abbb....', '.....bbww..', '......bbww.', '.......bbww']) },
  // 메리의 바늘과 소환체가 쏘는 탄
  needle: { ink: { v: '#a673e0', V: '#6d3fb0', w: '#ffffff', W: '#d8dcec' }, art: mirror(['..v...........', 'v..v..........', '.V.vVWWWWWwwww']) },
  bone: { ink: { a: '#2f9a78', b: '#5cf0b0', w: '#eafff4' }, art: mirror(['..a..abb..', 'a..abbwwb.', '.aabbwwwwb']) },
  // 경험치 조각: 하늘색 마름모. 값이 클수록 크다
  shard: { ink: SHARD, art: ['...a...', '..bac..', '.bbacc.', 'bbaaccC', '.aaccC.', '..acC..', '...C...'] },
  shardBig: { ink: SHARD, art: ['....b....', '...bac...', '..bbacc..', '.bbbaccc.', 'bbbaacccC', '.aaacccC.', '..aaccC..', '...acC...', '....C....'] },
  shardRare: { ink: SHARD, art: ['...bbbbaaa...', '..bbbbaaaac..', '.bbbbaaaaacc.', 'bbbbaaaaaaccc', 'aaaaccccccCCC', '.aaacccccCCC.', '..aaacccCCC..', '...aacccCC...', '....accCC....', '.....acC.....', '......C......'] },
  // 보석(재화): 흰 테두리의 보라색, 위가 평평한 모양이라 경험치 조각과 다르다
  gem: { ink: { w: '#ffffff', v: '#ead9ff', u: '#b58cff', U: '#8a5fe0', V: '#5f3bb0' }, art: ['...wwwwwww...', '..wvvuuuuUw..', '.wvvvuuuuUUw.', 'wvvvuuuuuuUUw', 'wUUUVUUUVVVVw', '.wuuUUUUUVVw.', '..wuuUUUVVw..', '...wuuUVVw...', '....wuUVw....', '.....wVw.....', '......w......'] },
  // 상점: 영혼석, 은실, 상자 세 가지
  soul: { ink: { a: '#2fa587', b: '#7cebc8', c: '#c4fbe8', w: '#ffffff' }, art: ['....b.....', '...bb.....', '...bcb.b..', '..bbcb.bb.', '..bccbbcb.', '.bbccccbb.', '.bccwwccba', '.bccwwccba', '.abccccbba', '..abbbbba.', '...aaaa...'] },
  silver: { ink: { w: '#ffffff', x: '#c9d3e6', X: '#8e9bb8', l: '#a8794a', L: '#6e4526' }, art: ['.llllllll.', '.LLLLLLLL.', '..wxwxwx..', '..xwxwxX..', '..wxwxwx..', '..xwxwxX..', '..wxwxwx..', '..xwxwxX..', '.llllllll.', '.LLLLLLLL.'] },
  basic: { ink: { l: '#a8794a', L: '#7d5230', D: '#5a3721', m: '#8d8d94', k: '#c9c9cf', K: '#17131c', b: '#2c1c12' }, art: CHEST },
  fine: { ink: { l: '#a9bfe6', L: '#5f78a8', D: '#415684', m: '#e4e4e8', k: '#ffffff', K: '#17131c', b: '#1c2438' }, art: CHEST },
  best: { ink: { l: '#c39dff', L: '#7a4fd0', D: '#5a35a0', m: '#ffd75a', k: '#fff3b8', K: '#17131c', b: '#2a1748' }, art: CHEST },
  // 물약
  potion: { ink: GLASS, art: ['..kkK..', '..gGG..', '..g.G..', '.gg..G.', 'gwrrrrG', 'gprrrRG', 'gprrrRG', '.grRRG.', '..GGG..'] },
  potionBig: { ink: GLASS, art: ['...kkkK...', '...kkKK...', '...gggG...', '...g..G...', '..gw...G..', '.gw.....G.', 'gwprrrrrRG', 'gppprrrrRG', 'gpprrrrRRG', 'gprrrrrRRG', '.grrrRRRG.', '..gGGGGG..'] },
};
const FLYING = { blade: 'bladeFly', dagger: 'knife', flask: 'vial', dart: 'bolt', power: 'power', spirit: 'wisp' }; // 이름이 다른 스킬의 그림

function effectTextures(s) {
  for (const key in EFFECTS) {
    const { ink, art } = EFFECTS[key];
    texture(s, key, art[0].length * DOT, art.length * DOT, g => eachDot(art, (x, y, ch) => { g.fillStyle = ink[ch]; g.fillRect(x * DOT, y * DOT, DOT, DOT); }));
  }
  // 실드: 캐릭터를 감싸는 둥근 막. 위쪽 왼편이 반짝인다
  const n = 29, c = (n - 1) / 2;
  texture(s, 'ward', n * DOT, n * DOT, g => {
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const d = Math.hypot(x - c, y - c), shine = x + y < c * .95;
      if (d >= c + .5) continue;
      g.fillStyle = d > c - .6 ? (shine ? '#ffffff' : '#a9d4ff') : d > c - 1.8 ? 'rgba(125,184,255,.5)' : 'rgba(125,184,255,.14)';
      g.fillRect(x * DOT, y * DOT, DOT, DOT);
    }
  });
  // 파편: 네모 픽셀
  texture(s, 'bit', DOT, DOT, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, DOT, DOT); });
}

// 베기 궤적, 번개, 폭발처럼 모양이 바뀌는 효과: 도형으로 그린 뒤 화면을 큰 픽셀로 나눠 옮긴다
// Phaser는 원 하나를 100각형으로 만들고 채울 때마다 삼각형으로 다시 나눈다. 큰 픽셀로 옮기면 차이가 보이지 않으므로 필요한 만큼만 나눠 바로 그린다
const PEN = {
  sides(r) { return Math.max(8, Math.ceil(Math.PI / Math.acos(Math.max(0, 1 - .5 / Math.max(.6, r))))); },
  rim(x, y, rx, ry) { const n = PEN.sides(Math.max(rx, ry)); return Array.from({ length: n }, (_, i) => ({ x: x + Math.cos(TAU * i / n) * rx, y: y + Math.sin(TAU * i / n) * ry })); },
  // 한쪽으로만 꺾이고 한 바퀴를 넘지 않는 도형인지
  convex(p) {
    let side = 0, turn = 0;
    for (let i = 0, n = p.length; i < n; i++) {
      const a = p[i], b = p[(i + 1) % n], c = p[(i + 2) % n], ux = b.x - a.x, uy = b.y - a.y, vx = c.x - b.x, vy = c.y - b.y, w = ux * vy - uy * vx;
      if (!w) { if (ux * vx + uy * vy <= 0) return false; continue; }
      if (side && w > 0 !== side > 0) return false;
      side = w; turn += Math.atan2(w, ux * vx + uy * vy);
    }
    return Math.abs(turn) < TAU + .1;
  },
  fan(pen, p) { for (let i = 1; i < p.length - 1; i++) pen.fillTriangle(p[0].x, p[0].y, p[i].x, p[i].y, p[i + 1].x, p[i + 1].y); return pen; },
};
function lightPen(pen) {
  const fill = pen.fillPoints;
  pen.fillPoints = (p, ...more) => PEN.convex(p) ? PEN.fan(pen, p) : fill.call(pen, p, ...more);
  pen.fillEllipse = (x, y, w, h) => PEN.fan(pen, PEN.rim(x, y, w / 2, h / 2));
  pen.fillCircle = (x, y, r) => PEN.fan(pen, PEN.rim(x, y, r, r));
  pen.strokeCircle = (x, y, r) => pen.strokePoints(PEN.rim(x, y, r, r), true, true);
  // 두 줄 사이를 채운다. 점의 수가 같아야 한다
  pen.fillStrip = (a, b) => { for (let i = 0; i < a.length - 1; i++) pen.fillTriangle(a[i].x, a[i].y, a[i + 1].x, a[i + 1].y, b[i].x, b[i].y).fillTriangle(a[i + 1].x, a[i + 1].y, b[i + 1].x, b[i + 1].y, b[i].x, b[i].y); return pen; };
  return pen;
}
class DotLayer {
  constructor(scene, depth) {
    this.pen = lightPen(scene.make.graphics({}, false).setScale(1 / DOT));
    Object.assign(this, { scene, depth, sheet: null });
  }
  // 화면에 보이는 만큼만 옮긴다. 픽셀 칸은 땅에 붙어 있어 화면이 움직여도 떨리지 않는다
  show({ x, y }, { width, height }) {
    const empty = !this.pen.commandBuffer.length; // 그릴 것이 없으면 쉰다
    this.sheet?.setVisible(!empty);
    if (empty) return;
    const w = Math.ceil(width / DOT / 2) * 2 + 12, h = Math.ceil(height / DOT / 2) * 2 + 12;
    if (this.sheet?.width !== w || this.sheet.height !== h) { // 화면 비율이 바뀌면 새로 만든다
      this.sheet?.destroy();
      this.sheet = this.scene.add.renderTexture(0, 0, w, h).setOrigin(0).setScale(DOT).setDepth(this.depth);
      this.sheet.texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
    const left = Math.floor((x - width / 2) / DOT) - 5, top = Math.floor((y - height / 2) / DOT) - 5;
    this.sheet.clear().draw(this.pen, -left, -top);
    this.sheet.setPosition(left * DOT, top * DOT);
  }
}
