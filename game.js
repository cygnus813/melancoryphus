// 멜란코리푸스. 고블린 숲, 슬라임 늪, 잊힌 묘지, 오크 군락지의 맵 열두 곳: 캐릭터와 직업, 스킬과 속성, 레벨업, 전직, 엘리트와 보스
const RES = 2; // 고해상도 화면에서 흐려지지 않도록 2배로 그린다
let sharp = RES; // 화면을 실제로 그리는 배수. 꾸밈을 줄여도 느린 기기에서는 4/3, 그래도 느리면 1로 내린다 (fx.js의 paceFx)
const WALL = 56;
const PLAYER_R = 17, GOBLIN_R = 14;
const $ = id => document.getElementById(id);
const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- 입력: 한글 입력 상태에서도 되도록 글자 대신 키 위치(code)를 읽는다 ---------- */
const MOVE = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1],
               KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
const held = new Set();
let drag = null; // 터치: 방향키 판이나 끌기로 정한 방향
let touch = matchMedia('(pointer: coarse)').matches;
let turned = false, wantTurn = false; // 세로로 든 휴대폰에서 게임만 가로로 돌려 보기
try { wantTurn = !!localStorage.getItem('turn'); } catch {}
const VIEW_AREA = CONFIG.view.width * CONFIG.view.height;

function moveInput() {
  let x = 0, y = 0;
  for (const c of held) { x += MOVE[c][0]; y += MOVE[c][1]; }
  x = Math.sign(x); y = Math.sign(y);
  if (!x && !y && drag && Math.hypot(drag.x, drag.y) > 10) { x = drag.x; y = drag.y; }
  const d = Math.hypot(x, y);
  return d ? { x: x / d, y: y / d } : { x: 0, y: 0 };
}

/* ---------- 그림: 캐릭터는 art.js, 고블린은 monsters.js, 숲은 forest.js, 슬라임과 늪은 slimes.js, 공격 효과와 줍는 것은 effects.js의 도트 그림 ---------- */
function texture(scene, key, w, h, draw) {
  const t = scene.textures.createCanvas(key, w * RES, h * RES);
  const g = t.getContext();
  g.scale(RES, RES);
  draw(g);
  t.refresh();
}

// 피해 숫자의 글꼴: 숫자와 부호를 흰색으로 한 장에 그려 둔다. 글씨를 다 받기 전에는 false
// 윗줄은 테두리, 아랫줄은 속. 테두리를 모두 그린 뒤 속을 그려야 옆 숫자의 테두리가 글자를 깎지 않는다 (digitText)
const DIGITS = '0123456789+-', RIM = 0x100;
const digitText = text => [...text].map(ch => String.fromCharCode(ch.charCodeAt(0) + RIM)).join('') + '\n' + text; // 두 줄이 같은 자리에 겹친다
function digitFont(s) {
  if (s.cache.bitmapFont.exists('digits')) return true;
  const font = '36px "Dot Bold"';
  if (!document.fonts?.check(font, DIGITS)) return false;
  const w = 48, h = 56, n = DIGITS.length, t = s.textures.createCanvas('digits', w * n, h * 2), g = t.getContext(), chars = {};
  Object.assign(g, { font, lineWidth: 9, lineJoin: 'round', lineCap: 'round', strokeStyle: '#150f1a', fillStyle: '#fff' });
  [...DIGITS].forEach((ch, i) => {
    g.strokeText(ch, i * w + 9, 46); g.fillText(ch, i * w + 9, h + 46);
    for (const row of [0, 1]) chars[ch.charCodeAt(0) + (row ? 0 : RIM)] = { x: i * w, y: row * h, width: w, height: h, centerX: w / 2, centerY: h / 2, xOffset: -9, yOffset: -h / 2, xAdvance: Math.ceil(g.measureText(ch).width), data: {}, kerning: {}, u0: i / n, v0: row / 2, u1: (i + 1) / n, v1: (row + 1) / 2 };
  });
  t.refresh();
  s.cache.bitmapFont.add('digits', { data: { retroFont: false, font: 'digits', size: 36, lineHeight: 0, chars }, texture: 'digits', frame: null });
  return true;
}

const jobOf = id => CONFIG.characters[id].job;
const promotionsOf = (id, job) => { const list = CONFIG.jobs[job].promotions; return list[CONFIG.characters[id].element] || list; };
function makeTextures(s) {
  heroTextures(s);
  beastTextures(s);
  effectTextures(s);
  dollTextures(s);
  texture(s, 'shadow', 40, 16, g => {
    g.fillStyle = 'rgba(8,4,12,.45)'; g.beginPath(); g.ellipse(20, 8, 19, 7, 0, 0, TAU); g.fill();
  });
}
const PLACES = Object.keys(CONFIG.places);
const BOSSES = [...PLACES.map(p => CONFIG.places[p].boss), 'twinAxe', ...EVE_BOSSES, ...DUO_BOSSES, ...RULE.bosses.types], ELITES = [...EVE_ELITES, ...DUO_ELITES, 'hob', 'spike', 'ghoul', 'knight', 'berserk', 'drummer', 'giant', 'hexer', 'vknight', 'gargoyle', ...RULE.elites.types], BIG = [...BOSSES, ...ELITES];
// 부채꼴의 테두리 점
const fan = ({ x, y, a, half }, r) => [{ x, y }, ...Array.from({ length: 19 }, (_, i) => { const b = a + half * (i / 9 - 1); return { x: x + Math.cos(b) * r, y: y + Math.sin(b) * r }; })];
const BLOOD = { slime: 0x6fcf5a, small: 0x94e06a, blue: 0x3f8fe0, spike: 0xa45ad0, king: 0x2fae7a, toxic: 0xd4649f, abyss: 0x40559c, undead: 0xefe6cf, boneKing: 0xefe6cf, knight: 0xb9c2d6, ghost: 0xd8eef6, echo: 0xd8eef6, banshee: 0xaab4d4, ghoul: 0x8a3a4a, keeper: 0x8a3a4a, ...ORC_DUST, ...GOLEM_DUST, ...FROST_DUST, ...BLOOD_DUST, ...EVE_DUST, ...DUO_DUST };

/* ---------- 게임 ---------- */
class Arena extends Phaser.Scene {
  constructor() { super('arena'); }

  create() {
    const { arena, view } = CONFIG;
    makeTextures(this);
    const add = (key, x, y) => this.add.image(x, y, key).setScale(1 / RES);

    this.forest = this.add.image(-EDGE * DOT, -EDGE * DOT, 'bit').setOrigin(0).setScale(DOT).setDepth(-890); // 장소의 배경

    const px = arena.width / 2, py = arena.height / 2;
    this.player = { x: px, y: py, aim: 0, walk: 0, hurt: 0, flip: false,
      shadow: add('shadow', px, py).setDepth(-500), body: add('johnsonwarrior-stand', px, py).setOrigin(.5, 1), sword: add('sword', px, py),
      off: add('sword', px, py).setVisible(false) }; // off: 칼날 무희의 왼손 무기
    this.over = new DotLayer(this, 5000); this.arc = this.over.pen;       // 공격 궤적, 번개, 폭발
    this.pets = [];                    // 정령
    this.minions = [];                 // 메리의 소환체
    this.shell = add('ward', px, py);  // 실드
    this.under = new DotLayer(this, -300); this.ground = this.under.pen; // 위험한 곳 표시
    this.puddles = new DotLayer(this, -600); this.floor = this.puddles.pen; // 우리 편 웅덩이. 땅에 떨어진 것(-400)과 그림자보다 아래
    this.spareNumbers = []; this.spareDigits = []; this.spareBits = []; // 다시 쓸 글자, 피해 숫자, 파편
    this.goblins = []; this.bits = []; this.numbers = []; this.orbs = []; this.bolts = []; this.marks = []; this.shots = []; this.dangers = [];
    this.place = PLACES[0]; // 고른 장소
    this.mode = 'normal'; // 고른 난이도
    this.who = 'johnson'; this.work = 'warrior'; // 고른 캐릭터와 그 직업
    this.rival = null; // 경쟁전이면 겨루는 방 (rival.js)
    this.running = false;
    this.cameras.main.setZoom(RES);
    this.setupFx();
    this.reset();
    onReady(this);
  }

  // 한 판을 처음 상태로 되돌린다
  reset() {
    digitFont(this); // 싸우는 중에 만들지 않도록 미리
    endRun(this); // 도중에 그만둔 경쟁전도 버틴 만큼 기록한다 (lobby.js)
    if (this.purse) bank(this); // 도중에 그만둬도 그때까지 얻은 재화는 남는다
    this.purse = { coins: 0, gems: 0, points: 0, kept: { coins: 0, gems: 0 } }; // 이번 판에 얻은 코인과 보석. kept는 그중 이미 저장한 것
    this.lucky = 0; // 행운의 부적으로 더 받은 코인 (special.js)
    this.keepIn = 5;      // 다음 저장까지 남은 시간
    for (const g of this.goblins) { g.body.destroy(); g.shadow.destroy(); }
    for (const b of [...this.bits, ...this.numbers, ...this.orbs, ...this.bolts]) b.o.destroy();
    this.clearDanger();
    this.clearFx();
    this.dismiss();
    this.where = this.rival ? 'ruins' : this.place; // 배경과 음악
    this.land = landOf(this.where);
    this.hard = CONFIG.modes[this.mode];
    this.startRival();
    forestTexture(this, this.where);
    this.forest.setTexture('forest-' + this.where);
    this.pools = (this.land.pools || []).map(([x, y, r]) => ({ x, y, r, left: Infinity })); // 웅덩이
    this.buildWalls();
    this.readyRealm(); // 눈보라, 빙판, 붉은 달 (frost.js, blood.js)
    this.goblins = []; this.bits = []; this.numbers = []; this.orbs = []; this.bolts = [];
    this.marks = [];      // 지금 보이는 스킬 효과 (fx.js)
    this.dropShades();    // 그림자 군주의 분신 (shades.js)
    this.renewAt = 0;     // 환영 검객: 대시를 다시 돌려받을 수 있는 시간
    this.flurry = null;   // 녹스: 이어서 던질 단검
    this.steps = CONFIG.shade.most; // 녹스: 모아 둔 대시
    this.slicks = [];     // 모르텐의 병이 남긴 웅덩이 (brews.js)
    this.readyForge();    // 군터 (gunter.js)
    this.readyCrew();     // 2027년 1월의 새 캐릭터들 (crew.js)
    this.readyBlades();   // 오르반 (orban.js)
    this.readyMasks();    // 달래 (dallae.js)
    this.readyHeroes3();  // 루벤, 멜리사, 네리사 (heroes3.js)
    const { arena } = CONFIG, char = this.char = heroOf(this.who, this.work, this.rival ? RULE.level : undefined, !!this.rival);
    const maxHp = Math.round(char.health * CONFIG.player.healthPerPoint);
    // 이번 판의 능력치. 카드는 CONFIG가 아니라 여기를 바꾼다
    const { strength, health, speed, magic, defense, haste } = char;
    this.stats = { strength, health, speed, magic, defense, haste, range: 0 };
    for (const k of char.skills) this.stats[k] = 0; // 스킬은 레벨
    for (const k of char.start) this.stats[k] = 1;
    this.taken = {};      // 카드마다 고른 횟수
    this.level = 1; this.xp = 0;
    this.job = null;      // 고른 전직
    this.grown = this.rival ? RULE.level : wallet.heroes[this.who]?.level || 1; // 영혼석으로 강화한 레벨
    this.gauge = 0;       // 궁극기 게이지
    this.dropUlt();
    this.eventGot = null; // 이벤트 보상 (event.js)
    this.sweeps = 0;      // 공격 한 번에 여러 마리를 처치한 횟수
    this.hurtSum = 0;     // 지금까지 받은 피해
    this.casts = 0;       // 속성 스킬로 처치한 수
    this.activeIn = 0; this.healed = 0; this.aegis = 0;
    this.ward = 0;        // 실드가 더 막을 수 있는 공격 수
    this.streak = 0;      // 맞지 않고 연속으로 처치한 수
    this.dress();
    this.player.body.setTexture(this.player.look + '-stand');
    this.carried = 0;     // 정령술사: 활 스킬 레벨에서 옮겨 온 정령 피해
    this.elites = 0;      // 지금까지 나온 엘리트 수
    this.boss = null; this.bossMax = 0;
    this.notice = null;   // 화면 가운데 위에 잠깐 뜨는 알림
    this.spinAgain = this.novaAgain = 0;
    this.brink = 0;       // 레나: 체력이 절반 아래일 때 처치한 수
    this.drained = 0;     // 레나: 처치로 회복한 체력
    this.sip = 0;         // 밤의 군주: 아직 1이 안 된 회복
    this.veil = 0;        // 밤의 군주: 넘친 회복으로 생긴 보호막
    this.backs = 0;       // 이리스: 돌아오는 고리칼로 처치한 수
    this.spreads = 0;     // 모르텐: 독을 옮긴 횟수
    this.mixed = 0;       // 연금술사: 다음에 던질 병의 순서
    this.slain = {};      // 메리: 스킬마다 처치한 수
    this.boneIn = 0;      // 네크로맨서: 해골이 일어날 때까지 남은 시간
    this.bag = [];        // 고블린이 나올 방향
    this.forks = {};      // 5레벨 갈림길에서 고른 효과 (스킬 → CONFIG.forks의 한 줄)
    this.readyForks();    // 줄리, 닉, 엘레노어의 갈림길 (forks.js)
    this.cuts = 0;        // 검기: 벤 횟수
    this.lure = 0;        // 소용돌이: 끌어당기는 남은 시간
    this.gyre = null;     // 칼폭풍: 도는 중이면 { left, tick, n }
    this.chips = [];      // 파편탄: 이번 프레임에 생길 작은 탄
    this.locked = null;   // 집중탄: 이어서 맞히는 몬스터 { g, n }
    this.jabsLeft = 0;    // 연속 찌르기: 남은 횟수
    this.jabAt = null;    // 연속 찌르기: 처음 노린 몬스터
    this.mute = false;    // 켜져 있으면 인챈트가 발동하지 않는다
    this.choices = null;  // 카드를 고르는 중이면 카드 이름들
    Object.assign(this.player, { x: arena.width / 2, y: arena.height / 2, aim: 0, walk: 0, hurt: 0, flip: false, cast: 0, dash: null, yank: null, sick: 0, maxHp, hp: maxHp, fall: 0 });
    this.swing = null; this.lastSide = -1; this.spin = null; this.jab = null; this.jabAgain = 0;
    this.wait = Object.fromEntries(char.skills.map(k => [k, 0]));  // 스킬마다 남은 쿨타임
    this.dealt = Object.fromEntries([...char.skills, 'charge', 'surge', 'shade', 'venom', 'fireBrew', 'iceBrew', 'vine', 'pollen', 'tendril', 'shoulder', 'anvil', 'ringed', 'titan', 'wraith', ...CREW_EXTRA].map(k => [k, 0])); // 스킬마다 준 피해
    this.time_ = 0; this.kills = 0; this.hits = 0;
    this.readyCaskets(); // 마르타 (marta.js)
    this.freeze = 0; this.shake = 0;
    this.result = null;   // 'win' 또는 'lose'
    this.endIn = 0;       // 결과 화면이 뜰 때까지 남은 시간
    this.follow();
    this.spawnIn = 0;
    this.callDolls();
    for (let i = 0; i < CONFIG.goblin.firstGroup; i++) this.addGoblin();
    this.spawnIn = 60 / this.wave().perMinute;
    this.say(this.land.name);
    this.effects(0);
    this.follow();
    setupHud(this);
    hud(this);
  }

  // 오류가 나도 게임을 멈추지 않는다. Phaser는 여기서 오류가 새어 나가면 다음 프레임을 부르지 않는다
  update(_, ms) {
    try { this.tick(ms); } catch (e) { if ((this.faults = (this.faults || 0) + 1) <= 5) console.error(e); }
  }
  tick(ms) {
    if (!this.running || this.choices) return;
    this.paceFx(ms);
    let dt = Math.min(ms / 1000, 0.05);
    const stop = Math.min(this.freeze, dt);
    this.freeze -= stop;
    dt -= stop;
    if (dt <= 0) return;
    if (!this.result) return this.step(dt, moveInput());
    // 승패가 정해진 뒤 잠깐 느리게 보여 주고 결과 화면을 띄운다
    this.endIn -= dt;
    if (this.result === 'lose') this.player.fall = Math.min(1, this.player.fall + dt * 2.5);
    if (this.result === 'win') this.collect(dt); // 땅에 남은 것이 모두 끌려온다
    this.effects(dt * .5);
    this.follow();
    if (this.endIn <= 0) showResult(this);
  }

  step(dt, dir) {
    this.time_ += dt;
    if ((this.keepIn -= dt) <= 0) { this.keepIn = 5; bank(this); noteRun(this); } // 페이지가 갑자기 닫혀도 얻은 재화가 남는다
    if (this.rival) this.rivalStep(dt);
    this.tendRealm(dt);
    this.movePlayer(dt, dir);
    this.spawn(dt);
    this.moveGoblins(dt);
    this.moveMinions(dt);
    this.burning(dt);
    this.brewing(dt);
    this.flurrying(dt);
    this.tendShades(dt);
    this.tendHeroes3(dt);
    this.forging(dt);
    this.tendBlades(dt);
    this.haul(dt);
    this.dancing(dt);
    this.tendCrew(dt);
    this.tendForks(dt);
    this.healing(dt);
    this.runUlt(dt);
    if (!this.result) this.attack(dt);
    this.moveBolts(dt);
    this.moveShots(dt * (1 - this.boon('halt'))); // 자정: 몬스터가 쏜 것도 거의 멈춘다
    this.raining(dt);
    this.collect(dt);
    this.schedule();
    this.effects(dt);
    this.follow();
    if (!this.result) this.checkLevel();
    hud(this);
  }

  // 정해진 시간에 엘리트와 보스를 부른다
  schedule() {
    if (this.rival && !this.result) return this.rivalSchedule();
    if (this.result || this.boss) return;
    const next = this.land.elites[this.elites], { mid } = this.land, at = this.time_ - this.lag; // lag: 중간 보스와 싸운 시간 (eve.js)
    if (mid && !this.midDone && at >= mid.at) return this.midTime();
    if (next && at >= next.at) {
      this.addElite(next.type, ...this.spawnPoint(), next.health);
      this.elites++;
      this.say(`${ELITE_NAME[next.type]} 나타났다!`);
      sound('roar');
    }
    if (at >= CONFIG.bossAt) this.bossTime();
  }
  addElite(type, x, y, health) {
    const { healthPerPoint, strength, radius, speed } = CONFIG[type];
    return this.addEnemy(type, x, y, { hp: Math.round(health * healthPerPoint * this.hard.health), strength, r: radius, speed });
  }

  // 일반 몬스터가 모두 쓰러지고 보스가 떨어진다
  bossTime() {
    this.clearGoblins();
    this.dropWalls();
    for (const o of this.orbs) o.pull = true;
    const { arena } = CONFIG, p = this.player, type = this.land.boss, c = CONFIG[type];
    const side = p.x < arena.width / 2 ? 1 : -1;
    this.boss = this.addElite(type, clamp(p.x + 230 * side, 80, arena.width - 80), clamp(p.y, 80, arena.height - 80), c.health);
    this.bossMax = this.boss.maxHp;
    this.startJump(this.boss, this.boss.x, this.boss.y, 1.6, { drop: true, r: CONFIG.lord.landRadius, damage: CONFIG.lord.landDamage });
    if (c.arrive) this[c.arrive + 'Arrive'](this.boss); // 서리뱀은 얼음 밑에서 나타난다
    this.say(`${withSubject(c.name)} 나타났다!`);
    sound('roar');
  }
  bosses() { return this.goblins.filter(g => BOSSES.includes(g.type)); }
  // 보스에게 남은 체력의 비율. 둘로 나뉘면 더한다
  bossLeft() { return this.bosses().reduce((sum, g) => sum + Math.max(0, g.hp), 0) / this.bossMax; }
  // 결과 화면에 쓰는 남은 체력. 뼈 무더기가 된 해골 왕은 다시 일어날 때의 체력으로 센다
  bossRest() { return this.bosses().reduce((sum, g) => sum + (g.state === 'down' ? g.maxHp * CONFIG[g.type].rise.health : Math.max(0, g.hp)), 0) / this.bossMax; }

  say(text) { this.notice = { text, until: this.time_ + 2.6 }; }

  // 영혼석 강화로 오른 만큼: 기본 공격의 피해와 캐릭터마다 정해진 스킬
  trained(k, effect) {
    const { basic, basicAt, special, specialAt } = CONFIG.growth, own = special[this.who];
    return (this.grown >= basicAt && effect === 'damage' && k === this.char.skills[0] ? basic : 0) + (this.grown >= specialAt && own?.skills.includes(k) ? own[effect] || 0 : 0);
  }
  // 스킬 레벨과 강화로 쌓인 효과의 합
  sk(skill, effect) {
    let sum = this.trained(skill, effect) + (this.forks[skill]?.[effect] || 0);
    for (let i = 0; i < (this.stats[skill] || 0); i++) sum += CONFIG.skills[skill][i][effect] || 0;
    return sum;
  }

  need() { return CONFIG.level.firstNeed + CONFIG.level.needMore * (this.level - 1); }
  // 지금 전직의 효과. 없으면 0
  perk(name) { return CONFIG.promotions[this.job]?.[name] || 0; }
  // 공격 속도와 공격 범위는 모든 스킬에 똑같이 적용한다
  pace() { return (1 + this.stats.haste) * (1 + this.perk('haste')) * (1 + this.boon('haste')); }
  cooldown(k) { return (CONFIG.jobs[this.work].intervals?.[k] ?? CONFIG[k].interval) / this.pace() / (this.crewDo('pace', k) || 1) * (1 - this.sk(k, 'faster')); }
  reachRate() { return (1 + this.stats.range) * (1 + this.perk('reach')); }
  reach(k) { return CONFIG[k].reach * this.reachRate() * (1 + this.sk(k, 'reach')); }
  damage(k, rate = CONFIG.jobs[this.work].rates?.[k] ?? CONFIG[k].rate) {
    const { type } = CONFIG[k], mine = type === this.char.type, plain = this.char.element === 'none' ? CONFIG.plainBonus : 0;
    return (type === 'magic' ? this.stats.magic : this.stats.strength) * rate * (1 + this.sk(k, 'damage')) * (1 + plain)
      * (1 + (this.perk('boost')[k] || 0) + (k === 'spirit' ? this.carried : 0)) * (mine ? (1 + this.char.bonus) * (1 + this.perk('bonus')) : 1) * (this.raging ? 1 + CONFIG.jobs[this.work].rage : 1)
      * (this.stats[k] === CONFIG.skills[k]?.length ? 1 + (CONFIG.jobs[this.work].peak || 0) : 1); // 존슨: 스킬이 마지막 레벨이면 세진다
  }
  // 레나: 체력이 절반 아래면 강해진다
  get raging() { const { below } = CONFIG.jobs[this.work], p = this.player; return !!below && p.hp < p.maxHp * below; }
  // 체력을 써서 스킬을 쓴다. 1은 남긴다
  pay(rate) {
    const p = this.player, n = Math.min(p.hp - 1, Math.max(1, Math.round(p.maxHp * rate)));
    p.hp -= n;
    return n;
  }
  // 회복. 밤의 군주는 넘치는 만큼 보호막이 된다. 실제로 찬 체력을 돌려준다
  mend(n) {
    const p = this.player, got = Math.min(p.maxHp - p.hp, n), cap = Math.round(p.maxHp * this.perk('shield'));
    p.hp += got;
    this.veil = Math.max(this.veil, Math.min(cap, this.veil + n - got));
    return got;
  }
  moveSpeed() { return this.stats.speed * CONFIG.speedPerPoint * (1 + this.perk('speed')) * (1 + this.boon('speedUp')) * this.wading() * (this.crewDo('step') || 1) * (1 + (this.aura ? this.auraOf(1) : 0)); }
  // 이 유형의 스킬을 하나라도 배웠는지 (힘과 마력 카드가 쓸모 있는지)
  uses(type) { return this.char.skills.some(k => this.stats[k] && CONFIG[k].type === type); }
  // 전직 조건의 진행도. 한 번 채우면 그대로 유지된다
  progress(goal) {
    const { stats, char } = this;
    if (goal === 'blend') return stats[char.skills[0]] + (stats[char.skills[1]] || 0);
    return { sweeps: this.sweeps, streak: this.streak, level: this.level, hurt: this.hurtSum, cast: this.casts, brink: this.brink, drained: this.drained, dolls: this.slain.doll || 0, needles: this.slain.needle || 0, backs: this.backs, spreads: this.spreads, cuts: this.slain.shade || 0, tolls: (this.slain.bell || 0) + (this.slain.rewind || 0), blooms: this.blooms, waves: this.slain.tide || 0, pillars: this.slain.pillar || 0, recalls: this.slain.recall || 0, caskets: (this.slain.coffin || 0) + (this.slain.snatch || 0), swaps: this.troupe.swaps, cuts2: this.troupe.cuts, ...this.crewDo('goals') }[goal] ?? (stats[goal] || 0);
  }
  jobReady(job) { return Object.entries(CONFIG.promotions[job].goals).every(([goal, need]) => this.progress(goal) >= need); }

  // 가까운 구슬이 끌려오고, 닿으면 경험치가 된다
  collect(dt) {
    const p = this.player;
    this.orbs = this.orbs.filter(o => {
      const dx = p.x - o.x, dy = p.y - o.y, d = Math.hypot(dx, dy) || 1;
      if (d < CONFIG.level.pickup) o.pull = true;
      if (o.pull) {
        o.v = Math.min(620, o.v + 1400 * dt);
        if (d < PLAYER_R + o.v * dt) {
          if (o.heal) {
            const p = this.player, n = Math.min(p.maxHp - p.hp, Math.round(p.maxHp * o.heal));
            p.hp += n;
            sound('potion');
            this.number(p.x, p.y - 50, `+${n}`, '#7dea8c');
          } else if (o.gems) {
            if (!o.paid) this.purse.gems += o.gems;
            sound('gem');
          } else { this.xp += o.value; sound('shard'); }
          o.o.destroy();
          return false;
        }
        o.x += dx / d * o.v * dt; o.y += dy / d * o.v * dt;
      }
      o.o.setPosition(o.x, o.y + Math.sin(this.time_ * 5 + o.phase) * 2);
      return true;
    });
  }

