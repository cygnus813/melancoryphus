// 저장 코드: 기록을 글자로 바꿔 다른 기기로 옮기거나 되살린다. 평소의 저장은 이 브라우저와 Claude 계정에 한다 (cloud.js)
const pack = text => btoa(String.fromCharCode(...new TextEncoder().encode(text)));
const unpack = text => new TextDecoder().decode(Uint8Array.from(atob(text), c => c.charCodeAt(0)));
// 코드 = MELAN-검사 숫자-기록. 검사 숫자로 잘리거나 틀린 코드를 가려낸다
const checkSum = text => { let n = 7; for (const c of text) n = (n * 31 + c.charCodeAt(0)) % 2176782336; return n.toString(36); };
function makeCode() {
  const body = pack(JSON.stringify({ v: 3, ...withUnknown(realOwn()) }));
  return `MELAN-${checkSum(body)}-${body}`;
}
// 예전 코드도 읽는다. 닉네임과 비밀번호가 들어 있던 코드(v 2)는 기록만 꺼내고, 비밀번호는 묻지 않는다
function readCode(text) {
  const [, sum, body] = /^MELAN-([0-9a-z]+)-([A-Za-z0-9+/=]+)$/.exec(text.replace(/\s/g, '')) || [];
  if (!body || checkSum(body) !== sum) return null;
  try { const d = JSON.parse(unpack(body)); return [1, 2, 3].includes(d.v) ? tidyOwn(d) : null; } catch { return null; }
}
const summary = d => `코인 ${comma(d.wallet.coins)}, 보석 ${comma(d.wallet.gems)}, 캐릭터 ${Object.keys(d.wallet.heroes).length}명, ${comma(d.record.plays)}판`;

/* ---------- 따로 보관한 기록 ---------- */
const KEEP = 10; // 바꾸기 전의 기록을 이만큼 남긴다
const SAVED = /^-(\d+)$/; // 바꾼 시각으로 이름을 붙인다. 닉네임에는 -를 쓸 수 없었다
const DAYNAME = /^-day(\d{4})(\d\d)(\d\d)$/, DAYS = 7; // 날마다 처음 열 때의 기록을 이레 치 남긴다
const labelOf = name => DAYNAME.test(name) ? `${+DAYNAME.exec(name)[2]}월 ${+DAYNAME.exec(name)[3]}일에 처음 열었을 때의 기록` : name === '-before' ? '가입하기 전 기록'
  : SAVED.test(name) ? `${new Date(+SAVED.exec(name)[1]).toLocaleString('ko-KR', { month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })}에 보관한 기록` : `${name}의 기록`;
const others = () => shelves().filter(name => name !== load('settled'));
function dropShelf(name) { for (const key of OWN) localStorage.removeItem(keyOf(key, name)); }
// 저절로 하는 보관. 열린 것이나 산 것이 줄어들기 전과, 날마다 처음 열었을 때
const sameOwn = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function loses(now, next) { // now에 있던 캐릭터, 의상, 장식, 맵이 next에는 없는지
  const has = d => [...Object.entries(d.wallet.heroes).flatMap(([id, h]) => [id, ...h.looks.map(k => id + '/' + k)]), ...d.wallet.profile.have.map(k => '*' + k), ...d.places.map(k => '#' + k)], after = new Set(has(next));
  return has(now).some(k => !after.has(k)) || Object.entries(now.wallet.heroes).some(([id, h]) => h.level > (next.wallet.heroes[id]?.level || 0));
}
function trimShelves() {
  shelves().filter(n => SAVED.test(n)).sort().slice(0, -KEEP).forEach(dropShelf);
  shelves().filter(n => DAYNAME.test(n)).sort().slice(0, -DAYS).forEach(dropShelf);
}
function keepCopy(d, name = `-${Date.now()}`) {
  try {
    if (sameOwn(tidyOwn(d), tidyOwn({})) || shelves().some(n => sameOwn(readOwn(n), tidyOwn(d)))) return; // 빈 기록이거나 이미 있다
    for (const key of PLAY) localStorage.setItem(keyOf(key, name), JSON.stringify(d[key]));
    trimShelves();
  } catch { dropShelf(name); } // 자리가 모자라면 반쪽만 남기지 않는다
}
function keepToday() {
  const t = new Date(), name = `-day${t.getFullYear()}${String(t.getMonth() + 1).padStart(2, '0')}${String(t.getDate()).padStart(2, '0')}`;
  if (!shelves().includes(name)) keepCopy(tidyOwn(realOwn()), name);
}
// 지금 기록을 따로 보관한다. 저장하지 못하면 false이고, 그때는 기록을 바꾸지 않는다
function shelve() {
  const now = tidyOwn(realOwn());
  if (JSON.stringify(now) === JSON.stringify(tidyOwn({}))) return true; // 아직 아무것도 하지 않은 기록
  const name = `-${Date.now()}`;
  try {
    for (const key of ['places', 'cleared', 'record', 'pass', 'wallet']) localStorage.setItem(keyOf(key, name), JSON.stringify(now[key]));
    if (JSON.stringify(readOwn(name)) !== JSON.stringify(now)) return false;
    trimShelves();
    return true;
  } catch { return false; }
}
// 기록을 바꾼다. shelf는 보관함에서 꺼낸 기록의 이름
function swapTo(d, shelf) {
  if (!shelve()) return false;
  unknown = {}; useOwn(d); saveOwn();
  if (JSON.stringify(readOwn()) !== JSON.stringify(d)) return false;
  if (shelf) dropShelf(shelf); // 지금 기록이 되었으므로 보관함에서는 뺀다
  setupPick();
  scene.reset();
  return true;
}

