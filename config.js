// 게임의 숫자는 모두 이 파일에 있습니다. 숫자만 바꿔도 게임이 달라집니다.
const FORK = { fork: true, text: '두 길 중 하나를 고릅니다' }; // 스킬의 5레벨이 갈림길이라는 표시 (CONFIG.forks)
const CONFIG = {
  // 이동 속도 1이 1초에 움직이는 거리. 캐릭터와 몬스터에게 똑같이 적용된다
  speedPerPoint: 14,

  // 보스가 나타나는 시간(초). 보스를 쓰러뜨리면 승리하고 다음 맵이 열린다
  bossAt: 480,

  player: {
    healthPerPoint: 10,  // 체력 1당 최대 체력. 체력 스탯이 올라야만 최대 체력이 늘어난다
    hitCooldown: 0.5,    // 한 번 맞은 뒤 다시 맞지 않는 시간(초)
  },

  // 캐릭터 화면에 보이는 순서
  order: ['johnson', 'jaina', 'gareth', 'nick', 'eleanor', 'mary', 'lena', 'iris', 'corvo', 'nox', 'ruben', 'melissa', 'nerissa', 'gunter', 'orban', 'marta', 'dallae'],
  // 아직 내놓지 않은 캐릭터. 여기에 적으면 캐릭터 목록, 상자, 의상에서 모두 빠진다. 비우면([]) 다시 나온다
  hidden: [],
  // 캐릭터: 시작 스탯과 속성, 직업. 직업은 캐릭터마다 하나로 정해져 있다
  characters: {
    johnson: { name: '존슨', element: 'none', job: 'warrior',
      strength: 9, health: 10, speed: 7, magic: 4, defense: 0, haste: -0.2,
      text: '공격은 느리지만 체력이 높습니다. 속성 스킬이 없는 대신 모든 피해가 크고, 스킬이 5레벨이 되면 크게 세집니다.' },
    nick: { name: '닉', element: 'electric', job: 'thunder',
      strength: 8, health: 7, speed: 9, magic: 5, defense: 0, haste: 0.1,
      text: '빠르게 움직입니다. 몸이 약해서 치고 빠져야 합니다.' },
    jaina: { name: '줄리', element: 'fire', job: 'mage',
      strength: 4, health: 7, speed: 7, magic: 13.2, defense: 0, haste: 0,
      text: '마력이 가장 높습니다. 몸이 약해서 거리를 벌려야 합니다.' },
    eleanor: { name: '엘레노어', element: 'wind', job: 'ranger',
      strength: 9, health: 9, speed: 7, magic: 9, defense: 0, haste: 0.25,
      text: '엘프입니다. 화살을 빠르게 쏘며 멀리 떨어져 싸웁니다.' },
    gareth: { name: '가레스', element: 'none', job: 'knight',
      strength: 8.6, health: 7, speed: 6, magic: 0, defense: 2, haste: -0.2,
      text: '갑옷이 두껍고 창이 묵직하지만 발이 느립니다.' },
    lena: { name: '레나', element: 'dark', job: 'executor',
      strength: 13, health: 12, speed: 7, magic: 2, defense: 0, haste: -0.1,
      text: '체력을 걸고 싸웁니다. 체력이 줄어들수록 위험하지만 강해집니다.' },
    mary: { name: '메리', element: 'dark', job: 'summoner',
      strength: 3, health: 8, speed: 7, magic: 13, defense: 0, haste: 0,
      text: '혼자서는 공격이 약하지만, 인형이 대신 싸워 줍니다.' },
    iris: { name: '이리스', element: 'ice', job: 'thrower',
      strength: 6.4, health: 7, speed: 8, magic: 8, defense: 0, haste: 0,
      text: '여러 마리를 한꺼번에 때리고 느리게 만듭니다. 한 번의 피해가 낮아서 보스와는 오래 싸워야 합니다.' },
    corvo: { name: '모르텐', element: 'poison', job: 'plaguedoctor',
      strength: 3, health: 7, speed: 7.5, magic: 8, defense: 0, haste: 0,
      text: '바닥에 독을 깔고 몬스터를 끌고 다닙니다. 피해가 천천히 들어가서 빠른 몬스터와 보스에게 약합니다.' },
    nox: { name: '녹스', element: 'dark', job: 'shadow',
      strength: 9.4, health: 6, speed: 9, magic: 4, defense: 0, haste: 0,
      text: '단검으로 표식을 쌓고 대시로 터뜨립니다. 대시가 끝난 뒤 0.5초 동안 피해를 받지 않지만, 몸이 약해서 오래 버티지는 못합니다.' },
    ruben: { name: '루벤', element: 'none', job: 'clockmaker',
      strength: 7.1, health: 7, speed: 7, magic: 4, defense: 0, haste: 0,
      text: '몸 둘레에서 커다란 시곗바늘이 돕니다. 바늘이 오는 때에 맞춰 움직여야 합니다.' },
    melissa: { name: '멜리사', element: 'none', job: 'gardener',
      strength: 3, health: 7, speed: 8, magic: 7.4, defense: 0, haste: 0,
      text: '쓰러진 몬스터의 자리에 식인꽃을 피웁니다. 꽃밭을 지키면 강하지만, 자리를 자주 옮기면 약해집니다.' },
    nerissa: { name: '네리사', element: 'water', job: 'tidecaller',
      strength: 3, health: 14, speed: 8, magic: 10, defense: 2, haste: 0,
      text: '물줄기로 적시고 해일로 쓸어 냅니다. 대시와 해일이 하나라서 방향을 잘 골라야 합니다.' },
    gunter: { name: '군터', element: 'fire', job: 'blacksmith',
      strength: 12, health: 10, speed: 6, magic: 0, defense: 1, haste: 0,
      text: '느리지만 묵직한 망치로 땅을 내리칩니다. 칠수록 망치가 달아올라 세지고, 끝까지 달아오르면 불기둥이 솟습니다.' },
    orban: { name: '오르반', element: 'none', job: 'gravekeeper',
      strength: 6.9, health: 7, speed: 8, magic: 0, defense: 0, haste: 0,
      text: '던진 칼이 땅에 박혀 남습니다. 대시하면 모든 칼이 돌아오며 길에 있는 몬스터를 벱니다.' },
    marta: { name: '마르타', element: 'none', job: 'undertaker',
      strength: 10.4, health: 13, speed: 6.5, magic: 0, defense: 1, haste: 0,
      text: '사슬에 묶인 관을 끌고 다닙니다. 방향을 틀면 관이 크게 휘둘리고, 빠르게 움직이는 관일수록 아픕니다.' },
    dallae: { name: '달래', element: 'none', job: 'maskdancer',
      strength: 6.6, health: 7, speed: 7, magic: 0, defense: 0, haste: 0,
      text: '탈을 바꿔 쓰며 싸웁니다. 백정탈은 크게 베고, 각시탈은 바람으로 밀어내고, 양반탈은 호통으로 몬스터를 묶습니다.' },
  },
  starters: ['johnson', 'jaina'], // 처음부터 쓸 수 있는 캐릭터. 나머지는 잠겨 있다 (상점의 상자에서 나온다)
  plainBonus: 0.2,       // 일반 속성: 모든 피해 +20%

  // 직업: type과 같은 유형의 스킬 피해가 bonus만큼 늘어난다
  // focus: 레벨업 때 이 스킬들 중 하나의 카드가 반드시 나온다 (다 배울 때까지)
  // skills: 첫 번째는 기본 공격, learn은 레벨 3(learnAt이 있으면 그 레벨)에 배우는 스킬(여러 개면 하나만 고르고 나머지는 못 배운다), 나머지는 카드로 배운다. 'element'는 속성마다 다르다
  // promotions: 전직. 마법사는 속성마다 다르다
  jobs: {
    // peak: 스킬이 마지막 레벨이 되면 그 스킬의 피해가 이만큼 늘어난다
    warrior: { name: '전사', type: 'physical', bonus: 0.2, skills: ['slash', 'spin', 'element', 'bolt'], learn: 'spin', peak: 0.5,
      element: { fire: 'flame', electric: 'shock' }, promotions: ['swordsman', 'hunter'],
      text: '칼로 넓게 벱니다.' },
    // 전기 검사: 닉
    thunder: { name: '전기 검사', type: 'physical', bonus: 0.2, skills: ['slash', 'shock', 'spin', 'electric'], learn: 'shock', focus: ['slash', 'shock'],
      promotions: ['gale', 'volt'],
      text: '칼로 베고, 전기 인챈트로 번개를 떨어뜨립니다.' },
    // 궁수: 엘레노어
    ranger:  { name: '궁수', type: 'physical', bonus: 0.2, skills: ['shot', 'spirit', 'power', 'rain'], learn: ['spirit', 'power'], learnAt: 5,
      promotions: ['spiritist', 'marksman'],
      text: '활을 쏩니다. 레벨 5에 정령과 강화 화살 중 하나를 고릅니다.' },
    // 기사: 가레스
    knight:  { name: '기사', type: 'physical', bonus: 0.2, skills: ['lance'],
      promotions: ['paladin', 'guardian'],
      text: '랜스 하나로 길게 꿰뚫습니다. 마법은 쓸 수 없습니다.' },
    // 집행자: 레나. 체력이 below 비율보다 적으면 모든 피해가 rage만큼 늘어난다. kill은 처치할 때 회복하는 체력
    executor: { name: '집행자', type: 'physical', bonus: 0.2, skills: ['reap', 'nova'], learn: 'nova', below: 0.5, rage: 0.25, kill: 1, killBig: 15,
      promotions: ['reaper', 'nightlord'],
      text: '느리고 넓은 대검입니다. 휘두를 때 체력을 조금 쓰고, 처치하면 회복합니다. 체력이 절반 아래면 피해가 25% 늘어납니다.' },
    // 소환사: 메리. start는 처음부터 배우고 시작하는 스킬
    summoner: { name: '소환사', type: 'magic', bonus: 0.2, skills: ['needle', 'doll'], start: ['needle', 'doll'], focus: ['doll', 'needle'],
      promotions: ['puppeteer', 'necromancer'],
      text: '몬스터는 가까이 있는 인형을 먼저 노립니다. 인형의 체력은 계속 줄어들고, 쓰러진 인형은 잠시 뒤 돌아옵니다.' },
    // 서리 투척사: 이리스
    thrower: { name: '서리 투척사', type: 'physical', bonus: 0.2, skills: ['chakram', 'frost'], learn: 'frost', focus: ['chakram', 'frost'],
      promotions: ['cryo', 'dancer'],
      text: '얼음 고리칼을 던집니다. 고리칼은 날아갈 때와 돌아올 때 모두 때립니다.' },
    // 역병 의사: 모르텐
    plaguedoctor: { name: '역병 의사', type: 'magic', bonus: 0.2, skills: ['flask', 'contagion'], learn: 'contagion', focus: ['flask', 'contagion'],
      promotions: ['plague', 'alchemist'],
      text: '독병을 던져 독 웅덩이를 남깁니다. 몬스터를 웅덩이 위로 끌고 다니세요.' },
    // 그림자 암살자: 녹스. active는 대시 대신 쓰는 스킬
    shadow:  { name: '그림자 암살자', type: 'physical', bonus: 0.2, skills: ['dagger', 'brand'], learn: 'brand', focus: ['dagger', 'brand'], active: 'shade',
      promotions: ['shadowlord', 'phantom'],
      text: '대시로 몬스터를 벱니다. 두 번까지 모아 쓰고, 대시로 쓰러뜨리면 그동안 피해를 받지 않습니다.' },
    // 시계공: 루벤
    clockmaker: { name: '시계공', type: 'physical', bonus: 0.2, skills: ['hands', 'bell', 'rewind'], start: ['hands', 'bell'], learn: 'rewind', focus: ['hands', 'bell', 'rewind'],
      promotions: ['tollkeeper', 'mainspring'],
      text: '긴 바늘은 빠르게, 짧은 바늘은 느리지만 세게 벱니다. 두 바늘이 겹치면 시계 안에 종소리가 터집니다.' },
    // 식인꽃 정원사: 멜리사
    gardener: { name: '식인꽃 정원사', type: 'magic', bonus: 0.2, skills: ['seed', 'flower', 'prune'], start: ['seed', 'flower'], learn: 'prune', focus: ['seed', 'flower', 'prune'],
      promotions: ['thornqueen', 'pollinator'],
      text: '씨앗에 맞아 쓰러진 몬스터의 자리에 식인꽃이 핍니다. 꽃은 가까운 몬스터를 물고, 먹을수록 자랍니다.' },
    // 파도술사: 네리사
    tidecaller: { name: '파도술사', type: 'magic', bonus: 0.2, skills: ['stream', 'tide', 'ebb'], start: ['stream', 'tide'], learn: 'ebb', focus: ['stream', 'tide', 'ebb'],
      promotions: ['tidequeen', 'abyssal'],
      text: '물줄기에 맞은 몬스터는 젖습니다. 대시할 때마다 그쪽으로 해일이 나가고, 젖은 몬스터는 더 크게 다칩니다.' },
    // 지옥 대장장이: 군터. active는 대시 대신 쓰는 스킬
    blacksmith: { name: '지옥 대장장이', type: 'physical', bonus: 0.2, skills: ['hammer', 'pillar', 'slag'], start: ['hammer', 'pillar'], learn: 'slag', focus: ['hammer', 'pillar', 'slag'], active: 'shoulder',
      promotions: ['furnace', 'anvilmaster'],
      text: '망치로 땅을 내리쳐 몬스터를 한꺼번에 다치게 합니다. 대시하면 몬스터를 어깨로 밀쳐 냅니다.' },
    // 칼무덤지기: 오르반
    gravekeeper: { name: '칼무덤지기', type: 'physical', bonus: 0.2, skills: ['blade', 'recall', 'hum'], start: ['blade', 'recall'], learn: 'hum', focus: ['blade', 'recall', 'hum'],
      promotions: ['swordlord', 'greatblade'],
      text: '칼을 던져 땅에 꽂아 두고, 대시로 한꺼번에 불러들입니다. 멀리 있던 칼일수록 세게 벱니다.' },
    // 장의사: 마르타
    undertaker: { name: '장의사', type: 'physical', bonus: 0.2, skills: ['coffin', 'snatch', 'bury'], start: ['coffin', 'snatch'], learn: 'bury', focus: ['coffin', 'snatch', 'bury'],
      promotions: ['gravelady', 'lastrite'],
      text: '걷는 쪽의 반대로 관이 끌려옵니다. 방향을 자주 틀어 관을 휘두르세요. 대시하면 관이 크게 돕니다.' },
    // 탈춤꾼: 달래
    maskdancer: { name: '탈춤꾼', type: 'physical', bonus: 0.2, skills: ['mask', 'swap', 'overlay'], start: ['mask', 'swap'], learn: 'overlay', focus: ['mask', 'swap', 'overlay'],
      promotions: ['jester', 'oni'],
      text: '몬스터를 쓰러뜨리거나 시간이 지나면 다음 탈로 바뀝니다. 다음 탈은 머리 위에 보입니다.' },
    mage:    { name: '마법사', type: 'magic', bonus: 0.2, skills: ['bolt', 'element', 'ward'], learn: 'element',
      element: { fire: 'fireball', electric: 'electric' }, promotions: { fire: ['pyro', 'elementalist'], electric: ['storm', 'elementalist'] },
      intervals: { bolt: 1.7 }, rates: { bolt: 0.75 },
      text: '멀리서 마력탄과 속성 마법을 쓰고, 실드로 몸을 지킵니다.' },
  },

  // 스킬. type: 물리는 힘, 마법은 마력에 rate를 곱해 피해를 정한다. interval은 쿨타임(초)
  slash:    { type: 'physical', element: 'none', interval: 1.5, rate: 1, reach: 100, angle: 130 },
  // 검기: 베기의 5레벨 갈림길. 피해는 베기를 따르고 rate를 곱한다
  edge:     { type: 'physical', element: 'none', rate: 1.2, reach: 340, speed: 560, size: 34 },
  // 어둠 베기: 휘두를 때마다 최대 체력의 cost만큼 쓴다. 이 스킬로 쓰러지지는 않는다
  reap:     { type: 'physical', element: 'dark', interval: 2, rate: 1.6, reach: 120, angle: 165, cost: 0.017 },
  // 그림자 폭발: 최대 체력의 cost만큼 써서 주위를 터뜨린다. 몬스터가 crowd마리 모이거나 큰 몬스터가 있을 때, 체력이 spare 비율보다 많을 때만 쓴다
  nova:     { type: 'physical', element: 'dark', interval: 8, rate: 2.6, reach: 160, cost: 0.1, crowd: 3, spare: 0.2 },
  spin:     { type: 'physical', element: 'none', interval: 7, rate: 1.35, reach: 125 },
  bolt:     { type: 'magic', element: 'none', interval: 2, rate: 1.5, reach: 380, speed: 400, size: 10 },
  // 인챈트: 물리 공격에 닿은 몬스터마다 chance의 확률로 따로 발동한다
  // 화염 인챈트: time초 동안 불타며 1초마다 피해를 받는다
  flame:    { type: 'magic', element: 'fire', chance: 0.3, rate: 2.8, time: 3, spread: 90 },
  // 전기 인챈트: 그 몬스터에게 번개가 치고, 레벨이 오르면 가까운 몬스터로 이어진다
  shock:    { type: 'magic', element: 'electric', chance: 0.27, rate: 2.1, jump: 150, targets: 1 },
  // 전격파: 전격 검사가 베기와 함께 날린다. 모두 꿰뚫는다
  surge:    { type: 'magic', element: 'electric', rate: 1.15, reach: 320, speed: 520, size: 22 },
  // 감전: 전기 속성에 맞으면 time초 동안 멈춘다. 같은 몬스터는 every초에 한 번만 감전된다
  // 엘리트와 보스는 멈추지 않고 bigTime초 동안 이동 속도가 slow만큼 줄어든다
  numb:     { time: 0.4, every: 2, slow: 0.4, bigTime: 0.8 },
  // 일렉트릭: 가까운 몬스터에게 번개가 치고 targets마리까지 이어진다
  electric: { type: 'magic', element: 'electric', interval: 3, rate: 1.2, reach: 340, jump: 160, targets: 2 },
  // 파이어볼: 처음 맞은 곳에서 blast 크기로 터진다
  fireball: { type: 'magic', element: 'fire', interval: 3.5, rate: 1.4, reach: 380, speed: 330, size: 14, blast: 95 },
  // 랜스 찌르기: 길고 좁게 찔러 모두 꿰뚫는다. half는 너비의 절반
  lance:    { type: 'physical', element: 'none', interval: 1.5, rate: 0.87, reach: 165, half: 20 },
  // 활쏘기: 가까운 몬스터에게 화살을 쏜다
  shot:     { type: 'physical', element: 'none', interval: 2.2, rate: 1.3, reach: 330, speed: 560, size: 9 },
  // 강화 화살: 모두 꿰뚫는 큰 화살
  power:    { type: 'physical', element: 'none', interval: 6, rate: 2.6, reach: 360, speed: 640, size: 18 },
  // 정령: 캐릭터 주위를 돌며 바람 탄을 쏜다. orbit은 도는 거리
  // 유도: 바람 탄이 seek 안의 앞쪽 몬스터를 향해 1초에 turn(라디안)만큼 휜다
  spirit:   { type: 'magic', element: 'wind', interval: 1.9, rate: 1.3, reach: 360, speed: 420, size: 10, orbit: 44, seek: 190, turn: 2.6 },
  // 화살비: 몬스터가 가장 많이 모인 곳에 delay초 뒤 쏟아진다
  rain:     { type: 'physical', element: 'none', interval: 10, rate: 1.55, reach: 320, blast: 105, delay: 0.45 },
  // 실드: 피해가 얼마든 공격을 한 번 막고 깨진다. 깨진 뒤부터 쿨타임을 센다
  ward:     { type: 'magic', element: 'none', interval: 11, push: 130 },
  // 원소탄: 원소술사가 되면 마력탄과 속성 마법이 하나로 합쳐진다. 약한 탄을 count발 쏜다
  // 불은 burn초 동안 태우고(1초마다 마력 × burnRate), 전기는 jump 안의 다른 몬스터에게 chain만큼의 피해로 이어진다
  orbs:     { type: 'magic', interval: 1.7, rate: 0.54, reach: 380, speed: 400, size: 8, count: 7, burn: 2, burnRate: 0.08, jump: 120, chain: 0.2 },
  // 대시: 모두가 쓰는 액티브 스킬. 이동만 하고 피해는 그대로 받는다
  dash:     { interval: 4, speed: 720, time: 0.2 },
  // 방패 돌진: 수호기사의 대시가 바뀐 것. 부딪힌 몬스터에게 피해를 주고, 달리는 동안 피해를 받지 않는다
  charge:   { type: 'physical', element: 'none', interval: 5, rate: 4, speed: 850, time: 0.28, size: 34 },
  learnLevel: 3,         // learn 스킬을 배우는 레벨

  // 저주 바늘: 메리의 약한 기본 공격. 처음부터 몬스터를 pierce마리 꿰뚫고 그 뒤의 몬스터까지 맞힌다
  needle:   { type: 'magic', element: 'dark', interval: 1.3, rate: 0.55, reach: 330, speed: 430, size: 8, pierce: 2 },
  // 소환: 인형이 대신 싸운다. 인형마다의 숫자는 아래 minions. back초 뒤 쓰러진 인형이 돌아온다
  // reach: 메리에게서 이만큼까지만 싸우러 간다
  // wither: 싸우지 않아도 1초마다 최대 체력의 이만큼 체력이 줄어든다. 다 닳으면 쓰러졌다가 back초 뒤 가득 찬 채 돌아온다 (인형극의 막 동안에는 줄지 않는다)
  doll:     { type: 'magic', element: 'none', rate: 1, reach: 270, back: 15, wither: 0.025 },
  // 부활: 네크로맨서가 되면 소환이 이 스킬로 바뀐다. 쓰러진 몬스터가 chance의 확률로 되살아나 time초 동안 싸운다. most는 최대 수
  // 보스와 싸울 때는 bones초마다 해골이 일어난다
  raise:    { type: 'magic', element: 'none', rate: 1, reach: 300, chance: 0.3, time: 15, most: 6, bones: 3 },
  minionBig: 0.45,       // 소환체가 엘리트와 보스에게 주는 피해의 비율
  // 소환체. rate는 공격 한 번의 피해, tough는 마력 1당 체력, every는 공격 간격(초), taunt는 몬스터가 노리게 되는 거리
  // rate가 0이면 공격하지 않고 막기만 한다. like는 그 스킬 한 발과 피해와 관통이 같다. fan은 앞쪽의 좁은 부채꼴 [거리, 각도] 안을 모두 때린다
  minions: {
    knife:    { name: '칼 인형',   rate: 0.36, tough: 4, speed: 5, every: 0.9, fan: [50, 40], radius: 13, taunt: 115 },
    shield:   { name: '방패 인형', rate: 0, tough: 20, speed: 4.5, every: 1, radius: 16, taunt: 210 },
    witch:    { name: '마녀 인형', like: 'needle', tough: 3, speed: 4.2, every: 1.2, radius: 13, taunt: 70, shoot: 260 },
    risen:    { name: '되살아난 몬스터', rate: 0.6, tough: 2, speed: 6, every: 1, radius: 14, taunt: 115 },
    skeleton: { name: '해골',      rate: 0.66, tough: 2.5,  speed: 7, every: 1,   radius: 13, taunt: 115 },
    brute:    { name: '큰 부하',   rate: 1.5, tough: 16, speed: 6, every: 1, fan: [78, 110], radius: 24, taunt: 160 },
  },
  dart:     { type: 'magic', element: 'none', reach: 260, speed: 420, size: 9 }, // 마녀 인형과 되살아난 궁수가 쏘는 탄

  // 얼음 고리칼: reach까지 날아갔다가 캐릭터에게 돌아온다. 지나는 몬스터를 모두, 갈 때 한 번 올 때 한 번 때린다
  chakram:  { type: 'physical', element: 'ice', interval: 1.5, rate: 0.95, reach: 215, speed: 430, size: 17 },
  // 서리 고리: 주위 몬스터를 때리고 time초 동안 slow만큼 느리게 한다. 엘리트와 보스는 bigSlow만큼
  frost:    { type: 'magic', element: 'ice', interval: 7, rate: 0.8, reach: 150, time: 3, slow: 0.3, bigSlow: 0.15, dart: 460 },

  // 독병: 몬스터가 모인 곳에 던진다. 깨질 때 splash의 피해를 주고 time초 동안 독 웅덩이가 남는다. rate는 중독이 한 번에 주는 피해
  flask:    { type: 'magic', element: 'poison', interval: 2.5, rate: 0.22, splash: 0.55, reach: 300, speed: 620, size: 10, radius: 56, time: 3 },
  // 중독: 웅덩이에서 나온 뒤에도 time초 동안 every초마다 피해를 받는다
  venom:    { type: 'magic', element: 'poison', rate: 0.26, every: 0.5, time: 2 },
  // 전염: 중독된 몬스터가 쓰러지면 jump 안의 몬스터 targets마리에게 독이 옮는다
  contagion: { type: 'magic', element: 'poison', rate: 0.26, targets: 2, jump: 110 },
  // 연금술사가 독병과 함께 차례로 던지는 병. 회복 병은 1초마다 최대 체력의 heal만큼 회복하는 웅덩이가 된다
  fireBrew: { type: 'magic', element: 'fire', rate: 0.95, blast: 80, burn: 2, burnRate: 0.28 },
  iceBrew:  { type: 'magic', element: 'ice', rate: 0.7, blast: 85, time: 3, slow: 0.4, bigSlow: 0.2 },
  healBrew: { type: 'magic', element: 'none', radius: 58, time: 3, heal: 0.007 },

  // 단검: 녹스의 약한 기본 공격. gap초 간격으로 count번 연달아 던지고 모두 꿰뚫는다
  dagger:   { type: 'physical', element: 'dark', interval: 1.45, rate: 0.24, reach: 300, speed: 640, size: 9, count: 2, gap: 0.13 },
  // 표식: 단검에 맞으면 most개까지 쌓이고, 대시로 벨 때 모두 터진다. 하나마다 대시 피해가 each만큼 늘어난다
  // 레벨이 오르면 3개를 터뜨릴 때 blast 안의 몬스터도 다치고, 쓰러뜨리면 spread 안의 몬스터에게 옮아간다
  brand:    { type: 'physical', element: 'dark', rate: 0, most: 3, each: 1, blast: 70, spread: 95 },
  // 그림자 대시: most번까지 모아 두고 interval초마다 하나씩 찬다. size는 몸 가운데에서 베는 거리. 끝난 뒤 safe초 동안 피해를 받지 않는다
  shade:    { type: 'physical', element: 'dark', interval: 6, rate: 0.68, speed: 900, time: 0.2, size: 32, most: 2, safe: 0.5 },

  // 시곗바늘: 루벤의 둘레에서 늘 돈다. turn초에 한 바퀴. 짧은 바늘은 길이가 shortReach배, 피해가 heavy배이고 shortTurn초에 한 바퀴
  // half는 바늘 너비의 절반. 5레벨 초침은 third의 피해로 thirdTurn초에 한 바퀴
  hands:    { type: 'physical', element: 'none', rate: 0.85, reach: 130, half: 9, turn: 3, shortTurn: 12, shortReach: 0.68, heavy: 2.6, thirdTurn: 1.3 },
  // 종소리: 긴 바늘과 짧은 바늘이 겹칠 때마다(4초쯤) 시계 안에 있는 몬스터가 모두 다친다
  bell:     { type: 'physical', element: 'none', rate: 1.6 },
  // 되감기: 대시한 뒤 window초 안에 대시를 한 번 더 누르면 back초 전의 자리로 돌아가고, 그동안 잃은 체력의 heal만큼 되찾는다
  // 돌아온 자리에서 종이 크게 울려(rate) 시계 안의 몬스터를 모두 원 밖으로 밀어낸다. 밀어내는 safe초 동안만 피해를 받지 않는다
  rewind:   { type: 'physical', element: 'none', rate: 3.4, interval: 12, back: 2, window: 1.6, heal: 0.5, safe: 0.4 },

  // 씨앗: 멜리사의 기본 공격. 씨앗에 맞아 쓰러진 자리에 식인꽃이 핀다. 엘리트와 보스는 tough번 맞을 때마다 곁에 핀다
  seed:     { type: 'magic', element: 'none', interval: 1.45, rate: 1.05, reach: 340, speed: 430, size: 9, tough: 4 },
  // 식인꽃: most송이까지, time초 동안 산다. every초마다 reach 안의 몬스터를 문다. 물어서 쓰러뜨리면 grow만큼, big배까지 자란다
  // 멜리사에게서 leave보다 멀어지면 시들고 다음에 쏘는 씨앗이 하나 는다(back개까지)
  flower:   { type: 'magic', element: 'none', rate: 0.6, reach: 78, every: 0.9, most: 5, time: 8.5, grow: 0.12, big: 1.6, leave: 470, back: 3 },
  // 가지치기: 대시로 near 안을 지난 꽃이 grow만큼 자라고 시간을 새로 얻는다
  prune:    { type: 'magic', element: 'none', rate: 1.2, near: 60, grow: 0.25 },
  // 가시덩굴: 가시 여왕. far 안의 꽃 둘을 잇고, 닿은 몬스터는 every초마다 다치고 slow만큼 느려진다
  vine:     { type: 'magic', element: 'none', rate: 0.75, far: 270, half: 11, every: 0.5, slow: 0.35, bigSlow: 0.15, most: 8 },
  // 꽃가루 독: 꽃가루술사. 물릴 때마다 하나씩 most개까지 쌓이고, 하나마다 every초에 rate만큼 다친다. 가득 차면 burst 안이 모두 다치고 독이 spread개 옮는다
  pollen:   { type: 'magic', element: 'poison', rate: 0.03, every: 0.5, time: 5, most: 5, burst: 85, burstRate: 0.5, spread: 1 },

  // 물줄기: 네리사의 약한 기본 공격. 좁은 곳을 모두 꿰뚫고 조금 밀어낸다. 맞을 때마다 젖음이 wets개까지 쌓여 wetTime초 동안 남는다
  stream:   { type: 'magic', element: 'water', interval: 1.1, rate: 0.95, push: 0.9, reach: 275, half: 17, wets: 3, wetTime: 6 },
  // 해일: 대시할 때마다(쿨타임은 대시를 따른다) 그쪽으로 far만큼 밀려간다. 젖음 하나마다 피해가 soak만큼 는다. 휩쓸린 몬스터는 끝에서 부딪혀 crash만큼 더 다친다
  // 엘리트와 보스는 밀려나지 않는 대신 피해가 wall배
  tide:     { type: 'magic', element: 'water', rate: 0.75, far: 330, speed: 440, half: 110, soak: 0.15, crash: 0.6, wall: 1 },
  // 썰물: 해일이 지나간 곳의 경험치와 보석이 끌려온다. swift만큼 대시가 빨리 찬다
  ebb:      { type: 'magic', element: 'water', rate: 0 },
  // 촉수: 심해의 부름. 흠뻑 젖은 몬스터를 times번 조인다. blast 안의 다른 몬스터도 near만큼 다친다. 같은 몬스터는 rest초 동안 다시 붙잡지 않는다
  tendril:  { type: 'magic', element: 'water', rate: 0.55, times: 3, every: 0.35, blast: 62, near: 0.6, most: 10, rest: 2.5, slow: 0.25 },

  // 망치 내리치기: 군터의 기본 공격. windup초 동안 들었다가 ahead만큼 앞의 radius 안을 친다
  // 몬스터를 칠 때마다 열이 하나씩 heats까지 오르고, 하나마다 망치 피해가 hot만큼 는다. rest초 동안 치지 못하면 1초에 하나씩 식는다
  hammer:   { type: 'physical', element: 'none', interval: 1.8, rate: 1.3, reach: 105, ahead: 66, radius: 68, windup: 0.18, heats: 4, hot: 0.12, rest: 5 },
  // 불기둥: 열이 가득 찬 다음 한 방에 솟고 망치가 식는다. burn초 동안 태운다 (1초마다 burnRate)
  pillar:   { type: 'physical', element: 'fire', rate: 1.9, blast: 105, burn: 3, burnRate: 0.3 },
  // 쇳물 튀기기: 망치로 칠 때마다 쇳물이 튀어 time초 동안 웅덩이가 되고, every초마다 다치게 한다. 열이 절반 이상이면 하나, 불기둥이 솟으면 하나 더 튄다
  // blast, blastRate: 5레벨에서 불기둥과 함께 터지는 크기와 피해. link 안의 웅덩이만 터진다
  slag:     { type: 'physical', element: 'fire', rate: 0.15, every: 0.5, time: 3.5, radius: 42, throw: 90, fly: 0.3, most: 14, blast: 66, blastRate: 1.1, link: 260 },
  // 어깨 밀치기: 군터의 대시. 부딪힌 몬스터를 크게 밀어낸다. 피해는 그대로 받는다
  shoulder: { type: 'physical', element: 'none', interval: 4.5, rate: 1, speed: 720, time: 0.2, size: 30 },
  // 모루: 모루의 주인. 대시가 끝난 자리에 most개까지, time초 동안 선다. near 안에서 망치를 치면 wave 안의 몬스터가 모두 다친다
  anvil:    { type: 'physical', element: 'none', rate: 0.9, wave: 135, near: 190, most: 2, time: 12 },

  // 칼 던지기: 오르반의 기본 공격. 몬스터를 꿰뚫고 past만큼 더 날아가 땅에 박힌다. most자루까지 남고, 넘치면 오래된 칼부터 사라진다
  blade:    { type: 'physical', element: 'none', interval: 1.2, rate: 0.78, reach: 330, speed: 760, size: 14, past: 45, spread: 0.32, most: 8 },
  // 불러들이기: 대시하면 박힌 칼이 돌아온다. 멀리서 온 칼일수록 피해가 는다(full만큼 멀면 far만큼). 멀어도 time초쯤이면 닿는다
  recall:   { type: 'physical', element: 'none', rate: 0.85, speed: 1000, time: 0.5, size: 16, far: 1, full: 420, many: 5 },
  // 칼의 울림: 박힌 칼마다 radius 안을 벤다. 칼이 겹치면 한 자루마다 more씩, stack번까지 세진다
  hum:      { type: 'physical', element: 'none', interval: 1, rate: 0.24, radius: 62, more: 0.25, stack: 3 },
  // 도는 칼: 만검의 주인. 몬스터 하나는 every초에 한 번만 다친다
  ringed:   { type: 'physical', element: 'none', rate: 0.65, radius: 78, size: 14, turn: 1.1, every: 0.3 },
  // 거대한 칼: 거검의 계승자. 돌아온 칼 하나마다 피해(more), 길이(longer), 너비(wider)가 는다
  titan:    { type: 'physical', element: 'none', rate: 0.8, more: 0.45, reach: 300, long: 130, longer: 14, half: 34, wider: 4, windup: 0.28 },

  // 끌려오는 관: 마르타의 기본 공격. 피해는 관의 빠르기에 따라 least에서 top배(fast일 때 1배). 몬스터 하나는 gap초에 한 번만 다친다
  // pull은 뒤쪽으로 끌려오는 힘, drag는 잦아드는 정도, reach는 사슬의 길이. interval마다, 관이 느리면 스스로 한 바퀴(spin의 빠르기) 휘두른다
  coffin:   { type: 'physical', element: 'none', interval: 2, rate: 1.05, reach: 100, size: 26, fast: 480, least: 0.35, top: 1.7, gap: 0.4, pull: 26, drag: 4.2, spin: 9 },
  // 잡아채기: 대시하면 관이 반 바퀴 크게 돈다
  snatch:   { type: 'physical', element: 'none', rate: 1.2, spin: 13 },
  // 입관: 관으로 need마리를 쓰러뜨리면 뚜껑이 열리며 터진다. 큰 몬스터는 다섯으로 친다. 보스는 체력 1%를 깎을 때마다 boss만큼 찬다
  bury:     { type: 'physical', element: 'none', rate: 3, need: 20, blast: 135, boss: 1.2 },
  // 유령: 관의 갈림길 "열린 뚜껑"
  wraith:   { type: 'physical', element: 'none', rate: 0.6, every: 0.6, time: 4, speed: 190, sight: 260, most: 8 },
  // 탈 공격: 달래의 기본 공격. 백정탈은 reach 안을 angle만큼 베고(cut), 각시탈은 gust까지 바람을 보내고(blow), 양반탈은 shout 안에 호통친다(scold)
  // hush초 동안 묶고, 엘리트와 보스는 hushBig만큼 느려진다
  mask:     { type: 'physical', element: 'none', interval: 1.25, rate: 1, reach: 118, angle: 150, cut: 1.25, gust: 250, gustHalf: 0.55, blow: 0.85, shout: 135, scold: 0.85, hush: 0.6, hushBig: 0.25 },
  // 탈 바꾸기: need마리를 쓰러뜨리거나 time초가 지나면. rush초는 바꾼 뒤 빨라지는 시간
  swap:     { type: 'physical', element: 'none', need: 15, time: 10, rush: 4 },
  // 덧쓰기: 탈이 바뀔 때 앞 탈의 공격이 size배 크게 한 번 더 나간다
  overlay:  { type: 'physical', element: 'none', rate: 1.8, size: 1.45 },

  // 타격감
  feel: {
    knockback: 330,      // 맞은 고블린이 밀려나는 세기
    stun: 0.18,          // 맞은 고블린이 멈칫하는 시간(초)
    hitStop: 0.05,       // 맞는 순간 화면이 멈추는 시간(초)
    shake: 4,            // 화면 흔들림
  },

  // 고블린
  goblin: {
    speed: 6,            // 이동 속도
    firstGroup: 3,       // 시작하자마자 나오는 수
    healthPerPoint: 3,   // 체력 1당 최대 체력
    maxAlive: 140,       // 동시에 살아 있는 최대 수
  },

  // 1분마다 바뀌는 고블린: 힘, 체력, 1분 동안 나오는 수
  // 1분 동안 나오는 수는 다음 줄의 값까지 서서히 늘어난다 (마지막 줄은 계속 유지됨)
  waves: [
    { strength: 4, health: 3, perMinute: 62 },
    { strength: 6, health: 5, perMinute: 76 },
    { strength: 7, health: 8, perMinute: 89 },
    { strength: 9, health: 10, perMinute: 101 },
    { strength: 10, health: 13, perMinute: 111 },
    { strength: 11, health: 16, perMinute: 119 },
    { strength: 12, health: 18, perMinute: 127 },
    { strength: 13, health: 20, perMinute: 135 },
  ],

  // 난이도: damage는 받는 피해, health는 몬스터의 최대 체력에 곱한다
  modes: {
    easy:   { name: '쉬움',   damage: 0.55, health: 0.7 },
    normal: { name: '보통',   damage: 0.78, health: 0.85 },
    hard:   { name: '어려움', damage: 1,    health: 1 },
  },

  // 스테이지: 맵이 속한 지역. 맵 화면에 이름이 보인다
  regions: {
    forest: { name: '고블린 숲', art: 'goblin', places: ['forest1', 'forest2', 'forest3'] },
    swamp:  { name: '슬라임 늪', art: 'slime', places: ['swamp1', 'swamp', 'swamp3'] },
    grave:  { name: '잊힌 묘지', art: 'undead', places: ['grave1', 'grave2', 'grave3'] },
  },

  // 맵: 보스를 쓰러뜨리면 다음 맵이 열린다
  // strength, health, rate는 위의 표에 곱하는 배율 (힘, 체력, 1분 동안 나오는 수)
  // extra: 섞여 나오는 몬스터 { from: 나오기 시작하는 시간(초), share: 비율, most: 동시에 살아 있는 최대 수 }
  places: {
    forest1: { name: '숲 입구',
      foes: '고블린, 홉고블린', text: '고블린이 떼로 몰려옵니다. 로드는 높이 뛰어올라 내려찍으니 바닥의 빨간 원을 피하세요.',
      monster: 'goblin', strength: 1, health: 1, rate: 1.1, boss: 'lord',
      elites: [{ type: 'hob', at: 240, health: 40 }, { type: 'hob', at: 360, health: 65 }] },
    forest2: { name: '고블린 야영지',
      foes: '고블린, 고블린 궁수, 홉고블린', text: '궁수가 멀리서 화살을 쏩니다. 주술사는 체력이 줄 때마다 홉고블린을 부릅니다.',
      monster: 'goblin', strength: 0.85, health: 1, rate: 0.94, boss: 'wizard',
      extra: { type: 'archer', from: 40, share: 0.04, most: 4 },
      elites: [{ type: 'hob', at: 240, health: 45 }, { type: 'hob', at: 360, health: 70 }] },
    forest3: { name: '고블린 요새',
      foes: '고블린, 고블린 궁수, 홉고블린', text: '홉고블린이 세 번 나타나고, 그 끝에 고블린 킹이 기다립니다.',
      monster: 'goblin', strength: 1, health: 1, rate: 0.99, boss: 'goblinKing',
      extra: { type: 'archer', from: 20, share: 0.05, most: 5 },
      elites: [{ type: 'hob', at: 180, health: 35 }, { type: 'hob', at: 300, health: 55 }, { type: 'hob', at: 420, health: 75 }] },
    swamp1:  { name: '늪 입구',
      foes: '슬라임, 가시 슬라임', text: '웅덩이에 들어가면 느려집니다. 초록 슬라임은 쓰러지면 둘로 나뉩니다. 두꺼비는 긴 혀로 끌어당기니 바닥의 빨간 길에서 비켜서세요.',
      monster: 'slime', strength: 1, health: 1, rate: 0.62, boss: 'toad',
      elites: [{ type: 'spike', at: 240, health: 42 }, { type: 'spike', at: 360, health: 68 }],
      pools: [[960, 300, 105], [420, 860, 115], [1500, 860, 115]] },
    swamp:   { name: '늪 한가운데',
      foes: '슬라임, 파란 슬라임, 가시 슬라임', text: '웅덩이에 들어가면 느려집니다. 초록 슬라임은 쓰러지면 둘로 나뉩니다.',
      monster: 'slime', strength: 0.92, health: 0.8, rate: 0.48, boss: 'king',
      extra: { type: 'blue', from: 120, share: 0.2, most: 20 },
      elites: [{ type: 'spike', at: 240, health: 44 }, { type: 'spike', at: 360, health: 72 }],
      pools: [[480, 330, 120], [1440, 330, 120], [480, 870, 120], [1440, 870, 120]] }, // 웅덩이: x, y, 크기
    swamp3:  { name: '깊은 늪',
      foes: '슬라임, 독 슬라임, 가시 슬라임', text: '독 슬라임이 쓰러진 자리에는 독이 남습니다. 심연의 슬라임은 땅속으로 숨었다가 발밑에서 솟아오릅니다.',
      monster: 'slime', strength: 1.08, health: 1, rate: 0.5, boss: 'abyss',
      extra: { type: 'toxic', from: 30, share: 0.2, most: 18 },
      elites: [{ type: 'spike', at: 180, health: 40 }, { type: 'spike', at: 300, health: 62 }, { type: 'spike', at: 420, health: 84 }],
      pools: [[400, 280, 125], [960, 240, 95], [1520, 280, 125], [400, 920, 125], [960, 960, 95], [1520, 920, 125]] },
    grave1:  { name: '묘지 입구',
      foes: '해골, 구울', text: '해골은 한 번 쓰러져도 다시 일어납니다. 구울은 멀리서 뛰어듭니다. 묘지기는 삽을 휘두르고 땅에서 해골을 파냅니다.',
      monster: 'undead', strength: 0.9, health: 0.85, rate: 0.72, boss: 'keeper',
      elites: [{ type: 'ghoul', at: 240, health: 40 }, { type: 'ghoul', at: 345, health: 68 }, { type: 'ghoul', at: 430, health: 68 }] },
    // walls: 낮은 돌벽 [x, y, 너비, 높이]. 캐릭터와 해골은 지나지 못하고 유령은 지난다. 보스가 나타나면 무너진다
    grave2:  { name: '지하 납골당',
      foes: '해골, 유령, 구울', text: '유령은 벽을 지나오고, 흐려진 동안에는 맞지 않습니다. 망령이 나타나면 벽이 무너집니다.',
      monster: 'undead', strength: 0.95, health: 0.88, rate: 0.5, boss: 'banshee',
      extra: { type: 'ghost', from: 15, share: 0.09, most: 30 },
      elites: [{ type: 'ghoul', at: 180, health: 48 }, { type: 'ghoul', at: 300, health: 70 }, { type: 'ghoul', at: 420, health: 92 }],
      walls: [[380, 300, 260, 50], [1280, 300, 260, 50], [380, 850, 260, 50], [1280, 850, 260, 50]] },
    grave3:  { name: '왕의 무덤',
      foes: '해골, 유령, 해골 기사', text: '해골 기사는 방패를 들면 피해를 절반만 받습니다. 공격한 뒤를 노리세요. 해골 왕은 한 번 쓰러져도 끝나지 않습니다.',
      monster: 'undead', strength: 1, health: 1.08, rate: 0.76, boss: 'boneKing',
      extra: { type: 'ghost', from: 60, share: 0.14, most: 18 },
      elites: [{ type: 'knight', at: 150, health: 40 }, { type: 'knight', at: 270, health: 62 }, { type: 'knight', at: 390, health: 85 }] },
  },

  // 고블린 궁수: keep 사이의 거리를 지키며, draw초 동안 겨눈 뒤 화살을 쏜다. health는 고블린의 몇 배인지
  archer: { speed: 5.5, health: 0.8, keep: [210, 320], sight: 400, draw: 0.8, rest: 3.2, arrow: { speed: 360, size: 7, damage: 0.6 } },

  // 슬라임: 표의 고블린에 곱한다. 초록은 쓰러지면 작은 슬라임 2마리로 나뉜다. weak 속성으로 맞으면 피해 +25%
  weakBonus: 0.25,
  slime: { speed: 5.2, health: 1.4, strength: 1, radius: 17, weak: 'fire', split: 2 },
  small: { speed: 6.8, health: 0.6, strength: 0.5, radius: 11, weak: 'fire' },
  blue:  { speed: 4.4, health: 2.8, strength: 1, radius: 19, weak: 'electric', shards: 2, puddle: { time: 3, radius: 60 } },
  // 독 슬라임: 쓰러진 자리에 독 웅덩이가 남는다
  toxic: { speed: 5, health: 1.8, strength: 1, radius: 18, weak: 'fire', shards: 2, puddle: { time: 4, radius: 55, poison: true } },
  poison: { every: 0.8, damage: 7 }, // 독 웅덩이 위에서 every초마다 받는 피해
  pool:  { slow: 0.3 },  // 웅덩이에 들어가면 캐릭터의 이동 속도가 30% 줄어든다

  // 해골: 쓰러지면 time초 뒤 최대 체력의 health만큼으로 한 번 다시 일어난다. 경험치와 재화는 두 번째에 준다
  undead: { speed: 5.6, health: 0.75, radius: 14, shards: 2, rise: { time: 2.8, health: 0.4 } },
  // 유령: 벽을 지난다. every초마다 time초 동안 흐려져 맞지 않고, 그동안 speed배로 빨라진다
  ghost: { speed: 4.8, health: 0.9, radius: 14, ghostly: true, fade: { every: 3.6, time: 1, speed: 1.35 } },

  // 엘리트: 구울. 웅크렸다가 캐릭터가 있던 곳으로 뛰어든다. 체력이 절반 아래면 두 번 이어서 뛴다
  ghoul: { healthPerPoint: 10, strength: 15, speed: 6, radius: 26, shards: 15,
    leap: { near: 340, windup: 0.75, air: 0.95, radius: 76, damage: 26, rest: 1.3 } },
  // 엘리트: 해골 기사. 방패를 든 동안 피해를 guard배만 받는다. 벤 뒤 rest초 동안 방패가 내려간다
  knight: { healthPerPoint: 10, strength: 16, speed: 5.4, radius: 26, shards: 15, guard: 0.5,
    slash: { near: 125, reach: 155, angle: 115, windup: 0.85, damage: 32, rest: 1.8 } },

  // 엘리트: 홉고블린. 가까이 오면 멈춰서 몽둥이를 들고, 바닥에 표시된 원을 내려친다
  hob: {
    healthPerPoint: 10,
    strength: 14,        // 힘: 부딪힐 때 주는 피해
    speed: 5.8,
    radius: 26,
    smash: { near: 105, radius: 88, windup: 0.9, rest: 1.2, damage: 28 },
    shards: 15,            // 떨어뜨리는 경험치
  },

  // 엘리트: 가시 슬라임. 바닥에 직선을 보인 뒤 그 길로 돌진한다
  spike: { healthPerPoint: 10, strength: 14, speed: 5.8, radius: 27, shards: 15,
    rush: { near: 330, windup: 0.9, length: 420, speed: 640, damage: 30, rest: 1.2 } },

  // 보스: 고블린 로드. 쫓아오다가 힘을 모으고(차징), 뛰어올라 캐릭터 주변에 착지한다
  lord: {
    name: '고블린 로드',
    health: 280,
    healthPerPoint: 10,
    strength: 16,
    speed: 5.4,
    radius: 42,
    chase: 2.6,          // 점프 사이에 쫓아오는 시간(초)
    charge: 0.9,         // 힘을 모으는 시간
    air: 1,              // 떠 있는 시간. 이동안 바닥에 착지할 곳이 보인다
    rest: 1.4,           // 착지한 뒤 멈춰 있는 시간 (때릴 기회)
    spread: 80,          // 캐릭터에게서 이만큼까지 벗어난 곳에 착지
    landRadius: 125,     // 착지 충격 범위
    landDamage: 38,
    rageBelow: 0.5,      // 체력이 이 비율 아래면 두 번 연속으로 뛴다
  },

  // 보스: 고블린 주술사. 거리를 두고 마법탄과 마법진을 번갈아 쓴다. 체력을 summonEvery만큼 잃을 때마다 홉고블린을 부른다
  wizard: {
    name: '고블린 주술사', health: 165, healthPerPoint: 10, strength: 11, speed: 5.2, radius: 34,
    keep: [220, 340], pause: 1.5, windup: 0.6, rest: 0.9,
    fan: { count: 5, spread: 0.95, speed: 280, size: 12, damage: 18 },
    circles: { count: 4, radius: 84, time: 1.05, apart: 135, damage: 26 },
    summonEvery: 0.33, hobHealth: 20,
  },

  // 보스: 고블린 킹. 가까우면 대검으로 부채꼴을 베고, 멀면 직선으로 돌진한다
  // 체력이 callAt 비율 아래로 내려갈 때마다 부하를 부르고, rageBelow 아래면 베기를 두 번 이어서 쓴다
  goblinKing: {
    name: '고블린 킹', health: 260, healthPerPoint: 10, strength: 16, speed: 6.2, radius: 42,
    chase: 1.1, near: 190, rest: 1.2, rageBelow: 0.5,
    sweep: { reach: 220, angle: 120, windup: 0.85, again: 0.6, damage: 30 },
    rush: { windup: 0.75, length: 520, speed: 700, damage: 30, rest: 1.2 },
    callAt: [0.7, 0.35], guards: ['goblin', 'goblin', 'goblin', 'archer', 'archer'],
  },

  // 보스: 슬라임 킹. 작게 두 번, 크게 한 번 뛴다. 체력이 절반이 되면 둘로 나뉘어 번갈아 뛰고 돌진한다. 하나만 남으면 빨라진다
  king: {
    name: '슬라임 킹', health: 200, healthPerPoint: 10, strength: 14, speed: 5.4, radius: 46,
    pause: 0.55, hop: { far: 150, air: 0.45 }, charge: 0.7, air: 0.95, rest: 1.4, landRadius: 130, landDamage: 34,
    splitTime: 1.1, halfRadius: 34, halfDamage: 28, alone: 1.2,
    rush: { windup: 0.85, length: 460, speed: 640, damage: 28, rest: 1.1 },
  },

  // 보스: 늪 두꺼비. 혀에 맞으면 끌려가고, 곧바로 배로 내려찍는다. 큰 점프는 착지한 곳에 웅덩이를 남긴다
  toad: {
    name: '늪 두꺼비', health: 260, healthPerPoint: 10, strength: 15, speed: 5, radius: 44, chase: 1.2, rest: 1.5, rageBelow: 0.5,
    tongue: { windup: 0.85, length: 440, half: 20, damage: 18 },
    belly: { windup: 1.05, radius: 135, damage: 30 },
    leap: { windup: 0.7, air: 0.95, radius: 125, damage: 34 },
    puddle: { radius: 85, time: 6 },
  },

  // 보스: 심연의 슬라임. 땅속에 숨었다가 warn초 동안 멈춘 표시에서 솟아오른다. 체력이 절반 아래면 두 번 이어서 숨는다
  abyss: {
    name: '심연의 슬라임', health: 260, healthPerPoint: 10, strength: 16, speed: 5.2, radius: 48, chase: 1.3, rest: 1.5, rageBelow: 0.5,
    dive: { time: 1.9, warn: 0.85, radius: 125, damage: 36 },
    ring: { count: 16, hole: 1, speed: 230, size: 11, damage: 20 },
    spit: { windup: 0.7, count: 5, radius: 72, apart: 135, time: 1, damage: 22 },
    puddle: { radius: 66, time: 6 },
  },

  // 보스: 묘지기. 체력이 callAt 비율 아래로 내려갈 때마다 구울을 부른다
  keeper: {
    name: '묘지기', health: 310, healthPerPoint: 10, strength: 16, speed: 5.4, radius: 40, chase: 1.1, near: 185, windup: 0.7, rest: 1.3,
    sweep: { reach: 215, angle: 140, windup: 0.9, damage: 32 },
    dig: { count: 5, every: 0.42, radius: 78, time: 0.95, damage: 28, most: 8 },
    fan: { count: 7, spread: 1.3, speed: 280, size: 11, damage: 20 },
    callAt: [0.65, 0.3], ghoulHealth: 24,
  },

  // 보스: 통곡하는 망령. 울음은 hole(라디안)만큼의 빈틈으로 피한다
  banshee: {
    name: '통곡하는 망령', health: 300, healthPerPoint: 10, strength: 15, speed: 5.4, radius: 36, keep: [150, 300], chase: 1.1, rest: 1.2,
    wail: { windup: 0.8, again: 0.75, count: 26, hole: 1.15, speed: 235, size: 11, damage: 24 },
    claw: { gone: 0.9, from: 120, reach: 175, angle: 150, windup: 0.8, damage: 34 },
    callAt: [0.7, 0.35], echoes: 3, echoHealth: 110,
  },
  // 망령의 환영
  echo: { speed: 4.6, health: 1, radius: 20, keep: [200, 320], ghostly: true, rest: 3, shot: { speed: 260, size: 11, damage: 18 } },

  // 보스: 해골 왕. 처음 쓰러지면 최대 체력의 rise.health만큼으로 다시 일어나 더 자주, 더 많이 공격한다
  boneKing: {
    name: '해골 왕', health: 240, healthPerPoint: 10, strength: 18, speed: 5.8, radius: 42, chase: 1.1, near: 195, rest: 1.3,
    rise: { time: 2.4, health: 0.35 }, guards: 4,
    sweep: { reach: 225, angle: 125, windup: 0.85, again: 0.6, damage: 36 },
    spikes: { windup: 0.7, rows: 3, count: 7, spread: 0.42, apart: 74, every: 0.1, radius: 44, time: 0.75, damage: 30 },
    callAt: 0.6, knightHealth: 26,
  },

  // 재화: 쓰러뜨리면 코인을 바로 얻고, gemChance 확률로 보석 gems개가 땅에 떨어진다
  rewards: {
    small: { coins: 1,   gemChance: 0.01, gems: 1 },  // 일반 몬스터. 초록 슬라임은 나뉜 작은 슬라임마다 준다
    elite: { coins: 30,  gemChance: 0.5,  gems: 3 },
    boss:  { coins: 150, gemChance: 1,    gems: 10 },
    // 판이 끝나면 그 판에서 쓴 캐릭터의 영혼석: 이기면 win개, 지면 보스가 나올 때까지 버틴 만큼 최대 lose개
    souls: { win: 20, lose: 10 },
  },

  // 캐릭터 등급. dupe: 이미 있는 캐릭터가 나오면 바뀌는 영혼석 수
  tiers: {
    rare:   { name: '희귀', heroes: ['nick', 'eleanor', 'iris', 'ruben', 'gunter'], dupe: 30 },
    epic:   { name: '영웅', heroes: ['gareth', 'mary', 'corvo', 'melissa', 'orban', 'dallae'], dupe: 40 },
    legend: { name: '전설', heroes: ['lena', 'nox', 'nerissa', 'marta'], dupe: 50 },
  },
  // 상자: hero는 등급별 캐릭터 확률, souls(영혼석)와 silver(은실)는 [확률, 개수]. 확률을 모두 더하면 1
  // any: 등급을 나누지 않고 상자의 모든 캐릭터 중 하나가 나올 확률. 이미 있으면 그 캐릭터의 영혼석 again개 (강화를 마쳤으면 다른 캐릭터의 것)
  // sure: 이만큼 여는 동안 새 캐릭터가 꼭 한 번 나온다 (새 캐릭터가 나오면 다시 센다)
  boxes: {
    basic: { name: '일반 상자',   price: { coins: 600 },  hero: { rare: 0.09, epic: 0.03, legend: 0 },    souls: [0.55, 10], silver: [0.33, 10] },
    fine:  { name: '고급 상자',   price: { coins: 900 }, hero: { rare: 0.2, epic: 0.12, legend: 0.03 },  souls: [0.4, 25],  silver: [0.25, 30] },
    best:  { name: '최고급 상자', price: { gems: 60 },    any: 0.5, again: 100, hero: {}, souls: [0.3, 50], silver: [0.2, 100], sure: 3 },
  },
  // 기간 한정 상자: from부터 to까지(해, 달, 날. 두 날 모두 포함) 한 번만 열린다. 처음 한 번은 무료. 확률을 모두 더하면 1 (special.js)
  // hero: [확률이 높은 캐릭터, 확률], others: 나머지 캐릭터 중 하나, again: 이미 있는 캐릭터면 주는 영혼석, looks와 decor: 한정 의상과 장식 [..., 확률]
  // 이미 가진 의상이나 장식의 확률은 같은 종류의 남은 것으로 가고, 다 모으면 은실 spare개로 바뀐다. sure: 이만큼 여는 동안 한정 의상이 꼭 한 번 나온다
  // 새 상자를 더하는 법: 여기에 한 줄을 넣고, 의상에는 box: '이름'을, 장식은 decor-box.js에 적는다. id는 저장되므로 바꾸지 않는다
  banners: {
    dawn: { name: '해돋이 상자', from: [2026, 12, 30], to: [2027, 1, 31], price: { gems: 60 }, back: 'box-dawn-back',
      hero: ['nerissa', 0.25], others: 0.15, again: 100,
      looks: [['nerissa', 'dawnsea', 0.05], ['ruben', 'bellman', 0.08]], decor: [['box-dawn-title', 0.05], ['box-dawn-frame', 0.05], ['box-dawn-back', 0.05]],
      souls: [0.2, 50], silver: [0.12, 100], spare: { looks: 150, decor: 60 }, sure: 6 },
  },
  // 특별한 물건. looks: 의상 상자(아직 없는 의상만, 등급별 확률), lamp: 고른 캐릭터의 영혼석, luck: 다음 판의 코인이 times배 (코인을 least개 이상 번 판에서만 쓰인다)
  special: {
    looks: { name: '의상 상자', price: { gems: 40 }, odds: { plain: 0.3, special: 0.35, epic: 0.25, legend: 0.1 } },
    lamp:  { name: '영혼의 등불', price: { coins: 1000 }, souls: 25 },
    luck:  { name: '행운의 부적', price: { gems: 10 }, times: 2, least: 100, most: 99 },
  },
  // 캐릭터 강화: 레벨마다 영혼석 cost개, 아래 스탯이 step씩 오른다 (공격 속도와 공격 범위는 오르지 않는다)
  // 스킬도 함께 강해진다. ultAt 레벨(처음 강화했을 때): 궁극기, basicAt 레벨: 기본 공격 피해 +basic, 4레벨: special(캐릭터마다 다름), 최고 레벨: 궁극기 게이지가 faster만큼 더 참
  // special의 숫자는 아래 skills의 효과와 같은 이름이고, skills에 적은 스킬에 더해진다
  // 플레이어 레벨 (growth.js). need: 다음 레벨에 필요한 경험치 = first + more x (지금 레벨 - 1). 일반 모드에서 이기는 한 판이 1,500쯤, 지는 판이 500쯤이다
  // xp: 한 마리마다 kill, elite, boss, 이기면 win. 여기에 난이도(modes)와 맵(뒤의 맵마다 place씩)을 곱한다. 이벤트는 event배, 경쟁전과 다인 플레이는 맵과 상관없이 other배
  // old: 레벨이 생기기 전에 한 판들의 경험치. 저장된 판 수와 승리로 어림한다. top 레벨까지만 준다
  // prizes: 레벨 보상. 장식은 decor.js 형식의 id. 5의 배수는 은실(silver + 레벨), 나머지는 코인, 보석, 영혼석 차례 (growth.js의 prizesAt)
  // items: 액티브 아이템. at 레벨에 열리고 wait초마다 쓴다. 판을 시작할 때도 wait초를 기다린다. time은 이어지는 시간
  account: { max: 50, first: 600, more: 90,
    xp: { kill: 1, elite: 20, boss: 100, win: 300, modes: { easy: 0.7, normal: 1, hard: 1.3 }, place: 0.03, event: 1.5, other: 0.4 },
    old: { win: 1300, lose: 450, rival: 200, top: 40 },
    prizes: { silver: 40, decor: { 10: ['t-lv10'], 30: ['t-lv30'], 50: ['t-lv50', 'f-lv50'] } },
    items: {
      heal:   { name: '회복약', short: '회복', at: 3, wait: 70, heal: 0.3, ink: 'leaf', text: '최대 체력의 30%를 바로 회복합니다' },
      magnet: { name: '자석', short: '자석', at: 7, wait: 45, ink: 'exp', text: '맵에 떨어진 경험치, 보석, 물약을 모두 끌어옵니다' },
      guard:  { name: '수호의 별', short: '무적', at: 12, wait: 75, time: 3, ink: 'holy', text: '3초 동안 무적이 됩니다' },
      shield: { name: '겹방패', short: '방패', at: 18, wait: 60, time: 12, blocks: 2, ink: 'guard', text: '12초 안에 받는 공격을 두 번 막습니다' },
      boots:  { name: '바람 장화', short: '장화', at: 24, wait: 40, time: 5, speed: 0.4, ink: 'gale', text: '5초 동안 이동 속도가 40% 빨라집니다' },
      glass:  { name: '멈춘 모래시계', short: '시계', at: 32, wait: 80, time: 3, slow: 0.7, ink: 'gold', text: '3초 동안 몬스터가 멈춥니다. 엘리트와 보스는 멈추지 않고 느려집니다' },
      horn:   { name: '전쟁 뿔피리', short: '피리', at: 40, wait: 75, time: 7, damage: 0.35, ink: 'fire', text: '7초 동안 주는 피해가 35% 늘어납니다' },
    } },
  growth: { max: 5, cost: 100, step: 0.03, stats: ['strength', 'health', 'speed', 'magic', 'defense'],
    basic: 0.05, ultAt: 2, basicAt: 3, specialAt: 4, faster: 0.2,
    special: {
      johnson: { skills: ['spin'], faster: 0.1, text: '회전 베기 쿨타임 10% 감소' },
      jaina:   { skills: ['fireball', 'electric', 'orbs'], damage: 0.1, text: '속성 마법 피해 10% 증가' },
      gareth:  { skills: ['lance'], wide: 0.15, text: '찌르기 너비 15% 증가' },
      nick:    { skills: ['shock'], chance: 0.05, text: '전기 인챈트 확률 5%p 증가' },
      eleanor: { skills: ['spirit', 'power'], damage: 0.1, text: '정령과 강화 화살 피해 10% 증가' },
      mary:    { skills: ['doll', 'raise'], tough: 0.15, text: '소환체의 체력 15% 증가' },
      lena:    { skills: ['nova'], cheap: 0.2, text: '그림자 폭발에 쓰는 체력 20% 감소' },
      iris:    { skills: ['frost'], reach: 0.1, text: '서리 고리 범위 10% 증가' },
      corvo:   { skills: ['contagion'], jump: 0.2, text: '독이 옮는 거리 20% 증가' },
      nox:     { skills: ['shade'], faster: 0.1, text: '그림자 대시가 10% 빨리 참' },
      ruben:   { skills: ['bell'], damage: 0.15, text: '종소리 피해 15% 증가' },
      melissa: { skills: ['flower'], reach: 0.1, text: '식인꽃이 무는 거리 10% 증가' },
      nerissa: { skills: ['tide'], faster: 0.1, text: '대시가 10% 빨리 참' },
      gunter:  { skills: ['pillar'], damage: 0.15, text: '불기둥 피해 15% 증가' },
      orban:   { skills: ['recall'], damage: 0.1, text: '불러들이기 피해 10% 증가' },
      marta:   { skills: ['bury'], damage: 0.15, text: '입관 폭발 피해 15% 증가' },
      dallae:  { skills: ['overlay'], damage: 0.15, text: '덧쓰기 피해 15% 증가' },
    } },

  // 궁극기 게이지: 전직한 뒤부터 차고 100이면 쓸 수 있다. bossHurt는 보스의 최대 체력 1%를 깎을 때마다
  gauge: { small: 1, elite: 10, bossHurt: 2 },
  // 궁극기: 전직마다 하나. 하는 일은 ults.js에 있다. rate는 피해(스킬과 같다), big은 엘리트와 보스에게 주는 피해의 비율, time은 이어지는 시간(초)
  ultimates: {
    swordsman: { name: '천지 가르기', type: 'physical', element: 'none', rate: 6, big: 1.1, time: 1.3, windup: 0.35, speed: 1000, half: 80, text: '화면 끝까지 닿는 거대한 검기를 날립니다' },
    hunter:    { name: '사냥의 시간', type: 'physical', element: 'none', big: 1, time: 6, haste: 0.6, speedUp: 0.3, extend: 0.15, most: 10, text: '6초 동안 공격과 이동이 빨라집니다. 처치하면 10초까지 늘어납니다' },
    pyro:      { name: '운석 낙하', type: 'magic', element: 'fire', rate: 3.2, big: 1, time: 5, delay: 1, reach: 420, blast: 185, burnRate: 0.7, text: '몬스터가 모인 곳에 운석이 떨어지고 불바다가 남습니다' },
    elementalist: { name: '원소 폭주', type: 'magic', element: 'fire', rate: 0.52, big: 1, time: 4, every: 0.1, arms: 2, text: '4초 동안 사방으로 원소탄을 쏟아냅니다' },
    paladin:   { name: '성역', type: 'physical', element: 'none', rate: 1, big: 1, time: 6, radius: 165, heal: 0.04, guard: 0.5, text: '6초 동안 빛의 원 안에서 체력을 회복하고 피해를 절반만 받습니다' },
    guardian:  { name: '철벽 반격', type: 'physical', element: 'none', rate: 3, more: 0.7, most: 8, big: 0.9, time: 4, radius: 240, block: true, text: '4초 동안 공격을 모두 막고, 막은 만큼 센 충격파로 돌려줍니다' },
    gale:      { name: '질풍 난무', type: 'physical', element: 'none', rate: 1.5, big: 0.5, time: 1.75, every: 0.16, cuts: 10, reach: 290, radius: 72, text: '몬스터 사이를 순간이동하며 10번 벱니다. 그동안 피해를 받지 않습니다' },
    volt:      { name: '뇌전 질주', type: 'magic', element: 'electric', rate: 2.2, big: 0.35, time: 5, every: 0.4, dash: 0.3, linger: 1.6, radius: 40, text: '5초 동안 대시를 연달아 쓰고 지나간 자리에 번개가 남습니다. 대시하는 동안 피해를 받지 않습니다' },
    spiritist: { name: '정령왕 소환', type: 'magic', element: 'wind', rate: 1.1, big: 0.5, time: 8, reach: 380, pull: 230, radius: 105, speed: 75, force: 190, text: '8초 동안 큰 회오리가 몬스터를 끌어모읍니다' },
    marksman:  { name: '별을 꿰는 화살', type: 'physical', element: 'none', rate: 15, side: 5, big: 1, time: 1.4, windup: 0.9, reach: 620, half: 26, text: '체력이 가장 많은 몬스터를 크게 꿰뚫습니다' },
    // below: 이 비율 아래면 바로 처치. 엘리트와 보스는 잃은 체력의 lost만큼, 최대 cap배
    reaper:    { name: '사형 선고', type: 'physical', element: 'dark', rate: 2.5, big: 1, time: 2, reach: 560, below: 0.4, lost: 0.12, cap: 9, text: '모두에게 표식을 남기고, 2초 뒤 체력이 40% 아래면 처치합니다. 엘리트와 보스는 잃은 체력만큼 피해를 받습니다' },
    // heal: 0.5초마다 주위의 몬스터 한 마리당 회복(최대 crowd마리)
    nightlord: { name: '피의 밤', type: 'physical', element: 'dark', rate: 0.7, big: 0.8, time: 6, radius: 220, heal: 0.004, crowd: 8, text: '6초 동안 주위의 체력을 빨아들여 회복하고 보호막을 만듭니다' },
    puppeteer: { name: '인형극의 막', type: 'magic', element: 'none', big: 1, time: 8, giant: 1.9, dolls: 2, text: '8초 동안 인형이 거대해지고 쓰러지지 않습니다. 인형의 피해가 두 배가 됩니다' },
    necromancer: { name: '망자의 행진', type: 'magic', element: 'none', big: 1, time: 10, bones: 10, bigShare: 0.7, text: '해골 10마리가 한꺼번에 일어나 10초 동안 싸웁니다' },
    cryo:      { name: '절대 영도', type: 'physical', element: 'ice', rate: 4.5, big: 1.2, time: 3, reach: 560, text: '화면 전체를 3초 얼린 뒤 깨뜨립니다. 엘리트와 보스는 느려집니다' },
    dancer:    { name: '칼날 윤무', type: 'physical', element: 'ice', rate: 0.8, big: 0.8, time: 5, count: 8, orbit: 100, size: 23, every: 0.35, text: '5초 동안 고리칼 8개가 주위를 돕니다' },
    plague:    { name: '까마귀 떼', type: 'magic', element: 'poison', rate: 0.6, big: 0.9, time: 6, every: 0.5, radius: 230, crows: 14, text: '6초 동안 까마귀 떼가 주위를 맴돌며 역병을 퍼뜨립니다' },
    alchemist: { name: '현자의 돌', type: 'magic', element: 'none', rate: 1.1, big: 0.8, time: 3.6, every: 0.18, reach: 330, blast: 80, heal: 0.2, text: '온갖 병을 쏟아부으며 체력을 조금씩 회복합니다' },
    shadowlord: { name: '그림자 군단', type: 'physical', element: 'dark', rate: 0.25, big: 0.9, time: 5, count: 6, ring: 96, every: 0.5, last: 1.25, cross: 230, text: '5초 동안 분신 여섯이 단검을 퍼붓고, 마지막에 한꺼번에 베며 표식을 터뜨립니다' },
    phantom:   { name: '환영 일섬', type: 'physical', element: 'dark', rate: 1.4, big: 0.9, time: 1.2, every: 0.04, reach: 430, text: '사라진 채 주위의 모든 몬스터에게 표식을 가득 새기고 한꺼번에 터뜨립니다' },
    // tolls번 울린다. slow는 엘리트와 보스가 느려지는 정도
    tollkeeper: { name: '자정', type: 'physical', element: 'none', rate: 0.75, big: 0.9, time: 4, tolls: 12, radius: 270, halt: 0.9, slow: 0.7, text: '4초 동안 시간이 멈추고 종이 12번 울립니다. 엘리트와 보스는 아주 느려집니다' },
    mainspring: { name: '태엽 해방', type: 'physical', element: 'none', rate: 0.8, big: 0.75, time: 5, hands: 12, radius: 195, every: 0.34, last: 5, text: '5초 동안 바늘 12개가 빠르게 돌고 마지막에 크게 터집니다' },
    thornqueen: { name: '장미 미궁', type: 'magic', element: 'none', rate: 0.75, big: 0.9, time: 6, radius: 230, every: 0.5, slow: 0.5, bigSlow: 0.25, text: '6초 동안 가시 울타리로 몬스터를 가두고 찌릅니다. 가두어진 몬스터는 느려집니다' },
    pollinator: { name: '만개', type: 'magic', element: 'poison', rate: 0.55, big: 0.9, time: 5, every: 0.6, flowers: 8, ring: 150, blast: 100, text: '5초 동안 커다란 꽃 여덟 송이가 피어 꽃가루 독을 뿜습니다' },
    tidequeen: { name: '대홍수', type: 'magic', element: 'water', rate: 0.62, big: 0.9, time: 5, every: 0.4, radius: 320, slow: 0.5, bigSlow: 0.25, force: 95, last: 3.5, text: '5초 동안 물이 차올라 몬스터를 소용돌이로 끌어모으고, 마지막에 솟구칩니다' },
    abyssal:   { name: '크라켄', type: 'magic', element: 'water', rate: 2.1, big: 0.8, time: 4.2, every: 0.3, arms: 6, reach: 330, blast: 90, text: '4초 동안 거대한 촉수가 몬스터가 모인 곳을 내려칩니다' },
    furnace:   { name: '지옥 용광로', type: 'physical', element: 'fire', rate: 1.15, big: 0.8, time: 5, every: 0.22, reach: 300, blast: 88, text: '5초 동안 땅이 갈라지고 불기둥이 연달아 솟습니다. 끝나면 망치가 가득 달아오릅니다' },
    // rate는 떨어지는 칼, homeRate는 끝날 때 돌아오는 칼의 피해. fall은 떨어지는 시간
    swordlord: { name: '칼의 비', type: 'physical', element: 'none', rate: 1.1, homeRate: 0.45, big: 0.8, time: 4, every: 0.13, fall: 0.25, reach: 380, blast: 52, text: '4초 동안 하늘에서 칼이 쏟아져 박히고, 끝나면 한꺼번에 돌아옵니다' },
    greatblade: { name: '무덤의 왕검', type: 'physical', element: 'none', rate: 5, ringRate: 1.1, big: 0.9, time: 3.6, delay: 0.6, gap: 0.6, rings: 5, reach: 420, blast: 170, wave: 230, text: '몬스터가 모인 곳에 거대한 칼이 떨어져 3초 동안 박힌 채 충격파를 냅니다' },
    gravelady: { name: '관들의 원무', type: 'physical', element: 'none', rate: 1, big: 0.7, time: 5, count: 6, ring: 165, size: 34, turn: 1.5, every: 0.35, text: '5초 동안 관 여섯 개가 사슬에 묶여 주위를 크게 돕니다' },
    // rise까지 솟고, close까지 pull 안의 몬스터를 빨아들이고, boom에 터진다
    lastrite:  { name: '장례식', type: 'physical', element: 'none', rate: 7.5, big: 0.9, time: 2.9, rise: 0.5, close: 2, boom: 2.4, reach: 420, pull: 330, blast: 220, speed: 460, text: '거대한 관이 솟아 몬스터를 빨아들인 뒤 닫히고 터집니다' },
    jester:    { name: '한마당', type: 'physical', element: 'none', rate: 1.4, big: 0.8, time: 6, every: 0.22, ring: 105, size: 1.1, text: '6초 동안 세 탈의 분신이 나와 함께 춤추며 공격합니다' },
    oni:       { name: '도깨비 놀음', type: 'physical', element: 'none', rate: 4.2, big: 0.9, time: 2.9, delay: 0.7, gap: 0.75, bites: 3, reach: 460, blast: 200, text: '거대한 도깨비 탈이 나타나 세 번 물어뜯습니다' },
    // rings번 더 울린다. gap은 사이의 시간
    anvilmaster: { name: '하늘의 모루', type: 'physical', element: 'none', rate: 5, ringRate: 2.2, big: 0.9, time: 3, delay: 0.7, gap: 0.6, rings: 3, reach: 400, blast: 165, wave: 220, text: '몬스터가 모인 곳에 거대한 모루가 떨어지고, 세 번 더 울려 충격파를 냅니다' },
  },

  // 의상 가격(은실). plain은 색을 바꾼 것, special은 모양까지 바꾼 것
  looks: {
    plain:   { name: '일반', price: 60,  text: '색과 작은 장식이 바뀝니다' },
    special: { name: '희귀', price: 100, text: '옷의 모양이 바뀝니다' },
    epic:    { name: '영웅', price: 180, text: '공격 이펙트도 바뀝니다' },
    legend:  { name: '전설', price: 300, text: '공격 이펙트와 발자국, 몸 둘레의 조각까지 바뀝니다' },
  },
  // 프로필 장식의 값(은실). 등급은 의상과 같다. title: 수식언, other: 프레임과 배경
  decor: { title: { plain: 30, special: 50, epic: 90, legend: 150 }, other: { plain: 40, special: 70, epic: 120, legend: 200 } },
  // 날마다 파는 의상의 수, 하루 한 번 받는 은실
  // decor: 날마다 파는 장식의 수 (수식언, 프레임, 배경)
  daily: { looks: 6, gift: 20, decor: { title: 6, frame: 6, back: 5 } },
  // 기간 한정: from부터 to까지(달, 날. 두 날 모두 포함) 해마다 열린다. gift는 그동안의 선물
  // 새 시즌을 더하는 법: 여기에 한 줄을 넣고, skins.js의 의상에 season: '이름'을 적는다
  seasons: {
    christmas: { name: '크리스마스', from: [12, 18], to: [1, 6], gift: 40 },
  },

  potionHeal: 0.35,      // 엘리트가 떨어뜨리는 물약: 최대 체력의 35% 회복
  smallPotion: { chance: 0.01, heal: 0.15 }, // 일반 몬스터가 1% 확률로 떨어뜨리는 작은 물약: 최대 체력의 15% 회복

  // 경험치와 레벨업
  level: {
    firstNeed: 8,        // 첫 레벨업에 필요한 구슬
    needMore: 7,         // 레벨마다 더 필요한 구슬
    pickup: 80,          // 구슬이 끌려오는 거리
  },

  // 스탯 카드: add = 한 번에 오르는 양, max = 최대 횟수
  // 고를 카드가 3장보다 적으면 max를 넘긴 카드도 나오고, 그때는 extra만큼 오른다
  cards: {
    strength: { add: 3,    max: 5, extra: 1 },
    health:   { add: 3,    max: 5, extra: 1 },  // 최대 체력이 늘어난 만큼 회복
    speed:    { add: 1.2,  max: 3 },
    defense:  { add: 1.2,  max: 5 },  // 1당 받는 피해 1 감소, 최소 1은 받음
    haste:    { add: 0.2,  max: 5, extra: 0.05 },  // 쿨타임 = 원래 쿨타임 / 공격 속도
    range:    { add: 0.13, max: 5, extra: 0.05 },
    magic:    { add: 3,    max: 5, extra: 1 },
  },

  // 5레벨 갈림길: 스킬이 5레벨이 되면 둘 중 하나를 고른다. 한 판 동안 바꿀 수 없다
  // 효과의 숫자는 아래 skills와 같은 방식으로 더해진다. 새 스킬에 넣으려면 여기에 두 길을 적고 skills의 다섯째 줄을 FORK로 바꾼다
  forks: {
    recall: [
      // past: 지나가며 주는 피해의 비율, beyond: 지나쳐 날아가는 거리, replant: 다시 박히는 수
      { name: '지나치는 칼', past: 0.4, beyond: 190, replant: 3, text: '돌아온 칼이 반대쪽까지 날아가며 40%의 피해를 한 번 더 줍니다. 세 자루까지 그 자리에 다시 박힙니다' },
      { name: '빠른 회수', refund: 0.3, damage: 0.15, text: '피해 15% 증가. 칼을 다섯 자루 이상 불러들이면 대시 쿨타임이 30% 줄어듭니다' },
    ],
    hum: [
      // link: 두 칼이 이어지는 거리, half: 칼바람 너비의 절반
      { name: '맞울림', link: 200, half: 18, text: '가까이 박힌 두 칼 사이를 칼바람이 이어, 그 사이의 몬스터도 벱니다' },
      // deeper: 겹칠 때마다 더해지는 피해
      { name: '깊은 울림', deeper: 0.15, slow: 0.2, text: '여러 칼의 울림이 겹친 곳에서 추가 피해가 25%에서 40%로 늘고, 몬스터가 20% 느려집니다' },
    ],
    snatch: [
      { name: '한 바퀴', turn: 1, text: '반 바퀴 대신 한 바퀴를 돕니다' },
      // hurl: 던지는 거리, heft: 엘리트와 보스에게 늘어나는 피해
      { name: '관 던지기', hurl: 260, heft: 0.5, text: '대시하는 쪽으로 관을 곧게 던졌다가 끌어옵니다. 엘리트와 보스에게 50% 더 아픕니다' },
    ],
    bury: [
      { name: '두 번째 장례', again: 0.5, text: '같은 자리에서 절반의 피해로 한 번 더 터집니다' },
      // hold: 막 다 찼을 때의 세기, best: 가장 셀 때
      { name: '눌러 담기', hold: 1.25, best: 2.5, text: '다 차도 바로 터지지 않고 다음 대시 때 터집니다. 더 담을수록 세져 2.5배까지 오릅니다' },
    ],
    swap: [
      { name: '탈의 기운', aura: 4, might: 0.2, swift: 0.2, calm: 0.25, text: '바꾼 뒤 4초 동안 백정탈은 피해 20% 증가, 각시탈은 이동 속도 20% 증가, 양반탈은 받는 피해 25% 감소' },
      { name: '한숨 돌리기', mend: 0.03, text: '탈이 바뀔 때마다 최대 체력의 3%를 회복합니다' },
    ],
    overlay: [
      { name: '겹친 탈', both: 1, text: '새로 쓴 탈의 공격도 함께 크게 나갑니다' },
      { name: '남겨 둔 탈', stay: 4, beat: 1, share: 0.5, text: '벗은 탈이 그 자리에 4초 동안 남아 1초마다 절반의 피해로 공격합니다' },
    ],
    needle: [
      // hex번 맞으면 boom의 피해로 터진다
      { name: '터지는 저주', count: 1, hex: 3, boom: 1.2, blast: 62, text: '3발을 쏩니다. 바늘에 3번 맞은 몬스터가 터지며 주위도 다칩니다' },
      { name: '저주의 실', count: 1, thread: 0.2, threadTime: 3, text: '3발을 쏩니다. 바늘에 맞은 몬스터는 3초 동안 소환체에게 피해를 20% 더 받습니다' },
    ],
    doll: [
      { name: '엉키는 실', damage: 0.25, tough: 0.3, tangle: 0.3, tangleBig: 0.15, tangleTime: 2, text: '인형이 벤 몬스터가 2초 동안 느려집니다. 피해 25%, 체력 30% 증가' },
      { name: '원망하는 인형', tough: 0.3, damage: 0.1, grudge: 0.3, grudgeTime: 3, text: '인형을 때린 몬스터는 3초 동안 저주 바늘에 30% 더 다칩니다. 피해 10%, 체력 30% 증가' },
    ],
    raise: [
      // corpse: 터지는 크기, perSecond: 1초에 터지는 수
      { name: '시체 폭발', chance: 0.15, corpse: 58, boom: 0.9, perSecond: 2, text: '되살아날 확률 55%로 증가. 되살아난 몬스터가 사라질 때 작게 터집니다. 1초에 2번까지' },
      // thrall초 동안 싸운다. rest: 보스전에서 다시 일어나기까지 쉬는 시간
      { name: '큰 부하', damage: 0.3, thrall: 20, rest: 8, text: '피해 30% 증가. 쓰러뜨린 엘리트가 되살아나 20초 동안 함께 싸웁니다. 보스전에서는 마지막 엘리트가 다시 일어납니다' },
    ],
    reap: [
      { name: '큰 낫질', damage: 0.3, reach: 0.15, text: '피해 30% 증가, 범위 15% 증가' },
      // bloody: 더 쓰는 체력의 비율, later초 뒤에 scar의 피해로 다시 베인다
      { name: '피의 검흔', bloody: 1, scar: 0.7, later: 1, text: '체력을 두 배로 쓰는 대신, 벤 자리가 1초 뒤 70%의 피해로 한 번 더 베입니다' },
    ],
    nova: [
      { name: '두 번째 어둠', again: 0.5, text: '절반의 피해로 한 번 더 터집니다' },
      // brink, wider: 체력이 0에 가까울 때 늘어나는 피해와 크기
      { name: '벼랑 끝', brink: 1, wider: 0.3, text: '체력이 적을수록 크고 세게 터져 피해가 두 배까지 늘어납니다. 체력이 20% 아래면 체력을 쓰지 않고 터집니다' },
    ],
    chakram: [
      { name: '거대 고리칼', wide: 0.8, text: '고리칼이 80% 더 커집니다' },
      // beat초마다 loiter번 때린다. circle: 맴도는 크기(고리칼의 배)
      { name: '맴도는 고리칼', loiter: 3, beat: 0.15, share: 0.4, circle: 1.9, text: '가장 먼 곳에서 맴돌며 40%의 피해로 3번 더 때린 뒤 돌아옵니다' },
    ],
    frost: [
      // stab: 가시 하나의 피해, fly: 날아가는 거리(고리 범위의 배)
      { name: '얼음 파편', faster: 0.25, shards: 8, stab: 0.9, fly: 1.7, text: '고리가 퍼질 때 얼음 가시 8개가 사방으로 날아갑니다. 쿨타임 25% 감소' },
      // nip: 0.5초마다 주는 피해
      { name: '서리 지대', faster: 0.25, zone: 4, nip: 0.12, text: '고리가 4초 동안 따라다니며 다가오는 몬스터를 느리게 하고 조금씩 다치게 합니다. 쿨타임 25% 감소' },
    ],
    dagger: [
      { name: '부채 단검', fan: 5, text: '마지막 단검을 부채꼴로 5개 던져 여러 몬스터에게 표식을 남깁니다' },
      { name: '돌아오는 단검', home: 1, damage: 0.35, text: '단검이 끝까지 날아갔다가 돌아오며 표식을 한 번 더 남깁니다. 피해 35% 증가' },
    ],
    brand: [
      { name: '옮는 표식', spread: 1, text: '표식을 터뜨려 쓰러뜨리면 주위 몬스터에게 표식이 하나씩 옮아갑니다' },
      // thin: 셋을 넘은 표식의 힘
      { name: '깊은 표식', deep: 2, thin: 0.5, text: '표식이 5개까지 쌓입니다. 넷째와 다섯째는 절반의 힘입니다' },
    ],
    flask: [
      { name: '두 병', count: 1, text: '독병을 2개 던집니다' },
      { name: '진한 독', layers: 3, half: 0.5, longer: 1.5, text: '독이 1.5초 더 오래가고, 독병에 맞을 때마다 3번까지 겹칩니다. 둘째와 셋째는 절반의 피해입니다' },
    ],
    contagion: [
      // plague: 터지는 크기, boom: 옮은 독 한 번의 몇 배인지
      { name: '역병 폭발', plague: 62, boom: 2.2, text: '중독된 몬스터가 쓰러지면 터지며 주위에 피해를 주고 독을 옮깁니다' },
      { name: '쇠약', damage: 0.3, weary: 0.25, wearyBig: 0.12, sap: 0.2, text: '중독된 몬스터가 25% 느려지고, 부딪혀 주는 피해도 20% 줄어듭니다. 옮은 독의 피해 30% 증가' },
    ],
    seed: [
      { name: '흩뿌리기', count: 1, damage: 0.2, text: '씨앗을 하나 더 쏘고 피해 20% 증가' },
      { name: '파고드는 씨앗', dig: 1, damage: 0.3, text: '엘리트와 보스 곁에 꽃이 4번 대신 3번 맞힐 때마다 핍니다. 피해 30% 증가' },
    ],
    prune: [
      { name: '큰 가위', bite: 0.8, text: '스친 꽃이 무는 피해가 80% 늘어납니다' },
      { name: '옮겨 심기', carry: 3, text: '대시로 스친 꽃이 3송이까지 대시가 끝난 자리로 따라옵니다' },
    ],
    coffin: [
      { name: '무거운 관', damage: 0.7, slow: 0.3, push: 1.6, text: '관이 느려지는 대신 피해가 70% 늘고, 몬스터를 멀리 튕겨 냅니다' },
      { name: '열린 뚜껑', wraith: 1, text: '관이 지나간 자리에서 유령이 나와 가까운 몬스터에게 달려듭니다' },
    ],
    mask: [
      // less: 덜 쓰러뜨려도 되는 수, sooner: 저절로 바뀌는 시간이 줄어드는 비율
      { name: '빠른 장단', less: 5, sooner: 0.33, damage: 0.2, text: '탈이 5마리 더 빨리 바뀌고 피해 20% 증가' },
      { name: '깊은 몰입', deep: 0.08, deepest: 0.64, text: '같은 탈을 쓰는 동안 1초마다 피해가 8%씩, 64%까지 오르고, 탈이 바뀌면 처음으로 돌아갑니다' },
    ],
    blade: [
      // stick: 뽑을 때의 피해는 불러들이기의 몇 배인지
      { name: '박힌 칼', stick: 2.6, text: '칼이 땅 대신 몬스터의 몸에 박혀 함께 움직이고, 불러들일 때 뽑히며 크게 다치게 합니다' },
      { name: '세 갈래', fan: 3, damage: -0.75, text: '칼 세 자루를 부채꼴로 던집니다. 한 자루의 피해는 줄어듭니다' },
    ],
    slash: [
      // every번 벨 때마다 검기(edge)를 날린다
      { name: '검기', every: 3, text: '3번 벨 때마다 큰 검기가 날아가 모두 꿰뚫습니다' },
      { name: '사방 베기', back: 1, text: '등 뒤까지 모두 벱니다' },
    ],
    spin: [
      // pull: 범위의 몇 배까지 끌어당기는지
      { name: '소용돌이', pull: 1.7, again: 0.5, text: '주위의 몬스터를 끌어당긴 뒤 절반의 피해로 한 번 더 돕니다' },
      // gyre초 동안 beat초마다 share의 피해로 벤다. 인챈트는 세 번에 한 번만 발동한다
      { name: '칼폭풍', gyre: 3, beat: 0.5, share: 0.32, text: '3초 동안 움직이면서 계속 돕니다. 한 번의 피해는 32%로 줄어듭니다' },
    ],
    bolt: [
      { name: '파편탄', split: 3, share: 0.35, text: '맞은 자리에서 35%의 피해를 주는 작은 탄 3개로 갈라집니다' },
      // 같은 몬스터를 이어서 맞힐 때마다 ramp만큼, most까지 세진다
      { name: '집중탄', focus: 1, ramp: 0.1, most: 0.5, text: '모든 탄이 한 몬스터에게 모이고, 이어서 맞힐수록 피해가 50%까지 늘어납니다' },
    ],
    shot: [
      // heft: 밀어내는 세기 (보통 화살은 0.35)
      { name: '묵직한 화살', damage: 0.4, heft: 1.1, text: '피해가 40% 늘고 맞은 몬스터를 크게 밀어냅니다' },
      // 대시하는 순간 volley발을 share의 피해로 부채꼴로 쏜다
      { name: '대시 사격', volley: 5, share: 0.8, text: '대시하면 곧바로 부채꼴로 화살 5발을 쏩니다. 하나의 피해는 80%입니다' },
    ],
    fireball: [
      // chain: 폭발의 크기(파이어볼 기본 범위의 배), share: 피해의 비율, most: 한 번에 터지는 수
      { name: '연쇄 폭발', chain: 0.75, share: 0.5, most: 6, faster: 0.15, text: '폭발로 쓰러진 몬스터가 절반의 피해로 한 번 더 터집니다. 쿨타임 15% 감소' },
      // path초 동안 남고, 0.5초마다 heat의 피해를 준다. wide는 불의 반지름
      { name: '불의 길', path: 3, wide: 24, heat: 0.1, text: '날아간 자리에 불이 3초 동안 남아 지나는 몬스터를 태웁니다' },
    ],
    ward: [
      // boom: 마력의 몇 배로 터지는지, radius: 폭발의 반지름
      { name: '폭발 실드', boom: 3, radius: 170, burst: 0.4, text: '실드가 깨질 때 크게 터져 주위에 큰 피해를 주고 더 멀리 밀어냅니다' },
      // slower: 둘째 실드가 차는 시간의 배
      { name: '두 겹 실드', layers: 1, slower: 1.7, text: '실드를 두 개까지 모아 둡니다. 둘째 실드는 천천히 찹니다' },
    ],
    orbs: [
      { name: '세 원소', trio: 1, count: 2, damage: 0.15, chill: 0.3, chillBig: 0.15, text: '2발을 더 쏘고 불, 전기, 얼음 탄이 섞여 나갑니다. 태우고, 이어지고, 느리게 합니다' },
      { name: '융합탄', fuse: 4, share: 0.45, blast: 120, text: '4번 쏠 때마다 모든 탄이 하나로 뭉쳐 크게 터집니다' },
    ],
    shock: [
      { name: '연쇄 번개', jumps: 2, text: '번개가 2마리에게 더 이어집니다' },
      { name: '벼락', every: 3, smite: 1.2, blast: 70, text: '번개를 3번 맞은 몬스터에게 큰 벼락이 떨어져 가까운 몬스터까지 때립니다' },
    ],
    electric: [
      // bolts: 구름이 한 번에 때리는 수
      { name: '번개 구름', cloud: 2, radius: 95, bolts: 4, share: 0.2, text: '번개가 마지막에 닿은 자리에 2초 동안 구름이 남아 번개가 칩니다' },
      // 더 이을 몬스터가 없으면 back번까지 share의 피해로 되돌아온다
      { name: '되돌이 번개', jumps: 2, back: 2, share: 0.25, text: '번개가 2마리에게 더 이어집니다. 이을 몬스터가 없으면 되돌아와 25%의 피해로 두 번 더 때립니다' },
    ],
    power: [
      { name: '부채꼴 화살', count: 2, share: 0.7, text: '부채꼴로 3발을 쏩니다. 하나의 피해는 70%입니다' },
      // draft: 끌려오는 거리
      { name: '바람길', draft: 130, damage: 0.5, text: '화살이 지나는 길로 주위의 몬스터가 빨려 들어갑니다. 피해 50% 증가' },
    ],
    spirit: [
      { name: '돌풍탄', gust: 1, text: '바람 탄이 맞은 몬스터를 크게 밀어냅니다' },
      // orbit: 도는 거리가 늘어나는 양, rest: 공격을 한 번 막은 정령이 다시 막을 때까지
      { name: '수호 정령', shield: 1, orbit: 26, share: 0.35, rest: 3, text: '정령이 닿은 몬스터를 베고 날아오는 공격을 막습니다. 막은 정령은 3초를 쉽니다' },
    ],
    rain: [
      { name: '따라가는 비', follow: 3, beat: 0.5, share: 0.25, text: '3초 동안 몬스터를 따라다니며 내립니다. 한 번의 피해는 25%로 줄어듭니다' },
      { name: '못 박기', pin: 1, pinBig: 2, slow: 0.35, damage: 0.25, text: '맞은 몬스터의 발이 1초 동안 묶입니다. 엘리트와 보스는 느려집니다. 피해 25% 증가' },
    ],
    hands: [
      { name: '초침', third: 0.3, text: '아주 빠르게 도는 가느다란 바늘이 하나 더 생깁니다. 피해는 긴 바늘의 30%입니다' },
      { name: '큰 시계', reach: 0.3, text: '시계가 30% 커집니다. 종소리가 터지는 곳도 함께 넓어집니다' },
    ],
    flower: [
      { name: '두 송이', twin: 1, more: 4, text: '꽃이 한 번에 두 송이씩 피고 10송이까지 늘어납니다' },
      // devour: 체력이 이 비율보다 적은 일반 몬스터는 바로 삼킨다
      { name: '거대 식인꽃', more: -3, giant: 0.7, damage: 1.2, devour: 0.45, text: '꽃이 3송이까지만 피는 대신 아주 커집니다. 체력이 45% 아래인 일반 몬스터를 통째로 삼킵니다' },
    ],
    tide: [
      { name: '쌍둥이 파도', twin: 0.8, text: '뒤쪽으로도 해일이 나갑니다. 뒤쪽 해일의 피해는 80%입니다' },
      { name: '높은 파도', wide: 0.7, slow: 0.35, damage: 0.35, haul: 1, text: '느리지만 훨씬 크고 35% 더 아픈 해일입니다. 엘리트도 밀어냅니다' },
    ],
    bell: [
      { name: '메아리 종', again: 0.5, text: '종이 절반의 피해로 한 번 더 울립니다' },
      // lone: 하나뿐일 때 늘어나는 피해. crowd마리가 되면 0이 된다
      { name: '외로운 종', lone: 0.7, crowd: 9, text: '시계 안에 몬스터가 적을수록 종소리가 세집니다. 하나뿐이면 피해가 70% 늘어납니다' },
    ],
    rewind: [
      // relic초 동안 남고, 바늘이 spin배로 돌며 share의 피해를 준다
      { name: '남겨 둔 시계', relic: 3, spin: 2, share: 1, text: '되감으며 떠난 자리에 시계가 3초 동안 남아 바늘이 두 배로 빠르게 돕니다' },
      // spring초에 한 번. floor: 살아난 뒤 적어도 남는 체력의 비율
      { name: '마지막 태엽', spring: 180, floor: 0.3, text: '쓰러질 공격을 받으면 저절로 되감아 살아남습니다. 3분에 한 번만 됩니다' },
    ],
    stream: [
      { name: '두 줄기', count: 1, text: '물줄기가 다른 쪽으로 하나 더 나갑니다' },
      { name: '거센 물줄기', torrent: 0.4, text: '흠뻑 젖거나 촉수에 잡힌 몬스터에게 물줄기가 40% 더 아픕니다' },
    ],
    ebb: [
      { name: '빠른 물때', swift: 0.15, text: '대시가 15% 더 빨리 찹니다' },
      // trail초 동안 남는다. width: 해일 너비의 비율, every: 다시 젖을 때까지, wade: 네리사가 빨라지는 비율
      { name: '물길', trail: 4, width: 0.6, every: 1, wade: 0.2, text: '해일이 지나간 자리에 4초 동안 물이 남아 몬스터를 적시고, 네리사는 그 위에서 20% 빨라집니다' },
    ],
    hammer: [
      // crack: 피해의 비율, length와 half: 갈라지는 길이와 너비의 절반
      { name: '여진', faster: 0.15, crack: 0.5, length: 230, half: 34, text: '친 자리에서 앞으로 땅이 길게 갈라지며 절반의 피해를 줍니다. 쿨타임 15% 감소' },
      { name: '쇠 무르기', faster: 0.15, soften: 0.25, softTime: 4, text: '망치에 맞은 몬스터는 4초 동안 군터의 모든 공격에 25% 더 다칩니다. 쿨타임 15% 감소' },
    ],
    pillar: [
      // march: 솟는 수, share: 둘째부터의 피해, apart: 사이의 거리, gap: 사이의 시간
      { name: '불기둥 행렬', march: 3, share: 0.5, apart: 120, gap: 0.16, text: '불기둥 3개가 앞으로 차례로 솟습니다. 둘째와 셋째의 피해는 절반입니다' },
      { name: '다시 솟는 불기둥', again: 0.5, text: '같은 자리에서 절반의 피해로 한 번 더 솟습니다' },
    ],
    slag: [
      { name: '함께 터지는 쇳물', burst: 1, text: '불기둥이 솟으면 가까운 쇳물 웅덩이도 모두 함께 터집니다' },
      { name: '굳는 쇳물', harden: 0.35, text: '쇳물 위의 몬스터가 35% 느려집니다. 엘리트와 보스는 절반만 느려집니다' },
    ],
    lance: [
      { name: '세 갈래 창', prongs: 0.5, share: 1.5, text: '세 방향을 한꺼번에 찌릅니다. 하나의 피해는 150%입니다' },
      // thrusts번 찌른다. 마지막은 grow만큼 길고 swell만큼 넓다
      { name: '연속 찌르기', thrusts: 3, share: 0.75, grow: 0.25, swell: 0.6, text: '빠르게 3번 찌르고 마지막은 더 길고 넓습니다. 한 번의 피해는 75%로 줄어듭니다' },
    ],
  },

  // 스킬 레벨: 첫 줄이 레벨 1. 레벨이 오르면 그 줄의 효과가 더해진다 (0.2 = 20%)
  skills: {
    slash: [
      {},
      { damage: 0.2, text: '피해 20% 증가' },
      { angle: 50,   text: '더 넓은 각도를 벱니다' },
      { damage: 0.3, text: '피해 30% 증가' },
      FORK,
    ],
    spin: [
      {},
      { damage: 0.25, text: '피해 25% 증가' },
      { reach: 0.2,   text: '범위 20% 증가' },
      { faster: 0.2,  text: '쿨타임 20% 감소' },
      FORK,
    ],
    reap: [
      {},
      { damage: 0.2, text: '피해 20% 증가' },
      { angle: 60,   text: '더 넓은 각도를 벱니다' },
      { cheap: 0.5,  text: '쓰는 체력이 절반으로 줄어듭니다' },
      FORK,
    ],
    needle: [
      {},
      { damage: 0.3, text: '피해 30% 증가' },
      { count: 1,    text: '2발을 쏩니다' },
      { pierce: 1, damage: 0.2, text: '몬스터 1마리를 더 꿰뚫고 피해 20% 증가' },
      FORK,
    ],
    chakram: [
      {},
      { damage: 0.2, text: '피해 20% 증가' },
      { wide: 0.35,  text: '고리칼이 35% 커집니다' },
      { damage: 0.3, text: '피해 30% 증가' },
      FORK,
    ],
    frost: [
      {},
      { time: 1,     text: '느려지는 시간 1초 증가' },
      { reach: 0.25, text: '범위 25% 증가' },
      { slow: 0.15,  text: '15% 더 느려집니다' },
      FORK,
    ],
    dagger: [
      {},
      { damage: 0.3, text: '피해 30% 증가' },
      { wide: 0.3, reach: 0.2, text: '단검이 30% 커지고 20% 더 멀리 날아갑니다' },
      { damage: 0.3, text: '피해 30% 증가' },
      FORK,
    ],
    brand: [
      {},
      { each: 0.25,  text: '표식 하나마다 대시 피해가 125% 늘어납니다' },
      { blast: 0.5,  text: '표식 3개를 터뜨리면 주위 몬스터도 절반의 피해를 받습니다' },
      { each: 0.25,  text: '표식 하나마다 대시 피해가 150% 늘어납니다' },
      FORK,
    ],
    flask: [
      {},
      { damage: 0.25, text: '피해 25% 증가' },
      { wide: 0.25,  text: '웅덩이가 25% 커집니다' },
      { damage: 0.3, text: '피해 30% 증가' },
      FORK,
    ],
    contagion: [
      {},
      { targets: 1,  text: '1마리에게 더 옮습니다' },
      { damage: 0.3, text: '옮은 독의 피해 30% 증가' },
      { jump: 0.35,  text: '옮는 거리 35% 증가' },
      FORK,
    ],
    hands: [
      {},
      { damage: 0.25, text: '피해 25% 증가' },
      { reach: 0.12, text: '시계가 12% 커집니다' },
      { damage: 0.3, text: '피해 30% 증가' },
      FORK,
    ],
    bell: [
      {},
      { damage: 0.25, text: '피해 25% 증가' },
      { stun: 0.4,   text: '종소리에 맞은 몬스터가 0.4초 동안 멈춥니다' },
      { damage: 0.35, text: '피해 35% 증가' },
      FORK,
    ],
    rewind: [
      {},
      { faster: 0.2, text: '쿨타임 20% 감소' },
      { leave: 1,    text: '떠난 자리에서도 종이 크게 울립니다' },
      { heal: 0.25,  text: '잃은 체력의 75%를 되찾습니다' },
      FORK,
    ],
    seed: [
      {},
      { damage: 0.25, text: '피해 25% 증가' },
      { count: 1,    text: '씨앗을 하나 더 쏩니다' },
      { damage: 0.3, text: '피해 30% 증가' },
      FORK,
    ],
    flower: [
      {},
      { damage: 0.25, text: '무는 피해 25% 증가' },
      { reach: 0.25, text: '25% 더 멀리 있는 몬스터까지 뭅니다' },
      { damage: 0.35, text: '무는 피해 35% 증가' },
      FORK,
    ],
    prune: [
      {},
      { bite: 1,     text: '대시로 스친 꽃이 주위의 몬스터를 모두 뭅니다' },
      { grow: 0.2, near: 0.3, text: '꽃이 더 크게 자라고, 조금 떨어진 꽃까지 닿습니다' },
      { quick: 0.2,  text: '대시 쿨타임 20% 감소' },
      FORK,
    ],
    stream: [
      {},
      { damage: 0.25, text: '피해 25% 증가' },
      { reach: 0.2, wide: 0.25, text: '20% 더 멀리, 25% 더 넓게 나갑니다' },
      { damage: 0.3, text: '피해 30% 증가' },
      FORK,
    ],
    tide: [
      {},
      { damage: 0.25, text: '피해 25% 증가' },
      { wide: 0.25,  text: '해일이 25% 넓어집니다' },
      { damage: 0.3, text: '피해 30% 증가' },
      FORK,
    ],
    ebb: [
      { swift: 0.1 },
      { slow: 0.3,   text: '해일에 맞은 몬스터가 3초 동안 30% 느려집니다' },
      { swift: 0.1,  text: '대시가 10% 더 빨리 찹니다' },
      { drench: 1,   text: '해일에 맞은 몬스터가 흠뻑 젖습니다' },
      FORK,
    ],
    hammer: [
      {},
      { damage: 0.25, text: '피해 25% 증가' },
      { wide: 0.2,   text: '내리치는 범위가 20% 넓어집니다' },
      { damage: 0.3, text: '피해 30% 증가' },
      FORK,
    ],
    pillar: [
      {},
      { damage: 0.25, text: '피해 25% 증가' },
      { blast: 0.25, text: '불기둥이 25% 커집니다' },
      { damage: 0.35, text: '피해 35% 증가' },
      FORK,
    ],
    slag: [
      {},
      { damage: 0.3, text: '피해 30% 증가' },
      { count: 1,    text: '쇳물이 한 방울 더 튑니다' },
      { time: 1.5, damage: 0.3, text: '웅덩이가 1.5초 더 남고 피해 30% 증가' },
      FORK,
    ],
    blade: [
      {},
      { damage: 0.25, text: '피해 25% 증가' },
      { faster: 0.15, text: '쿨타임 15% 감소' },
      { damage: 0.3, text: '피해 30% 증가' },
      FORK,
    ],
    recall: [
      {},
      { damage: 0.25, text: '피해 25% 증가' },
      { wide: 0.4,  text: '돌아오는 칼이 40% 넓게 벱니다' },
      { damage: 0.3, text: '피해 30% 증가' },
      FORK,
    ],
    hum: [
      {},
      { damage: 0.3, text: '피해 30% 증가' },
      { reach: 0.2, text: '울리는 범위 20% 증가' },
      { damage: 0.35, text: '피해 35% 증가' },
      FORK,
    ],
    coffin: [
      {},
      { damage: 0.25, text: '피해 25% 증가' },
      { size: 0.2,   text: '관이 20% 커집니다' },
      { damage: 0.3, text: '피해 30% 증가' },
      FORK,
    ],
    snatch: [
      {},
      { damage: 0.3, text: '피해 30% 증가' },
      { quick: 0.15, text: '대시 쿨타임 15% 감소' },
      { damage: 0.35, text: '피해 35% 증가' },
      FORK,
    ],
    bury: [
      {},
      { damage: 0.3, text: '피해 30% 증가' },
      { less: 4,     text: '16마리만 담아도 터집니다' },
      { blast: 0.25, damage: 0.15, text: '폭발 범위 25%, 피해 15% 증가' },
      FORK,
    ],
    mask: [
      {},
      { damage: 0.25, text: '피해 25% 증가' },
      { wide: 0.15,  text: '모든 탈의 공격 범위 15% 증가' },
      { damage: 0.3, text: '피해 30% 증가' },
      FORK,
    ],
    swap: [
      {},
      { less: 2,     text: '탈이 2마리 더 빨리 바뀝니다' },
      { rush: 0.4,   text: '탈이 바뀐 뒤 4초 동안 공격이 40% 빨라집니다' },
      { less: 2,     text: '탈이 2마리 더 빨리 바뀝니다' },
      FORK,
    ],
    overlay: [
      {},
      { damage: 0.3, text: '피해 30% 증가' },
      { wide: 0.2,   text: '20% 더 크게 나갑니다' },
      { damage: 0.35, text: '피해 35% 증가' },
      FORK,
    ],
    doll: [
      {},
      { count: 1,    text: '칼 인형이 2마리가 됩니다' },
      { damage: 0.25, tough: 0.3, text: '인형의 피해 25%, 체력 30% 증가' },
      { count: 1,    text: '칼 인형이 3마리가 됩니다' },
      FORK,
    ],
    raise: [
      {},
      { chance: 0.1, text: '되살아날 확률 40%로 증가' },
      { damage: 0.25, tough: 0.3, text: '되살아난 몬스터의 피해 25%, 체력 30% 증가' },
      { count: 2,    text: '최대 8마리까지 되살아납니다' },
      FORK,
    ],
    nova: [
      {},
      { damage: 0.25, text: '피해 25% 증가' },
      { reach: 0.2,   text: '범위 20% 증가' },
      { faster: 0.2,  text: '쿨타임 20% 감소' },
      FORK,
    ],
    bolt: [
      {},
      { count: 1,  text: '2발을 쏩니다' },
      { damage: 0.2, text: '피해 20% 증가' },
      { count: 1,  text: '3발을 쏩니다' },
      FORK,
    ],
    flame: [
      {},
      { chance: 0.15, text: '발동 확률 45%로 증가' },
      { time: 2,      text: '화상 시간 2초 증가' },
      { chance: 0.15, damage: 0.3, text: '발동 확률 60%로 증가, 화상 피해 30% 증가' },
      { spread: 1,    text: '불타는 몬스터가 쓰러지면 주위로 불이 번집니다' },
    ],
    shock: [
      {},
      { chance: 0.15, text: '발동 확률 45%로 증가' },
      { jumps: 1,     text: '번개가 1마리에게 더 이어집니다' },
      { chance: 0.15, damage: 0.3, text: '발동 확률 60%로 증가, 피해 30% 증가' },
      FORK,
    ],
    electric: [
      {},
      { jumps: 1,    text: '번개가 1마리에게 더 이어집니다' },
      { damage: 0.3, text: '피해 30% 증가' },
      { jumps: 2,    text: '번개가 2마리에게 더 이어집니다' },
      FORK,
    ],
    fireball: [
      {},
      { damage: 0.25, text: '피해 25% 증가' },
      { blast: 0.25,  text: '폭발 범위 25% 증가' },
      { damage: 0.35, text: '피해 35% 증가' },
      FORK,
    ],
    lance: [
      {},
      { damage: 0.2, text: '피해 20% 증가' },
      { wide: 0.4,   text: '너비 40% 증가' },
      { damage: 0.3, text: '피해 30% 증가' },
      FORK,
    ],
    shot: [
      {},
      { damage: 0.2, text: '피해 20% 증가' },
      { count: 1,    text: '2발을 쏩니다' },
      { damage: 0.3, text: '피해 30% 증가' },
      FORK,
    ],
    power: [
      {},
      { damage: 0.3, text: '피해 30% 증가' },
      { faster: 0.2, text: '쿨타임 20% 감소' },
      { damage: 0.4, text: '피해 40% 증가' },
      FORK,
    ],
    spirit: [
      {},
      { damage: 0.25, text: '피해 25% 증가' },
      { count: 1,     text: '정령이 2마리가 됩니다' },
      { faster: 0.2,  text: '쿨타임 20% 감소' },
      FORK,
    ],
    rain: [
      {},
      { damage: 0.25, text: '피해 25% 증가' },
      { blast: 0.25,  text: '범위 25% 증가' },
      { faster: 0.2,  text: '쿨타임 20% 감소' },
      FORK,
    ],
    ward: [
      {},
      { faster: 0.2, text: '쿨타임 20% 감소' },
      { burst: 1,    text: '깨질 때 주위를 밀어냅니다' },
      { faster: 0.2, text: '쿨타임 20% 감소' },
      FORK,
    ],
    orbs: [
      {},
      { count: 1,    text: '1발을 더 쏩니다' },
      { damage: 0.2, text: '피해 20% 증가' },
      { count: 2,    text: '2발을 더 쏩니다' },
      FORK,
    ],
  },

  // 전직: 레벨 minLevel부터, 조건을 채운 뒤 레벨이 오르면 카드가 추가로 나온다. 한 판에 한 번
  // goals(조건)를 모두 채워야 한다: sweeps 한 번에 2마리 이상 처치한 횟수, streak 맞지 않고 연속 처치, level 레벨, hurt 받은 피해,
  // cast 속성 스킬로 처치, brink 체력이 절반 아래일 때 처치, drained 처치로 회복한 체력, dolls 인형으로 처치, needles 저주 바늘로 처치, backs 돌아오는 고리칼로 처치, spreads 독을 옮긴 횟수, cuts 대시로 처치, tolls 종소리로 처치, blooms 꽃으로 처치, waves 해일로 처치, pillars 불기둥으로 처치, recalls 불러들인 칼로 처치, caskets 관으로 처치, swaps 탈 바꾸기, cuts2 백정탈로 처치, blend 마력탄과 속성 스킬 레벨의 합, 스킬 이름은 그 스킬의 레벨. path가 있으면 그 스킬을 배운 판에서, 조건을 채우는 순간 카드 없이 바로 전직한다
  promotions: {
    minLevel: 5,
    swordsman: { name: '검사', goals: { sweeps: 15 }, look: 'power', bonus: 0.27, reach: 0.2 },
    hunter:    { name: '사냥꾼', goals: { streak: 40 }, look: 'swift', bonus: 0.05, speed: 0.1, haste: 0.2 },
    // sturdy: 받는 피해가 줄어드는 비율 (방어로 빼기 전에)
    // 성기사: 1초마다 최대 체력의 heal만큼 회복. 대시하면 dashHeal만큼 회복하고, 대시가 끝나면 aegis초 동안 받는 피해가 aegisCut만큼 줄어든다
    paladin:   { name: '성기사', goals: { level: 10 }, look: 'holy', bonus: 0.05, sturdy: 0.2, heal: 0.011, dashHeal: 0.03, aegis: 1, aegisCut: 0.5 },
    // 수호기사: 대시가 방패 돌진으로 바뀐다
    guardian:  { name: '수호기사', goals: { hurt: 50 }, look: 'power', defense: 4, sturdy: 0.2, active: 'charge' },
    // 화염 마법사: 파이어볼에 맞은 몬스터가 burn초 동안 불탄다 (1초마다 마력 × burnRate)
    pyro:      { name: '화염 마법사', goals: { cast: 40 }, look: 'fire', bonus: 0.05, burn: 3, burnRate: 0.65 },
    // 전기 마법사: 번개가 더 이어지고, 감전 시간이 stun초 늘어난다
    storm:     { name: '전기 마법사', goals: { cast: 40 }, look: 'electric', bonus: 0.25, jumps: 2, stun: 0.3 },
    // 질풍 검사: 검술 쪽. 베기와 회전 베기가 세지고 빨라진다
    gale:      { name: '질풍 검사', goals: { level: 10, slash: 5 }, look: 'swift', bonus: 0.1, haste: 0.2, speed: 0.1 },
    // 전격 검사: 베기마다 전격파(surge)를 날린다. zap이면 대시로 스친 몬스터에게도 번개가 친다
    volt:      { name: '전격 검사', goals: { level: 10, shock: 5 }, look: 'electric', chance: 0.05, jumps: 1, wave: true, zap: true },
    // 정령술사: 정령이 spirits마리 늘고 boost만큼 세진다. 활 스킬(drop)은 더 쓰지 않고, 올려 둔 활 스킬 레벨마다 정령 피해가 carry만큼 는다
    spiritist: { name: '정령술사', path: 'spirit', goals: { spirit: 4 }, look: 'wind', spirits: 2, boost: { spirit: 1 }, drop: ['shot', 'rain'], carry: 0.1 },
    // 명궁: 화살이 shots발 늘어난다
    marksman:  { name: '명궁', path: 'power', goals: { power: 4 }, look: 'swift', bonus: 0.05, shots: 1 },
    // 사신: 체력이 finish 비율 아래인 몬스터를 바로 처치한다. 엘리트와 보스에게는 그때부터 피해가 finishBig만큼 늘어난다
    reaper:    { name: '사신', goals: { level: 10, brink: 40 }, look: 'reaper', bonus: 0.45, defense: 5, finish: 0.25, finishBig: 0.5 },
    // 밤의 군주: 준 피해의 drain(엘리트와 보스는 drainBig)만큼 회복하고, 넘치면 최대 체력의 shield까지 보호막이 된다
    nightlord: { name: '밤의 군주', goals: { level: 10, drained: 200 }, look: 'night', drain: 0.011, drainBig: 0.04, shield: 0.3 },
    // 인형술사: 칼 인형에 더해 troupe의 인형들이 나온다
    puppeteer: { name: '인형술사', goals: { level: 10, dolls: 40 }, look: 'puppet', bonus: 0.35, troupe: ['shield', 'witch'] },
    // 네크로맨서: 인형이 사라지고 소환 스킬이 부활로 바뀐다 (레벨은 그대로)
    necromancer: { name: '네크로맨서', goals: { level: 10, needles: 60 }, look: 'necro', bonus: 0.2, undead: true },
    // 빙결사: 고리칼에 freeze번 맞은 몬스터가 ice초 동안 언다. 얼어 있는 몬스터는 피해를 shatter만큼 더 받는다
    // 엘리트와 보스는 얼지 않고 그동안 iceSlow만큼 느려진다. 한 번 얼면 iceRest초가 지나야 다시 언다
    cryo:      { name: '빙결사', goals: { level: 10, frost: 3 }, look: 'cryo', bonus: 0.25, freeze: 2, ice: 1.8, shatter: 0.3, iceSlow: 0.4, iceRest: 4 },
    // 칼날 무희: 고리칼을 rings개 더 던진다. 대신 하나하나의 피해가 thin만큼 줄어든다
    dancer:    { name: '칼날 무희', goals: { level: 10, backs: 60 }, look: 'dance', rings: 1, thin: 0.42, haste: 0.05, speed: 0.05 },
    // 역병 군주: 독이 farther만큼 더 멀리, more마리에게 더 옮고, 중독이 linger초 더 이어진다
    plague:    { name: '역병 군주', goals: { level: 10, spreads: 60 }, look: 'plague', bonus: 0.1, farther: 0.4, more: 1, linger: 1 },
    // 연금술사: 독병을 던질 때마다 불, 얼음, 회복 병을 차례로 하나 더 던진다
    alchemist: { name: '연금술사', goals: { level: 10, flask: 3 }, look: 'alchemy', bonus: 0.05, mix: true },
    // 그림자 군주: 대시를 시작한 자리에 linger초 동안 분신이 남아 every초마다 단검을 던진다. echo는 분신이 주는 피해의 비율
    shadowlord: { name: '그림자 군주', goals: { level: 10, cuts: 60 }, look: 'shadow', bonus: 0.12, linger: 4, every: 0.8, echo: 1.2 },
    // 환영 검객: 표식 3개를 터뜨리면 대시가 하나 돌아온다. 한 번 돌아온 뒤 renew초 동안은 다시 돌아오지 않는다
    phantom:   { name: '환영 검객', goals: { level: 10, brand: 3 }, look: 'phantom', bonus: 0.02, renew: 22 },
    // 자정의 종지기: 종소리에 맞은 몬스터가 밀려난 뒤 hush초 멈춘다. 엘리트와 보스는 hushBig만큼 느려진다
    tollkeeper: { name: '자정의 종지기', goals: { level: 10, tolls: 60 }, look: 'midnight', bonus: 0.25, hush: 1, hushBig: 0.4 },
    // 태엽 폭주: 처치하면 kick, 엘리트와 보스를 맞히면 nudge만큼 바늘이 빨라진다. limit배가 되면 시계 안이 터지고(blow) slack배에서 다시 시작한다
    // 느린 동안에는 바늘이 두껍고 피해가 크다 (slack일 때 thick만큼)
    mainspring: { name: '태엽 폭주', goals: { level: 10, hands: 3 }, look: 'spring', bonus: 0.05, limit: 2.5, slack: 0.7, kick: 0.04, nudge: 0.05, blow: 2.3, thick: 0.6 },
    // 가시 여왕: 가까운 꽃끼리 가시덩굴(vine)로 이어진다
    thornqueen: { name: '가시 여왕', goals: { level: 10, prune: 3 }, look: 'thorn', bonus: 0.4, vines: true },
    // 꽃가루술사: 꽃에 물리면 꽃가루 독(pollen)이 쌓이고, 가득 차면 터진다. 독으로 쓰러지면 그 자리에 꽃이 핀다
    pollinator: { name: '꽃가루술사', goals: { level: 10, blooms: 60 }, look: 'pollen', bonus: 0.05, dust: true },
    // 해일의 여왕: 해일이 끝까지 간 뒤 back의 피해로 돌아온다
    tidequeen: { name: '해일의 여왕', goals: { level: 10, waves: 60 }, look: 'tide', bonus: 0.05, back: 1 },
    // 심해의 부름: 몬스터가 한 번에 drench만큼 더 젖고, 흠뻑 젖으면 촉수(tendril)가 붙잡아 조인다
    abyssal:   { name: '심해의 부름', goals: { level: 10, stream: 3 }, look: 'abyss', bonus: 0.05, tendrils: true, drench: 1 },
    // 용광로: 끝까지 달아오른 망치가 식지 않는다(steady). 가득 찬 동안 each번 칠 때마다 불기둥이 솟는다
    furnace:   { name: '용광로', goals: { level: 10, pillars: 60 }, look: 'forge', bonus: 0.13, steady: true, each: 3 },
    // 만검의 주인: 칼이 more자루 더 남고, 한 번에 double자루 더 던지고, 돌아온 칼이 ring초 동안 몸 둘레를 돈다
    swordlord: { name: '만검의 주인', goals: { level: 10, recalls: 60 }, look: 'myriad', bonus: -0.2, more: 3, double: 1, ring: 1.5 },
    // 거검의 계승자: 돌아온 칼이 거대한 칼(titan)로 합쳐져 앞을 내리친다
    greatblade: { name: '거검의 계승자', goals: { level: 10, hum: 3 }, look: 'titan', bonus: 0.25, titan: true },
    // 묘지의 여주인: 사슬이 longer만큼 길어지고 관이 extra개 는다
    gravelady: { name: '묘지의 여주인', goals: { level: 10, caskets: 60 }, look: 'graveyard', bonus: 0.2, longer: 0.2, extra: 1 },
    // 마지막 배웅: 담은 만큼 관이 swell까지 커지고, 폭발이 wider만큼 넓다
    lastrite:  { name: '마지막 배웅', goals: { level: 10, bury: 3 }, look: 'farewell', bonus: 0.15, swell: 0.7, wider: 0.35 },
    // 신명 난 춤꾼: 세 탈을 한 바퀴 돌면 frenzy초 동안 세 공격을 함께 한다. chorus는 지금 탈이 아닌 공격의 피해 비율
    jester:    { name: '신명 난 춤꾼', goals: { level: 10, swaps: 30 }, look: 'jester', bonus: 0.02, frenzy: 8, chorus: 0.55 },
    // 귀면: 탈 하나로 굳어진다. 베기가 broad만큼 더 넓고, 바람과 호통이 share의 피해로 함께 나간다. hush는 호통이 멈추는 시간의 배수, bonus가 0보다 작으면 그만큼 피해가 줄어든다
    oni:       { name: '귀면', goals: { level: 10, cuts2: 60 }, look: 'oni', bonus: -0.25, broad: 0.6, share: 0.15, hush: 0.3 },
    // 모루의 주인: 대시가 끝난 자리에 모루(anvil)가 서고, 곁에서 망치를 치면 충격파를 낸다
    anvilmaster: { name: '모루의 주인', goals: { level: 10, hammer: 3 }, look: 'anvil', bonus: 0.25, anvils: true },
    // 원소술사: 마력탄과 속성 마법을 원소탄 하나로 합친다 (merge)
    elementalist: { name: '원소술사', goals: { blend: 4 }, look: 'prism', bonus: 0.1, merge: true },
  },

  // 화면에 보이는 크기와 경기장 크기 (경기장은 화면의 2배)
  // view의 넓이는 그대로 두고, 가로세로 비율만 기기의 화면에 맞춘다
  view:  { width: 960,  height: 600 },
  arena: { width: 1920, height: 1200 },
};

