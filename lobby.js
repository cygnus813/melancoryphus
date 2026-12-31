// 경쟁전의 화면: 일반과 프라이빗, 방 찾기, 닉네임, 순위표, 패스. 규칙은 rival.js, 숫자는 config.js의 rival
// 순위표가 있는 서버는 Ranks.plug(remote)로 끼운다. 사이트에서는 로그인하면 login.js가 끼우고(ranks.js), Claude 링크에는 없다
//   remote = { uid, room(id): { id, name, owner, nick } | null, make(name, pass), join(id, nick, pass), start(id), submit(id, 시즌, 기록), top(id, 시즌), drop(id, 시즌, uid) }
//   오류의 code: 'taken' 다른 사람이 쓰는 닉네임, 'permission-denied' 비밀번호가 틀림
const PASS = RULE.pass;

/* ---------- 시즌 ---------- */
// 한국 시간의 달마다 새 시즌. 이름은 y2027m01 같은 꼴
// 첫 시즌만 예외다: 이름은 y2027m1이지만 2026년 12월에 끝난다 (2026-12-31에 끝내기로 바꿈). 그 뒤는 y2027m01, y2027m02처럼 두 자리로 적어 구별한다
// 서버에서는 앞의 0을 떼고 쓴다 (ranks.js)
const FIRST_MONTH = 2026 * 12 + 11;
const monthOf = key => { if (key === PASS.first) return FIRST_MONTH; const [, y, m] = /^y(\d{4})m(\d{1,2})$/.exec(key) || []; return y ? y * 12 + (m - 1) : 0; };
const keyOfMonth = n => n <= FIRST_MONTH ? PASS.first : `y${Math.floor(n / 12)}m${String(n % 12 + 1).padStart(2, '0')}`;
function seasonNow(at = Date.now()) {
  const d = new Date(at + 9 * 36e5);
  return keyOfMonth(d.getUTCFullYear() * 12 + d.getUTCMonth());
}
const seasonsSoFar = () => Array.from({ length: monthOf(seasonNow()) - monthOf(PASS.first) + 1 }, (_, i) => keyOfMonth(monthOf(PASS.first) + i));
const seasonName = key => `${monthOf(key) % 12 + 1}월 시즌`;
function seasonLeft(at = Date.now()) { // 시즌이 끝날 때까지 남은 날
  const n = monthOf(seasonNow(at)) + 1;
  return Math.ceil((Date.UTC(Math.floor(n / 12), n % 12, 1) - 9 * 36e5 - at) / 864e5);
}

/* ---------- 패스 ---------- */
// pass(game.js)는 { key: 시즌, points, got: 받은 레벨까지, runs: 경쟁전 판 수, nick: 마지막에 쓴 닉네임, rooms: 들어간 방 [{ id, name }] }
const passLevel = p => Math.floor(p.points / PASS.need);
function seasonLook(key) { const list = PASS.looks, [id, look] = list[((monthOf(key) - monthOf(PASS.first)) % list.length + list.length) % list.length]; return { id, costume: COSTUMES[id].find(c => c.id === look) }; }
const rewardAt = level => PASS.rewards[level - 1] || PASS.tail;
// level의 보상을 준다. 화면에 보일 [이름, 수]를 돌려준다
function grant(level, key) {
  const [kind, n] = rewardAt(level);
  if (kind === 'look') {
    const { id, costume } = seasonLook(key);
    if (hasLook(id, costume)) { wallet.silver += PASS.again; return ['은실', PASS.again]; }
    const h = wallet.heroes[id];
    if (h) h.looks.push(costume.id); else (wallet.early[id] ||= []).push(costume.id);
    return [`${CONFIG.characters[id].name} 의상 ${costume.name}`, 1];
  }
  if (kind === 'souls') {
    const id = wallet.heroes[scene?.who] && room(scene.who) ? scene.who : Object.keys(wallet.heroes).find(room);
    if (!id) { wallet.silver += n; return ['은실', n]; }
    const got = giveSouls(id, n);
    if (got.silver) return ['영혼석과 은실', n];
    return [`${CONFIG.characters[id].name}의 영혼석`, n];
  }
  wallet[kind] += n;
  return [MONEY[kind][0], n];
}
function claimPass() {
  const sum = new Map();
  while (pass.got < passLevel(pass)) { const [name, n] = grant(++pass.got, pass.key); sum.set(name, (sum.get(name) || 0) + n); }
  if (sum.size) { keep(); keepPass(); }
  return [...sum].map(([name, n]) => name.includes(' 의상 ') ? name : `${name} ${comma(n)}`);
}
// 달이 바뀌었으면 새 패스를 시작한다. 지난 패스에서 받지 않은 보상은 저절로 받는다
let leftover = null; // 저절로 받은 보상을 화면에 한 번 알린다
function turnPass() {
  const now = seasonNow();
  if (monthOf(pass.key) >= monthOf(now)) return;
  if (pass.key) { const got = claimPass(); if (got.length) leftover = got; }
  Object.assign(pass, { key: now, points: 0, got: 0 });
  keepPass();
}
const keepPass = () => save('pass', JSON.stringify(pass));
// 얻은 포인트를 패스에 더한다. 코인처럼 몇 초마다 저장한다
function bankPoints(s) {
  const more = s.points - s.purse.points;
  if (!s.rival || !more) return;
  turnPass();
  s.purse.points = s.points;
  pass.points += more;
  keepPass();
}

