// 슬라임과 늪의 도트 그림. 슬라임은 크기와 색만 정하면 모양과 동작이 만들어진다
// size: 너비와 높이(픽셀), tone: 밝은 색부터 다섯 단계, eye: 눈의 너비와 높이
const SLIMES = {
  slime: { size: [18, 14], eye: [2, 3], tone: ['#d9f7a2', '#a5e268', '#7ccb4c', '#5cab3e', '#418836'] },
  small: { size: [12, 9], eye: [1, 2], tone: ['#ecfbb8', '#c3ee7c', '#9ddb5a', '#7abd48', '#5a9a3c'] },
  blue: { size: [20, 16], eye: [2, 3], bubbles: true, tone: ['#cdf2ff', '#83d0f7', '#4da6ea', '#3582cd', '#2862a6'] },
  spike: { size: [34, 25], eye: [3, 4], brow: true, thorns: 5, tone: ['#edd0ff', '#c68cec', '#a262d2', '#7f45b0', '#5f318c'] },
  toxic: { size: [18, 15], eye: [2, 3], bubbles: true, tone: ['#ffd9ee', '#f29ccb', '#d4649f', '#a94580', '#7c3064'] },
  abyss: { size: [58, 42], eye: [4, 6], brow: true, eyes: [[-19, .4, 3], [-13, .68, 2], [17, .36, 3], [21, .62, 2], [-2, .24, 3], [10, .2, 2]], tone: ['#9fd8f0', '#5b7fc4', '#40559c', '#303f78', '#232c58'] },
  king: { size: [54, 40], eye: [4, 6], brow: true, crown: true, tone: ['#c8ffdf', '#74e2ac', '#3fbd84', '#2b986c', '#1f7558'] },
  kingHalf: { size: [40, 30], eye: [3, 5], brow: true, crown: true, tone: ['#c8ffdf', '#74e2ac', '#3fbd84', '#2b986c', '#1f7558'] },
};
// 동작마다 너비와 높이에 곱하는 값: 납작해졌다가 길쭉해지며 통통 뛴다. hop은 떠오르는 칸
const SLIME_POSES = { stand: [1, 1], stepL: [1.08, .88], stepR: [.92, 1.12, 2], ready: [1.16, .76], strike: [.9, 1.18] };
const CROWN = {
  king: ['.........yy.........', 'yy......yffy......yy', 'yfy.....yffy.....yfY', 'yfy....yffyyy....yyY', 'yffy..yffyyyyy..yyyY', 'yfffyyffyyyyyyyyyyyY', 'yffyyyyyrryyyyyyyyYY', 'yfuuyyyrwrryyyuuyyYY', 'yfuuyyyrrrryyyuuyyYY', 'yyyyyyyyrryyyyyyyYYY', 'YjjjjjjjjjjjjjjjjjjY'],
  kingHalf: ['.......y.......', 'y.....yfy.....y', 'yy...yffyy...yY', 'yfy.yffyyyy.yyY', 'yffyyfyyyyyyyyY', 'yfyyyyrryyyyyYY', 'yfuyyrwrryyuyYY', 'YjjjjjjjjjjjjjY'],
};
const CROWN_INK = { y: '#f7c948', Y: '#d99a2b', f: '#ffe99a', j: '#a86c1e', r: '#e23c50', w: '#ffc3c8', u: '#4aa8ff' };
for (const key in SLIMES) BEASTS[key] = { slime: true, mid: 0, tall: SLIMES[key].size[1] };

