// 다인 플레이의 서버 쪽(Firestore). 게임의 party.js(Party)에 끼운다. 두 기기가 처음 서로를 찾을 때만 쓴다
// 방의 문서에는 두 기기의 연결 정보만 있고, 이어지면 방장이 지운다. 누가 읽고 쓸지는 firestore.rules가 지킨다
function firebaseParty(db, uid) {
  const at = code => FB.doc(db, 'parties', code);
  // 헷갈리는 글자를 뺀 31글자에서 고르게 6글자를 뽑는다
  const fresh = () => { const set = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let code = ''; while (code.length < 6) for (const b of crypto.getRandomValues(new Uint8Array(12))) if (b < 248 && code.length < 6) code += set[b % 31]; return code; };
  return {
    uid,
    async make(offer) { const code = fresh(); await FB.setDoc(at(code), { host: uid, offer, at: FB.serverTimestamp() }); return code; },
    async look(code) { const d = await FB.getDoc(at(code)); return d.exists() ? d.data() : null; },
    answer: (code, answer) => FB.runTransaction(db, async t => { await t.get(at(code)); t.update(at(code), { guest: uid, answer }); }),
    drop: code => FB.deleteDoc(at(code)),
  };
}
