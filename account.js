// 한 기기에서 다른 구글 계정으로 바꿀 때, 앞 사람의 기록을 따로 치워 두고 새 사람의 것을 꺼낸다. 기록이 섞이지 않게 게임보다 먼저 한다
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
