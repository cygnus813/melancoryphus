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

/* ---------- 드루소: 검투사 ---------- */
recruit({ id: 'druso', tier: 'rare',
  hero: { name: '드루소', element: 'none', job: 'arenafighter', strength: 9.5, health: 12, speed: 7, magic: 0, defense: 1, haste: 0,
    text: '떼 가운데에서 버틸수록 강해집니다. 둘러싸일수록 공격이 빨라지고, 환호가 가득 차면 크게 돌아 벱니다.' },
  job: { name: '검투사', type: 'physical', bonus: 0.2, skills: ['gladius', 'charger', 'cheer'], start: ['gladius', 'charger'], learn: 'cheer', focus: ['gladius', 'charger', 'cheer'],
    promotions: ['undefeated', 'crowdking'], text: '발밑의 금빛 원 안에 몬스터를 많이 두세요. 위험해지면 대시로 밀쳐 자리를 만듭니다.' },
  skills: {
    // 검투: ring 안의 몬스터 한 마리마다 each씩, most마리까지 빨라진다
    gladius: { ...PLAIN, interval: 1.2, rate: 0.68, reach: 104, angle: 150, ring: 150, each: 0.08, most: 8 },
    // 밀고 들어가기: 대시가 끝날 때 blast 안을 밀친다. call은 도발이 부르는 거리
    charger: { ...PLAIN, rate: 1.3, blast: 115, push: 2.2, call: 270 },
    // 환호: 원 안에 few마리부터 한 마리가 1초에 fill씩 채운다(busy마리까지). 적으면 1초에 fade씩 준다
    cheer:   { ...PLAIN, rate: 2.6, radius: 185, few: 3, fill: 0.026, busy: 10, fade: 0.05 },
  },
  levels: {
    gladius: [{}, { damage: 0.25, text: '피해 25% 증가' }, { reach: 0.12, text: '닿는 거리 12% 증가' }, { damage: 0.3, text: '피해 30% 증가' }, FORK],
    charger: [{}, { damage: 0.3, text: '피해 30% 증가' }, { wide: 0.2, text: '밀치는 범위 20% 증가' }, { damage: 0.35, text: '피해 35% 증가' }, FORK],
    cheer: [{}, { damage: 0.3, text: '피해 30% 증가' }, { faster: 0.2, text: '환호가 20% 빨리 찹니다' }, { damage: 0.35, text: '피해 35% 증가' }, FORK],
  },
  forks: {
    gladius: [
      { name: '넓은 무대', stage: 0.45, text: '몬스터를 세는 원이 45% 넓어집니다' },
      { name: '일대일', duel: 6, text: '원 안에 몬스터가 하나뿐이거나 보스가 있으면 여섯 마리가 있는 것처럼 빨라집니다' },
    ],
    charger: [
      { name: '도발', taunt: 1, text: '밀치는 대신 둘레의 몬스터를 불러 모으고, 환호가 10% 찹니다' },
      { name: '방패 치기', bash: 1.3, text: '맞은 몬스터가 1.3초 동안 멈춥니다' },
    ],
    cheer: [
      { name: '앙코르', encore: 0.75, text: '환호가 터지면 75%의 피해로 한 번 더 돕니다' },
      { name: '피의 환호', blood: 1.5, text: '환호에 맞은 몬스터 수만큼 체력을 되찾습니다' },
    ],
  },
  promotions: {
    undefeated: { name: '무패의 영웅', goals: { level: 10, ringed: 25 }, look: 'undefeated', bonus: 0.05, defense: 1, pride: 0.02 }, // 원 안의 한 마리마다 피해 pride
    crowdking:  { name: '관중의 왕', goals: { level: 10, cheers: 6 }, look: 'crowdking', bonus: 0.05, loud: 0.15, grand: 0.1 },      // 환호가 loud만큼 빨리 차고 grand만큼 넓다
  },
  ultimates: {
    undefeated: { name: '결승전', ...PLAIN, rate: 1.3, big: 0.8, time: 6, every: 0.55, radius: 260, twice: 2, text: '6초 동안 둥근 경기장이 펼쳐집니다. 안의 몬스터를 두 배로 세고, 경기장이 계속 울려 피해를 줍니다' },
    crowdking:  { name: '열광', ...PLAIN, rate: 1, big: 0.8, time: 4.5, every: 0.075, reach: 400, blast: 62, text: '4초 넘게 관중석에서 무기가 쏟아집니다' },
  },
  special: { skills: ['cheer'], damage: 0.15, text: '환호 피해 15% 증가' },
  rival: { stats: { strength: 9, health: 12 } },
});

