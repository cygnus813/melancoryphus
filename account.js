// 한 기기에서 다른 구글 계정으로 바꿀 때, 앞 사람의 기록을 따로 치워 두고 새 사람의 것을 꺼낸다. 기록이 섞이지 않게 게임보다 먼저 한다
// 구글에서 돌아온 주소에 붙은 로그인 표(id_token)를 꺼내고, 주소창과 방문 기록에서 바로 지운다. 쓰는 곳은 login.js
const googleBack = (() => {
  const q = new URLSearchParams(location.hash.slice(1));
  if (!q.has('state') || !(q.has('id_token') || q.has('error'))) return null;
  try { history.replaceState(null, '', location.pathname); } catch {}
  return { state: q.get('state'), token: q.get('id_token'), error: q.get('error') };
})();
(() => {
  const DEVICE = /^(sound|turn|admin$|acct:|firebase:|account-)/; // 사람이 아니라 기기의 것
  try {
    const next = localStorage.getItem('account-next'), owner = localStorage.getItem('account-owner');
    if (!next) return;
    const all = Object.keys(localStorage), back = `acct:${next}/`;
    if (owner && owner !== next) {
      // 먼저 모두 복사하고 나서 지운다. 자리가 모자라면 아무것도 바꾸지 않는다
      const mine = all.filter(k => !DEVICE.test(k)), away = `acct:${owner}/`;
      try { for (const k of mine) localStorage.setItem(away + k, localStorage.getItem(k)); }
      catch { for (const k of mine) localStorage.removeItem(away + k); localStorage.setItem('account-full', '1'); localStorage.removeItem('account-next'); return; }
      for (const k of mine) localStorage.removeItem(k);
      for (const k of all.filter(k => k.startsWith(back))) { localStorage.setItem(k.slice(back.length), localStorage.getItem(k)); localStorage.removeItem(k); }
    }
    localStorage.setItem('account-owner', next);
    localStorage.removeItem('account-next');
  } catch {}
})();
