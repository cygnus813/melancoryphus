// 쿠폰: 키워드를 넣으면 보상을 한 번 준다. 키워드는 어디에도 적지 않는다
// 키워드 -> 열쇠(PBKDF2) -> 자국(SHA-256). 여기에는 자국만 있다. 새 자국은 game/stage69-coupon-tests/mark.js로 만든다
// 쿠폰 하나 = { name, mark(자국), until?([해, 달, 날], 그날까지), gift: { coins?, gems?, silver?, decor?: [장식 id], heroes?: [캐릭터 id] } }
// 받은 쿠폰의 이름표(왼쪽의 글자)는 wallet.coupons에 저장되므로 바꾸지 않는다. 키워드를 바꾸려면 mark만 바꾼다. 이미 받은 사람은 다시 받지 못한다
const COUPONS = {
  hello: { name: '환영 쿠폰', mark: '7vdrAfi2YxjGJhVHSQEGj7CXpw2SN4g1nKu9lHQaDhc=', gift: { coins: 1000, gems: 20 } },
  newyear27: { name: '새해 쿠폰', mark: 'KfnXHecYOFVTYFOXhfK0qfWYYpGc4cWVpnaApOgElYI=', until: [2027, 1, 31], gift: { gems: 60, silver: 100 } },
  dev: { name: '개발자 쿠폰', mark: 'nmEBPQ2xNGJQ2Yaor/58W0403DXqnKXP3pdzDpupooQ=', gift: { decor: ['dev-title', 'dev-frame', 'dev-back'] } },
  back1231: { name: '복구 쿠폰', mark: '442neeLQ1tRC8/29ATpRGEl98jhpJw9LcwyvvjhFxTw=', gift: { heroes: ['ruben', 'melissa', 'nerissa'] } }, // 12월 31일에 사라진 캐릭터
};
const COUPON_KEY = { salt: 'NXw4fNftdlGuHBHN5oNZHg==', rounds: 600000 };
// 띄어쓰기, 줄표, 대문자와 소문자는 가리지 않는다. 맥에서 넣은 한글도 같은 글자로 맞춘다
const plainCoupon = text => text.normalize('NFKC').replace(/[\s-]/g, '').toUpperCase();
async function markOf(text) {
  const raw = await crypto.subtle.importKey('raw', new TextEncoder().encode(plainCoupon(text)), 'PBKDF2', false, ['deriveBits']);
  const key = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: toBytes(COUPON_KEY.salt), iterations: COUPON_KEY.rounds }, raw, 256);
  return toText(await crypto.subtle.digest('SHA-256', key));
}

/* ---------- 규칙 ---------- */
const usedCoupon = id => wallet.coupons.includes(id);
const couponOver = c => !!c.until && new Date() >= new Date(c.until[0], c.until[1] - 1, c.until[2] + 1);
const decorById = id => DECOR.find(d => d.id === id);
// 보상을 주고 받은 쿠폰으로 적는다. 한 번에 저장하므로 도중에 꺼도 하나만 남지 않는다. 줄 수 없으면 까닭을 돌려준다
function takeCoupon(id) {
  const c = COUPONS[id], { decor = [], heroes = [], ...money } = c.gift;
  if (testing) return '관리자 모드를 끄면 쿠폰을 쓸 수 있습니다.';
  if (usedCoupon(id)) return `${c.name}은 이미 받았습니다.`;
  if (couponOver(c)) return `${c.name}은 기간이 끝났습니다.`;
  if (!decor.every(decorById)) return '아직 받을 수 없는 쿠폰입니다. 게임을 새로 고친 뒤 다시 해 보세요.';
  if (heroes.length && heroes.every(k => wallet.heroes[k])) return `${c.name}으로 받을 캐릭터가 이미 모두 있습니다. 쿠폰은 쓰지 않았습니다.`;
  for (const k of heroes) if (!wallet.heroes[k]) { wallet.heroes[k] = { level: 1, souls: 0, looks: wallet.early[k] || [], wear: '' }; delete wallet.early[k]; }
  for (const k in money) wallet[k] += money[k];
  wallet.profile = tidyProfile({ ...wallet.profile, have: [...wallet.profile.have, ...decor] });
  wallet.coupons.push(id);
  keep();
  return '';
}

/* ---------- 화면 ---------- */
function sayCoupon(text) { $('coupon-say').textContent = text; }
function showCoupon() {
  $('coupon-had').hidden = !wallet.coupons.length;
  $('coupon-list').textContent = wallet.coupons.map(id => COUPONS[id]?.name || '지난 쿠폰').join(', ');
}
function showGift(id) {
  const { name, gift: { decor = [], heroes = [], ...money } } = COUPONS[id], list = decor.map(decorById), worn = Object.fromEntries(list.map(d => [d.kind, d.id]));
  $('coupon-name').textContent = `${name} 보상을 받았습니다`;
  $('coupon-money').replaceChildren(...Object.entries(money).map(([k, n]) => Object.assign(document.createElement('span'), { className: 'money', innerHTML: `${svg(MONEY[k][1])}${MONEY[k][0]} ${comma(n)}` })));
  $('coupon-card').replaceChildren(...(list.length ? [nameCard(worn)] : []), ...heroes.map(k => portrait(k)));
  $('coupon-decor').textContent = [...heroes.map(k => CONFIG.characters[k].name), ...list.map(d => `${KINDS[d.kind]} "${d.name}"`)].join(', ');
  $('coupon-wear').hidden = !list.length;
  $('coupon-wear').textContent = '바로 쓰기'; $('coupon-wear').disabled = false;
  $('coupon-wear').onclick = () => {
    for (const d of list) if (hasDecor(d)) wearDecor(d.kind, d.id);
    $('coupon-wear').textContent = '프로필에 쓰는 중'; $('coupon-wear').disabled = true;
    sound('promote');
  };
  $('coupon-gift').hidden = false;
  $('coupon-gift').scrollIntoView({ block: 'nearest' });
}
function openCoupon() {
  $('coupon-in').value = ''; $('coupon-gift').hidden = true;
  sayCoupon(''); showCoupon();
  view('coupon');
}
async function enterCoupon() {
  const text = $('coupon-in').value, go = $('coupon-go');
  if (go.disabled) return;
  $('coupon-gift').hidden = true;
  if (!plainCoupon(text)) return sayCoupon('쿠폰 키워드를 넣어 주세요.');
  if (testing) return sayCoupon('관리자 모드를 끄면 쿠폰을 쓸 수 있습니다.');
  go.disabled = true; sayCoupon('확인하는 중입니다.');
  try {
    const mark = await markOf(text), id = Object.keys(COUPONS).find(k => COUPONS[k].mark === mark), no = id ? takeCoupon(id) : '없는 쿠폰입니다. 글자를 다시 확인해 주세요.';
    sayCoupon(no);
    if (!no) { $('coupon-in').value = ''; showGift(id); showCoupon(); sound('promote'); }
  } catch { sayCoupon('이 브라우저에서는 쿠폰을 확인할 수 없습니다.'); }
  go.disabled = false;
}
$('show-coupon').addEventListener('click', openCoupon);
$('coupon-go').addEventListener('click', enterCoupon);
$('coupon-in').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) enterCoupon(); });