/* ---------- 서버 ---------- */
// 보내지 못한 기록은 이 기기에 남겨 두었다가 다시 보낸다. 게임이 갑자기 닫혀도 몇 초 전까지의 기록이 남는다
const Ranks = (() => {
  const WORN = 'rank-look'; // 순위표에 올라가 있는 내 장식. 지금 장식과 다르면 다시 올려야 한다
  const LEFT = 'rival-run'; // 이 기기에 남겨 둔 기록 { uid, room, season, secs, hero, skin, title, frame }
  let remote = null, started = Promise.resolve(), sending = null;
  const read = () => { try { return JSON.parse(load(LEFT)); } catch { return null; } };
  const put = v => { try { v ? localStorage.setItem(LEFT, JSON.stringify(v)) : localStorage.removeItem(LEFT); } catch {} };
  // 남은 기록을 보낸다: 'done' 보냄, 'none' 보낼 것이 없음, 'wait' 나중에 다시, 'no' 서버가 받지 않음
  async function flush() {
    if (sending) return sending;
    const run = read();
    if (!run) return 'none';
    if (!remote) return 'wait';
    if (run.uid !== remote.uid) { put(null); return 'no'; }
    sending = (async () => {
      try { await started; await remote.submit(run.room, run.season, { secs: run.secs, hero: run.hero, skin: run.skin, title: run.title || '', frame: run.frame || '' }); put(null); return 'done'; }
      catch (e) { if (e?.code === 'permission-denied') { put(null); return 'no'; } return 'wait'; }
      finally { sending = null; }
    })();
    return sending;
  }
  // 프로필의 장식을 바꾸면 이미 올라간 기록의 장식도 바꾼다. 여러 번 바꿔도 마지막 것만 보낸다
  // 이 기기에서 바꾼 적이 없으면(changed를 받은 적이 없으면) 보내지 않는다. 새 기기의 빈 프로필이 순위표를 지우지 않게 한다
  const look = () => { const { title, frame } = myDecor(); return { title, frame }; }, inRooms = () => ['all', ...pass.rooms.map(r => r.id)];
  let soon = 0;
  async function dress(changed) {
    if (testing) return;
    if (changed) { try { localStorage.setItem(WORN, 'new'); } catch {} clearTimeout(soon); soon = setTimeout(() => dress(), 1500); return; }
    const to = remote, now = look(), done = JSON.stringify(now), had = load(WORN);
    if (!to?.dress || had === done || !had && !now.title && !now.frame) return;
    try { await to.dress(inRooms(), seasonNow(), now); } catch { return; } // 연결이 안 되면 다음에 순위표를 열 때 다시 보낸다
    if (to === remote && !testing && JSON.stringify(look()) === done) try { localStorage.setItem(WORN, done); } catch {}
  }
  // 닉네임을 바꾸면 들어간 방 모두에서 바꾼다. 그 방의 다른 사람이 쓰고 있어 못 바꾼 방의 이름들을 돌려준다
  async function rename(nick, except) {
    const to = remote, kept = [];
    for (const id of inRooms()) {
      if (id === except) continue;
      const r = await to.room(id);
      if (!r?.nick || r.nick === nick) continue;
      try { await to.join(id, nick); } catch (e) { if (e?.code !== 'taken') throw e; kept.push(r.name); }
    }
    return kept;
  }
  // 저장에서 닉네임이 빠졌어도 서버의 방에는 남아 있다. 그것을 찾아 메뉴에 보인다. 계정 저장을 맞추기 전일 수 있으므로 저장하지는 않는다
  let nick = '';
  async function findNick() {
    const to = remote;
    try { for (const id of inRooms()) { if (pass.nick) return; const r = await to.room(id); if (to !== remote) return; if (r?.nick) { nick = r.nick; return drawNick(); } } } catch {} // 연결이 안 되면 다음에 열 때 찾는다
  }
  const drawNick = () => { if (!$('lobby').hidden) showBadge(); if (!$('profile').hidden) showProfile(); };
  return {
    get nick() { return nick; },
    get on() { return !!remote; }, get remote() { return remote; }, flush, put, read, dress, rename,
    plug(to) { remote = to; nick = ''; flush(); showRival(); findNick(); },
    unplug() { remote = null; nick = ''; showRival(); drawNick(); },
    // 판을 시작한 때를 서버에 적는다. 버틴 시간이 실제로 흐른 시간보다 길면 서버가 받지 않는다
    begin(room) { started = flush().then(() => remote?.start(room.id)); started.catch(() => {}); },
  };
})();

