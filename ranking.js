// 랭킹: 분야별 순위, 다른 사람의 프로필 창, 내 기록 올리기. 화면과 메뉴의 버튼도 여기서 만든다
// 서버는 친구와 같은 것을 쓴다 (friends.js의 Friends.remote, 사이트의 friends-server.js). 경쟁전 순위만 lobby.js의 ranking()에서 읽는다
// 다른 곳에서 쓰는 것: People.open({ uid, nick, title, frame, back, face }, 경쟁전의 방) 그 사람의 프로필 창
const People = (() => {
  const el = (tag, cls = '', text = '') => Object.assign(document.createElement(tag), { className: cls, textContent: text });
  const hours = s => s >= 3600 ? `${comma(Math.floor(s / 3600))}시간 ${Math.floor(s % 3600 / 60)}분` : `${Math.floor(s / 60)}분`;
  // 분야. key는 서버의 칸 이름. rival만 경쟁전의 순위표에서 온다
  const FIELDS = {
    xp: ['레벨', r => `${r.level}레벨`],
    kills: ['처치', r => `${comma(r.kills)}마리`, '지금까지 쓰러뜨린 몬스터를 모두 더한 수입니다.'],
    bosses: ['보스', r => `${comma(r.bosses)}마리`, '지금까지 쓰러뜨린 보스의 수입니다.'],
    best: ['한 판 처치', r => `${comma(r.best)}마리`, '한 판에 가장 많이 쓰러뜨린 수입니다.'],
    wins: ['승리', r => `${comma(r.wins)}번`, '보스를 쓰러뜨리고 이긴 판의 수입니다.'],
    time: ['시간', r => hours(r.time), '싸운 시간을 모두 더한 것입니다.'],
    rival: ['경쟁전', r => `${comma(r.secs)}초`],
  };
  const STATS = ['kills', 'bosses', 'best', 'wins', 'time'], FRESH = 60000, MOST = 50;
  const cannot = what => testing ? `관리자 모드를 끄면 ${what} 수 있습니다.` : $('login') ? `로그인하면 ${what} 수 있습니다.` : '게임 사이트에서만 됩니다.';
  const on = () => Friends.on && !!Friends.remote.board;

  /* ---------- 내 기록 올리기 ---------- */
  // 로그인했고 닉네임이 있을 때만. 바뀐 것이 있을 때만 쓴다. 숫자는 서버의 것보다 줄이지 않는다 (새 기기에서 기록을 불러오기 전일 수 있다)
  const NUMS = ['level', 'xp', 'kills', 'bosses', 'best', 'wins', 'plays', 'time'];
  let at = null, up = null, sending = null, quiet = 0; // at: 지금 연결, up: 서버에 있는 내 것, quiet: 이때까지 쓰지 않는다
  function myCard() {
    const life = wallet.life || {}, grown = typeof playerLevel === 'function' ? playerLevel() : { level: 0, xp: 0 }, n = v => Math.max(0, Math.floor(v || 0));
    return { nick: nickFits(myNick()) ? myNick() : '', ...myDecor(), back: wallet.profile.back, face: myFace(), level: n(grown.level), xp: n(grown.xp), kills: Math.max(n(life.kills), record.kills), bosses: Math.max(n(life.bosses), record.wins), best: record.kills, wins: record.wins, plays: Math.max(n(life.plays), record.plays), time: Math.max(n(life.time), record.time) };
  }
  async function send() {
    const to = Friends.remote;
    if (!on() || Date.now() < quiet || !scene) return;
    if (at !== to) { at = to; up = null; }
    const card = myCard();
    if (!card.nick || !card.plays && !up) return;
    try {
      up ||= await to.board(to.uid) || {};
      for (const k of NUMS) card[k] = Math.max(card[k], up[k] || 0);
      if (to !== Friends.remote || !on() || Object.keys(card).every(k => card[k] === up[k])) return;
      await to.putBoard(card);
      if (at === to) { up = card; lists.clear(); }
    } catch (e) { quiet = Date.now() + (e?.code === 'permission-denied' ? 600000 : 30000); if (at === to) up = null; }
  }
  const publish = () => sending ||= send().finally(() => { sending = null; });
  setInterval(() => document.hidden || publish(), 45000);

  /* ---------- 프로필 창 ---------- */
  const box = el('div', 'over'), note = el('div', 'note');
  Object.assign(box, { id: 'person', hidden: true });
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '프로필');
  box.append(note); $('title').append(box);
  function card(p) {
    const c = el('div', 'namecard' + (['title', 'frame', 'back'].every(k => p[k] === 'dev-' + k) ? ' dev' : '')), text = el('div');
    text.append(titleText(p.title), el('b', '', p.nick));
    if (p.level) text.append(el('small', '', `${p.level}레벨`));
    c.append(DecorArt.backdrop(p.back || ''), framed(faceKey(p.face || ''), p.frame), text);
    return c;
  }
  let who = null, from = null; // 보고 있는 사람, 열기 전에 있던 자리
  function close() { if (box.hidden) return; box.hidden = true; who = null; from?.focus?.({ preventScroll: true }); }
  async function open(p, room) {
    from = document.activeElement; who = p;
    const say = el('p', 'say'), stats = el('dl'), acts = el('div', 'acts'), shut = el('button', '', '닫기'), self = p.uid === Friends.remote?.uid;
    say.setAttribute('role', 'status'); shut.id = 'person-close';
    shut.addEventListener('click', close);
    const row = el('div', 'row'); row.append(shut);
    note.replaceChildren(card(p), stats, say, acts, row);
    box.hidden = false; shut.focus({ preventScroll: true });
    const here = () => who === p && !box.hidden, fill = (k, name, value) => { const d = el('div'); d.append(el('dt', '', name), el('dd', '', value)); d.dataset.k = k; stats.append(d); };
    if (self) { const b = el('button', '', '프로필 꾸미기'); b.addEventListener('click', () => { close(); view('profile'); }); acts.append(b); }
    else if (Friends.on) buttons(p, room, acts, say, here);
    else say.textContent = cannot('친구를 추가할');
    // 기록은 랭킹에 올라온 것에서, 경쟁전은 이번 시즌의 순위표에서 읽는다
    const [full, rivals] = await Promise.all([on() ? Friends.remote.board(p.uid).catch(() => null) : null, rows('rival').catch(() => [])]);
    if (!here()) return;
    if (full) { Object.assign(p, full); note.firstChild.replaceWith(card(p)); for (const k of STATS) fill(k, { best: '한 판 최다 처치', time: '플레이 시간' }[k] || FIELDS[k][0], FIELDS[k][1](p)); fill('plays', '판 수', `${comma(p.plays)}판`); }
    const n = rivals.findIndex(r => r.uid === p.uid);
    if (n >= 0) fill('rival', `경쟁전 ${rivals[n].place}위`, `${comma(rivals[n].secs)}초`);
    if (!stats.children.length) say.textContent ||= '아직 올라온 기록이 없습니다.';
  }
  // 아래의 버튼: 친구 추가, 수락, 친구면 초대와 선물, 끊기
  async function buttons(p, room, acts, say, here) {
    let state = await Friends.state(p.uid).catch(() => undefined), busy = false;
    const draw = () => {
      if (!here()) return;
      const act = (text, job, sure) => {
        const b = el('button', '', text);
        b.addEventListener('click', async () => {
          if (busy) return;
          if (sure && !b.dataset.asked) { b.dataset.asked = '1'; b.textContent = '정말?'; return; }
          busy = true; say.textContent = '잠시만 기다리세요.';
          const got = await job(); busy = false;
          if (!here()) return;
          say.textContent = got.text;
          if ('state' in got) state = got.state;
          draw();
        });
        return b;
      };
      acts.replaceChildren(...(state === 'friend' ? [
        ...(typeof Party !== 'undefined' && Friends.extras() ? [act('다인 플레이 초대', () => { close(); return Friends.call(p); })] : []),
        ...(Friends.canGive(p.uid) ? [act('선물 보내기', () => Friends.give(p))] : []),
        act('친구 끊기', () => Friends.drop(p, `${p.nick} 님과 친구를 끊었습니다.`), true)]
        : state === 'asked' ? [act('친구 요청 수락', () => Friends.accept(p)), act('거절', () => Friends.drop(p, '요청을 거절했습니다.'))]
        : state === 'sent' ? [act('친구 요청 취소', () => Friends.drop(p, '요청을 취소했습니다.'))]
        : [act('친구 추가', () => Friends.askFrom(p, room))]));
    };
    draw();
  }
  box.addEventListener('click', e => { if (e.target === box) close(); });
  addEventListener('keydown', e => { if (e.code === 'Escape' && !box.hidden) { close(); e.preventDefault(); e.stopImmediatePropagation(); } }, true);

  // 순위의 한 줄을 누르면 프로필 창이 뜨게 한다. 경쟁전의 순위표에서도 쓴다 (lobby.js)
  function link(line, person, room) {
    line.classList.add('can'); line.tabIndex = 0; line.setAttribute('role', 'button');
    line.addEventListener('click', () => open({ ...person() }, room));
    line.addEventListener('keydown', e => { if (['Enter', 'Space'].includes(e.code)) { e.preventDefault(); open({ ...person() }, room); } });
    return line;
  }

  /* ---------- 순위 ---------- */
  const lists = new Map(); // 읽은 순위를 잠깐 함께 쓴다 { at, list }
  // 큰 순서로, 0은 빼고, 같은 수면 같은 순위
  function placed(list, key) {
    const kept = list.filter(r => r[key] > 0).sort((a, b) => b[key] - a[key] || (key === 'secs' ? a.at - b.at : (b.xp || 0) - (a.xp || 0) || a.nick.localeCompare(b.nick, 'ko')));
    kept.forEach((r, i) => { r.place = key !== 'secs' && i && kept[i - 1][key] === r[key] ? kept[i - 1].place : i + 1; });
    return kept;
  }
  function rows(kind) {
    const name = `${Friends.remote?.uid || ''}/${kind}`, had = lists.get(name);
    if (had && Date.now() - had.at < FRESH) return had.list;
    const list = kind === 'rival' ? Ranks.on && !testing ? ranking('all').then(l => placed(l.map(r => ({ ...r, face: `${r.hero}/${r.skin || ''}` })), 'secs')) : Promise.resolve([])
      : kind === 'pals' ? Friends.list().then(l => Promise.all([...l.map(p => p.uid), Friends.remote.uid].map(async uid => { const d = await Friends.remote.board(uid); return d && { ...d, uid }; }))).then(l => l.filter(Boolean))
      : Friends.remote.top(kind);
    lists.set(name, { at: Date.now(), list });
    list.catch(() => lists.delete(name));
    return list;
  }

  /* ---------- 랭킹 화면 ---------- */
  let kind = '', scope = 'all', turn = 0;
  const go = el('button'), page = el('section', 'book');
  go.id = 'menu-ranking'; go.append(el('b', '', '랭킹')); ($('menu-friends') || $('menu-profile')).before(go);
  Object.assign(page, { id: 'ranking', hidden: true });
  page.innerHTML = `<header><button class="back">뒤로</button><h2>랭킹</h2><div id="ranking-scope" class="row"><button data-s="all">전체</button><button data-s="pals">친구</button></div></header>
    <div class="body"><div id="ranking-login" class="only-here" hidden><span></span><button>구글로 로그인</button></div><div id="ranking-kinds"></div><p id="ranking-say" class="dim" role="status"></p><div id="ranking-list"></div></div>`;
  $('profile').after(page);
  VIEWS.push('ranking');
  const tell = text => { $('ranking-say').textContent = text; };
  function line(r, value, me) {
    const b = el('div', `rank${r.uid === me ? ' me' : ''}${r.place <= 3 ? ' top' : ''}`), name = el('span', 'who');
    name.append(titleText(r.title), el('b', '', r.nick));
    b.append(el('b', 'no', r.place || '-'), framed(faceKey(r.face || ''), r.frame), name, el('b', 'secs', value));
    if (decorOf('back', r.back)) { b.classList.add('scene'); b.prepend(DecorArt.backdrop(r.back)); }
    return link(b, () => r, kind === 'rival' ? 'all' : undefined);
  }
  async function show() {
    const n = ++turn, list = $('ranking-list'), can = Friends.on;
    kind ||= typeof playerLevel === 'function' ? 'xp' : 'kills';
    $('ranking-kinds').replaceChildren(...Object.entries(FIELDS).filter(([k]) => k !== 'xp' || typeof playerLevel === 'function').map(([k, [name]]) => {
      const b = el('button', '', name); b.dataset.k = k; b.setAttribute('aria-pressed', k === kind);
      b.addEventListener('click', () => { kind = k; show(); $('ranking-kinds').querySelector(`[data-k=${k}]`).focus(); });
      return b;
    }));
    for (const b of $('ranking-scope').children) b.setAttribute('aria-pressed', b.dataset.s === scope);
    $('ranking-login').hidden = can;
    $('ranking-login').querySelector('span').textContent = cannot('랭킹을 볼');
    $('ranking-login').querySelector('button').hidden = testing || !$('login');
    if (!can) { list.replaceChildren(); return tell(''); }
    tell('순위를 불러오는 중입니다.'); list.classList.add('wait');
    const me = Friends.remote.uid, key = kind === 'rival' ? 'secs' : kind, value = FIELDS[kind][1];
    let got;
    try {
      await publish();
      if (kind === 'rival') { got = await rows('rival'); if (scope === 'pals') { const pals = new Set((await Friends.list()).map(p => p.uid)); got = placed(got.filter(r => r.uid === me || pals.has(r.uid)).map(r => ({ ...r })), key); } }
      else got = placed((await rows(scope === 'pals' ? 'pals' : kind)).map(r => ({ ...r })), key);
    } catch (e) {
      if (n !== turn) return;
      list.replaceChildren(); list.classList.remove('wait');
      return tell(e?.code === 'permission-denied' ? '랭킹을 아직 쓸 수 없습니다. 조금 뒤에 다시 들어와 보세요.' : '순위를 불러오지 못했습니다. 잠시 뒤 다시 하세요.');
    }
    if (n !== turn || page.hidden) return;
    list.classList.remove('wait');
    list.replaceChildren(...got.map(r => line(r, value(r), me)));
    // 50위 안에 없으면 내 기록을 맨 아래에 보여 준다
    if (kind !== 'rival' && up?.nick && up[key] > 0 && !got.some(r => r.uid === me)) list.append(line({ ...up, uid: me }, value(up), me));
    const about = kind === 'rival' ? `${seasonName(seasonNow())}에 버틴 시간입니다. ${seasonLeft()}일 뒤에 새 시즌이 시작됩니다.` : FIELDS[kind][2] || '모은 경험치가 많은 순서입니다.';
    tell(!got.length ? scope === 'pals' ? '아직 친구의 기록이 없습니다.' : '아직 기록이 없습니다.' : !myCard().nick ? `${about} 닉네임을 정하면 내 기록도 올라갑니다.` : `${about}${kind !== 'rival' && scope === 'all' ? ` ${MOST}위까지 보입니다.` : ''}`);
  }
  for (const b of $('ranking-scope').children) b.addEventListener('click', () => { scope = b.dataset.s; show(); });
  $('ranking-login').querySelector('button').addEventListener('click', () => signIn());
  page.querySelector('.back').addEventListener('click', () => view('lobby'));
  go.addEventListener('click', () => { view('ranking'); show(); });
  return { open, close, link, publish, show, forget() { lists.delete(`${Friends.remote?.uid || ''}/pals`); } }; // forget: 친구가 바뀌었다
})();
