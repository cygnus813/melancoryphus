// 친구: 내 코드, 요청 보내기, 받은 요청, 친구 목록. 화면과 메뉴의 버튼도 여기서 만든다
// 서버는 Friends.plug(remote)로 끼운다. 사이트에서는 로그인하면 login.js가 끼우고(friends-server.js), Claude 링크에는 없다
// 다른 곳에서 쓰는 것: Friends.on, Friends.askIn(방, uid, 닉네임) 순위표에서 요청, Friends.state(uid) 그 사람과의 사이, Friends.list() 서로 수락한 친구들 [{ uid, nick, title, frame, face }], Friends.row(사람, 버튼들) 한 줄의 그림
const Friends = (() => {
  const MOST = 50, LOOK = 90000; // 친구의 수, 받은 요청이 있는지 다시 보는 간격
  const el = (tag, cls = '', text = '') => Object.assign(document.createElement(tag), { className: cls, textContent: text });
  let remote = null, mine = null, people = [], busy = false, turn = 0; // mine: 서버에 있는 내 명함

  /* ---------- 화면 만들기 ---------- */
  const open = Object.assign(el('button'), { id: 'menu-friends' });
  open.append(el('b', '', '친구'), Object.assign(el('span', 'count'), { hidden: true }));
  $('menu-profile').after(open);
  const page = Object.assign(el('section', 'book'), { id: 'friends', hidden: true });
  page.innerHTML = `<header><button class="back">뒤로</button><h2>친구</h2></header>
    <div class="body">
      <div id="friends-login" class="only-here" hidden><span></span><button>구글로 로그인</button></div>
      <div id="friends-nick" class="way" hidden><h3>닉네임 정하기</h3><p>친구에게 보이는 이름입니다. 본명 대신 별명을 쓰세요.</p><div class="ask"><input id="friends-nick-in" maxlength="8" autocomplete="off" spellcheck="false" aria-label="닉네임" placeholder="닉네임 (8글자까지)"><button id="friends-nick-go">정하기</button></div></div>
      <div id="friends-top" hidden>
        <div class="way"><h3>내 친구 코드</h3><b id="friends-code"></b><div class="row"><button id="friends-copy">복사</button><button id="friends-renew">코드 바꾸기</button></div><p id="friends-renew-say" class="dim">친구에게 알려 주면 나에게 요청을 보낼 수 있습니다.</p></div>
        <div class="way"><h3>친구 추가</h3><p>친구의 코드 8글자를 적으세요. 친구가 수락하면 서로 친구가 됩니다.</p><div class="ask"><input id="friends-in" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="send" aria-label="친구 코드" placeholder="예: ABCD-2345"><button id="friends-ask">요청</button></div></div>
      </div>
      <p id="friends-say" class="say" role="status"></p>
      <div id="friends-list"></div>
      <p id="friends-note" class="dim">친구에게는 닉네임, 초상화, 수식언, 프레임만 보입니다. 구글 계정의 이름과 이메일은 보이지 않습니다.</p>
    </div>`;
  $('profile').after(page);
  VIEWS.push('friends');

  /* ---------- 규칙 ---------- */
  const dashed = code => `${code.slice(0, 4)}-${code.slice(4)}`;
  const tidyCode = text => text.normalize('NFKC').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const myCard = () => ({ nick: nickFits(myNick()) ? myNick() : mine?.nick || '', ...myDecor(), face: myFace() });
  const same = (a, b) => ['nick', 'title', 'frame', 'face'].every(k => a[k] === b[k]);
  const usable = () => !!remote && !testing;
  const tell = text => { $('friends-say').textContent = text; };
  const why = e => e?.code === 'permission-denied' ? '서버가 받지 않았습니다. 화면을 다시 열고 해 보세요.' : e?.code === 'gone' ? '상대가 요청을 거두었습니다.' : '연결하지 못했습니다. 잠시 뒤 다시 하세요.';
  async function run(job) { // 두 번 누르지 않게 한다
    if (busy || !usable()) return;
    const to = remote;
    busy = true; page.classList.add('busy');
    try { await job(to); } catch (e) { if (to === remote) tell(why(e)); }
    busy = false; page.classList.remove('busy');
    if (to !== remote && usable() && !page.hidden) fetchAll(); // 그사이에 계정이 바뀌었다
  }

  /* ---------- 서버에서 읽기 ---------- */
  function count(n) { const c = open.querySelector('.count'); c.textContent = n; c.hidden = !n; open.setAttribute('aria-label', n ? `친구, 받은 요청 ${n}개` : '친구'); }
  async function peek() { // 받은 요청의 수만 본다
    if (!usable() || document.hidden || $('lobby').hidden) return;
    const to = remote;
    try { const list = await to.pairs(); if (to === remote) count(list.filter(p => p.state === 'asked').length); } catch {}
  }
  async function refresh(to) {
    const n = ++turn, list = await to.all();
    if (to !== remote || n !== turn) return;
    people = list.sort((a, b) => a.nick.localeCompare(b.nick, 'ko'));
    count(people.filter(p => p.state === 'asked').length);
    draw();
  }
  async function sync(to) { // 내 명함이 바뀌었으면 다시 올린다. 닉네임이 없으면 올리지 않는다
    if (!mine) { const got = await to.me(); if (to !== remote) return; mine = got; }
    const card = myCard();
    if (!card.nick || mine && same(card, mine)) return;
    const code = await to.put(card);
    if (to === remote) mine = { ...card, code };
  }

  /* ---------- 그리기 ---------- */
  // 한 사람의 줄: 초상화, 수식언, 닉네임, 버튼들 [[글자, 하는 일, 확인을 받을지]]
  function row(p, acts = []) {
    const line = el('div', 'friend'), who = el('span', 'who');
    who.append(titleText(p.title), el('b', '', p.nick));
    line.append(framed(p.face, p.frame), who);
    for (const [text, act, sure] of acts) {
      const b = el('button', '', text);
      b.addEventListener('click', () => { if (sure && !b.dataset.asked) { b.dataset.asked = '1'; b.textContent = '정말?'; return; } act(); });
      line.append(b);
    }
    return line;
  }
  function draw() {
    const on = usable(), named = on && !!mine;
    $('friends-login').hidden = on;
    $('friends-login').querySelector('span').textContent = testing ? '관리자 모드를 끄면 친구를 볼 수 있습니다.' : $('login') ? '로그인하면 친구를 추가할 수 있습니다.' : '친구는 게임 사이트에서만 됩니다.';
    $('friends-login').querySelector('button').hidden = testing || !$('login');
    $('friends-top').hidden = !named;
    $('friends-code').textContent = named ? dashed(mine.code) : '';
    $('friends-list').hidden = !named;
    if (!named) return;
    const change = (job, done) => () => run(async to => { tell(''); await job(to); tell(done); await refresh(to); });
    const part = (state, title, acts, empty) => {
      const list = people.filter(p => p.state === state);
      if (!list.length && !empty) return [];
      return [el('h3', '', list.length ? `${title} ${list.length}` : title), ...list.map(p => row(p, acts(p))), ...list.length ? [] : [el('p', 'dim', empty)]];
    };
    $('friends-list').replaceChildren(
      ...part('asked', '받은 요청', p => [['수락', change(to => to.accept(p.uid), `${p.nick} 님과 친구가 되었습니다.`)], ['거절', change(to => to.drop(p.uid), '요청을 거절했습니다.')]]),
      ...part('friend', '친구', p => [['끊기', change(to => to.drop(p.uid), `${p.nick} 님과 친구를 끊었습니다.`), true]], '아직 친구가 없습니다. 코드를 주고받아 보세요.'),
      ...part('sent', '보낸 요청', p => [['취소', change(to => to.drop(p.uid), '요청을 취소했습니다.')]]));
  }
  function show() {
    view('friends'); tell(''); $('friends-nick').hidden = true;
    $('friends-renew-say').textContent = '친구에게 알려 주면 나에게 요청을 보낼 수 있습니다.'; $('friends-renew').textContent = '코드 바꾸기'; delete $('friends-renew').dataset.asked;
    draw(); fetchAll();
  }
  function fetchAll() {
    run(async to => {
      if (!mine) tell('불러오는 중입니다.');
      try { await sync(to); } catch (e) { if (to === remote && e?.code === 'permission-denied') return tell('친구 기능을 아직 쓸 수 없습니다. 조금 뒤에 다시 들어와 보세요.'); throw e; } // 새 규칙을 게시하기 전
      if (to !== remote) return;
      tell('');
      if (!mine) { $('friends-nick').hidden = false; return; }
      await refresh(to);
    });
  }

  /* ---------- 순위표에서 (lobby.js) ---------- */
  let known = null; // 나와 사이가 있는 사람들. 한 번 읽은 것을 잠깐 함께 쓴다 { at, list }
  function ties() { if (!known || Date.now() - known.at > 5000) known = { at: Date.now(), list: remote.pairs() }; return known.list; }
  // 같은 방에 있는 사람에게 코드 없이 요청한다. { state, text }를 돌려준다
  async function askIn(room, uid, nick) {
    const to = remote;
    if (!myCard().nick) return { text: '닉네임을 먼저 정하세요.' };
    try {
      const list = await to.pairs(), was = list.find(p => p.uid === uid)?.state;
      if (was !== 'asked' && list.filter(p => p.state !== 'asked').length >= MOST) return { state: was, text: `친구와 보낸 요청은 ${MOST}명까지입니다.` };
      await sync(to);
      const how = await to.askIn(room, uid);
      known = null; peek();
      return { ok: { state: 'sent', text: `${nick} 님에게 친구 요청을 보냈습니다.` }, sent: { state: 'sent', text: '이미 요청을 보냈습니다.' }, friend: { state: 'friend', text: '이미 친구입니다.' }, now: { state: 'friend', text: `${nick} 님과 친구가 되었습니다.` } }[how];
    } catch (e) {
      return { text: e?.code === 'permission-denied' ? '지금은 순위표에서 요청할 수 없습니다. 친구 화면에서 코드로 요청하세요.' : why(e) };
    }
  }

  /* ---------- 누르기 ---------- */
  function setNick() {
    const nick = $('friends-nick-in').value.normalize('NFC').trim();
    if (!nickFits(nick)) return tell('닉네임은 한글, 영어, 숫자, _ 로 8글자까지입니다.');
    if (busy) return;
    pass.nick = nick; keepPass(); // 프로필과 경쟁전에서도 이 닉네임이 처음에 나온다
    $('friends-nick').hidden = true;
    fetchAll();
  }
  function ask() {
    const code = tidyCode($('friends-in').value);
    if (code.length !== 8) return tell('친구 코드는 8글자입니다.');
    if (people.filter(p => p.state !== 'asked').length >= MOST) return tell(`친구와 보낸 요청은 ${MOST}명까지입니다.`);
    run(async to => {
      tell('보내는 중입니다.');
      const how = await to.ask(code);
      tell({ none: '없는 코드입니다. 다시 확인하세요.', self: '내 코드입니다. 친구의 코드를 적으세요.', friend: '이미 친구입니다.', sent: '이미 요청을 보냈습니다. 친구가 수락하기를 기다리는 중입니다.', now: '상대도 요청을 보내서 바로 친구가 되었습니다.', ok: '요청을 보냈습니다. 친구가 수락하면 친구가 됩니다.' }[how]);
      if (how === 'ok' || how === 'now') { $('friends-in').value = ''; await refresh(to); }
    });
  }
  open.addEventListener('click', show);
  page.querySelector('.back').addEventListener('click', () => view('lobby'));
  $('friends-login').querySelector('button').addEventListener('click', () => signIn());
  $('friends-nick-go').addEventListener('click', setNick);
  $('friends-ask').addEventListener('click', ask);
  $('friends-copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(dashed(mine.code)); tell('코드를 복사했습니다.'); }
    catch { getSelection().selectAllChildren($('friends-code')); tell('코드를 길게 눌러 복사하세요.'); }
  });
  $('friends-renew').addEventListener('click', () => {
    const b = $('friends-renew');
    if (!b.dataset.asked) { b.dataset.asked = '1'; b.textContent = '정말 바꾸기'; $('friends-renew-say').textContent = '바꾸면 전 코드로는 더 이상 요청할 수 없습니다. 지금 친구는 그대로입니다.'; return; }
    run(async to => { const card = myCard(), code = await to.put(card, true); if (to !== remote) return; mine = { ...card, code }; delete b.dataset.asked; b.textContent = '코드 바꾸기'; draw(); tell('새 코드로 바꿨습니다.'); });
  });
  for (const [input, act] of [['friends-in', ask], ['friends-nick-in', setNick]]) $(input).addEventListener('keydown', e => { if (e.code === 'Escape') return; e.stopPropagation(); if (e.code === 'Enter' && !e.isComposing) act(); });
  setInterval(peek, LOOK);
  document.addEventListener('visibilitychange', peek);

  const swap = to => { remote = to; mine = null; people = []; known = null; turn++; count(0); tell(''); if (page.hidden) draw(); else show(); };
  return {
    get on() { return usable(); }, get remote() { return remote; }, row, askIn,
    async state(uid) { return usable() ? (await ties()).find(p => p.uid === uid)?.state : undefined; },
    async list() { return usable() ? (await remote.all()).filter(p => p.state === 'friend') : []; },
    plug(to) { swap(to); peek(); },
    unplug() { swap(null); },
  };
})();
