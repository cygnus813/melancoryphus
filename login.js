// 구글 로그인(Firebase). 로그인하면 계정 저장(cloud.js의 Cloud)을 Firebase에 끼운다. 사이트용 묶음에만 들어간다
// 설정값(FIREBASE)은 숨기는 값이 아니다. 남의 기록을 막는 것은 firestore.rules가 한다
(() => {
  // 카카오톡 같은 앱 안의 브라우저에서는 구글이 로그인을 막는다
  const inApp = /KAKAOTALK|Instagram|FBAN|FBAV|FB_IAB|\bLine\/|NAVER\(inapp|DaumApps|; wv\)/i.test(navigator.userAgent);
  const WHY = {
    'auth/network-request-failed': '인터넷에 연결할 수 없습니다. 잠시 뒤 다시 누르세요.',
    'permission-denied': '계정의 기록을 읽거나 쓸 권한이 없습니다. Firestore 규칙을 확인해야 합니다.',
    'auth/user-mismatch': '지금 로그인한 계정과 다른 계정입니다.',
  };
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const drop = k => { try { localStorage.removeItem(k); } catch {} };
  let auth, db, user = null, busy = false;
  const base64 = bytes => btoa(String.fromCharCode(...bytes)).replace(/[+/=]/g, c => ({ '+': '-', '/': '_' })[c] || '');
  const random = () => base64(crypto.getRandomValues(new Uint8Array(24)));
  const hex = async text => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].map(b => b.toString(16).padStart(2, '0')).join('');
  // 팝업 창을 쓰지 않고 이 화면이 구글로 갔다가 돌아온다. 아이폰에서는 팝업이 로그인 상태를 잃어 멈춘다
  // 돌아올 주소는 구글 클라우드의 OAuth 클라이언트(clientId)에 "승인된 리디렉션 URI"로 적혀 있어야 한다
  async function toGoogle(job) {
    const go = { state: random(), nonce: random(), at: Date.now(), job, uid: user?.uid };
    localStorage.setItem('account-try', JSON.stringify(go));
    location.assign('https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
      client_id: FIREBASE.clientId, redirect_uri: location.origin + location.pathname.replace(/index\.html$/, ''),
      response_type: 'id_token', scope: 'openid email profile', state: go.state, nonce: await hex(go.nonce),
      ...(job === 'erase' && user?.email ? { login_hint: user.email } : { prompt: 'select_account' }),
    }));
    await new Promise(done => setTimeout(done, 8000)); // 화면이 넘어갈 때까지 버튼을 잠근다
  }
  // 구글에서 돌아왔다. 내가 보낸 요청의 답인지 확인하고 로그인한다
  async function back({ state, token, error }) {
    let go = null; try { go = JSON.parse(get('account-try')); } catch {}
    drop('account-try');
    if (error) return tell('로그인을 그만두었습니다.');
    if (!go || go.state !== state || Date.now() - go.at > 900000) return tell('로그인이 끝나지 않았습니다. 다시 눌러 주세요.');
    const use = async cred => go.job === 'erase' ? FB.reauthenticateWithCredential(auth.currentUser, cred) : FB.signInWithCredential(auth, cred);
    await auth.authStateReady();
    if (go.job === 'erase' && auth.currentUser?.uid !== go.uid) return tell('지금 로그인한 계정과 다른 계정입니다.');
    await use(new FB.OAuthProvider('google.com').credential({ idToken: token, rawNonce: go.nonce }));
    if (go.job === 'erase') await erase(auth.currentUser);
  }
  async function erase(who) {
    const rooms = realOwn().pass.rooms.map(r => r.id);
    Cloud.unplug(); Ranks.unplug(); unplugFriends();
    try { await firebaseFriends(db, who.uid).clear(); await firebaseRanks(db, who.uid).clear(rooms, seasonsSoFar()); await firebaseRemote(who.uid).clear(); await FB.deleteUser(who); } catch (e) { if (auth.currentUser) { Cloud.plug(firebaseRemote(who.uid)); Ranks.plug(firebaseRanks(db, who.uid)); plugFriends(who); } throw e; }
    for (const k of ['account-owner', 'cloud-rev', 'cloud-try']) drop(k);
    tell('계정과 저장된 기록, 순위표의 기록, 친구를 지웠습니다. 이 기기의 기록은 남아 있습니다.');
  }
  // 친구와 다인 플레이 (friends.js, party.js가 있는 판에서만)
  const plugFriends = who => { if (typeof Friends !== 'undefined') Friends.plug(firebaseFriends(db, who.uid)); if (typeof Party !== 'undefined') Party.plug(firebaseParty(db, who.uid)); };
  const unplugFriends = () => { if (typeof Friends !== 'undefined') Friends.unplug(); if (typeof Party !== 'undefined') Party.unplug(); };
  const tell = text => { $('account-say').textContent = text; $('login-say').textContent = text; };

  // 계정의 기록 하나. 다른 기기가 그사이에 저장했으면 덮지 않고 그 기록을 게임에 넘긴다
  function firebaseRemote(uid) {
    const ref = FB.doc(db, 'saves', uid);
    const open = d => d.exists() ? JSON.parse(d.data().save) : null;
    let rev = null, give = null; // rev: 마지막으로 본 기록의 이름표
    const see = e => { if (e?.code === 'permission-denied') tell(WHY[e.code]); throw e; };
    const load = async () => { const doc = open(await FB.getDoc(ref).catch(see)); rev = doc?.rev ?? null; return doc; };
    return {
      name: '구글 계정', load,
      watch(on, lost) {
        give = on;
        const look = () => load().then(d => give && on(d), lost), back = () => document.hidden || load().then(d => give && on(d), () => {});
        look(); document.addEventListener('visibilitychange', back);
        return () => { give = null; document.removeEventListener('visibilitychange', back); };
      },
      async save(doc) {
        let other = null;
        await FB.runTransaction(db, async t => {
          const now = open(await t.get(ref));
          other = now && now.rev !== rev && now.rev !== doc.rev ? now : null;
          if (!other) t.set(ref, { save: JSON.stringify(doc), at: FB.serverTimestamp() });
        }).catch(see);
        if (!other) { rev = doc.rev; return; }
        rev = other.rev; setTimeout(() => give?.(other)); // 저장이 끝난 것으로 처리된 뒤에 넘긴다
        throw { code: 'conflict' };
      },
      clear: () => FB.deleteDoc(ref),
    };
  }

  function show() {
    const name = user && (user.displayName || user.email || '구글 계정');
    $('account-title').textContent = user ? `${name} 님으로 로그인했습니다.` : '로그인하면 기록이 구글 계정에 저장됩니다.';
    $('account-text').textContent = user ? '플레이하면 저절로 저장됩니다. 다른 기기에서도 같은 계정으로 로그인하면 이어집니다.' : '업데이트를 하거나 기기를 바꿔도 이어집니다. 지금까지의 기록도 함께 옮겨집니다.';
    $('account').classList.toggle('safe', !!user);
    $('account-in').hidden = $('login').hidden = !!user;
    $('account-out').hidden = $('account-drop').hidden = !user;
    $('login-name').textContent = user ? `${name} 님` : '';
    for (const id of ['account-in', 'login', 'account-out', 'account-drop', 'erase-yes']) $(id).disabled = busy || !auth;
  }
  async function run(job) {
    if (busy || !auth) return;
    busy = true; tell(''); show();
    try { await job(); } catch (e) { tell(WHY[e?.code] || '하지 못했습니다. 잠시 뒤 다시 누르세요.'); }
    busy = false; show();
  }
  const login = () => {
    if (inApp) return tell('이 앱 안에서는 구글 로그인이 되지 않습니다. 오른쪽 메뉴에서 "다른 브라우저로 열기"를 눌러 사파리나 크롬으로 여세요.');
    run(() => toGoogle('login'));
  };
  function enter(who) { // 로그인 상태가 바뀔 때마다
    user = who;
    if (!who) { Cloud.unplug(); Ranks.unplug(); unplugFriends(); return show(); }
    if (get('account-owner') !== who.uid) {
      if (get('account-full')) { drop('account-full'); FB.signOut(auth); return tell('이 브라우저에 자리가 없어 계정을 바꾸지 못했습니다.'); }
      const other = get('account-owner');
      try { localStorage.setItem(other ? 'account-next' : 'account-owner', who.uid); } catch {}
      if (other && get('account-next')) return location.reload(); // 앞 사람의 기록을 치운다 (account.js)
    }
    Cloud.plug(firebaseRemote(who.uid));
    Ranks.plug(firebaseRanks(db, who.uid));
    plugFriends(who);
    show();
  }
  $('login').addEventListener('click', login);
  $('account-in').addEventListener('click', login);
  $('account-out').addEventListener('click', () => run(async () => { await FB.signOut(auth); tell('로그아웃했습니다. 기록은 이 기기에도 남아 있습니다.'); }));
  $('account-drop').addEventListener('click', () => { $('erase').hidden = !$('erase').hidden; tell(''); });
  $('erase-no').addEventListener('click', () => { $('erase').hidden = true; });
  $('erase-yes').addEventListener('click', () => run(() => toGoogle('erase')));
  addEventListener('pageshow', e => { if (e.persisted) { busy = false; show(); } }); // 구글 화면에서 뒤로 돌아왔다
  try {
    const app = FB.initializeApp(FIREBASE);
    auth = FB.initializeAuth(app, { persistence: [FB.indexedDBLocalPersistence, FB.browserLocalPersistence] });
    db = FB.getFirestore(app);
    if (FIREBASE.emulator) { FB.connectAuthEmulator(auth, 'http://127.0.0.1:9199', { disableWarnings: true }); FB.connectFirestoreEmulator(db, '127.0.0.1', 8181); }
    FB.onAuthStateChanged(auth, enter);
    if (googleBack) run(() => back(googleBack));
  } catch { auth = null; tell('로그인을 준비하지 못했습니다. 새로고침해 보세요.'); }
  show();
})();