  checkLevel() {
    if (this.xp < this.need()) return;
    this.xp -= this.need();
    this.level++;
    this.burst(this.player.x, this.player.y - 10, 0x5fe0ef, 16);
    this.flare('pillar', this.player.x, this.player.y, { on: this.player, r: 20, tall: 130, ink: GLOW.exp });
    this.flare('sigil', this.player.x, this.player.y + 14, { r: 44, flat: .45, ink: GLOW.exp });
    if (this.level === this.char.learnAt && this.char.learn.length) { this.choices = [...this.char.learn]; return showCards(this); }
    const shuffle = Phaser.Utils.Array.Shuffle, { cards, skills } = CONFIG;
    const fits = k => (k !== 'magic' || this.uses('magic')) && (k !== 'strength' || this.uses('physical')), all = shuffle(Object.keys(cards).filter(fits));
    const stats = all.filter(k => (this.taken[k] || 0) < cards[k].max);
    const ups = shuffle(this.char.skills.filter(k => this.stats[k] < skills[k].length && (!this.char.learn.includes(k) || this.stats[k])));
    // 카드는 언제나 3장. 1장은 스킬이고 나머지는 남은 카드에서 고르게 뽑는다. 모자라면 최대 횟수를 넘긴 스탯으로 채운다
    const pool = ups.splice(Math.max(0, ups.findIndex(k => this.char.focus.includes(k))), 1);
    pool.push(...shuffle([...ups, ...stats]).slice(0, 3 - pool.length));
    pool.push(...all.filter(k => !pool.includes(k) && cards[k].extra).slice(0, 3 - pool.length));
    const jobs = this.job || this.level < CONFIG.promotions.minLevel ? [] : this.char.promotions.filter(j => !CONFIG.promotions[j].path && this.jobReady(j));
    this.choices = [...shuffle(pool), ...jobs];
    showCards(this);
  }
  // 스탯 카드 한 장이 올리는 양
  gain(key) { const c = CONFIG.cards[key]; return (this.taken[key] || 0) < c.max ? this.char.cards[key] ?? c.add : c.extra; }

  addHealth(n) {
    const gain = n * CONFIG.player.healthPerPoint, p = this.player;
    this.stats.health += n; p.maxHp += gain; p.hp += gain;
  }

  pick(key) {
    if (!this.choices?.includes(key)) return;
    if (CARDS[key].fork) { // 5레벨 갈림길
      this.forks[CARDS[key].fork] = CONFIG.forks[CARDS[key].fork][CARDS[key].path];
      this.choices = null;
      const { x, y } = this.player, ink = this.inkOf(CARDS[key].fork);
      this.say(CARDS[key].name);
      this.flare('sigil', x, y + 10, { r: 70, ink });
      this.flare('pillar', x, y, { on: this.player, r: 30, ink });
      return hud(this);
    }
    if (CONFIG.promotions[key]) return this.promote(key);
    if (CONFIG.skills[key]) {
      this.stats[key]++;
      this.choices = null;
      this.callDolls();
      if (this.char.learn.length > 1 && this.char.learn.includes(key)) this.settle(key);
      const now = this.char.promotions.find(j => CONFIG.promotions[j].path === key);
      if (now && !this.job && this.jobReady(now)) return this.promote(now);
      if (CONFIG.forks[key] && this.stats[key] === CONFIG.skills[key].length && !this.forks[key]) { hud(this); this.choices = forkKeys(key); return showCards(this); }
      return hud(this);
    }
    const add = this.gain(key);
    this.taken[key] = (this.taken[key] || 0) + 1;
    if (key === 'health') this.addHealth(add); else this.stats[key] += add;
    this.choices = null;
    hud(this);
  }

  // 지금 전직과 의상에 맞는 몸과 무기 그림을 고른다
  dress() {
    const look = this.maskLook(CONFIG.promotions[this.job]?.look || ''), costume = wornBy(this.who);
    this.player.look = heroLook(this, this.who, look, costume);
    this.wearFx(costume); // 의상의 공격 이펙트 (skinfx.js)
    const { weapon } = this.crewDo('held') || heldBy(this.who, look), key = weaponTexture(this, weapon, costume, this.who);
    this.player.sword.setTexture(key); this.player.off.setTexture(key);
    if (weapon in THROWN) this.player.ring = weaponTexture(this, weapon, costume, this.who, true); // 손을 뗀, 날아가는 고리칼
  }

  promote(key) {
    this.job = key;
    this.dealt['ult-' + key] = 0;
    this.choices = null;
    this.stats.defense += this.perk('defense');
    if (this.perk('merge')) this.merge();
    if (this.perk('extra')) this.addCasket();
    if (this.perk('drop')) this.putDown();
    if (this.perk('undead')) this.unleash();
    this.callDolls();
    this.dress();
    this.say(`${CARDS[key].name} 전직!`);
    sound('promote');
    const { x, y } = this.player, ink = this.tone(GLOW[JOB_INK[key]] || GLOW.holy);
    this.flare('sigil', x, y + 10, { r: 120, ink, points: 8 });
    this.flare('pillar', x, y, { on: this.player, r: 42, ink });
    this.flare('wave', x, y, { r: 190, ink });
    this.burst(x, y - 14, ink[2], 30);
    this.shake = 8;
    hud(this);
    if (this.perk('undead') && this.stats.raise === CONFIG.skills.raise.length && !this.forks.raise) { this.choices = forkKeys('raise'); showCards(this); } // 소환이 5레벨이었으면 부활의 갈림길을 바로 고른다
    if (this.perk('merge') && this.stats.orbs === CONFIG.skills.orbs.length) { this.choices = forkKeys('orbs'); showCards(this); } // 원소탄이 5레벨에서 시작하면 바로 고른다
  }

  // 여러 스킬 중 하나를 배우면 나머지 스킬과 그쪽 전직은 이번 판에 나오지 않는다
  settle(key) {
    const { char } = this;
    char.skills = char.skills.filter(k => k === key || !char.learn.includes(k));
    char.promotions = char.promotions.filter(j => (CONFIG.promotions[j].path || key) === key);
    char.learn = [key];
    char.focus = [key]; // 전직 조건이 되는 스킬이 카드에 늘 나온다
    setupHud(this);
  }

  // 원소술사: 마력탄과 속성 스킬이 원소탄 하나로 합쳐진다. 레벨은 둘의 평균에서 시작한다
  merge() {
    const [a, b] = this.char.skills;
    this.stats.orbs = clamp(Math.floor((this.stats[a] + this.stats[b]) / 2), 1, 5);
    this.char.skills = ['orbs', ...this.char.skills.slice(2)];
    this.wait.orbs = 0; this.dealt.orbs = 0;
    setupHud(this);
  }

  // 정령술사: 활을 내려놓고 정령으로만 공격한다. 올려 둔 활 스킬 레벨은 정령 피해로, 힘 카드는 마력으로 옮긴다
  putDown() {
    const { stats, char } = this, drop = this.perk('drop');
    this.carried = this.perk('carry') * (drop.reduce((sum, k) => sum + (stats[k] || 0), 0) - 1); // 활쏘기의 처음 1레벨은 뺀다
    stats.magic += stats.strength - char.strength;
    stats.strength = char.strength;
    char.skills = char.skills.filter(k => !drop.includes(k));
    this.rains = [];
    this.player.cast = 0;
    this.dress();
    setupHud(this);
  }

  finish(result) {
    music(null);
    sound(result);
    this.result = result;
    bank(this);
    this.dropUlt();
    this.endIn = 1.3;
    if (result === 'win') {
      this.endIn = 2.2;
      this.freeze = .25; this.shake = 14;
      this.clearGoblins();
      for (const o of this.orbs) o.pull = true;
    } else { this.freeze = .15; this.shake = 9; this.swing = this.spin = null; }
    settleRun(this);
  }

  clearGoblins() {
    this.clearDanger();
    for (const g of this.goblins) {
      g.shadow.destroy();
      this.burst(g.x, g.y - 10, BLOOD[g.type] || 0x9fd44e, 5);
      this.fallen(g);
    }
    this.goblins = [];
  }

  // 날아오는 것과 바닥의 위험 표시를 모두 없앤다
  clearDanger() {
    for (const o of this.shots) o.o.destroy();
    this.shots = []; this.dangers = []; this.rains = [];
    this.traps = []; this.traces = []; // 경쟁전의 함정 (rival.js)
  }

  wave() { return this.rival ? this.rivalWave() : CONFIG.waves[Math.min(Math.floor(this.time_ / 60), CONFIG.waves.length - 1)]; }

  movePlayer(dt, dir) {
    const p = this.player, { arena } = CONFIG;
    this.pools = this.pools.filter(o => (o.left -= dt) > 0);
    p.wet = this.pools.some(o => !o.poison && Math.hypot(o.x - p.x, o.y - p.y) < o.r);
    const v = p.dash || this.ult?.still ? 0 : this.moveSpeed() * (p.wet ? 1 - CONFIG.pool.slow : 1);
    const [walkX, walkY] = this.stride(dir, v, dt);
    p.x = clamp(p.x + walkX, PLAYER_R, arena.width - PLAYER_R);
    p.y = clamp(p.y + walkY, PLAYER_R, arena.height - PLAYER_R);
    if (p.yank) { // 두꺼비의 혀에 끌려간다
      const k = Math.min(1, dt / p.yank.left);
      p.x += (p.yank.x - p.x) * k; p.y += (p.yank.y - p.y) * k;
      if ((p.yank.left -= dt) <= 0) p.yank = null;
    }
    this.outOfWalls(p, PLAYER_R);
    // 독 웅덩이 위에 있으면 every초마다 피해를 받는다
    p.sick = Math.max(0, p.sick - dt);
    if (!p.sick && !p.hurt && !this.immune && !this.result && this.pools.some(o => o.poison && Math.hypot(o.x - p.x, o.y - p.y) < o.r)) { p.sick = CONFIG.poison.every; this.playerHit(CONFIG.poison.damage); }
    const moving = dir.x || dir.y;
    p.walk = moving ? p.walk + dt * 13 : 0;
    p.hurt = Math.max(0, p.hurt - dt);
    if (this.active() === 'shade') this.refill(dt);
    else this.activeIn = Math.max(0, this.activeIn - dt);
    if (dir.x || dir.y) p.dir = dir;
    if (p.dash) this.dashing(dt);
    if (this.swing || this.jab || (p.cast && !(dir.x && HEROES[this.who].march))) p.flip = Math.cos(p.aim) < 0; // march(녹스): 단검을 자주 던지므로 걷는 동안에는 던져도 걸음과 보는 쪽이 끊기지 않는다
    else if (dir.x) p.flip = dir.x < 0;
  }

  // 대시: 움직이는 방향으로 빠르게 이동한다. 피해는 그대로 받는다
  // 수호기사의 방패 돌진(charge)은 부딪힌 몬스터를 날리고, 달리는 동안 피해를 받지 않는다
  // 대시 버튼의 색: 다 찼는지, 대시로 나가는 특수 스킬까지 준비됐는지. 새 특수 스킬은 여기에 더한다. 네리사의 해일은 대시와 하나라 대시가 차면 바로 파란색이다
  dashFull() { return this.active() === 'shade' ? this.steps >= CONFIG.shade.most : !this.activeIn; }
  dashSkillReady() { return this.dashFull() && ['rewind', 'tide'].some(k => this.stats[k] && !this.wait[k]); }
  active() { return this.perk('active') || CONFIG.jobs[this.work].active || 'dash'; }
  activeWait() { const t = this.activeBase(); return this.crewDo('wait', t) ?? t; }
  activeBase() { return this.active() === 'dash' ? this.boon('dash') || CONFIG.dash.interval * (1 - this.sk('prune', 'quick') - this.sk('ebb', 'swift') - this.sk('snatch', 'quick') - this.sk('tide', 'faster') - this.sk('chase', 'quick')) : this.cooldown(this.active()); }
  useActive() {
    const p = this.player, k = this.active();
    if (this.barefoot()) { if (!this.result && !(this.time_ < this.stubbed)) { this.stubbed = this.time_ + .6; this.number(p.x, p.y - 50, '맨발!', '#ffb27a'); } return; } // 야광귀가 신발을 훔쳐 갔다 (eve.js)
    if (this.canRewind()) return this.turnBack(); // 루벤: 대시한 뒤 한 번 더
    if ((k === 'shade' ? !this.steps : this.activeIn) || p.dash || this.ult?.still || this.result || this.choices) return;
    const d = p.dir || { x: p.flip ? -1 : 1, y: 0 };
    sound(k);
    p.dash = { k, x: d.x, y: d.y, left: CONFIG[k].time * this.glide(k), hit: new Set(), safe: k === 'charge' };
    this.dashStart(p.dash);
    if (this.perk('dashHeal')) { // 성기사: 대시하면 회복한다
      const n = this.mend(Math.round(p.maxHp * this.perk('dashHeal')));
      if (n) this.number(p.x, p.y - 50, `+${n}`, '#7dea8c');
      this.flare('wave', p.x, p.y, { r: 60, ink: this.tone(GLOW.holy) });
    }
    if (this.sk('shot', 'volley') && !this.perk('drop')) this.dashVolley();
    if (k !== 'shade') { this.activeIn = this.activeWait(); this.callBlades(); this.snatchBox(d); this.crewDo('dash', d); return; }
    this.steps--;
    p.dash.path = { x0: p.x, y0: p.y, x1: p.x, y1: p.y };
    this.flare('shadepath', p.x, p.y, { path: p.dash.path, r: this.shadeSize(), ink: this.job ? this.inkOf('shade') : this.tone(GLOW.scarlet) });
    if (this.perk('linger') && this.perk('echo')) this.leaveShade(p.x, p.y, this.perk('linger'));
  }
  dashing(dt) {
    const p = this.player, { arena } = CONFIG, d = p.dash, c = CONFIG[d.k];
    p.x = clamp(p.x + d.x * c.speed * dt, PLAYER_R, arena.width - PLAYER_R);
    p.y = clamp(p.y + d.y * c.speed * dt, PLAYER_R, arena.height - PLAYER_R);
    p.flip = d.x < 0;
    if (d.k === 'shade') this.shadeDash(dt);
    else if (d.k === 'shoulder') this.shouldering();
    else if (d.safe) for (const g of [...this.goblins]) {
      if (g.z || d.hit.has(g) || Math.hypot(g.x - p.x, g.y - p.y) > g.r + c.size) continue;
      d.hit.add(g);
      this.strike(g, this.damage('charge'), Math.atan2(g.y - p.y, g.x - p.x), 2, 'charge');
      this.shake = CONFIG.feel.shake * 1.6;
      if (this.result) break;
    }
    else if (this.perk('zap')) for (const g of [...this.goblins]) { // 전격 검사: 스친 몬스터에게 번개가 친다
      if (g.hp <= 0 || g.z || d.hit.has(g) || Math.hypot(g.x - p.x, g.y - p.y) > g.r + 46) continue;
      d.hit.add(g);
      this.lightning(g, 'shock');
      if (this.result) break;
    }
    if (this.bits.length < 200) this.bits.push({ o: this.add.image(p.x, p.y, 'bit').setTint(d.safe || this.perk('zap') ? 0xffe58a : 0xdfe6f2).setDepth(p.y - 1), x: p.x, y: p.y - 26 + 34 * noise(this.time_ * 60, 1), vx: -d.x * 90, vy: -d.y * 90, life: .35, max: .35, spin: 2 });
    d.left -= dt;
    if (d.left <= 0) { p.dash = null; if (d.safe) p.hurt = Math.max(p.hurt, .2); if (d.k === 'shade') this.shadeEnd(d); if (d.k === 'shoulder') this.shoulderEnd(); if (this.perk('aegis')) this.aegis = this.perk('aegis'); this.crewDo('land', d); }
  }

  // 화면 밖이면서 경기장 안인 곳에서 나온다
  spawn(dt) {
    if (this.boss) return;
    this.spawnIn -= dt;
    if (this.spawnIn > 0) return;
    this.spawnIn += 60 / this.perMinute() * rand(.4, 1.6);
    if (this.goblins.length < CONFIG.goblin.maxAlive) this.addGoblin();
  }

  // 1분 동안 나오는 수를 이번 줄에서 다음 줄까지 서서히 늘린다
  perMinute() {
    if (this.rival) return this.rivalPerMinute();
    const { waves } = CONFIG, t = this.time_ / 60, i = Math.min(Math.floor(t), waves.length - 1);
    const next = waves[Math.min(i + 1, waves.length - 1)];
    return (waves[i].perMinute + (next.perMinute - waves[i].perMinute) * Math.min(1, t - i)) * this.land.rate;
  }

  // 여덟 방향을 섞어 한 번씩 돌려 쓰므로 한쪽으로 몰리지 않는다
  spawnPoint() {
    const { arena, view } = CONFIG, c = this.center;
    const hw = view.width / 2 + 40, hh = view.height / 2 + 40, m = GOBLIN_R;
    let x, y;
    for (let tries = 0; tries < 40; tries++) {
      if (!this.bag.length) this.bag = Phaser.Utils.Array.Shuffle([0, 1, 2, 3, 4, 5, 6, 7]);
      const a = (this.bag.pop() + Math.random()) * TAU / 8;
      const far = Math.min(hw / Math.abs(Math.cos(a) || 1e-9), hh / Math.abs(Math.sin(a) || 1e-9)); // 화면 가장자리까지
      x = c.x + Math.cos(a) * far; y = c.y + Math.sin(a) * far;
      if (x > m && y > m && x < arena.width - m && y < arena.height - m) break; // 벽 너머면 다음 방향
    }
    return [clamp(x, m, arena.width - m), clamp(y, m, arena.height - m)];
  }

  // 이 장소의 일반 몬스터 한 마리. 정해진 비율로 다른 몬스터가 섞인다
  addGoblin() {
    if (this.rival) return this.addRivalGolem();
    const { extra, monster } = this.land;
    const other = [].concat(extra || []).find(e => this.time_ >= e.from && Math.random() < e.share && this.few(e.type, e.most));
    const g = this.addSmall(other ? other.type : monster, ...this.spawnPoint());
    this.packOf(g);
    return g;
  }
  addSmall(type, x, y) {
    const wave = this.wave(), { land } = this, c = CONFIG[type], per = CONFIG.goblin.healthPerPoint;
    return this.addEnemy(type, x, y, {
      hp: Math.max(per, Math.round(wave.health * land.health * this.hard.health * (type === 'goblin' ? 1 : c.health)) * per),
      strength: Math.max(1, Math.round((wave.strength * land.strength + (c.weak ? 1 : 0)) * (c.strength ?? 1))),
      r: c.radius || GOBLIN_R, speed: c.speed });
  }

  // type: 'goblin' 같은 일반 몬스터, 엘리트(ELITES), 보스(BOSSES)
  addEnemy(type, x, y, stats) {
    const g = { type, big: BIG.includes(type), weak: CONFIG[type].weak, x, y, vx: 0, vy: 0, z: 0, stun: 0, flash: 0, walk: rand(0, 6), state: 'chase', t: 0, mark: null, line: null, cone: null, ...stats, maxHp: stats.hp,
      shadow: this.add.image(x, y, 'shadow').setDepth(-500),
      body: this.add.image(x, y, type + '-stand').setScale(1 / RES).setOrigin(.5, 1) };
    this.goblins.push(g);
    return g;
  }

  moveGoblins(dt) {
    const p = this.player, list = this.goblins, { arena } = CONFIG;
    for (const g of [...list]) {
      g.prey = this.preyOf(g); // 캐릭터나 가까운 소환체
      g.stun = Math.max(0, g.stun - dt);
      g.flash = Math.max(0, g.flash - dt);
      g.numbLeft = Math.max(0, (g.numbLeft || 0) - dt);
      g.chillLeft = Math.max(0, (g.chillLeft || 0) - dt);
      if (g.iced && g.iced <= dt) this.burst(g.x, g.y - 14, 0xc8f0ff, 8); // 얼음이 깨진다
      g.iced = Math.max(0, (g.iced || 0) - dt);
      g.t -= dt;
      if (g.state === 'air') this.fly(g); else ACT[g.type]?.call(this, g, dt);
      const dx = g.prey.x - g.x, dy = g.prey.y - g.y, d = Math.hypot(dx, dy) || 1, keep = CONFIG[g.type].keep;
      const v = g.speed * CONFIG.speedPerPoint * (!keep || d > keep[1] ? 1 : d < keep[0] ? -1 : 0) * this.slowed(g); // 원거리 몬스터는 거리를 지킨다
      if (!g.stun && g.state === 'chase' && v) { g.x += dx / d * v * dt; g.y += dy / d * v * dt; g.walk += dt * (g.big ? 8 : 14); }
      g.x += g.vx * dt; g.y += g.vy * dt;
      this.aroundWalls(g, Math.abs(v) * dt);
      const slow = Math.exp(-9 * dt); g.vx *= slow; g.vy *= slow;
    }
    // 서로 겹치지 않게 밀어낸다. 큰 몬스터는 작은 고블린에게 밀리지 않는다
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const a = list[i], b = list[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01;
      const over = a.r + b.r - d;
      if (over <= 0 || a.z || b.z) continue;
      const k = over / d, ka = a.big === b.big ? .5 : a.big ? 0 : 1;
      a.x -= dx * k * ka; a.y -= dy * k * ka; b.x += dx * k * (1 - ka); b.y += dy * k * (1 - ka);
    }
    for (const g of list) {
      const dx = g.x - p.x, dy = g.y - p.y, d = Math.hypot(dx, dy) || .01, touch = PLAYER_R + g.r - 3;
      if (d < touch && !g.z && !(this.immune && g.big)) {
        if (g.big && g.state !== 'rush') { // 큰 몬스터는 캐릭터를 밀어낸다
          p.x = clamp(g.x - dx / d * touch, PLAYER_R, arena.width - PLAYER_R);
          p.y = clamp(g.y - dy / d * touch, PLAYER_R, arena.height - PLAYER_R);
        } else if (!g.big) { g.x = p.x + dx / d * touch; g.y = p.y + dy / d * touch; }
        if (!p.hurt && !this.immune && !this.result && !(g.iced && !g.big) && !(g.swept > this.time_)) this.bitten(g, () => this.playerHit((g.state === 'rush' ? CONFIG[g.type].rush.damage : g.strength) * this.sapped(g)));
      }
      this.bumpMinions(g);
      if (g.fixed) Object.assign(g, g.fixed); // 포탑은 밀려나지 않는다
      g.x = clamp(g.x, g.r, arena.width - g.r);
      g.y = clamp(g.y, g.r, arena.height - g.r);
    }
  }

  // 뛰어오른 몬스터: 포물선으로 날아 내려앉는다. mark가 있으면 그 자리를 내려친다
  startJump(g, x, y, time, { drop = false, r = 0, damage = 0, height = 190 } = {}) {
    Object.assign(g, { state: 'air', t: time, airTime: time, drop, height, damage, z: drop ? 620 : .01, from: { x: g.x, y: g.y }, to: { x, y }, mark: r ? { x, y, r, k: 0 } : null });
  }
  fly(g) {
    const k = clamp(1 - g.t / g.airTime, 0, 1);
    if (g.mark) g.mark.k = k;
    g.x = g.from.x + (g.to.x - g.from.x) * k; g.y = g.from.y + (g.to.y - g.from.y) * k;
    g.z = g.drop ? (1 - k) * 620 : Math.sin(Math.PI * k) * g.height;
    if (g.t > 0) return;
    g.z = 0;
    if (g.mark) this.slam(g.mark, g.damage);
    g.mark = null; g.state = 'landed';
  }
  // 캐릭터 근처의 착지할 곳
  aimNear(g, spread) {
    const p = this.player, { arena } = CONFIG, a = rand(0, TAU), far = Math.sqrt(Math.random()) * spread;
    return [clamp(p.x + Math.cos(a) * far, g.r, arena.width - g.r), clamp(p.y + Math.sin(a) * far, g.r, arena.height - g.r)];
  }
  toPlayer(g) { const p = g.prey || this.player; return { d: Math.hypot(p.x - g.x, p.y - g.y) || 1, a: Math.atan2(p.y - g.y, p.x - g.x) }; }

  // 홉고블린: 쫓기 → 몽둥이 들기(원 표시) → 내려치기 → 쉬기
  hobAct(g) {
    const { smash } = CONFIG.hob;
    if (g.state === 'chase') {
      const { d, a } = this.toPlayer(g);
      if (d > smash.near || g.t > 0) return;
      g.state = 'windup'; g.t = smash.windup;
      g.mark = { x: g.x + Math.cos(a) * 62, y: g.y + Math.sin(a) * 62, r: smash.radius, k: 0 };
    } else if (g.state === 'windup') {
      g.mark.k = 1 - g.t / smash.windup;
      if (g.t > 0) return;
      this.slam(g.mark, smash.damage);
      g.mark = null; g.state = 'rest'; g.t = smash.rest;
    } else if (g.t <= 0) { g.state = 'chase'; g.t = .8; }
  }

  // 고블린 로드: 쫓기 → 차징 → 점프 → 착지 충격 → 쉬기. 체력이 절반 아래면 두 번 연속으로 뛴다
  lordAct(g) {
    const { lord } = CONFIG;
    if (g.state === 'landed') { g.jumps--; g.state = 'rest'; g.t = g.jumps > 0 ? .25 : lord.rest; }
    if (g.t > 0) return;
    if (g.state === 'chase') { g.state = 'charge'; g.t = g.chargeTime = lord.charge; g.jumps = g.hp < g.maxHp * lord.rageBelow ? 2 : 1; }
    else if (g.state === 'charge') this.startJump(g, ...this.aimNear(g, lord.spread), lord.air, { r: lord.landRadius, damage: lord.landDamage });
    else if (g.jumps > 0) { g.state = 'charge'; g.t = g.chargeTime = lord.charge * .5; }
    else { g.state = 'chase'; g.t = lord.chase; }
  }

  // 고블린 궁수: 거리 지키기 → 겨누기(가는 선) → 쏘기
  archerAct(g) {
    const archer = CONFIG[g.type], { d, a } = this.toPlayer(g);
    if (g.state === 'chase') {
      if (g.t > 0 || d > archer.sight || g.stun) return;
      g.state = 'aim'; g.t = archer.draw; g.a = a;
    } else if (g.stun) { g.state = 'chase'; g.t = .6; } // 맞으면 겨누기가 끊긴다
    else if (g.t <= 0) {
      this.fire(g, archer.key || 'arrow', g.a, archer.arrow.speed, archer.arrow.size, Math.round(g.strength * archer.arrow.damage));
      g.state = 'chase'; g.t = archer.rest * rand(.8, 1.2);
    }
  }

  // 고블린 주술사: 거리를 두고 마법탄(부채꼴)과 마법진(원)을 번갈아 쓴다. 체력을 33% 잃을 때마다 홉고블린을 부른다
  wizardAct(g) {
    const { wizard: c, arena } = CONFIG, { a } = this.toPlayer(g), p = this.player;
    if (g.state === 'landed') { g.state = 'rest'; g.t = 1; g.calls = 0; }
    if (g.maxHp - g.hp >= g.maxHp * c.summonEvery * (g.calls + 1)) {
      g.calls++;
      const x = clamp(g.x + Math.cos(a) * 90, 60, arena.width - 60), y = clamp(g.y + Math.sin(a) * 90, 60, arena.height - 60);
      this.addElite('hob', x, y, c.hobHealth).t = 1;
      this.burst(x, y - 20, 0xe0459f, 30);
      this.say('홉고블린을 불러냈다!');
      sound('roar');
    }
    if (g.t > 0) return;
    if (g.state === 'chase') { g.state = 'charge'; g.t = g.chargeTime = c.windup; }
    else if (g.state === 'charge') {
      g.odd = !g.odd;
      if (g.odd) for (let i = 0; i < c.fan.count; i++) this.fire(g, 'hex', a + (i / (c.fan.count - 1) - .5) * c.fan.spread, c.fan.speed, c.fan.size, c.fan.damage);
      else for (let i = 0; i < c.circles.count; i++) {
        const b = rand(0, TAU), far = i ? rand(.7, 1.2) * c.circles.apart : 0;
        this.danger(p.x + Math.cos(b) * far, p.y + Math.sin(b) * far, c.circles.radius, c.circles.time + i * .15, c.circles.damage);
      }
      g.state = 'rest'; g.t = c.rest;
    } else { g.state = 'chase'; g.t = c.pause; }
  }