/* ---------- 에드릭: 깃발 기사 ---------- */
recruit({ id: 'edric', tier: 'rare',
  hero: { name: '에드릭', element: 'none', job: 'bannerman', strength: 9.5, health: 11, speed: 7, magic: 0, defense: 1, haste: 0,
    text: '깃발을 꽂은 땅을 지키며 싸웁니다. 깃발 땅에서는 둘레를 모두 찌르고, 오래 버틸수록 강해집니다.' },
  job: { name: '깃발 기사', type: 'physical', bonus: 0.2, skills: ['pike', 'plant', 'morale'], start: ['pike', 'plant'], learn: 'morale', focus: ['pike', 'plant', 'morale'],
    promotions: ['vanguard', 'bulwark'], text: '초록 원이 깃발 땅입니다. 대시하면 깃발이 따라와 새 자리에 꽂힙니다.' },
  skills: {
    // 깃대 창: 깃발 땅 안에서는 round 안을 모두, 밖에서는 reach까지 앞만
    pike:   { ...PLAIN, interval: 1.3, rate: 0.8, reach: 165, half: 22, angle: 120, round: 132 },
    // 깃발 꽂기: land가 깃발 땅의 반지름. cast는 깃발 던지기의 거리
    plant:  { ...PLAIN, rate: 1.4, land: 150, push: 1.4, cast: 200 },
    // 기세: 깃발 땅에서 1초마다 한 칸. 한 칸에 each씩
    morale: { ...PLAIN, rate: 1, each: 0.08, most: 5 },
  },
  levels: {
    pike: [{}, { damage: 0.25, text: '피해 25% 증가' }, { faster: 0.12, text: '쿨타임 12% 감소' }, { damage: 0.3, text: '피해 30% 증가' }, FORK],
    plant: [{}, { damage: 0.3, text: '피해 30% 증가' }, { wide: 0.15, text: '깃발 땅이 15% 넓어집니다' }, { damage: 0.35, text: '피해 35% 증가' }, FORK],
    morale: [{}, { each: 0.02, text: '한 칸마다 피해가 2% 더 오릅니다' }, { top: 1, text: '기세가 한 칸 더 쌓입니다' }, { each: 0.02, text: '한 칸마다 피해가 2% 더 오릅니다' }, FORK],
  },
  forks: {
    pike: [
      { name: '긴 창', long: 0.35, text: '앞으로 35% 더 멀리 찌르고, 깃발 땅에서 둘레를 찌를 때도 15% 넓어집니다' },
      { name: '쓸어 치기', sweep: 0.8, text: '깃발 땅 밖에서도 80%의 피해로 둘레를 모두 벱니다' },
    ],
    plant: [
      { name: '두 깃발', two: 1, text: '앞서 꽂은 깃발도 하나 남아 깃발 땅이 두 곳이 됩니다' },
      { name: '깃발 던지기', thrown: 1, damage: 0.3, text: '대시하는 순간 깃발이 앞으로 날아가 먼저 꽂히고, 피해가 30% 늘어납니다' },
    ],
    morale: [
      { name: '행군', march: 1, text: '깃발을 옮겨도 기세가 줄지 않습니다' },
      { name: '사수', hold: 5, text: '같은 깃발을 지키면 기세가 다섯 칸 더 쌓입니다' },
    ],
  },
  promotions: {
    vanguard: { name: '진격의 깃발', goals: { level: 10, flags: 25 }, look: 'vanguard', bonus: 0.05, quick: 0.2, quake: 0.5 }, // 대시가 quick만큼 빨리 차고 꽂는 피해 +quake
    bulwark:  { name: '마지막 보루', goals: { level: 10, holds: 20 }, look: 'bulwark', bonus: 0.05, defense: 1, domain: 0.25 }, // 깃발 땅 +domain
  },
  ultimates: {
    vanguard: { name: '전군 진격', ...PLAIN, rate: 1.15, big: 0.8, time: 4, every: 0.1, speed: 560, reach: 460, size: 30, text: '4초 동안 깃발을 따라 병사들이 달려 나가며 몬스터를 꿰뚫습니다' },
    bulwark:  { name: '불멸의 깃발', ...PLAIN, rate: 2, big: 0.85, time: 6, every: 0.75, radius: 215, heal: 0.03, text: '발밑에 거대한 깃발을 꽂습니다. 6초 동안 깃발 땅 안에서는 맞지 않고 체력을 되찾으며, 땅이 계속 울립니다' },
  },
  special: { skills: ['plant'], damage: 0.15, text: '깃발 꽂기 피해 15% 증가' },
  rival: { stats: { strength: 13, health: 11 } },
});

