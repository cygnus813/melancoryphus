// 친구: 내 코드, 요청 보내기, 받은 요청, 친구 목록. 화면과 메뉴의 버튼도 여기서 만든다
// 서버는 Friends.plug(remote)로 끼운다. 사이트에서는 로그인하면 login.js가 끼우고(friends-server.js), Claude 링크에는 없다
// 다른 곳에서 쓰는 것: Friends.on, Friends.open(), Friends.state(uid) 그 사람과의 사이, Friends.list() 서로 수락한 친구들 [{ uid, nick, title, frame, face }]
//   프로필 창(ranking.js)의 버튼: Friends.askFrom(사람, 방) 코드 없이 요청, Friends.accept, Friends.drop, Friends.call(다인 플레이 초대), Friends.give(선물). 모두 { state, text }를 돌려준다
const Friends = (() => {
  const MOST = 50, LOOK = 90000; // 친구의 수, 받은 요청이 있는지 다시 보는 간격
  const GIFT = { coins: 50, most: 10 }; // 친구의 선물 하나의 코인, 하루에 받을 수 있는 수
  const ONLINE = 210000, BEAT = 120000, CALL = 12000, CALL_LAST = 600000; // 이 안에 소식이 있으면 접속 중, 소식을 보내는 간격, 초대를 보는 간격, 초대가 살아 있는 시간
  const el = (tag, cls = '', text = '') => Object.assign(document.createElement(tag), { className: cls, textContent: text });
  let remote = null, mine = null, people = [], seen = {}, gifts = null, tab = '', busy = false, turn = 0; // mine: 서버에 있는 내 명함

  /* ---------- 화면 만들기 ---------- */
  const open = Object.assign(el('button'), { id: 'menu-friends' });
  open.append(el('b', '', '친구'), Object.assign(el('span', 'count'), { hidden: true }));
  $('menu-profile').after(open);
  const page = Object.assign(el('section', 'book'), { id: 'friends', hidden: true });
  page.innerHTML = `<header><button class="back">뒤로</button><h2>친구</h2></header>
    <div class="body">
      <div id="friends-login" class="only-here" hidden><span></span><button>구글로 로그인</button></div>
      <div id="friends-nick" class="way" hidden><h3>닉네임 정하기</h3><p>친구에게 보이는 이름입니다. 본명 대신 별명을 쓰세요.</p><div class="ask"><input id="friends-nick-in" maxlength="8" autocomplete="off" spellcheck="false" aria-label="닉네임" placeholder="닉네임 (8글자까지)"><button id="friends-nick-go">정하기</button></div></div>
      <div id="friends-tabs" class="row" hidden><button data-tab="list">친구</button><button data-tab="asks">요청</button><button data-tab="add">친구 추가</button></div>
      <p id="friends-say" class="say" role="status"></p>
      <div id="friends-gifts" class="row" hidden><button id="friends-take" class="money"></button><button id="friends-give"></button></div>
      <div id="friends-list" hidden></div>
      <div id="friends-asks" hidden></div>
      <div id="friends-top" hidden>
        <div class="way"><h3>내 친구 코드</h3><b id="friends-code"></b><div class="row"><button id="friends-copy">복사</button><button id="friends-renew">코드 바꾸기</button></div><p id="friends-renew-say" class="dim">친구에게 알려 주면 나에게 요청을 보낼 수 있습니다.</p></div>
        <div class="way"><h3>코드로 추가</h3><p>친구의 코드 8글자를 적으세요. 친구가 수락하면 서로 친구가 됩니다.</p><div class="ask"><input id="friends-in" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="send" aria-label="친구 코드" placeholder="예: ABCD-2345"><button id="friends-ask">요청</button></div><p class="dim">랭킹에서 프로필을 눌러 요청할 수도 있습니다.</p></div>
      </div>
      <p id="friends-note" class="dim"></p>
    </div>`;
  const toast = Object.assign(el('div'), { id: 'invite', hidden: true });
  toast.setAttribute('role', 'alert');
  $('title').append(toast);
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
  function count(n = people.filter(p => p.state === 'asked').length + takable()) { const c = open.querySelector('.count'); c.textContent = n; c.hidden = !n; open.setAttribute('aria-label', n ? `친구, 새 소식 ${n}개` : '친구'); }
  let friends = []; // 친구들의 uid. 접속 표시와 초대는 친구가 있을 때만 한다
  const setPals = list => { if (list.join() !== friends.join()) People.forget(); friends = list; };
  async function peek() { // 받은 요청과 선물의 수만 본다
    if (!usable() || document.hidden || $('lobby').hidden) return;
    const to = remote;
    try {
      const [list, got] = await Promise.all([to.pairs(), extra(to, 'gifts')]);
      if (to !== remote) return;
      setPals(list.filter(p => p.state === 'friend').map(p => p.uid)); if (got) gifts = got;
      count(list.filter(p => p.state === 'asked').length + takable());
      beat();
    } catch {}
  }
  // 랭킹, 선물, 접속 표시는 새 규칙이 있어야 된다. 없으면 null이고 그 부분만 숨긴다
  const extra = (to, what, ...a) => to[what] ? to[what](...a).catch(() => null) : Promise.resolve(null);
  async function refresh(to) {
    const n = ++turn, [list, got] = await Promise.all([to.all(), extra(to, 'gifts')]), pals = list.filter(p => p.state === 'friend').map(p => p.uid), last = await extra(to, 'seen', pals);
    if (to !== remote || n !== turn) return;
    setPals(pals); seen = last || {}; gifts = got; known = null;
    people = list.sort((a, b) => online(b.uid) - online(a.uid) || (seen[b.uid]?.at || 0) - (seen[a.uid]?.at || 0) || a.nick.localeCompare(b.nick, 'ko'));
    if (!tab) tab = pals.length ? 'list' : people.some(p => p.state === 'asked') ? 'asks' : 'add';
    count(); draw();
  }
  async function sync(to) { // 내 명함이 바뀌었으면 다시 올린다. 닉네임이 없으면 올리지 않는다
    if (!mine) { const got = await to.me(); if (to !== remote) return; mine = got; }
    const card = myCard();
    if (!card.nick || mine && same(card, mine)) return;
    const code = await to.put(card);
    if (to === remote) mine = { ...card, code };
  }

  /* ---------- 그리기 ---------- */
  const online = uid => !!seen[uid] && Date.now() - seen[uid].at < ONLINE;
  const DOING = { menu: '접속 중', play: '게임하는 중', rival: '경쟁전 하는 중', party: '다인 플레이 하는 중' };
  function lastSeen(uid) {
    if (!seen[uid]) return '';
    if (online(uid)) return DOING[seen[uid].doing] || DOING.menu;
    const m = Math.floor((Date.now() - seen[uid].at) / 60000);
    return `${m < 60 ? `${m}분` : m < 1440 ? `${Math.floor(m / 60)}시간` : `${Math.floor(m / 1440)}일`} 전에 접속`;
  }
  // 한 사람의 줄: 초상화, 수식언, 닉네임, 버튼들 [[글자, 하는 일, 못 누르는지]]. 줄을 누르면 프로필 창이 뜬다
  function row(p, acts = [], note = '') {
    const line = el('div', 'friend can'), who = el('button', 'who'), text = el('span');
    who.setAttribute('aria-label', `${p.nick} 프로필`);
    text.append(titleText(p.title), el('b', '', p.nick));
    if (note) text.append(el('small', online(p.uid) ? 'on' : 'dim', note));
    who.append(framed(p.face, p.frame), text);
    who.addEventListener('click', () => People.open(p));
    line.append(who);
    for (const [text, act, off] of acts) { const b = Object.assign(el('button', '', text), { disabled: !!off }); b.addEventListener('click', act); line.append(b); }
    return line;
  }
  function draw() {
    const on = usable(), named = on && !!mine;
    $('friends-login').hidden = on;
    $('friends-login').querySelector('span').textContent = testing ? '관리자 모드를 끄면 친구를 볼 수 있습니다.' : $('login') ? '로그인하면 친구를 추가할 수 있습니다.' : '친구는 게임 사이트에서만 됩니다.';
    $('friends-login').querySelector('button').hidden = testing || !$('login');
    $('friends-tabs').hidden = !named;
    for (const [id, t] of [['friends-list', 'list'], ['friends-asks', 'asks'], ['friends-top', 'add']]) $(id).hidden = !named || tab !== t;
    $('friends-code').textContent = named ? dashed(mine.code) : '';
    $('friends-note').textContent = tab === 'list' && named ? `선물은 친구마다 하루에 한 번 보낼 수 있고, 하나에 코인 ${GIFT.coins}개입니다. 받는 것은 하루에 ${GIFT.most}개까지입니다. 접속 표시는 친구에게만 보입니다.` : '다른 사람에게는 닉네임, 프로필, 게임 기록만 보입니다. 구글 계정의 이름과 이메일은 보이지 않습니다.';
    const of = state => people.filter(p => p.state === state), pals = of('friend'), asked = of('asked'), sent = of('sent');
    for (const b of $('friends-tabs').children) {
      b.setAttribute('aria-pressed', b.dataset.tab === tab);
      b.textContent = { list: `친구${pals.length ? ` ${pals.length}` : ''}`, asks: `받은 요청${asked.length ? ` ${asked.length}` : ''}`, add: '친구 추가' }[b.dataset.tab];
    }
    $('friends-gifts').hidden = !named || tab !== 'list' || !gifts || !pals.length;
    if (!named) return;
    const n = takable(), left = pals.filter(p => !gifts?.sent.includes(p.uid)).length;
    $('friends-take').innerHTML = n ? `${svg('coin')}선물 ${n}개 받기` : '받을 선물 없음'; $('friends-take').disabled = !n;
    $('friends-give').textContent = left ? '모두에게 선물하기' : '선물을 모두 보냄'; $('friends-give').disabled = !left;
    const change = (job, done) => () => run(async to => { tell(''); await job(to); tell(done); await refresh(to); });
    const say = job => () => run(async to => { tell(''); const { text } = await job(); tell(text); await refresh(to); });
    $('friends-list').replaceChildren(...pals.map(p => row(p, [
      ...(typeof Party !== 'undefined' && gifts ? [['초대', () => invite(p)]] : []),
      ...(gifts ? [[gifts.sent.includes(p.uid) ? '선물함' : '선물', say(() => give(p)), gifts.sent.includes(p.uid)]] : [])], lastSeen(p.uid))),
      ...(pals.length ? [] : [el('p', 'dim', '아직 친구가 없습니다. 친구 추가에서 코드를 주고받거나, 랭킹에서 프로필을 눌러 요청해 보세요.')]));
    $('friends-asks').replaceChildren(
      ...asked.map(p => row(p, [['수락', change(to => to.accept(p.uid), `${p.nick} 님과 친구가 되었습니다.`)], ['거절', change(to => to.drop(p.uid), '요청을 거절했습니다.')]])),
      ...(asked.length ? [] : [el('p', 'dim', '받은 요청이 없습니다.')]),
      ...(sent.length ? [el('h3', '', `보낸 요청 ${sent.length}`), ...sent.map(p => row(p, [['취소', change(to => to.drop(p.uid), '요청을 취소했습니다.')]]))] : []));
  }

  /* ---------- 선물 ---------- */
  // 서버가 하루 한 번을 지키고, 하루에 받는 수는 이 기기에서 센다
  const kstDay = () => Math.floor((Date.now() + 9 * 36e5) / 864e5);
  const tookToday = () => { const [day, n] = (load('gift-day') || '').split(':').map(Number); return day === kstDay() ? n : 0; };
  const takable = () => gifts ? Math.max(0, Math.min(gifts.got.length, GIFT.most - tookToday())) : 0;
  async function give(p) {
    try { await remote.give(p.uid); } catch (e) { return { text: e?.code === 'permission-denied' ? '오늘은 이미 보냈거나, 이제 친구가 아닙니다.' : why(e) }; }
    gifts?.sent.push(p.uid);
    return { text: `${p.nick} 님에게 선물을 보냈습니다.` };
  }
  function giveAll() {
    run(async to => {
      tell('보내는 중입니다.');
      const left = people.filter(p => p.state === 'friend' && !gifts.sent.includes(p.uid)), done = await Promise.all(left.map(p => to.give(p.uid).then(() => 1, () => 0))), n = done.filter(Boolean).length;
      tell(n ? `${n}명에게 선물을 보냈습니다.` : '보내지 못했습니다. 잠시 뒤 다시 하세요.');
      await refresh(to);
    });
  }
  function takeAll() {
    run(async to => {
      const from = gifts.got.slice(0, takable()); let n = 0;
      for (const who of from) if (await to.take(who).catch(() => false)) { n++; try { localStorage.setItem('gift-day', `${kstDay()}:${tookToday() + 1}`); } catch {} wallet.coins += GIFT.coins; keep(); } // 받았다고 적힌 것만 코인으로 준다
      if (n) sound('promote');
      tell(n ? `선물 ${n}개에서 코인 ${comma(n * GIFT.coins)}개를 받았습니다.` : '받지 못했습니다. 잠시 뒤 다시 하세요.');
      await refresh(to);
    });
  }

  /* ---------- 접속 표시와 다인 플레이 초대 ---------- */
  let beaten = { at: 0, doing: '' };
  const doing = () => !$('title').hidden ? 'menu' : scene.coop?.on ? 'party' : scene.rival ? 'rival' : 'play';
  function beat() {
    if (!usable() || document.hidden || !friends.length || !scene || !remote.beat) return;
    const now = doing();
    if (Date.now() - beaten.at < (now === beaten.doing ? BEAT : 20000)) return;
    beaten = { at: Date.now(), doing: now };
    remote.beat(now).catch(() => { beaten.at = Date.now() + 600000; }); // 새 규칙을 게시하기 전이면 한참 뒤에 다시
  }
  async function invite(p) {
    const room = await Party.host();
    if (!room.code) { tell(room.text); return { text: room.text }; }
    try { await remote.invite(p.uid, room.code); } catch (e) { const text = `초대를 보내지 못했습니다. 방 코드 ${room.code}를 직접 알려 주세요.`; Party.tell(text); return { text }; }
    const text = `${p.nick} 님을 초대했습니다. 친구가 게임 메뉴에 있으면 초대가 보입니다.`;
    Party.tell(text);
    return { text };
  }
  let called = 0; // 마지막으로 보여 준 초대의 시각
  async function hearCall() {
    if (!usable() || document.hidden || $('title').hidden || !friends.length || !remote.invited || typeof Party === 'undefined' || Party.on) return;
    const to = remote, c = await extra(to, 'invited');
    if (!c || to !== remote || c.at === called || Date.now() - c.at > CALL_LAST || $('title').hidden) return;
    called = c.at;
    const close = () => { toast.hidden = true; to.uninvite().catch(() => {}); }, yes = el('button', '', '들어가기'), no = el('button', '', '닫기');
    yes.addEventListener('click', () => { close(); People.close(); Party.enter(c.code); });
    no.addEventListener('click', close);
    toast.replaceChildren(el('b', '', `${c.nick} 님이 다인 플레이에 초대했습니다`), yes, no);
    toast.hidden = false; sound('bell');
  }
  function show() {
    view('friends'); tell(''); tab = friends.length ? 'list' : ''; $('friends-nick').hidden = true;
    $('friends-renew-say').textContent = '친구에게 알려 주면 나에게 요청을 보낼 수 있습니다.'; $('friends-renew').textContent = '코드 바꾸기'; delete $('friends-renew').dataset.asked;
    draw(); fetchAll();
  }
  function fetchAll() {
    run(async to => {
      if (!mine) tell('불러오는 중입니다.');
      try { await sync(to); } catch (e) { if (to === remote && e?.code === 'permission-denied') return tell('친구 기능을 아직 쓸 수 없습니다. 조금 뒤에 다시 들어와 보세요.'); throw e; } // 새 규칙을 게시하기 전
      if (to !== remote) return;
      tell('');
      if (!mine) { $('friends-nick').hidden = false; $('friends-nick-in').value ||= myNick(); return; }
      await refresh(to);
    });
  }

  /* ---------- 프로필 창에서 (ranking.js) ---------- */
  let known = null; // 나와 사이가 있는 사람들. 한 번 읽은 것을 잠깐 함께 쓴다 { at, list }
  function ties() { if (!known || Date.now() - known.at > 5000) known = { at: Date.now(), list: remote.pairs() }; return known.list; }
  // 랭킹에 있거나 경쟁전의 같은 방(room)에 있는 사람에게 코드 없이 요청한다. { state, text }를 돌려준다
  async function askFrom({ uid, nick }, room) {
    const to = remote;
    if (!myCard().nick) return { text: '닉네임을 먼저 정하세요.' };
    try {
      const list = await to.pairs(), was = list.find(p => p.uid === uid)?.state;
      if (was !== 'asked' && list.filter(p => p.state !== 'asked').length >= MOST) return { state: was, text: `친구와 보낸 요청은 ${MOST}명까지입니다.` };
      await sync(to);
      const how = await to.askBoard(uid).catch(e => { if (e?.code === 'permission-denied' && room) return to.askIn(room, uid); throw e; }); // 랭킹에 아직 없으면 같은 방으로
      known = null; peek();
      return { ok: { state: 'sent', text: `${nick} 님에게 친구 요청을 보냈습니다.` }, sent: { state: 'sent', text: '이미 요청을 보냈습니다.' }, friend: { state: 'friend', text: '이미 친구입니다.' }, now: { state: 'friend', text: `${nick} 님과 친구가 되었습니다.` } }[how];
    } catch (e) {
      return { text: e?.code === 'permission-denied' ? '지금은 여기서 요청할 수 없습니다. 친구 화면에서 코드로 요청하세요.' : why(e) };
    }
  }

  async function change(job, state, text) { try { await job(remote); known = null; People.forget(); peek(); if (!page.hidden) refresh(remote).catch(() => {}); return { state, text }; } catch (e) { return { text: why(e), failed: true }; } }
  const accept = p => change(async to => { await sync(to); await to.accept(p.uid); }, 'friend', `${p.nick} 님과 친구가 되었습니다.`);
  const dropped = (p, text) => change(to => to.drop(p.uid), undefined, text);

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
  for (const b of $('friends-tabs').children) b.addEventListener('click', () => { tab = b.dataset.tab; tell(''); draw(); });
  $('friends-take').addEventListener('click', takeAll);
  $('friends-give').addEventListener('click', giveAll);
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
  setInterval(beat, 15000);
  setInterval(hearCall, CALL);
  document.addEventListener('visibilitychange', peek);

  const swap = to => { remote = to; mine = null; people = []; friends = []; seen = {}; gifts = null; tab = ''; known = null; beaten = { at: 0, doing: '' }; toast.hidden = true; turn++; count(0); tell(''); if (page.hidden) draw(); else show(); };
  return {
    get on() { return usable(); }, get remote() { return remote; }, open: show, askFrom, accept, drop: dropped, call: invite, give, lastSeen, canGive: uid => !!gifts && !gifts.sent.includes(uid), extras: () => !!gifts,
    async state(uid) { return usable() ? (await ties()).find(p => p.uid === uid)?.state : undefined; },
    async list() { return usable() ? (await remote.all()).filter(p => p.state === 'friend') : []; },
    plug(to) { swap(to); peek(); },
    unplug() { swap(null); },
  };
})();
