// 스킬 효과. 규칙(피해, 범위)은 모르고 보여 주기만 한다. game.js의 Arena에 더해진다
//
// 쓰는 법: this.flare('이름', x, y, { r: 크기, a: 방향, ink: GLOW.fire, on: 따라다닐 대상 })
//   slash 초승달 궤적   spin 한 바퀴 궤적   thrust 찌르기     hit 맞은 순간     slice 엇갈린 두 줄 베기
//   blast 불꽃 폭발     thorns 가시 폭발    crystals 얼음 기둥 고리   thunder 번개(points)   wave 퍼지는 고리
//   sigil 바닥 마법진   pillar 빛기둥      shatter 깨지는 조각   gather 모이는 빛   scorch 그을린 자국
// 색은 GLOW에서 고르거나 this.inkOf(스킬)로 받는다. 여러 개를 겹치면 큰 기술이 된다(예: sigil + pillar + wave)
// 빛은 this.light(x, y, 반지름, 색, 밝기)를 매 프레임 부르면 바닥이 밝아진다

const GLOW = { // [어두운 색, 중심 색, 밝은 색, 가장 밝은 색]. 붉은 분홍은 위험 표시의 색이라 우리 편 효과에 쓰지 않는다
  steel: [0x9a4a30, 0xe08a4c, 0xffe0b0, 0xffffff], gold: [0xa85a14, 0xf2a62c, 0xffe88a, 0xffffff],
  leaf: [0x2f6f3c, 0x5fbf62, 0xd0f7a8, 0xffffff], gale: [0x2a62b8, 0x4fb8f0, 0xd0fbff, 0xffffff],
  electric: [0x2f56d0, 0x4aa8ff, 0xffe04a, 0xfffbd0], fire: [0xa82a16, 0xf4672a, 0xffb83d, 0xfff3b8],
  ice: [0x2f6fc0, 0x6fc4f0, 0xc8f0ff, 0xffffff], dark: [0x42207c, 0x7a3fd0, 0xc9a4ff, 0xffffff],
  blood: [0x5c1026, 0xa82644, 0xf58a9c, 0xffffff], wind: [0x1f7a62, 0x3fbf9c, 0xa8f7dd, 0xffffff],
  magic: [0x4a2bb0, 0x8f6bff, 0xcdbaff, 0xffffff], holy: [0xb8801c, 0xf2c230, 0xfff0a0, 0xffffff],
  guard: [0x2c4fb0, 0x5b93f0, 0xbfe0ff, 0xffffff], soul: [0x1f6f58, 0x2f9a78, 0x9dffd8, 0xffffff],
  poison: [0x3f8f22, 0x79d42a, 0xc6ff3d, 0xffffff],
  shade: [0x26246c, 0x4f49d0, 0xb9b4ff, 0xffffff], scarlet: [0x3a1430, 0xc22a3c, 0xffb8a0, 0xffffff], silver: [0x5a5c78, 0xb4b8d0, 0xeef0ff, 0xffffff],
  exp: [0x1f93ab, 0x38c6d9, 0xc9f6fa, 0xffffff],
};
const ELEMENT_INK = { fire: 'fire', electric: 'electric', wind: 'wind', ice: 'ice', dark: 'dark', poison: 'poison' };
const JOB_INK = { swordsman: 'gold', hunter: 'leaf', gale: 'gale', volt: 'electric', paladin: 'holy', guardian: 'guard', reaper: 'blood', nightlord: 'dark',
  pyro: 'fire', storm: 'electric', elementalist: 'magic', spiritist: 'wind', marksman: 'gold', puppeteer: 'dark', necromancer: 'soul', cryo: 'ice', dancer: 'ice', plague: 'poison', alchemist: 'gold', shadowlord: 'shade', phantom: 'silver' };
const SKILL_INK = { bolt: 'magic', shot: 'leaf', power: 'gold', rain: 'leaf', lance: 'guard', needle: 'dark', dart: 'magic', doll: 'dark', raise: 'soul', charge: 'guard', dagger: 'scarlet', brand: 'scarlet', shade: 'scarlet' };
const TRAILS = { // 날아가는 것의 꼬리: [모양, 굵기, 색]. 그림 이름으로 찾는다
  bolt: ['comet', 9, 'magic'], fireball: ['flame', 15, 'fire'], ember: ['flame', 8, 'fire'], spark: ['zap', 5, 'electric'], surge: ['zap', 12, 'electric'],
  edge: ['line', 10, 'silver'], shot: ['line', 4, 'leaf'], power: ['line', 11, 'gold'], wisp: ['comet', 8, 'wind'], needle: ['line', 4, 'dark'], bone: ['comet', 6, 'soul'],
  knife: ['line', 3, 'silver'], knifeShadow: ['line', 4, 'shade'], knifePhantom: ['line', 4, 'silver'],
  vial: ['comet', 6, 'poison'], vialFire: ['flame', 7, 'fire'], vialIce: ['comet', 6, 'ice'], vialHeal: ['comet', 6, 'holy'] };

