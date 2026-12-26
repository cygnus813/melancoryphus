// 경쟁전의 방과 순위표(Firestore). 게임의 lobby.js(Ranks)에 끼운다. login.js가 로그인했을 때 부른다
// 비밀번호 확인, 닉네임 겹침, 기록의 조건은 이 코드가 아니라 firestore.rules가 지킨다
// 이름과 이메일은 올리지 않는다. 다른 사람에게 보이는 것은 닉네임, 캐릭터, 초뿐이다
function firebaseRanks(db, uid) {
  const at = (...path) => FB.doc(db, ...path), now = FB.serverTimestamp, data = async ref => { const d = await FB.getDoc(ref); return d.exists() ? d.data() : null; };
  const member = room => at('rooms', room, 'members', uid), nickAt = (room, nick) => at('rooms', room, 'nicks', nick.toLowerCase()), score = (room, season, who = uid) => at('rooms', room, 'seasons', season, 'scores', who);
  return {
    uid,
    async room(id) {
      const [room, own] = await Promise.all([id === 'all' ? { name: '일반', owner: '' } : data(at('rooms', id)), data(member(id))]);
      return room && { id, name: room.name, owner: room.owner, nick: own?.nick || '' };
    },
    make(name, pass) {
      const id = name.toLowerCase(), all = FB.writeBatch(db);
      all.set(at('rooms', id), { name, owner: uid, at: now() });
      all.set(at('rooms', id, 'secret', 'pass'), { pass });
      return all.commit();
    },
    // 들어가거나 닉네임을 바꾼다. 바꿀 때는 비밀번호가 필요 없고, 이번 시즌 순위표의 닉네임도 바뀐다
    join(id, nick, pass) {
      return FB.runTransaction(db, async t => {
        const own = await t.get(member(id)), used = await t.get(nickAt(id, nick)), mark = score(id, seasonNow()), old = own.exists() ? await t.get(mark) : null;
        if (used.exists() && used.data().uid !== uid) throw { code: 'taken' };
        if (!own.exists()) t.set(member(id), id === 'all' ? { nick, at: now() } : { nick, pass, at: now() });
        else {
          t.update(member(id), { nick, at: now() });
          if (own.data().nick.toLowerCase() !== nick.toLowerCase()) t.delete(nickAt(id, own.data().nick));
          if (old.exists()) t.update(mark, { nick });
        }
        if (!used.exists()) t.set(nickAt(id, nick), { uid });
      });
    },
    start: () => FB.setDoc(at('runs', uid), { at: now() }),
    // 최고 기록보다 오래 버텼을 때만 바꾼다
    async submit(id, season, run) { // run: { secs, hero, skin }, 더해도 되는 것은 title, frame (장식)
      const [best, own] = await Promise.all([data(score(id, season)), data(member(id))]);
      if (best && best.secs >= run.secs) return;
      if (!own) throw { code: 'permission-denied' };
      await FB.setDoc(score(id, season), { ...run, nick: own.nick, at: now() });
    },
    async top(id, season) {
      const list = await FB.getDocs(FB.query(FB.collection(db, 'rooms', id, 'seasons', season, 'scores'), FB.orderBy('secs', 'desc'), FB.limit(200)));
      return list.docs.map(d => ({ uid: d.id, ...d.data(), at: d.data().at.toMillis() }));
    },
    drop: (id, season, who) => FB.deleteDoc(score(id, season, who)),
    // 계정을 지울 때: 들어간 방마다 닉네임과 기록을 지운다
    async clear(rooms, seasons) {
      for (const id of new Set(['all', ...rooms])) {
        const own = await data(member(id));
        if (!own) continue;
        const all = FB.writeBatch(db);
        for (const season of seasons) all.delete(score(id, season));
        all.delete(member(id)); all.delete(nickAt(id, own.nick));
        await all.commit();
      }
      await FB.deleteDoc(at('runs', uid));
    },
  };
}