/* ---------- 한 판의 시작과 끝 ---------- */
let place1 = null; // 지금 보고 있는 방 { id, name, owner, nick }
function startRun(s) { // begin(game.js)이 새 판을 시작할 때 부른다
  s.run = null;
  if (!s.rival) return;
  turnPass();
  if (testing || !Ranks.on || !s.rival.nick) return;
  s.run = { uid: Ranks.remote.uid, room: s.rival.id, hero: s.who, skin: wallet.heroes[s.who]?.wear || '', ...myDecor() };
  Ranks.begin(s.rival);
}
const secsOf = s => Math.floor(s.stay);
function noteRun(s) { if (s.run && secsOf(s) > 0) Ranks.put({ ...s.run, season: seasonNow(), secs: secsOf(s) }); }
// 판이 끝났거나 도중에 그만두었다. 한 번만 보낸다
function endRun(s) {
  if (!s.run) return Promise.resolve('none');
  noteRun(s); s.run = null;
  return Ranks.flush();
}
function settleRival(s) {
  bank(s);
  pass.runs++; keepPass();
  s.sent = s.run ? endRun(s) : null;
}
function rivalResult(s) {
  const { rival } = s, secs = secsOf(s), level = passLevel(pass), ready = level - pass.got;
  menu(`${comma(secs)}초`, s.sent ? '기록을 보내는 중입니다.' : testing ? '관리자 모드라서 순위표에 올리지 않습니다.' : Ranks.on ? '닉네임을 정하지 않아 순위표에 올리지 않았습니다.' : '로그인하지 않아 순위표에 올리지 않았습니다.', '다시 도전');
  $('to-pick').textContent = rival.id === 'all' ? '순위표' : `${rival.name} 순위표`; $('to-pick').hidden = false;
  $('score-time').textContent = clock(s.stay); $('score-kills').textContent = s.kills; $('score-level').textContent = s.level;
  $('gain-points').textContent = `+${comma(s.points)}`;
  $('gain-text').textContent = `패스 ${level}레벨, 다음 레벨까지 ${comma(PASS.need - pass.points % PASS.need)}${ready > 0 ? `. 받을 보상 ${ready}개` : ''}`;
  $('gain').hidden = false;
  $('build').innerHTML = build(s);
  for (const id of ['build', 'score', 'menu']) $(id).hidden = false;
  s.sent?.then(async how => {
    if (s.result !== 'lose' || scene.sent !== s.sent) return;
    const say = text => { $('menu-text').textContent = text; };
    if (how === 'wait') return say('인터넷에 연결되지 않아 이 기기에 남겨 두었습니다. 다음에 저절로 보냅니다.');
    if (how === 'no') return say('서버가 이 기록을 받지 않았습니다.');
    try {
      const list = await ranking(rival.id), at = list.findIndex(r => r.uid === Ranks.remote.uid);
      if (scene.result) say(at < 0 ? '기록을 보냈습니다.' : `${rival.name} ${at + 1}위${list[at].secs === secs ? ', 내 최고 기록입니다!' : `. 내 최고 기록은 ${comma(list[at].secs)}초입니다.`}`);
    } catch { say('기록을 보냈습니다.'); }
  });
}
// 오래 버틴 순서. 같으면 먼저 기록한 사람이 위
async function ranking(id) { return (await Ranks.remote.top(id, seasonNow())).sort((a, b) => b.secs - a.secs || a.at - b.at); }