const noise = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }; // 같은 값이면 늘 같은 0~1
const ramp = (v, from, to) => clamp((v - from) / (to - from), 0, 1);
const settle = k => 1 - (1 - k) ** 3; // 빠르게 시작해 천천히 멈춘다
const spot = (x, y, a, d, side = 0) => ({ x: x + Math.cos(a) * d - Math.sin(a) * side, y: y + Math.sin(a) * d + Math.cos(a) * side });

// 끝이 뾰족한 네 갈래 별
function star(pen, x, y, r, color, a = 0, long = 1) {
  if (r < DOT) return;
  const w = r * .2;
  pen.fillStyle(color, 1);
  for (const [b, d] of [[a, r * long], [a + Math.PI / 2, r]]) pen.fillPoints([spot(x, y, b, d), spot(x, y, b, 0, w), spot(x, y, b, -d), spot(x, y, b, 0, -w)], true);
}
// 둥근 덩어리. 작은 것은 어차피 네모 픽셀이 되므로 팔각형이나 네모로 가볍게 그린다
function blob(pen, x, y, r) {
  if (r < 5) return pen.fillRect(x - r * .9, y - r * .9, r * 1.8, r * 1.8);
  pen.fillRect(x - r, y - r * .45, r * 2, r * .9).fillRect(x - r * .45, y - r, r * .9, r * 2).fillRect(x - r * .75, y - r * .75, r * 1.5, r * 1.5);
}
// 고리의 한 조각씩 칠하는 띠. inner(w, i)는 안쪽 반지름, 0이면 그 조각을 비운다
function band(pen, x, y, r, from, to, n, color, alpha, inner) {
  pen.fillStyle(color, alpha);
  for (let i = 0; i < n; i++) {
    const r0 = inner((i + .5) / n, i);
    if (!r0 || r0 >= r) continue;
    const a = from + (to - from) * i / n, b = from + (to - from) * (i + 1) / n;
    pen.fillPoints([spot(x, y, a, r), spot(x, y, b, r), spot(x, y, b, r0), spot(x, y, a, r0)], true);
  }
}
// 칼이 지나간 자국: 뒤쪽은 거친 붓 자국, 앞쪽은 날카로운 빛. 조각조각 흩어지며 사라진다
function sweepTrail(pen, f, x, y, from, to, gone, n) {
  const [deep, mid, light, white] = f.ink, layers = [[.4, deep, .8, .75], [.58, mid, 1, .5], [.76, light, 1, .15], [.89, white, 1, 0]];
  for (const [r0, color, alpha, rough] of layers)
    band(pen, x, y, f.r, from, to, n, color, alpha, (w, i) => noise(i, f.seed) < gone * 1.25 - w * .25 ? 0 : f.r * (1 - (1 - r0) * w ** .7 * (1 - gone * .8) * (1 - rough * noise(i, f.seed + 7))));
  pen.lineStyle(DOT * 1.2, light, .8);
  for (const [r, a, b] of [[.5, .35, .8], [.34, .55, .95]]) if (gone < .5) pen.strokePoints(Array.from({ length: 13 }, (_, i) => spot(x, y, from + (to - from) * (a + (b - a) * i / 12), f.r * r))); // 안쪽의 바람 줄기
  const tip = spot(x, y, to, f.r * .93);
  star(pen, tip.x, tip.y, 20 * (1 - gone * 1.4), white, to + Math.PI / 2, 1.5);
}
function zigzag(points, amp, seed, cuts = 4) {
  const path = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const o = points[i - 1], q = points[i], a = Math.atan2(q.y - o.y, q.x - o.x) + Math.PI / 2;
    for (let j = 1; j < cuts; j++) { const w = j / cuts, d = (noise(i * 9 + j, seed) - .5) * 2 * amp; path.push({ x: o.x + (q.x - o.x) * w + Math.cos(a) * d, y: o.y + (q.y - o.y) * w + Math.sin(a) * d }); }
    path.push(q);
  }
  return path;
}

