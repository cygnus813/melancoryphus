// 상점의 상자와 의상, 캐릭터 강화. 확률과 가격은 config.js의 boxes, tiers, growth에 있다. 의상은 wardrobe.js
const TIERS = CONFIG.tiers, BOXES = CONFIG.boxes, GROW = CONFIG.growth;
const MONEY = { coins: ['코인', 'coin'], gems: ['보석', 'gem'], silver: ['은실', 'silver'] };
const svg = key => `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${iconOf(key)}</svg>`;
const comma = n => n.toLocaleString('ko-KR');
const owned = n => testing ? '무한' : comma(n);
const spend = (k, n) => { if (!testing) wallet[k] -= n; };

/* ---------- 규칙 ---------- */
const inBoxes = Object.values(TIERS).flatMap(t => t.heroes);
const missing = () => inBoxes.filter(id => !wallet.heroes[id]);
// 최고 레벨까지 더 필요한 영혼석
const room = id => { const { level, souls } = wallet.heroes[id]; return Math.max(0, (GROW.max - level) * GROW.cost - souls); };
const pickOne = list => list[Math.floor(Math.random() * list.length)];
// 확률표에서 하나를 뽑는다: [[값, 확률], ...]
function draw(table) {
  let at = Math.random() * table.reduce((sum, [, p]) => sum + p, 0);
  for (const [value, p] of table) if ((at -= p) < 0) return value;
  return table[table.length - 1][0];
}
// 지금 이 상자의 확률표: [[나올 것, 확률], ...]. 화면에 보이는 확률도 이것이다. 새 캐릭터가 확정된 차례면 하나뿐이다
function oddsOf(key) {
  const box = BOXES[key];
  if (box.sure && missing().length && wallet.misses >= box.sure - 1) return [['fresh', 1]];
  return [['any', box.any || 0], ...Object.entries(box.hero), ['souls', box.souls[0]], ['silver', box.silver[0]]].filter(([, p]) => p > 0);
}
// 상자에서 나올 것을 정한다. 아직 주지는 않는다
function rollBox(key) {
  const box = BOXES[key], what = draw(oddsOf(key));
  if (what === 'fresh') return { hero: pickOne(missing()) };
  if (TIERS[what]) return { hero: pickOne(TIERS[what].heroes) };
  if (what === 'silver') return { silver: box.silver[1] };
  const need = Object.keys(wallet.heroes).filter(room);
  if (what === 'any') {
    const id = pickOne(inBoxes);
    if (!wallet.heroes[id] || room(id)) return { hero: id };
    if (need.length) return { hero: pickOne(need) }; // 강화를 모두 마친 캐릭터면 다른 캐릭터의 영혼석을 준다
  }
  return need.length ? { souls: box.souls[1], id: pickOne(need) } : { silver: Math.max(box.souls[1], box.silver[1]) }; // 강화를 모두 마쳤으면 은실
}
// 영혼석을 준다. 최고 레벨까지 쓰고 남는 만큼은 은실로 바뀐다
function giveSouls(id, n) {
  const souls = Math.min(n, room(id));
  wallet.heroes[id].souls += souls;
  wallet.silver += n - souls;
  return { id, souls, silver: n - souls };
}
// 뽑은 것을 준다. again: 이미 있는 캐릭터면 주는 영혼석(없으면 등급대로)
function handOver(got, again) {
  if (got.hero && !wallet.heroes[got.hero]) { wallet.heroes[got.hero] = { level: 1, souls: 0, looks: wallet.early[got.hero] || [], wear: '' }; delete wallet.early[got.hero]; return { hero: got.hero }; }
  if (got.hero) return { again: true, ...giveSouls(got.hero, again || tierOf(got.hero).dupe) };
  if (got.id) return giveSouls(got.id, got.souls);
  wallet.silver += got.silver;
  return { silver: got.silver };
}
// 관리자 모드에서는 재화가 무한이라 값을 치르지 않는다
const canPay = price => testing || Object.entries(price).every(([k, n]) => wallet[k] >= n);
// 값을 치르고 상자를 연다. 결과까지 저장한 뒤에 보여 주므로 도중에 꺼도 잃지 않는다
function buyBox(key) {
  const box = BOXES[key];
  if (!canPay(box.price)) return null;
  const waiting = missing().length > 0, got = rollBox(key);
  for (const [k, n] of Object.entries(box.price)) spend(k, n);
  const out = handOver(got, box.again);
  if (box.sure) wallet.misses = out.hero || !waiting ? 0 : wallet.misses + 1;
  keep();
  return out;
}
const canGrow = id => { const h = wallet.heroes[id]; return !testing && !!h && h.level < GROW.max && h.souls >= GROW.cost; };
function growHero(id) {
  const h = wallet.heroes[id];
  if (!h || h.level >= GROW.max || !(testing || h.souls >= GROW.cost)) return false;
  if (!testing) h.souls -= GROW.cost;
  h.level++;
  keep();
  return true;
}

