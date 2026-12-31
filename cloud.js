// 기록을 사용자의 Claude 계정에도 저장한다. 아이폰은 앱을 닫을 때 브라우저의 저장 공간(localStorage)을 비울 수 있어서, 거기에만 두면 기록이 사라진다
// 저장하는 곳(remote)은 Cloud.plug(remote)로 끼우고 Cloud.unplug()로 뺀다. 게임이 켜진 뒤에도 된다. Claude 링크에서는 claudeRemote()를 끼운다
//   remote = { name: '무엇에 저장하는지', load(): Promise<기록|null>, save(기록): Promise, watch?(바뀜, 끊김): 그만두는 함수 }
//   load와 watch는 서버에서 확인한 것만 준다. 읽지 못했으면 null이 아니라 오류를 낸다 (null은 '저장된 것이 없음'이라는 뜻이다)
//   save의 오류에 code가 있고 invalid_argument나 quota_exceeded이면 다시 해 보지 않는다
// Claude 밖에서 연 게임(GitHub Pages 등)에는 window.claude가 없어서, 끼우기 전에는 이 브라우저에만 저장한다
// rev: 저장할 때마다 바뀌는 이름표. 이 기기가 마지막으로 맞춘 이름표(base)와 계정의 것이 다르면 다른 곳에서 저장했거나 이 기기의 기록이 지워진 것이다
const Cloud = (() => {
  const LATE = 8000, SOON = 1500, RUNNING = 20000, ROOM = 200000; // 시작할 때 기다리는 시간, 모아서 저장하는 간격(평소, 게임 중), 문서 크기 한도
  const mem = {}; // localStorage를 쓸 수 없을 때를 위해 함께 적어 둔다
  const FORM = 2; // 1: 모르는 것을 지우던 판(stage73까지)이 저장한 것
  const put = (key, v) => { try { v === null ? localStorage.removeItem(key) : localStorage.setItem(key, v); } catch {} };
  const note = (key, v) => { mem[key] = v; put(key, v); };
  const read = key => load(key) ?? mem[key] ?? null;
  const base = () => read('cloud-rev'), dirty = () => read('cloud-dirty') === '1';
  const own = () => tidyOwn(JSON.parse(JSON.stringify(realOwn()))), text = d => JSON.stringify(tidyOwn(d)), BLANK = text({});
  let remote = null, stop = null, seen = null, known = false, sending = '', busy = false, timer = 0, last = 0, savedAt = 0, edits = 0;
  let state = 'off'; // wait: 아직 계정의 기록을 읽지 못함, on: 저장 중, fail: 연결은 됐지만 저장하지 못함, off: 쓸 수 없음
  let open;
  const ready = new Promise(done => { open = done; });

  /* ---------- 다른 기록 (저장 코드 화면) ---------- */
  const rawShelf = name => { const d = readOwn(name); for (const key of PLAY) try { d[key] = JSON.parse(load(keyOf(key, name))) ?? d[key]; } catch {} return d; }; // 모르는 것도 그대로
  const stamp = name => { const d = DAYNAME.exec(name); return d ? +new Date(d[1], d[2] - 1, d[3]) : +(SAVED.exec(name)?.[1] || 0); };
  function shelfList() {
    const list = shelves().map(name => ({ name, own: rawShelf(name) })).sort((a, b) => stamp(b.name) - stamp(a.name));
    while (list.length && JSON.stringify(list).length > ROOM) list.pop();
    return list;
  }
  function putShelf(name, d) { for (const key of PLAY) put(keyOf(key, name), JSON.stringify(d[key])); }
  function takeShelves(doc) {
    if (load('settled') === null) put('settled', doc.settled || '-'); // 없으면 예전 닉네임의 기록이 지금 기록을 덮는다 (leaveAccounts)
    const have = shelves();
    for (const s of Array.isArray(doc.shelves) ? doc.shelves : []) if (s?.name && s.own && !have.includes(s.name)) putShelf(s.name, { ...tidyOwn(s.own), ...s.own });
    trimShelves();
  }

  /* ---------- 맞추기 ---------- */
  function adopt(doc) { // 계정의 기록을 이 기기로
    const now = own();
    let d = tidyOwn(doc.own);
    const less = loses(now, d);
    if (less) keepCopy(now); // 이 기기에 있던 것이 줄어든다: 줄기 전의 것을 남긴다
    noteUnknown(doc.own, d);
    const mend = less && doc.v < FORM; // 옛 화면이 새 캐릭터나 의상을 지우고 저장한 것이다: 이 기기에 있는 것으로 되살린다
    if (mend) d = withLooks(d, now);
    for (const key of PLAY) put(key, JSON.stringify(withUnknown(d)[key]));
    for (const key of ['hero', 'mode']) if (typeof doc[key] === 'string') put(key, doc[key]);
    takeShelves(doc);
    showOwn(d);
    if (MODES.includes(doc.mode)) mode = doc.mode;
    if (scene && !$('title').hidden) setupPick();
    note('cloud-rev', doc.rev); note('cloud-dirty', mend ? '1' : null);
    if (mend) plan();
  }
  // 양쪽에서 얻은 캐릭터, 의상, 장식, 맵을 모두 가진 기록. 한쪽 기록만 쓰더라도 산 것은 사라지지 않게 한다 (early에 넣으면 tidy가 가진 캐릭터에게 옮긴다)
  // 이벤트는 더 많이 깬 쪽을 쓴다
  const bestEvent = (a = {}, b = {}) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map(k => [k, { wins: Math.max(a[k]?.wins || 0, b[k]?.wins || 0), steps: (a[k]?.steps || 0) | (b[k]?.steps || 0) }]));
  // 달조각은 받은 것과 쓴 것 모두 큰 쪽, 깬 난이도는 합친다
  const bestDuo = (a = {}, b = {}) => ({ earned: Math.max(a.earned || 0, b.earned || 0), spent: Math.max(a.spent || 0, b.spent || 0), wins: Object.fromEntries([...new Set([...Object.keys(a.wins || {}), ...Object.keys(b.wins || {})])].map(k => [k, (a.wins?.[k] || 0) | (b.wins?.[k] || 0)])) });
  // 기간 한정 상자는 더 많이 연 쪽을 쓴다 (무료로 두 번 열지 못하게)
  const mostOpened = (a = {}, b = {}) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map(k => [k, (a[k]?.opens || 0) >= (b[k]?.opens || 0) ? a[k] : b[k]]));
  // 퀘스트는 더 새로운 날과 주의 것, 같은 날이면 더 많이 한 쪽. 받은 보상은 둘을 합친다
  const most = (a, b) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map(k => [k, Math.max(a[k] || 0, b[k] || 0)]));
  const span = (a, b, at, sums, got) => a[at] !== b[at] ? (a[at] > b[at] ? a : b) : { [at]: a[at], [sums]: most(a[sums], b[sums]), [got]: a[got] | b[got] };
  function bestQuests(a, b) {
    const d = span(a, b, 'day', 'days', 'dayGot'), w = span(a, b, 'week', 'weeks', 'weekGot');
    return { day: d.day, days: d.days, dayGot: d.dayGot, week: w.week, weeks: w.weeks, weekGot: w.weekGot };
  }
  // 레벨과 합계는 더 많은 쪽
  const mostPlayer = (a, b) => ({ xp: Math.max(a.xp, b.xp), got: Math.max(a.got, b.got), item: a.item || b.item });
  function withLooks(d, other) {
    const early = {};
    for (const { wallet: w } of [d, other]) for (const id of CONFIG.order) early[id] = [...(early[id] || []), ...(w.heroes[id]?.looks || []), ...(w.early[id] || [])];
    const heroes = Object.fromEntries([...new Set([...Object.keys(d.wallet.heroes), ...Object.keys(other.wallet.heroes)])].map(id => { const a = d.wallet.heroes[id], b = other.wallet.heroes[id]; return [id, { ...b, ...a, level: Math.max(a?.level || 1, b?.level || 1) }]; }));
    const cleared = { ...other.cleared }; for (const k in d.cleared) cleared[k] = Math.max(d.cleared[k], cleared[k] ?? 0);
    return tidyOwn({ ...d, pass: { ...d.pass, nick: d.pass.nick || other.pass.nick, rooms: [...d.pass.rooms, ...other.pass.rooms] }, cleared, places: [...new Set([...d.places, ...other.places])], wallet: { ...d.wallet, heroes, gift: Math.max(d.wallet.gift, other.wallet.gift), quests: bestQuests(d.wallet.quests, other.wallet.quests), player: mostPlayer(d.wallet.player, other.wallet.player), life: most(d.wallet.life, other.wallet.life), coupons: [...new Set([...d.wallet.coupons, ...other.wallet.coupons])], early, profile: { ...d.wallet.profile, have: [...d.wallet.profile.have, ...other.wallet.profile.have] }, event: bestEvent(d.wallet.event, other.wallet.event), duo: bestDuo(d.wallet.duo, other.wallet.duo), banner: mostOpened(d.wallet.banner, other.wallet.banner) } });
  }
  function settle() {
    if (!known || busy) return;
    if (!scene || !$('title').hidden) keepToday();
    const now = own(), mine = text(now);
    if (!seen?.own || text(seen.own) === BLANK) { if (mine !== BLANK) send(); return; } // 계정에 아직 없다: 이 기기의 것을 올린다
    if (seen.rev === base() && mine !== BLANK) { if (dirty()) plan(); return; }
    if (scene && $('title').hidden) return; // 하던 판이 끝나고 메뉴로 나오면 맞춘다
    if (mine === text(seen.own)) { takeShelves(seen); note('cloud-rev', seen.rev); note('cloud-dirty', null); return; }
    if (mine === BLANK || (base() && !dirty())) return adopt(seen);
    // 양쪽에서 따로 플레이했다: 더 많이 한 쪽을 쓰고, 다른 쪽은 '다른 기록'에 남긴다
    const theirs = tidyOwn(seen.own), played = d => d.record.plays + d.pass.runs, keepMine = played(now) > played(theirs), name = `-${Date.now()}`;
    putShelf(name, keepMine ? theirs : now);
    if (keepMine) { const d = withLooks(now, theirs); noteUnknown(seen.own, theirs); for (const key of PLAY) put(key, JSON.stringify(withUnknown(d)[key])); showOwn(d); takeShelves(seen); note('cloud-rev', seen.rev); }
    else { noteUnknown(seen.own, theirs); adopt({ ...seen, own: withUnknown(withLooks(theirs, now)) }); }
    send();
  }

  /* ---------- 올리기: 한 번에 하나씩, 바뀐 것이 있을 때만 ---------- */
  function plan(at = scene?.running ? Math.max(SOON, last + RUNNING - Date.now()) : SOON) {
    if (!remote || !known) return;
    clearTimeout(timer); timer = setTimeout(send, at);
  }
  async function send() {
    clearTimeout(timer);
    if (!remote || !known || busy) return;
    if (seen?.own && seen.rev !== base() && text(seen.own) !== BLANK) return settle(); // 다른 기기가 먼저 저장했다
    const to = remote; busy = true; last = Date.now(); const was = edits;
    const rev = sending = `${last.toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    note('cloud-try', rev); // 올리는 도중에 페이지가 닫혀도 다음에 내가 올린 것인지 알 수 있다
    const doc = { v: FORM, rev, at: last, own: withUnknown(own()), hero: load('hero') || '', mode: load('mode') || '', settled: load('settled') || '', shelves: shelfList() };
    try {
      await to.save(doc);
      if (to !== remote) throw 0; // 그사이에 저장하는 곳이 바뀌었다
      seen = doc; note('cloud-rev', rev); if (edits === was) note('cloud-dirty', null); savedAt = last; state = 'on';
    } catch (e) {
      if (to === remote) state = 'fail';
      if (e?.code !== 'invalid_argument' && e?.code !== 'quota_exceeded') setTimeout(() => { busy || dirty() && plan(0); }, 30000);
    }
    busy = false; sending = ''; show();
    if (known && state !== 'fail') settle();
  }

  /* ---------- 연결 ---------- */
  function got(doc) { // 저장하는 곳에서 확인한 기록이 왔다
    if (doc && doc.rev === sending) return; // 방금 내가 올린 것
    if (doc && seen && doc.at < seen.at && doc.rev !== seen.rev && seen.rev === base()) return; // 늦게 온 옛것
    if (doc && doc.rev === read('cloud-try')) note('cloud-rev', doc.rev);
    seen = doc; known = true; if (state !== 'fail') state = 'on';
    if (doc && doc.rev === base()) savedAt = doc.at;
    settle(); show(); open();
  }
  function plug(to) {
    unplug();
    remote = to; state = 'wait'; show();
    let tries = 0;
    const lost = e => {
      if (to !== remote) return;
      if (tries++ < 5 && e?.code !== 'revoked' && e?.code !== 'not_granted') return setTimeout(() => to === remote && begin(), 5000 * tries);
      known = false; state = 'off'; show(); open();
    };
    const begin = () => {
      const on = doc => { if (to === remote) got(doc ? JSON.parse(JSON.stringify(doc)) : null); };
      try { if (to.watch) stop = to.watch(on, lost); else to.load().then(on, lost); } catch (e) { lost(e); }
    };
    begin();
  }
  function unplug() { // 기록은 이 기기에 그대로 남는다
    clearTimeout(timer); stop?.();
    remote = stop = seen = null; known = false; savedAt = 0; state = 'off';
    show();
  }
  // Claude 계정: db의 data/users/<내 id>/save. 본인만 읽고 쓴다
  async function claudeRemote() {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]), id = await user?.id();
    if (!db || !id) return null;
    const ref = db.doc(`data/users/${id}/save`), fresh = s => !s.metadata.fromCache && !s.metadata.hasPendingWrites; // 확인되지 않은 것은 쓰지 않는다
    return { name: 'Claude 계정', save: doc => ref.set(doc),
      load: async () => { const s = await ref.get(); if (!fresh(s)) throw { code: 'unavailable' }; return s.exists ? s.data() : null; },
      watch: (on, lost) => ref.onSnapshot(s => { if (fresh(s)) on(s.exists ? s.data() : null); }, lost) };
  }

  /* ---------- 안내 ---------- */
  function show() {
    const on = state === 'on' && !!seen?.own, at = remote?.name || 'Claude 계정', when = savedAt ? ` 마지막 저장: ${new Date(savedAt).toLocaleString('ko-KR', { month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })}.` : '';
    const title = on ? `기록이 ${at}에도 저장됩니다.` : state === 'wait' ? `${at}의 기록을 불러오는 중입니다.` : state === 'on' ? '아직 저장할 기록이 없습니다.' : state === 'fail' ? `${at}에 저장하지 못했습니다.` : '기록은 지금 쓰는 이 기기의 이 브라우저에만 저장됩니다.';
    const more = on ? `업데이트를 하거나 앱을 닫아도, 같은 계정으로 다른 기기에서 열어도 이어집니다.${when}` : state === 'wait' ? '' : state === 'on' ? `플레이하면 ${at}에 저장됩니다.` : `${state === 'fail' ? '잠시 뒤 다시 해 봅니다. 그동안의 기록은 이 기기에만 있습니다.' : '앱을 닫거나 인터넷 사용 기록을 지우면 함께 사라질 수 있습니다.'} 저장 코드를 복사해 두세요.`;
    $('where').classList.toggle('safe', on);
    $('where-title').textContent = title; $('where-text').textContent = more;
    $('rec-where').textContent = title;
  }

  if (window.claude?.use) {
    state = 'wait'; setTimeout(open, LATE);
    claudeRemote().catch(() => null).then(to => { if (remote) return; if (to) return plug(to); state = 'off'; show(); open(); });
  } else open();
  document.addEventListener('visibilitychange', () => document.hidden && dirty() && send());
  addEventListener('pagehide', () => dirty() && send());
  keepToday();
  show();
  return { ready, settle, plug, unplug, changed() { edits++; note('cloud-dirty', '1'); plan(); } };
})();