/* ---------- 데인: 떠돌이 용병 ---------- */
recruit({ id: 'dane', tier: 'rare',
  hero: { name: '데인', element: 'none', job: 'freelance', strength: 10, health: 10, speed: 8, magic: 0, defense: 0, haste: 0,
    text: '몬스터가 떨어뜨린 무기를 주워 씁니다. 무기마다 싸우는 법이 다르고, 몇 번 쓰면 부서집니다.' },
  job: { name: '떠돌이 용병', type: 'physical', bonus: 0.2, skills: ['arms', 'grab', 'lastblow'], start: ['arms', 'grab'], learn: 'lastblow', focus: ['arms', 'grab', 'lastblow'],
    promotions: ['armsmaster', 'breaker'], text: '떨어진 무기 위로 대시하면 바꿔 들고, 쓰던 무기는 던집니다. 맨손일 때는 걸어가도 줍습니다.' },
  skills: {
    // 주운 무기: uses번 쓰면 부서진다. 몬스터 drop마리마다 하나가 떨어지고 땅에는 ground개까지
    arms:   { ...PLAIN, interval: 1.1, rate: 1.15, reach: 118, angle: 150, uses: 12, drop: 12, ground: 3, late: 9,
      kinds: { sword: { name: '검', interval: 1.05, rate: 1, reach: 122, angle: 160 }, spear: { name: '창', interval: 1.1, rate: 1.1, reach: 195, half: 24 }, axe: { name: '도끼', interval: 1.55, rate: 1.9, reach: 112, angle: 210, push: 1.4 }, xbow: { name: '석궁', interval: 0.95, rate: 1.05, reach: 320, pierce: 3 }, fist: { name: '맨손', interval: 0.8, rate: 0.5, reach: 84, angle: 100 } } },
    // 집어 들기: 대시로 near 안을 지나면 줍고, 쓰던 것을 던진다
    grab:   { ...PLAIN, rate: 2.2, near: 50, reach: 340, speed: 720, size: 22, pierce: 1 },
    lastblow: { ...PLAIN, rate: 3.2, blast: 125, shards: 8 },
  },
  levels: {
    arms: [{}, { damage: 0.25, text: '피해 25% 증가' }, { faster: 0.12, text: '쿨타임 12% 감소' }, { damage: 0.3, text: '피해 30% 증가' }, FORK],
    grab: [{}, { damage: 0.3, text: '피해 30% 증가' }, { luck: 2, text: '몬스터를 두 마리 덜 잡아도 무기가 떨어집니다' }, { damage: 0.35, text: '피해 35% 증가' }, FORK],
    lastblow: [{}, { damage: 0.3, text: '피해 30% 증가' }, { wide: 0.2, text: '터지는 범위 20% 증가' }, { damage: 0.35, text: '피해 35% 증가' }, FORK],
  },
  forks: {
    arms: [
      { name: '튼튼한 손', uses: 6, text: '무기를 여섯 번 더 쓸 수 있습니다' },
      { name: '거친 손', uses: -4, damage: 0.4, text: '무기가 네 번 일찍 부서지지만 피해가 40% 늘어납니다' },
    ],
    grab: [
      { name: '멀리 던지기', far: 9, text: '던진 무기가 모든 몬스터를 꿰뚫고 멀리 날아갑니다' },
      { name: '두 자루', spare: 1, text: '무기 하나를 등에 메고 다니다가, 든 것이 부서지면 바로 바꿔 듭니다' },
    ],
    lastblow: [
      { name: '파편', shards: 0.6, text: '부서진 무기의 조각 여덟 개가 사방으로 튀어 꿰뚫습니다' },
      { name: '일부러 부수기', smash: 0.75, text: '던진 무기도 맞은 자리에서 75%의 피해로 터집니다' },
    ],
  },
  promotions: {
    armsmaster: { name: '무기의 달인', goals: { level: 10, four: 15 }, look: 'armsmaster', bonus: 0.15, uses: 4, fresh: 0.35 }, // 새로 든 무기의 처음 네 번은 fresh만큼 더
    breaker:    { name: '부수는 자', goals: { level: 10, broken: 8 }, look: 'breaker', bonus: 0.2, crash: 0.7, wide: 0.2 },     // 마지막 일격 피해 +crash, 범위 +wide
  },
  ultimates: {
    armsmaster: { name: '무기고', ...PLAIN, rate: 1.35, big: 0.8, time: 5, every: 0.17, reach: 210, text: '5초 동안 네 가지 무기를 한꺼번에 휘두릅니다' },
    breaker:    { name: '전부 던져', ...PLAIN, rate: 1.25, big: 0.8, time: 4, every: 0.09, reach: 430, blast: 72, text: '4초 동안 무기를 쏟아지듯 던져 모두 터뜨립니다' },
  },
  special: { skills: ['lastblow'], damage: 0.15, text: '마지막 일격 피해 15% 증가' },
  rival: { stats: { strength: 10, health: 10 } },
});

