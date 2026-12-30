// 퀘스트: 하루 셋과 이번 주 셋. 보상은 모두 코인. 화면과 메뉴의 버튼도 여기서 만든다 (모양은 quests.css)
// 판이 끝날 때(settleRun) 그 판에서 한 일을 더한다. 일반, 이벤트, 경쟁전, 다인 플레이 모두 센다. 도중에 그만둔 판은 세지 않는다
// 저장은 wallet.quests (game.js의 tidyQuests). day, week: 세고 있는 날과 주, days, weeks: { 한 일: 수 }, dayGot, weekGot: 보상을 받은 칸(비트)
const QUESTS = {
  // 하루: 묶음마다 날짜를 따라 하나씩 나온다. 세 개를 다 끝내면 bonus를 더 준다 (모두 더하면 일반 상자 하나 값)
  day: [
    [{ what: 'kills', need: 600, coins: 150 }, { what: 'elites', need: 4, coins: 150 }, { what: 'gems', need: 8, coins: 150 }],
    [{ what: 'plays', need: 2, coins: 100 }, { what: 'time', need: 720, coins: 100 }],
    [{ what: 'level', need: 14, coins: 150 }, { what: 'jobs', need: 2, coins: 150 }, { what: 'coins', need: 600, coins: 150 }],
  ],
  bonus: 200,
  // 한 주: 월요일에 바뀐다 (모두 더하면 고급 상자 하나 값)
  week: [
    [{ what: 'kills', need: 4000, coins: 300 }, { what: 'elites', need: 20, coins: 300 }],
    [{ what: 'bosses', need: 3, coins: 300 }, { what: 'plays', need: 10, coins: 300 }],
    [{ what: 'dailies', need: 9, coins: 300 }],
  ],
  text: {
    kills: n => `몬스터 ${comma(n)}마리 처치`, elites: n => `엘리트 ${n}마리 처치`, bosses: n => `보스 ${n}번 쓰러뜨리기`, gems: n => `보석 ${n}개 얻기`, coins: n => `몬스터에게서 코인 ${comma(n)}개 얻기`,
    plays: n => `${n}판 끝까지 하기`, time: n => `모두 더해 ${n / 60}분 버티기`, level: n => `한 판에서 ${n}레벨 되기`, jobs: n => `전직 ${n}번 하기`, dailies: n => `오늘의 퀘스트 ${n}개 끝내기`,
  },
  best: ['level'], // 더하지 않고 가장 높은 것을 센다
};