  // 고블린 킹: 가까우면 부채꼴 베기, 멀면 직선 돌진. 체력이 줄면 부하를 부른다
  goblinKingAct(g, dt) {
    const { goblinKing: c } = CONFIG, { d, a } = this.toPlayer(g), rage = g.hp < g.maxHp * c.rageBelow;
    if (g.state === 'aim' || g.state === 'rush') return void this.rushing(g, dt);
    if (g.state === 'landed') { g.state = 'rest'; g.t = 1; g.calls = 0; }
    if (g.hp < g.maxHp * c.callAt[g.calls]) {
      g.calls++;
      c.guards.forEach((type, i) => { const b = TAU * i / c.guards.length; this.addSmall(type, g.x + Math.cos(b) * 95, g.y + Math.sin(b) * 95).stun = .6; });
      this.say('고블린 킹이 부하를 불렀다!');
      sound('roar');
    }
    if (g.state === 'windup') {
      g.cone.k = 1 - g.t / g.cone.time;
      if (g.t > 0) return;
      this.cleave(g.cone, c.sweep.damage);
      g.cone = null;
      if (--g.sweeps > 0) this.aimSweep(g, a, c.sweep.again);
      else { g.state = 'rest'; g.t = c.rest; }
    } else if (g.t > 0) return;
    else if (g.state === 'rest') { g.state = 'chase'; g.t = c.chase; }
    else if (d < c.near) { g.sweeps = rage ? 2 : 1; this.aimSweep(g, a, c.sweep.windup); }
    else this.aimRush(g);
  }
  aimSweep(g, a, time) {
    const { sweep } = CONFIG.goblinKing;
    g.state = 'windup'; g.t = time;
    g.cone = { x: g.x, y: g.y, a, r: sweep.reach, half: sweep.angle * Math.PI / 360, k: 0, time };
  }
  // 표시된 부채꼴을 벤다
  cleave(cone, damage) {
    const p = this.player, dx = p.x - cone.x, dy = p.y - cone.y;
    this.shake = 9;
    this.marks.push({ cone, age: 0 });
    for (const m of this.standing()) if (Math.hypot(m.x - cone.x, m.y - cone.y) < cone.r && Math.abs(Phaser.Math.Angle.Wrap(Math.atan2(m.y - cone.y, m.x - cone.x) - cone.a)) < cone.half) this.hurtMinion(m, damage);
    if (!this.result && !this.immune && Math.hypot(dx, dy) < cone.r + PLAYER_R * .4 && Math.abs(Phaser.Math.Angle.Wrap(Math.atan2(dy, dx) - cone.a)) < cone.half) this.playerHit(damage);
  }

  // 직선 돌진: 길을 보여 준 뒤 그 길로 달린다. 끝나면 true
  aimRush(g) {
    const { rush } = CONFIG[g.type];
    g.state = 'aim'; g.t = rush.windup;
    g.line = { x: g.x, y: g.y, a: this.toPlayer(g).a, length: rush.length, half: g.r, k: 0 };
  }
  rushing(g, dt) {
    const { rush } = CONFIG[g.type], { arena } = CONFIG;
    if (g.state === 'aim') {
      g.line.k = 1 - g.t / rush.windup;
      if (g.t <= 0) { g.state = 'rush'; g.t = rush.length / rush.speed; }
    } else if (g.state === 'rush') {
      g.x = clamp(g.x + Math.cos(g.line.a) * rush.speed * dt, g.r, arena.width - g.r);
      g.y = clamp(g.y + Math.sin(g.line.a) * rush.speed * dt, g.r, arena.height - g.r);
      if (g.t <= 0) { g.line = null; g.state = 'rest'; g.t = rush.rest; return true; }
    }
    return false;
  }

  // 가시 슬라임: 쫓기 → 직선 보이기 → 돌진 → 쉬기
  spikeAct(g, dt) {
    if (g.state === 'chase') { if (g.t <= 0 && this.toPlayer(g).d < CONFIG.spike.rush.near) this.aimRush(g); }
    else if (g.state === 'rest') { if (g.t <= 0) { g.state = 'chase'; g.t = 1.2; } }
    else this.rushing(g, dt);
  }

  // 슬라임 킹: 작게 두 번, 크게 한 번. 절반에서 나뉘면 하나는 뛰고 하나는 돌진하며 번갈아 공격한다
  kingAct(g, dt) {
    const { king: c, arena } = CONFIG, alone = g.half && this.bosses().length === 1, quick = alone ? c.alone : 1;
    if (!g.half && g.state !== 'split' && g.hp <= this.bossMax / 2 && (g.state === 'chase' || g.state === 'rest' || g.state === 'landed')) { g.state = 'split'; g.t = c.splitTime; this.say('슬라임 킹이 나뉜다!'); }
    if (g.state === 'split') {
      if (g.t > 0) return;
      const hp = Math.max(1, g.hp / 2);
      this.goblins.splice(this.goblins.indexOf(g), 1);
      g.shadow.destroy(); g.body.destroy();
      this.burst(g.x, g.y - 20, BLOOD.king, 40); this.shake = 11;
      for (const side of [-1, 1]) {
        const o = this.addEnemy('king', clamp(g.x + side * 70, 50, arena.width - 50), g.y, { hp, strength: c.strength, r: c.halfRadius, speed: c.speed });
        Object.assign(o, { half: true, role: side < 0 ? 'hop' : 'rush', state: 'rest', t: .8 });
        this.boss = o;
      }
      this.turn = 'hop';
      return;
    }
    if (g.state === 'aim' || g.state === 'rush') { if (this.rushing(g, dt)) this.turn = 'hop'; return; }
    if (g.state === 'landed') {
      if (g.damage) { g.state = 'rest'; g.t = c.rest / quick; if (g.half) this.turn = 'rush'; }
      else { g.state = 'rest'; g.t = c.pause; }
      g.hops = g.damage ? 0 : (g.hops || 0) + 1;
    }
    if (g.t > 0) return;
    if (g.half) { // 자기 차례가 아니면 쫓기만 한다
      if (g.state === 'rest') { g.state = 'chase'; g.t = .9 / quick; g.speed = c.speed * quick; return; }
      if (g.state === 'chase') {
        if (!alone && this.turn !== g.role) return;
        if (g.role === 'rush') return this.aimRush(g);
        g.state = 'charge'; g.t = g.chargeTime = c.charge;
        return;
      }
    } else if (g.state !== 'charge') {
      if ((g.hops || 0) >= 2) { g.state = 'charge'; g.t = g.chargeTime = c.charge; return; }
      const { d, a } = this.toPlayer(g), far = Math.min(d, c.hop.far);
      return this.startJump(g, g.x + Math.cos(a) * far, g.y + Math.sin(a) * far, c.hop.air, { height: 70 });
    }
    this.startJump(g, ...this.aimNear(g, 50), c.air, { r: c.landRadius * (g.half ? .8 : 1), damage: g.half ? c.halfDamage : c.landDamage });
  }

  // 몬스터가 쏘는 것: 화살, 마법탄
  fire(g, key, a, speed, size, damage) {
    sound('enemyShot');
    this.shots.push({ x: g.x, y: g.y, a, speed, size, damage, life: 4, o: this.add.image(g.x, g.y - 10, key).setScale(1 / RES).setRotation(a).setDepth(3500) });
  }
  // 바닥에 원을 보여 주고 time초 뒤에 터진다
  danger(x, y, r, time, damage) {
    const { arena } = CONFIG;
    if (x < 0 || y < 0 || x > arena.width || y > arena.height) return;
    this.dangers.push({ x, y, r, k: 0, time, age: 0, damage });
  }
  moveShots(dt) {
    const p = this.player, { arena } = CONFIG;
    this.shots = this.shots.filter(s => {
      s.steer?.(dt); // 도는 도끼 (orcs.js)
      s.x += Math.cos(s.a) * s.speed * dt; s.y += Math.sin(s.a) * s.speed * dt; s.life -= dt;
      const hit = !this.result && !this.immune && Math.hypot(s.x - p.x, s.y - p.y) < s.size + PLAYER_R * .7;
      if (hit && !p.hurt) this.playerHit(s.damage);
      const wall = !hit && this.standing().find(m => Math.hypot(s.x - m.x, s.y - m.y) < s.size + m.r * .8); // 소환체가 대신 맞는다
      if (wall) this.hurtMinion(wall, s.damage);
      if (hit || wall || s.life <= 0 || s.x < 0 || s.y < 0 || s.x > arena.width || s.y > arena.height) { s.o.destroy(); return false; }
      s.o.setPosition(s.x, s.y - 10);
      return true;
    });
    this.dangers = this.dangers.filter(m => {
      m.age += dt;
      if (m.age < 0) return true; // 아직 나타나지 않았다
      if (m.chase) { m.chase = false; m.x = p.x; m.y = p.y; }
      m.k = Math.min(1, m.age / m.time);
      if (m.k < 1) return true;
      if (m.soft) this.softSlam(m); else this.slam(m, m.damage);
      this.marks.push({ x: m.x, y: m.y, r: m.r, age: 0, color: 0xe0459f, rim: m.rim });
      m.after?.(m);
      return false;
    });
  }

  // 바닥에 표시된 원을 내려친다. 방금 맞았더라도 피할 수 없다
  slam(mark, damage) {
    sound('slam');
    const p = this.player;
    this.shake = 11;
    for (let i = 0; i < 22 && this.bits.length < 200; i++) {
      const a = TAU * i / 22, x = mark.x + Math.cos(a) * mark.r * .5, y = mark.y + Math.sin(a) * mark.r * .5;
      this.bits.push({ o: this.add.image(x, y, 'bit').setTint(0xc9b6a8).setDepth(4000), x, y, vx: Math.cos(a) * 320, vy: Math.sin(a) * 320, life: .4, max: .4, spin: 3 });
    }
    for (const m of this.standing()) if (Math.hypot(m.x - mark.x, m.y - mark.y) < mark.r) this.hurtMinion(m, damage);
    if (!this.result && !this.immune && Math.hypot(p.x - mark.x, p.y - mark.y) < mark.r + PLAYER_R * .4) this.playerHit(damage);
  }

  playerHit(power) {
    const p = this.player;
    if (p.dash?.k === 'shade') { p.dash.owed = Math.max(p.dash.owed || 0, power); return; } // 그림자 대시: 끝날 때 정해진다
    if (this.boon('block')) { // 철벽 반격: 모두 막고 센다
      this.ult.blocks++;
      p.hurt = .25;
      sound('block');
      this.number(p.x, p.y - 46, '막음', '#9fd0ff');
      this.flare('hit', p.x, p.y - 12, { ink: GLOW.guard, big: true });
      return;
    }
    if (this.crewDo('guard', power)) return;
    const damage = Math.max(1, Math.round(power * this.hard.damage * (this.sheltered ? this.boon('guard') : 1) * (1 - this.perk('sturdy')) * (this.aegis > 0 ? 1 - this.perk('aegisCut') : 1) * (1 - (this.aura ? this.auraOf(2) : 0)) - this.stats.defense));
    if (this.ward > 0) { // 실드가 있으면 피해가 얼마든 한 번 막는다
      this.ward--;
      p.hurt = CONFIG.player.hitCooldown;
      this.wait.ward = this.cooldown('ward') * (this.ward ? this.sk('ward', 'slower') : 1); // 두 겹 실드는 하나가 남아 있으면 천천히 찬다
      if (this.sk('ward', 'boom')) this.wardBlast();
      sound('block');
      this.number(p.x, p.y - 46, '막음', '#9fd0ff');
      this.burst(p.x, p.y - 12, 0x9fd0ff, 12);
      this.flare('shatter', p.x, p.y, { r: 36, ink: GLOW.guard });
      const burst = this.sk('ward', 'burst');
      if (burst) this.flare('wave', p.x, p.y, { r: CONFIG.ward.push * this.reachRate() * burst, ink: GLOW.guard });
      if (burst) for (const g of this.nearest(CONFIG.ward.push * this.reachRate() * burst)) if (!g.big) {
        const a = Math.atan2(g.y - p.y, g.x - p.x);
        g.stun = .5; g.vx = Math.cos(a) * 900; g.vy = Math.sin(a) * 900;
      }
      return;
    }
    const held = Math.min(this.veil, damage); // 밤의 군주의 보호막이 먼저 닳는다
    this.veil -= held;
    if (damage - held >= p.hp && this.lastSpring()) return; // 루벤: 마지막 태엽
    p.hp = Math.max(0, p.hp - damage + held);
    this.player.hurt = CONFIG.player.hitCooldown;
    this.hits++;
    sound('hurt');
    this.hurtSum += damage;
    if (this.streak < CONFIG.promotions.hunter.goals.streak) this.streak = 0;
    this.shake = Math.max(this.shake, CONFIG.feel.shake * .8);
    this.number(this.player.x, this.player.y - 46, `-${damage}`, '#ff6b6b');
    this.crewDo('hurt', damage);
    this.burst(this.player.x, this.player.y - 12, 0xd8344a, 5);
    this.chillPlayer();
    if (!p.hp) this.finish('lose');
  }

  // 배운 스킬을 쿨타임마다 저절로 쓴다. 닿는 몬스터가 없으면 아껴 둔다
  attack(dt) {
    if (this.swing && (this.swing.age += dt) > .2) this.swing = null;
    if (this.spin && (this.spin.age += dt) > .38) this.spin = null;
    this.player.cast = Math.max(0, this.player.cast - dt);
    this.spinning(dt);
    if (this.spinAgain && !(this.spinAgain = Math.max(0, this.spinAgain - dt))) this.whirl(this.sk('spin', 'again'));
    if (this.novaAgain && !(this.novaAgain = Math.max(0, this.novaAgain - dt))) this.shadowBurst(this.sk('nova', 'again'));
    if (this.jab && (this.jab.age += dt) > .24) this.jab = null;
    if (this.jabAgain && !(this.jabAgain = Math.max(0, this.jabAgain - dt))) this.jabOn();
    const use = { slash: () => this.slash('slash'), reap: () => this.slash('reap'), nova: () => this.shadowBurst(1), spin: () => this.whirl(1), bolt: () => this.shoot('bolt'), fireball: () => this.shoot('fireball'), lance: () => this.stab(1), electric: () => this.storm(), orbs: () => this.shoot('orbs'), ward: () => this.guard(),
      shot: () => this.shoot('shot'), power: () => this.shoot('power'), spirit: () => this.whisper(), rain: () => this.volley(), needle: () => this.shoot('needle'), chakram: () => this.hurl(), flask: () => this.throwFlask(), dagger: () => this.throwDaggers(), frost: () => this.chillAround(),
      seed: () => this.sowSeeds(), stream: () => this.squirt(), hammer: () => this.heave(), blade: () => this.throwBlade(), hum: () => this.humAll(), coffin: () => this.selfSwing(), mask: () => this.dance(), ...this.crewActs };
    for (const k of this.char.skills) {
      this.wait[k] = Math.max(0, this.wait[k] - dt);
      if (!this.result && use[k] && this.stats[k] && !this.wait[k] && use[k]()) { this.wait[k] = this.cooldown(k) * (k === 'ward' && this.sk(k, 'slower') || 1); if (k !== 'electric' && k !== 'rain' && k !== 'mask') sound(k); }
    }
  }

  // 실드: 깨졌을 때만 새로 만든다
  guard() {
    if (this.ward > this.sk('ward', 'layers')) return false;
    this.ward++;
    this.flare('gather', this.player.x, this.player.y, { on: this.player, r: 36, ink: GLOW.guard });
    return true;
  }

  // 베기와 어둠 베기
  slash(k) {
    const p = this.player, { feel } = CONFIG, targets = this.nearest(this.reach(k)), wave = this.perk('wave');
    const near = targets[0] || (wave && this.nearest(this.reach('surge'))[0]); // 전격 검사는 멀리 있어도 벤다
    if (!near) return false;
    p.aim = Math.atan2(near.y - p.y, near.x - p.x);
    if (wave) this.launch('surge', p.x, p.y, p.aim, Infinity);
    if (this.sk(k, 'every') && ++this.cuts % this.sk(k, 'every') === 0) this.edge(k);
    if (CONFIG[k].cost) this.pay(CONFIG[k].cost * (1 - this.sk(k, 'cheap')) * (1 + this.sk(k, 'bloody')));
    this.swing = { k, age: 0, side: this.lastSide === 1 ? -1 : 1 };
    this.lastSide = this.swing.side;
    this.flare('slash', p.x, p.y, { on: p, a: p.aim, r: this.reach(k), half: this.slashHalf(k), side: this.swing.side, back: !!this.sk(k, 'back'), ink: this.inkOf(k) });
    const damage = this.damage(k), half = this.slashHalf(k), back = this.sk(k, 'back'), before = this.kills;
    if (this.sk(k, 'scar')) this.scar(half, this.swing.side);
    for (const g of targets) {
      const dx = g.x - p.x, dy = g.y - p.y, d = Math.hypot(dx, dy) || 1;
      const off = Math.abs(Phaser.Math.Angle.Wrap(Math.atan2(dy, dx) - p.aim)), edge = half + Math.asin(Math.min(1, g.r / d));
      if (off < edge || (back && Math.PI - off < edge)) this.strike(g, damage, Math.atan2(dy, dx), 1, k);
    }
    this.countSweep(before);
    this.freeze = feel.hitStop;
    this.shake = feel.shake;
    return true;
  }

  // 검기: 베기의 피해를 그대로 멀리 보낸다
  edge(k) {
    const p = this.player, b = this.launch('edge', p.x, p.y, p.aim, Infinity), wide = 1 + this.stats.range;
    Object.assign(b, { damage: this.damage(k) * CONFIG.edge.rate, from: k, size: b.size * wide });
    b.o.setScale(wide / RES);
    if (!this.skin) b.o.setTint(this.inkOf(k)[2]);
    sound('slash');
  }

  // 그림자 폭발: 체력을 써서 주위를 터뜨린다. 레벨 5의 두 번째 폭발은 약하고 체력을 쓰지 않는다
  shadowBurst(rate) {
    const p = this.player, { nova, feel } = CONFIG, edge = this.atBrink(), free = edge && p.hp <= p.maxHp * nova.spare, reach = this.reach('nova') * (1 + edge * this.sk('nova', 'wider')), targets = this.nearest(reach);
    if (rate === 1) {
      if ((p.hp <= p.maxHp * nova.spare && !free) || (targets.length < nova.crowd && !targets.some(g => g.big))) return false;
      if (!free) this.number(p.x, p.y - 46, `-${this.pay(nova.cost * (1 - this.sk('nova', 'cheap')))}`, '#c39dff');
      if (this.sk('nova', 'again')) this.novaAgain = .45;
    } else sound('nova');
    p.cast = .25;
    const damage = this.damage('nova') * rate * (1 + edge * this.sk('nova', 'brink')), before = this.kills;
    for (const g of targets) this.strike(g, damage, Math.atan2(g.y - p.y, g.x - p.x), 1.4, 'nova');
    this.countSweep(before);
    this.flare('sigil', p.x, p.y, { r: reach, ink: this.inkOf('nova'), points: 7 });
    this.flare('thorns', p.x, p.y, { r: reach, ink: this.inkOf('nova') });
    this.burst(p.x, p.y - 10, 0x8f5be0, 20);
    this.freeze = feel.hitStop;
    this.shake = feel.shake * 1.8;
    return true;
  }

  // 랜스 찌르기: 가장 가까운 몬스터 쪽으로 길게 찌른다
  stab(rate) {
    const p = this.player, near = this.nearest(this.reach('lance'))[0];
    if (!near) return false;
    p.aim = Math.atan2(near.y - p.y, near.x - p.x);
    const before = this.kills, fan = this.sk('lance', 'prongs'), share = this.sk('lance', 'share') || 1;
    if (this.sk('lance', 'thrusts')) { this.jabsLeft = this.sk('lance', 'thrusts') - 1; this.jabAgain = .15; this.jabAt = near; }
    this.pierce('lance', fan ? [p.aim - fan, p.aim, p.aim + fan] : [p.aim], rate * share, this.jabsLeft ? .3 : 1);
    this.countSweep(before);
    this.freeze = CONFIG.feel.hitStop;
    this.shake = CONFIG.feel.shake;
    return true;
  }

  // 연속 찌르기의 두 번째부터. 처음 노린 몬스터를 계속 찌르고, 쓰러졌으면 같은 쪽을 찌른다
  jabOn() {
    const p = this.player, near = this.jabAt.hp > 0 && this.jabAt, last = !--this.jabsLeft, before = this.kills;
    if (near) p.aim = Math.atan2(near.y - p.y, near.x - p.x);
    this.pierce('lance', [p.aim], this.sk('lance', 'share'), last ? 1 : .3, last ? 1 + this.sk('lance', 'grow') : 1, last ? 1 + this.sk('lance', 'swell') : 1);
    this.countSweep(before);
    this.shake = Math.max(this.shake, CONFIG.feel.shake * (last ? 1.3 : .6));
    sound('lance');
    if (!last) this.jabAgain = .15;
  }

  // 일렉트릭
  storm() {
    const near = this.nearest(this.reach('electric'))[0], p = this.player;
    if (!near) return false;
    p.aim = Math.atan2(near.y - p.y, near.x - p.x);
    p.cast = .25;
    const before = this.kills;
    this.lightning(near, 'electric');
    this.countSweep(before);
    return true;
  }

  // 여러 방향의 길고 좁은 칸 안에 있는 몬스터를 한 번씩 꿰뚫는다
  pierce(k, angles, rate, push, longer = 1, wider = 1) {
    const p = this.player, reach = this.reach(k) * longer, half = wider * CONFIG[k].half * (1 + this.sk(k, 'wide')) * (1 + this.stats.range), damage = this.damage(k) * rate;
    this.jab = { age: 0, angles, reach, half };
    this.flare('thrust', p.x, p.y, { on: p, angles, r: reach, half, ink: this.inkOf(k) });
    for (const g of this.nearest(reach)) {
      const dx = g.x - p.x, dy = g.y - p.y;
      const hit = angles.some(a => dx * Math.cos(a) + dy * Math.sin(a) > 0 && Math.abs(dy * Math.cos(a) - dx * Math.sin(a)) < half + g.r);
      if (hit) this.strike(g, damage, Math.atan2(dy, dx), push, k);
    }
  }

  // 번개: 첫 몬스터에서 시작해 가까운 몬스터로 이어진다
  lightning(first, k) {
    const p = this.player, damage = this.damage(k), hit = new Set(), points = [k === 'shock' ? { x: first.x + rand(-14, 14), y: first.y - 210 } : { x: p.x, y: p.y - 10 }]; // 인챈트의 번개는 위에서 떨어진다
    let g = first;
    for (let left = CONFIG[k].targets + this.sk(k, 'jumps') + this.perk('jumps'); g && left; left--) {
      hit.add(g);
      points.push({ x: g.x, y: g.y - 10 });
      if (g.hp > 0) { this.strike(g, damage, 0, 0, k); if (k === 'shock' && g.hp > 0) this.jolt(g); }
      let best = CONFIG[k].jump * this.reachRate(), next = null;
      for (const o of this.goblins) {
        const d = Math.hypot(o.x - g.x, o.y - g.y) - o.r;
        if (d < best && !o.z && !hit.has(o)) { best = d; next = o; }
      }
      if (!next && left > 1 && !this.result) for (let i = 0, n = this.sk(k, 'back'), at = points.length - 1; i < n; i++) { // 되돌이 번개: 온 길을 거슬러 간다
        const alive = [...hit].reverse().filter(o => o.hp > 0 && this.goblins.includes(o)), o = alive.find(o => o !== g) || alive[0];
        if (!o) break;
        points.push({ x: (points[at].x + o.x) / 2 + rand(-40, 40), y: points[at].y - 60 }, { x: o.x, y: o.y - 10 });
        at += 2;
        this.strike(o, damage * this.sk(k, 'share'), 0, 0, k);
        g = o;
        if (this.result) break;
      }
      g = next;
    }
    if (this.sk(k, 'cloud')) { const end = points[points.length - 1]; this.gatherCloud(end.x, end.y + 10); }
    this.flare('thunder', first.x, first.y, { points, ink: this.tone(GLOW.electric) });
    sound('electric');
  }

  // 공격 한 번에 여러 마리를 처치했는지 센다 (전직 조건)
  countSweep(before) { if (this.kills - before >= 2) this.sweeps++; }

  slashHalf(k) { return (CONFIG[k].angle + this.sk(k, 'angle')) * Math.PI / 360; }

  // 캐릭터에게서 reach 안에 닿는 몬스터를 가까운 순서로. 떠 있는 보스는 맞지 않는다
  nearest(reach) {
    const p = this.player;
    return this.goblins.map(g => [Math.hypot(g.x - p.x, g.y - p.y) - g.r, g]).filter(([d, g]) => d < reach && !g.z).sort((a, b) => a[0] - b[0]).map(e => e[1]);
  }

