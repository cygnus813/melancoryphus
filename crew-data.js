// 2027년 1월의 새 캐릭터들의 숫자. config.js 바로 뒤에 읽는다. 하는 일과 그림은 crew.js와 캐릭터마다의 파일(valter.js, falk.js, fiore.js)
// 새 캐릭터를 더하는 법: 아래에 recruit를 한 번 더 부르고, 캐릭터 파일에서 CREW, HEROES, RANK, WEAPONS, ULT, CREW_CARDS, CREW_ICONS를 채운다
function recruit({ id, tier, hero, job, skills, levels, forks, promotions, ultimates, special, rival }) {
  CONFIG.characters[id] = hero;
  CONFIG.jobs[hero.job] = job;
  Object.assign(CONFIG, skills);
  Object.assign(CONFIG.skills, levels);
  Object.assign(CONFIG.forks, forks);
  Object.assign(CONFIG.promotions, promotions);
  Object.assign(CONFIG.ultimates, ultimates);
  CONFIG.growth.special[id] = special;
  CONFIG.rival.heroes[id] = rival;
  if (CONFIG.hidden.includes(id)) return;
  CONFIG.tiers[tier].heroes.push(id);
  CONFIG.made = [...CONFIG.made, id];
  CONFIG.order = [...CONFIG.starters, ...Object.values(CONFIG.tiers).flatMap(t => CONFIG.made.filter(k => t.heroes.includes(k)))];
}
const PLAIN = { type: 'physical', element: 'none' };

/* ---------- 발터: 현상금 사냥꾼 ---------- */
recruit({ id: 'valter', tier: 'rare',
  hero: { name: '발터', element: 'none', job: 'bountyhunter', strength: 8.5, health: 8, speed: 8, magic: 0, defense: 0, haste: 0,
    text: '붉은 표적을 쫓아 석궁을 쏩니다. 표적 쪽으로 대시하고, 표적을 이어 잡을수록 사격이 빨라집니다.' },
  job: { name: '현상금 사냥꾼', type: 'physical', bonus: 0.2, skills: ['crossbow', 'chase', 'wanted'], start: ['crossbow', 'chase'], learn: 'wanted', focus: ['crossbow', 'chase', 'wanted'],
    promotions: ['redlist', 'gamehunter'], text: '표적 하나를 정해 쫓습니다. 표적은 더 아프게 맞고, 제때 잡으면 다음 표적이 생깁니다.' },
  skills: {
    // 석궁: 표적이 사거리에 있으면 표적부터. marked는 표적이 더 받는 피해, pierce는 꿰뚫는 수
    crossbow: { ...PLAIN, interval: 1.1, rate: 1.15, reach: 320, speed: 820, size: 15, pierce: 2, marked: 0.5 },
    // 추적: 표적 쪽(facing 안)으로 대시하면 long배 멀리 가고, 멈출 때 한 발을 더 쏜다
    chase:    { ...PLAIN, rate: 1.8, facing: 1.05, long: 1.4, reach: 420, speed: 900, size: 17, pierce: 4 },
    // 현상 수배: 표적을 time초 안에 잡으면 사격이 each씩, most번까지 빨라진다. 엘리트와 보스는 blows번 맞히면 잡은 것으로 친다
    // near와 far는 표적이 정해지는 거리
    wanted:   { ...PLAIN, rate: 1, time: 6, each: 0.1, most: 6, blows: 4, near: 110, far: 400 },
  },
  levels: {
    crossbow: [{}, { damage: 0.25, text: '피해 25% 증가' }, { pierce: 1, text: '몬스터를 한 마리 더 꿰뚫습니다' }, { damage: 0.3, text: '피해 30% 증가' }, FORK],
    chase: [{}, { damage: 0.3, text: '피해 30% 증가' }, { quick: 0.15, text: '대시 쿨타임 15% 감소' }, { damage: 0.35, text: '피해 35% 증가' }, FORK],
    wanted: [{}, { each: 0.02, text: '표적을 잡을 때마다 빨라지는 양이 2% 늘어납니다' }, { time: 1.5, text: '표적을 쫓는 시간이 1.5초 늘어납니다' }, { each: 0.03, text: '표적을 잡을 때마다 빨라지는 양이 3% 늘어납니다' }, FORK],
  },
  forks: {
    crossbow: [
      { name: '쌍석궁', twin: 0.7, text: '가까운 다른 몬스터에게도 70%의 피해로 한 발을 함께 쏩니다' },
      { name: '굵은 화살', blast: 78, boom: 0.6, damage: 0.15, text: '피해가 15% 늘고, 표적을 맞히면 둘레까지 터집니다' },
    ],
    chase: [
      { name: '매복', ambush: 1, text: '대시한 뒤 처음 쏘는 한 발의 피해가 두 배가 됩니다' },
      { name: '끈질긴 추적', again: 1, text: '표적을 잡는 순간 대시가 바로 다시 찹니다' },
    ],
    wanted: [
      { name: '거물', bigger: 0.5, top: 1, text: '엘리트와 보스가 표적일 때 50% 더 아프게 쏘고, 엘리트를 잡으면 사격이 끝까지 빨라집니다' },
      { name: '떼 수배', crowd: 2, text: '표적이 세 마리씩 생깁니다' },
    ],
  },
  promotions: {
    // 붉은 명단: 표적이 more마리, 빨라지는 횟수가 steps번 는다
    redlist:    { name: '붉은 명단', goals: { level: 10, chain: 10 }, look: 'redlist', bonus: 0.1, more: 1, steps: 4 },
    // 거물 사냥꾼: nth번째 사격마다 모두 꿰뚫는 큰 화살(heavy배). 엘리트와 보스에게 tough만큼 더
    gamehunter: { name: '거물 사냥꾼', goals: { level: 10, bounties: 30 }, look: 'gamehunter', bonus: 0.15, nth: 3, heavy: 2, tough: 0.3 },
  },
  ultimates: {
    redlist:    { name: '총수배령', ...PLAIN, rate: 1.25, big: 0.8, time: 5, every: 0.09, reach: 520, text: '5초 동안 화면의 모든 몬스터가 표적이 되고, 화살이 표적마다 쏟아집니다' },
    gamehunter: { name: '생사 불문', ...PLAIN, rate: 1.7, big: 0.85, time: 3.2, every: 0.15, reach: 560, blast: 74, text: '가장 튼튼한 몬스터에게 터지는 화살을 3초 동안 퍼붓습니다' },
  },
  special: { skills: ['chase'], damage: 0.15, text: '추적 사격 피해 15% 증가' },
  rival: { stats: { strength: 7.5, health: 9 } },
});

