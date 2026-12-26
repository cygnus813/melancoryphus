// 경쟁전의 골렘 그림과 맵. 골렘은 돌덩이를 쌓아 만든다: 몸통과 머리, 다리는 body, 팔은 tool(공격할 때 들고 내려친다)
// 돌 하나는 위와 왼쪽이 밝고(a) 가운데(b), 아래와 오른쪽이 어둡다(c). d는 금, k는 외곽선, e와 f는 빛나는 곳
const GOLEMS = {
  // tone: 돌의 밝은 색부터 네 단계, glow: 빛나는 색(밝은 쪽부터), size: 몸통 너비와 높이, head, arm: 너비와 길이, fist, leg, core: 가슴의 무늬
  golemS: { tone: ['#d9cdb0', '#b8a888', '#8c7c64', '#5e5144'], glow: ['#fff3b0', '#ffc24a'], size: [9, 5], head: [7, 5], arm: [2, 3], fist: [4, 3], leg: [3, 3], core: 'dot' },
  golemM: { tone: ['#c3ccd2', '#97a4ae', '#6d7986', '#454e5c'], glow: ['#e0fbff', '#5fd8e8'], size: [13, 7], head: [8, 5], arm: [3, 4], fist: [5, 4], leg: [4, 4], core: 'gem', moss: true },
  golemL: { tone: ['#b9aec8', '#8d809f', '#655a78', '#40384e'], glow: ['#ffe9c0', '#ff9a4a'], size: [20, 12], head: [10, 7], arm: [5, 7], fist: [9, 8], leg: [6, 5], core: 'rune', spikes: 3 },
  golemR: { tone: ['#c8dcb4', '#96b088', '#6c8464', '#455644'], glow: ['#f4ffc0', '#c8e84a'], size: [10, 7], head: [8, 5], arm: [3, 3], fist: [4, 3], leg: [3, 4], core: 'dot', sling: true },
  golemBomb: { tone: ['#8a7a78', '#66585a', '#473c42', '#2c252c'], glow: ['#fff0a8', '#ff6a2a'], size: [13, 9], head: [6, 3], arm: [2, 3], fist: [3, 3], leg: [3, 3], core: 'crack' },
  golemWard: { tone: ['#f0e2b0', '#cdb476', '#9c8150', '#665236'], glow: ['#ffffff', '#8fd0ff'], size: [12, 8], head: [8, 5], arm: [3, 4], fist: [5, 7], leg: [4, 4], core: 'gem', halo: true },
  golemBlink: { tone: ['#b8a4f0', '#8a72cc', '#614c9c', '#3e3068'], glow: ['#ffffff', '#ff9af0'], size: [10, 6], head: [8, 6], arm: [2, 4], fist: [4, 3], leg: [3, 4], core: 'gem', float: true },
  gMirror: { tone: ['#f4fbff', '#c4dcec', '#8caac8', '#5a7494'], glow: ['#ffffff', '#8ff0ff'], size: [22, 14], head: [12, 8], arm: [6, 7], fist: [10, 11], leg: [7, 6], core: 'mirror', spikes: 5 },
  gMagnet: { tone: ['#c4bcc4', '#948c98', '#68606e', '#423c48'], glow: ['#fff0c0', '#ffd23f'], size: [22, 13], head: [12, 7], arm: [6, 8], fist: [9, 9], leg: [7, 6], core: 'bolt', horns: true },
  gTwin: { tone: ['#a8e0d0', '#6cb4a8', '#458680', '#2b5658'], glow: ['#ffffff', '#ffe04a'], size: [18, 11], head: [11, 8], arm: [5, 7], fist: [7, 7], leg: [6, 6], core: 'half' },
  gDriller: { tone: ['#e8c890', '#c09a5c', '#8e6c3e', '#5c4428'], glow: ['#ffffff', '#ff8a4a'], size: [22, 13], head: [11, 7], arm: [6, 6], fist: [9, 8], leg: [8, 5], core: 'gem', drill: true },
  gForge: { tone: ['#9aa0b0', '#6c7284', '#4a4e60', '#2e303e'], glow: ['#fff3b0', '#ff7a2e'], size: [24, 16], head: [10, 6], arm: [6, 7], fist: [9, 9], leg: [8, 5], core: 'furnace', pipes: true },
  gTitan: { tone: ['#ccc8b8', '#9c998a', '#706e64', '#464640'], glow: ['#eaffd0', '#7de88a'], size: [34, 22], head: [17, 11], arm: [9, 12], fist: [15, 14], leg: [11, 9], core: 'rune', moss: true, spikes: 5, big: true },
  gPrism: { tone: ['#ecdcff', '#b89cec', '#8062c4', '#523c8c'], glow: ['#ffffff', '#8ffcff'], size: [30, 20], head: [15, 11], arm: [8, 11], fist: [12, 13], leg: [10, 8], core: 'gem', spikes: 9, crystal: true, big: true },
  gMagma: { tone: ['#8c7470', '#5f4c4e', '#41343a', '#271f26'], glow: ['#fff3a8', '#ff7a1c'], size: [32, 20], head: [16, 10], arm: [9, 11], fist: [15, 13], leg: [11, 8], core: 'crack', horns: true, big: true },
  gClock: { tone: ['#f4d890', '#cc9e4c', '#95702e', '#5e4420'], glow: ['#ffffff', '#ffe9a0'], size: [32, 24], head: [15, 10], arm: [7, 11], fist: [12, 12], leg: [9, 8], core: 'clock', pipes: true, big: true },
};
const CORES = {
  dot: ['ee', 'ee'], gem: ['.e.', 'efe', 'efe', '.e.'], rune: ['e...e', 'ee.ee', '.efe.', '..e..', 'eefee', '..e..'], half: ['eee.', 'ef..', 'ef..', 'eee.'],
  mirror: ['.eeeeee.', 'effeeeee', 'efeeeeee', 'eeeeeefe', 'eeeeeffe', '.eeeeee.'], bolt: ['..eee', '.eee.', 'eeeee', '..ee.', '.ee..', '.e...'],
  furnace: ['kkkkkkkkkk', 'keeeeeeeek', 'keffeeffek', 'kefffffeek', 'keffffffek', 'kkkkkkkkkk'], crack: ['.e...e..', '.ee.ee.e', '..efe.e.', 'e.eefee.', '.ee.efe.', '..e..ee.', '.e....e.'],
  clock: ['...kkkkkk...', '.kkffffffkk.', '.kffffkfffk.', 'kfffffkffffk', 'kfffffkffffk', 'kfffffkkkkfk', 'kffffffffffk', 'kffffffffffk', '.kffffffffk.', '.kkffffffkk.', '...kkkkkk...'],
};
(() => {
  // 칸을 채우는 판. 빈칸이 있는 줄도 앞쪽부터 센다
  const sheet = () => {
    const cells = new Map(), at = (x, y) => cells.get(`${x},${y}`), put = (x, y, c) => cells.set(`${x},${y}`, c);
    return { cells, at, put,
      // 모서리를 깎은 돌. 외곽선까지 그린다
      rock(x, y, w, h, cut = Math.min(w, h) > 6 ? 2 : 1) {
        const inside = (i, j) => { const u = Math.min(i, w - 1 - i), v = Math.min(j, h - 1 - j); return u >= 0 && v >= 0 && u + v >= cut; };
        for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) {
          if (!inside(i, j)) { if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => inside(i + a, j + b))) put(x + i, y + j, 'k'); continue; }
          const thick = Math.min(w, h) > 9 ? 2 : 1, up = !inside(i, j - thick) || !inside(i - thick, j), low = !inside(i, j + thick) || !inside(i + thick, j);
          put(x + i, y + j, low && !(up && j < h / 2 && i < w / 2) ? 'c' : up ? 'a' : (i * 7 + j * 13) % 29 === 5 ? 'c' : 'b');
        }
      },
      stamp(x, y, rows) { rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') put(x + i, y + j, c); })); } };
  };
  const rowsOf = (s, x0, y0, w, h) => Array.from({ length: h }, (_, j) => Array.from({ length: w }, (_, i) => s.at(x0 + i, y0 + j) || '.').join(''));
  for (const key in GOLEMS) {
    const g = GOLEMS[key], [bw, bh] = g.size, [hw, hh] = g.head, [aw, al] = g.arm, [fw, fh] = g.fist, [lw, lh] = g.leg;
    const body = sheet(), arms = sheet(), half = bw >> 1, top = 0, neck = top + hh - 1, waist = neck + bh; // 가운데가 0칸
    const crack = (x, y, n) => { for (let i = 0; i < n; i++) { if ('ab'.includes(body.at(x, y) || '.')) body.put(x, y, 'd'); y++; x += [1, 0, -1, 1, 1, 0][(i + n) % 6]; } };
    // 등 뒤의 것
    for (let i = 0; i < (g.spikes || 0); i++) { // 등에 솟은 돌이나 수정
      const t = g.spikes === 1 ? 0 : i / (g.spikes - 1) * 2 - 1, long = Math.round((g.crystal ? 11 : bw / 6) * (1.2 - Math.abs(t) * .5)) + 2, x = Math.round(t * half * .92), lean = t * .5;
      for (let j = 0; j < long + 4; j++) { const r = Math.min(g.crystal ? 2 : 1.4, j / 3), cx = x + Math.round(lean * (long - j)); for (let u = -Math.ceil(r) - 1; u <= Math.ceil(r) + 1; u++) body.put(cx + u, neck - long + j, Math.abs(u) > r ? 'k' : g.crystal ? (u < 0 ? 'f' : u > 0 ? 'c' : 'e') : u < 0 ? 'a' : 'c'); }
    }
    if (g.pipes) for (const s of [-1, 1]) { const x = Math.round(s * half * .72) - 2; body.rock(x, neck - 7, 4, 9, 0); body.rock(x - 1, neck - 9, 6, 3, 0); body.stamp(x, neck - 8, ['ee', 'e.']); }
    // 다리
    if (g.float) { for (const [x, w] of [[-3, 6], [-2, 4], [-1, 2]]) body.rock(x, waist + 1 + (6 - w) * 1.2 | 0, w, 2, 0); }
    else for (const s of [-1, 1]) { const x = s < 0 ? -Math.round(half * .8) : Math.round(half * .8) - lw + 1; body.rock(x, waist - 1, lw, lh + 1, 1); body.rock(x - 1, waist + lh - 1, lw + 2, 2, 0); }
    // 몸통: 윗돌이 넓고 아랫돌이 좁다
    const low = Math.max(3, Math.round(bh * .38));
    body.rock(-half + Math.round(bw * .12), waist - low, bw - Math.round(bw * .24), low + 1, 1);
    body.rock(-half, neck, bw, bh - low + 1);
    crack(-half + 2, neck + 2, Math.round(bh * .45)); if (bw > 14) { crack(half - 5, neck + 1, Math.round(bh * .5)); crack(-half + 5, waist - low + 1, 3); }
    // 머리: 눈썹 돌 아래에 눈이 빛난다. 오른쪽을 본다
    const hx = -(hw >> 1) + (bw > 14 ? 1 : 0);
    body.rock(hx, top, hw, hh, hw > 9 ? 2 : 1);
    const eye = hw > 13 ? 4 : hw > 9 ? 3 : 2, eyeH = hh > 8 ? 3 : hh > 5 ? 2 : 1, ey = top + Math.floor(hh * .45), gap = Math.max(1, Math.round(hw * .16));
    for (let j = -1; j < eyeH + (hw > 9 ? 1 : 0); j++) for (let i = 1; i < hw - 1; i++) body.put(hx + i, ey + j, j < 0 ? 'c' : 'k');
    const ex = hx + Math.floor(hw / 2) - eye - Math.floor(gap / 2) + 1;
    for (const x of [ex, ex + eye + gap]) for (let j = 0; j < eyeH; j++) for (let i = 0; i < eye; i++) if (x + i < hx + hw) body.put(x + i, ey + j, (i + j) && j < 2 && i < eye - 1 ? 'f' : 'e');
    if (g.horns) for (const s of [-1, 1]) for (let j = 0; j < hh * .7; j++) { const x = (s < 0 ? hx - 1 : hx + hw) + s * Math.round(Math.sin(j / hh * 2.4) * hw * .28), y = top + 3 - j, tip = j > hh * .45; for (let i = 0; i < (tip ? 2 : 3); i++) body.put(x + i - 1, y, tip ? 'e' : i ? 'c' : 'a'); }
    if (g.halo) { for (let i = 0; i < 24; i++) body.put(Math.round(Math.cos(i * (Math.PI * 2) / 24) * 6), Math.round(top - 3 + Math.sin(i * (Math.PI * 2) / 24) * 1.6), i % 3 ? 'e' : 'f'); }
    if (g.moss) for (const [x, y, w] of [[-half + 1, neck, bw * .3], [half - Math.round(bw * .3), neck, bw * .22], [hx + 1, top, hw * .4]]) for (let i = 0; i < w; i++) { body.put(Math.round(x + i), y, 'm'); if (i % 3 !== 1) body.put(Math.round(x + i), y + 1, i % 2 ? 'M' : 'm'); }
    const core = CORES[g.core], cw = Math.max(...core.map(r => r.length));
    body.stamp(-(cw >> 1) + (bw > 14 ? 1 : 0), neck + Math.max(2, Math.round((bh - core.length) * .55)), core);
    // 팔: 어깨 돌, 팔, 주먹. 왼쪽과 오른쪽
    for (const s of [-1, 1]) {
      const x = s < 0 ? -half - aw + 1 : half - 1, fist = Math.round(x + aw / 2 - fw / 2) + s;
      arms.rock(x, neck + 2, aw, al + 2, 0);
      arms.rock(x - 1, neck - (bw > 14 ? 1 : 0), aw + 2, Math.max(3, Math.round(al * .55)), 1);
      if (g.drill) for (let j = 0; j < fh + 4; j++) { const r = Math.round((fw / 2) * (1 - j / (fh + 5))), cx = Math.round(x + aw / 2) + s; for (let i = -r - 1; i <= r + 1; i++) arms.put(cx + i, neck + al + j, Math.abs(i) > r ? 'k' : (i + j * 2) % 5 < 2 ? 'n' : i < 0 ? 'N' : 'o'); }
      else if (g.sling && s > 0) { arms.rock(fist, neck + al, fw, fh, 1); arms.stamp(fist, neck + al - 5, ['.kkk.', 'kfeek', 'keeek', 'keeek', '.kkk.']); }
      else { arms.rock(fist, neck + al + 1, fw, fh); if (fw > 6) for (let i = 2; i < fw - 1; i += 3) arms.put(fist + i, neck + al + fh - 1, 'd'); if (g.core === 'crack' && fw > 6) arms.stamp(fist + 2, neck + al + 3, ['e..e', '.ee.', '.fe.']); }
    }
    // 같은 자리에 맞춰 줄로 바꾼다
    const all = [...body.cells.keys(), ...arms.cells.keys()].map(k => k.split(',').map(Number)), x0 = Math.min(...all.map(p => p[0])), y0 = Math.min(...all.map(p => p[1])), w = Math.max(...all.map(p => p[0])) - x0 + 1, h = Math.max(...[...body.cells.keys()].map(k => +k.split(',')[1])) - y0 + 1;
    const [a, b, c, d] = g.tone, [f, e] = g.glow;
    BEASTS[key] = { mid: -x0, legs: g.float ? 0 : waist + 1 - y0, hand: [0, 0], lift: g.big ? 5 : bw > 14 ? 3 : 2, turn: false, body: rowsOf(body, x0, y0, w, h), tool: rowsOf(arms, x0, y0, w, h),
      ink: { a, b, c, d, k: '#17131c', e, f, m: '#8fb85a', M: '#5f8a44', n: '#f4f6fa', N: '#b4bcc8', o: '#747c8c' } };
  }
  // 포탑: 받침 위의 수정 눈
  BEASTS.turret = { mid: 9, legs: 0, hand: [0, 0], lift: 2, turn: false, ink: { a: '#cfd6de', b: '#98a4b2', c: '#687484', d: '#454e5c', k: '#17131c', e: '#ff8a5a', f: '#fff0c8', y: '#d8a83e', Y: '#94692a' },
    body: ['', '', '', '', '', '', '', '', '', '......kkkkkkk', '.....kyyyyyyYk', '....kaabbbbbcck', '....kabbbdbbcck', '...kaabbbdbbbcck', '...kabbbbbdbbcck', '..kyyyyyyyyyyyYYk', '..kaabbbbbbbbbcck', '.kaabbdbbbbbdbbcck', '.kabbbdbbbbbdbbcck', '.kkkkkkkkkkkkkkkkk'],
    tool: ['.......kkkkk', '......kabbbck', '.....kabkkkbck', '....kabkeefkbck', '....kabkeffkbckkk', '....kabkeeekbcyyyk', '.....kabkkkbckkk', '......kabbbck', '.......kkkkk', '........kkk'] };
})();

