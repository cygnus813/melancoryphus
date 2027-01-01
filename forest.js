// 몬스터의 동작을 만들고, 장소의 배경을 그린다. 그림 자료는 monsters.js와 slimes.js에 있다

/* ---------- 몬스터 ---------- */
// lift: 드는 다리, lean: 몸이 기우는 칸, tool: 무기를 올리는 정도(1이면 lift만큼), down: 무기를 내려친다
const BEAST_POSES = { stand: {}, stepL: { lift: -1 }, stepR: { lift: 1 }, ready: { lean: -1, tool: 1 }, strike: { lean: 1, down: true } };
const eachDot = (rows, f) => rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') f(x, y, ch); }));

function beastDots(key, pose) {
  const b = BEASTS[key], { lift = 0, lean = 0, tool = 0, down } = BEAST_POSES[pose], last = b.body.length - 1, big = b.body.length > 25, dots = [];
  const low = [], high = [];
  eachDot(b.body, (x, y, ch) => {
    const color = shade(ch, b.ink || BEAST_INK, x, y, last), leg = b.legs && y >= b.legs, side = x < b.mid ? -1 : 1;
    if (leg) low.push([x, y - (lift === side ? (big ? 2 : 1) : 0), color]);
    else if (!b.legs && y > last - 5) low.push([x + lift, y, color]); // 치맛자락
    else high.push([x + lean, y, color]);
  });
  eachDot(b.tool, (x, y, ch) => {
    const color = shade(ch, b.ink || BEAST_INK, x, y, last), [hx, hy] = b.hand;
    if (down && b.turn) dots.push([hx + lean - (y - hy), hy + (x - hx), color]);
    else dots.push([x + lean, y - (tool ? b.lift : down ? -1 : 0), color]);
  });
  return [...low, ...high, ...dots];
}
const downDots = b => { const dots = [], top = b.body.length - b.down.length; eachDot(b.down, (x, y, ch) => dots.push([x, y + top, shade(ch, b.ink, x, y, b.down.length)])); return dots; };
// 몬스터마다 모든 동작의 그림과 메뉴에 쓰는 그림을 만든다. 몸의 가운데가 그림의 가운데에 오게 한다
function beastTextures(s) {
  for (const key in BEASTS) {
    const b = BEASTS[key], base = b.slime ? b.tall : b.body.length, poses = Object.fromEntries(Object.keys(BEAST_POSES).map(p => [p, (b.slime ? slimeDots : beastDots)(key, p)]));
    const all = Object.values(poses).flat(), half = Math.max(...all.map(d => Math.abs(d[0] - b.mid))) + 1, top = Math.min(...all.map(d => d[1])), rows = base - top;
    const draw = (name, dots, x0, w, y0 = top, h = rows) => texture(s, name, w * DOT, h * DOT, g => { for (const [x, y, c] of dots) if (y < base) { g.fillStyle = c; g.fillRect((x - x0) * DOT, (y - y0) * DOT, DOT, DOT); } });
    for (const p in poses) draw(`${key}-${p}`, poses[p], b.mid - half, half * 2);
    if (RISING.includes(key) || ELITES.includes(key)) for (const p in poses) draw(`risen-${key}-${p}`, poses[p].map(([x, y, c]) => [x, y, ghostly(c)]), b.mid - half, half * 2);
    if (b.down) draw(`${key}-down`, downDots(b), b.mid - half, half * 2, base - b.down.length, b.down.length); // 뼈 무더기
    const xs = poses.stand.map(d => d[0]), y0 = Math.min(...poses.stand.map(d => d[1]));
    draw(key, poses.stand, Math.min(...xs), Math.max(...xs) - Math.min(...xs) + 1, y0, base - y0);
  }
}
// 지금 상황에 맞는 동작. p는 캐릭터
function beastPose(g, p, time) {
  if (g.state === 'down') return 'down';
  if (BEASTS[g.type].slime) return slimePose(g, p, time);
  if (g.type === 'drummer' && g.state === 'chase') return Math.sin(time * 9) > 0 ? 'ready' : 'stand'; // 걸으면서도 북을 친다
  if (g.state === 'windup' || g.state === 'charge' || g.state === 'aim' || g.state === 'zero' || g.state === 'bind' || g.z) return 'ready';
  if (g.state === 'rush' || (g.state === 'rest' && g.big)) return 'strike';
  if (!g.big && !g.stun && Math.hypot(p.x - g.x, p.y - g.y) < PLAYER_R + g.r + 10) return Math.sin(time * 11 + g.r + g.maxHp) > 0 ? 'ready' : 'strike'; // 붙으면 단검을 휘두른다
  return ['stepL', 'stand', 'stepR', 'stand'][Math.floor(g.walk / (Math.PI / 2)) % 4];
}

