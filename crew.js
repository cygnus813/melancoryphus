// 2027년 1월의 새 캐릭터들이 함께 쓰는 틀. 캐릭터마다 하는 일은 CREW[직업]에 적는다. this는 Arena, 기억할 것은 모두 this.crew에 둔다
//   blank() 판을 시작할 때의 this.crew   acts() 쿨타임마다 저절로 쓰는 스킬 { 스킬: 함수 }   tend(dt) 매 프레임   draw(위쪽 펜, 바닥 펜) 그림
//   dash(d) 대시를 시작할 때   land(d) 대시가 끝날 때   slay(g, k) 쓰러뜨렸을 때   dealt(g, 피해, k) 피해를 줄 때   hit(b, g) 날아간 것이 맞았을 때
//   guard(power) 맞기 직전. true면 막는다   rate(g, k) 주는 피해에 곱할 값   pace(k) 쿨타임을 나눌 값   step() 이동에 곱할 값   wait(초) 대시 쿨타임
//   goals() 전직 조건의 진행도   held() 지금 손에 든 무기 { weapon, hand }   show() 친구에게 보낼 것(그림에 쓰는 것만)
const CREW = {}, CREW_CARDS = {}, CREW_GOALS = {}, CREW_LINES = {}, CREW_ICONS = {}, CREW_MARKS = {}, CREW_EXTRA = [];
const CREW_KIT = {
  crewDo(name, ...rest) { const f = CREW[this.work]?.[name]; return f ? f.apply(this, rest) : undefined; },
  readyCrew() { this.crew = CREW[this.work]?.blank() || {}; this.crewActs = Object.fromEntries(Object.entries(CREW[this.work]?.acts || {}).map(([k, f]) => [k, () => f.call(this)])); this.booms = []; },
  tendCrew(dt) { if (this.result) { this.booms = []; return; } this.crewDo('tend', dt); this.blowBooms(dt); },
  // 앞을 부채꼴로 벤다. half가 PI면 한 바퀴. 맞은 수를 돌려준다
  sweepCut(k, { reach, half, damage, push = .5, ink = this.inkOf(k), a, spin }) {
    const p = this.player, near = this.nearest(reach);
    if (!near.length) return 0;
    p.aim = a ?? Math.atan2(near[0].y - p.y, near[0].x - p.x);
    const side = this.lastSide = this.lastSide === 1 ? -1 : 1, before = this.kills;
    let n = 0;
    if (spin) { this.spin = { age: 0, from: p.aim }; this.flare('spin', p.x, p.y, { on: p, a: p.aim, r: reach, ink }); }
    else { this.swing = { k, age: 0, side }; this.flare('slash', p.x, p.y, { on: p, a: p.aim, r: reach, half, side, ink }); }
    for (const g of near) {
      const b = Math.atan2(g.y - p.y, g.x - p.x), d = Math.hypot(g.x - p.x, g.y - p.y) || 1;
      if (spin || Math.abs(Phaser.Math.Angle.Wrap(b - p.aim)) < half + Math.asin(Math.min(1, g.r / d))) { n++; this.strike(g, damage, b, push, k); }
      if (this.result) break;
    }
    this.countSweep(before);
    this.freeze = Math.max(this.freeze || 0, CONFIG.feel.hitStop * .7); this.shake = Math.max(this.shake, CONFIG.feel.shake * .7);
    return n;
  },
  // 앞을 한 줄로 찌른다
  rowStab(k, { reach, half, damage, push = .5, ink = this.inkOf(k), a }) {
    const p = this.player, near = this.nearest(reach);
    if (!near.length) return 0;
    const at = p.aim = a ?? Math.atan2(near[0].y - p.y, near[0].x - p.x), before = this.kills;
    let n = 0;
    this.jab = { angles: [at], reach, age: 0 };
    this.flare('thrust', p.x, p.y, { on: p, angles: [at], r: reach, half: half * .6, ink });
    for (const g of near) { const dx = g.x - p.x, dy = g.y - p.y, f = dx * Math.cos(at) + dy * Math.sin(at); if (f > -4 && Math.abs(dy * Math.cos(at) - dx * Math.sin(at)) < half + g.r) { n++; this.strike(g, damage, at, push, k); } if (this.result) break; }
    this.countSweep(before);
    return n;
  },
  // 잠시 뒤 터질 것. 몬스터를 훑는 도중에도 안전하게 예약할 수 있다: { x, y, r, k, damage, left, push, art }
  blowBooms(dt) {
    for (const b of this.booms.splice(0)) {
      if ((b.left -= dt) > 0) { this.booms.push(b); continue; }
      if (this.result) return;
      const before = this.kills;
      b.art?.();
      for (const g of this.within(b.x, b.y, b.r)) { if (!b.ult) this.strike(g, b.damage, Math.atan2(g.y - b.y, g.x - b.x), b.push || 0, b.k); else if (this.ult) this.ultHit(g, b.ult, Math.atan2(g.y - b.y, g.x - b.x), b.push || 0); if (this.result) return; }
      this.countSweep(before);
    }
  },
};
// 캐릭터 머리 위의 작은 칸. have칸까지 찬다
function pips(pen, x, y, n, have, ink, part = 0) {
  const w = Math.min(9, 54 / n), x0 = x - w * n / 2;
  pen.fillStyle(0x120d18, .8).fillRect(x0 - DOT, y - DOT, w * n + DOT * 2 - 2, 5 + DOT * 2);
  for (let i = 0; i < n; i++) { const k = i < have ? 1 : i === have ? part : 0; if (k > 0) pen.fillStyle(i < have ? ink[2] : ink[1], 1).fillRect(x0 + i * w, y, (w - 2) * k, 5); }
}