  // 몬스터 한 마리를 때린다: 피해, 밀려남, 반응, 처치
  strike(g, damage, dir, push, k) {
    if (g.hp <= 0) return; // 이어진 번개에 이미 쓰러졌다
    const { feel } = CONFIG, { type } = CONFIG[k], element = this.elementOf(k);
    if (this.guarding(g)) damage *= CONFIG.knight.guard;
    if (g.type === 'gMirror') this.reflect(g);
    push *= CONFIG[g.type].heavy ?? 1; // 무거운 골렘은 덜 밀린다
    if (g.weak === element) damage *= 1 + CONFIG.weakBonus;
    const weak = g.hp < g.maxHp * this.perk('finish'); // 사신: 체력이 적은 큰 몬스터에게 더 큰 피해
    if (weak && g.big) damage *= 1 + this.perk('finishBig');
    if (g.iced) damage *= 1 + this.perk('shatter');
    damage *= this.cursed(g, k); // 갈림길 (forks3.js)
    if (g.softTill > this.time_) damage *= 1 + this.sk('hammer', 'soften'); // 군터: 쇠 무르기
    damage *= this.crewDo('rate', g, k) ?? 1;
    sound('hit');
    const real = Math.min(damage, Math.max(0, g.hp));
    this.dealt[k] += real;
    this.mournBoss(g, real, k); // 마르타: 입관
    this.crewDo('dealt', g, real, k);
    if (this.bossMax && BOSSES.includes(g.type)) this.fill(real / this.bossMax * 100 * CONFIG.gauge.bossHurt);
    if (g.big) push *= ELITES.includes(g.type) && g.state !== 'rush' ? .2 : 0;
    const quiet = k === 'venom' || k === 'pollen' || k === 'slag' || k === 'hum'; // 독은 자주 들어간다
    g.hp -= damage; if (!quiet) g.flash = .12; // 중독은 자주 들어가므로 번쩍이지 않는다
    if (!g.big && g.hp > 0 && g.hp < g.maxHp * this.perk('finish')) { g.hp = 0; this.flare('slice', g.x, g.y - 10, { r: 40, ink: this.tone(GLOW.blood) }); } // 사신: 바로 처치
    if (this.perk('drain')) { // 밤의 군주: 준 피해의 일부를 회복
      this.sip += real * this.perk(g.big ? 'drainBig' : 'drain');
      const n = Math.floor(this.sip);
      this.sip -= n;
      this.mend(n);
    }
    if (k !== 'flame' && !quiet) this.flare('hit', g.x, g.y - 10, { a: push ? dir : g.x, ink: this.inkOf(k), big: g.hp <= 0 });
    if (element === 'electric') this.numb(g);
    const out = g.hp <= 0 && !this.canRise(g); // 다시 일어날 해골은 아직 처치가 아니다
    if (out) this.slain[k] = (this.slain[k] || 0) + 1;
    if (push) {
      g.stun = g.big ? 0 : Math.max(g.stun, feel.stun * push);
      g.vx = Math.cos(dir) * feel.knockback * push; g.vy = Math.sin(dir) * feel.knockback * push;
    }
    if (this.numbers.length < (quiet ? 18 : 45)) this.number(g.x, g.y - 6 - g.r * 2, String(Math.round(damage)), k === 'pollen' || k === 'ult-pollinator' ? '#dcb8ff' : element === 'water' ? '#9fd8ff' : element === 'fire' ? '#ffb27a' : element === 'electric' ? '#fff07a' : element === 'dark' ? '#dcbcff' : element === 'wind' ? '#9ff5d6' : element === 'ice' ? '#b8ecff' : element === 'poison' ? '#c6ff3d' : type === 'magic' ? '#cdbcff' : '#fff3d6');
    if (!quiet || g.hp <= 0) this.burst(g.x, g.y - 10, BLOOD[g.type] || 0x9fd44e, g.hp <= 0 ? 12 : 5, push ? dir : undefined);
    // 인챈트: 물리 공격에 닿은 몬스터마다 따로 확률을 굴린다
    const lit = e => !this.mute && type === 'physical' && !k.startsWith('ult-') && this.stats[e] && Math.random() < CONFIG[e].chance + this.sk(e, 'chance') + this.perk('chance');
    if (lit('shock')) this.lightning(g, 'shock');
    if (lit('flame')) this.ignite(g, 'flame', this.damage('flame'), CONFIG.flame.time + this.sk('flame', 'time'));
    if (g.hp <= 0) {
      if (out && element !== 'none') this.casts++;
      this.lastBlow = k;
      this.kill(g);
    }
  }

  // 이동 속도에 곱하는 값. 감전, 서리, 빙결 중 가장 센 것만 적용한다
  slowed(g) {
    return this.hype(g) * (1 - Math.max(g.numbLeft && g.big ? CONFIG.numb.slow : 0, g.chillLeft ? g.chill : 0, this.weary(g), g.iced ? this.perk('iceSlow') : 0));
  }

  // 얼음 고리칼을 던진다. 칼날 무희는 두 번째 고리칼을 다른 쪽의 몬스터에게 던진다
  hurl() {
    const p = this.player, near = this.nearest(this.reach('chakram')), to = g => Math.atan2(g.y - p.y, g.x - p.x), turn = Phaser.Math.Angle.Wrap;
    if (!near.length) return false;
    p.aim = to(near[0]);
    p.cast = .25;
    const other = near.find(g => Math.abs(turn(to(g) - p.aim)) > .5), angles = [p.aim];
    for (let i = 0; i < this.perk('rings'); i++) angles.push(other ? to(other) : p.aim + .35);
    for (const a of angles) {
      const b = this.launch('chakram', p.x, p.y, a, Infinity);
      Object.assign(b, { size: b.size * (1 + this.sk('chakram', 'wide')) * (1 + this.stats.range), left: this.reach('chakram') });
      b.o.setTexture(p.ring).setScale(b.size / CONFIG.chakram.size / RES);
    }
    return true;
  }
  // 고리칼의 길: 날아가기 → 캐릭터에게 돌아오기. 돌아올 때는 같은 몬스터를 다시 때릴 수 있다
  flyRing(b, dt) {
    const p = this.player, { speed } = CONFIG.chakram, step = speed * dt;
    if (b.left > 0) {
      b.x += Math.cos(b.a) * step; b.y += Math.sin(b.a) * step;
      if ((b.left -= step) <= 0) b.hit.clear();
    } else {
      if (this.loiter(b, dt)) return true;
      const d = Math.hypot(p.x - b.x, p.y - b.y), back = step * 1.2;
      if (d < PLAYER_R + back) { b.o.destroy(); return false; }
      b.back = true;
      b.a = Math.atan2(p.y - b.y, p.x - b.x);
      b.x += Math.cos(b.a) * back; b.y += Math.sin(b.a) * back;
    }
    const before = this.kills, damage = this.damage('chakram') * (1 - this.perk('thin'));
    for (const g of this.result ? [] : [...this.goblins]) {
      if (g.z || b.hit.has(g) || Math.hypot(g.x - b.x, g.y - b.y) >= g.r + b.size) continue;
      b.hit.add(g);
      this.strike(g, damage, b.a, b.back ? 0 : .3, 'chakram');
      if (g.hp > 0) this.rime(g);
      if (this.result) break;
    }
    if (b.back) this.backs += this.kills - before;
    b.o.setPosition(b.x, b.y - 10).setRotation(b.o.rotation + dt * 16);
    if (Math.random() < dt * 22 && this.bits.length < 200) this.bits.push({ o: this.add.image(b.x, b.y, 'bit').setTint(0xa8e4ff).setDepth(2999), x: b.x + rand(-10, 10), y: b.y - 10 + rand(-10, 10), vx: 0, vy: 0, life: .3, max: .3, spin: 1 });
    return true;
  }
  // 빙결사: 고리칼에 여러 번 맞은 몬스터가 언다
  rime(g) {
    const need = this.perk('freeze');
    if (!need || this.time_ < (g.iceAgain || 0)) return;
    g.rimes = (g.rimes || 0) + 1;
    if (g.rimes < need) return;
    g.rimes = 0;
    g.iced = this.perk('ice'); g.iceFor = 0;
    g.iceAgain = this.time_ + g.iced + this.perk('iceRest');
    if (!g.big) { g.stun = Math.max(g.stun, g.iced); g.vx = g.vy = 0; }
    sound('freeze');
    this.burst(g.x, g.y - 12, 0xc8f0ff, 10);
  }
  // 몬스터를 뚫고 솟은 얼음 기둥들. 얼 때 솟아오르고 녹기 직전에 깜박인다. 큰 몬스터는 발밑에만 솟는다
  drawIce(g, t) {
    if (g.iced < .3 && Math.sin(t * 40) < 0) return;
    const up = Math.min(1, ((g.iceFor || this.perk('ice')) - g.iced) / .12 + .25), foot = g.y + g.r + 3, r = g.r, tall = g.big ? .5 : 1;
    // [가운데에서 떨어진 거리, 너비의 절반, 높이, 끝이 기우는 거리]: 뒤에서 앞의 순서
    for (const [x, w, h, tip] of [[0, .72, 4.4, .1], [-.75, .55, 2.9, -.4], [.8, .55, 2.4, .45]]) {
      const cx = g.x + x * r, half = w * r, top = { x: cx + tip * r, y: foot - h * r * tall * up }, side = foot - h * r * tall * up * .3; // 허리가 가장 넓은 기둥
      const left = [{ x: cx - half * .7, y: foot }, { x: cx - half, y: side }, top, { x: cx + half * .1, y: foot }];
      const right = [{ x: cx + half * .1, y: foot }, top, { x: cx + half, y: side }, { x: cx + half * .7, y: foot }];
      this.arc.fillStyle(0xa8dcfa, .6).fillPoints(left, true).fillStyle(0x4a93d6, .6).fillPoints(right, true);
      this.arc.lineStyle(DOT, 0xf2fbff, .95).lineBetween(cx - half * .7, foot, cx - half, side).lineBetween(cx - half, side, top.x, top.y);
    }
  }
  // 서리 고리: 주위의 몬스터를 느리게 한다
  chillAround() {
    const p = this.player, { frost } = CONFIG, reach = this.reach('frost'), targets = this.nearest(reach);
    if (!targets.length) return false;
    const damage = this.damage('frost');
    for (const g of targets) {
      g.chillLeft = frost.time + this.sk('frost', 'time');
      g.chill = g.big ? frost.bigSlow + this.sk('frost', 'slow') / 2 : frost.slow + this.sk('frost', 'slow');
      this.strike(g, damage, Math.atan2(g.y - p.y, g.x - p.x), .5, 'frost');
    }
    this.burstIce();
    this.flare('crystals', p.x, p.y, { r: reach, ink: this.tone(GLOW.ice) });
    this.burst(p.x, p.y - 10, 0xc8f0ff, 16);
    return true;
  }

  // 감전: 잠깐 멈춘다. 큰 몬스터는 느려지기만 한다
  numb(g) {
    const { numb } = CONFIG;
    if (this.time_ < (g.numbAgain || 0)) return;
    g.numbAgain = this.time_ + numb.every;
    g.numbLeft = (g.big ? numb.bigTime : numb.time) + this.perk('stun');
    if (!g.big) g.stun = Math.max(g.stun, g.numbLeft);
  }

  elementOf(k) { return CONFIG[k].element || (k === 'orbs' && this.orbAs) || this.char.element; } // 원소탄은 캐릭터의 속성을 따른다

  // 화상: 1초마다 피해를 받는다. 다시 맞으면 시간이 새로 시작된다
  ignite(g, k, damage, time) { g.burn = { k, damage, left: time, tick: g.burn?.tick ?? 1 }; }
  // 성기사: 조금씩 회복한다
  healing(dt) {
    const p = this.player;
    // 레나: 강해져 있는 동안 보랏빛이 피어오른다
    if (this.raging && !this.result && Math.random() < dt * 14 && this.bits.length < 200) this.bits.push({ o: this.add.image(p.x, p.y, 'bit').setTint(0xa673e0).setDepth(p.y + 2), x: p.x + rand(-20, 20), y: p.y + rand(-14, 16), vx: 0, vy: -90, life: .5, max: .5, spin: 1 });
    this.aegis = Math.max(0, this.aegis - dt);
    if (!this.perk('heal') || this.result) return;
    this.healed += p.maxHp * this.perk('heal') * dt;
    const n = Math.floor(this.healed);
    this.healed -= n;
    p.hp = Math.min(p.maxHp, p.hp + n);
  }

  burning(dt) {
    for (const g of [...this.goblins]) {
      const b = g.burn;
      if (!b || g.hp <= 0 || this.result) continue;
      b.left -= dt; b.tick -= dt;
      if (Math.random() < dt * 9 && this.bits.length < 200) this.bits.push({ o: this.add.image(g.x, g.y, 'bit').setTint(0xff8a3c).setDepth(g.y + 1), x: g.x + rand(-g.r, g.r), y: g.y - rand(0, g.r * 2), vx: 0, vy: -60, life: .4, max: .4, spin: 1 });
      if (b.tick <= 0) { b.tick += 1; this.strike(g, b.damage, 0, 0, b.k); }
      if (b.left <= 0) g.burn = null;
    }
  }

  // 5레벨 회전 베기: 소용돌이가 끌어당기는 동안과 칼폭풍이 도는 동안
  spinning(dt) {
    const p = this.player;
    if (this.lure) {
      this.lure = Math.max(0, this.lure - dt);
      for (const g of this.nearest(this.reach('spin') * this.sk('spin', 'pull'))) if (!g.big && g.hp > 0 && g.state !== 'down') {
        const dx = p.x - g.x, dy = p.y - g.y, d = Math.hypot(dx, dy) || 1, v = d > PLAYER_R + g.r + 34 ? 420 : 0; // 몸에 닿기 전에 멈춘다
        g.stun = Math.max(g.stun, .12); g.vx = dx / d * v; g.vy = dy / d * v;
      }
    }
    if (this.result) this.gyre = null;
    if (!this.gyre) return;
    const c = this.gyre;
    c.left -= dt;
    if (c.left <= 0) { this.gyre = null; return; }
    if ((c.tick -= dt) <= 0) { c.tick += this.sk('spin', 'beat'); this.gust(++c.n); }
  }
  // 칼폭풍의 한 바퀴. 인챈트는 세 바퀴에 한 번만 발동한다
  gust(n) {
    const p = this.player, reach = this.reach('spin'), damage = this.damage('spin') * this.sk('spin', 'share'), before = this.kills;
    this.spin = { age: 0, from: n * 2 };
    this.flare('spin', p.x, p.y, { on: p, a: n * 2, r: reach, ink: this.inkOf('spin') });
    this.mute = n % 3 !== 0;
    for (const g of this.nearest(reach)) this.strike(g, damage, Math.atan2(g.y - p.y, g.x - p.x), .2, 'spin');
    this.mute = false;
    this.countSweep(before);
    this.shake = Math.max(this.shake, CONFIG.feel.shake * .5);
    if (n) sound('spin');
  }

  // 회전 베기: 주위의 몬스터를 모두 벤다. 두 번째 회전은 약하다
  whirl(rate) {
    const p = this.player, targets = this.nearest(this.reach('spin'));
    if (!targets.length && rate === 1) return false;
    if (this.sk('spin', 'gyre')) { this.gyre = { left: this.sk('spin', 'gyre'), tick: this.sk('spin', 'beat'), n: 0 }; this.gust(0); return true; }
    const pull = rate === 1 && this.sk('spin', 'pull');
    if (rate === 1 && this.sk('spin', 'again')) this.spinAgain = .45;
    if (pull) { this.lure = .4; this.flare('gather', p.x, p.y, { on: p, r: this.reach('spin') * .8, ink: this.inkOf('spin') }); }
    this.spin = { age: 0, from: p.flip ? Math.PI : 0 };
    this.flare('spin', p.x, p.y, { on: p, a: this.spin.from, r: this.reach('spin'), ink: this.inkOf('spin') });
    const damage = this.damage('spin') * rate, before = this.kills;
    for (const g of targets) this.strike(g, damage, Math.atan2(g.y - p.y, g.x - p.x), pull ? 0 : 1.4, 'spin');
    this.countSweep(before);
    if (targets.length) this.freeze = CONFIG.feel.hitStop;
    this.shake = CONFIG.feel.shake * 1.6;
    return true;
  }

  // 날아가는 스킬: 마력탄, 파이어볼, 원소탄
  shoot(k) {
    const p = this.player, near = this.nearest(this.reach(k));
    if (!near.length) return false;
    p.aim = Math.atan2(near[0].y - p.y, near[0].x - p.x);
    p.cast = .25;
    const fire = (a, pierce) => this.launch(k, p.x, p.y, a, pierce);
    if (k === 'fireball') fire(p.aim, 0);
    else if (k === 'orbs' && this.sk('orbs', 'fuse') && ++this.fuse % this.sk('orbs', 'fuse') === 0) this.fuseOrbs(p.aim, CONFIG.orbs.count + this.sk('orbs', 'count'));
    else if (k === 'orbs') {
      // 가까운 몬스터에게 하나씩, 남는 탄은 부채꼴로 벌려 쏜다
      const n = CONFIG.orbs.count + this.sk('orbs', 'count');
      for (let i = 0; i < n; i++) fire(near[i] ? Math.atan2(near[i].y - p.y, near[i].x - p.x) : p.aim + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .16, this.sk('orbs', 'pierce'));
      if (this.sk('orbs', 'trio')) this.bolts.slice(-n).forEach((b, i) => { b.el = ['fire', 'electric', 'ice'][i % 3]; b.o.setTexture(this.shotSkin(['ember', 'spark', 'sleet'][i % 3])); }); // 세 원소
    } else if (k === 'power') for (let i = 0; i < 1 + this.sk('power', 'count'); i++) fire(p.aim + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .2, Infinity).damage = this.damage('power') * (this.sk('power', 'share') || 1);
    else if (this.sk(k, 'focus')) for (let i = 0; i < 1 + this.sk(k, 'count'); i++) // 집중탄: 벌어져 나갔다가 한 몬스터에게 모인다
      fire(p.aim + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .55, this.piercing(k)).home = near[0];
    else for (let i = 0, arrow = k === 'shot'; i < 1 + this.sk(k, 'count') + (arrow ? this.perk('shots') : 0); i++) {
      // 여러 발이면 가까운 몬스터부터 하나씩 노리고, 모자라면 옆으로 벌려 쏜다
      const g = near[i] || near[0], fan = near[i] ? 0 : (i % 2 ? 1 : -1) * .22;
      fire(Math.atan2(g.y - p.y, g.x - p.x) + fan, this.piercing(k));
    }
    return true;
  }

  // 대시 사격: 대시하는 순간 가까운 몬스터 쪽으로 부채꼴로 쏜다
  dashVolley() {
    const p = this.player, [g] = this.nearest(this.reach('shot') * 1.3), n = this.sk('shot', 'volley');
    if (!g) return;
    const a = Math.atan2(g.y - p.y, g.x - p.x);
    for (let i = 0; i < n; i++) this.launch('shot', p.x, p.y, a + (i - (n - 1) / 2) * .17, 0).damage = this.damage('shot') * this.sk('shot', 'share');
    sound('shot');
  }

  // 처음부터 꿰뚫는 수에 스킬 레벨로 늘어난 수를 더한다
  piercing(k) { return (CONFIG[k].pierce || 0) + this.sk(k, 'pierce'); }
  launch(k, x, y, a, pierce) {
    const key = k === 'orbs' ? (this.char.element === 'fire' ? 'ember' : 'spark') : FLYING[k] || k;
    const bolt = { k, x, y, a, size: CONFIG[k].size, pierce, hit: new Set(), kills: 0, life: this.reach(k) * 1.3 / CONFIG[k].speed,
      o: this.add.image(x, y - 10, this.shotSkin(key)).setScale(1 / RES).setRotation(a).setDepth(3000) };
    this.bolts.push(bolt);
    return bolt;
  }

  // 정령: 캐릭터 주위를 돌며 저마다 다른 몬스터에게 바람 탄을 쏜다
  spirits() {
    if (!this.stats.spirit) return [];
    const p = this.player, n = 1 + this.sk('spirit', 'count') + this.perk('spirits'), orbit = CONFIG.spirit.orbit + this.sk('spirit', 'orbit');
    return Array.from({ length: n }, (_, i) => { const a = this.time_ * 1.8 + TAU * i / n; return { x: p.x + Math.cos(a) * orbit, y: p.y - 6 + Math.sin(a) * orbit * .7 }; });
  }
  whisper() {
    const near = this.nearest(this.reach('spirit'));
    if (!near.length) return false;
    if (this.perk('drop')) { this.player.aim = Math.atan2(near[0].y - this.player.y, near[0].x - this.player.x); this.player.cast = .25; } // 지팡이를 들어 정령을 부린다
    this.spirits().forEach((s, i) => { const g = near[i % near.length]; this.launch('spirit', s.x, s.y, Math.atan2(g.y - s.y, g.x - s.x), this.sk('spirit', 'pierce')); });
    return true;
  }

  // 화살비: 몬스터가 가장 많이 모인 곳을 고른다
  volley() {
    const near = this.nearest(this.reach('rain')), { rain } = CONFIG;
    if (!near.length) return false;
    const r = rain.blast * this.reachRate() * (1 + this.sk('rain', 'blast'));
    let best = near[0], most = 0;
    for (const g of near.slice(0, 30)) { const n = near.filter(o => Math.hypot(o.x - g.x, o.y - g.y) < r).length; if (n > most) { most = n; best = g; } }
    const drop = (delay, rate) => this.rains.push({ x: best.x, y: best.y, r, left: delay, time: delay, rate });
    if (this.sk('rain', 'follow')) { this.rains.push({ x: best.x, y: best.y, r, age: 0, all: this.sk('rain', 'follow'), beat: this.sk('rain', 'beat'), tick: rain.delay, rate: this.sk('rain', 'share') }); return true; }
    drop(rain.delay, 1);
    if (this.sk('rain', 'again')) drop(rain.delay + .5, this.sk('rain', 'again'));
    return true;
  }
  raining(dt) {
    this.rains = this.rains.filter(m => {
      if (m.all) return !this.result && this.rainOn(m, dt);
      m.left -= dt;
      if (m.left > 0) return true;
      const before = this.kills;
      for (const g of [...this.goblins]) if (!this.result && !g.z && Math.hypot(g.x - m.x, g.y - m.y) < m.r + g.r) { this.strike(g, this.damage('rain') * m.rate, 0, 0, 'rain'); this.nail(g); }
      this.countSweep(before);
      sound('rain');
      this.flare('wave', m.x, m.y, { r: m.r, ink: this.tone(GLOW.leaf) });
      this.flare('arrows', m.x, m.y, { r: m.r });
      return false;
    });
  }

  // 유도: 앞쪽의 가장 가까운 몬스터를 향해 조금씩 휜다
  steer(b, dt) {
    const { seek, turn } = CONFIG[b.k];
    let best = seek, bend = 0;
    for (const g of this.goblins) {
      const d = Math.hypot(g.x - b.x, g.y - b.y), off = Phaser.Math.Angle.Wrap(Math.atan2(g.y - b.y, g.x - b.x) - b.a);
      if (d < best && Math.abs(off) < Math.PI / 2 && !g.z && !b.hit.has(g)) { best = d; bend = off; }
    }
    b.a += clamp(bend, -turn * dt, turn * dt);
    b.o.setRotation(b.a);
  }

  moveBolts(dt) {
    this.bolts = this.bolts.filter(b => {
      if (b.k === 'chakram') return this.flyRing(b, dt);
      if (b.k === 'flask') return this.flyFlask(b, dt);
      const { speed } = CONFIG[b.k];
      if (CONFIG[b.k].turn) this.steer(b, dt);
      if (b.home) { // 노린 몬스터가 살아 있고 아직 맞지 않았으면 그쪽으로 휜다
        if (b.home.hp > 0 && !b.home.z && !b.hit.has(b.home)) b.a += clamp(Phaser.Math.Angle.Wrap(Math.atan2(b.home.y - b.y, b.home.x - b.x) - b.a), -7 * dt, 7 * dt);
        b.o.setRotation(b.a);
      }
      b.x += Math.cos(b.a) * speed * dt; b.y += Math.sin(b.a) * speed * dt;
      b.life -= dt;
      if (b.k === 'fireball' && this.sk('fireball', 'path')) this.layCinder(b);
      if (b.k === 'power' && this.sk('power', 'draft')) this.windPull(b);
      for (const g of this.result ? [] : [...this.goblins]) {
        if (b.hit.size > b.pierce) break;
        if (g.z || b.hit.has(g) || Math.hypot(g.x - b.x, g.y - b.y) >= g.r + b.size) continue;
        b.hit.add(g);
        if (b.k === 'fireball') { this.explode(b.x, b.y); break; }
        if (b.fused) { this.fusedBlast(b); break; }
        const before = this.kills;
        this.orbAs = b.el || null;
        if (b.k === 'orbs') this.orbHit(g);
        this.strike(g, (b.damage ?? this.damage(b.k)) * (b.home === g ? this.lockOn(g) : 1), b.a, b.k === 'orbs' ? .15 : b.k === 'spirit' && this.sk('spirit', 'gust') || b.k === 'shot' && this.sk('shot', 'heft') || .35, b.from || b.k);
        this.orbAs = null;
        if (b.k === 'bolt' && !b.chip && b.hit.size === 1 && this.sk('bolt', 'split')) this.chips.push({ x: b.x, y: b.y, a: b.a, g });
        this.crewDo('hit', b, g);
        if (b.k === 'dagger') this.stamp(g);
        if (b.k === 'needle') this.needled(g);
        if (b.k === 'seed') this.seedHit(g);
        if (b.k === 'bolt') this.burst(b.x, b.y - 10, this.tone(GLOW.magic)[1], 5);
        if (this.kills > before && ++b.kills === 2) this.sweeps++;
        if (this.result) break;
      }
      if ((b.homing || b.life <= 0) && this.knifeHome(b, dt)) { b.o.setPosition(b.x, b.y - 10); return true; } // 돌아오는 단검
      if (b.homing || b.hit.size > b.pierce || b.life <= 0) { b.o.destroy(); if (b.k === 'blade') this.plant(b); return false; } // 오르반의 칼은 그 자리에 박힌다
      b.o.setPosition(b.x, b.y - 10);
      return true;
    });
    for (const c of this.chips.splice(0)) if (!this.result) this.shatterBolt(c);
  }
  // 파편탄: 맞은 자리에서 가까운 다른 몬스터에게 하나씩, 남으면 부채꼴로 갈라진다
  shatterBolt({ x, y, a, g }) {
    const n = this.sk('bolt', 'split'), size = .65, near = this.goblins.filter(o => o !== g && !o.z && o.hp > 0).map(o => [Math.hypot(o.x - x, o.y - y), o]).filter(([d]) => d < 150).sort((p, q) => p[0] - q[0]);
    for (let i = 0; i < n; i++) {
      const o = near[i]?.[1], b = this.launch('bolt', x, y, o ? Math.atan2(o.y - y, o.x - x) : a + (i - (n - 1) / 2) * .8, 1);
      Object.assign(b, { chip: true, damage: this.damage('bolt') * this.sk('bolt', 'share'), size: b.size * size, life: .4, hit: new Set([g]) });
      b.o.setScale(size / RES);
    }
  }
  // 집중탄: 같은 몬스터를 이어서 맞힌 만큼 세진다
  lockOn(g) {
    if (this.locked?.g !== g) this.locked = { g, n: 0 };
    return 1 + Math.min(this.sk('bolt', 'most'), this.sk('bolt', 'ramp') * this.locked.n++);
  }

  // 원소탄이 맞은 순간: 불은 태우고, 전기는 가까운 몬스터 하나에게 이어진다
  orbHit(g) {
    const { orbs } = CONFIG;
    if (this.orbAs === 'ice') return this.drag(g, this.sk('orbs', g.big ? 'chillBig' : 'chill'), 1.5);
    if (this.elementOf('orbs') === 'fire') return this.ignite(g, 'orbs', this.damage('orbs', orbs.burnRate), orbs.burn);
    let best = orbs.jump * this.reachRate(), next = null;
    for (const o of this.goblins) { const d = Math.hypot(o.x - g.x, o.y - g.y) - o.r; if (o !== g && !o.z && d < best) { best = d; next = o; } }
    if (!next) return;
    this.flare('thunder', g.x, g.y, { points: [{ x: g.x, y: g.y - 10 }, { x: next.x, y: next.y - 10 }], ink: this.tone(GLOW.electric) });
    this.strike(next, this.damage('orbs') * orbs.chain, 0, 0, 'orbs');
  }

