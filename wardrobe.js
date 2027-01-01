// 의상 상점: 오늘의 의상(날마다 바뀜), 기간 한정, 옷장, 미리 보기. 가격과 기간은 config.js의 looks, daily, seasons
// 서버가 없어 날짜는 기기의 시계를 따른다. 파는 것은 날짜만으로 정하고 저장하지 않으므로, 시계를 바꿔도 산 의상은 그대로다
const GRADES = Object.keys(CONFIG.looks);
const ALL_LOOKS = CONFIG.order.filter(id => !CONFIG.hidden.includes(id)).flatMap(id => (COSTUMES[id] || []).map(costume => ({ id, costume })));
const DAILY = CONFIG.made.flatMap(id => ALL_LOOKS.filter(v => v.id === id)).filter(({ costume }) => !costume.season && !costume.pass && !costume.event && !costume.box); // pass: 경쟁전 패스에서만 얻는 의상
const priceOf = costume => CONFIG.looks[costume.cost].price;

/* ---------- 날짜 ---------- */
const DAY = 864e5;
const dayOf = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); // 이 기기의 달력 날짜를 하루에 1씩 느는 수로
const dateOf = day => new Date(day * DAY); // UTC로 읽는다
// 지금 열린 시즌: { key, name, gift, last(마지막 날) }. 해를 넘기는 기간도 된다
function seasonOn(day = dayOf()) {
  const year = dateOf(day).getUTCFullYear(), at = (y, [m, d]) => Date.UTC(y, m - 1, d) / DAY;
  for (const [key, s] of Object.entries(CONFIG.seasons)) for (const y of [year - 1, year]) {
    const first = at(y, s.from); let last = at(y, s.to);
    if (last < first) last = at(y + 1, s.to);
    if (day >= first && day <= last) return { key, name: s.name, gift: s.gift, last };
  }
  return null;
}
const monthDay = day => `${dateOf(day).getUTCMonth() + 1}월 ${dateOf(day).getUTCDate()}일`;