/* ---------- 상점 화면 ---------- */
function showShop() {
  for (const k in MONEY) $('own-' + k).textContent = owned(wallet[k]);
  const left = missing().length;
  $('boxes').innerHTML = Object.entries(BOXES).map(([key, box]) => {
    const [k, n] = Object.entries(box.price)[0];
    const label = { any: left ? '캐릭터' : `영혼석 ${box.again}개`, fresh: '새 캐릭터', souls: `영혼석 ${box.souls[1]}개`, silver: `은실 ${box.silver[1]}개` };
    const odds = oddsOf(key).map(([what, p]) => row(label[what] || `${TIERS[what].name} 캐릭터`, percent(p))).join('');
    const sure = !box.sure ? '' : `<p>${!left ? '모든 캐릭터를 모았습니다' : wallet.misses >= box.sure - 1 ? '이번에 새 캐릭터 확정!' : `새 캐릭터 확정까지 ${box.sure - wallet.misses}번`}</p>`;
    return `<div class="box">${svg(key)}<h3>${box.name}</h3>${sure}<dl>${odds}</dl><button id="buy-${key}" class="money" ${canPay(box.price) ? '' : 'disabled'}>${svg(MONEY[k][1])}${MONEY[k][0]} ${comma(n)}</button></div>`;
  }).join('');
  for (const key in BOXES) $('buy-' + key).addEventListener('click', () => openBox(key));
}
let lastBox = null, revealing = 0;
// key: 상자의 이름이나 special.js의 STALL에 있는 것
function openBox(key) {
  const out = STALL[key] ? STALL[key].buy() : buyBox(key);
  if (!out) return;
  lastBox = key;
  showShop(); if (!$('special').hidden) showSpecial();
  $('reveal-art').innerHTML = svg(key);
  $('reveal').className = 'wait';
  $('reveal').hidden = false;
  sound('charge');
  clearTimeout(revealing);
  revealing = setTimeout(() => reveal(out), calm.matches ? 0 : 700);
}
function reveal(out) {
  const name = id => CONFIG.characters[id].name, full = out.id && !out.souls, spare = out.id && out.silver ? ` 남는 ${out.silver}개는 은실로 바뀌었습니다.` : '';
  const face = out.hero || out.id;
  $('reveal').dataset.grade = '';
  if (out.look || out.decor) return revealGift(out); // 의상과 장식 (special.js)
  if (face) $('reveal-art').replaceChildren(portrait(face)); else $('reveal-art').innerHTML = svg('silver');
  $('reveal-name').textContent = out.hero ? `새 캐릭터 ${name(out.hero)}` : out.id && !full ? `${name(out.id)}의 영혼석 ${out.souls}개` : `은실 ${out.silver}개`;
  $('reveal-text').textContent = out.hero ? `${tierOf(out.hero).name} 캐릭터를 얻었습니다! 이제 고를 수 있습니다.`
    : full ? `${withSubject(name(out.id))} 이미 있고 영혼석도 더 필요하지 않아 은실로 바뀌었습니다.`
    : out.again ? `이미 있는 캐릭터라 영혼석으로 바뀌었습니다.${spare}`
    : out.id ? `지금 ${wallet.heroes[out.id].souls}개를 가지고 있습니다.${spare}` : '의상을 살 때 씁니다.';
  readyAgain();
  sound(out.hero ? 'promote' : out.id ? 'levelup' : 'potion');
}
// 결과 창의 "한 번 더"
function readyAgain() {
  const { name: box, price, can = () => true } = STALL[lastBox] || BOXES[lastBox], [k, n] = Object.entries(price)[0];
  $('reveal-again').innerHTML = `한 번 더 ${svg(MONEY[k][1])}${comma(n)}`;
  $('reveal-again').setAttribute('aria-label', `${box} 한 번 더 열기, ${MONEY[k][0]} ${comma(n)}`);
  $('reveal-again').disabled = !canPay(price) || !can();
  $('reveal').className = '';
}
$('reveal-close').addEventListener('click', () => { $('reveal').hidden = true; });
$('reveal-again').addEventListener('click', () => openBox(lastBox));

