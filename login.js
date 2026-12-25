// 구글 로그인(Firebase). 로그인하면 계정 저장(cloud.js의 Cloud)을 Firebase에 끼운다. 사이트용 묶음에만 들어간다
// 설정값(FIREBASE)은 숨기는 값이 아니다. 남의 기록을 막는 것은 firestore.rules가 한다
(() => {
  // 카카오톡 같은 앱 안의 브라우저에서는 구글이 로그인을 막는다
  const inApp = /KAKAOTALK|Instagram|FBAN|FBAV|FB_IAB|\bLine\/|NAVER\(inapp|DaumApps|; wv\)/i.test(navigator.userAgent);
  const WHY = {
    'auth/popup-blocked': '로그인 창이 막혔습니다. 브라우저에서 팝업을 허용한 뒤 다시 누르세요.',
    'auth/popup-closed-by-user': '로그인을 그만두었습니다.', 'auth/cancelled-popup-request': '로그인을 그만두었습니다.',
    'auth/network-request-failed': '인터넷에 연결할 수 없습니다. 잠시 뒤 다시 누르세요.',
    'auth/unauthorized-domain': '이 주소는 아직 로그인이 허용되지 않았습니다.',
    'auth/user-mismatch': '지금 로그인한 계정과 다른 계정입니다.',
  };
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const drop = k => { try { localStorage.removeItem(k); } catch {} };
  let auth, db, user = null, busy = false;
  const google = () => { const p = new FB.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return p; };
  const tell = text => { $('account-say').textContent = text; $('login-say').textContent = text; };

  // 계정의 기록 하나. 다른 기기가 그사이에 저장했으면 덮지 않고 그 기록을 게임에 넘긴다
  function firebaseRemote(uid) {
    const ref = FB.doc(db, 'saves', uid);
    const open = d => d.exists() ? JSON.parse(d.data().save) : null;
    let rev = null, give = null; // rev: 마지막으로 본 기록의 이름표
    const load = async () => { const doc = open(await FB.getDoc(ref)); rev = doc?.rev ?? null; return doc; };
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
        });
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
    run(() => FB.signInWithPopup(auth, google()));
  };
  function enter(who) { // 로그인 상태가 바뀔 때마다
    user = who;
    if (!who) { Cloud.unplug(); return show(); }
    if (get('account-owner') !== who.uid) {
      if (get('account-full')) { drop('account-full'); FB.signOut(auth); return tell('이 브라우저에 자리가 없어 계정을 바꾸지 못했습니다.'); }
      const other = get('account-owner');
      try { localStorage.setItem(other ? 'account-next' : 'account-owner', who.uid); } catch {}
      if (other && get('account-next')) return location.reload(); // 앞 사람의 기록을 치운다 (account.js)
    }
    Cloud.plug(firebaseRemote(who.uid));
    show();
  }
  $('login').addEventListener('click', login);
  $('account-in').addEventListener('click', login);
  $('account-out').addEventListener('click', () => run(async () => { await FB.signOut(auth); tell('로그아웃했습니다. 기록은 이 기기에도 남아 있습니다.'); }));
  $('account-drop').addEventListener('click', () => { $('erase').hidden = !$('erase').hidden; tell(''); });
  $('erase-no').addEventListener('click', () => { $('erase').hidden = true; });
  $('erase-yes').addEventListener('click', () => run(async () => {
    await FB.reauthenticateWithPopup(user, google()); // 본인인지 다시 확인한다
    const { uid } = user;
    Cloud.unplug();
    try { await firebaseRemote(uid).clear(); await FB.deleteUser(user); } catch (e) { if (user) Cloud.plug(firebaseRemote(uid)); throw e; }
    for (const k of ['account-owner', 'cloud-rev', 'cloud-try']) drop(k);
    $('erase').hidden = true;
    tell('계정과 저장된 기록을 지웠습니다. 이 기기의 기록은 남아 있습니다.');
  }));
  try {
    const app = FB.initializeApp(FIREBASE);
    auth = FB.initializeAuth(app, { persistence: [FB.indexedDBLocalPersistence, FB.browserLocalPersistence], popupRedirectResolver: FB.browserPopupRedirectResolver });
    db = FB.getFirestore(app);
    if (FIREBASE.emulator) { FB.connectAuthEmulator(auth, 'http://127.0.0.1:9199', { disableWarnings: true }); FB.connectFirestoreEmulator(db, '127.0.0.1', 8181); }
    FB.onAuthStateChanged(auth, enter);
  } catch { auth = null; tell('로그인을 준비하지 못했습니다. 새로고침해 보세요.'); }
  show();
})();
