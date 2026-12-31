// 다인 플레이의 서버 쪽. 게임의 party.js(Party)에 끼운다. Firestore는 두 기기가 처음 서로를 찾을 때만 쓴다
// 두 기기가 바로 이어지지 않으면 Realtime Database로 중계한다(relay). 그 규칙은 database.rules.json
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
    // 중계. key는 두 사람만 아는 24글자, side는 'h' 방장 | 'g' 손님. RTCDataChannel처럼 쓰는 { sure, fast }를 돌려준다
    // sure는 차례대로 모두, fast는 가장 새것만 전해진다. 무료 범위(한 달 10GB)를 아끼려고 모아서 1초에 12번 보낸다
    async relay(key, side) {
      const rt = await relayBase(db.app), way = side === 'h' ? 'g' : 'h', to = p => FB.ref(rt, `relay/${key}/${p}`), offs = [];
      let sure = [], fast = new Map(), n = 0, open = true, timer = 0;
      const pack = d => typeof d === 'string' ? d : { b: btoa(Array.from(new Uint8Array(d), c => String.fromCharCode(c)).join('')) };
      const unpack = d => typeof d === 'string' ? d : Uint8Array.from(atob(d.b), c => c.charCodeAt(0)).buffer;
      const kind = d => typeof d !== 'string' ? 'mobs' : /^\{"k":"(state|kit|big)"/.exec(d)?.[1] || ++n; // 같은 것은 새것만 남긴다
      const channel = (label, send) => ({ label, readyState: 'open', bufferedAmount: 0, onopen: null, onclose: null, onmessage: null, send });
      const a = channel('sure', d => { sure.push(d); if (d.includes('"k":"bye"')) flush(); }), b = channel('fast', d => { fast.set(kind(d), pack(d)); });
      const give = (ch, text) => { for (const d of JSON.parse(text)) if (open) ch.onmessage?.({ data: unpack(d) }); };
      const flush = () => {
        if (sure.length) { FB.push(to(`${side}/sure`), JSON.stringify(sure)).catch(end); sure = []; }
        if (fast.size) { FB.set(to(`${side}/fast`), JSON.stringify([...fast.values()])).catch(end); fast.clear(); }
      };
      const stop = () => { if (!open) return false; flush(); open = false; clearInterval(timer); for (const off of offs) off(); a.readyState = b.readyState = 'closed'; return true; };
      function end() { if (stop()) a.onclose?.(); }
      offs.push(FB.onChildAdded(to(`${way}/sure`), d => { FB.remove(d.ref).catch(() => {}); give(a, d.val()); }, end));
      offs.push(FB.onValue(to(`${way}/fast`), d => { if (d.exists()) give(b, d.val()); }, end));
      timer = setInterval(flush, 80);
      return { sure: a, fast: b, close() { if (stop()) setTimeout(() => FB.remove(FB.ref(rt, `relay/${key}`)).catch(() => {}).finally(() => { if (!--relayUses) FB.goOffline(rt); }), 1500); } };
    },
  };
}
// 데이터베이스를 만들 때 고른 곳에 따라 주소가 다르다. 이어지는 곳을 한 번 찾아 기억한다
let relayRt = null, relayUses = 0;
async function relayBase(app) {
  const urls = FIREBASE.emulator ? ['http://127.0.0.1:9100?ns=demo-melan-default-rtdb'] : [`https://${FIREBASE.projectId}-default-rtdb.asia-southeast1.firebasedatabase.app`, `https://${FIREBASE.projectId}-default-rtdb.firebaseio.com`, `https://${FIREBASE.projectId}-default-rtdb.europe-west1.firebasedatabase.app`];
  const works = rt => new Promise(done => { let off = null; const say = ok => { clearTimeout(late); off?.(); done(ok); }, late = setTimeout(say, 5000, false); off = FB.onValue(FB.ref(rt, '.info/connected'), d => { if (d.val()) setTimeout(say, 0, true); }); });
  relayUses++;
  if (relayRt) { FB.goOnline(relayRt); return relayRt; }
  const all = urls.map(url => FB.getDatabase(app, url));
  for (const rt of all) FB.goOnline(rt);
  const got = await Promise.any(all.map(async rt => { if (!await works(rt)) throw 0; return rt; })).catch(() => null);
  for (const rt of all) if (rt !== got) FB.goOffline(rt);
  if (!got) { relayUses--; throw { code: 'no-relay' }; }
  return relayRt = got;
}