// 한 동작의 픽셀 목록 [칸, 줄, 색]. 가운데가 0칸이고 맨 아래가 tall - 1줄
function slimeDots(key, pose) {
  const { size: [w0, h0], tone, eye: [ew, eh], brow, bubbles, thorns = 0, crown, eyes } = SLIMES[key], [sx, sy] = SLIME_POSES[pose];
  const w = Math.round(w0 * sx / 2) * 2, h = Math.round(h0 * sy), top = h0 - h, half = w / 2, dots = [], put = (x, y, c) => dots.push([Math.round(x), Math.round(y), c]);
  // 줄마다 몸의 반 너비: 위는 둥글고 아래는 퍼지며 바닥에서 살짝 오므라든다
  const wide = j => { const t = (j + .6) / h; return Math.round(half * (t < .78 ? (1 - (1 - t / .78) ** 2.3) ** (1 / 2.1) : 1)) - (j === h - 1 ? Math.max(1, Math.round(w / 16)) : 0); };
  // 가시: 몸보다 먼저 그려 뿌리가 몸에 묻힌다
  for (let i = 0; i < thorns; i++) {
    const a = Math.PI * (1.08 + .84 * i / (thorns - 1)), long = 7, bx = Math.cos(a) * half * .86, by = top + h * .62 + Math.sin(a) * h * .55;
    for (let k = 0; k <= long * 2; k++) {
      const r = 3.3 * (1 - k / (long * 2)) ** .8, cx = bx + Math.cos(a) * k / 2, cy = by + Math.sin(a) * k / 2;
      for (let u = -Math.floor(r); u <= r; u++) put(cx - Math.sin(a) * u, cy + Math.cos(a) * u, k > long * 1.4 ? '#fffaf0' : u > 0 ? '#c9b7a0' : '#efe2c8');
    }
  }
  for (let j = 0; j < h; j++) {
    const m = wide(j), y = j / h;
    for (let i = -m; i < m; i++) {
      const x = (i + .5) / half, edge = m - Math.abs(i + .5);
      let v = .55 + 2.15 * Math.hypot((x + .42) * .85, (y - .2) * 1.15);        // 왼쪽 위에서 빛을 받는다
      v -= 1.5 * Math.max(0, 1 - Math.hypot(x / .62, (y - .8) / .2));          // 아래쪽 속으로 빛이 비친다
      if (edge < 1 || j === 0) v += j > h * .5 ? .7 : -.5;
      if (j === h - 1) v = 4;
      put(i, top + j, tint(tone[clamp(Math.round(v), 0, 4)], 1 + .035 * Math.sin((i >> 1) * 12.9 + (j >> 1) * 7.7)));
    }
  }
  // 윤기: 왼쪽 위의 흰 조각
  const sw = Math.max(1, Math.round(w / 9)), gy = top + Math.round(h * .2), gx = -Math.round(half * .52);
  for (let i = 0; i < sw; i++) for (let j = 0; j < Math.max(1, Math.round(sw * .7)); j++) if (sw < 3 || i + j > 0) put(gx + i, gy + j, '#ffffff');
  if (w > 14) put(gx - 1, gy + Math.max(1, Math.round(sw * .7)) + 1, '#ffffff');
  if (bubbles) for (const [x, y] of [[5, .3], [-6, .74], [4, .8], [1, .16]]) put(x, top + h * y, tone[0]);
  for (const [x, y, n] of eyes || []) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) put(x * sx + i, top + h * y + j, n > 2 && i === 1 && j === 1 ? INK.K : '#ffe04a'); // 심연의 슬라임: 온몸의 눈
  // 얼굴: 앞(오른쪽)을 조금 본다
  const ey = top + Math.round(h * .5), gap = Math.round(half * .3), cheek = Math.max(1, ew - 1);
  for (const side of [-1, 1]) {
    const x0 = 1 + (side < 0 ? -gap - ew : gap);
    for (let i = 0; i < ew; i++) for (let j = 0; j < eh; j++) put(x0 + i, ey + j, INK.K);
    if (ew > 1) for (let i = 0; i < ew >> 1; i++) for (let j = 0; j < ew >> 1; j++) put(x0 + i, ey + j, '#ffffff');
    if (brow) for (let i = -1; i <= ew; i++) for (const t of [0, 1]) put(x0 + i, ey - 3 + t + Math.round((side < 0 ? i : ew - 1 - i) * .6), tone[4]);
    if (!brow) for (let i = 0; i < cheek + 1; i++) for (let j = 0; j < cheek; j++) { const cx = side < 0 ? x0 - 1 - i : x0 + ew + i, m = wide(ey + eh + j - top); if (cx >= -m && cx < m) put(cx, ey + eh + j, '#f59a9a'); }
  }
  const my = ey + eh, mw = Math.max(1, Math.round(w / 14));
  for (let i = -mw; i <= mw; i++) if (w > 14) put(1 + i, my + (brow ? (Math.abs(i) === mw ? 2 : 1) : Math.abs(i) === mw ? 0 : 1), INK.K);
  if (brow) for (const s of [-1, 1]) put(1 + s, my + 2, '#ffffff');
  if (crown) { const art = CROWN[key], left = -Math.floor(art[0].length / 2); eachDot(art, (x, y, ch) => put(left + x, top - art.length + 3 + y, CROWN_INK[ch])); }
  return dots;
}
// 슬라임의 동작. 떠 있거나 달릴 때는 길쭉하고, 힘을 모으거나 내려앉으면 납작하다
function slimePose(g, p, time) {
  if (g.z || g.state === 'rush') return 'strike';
  if (g.state === 'windup' || g.state === 'charge' || g.state === 'aim' || g.state === 'split') return 'ready';
  if (g.state === 'rest') return g.t % .6 > .3 ? 'stepL' : 'stand';
  if (!g.big && !g.stun && Math.hypot(p.x - g.x, p.y - g.y) < PLAYER_R + g.r + 10) return Math.sin(time * 9 + g.r + g.maxHp) > 0 ? 'ready' : 'strike';
  return ['stepL', 'stand', 'stepR', 'stand'][Math.floor(g.walk / (Math.PI / 2)) % 4];
}

