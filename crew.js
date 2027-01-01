// 2027년 1월의 새 캐릭터들이 함께 쓰는 틀. 캐릭터마다 하는 일은 CREW[직업]에 적는다. this는 Arena, 기억할 것은 모두 this.crew에 둔다
//   blank() 판을 시작할 때의 this.crew   acts() 쿨타임마다 저절로 쓰는 스킬 { 스킬: 함수 }   tend(dt) 매 프레임   draw(위쪽 펜, 바닥 펜) 그림
//   dash(d) 대시를 시작할 때   land(d) 대시가 끝날 때   slay(g, k) 쓰러뜨렸을 때   dealt(g, 피해, k) 피해를 줄 때   hit(b, g) 날아간 것이 맞았을 때
//   guard(power) 맞기 직전. true면 막는다   rate(g, k) 주는 피해에 곱할 값   pace(k) 쿨타임을 나눌 값   step() 이동에 곱할 값   wait(초) 대시 쿨타임
//   goals() 전직 조건의 진행도   show() 친구에게 보낼 것(그림에 쓰는 것만)
const CREW = {}, CREW_CARDS = {}, CREW_GOALS = {}, CREW_LINES = {}, CREW_ICONS = {}, CREW_MARKS = {}, CREW_EXTRA = [];
const CREW_KIT = {
  crewDo(name, ...rest) { const f = CREW[this.work]?.[name]; return f ? f.apply(this, rest) : undefined; },
  readyCrew() { this.crew = CREW[this.work]?.blank() || {}; this.crewActs = Object.fromEntries(Object.entries(CREW[this.work]?.acts || {}).map(([k, f]) => [k, () => f.call(this)])); this.booms = []; },
  tendCrew(dt) { if (this.result) { this.booms = []; return; } this.crewDo('tend', dt); this.blowBooms(dt); },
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
