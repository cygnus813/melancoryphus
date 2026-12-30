// 프로필: 메뉴의 명함, 프로필 화면, 상점의 장식 칸. 장식의 목록과 그림은 decor.js, 가격은 config.js의 decor
// 저장은 wallet.profile에 한다 (decor.js의 tidyProfile). 닉네임은 경쟁전의 것을 쓰고 여기에 따로 저장하지 않는다 (lobby.js의 myNick, openNick)
const KINDS = { title: '수식언', frame: '프레임', back: '배경' };
const NOBODY = '방랑자'; // 닉네임을 정하지 않았을 때

/* ---------- 규칙 ---------- */
const nickNow = () => typeof myNick === 'function' && myNick() || NOBODY;
const decorPrice = d => CONFIG.decor[d.kind === 'title' ? 'title' : 'other'][d.cost];
const hasDecor = d => d.earn ? testing || d.earn.done({ wallet, cleared, record }) : wallet.profile.have.includes(d.id);
const forSale = d => !d.earn && !d.pass;
const decorOnSale = (d, day = dayOf()) => forSale(d) && (d.season ? seasonOn(day)?.key === d.season : decorToday(d.kind, day).includes(d));
/* 오늘의 장식: 종류마다 한 바퀴 도는 동안 모두 한 번씩 판다. 날짜만으로 정하고 저장하지 않는다 (오늘의 의상과 같은 규칙) */
// 한 바퀴를 하루치씩 나눈다. 비싼 장식이 하루에 몰리지 않게 등급 순서로 돌린다
const decorDeals = {};
function dealDecor(kind, turn) {
  return decorDeals[kind + turn] ||= (() => {
    let seed = Math.abs(turn * 7919 + kind.length * 104729 + 13) % 2147483647 || 1;
    const next = () => (seed = seed * 48271 % 2147483647) / 2147483647, pool = DECOR.filter(d => d.kind === kind && forSale(d) && !d.season);
    const days = Array.from({ length: Math.ceil(pool.length / CONFIG.daily.decor[kind]) }, () => []);
    pool.map(d => [GRADES.indexOf(d.cost) + next() * .9, d]).sort((a, b) => b[0] - a[0]).forEach(([, d], i) => days[i % days.length].push(d));
    return days.map(list => [next(), list]).sort((a, b) => a[0] - b[0]).map(([, list]) => list);
  })();
}
function decorToday(kind, day = dayOf()) {
  const n = dealDecor(kind, 0).length, turn = Math.floor(day / n), list = dealDecor(kind, turn).map(a => [...a]);
  // 바퀴가 바뀔 때 어제와 겹치지 않게, 첫날에 든 어제 것을 가운데 날의 등급이 가장 가까운 것과 바꾼다. 마지막 날은 건드리지 않으므로 앞 바퀴의 마지막 날은 언제나 그대로다
  const before = dealDecor(kind, turn - 1).at(-1), rank = d => GRADES.indexOf(d.cost);
  list[0].forEach((d, i) => {
    if (!before.includes(d)) return;
    const swap = list.slice(1, -1).flatMap(a => a.map((e, j) => [Math.abs(rank(e) - rank(d)), a, j, e])).filter(([, , , e]) => !before.includes(e)).sort((a, b) => a[0] - b[0])[0];
    if (swap) { list[0][i] = swap[3]; swap[1][swap[2]] = d; }
  });
  return list[day - turn * n];
}
const canBuyDecor = d => !hasDecor(d) && (decorOnSale(d) || testing && forSale(d)) && canPay({ silver: decorPrice(d) });
// 팔지 않는 장식도 이것으로 준다 (패스 보상). 이미 있으면 false
function giveDecor(id) {
  const d = DECOR.find(v => v.id === id);
  if (!d || d.earn || hasDecor(d)) return false;
  wallet.profile = tidyProfile({ ...wallet.profile, have: [...wallet.profile.have, id] }); // 순서를 저장 형식에 맞춘다
  keep();
  return true;
}
function buyDecor(d) {
  if (!canBuyDecor(d)) return false;
  spend('silver', decorPrice(d));
  giveDecor(d.id);
  wearDecor(d.kind, d.id); // 사면 바로 쓴다
  return true;
}
// 장식을 쓴다. id가 비면 벗는다. kind가 face면 초상화 '캐릭터/의상'
function wearDecor(kind, id) { wallet.profile[kind] = id; keep(); if (kind === 'title' || kind === 'frame') Ranks.dress(true); } // 순위표의 수식언과 프레임도 바꾼다 (lobby.js)
// 초상화를 고르지 않았으면 지금 고른 캐릭터와 입은 의상을 따라간다
const myFace = () => wallet.profile.face || faceKey(`${scene.who}/${wallet.heroes[scene.who]?.wear || ''}`);
// 순위표에 함께 보내는 것. 짧은 글자만 보내고, 받는 쪽은 모르는 글자를 빈 것으로 본다
const myDecor = () => ({ title: wallet.profile.title, frame: wallet.profile.frame });