  // 파이어볼이 터진다
  explode(x, y) {
    const r = CONFIG.fireball.blast * this.reachRate() * (1 + this.sk('fireball', 'blast')), damage = this.damage('fireball'), burn = this.perk('burn'), before = this.kills, fallen = [];
    for (const g of [...this.goblins]) if (!g.z && Math.hypot(g.x - x, g.y - y) < r + g.r) {
      if (burn) this.ignite(g, 'fireball', this.damage('fireball', this.perk('burnRate')), burn);
      this.strike(g, damage, Math.atan2(g.y - y, g.x - x), .8, 'fireball');
      if (g.hp <= 0) fallen.push(g);
    }
    if (this.sk('fireball', 'chain') && !this.result) this.chainBlast(fallen);
    this.countSweep(before);
    this.flare('scorch', x, y, { r, ink: this.tone(GLOW.fire) });
    this.flare('blast', x, y, { r, ink: this.tone(GLOW.fire) });
    sound('explode');
    this.burst(x, y - 10, this.skin ? this.skin.ink[2] : 0xff8a3c, 16);
    this.shake = Math.max(this.shake, CONFIG.feel.shake);
  }

  kill(g) {
    const at = this.goblins.indexOf(g);
    if (at < 0) return;
    if (this.player.dash?.k === 'shade') this.player.dash.won = true; // 녹스: 대시하는 동안 쓰러뜨렸다
    if (this.canRise(g)) return this.collapse(g);
    this.goblins.splice(at, 1);
    if (g.burn?.k === 'flame' && this.sk('flame', 'spread'))
      for (const o of this.goblins) if (!o.burn && Math.hypot(o.x - g.x, o.y - g.y) < CONFIG.flame.spread * this.reachRate()) this.ignite(o, 'flame', g.burn.damage, CONFIG.flame.time);
    this.spreadFrom(g);
    this.onKill(g);
    this.mourn(g); this.clap(); // 마르타, 달래
    this.crewDo('slay', g, this.killer);
    g.shadow.destroy();
    this.kills++;
    if (this.raging) this.brink++;
    const { kill, killBig } = CONFIG.jobs[this.work];
    if (kill && !this.result) this.drained += this.mend(g.big ? killBig : kill); // 레나: 처치하면 회복
    sound('kill');
    this.streak++;
    if (!BOSSES.includes(g.type)) this.fill(g.big ? CONFIG.gauge.elite : CONFIG.gauge.small);
    if (this.boon('extend')) this.ult.left = Math.min(this.ult.left + this.boon('extend'), this.ult.c.most - this.ult.age);
    this.fallen(g);
    this.reviving(g);
    if (this.rival) return this.rivalKill(g);
    if (g.type === this.land.mid?.type) return this.midDown(g);
    if (BOSSES.includes(g.type)) {
      this.burst(g.x, g.y - 30, 0xf2c230, 40);
      if (!this.bosses().length) { this.reward(g, 'boss'); this.finish('win'); } // 둘로 나뉜 보스는 마지막 하나가 준다
      return;
    }
    const c = CONFIG[g.type], elite = ELITES.includes(g.type);
    if (c.split) { // 초록 슬라임은 작은 슬라임으로 나뉜다. 경험치와 재화는 작은 슬라임이 준다
      for (let i = 0; i < c.split; i++) {
        const a = TAU * i / c.split + rand(0, 1), o = this.addSmall('small', g.x + Math.cos(a) * 14, g.y + Math.sin(a) * 14);
        o.stun = .3; o.vx = Math.cos(a) * 260; o.vy = Math.sin(a) * 260;
      }
      return;
    }
    this.remains(g);
    if (c.puddle) this.pools.push({ x: g.x, y: g.y, r: c.puddle.radius, left: c.puddle.time, poison: c.puddle.poison });
    this.drop(g.x, g.y, elite ? 'shardRare' : c.shards ? 'shardBig' : 'shard', { value: c.shards || 1 });
    this.reward(g, elite ? 'elite' : 'small');
    const dry = !!this.boss; // 보스전에서는 아무도 물약을 떨어뜨리지 않는다
    if (!dry && !elite && Math.random() < CONFIG.smallPotion.chance) this.drop(g.x + 12, g.y + 6, 'potion', { heal: CONFIG.smallPotion.heal });
    if (!dry && elite) this.drop(g.x + 26, g.y + 8, 'potionBig', { heal: CONFIG.potionHeal });
  }

  // 코인은 바로 얻고, 보석은 땅에 떨어져 주워야 한다
  reward(g, rank) {
    const { coins, gemChance, gems } = CONFIG.rewards[rank], { arena } = CONFIG;
    this.purse.coins += coins;
    if (coins > 1) this.number(g.x, g.y - 60, `코인 +${coins}`, '#ffd75a');
    if (Math.random() >= gemChance) return;
    for (let i = 0; i < gems; i++) { // 여러 개면 둥글게 흩어진다
      const a = TAU * i / gems, r = gems > 1 ? 34 + gems * 3 : 14;
      this.drop(clamp(g.x + Math.cos(a) * r, 20, arena.width - 20), clamp(g.y + Math.sin(a) * r, 20, arena.height - 20), 'gem', { gems: 1 });
    }
  }

  drop(x, y, key, what) {
    this.orbs.push({ x, y, v: 0, phase: rand(0, 6), ...what, o: this.add.image(x, y, key).setScale(1 / RES).setDepth(-400) });
  }

  fallen(g) {
    this.bits.push({ o: g.body.setTintFill(0xfff3d6), corpse: true, x: g.x, y: g.y - g.z + g.r - 8, vx: g.vx * .8, vy: g.vy * .8, life: g.big ? .9 : .34, max: g.big ? .9 : .34, spin: g.vx > 0 ? 1 : -1 });
  }

  burst(x, y, color, n, dir) {
    if (this.bits.length > 200) return;
    for (let i = 0; i < n; i++) {
      const a = dir === undefined ? rand(0, TAU) : dir + rand(-.8, .8), v = rand(80, 300), life = rand(.25, .5);
      this.bits.push({ o: (this.spareBits.pop() || this.add.image(x, y, 'bit')).setPosition(x, y).setTint(color).setDepth(4000).setVisible(true), spare: true, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, max: life, spin: rand(-6, 6) });
    }
  }

  // 글자 그림을 새로 만드는 일은 휴대폰에서 무겁다. 다 쓴 글자를 모아 두었다가 다시 쓴다
  // 숫자는 미리 그려 둔 그림 한 장(digitFont)을 물들여 쓴다. 판을 시작하고 처음 나오는 숫자도 걸리지 않는다
  number(x, y, text, color) {
    if (/^[+-]?\d+$/.test(text) && digitFont(this)) {
      const o = (this.spareDigits.pop() || this.add.bitmapText(0, 0, 'digits', '').setOrigin(.5)).setText(digitText(text)).setTint(parseInt(color.slice(1), 16));
      o.setPosition(x += rand(-6, 6), y).setScale(1 / RES).setAlpha(1).setVisible(true).setDepth(this.topNumber());
      return void this.numbers.push({ o, x, y, age: 0, spare: this.spareDigits });
    }
    const same = this.spareNumbers.findIndex(o => o.text === text && o.style.color === color);
    let o = same < 0 ? this.spareNumbers.length > 20 && this.spareNumbers.shift() : this.spareNumbers.splice(same, 1)[0];
    if (!o) o = this.add.text(0, 0, text, { fontFamily: '"Dot Bold", sans-serif', fontSize: 36, color, stroke: '#150f1a', strokeThickness: 9 }).setOrigin(.5).setDepth(6000);
    else if (same < 0) {
      o.style.color = color;
      if (o.text === text) o.updateText(); else o.setText(text);
    }
    o.setPosition(x += rand(-6, 6), y).setScale(1 / RES).setAlpha(1).setVisible(true).setDepth(this.topNumber());
    this.numbers.push({ o, x, y, age: 0, spare: this.spareNumbers });
  }
  // 다시 쓰는 글자라도 새로 나온 숫자가 늘 위에 오게 한다
  topNumber() { this.numbered = ((this.numbered || 0) + 1) % 10000; return 6000 + this.numbered / 10001; }

  drawRains() {
    // 화살비: 떨어질 곳과 내려오는 화살
    for (const { x, y, r, left } of this.rains) if (left <= CONFIG.rain.delay) {
      const k = 1 - left / CONFIG.rain.delay;
      this.ground.fillStyle(0x6fd0a0, .16).fillCircle(x, y, r).lineStyle(DOT * 1.4, 0xa8f0cc, .7).strokeCircle(x, y, r);
      for (let i = 0; i < 12; i++) { const a = i * 2.4, d = r * Math.sqrt((i + .5) / 12), ax = x + Math.cos(a) * d, ay = y + Math.sin(a) * d - (1 - k) * 260; this.arc.fillStyle(0xb98a4e, 1).fillRect(ax, ay - 32, DOT, 26).fillStyle(0xffffff, 1).fillRect(ax - DOT, ay - 8, DOT * 3, DOT * 2).fillRect(ax, ay - 3, DOT, DOT).fillStyle(0x6fcf72, 1).fillRect(ax - DOT, ay - 34, DOT * 3, DOT * 2); }
    }
  }

  effects(dt) {
    const p = this.player, t = this.time_;
    // 캐릭터
    const art = HEROES[this.who], held = this.crewDo('held') || heldBy(this.who, CONFIG.promotions[this.job]?.look), tool = WEAPONS[held.weapon], bow = held.weapon === 'bow' || !!tool.bow, pose = poseOf(this), hop = (POSES[pose].lift ? DOT : 0) + this.liftNow();
    const turn = this.spin ? Math.floor(this.spin.age / .06) % 2 === 1 : false, flip = p.flip !== turn; // 회전 베기는 좌우로 돌며 휘두른다
    p.shadow.setPosition(p.x, p.y + 16);
    p.body.setTexture(`${p.look}-${pose}`).setPosition(p.x, p.y + 18 - hop).setFlipX(flip).setAngle(0).setDepth(p.y);
    // 무기: 손을 중심으로 돌린다. 위로 휘두를 때는 몸 뒤로 간다
    const gx = tool.grip[0] / tool.art[0].length, gy = tool.grip[1] / tool.art.length;
    const hold = (x, y, a, size) => p.sword.setPosition(x, y).setOrigin(gx, gy).setFlipX(false).setRotation(bow ? a : a + Math.PI / 2).setScale(size / RES).setDepth(p.y + (Math.sin(a) < -.4 ? -1 : 1));
    if (p.hurt > .38) p.body.setTintFill(0xff5560); else p.body.clearTint();
    if (p.fall) p.body.setAngle(-90 * p.fall);
    p.body.setAlpha(p.hurt && !this.result && Math.floor(p.hurt * 16) % 2 ? .55 : 1);

    // 무기와 공격 궤적
    this.arc.clear();
    const cut = this.swing?.k || 'slash', reach = this.reach(cut), half = this.slashHalf(cut); // 궤적은 fx.js가 그린다
    if (this.spin) {
      const k = clamp(this.spin.age / .24, 0, 1), R = this.reach('spin'), cy = p.y - 6, to = this.spin.from + TAU * (1 - (1 - k) ** 2);
      hold(p.x + Math.cos(to) * 16, cy + Math.sin(to) * 16, to, tool.swing * 1.15 * R / 125);
    } else if (this.swing) {
      const k = clamp(this.swing.age / .11, 0, 1), side = this.swing.side, ease = 1 - (1 - k) ** 3;
      const from = p.aim - half * side, to = from + half * 2 * side * ease;
      const cy = p.y - 6;
      hold(p.x + Math.cos(to) * 16, cy + Math.sin(to) * 16, to, tool.swing * reach / CONFIG[cut].reach);
    } else if (this.forge.blow) this.swingHammer(hold, tool); // 군터
    else if (this.jab) {
      const { angles, reach, age } = this.jab, k = clamp(age / .09, 0, 1), cy = p.y - 6;
      const far = 10 + k * reach * .22;
      hold(p.x + Math.cos(angles[0]) * far, cy + Math.sin(angles[0]) * far, angles[0], tool.swing);
    } else if (p.dash?.k === 'shade') { // 칼끝을 앞으로 내밀고 달린다
      const a = Math.atan2(p.dash.y, p.dash.x);
      hold(p.x + Math.cos(a) * 20, p.y - 6 + Math.sin(a) * 20, a, 1.2);
    } else if (p.cast && bow) hold(p.x + Math.cos(p.aim) * 22, p.y - 6 + Math.sin(p.aim) * 22, p.aim, 1);
    else { // 들고 있기. 지팡이는 마법을 쓸 때 위로 치켜든다
      const { hip, body } = art, [hx, hy] = held.hand, side = flip ? -1 : 1, { dip = 0, lean = 0 } = POSES[pose];
      p.sword.setOrigin(flip ? 1 - gx : gx, gy).setFlipX(flip).setRotation(0).setScale(1 / RES).setDepth(p.y + 1)
        .setPosition(p.x + (hx + lean) * DOT * side, p.y + 18 - hop - (body.length - hy - (hy < hip ? dip : 0) + (p.cast ? 3 : 0)) * DOT);
    }
    // 던진 고리칼은 돌아올 때까지 손에 없다. 칼날 무희는 왼손에도 든다
    const thrown = this.bolts.filter(b => b.k === 'chakram').length, rings = 1 + this.perk('rings');
    p.sword.setVisible(thrown < rings);
    p.off.setVisible(!!held.two && !thrown && !p.fall);
    if (held.two) {
      const side = flip ? -1 : 1, { dip = 0, lean = 0 } = POSES[pose], [hx, hy] = held.hand;
      p.off.setFlipY(held.two === 'reverse').setOrigin(flip ? gx : 1 - gx, held.two === 'reverse' ? 1 - gy - 1 / tool.art.length : gy).setFlipX(!flip).setDepth(p.y + 1).setPosition(p.x + (lean - hx) * DOT * side, p.y + 18 - hop - (art.body.length - hy - (hy < art.hip ? dip : 0)) * DOT);
    }
    // 쓰러질 때는 무기도 함께 눕는다
    if (p.fall) p.sword.setPosition(p.x + 26 * p.fall, p.y + 14).setRotation(Math.PI / 2 * p.fall);

    const spirits = this.spirits();
    while (this.pets.length < spirits.length) this.pets.push(this.add.image(0, 0, 'spirit').setScale(1 / RES));
    this.pets.forEach((o, i) => {
      const at = spirits[i];
      o.setVisible(!!at);
      if (at) o.setPosition(at.x, at.y - 10 + (Math.sin(t * 5 + i * 2) > 0 ? DOT : 0)).setFlipX(at.x < p.x).setDepth(at.y + 8);
    });
    this.drawMinions();
    this.shell.setVisible(this.ward > 0 || this.veil > 0 || this.aegis > 0).setScale((this.ward > 1 ? 1.22 : 1) / RES).setPosition(p.x, p.y - 12).setDepth(p.y + 2).setAlpha(.85 + Math.sin(t * 5) * .15);

    this.ground.clear(); this.floor.clear();
    this.drawFx(dt); // 스킬 효과 (fx.js)

    this.drawForks(); // 줄리, 닉, 엘레노어의 갈림길 (forks.js)
    this.drawSlicks(); // 모르텐의 웅덩이 (brews.js)
    // 바닥: 웅덩이, 위험한 원과 직선
    if (p.wet) for (const w of [0, .5]) { const k = (t * .9 + w) % 1; this.ground.lineStyle(DOT * 1.4, 0x8fdcee, 1 - k).strokeEllipse(p.x, p.y + 16, 34 + k * 40, 14 + k * 17); } // 물결
    for (const o of this.orbs) if (o.gems) { const k = (t * .8 + o.phase) % 1; this.ground.lineStyle(DOT * 1.4, 0xd9b8ff, 1 - k).strokeEllipse(o.x, o.y + 10, 24 + k * 34, 10 + k * 14); } // 보석은 빛이 퍼져 눈에 띈다
    for (const o of this.pools) if (o.left < Infinity) { // 늘 있는 웅덩이는 배경에 그려져 있다
      const alpha = Math.min(1, o.left * 2);
      const [deep, light, rim] = o.hole ? [0x0e2440, 0x2f6a9a, 0xeaf6ff] : o.blood ? [0x7a1020, 0xe0485a, 0xff7a86] : o.lava ? [0xb8321c, 0xffc24a, 0xff8a3a] : o.poison ? [0x8a2a6a, 0xff8ad0, 0xff7ac0] : [0x2f7fb0, 0x7fd0e8, 0x8fdcee];
      this.ground.fillStyle(deep, .5 * alpha).fillCircle(o.x, o.y, o.r).fillStyle(light, .18 * alpha).fillCircle(o.x - o.r * .25, o.y - o.r * .25, o.r * .45).lineStyle(DOT * 1.4, rim, .5 * alpha).strokeCircle(o.x, o.y, o.r);
    }
    for (const { x, y, r, k } of [...this.goblins.map(g => g.mark).filter(Boolean), ...this.dangers.filter(m => m.age >= 0)])
      // 안쪽 원이 바깥 원에 닿는 순간 터진다
      this.ground.fillStyle(0xd8344a, .22).fillCircle(x, y, r).fillStyle(0xff4a3a, .4).fillCircle(x, y, r * k).lineStyle(DOT * 2, 0xff8a70, .95).strokeCircle(x, y, r);
    for (const { cone } of this.goblins) if (cone) {
      const { r, k } = cone;
      this.ground.fillStyle(0xd8344a, .22).fillPoints(fan(cone, r), true).fillStyle(0xff4a3a, .4).fillPoints(fan(cone, r * k), true).lineStyle(DOT * 2, 0xff8a70, .95).strokePoints(fan(cone, r), true, true);
    }
    for (const { line, state } of this.goblins) if (line) {
      const { x, y, a, length, half, k } = line, at = (d, w) => ({ x: x + Math.cos(a) * d - Math.sin(a) * w, y: y + Math.sin(a) * d + Math.cos(a) * w });
      const strip = far => [at(0, half), at(far, half), at(far, -half), at(0, -half)];
      this.ground.fillStyle(0xd8344a, .22).fillPoints(strip(length), true).fillStyle(0xff4a3a, .4).fillPoints(strip(length * (state === 'rush' ? 1 : k)), true).lineStyle(DOT * 2, 0xff8a70, .95).strokePoints(strip(length), true);
    }

    this.drawTraps(dt); // 경쟁전의 함정과 골렘의 빛 (rival.js)
    this.drawOrcs(); // 북소리, 기절, 분노 (orcs.js)
    this.drawEve(); // 등불, 어둠, 신발 도둑 (eve.js)
    this.drawRealm(); // 눈, 한기, 서리뱀의 그림자, 붉은 달 (frost.js, blood.js)

    this.drawRains();

    // 몬스터
    for (const g of this.goblins) {
      const look = g.half ? 'kingHalf' : g.type, prey = g.prey?.hp > 0 ? g.prey : p, pose = beastPose(g, prey, t), up = g.z / 620;
      const hop = (BEASTS[look].slime ? SLIME_POSES[pose][2] || 0 : BEAST_POSES[pose]?.lift ? 1 : 0) * DOT;
      g.shadow.setPosition(g.x, g.y + g.r * .95).setScale(g.r / 16 * (1 - up * .6) / RES);
      const windup = g.state === 'down' ? Math.max(0, 1 - g.t / .6) : g.state === 'windup' ? (g.mark || g.cone)?.k || 0 : g.state === 'charge' ? 1 - g.t / (g.chargeTime || g.t || 1) : g.line && g.state === 'aim' ? g.line.k : g.state === 'split' ? 1 - g.t / CONFIG.king.splitTime : 0;
      const jitter = windup ? Math.sin(t * 70) * 3 * windup : 0;
      g.body.setTexture(`${look}-${pose}`).setPosition(g.x + jitter, g.y + g.r - hop - g.z).setFlipX(prey.x < g.x).setDepth(g.z > 1 ? 4500 : g.y);
      if (g.type in SEEN) { const a = SEEN[g.type](g, t); g.body.setAlpha(a); g.shadow.setAlpha(a); }
      const squash = (g.big ? .3 : 1) * g.flash / .12 * .25 + windup * .2 + (g.state === 'rest' && g.t > .1 ? .06 : 0);
      g.body.setScale((1 + squash) * (g.size || 1) / RES, (1 - squash) * (g.size || 1) / RES);
      if (g.flash) g.body.setTintFill(0xffffff);
      else if (windup && Math.sin(t * 30) > 0) g.body.setTint(0xff9a7a);
      else if (g.numbLeft) g.body.setTint(Math.sin(t * 40) > 0 ? 0xfff07a : 0x9fd0ff);
      else if (g.iced) g.body.setTint(0x7fd0ff);
      else if (g.halted > this.time_) g.body.setTint(0xffe08a);
      else if (g.venom || g.dust) g.body.setTint(0xc88aff);
      else if (g.wet) g.body.setTint(0x9fd0ff);
      else if (g.burn) g.body.setTint(0xffa070);
      else if (g.chillLeft) g.body.setTint(0xb4dcff);
      else g.body.clearTint();
      if (g.iced) this.drawIce(g, t);
      if (CONFIG[g.type].draw && g.state === 'aim') { // 화살이 날아올 방향
        const k = 1 - g.t / CONFIG[g.type].draw;
        this.arc.lineStyle(DOT * 1.4, 0xff8a70, .2 + k * .6).lineBetween(g.x + Math.cos(g.a) * 20, g.y - 8 + Math.sin(g.a) * 20, g.x + Math.cos(g.a) * (20 + 170 * k), g.y - 8 + Math.sin(g.a) * (20 + 170 * k));
      }
      if (ELITES.includes(g.type) || g.half || g.pair) { // 머리 위 체력
        const w = 60, y = g.y - (CONFIG[g.type].tall || 64);
        this.arc.fillStyle(0x150f1a, .9).fillRect(g.x - w / 2 - 2, y - 2, w + 4, 10).fillStyle(this.guarding(g) ? 0x9db4d8 : 0xf08a3c, 1).fillRect(g.x - w / 2, y, w * Math.max(0, g.hp) / g.maxHp, 6);
      }
      if (g.lick) { // 두꺼비의 혀
        const { x, y } = g.lickTo, k = Math.min(1, g.lick / .15), tx = g.x + (x - g.x) * k, ty = g.y + (y - g.y) * k;
        this.arc.lineStyle(DOT * 6, 0x8f2a40, 1).lineBetween(g.x, g.y, tx, ty).lineStyle(DOT * 3.6, 0xf07a8c, 1).lineBetween(g.x, g.y, tx, ty).fillStyle(0xf07a8c, 1).fillCircle(tx, ty, DOT * 5);
      }
      if (g.big) this.pointTo(g);
    }

    // 파편, 쓰러지는 고블린, 숫자
    this.bits = this.bits.filter(b => {
      b.life -= dt;
      if (b.life <= 0) { if (b.spare) this.spareBits.push(b.o.setVisible(false)); else b.o.destroy(); return false; }
      const k = b.life / b.max, slow = Math.exp(-5 * dt);
      b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= slow; b.vy *= slow;
      if (b.corpse) {
        if (k < .7) b.o.clearTint();
        b.o.setPosition(b.x, b.y + 8).setAngle((1 - k) * 110 * b.spin).setAlpha(Math.min(1, k * 2)).setScale(1 / RES, (.5 + k / 2) / RES);
      } else b.o.setPosition(b.x, b.y).setScale(Math.ceil(k * 4) / RES); // 파편은 한 픽셀씩 작아진다
      return true;
    });
    // 글씨의 왼쪽 위를 화면의 칸에 맞춰 획이 뭉개지지 않게 한다
    const cam = this.cameras.main, snap = (v, left, scroll, view) => { const from = scroll + (view - view / sharp) / 2 + left; return from + Math.round((v - from) * sharp) / sharp; };
    this.numbers = this.numbers.filter(n => {
      n.age += dt;
      if (n.age > .6) { n.spare.push(n.o.setVisible(false)); return false; }
      const size = (1 + Math.max(0, .12 - n.age) * 5) / RES;
      n.o.setScale(size).setAlpha(Math.min(1, (.6 - n.age) * 5));
      n.o.setPosition(snap(n.x, n.o.displayOriginX * size, cam.scrollX, cam.width), snap(n.y - 26 * (1 - (1 - n.age / .6) ** 3), 0, cam.scrollY, cam.height));
      return true;
    });
    this.shake = Math.max(0, this.shake - dt * 24);
  }

  // 화면 밖에 있는 큰 몬스터의 방향을 화면 가장자리에 표시한다
  pointTo(g) {
    const { view } = CONFIG, c = this.center, dx = g.x - c.x, dy = g.y - c.y;
    const hw = view.width / 2 - 26, hh = view.height / 2 - 26, k = Math.min(hw / Math.abs(dx || 1), hh / Math.abs(dy || 1));
    if (k > .94) return;
    const x = c.x + dx * k, y = c.y + dy * k, a = Math.atan2(dy, dx), at = (r, b) => ({ x: x + Math.cos(a + b) * r, y: y + Math.sin(a + b) * r });
    this.arc.fillStyle(0x150f1a, 1).fillPoints([at(20, 0), at(18, 2.4), at(18, -2.4)], true).fillStyle(0xff7a4a, 1).fillPoints([at(14, 0), at(12, 2.4), at(12, -2.4)], true);
  }

  follow() {
    const { arena, view } = CONFIG, p = this.lens || this.player; // 질풍 난무 동안에는 화면이 제자리에 머문다
    this.center = {
      x: clamp(p.x, view.width / 2 - WALL, arena.width + WALL - view.width / 2),
      y: clamp(p.y, view.height / 2 - WALL, arena.height + WALL - view.height / 2),
    };
    const s = calm.matches ? 0 : this.shake;
    this.cameras.main.centerOn(this.center.x + rand(-s, s), this.center.y + rand(-s, s));
    this.over.show(this.center, view); this.under.show(this.center, view); this.puddles.show(this.center, view);
  }
}

Object.assign(Arena.prototype, SUMMONS, FOES, FX, BREWS, SHADES, HEROES3, GUNTER, GRAVES, MARTA, DALLAE, CREW_KIT, FORKED, FORKED2, FORKED3, RIVAL, ORC_FOES, REALM, FROST_FOES, BLOOD_FOES, EVE, DUO);
Object.defineProperties(Arena.prototype, Object.getOwnPropertyDescriptors(ULTS)); // get이 있어 그대로 옮긴다