/* ---------- 팔크: 갑옷 벗는 기사 ---------- */
recruit({ id: 'falk', tier: 'epic',
  hero: { name: '팔크', element: 'none', job: 'armorknight', strength: 9.5, health: 10, speed: 6.5, magic: 0, defense: 0, haste: 0,
    text: '갑옷이 많으면 무겁고 세게, 없으면 빠르게 벱니다. 대시할 때마다 갑옷 한 겹을 터뜨리고, 싸워서 다시 입습니다.' },
  job: { name: '갑옷 기사', type: 'physical', bonus: 0.2, skills: ['sunder', 'shed', 'plates'], start: ['sunder', 'shed'], learn: 'plates', focus: ['sunder', 'shed', 'plates'],
    promotions: ['ironfort', 'bareblade'], text: '갑옷을 지킬지 터뜨릴지 고르며 싸웁니다. 갑옷이 없을 때가 가장 빠르지만 가장 위험합니다.' },
  skills: {
    // 대검: 갑옷이 없을 때 interval, 한 겹마다 slow초씩 느려진다. 피해는 (bare + 겹 x heavy)배, 닿는 거리는 한 겹마다 longer만큼 는다
    sunder: { ...PLAIN, interval: 0.72, slow: 0.27, rate: 1, bare: 0.62, heavy: 0.27, reach: 104, longer: 9, angle: 130 },
    // 벗어 던지기: 떠난 자리에서 wait초 뒤 blast 안이 터진다. 갑옷이 없으면 대시가 empty초 만에 찬다
    shed:   { ...PLAIN, rate: 1.7, blast: 105, wait: 0.16, empty: 2.2, shards: 7 },
    // 갑옷 네 겹: 배우기 전에는 few겹, 배우면 most겹. need마리를 잡으면 한 겹을 입는다. 큰 몬스터는 다섯으로, 보스는 체력 1%마다 boss로 친다
    plates: { ...PLAIN, rate: 1.1, few: 2, most: 4, need: 26, boss: 5, thorn: 120 },
  },
  levels: {
    sunder: [{}, { damage: 0.25, text: '피해 25% 증가' }, { reach: 0.12, text: '닿는 거리 12% 증가' }, { damage: 0.3, text: '피해 30% 증가' }, FORK],
    shed: [{}, { damage: 0.3, text: '피해 30% 증가' }, { blast: 0.2, text: '터지는 범위 20% 증가' }, { damage: 0.35, text: '피해 35% 증가' }, FORK],
    plates: [{}, { less: 2, text: '2마리 덜 잡아도 갑옷을 입습니다' }, { guard: 0.05, text: '갑옷 한 겹마다 공격 피해가 5% 늘어납니다' }, { less: 3, text: '3마리 덜 잡아도 갑옷을 입습니다' }, FORK],
  },
  forks: {
    sunder: [
      { name: '무거운 길', weight: 0.1, text: '갑옷 한 겹마다 대검의 피해가 10%씩 더 늘어납니다' },
      { name: '가벼운 길', light: 0.11, text: '벗은 갑옷 한 겹마다 대검이 11%씩 더 빨라집니다' },
    ],
    shed: [
      { name: '날아가는 조각', scatter: 0.7, text: '터진 갑옷의 조각 일곱 개가 사방으로 날아가 꿰뚫습니다' },
      { name: '아끼기', keep: 0.55, text: '대시해도 갑옷이 떨어지지 않습니다. 떠난 자리는 55%의 피해로 터집니다' },
    ],
    plates: [
      { name: '가시 갑옷', thorns: 2.2, text: '갑옷이 공격을 막을 때 가시가 솟아 둘레의 몬스터를 크게 찌릅니다' },
      { name: '빠른 대장간', less: 6, text: '6마리 덜 잡아도 갑옷을 입습니다' },
    ],
  },
  promotions: {
    // 강철 요새: 갑옷이 plus겹 더, 방어 +defense
    ironfort:  { name: '강철 요새', goals: { level: 10, plated: 18 }, look: 'ironfort', bonus: 0.05, plus: 2, defense: 1 },
    // 맨몸의 검: 갑옷이 없으면 공격이 rush만큼, 이동이 run만큼 빨라진다
    bareblade: { name: '맨몸의 검', goals: { level: 10, bare: 35 }, look: 'bareblade', bonus: 0, rush: 0.1, run: 0.12 },
  },
  ultimates: {
    ironfort:  { name: '완전 무장', ...PLAIN, rate: 3.4, big: 0.9, time: 6, every: 1, reach: 175, block: true, more: 0, most: 0, text: '6초 동안 모든 공격을 막고, 1초마다 땅을 울리는 일격을 내리칩니다' },
    bareblade: { name: '해방', ...PLAIN, rate: 2.6, each: 1.1, cut: 1, big: 0.9, time: 5, every: 0.16, blast: 210, reach: 170, text: '입고 있던 갑옷을 모두 터뜨리고, 5초 동안 눈에 보이지 않을 만큼 빠르게 벱니다' },
  },
  special: { skills: ['shed'], damage: 0.15, text: '벗어 던지기 피해 15% 증가' },
  rival: { stats: { strength: 10, health: 11 } },
});