// life: 보이는 시간(초), light: 바닥을 밝히는 [크기 배수, 밝기], over: 몬스터 위에, ground: 바닥에(위험 표시보다 아래) 그린다. k는 0에서 1로 간다
const PAINT = {
  slash: { life: .34, light: [1.2, .5], over(pen, f, k, x, y) {
    const from = f.a - f.half * f.side, to = from + f.half * 2 * f.side * settle(ramp(f.age, 0, .11));
    for (const turn of f.back ? [0, Math.PI] : [0]) sweepTrail(pen, f, x, y - 6, from + turn, to + turn, ramp(f.age, .12, .34), 22);
  } },
  spin: { life: .46, light: [1.4, .7], over(pen, f, k, x, y) {
    sweepTrail(pen, f, x, y - 6, f.a, f.a + TAU * (1 - (1 - ramp(f.age, 0, .24)) ** 2), ramp(f.age, .2, .46), 44);
  }, ground(pen, f, k, x, y) { // 발밑에서 이는 먼지
    const r = f.r * (.5 + .55 * settle(k));
    for (let i = 0; i < 16; i++) { const s = (1 - k) * (8 + 12 * noise(i, f.seed)), q = spot(x, y, TAU * i / 16 + k, r); pen.fillStyle(0xd8c8b4, .3 * (1 - k)).fillRect(q.x - s / 2, q.y - s / 2, s, s); }
  } },
  thrust: { life: .36, light: [.8, .5], over(pen, f, k, x, y) {
    const far = f.r * settle(ramp(f.age, 0, .09)), gone = ramp(f.age, .13, .36) ** 1.4, [deep, mid, light, white] = f.ink;
    y -= 6;
    for (const a of f.angles) {
      const p = (d, w) => spot(x, y, a, d, w);
      for (const [w, back, color] of [[1.6, .04, deep], [1.25, .08, mid], [.85, .14, light], [.42, .22, white]]) {
        const h = f.half * w * (1 - gone), tail = far * Math.max(back, gone * .9);
        pen.fillStyle(color, 1).fillPoints([p(tail, 0), p(far * .82, h), p(far, 0), p(far * .82, -h)], true);
      }
      pen.lineStyle(DOT * 1.4, light, 1 - gone); // 창끝을 감싸고 퍼지는 고리와 바람
      for (const [d, s] of [[.45, .8], [.68, 1.05], [.9, 1.3]]) {
        const h = f.half * s * (.6 + gone * .9), c = far * d;
        pen.strokePoints([p(c - 8, h), p(c + 3, h * .6), p(c + 6, 0), p(c + 3, -h * .6), p(c - 8, -h)]);
      }
      for (const side of [-1, 1]) pen.lineBetween(p(far * (.2 + gone * .5), side * f.half * 1.5).x, p(far * (.2 + gone * .5), side * f.half * 1.5).y, p(far * .8, side * f.half * 1.5).x, p(far * .8, side * f.half * 1.5).y);
      star(pen, p(far, 0).x, p(far, 0).y, 26 * (1 - gone), white, a, 1.3);
    }
  } },
  hit: { life: .18, over(pen, f, k, x, y) {
    const r = (f.big ? 26 : 17) * (1 - k * k);
    star(pen, x, y, r * 1.25, f.ink[1], f.a, 1.5);
    star(pen, x, y, r * .8, f.ink[3], f.a, 1.6);
    if (f.big) pen.lineStyle(DOT * 1.6 * (1 - k) + 1, f.ink[3], 1).strokeCircle(x, y, 10 + 24 * settle(k));
  } },
  slice: { life: .28, over(pen, f, k, x, y) {
    const w = 7 * (1 - k), r = f.r * settle(ramp(k, 0, .35));
    for (const a of [-.8, .8 + Math.PI]) for (const [s, color] of [[1.6, f.ink[1]], [.7, f.ink[3]]])
      pen.fillStyle(color, 1).fillPoints([spot(x, y, a, r), spot(x, y, a, 0, w * s), spot(x, y, a, -r), spot(x, y, a, 0, -w * s)], true);
  } },
  blast: { life: .5, wide: true, light: [1.7, .9], over(pen, f, k, x, y) {
    y -= 6;
    const r = f.r * settle(ramp(k, 0, .4)), hole = r * ramp(k, .12, .85), beat = Math.floor(f.age * 16);
    if (k > .3) for (let i = 0; i < 8; i++) { // 위로 흩어지는 연기
      const s = 24 * (1 - k) * (.6 + noise(i, f.seed)), q = spot(x, y - 34 * k, TAU * i / 8 + f.seed, f.r * (.45 + .4 * noise(i, f.seed + 3)));
      pen.fillStyle(0x2c2028, .5).fillCircle(q.x, q.y, s);
    }
    [[1.02, 0], [.9, 1], [.72, 2], [.52, 3]].forEach(([size, ink], i) => { // 넘실거리는 불꽃. 가운데부터 비어 몬스터가 보인다
      const outer = r * size * (1 - ramp(k, .5, 1) * .12);
      pen.fillStyle(f.ink[ink], i ? 1 : .9);
      for (let j = 0; j < 20; j++) {
        const a = TAU * j / 20 + f.seed, w = Math.PI / 20 * 1.08, edge = outer * (.78 + .26 * noise(j, beat + f.seed)), inner = Math.min(hole, edge);
        if (edge - inner > DOT && noise(j, f.seed + 5) > ramp(k, .55, 1)) pen.fillPoints([spot(x, y, a - w, inner), spot(x, y, a - w, edge * .84), spot(x, y, a, edge), spot(x, y, a + w, edge * .84), spot(x, y, a + w, inner)], true);
      }
    });
    if (k < .14) pen.fillStyle(f.ink[3], 1).fillCircle(x, y, f.r * .34);
  } },
  scorch: { life: 1.5, ground(pen, f, k, x, y) {
    const s = 1 - ramp(k, .5, 1);
    pen.fillStyle(0x140c10, .4 * s).fillCircle(x, y, f.r * .62);
    for (let i = 0; i < 9; i++) { const q = spot(x, y, TAU * i / 9 + f.seed, f.r * (.3 + .4 * noise(i, f.seed))), d = 5 + 5 * noise(i, 2); pen.fillStyle(f.ink[noise(i, Math.floor(f.age * 9)) > .5 ? 1 : 0], .75 * (1 - k)).fillRect(q.x, q.y, d, DOT); }
  } },
  thorns: { life: .42, wide: true, light: [1.5, .8], over(pen, f, k, x, y) {
    y -= 6;
    const e = settle(ramp(k, .08, .45)), gone = ramp(k, .45, 1), [deep, mid, light, white] = f.ink;
    for (let i = 0; i < 16; i++) { // 안에서 밖으로 솟는 가시
      const a = TAU * i / 16 + f.seed, tip = f.r * e * (i % 2 ? .8 : 1), base = Math.max(tip * .52, tip * gone), w = 17 * (1 - gone * .7);
      if (tip - base < DOT) continue;
      for (const [s, color] of [[1, deep], [.62, mid], [.24, light]]) pen.fillStyle(color, 1).fillPoints([spot(x, y, a + .12 * e, tip), spot(x, y, a, base, w * s), spot(x, y, a, base * .92), spot(x, y, a, base, -w * s)], true);
    }
    band(pen, x, y, f.r * e, f.seed, f.seed + TAU, 40, white, 1, (w, i) => noise(i, f.seed) < gone * 1.2 ? 0 : f.r * e - DOT * 2.4 * (1 - gone));
    if (k < .2) star(pen, x, y, f.r * .6 * (1 - k * 5) + 8, white, .4, 1);
  } },
  crystals: { life: .65, wide: true, light: [1.4, .7], over(pen, f, k, x, y) {
    const grow = settle(ramp(k, .05, .3)) * (1 - ramp(k, .62, 1) ** 2), [deep, mid, light, white] = f.ink;
    for (const [d, n, tall] of [[.5, 7, 26], [.92, 18, 52]]) for (let i = 0; i < n; i++) { // 위로 솟는 얼음 조각
      const q = spot(x, y, TAU * i / n + f.seed, f.r * d), h = tall * (.65 + .6 * noise(i, f.seed + n)) * grow, w = 9 * (.7 + .5 * noise(i, 4)), lean = (q.x - x) / f.r * 9;
      if (h < 3) continue;
      pen.fillStyle(deep, 1).fillPoints([{ x: q.x - w, y: q.y }, { x: q.x + lean, y: q.y - h }, { x: q.x + w, y: q.y }, { x: q.x, y: q.y + 5 }], true)
        .fillStyle(mid, 1).fillPoints([{ x: q.x - w * .6, y: q.y }, { x: q.x + lean, y: q.y - h }, { x: q.x + w * .5, y: q.y }], true)
        .fillStyle(i % 3 ? light : white, 1).fillPoints([{ x: q.x - w * .5, y: q.y }, { x: q.x + lean, y: q.y - h }, { x: q.x, y: q.y }], true);
    }
  }, ground(pen, f, k, x, y) { // 눈꽃 무늬
    const r = f.r * settle(ramp(k, 0, .3)), alpha = 1 - ramp(k, .5, 1);
    pen.fillStyle(f.ink[1], .16 * alpha).fillCircle(x, y, r).lineStyle(DOT * 1.6, f.ink[2], .8 * alpha).strokeCircle(x, y, r);
    for (let i = 0; i < 6; i++) {
      const a = TAU * i / 6 + f.seed, line = (p, q) => pen.lineBetween(p.x, p.y, q.x, q.y);
      line(spot(x, y, a, 22), spot(x, y, a, r * .86));
      for (const d of [.45, .68]) for (const s of [-1, 1]) line(spot(x, y, a, r * d), spot(x, y, a, r * (d + .13), r * .13 * s));
    }
  } },
  thunder: { life: .32, over(pen, f, k) {
    const [deep, mid, light, white] = f.ink, seed = f.seed + Math.floor(f.age * 24), path = zigzag(f.points, 15, seed), thin = 1 - ramp(k, .35, 1);
    pen.lineStyle(DOT * 7 * thin + 1, deep, .4).strokePoints(path);
    if (thin > .35) pen.lineStyle(DOT * 3.4, mid, 1).strokePoints(path);
    for (let i = 2; i < path.length - 1; i += 3) if (thin > .3) { // 곁가지
      const a = noise(i, seed) * TAU, q = spot(path[i].x, path[i].y, a, 16 + 22 * noise(i, seed + 1)), o = spot(path[i].x, path[i].y, a + .5, 12);
      pen.lineStyle(DOT * 1.4, mid, 1).strokePoints([path[i], o, q]);
    }
    pen.lineStyle(DOT * 1.6, thin > .5 ? white : light, 1).strokePoints(path);
    f.points.forEach((q, i) => i && star(pen, q.x, q.y, 24 * thin, i % 2 ? white : light, seed, 1));
  }, ground(pen, f, k) { // 맞은 자리의 바닥에 튀는 전기
    for (const q of f.points.slice(1)) pen.lineStyle(DOT * 1.4, f.ink[2], 1 - k).strokeEllipse(q.x, q.y + 22, 20 + 60 * settle(k), 9 + 26 * settle(k));
  } },
  wave: { life: .4, wide: true, light: [1.3, .5], over(pen, f, k, x, y) {
    const r = f.r * settle(ramp(k, 0, .75)), [deep, mid, light, white] = f.ink, w = f.r * .22 * (1 - k);
    y -= 6;
    band(pen, x, y, r, f.seed, f.seed + TAU, 36, mid, .75, (q, i) => r - w * (.5 + noise(i, f.seed)));
    band(pen, x, y, r, f.seed, f.seed + TAU, 36, light, 1, (q, i) => noise(i, f.seed + 2) < k * 1.1 ? 0 : r - Math.max(DOT, w * .45));
    if (k < .5) pen.lineStyle(DOT * 1.4, white, 1).strokeCircle(x, y, r);
  } },
  ring: { life: .28, over(pen, f, k, x, y) { // 몬스터의 폭발: 언제나 같은 모양이라 알아보기 쉽다
    const r = f.r * (1 - (1 - Math.min(1, k * 1.8)) ** 2), [edge, core] = f.rim || [0x3f9a4c, 0xd8ffe4], w = (1 - k) * Math.max(10, r * .24);
    pen.fillStyle(f.color, .3 * (1 - k)).fillCircle(x, y - 6, r).lineStyle(Math.max(DOT * 1.4, w), edge, 1).strokeCircle(x, y - 6, r - w / 2);
    if (k < .7) pen.lineStyle(Math.max(DOT * 1.4, w * .4), core, 1).strokeCircle(x, y - 6, r - w * .6);
  } },
  cone: { life: .28, over(pen, f, k) { pen.fillStyle(0xfff3d6, .75 * (1 - k)).fillPoints(fan(f.cone, f.cone.r), true); } },
  sigil: { life: .7, light: [1.3, .5], ground(pen, f, k, x, y) { // 바닥 마법진. flat은 세로로 눕힌 정도, points는 별의 꼭짓점 수
    const r = f.r * settle(ramp(k, 0, .25)), alpha = 1 - ramp(k, .55, 1), flat = f.flat || 1, n = f.points || 6, turn = f.seed + f.age * 1.6, at = (a, d) => ({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * flat });
    pen.fillStyle(f.ink[0], .3 * alpha).fillEllipse(x, y, r * 2, r * 2 * flat).lineStyle(DOT * 1.8, f.ink[2], alpha).strokeEllipse(x, y, r * 2, r * 2 * flat).lineStyle(DOT * 1.4, f.ink[1], alpha).strokeEllipse(x, y, r * 1.6, r * 1.6 * flat);
    for (let i = 0; i < n; i++) { const p = at(turn + TAU * i / n, r * .8), q = at(turn + TAU * (i + (n > 4 ? 2 : 1)) / n, r * .8), o = at(-turn + TAU * i / n, r * .9); pen.lineBetween(p.x, p.y, q.x, q.y).fillStyle(f.ink[3], alpha).fillRect(o.x - DOT, o.y - DOT, DOT * 2, DOT * 2); }
  } },
  pillar: { life: .9, light: [2.4, .9], over(pen, f, k, x, y) { // 발밑에서 솟는 빛기둥
    const w = f.r * settle(ramp(k, 0, .15)) * (1 - ramp(k, .45, 1)), tall = (f.tall || 300) * settle(ramp(k, 0, .25)), foot = y + 16;
    for (const [s, color, alpha] of [[1, f.ink[1], .28], [.66, f.ink[2], .34], [.26, f.ink[3], .7]]) pen.fillStyle(color, alpha).fillRect(x - w * s, foot - tall, w * s * 2, tall).fillEllipse(x, foot, w * s * 2, w * s * .7);
    for (let i = 0; i < 12; i++) { const up = (noise(i, f.seed) + k * 1.6) % 1; pen.fillStyle(f.ink[i % 2 ? 3 : 2], 1 - k).fillRect(x + (noise(i, f.seed + 1) - .5) * f.r * 2.4, foot - up * tall, DOT, DOT * (3 + 5 * noise(i, 3))); }
  } },
  shatter: { life: .45, light: [1.6, .7], over(pen, f, k, x, y) {
    y -= 12;
    for (let i = 0; i < 14; i++) {
      const a = TAU * i / 14 + f.seed, d = f.r * (.7 + 1.3 * settle(k) * (.6 + .6 * noise(i, f.seed))), s = 13 * (1 - k) * (.6 + .7 * noise(i, 2)), q = spot(x, y, a, d), b = a + k * 6 * (noise(i, 5) - .5);
      pen.fillStyle(f.ink[1 + i % 3], 1).fillPoints([spot(q.x, q.y, b, s), spot(q.x, q.y, b + 2.3, s * .8), spot(q.x, q.y, b - 2, s * .7)], true);
    }
    if (k < .5) pen.lineStyle(DOT * 2.4 * (1 - k * 2) + 1, f.ink[3], 1).strokeCircle(x, y, f.r * (1 + 2 * k));
  } },
  gather: { life: .32, light: [1.5, .5], over(pen, f, k, x, y) { // 바깥에서 모여드는 빛
    y -= 12;
    for (let i = 0; i < 12; i++) { const a = TAU * i / 12 + f.seed, d = f.r * (1 + 1.4 * (1 - k) * (.6 + .6 * noise(i, f.seed))), p = spot(x, y, a, d), q = spot(x, y, a, d + 16 * (1 - k) + 2); pen.lineStyle(DOT * 1.4, f.ink[2 + i % 2], 1).lineBetween(p.x, p.y, q.x, q.y); }
    pen.lineStyle(DOT * 1.6, f.ink[2], k).strokeCircle(x, y, f.r * (1.25 - .25 * k));
  } },
  arrows: { life: .7, ground(pen, f, k, x, y) { // 땅에 꽂힌 화살
    const alpha = 1 - ramp(k, .5, 1);
    for (let i = 0; i < 12; i++) { const a = i * 2.4, d = f.r * Math.sqrt((i + .5) / 12), q = { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d }; pen.fillStyle(0x140c10, .3 * alpha).fillEllipse(q.x, q.y, 14, 6).fillStyle(0xb98a4e, alpha).fillRect(q.x, q.y - 17, DOT, 17).fillStyle(0xa8f7a0, alpha).fillRect(q.x - DOT, q.y - 20, DOT * 3, DOT * 2); }
  } },
};