// 경쟁전의 몬스터가 쏘는 것: 붉은빛
Object.assign(EFFECTS, {
  pebble: { ink: { k: '#5a1f1c', r: '#c9483a', o: '#ff9a6a', w: '#fff0dc' }, art: mirror(['....kkkk...', '..kkoorrk..', '.krowoorrk.', 'k.roowoorrk', '.krooooorrk']) },
  laser: { ink: { r: '#d8283c', o: '#ff7a6a', w: '#ffffff' }, art: mirror(['..rrrrrrrr..', 'rroooooooor.', 'oowwwwwwwwoo']) },
  shardlet: { ink: { r: '#c42a6a', o: '#ff7aa8', w: '#ffffff' }, art: mirror(['....rr.....', '..rrooorr..', 'rroowwwwoor']) },
});
const GOLEM_DUST = Object.assign({}, Object.fromEntries(Object.entries(GOLEMS).map(([k, g]) => [k, parseInt(g.tone[1].slice(1), 16)])), { turret: 0x98a4b2 });

/* ---------- 맵: 고대 골렘 유적 ---------- */
FORESTS.ruins = { seed: 131, floor: 22, ground: ['#1f2b30', '#263439', '#2f3f43', '#3a4c4e'], seam: '#131b20', path: null, glyph: ['#2a5f63', '#3b8f8a', '#97803f'], tuft: ['#4a7a5a', '#5a8c66', '#3c664c'], bloom: ['#8fdcc8', '#8fdcc8', '#8fdcc8'],
  leaf: ['#3a4a50', '#526468', '#728688', '#94a8a6', '#bccac4'], leaf2: ['#6a4a24', '#8f6a34', '#b88f48', '#dcb660', '#ffe090'], cap: ['#7df0e0', '#3f9f9c'], edge: ['pillar'], props: [['gear', 7], ['rubble', 5], ['relic', 11], ['rubble', 5], ['crystals', 6], ['gear', 7]] };