const Quests = (() => {
  const el = (tag, cls = '', text = '') => Object.assign(document.createElement(tag), { className: cls, textContent: text });

  /* ---------- 규칙 ---------- */
  const weekOf = day => Math.floor((day + 3) / 7); // 월요일부터 일요일까지
  const pick = (groups, n) => groups.map(list => { const q = list[n % list.length]; n = Math.floor(n / list.length); return q; });
  const listOf = (part, q) => part === 'day' ? pick(QUESTS.day, q.day) : pick(QUESTS.week, q.week);
  const doneOf = (part, q) => listOf(part, q).map(v => (q[part + 's'][v.what] || 0) >= v.need);
  // 지금 받을 수 있는 보상: [칸, 코인]. 하루의 마지막 칸은 셋을 다 끝낸 보너스
  function waiting(part, q) {
    const done = doneOf(part, q), out = listOf(part, q).map((v, i) => done[i] ? [i, v.coins] : null);
    if (part === 'day' && done.every(Boolean)) out.push([done.length, QUESTS.bonus]);
    return out.filter(v => v && !(q[part + 'Got'] >> v[0] & 1));
  }
  const sum = list => list.reduce((n, [, coins]) => n + coins, 0);
  const ready = q => [...waiting('day', q), ...waiting('week', q)];
  // 오늘의 것으로 넘긴 퀘스트. 저장된 것은 고치지 않는다. late: 지난 퀘스트에서 끝내고 받지 않은 코인
  // 시계가 하루 뒤로 간 것은 그대로 둔다. 되돌렸다가 다시 앞으로 돌려 두 번 받지 못하게 한다
  function current() {
    const q = tidyQuests(wallet.quests), today = dayOf();
    let late = 0;
    if (q.day !== today && q.day !== today + 1) { late += sum(waiting('day', q)); Object.assign(q, { day: today, days: {}, dayGot: 0 }); }
    if (q.week !== weekOf(q.day)) { late += sum(waiting('week', q)); Object.assign(q, { week: weekOf(q.day), weeks: {}, weekGot: 0 }); }
    return { q, late };
  }
  function put(q, coins) { wallet.quests = tidyQuests(q); wallet.coins += coins; keep(); }
  // 날이 바뀌어 받지 못한 보상은 저절로 준다. 받을 것이 없으면 저장하지 않는다 (아직 아무것도 하지 않은 기록이 계정의 기록을 밀어내지 않게)
  let paid = 0; // 저절로 준 코인. 화면에 한 번 알린다
  function turn() { const { q, late } = current(); if (late) { put(q, late); paid += late; } return q; }
  function claim() {
    const q = turn(), list = { day: waiting('day', q), week: waiting('week', q) }, coins = sum(list.day) + sum(list.week);
    if (!coins) return 0;
    for (const part of ['day', 'week']) for (const [i] of list[part]) q[part + 'Got'] |= 1 << i;
    put(q, coins);
    return coins;
  }
  // 판에서 한 일을 더한다. 이번에 끝낸 퀘스트의 이름을 돌려준다
  function add(got) {
    const q = turn(), was = { day: doneOf('day', q), week: doneOf('week', q) }, out = [];
    const more = (sums, what, n) => { if (n > 0) sums[what] = QUESTS.best.includes(what) ? Math.max(sums[what] || 0, n) : (sums[what] || 0) + n; };
    for (const what in got) { more(q.days, what, got[what]); more(q.weeks, what, got[what]); }
    more(q.weeks, 'dailies', doneOf('day', q).filter((v, i) => v && !was.day[i]).length);
    for (const part of ['day', 'week']) { const done = doneOf(part, q); listOf(part, q).forEach((v, i) => { if (done[i] && !was[part][i]) out.push(QUESTS.text[v.what](v.need)); }); }
    put(q, 0);
    return out;
  }

  /* ---------- 판에서 세기 ---------- */
  const patch = (name, make) => { Arena.prototype[name] = make(Arena.prototype[name]); };
  patch('reset', old => function (...a) { this.tally = { elites: 0, bosses: 0 }; this.quested = null; return old.apply(this, a); });
  patch('kill', old => function (g) {
    const was = this.kills, t = this.tally;
    // 마지막 보스는 쓰러지는 순간 판이 끝나므로 먼저 센다. 둘로 나뉜 보스는 마지막 하나만
    if (t && BOSSES.includes(g.type) && this.goblins.includes(g) && this.bosses().length === 1) t.bosses++;
    const out = old.call(this, g);
    if (t && this.kills > was && ELITES.includes(g.type)) t.elites++;
    return out;
  });
  settleRun = (old => s => {
    old(s);
    const { elites, bosses } = s.tally, { gems } = s.purse, coins = s.purse.coins - s.lucky; // 부적으로 더 받은 코인은 세지 않는다
    s.quested = add({ plays: 1, kills: s.kills, elites, bosses: Math.max(bosses, s.result === 'win' ? 1 : 0), coins, gems, level: s.level, jobs: s.job ? 1 : 0, time: Math.floor(s.rival ? s.stay : s.time_) });
  })(settleRun);
  // 결과 화면에 이번 판에서 끝낸 퀘스트를 알린다
  const line = Object.assign(el('p'), { id: 'quest-got', hidden: true });
  $('event-got').after(line);
  menu = (old => (...a) => { old(...a); line.hidden = true; })(menu);
  showResult = (old => s => {
    old(s);
    if (!s.quested?.length) return;
    line.textContent = `퀘스트 완료: ${s.quested.join(', ')}. 메뉴의 퀘스트에서 코인을 받으세요`;
    line.hidden = false;
  })(showResult);

  /* ---------- 화면 ---------- */
  const open = Object.assign(el('button'), { id: 'menu-quests' });
  open.append(el('b', '', '퀘스트'), Object.assign(el('span', 'count'), { hidden: true }));
  ($('menu-friends') || $('menu-profile')).after(open);
  const page = Object.assign(el('section', 'book'), { id: 'quests', hidden: true });
  page.innerHTML = `<header><button class="back">뒤로</button><h2>퀘스트</h2><span class="money">${svg('coin')}<b id="quest-coins" title="코인"></b></span></header>
    <div class="body">
      <p id="quest-say" class="say" role="status"></p>
      <div class="shelf"><h3>오늘의 퀘스트</h3><span id="quest-day-left"></span></div><div id="quest-day" class="quests"></div>
      <div class="shelf"><h3>이번 주 퀘스트</h3><span id="quest-week-left"></span></div><div id="quest-week" class="quests"></div>
      <p class="dim">판이 끝나면 더해집니다. 어느 모드든 세고, 져도 셉니다. 도중에 그만둔 판은 세지 않습니다. 받지 않은 보상은 날이 바뀌면 저절로 받습니다.</p>
    </div>
    <footer><button id="quest-claim" class="money"></button></footer>`;
  $('profile').after(page);
  VIEWS.push('quests');
  const amount = (what, n) => what === 'time' ? clock(n) : comma(n);
  function rowOf(name, now, need, coins, got, shown = amount('', Math.min(now, need)) + ' / ' + amount('', need)) {
    const done = now >= need, box = el('div', `quest${got ? ' got' : done ? ' done' : ''}`), bar = el('i'), fill = el('u');
    fill.style.width = Math.min(1, now / need) * 100 + '%';
    bar.append(fill);
    const prize = el('span', 'money'); prize.innerHTML = `${svg('coin')}${comma(coins)}`; prize.setAttribute('aria-label', `보상 코인 ${comma(coins)}`);
    box.append(el('b', '', name), prize, bar, el('small', '', got ? '받았습니다' : done ? '완료' : shown));
    return box;
  }
  function count() {
    const n = ready(current().q).length, c = open.querySelector('.count');
    c.textContent = n; c.hidden = !n;
    open.setAttribute('aria-label', n ? `퀘스트, 받을 보상 ${n}개` : '퀘스트');
  }
  let shown = 0; // 화면에 보이는 날
  function show(said = '') {
    const q = turn(), late = paid;
    shown = dayOf(); paid = 0;
    for (const part of ['day', 'week']) {
      const sums = q[part + 's'], got = q[part + 'Got'], rows = listOf(part, q).map((v, i) => {
        const now = sums[v.what] || 0;
        return rowOf(QUESTS.text[v.what](v.need), now, v.need, v.coins, got >> i & 1, `${amount(v.what, Math.min(now, v.need))} / ${amount(v.what, v.need)}`);
      });
      if (part === 'day') rows.push(rowOf('오늘의 퀘스트 모두 끝내기', doneOf(part, q).filter(Boolean).length, rows.length, QUESTS.bonus, got >> rows.length & 1));
      $('quest-' + part).replaceChildren(...rows);
    }
    left(q);
    $('quest-coins').textContent = owned(wallet.coins);
    $('quest-say').textContent = said || (late ? `지난 퀘스트에서 받지 않은 코인 ${comma(late)}개를 받았습니다` : '');
    const coins = sum(ready(q)), b = $('quest-claim');
    b.disabled = !coins;
    b.innerHTML = coins ? `보상 받기 ${svg('coin')}${comma(coins)}` : '받을 보상이 없습니다';
  }
  function left(q) {
    const days = (q.week + 1) * 7 - 3 - dayOf();
    $('quest-day-left').textContent = `${untilNight()} 뒤에 바뀜`;
    $('quest-week-left').textContent = days > 1 ? `${days}일 뒤 월요일에 바뀜` : `${untilNight()} 뒤에 바뀜`;
  }
  open.addEventListener('click', () => { show(); view('quests'); });
  page.querySelector('.back').addEventListener('click', () => view('lobby'));
  $('quest-claim').addEventListener('click', () => { const coins = claim(); if (coins) sound('levelup'); show(coins ? `코인 ${comma(coins)}개를 받았습니다` : ''); });
  showBadge = (old => () => { old(); count(); })(showBadge); // 메뉴로 돌아올 때마다, 다른 기기의 기록이 왔을 때
  showOwn = (old => d => { old(d); if (!page.hidden) show(); })(showOwn);
  setInterval(() => { if (page.hidden || document.hidden || $('title').hidden) return; if (dayOf() !== shown) show(); else left(current().q); }, 20000);
  return { current, claim, add, ready, listOf };
})();