const FX = {
  setupFx() {
    const n = 40, c = (n - 1) / 2;
    texture(this, 'halo', n, n, g => { // 계단처럼 옅어지는 둥근 빛
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const d = Math.hypot(x - c, y - c) / (n / 2); if (d < 1) { g.fillStyle = `rgba(255,255,255,${d < .34 ? .5 : d < .66 ? .28 : .12})`; g.fillRect(x, y, 1, 1); } }
    });
    this.halos = []; this.charms = []; this.echoes = []; this.lit = 0; this.fxCount = 0; this.frameMs = 16; this.lite = false;
  },
  clearFx() { this.charms = []; for (const e of this.echoes) e.o.destroy(); this.echoes = []; this.echoIn = 0; },
  // 기기가 버거워하면 꾸밈을 줄이고, 여유가 생기면 되돌린다
  paceFx(ms) {
    this.frameMs += (Math.min(ms, 60) - this.frameMs) * .02;
    this.lite = this.frameMs > (this.lite ? 20 : 25);
    // 꾸밈을 줄였는데도 4초 넘게 느리면 화면을 작게(4/3배), 그래도 느리면 절반 크기로 그린다. 4/3배는 도트와 숫자의 점이 칸에 딱 맞는 크기다. 게임을 새로 열 때까지 그대로 둔다
    this.slowFor = this.frameMs > 25 ? (this.slowFor || 0) + Math.min(ms, 60) / 1000 : 0;
    if (sharp > 1 && this.slowFor > 4) { sharp = sharp > 4 / 3 ? 4 / 3 : 1; this.slowFor = 0; layout(); }
  },
  // 효과 하나를 띄운다
  flare(kind, x, y, more = {}) {
    if (kind === 'hit' && this.marks.filter(m => m.kind === 'hit').length >= (this.lite ? 5 : 14)) return;
    if (this.marks.length > 60) return;
    this.marks.push({ kind, x, y, a: 0, age: 0, r: 40, ink: GLOW.steel, seed: this.fxCount = (this.fxCount + 41) % 97, ...more });
    if (this.skin) this.scatter(this.marks[this.marks.length - 1]);
  },
  inkOf(k) {
    if (!CONFIG[k]) return GLOW.steel;
    if (this.skin) return this.skin.ink; // 영웅과 전설 의상은 모든 공격의 색이 같다
    if (CONFIG[k].type === 'physical' && k !== 'rain') return GLOW[JOB_INK[this.job] || SKILL_INK[k] || ELEMENT_INK[this.char.element] || 'steel'];
    return GLOW[SKILL_INK[k] || ELEMENT_INK[this.elementOf(k)] || 'steel'];
  },
  light(x, y, r, color, alpha) {
    if (this.lit >= (this.lite ? 10 : 36)) return;
    const o = this.halos[this.lit] ||= this.add.image(0, 0, 'halo').setBlendMode('ADD').setDepth(-410); // 위험 표시와 땅에 떨어진 것(-400)보다 아래
    this.lit++;
    o.setVisible(true).setPosition(x, y).setScale(r / 20 / RES).setTint(color).setAlpha(alpha);
  },
  trail(b) {
    const [shape, size, ink] = TRAILS[b.o.texture.key.split('@')[0]] || (b.k === 'chakram' ? ['arc', Math.min(b.size, 21), 'ice'] : ['comet', 7, 'magic']), [deep, mid, light, white] = this.tone(GLOW[ink]), path = b.path ||= [], pen = this.arc, back = b.a + Math.PI;
    path.push({ x: b.x, y: b.y - 10 });
    if (path.length > (shape === 'flame' || shape === 'arc' ? 11 : 9)) path.shift();
    this.light(b.x, b.y, Math.min(66, size * 4 + 14), mid, .45);
    const n = path.length - 1, head = path[n], beat = Math.floor(this.time_ * 20);
    if (n < 2) return;
    if (shape === 'line') { // 화살: 가늘어지는 빛줄기
      const from = path[0], end = spot(head.x, head.y, back, 14);
      for (const [w, color] of [[1, mid], [.4, white]]) pen.fillStyle(color, w < 1 ? .9 : .6).fillPoints([from, spot(end.x, end.y, b.a, 0, size * w), spot(end.x, end.y, b.a, 0, -size * w)], true);
      return;
    }
    if (shape === 'zap') {
      const line = zigzag(path.filter((_, i) => i % 3 === n % 3), size, beat + b.life * 7, 3);
      pen.lineStyle(DOT * 2.6, mid, .8).strokePoints(line).lineStyle(DOT * 1.2, light, 1).strokePoints(line);
      return;
    }
    if (shape === 'arc') { // 고리칼: 돌면서 남기는 얼음빛 두 갈래
      for (let i = 0; i < n; i += 2) { const q = path[i], s = size * (.4 + .7 * i / n), a = this.time_ * 16 - (n - i) * .5; for (const t of [0, Math.PI]) { const c = spot(q.x, q.y, a + t, size * .7); blob(pen.fillStyle(i > n * .6 ? light : i > n * .3 ? mid : deep, 1), c.x, c.y, s * .42); } }
      return;
    }
    for (let i = 0; i < n - 1; i++) { // 마법과 불꽃: 뒤로 갈수록 작고 어두운 덩어리
      const q = path[i], w = (i + 1) / n, sway = shape === 'flame' ? (noise(i, beat) - .5) * size * 1.1 : Math.sin(i * 1.3 + this.time_ * 18) * size * .35 * (1 - w), c = spot(q.x, q.y, b.a, 0, sway), s = size * (.25 + .7 * w);
      blob(pen.fillStyle(w < .35 ? deep : w < .7 ? mid : light, 1), c.x, c.y, s);
    }
  },
  // 대시와 방패 돌진이 남기는 잔상
  echo(dt) {
    const p = this.player, d = p.dash;
    if (d && (this.echoIn -= dt) <= 0) {
      this.echoIn = .035;
      const ink = d.safe ? GLOW.guard : this.tone(GLOW[JOB_INK[this.job]] || (d.k === 'shade' ? GLOW.scarlet : GLOW.exp));
      this.echoes.push({ age: 0, o: this.add.image(p.body.x, p.body.y, p.body.texture.key).setOrigin(.5, 1).setScale(1 / RES).setFlipX(p.flip).setTintFill(ink[1]).setDepth(p.y - 2) });
    }
    this.echoes = this.echoes.filter(e => { e.age += dt; if (e.age > .3) { e.o.destroy(); return false; } e.o.setAlpha(.6 * (1 - e.age / .3)); return true; });
    if (!d) return;
    const a = Math.atan2(d.y, d.x), ink = d.safe ? this.inkOf('charge') : GLOW.steel, pen = this.arc;
    pen.lineStyle(DOT * 1.4, ink[2], .8);
    for (const w of [-22, -8, 9, 20]) { const s = spot(p.x, p.y - 8, a, -26 - noise(w, Math.floor(this.time_ * 30)) * 20, w), e = spot(s.x, s.y, a, -46); pen.lineBetween(s.x, s.y, e.x, e.y); }
    if (d.safe) { // 앞을 막는 방패
      for (const [r0, color] of [[.5, ink[0]], [.66, ink[1]], [.82, ink[2]], [.92, ink[3]]]) band(pen, p.x, p.y - 8, 52, a - 1.15, a + 1.15, 14, color, 1, w => 52 * (1 - (1 - r0) * Math.sin(w * Math.PI)));
      this.light(p.x, p.y, 110, ink[1], .8);
    }
  },
  // 불타는 몬스터의 불꽃과 감전된 몬스터의 전기
  ailments() {
    let left = this.lite ? 0 : 24;
    const pen = this.arc, beat = Math.floor(this.time_ * 12);
    for (const g of this.goblins) {
      if (left <= 0) return;
      if (g.burn && g.hp > 0) {
        left--;
        for (let i = 0; i < 3; i++) {
          const x = g.x + (i - 1) * g.r * .75, y = g.y + g.r * .9, h = g.r * (.8 + .9 * noise(i + g.r, beat + i)), w = g.r * .42;
          for (const [s, color] of [[1, GLOW.fire[1]], [.55, GLOW.fire[2]]]) pen.fillStyle(color, .9).fillPoints([{ x: x - w * s, y }, { x: x + (noise(i, beat) - .5) * 6, y: y - h * s }, { x: x + w * s, y }], true);
        }
      }
      if (g.venom && !g.z && g.type !== 'ghost') { // 중독: 연두색 거품이 오른다
        left--;
        for (let i = 0; i < 3; i++) { const k = (this.time_ * 1.3 + noise(i, g.r + (g.maxHp % 7)) + i / 3) % 1, d = DOT * (k < .5 ? 2 : 1); pen.fillStyle(i % 2 ? GLOW.poison[1] : GLOW.poison[2], 1).fillRect(g.x + (i - 1) * g.r * .8, g.y - g.r * 1.2 - 24 * k, d, d); }
      }
      if (g.numbLeft && !g.z) { left--; const s = beat + g.r; pen.lineStyle(DOT * 1.2, GLOW.electric[2], 1).strokePoints(zigzag([{ x: g.x - g.r, y: g.y - g.r * noise(1, s) }, { x: g.x + g.r, y: g.y - g.r * noise(2, s) }], 9, s, 4)); }
    }
  },
  // 매 프레임: 바닥과 몬스터 위에 효과를 그린다. 바닥을 지운 바로 뒤, 위험 표시를 그리기 전에 부른다
  drawFx(dt) {
    const over = this.arc, ground = this.ground, wide = [];
    this.lit = 0;
    this.drawUlt();
    this.marks = this.marks.filter(m => {
      const f = PAINT[m.kind ||= m.cone ? 'cone' : m.points ? 'thunder' : 'ring'], k = (m.age += dt) / (m.life || f.life);
      if (k >= 1) return false;
      m.ink ||= GLOW.electric; m.seed ??= 1;
      const { x, y } = m.on || m;
      f.ground?.(ground, m, k, x, y);
      f.over?.(over, m, k, x, y);
      if (f.light) this.light(x, y, m.r * f.light[0], m.ink[1], f.light[1] * (1 - k));
      if (m.kind === 'thunder') for (const q of m.points.slice(1)) if (this.lit < 9) this.light(q.x, q.y + 10, 62, m.ink[1], .5 * (1 - k));
      if (f.wide) wide.push({ x, y, r: m.r });
      return true;
    });
    for (const b of this.bolts) this.trail(b);
    this.drawCharms(dt);
    for (const s of this.shots) this.light(s.x, s.y, 46, 0xff4a7a, .6); // 몬스터가 쏜 것도 바닥에 비쳐 더 잘 보인다
    if (this.ward > 0 || this.veil > 0 || this.aegis > 0) this.light(this.player.x, this.player.y, 70, this.aegis > 0 ? GLOW.holy[1] : GLOW.guard[1], .4);
    this.echo(dt);
    this.ailments();
    this.drawBrands(); // 녹스의 표식 (shades.js)
    this.drawForge(); // 군터 (gunter.js)
    this.drawBlades(); // 오르반 (orban.js)
    this.drawCaskets(); // 마르타 (marta.js)
    this.drawMasks(); // 달래 (dallae.js)
    this.crewDo('draw', this.arc, this.ground); // crew.js
    this.drawHeroes3(); // 루벤, 멜리사, 네리사 (heroes3.js)
    for (let i = this.lit; i < this.halos.length; i++) this.halos[i].setVisible(false);
    // 큰 효과가 위험 표시를 덮으면 테두리를 그 위에 한 번 더 그린다
    if (!wide.length) return;
    const near = (x, y, r) => wide.some(w => Math.hypot(w.x - x, w.y - y) < w.r + r);
    over.lineStyle(DOT * 2, 0xff5a4a, 1);
    for (const { x, y, r } of [...this.goblins.map(g => g.mark).filter(Boolean), ...this.dangers.filter(m => m.age >= 0)]) if (near(x, y, r)) over.strokeCircle(x, y, r);
    for (const { cone, line } of this.goblins) {
      if (cone && near(cone.x, cone.y, cone.r)) over.strokePoints(fan(cone, cone.r), true, true);
      if (line) { const at = (d, w) => spot(line.x, line.y, line.a, d, w), mid = at(line.length / 2, 0); if (near(mid.x, mid.y, line.length / 2)) over.strokePoints([at(0, line.half), at(line.length, line.half), at(line.length, -line.half), at(0, -line.half)], true); }
    }
  },
};