Object.assign(PIECES, {
  gear: ['....DD.....', '.DD.DC.DD..', '.DEDDDDCC..', '..DDCCCCB..', 'DDDC...CBBB', 'DCDC...CBBA', '..DC...CB..', '.DDDCCCBB..', '.DC.CB.BB..', '....CB.....'],
  rubble: ['....dd...', '..eddcc..', '.eddccbb.', 'eddc.dcb.', 'dccbdccbb', 'BCCDbbbaD'],
  // 쓰러진 옛 골렘: 이끼 낀 머리와 어깨
  relic: ['......eeeedd......', '....eeddddddcc....', '...eddddddddccb...', '...edddddddcccb...', '...dxxxxxxxxxcb...', '...dxRrxxxRrxcb...', '...ddxxxxxxxccb...', '....ddddddcccb....', '.eedd.ccccbb.ddcc.', 'eddddcbbbbbbdddccb', 'edddccb.gg.dddcccb', 'dddcccbCgDCddccbbb', 'BCCDCCbDCCDbbbbaCB'],
  crystals: ['....r....', '...rrR...', '...rrR.r.', '.r.rrRrrR', 'rrRrrRrrR', 'rrRrrRrrR', 'rrRrRRrRR', '.cbccbcb.'],
});
// 바닥 한가운데의 둥근 문양. 고리 두 개와 눈금, 네 방향의 금빛 표시
function floorGlyph(dot, rnd, [deep, light, gold], W, H) {
  const cx = W >> 1, cy = H >> 1;
  for (let y = -92; y <= 92; y++) for (let x = -92; x <= 92; x++) {
    const d = Math.hypot(x, y), a = (Math.atan2(y, x) + (Math.PI * 2)) % (Math.PI * 2), part = a / (Math.PI * 2) * 24 % 1, eight = a / (Math.PI * 2) * 8 % 1;
    const ring = Math.abs(d - 88) < 1.6 || Math.abs(d - 72) < 1 || Math.abs(d - 34) < 1.3, mark = d > 75 && d < 85 && part > .3 && part < .62, ray = d > 38 && d < 68 && Math.abs(eight - .5) < 1.1 / d * 4, star = d < 30 && (Math.abs(x) + Math.abs(y) === 22 || Math.max(Math.abs(x), Math.abs(y)) === 14);
    if (!(ring || mark || ray || star) || rnd() < .16) continue;
    dot(cx + x, cy + y, mark && Math.floor(a / (Math.PI * 2) * 24) % 6 === 0 ? gold : ring || star ? light : deep);
  }
}