/* ---------- 경쟁전 화면 ---------- */
const signIn = () => $('login')?.click(); // 사이트에만 있는 로그인 버튼
function showRival() {
  if ($('rival').hidden) return;
  turnPass();
  const level = passLevel(pass), ready = level - pass.got;
  $('rival-season').textContent = `${seasonName(pass.key)}, ${seasonLeft()}일 남음`;
  $('pass-line').textContent = `${level}레벨${ready > 0 ? `, 받을 보상 ${ready}개` : ''}`;
  $('pass-fill').style.width = pass.points % PASS.need / PASS.need * 100 + '%';
  $('to-pass').classList.toggle('can', ready > 0);
  $('rival-login').hidden = Ranks.on || testing;
  $('rival-in').hidden = !$('login');
  $('rival-login-text').textContent = $('login') ? '로그인해야 순위표를 보고 기록을 올릴 수 있습니다. 하지 않아도 일반 경쟁은 할 수 있고 포인트도 얻습니다.' : '방과 순위표는 게임 사이트에서만 됩니다. 여기서는 연습하며 포인트를 얻을 수 있습니다.';
  $('my-rooms').replaceChildren(...pass.rooms.map(r => { const b = document.createElement('button'); b.textContent = r.name; b.addEventListener('click', () => enterRoom(r.id)); return b; }));
  $('my-rooms').hidden = !pass.rooms.length || !Ranks.on || testing;
}
function openRival() { view('rival'); $('room-say').textContent = ''; closeFound(); showRival(); }
const roomKey = text => text.normalize('NFC').replace(/\s+/g, '').toLowerCase();
const roomFits = id => /^[a-z0-9가-힣-]{1,12}$/.test(id) && id !== 'all';
const nickFits = n => /^[A-Za-z0-9가-힣_]{1,8}$/.test(n);
let found = null; // 찾은 방, 또는 새로 만들 방 { name, fresh: true }
function closeFound() { found = null; $('found').hidden = true; $('found-say').textContent = ''; $('found-pass').value = ''; }
const said = e => e?.code === 'taken' ? '이 방에서 다른 사람이 쓰는 닉네임입니다.' : e?.code === 'permission-denied' ? '비밀번호가 맞지 않습니다.' : '연결하지 못했습니다. 잠시 뒤 다시 하세요.';
const needLogin = () => testing ? '관리자 모드를 끄면 방에 들어갈 수 있습니다.' : Ranks.on ? '' : $('login') ? '로그인하면 방에 들어갈 수 있습니다.' : '방은 게임 사이트에서만 됩니다.';
let busyRoom = false;
async function once(job, tell) { // 두 번 누르지 않게 한다
  if (busyRoom) return;
  busyRoom = true;
  try { await job(); } catch (e) { tell(said(e)); }
  busyRoom = false;
}
function findRoom() {
  const say = text => { $('room-say').textContent = text; }, name = $('room-name').value.normalize('NFC').replace(/\s+/g, ''), id = roomKey(name);
  closeFound();
  if (needLogin()) return say(needLogin());
  if (!roomFits(id)) return say('방 이름은 한글, 영어, 숫자, - 로 12글자까지입니다.');
  say('찾는 중입니다.');
  once(async () => {
    const got = await Ranks.remote.room(id);
    say('');
    if (got?.nick) return openRoom(got);
    found = got || { name, fresh: true };
    $('found-name').textContent = got ? got.name : `"${name}" 방이 없습니다`;
    $('found-text').textContent = got ? '비밀번호와 이 방에서 쓸 닉네임을 적으세요.' : '이 이름으로 새 방을 만들 수 있습니다. 친구들에게 알려 줄 비밀번호를 정하세요.';
    $('found-go').textContent = got ? '들어가기' : '방 만들기';
    $('found-nick').value ||= myNick();
    $('found').hidden = false;
    $('found-pass').focus();
  }, say);
}
function goFound() {
  const say = text => { $('found-say').textContent = text; }, word = $('found-pass').value.trim(), nick = $('found-nick').value.normalize('NFC').trim();
  if (!found) return;
  if (word.length < 4) return say('비밀번호는 4글자부터입니다.');
  if (!nickFits(nick)) return say('닉네임은 한글, 영어, 숫자, _ 로 8글자까지입니다.');
  say('들어가는 중입니다.');
  const want = found;
  once(async () => {
    const id = roomKey(want.name);
    if (want.fresh) { await Ranks.remote.make(want.name, word); Object.assign(want, { fresh: false, id }); }
    await Ranks.remote.join(id, nick, word);
    pass.nick = nick; keepPass(); // 메뉴와 프로필에도 이 닉네임이 나온다
    remember(id, want.name);
    closeFound();
    openRoom(await Ranks.remote.room(id));
    await renameRest(nick, place1);
  }, say);
}
function remember(id, name) { if (!pass.rooms.some(r => r.id === id)) { pass.rooms.push({ id, name }); keepPass(); } }
function enterRoom(id, rename) {
  if (id === 'all' && (!Ranks.on || testing)) return openRoom({ id: 'all', name: '일반', nick: '' });
  $('room-say').textContent = '들어가는 중입니다.';
  once(async () => {
    const got = await Ranks.remote.room(id);
    $('room-say').textContent = '';
    if (id !== 'all' && !got?.nick) { $('room-name').value = got?.name || id; findRoomLater(); return; }
    openRoom(got);
    if (rename) showNick(true);
  }, text => { $('room-say').textContent = text; });
}
const findRoomLater = () => setTimeout(findRoom); // 앞의 일이 끝난 뒤에 찾는다