const ACT = Object.fromEntries(['hob', 'lord', 'archer', 'wizard', 'goblinKing', 'spike', 'king', 'undead', 'ghost', 'ghoul', 'knight', 'toad', 'abyss', 'keeper', 'banshee', 'echo', 'boneKing', 'berserk', 'drummer', 'boar', 'twinShield', 'twinAxe', 'chief', 'flake', 'giant', 'hexer', 'yeti', 'serpent', 'queen', 'bat', 'maid', 'vknight', 'gargoyle', 'greatBat', 'bishop', 'vcount', 'nightling', 'goblinFire', 'masker', 'dokkaebi', 'totem', 'gloomling', 'exorcist', 'starling', 'moonGuard', 'moonStag', 'moonSpider', 'sunPriest', 'moonPriest', 'turret', 'golemR', 'golemBomb', 'golemBlink', ...RULE.elites.types, ...RULE.bosses.types].map(k => [k, Arena.prototype[k + 'Act']]));
const ELITE_NAME = { hob: '홉고블린이', spike: '가시 슬라임이', ghoul: '구울이', knight: '해골 기사가', berserk: '오크 광전사가', drummer: '오크 북잡이가', giant: '서리 거인이', hexer: '얼음 주술사가', vknight: '흡혈 기사가', gargoyle: '가고일이', dokkaebi: '외다리 도깨비가', totem: '장승이', moonGuard: '달그림자 파수꾼이' };
// 흐려지는 몬스터의 진하기
const SEEN = { ...FROST_SEEN, ...BLOOD_SEEN, ...EVE_SEEN, ghost: g => g.faint ? .32 : .9, echo: (g, t) => .5 + Math.sin(t * 6) * .12, abyss: g => g.state === 'under' ? 0 : g.state === 'sink' ? g.t / .5 : 1, banshee: g => g.state === 'gone' ? 0 : 1, gDriller: g => g.state === 'under' ? 0 : g.state === 'sink' ? g.t / .5 : 1 };
// 이름 뒤에 받침에 맞는 이/가를 붙인다
const withSubject = name => name + ((name.charCodeAt(name.length - 1) - 0xac00) % 28 ? '이' : '가');
const withObject = name => name + ((name.charCodeAt(name.length - 1) - 0xac00) % 28 ? '을' : '를');

/* ---------- 화면 글자, 시작과 일시정지 ---------- */
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let scene = null;

// 화면 글자와 막대는 바뀐 때에만 고친다. 매 프레임 고치면 브라우저가 화면 배치를 다시 셈한다
const put = (el, text) => { text = String(text); if (el.said !== text) el.textContent = el.said = text; };
const fit = (el, side, k) => { const v = `scale${side}(${Math.round(k * 200) / 200})`; if (el.fits !== v) el.style.transform = el.fits = v; }; // 너비나 높이를 바꾸는 것보다 훨씬 가볍다

function hud(s) {
  if (s.running && !s.result) music(s.boss ? 'boss' : s.where);
  const p = s.player, k = p.hp / p.maxHp;
  put($('time'), clock(s.rival ? s.stay : s.time_));
  $('time').classList.toggle('stop', !!s.rival && !!s.boss); // 보스가 있는 동안 멈춘 시간
  put($('hp'), `${p.hp} / ${p.maxHp}` + (s.veil ? ` +${s.veil}` : ''));
  $('hp-bar').classList.toggle('ward', s.ward > 0 || s.veil > 0);
  fit($('hp-fill'), 'X', k);
  const alarm = k > .35 ? 0 : Math.round((1 - k * 1.6) * 20) / 20;
  if ($('danger').alarm !== alarm) $('danger').style.opacity = $('danger').alarm = alarm;
  put($('coins'), s.rival ? s.points : s.purse.coins);
  put($('level'), s.level);
  jobHud(s);
  put($('notice'), s.notice?.text || '');
  $('notice').hidden = !s.notice || s.time_ > s.notice.until;
  $('boss').hidden = !s.boss;
  $('app').classList.toggle('fight', !!s.boss);
  if (s.boss) fit($('boss-fill'), 'X', s.bossLeft());
  deck(s);
  fit($('xp-fill'), 'X', Math.min(1, s.xp / s.need()));
}
// 아래쪽 스킬 칸. 배운 스킬만 배운 순서대로 나타난다
let shown = [];
function deck(s) {
  const have = s.char.skills.filter(k => s.stats[k]), next = [...shown.filter(k => have.includes(k)), ...have.filter(k => !shown.includes(k))];
  if (next.join() !== shown.join()) {
    $('skills').innerHTML = next.map(k => `<div id="skill-${k}" title="${CARDS[k].name}"><i></i><svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${iconOf(k)}</svg><b></b></div>`).join('');
    if (shown.length) for (const k of next) if (!shown.includes(k)) $('skill-' + k).className = 'new';
    shown = next;
  }
  for (const k of shown) {
    const [wait, , level] = $('skill-' + k).children;
    put(level, s.stats[k]);
    fit(wait, 'Y', CONFIG[k].interval ? clamp(s.wait[k] / s.cooldown(k), 0, 1) : 0);
  }
}
// 고른 캐릭터에 맞춰 전직 칸을 채운다
function setupHud(s) {
  if (!s.rival) $('boss-name').textContent = CONFIG[s.land.boss].name;
  $('purse').querySelector('svg').innerHTML = iconOf(s.rival ? 'point' : 'coin');
  $('purse').setAttribute('aria-label', `이번 판에 얻은 ${s.rival ? '포인트' : '코인'}`);
  for (const i of [0, 1]) {
    const j = s.char.promotions[i];
    $('job-' + i).hidden = !j;
    if (!j) continue;
    const goals = Object.keys(CONFIG.promotions[j].goals);
    $(`job-${i}-name`).textContent = CARDS[j].name;
    $(`job-${i}-goal`).textContent = goals.length > 1 ? goals.map(k => k === 'level' ? '레벨' : CARDS[k]?.name || GOAL[k]).join(', ') : GOAL[goals[0]] || CARDS[goals[0]].name + ' 레벨';
  }
}
// 전직 전에는 조건의 진행도, 전직한 뒤 몇 초 동안은 효과
let jobSeen = null, jobSince = 0;
function jobHud(s) {
  if (jobSeen !== s.job) { jobSeen = s.job; jobSince = s.time_; }
  $('jobs').hidden = !!s.job && s.time_ - jobSince > 7; // 일시정지에서 다시 볼 수 있다
  put($('job-now'), s.job ? CARDS[s.job].name : '전직');
  put($('job-effect'), s.job ? CARDS[s.job].text(s) : '');
  $('job-effect').hidden = !s.job;
  const again = s.canRewind(), act = again ? 'rewind' : s.active();
  if ($('active').dataset.act !== act) { $('active').dataset.act = act; $('active-icon').innerHTML = iconOf(act); }
  const glow = [act, again || s.dashSkillReady() ? 'special' : s.dashFull() ? 'full' : ''].join(' ').trim();
  if ($('active').className !== glow) $('active').className = glow;
  const shade = s.active() === 'shade';
  put($('active-name'), s.active() === 'charge' ? '방패 돌진' : again ? '되감기' : s.barefoot() ? '맨발' : '대시');
  fit($('active-wait'), 'Y', s.barefoot() ? 1 : again || (shade && s.steps) ? 0 : s.activeIn / s.activeWait());
  $('steps').hidden = !shade;
  if (shade) [...$('steps').children].forEach((b, i) => b.classList.toggle('on', i < s.steps));
  const can = s.canUlt(), ready = can && s.gauge >= 100;
  if ($('ult').hidden === can) { $('ult').hidden = !can; if (can) { $('ult-icon').innerHTML = iconOf(s.job); $('ult').setAttribute('aria-label', `궁극기 ${CONFIG.ultimates[s.job].name}`); } }
  if (can) {
    $('ult').classList.toggle('ready', ready);
    $('ult').classList.toggle('on', !!s.ult);
    fit($('ult-wait'), 'Y', s.ult ? clamp(1 - s.ult.left / s.ult.c.time, 0, 1) : 1 - s.gauge / 100);
    put($('ult-name'), touch ? '궁극기' : 'E');
  }
  s.char.promotions.forEach((j, i) => {
    if (s.job) { $('job-' + i).hidden = true; return; } // 전직한 뒤에는 조건을 셀 필요가 없다
    const rows = Object.entries(CONFIG.promotions[j].goals).map(([goal, need]) => [Math.min(need, s.progress(goal)), need]), { minLevel } = CONFIG.promotions;
    $('job-' + i).hidden = !!s.job;
    put($(`job-${i}-count`), !s.jobReady(j) ? rows.map(([have, need]) => rows.length > 1 ? `${have}/${need}` : `${have} / ${need}`).join(', ') : s.level + 1 < minLevel ? `레벨 ${minLevel}에 전직` : '다음 레벨에 전직');
    fit($(`job-${i}-fill`), 'X', rows.reduce((sum, [have, need]) => sum + have / need, 0) / rows.length);
  });
}
function setRunning(on) {
  if (!scene || (!on && (scene.result || scene.choices))) return;
  hush(!on);
  scene.running = on;
  for (const id of ['restart', 'to-title']) delete $(id).dataset.asked;
  held.clear(); release();
  $('menu').hidden = on;
  if (!on) bank(scene);
  $('to-title').textContent = '메뉴로';
  if (on) return document.activeElement?.blur();
  $('to-pick').hidden = true; // 게임 중에는 캐릭터와 직업을 바꿀 수 없다
  menu('일시정지', `${scene.land.name} (${scene.rival ? '경쟁전' : scene.hard.name}), ${scene.char.name}, ${CONFIG.jobs[scene.work].name}`, '계속하기');
  $('restart').textContent = '처음부터 다시';
  $('restart').hidden = false;
  $('build').innerHTML = build(scene);
  $('build').hidden = false;
}
function menu(title, text, button) {
  $('menu-title').textContent = title;
  $('menu-text').textContent = text;
  $('start').textContent = button;
  $('score').hidden = $('loot').hidden = $('gain').hidden = $('restart').hidden = $('build').hidden = $('event-got').hidden = true;
}
// 승패가 정해진 순간 한 번만 저장한다: 기록, 재화, 영혼석, 다음 맵. 결과 화면이 뜨기 전에 닫혀도 잃지 않는다
function settleRun(s) {
  if (s.rival) return settleRival(s);
  const win = s.result === 'win', at = PLACES.indexOf(s.place), { event } = s.land;
  for (const o of s.orbs) if (win && o.gems && !o.paid) { s.purse.gems += o.gems; o.paid = true; } // 이기면 땅에 남은 보석도 모두 받는다
  useLuck(s); // 행운의 부적 (special.js)
  bank(s);
  if (event) settleEvent(s); // 이벤트 맵은 맵 기록과 따로 센다 (event.js)
  s.soul = paySouls(s);
  saveRecord(s);
  if (event) return;
  if (win) { unlock(PLACES[at + 1]); cleared[s.place] = Math.max(cleared[s.place] ?? 0, MODES.indexOf(s.mode)); save('cleared', JSON.stringify(cleared)); }
}
function showResult(s) {
  if (s.rival) { s.running = false; onward = null; return rivalResult(s); }
  const win = s.result === 'win', { soul, purse: { coins, gems } } = s, boss = CONFIG[s.land.boss].name, at = PLACES.indexOf(s.place);
  s.running = false;
  onward = win && !s.land.event ? PLACES[at + 1] : null;
  menu(win ? '승리' : '패배', win ? `${withObject(boss)} 쓰러뜨렸습니다.` + (onward ? ` ${CONFIG.places[onward].name}에 갈 수 있습니다.` : ' 모든 맵을 깼습니다.')
    : s.boss ? `${boss}의 체력이 ${Math.max(1, Math.ceil(s.bossRest() * 100))}% 남았습니다.`
    : `${withSubject(boss)} 나타나기 ${clock(CONFIG.bossAt - Math.floor(s.time_))} 전이었습니다.`, onward ? '다음 맵으로' : '다시 시작');
  if (onward) { $('restart').textContent = '이 맵 다시 하기'; $('restart').hidden = false; }
  $('to-pick').textContent = '맵 고르기'; $('to-pick').hidden = false;
  if (s.land.event) eventResult(s);
  $('score-time').textContent = clock(s.time_);
  $('score-kills').textContent = s.kills;
  $('score-level').textContent = s.level;
  $('loot-coins').textContent = `+${coins}`;
  $('loot-gems').textContent = `+${gems}`;
  $('loot-souls').textContent = `+${soul.souls}`;
  $('loot-soul').hidden = !soul.souls;
  $('loot-all').textContent = testing ? '관리자 모드라서 원래 기록에는 더하지 않습니다' : `지금 가진 코인 ${comma(wallet.coins)}, 보석 ${comma(wallet.gems)}${soul.text}${s.lucky ? `. 행운의 부적으로 코인 ${comma(s.lucky)}개를 더 받았습니다` : ''}`;
  $('loot').hidden = false;
  $('build').innerHTML = build(s);
  $('build').hidden = false;
  $('score').hidden = false;
  $('menu').hidden = false;
}
function begin(fresh) {
  if (!scene) return;
  tune();
  if (fresh) { scene.reset(); startRun(scene); }
  setRunning(true);
}
/* ---------- 레벨업 카드 ---------- */
const num = v => String(Math.round(v * 100) / 100);
const percent = v => Math.round(v * 100) + '%';
const TYPE = { physical: '물리', magic: '마법' }, ELEMENT = { none: '일반', fire: '불', electric: '전기', wind: '바람', dark: '어둠', ice: '얼음', poison: '독', water: '물' };
// 스탯 카드는 now(지금 값)와 step(add 1이 바꾸는 양), 스킬 카드는 배울 때의 설명을 가진다
const GOAL = { ...CREW_GOALS, sweeps: '한 번에 2마리 처치', streak: '안 맞고 연속 처치', level: '레벨 달성', hurt: '피해 받기', cast: '속성 스킬로 처치', blend: '두 스킬 레벨 합', brink: '체력 절반 아래에서 처치', drained: '처치로 회복', dolls: '인형으로 처치', needles: '기본 공격으로 처치', backs: '돌아오는 고리칼로 처치', spreads: '독 옮기기', cuts: '대시로 처치', tolls: '종소리로 처치', blooms: '식인꽃으로 처치', waves: '해일로 처치', pillars: '불기둥으로 처치', recalls: '불러들인 칼로 처치', caskets: '관으로 처치', swaps: '탈 바꾸기', cuts2: '백정탈로 처치' };
const CARDS = { ...CREW_CARDS,
  strength: { name: '힘', text: () => '물리 피해가 늘어납니다', now: s => s.stats.strength, show: num },
  magic: { name: '마력', text: () => '마법 피해가 늘어납니다', now: s => s.stats.magic, show: num },
  health: { name: '체력', text: () => '최대 체력이 늘고 그만큼 회복합니다', now: s => s.stats.health, show: num },
  defense: { name: '방어', text: () => '받는 피해가 줄어듭니다', now: s => s.stats.defense, show: num },
  speed: { name: '이동 속도', text: () => '더 빨리 움직입니다', now: s => s.stats.speed, show: num },
  haste: { name: '공격 속도', text: () => '모든 스킬의 쿨타임이 줄어듭니다', now: s => 1 + s.stats.haste, show: percent },
  range: { name: '공격 범위', text: () => '모든 스킬이 더 멀리, 더 넓게 닿습니다', now: s => 1 + s.stats.range, show: percent },
  slash: { name: '베기', skill: true, text: () => '앞의 몬스터를 벱니다' },
  reap: { name: '어둠 베기', skill: true, text: () => '체력을 조금 써서 앞을 넓게 벱니다' },
  nova: { name: '그림자 폭발', skill: true, text: () => `체력을 ${percent(CONFIG.nova.cost)} 써서 주위를 크게 터뜨립니다. 체력이 ${percent(CONFIG.nova.spare)} 아래면 쓰지 않습니다` },
  needle: { name: '저주 바늘', skill: true, text: () => '약한 바늘이 몬스터를 꿰뚫고 날아갑니다' },
  chakram: { name: '얼음 고리칼', skill: true, text: () => '날아갔다가 돌아오며 두 번 때립니다' },
  frost: { name: '서리 고리', skill: true, text: () => `주위의 몬스터를 ${CONFIG.frost.time}초 동안 ${percent(CONFIG.frost.slow)} 느리게 합니다` },
  flask: { name: '독병', skill: true, text: () => `몬스터가 모인 곳에 던져 ${CONFIG.flask.time}초 동안 독 웅덩이를 남깁니다` },
  contagion: { name: '전염', skill: true, text: () => `중독된 몬스터가 쓰러지면 가까운 몬스터 ${CONFIG.contagion.targets}마리에게 독이 옮습니다` },
  plague: { job: true, text: () => `마법 피해 +${percent(CONFIG.promotions.plague.bonus)}, 독이 ${percent(CONFIG.promotions.plague.farther)} 더 멀리, ${CONFIG.promotions.plague.more}마리에게 더 옮고 중독이 ${CONFIG.promotions.plague.linger}초 더 이어짐` },
  alchemist: { job: true, text: () => `마법 피해 +${percent(CONFIG.promotions.alchemist.bonus)}, 독병과 함께 불, 얼음, 회복 병을 차례로 하나씩 더 던짐` },
  dagger: { name: '단검', skill: true, text: () => '단검을 연달아 던져 모두 꿰뚫습니다. 피해는 약합니다' },
  brand: { name: '표식', skill: true, text: () => `단검에 맞은 몬스터에게 표식이 ${CONFIG.brand.most}개까지 쌓입니다. 대시로 베면 터지며, 하나마다 대시 피해가 ${percent(CONFIG.brand.each)} 늘어납니다` },
  shadowlord: { job: true, text: () => `물리 피해 +${percent(CONFIG.promotions.shadowlord.bonus)}, 대시한 자리에 분신이 ${CONFIG.promotions.shadowlord.linger}초 동안 남아 단검을 던짐` },
  phantom: { job: true, text: () => `물리 피해 +${percent(CONFIG.promotions.phantom.bonus)}, 표식 ${CONFIG.brand.most}개를 터뜨리면 대시가 하나 바로 돌아옴 (${num(CONFIG.promotions.phantom.renew)}초마다)` },
  hands: { name: '시곗바늘', skill: true, text: () => '긴 바늘과 짧은 바늘이 몸 둘레를 돌며 벱니다. 짧은 바늘은 느리지만 더 아픕니다' },
  bell: { name: '종소리', skill: true, text: () => '두 바늘이 겹칠 때마다 시계 안의 몬스터가 모두 다칩니다' },
  rewind: { name: '되감기', skill: true, text: () => `대시한 뒤 바로 대시를 한 번 더 누르면 ${CONFIG.rewind.back}초 전의 자리로 돌아가고, 그동안 잃은 체력의 ${percent(CONFIG.rewind.heal)}를 되찾습니다. 돌아온 자리에서 종이 크게 울려 시계 안의 몬스터를 모두 원 밖으로 밀어내고, 그 순간에는 피해를 받지 않습니다. ${CONFIG.rewind.interval}초마다 쓸 수 있습니다` },
  tollkeeper: { job: true, text: () => `물리 피해 +${percent(CONFIG.promotions.tollkeeper.bonus)}, 종소리에 맞은 몬스터가 밀려난 뒤 ${num(CONFIG.promotions.tollkeeper.hush)}초 동안 멈춤. 엘리트와 보스는 멈추지 않고 느려짐` },
  mainspring: { job: true, text: () => `물리 피해 +${percent(CONFIG.promotions.mainspring.bonus)}, 처치할수록 바늘이 빨라지다가 시계 안이 크게 터지고, 처음보다 느린 속도로 다시 시작함. 느린 동안에는 바늘이 굵고 더 아픔` },
  seed: { name: '씨앗 쏘기', skill: true, text: () => '씨앗에 맞아 쓰러진 몬스터의 자리에 식인꽃이 핍니다' },
  flower: { name: '식인꽃', skill: true, text: () => `가까운 몬스터를 물고, 먹을수록 자랍니다. ${CONFIG.flower.most}송이까지 피고 ${CONFIG.flower.time}초 뒤에 집니다` },
  prune: { name: '가지치기', skill: true, text: () => '대시로 스친 꽃이 자라고 시간을 새로 얻습니다' },
  thornqueen: { job: true, text: () => `마법 피해 +${percent(CONFIG.promotions.thornqueen.bonus)}, 가까운 꽃끼리 가시덩굴로 이어져 닿은 몬스터를 찌르고 ${percent(CONFIG.vine.slow)} 느리게 함` },
  pollinator: { job: true, text: () => `마법 피해 +${percent(CONFIG.promotions.pollinator.bonus)}, 꽃에 물리면 꽃가루 독이 쌓이고 ${CONFIG.pollen.most}개가 되면 터져 주위로 퍼짐. 독으로 쓰러진 자리에 꽃이 핌` },
  stream: { name: '물줄기', skill: true, text: () => `약한 물줄기로 꿰뚫고 조금 밀어냅니다. 맞은 몬스터는 ${CONFIG.stream.wets}번까지 젖습니다` },
  tide: { name: '해일', skill: true, text: () => `대시할 때마다 그쪽으로 해일이 나갑니다. 젖은 만큼 피해가 ${percent(CONFIG.tide.soak)}씩 늘어납니다` },
  ebb: { name: '썰물', skill: true, text: () => `대시가 ${percent(CONFIG.skills.ebb[0].swift)} 빨리 차고, 해일이 지나간 곳의 경험치와 보석이 끌려옵니다` },
  tidequeen: { job: true, text: () => `마법 피해 +${percent(CONFIG.promotions.tidequeen.bonus)}, 해일이 끝까지 간 뒤 ${percent(CONFIG.promotions.tidequeen.back)}의 피해로 돌아옴` },
  abyssal: { job: true, text: () => `마법 피해 +${percent(CONFIG.promotions.abyssal.bonus)}, 몬스터가 두 배로 빨리 젖고, 흠뻑 젖은 몬스터를 심해의 촉수가 붙잡아 주위와 함께 조임. 엘리트와 보스는 느려짐` },
  hammer: { name: '망치 내리치기', skill: true, text: () => `앞의 땅을 내리쳐 모두 다치게 합니다. 칠 때마다 망치가 달아올라 피해가 ${percent(CONFIG.hammer.hot)}씩, ${CONFIG.hammer.heats}번까지 늘어납니다` },
  pillar: { name: '불기둥', skill: true, text: () => '망치가 끝까지 달아오르면 다음 한 방에 불기둥이 솟아 크게 다치고 불탑니다. 그 뒤 망치가 식습니다' },
  slag: { name: '쇳물 튀기기', skill: true, text: () => `망치로 칠 때마다 쇳물이 튀어 ${num(CONFIG.slag.time)}초 동안 끓는 웅덩이가 남습니다. 망치가 뜨거울수록 더 많이 튑니다` },
  furnace: { job: true, text: () => `물리 피해 +${percent(CONFIG.promotions.furnace.bonus)}, 끝까지 달아오른 망치가 식지 않고, ${CONFIG.promotions.furnace.each}번 칠 때마다 불기둥이 솟음` },
  anvilmaster: { job: true, text: () => `물리 피해 +${percent(CONFIG.promotions.anvilmaster.bonus)}, 대시가 끝난 자리에 모루가 서고(${CONFIG.anvil.most}개까지) 그 가까이에서 망치를 치면 모루에서 충격파가 퍼짐` },
  blade: { name: '칼 던지기', skill: true, text: () => `가까운 몬스터에게 칼을 던집니다. 칼은 땅에 박혀 ${CONFIG.blade.most}자루까지 남습니다` },
  recall: { name: '불러들이기', skill: true, text: () => '대시하면 박힌 칼이 모두 돌아오며 길에 있는 몬스터를 벱니다. 멀리 있던 칼일수록 셉니다' },
  hum: { name: '칼의 울림', skill: true, text: () => `박힌 칼이 ${num(CONFIG.hum.interval)}초마다 둘레를 약하게 벱니다` },
  swordlord: { job: true, text: () => { const c = CONFIG.promotions.swordlord; return `칼을 한 자루 더 던지고 ${CONFIG.blade.most + c.more}자루까지 남음. 돌아온 칼이 ${num(c.ring)}초 동안 몸 둘레를 돎. 칼 한 자루의 피해는 ${percent(-c.bonus)} 줄어듦`; } },
  greatblade: { job: true, text: () => `물리 피해 +${percent(CONFIG.promotions.greatblade.bonus)}, 돌아온 칼이 거대한 칼로 합쳐져 앞을 내리침. 칼이 많을수록 크고 셈` },
  coffin: { name: '끌려오는 관', skill: true, text: () => `사슬에 묶인 관이 닿는 몬스터를 다치게 합니다. 빠를수록 셉니다. 멈춰 있어도 ${num(CONFIG.coffin.interval)}초마다 스스로 휘두릅니다` },
  snatch: { name: '잡아채기', skill: true, text: () => '대시하면 관이 크게 반 바퀴 돌며 따라옵니다' },
  bury: { name: '입관', skill: true, text: () => `관으로 쓰러뜨린 몬스터가 담깁니다. ${CONFIG.bury.need}마리가 차면 뚜껑이 열리며 터집니다. 보스에게 준 피해로도 찹니다` },
  gravelady: { job: true, text: () => `물리 피해 +${percent(CONFIG.promotions.gravelady.bonus)}, 사슬이 ${percent(CONFIG.promotions.gravelady.longer)} 길어지고 관이 두 개가 됨` },
  lastrite: { job: true, text: () => `물리 피해 +${percent(CONFIG.promotions.lastrite.bonus)}, 담을수록 관이 ${percent(CONFIG.promotions.lastrite.swell)}까지 커지고 폭발이 ${percent(CONFIG.promotions.lastrite.wider)} 넓어짐` },
  mask: { name: '탈 공격', skill: true, text: () => '백정탈은 앞을 크게 베고, 각시탈은 부채 바람으로 밀어내고, 양반탈은 호통으로 주위를 잠깐 묶습니다' },
  swap: { name: '탈 바꾸기', skill: true, text: () => `${CONFIG.swap.need}마리를 쓰러뜨리거나 ${CONFIG.swap.time}초가 지나면 다음 탈로 바뀝니다` },
  overlay: { name: '덧쓰기', skill: true, text: () => '탈이 바뀔 때 앞 탈의 공격이 더 크게 한 번 나갑니다' },
  jester: { job: true, text: () => `물리 피해 +${percent(CONFIG.promotions.jester.bonus)}, 탈을 세 번 바꿀 때마다 ${CONFIG.promotions.jester.frenzy}초 동안 세 공격을 한꺼번에 함` },
  oni: { job: true, text: () => `도깨비 탈 하나로 굳어짐. 베기가 ${percent(CONFIG.promotions.oni.broad)} 넓어지고 약한 바람과 호통이 함께 나감. 한 번의 피해는 ${percent(-CONFIG.promotions.oni.bonus)} 줄어듦` },
  doll: { name: '소환', skill: true, text: () => '인형이 대신 싸웁니다' },
  raise: { name: '부활', skill: true, text: () => `쓰러진 몬스터가 ${percent(CONFIG.raise.chance)} 확률로 되살아나 대신 싸웁니다` },
  spin: { name: '회전 베기', skill: true, text: () => '주위의 몬스터를 모두 벱니다' },
  bolt: { name: '마력탄', skill: true, text: () => '가까운 몬스터에게 날아갑니다' },
  flame: { name: '화염 인챈트', skill: true, text: () => `공격에 닿은 몬스터마다 ${percent(CONFIG.flame.chance)} 확률로 ${CONFIG.flame.time}초 동안 불탑니다` },
  shock: { name: '전기 인챈트', skill: true, text: () => `공격에 닿은 몬스터마다 ${percent(CONFIG.shock.chance)} 확률로 번개가 치고 잠깐 감전됩니다` },
  electric: { name: '일렉트릭', skill: true, text: () => `번개가 가까운 몬스터 ${CONFIG.electric.targets}마리를 잇습니다` },
  fireball: { name: '파이어볼', skill: true, text: () => '날아가 터지며 주위를 모두 태웁니다' },
  lance: { name: '찌르기', skill: true, text: () => '앞으로 길게 찔러 모두 꿰뚫습니다' },
  ward: { name: '실드', skill: true, text: () => '공격을 한 번 막는 실드가 생깁니다' },
  orbs: { name: '원소탄', skill: true, text: () => '약한 원소탄을 여러 발 쏩니다' },
  shot: { name: '활쏘기', skill: true, text: () => '가까운 몬스터에게 화살을 쏩니다' },
  power: { name: '강화 화살', skill: true, text: () => '모두 꿰뚫는 큰 화살을 쏩니다' },
  spirit: { name: '정령', skill: true, text: () => '바람의 정령이 곁을 돌며 몬스터를 따라가는 바람을 쏩니다' },
  rain: { name: '화살비', skill: true, text: () => '몬스터가 모인 곳에 화살이 쏟아집니다' },
  reaper: { job: true, text: () => `물리 피해 +${percent(CONFIG.promotions.reaper.bonus)}, 방어 +${CONFIG.promotions.reaper.defense}, 체력이 ${percent(CONFIG.promotions.reaper.finish)} 아래인 몬스터를 바로 처치. 엘리트와 보스에게는 대신 피해 +${percent(CONFIG.promotions.reaper.finishBig)}` },
  puppeteer: { job: true, text: () => `마법 피해 +${percent(CONFIG.promotions.puppeteer.bonus)}, 몬스터를 끌어모아 막는 방패 인형과 멀리서 쏘는 마녀 인형이 나옴` },
  necromancer: { job: true, text: () => `마법 피해 +${percent(CONFIG.promotions.necromancer.bonus)}, 인형 대신 쓰러진 몬스터가 되살아나 싸움. 보스전에서는 해골이 일어남` },
  cryo: { job: true, text: () => `물리 피해 +${percent(CONFIG.promotions.cryo.bonus)}, 고리칼에 ${CONFIG.promotions.cryo.freeze}번 맞은 몬스터가 ${CONFIG.promotions.cryo.ice}초 동안 얼고, 언 몬스터는 피해를 ${percent(CONFIG.promotions.cryo.shatter)} 더 받음. 엘리트와 보스는 얼지 않고 느려짐` },
  dancer: { job: true, text: () => `고리칼을 두 개 던짐. 하나하나의 피해는 ${percent(CONFIG.promotions.dancer.thin)} 줄어듦. 공격 속도 +${percent(CONFIG.promotions.dancer.haste)}, 이동 속도 +${percent(CONFIG.promotions.dancer.speed)}` },
  nightlord: { job: true, text: () => '준 피해의 일부를 회복하고, 넘치는 회복은 보호막이 됨' },
  gale: { job: true, text: () => `물리 피해 +${percent(CONFIG.promotions.gale.bonus)}, 공격 속도 +${percent(CONFIG.promotions.gale.haste)}, 이동 속도 +${percent(CONFIG.promotions.gale.speed)}` },
  volt: { job: true, text: () => `인챈트 확률 +${percent(CONFIG.promotions.volt.chance)}, 번개가 ${CONFIG.promotions.volt.jumps}마리 더 이음, 베기마다 전격파를 날리고 대시로 스친 몬스터에게 번개가 침` },
  spiritist: { job: true, text: () => `활을 내려놓고 정령으로만 공격. 정령 +${CONFIG.promotions.spiritist.spirits}마리, 정령 피해 +${percent(CONFIG.promotions.spiritist.boost.spirit)}` },
  marksman: { job: true, text: () => `물리 피해 +${percent(CONFIG.promotions.marksman.bonus)}, 활쏘기 화살 +${CONFIG.promotions.marksman.shots}발` },
  swordsman: { job: true, text: () => `물리 피해 +${percent(CONFIG.promotions.swordsman.bonus)}, 공격 범위 +${percent(CONFIG.promotions.swordsman.reach)}` },
  hunter: { job: true, text: () => `물리 피해 +${percent(CONFIG.promotions.hunter.bonus)}, 이동 속도 +${percent(CONFIG.promotions.hunter.speed)}, 공격 속도 +${percent(CONFIG.promotions.hunter.haste)}` },
  paladin: { job: true, text: () => `물리 피해 +${percent(CONFIG.promotions.paladin.bonus)}, 1초마다 체력 ${num(CONFIG.promotions.paladin.heal * 100)}% 회복, 받는 피해 -${percent(CONFIG.promotions.paladin.sturdy)}. 대시하면 체력 ${percent(CONFIG.promotions.paladin.dashHeal)} 회복, 끝난 뒤 ${num(CONFIG.promotions.paladin.aegis)}초 동안 받는 피해 -${percent(CONFIG.promotions.paladin.aegisCut)}` },
  guardian: { job: true, text: () => `방어 +${CONFIG.promotions.guardian.defense}, 받는 피해 -${percent(CONFIG.promotions.guardian.sturdy)}, 대시가 방패 돌진으로 바뀌고 돌진하는 동안 피해를 받지 않음` },
  pyro: { job: true, text: () => `마법 피해 +${percent(CONFIG.promotions.pyro.bonus)}, 파이어볼에 맞으면 ${CONFIG.promotions.pyro.burn}초 동안 불탐` },
  storm: { job: true, text: () => `마법 피해 +${percent(CONFIG.promotions.storm.bonus)}, 번개가 ${CONFIG.promotions.storm.jumps}마리 더 잇고 감전 시간이 늘어남` },
  elementalist: { job: true, text: s => s.job ? `마법 피해 +${percent(CONFIG.promotions.elementalist.bonus)}, 약한 원소탄을 여러 발 쏨` : '마력탄과 속성 마법이 합쳐져 약한 원소탄을 여러 발 쏨' },
};
for (const k in CARDS) if (CARDS[k].job) CARDS[k].name = CONFIG.promotions[k].name;
// 5레벨 갈림길의 카드. 이름은 slash-0, slash-1처럼 붙는다
const forkKeys = k => CONFIG.forks[k].map((_, i) => `${k}-${i}`);
for (const k in CONFIG.forks) forkKeys(k).forEach((key, i) => { CARDS[key] = { name: CONFIG.forks[k][i].name, fork: k, path: i, text: () => CONFIG.forks[k][i].text }; });
const STATS = Object.keys(CARDS).filter(k => CARDS[k].now);
const kind = (s, k) => TYPE[CONFIG[k].type] + (s.elementOf(k) === 'none' ? '' : `, ${ELEMENT[s.elementOf(k)]}`);
let cardsAt = 0;
function showCards(s) {
  $('levelup-title').textContent = `레벨 ${s.level}`;
  for (let i = 0; i < 5; i++) {
    const key = s.choices[i], el = $('card-' + i);
    el.hidden = !key;
    if (!key) continue;
    const c = CARDS[key], turn = !!c.fork, { max } = CONFIG.cards[key] || {}, times = (s.taken[key] || 0) + 1;
    el.className = turn || c.job ? 'job' : c.skill ? 'skill' : 'stat';
    $(`card-${i}-icon`).innerHTML = iconOf(key);
    $(`card-${i}-name`).textContent = c.name;
    const level = s.stats[key]; // 스킬이면 지금 레벨
    $(`card-${i}-text`).textContent = c.skill && level ? CONFIG.skills[key][level].text + (CONFIG.skills[key][level].fork ? `: ${CONFIG.forks[key].map(f => f.name).join(', ')}` : '') + (CONFIG.jobs[s.work].peak && level + 1 === CONFIG.skills[key].length ? `. 마지막 레벨이라 이 스킬 피해 +${percent(CONFIG.jobs[s.work].peak)}` : '') : c.text(s) + (c.job && s.grown >= CONFIG.growth.ultAt && CONFIG.ultimates[key] ? `. 궁극기 ${CONFIG.ultimates[key].name}` : '')
      + (c.job && CONFIG.promotions[key].merge && s.char.skills.slice(0, 2).some(k => s.forks[k]) ? '. 두 스킬에서 고른 5레벨 효과는 사라집니다' : '')
      + (c.skill && !level && s.char.learn.length > 1 && CONFIG.promotions[s.char.promotions.find(j => CONFIG.promotions[j].path === key)]?.drop ? '. 정령술사로 전직하면 활 스킬은 쓰지 않습니다' : '')
      + (c.job && CONFIG.promotions[key].undead && s.forks.doll ? '. 소환에서 고른 5레벨 효과는 부활의 두 길로 바뀝니다' : '')
      + (c.job && CONFIG.promotions[key].drop?.some(k => s.forks[k]) ? '. 활쏘기에서 고른 5레벨 효과는 사라집니다' : '');
    $(`card-${i}-change`).textContent = turn ? CARDS[c.fork].name : c.job ? '전직' : c.skill ? (level ? `레벨 ${level} → ${level + 1}` : '새 스킬') : `${c.show(c.now(s))} → ${c.show(c.now(s) + s.gain(key))}`;
    $(`card-${i}-count`).textContent = turn ? `${kind(s, c.fork)} 스킬` : c.job ? '한 판에 한 번' : c.skill ? `${kind(s, key)} 스킬` : times > max ? '스탯, 추가 강화' : `스탯, ${max}번 중 ${times}번째`;
  }
  const fork = CARDS[s.choices[0]].fork;
  if (fork) $('levelup-title').textContent = `${CARDS[fork].name} 5레벨`;
  $('levelup-text').textContent = fork ? '두 길 중 하나를 고르세요. 이번 판에는 바꿀 수 없습니다.' : s.level === s.char.learnAt && s.char.learn.length ? (s.choices.length > 1 ? '하나를 고르세요. 고른 스킬에 따라 전직이 달라지고, 이번 판에는 바꿀 수 없습니다.' : '새 스킬을 배웁니다.') : s.choices.some(k => CARDS[k].job) ? '전직할 수 있습니다. 지금 고르지 않아도 다음에 또 나옵니다.' : '카드를 하나 고르세요.';
  $('levelup').hidden = false;
  sound('levelup');
  hush(true);
  cardsAt = performance.now();
}
function choose(i) { // 뜨자마자 실수로 고르지 않도록 잠깐 막는다
  const key = scene?.choices?.[i];
  if (!key || performance.now() - cardsAt < 350) return;
  $('levelup').hidden = true;
  document.activeElement?.blur();
  hush(false);
  sound('pick');
  scene.pick(key);
}
for (let i = 0; i < 5; i++) $('card-' + i).addEventListener('click', () => choose(i));
// 일시정지와 결과 화면의 스탯과 스킬
const row = (name, value) => `<div><dt>${name}</dt><dd>${value}</dd></div>`;
function build(s) {
  return `<dl>${STATS.map(k => row(CARDS[k].name, CARDS[k].show(CARDS[k].now(s)))).join('')}</dl>`
    + `<dl>${s.char.skills.filter(k => s.stats[k]).map(k => row(CARDS[k].name, `레벨 ${s.stats[k]}`) + (s.forks[k] ? row('└ ' + s.forks[k].name, '') : '')).join('')}${s.job ? row('전직', CARDS[s.job].name) : ''}${s.canUlt() ? row('궁극기', CONFIG.ultimates[s.job].name) : ''}</dl>${s.job ? `<p class="dim">${CARDS[s.job].name}: ${CARDS[s.job].text(s)}</p>` : ''}`;
}