/* ---------- 숲 ---------- */
// ground: 풀밭의 네 단계, path: 흙길, tuft: 풀, bloom: 꽃, leaf와 leaf2: 나뭇잎 두 종류(어두운 색부터)
const FORESTS = {
  forest1: { seed: 11, ground: ['#213a2d', '#27432f', '#2e4d34', '#375a3a'], path: ['#4a3a2c', '#5b4633', '#6b533b'], pebble: '#80664a', tuft: ['#4c7a48', '#5b8c50', '#3f6840'], bloom: ['#f0d264', '#e8e4f4', '#b48ae0'],
    leaf: ['#1a332a', '#1e3d30', '#28523a', '#356a45', '#488553'], leaf2: ['#1c3a2c', '#234833', '#315f3c', '#447a48', '#5d9857'] },
  forest2: { seed: 23, ground: ['#33341f', '#3c3c25', '#46452b', '#524f33'], path: ['#54402c', '#664e35', '#785d40'], pebble: '#917352', tuft: ['#6d7038', '#827f42', '#5a5e30'], bloom: ['#f0a850', '#e8dcc0', '#d8684a'],
    leaf: ['#2a3320', '#343f26', '#48572e', '#62733a', '#82904a'], leaf2: ['#46301e', '#573a20', '#7a4e24', '#a06c2e', '#c08c42'] },
  forest3: { seed: 37, ground: ['#2b2629', '#332d30', '#3d3538', '#483f41'], path: ['#46322e', '#574039', '#695046'], pebble: '#826658', tuft: ['#6a4e4a', '#7b5a52', '#58433f'], bloom: ['#e8703a', '#b8a8b0', '#d04a50'],
    leaf: ['#20242a', '#282e35', '#383f47', '#4c545c', '#666f76'], leaf2: ['#33202a', '#40262f', '#5c303a', '#7a4046', '#985a56'] },
};
const TRUNK = ['#3a2620', '#4a3026', '#6a4632', '#87603f', '#9f7850'], STONE = ['#343c42', '#454f54', '#5e6a6c', '#7c8885', '#9ca8a0'];
const EDGE = 24; // 경기장 밖으로 그리는 픽셀 수

