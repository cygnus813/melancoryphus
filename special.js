// 상점의 "특별" 칸: 기간 한정 상자, 의상 상자, 영혼의 등불, 행운의 부적. 값과 확률은 config.js의 banners와 special
// 저장은 wallet.banner(상자마다 연 횟수)와 wallet.luck(가진 부적). 뽑은 것을 보여 주는 창은 shop.js의 reveal
// 의상의 새 조각 (skinfx.js의 CHARMS). skins2.js의 의상이 쓴다
Object.assign(CHARMS, {
  gull: ['3...3', '33.33', '.323.', '..2..'],
  spark: ['..33.', '.32..', '33333', '..23.', '.23..'],
  note: ['..33.', '..3.3', '..2..', '222..', '.22..'],
});
/* ---------- 그림 ---------- */
Object.assign(EFFECTS, {
  dawn: { ink: { l: '#ffd98a', L: '#f0963c', D: '#b8562c', m: '#7cc4f8', k: '#ffffff', K: '#17131c', b: '#1f3f7c' }, art: EFFECTS.best.art },
  dress: { ink: { l: '#8fe8dc', L: '#36a098', D: '#1f6c70', m: '#f4f0ff', k: '#ffffff', K: '#17131c', b: '#123c44' }, art: EFFECTS.best.art },
  lamp: { ink: { y: '#ffd75a', Y: '#b8782a', a: '#2fa587', b: '#7cebc8', c: '#c4fbe8', w: '#ffffff', k: '#3a2a18' }, art: ['....yy....', '...y..Y...', '..yyyyYY..', '.kyyyyYYk.', '.y..b...Y.', '.y.bcb..Y.', '.ybcwcb.Y.', '.ybcwwcbY.', '.yabcwcbY.', '.y.abbb.Y.', '.kyyyyYYk.', '..yyyyYY..', '...kkkk...'] },
  luck: { ink: { y: '#ffe89a', Y: '#e0a83c', d: '#9a6a1c', r: '#3f86d2', R: '#28589c', w: '#ffffff', k: '#2a1c10' }, art: ['....rr....', '...r..R...', '....rR....', '.kyyyyyYk.', '.yyddddYY.', '.yywddyYY.', '.yydwddYY.', '.yyddwdYY.', '.yydddwYY.', '.kyyyyYYk.', '...rrRR...', '...r.rR...', '..rr.rRR..', '..r..r.R..'] },
});
Object.assign(BORROW, { dawn: 'dawn', dress: 'dress', lamp: 'lamp', luck: 'luck' });