/* ---------- 캐릭터 강화 ---------- */
// 레벨마다 좋아지는 것
const growText = (id, level) => ({ [GROW.basicAt]: `기본 공격 피해 ${percent(GROW.basic)} 증가`, [GROW.ultAt]: '궁극기 열림', [GROW.specialAt]: GROW.special[id]?.text, [GROW.max]: `궁극기 게이지가 ${percent(GROW.faster)} 빨리 참` }[level] || '');
function showGrowth(id) {
  const h = wallet.heroes[id], top = h?.level >= GROW.max, level = h?.level || 1, name = CONFIG.characters[id].name;
  $('grow-next').textContent = top ? '강화를 모두 마쳤습니다' : `다음 강화: 스탯 +${percent(GROW.step)}, ${growText(id, level + 1)}`;
  $('growth-title').textContent = `${name} 강화 효과`;
  $('growth-list').innerHTML = Array.from({ length: GROW.max - 1 }, (_, i) => i + 2).map(n => `<li class="${h && n <= level ? 'have' : ''}"><b>${n}레벨</b><span>스탯 +${percent(GROW.step * (n - 1))}</span><span>${growText(id, n)}</span></li>`).join('');
  const forked = [...heroOf(id, jobOf(id)).skills, ...(promotionsOf(id, jobOf(id)).some(j => CONFIG.promotions[j].merge) ? ['orbs'] : [])].filter(k => CONFIG.forks[k]); // 원소탄은 원소술사가 되면 생긴다
  $('growth-forks').innerHTML = forked.length ? `<h3>스킬 5레벨 갈림길</h3><p class="dim">판을 하는 동안 스킬이 5레벨이 되면 둘 중 하나를 고릅니다.${CONFIG.jobs[jobOf(id)].peak ? ` 이때 ${name}의 그 스킬은 피해가 ${percent(CONFIG.jobs[jobOf(id)].peak)} 늘어납니다.` : ''}</p><dl>${forked.map(k => forkKeys(k).map(f => `<div>${svg(f)}<dt>${CARDS[f].name} (${CARDS[k].name})</dt><dd>${CARDS[f].text()}</dd></div>`).join('')).join('')}</dl>` : '';
  $('growth-ults').innerHTML = promotionsOf(id, jobOf(id)).filter(j => CONFIG.ultimates[j]).map(j => `<div><svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${iconOf(j)}</svg><dt>${CONFIG.ultimates[j].name} (${CARDS[j].name})</dt><dd>${CONFIG.ultimates[j].text}</dd></div>`).join('');
  $('grow').hidden = !h || top;
  $('grow-go').hidden = !h || top;
  $('grow-level').textContent = h ? `${h.level} / ${GROW.max}` : '';
  $('grow-pips').innerHTML = !h ? '' : Array.from({ length: GROW.max }, (_, i) => `<i class="${i < h.level ? 'on' : ''}"></i>`).join('');
  if (!h) return;
  $('grow-souls').textContent = testing ? '무한' : `${h.souls} / ${GROW.cost}`;
  $('grow-fill').style.width = (testing ? 1 : Math.min(1, h.souls / GROW.cost)) * 100 + '%';
  $('grow-go').disabled = !testing && h.souls < GROW.cost;
  $('grow-go').onclick = () => { if (growHero(id)) { sound('promote'); showHero(id); } };
}

$('growth-open').addEventListener('click', () => { $('growth').hidden = false; $('growth').scrollTop = 0; $('growth-close').focus({ preventScroll: true }); });
$('growth-close').addEventListener('click', () => { $('growth').hidden = true; $('growth-open').focus(); });

/* ---------- 의상 갈아입기: 캐릭터 이름 옆의 단추를 누를 때마다 산 의상을 차례로 입는다 ---------- */
function showWear(id) {
  const h = wallet.heroes[id], list = ['', ...(h?.looks || [])];
  const b = $('change');
  b.hidden = list.length < 2;
  b.textContent = wornBy(id)?.name || '기본 모습';
  b.setAttribute('aria-label', `의상 바꾸기, 지금은 ${b.textContent}`);
  b.onclick = () => { wearLook(id, list[(list.indexOf(h.wear) + 1) % list.length]); showHero(id); };
}
