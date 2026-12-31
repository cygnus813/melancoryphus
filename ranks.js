// 경쟁전의 방과 순위표(Firestore). 게임의 lobby.js(Ranks)에 끼운다. login.js가 로그인했을 때 부른다
// 비밀번호 확인, 닉네임 겹침, 기록의 조건은 이 코드가 아니라 firestore.rules가 지킨다
// 이름과 이메일은 올리지 않는다. 다른 사람에게 보이는 것은 닉네임, 캐릭터, 초뿐이다
// 시즌 이름의 앞 0은 떼고 저장한다(y2027m01은 y2027m1). 첫 시즌(이름 y2027m1, 2026년 12월에 끝남)과 1월 시즌은 서버에서 같은 자리를 쓰므로,
// 1월 시즌에서는 1월이 되기 전의 기록을 없는 것으로 본다. 규칙의 now()가 1월에도 y2027m1만 받기 때문이다
function firebaseRanks(db, uid) {
  const [placeOf, began] = [s => s.replace(/m0(\d)$/, 'm$1'), s => { const [, y, m] = /^y(\d{4})m(\d{2})$/.exec(s) || []; return y ? Date.UTC(y, m - 1, 1) - 9 * 36e5 : 0; }];
  const at = (...path) => FB.doc(db, ...path), now = FB.serverTimestamp, data = async ref => { const d = await FB.getDoc(ref); return d.exists() ? d.data() : null; };
  const member = room => at('rooms', room, 'members', uid), nickAt = (room, nick) => at('rooms', room, 'nicks', nick.toLowerCase()), score = (room, season, who = uid) => at('rooms', room, 'seasons', placeOf(season), 'scores', who);
  // 배경(back)은 2026-12-31의 규칙부터 받는다. 그 규칙을 게시하기 전이면 배경을 빼고 보낸다. 배경까지 보냈으면 true
  async function withBack(v, send) {
    try { await send(v); return true; } catch (e) { if (e?.code !== 'permission-denied' || !('back' in v)) throw e; }
    const { back, ...rest } = v;
    await send(rest);
    return false;
  }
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
    async submit(id, season, run) { // run: { secs, hero, skin }, 더해도 되는 것은 title, frame, back (장식)
      const [best, own] = await Promise.all([data(score(id, season)), data(member(id))]);
      if (!own || season !== seasonNow()) throw { code: 'permission-denied' }; // 지난 시즌에 보내지 못한 기록은 새 시즌에 올리지 않는다
      const old = best && best.at.toMillis() < began(season);
      if (best && !old && best.secs >= run.secs) return;
      if (old) await FB.deleteDoc(score(id, season)); // 규칙은 더 긴 기록으로만 바꾸게 하므로, 지난 시즌의 것을 지우고 새로 적는다
      await withBack(run, r => FB.setDoc(score(id, season), { ...r, nick: own.nick, at: now() }));
    },
    async top(id, season) {
      const list = await FB.getDocs(FB.query(FB.collection(db, 'rooms', id, 'seasons', placeOf(season), 'scores'), FB.orderBy('secs', 'desc'), FB.limit(200)));
      return list.docs.map(d => ({ uid: d.id, ...d.data(), at: d.data().at.toMillis() })).filter(r => r.at >= began(season));
    },
    // 프로필의 장식을 내 기록에 다시 적는다. 기록이 있는 방에서만, 다를 때만 쓴다
    async dress(rooms, season, look) {
      await Promise.all(rooms.map(async id => {
        const had = await data(score(id, season));
        if (had && Object.keys(look).some(k => (had[k] || '') !== look[k]) && !await withBack(look, l => FB.writeBatch(db).update(score(id, season), l).commit())) throw { code: 'later' }; // 배경은 다음에 다시 보낸다
      }));
    },
    drop: (id, season, who) => FB.deleteDoc(score(id, season, who)),
    // 계정을 지울 때: 들어간 방마다 닉네임과 기록을 지운다
    async clear(rooms, seasons) {
      for (const id of new Set(['all', ...rooms])) {
        const own = await data(member(id));
        if (!own) continue;
        const all = FB.writeBatch(db);
        for (const season of new Set(seasons.map(placeOf))) all.delete(score(id, season));
        all.delete(member(id)); all.delete(nickAt(id, own.nick));
        await all.commit();
      }
      await FB.deleteDoc(at('runs', uid));
    },
  };
}
