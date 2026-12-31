// 플레이어 레벨, 누적 기록, 액티브 아이템. 화면과 메뉴의 버튼도 여기서 만든다 (모양은 growth.css)
// 저장: wallet.player = { xp: 지금까지 얻은 경험치, got: 보상을 받은 레벨까지, item: 고른 아이템 }, wallet.life = 지금까지의 합계 { kills, elites, bosses, coins, gems, time, plays, wins }
// 저장 형식과, 이 판이 나오기 전부터 한 사람의 시작 레벨은 game.js의 tidyPlayer, tidyLife, seedGrowth에 있다. 숫자는 config.js의 account

/* ---------- 레벨 ---------- */
const PLAYER = CONFIG.account, ITEMS = PLAYER.items, ITEM_IDS = Object.keys(ITEMS);
function playerLevel(xp = wallet.player.xp) {
  let level = 1;
  while (level < PLAYER.max && xp >= xpFor(level + 1)) level++;
  return { level, xp };
}
const hasItem = id => testing || playerLevel().level >= ITEMS[id].at;
// 고른 아이템. 고른 적이 없으면 열린 것 중 첫 번째
const itemNow = () => { const { item } = wallet.player; return item && hasItem(item) ? item : ITEM_IDS.find(hasItem) || ''; };

const Growth = (() => {
  const el = (tag, cls = '', text = '') => Object.assign(document.createElement(tag), { className: cls, textContent: text });

  /* ---------- 보상 ---------- */
  // 레벨마다 하나. [종류, 수나 장식의 이름]들. 아이템은 레벨만 되면 열리므로 여기에 없다
  function prizesAt(level) {
    const { decor, silver } = PLAYER.prizes, i = level % 4;
    if (decor[level]) return decor[level].map(id => ['decor', id]);
    if (ITEM_IDS.some(id => ITEMS[id].at === level)) return [];
    if (level % 5 === 0) return [['silver', silver + level]];
    return [i === 1 ? ['gems', 5 + Math.floor(level / 5)] : i === 3 ? ['souls', 10 + Math.floor(level / 10) * 2] : ['coins', 200 + level * 10]];
  }
  const decorName = id => { const d = DECOR.find(v => v.id === id); return `${KINDS[d.kind]} "${d.name}"`; };
  function give(kind, n) {
    if (kind === 'decor') { giveDecor(n); return [decorName(n), 1]; }
    if (kind !== 'souls') { wallet[kind] += n; return [MONEY[kind][0], n]; }
    const id = wallet.heroes[scene?.who] && room(scene.who) ? scene.who : Object.keys(wallet.heroes).find(room);
    if (!id) { wallet.silver += n; return ['은실', n]; }
    const got = giveSouls(id, n);
    return got.silver ? ['영혼석과 은실', n] : [`${CONFIG.characters[id].name}의 영혼석`, n];
  }
  // 받지 않은 보상이 있는 레벨들
  const waiting = () => { const out = [], { level } = playerLevel(); for (let l = wallet.player.got + 1; l <= level; l++) if (prizesAt(l).length) out.push(l); return out; };
  function claim() {
    const sum = new Map(), { level } = playerLevel();
    for (let l = wallet.player.got + 1; l <= level; l++) {
      wallet.player.got = l;
      for (const p of prizesAt(l)) { const [name, n] = give(...p); sum.set(name, (sum.get(name) || 0) + n); }
    }
    keep();
    return [...sum].map(([name, n]) => name.includes('"') ? name : `${name} ${comma(n)}`);
  }

  /* ---------- 판이 끝났을 때 ---------- */
  // 이번 판의 경험치. 일반 모드의 어려운 맵, 높은 난이도일수록 많이 받는다. 경쟁전과 다인 플레이는 적게 받는다
  function xpOf(s) {
    const { xp } = PLAYER, { kills, tally: { elites, bosses } } = s, win = s.result === 'win';
    const sum = kills * xp.kill + elites * xp.elite + Math.max(bosses, win ? 1 : 0) * xp.boss + (win ? xp.win : 0);
    const rate = s.rival || s.coop?.on ? xp.other : s.land.event ? xp.modes[eventMode] * xp.event : xp.modes[s.mode] * (1 + xp.place * Math.max(0, PLACES.indexOf(s.place)));
    return Math.round(sum * rate);
  }
  settleRun = (old => s => {
    old(s);
    const { life } = wallet, win = s.result === 'win', { elites, bosses } = s.tally, before = playerLevel().level, got = xpOf(s);
    const more = { kills: s.kills, elites, bosses: Math.max(bosses, win ? 1 : 0), coins: s.purse.coins - (s.lucky || 0), gems: s.purse.gems, time: Math.floor(s.rival ? s.stay : s.time_), plays: 1, wins: win ? 1 : 0 };
    for (const k in more) life[k] = count(life[k] + more[k]);
    wallet.player.xp = count(wallet.player.xp + got);
    s.grew = { got, before, after: playerLevel().level };
    keep();
  })(settleRun);

  const line = Object.assign(el('div'), { id: 'level-got', hidden: true });
  $('quest-got').before(line);
  menu = (old => (...a) => { old(...a); line.hidden = true; })(menu);
  // 지금 레벨에서 얼마나 찼는지
  const part = () => { const { level, xp } = playerLevel(), from = xpFor(level), to = xpFor(level + 1); return level >= PLAYER.max ? { level, full: 1, text: '최고 레벨' } : { level, full: (xp - from) / (to - from), text: `${comma(xp - from)} / ${comma(to - from)}` }; };
  const barOf = full => { const i = el('i'), u = el('u'); u.style.width = full * 100 + '%'; i.append(u); return i; };
  showResult = (old => s => {
    old(s);
    if (!s.grew) return;
    const { got, before, after } = s.grew, now = part(), opened = ITEM_IDS.filter(id => ITEMS[id].at > before && ITEMS[id].at <= after);
    line.replaceChildren(el('b', '', after > before ? `플레이어 레벨 ${before} → ${after}` : `플레이어 레벨 ${after}`), el('span', '', `경험치 +${comma(got)}`), barOf(now.full), el('small', '', now.text));
    if (after > before) line.append(el('p', '', opened.length ? `새 아이템: ${opened.map(id => ITEMS[id].name).join(', ')}. 다음 판을 시작하기 전에 고를 수 있습니다` : '메뉴의 레벨에서 보상을 받으세요'));
    line.classList.toggle('up', after > before);
    line.hidden = false;
  })(showResult);

  /* ---------- 레벨 화면 ---------- */
  const open = Object.assign(el('button'), { id: 'menu-level' });
  $('menu-quests').after(open);
  const page = Object.assign(el('section', 'book'), { id: 'levels', hidden: true });
  page.innerHTML = `<header><button class="back">뒤로</button><h2>플레이어 레벨</h2></header>
    <div class="body">
      <div id="levels-top"></div>
      <p id="levels-say" class="say" role="status"></p>
      <div class="shelf"><h3>액티브 아이템</h3><span>출발하기 전에 하나 고릅니다</span></div><div id="levels-items" class="items"></div>
      <div class="shelf"><h3>레벨 보상</h3></div><div id="levels-track"></div>
      <div class="shelf"><h3>지금까지의 기록</h3></div><dl id="levels-life"></dl>
      <p class="dim">판이 끝나면 몬스터와 엘리트, 보스를 쓰러뜨린 만큼 경험치를 얻습니다. 져도 얻고, 이기면 더 얻습니다. 뒤의 맵일수록, 난이도가 높을수록 많고, 경쟁전과 다인 플레이에서는 적게 얻습니다. 도중에 그만둔 판은 세지 않습니다.</p>
    </div>
    <footer><button id="levels-claim"></button></footer>`;
  $('quests').after(page);
  VIEWS.push('levels');
  const prizeIcon = { coins: 'coin', gems: 'gem', silver: 'silver', souls: 'soul' };
  function cellOf(level, now) {
    const item = ITEM_IDS.find(id => ITEMS[id].at === level), list = prizesAt(level), box = el('div', 'prize'), have = level <= now;
    box.append(el('small', '', level));
    if (item) { box.insertAdjacentHTML('beforeend', svg('item-' + item)); box.append(el('b', '', ITEMS[item].name)); box.classList.add('look-prize'); }
    for (const [kind, n] of list) {
      const d = kind === 'decor' && DECOR.find(v => v.id === n);
      if (d) { box.append(d.kind === 'title' ? titleText(d.id) : framed(myFace(), d.id)); box.classList.add('look-prize'); }
      else { box.insertAdjacentHTML('beforeend', svg(prizeIcon[kind])); box.append(el('b', '', comma(n))); }
    }
    if (item ? have : level <= wallet.player.got) box.classList.add(item ? 'open' : 'got'); else if (have) box.classList.add('ready');
    box.title = item ? `액티브 아이템 ${ITEMS[item].name}` : list.map(([k, n]) => k === 'decor' ? decorName(n) : `${k === 'souls' ? '영혼석' : MONEY[k][0]} ${n}`).join(', ');
    return box;
  }
  // 아이템 한 칸. act가 있으면 누를 수 있다
  function itemCell(id, act) {
    const c = ITEMS[id], have = hasItem(id), on = itemNow() === id, b = el('button', 'item');
    b.disabled = !have; b.setAttribute('aria-pressed', on); b.dataset.id = id;
    b.innerHTML = svg('item-' + id);
    b.append(el('b', '', c.name), el('small', '', have ? on ? '고름' : `${c.wait}초마다` : `레벨 ${c.at}`), el('span', '', c.text));
    b.addEventListener('click', () => { wallet.player.item = id; keep(); act(); });
    return b;
  }
  const items = (root, act) => root.replaceChildren(...ITEM_IDS.map(id => itemCell(id, () => { act(); root.querySelector(`[data-id=${id}]`)?.focus({ preventScroll: true }); })));
  function show(said = '') {
    const { level, full, text } = part(), n = waiting().length, { life } = wallet;
    $('levels-top').replaceChildren(el('b', '', `레벨 ${level}`), barOf(full), el('span', '', text));
    $('levels-say').textContent = said;
    items($('levels-items'), () => show());
    $('levels-track').replaceChildren(...Array.from({ length: PLAYER.max - 1 }, (_, i) => cellOf(i + 2, level)));
    $('levels-life').innerHTML = [['처치', `${comma(life.kills)}마리`], ['엘리트', `${comma(life.elites)}마리`], ['보스', `${comma(life.bosses)}번`], ['버틴 시간', life.time < 3600 ? `${Math.floor(life.time / 60)}분` : `${comma(Math.floor(life.time / 3600))}시간 ${Math.floor(life.time % 3600 / 60)}분`], ['끝까지 한 판', `${comma(life.plays)}판`], ['승리', `${comma(life.wins)}번`]].map(([k, v]) => row(k, v)).join('');
    $('levels-claim').disabled = !n;
    $('levels-claim').textContent = n ? `보상 ${n}개 받기` : '받을 보상이 없습니다';
  }
  function badge() {
    const { level, full } = part(), n = waiting().length, c = el('span', 'count', n);
    c.hidden = !n;
    open.replaceChildren(el('b', '', `레벨 ${level}`), c, barOf(full));
    open.setAttribute('aria-label', `플레이어 레벨 ${level}${n ? `, 받을 보상 ${n}개` : ''}`);
  }
  open.addEventListener('click', () => { show(); view('levels'); });
  page.querySelector('.back').addEventListener('click', () => view('lobby'));
  $('levels-claim').addEventListener('click', () => { const got = claim(); if (got.length) sound('levelup'); show(got.length ? `받았습니다: ${got.join(', ')}` : ''); });
  showBadge = (old => () => { old(); badge(); })(showBadge);
  nameCard = (old => (...a) => { const card = old(...a), small = card.querySelector('small'); small.textContent = `레벨 ${playerLevel().level} · ${small.textContent}`; return card; })(nameCard);
  showOwn = (old => d => { old(d); if (!page.hidden) show(); })(showOwn);

  /* ---------- 출발하기 전에 고르기 ---------- */
  const pick = Object.assign(el('button'), { id: 'item-open', hidden: true });
  $('go').before(pick);
  const over = Object.assign(el('div', 'over'), { id: 'items', hidden: true });
  over.setAttribute('role', 'dialog'); over.setAttribute('aria-label', '액티브 아이템 고르기');
  over.innerHTML = `<div class="note"><h3>액티브 아이템</h3><p class="dim">하나를 골라 가져갑니다. 판이 시작되고 쿨타임이 지나면 ${touch ? '아이템 버튼으로' : 'Q 키로'} 쓰고, 쿨타임마다 다시 쓸 수 있습니다. 경쟁전과 다인 플레이에는 가져갈 수 없습니다.</p><div id="items-list" class="items"></div><button id="items-close">닫기</button></div>`;
  $('pick').append(over);
  function showPick() {
    const id = itemNow();
    pick.hidden = !(picking === true || picking === 'event') || $('go').hidden;
    pick.innerHTML = id ? svg('item-' + id) : svg('lock');
    pick.append(el('span', '', id ? ITEMS[id].name : `레벨 ${ITEMS[ITEM_IDS[0]].at}에 아이템`));
    pick.setAttribute('aria-label', `액티브 아이템: ${id ? ITEMS[id].name : '아직 없음'}. 바꾸기`);
  }
  pick.addEventListener('click', () => { items($('items-list'), () => { items($('items-list'), () => {}); showPick(); closeItems(); }); over.hidden = false; $('items-close').focus({ preventScroll: true }); });
  const closeItems = () => { over.hidden = true; pick.focus({ preventScroll: true }); };
  $('items-close').addEventListener('click', closeItems);
  showHero = (old => who => { old(who); over.hidden = true; showPick(); })(showHero);

  /* ---------- 게임 중 ---------- */
  const patch = (name, make) => { Arena.prototype[name] = make(Arena.prototype[name]); };
  patch('reset', old => function (...a) {
    this.item = this.rival || this.coop?.on ? '' : itemNow();
    this.itemIn = this.item ? ITEMS[this.item].wait : 0; this.itemOn = 0; this.itemWard = 0; this.grew = null; // itemIn: 남은 쿨타임, itemOn: 효과가 끝나는 때
    return old.apply(this, a);
  });
  const using = (s, id) => s.item === id && s.time_ < s.itemOn;
  Arena.prototype.useItem = function () {
    const c = ITEMS[this.item], p = this.player;
    if (!c || this.itemIn > 0 || this.coop?.on || this.result || this.choices) return;
    const { x, y } = p, no = text => { if (!(this.time_ < this.itemNo)) { this.itemNo = this.time_ + .8; this.number(x, y - 50, text, '#cfdbe8'); } }, ink = GLOW[c.ink];
    if (this.item === 'heal') {
      if (p.hp >= p.maxHp) return no('체력이 가득합니다');
      this.number(x, y - 50, `+${this.mend(Math.round(p.maxHp * c.heal))}`, '#7dea8c');
    }
    if (this.item === 'magnet') {
      if (!this.orbs.length) return no('끌어올 것이 없습니다');
      for (const o of this.orbs) o.pull = true;
      this.flare('gather', x, y, { on: p, r: 220, ink });
    }
    if (this.item === 'guard') this.safeTill = Math.max(this.safeTill, this.time_ + c.time);
    if (this.item === 'shield') this.itemWard = c.blocks;
    this.itemIn = c.wait; this.itemOn = this.time_ + (c.time || 0); this.itemNo = 0;
    this.say(c.name);
    this.flare('wave', x, y, { r: 110, ink });
    this.burst(x, y - 14, ink[2], 14);
    sound(this.item === 'heal' ? 'potion' : 'promote');
  };
  patch('step', old => function (dt, dir) {
    if (this.item && this.itemIn > 0 && !this.result) { this.itemIn = Math.max(0, this.itemIn - dt); if (!this.itemIn) sound('gem'); }
    if (this.itemWard && this.time_ >= this.itemOn) this.itemWard = 0;
    if (using(this, 'glass')) for (const g of this.goblins) if (g.hp > 0 && !g.z) this.halt(g, .2, ITEMS.glass.slow);
    return old.call(this, dt, dir);
  });
  patch('moveShots', old => function (dt) { return old.call(this, using(this, 'glass') ? dt * .1 : dt); });
  patch('moveSpeed', old => function () { return old.call(this) * (using(this, 'boots') ? 1 + ITEMS.boots.speed : 1); });
  patch('damage', old => function (...a) { return old.apply(this, a) * (using(this, 'horn') ? 1 + ITEMS.horn.damage : 1); });
  patch('playerHit', old => function (power) {
    const p = this.player;
    if (using(this, 'guard')) return;
    if (!this.itemWard || p.dash?.k === 'shade' || this.boon('block')) return old.call(this, power);
    this.itemWard--;
    p.hurt = CONFIG.player.hitCooldown;
    sound('block');
    this.number(p.x, p.y - 46, '막음', '#9fd0ff');
    this.flare('shatter', p.x, p.y, { r: 36, ink: GLOW.guard });
  });
  patch('drawUlt', old => function () { // 효과가 이어지는 동안 캐릭터 둘레에 고리를 그린다. 끝나기 전에는 깜빡인다
    old.call(this);
    const c = ITEMS[this.item], left = this.itemOn - this.time_, p = this.player;
    if (!c?.time || left <= 0 || this.result || this.item === 'shield' && !this.itemWard || left < 1 && Math.floor(left * 8) % 2) return;
    const [, mid, light] = GLOW[c.ink], turn = Math.floor(this.time_ * 12) / 12 * 2.4;
    this.ground.fillStyle(mid, .2).fillCircle(p.x, p.y + 4, 34).lineStyle(DOT * 1.6, light, .9).strokeCircle(p.x, p.y + 4, 34);
    for (let i = 0; i < 4; i++) { const a = turn + TAU * i / 4; this.arc.fillStyle(light, 1).fillRect(p.x + Math.cos(a) * 34 - DOT, p.y + 4 + Math.sin(a) * 34 - DOT, DOT * 2, DOT * 2); }
  });
  const key = Object.assign(el('button'), { id: 'item', hidden: true });
  key.innerHTML = `<i></i><svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"></svg><small></small>`;
  $('deck').append(key);
  const [wait, icon, name] = key.children;
  hud = (old => s => {
    old(s);
    const id = s.coop?.on ? '' : s.item;
    if (key.hidden === !!id) key.hidden = !id;
    if (!id) return;
    if (key.dataset.id !== id) { key.dataset.id = id; icon.innerHTML = iconOf('item-' + id); key.setAttribute('aria-label', `액티브 아이템 ${ITEMS[id].name}`); }
    fit(wait, 'Y', s.itemIn / ITEMS[id].wait);
    put(name, s.itemIn > 0 ? Math.ceil(s.itemIn) : touch ? ITEMS[id].short : 'Q');
    key.classList.toggle('ready', !s.itemIn);
  })(hud);
  key.addEventListener('pointerdown', e => { scene?.running && scene.useItem(); e.preventDefault(); });
  addEventListener('keydown', e => { if (e.code === 'KeyQ' && !e.repeat && scene?.running) { scene.useItem(); e.preventDefault(); } });
  return { claim, waiting, prizesAt, xpOf };
})();
