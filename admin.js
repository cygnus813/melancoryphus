// 모든 맵과 캐릭터를 여는 관리자 권한. 비밀번호는 어디에도 적지 않는다
// ask를 false로 하면 비밀번호를 묻지 않는다. 다시 true로 하면 예전 비밀번호가 그대로 쓰이고, 그동안 켜 둔 기기는 꺼진다
// 비밀번호 -> 열쇠(PBKDF2) -> 자국(SHA-256). 여기에는 자국만 있고, 켠 기기에는 열쇠만 저장된다
// 바꾸려면 새 salt와 mark를 만들어 넣는다. 그러면 켜 둔 기기도 모두 꺼진다
const ADMIN = { ask: true, salt: 'gM40Hs+G5QUbcEiHlTXoWQ==', rounds: 600000, mark: 't56lP4TKNLoBr60SoCss9piba+WyrNniFcCxQ6iAjpM=' };
const toText = buffer => btoa(String.fromCharCode(...new Uint8Array(buffer)));
const toBytes = text => Uint8Array.from(atob(text), c => c.charCodeAt(0));
async function keyFrom(password) {
  const raw = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  return toText(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: toBytes(ADMIN.salt), iterations: ADMIN.rounds }, raw, 256));
}
const fits = async key => toText(await crypto.subtle.digest('SHA-256', toBytes(key))) === ADMIN.mark;

function askAdmin(on) {
  $('admin').hidden = !on;
  $('admin-pass').value = '';
  $('admin-say').textContent = '';
  if (on) $('admin-pass').focus();
}
async function enterAdmin() {
  if ($('admin-go').disabled) return;
  $('admin-go').disabled = true;
  try {
    const key = await keyFrom($('admin-pass').value.trim());
    if (await fits(key)) { save('admin', key); askAdmin(false); openAll(true); }
    else { $('admin-pass').value = ''; $('admin-say').textContent = '비밀번호가 맞지 않습니다.'; }
  } catch { $('admin-say').textContent = '이 브라우저에서는 확인할 수 없습니다.'; }
  $('admin-go').disabled = false;
}
$('open-all').addEventListener('click', () => {
  if (!testing && ADMIN.ask) return askAdmin($('admin').hidden);
  if (!testing) { save('admin', 'on'); return openAll(true); }
  try { localStorage.removeItem('admin'); } catch {}
  openAll(false);
});
$('admin-go').addEventListener('click', enterAdmin);
$('admin-pass').addEventListener('keydown', e => { if (e.key === 'Enter') enterAdmin(); });
// 켜 둔 기기인지 확인한다. 비밀번호가 없던 때에 켠 것은 지운다
(async () => {
  try {
    localStorage.removeItem('all-open');
    const key = load('admin');
    if (key && (!ADMIN.ask || await fits(key))) { if (scene) { openAll(true); setupPick(); } else testing = true; }
  } catch {}
})();