/* ---------- 피오레: 곡예 도적 ---------- */
recruit({ id: 'fiore', tier: 'rare',
  hero: { name: '피오레', element: 'none', job: 'acrobat', strength: 12, health: 13, speed: 9, magic: 0, defense: 1, haste: 0,
    text: '몬스터를 징검다리처럼 밟고 건너갑니다. 밟을 때마다 대시가 다시 차고, 오래 이어 밟으면 단도가 쏟아집니다.' },
  job: { name: '곡예 도적', type: 'physical', bonus: 0.2, skills: ['stiletto', 'hop', 'bladerain'], start: ['stiletto', 'hop'], learn: 'bladerain', focus: ['stiletto', 'hop', 'bladerain'],
    promotions: ['rooftop', 'knifestorm'], text: '몬스터 쪽으로 대시해 밟으세요. 같은 몬스터는 이어 밟는 동안 한 번만 밟을 수 있습니다.' },
  skills: {
    stiletto:  { ...PLAIN, interval: 0.55, rate: 1, reach: 112, fan: 0.5, spread: 0.3, push: 0.9, fly: 270, speed: 760, size: 11 },
    // 밟고 뛰기: 대시가 끝날 때 snap 안의 몬스터를 밟는다. blast는 밟은 충격, next초 안에 다시 밟아야 이어진다. safe초 동안은 떠 있어 맞지 않는다. 밟은 충격에 닿은 몬스터는 stun초 멈춘다
    hop:       { ...PLAIN, rate: 2, snap: 50, blast: 68, next: 1.5, safe: 0.6, stun: 0.9, high: 46 },
    // 칼비: need번 이상 이어 밟고 내려오면 radius 안에 쏟아진다. 더 밟은 한 번마다 more만큼 세진다
    bladerain: { ...PLAIN, rate: 3, need: 3, radius: 145, more: 0.12, most: 8 },
  },
  levels: {
    stiletto: [{}, { damage: 0.25, text: '피해 25% 증가' }, { faster: 0.15, text: '쿨타임 15% 감소' }, { damage: 0.3, text: '피해 30% 증가' }, FORK],
    hop: [{}, { damage: 0.3, text: '피해 30% 증가' }, { wide: 0.25, text: '밟은 충격이 25% 넓어집니다' }, { damage: 0.35, text: '피해 35% 증가' }, FORK],
    bladerain: [{}, { damage: 0.3, text: '피해 30% 증가' }, { wide: 0.2, text: '쏟아지는 범위 20% 증가' }, { damage: 0.35, text: '피해 35% 증가' }, FORK],
  },
  forks: {
    stiletto: [
      { name: '던지는 단도', toss: 2, text: '단도를 멀리 던져 몬스터를 두 마리까지 꿰뚫습니다' },
      { name: '등 찌르기', behind: 1, text: '몬스터를 밟은 뒤 2초 동안 단도의 피해가 두 배가 됩니다' },
    ],
    hop: [
      { name: '세게 밟기', stomp: 0.6, hard: 0.5, text: '밟은 충격이 60% 넓어지고 피해가 50% 늘어납니다' },
      { name: '멀리 뛰기', leap: 0.1, text: '이어 밟을 때마다 대시가 10%씩, 60%까지 멀어집니다' },
    ],
    bladerain: [
      { name: '이어 뛰기', fewer: 1, damage: -0.3, text: '두 번만 밟아도 칼비가 쏟아집니다. 피해는 조금 줄어듭니다' },
      { name: '끝없는 묘기', grow: 0.12, text: '세 번보다 더 밟을 때마다 칼비가 12%씩, 두 배까지 넓어집니다' },
    ],
  },
  promotions: {
    // 지붕 위의 그림자: 이어 밟는 시간이 linger초 늘고, 한 번 밟을 때마다 피해가 rhythm씩 best까지 오른다
    rooftop:    { name: '지붕 위의 그림자', goals: { level: 10, hops: 10 }, look: 'rooftop', bonus: 0.1, linger: 0.6, rhythm: 0.04, best: 0.4 },
    // 칼날 소나기: 밟을 때마다 단도 knives자루가 사방으로 날아간다
    knifestorm: { name: '칼날 소나기', goals: { level: 10, rained: 12 }, look: 'knifestorm', bonus: 0.2, knives: 8 },
  },
  ultimates: {
    rooftop:    { name: '공중 묘기', ...PLAIN, rate: 2.2, big: 0.8, time: 3, every: 0.18, count: 12, reach: 420, blast: 85, still: true, text: '몬스터 열둘을 차례로 밟고 다닙니다. 그동안 맞지 않습니다' },
    knifestorm: { name: '천 개의 단도', ...PLAIN, rate: 0.95, big: 0.8, time: 4.5, every: 0.07, reach: 400, blast: 60, text: '4초 넘게 화면 가득 단도가 쏟아집니다' },
  },
  special: { skills: ['hop'], damage: 0.15, text: '밟고 뛰기 피해 15% 증가' },
  rival: { stats: { strength: 11, health: 13 } },
});