/* ---------- 방: 순위표 ---------- */
function openRoom(r) {
  place1 = r;
  view('room');
  $('room-title').textContent = r.id === 'all' ? '일반 경쟁' : r.name;
  $('nick-say').textContent = ''; tellRoom('');
  if (r.nick && !pass.nick) { pass.nick = r.nick; keepPass(); } // 저장에서 빠진 닉네임을 방에 적힌 것으로 되살린다
  $('nick-in').value = r.nick || myNick();
  showNick(!r.nick && Ranks.on && !testing);
  showRanks();
}
// 다른 화면에서 쓰는 닉네임. 바꾸면 들어간 방 모두에서 바뀐다. 겹치는 방만 다를 수 있다
function myNick() { return pass.nick || !testing && Ranks.nick || ''; } // 저장에 없으면 서버의 순위표에 적힌 것
function openNick() { openRival(); enterRoom('all', true); }
const tellRoom = text => { $('room-tell').textContent = text; };
function showNick(open) {
  $('nick').hidden = !open;
  $('nick-now').textContent = place1.nick ? `내 닉네임: ${place1.nick}` : '';
  $('nick-change').hidden = !place1.nick || open;
  $('room-go').textContent = '도전하기';
}
// 순위표에서 친구 요청을 보내는 버튼. 이미 친구이거나 요청을 보냈으면 그렇게 보인다
function friendButton(room, v) {
  const b = document.createElement('button'), now = { friend: '친구입니다', sent: '요청을 보냄', asked: '친구 요청 수락' };
  const set = state => { b.textContent = now[state] || '친구 요청'; b.disabled = state === 'friend' || state === 'sent'; };
  set(); Friends.state(v.uid).then(set, () => {});
  b.addEventListener('click', () => once(async () => { tellRoom('보내는 중입니다.'); const { state, text } = await Friends.askIn(room, v.uid, v.nick); tellRoom(text); set(state); }, tellRoom));
  return b;
}
async function showRanks() {
  const r = place1, list = $('ranks'), note = text => { list.replaceChildren(Object.assign(document.createElement('p'), { className: 'dim', textContent: text })); };
  $('room-season').textContent = `${seasonName(seasonNow())}, ${seasonLeft()}일 남음`;
  if (testing || !Ranks.on) return note(needLogin().replace('방에 들어갈 수', '순위표를 볼 수').replace('방은', '순위표는'));
  note('순위를 불러오는 중입니다.');
  let rows;
  try { await Ranks.flush(); await Ranks.dress(); rows = await ranking(r.id); } catch { return place1 === r && note('순위를 불러오지 못했습니다. 잠시 뒤 다시 들어오세요.'); }
  if (place1 !== r || $('room').hidden) return;
  if (!rows.length) return note('아직 기록이 없습니다. 첫 번째로 올려 보세요.');
  const me = Ranks.remote.uid, canAsk = typeof Friends !== 'undefined' && Friends.on;
  list.replaceChildren(...rows.map((v, i) => {
    const known = CONFIG.characters[v.hero], costume = known && COSTUMES[v.hero]?.find(c => c.id === v.skin), line = document.createElement('div'), el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls, textContent: text });
    line.className = `rank${v.uid === me ? ' me' : ''}${i < 3 ? ' top' : ''}`;
    const who = document.createElement('span');
    who.className = 'who';
    who.append(titleText(v.title), el('b', '', v.nick), el('span', 'dim', known ? known.name + (costume ? `, ${costume.name}` : '') : ''));
    line.append(el('b', 'no', i + 1), known ? framed(`${v.hero}/${costume?.id || ''}`, v.frame) : el('i', '', ''), who, el('b', 'secs', `${comma(v.secs)}초`));
    if (v.uid === me) return line;
    // 다른 사람의 기록을 누르면 할 수 있는 일이 나온다
    const acts = el('div', 'acts', '');
    if (canAsk) acts.append(friendButton(r.id, v));
    if (r.owner === me) { // 방을 만든 사람은 잘못된 기록을 지울 수 있다
      const b = el('button', '', '기록 지우기');
      b.addEventListener('click', () => { if (b.dataset.asked) once(async () => { await Ranks.remote.drop(r.id, seasonNow(), v.uid); showRanks(); }, text => { b.textContent = text; }); else { b.dataset.asked = '1'; b.textContent = '정말?'; } });
      acts.append(b);
    }
    if (acts.children.length) {
      line.append(acts); line.classList.add('can'); line.tabIndex = 0; line.setAttribute('role', 'button'); line.setAttribute('aria-expanded', 'false');
      const open = () => line.setAttribute('aria-expanded', line.classList.toggle('open'));
      line.addEventListener('click', e => { if (!acts.contains(e.target)) open(); });
      line.addEventListener('keydown', e => { if (e.target === line && ['Enter', 'Space'].includes(e.code)) { e.preventDefault(); open(); } });
    }
    return line;
  }));
  if (list.querySelector('.can')) list.append(Object.assign(document.createElement('p'), { className: 'dim', textContent: `다른 사람의 기록을 누르면 ${[canAsk && '친구 요청을 보낼', r.owner === me && '기록을 지울'].filter(Boolean).join(' 수 있고, ')} 수 있습니다.` }));
  list.querySelector('.me')?.scrollIntoView({ block: 'nearest' });
}
function setNick() {
  const say = text => { $('nick-say').textContent = text; }, nick = $('nick-in').value.normalize('NFC').trim(), r = place1;
  if (!nickFits(nick)) return say('닉네임은 한글, 영어, 숫자, _ 로 8글자까지입니다.');
  if (nick === r.nick && nick === pass.nick) { showNick(false); return; }
  say('정하는 중입니다.');
  once(async () => {
    await Ranks.remote.join(r.id, nick);
    r.nick = nick; say('');
    pass.nick = nick; keepPass();
    showNick(false); showRanks();
    await renameRest(nick, r);
  }, say);
}
// 방 r에서 정한 닉네임을 들어간 다른 방에도 쓴다
async function renameRest(nick, r) {
  let kept;
  try { kept = await Ranks.rename(nick, r.id); } catch { return tellRoom('다른 방의 닉네임은 바꾸지 못했습니다. 잠시 뒤 다시 바꿔 보세요.'); }
  if (place1 === r && kept.length) tellRoom(`${kept.join(', ')}에서는 다른 사람이 쓰는 닉네임이라 그대로 두었습니다.`);
}
$('kind-rival').addEventListener('click', openRival);
$('go-all').addEventListener('click', () => enterRoom('all'));
$('rival-in').addEventListener('click', signIn);
$('room-find').addEventListener('click', findRoom);
$('found-go').addEventListener('click', goFound);
$('nick-go').addEventListener('click', setNick);
$('nick-change').addEventListener('click', () => showNick(true));
$('room-back').addEventListener('click', openRival);
$('room-go').addEventListener('click', () => {
  if (Ranks.on && !testing && !place1.nick) { $('nick-say').textContent = '닉네임을 먼저 정하세요.'; return $('nick-in').focus(); }
  openHeroes('rival');
});
for (const [input, act] of [['room-name', findRoom], ['found-pass', goFound], ['found-nick', goFound], ['nick-in', setNick]]) $(input).addEventListener('keydown', e => { e.stopPropagation(); if (e.code === 'Enter' && !e.isComposing) act(); });