/* ---------- 라몬: 투우사 ---------- */
recruit({ id: 'ramon', tier: 'epic',
  hero: { name: '라몬', element: 'none', job: 'matador', strength: 11, health: 11, speed: 9, magic: 0, defense: 0, haste: 0,
    text: '몬스터를 스쳐 지나며 벱니다. 맞기 직전에 대시하면 올레! 세 번 비키면 마지막 칼을 꽂습니다.' },
  job: { name: '투우사', type: 'physical', bonus: 0.2, skills: ['cape', 'ole', 'estoque'], start: ['cape', 'ole'], learn: 'estoque', focus: ['cape', 'ole', 'estoque'],
    promotions: ['redcape', 'silverblade'], text: '망토가 노랗게 번쩍이면 비켜야 할 때입니다. 그때 대시하면 그 공격을 피하고 몬스터를 멈춥니다.' },
  skills: {
    // 망토: near만큼 스친 몬스터를 벤다. 같은 몬스터는 again초에 한 번. 아무도 없으면 poke초마다 찌르기
    cape:    { ...PLAIN, interval: 0.16, rate: 0.56, near: 62, again: 1.1, poke: 1.5, weak: 0.5, reach: 150, half: 18, angle: 200 },
    // 올레: 공격이 닿기 soon초 전부터. stun초 멈춘다
    ole:     { ...PLAIN, rate: 1.6, soon: 0.4, stun: 1.5, safe: 0.5, radius: 105, hurl: 95 },
    estoque: { ...PLAIN, rate: 6.5, need: 3, reach: 210, half: 26, long: 430 },
  },
  levels: {
    cape: [{}, { damage: 0.25, text: '피해 25% 증가' }, { swift: 0.15, text: '같은 몬스터를 15% 더 자주 벱니다' }, { damage: 0.3, text: '피해 30% 증가' }, FORK],
    ole: [{}, { damage: 0.3, text: '피해 30% 증가' }, { quick: 0.15, text: '대시 쿨타임 15% 감소' }, { damage: 0.35, text: '피해 35% 증가' }, FORK],
    estoque: [{}, { damage: 0.3, text: '피해 30% 증가' }, { reach: 0.2, text: '닿는 거리 20% 증가' }, { damage: 0.35, text: '피해 35% 증가' }, FORK],
  },
  forks: {
    cape: [
      { name: '넓은 망토', wide: 0.45, text: '45% 더 멀리 있는 몬스터도 벱니다' },
      { name: '목숨 건 춤', close: 0.3, edge: 1, text: '30% 더 가까워야 베지만 피해가 두 배입니다' },
    ],
    ole: [
      { name: '돌려세우기', turn: 1.8, text: '속은 몬스터가 둘레의 몬스터를 들이받아 크게 다치게 합니다' },
      { name: '박수', clap: 1, text: '올레에 성공하면 대시가 바로 다시 찹니다' },
    ],
    estoque: [
      { name: '꿰뚫는 칼', line: 1, text: '마지막 칼이 먼 곳까지 한 줄을 모두 꿰뚫습니다' },
      { name: '심장', heart: 0.8, text: '엘리트와 보스에게 주는 피해가 80% 늘어납니다' },
    ],
  },
  promotions: {
    redcape:     { name: '붉은 망토', goals: { level: 10, grazes: 120 }, look: 'redcape', bonus: 0.05, flow: 0.2 },      // 같은 몬스터를 flow만큼 더 자주
    silverblade: { name: '은빛 칼', goals: { level: 10, estocs: 4 }, look: 'silverblade', bonus: 0.1, fewer: 1, keen: 0.25 }, // 두 번만 비켜도, 피해 +keen
  },
  ultimates: {
    redcape:     { name: '투우장', ...PLAIN, rate: 1.25, big: 0.8, time: 5, every: 0.28, radius: 240, text: '5초 동안 모든 몬스터가 망토를 향해 달려들고, 망토가 그들을 벱니다. 그동안 맞지 않습니다' },
    silverblade: { name: '진실의 순간', ...PLAIN, rate: 13, ring: 3.2, big: 1, time: 1.1, reach: 620, blast: 150, still: true, text: '가장 센 몬스터에게 달려들어 마지막 칼을 꽂습니다' },
  },
  special: { skills: ['estoque'], damage: 0.15, text: '마지막 칼 피해 15% 증가' },
  rival: { stats: { strength: 14, health: 11 } },
});