function onReady(s) {
  scene = s;
  layout();
  setupPick();
  openAll(testing);
  onTitle(true);
  $('play').textContent = '기록을 불러오는 중';
  Cloud.ready.then(() => { $('play').disabled = false; $('play').textContent = '시작'; }); // 계정의 기록을 먼저 읽는다. 늦으면 기다리지 않는다
}

let onward = null; // 이긴 뒤 '다음 맵으로'를 누르면 갈 곳
$('start').addEventListener('click', () => { const fresh = !!scene?.result; if (fresh && onward) scene.place = onward; begin(fresh); });
$('restart').addEventListener('click', () => { if (sure('restart')) begin(true); });
// 하던 판을 끝내는 단추는 한 번 더 눌러야 한다. 결과 화면에서는 바로 된다
function sure(id) {
  if (!scene || scene.result || $(id).dataset.asked) { delete $(id).dataset.asked; return true; }
  const b = $(id), text = b.textContent;
  b.dataset.asked = '1'; b.textContent = '정말 끝내기';
  setTimeout(() => { if (b.dataset.asked) { delete b.dataset.asked; b.textContent = text; } }, 3000);
  return false;
}

/* ---------- 시작 화면과 메뉴 ---------- */
// 게임 속 그림을 그대로 가져온다
function picture(s, key) {
  const from = s.textures.get(key).getSourceImage(), big = document.createElement('canvas');
  big.width = from.width; big.height = from.height;
  big.getContext('2d').drawImage(from, 0, 0);
  return big;
}
const wornBy = id => lookOf(id, wallet.heroes[id]?.wear);
const portrait = (id, costume = wornBy(id)) => picture(scene, heroLook(scene, id, '', costume));
// 맵의 가운데를 잘라 낸 그림
const views = {};
function landscape(s, key) {
  if (!views[key]) {
    forestTexture(s, key);
    const from = s.textures.get('forest-' + key).getSourceImage(), c = views[key] = document.createElement('canvas');
    c.width = 240; c.height = 135;
    c.getContext('2d').drawImage(from, from.width / 2 - 120, from.height / 2 - 90, 240, 135, 0, 0, 240, 135);
  }
  const copy = document.createElement('canvas');
  copy.width = 240; copy.height = 135;
  copy.getContext('2d').drawImage(views[key], 0, 0);
  return copy;
}
const tall = () => $('app').clientWidth < $('app').clientHeight * .8; // 세로 화면인지
const drawBack = () => Title.draw($('back'), tall());
setInterval(() => { if (!$('title').hidden && !document.hidden && !calm.matches) drawBack(); }, 110);
// 제목은 픽셀이 고르게 보이도록 정수배로만 키운다 (촘촘한 화면에서는 반 배도 된다)
function sizeLogos() {
  const app = $('app'), step = devicePixelRatio >= 2 ? .5 : 1;
  for (const el of document.querySelectorAll('.logo')) {
    const c = el.firstChild, small = el.classList.contains('small');
    if (c) c.style.width = c.width * Math.max(step, Math.floor(Math.min(app.clientWidth * (small ? .6 : .92) / c.width, app.clientHeight * (small ? .16 : .26) / c.height) / step) * step) + 'px';
  }
}
Title.frames();
for (const el of document.querySelectorAll('.logo')) Title.logo(el.classList.contains('small')).then(c => { el.replaceChildren(c); sizeLogos(); });
for (const el of document.querySelectorAll('[data-icon]')) el.innerHTML = iconOf(el.dataset.icon);

function onTitle(on) {
  $('title').hidden = !on;
  if (on) { hush(false); music('title'); drawBack(); }
  document.body.classList.toggle('on-title', on);
  for (const o of [scene.player.body, scene.player.sword, scene.player.shadow]) o.setVisible(!on);
  if (on) scene.player.off.setVisible(false);
}
const VIEWS = ['home', 'lobby', 'kinds', 'event', 'place', 'pick', 'codex', 'shop', 'options', 'how', 'record', 'backup', 'coupon', 'profile', 'room', 'pass'];
let picking = false; // 플레이를 눌러 고르는 중인지, 설명만 보는 중인지. 경쟁전에 쓸 캐릭터를 고르면 'rival'
function view(name) {
  $('title').classList.toggle('deep', !['home', 'lobby'].includes(name));
  for (const v of VIEWS) $(v).hidden = v !== name;
  if (name === 'record') showRecord();
  if (name === 'event') showEvent();
  if (name === 'lobby') showBadge();
  if (name === 'profile') showProfile();
}
const showing = () => VIEWS.find(v => !$(v).hidden);
function toTitle(where = 'lobby') {
  scene.rival = null;
  if (scene.land.event) scene.place = place; // 이벤트가 끝나면 고르던 맵으로
  scene.reset();
  onTitle(true);
  $('menu').hidden = true;
  view(where);
  Cloud.settle(); // 하던 판 때문에 미룬 기록 맞추기
}
function openMaps() { picking = true; showPlace(isOpen(place) ? place : PLACES[0]); view('place'); } // 맵의 설명도 여기서 본다
function openHeroes(play) { picking = play; showHero(play && !hasHero(scene.who) ? IDS[0] : scene.who); view('pick'); }
$('play').addEventListener('click', () => view('lobby'));
$('menu-play').addEventListener('click', () => view('kinds'));
$('kind-normal').addEventListener('click', () => openMaps());
$('menu-heroes').addEventListener('click', () => openCodex()); // codex.js
$('menu-shop').addEventListener('click', () => openShop());
$('menu-options').addEventListener('click', () => { askAdmin(false); view('options'); });
$('show-how').addEventListener('click', () => view('how'));
$('show-record').addEventListener('click', () => view('record'));
$('show-backup').addEventListener('click', () => openBackup());
$('place-back').addEventListener('click', () => view('kinds'));
$('pick-back').addEventListener('click', () => picking === 'rival' ? openRival() : picking === 'event' ? openEvent() : picking ? openMaps() : view('lobby'));
for (const b of document.querySelectorAll('[data-view]')) b.addEventListener('click', () => view(b.dataset.view));
// 고르고 있는 메뉴 카드의 설명을 아래에 보여 준다. 플레이의 네 모드도 같다
for (const [cards, say] of [['tarot', 'say'], ['kind-cards', 'kind-say']]) for (const n of ['pointerover', 'focusin']) $(cards).addEventListener(n, e => {
  const b = e.target.closest('button');
  if (!b) return;
  for (const v of $(cards).children) v.classList.toggle('on', v === b);
  $(say).textContent = b.dataset.say + (canSave() ? '' : '. 이 브라우저에서는 기록이 저장되지 않습니다');
});
$('kind-normal').classList.add('on');
$('menu-play').classList.add('on');
addEventListener('keydown', e => {
  if ($('title').hidden || e.repeat) return;
  const at = showing();
  if (e.code === 'Escape') { // 위에 뜬 창부터 닫는다
    const top = [['reveal', 'reveal-close'], ['fitting', 'fit-close'], ['growth', 'growth-close'], ['items', 'items-close'], ['swap', 'swap-no']].find(([box]) => !$(box).hidden && $(box).closest('section').id === at);
    if (top) { if (!$(top[0]).classList.contains('wait')) $(top[1]).click(); e.preventDefault(); return; }
  }
  if (at === 'home' && (e.code === 'Enter' || e.code === 'Space') && !$('play').disabled && document.activeElement !== $('play')) { view('lobby'); $('menu-play').focus(); e.preventDefault(); }
  else if (e.code === 'Escape' && at !== 'home') { ($(at).querySelector('.back') || { click: () => view('home') }).click(); e.preventDefault(); }
});

/* ---------- 저장: 이 브라우저와 Claude 계정(cloud.js). 저장 코드로도 옮긴다 (savecode.js) ---------- */
const OWN = ['wallet', 'places', 'cleared', 'record', 'pass', 'hero', 'mode'];
const load = key => { try { return localStorage.getItem(key); } catch { return null; } };
const canSave = () => { try { localStorage.setItem('try', '1'); localStorage.removeItem('try'); return true; } catch { return false; } };
// 지금 기록은 이름 그대로 저장하고, 따로 보관하는 기록은 앞에 `@이름/`을 붙인다
const keyOf = (key, shelf = '') => shelf ? `@${shelf}/${key}` : key;
// 관리자 모드에서 한 일은 연습용 자리(admin/)에 따로 저장한다. 원래 기록은 건드리지 않는다
const PLAY = ['wallet', 'places', 'cleared', 'record', 'pass'];
// 더 새로운 판이 저장한 것 중 이 판이 모르는 것(새 캐릭터, 새 의상 등). 켜 둔 옛 화면이 저장할 때 지우지 않도록, 읽을 때 따로 적어 두었다가 저장할 때 다시 넣는다
let unknown = {};
const isMap = v => !!v && typeof v === 'object' && !Array.isArray(v);
function leftOver(raw, known) { // raw에 있는데 known에는 없는 것
  if (Array.isArray(raw)) { const list = raw.filter(v => typeof v === 'string' && !(Array.isArray(known) && known.includes(v))); return list.length ? list : undefined; }
  const out = {};
  for (const k of Object.keys(raw)) {
    if (!(k in known)) out[k] = raw[k];
    else if ((isMap(raw[k]) && isMap(known[k])) || (Array.isArray(raw[k]) && Array.isArray(known[k]))) { const v = leftOver(raw[k], known[k]); if (v) out[k] = v; }
  }
  return Object.keys(out).length ? out : undefined;
}
function putBack(d, more) {
  if (more === undefined) return d;
  if (Array.isArray(d)) return Array.isArray(more) ? [...new Set([...d, ...more])] : d;
  if (!isMap(d) || !isMap(more)) return d;
  const out = { ...d };
  for (const k of Object.keys(more)) out[k] = k in d ? putBack(d[k], more[k]) : more[k];
  return out;
}
function noteUnknown(raw, d) {
  const more = {};
  for (const key of PLAY) if (raw?.[key] && typeof raw[key] === 'object') { const v = leftOver(raw[key], d[key]); if (v) more[key] = v; }
  if (more.wallet?.early) for (const id of CONFIG.order) delete more.wallet.early[id]; // 가진 캐릭터에게 옮긴 의상
  unknown = more;
}
const withUnknown = d => Object.fromEntries(Object.entries(d).map(([k, v]) => [k, putBack(v, unknown[k])]));
function save(key, value) {
  const real = !testing && PLAY.includes(key);
  if (real && unknown[key]) value = JSON.stringify(putBack(JSON.parse(value), unknown[key]));
  const same = real && load(key) === value;
  try { localStorage.setItem(testing && PLAY.includes(key) ? 'admin/' + key : key, value); } catch {}
  if (real && !same && typeof Cloud !== 'undefined') Cloud.changed(); // Claude 계정에도 저장한다 (cloud.js)
}

/* ---------- 해금 ---------- */
let opened = [PLACES[0]], testing = false; // testing: 관리자 모드. 모든 맵과 캐릭터가 열리고 재화를 쓰지 않는다 (admin.js)
function unlock(key) {
  if (key && !opened.includes(key)) opened.push(key);
  save('places', JSON.stringify(opened));
}
// 열린 맵은 이름으로 저장한다. 맵이 네 곳이던 때에는 열린 수로 저장했으므로 그때의 순서로 바꾼다
// 깬 맵의 다음 맵도 연다. 새 맵이 사이에 들어와도 이미 연 맵과 깬 기록은 그대로 남는다
const OLD_PLACES = ['forest1', 'forest2', 'forest3', 'swamp'];
function tidyPlaces(saved, done) {
  const had = Array.isArray(saved) ? saved : [...OLD_PLACES.slice(0, count(saved, OLD_PLACES.length)), ...(count(saved) >= OLD_PLACES.length ? ['swamp1'] : [])]; // 늪을 열었으면 앞에 생긴 늪 입구도 연다
  return PLACES.filter((k, i) => !i || had.includes(k) || PLACES[i - 1] in done);
}
// 캐릭터: 처음부터 열린 둘 말고는 상점의 상자에서 나와야 열린다
const hasHero = id => testing || !!wallet.heroes[id];
const tierOf = id => Object.values(CONFIG.tiers).find(t => t.heroes.includes(id));
// 재화와 가진 캐릭터: 이번 판에 얻은 것은 몇 초마다, 멈출 때, 판이 끝날 때, 페이지를 닫을 때 더해 저장한다
// heroes: 가진 캐릭터의 레벨, 영혼석, 산 의상(looks), 입은 의상(wear). early: 아직 없는 캐릭터의 의상. gift: 오늘의 선물을 마지막으로 받은 날. misses: 최고급 상자에서 새 캐릭터가 안 나온 횟수. profile: 프로필 장식 (decor.js). banner: 기간 한정 상자를 연 횟수. luck: 행운의 부적 (special.js)
const count = (v, top = 1e9) => clamp(Math.floor(Number(v)) || 0, 0, top);
function tidy(raw) { // 예전에 저장한 것이나 저장 코드를 지금 형식으로 맞춘다
  const { coins, gems, silver, misses, heroes, early, gift, profile, event, duo, banner, luck, coupons, quests, player, life } = raw || {}, own = {}, wait = {};
  const lookIds = (id, ...lists) => (COSTUMES[id] || []).map(c => c.id).filter(k => lists.some(list => Array.isArray(list) && list.includes(k)));
  for (const id of CONFIG.order) if (CONFIG.starters.includes(id) || heroes?.[id]) {
    const { level, souls, looks, wear } = heroes?.[id] || {}, have = lookIds(id, looks, early?.[id]);
    own[id] = { level: Math.max(1, count(level, CONFIG.growth.max)), souls: count(souls), looks: have, wear: have.includes(wear) ? wear : '' };
  }
  for (const id of CONFIG.order) if (!own[id]) { const have = lookIds(id, early?.[id]); if (have.length) wait[id] = have; }
  return { coins: count(coins), gems: count(gems), silver: count(silver), misses: count(misses), heroes: own, early: wait, gift: count(gift, 1e6), profile: tidyProfile(profile), event: tidyEvent(event), duo: tidyDuo(duo), banner: tidyBanner(banner), luck: count(luck, CONFIG.special.luck.most), coupons: tidyCoupons(coupons), quests: tidyQuests(quests), player: tidyPlayer(player), life: tidyLife(life) };
}
// 기간 한정 상자마다 연 횟수와, 한정 의상이 나오지 않고 연 횟수 (special.js)
function tidyBanner(raw) { return Object.fromEntries(Object.keys(CONFIG.banners).filter(k => raw?.[k]).map(k => [k, { opens: count(raw[k].opens), dry: count(raw[k].dry) }])); }
// 받은 쿠폰의 이름표. 모르는 것도 남겨 두어 다시 받지 못하게 한다 (coupons.js)
function tidyCoupons(raw) { return [...new Set((Array.isArray(raw) ? raw : []).filter(k => typeof k === 'string' && k.length <= 24))].slice(0, 200); }
// 이벤트마다 깬 횟수와 받은 단계 (event.js)
function tidyEvent(raw) { return Object.fromEntries(Object.keys(CONFIG.events).filter(k => raw?.[k]).map(k => [k, { wins: count(raw[k].wins), steps: count(raw[k].steps, 3) }])); }
// 다인 플레이의 달조각: 지금까지 받은 것과 쓴 것, 맵마다 깬 난이도 (duo-box.js)
function tidyDuo(raw) { return { earned: count(raw?.earned), spent: Math.min(count(raw?.spent), count(raw?.earned)), wins: Object.fromEntries(Object.keys(CONFIG.duos).filter(k => raw?.wins?.[k]).map(k => [k, count(raw.wins[k], 7)])) }; }
// 퀘스트: 세고 있는 날과 주, 그동안 한 일, 보상을 받은 칸 (quests.js)
function tidyQuests(raw) {
  const { day, days, dayGot, week, weeks, weekGot } = raw || {}, sums = o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k]) => /^[a-z]{1,12}$/.test(k)).slice(0, 20).map(([k, n]) => [k, count(n)]));
  return { day: count(day, 1e6), days: sums(days), dayGot: count(dayGot, 255), week: count(week, 1e6), weeks: sums(weeks), weekGot: count(weekGot, 255) };
}
// 플레이어 레벨과 지금까지의 합계 (growth.js)
const LIFE = ['kills', 'elites', 'bosses', 'coins', 'gems', 'time', 'plays', 'wins'];
const xpFor = level => { const { first, more } = CONFIG.account, n = level - 1; return n * first + more * n * (n - 1) / 2; }; // 이 레벨이 되는 데 필요한 경험치의 합계
function tidyPlayer(raw) { return { xp: count(raw?.xp), got: Math.max(1, count(raw?.got, CONFIG.account.max)), item: Object.keys(CONFIG.account.items).includes(raw?.item) ? raw.item : '' }; }
function tidyLife(raw) { return Object.fromEntries(LIFE.map(k => [k, count(raw?.[k])])); }
// 레벨이 생기기 전의 기록: 판 수와 승리로 경험치를 어림한다. 합계는 그때까지 세지 않았으므로 확인되는 만큼만 넣는다 (한 판 최고와 이번 주 퀘스트에서 센 것 중 큰 쪽)
// 같은 기록에서는 언제나 같은 값이 나온다. 그래서 어느 기기에서 먼저 열어도 같다
function seedGrowth(w, r, p) {
  const { win, lose, rival, top } = CONFIG.account.old, { weeks } = w.quests, plays = Math.max(r.plays, r.wins);
  w.player.xp = Math.min(xpFor(top), r.wins * win + (plays - r.wins) * lose + p.runs * rival);
  w.life = tidyLife({ ...weeks, kills: Math.max(r.kills, weeks.kills || 0), bosses: Math.max(r.wins, weeks.bosses || 0), time: Math.max(r.time, weeks.time || 0), plays: r.plays + p.runs, wins: r.wins });
}
let wallet = tidy();
const keep = () => save('wallet', JSON.stringify(wallet));
function bank(s) {
  bankPoints(s); // 경쟁전은 코인과 보석 대신 포인트를 준다 (lobby.js)
  const { coins, gems, kept } = s.purse;
  if (coins === kept.coins && gems === kept.gems) return;
  wallet.coins += coins - kept.coins; wallet.gems += gems - kept.gems;
  s.purse.kept = { coins, gems }; // 두 번 더하지 않는다
  keep();
}
// 판이 끝나면 쓴 캐릭터의 영혼석을 준다. 강화에 더 쓸 데가 없으면 은실로 바뀐다. 관리자 모드에서는 주지 않는다
function paySouls(s) {
  const { win, lose } = CONFIG.rewards.souls, n = s.result === 'win' ? win : Math.floor(lose * Math.min(1, s.time_ / CONFIG.bossAt));
  if (testing || !n || !wallet.heroes[s.who]) return { souls: 0, text: '' };
  const got = giveSouls(s.who, n), h = wallet.heroes[s.who], { name } = CONFIG.characters[s.who];
  keep();
  return { souls: got.souls, text: (got.souls ? `, ${name}의 영혼석 ${h.souls}` : '') + (got.silver ? `. 남는 영혼석은 은실 ${got.silver}개로 바뀌었습니다` : '') };
}
const MODES = Object.keys(CONFIG.modes);
let cleared = {}; // 맵마다 깬 가장 높은 난이도
let mode = 'normal', place = PLACES[0]; // 고른 난이도와 맵
const isOpen = key => testing || opened.includes(key);