/* ---------- 오늘의 의상 ---------- */
// 모든 의상을 한 바퀴 도는 동안 한 번씩 판다. 바퀴마다 순서를 새로 섞고, 처음부터 있는 캐릭터의 의상과 전설을 날마다 고르게 나눈다
const spins = {}, fixed = {}, stocks = {};
const rankOf = ({ id, costume }) => CONFIG.starters.includes(id) ? 0 : costume.cost === 'legend' ? 1 : 2;
function dealt(turn) {
  const days = Math.ceil(DAILY.length / CONFIG.daily.looks);
  if (spins[turn]) return spins[turn];
  let seed = Math.abs(turn * 7919 + 13) % 2147483647 || 1;
  const next = () => (seed = seed * 48271 % 2147483647) / 2147483647, mixed = DAILY.map(v => [next(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
  const list = Array.from({ length: days }, () => []);
  mixed.sort((a, b) => rankOf(a) - rankOf(b)).forEach((v, i) => list[i % days].push(v));
  return spins[turn] = list;
}
// 바퀴가 바뀔 때 같은 의상이 이틀 이어 나오지 않게, 첫날의 겹치는 의상을 가운데 날의 같은 부류와 바꾼다. 마지막 날은 건드리지 않는다
function stockOf(turn) {
  const list = dealt(turn), last = dealt(turn - 1).at(-1);
  if (fixed[turn]) return list;
  fixed[turn] = true;
  list[0].forEach((v, i) => {
    if (!last.includes(v)) return;
    for (const day of list.slice(1, -1)) {
      const j = day.findIndex(o => !last.includes(o) && rankOf(o) === rankOf(v));
      if (j >= 0) { [list[0][i], day[j]] = [day[j], v]; return; }
    }
  });
  return list;
}
function stockOn(day = dayOf()) {
  const days = Math.ceil(DAILY.length / CONFIG.daily.looks);
  const at = d => { const turn = Math.floor(d / days); return stockOf(turn)[d - turn * days]; };
  if (stocks[day]) return stocks[day];
  // 의상 수가 나누어떨어지지 않아 모자란 날은 앞뒤 날에 없는 의상으로 채운다. 짝수 날과 홀수 날은 서로 다른 의상에서 골라 이틀 이어 나오지 않는다
  const own = at(day), near = [...at(day - 1), ...own, ...at(day + 1)], more = DAILY.filter((v, i) => i % 2 === Math.abs(day) % 2 && !near.includes(v)), list = [...own];
  for (let i = 0; list.length < CONFIG.daily.looks && more.length; i++) list.push(...more.splice((day * 7 + i) % more.length, 1));
  return stocks[day] = list;
}
const onSale = (id, costume, day = dayOf()) => costume.pass || costume.event || costume.box ? false : costume.season ? seasonOn(day)?.key === costume.season : stockOn(day).some(v => v.id === id && v.costume === costume);
// 다음에 파는 날까지 며칠
function waitFor(id, costume) {
  const today = dayOf();
  for (let n = 0; n < 400; n++) if (onSale(id, costume, today + n)) return n;
  return null;
}

/* ---------- 사고 입기 ---------- */
// 아직 없는 캐릭터의 의상도 살 수 있다. 그 캐릭터를 얻으면 바로 입을 수 있다 (wallet.early)
const hasLook = (id, costume) => !!(wallet.heroes[id]?.looks || wallet.early[id])?.includes(costume.id);
const canBuy = (id, costume) => !hasLook(id, costume) && canPay({ silver: priceOf(costume) }) && (testing || onSale(id, costume));
// 의상을 준다. 가진 캐릭터면 wear일 때 바로 입힌다. 저장은 부른 쪽에서 한다
function giveLook(id, costume, wear) {
  const h = wallet.heroes[id];
  if (h) { h.looks.push(costume.id); if (wear) h.wear = costume.id; } else (wallet.early[id] ||= []).push(costume.id);
}
function buyLook(id, costume) {
  if (!canBuy(id, costume)) return false;
  spend('silver', priceOf(costume));
  giveLook(id, costume, true);
  keep();
  return true;
}
function wearLook(id, key) { wallet.heroes[id].wear = key; keep(); }
// 오늘의 선물. 시계를 앞으로 돌렸다가 되돌려도 막히지 않게, 이틀 넘게 앞선 날짜는 잘못된 것으로 본다
const giftReady = (day = dayOf()) => day > wallet.gift || wallet.gift > day + 1;
const giftSize = () => seasonOn()?.gift || CONFIG.daily.gift;
function takeGift() {
  if (!giftReady()) return false;
  wallet.gift = dayOf();
  wallet.silver += giftSize();
  keep();
  return true;
}

/* ---------- 의상 칸 ---------- */
const byGrade = (a, b) => GRADES.indexOf(b.costume.cost) - GRADES.indexOf(a.costume.cost);
const waitText = (id, costume) => {
  if (costume.duo) return '달조각으로 교환';
  if (costume.pass) return '경쟁전 패스 보상';
  if (costume.event) return '이벤트 보상';
  if (costume.box) return bannerOn()?.key === costume.box ? '상자에서 나옴' : '지난 한정 상자';
  const n = waitFor(id, costume);
  if (n === null) return '지금은 팔지 않음';
  return !n ? '오늘 판매 중' : costume.season ? `${monthDay(dayOf() + n)}부터 판매` : n === 1 ? '내일 판매' : `${n}일 뒤 판매`;
};
function lookCard({ id, costume }, again) {
  const h = wallet.heroes[id], have = hasLook(id, costume), on = have && h?.wear === costume.id, sale = testing || onSale(id, costume), who = CONFIG.characters[id].name, grade = CONFIG.looks[costume.cost], price = grade.price;
  const box = Object.assign(document.createElement('div'), { className: `look ${costume.cost}` }), see = document.createElement('button'), b = document.createElement('button');
  see.className = 'see';
  see.setAttribute('aria-label', `${who} ${costume.name} 미리 보기`);
  see.append(portrait(id, costume));
  see.addEventListener('click', () => openFitting(id, costume, again));
  box.innerHTML = `<span class="grade">${grade.name}</span><b>${costume.name}</b><span class="dim">${who}${h ? '' : ' (아직 없음)'}</span>`;
  box.querySelector('b').before(see);
  b.id = `look-${id}-${costume.id}`;
  b.className = 'money';
  b.setAttribute('aria-pressed', !!on);
  b.setAttribute('aria-label', `${who} ${costume.name}, ${have ? !h ? '산 의상' : on ? '벗기' : '입기' : sale ? `은실 ${price}` : waitText(id, costume)}`);
  if (have) b.textContent = !h ? '샀습니다' : on ? '입는 중' : '입기';
  else if (sale) b.innerHTML = `${svg('silver')}은실 ${price}`;
  else b.textContent = waitText(id, costume);
  b.disabled = have ? !h : !canBuy(id, costume);
  b.addEventListener('click', () => { useLook(id, costume); again(); $(b.id)?.focus(); });
  box.append(b);
  return box;
}
function useLook(id, costume) {
  if (hasLook(id, costume)) wearLook(id, wallet.heroes[id].wear === costume.id ? '' : costume.id);
  else if (buyLook(id, costume)) sound('promote');
}

/* ---------- 오늘의 의상 화면 ---------- */
let shownDay = 0;
function untilNight() { const d = new Date(), left = Math.ceil((new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d) / 6e4); return `${left >= 60 ? `${Math.floor(left / 60)}시간 ` : ''}${left % 60}분`; }
function showToday() {
  const day = shownDay = dayOf(), season = seasonOn(day), root = $('today'), part = (title, note, list) => {
    const head = document.createElement('div'), grid = Object.assign(document.createElement('div'), { className: 'looks' });
    head.className = 'shelf';
    head.innerHTML = `<h3>${title}</h3><span>${note}</span>`;
    grid.append(...[...list].sort(byGrade).map(v => lookCard(v, showToday)));
    return [head, grid];
  };
  $('own-silver').textContent = owned(wallet.silver);
  const gift = document.createElement('button');
  gift.id = 'gift'; gift.className = 'money';
  gift.disabled = !giftReady(day);
  gift.innerHTML = giftReady(day) ? `${svg('silver')}오늘의 선물 받기: 은실 ${giftSize()}` : '오늘의 선물을 받았습니다. 내일 또 받을 수 있습니다';
  gift.addEventListener('click', () => { if (takeGift()) sound('potion'); showToday(); });
  const left = season && season.last - day;
  root.replaceChildren(gift,
    ...(season ? part(`${season.name} 한정`, `${monthDay(season.last)}까지${left ? `, ${left}일 남음` : ', 오늘이 마지막'}`, ALL_LOOKS.filter(v => v.costume.season === season.key)) : []),
    ...part('오늘의 의상', `<span id="until">${untilNight()}</span> 뒤에 바뀜`, stockOn(day)));
}
// 켜 둔 채 자정이 지나면 새로 보여 준다
setInterval(() => {
  if ($('shop').hidden || $('today').hidden || document.hidden) return;
  if (dayOf() !== shownDay) showToday(); else if ($('until')) $('until').textContent = untilNight();
}, 20000);

/* ---------- 옷장: 가진 의상만 캐릭터별로 ---------- */
function showLooks() {
  $('own-silver').textContent = owned(wallet.silver);
  const mine = ALL_LOOKS.filter(v => hasLook(v.id, v.costume));
  $('looks').replaceChildren(...mine.map(v => lookCard(v, showLooks)));
  if (mine.length) return;
  const empty = Object.assign(document.createElement('div'), { className: 'empty' }), go = Object.assign(document.createElement('button'), { textContent: '의상 보기' });
  empty.innerHTML = '<p>아직 가진 의상이 없습니다.</p>';
  go.addEventListener('click', () => shopTab('today'));
  empty.append(go);
  $('looks').append(empty);
}

/* ---------- 미리 보기: 전직한 모습과 공격 이펙트 ---------- */
// fx.js의 그리는 코드를 그대로 쓰도록, Phaser의 펜과 같은 이름으로 캔버스에 그린다. 캔버스 1픽셀 = 도트 1개
class FitPen {
  constructor(g) { this.g = g; }
  fillStyle(c, a = 1) { this.g.fillStyle = `rgba(${c >> 16},${c >> 8 & 255},${c & 255},${a})`; return this; }
  lineStyle(w, c, a = 1) { this.g.lineWidth = Math.max(0, w); this.g.strokeStyle = `rgba(${c >> 16},${c >> 8 & 255},${c & 255},${Math.max(0, a)})`; return this; }
  shape(points, shut) { this.g.beginPath(); points.forEach((p, i) => i ? this.g.lineTo(p.x, p.y) : this.g.moveTo(p.x, p.y)); if (shut) this.g.closePath(); }
  fillPoints(points) { this.shape(points, true); this.g.fill(); return this; }
  strokePoints(points, shut) { this.shape(points, shut); this.g.stroke(); return this; }
  lineBetween(a, b, c, d) { return this.strokePoints([{ x: a, y: b }, { x: c, y: d }]); }
  fillRect(x, y, w, h) { this.g.fillRect(x, y, w, h); return this; }
  oval(x, y, w, h) { this.g.beginPath(); this.g.ellipse(x, y, Math.max(0, w / 2), Math.max(0, h / 2), 0, 0, TAU); }
  fillCircle(x, y, r) { this.oval(x, y, r * 2, r * 2); this.g.fill(); return this; }
  strokeCircle(x, y, r) { this.oval(x, y, r * 2, r * 2); this.g.stroke(); return this; }
  fillEllipse(x, y, w, h) { this.oval(x, y, w, h); this.g.fill(); return this; }
  strokeEllipse(x, y, w, h) { this.oval(x, y, w, h); this.g.stroke(); return this; }
  beginPath() { this.g.beginPath(); return this; }
  arc(x, y, r, a, b, back) { this.g.arc(x, y, Math.max(0, r), a, b, back); return this; }
  strokePath() { this.g.stroke(); return this; }
}
// 미리 보기에 쓰는 가짜 무대: 효과 목록만 있다
const Fit = Object.assign(Object.create(FX), { timer: 0, light() {} });
const FIT_KIND = { slash: 'slash', lance: 'thrust', reap: 'slash', hammer: 'clang', coffin: 'spin', mask: 'slash', stream: 'jet', sunder: 'slash', stiletto: 'thrust', gladius: 'slash', pike: 'thrust', arms: 'slash', cape: 'slash', hungry: 'slash' };
function openFitting(id, costume, again) {
  const jobs = promotionsOf(id, jobOf(id)), pick = job => {
    Object.assign(Fit, { id, costume, job, who: id, marks: [], shots: [], charms: [], shot: null, time_: 0, fxCount: 0, lite: false, next: .3, bolts: [], player: { x: 0, y: 0, walk: 0, fall: 1 }, textures: scene.textures });
    Fit.wearFx(costume);
    Fit.image = scene.textures.get(heroLook(scene, id, CONFIG.promotions[job]?.look || '', costume)).getSourceImage();
    for (const b of $('fit-jobs').children) b.setAttribute('aria-pressed', b.dataset.job === job);
  };
  const grade = CONFIG.looks[costume.cost], have = hasLook(id, costume), h = wallet.heroes[id], buy = $('fit-buy');
  $('fitting').className = `over ${costume.cost}`;
  $('fit-name').textContent = costume.name;
  $('fit-text').innerHTML = `${grade.name} · ${CONFIG.characters[id].name}${costume.season ? ` · ${CONFIG.seasons[costume.season].name} 한정` : costume.box ? ` · ${CONFIG.banners[costume.box].name} 한정` : ''}<br>${costume.fx ? `공격 이펙트: ${costume.fx.note}` : '모습만 바뀌고 공격 이펙트는 그대로입니다'}`;
  $('fit-jobs').replaceChildren(...['', ...jobs].map(j => { const b = document.createElement('button'); b.dataset.job = j; b.textContent = j ? CARDS[j].name : '전직 전'; b.addEventListener('click', () => pick(j)); return b; }));
  pick('');
  buy.innerHTML = have ? !h ? '샀습니다' : h.wear === costume.id ? '벗기' : '입기' : testing || onSale(id, costume) ? `${svg('silver')}은실 ${grade.price}` : waitText(id, costume);
  buy.disabled = have ? !h : !canBuy(id, costume);
  buy.onclick = () => { useLook(id, costume); again(); openFitting(id, costume, again); };
  $('fitting').hidden = false;
  if (!Fit.timer) Fit.timer = setInterval(drawFitting, 50);
  drawFitting();
}
// 미리 보기에서 날아가는 것: 던지는 무기는 무기 그림, 나머지는 스킬의 탄
function fitShot(skill) {
  const { weapon } = heldBy(Fit.id, CONFIG.promotions[Fit.job]?.look || '');
  return weapon in THROWN ? weaponTexture(scene, weapon, Fit.costume, Fit.id, true) : [skill, FLYING[skill]].find(k => k in EFFECTS) || 'bolt';
}
function closeFitting() { clearInterval(Fit.timer); Fit.timer = 0; $('fitting').hidden = true; }
function drawFitting() {
  if ($('shop').hidden) return closeFitting();
  const c = $('fit-view'), g = c.getContext('2d'), still = calm.matches, dt = still ? 0 : .05, first = CONFIG.jobs[jobOf(Fit.id)].skills[0], kind = FIT_KIND[first], { image } = Fit;
  const ink = Fit.skin?.ink || FX.inkOf.call({ job: Fit.job, char: CONFIG.characters[Fit.id], elementOf: k => CONFIG[k]?.element }, first);
  g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  g.fillStyle = '#1c2024'; g.fillRect(0, 0, c.width, c.height);
  g.setTransform(1 / DOT, 0, 0, 1 / DOT, 56, 56); // 캐릭터 발밑 위쪽이 (0, 0)
  Fit.arc = Fit.ground = new FitPen(g);
  Fit.time_ += dt;
  if ((Fit.next -= dt) <= 0 || (still && !Fit.marks.length && !Fit.shot)) {
    Fit.next = 1.3;
    if (kind) Fit.flare(kind, 0, 0, { a: 0, r: 105, half: kind === 'thrust' ? 20 : kind === 'jet' ? CONFIG.stream.half : 1.15, side: 1, angles: [0], heat: 1, ink, age: still ? .12 : 0 });
    else if (first === 'hands') Fit.next = 9; // 루벤: 아래에서 바늘을 돌린다
    else Fit.shot = { x: 20, y: 0, a: 0, k: first, size: 10, o: { texture: { key: fitShot(first) } } };
  }
  const { shot } = Fit, inks = ink;
  if (shot) {
    shot.x += 230 * dt;
    if (shot.x > 175) { Fit.flare('hit', shot.x, 0, { ink, big: true }); if (Fit.skin) Fit.flare('shatter', shot.x, 0, { r: 16, ink }); Fit.shot = null; }
  }
  Fit.bolts = Fit.shot ? [Fit.shot] : [];
  Fit.marks = Fit.marks.filter(m => { const f = PAINT[m.kind], k = (m.age += dt) / f.life; if (k >= 1) return false; f.ground?.(Fit.arc, m, k, m.x, m.y); return true; });
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(image, 56 - Math.round(image.width / RES / DOT / 2), 64 - Math.round(image.height / RES / DOT), Math.round(image.width / RES / DOT), Math.round(image.height / RES / DOT));
  g.setTransform(1 / DOT, 0, 0, 1 / DOT, 56, 56);
  if (first === 'hands') for (const [turn, reach, half] of [[CONFIG.hands.shortTurn, 58, 6], [CONFIG.hands.turn, 92, 5]]) HEROES3.drawHand.call(Fit, 0, -8, TAU * (still ? .1 : Fit.time_ / turn), reach, half, TAU / turn, ink);
  for (const m of Fit.marks) PAINT[m.kind].over?.(Fit.arc, m, m.age / PAINT[m.kind].life, m.x, m.y);
  if (Fit.shot) { Fit.trail.call(Object.assign(Object.create(Fit), { tone: () => inks }), shot); const t = scene.textures.get(Fit.shotSkin(shot.o.texture.key)).getSourceImage(), w = t.width / RES, h = t.height / RES; g.drawImage(t, shot.x - w / 2, -10 - h / 2, w, h); }
  const walk = Fit.player; walk.fall = 0; Fit.dressed = false;
  Fit.drawCharms(dt);
}
$('fit-close').addEventListener('click', closeFitting);

/* ---------- 상점의 칸 ---------- */
const TABS = {
  boxes: [() => showShop(), '영혼석은 가진 캐릭터의 것만 나오고, 캐릭터 화면에서 강화할 때 씁니다. 최고급 상자에서 이미 있는 캐릭터가 나오면 영혼석 ' + BOXES.best.again + '개로 바뀝니다.'],
  today: [() => showToday(), '은실은 상자와 오늘의 선물에서 얻습니다. 의상은 겉모습과 이펙트만 바꾸고 세기는 그대로입니다. 그림을 누르면 미리 볼 수 있습니다. 날짜는 이 기기의 시계를 따릅니다.'],
  looks: [() => showLooks(), '가진 의상만 보입니다. 한 번 산 의상은 계속 가지고, 전직해도 그대로 입습니다.'],
};
function shopTab(name) {
  const moved = $(name).hidden;
  for (const k in TABS) { $(k).hidden = k !== name; $('tab-' + k).setAttribute('aria-pressed', k === name); }
  $('shop-note').textContent = TABS[name][1];
  if (testing && !['boxes', 'special'].includes(name)) $('shop-note').textContent = '관리자 모드에서 산 의상은 관리자 모드를 끄면 사라집니다. ' + TABS[name][1];
  TABS[name][0]();
  if (moved) $('shop').querySelector('.body').scrollTop = 0; // 앞 칸에서 내려 둔 만큼 내려간 채 열리지 않게 한다
}
for (const k in TABS) $('tab-' + k).addEventListener('click', () => shopTab(k));
function openShop() { $('reveal').hidden = true; closeFitting(); showShop(); shopTab(freeBanner() ? 'special' : 'boxes'); view('shop'); }