/* ---------- 늪 ---------- */
FORESTS.swamp = { seed: 53, ground: ['#1b3234', '#20393a', '#274341', '#2f4e47'], path: ['#33402f', '#3e4a35', '#4a563c'], pebble: '#6c7350', tuft: ['#3f7058', '#4f8462', '#356050'], bloom: ['#c98ae8', '#a8f0d8', '#f0a0c0'],
  leaf: ['#142b2c', '#183634', '#205043', '#2d6a52', '#418562'], leaf2: ['#1f2c22', '#283a28', '#3a5334', '#527043', '#6e8c56'], cap: ['#6fd8c8', '#2f8f8c'],
  water: ['#8fdcee', '#4f9fc0', '#34789f', '#286288', '#1f4f74'] };
Object.assign(PIECES, {
  reed: ['....c....', '....c..c.', '.c..c..c.', '.c..b..c.', '.b..b..b.', '.b.ab..b.', '.b.a.a.b.', '.ab.aa.b.', '..b.a.ab.', '..ba..b..', '...a.ab..', '...aaa...'].map(r => r.replace(/c/g, 'P').replace(/b/g, 'c').replace(/a/g, 'b')),
  lily: ['..ddddd....', '.dddddddd..', 'dddddddd...', 'ddddddd..cc', 'cddddddddcc', '.ccddddccc.', '...ccccc...'],
  lilyBloom: ['.....q.....', '..dqqQqq...', '.ddqQwQqd..', 'ddddqqqddd.', 'dddddddddcc', 'cdddddddccc', '.ccddddccc.', '...ccccc...'],
});
// 웅덩이: 가장자리가 울퉁불퉁한 물, 잔물결과 연잎
function swampPool(dot, rnd, { water }, x, y, r) {
  const rim = Array.from({ length: 24 }, () => rnd() * 3 - 1.5), waves = [];
  for (let j = -r - 4; j <= r + 4; j++) for (let i = -r - 4; i <= r + 4; i++) {
    const a = ((Math.atan2(j, i) / TAU + 1) % 1) * 24, k = Math.floor(a), edge = r + rim[k] * (1 - a + k) + rim[(k + 1) % 24] * (a - k), d = edge - Math.hypot(i, j);
    if (d < -3) continue;
    if (d < 0) { dot(x + i, y + j, d < -1.5 ? '#3a3f2c' : '#2a3026'); continue; }
    dot(x + i, y + j, water[d < 1.5 ? 0 : d < 4 ? 1 : d < 12 + 3 * Math.sin(a * 2) ? 2 : d < 26 + 4 * Math.sin(a * 1.3 + 1) ? 3 : 4]);
  }
  for (let i = 0; i < 16; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * (r - 12); waves.push([Math.round(x + Math.cos(a) * d), Math.round(y + Math.sin(a) * d), 3 + Math.floor(rnd() * 5)]); }
  for (const [wx, wy, w] of waves) { dot(wx, wy, water[1], w); dot(wx + 2, wy + 1, water[2], w); }
}