/* ---------- 명함 ---------- */
// 수식언 글자. 순위표에서도 쓴다
function titleText(id) {
  const d = decorOf('title', id), el = document.createElement('span');
  el.className = 'epithet ' + (d?.cost || '');
  el.textContent = d?.name || '';
  return el;
}
// 프레임을 두른 얼굴. key는 '캐릭터/의상'. 순위표에서도 쓴다
const framed = (key, frame) => DecorArt.avatar(key, frame);
// try: 아직 쓰지 않는 장식을 입혀 본 모습 { title, frame, back }
function nameCard(tried = {}) {
  const p = { ...wallet.profile, ...tried }, card = document.createElement('div'), text = document.createElement('div');
  card.className = 'namecard' + (['title', 'frame', 'back'].every(k => p[k] === 'dev-' + k) ? ' dev' : ''); // 개발자 전용 세트를 모두 쓰면 빛난다
  const nick = Object.assign(document.createElement('b'), { textContent: nickNow() });
  const facts = Object.assign(document.createElement('small'), { textContent: `승리 ${comma(record.wins)} · 캐릭터 ${Object.keys(wallet.heroes).length}명` });
  text.append(titleText(p.title), nick, facts);
  card.append(DecorArt.backdrop(p.back), framed(myFace(), p.frame), text);
  return card;
}
// 메뉴 왼쪽 위의 작은 명함
function showBadge() {
  const text = document.createElement('span'), nick = Object.assign(document.createElement('b'), { textContent: nickNow() });
  text.append(titleText(wallet.profile.title), nick);
  $('menu-profile').replaceChildren(framed(myFace(), wallet.profile.frame), text);
  $('menu-profile').setAttribute('aria-label', `프로필, ${text.textContent}`);
}
$('menu-profile').addEventListener('click', () => view('profile'));

/* ---------- 장식 한 칸 ---------- */
// 장식의 그림. 프레임은 내 초상화에 둘러 보여 준다
const decorArt = d => d.kind === 'title' ? titleText(d.id) : d.kind === 'frame' ? framed(myFace(), d.id) : DecorArt.backdrop(d.id);
function pickRow(root, kinds, now, act) {
  root.replaceChildren(...Object.entries(kinds).map(([k, name]) => {
    const b = Object.assign(document.createElement('button'), { textContent: name, id: `${root.id}-${k}` });
    b.setAttribute('aria-pressed', k === now);
    b.addEventListener('click', () => { act(k); $(b.id).focus(); });
    return b;
  }));
}

/* ---------- 프로필 화면 ---------- */
let faceKind = 'face';
function showProfile() {
  const p = wallet.profile, again = (kind, id) => { wearDecor(kind, id); showProfile(); };
  $('profile-card').replaceChildren(nameCard());
  $('profile-nick').hidden = typeof openNick !== 'function';
  pickRow($('profile-kinds'), { face: '초상화', ...KINDS }, faceKind, k => { faceKind = k; showProfile(); });
  const cell = (id, art, name, note, open = true) => {
    const b = document.createElement('button');
    b.id = `use-${faceKind}-${id}`; b.className = 'pickcell'; b.disabled = !open;
    b.setAttribute('aria-pressed', p[faceKind] === id);
    if (art) b.append(art);
    if (name) b.append(Object.assign(document.createElement('b'), { textContent: name }));
    if (note) b.append(Object.assign(document.createElement('small'), { textContent: note }));
    b.addEventListener('click', () => { again(faceKind, id); $(b.id)?.focus({ preventScroll: true }); });
    return b;
  };
  let cells;
  if (faceKind === 'face') {
    const { who } = scene, wear = wallet.heroes[who]?.wear || '';
    cells = [cell('', framed(faceKey(`${who}/${wear}`), p.frame), '자동', '고른 캐릭터를 따라감'), ...IDS.filter(id => wallet.heroes[id]).flatMap(id => ['', ...wallet.heroes[id].looks].map(look => cell(`${id}/${look}`, framed(`${id}/${look}`, p.frame), CONFIG.characters[id].name, lookOf(id, look)?.name || '기본 모습')))];
  } else {
    const list = DECOR.filter(d => d.kind === faceKind), mine = list.filter(hasDecor), locked = list.filter(d => d.earn && !hasDecor(d)), title = faceKind === 'title';
    cells = [cell('', title ? null : faceKind === 'frame' ? framed(myFace(), '') : DecorArt.backdrop(''), title ? '없음' : '기본'),
      ...mine.map(d => cell(d.id, decorArt(d), title ? '' : d.name)), ...locked.map(d => cell(d.id, decorArt(d), title ? '' : d.name, d.earn.text, false))];
  }
  $('profile-list').className = 'pickcells ' + faceKind;
  $('profile-list').replaceChildren(...cells);
  $('profile-shop').hidden = faceKind === 'face';
  $('profile-shop').textContent = '오늘의 장식 보기';
}
$('profile-shop').addEventListener('click', () => { tryOn = null; openShop(); shopTab('decor'); });
$('profile-nick').addEventListener('click', () => Ranks.on && !testing ? openNick() : openRival()); // 로그인하지 않았으면 경쟁전 화면이 안내한다