/* ---------- 기간 한정 상자의 규칙 ---------- */
// 지금 열린 상자: { key, last(마지막 날), ...config.js의 값 }
function bannerOn(day = dayOf()) {
  const at = ([y, m, d]) => Date.UTC(y, m - 1, d) / DAY;
  for (const [key, b] of Object.entries(CONFIG.banners)) if (day >= at(b.from) && day <= at(b.to)) return { ...b, key, last: at(b.to) };
  return null;
}
const bannerLog = key => wallet.banner[key] || { opens: 0, dry: 0 };
const freeBanner = () => { const b = bannerOn(); return !!b && !bannerLog(b.key).opens; };
const lookBy = (id, key) => ({ id, costume: lookOf(id, key) });
// 이 상자의 한정 의상과 장식 가운데 아직 없는 것: [[것, 확률], ...]
const leftLooks = b => b.looks.map(([id, key, p]) => [{ look: lookBy(id, key) }, p]).filter(([v]) => !hasLook(v.look.id, v.look.costume));
const leftDecor = b => b.decor.map(([id, p]) => [{ decor: DECOR.find(d => d.id === id) }, p]).filter(([v]) => !hasDecor(v.decor));
const sumOf = table => table.reduce((sum, row) => sum + row.at(-1), 0);
const sureLook = b => bannerLog(b.key).dry >= b.sure - 1 && leftLooks(b).length > 0;
// 지금의 확률표: [[나올 것, 확률], ...]. 화면에 보이는 확률도 이것이다
function bannerOdds(b) {
  const share = (list, all, spare) => { const total = sumOf(all), have = sumOf(list); return have ? list.map(([v, p]) => [v, p / have * total]) : [[{ silver: spare }, total]]; };
  const looks = leftLooks(b);
  if (sureLook(b)) return share(looks, [[1]], 0);
  return [[{ hero: b.hero[0] }, b.hero[1]], [{ others: true }, b.others], ...share(looks, b.looks, b.spare.looks), ...share(leftDecor(b), b.decor, b.spare.decor), [{ souls: b.souls[1] }, b.souls[0]], [{ silver: b.silver[1] }, b.silver[0]]];
}
function openBanner() {
  const b = bannerOn();
  if (!b || !(freeBanner() || canPay(b.price))) return null;
  const log = bannerLog(b.key), had = leftLooks(b).length > 0; let got = draw(bannerOdds(b));
  if (log.opens) for (const [k, n] of Object.entries(b.price)) spend(k, n);
  if (got.others) got = { hero: pickOne(inBoxes.filter(id => id !== b.hero[0])) };
  if (got.souls) { // 강화할 데가 남은 캐릭터의 것. 확률이 높은 캐릭터가 있으면 그 캐릭터부터
    const need = Object.keys(wallet.heroes).filter(room), first = b.hero[0];
    got = need.length ? { souls: got.souls, id: need.includes(first) ? first : pickOne(need) } : { silver: Math.max(got.souls, b.silver[1]) };
  }
  let out = got;
  if (got.look) giveLook(got.look.id, got.look.costume);
  else if (got.decor) giveDecor(got.decor.id);
  else out = handOver(got, b.again);
  wallet.banner[b.key] = { opens: log.opens + 1, dry: got.look || !had ? 0 : log.dry + 1 };
  keep();
  return out;
}

/* ---------- 특별한 물건의 규칙 ---------- */
const SPECIAL = CONFIG.special;
// 의상 상자: 상점에서 파는 의상 가운데 아직 없는 것만. 다 모은 등급의 확률은 남은 등급이 나눠 가진다
function dressOdds() {
  const left = GRADES.map(g => [g, DAILY.filter(v => v.costume.cost === g && !hasLook(v.id, v.costume))]).filter(([, list]) => list.length), total = left.reduce((sum, [g]) => sum + SPECIAL.looks.odds[g], 0);
  return left.map(([g, list]) => [{ grade: g, list }, SPECIAL.looks.odds[g] / total]);
}
function openDress() {
  const odds = dressOdds();
  if (!odds.length || !canPay(SPECIAL.looks.price)) return null;
  const look = pickOne(draw(odds).list);
  spend('gems', SPECIAL.looks.price.gems);
  giveLook(look.id, look.costume);
  keep();
  return { look };
}
// 영혼의 등불: 고른 캐릭터의 영혼석
let lampFor = '';
const lampHeroes = () => IDS.filter(id => wallet.heroes[id] && room(id));
function buyLamp(id) {
  if (!lampHeroes().includes(id) || !canPay(SPECIAL.lamp.price)) return null;
  spend('coins', SPECIAL.lamp.price.coins);
  const out = giveSouls(id, SPECIAL.lamp.souls);
  keep();
  return out;
}
// 행운의 부적: 다음 판의 코인이 두 배. 판이 끝날 때(settleRun) 하나를 쓴다. 다인 플레이와 경쟁전은 settleRun의 이 자리를 지나지 않는다
function buyLuck() {
  if (testing || wallet.luck >= SPECIAL.luck.most || !canPay(SPECIAL.luck.price)) return false;
  spend('gems', SPECIAL.luck.price.gems);
  wallet.luck++;
  keep();
  return true;
}
function useLuck(s) {
  s.lucky = 0;
  if (testing || !wallet.luck || s.purse.coins < SPECIAL.luck.least) return;
  wallet.luck--;
  s.lucky = s.purse.coins * (SPECIAL.luck.times - 1);
  s.purse.coins += s.lucky; // 바로 뒤의 bank가 저장한다
}

// 상자처럼 여는 것 (shop.js의 openBox). dawn 같은 기간 한정 상자는 이름마다 하나
const STALL = { dress: { ...SPECIAL.looks, buy: openDress, can: () => dressOdds().length > 0 } };
for (const [key, b] of Object.entries(CONFIG.banners)) STALL[key] = { ...b, buy: () => bannerOn()?.key === key ? openBanner() : null, can: () => bannerOn()?.key === key };