/* ---------- 화면 ---------- */
let asked = null; // 확인을 기다리는 기록 { d, shelf }
function tell(text) { $('code-say').textContent = text; }
function askSwap(d, shelf) {
  if (testing) return tell('관리자 모드를 끄면 기록을 바꿀 수 있습니다.');
  asked = { d, shelf };
  $('swap-new').textContent = summary(d);
  $('swap-now').textContent = summary(realOwn());
  $('swap').hidden = false;
  tell('');
  $('swap-yes').scrollIntoView({ block: 'nearest' });
  $('swap-no').focus({ preventScroll: true });
}
function closeSwap() { asked = null; $('swap').hidden = true; }
function showOthers() {
  const list = others();
  $('others').hidden = !list.length;
  $('others-list').replaceChildren(...list.map(name => {
    const d = readOwn(name), li = document.createElement('li'), text = document.createElement('span'), b = document.createElement('button');
    text.append(Object.assign(document.createElement('b'), { textContent: labelOf(name) }), summary(d));
    b.textContent = '꺼내기';
    b.setAttribute('aria-label', `${labelOf(name)} 꺼내기`);
    b.addEventListener('click', () => askSwap(d, name));
    li.append(text, b);
    return li;
  }));
}
function openBackup() {
  $('code-out').value = makeCode(); $('code-in').value = '';
  $('copy-say').textContent = '';
  closeSwap(); tell(''); showOthers();
  view('backup');
}
$('code-copy').addEventListener('click', async () => {
  const el = $('code-out');
  el.focus(); el.select(); el.setSelectionRange(0, el.value.length);
  let done = false;
  try { await navigator.clipboard.writeText(el.value); done = true; } catch { try { done = document.execCommand('copy'); } catch {} }
  $('copy-say').textContent = done ? '복사했습니다. 이제 메모장에 붙여 넣어 두세요.' : '자동으로 복사하지 못했습니다. 위 코드를 길게 누르거나 Ctrl+C로 복사하세요.';
});
$('code-in').addEventListener('input', () => { closeSwap(); tell(''); });
$('code-load').addEventListener('click', () => {
  const d = readCode($('code-in').value);
  if (d) return askSwap(d);
  closeSwap();
  tell('코드가 맞지 않습니다. MELAN으로 시작하는 글자를 처음부터 끝까지 복사했는지 확인하세요.');
});
$('swap-no').addEventListener('click', () => { closeSwap(); tell('바꾸지 않았습니다.'); });
$('swap-yes').addEventListener('click', () => {
  const { d, shelf } = asked, done = swapTo(d, shelf);
  openBackup();
  tell(done ? '기록을 바꿨습니다. 바꾸기 전 기록은 아래에 남아 있습니다.' : '이 브라우저에 저장할 수 없어 바꾸지 못했습니다.');
});