// 경쟁전: 골렘을 상대로 오래 버틴다. 규칙은 rival.js, 그림과 맵은 golems.js, 방과 순위표와 패스 화면은 lobby.js
// 시간은 모두 버틴 시간(초). 보스가 있는 동안에는 멈춘다
CONFIG.rival = {
  // heroes: 경쟁전에서만 다른 캐릭터. stats는 시작 스탯(강화 전), cards는 카드 한 장이 올리는 양
  heroes: {
    jaina: { stats: { magic: 11, health: 6 }, cards: { magic: 1, health: 1 } }, // 사용자: 마력 15, 체력 70쯤
    marta: { stats: { strength: 19, health: 20 } }, dallae: { stats: { strength: 7.6, health: 8 } }, orban: { stats: { strength: 9, health: 9 } }, gunter: { stats: { strength: 10.5, health: 8 } }, ruben: { stats: { strength: 9.8, health: 9 } }, nerissa: { stats: { health: 15, magic: 12 } },
    nox: { stats: { strength: 17, health: 9 } }, iris: { stats: { strength: 10, health: 9 } }, nick: { stats: { strength: 10.5, health: 8 } },
    corvo: { stats: { magic: 12, health: 8 } }, melissa: { stats: { magic: 9, health: 9 } }, gareth: { stats: { strength: 9.5, health: 8 } }, johnson: { stats: { strength: 10, health: 10 } }, lena: { stats: { strength: 14, health: 13 } },
  },
  name: '경쟁전', level: 5,             // level: 모든 캐릭터에게 적용하는 강화 레벨 (사용자: 최대)
  land: { name: '고대 골렘 유적', strength: 1, health: 1, rate: 1, monster: 'golemM' },
  eliteEvery: 120, bossEvery: 300,     // 엘리트와 보스가 같은 때에 겹치면 보스만 나온다
  damage: 0.8, health: 0.9,            // 첫 보스까지의 난이도
  // 1분마다의 일반 골렘: 힘, 체력, 1분 동안 나오는 수. 마지막 줄은 계속 유지된다
  waves: [
    { strength: 4, health: 3, perMinute: 56 },
    { strength: 6, health: 5, perMinute: 68 },
    { strength: 7, health: 7.5, perMinute: 78 },
    { strength: 8.5, health: 10, perMinute: 88 },
    { strength: 10, health: 13, perMinute: 96 },
    { strength: 11, health: 15, perMinute: 104 },
  ],
  // 첫 보스가 쓰러진 뒤: 1분마다 곱해지는 값. 끝없이 커진다. big은 엘리트와 보스의 체력
  after: { health: 1.5, damage: 1.28, big: 1.22 },
  // 섞여 나오는 골렘: from초부터, weight만큼 자주, 동시에 most마리까지
  mix: [
    { type: 'golemS', from: 0, weight: 42 },
    { type: 'golemM', from: 0, weight: 34 },
    { type: 'golemL', from: 50, weight: 8, most: 12 },
    { type: 'golemR', from: 40, weight: 6, most: 6 },
    { type: 'turret', from: 70, weight: 3, most: 3 },
    { type: 'golemBomb', from: 80, weight: 4, most: 5 },
    { type: 'golemWard', from: 100, weight: 3, most: 3 },
    { type: 'golemBlink', from: 100, weight: 4, most: 5 },
  ],
  // 엘리트: health는 첫 번째로 나올 때의 체력. 나올 때마다 more만큼 늘어난다
  elites: { types: ['gMirror', 'gMagnet', 'gTwin', 'gDriller', 'gForge'], health: 34, more: 14 },
  bosses: { types: ['gTitan', 'gPrism', 'gMagma', 'gClock'], more: 0.35, potion: 0.5 }, // more: 보스를 쓰러뜨릴 때마다 다음 보스의 체력이 늘어나는 비율
  // 패스: 달마다 새로 시작한다. need는 한 레벨에 필요한 포인트. 끝까지 올린 뒤에는 need마다 tail을 준다
  pass: {
    first: 'y2027m1', // 첫 시즌의 이름. 이름과 달리 2026년 12월 31일에 끝난다 (lobby.js의 monthOf)
    need: 1000, tail: ['silver', 15],
    rewards: [
      ['coins', 300], ['silver', 30], ['gems', 5], ['coins', 400], ['souls', 20], ['silver', 40], ['gems', 5], ['coins', 500], ['silver', 40], ['gems', 15],
      ['coins', 600], ['silver', 50], ['gems', 8], ['coins', 600], ['souls', 30], ['silver', 50], ['gems', 8], ['coins', 700], ['silver', 60], ['gems', 20],
      ['coins', 800], ['silver', 60], ['gems', 10], ['coins', 900], ['souls', 50], ['silver', 80], ['gems', 12], ['coins', 1000], ['gems', 17], ['look', 1],
    ],
    looks: [['johnson', 'golem'], ['jaina', 'rune']], // 30레벨 의상. 달마다 번갈아 나온다. 이미 있으면 은실 again개
    again: 300,
  },
};
// points: 쓰러뜨리면 얻는 포인트. heavy: 밀려나는 정도(1이 보통)
Object.assign(CONFIG, {
  golemS: { speed: 7.4, health: 0.6, strength: 0.65, radius: 12, points: 1 },
  golemM: { speed: 5.7, health: 1.35, strength: 1, radius: 16, heavy: 0.8, points: 2 },
  golemL: { speed: 5, health: 4.2, strength: 1.7, radius: 24, heavy: 0.25, shards: 4, points: 5 },
  // 원거리 골렘: 거리를 지키며 돌을 던진다
  golemR: { speed: 5.2, health: 1.1, strength: 0.9, radius: 15, shards: 2, points: 3, keep: [210, 330], sight: 430, draw: 0.8, rest: 3, key: 'pebble', arrow: { speed: 300, size: 9, damage: 0.9 } },
  // 특수 골렘: 폭발(다가와 터지고, 쓰러져도 잠시 뒤 터진다), 수호(곁의 골렘이 피해를 절반만 받는다), 순간이동(캐릭터 곁의 표시된 곳으로 옮겨 온다)
  golemBomb: { speed: 6.6, health: 1.2, strength: 0.8, radius: 15, shards: 2, points: 4, blast: { near: 80, windup: 0.85, radius: 88, damage: 2.4, last: 0.75, lastRadius: 66 } },
  golemWard: { speed: 5, health: 2.4, strength: 0.8, radius: 17, heavy: 0.5, shards: 3, points: 5, keep: [150, 230], aura: 135 },
  golemBlink: { speed: 5.4, health: 1.5, strength: 1.1, radius: 15, shards: 2, points: 4, blink: { every: 3.4, windup: 0.85, spread: 45, radius: 62, damage: 1.7 } },
  // 포탑: 움직이지 않는다. life초가 지나면 저절로 무너진다
  turret: { speed: 0, health: 2.6, strength: 1, radius: 18, heavy: 0, shards: 3, points: 4, life: 26, rest: 2.3, draw: 0.75, count: 3, spread: 0.36, key: 'laser', arrow: { speed: 330, size: 8, damage: 0.9 } },

  /* 엘리트 */
  // 거울 골렘: 몸이 빛나는 동안 맞으면 파편을 되쏜다
  gMirror: { name: '거울 골렘', healthPerPoint: 10, strength: 14, speed: 5.4, radius: 28, shards: 15, points: 60, chase: 3, shine: 2.4, every: 0.28, rest: 1,
    shot: { speed: 290, size: 9, damage: 16 }, ring: { count: 14, hole: 1.1, speed: 220, size: 9, damage: 18 } },
  // 자석 골렘: 끌어당긴 뒤 둘레를 터뜨린다. pull은 1초에 끌려가는 거리
  gMagnet: { name: '자석 골렘', healthPerPoint: 10, strength: 15, speed: 5.5, radius: 28, shards: 15, points: 60, near: 330, chase: 1.4, windup: 1.9, pull: 62, reach: 460, radiusOf: 150, damage: 34, rest: 1.6 },
  // 쌍둥이 골렘: 둘 사이의 번개 줄에 닿으면 다친다. 하나가 쓰러지면 남은 하나가 돌진한다
  gTwin: { name: '쌍둥이 골렘', healthPerPoint: 10, strength: 13, speed: 6, radius: 24, shards: 9, points: 32, half: 0.6, beam: { most: 560, half: 9, damage: 18 }, rage: 1.3,
    rush: { near: 340, windup: 0.75, length: 440, speed: 680, damage: 28, rest: 1 } },
  // 굴착 골렘: 땅속으로 파고들어 발밑에서 솟아오르고, 바위가 줄지어 솟는다
  gDriller: { name: '굴착 골렘', healthPerPoint: 10, strength: 15, speed: 5.8, radius: 27, shards: 15, points: 60, chase: 1.8, dive: { time: 1.7, warn: 0.6, radius: 88, damage: 32 }, rocks: { arms: 4, count: 4, apart: 78, radius: 40, every: 0.12, time: 0.65, damage: 24 }, rest: 1.4 },
  // 공장 골렘: 멀리서 소형 골렘과 포탑을 만들고 쇳물을 던진다
  gForge: { name: '공장 골렘', healthPerPoint: 10, strength: 14, speed: 4.8, radius: 29, shards: 15, points: 60, keep: [220, 340], chase: 1.5, windup: 0.9, small: 3, turrets: 2, lob: { count: 4, apart: 100, radius: 56, time: 0.95, damage: 24 }, rest: 1.1 },

  /* 보스 */
  // 거신 골렘: 부채꼴 후려치기, 틈으로 빠져나가야 하는 충격파, 쏟아지는 바위
  gTitan: { name: '거신 골렘', health: 190, healthPerPoint: 10, strength: 18, speed: 5.4, radius: 44, points: 300, chase: 1.1, near: 190, rest: 1.2, rageBelow: 0.5,
    sweep: { reach: 220, angle: 150, windup: 0.8, damage: 34 }, quake: { windup: 0.95, speed: 265, far: 760, half: 15, gaps: 3, gap: 0.42, damage: 26, again: 0.75 },
    rain: { count: 11, every: 0.16, spread: 230, radius: 58, time: 0.9, damage: 28 } },
  // 수정 골렘: 몸에서 뻗은 광선이 돈다. 함께 돌아야 한다. 수정 감옥과 부채꼴 파편
  gPrism: { name: '수정 골렘', health: 175, healthPerPoint: 10, strength: 16, speed: 5.2, radius: 40, points: 300, chase: 1, rest: 1.2, rageBelow: 0.5,
    beam: { count: 3, warn: 1.1, time: 4.2, turn: 0.5, length: 700, half: 13, damage: 24 }, cage: { count: 7, far: 125, radius: 50, time: 1, center: 78, wait: 0.55, damage: 28 }, fan: { count: 9, spread: 1.7, speed: 270, size: 10, damage: 20 } },
  // 용암 골렘: 돌진한 길에 용암이 남고, 땅이 줄지어 갈라진다
  gMagma: { name: '용암 골렘', health: 185, healthPerPoint: 10, strength: 17, speed: 5.6, radius: 42, points: 300, chase: 1, rest: 1.2, rageBelow: 0.5, rushes: 2,
    rush: { windup: 0.75, length: 520, speed: 760, damage: 32, rest: 0.3 }, lava: { radius: 46, time: 5, apart: 105 }, lanes: { count: 7, wide: 82, time: 1.05, length: 1300, damage: 30, again: 0.9 }, windup: 0.7 },
  // 태엽 골렘: 시계판의 칸이 차례로 터진다. 안전한 칸으로 옮겨 다녀야 한다. 따라오는 폭탄과 톱니 포탑
  gClock: { name: '태엽 골렘', health: 175, healthPerPoint: 10, strength: 16, speed: 5.3, radius: 41, points: 300, chase: 1, rest: 1.2, rageBelow: 0.5,
    dial: { parts: 8, safe: 3, reach: 620, time: 1.25, again: 1.05, times: 3, damage: 30 }, mines: { count: 7, every: 0.34, radius: 66, time: 0.95, damage: 28 }, turrets: 2, windup: 0.7 },
});
CONFIG.order = CONFIG.order.filter(id => !CONFIG.hidden.includes(id));
for (const tier of Object.values(CONFIG.tiers)) tier.heroes = tier.heroes.filter(id => !CONFIG.hidden.includes(id));
// 캐릭터는 등급순으로 놓는다: 처음부터 있는 캐릭터, 희귀, 영웅, 전설. 같은 등급은 위의 order 순서. made는 바꾸기 전 순서 (일일 상점이 쓴다)
CONFIG.made = CONFIG.order;
CONFIG.order = [...CONFIG.starters, ...Object.values(CONFIG.tiers).flatMap(t => CONFIG.made.filter(id => t.heroes.includes(id)))];