/* ---------- 결과 창 ---------- */
function revealGift({ look, decor }) {
  const cost = look ? look.costume.cost : decor.cost, who = look && CONFIG.characters[look.id].name;
  $('reveal-art').replaceChildren(look ? portrait(look.id, look.costume) : decorArt(decor));
  $('reveal-name').textContent = (look ? look.costume : decor).name;
  $('reveal-text').textContent = `${look ? who + '의 ' : ''}${CONFIG.looks[cost].name} ${look ? '의상을' : withObject(KINDS[decor.kind])} 얻었습니다! ${!look ? '프로필에서 쓸 수 있습니다.' : wallet.heroes[look.id] ? '옷장에서 입을 수 있습니다.' : `${who} 캐릭터를 얻으면 입을 수 있습니다.`}`;
  $('reveal').dataset.grade = cost;
  readyAgain();
  sound('promote');
}

/* ---------- 화면 ---------- */
const priceTag = price => { const [k, n] = Object.entries(price)[0]; return `${svg(MONEY[k][1])}${MONEY[k][0]} ${comma(n)}`; };
let lampSay = '';
function showSpecial() {
  for (const k in MONEY) $('own-' + k).textContent = owned(wallet[k]);
  const b = bannerOn(), root = $('special'), shelf = (title, note) => { const el = document.createElement('div'); el.className = 'shelf'; el.innerHTML = `<h3>${title}</h3><span>${note}</span>`; return el; };
  root.replaceChildren(...(b ? [bannerCard(b), shelf('이 상자에서만 나오는 것', '그림을 누르면 미리 볼 수 있습니다'), bannerGoods(b)] : []), shelf('특별한 물건', '늘 살 수 있습니다'), stallCards());
  $('tab-special').classList.toggle('free', freeBanner());
}
function bannerCard(b) {
  const el = document.createElement('div'), stage = document.createElement('div'), text = document.createElement('div'), free = freeBanner(), left = b.last - dayOf(), log = bannerLog(b.key), [who, key] = b.looks[0];
  el.className = 'banner'; stage.className = 'stage'; text.className = 'facts';
  stage.append(DecorArt.backdrop(b.back), ...b.looks.slice(0, 2).map(([id, k]) => portrait(id, lookOf(id, k))));
  const name = ({ hero, others, look, decor, souls, silver }) => hero ? `<b>${CONFIG.characters[hero].name}</b> 확률 증가` : others ? '다른 캐릭터' : look ? `<b>${look.costume.name}</b> 의상` : decor ? `<b>${decor.name}</b> ${KINDS[decor.kind]}` : souls ? `영혼석 ${souls}개` : `은실 ${silver}개`;
  const sure = !leftLooks(b).length ? '한정 의상을 모두 모았습니다' : sureLook(b) ? '이번에 한정 의상 확정!' : `한정 의상 확정까지 ${b.sure - log.dry}번`;
  text.innerHTML = `<div class="shelf"><h3>${b.name}</h3><span>${monthDay(b.last)}까지${left ? `, ${left}일 남음` : ', 오늘이 마지막'}</span></div><p>${sure}</p><dl>${bannerOdds(b).map(([v, p]) => row(name(v), percent(p))).join('')}</dl><button id="buy-${b.key}" class="money" ${free || canPay(b.price) ? '' : 'disabled'}>${free ? '첫 번째는 무료로 열기' : priceTag(b.price)}</button>`;
  el.append(stage, text);
  text.querySelector('button').addEventListener('click', () => openBox(b.key));
  return el;
}
// 한정 의상과 장식. 이미 얻은 것은 여기서 바로 입고 쓴다
function bannerGoods(b) {
  const grid = Object.assign(document.createElement('div'), { className: 'looks' });
  grid.append(...b.looks.map(([id, key]) => lookCard(lookBy(id, key), showSpecial)), ...b.decor.map(([id]) => {
    const d = DECOR.find(v => v.id === id), have = hasDecor(d), on = wallet.profile[d.kind] === d.id, box = Object.assign(document.createElement('div'), { className: `look gift ${d.cost}` }), use = Object.assign(document.createElement('button'), { id: 'use-' + d.id, className: 'money', textContent: have ? on ? '쓰는 중' : '쓰기' : '상자에서 나옴', disabled: !have });
    box.innerHTML = `<span class="grade">${CONFIG.looks[d.cost].name}</span><div class="see"></div>${d.kind === 'title' ? '' : `<b>${d.name}</b>`}<span class="dim">${KINDS[d.kind]}</span>`;
    box.querySelector('.see').append(decorArt(d));
    use.addEventListener('click', () => { wearDecor(d.kind, on ? '' : d.id); showSpecial(); $(use.id).focus({ preventScroll: true }); });
    box.append(use);
    return box;
  }));
  return grid;
}
function stallCards() {
  const { looks, lamp, luck } = SPECIAL, grid = document.createElement('div'), odds = dressOdds(), heroes = lampHeroes();
  grid.className = 'stall';
  if (!heroes.includes(lampFor)) lampFor = heroes.includes(scene?.who) ? scene.who : heroes[0] || '';
  const h = wallet.heroes[lampFor], box = (key, title, inner, price, can, label) => `<div class="box">${svg(key)}<h3>${title}</h3>${inner}<button id="buy-${key}" class="money" ${can ? '' : 'disabled'}>${label || priceTag(price)}</button></div>`;
  grid.innerHTML = box('dress', looks.name, `<p>아직 없는 의상 하나. 기간 한정 의상은 나오지 않습니다</p><dl>${odds.map(([v, p]) => row(`${CONFIG.looks[v.grade].name} 의상`, percent(p))).join('')}</dl>`, looks.price, odds.length && canPay(looks.price), odds.length ? '' : '의상을 모두 모았습니다')
    + box('lamp', lamp.name, `<p>고른 캐릭터의 영혼석 ${lamp.souls}개</p>${lampFor ? `<div class="chooser"><button id="lamp-prev" aria-label="앞 캐릭터">&lt;</button><span><b>${CONFIG.characters[lampFor].name}</b><small role="status">${lampSay || `영혼석 ${h.souls}개, 강화 ${h.level}레벨`}</small></span><button id="lamp-next" aria-label="다음 캐릭터">&gt;</button></div>` : ''}`, lamp.price, lampFor && canPay(lamp.price), lampFor ? '' : '강화를 모두 마쳤습니다')
    + box('luck', luck.name, `<p>다음 판에서 번 코인이 ${luck.times}배가 됩니다. 코인을 ${luck.least}개 이상 번 판이 끝나면 하나를 씁니다. 경쟁전과 다인 플레이에서는 쓰지 않습니다</p><dl>${row('가진 부적', `${wallet.luck}개`)}</dl>`, luck.price, !testing && canPay(luck.price) && wallet.luck < luck.most, testing ? '관리자 모드에서는 쓰지 않음' : '');
  lampSay = '';
  const on = (id, act) => grid.querySelector('#' + id)?.addEventListener('click', () => { act(); showSpecial(); $(id)?.focus({ preventScroll: true }); });
  const turn = n => () => { lampFor = heroes[(heroes.indexOf(lampFor) + n + heroes.length) % heroes.length]; };
  grid.querySelector('#buy-dress').addEventListener('click', () => openBox('dress'));
  on('lamp-prev', turn(-1)); on('lamp-next', turn(1));
  on('buy-lamp', () => { const out = buyLamp(lampFor); if (out) { lampSay = `${out.souls}개를 받아 ${wallet.heroes[lampFor].souls}개`; sound('levelup'); } });
  on('buy-luck', () => { if (buyLuck()) sound('potion'); });
  return grid;
}
TABS.special = [() => showSpecial(), '한정 상자에서 이미 있는 캐릭터가 나오면 영혼석 100개로 바뀝니다. 이미 얻은 한정 의상과 장식은 다시 나오지 않습니다. 의상과 장식은 세기를 바꾸지 않습니다. 날짜는 이 기기의 시계를 따릅니다.'];
$('tab-special').addEventListener('click', () => shopTab('special'));