/* ---------- 로덴: 마검의 주인 ---------- */
recruit({ id: 'roden', tier: 'legend',
  hero: { name: '로덴', element: 'dark', job: 'cursedblade', strength: 11.5, health: 12, speed: 8, magic: 0, defense: 1, haste: 0,
    text: '굶주린 마검을 먹입니다. 쉬지 않고 잡으면 칼이 커지고, 배가 비면 칼이 주인을 뭅니다.' },
  job: { name: '마검사', type: 'physical', bonus: 0.2, skills: ['hungry', 'pull', 'feast'], start: ['hungry', 'pull'], learn: 'feast', focus: ['hungry', 'pull', 'feast'],
    promotions: ['devoured', 'mastered'], text: '머리 위의 붉은 줄이 칼의 배입니다. 대시하면 칼이 가까운 떼로 이끕니다.' },
  skills: {
    // 굶주린 칼: 배(0~full)만큼 reach가 longer까지, 피해가 fatter까지 는다. idle초 동안 못 잡으면 1초에 starve씩 준다. 비면 every초마다 체력의 bite를 문다
    hungry: { ...PLAIN, element: 'dark', interval: 1.2, rate: 0.82, reach: 114, angle: 170, full: 30, start: 10, longer: 60, fatter: 0.5, idle: 2.5, starve: 1.1, every: 2, bite: 0.03, big: 10, boss: 1.5 },
    pull:   { ...PLAIN, element: 'dark', rate: 1.6, sense: 360, size: 48 },
    feast:  { ...PLAIN, element: 'dark', rate: 4, time: 5, grow: 0.7, fury: 0.4, haste: 0.25, blast: 220 },
  },
  levels: {
    hungry: [{}, { damage: 0.25, text: '피해 25% 증가' }, { faster: 0.12, text: '쿨타임 12% 감소' }, { damage: 0.3, text: '피해 30% 증가' }, FORK],
    pull: [{}, { damage: 0.3, text: '피해 30% 증가' }, { wide: 0.25, text: '길의 몬스터를 25% 넓게 벱니다' }, { damage: 0.35, text: '피해 35% 증가' }, FORK],
    feast: [{}, { longer: 0.8, text: '포식이 0.8초 길어집니다' }, { rage: 0.1, text: '포식 동안 피해가 10% 더 늘어납니다' }, { longer: 1, text: '포식이 1초 길어집니다' }, FORK],
  },
  forks: {
    hungry: [
      { name: '대식', glut: 0.35, rush: 0.5, text: '칼이 배부를 때 35% 더 커지지만 배가 50% 빨리 꺼집니다' },
      { name: '길들이기', tame: 1, text: '배가 비어도 칼이 주인을 물지 않고, 배가 절반 느리게 꺼집니다' },
    ],
    pull: [
      { name: '집어삼키기', eat: 3, text: '길에 있는 일반 몬스터 하나를 바로 먹어 치우고 세 마리만큼 배를 채웁니다' },
      { name: '고삐', rein: 1, quick: 0.3, text: '내가 고른 방향으로 대시하고, 대시 쿨타임이 30% 줄어듭니다' },
    ],
    feast: [
      { name: '끝없는 식탐', endless: 0.12, text: '포식 동안 잡을 때마다 시간이 0.12초씩, 5초까지 늘어납니다' },
      { name: '마지막 한 입', bite: 1, text: '포식이 끝날 때 칼이 둘레를 크게 물어뜯습니다' },
    ],
  },
  promotions: {
    devoured: { name: '마검에 먹힌 자', goals: { level: 10, feasts: 3 }, look: 'devoured', bonus: 0.1, glee: 1.5 },            // 포식이 glee초 길다
    mastered: { name: '마검을 이긴 자', goals: { level: 10, fed: 90 }, look: 'mastered', bonus: 0.05, calm: true, sip: 8 },       // 물지 않고, 먹이 sip만큼마다 체력 1
  },
  ultimates: {
    devoured: { name: '마검 해방', ...PLAIN, element: 'dark', rate: 1.5, big: 0.8, time: 4.2, turn: 0.85, reach: 400, text: '4초 동안 칼이 화면을 가로지를 만큼 커져 빙글빙글 돕니다' },
    mastered: { name: '복종', ...PLAIN, element: 'dark', rate: 1.45, big: 0.8, time: 6, speed: 950, size: 46, reach: 480, text: '6초 동안 칼이 손을 떠나 스스로 몬스터를 찾아 벱니다' },
  },
  special: { skills: ['pull'], damage: 0.15, text: '칼이 이끄는 대로 피해 15% 증가' },
  rival: { stats: { strength: 11, health: 11 } },
});
