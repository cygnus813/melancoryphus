// 친구의 서버 쪽(Firestore). 게임의 friends.js(Friends)에 끼운다. login.js가 로그인했을 때 부른다
// 누가 무엇을 보고 바꿀 수 있는지는 이 코드가 아니라 firestore.rules가 지킨다. 이름과 이메일은 올리지 않는다
function firebaseFriends(db, uid) {
  const at = (...path) => FB.doc(db, ...path), now = FB.serverTimestamp, data = async ref => { const d = await FB.getDoc(ref); return d.exists() ? d.data() : null; };
  const person = who => at('people', who), codeAt = code => at('codes', code), pair = other => at('friends', [uid, other].sort().join('_'));
  const pairs = async () => (await FB.getDocs(FB.query(FB.collection(db, 'friends'), FB.where('who', 'array-contains', uid), FB.limit(200)))).docs.map(d => d.data()).map(d => ({ uid: d.who.find(u => u !== uid), state: d.state === 'yes' ? 'friend' : d.from === uid ? 'sent' : 'asked' }));
  // 헷갈리는 글자(0, O, 1, I, L)를 뺀 31글자에서 고르게 뽑는다
  const freshCode = () => { const set = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let code = ''; while (code.length < 8) for (const b of crypto.getRandomValues(new Uint8Array(16))) if (b < 248 && code.length < 8) code += set[b % 31]; return code; };
  // 요청을 적는다. by는 그 사람을 어떻게 알았는지: { code }, { room } 또는 { board: true }. 규칙이 확인한다
  const request = (other, by) => FB.runTransaction(db, async t => {
    const had = await t.get(pair(other)), d = had.exists() && had.data();
    if (!d) { t.set(pair(other), { who: [uid, other].sort(), from: uid, state: 'ask', ...by, at: now() }); return 'ok'; }
    if (d.state === 'yes') return 'friend';
    if (d.from === uid) return 'sent';
    t.update(pair(other), { state: 'yes', at: now() });
    return 'now';
  });
  /* 랭킹, 접속 표시, 초대, 선물. 새 규칙을 게시하기 전에는 permission-denied가 난다 (게임이 그 부분만 숨긴다) */
  const board = who => at('board', who), gift = (from, to) => at('gifts', `${from}_${to}`), today = () => Math.floor((Date.now() + 9 * 36e5) / 864e5); // 한국 시간의 날. 규칙도 같은 식으로 센다
  const found = async (col, ...how) => (await FB.getDocs(FB.query(FB.collection(db, col), ...how))).docs;
  return {
    uid, pairs,
    // 랭킹에 보이는 명함과 기록. 로그인한 사람은 누구나 본다
    board: who => data(board(who)),
    putBoard: card => FB.setDoc(board(uid), { ...card, at: now() }),
    top: async key => (await found('board', FB.orderBy(key, 'desc'), FB.limit(50))).map(d => ({ uid: d.id, ...d.data() })),
    askBoard: other => request(other, { board: true }), // 랭킹에 있는 사람에게는 코드 없이 요청한다
    // 접속 표시: 친구만 본다. { 'uid': { at: 시각, doing } }
    beat: doing => FB.setDoc(at('seen', uid), { doing, at: now() }),
    seen: async list => Object.fromEntries((await Promise.all(list.map(async who => [who, await data(at('seen', who))]))).filter(([, d]) => d).map(([who, d]) => [who, { doing: d.doing, at: d.at.toMillis() }])),
    // 다인 플레이 초대. 받는 사람마다 하나만 있고, 새로 오면 앞의 것을 덮는다
    invite: (to, code) => FB.setDoc(at('invites', to), { from: uid, code, at: now() }),
    async invited() { const d = await data(at('invites', uid)); return d && { ...d, at: d.at.toMillis(), nick: (await data(person(d.from)))?.nick || '친구' }; },
    uninvite: () => FB.deleteDoc(at('invites', uid)),
    // 선물: 친구마다 하루에 한 번. { got: 아직 받지 않은 것을 보낸 사람들, sent: 오늘 내가 보낸 사람들 }
    async gifts() {
      const [got, sent] = await Promise.all(['to', 'from'].map(side => found('gifts', FB.where(side, '==', uid), FB.limit(200))));
      return { got: got.map(d => d.data()).filter(d => !d.got).map(d => d.from), sent: sent.map(d => d.data()).filter(d => d.day === today()).map(d => d.to) };
    },
    give: to => FB.setDoc(gift(uid, to), { from: uid, to, day: today(), got: false, at: now() }),
    // 받았다고 적는다. 다른 기기에서 이미 받았으면 false
    take: from => FB.runTransaction(db, async t => { const d = await t.get(gift(from, uid)); if (!d.exists() || d.data().got) return false; t.update(gift(from, uid), { got: true }); return true; }),
    me: () => data(person(uid)),
    // 나와 사이가 있는 사람들: [{ uid, state: 'friend' 친구 | 'asked' 받은 요청 | 'sent' 보낸 요청, nick, title, frame, face }]
    async all() {
      const list = await pairs(), cards = await Promise.all(list.map(p => data(person(p.uid)).catch(e => { if (e?.code === 'permission-denied') return 'gone'; throw e; }))); // 읽는 사이에 끊었으면 명함을 볼 수 없다
      // 순위표에서 요청한 사람은 아직 친구 화면을 연 적이 없어 명함이 없을 수 있다
      return list.map((p, i) => { const c = cards[i] || { nick: '아직 확인 안 한 사람' }; return c !== 'gone' && { ...p, nick: c.nick, title: c.title || '', frame: c.frame || '', face: c.face || '' }; }).filter(Boolean);
    },
    // 내 명함을 올린다. 코드가 없거나 renew면 새 코드를 만들고 전 코드는 지운다. 코드를 돌려준다
    put: (card, renew = false) => FB.runTransaction(db, async t => {
      const had = await t.get(person(uid)), old = had.exists() ? had.data().code : '', code = old && !renew ? old : freshCode();
      t.set(person(uid), { ...card, code, at: now() });
      if (code !== old) { t.set(codeAt(code), { uid }); if (old) t.delete(codeAt(old)); }
      return code;
    }),
    // 코드로 요청한다: 'none' 없는 코드, 'self' 내 코드, 'friend' 이미 친구, 'sent' 이미 보냄, 'now' 상대가 먼저 요청해서 바로 친구가 됨, 'ok' 보냄
    async ask(code) {
      const other = (await data(codeAt(code)))?.uid;
      if (!other) return 'none';
      return other === uid ? 'self' : request(other, { code });
    },
    // 경쟁전의 같은 방에 있는 사람에게는 코드 없이 요청한다
    askIn: (room, other) => request(other, { room }),
    accept: other => FB.runTransaction(db, async t => {
      const had = await t.get(pair(other));
      if (!had.exists()) throw { code: 'gone' }; // 상대가 요청을 거두었다
      if (had.data().state !== 'yes') t.update(pair(other), { state: 'yes', at: now() });
    }),
    drop: other => FB.deleteDoc(pair(other)), // 거절, 취소, 친구 끊기
    // 계정을 지울 때: 친구 사이와 명함, 코드를 모두 지운다
    async clear() {
      try { // 랭킹, 접속 표시, 초대, 선물. 새 규칙을 게시하기 전이면 지울 것도 없다
        for (const side of ['to', 'from']) for (const d of await found('gifts', FB.where(side, '==', uid), FB.limit(200))) await FB.deleteDoc(at('gifts', d.id));
        await Promise.all(['board', 'seen', 'invites'].map(col => FB.deleteDoc(at(col, uid))));
      } catch (e) { if (e?.code !== 'permission-denied') throw e; }
      let own;
      try { own = await data(person(uid)); } catch (e) { if (e?.code === 'permission-denied') return; throw e; } // 친구 규칙을 게시하기 전이면 지울 것도 없다
      for (const p of await pairs()) await FB.deleteDoc(pair(p.uid)); // 명함이 없어도 받은 요청은 있을 수 있다
      if (!own) return;
      const all = FB.writeBatch(db);
      all.delete(person(uid)); all.delete(codeAt(own.code));
      await all.commit();
    },
  };
}