/* ---------- 패스 화면 ---------- */
function showPass(said = '') {
  turnPass();
  const level = passLevel(pass), ready = level - pass.got, end = PASS.rewards.length;
  $('pass-title').textContent = `${seasonName(pass.key)} 패스`;
  $('pass-left').textContent = `${seasonLeft()}일 남음`;
  $('pass-level').textContent = `${level}레벨`;
  $('pass-need').textContent = `${comma(pass.points % PASS.need)} / ${comma(PASS.need)}`;
  $('pass-bar').style.width = pass.points % PASS.need / PASS.need * 100 + '%';
  $('pass-claim').disabled = ready <= 0;
  $('pass-claim').textContent = ready > 0 ? `보상 ${ready}개 받기` : '받을 보상이 없습니다';
  $('pass-say').textContent = said || (leftover ? `지난 시즌에 받지 않은 보상을 받았습니다: ${leftover.join(', ')}` : '');
  leftover = null;
  const ICON = { coins: 'coin', gems: 'gem', silver: 'silver', souls: 'soul' }, NAME = { coins: '코인', gems: '보석', silver: '은실', souls: '영혼석' };
  $('pass-track').replaceChildren(...PASS.rewards.map(([kind, n], i) => {
    const at = i + 1, cell = document.createElement('div'), got = at <= pass.got;
    cell.className = `prize${got ? ' got' : at <= level ? ' ready' : ''}${kind === 'look' ? ' look-prize' : ''}`;
    cell.innerHTML = `<small>${at}</small>`;
    if (kind === 'look') { const { id, costume } = seasonLook(pass.key); cell.append(portrait(id, costume), Object.assign(document.createElement('b'), { textContent: costume.name })); cell.title = `${CONFIG.characters[id].name} 의상`; }
    else cell.insertAdjacentHTML('beforeend', `${svg(ICON[kind])}<b>${comma(n)}</b>`);
    cell.setAttribute('aria-label', `${at}레벨, ${kind === 'look' ? '의상' : `${NAME[kind]} ${n}`}${got ? ', 받음' : ''}`);
    return cell;
  }));
  $('pass-tail').textContent = `${end}레벨을 넘기면 한 레벨마다 ${NAME[PASS.tail[0]]} ${PASS.tail[1]}개를 받습니다. 영혼석은 고른 캐릭터의 것을 받습니다. 달이 바뀌면 패스와 순위가 새로 시작되고, 받은 보상은 그대로 남습니다.`;
}
$('to-pass').addEventListener('click', () => { view('pass'); showPass(); });
$('pass-claim').addEventListener('click', () => { const got = claimPass(); if (got.length) { sound('promote'); showPass(`${got.join(', ')} 받았습니다.`); } });
$('pass-back').addEventListener('click', openRival);