function forestTexture(s, place) {
  const name = 'forest-' + place, look = FORESTS[place];
  if (!look || s.textures.exists(name)) return;
  const { arena } = CONFIG, W = Math.round(arena.width / DOT) + EDGE * 2, H = Math.round(arena.height / DOT) + EDGE * 2;
  const t = s.textures.createCanvas(name, W, H), g = t.getContext();
  let seed = look.seed * 7919; // 같은 장소는 언제나 같은 모습
  const rnd = () => { seed = seed + 0x6d2b79f5 | 0; let v = Math.imul(seed ^ seed >>> 15, 1 | seed); v = v + Math.imul(v ^ v >>> 7, 61 | v) ^ v; return ((v ^ v >>> 14) >>> 0) / 4294967296; };
  const dot = (x, y, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };

  // 부드러운 얼룩 세 겹을 섞어 풀밭의 밝기를 정한다
  const layers = [[46, 1], [18, .55], [7, .3]].map(([size, power]) => { const n = Math.ceil(W / size) + 2; return { size, power, n, v: Array.from({ length: n * (Math.ceil(H / size) + 2) }, rnd) }; });
  const ease = v => v * v * (3 - 2 * v);
  const cloud = (x, y) => layers.reduce((sum, { size, power, n, v }) => {
    const i = Math.floor(x / size), j = Math.floor(y / size), a = ease(x / size - i), b = ease(y / size - j), k = j * n + i;
    return sum + power * ((v[k] * (1 - a) + v[k + 1] * a) * (1 - b) + (v[k + n] * (1 - a) + v[k + n + 1] * a) * b);
  }, 0) / 1.85;
  // 가운데에서 만나는 두 갈래 흙길. 돌바닥에는 없다
  const onPath = (x, y) => look.floor ? (look.carpet ? Math.min(Math.abs(x - W / 2), Math.abs(y - H / 2)) + 12 : 99) : Math.min(Math.abs(y - H * .53 - Math.sin(x / W * 9 + look.seed) * H * .09), Math.abs(x - W * .5 - Math.sin(y / H * 7 + look.seed) * W * .06) + 3);
  if (look.floor) { stoneFloor(dot, rnd, look, cloud, W, H); if (look.glyph) floorGlyph(dot, rnd, look.glyph, W, H); }
  else for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) {
    const f = cloud(x, y), d = onPath(x, y) + (f - .5) * 30;
    dot(x, y, d < 18 ? look.path[clamp(Math.floor((18 - d) / 8 + (f - .4)), 0, 2)] : look.ground[clamp(Math.floor((f - .22) * 7), 0, 3)], 2, 2);
  }

  // 늪의 웅덩이. 규칙에서 쓰는 자리와 크기 그대로 그린다
  const pools = (landOf(place).pools || []).map(p => p.map(v => Math.round(v / DOT))).map(([x, y, r]) => [x + EDGE, y + EDGE, r]);
  const inPool = (x, y, gap = 0) => pools.some(([px, py, r]) => Math.hypot(x - px, y - py) < r + gap);
  for (const p of pools) swampPool(dot, rnd, look, ...p);

  for (let i = 0; i < W * H / (look.floor ? 2600 : 330); i++) {
    const x = 3 + Math.floor(rnd() * (W - 9)), y = 4 + Math.floor(rnd() * (H - 8)), c = look.tuft[i % 3];
    if (inPool(x, y, 7)) continue;
    if (onPath(x, y) < 24) { if (look.path && i % 3 === 0 && onPath(x, y) < 13) { dot(x, y, look.pebble, 2); dot(x + 1, y + 1, look.path[0]); } continue; }
    if (i % 9 === 0 && !look.floor) { const b = look.bloom[i % 27 / 9]; dot(x - 1, y, b, 3); dot(x, y - 1, b, 1, 3); dot(x, y, '#e08a3a'); continue; }
    dot(x, y - 1, c, 1, 2); dot(x + 2, y - 2, c, 1, 3); dot(x + 4, y - 1, c, 1, 2); dot(x + 1, y, c, 3);
  }

  const walls = (landOf(place).walls || []).map(w => w.map(v => v / DOT)), inWall = (x, y) => walls.some(([wx, wy, w, h]) => x - EDGE > wx - 12 && x - EDGE < wx + w + 12 && y - EDGE > wy - 12 && y - EDGE < wy + h + 26);
  // 덤불과 돌은 가장자리에만, 버섯은 아무 데나 두고, 나무는 경기장을 둘러싼다
  const ink = {};
  [['abcde', look.leaf], ['ABCDE', look.leaf2], ['fghij', look.trunk || TRUNK], ['klmno', STONE]].forEach(([keys, colors]) => [...keys].forEach((k, i) => { ink[k] = colors[i]; }));
  Object.assign(ink, { r: look.cap?.[0] || '#e0525a', R: look.cap?.[1] || '#a52c38', w: '#fff6dc', P: '#8a5a3a', ...look.ink, q: '#f5b8d8', Q: '#e07ab0', v: '#d8ceb4', V: '#a89a80', x: '#2a2430', y: '#f7c04a', Y: '#b87a2a', z: '#fff3b8' });
  const things = [], add = (key, x, y, r = 0) => things.push({ key, x: Math.round(x), y: Math.round(y), r });
  for (let i = 0; i < 60; i++) {
    const x = EDGE + 10 + rnd() * (W - EDGE * 2 - 20), y = EDGE + 26 + rnd() * (H - EDGE * 2 - 40), rim = Math.min(x, W - x, y, H - y) - EDGE;
    if (look.props) { // 묘지: 비석은 가장자리와 길가에 많고, 밟고 지나가는 것은 아무 데나
      const [key, r] = look.props[i % look.props.length];
      if (onPath(x, y) > 30 && !inWall(x, y) && (r < 6 || rim < 110)) add(key, x, y, r);
      continue;
    }
    if (onPath(x, y) < 32 || inPool(x, y, 14)) continue;
    if (i % 3 === 0) add('mushroom', x, y, 3); else if (rim < 90) add(i % 3 === 1 ? 'stone' : i % 2 ? 'bush1' : 'bush2', x, y, i % 3 === 1 ? 7 : 9);
  }
  for (const [x, y, r] of pools) for (let i = 0; i < 9; i++) { // 연잎은 물 위에, 갈대는 물가에
    const a = TAU * (i + rnd() * .6) / 9;
    if (i % 3 === 2) add(rnd() < .5 ? 'lily' : 'lilyBloom', x + Math.cos(a) * r * .66, y + Math.sin(a) * r * .66);
    else add('reed', x + Math.cos(a) * (r + 1), y + Math.sin(a) * (r + 1) + 3);
  }
  for (const p of landOf(place).thorns || []) briars(dot, rnd, add, look, ...p.map(v => v / DOT)); // 가시덤불 (blood.js)
  const wood = (x, y, i) => add(look.edge ? look.edge[i % 4] : 'tree' + (i % 4 + 1), x + rnd() * 6 - 3, y + rnd() * 4 - 2, 16);
  if (look.floor) { // 돌벽과 기둥이 둘러싼다
    const band = (x, y, w, h) => { for (let j = 0; j < h; j += 6) for (let i = 0; i < w; i += 12) { const c = look.ground[(i / 12 * 7 + j / 6 * 5) % 3]; dot(x + i, y + j, tint(c, .62), Math.min(12, w - i), Math.min(6, h - j)); dot(x + i, y + j, tint(c, .8), Math.min(11, w - i), 1); } };
    band(0, 0, W, EDGE - 2); band(0, H - EDGE + 4, W, EDGE); band(0, 0, EDGE - 6, H); band(W - EDGE + 6, 0, EDGE, H);
    dot(EDGE - 6, EDGE - 2, look.seam, W - EDGE * 2 + 12, 3);
    for (let x = 16, i = 0; x < W; x += 52, i++) { add('pillar', x, EDGE + 2, 9); add('pillar', x, H - 1, 9); }
    for (let y = EDGE + 52; y < H - 30; y += 52) { add('pillar', 9, y, 9); add('pillar', W - 9, y, 9); }
  } else for (let x = 0, i = 0; x < W + 20; x += 34, i++) { wood(x, EDGE - 10, i); wood(x + 17, EDGE + 5, i + 2); wood(x + 8, H - EDGE + 38, i + 1); }
  if (!look.floor) for (let y = EDGE + 30, i = 0; y < H; y += 23, i++) { wood(i % 2 * 13, y, i); wood(W - i % 2 * 13, y, i + 1); }
  g.fillStyle = 'rgba(10,16,18,.42)';
  for (const { x, y, r } of things) for (let j = -Math.ceil(r * .32); j <= r * .32; j++) { const w = Math.round(r * Math.sqrt(Math.max(0, 1 - (j / (r * .34)) ** 2))); g.fillRect(x - w, y + j, w * 2, 1); }
  for (const { key, x, y } of things.sort((a, b) => a.y - b.y)) {
    const rows = PIECES[key], left = x - Math.round(Math.max(...rows.map(r => r.length)) / 2), top = y - rows.length + 1;
    eachDot(rows, (i, j, ch) => dot(left + i, top + j, shade(ch, ink, left + i, j, rows.length * 2)));
  }
  t.setFilter(Phaser.Textures.FilterMode.NEAREST); // 확대해도 픽셀이 또렷하게
  t.refresh();
}