/* ---------- 맵 ---------- */
// 고르는 칸 하나
function tile(id, image, name, on, open, act) {
  const b = document.createElement('button');
  b.id = id;
  b.append(image, Object.assign(document.createElement('b'), { textContent: name }));
  b.setAttribute('aria-pressed', on);
  b.classList.toggle('locked', !open);
  b.addEventListener('click', act);
  return b;
}
function lockText(el, text) {
  el.hidden = !text;
  el.innerHTML = text ? `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${iconOf('lock')}</svg><span>${text}</span>` : '';
}
function showPlace(key = place) {
  place = key;
  const { places, regions, modes } = CONFIG, land = places[key], open = isOpen(key);
  $('place-title').textContent = '맵 고르기';
  const region = Object.values(regions).find(r => r.places.includes(key));
  $('regions').replaceChildren(...Object.values(regions).map(r => { // 지역을 먼저 고르면 그 안의 맵이 나온다
    const b = document.createElement('button'), last = r.places.filter(isOpen).at(-1);
    b.textContent = r.name;
    b.setAttribute('aria-pressed', r === region);
    b.classList.toggle('locked', !last);
    b.addEventListener('click', () => { if (r !== region) showPlace(last || r.places[0]); });
    return b;
  }));
  $('places').replaceChildren(...region.places.map(k => tile('place-' + k, landscape(scene, k), places[k].name, k === key, isOpen(k), () => showPlace(k))));
  $('place-view').classList.toggle('locked', !open);
  $('place-view').replaceChildren(landscape(scene, key), picture(scene, land.boss));
  $('place-name').textContent = land.name;
  $('place-text').textContent = land.text;
  $('place-facts').innerHTML = row('보스', `${CONFIG[land.boss].name} (${clock(CONFIG.bossAt)}에 등장)`) + row('몬스터', land.foes) + (key in cleared ? row('깬 난이도', modes[MODES[cleared[key]]].name) : '');
  $('modes').hidden = !open;
  $('modes').replaceChildren(...MODES.map(m => {
    const b = document.createElement('button');
    b.id = 'mode-' + m; b.textContent = modes[m].name;
    b.setAttribute('aria-pressed', m === mode);
    b.addEventListener('click', () => { mode = m; save('mode', m); showPlace(); });
    return b;
  }));
  lockText($('place-lock'), open ? '' : `${places[PLACES[PLACES.indexOf(key) - 1]].name}의 보스를 쓰러뜨리면 열립니다`);
  $('place-go').hidden = !open;
}
$('place-go').addEventListener('click', () => openHeroes(true));

/* ---------- 캐릭터 ---------- */
const IDS = CONFIG.order;
// 캐릭터의 스탯에 직업의 스킬과 전직을 합친다
function heroOf(who, work, level = wallet.heroes[who]?.level || 1, rival = false) {
  const tuned = rival && RULE.heroes[who], hero = { ...CONFIG.characters[who], ...tuned?.stats, cards: tuned?.cards || {} }, job = CONFIG.jobs[work], { step, stats } = CONFIG.growth;
  for (const k of stats) hero[k] = Math.round(hero[k] * (1 + step * (level - 1)) * 10) / 10; // 강화한 만큼 오른다
  hero.type = job.type;
  hero.promotions = promotionsOf(who, work);
  hero.bonus = job.bonus;
  const own = k => k === 'element' ? job.element[hero.element] : k;
  hero.skills = job.skills.map(own).filter(Boolean); // 일반 속성은 속성 스킬이 없다
  hero.learn = [job.learn].flat().map(own).filter(Boolean);
  hero.start = job.start || [hero.skills[0]];
  hero.learnAt = job.learnAt || CONFIG.learnLevel;
  hero.focus = job.focus || [];
  return hero;
}
function setupPick() {
  const [who] = (load('hero') || '').split(' ');
  scene.who = IDS.includes(who) && hasHero(who) ? who : IDS[0];
  scene.work = jobOf(scene.who);
}
function showHero(who) {
  const work = jobOf(who), even = picking === 'rival', c = heroOf(who, work, even ? RULE.level : undefined, even), job = CONFIG.jobs[work], open = hasHero(who);
  if (open) { Object.assign(scene, { who, work }); save('hero', who); } // 잠긴 캐릭터는 설명만 보여 준다
  $('pick-title').textContent = even ? `캐릭터 고르기 (모두 강화 ${RULE.level}레벨)` : picking ? '캐릭터 고르기' : '캐릭터';
  $('who').replaceChildren(...IDS.map(id => {
    const { name } = CONFIG.characters[id], b = tile('pick-' + id, portrait(id), name, id === who, hasHero(id), () => showHero(id));
    if (!hasHero(id)) { b.append(chains()); b.setAttribute('aria-label', `${name}, 잠김`); }
    else if (canGrow(id)) { b.classList.add('can'); b.setAttribute('aria-label', `${name}, 강화할 수 있음`); }
    return b;
  }));
  $('who-face').classList.toggle('locked', !open);
  $('who-face').replaceChildren(portrait(who), ...(open ? [] : [chains()]));
  $('who-name').textContent = c.name;
  $('who-tags').textContent = `${tierOf(who) ? tierOf(who).name + ', ' : ''}${job.name}, ${TYPE[c.type]}, ${ELEMENT[c.element]} 속성`;
  $('who-text').textContent = `${c.text} ${job.text}`;
  $('who-stats').innerHTML = STATS.filter(k => k !== 'range').map(k => {
    const v = k === 'haste' ? 1 + c.haste : c[k], full = { haste: 1.5, defense: 4 }[k] || 16;
    return `<div><dt>${CARDS[k].name}</dt><dd>${CARDS[k].show(v)}</dd><i><u style="width:${Math.min(1, v / full) * 100}%"></u></i></div>`;
  }).join('');
  $('who-skills').innerHTML = c.skills.map(k => `<span><svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${iconOf(k)}</svg>${CARDS[k].name}</span>`).join('');
  $('who-next').textContent = '전직: ' + c.promotions.map(j => CARDS[j].name).join(', ');
  lockText($('who-lock'), open ? '' : '상점의 상자에서 얻을 수 있습니다');
  $('go').hidden = !picking || !open;
  showGrowth(who);
  $('who-grow').hidden = even;
  showWear(who);
}
$('go').addEventListener('click', () => { Object.assign(scene, { place: picking === 'event' ? eventNow() || place : place, mode, rival: picking === 'rival' ? place1 : null }); onTitle(false); begin(true); });
$('to-title').addEventListener('click', () => { if (sure('to-title')) toTitle(); });
$('to-pick').addEventListener('click', () => { const { rival } = scene; if (rival) { toTitle('kinds'); return openRival(); } if (scene.land.event) { toTitle('event'); return; } place = onward || scene.place; toTitle(); openMaps(); });
// 시험용: 모든 맵과 캐릭터를 연다. 끄면 원래 열린 것만 남는다
let mine = null; // 관리자 모드가 켜진 동안 맡아 두는 원래 기록
const realOwn = () => mine || { wallet, places: opened, cleared, record, pass };
function openAll(on) {
  if (on !== !!mine) {
    if (scene.purse) bank(scene); // 하던 판의 재화는 그 판을 한 쪽의 기록에 넣는다
    if (on) {
      mine = realOwn(); testing = true;
      useOwn(practice()); saveOwn();
    } else {
      testing = false;
      useOwn(mine); mine = null;
      try { for (const key of PLAY) localStorage.removeItem('admin/' + key); } catch {}
    }
  }
  if (!hasHero(scene.who)) Object.assign(scene, { who: IDS[0], work: jobOf(IDS[0]) });
  $('open-all').textContent = on ? '관리자 모드 끄기' : '관리자 모드';
  $('admin-on').hidden = !on;
}
// 연습용 기록: 켜 둔 채 다시 열면 이어지고, 새로 켜면 원래 기록에 모든 캐릭터를 더해 시작한다
function practice() {
  const d = {};
  for (const key of PLAY) try { d[key] = JSON.parse(load('admin/' + key)); } catch {}
  const now = tidyOwn(JSON.parse(JSON.stringify(d.wallet ? d : mine)));
  now.wallet = tidy({ ...now.wallet, heroes: { ...Object.fromEntries(IDS.map(id => [id, {}])), ...now.wallet.heroes } });
  return now;
}

/* ---------- 내 기록 ---------- */
let record = { plays: 0, wins: 0, time: 0, fast: 0, kills: 0 }, pass = null;
// 저장된 기록을 읽어 지금 형식으로 맞춘다. shelf가 있으면 따로 보관한 기록
function readOwn(shelf) {
  const get = key => { try { return JSON.parse(load(keyOf(key, shelf))); } catch { return null; } };
  const raw = { wallet: get('wallet'), places: get('places'), cleared: get('cleared'), record: get('record'), pass: get('pass') }, d = tidyOwn(raw);
  if (!shelf) noteUnknown(raw, d);
  return d;
}
function tidyOwn(d) {
  const r = {}, c = {};
  for (const k of ['plays', 'wins', 'time', 'fast', 'kills']) r[k] = count(d.record?.[k]);
  for (const k of PLACES) if (d.cleared?.[k] !== undefined) c[k] = count(d.cleared[k], MODES.length - 1);
  const w = tidy(d.wallet), p = tidyPass(d.pass);
  if (!d.wallet?.player) seedGrowth(w, r, p);
  return { wallet: w, places: tidyPlaces(d.places, c), cleared: c, record: r, pass: p };
}
// 경쟁전의 패스와 들어간 방 (lobby.js)
function tidyPass(raw) {
  const { key, points, got, runs, rooms, nick } = raw || {}, seen = new Set();
  return { key: /^y\d{4}m\d{1,2}$/.test(key) ? key : '', points: count(points), got: count(got), runs: count(runs), nick: typeof nick === 'string' ? nick.slice(0, 8) : '',
    rooms: (Array.isArray(rooms) ? rooms : []).filter(r => typeof r?.id === 'string' && typeof r.name === 'string' && r.id && !seen.has(r.id) && seen.add(r.id)).slice(0, 20).map(({ id, name }) => ({ id, name: name.slice(0, 12) })) };
}
// 이 기록으로 바꾼다
function useOwn(d) {
  ({ wallet, places: opened, cleared, record, pass } = d);
  mode = MODES.includes(load('mode')) ? load('mode') : 'normal';
  place = PLACES[0]; onward = null;
}
function saveOwn() {
  keep(); save('places', JSON.stringify(opened)); save('cleared', JSON.stringify(cleared)); save('record', JSON.stringify(record)); save('pass', JSON.stringify(pass));
}
// 따로 보관한 기록의 이름들. 예전에 닉네임으로 가입해 만든 기록도 여기에 있다
function shelves() {
  try { return Object.keys(localStorage).map(k => /^@(.+)\/wallet$/.exec(k)?.[1]).filter(Boolean); } catch { return []; }
}
// 가입을 없애면서 한 번만: 마지막에 로그인한 닉네임의 기록을 지금 기록으로 옮긴다. 원래 자리의 것도 지우지 않는다
function leaveAccounts() {
  const names = shelves().filter(name => !name.startsWith('-')); // -로 시작하는 것은 바꾸기 전에 보관한 기록이다
  if (load('settled') || !names.length) return;
  const plays = name => readOwn(name).record.plays, last = load('user');
  const from = names.includes(last) ? last : names.sort((a, b) => plays(b) - plays(a))[0]; // 로그아웃한 상태면 가장 많이 한 기록
  try {
    // 가입하기 전의 기록이 아직 아무에게도 이어지지 않았으면 따로 남긴다
    if (!load('claimed')) for (const key of OWN) if (load(key)) localStorage.setItem(keyOf(key, '-before'), load(key));
    for (const key of OWN) { const v = load(keyOf(key, from)); if (v === null) localStorage.removeItem(key); else localStorage.setItem(key, v); }
    localStorage.setItem('settled', from);
    localStorage.removeItem('accounts'); localStorage.removeItem('user'); // 이제 쓰지 않는 비밀번호 값
  } catch {}
}
leaveAccounts();
useOwn(readOwn());
// 탭을 두 개 열었을 때: 다른 탭이 저장하면 그 기록을 다시 읽어, 나중에 저장하는 쪽이 앞의 것을 지우지 않게 한다
function catchUp() {
  if (load('wallet') === null) return;
  const d = readOwn(), now = realOwn(), same = JSON.stringify([d.wallet, d.places, d.cleared, d.record, d.pass]) === JSON.stringify([now.wallet, now.places, now.cleared, now.record, now.pass]);
  if (same) return;
  if (typeof keepCopy !== 'undefined' && loses(now, d)) keepCopy(now); // 줄어들면 줄기 전의 것을 남긴다 (savecode.js)
  showOwn(d);
}
// 밖에서 바뀐 기록을 지금 기록으로 하고 보이는 화면을 고친다
function showOwn(d) {
  if (mine) { mine = d; return; } // 관리자 모드에서는 맡아 둔 원래 기록만 바꾼다
  ({ wallet, places: opened, cleared, record, pass } = d);
  if (!scene || $('title').hidden) return;
  if (!hasHero(scene.who)) setupPick();
  const at = showing();
  if (at === 'shop') shopTab(Object.keys(TABS).find(k => !$(k).hidden));
  if (at === 'place') showPlace();
  if (at === 'pick') showHero($('who').querySelector('[aria-pressed=true]')?.id.slice(5) || scene.who);
  if (at === 'codex') showCodex();
  if (at === 'record') showRecord();
  if (at === 'coupon') showCoupon();
  if (at === 'lobby') showBadge();
  if (at === 'profile') showProfile();
  if (at === 'room') showRival();
  if (at === 'pass') showPass();
}
addEventListener('storage', e => { if (PLAY.includes(e.key)) catchUp(); });
document.addEventListener('visibilitychange', () => document.hidden || catchUp());
function saveRecord(s) {
  const win = s.result === 'win', time = Math.floor(s.time_);
  record.plays++;
  if (win) { record.wins++; record.fast = record.fast ? Math.min(record.fast, time) : time; }
  record.time = Math.max(record.time, time);
  record.kills = Math.max(record.kills, s.kills);
  save('record', JSON.stringify(record));
}
function showRecord() {
  $('rec-places').textContent = `${PLACES.filter(isOpen).length} / ${PLACES.length}`;
  $('rec-heroes').textContent = `${IDS.filter(hasHero).length} / ${IDS.length}`;
  $('rec-wins').textContent = `${record.plays}판 중 ${record.wins}판`;
  $('rec-time').textContent = record.time ? clock(record.time) : '아직 없음';
  $('rec-fast').textContent = record.fast ? clock(record.fast) : '아직 없음';
  $('rec-kills').textContent = record.kills ? `${comma(record.kills)}마리` : '아직 없음';
}
addEventListener('keydown', e => {
  if (!scene?.running) { // 일시정지에서 다시 누르면 계속한다
    if (!e.repeat && (e.code === 'Escape' || e.code === 'KeyP') && $('title').hidden && !$('menu').hidden && !scene.result) { setRunning(true); e.preventDefault(); }
    return;
  }
  const digit = /^(?:Digit|Numpad)([1-5])$/.exec(e.code);
  if (digit && !e.repeat) return choose(digit[1] - 1);
  if (MOVE[e.code]) { held.add(e.code); e.preventDefault(); }
  else if (!e.repeat && (e.code === 'Escape' || e.code === 'KeyP')) { setRunning(false); e.preventDefault(); }
  else if (e.code === 'KeyE') { if (!e.repeat) scene.useUlt(); e.preventDefault(); }
  else if (e.code === 'Space') { scene.useActive(); e.preventDefault(); }
});
addEventListener('keyup', e => held.delete(e.code));
addEventListener('blur', () => { held.clear(); release(); });
addEventListener('blur', () => scene?.running && setRunning(false));
document.addEventListener('visibilitychange', () => document.hidden && scene?.running && setRunning(false));
addEventListener('pagehide', () => scene?.purse && bank(scene));

/* 터치: 방향키 판을 밀거나, 판이 아닌 곳을 누른 채 끌어도 움직인다 */
const pad = $('pad'), PAD_REACH = 48;
// 화면을 돌려서 보여 주는 중이면 손가락의 방향도 함께 돌린다
const local = (dx, dy) => turned ? { x: dy, y: -dx } : { x: dx, y: dy };
function dragTo(e) {
  Object.assign(drag, local(e.clientX - drag.ox, e.clientY - drag.oy));
  knob();
}
function knob() {
  const on = drag?.pad, d = on ? Math.hypot(drag.x, drag.y) : 0, k = d > PAD_REACH ? PAD_REACH / d : 1;
  $('knob').style.transform = on ? `translate(${drag.x * k}px,${drag.y * k}px)` : '';
  pad.classList.toggle('held', !!on);
}
function release() { drag = null; knob(); }
pad.addEventListener('pointerdown', e => {
  if (!scene?.running) return;
  const b = pad.getBoundingClientRect();
  drag = { id: e.pointerId, pad: true, ox: b.left + b.width / 2, oy: b.top + b.height / 2, x: 0, y: 0 };
  dragTo(e);
  e.preventDefault();
});
$('stage').addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse' || !scene?.running || drag) return;
  drag = { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: 0, y: 0 };
});
addEventListener('pointermove', e => { if (drag?.id === e.pointerId) dragTo(e); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (drag?.id === e.pointerId) release(); });
$('active').addEventListener('pointerdown', e => { scene?.running && scene.useActive(); e.preventDefault(); });
$('ult').addEventListener('pointerdown', e => { scene?.running && scene.useUlt(); e.preventDefault(); });
$('pause').addEventListener('click', () => setRunning(false));

/* ---------- 소리 크기 (이 브라우저에만 저장) ---------- */
const sliders = document.querySelectorAll('.vol'); // 설정과 일시정지 화면에 하나씩 있다
function showVolume() {
  for (const el of sliders) {
    const v = volume.on ? volume[el.dataset.k] : 0;
    el.value = v; el.style.setProperty('--v', v * 10 + '%'); $(el.id + '-out').textContent = v;
  }
}
for (const el of sliders) el.addEventListener('input', () => {
  const k = el.dataset.k, v = +el.value;
  setVolume(volume.on ? { [k]: v } : { sfx: 0, music: 0, on: true, [k]: v }); // 꺼져 있을 때 올리면 올린 것만 켜진다
  showVolume();
  if (k === 'sfx') sound('pick');
});
showVolume();
for (const n of ['pointerdown', 'pointerup', 'keydown']) addEventListener(n, wakeAudio, true); // 아이폰은 손을 뗄 때 소리가 열린다
addEventListener('click', e => { const b = e.target.closest?.('button'); if (b && !b.closest('#cards') && b.id !== 'active' && b.id !== 'ult' && b.id !== 'item') sound('click'); }, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) audio?.ctx.suspend(); else if (audio) wakeAudio(); });

/* ---------- 숫자 조절 (관리자 모드에서만, 이 브라우저에만 저장) ---------- */
const KEY = 'tuning-stage11';
const knobs = [
  { id: 'goblin-speed', at: [CONFIG.goblin, 'speed'] },
  { id: 'slash-interval', at: [CONFIG.slash, 'interval'] },
  { id: 'slash-reach', at: [CONFIG.slash, 'reach'] },
];
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
for (const k of knobs) {
  const input = $(k.id), [obj, name] = k.at;
  k.base = obj[name];
  k.set = v => { obj[name] = v; input.value = v; $(k.id + '-out').textContent = v; };
  k.saved = clamp(Number(saved[k.id]) || k.base, +input.min, +input.max);
  input.addEventListener('input', () => { k.set(k.saved = +input.value); store(); });
}
function tune() { $('tuning').hidden = !testing; for (const k of knobs) k.set(testing ? k.saved : k.base); }
function store() {
  try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(knobs.map(k => [k.id, k.saved])))); } catch {}
}
$('reset').addEventListener('click', () => { knobs.forEach(k => k.set(k.saved = k.base)); store(); });

/* ---------- 화면 크기: 가로, 세로, 돌려 보기 ---------- */
let game = null;
function layout() {
  const W = innerWidth, H = innerHeight, app = $('app');
  turned = touch && wantTurn && H > W; // 휴대폰이 세로로 고정돼 있어도 게임만 옆으로 돌린다
  const w = turned ? H : W, h = turned ? W : H;
  app.style.width = w + 'px'; app.style.height = h + 'px';
  app.style.transform = turned ? `translateX(${W}px) rotate(90deg)` : 'none';
  app.className = [touch && 'touch', w < 600 && 'narrow', h < 480 && 'short', w < 1130 && 'snug', w < 1000 && 'tight', w < 800 && 'slim', scene?.boss && 'fight', w >= 1600 && h >= 900 && 'large'].filter(Boolean).join(' ');
  for (const b of document.querySelectorAll('.turn')) {
    b.hidden = !touch || (W >= H && !turned);
    b.textContent = turned ? '세로로 보기' : '가로로 보기';
  }
  sizeLogos();
  if (!$('title').hidden) drawBack();
  // 어떤 비율이든 보이는 넓이가 같도록 해서, 기기마다 난이도가 달라지지 않게 한다
  const vh = Math.min(CONFIG.arena.height + WALL * 2, Math.sqrt(VIEW_AREA * h / w));
  CONFIG.view.height = Math.round(vh); CONFIG.view.width = Math.round(vh * w / h);
  if (!game || !scene) return;
  game.scale.resize(CONFIG.view.width * sharp, CONFIG.view.height * sharp);
  scene.cameras.main.setSize(CONFIG.view.width * sharp, CONFIG.view.height * sharp).setZoom(sharp);
  scene.follow();
}
for (const b of document.querySelectorAll('.turn')) b.addEventListener('click', () => {
  wantTurn = !wantTurn;
  try { localStorage.setItem('turn', wantTurn ? '1' : ''); } catch {}
  layout();
});
addEventListener('resize', layout);
// 터치도 되는 노트북처럼 처음에 알 수 없던 기기는 손가락이 닿을 때 방향키를 보여 준다
addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !touch) { touch = true; layout(); } }, true);
layout();

document.fonts?.load('36px "Dot Bold"', '0123456789+').catch(() => {}); // 피해 숫자에 쓸 글씨를 미리 받는다
if (window.Phaser) {
  game = new Phaser.Game({
    type: Phaser.AUTO, parent: 'stage', backgroundColor: '#070708', banner: false,
    width: CONFIG.view.width * RES, height: CONFIG.view.height * RES,
    scale: { mode: Phaser.Scale.NONE },
    input: { keyboard: false, mouse: false, touch: false }, audio: { noAudio: true },
    disablePreFX: true, disablePostFX: true, // 쓰지 않는 화면 효과. 켜 두면 휴대폰에서 그래픽 메모리를 200MB 넘게 차지한다
    scene: Arena,
  });
} else $('play').textContent = '게임을 불러오지 못했어요. 새로고침해 주세요';