/* ---------- 상점의 장식 칸 ---------- */
let decorDay = 0, tryOn = null; // tryOn: 눌러서 입혀 본 장식
function decorCard(d, limited) {
  const have = hasDecor(d), on = wallet.profile[d.kind] === d.id, grade = CONFIG.looks[d.cost], price = decorPrice(d);
  const box = Object.assign(document.createElement('div'), { className: `look ${d.cost}` }), see = document.createElement('button'), b = document.createElement('button');
  see.className = 'see'; see.id = 'see-' + d.id;
  see.setAttribute('aria-label', `${d.name} 입혀 보기`);
  see.setAttribute('aria-pressed', tryOn === d);
  see.append(decorArt(d));
  see.addEventListener('click', () => { tryOn = d; showDecor(); $(see.id)?.focus({ preventScroll: true }); });
  box.innerHTML = `<span class="grade">${limited ? `${KINDS[d.kind]} · ${grade.name}` : grade.name + (d.season ? ` · ${CONFIG.seasons[d.season].name}` : '')}</span>`;
  box.append(see);
  if (d.kind !== 'title') box.append(Object.assign(document.createElement('b'), { textContent: d.name }));
  b.id = 'decor-' + d.id; b.className = 'money';
  b.setAttribute('aria-pressed', on);
  b.setAttribute('aria-label', `${KINDS[d.kind]} ${d.name}, ${have ? on ? '벗기' : '쓰기' : `은실 ${price}`}`);
  if (have) b.textContent = on ? '쓰는 중' : '쓰기'; else b.innerHTML = `${svg('silver')}은실 ${price}`;
  b.disabled = !have && !canBuyDecor(d);
  b.addEventListener('click', () => {
    if (have) wearDecor(d.kind, on ? '' : d.id); else if (buyDecor(d)) sound('promote');
    tryOn = null; showDecor(); $(b.id)?.focus({ preventScroll: true });
  });
  box.append(b);
  return box;
}
function showDecor() {
  const day = decorDay = dayOf(), season = seasonOn(day);
  $('own-silver').textContent = owned(wallet.silver);
  $('decor-card').replaceChildren(nameCard(tryOn ? { [tryOn.kind]: tryOn.id } : {}));
  $('decor-say').textContent = tryOn ? `${tryOn.name}: 입혀 본 모습입니다` : '지금 내 프로필입니다. 그림을 누르면 입혀 볼 수 있습니다';
  const shelf = (title, note) => { const head = Object.assign(document.createElement('div'), { className: 'shelf' }); head.innerHTML = `<h3>${title}</h3><span>${note}</span>`; return head; };
  const cards = (list, limited) => { const grid = Object.assign(document.createElement('div'), { className: 'looks' }); grid.append(...list.map(d => decorCard(d, limited))); return grid; };
  // 수식언, 프레임, 배경을 제목을 달아 나누어 보여 준다. 몇 개뿐인 시즌 한정은 나누지 않고 카드에 종류를 적는다
  const split = list => kinds.flatMap(k => { const some = list.filter(d => d.kind === k); return some.length ? [Object.assign(document.createElement('h4'), { className: 'kind', textContent: KINDS[k] }), cards(some)] : []; });
  const kinds = Object.keys(KINDS), byKind = (a, b) => kinds.indexOf(a.kind) - kinds.indexOf(b.kind) || GRADES.indexOf(b.cost) - GRADES.indexOf(a.cost), left = season && season.last - day;
  const limited = DECOR.filter(d => forSale(d) && d.season && d.season === season?.key);
  $('decor-list').replaceChildren(
    shelf('오늘의 장식', `<span class="until">${untilNight()}</span> 뒤에 바뀜`), ...split(kinds.flatMap(k => decorToday(k, day)).sort(byKind)),
    ...(limited.length ? [shelf(`${season.name} 한정`, `${monthDay(season.last)}까지${left ? `, ${left}일 남음` : ', 오늘이 마지막'}`), cards(limited.sort(byKind), true)] : []),
    ...(testing ? [shelf('모든 장식', '관리자 모드에서만 보임'), ...split(DECOR.filter(d => forSale(d) && !decorOnSale(d)).sort(byKind))] : []));
}
// 켜 둔 채 자정이 지나면 새로 보여 준다
setInterval(() => {
  if ($('shop').hidden || $('decor').hidden || document.hidden) return;
  if (dayOf() !== decorDay) { tryOn = null; showDecor(); } else { const el = $('decor-list').querySelector('.until'); if (el) el.textContent = untilNight(); }
}, 20000);
TABS.decor = [() => showDecor(), '장식은 날마다 바뀌고, 며칠에 걸쳐 모두 한 번씩 나옵니다. 프로필에 보이는 것이라 세기는 그대로입니다. 한 번 산 장식은 계속 가집니다. 조건을 채우면 그냥 받는 수식언과 배경은 프로필 화면에 있습니다.'];
$('tab-decor').addEventListener('click', () => { tryOn = null; shopTab('decor'); });
