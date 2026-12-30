// 이벤트 화면과 보상. 맵의 규칙과 숫자는 eve.js (CONFIG.events). 저장은 wallet.event = { 이벤트: { wins: 깬 횟수, steps: 받은 단계 } }
// 고를 수 있는 의상의 수는 따로 저장하지 않는다: 깬 횟수로 연 칸에서 이미 가진 이벤트 의상을 뺀 수
const EVENT_LOOKS = key => ALL_LOOKS.filter(v => v.costume.event === key);
const eventDay = ([y, m, d]) => Date.UTC(y, m - 1, d) / DAY;
// 지금 열린 이벤트의 이름. 관리자 모드에서는 언제나 열린다
function eventNow() {
  const day = dayOf(), keys = Object.keys(CONFIG.events);
  return keys.find(k => day >= eventDay(CONFIG.events[k].from) && day <= eventDay(CONFIG.events[k].to)) || (testing ? keys.at(-1) : null);
}
// 고른 난이도. 이 기기에만 기억한다
let eventMode = load('event-mode');
if (!(eventMode in CONFIG.events[Object.keys(CONFIG.events).at(-1)].modes)) eventMode = 'normal';
const eventLast = () => Object.keys(CONFIG.events).at(-1); // 끝난 뒤에도 남은 의상을 고를 수 있게 마지막 이벤트를 보여 준다
const eventOwn = key => wallet.event[key] || { wins: 0, steps: 0 };
const eventPicks = key => Math.max(0, CONFIG.events[key].looks.filter(n => eventOwn(key).wins >= n).length - EVENT_LOOKS(key).filter(v => hasLook(v.id, v.costume)).length);

// 한 번씩 받는 단계 보상. 판이 끝나기 전에 바로 저장한다
function eventStep(s, n) {
  const key = s.land.event, { steps } = CONFIG.events[key], own = eventOwn(key);
  if (own.steps >> n & 1) return;
  wallet.event[key] = { ...own, steps: own.steps | 1 << n };
  const { silver = 0, souls = 0 } = steps[n];
  payEvent(s, silver, souls);
}
// 은실과 지금 캐릭터의 영혼석. 판이 끝난 화면에 보여 줄 만큼 모아 둔다
function payEvent(s, silver, souls) {
  const got = souls && wallet.heroes[s.who] ? giveSouls(s.who, souls) : { souls: 0, silver: souls };
  wallet.silver += silver + (wallet.heroes[s.who] ? 0 : got.silver);
  s.eventGot = { silver: (s.eventGot?.silver || 0) + silver + got.silver, souls: (s.eventGot?.souls || 0) + got.souls };
  keep();
}
// 이겼을 때 (settleRun이 부른다)
function settleEvent(s) {
  if (s.result !== 'win') return;
  const key = s.land.event, c = CONFIG.events[key], own = eventOwn(key);
  wallet.event[key] = { ...own, wins: own.wins + 1 };
  payEvent(s, s.eveHard.win.silver, s.eveHard.win.souls);
  if (!own.wins) for (const id of c.gifts) giveDecor(id);
}
function eventResult(s) {
  const key = s.land.event, win = s.result === 'win', { silver, souls } = s.eventGot || { silver: 0, souls: 0 }, own = eventOwn(key), picks = eventPicks(key), boss = s.boss && CONFIG[s.boss.type].name, wait = Math.max(1, Math.ceil(CONFIG.bossAt - (s.time_ - s.lag)));
  $('menu-text').textContent = win ? `${s.eveHard.name} 난이도에서 방상시를 쓰러뜨리고 새해를 맞았습니다. 지금까지 ${own.wins}번 깼습니다.`
    : boss ? `${boss}의 체력이 ${Math.max(1, Math.ceil(s.bossRest() * 100))}% 남았습니다.`
    : s.midDone ? `방상시가 나타나기 ${clock(wait)} 전이었습니다.` : `어둑시니가 나타나기 ${clock(Math.max(1, s.land.mid.at - Math.floor(s.time_)))} 전이었습니다.`;
  $('to-pick').textContent = picks ? '한정 의상 고르기' : '이벤트로';
  $('event-got').hidden = !silver && !souls;
  $('event-got').textContent = `이벤트 보상: ${[silver && `은실 ${silver}`, souls && `영혼석 ${souls}`].filter(Boolean).join(', ')}${win && own.wins === 1 ? ', 수식언 "밤을 지새운", 청사초롱 프레임' : ''}`;
}

/* ---------- 화면 ---------- */
function openEvent() { view('event'); }
function showEvent(said = '') {
  const now = eventNow(), key = now || eventLast(), c = CONFIG.events[key], { land } = c, own = eventOwn(key), picks = eventPicks(key), { win } = c.modes[eventMode], left = eventDay(c.to) - dayOf();
  $('event-title').textContent = land.name;
  $('event-left').textContent = now ? `${monthDay(eventDay(c.to))}까지${left > 0 ? `, ${left}일 남음` : left ? '' : ', 오늘이 마지막'}` : '끝난 이벤트입니다';
  $('event-view').replaceChildren(landscape(scene, key), picture(scene, land.mid.type), picture(scene, land.boss));
  $('event-text').textContent = land.text;
  $('event-facts').innerHTML = row('보스', `${CONFIG[land.mid.type].name} (${clock(land.mid.at)}), ${CONFIG[land.boss].name}`) + row('몬스터', land.foes)
    + row('깰 때마다', `은실 ${win.silver}, 쓴 캐릭터의 영혼석 ${win.souls}`)
    + row('한 번씩', `어둑시니까지 버티면 은실 ${c.steps[0].silver}${own.steps & 1 ? ' (받음)' : ''}, 쓰러뜨리면 영혼석 ${c.steps[1].souls}${own.steps & 2 ? ' (받음)' : ''}`)
    + row('처음 깨면', `수식언 "밤을 지새운", 청사초롱 프레임${own.wins ? ' (받음)' : ''}`);
  $('event-modes').hidden = !now;
  $('event-modes').replaceChildren(...Object.keys(c.modes).map(m => {
    const b = document.createElement('button');
    b.id = 'event-mode-' + m; b.textContent = c.modes[m].name;
    b.setAttribute('aria-pressed', m === eventMode);
    b.addEventListener('click', () => { eventMode = m; save('event-mode', m); showEvent(); $(b.id)?.focus(); });
    return b;
  }));
  const next = c.looks.find(n => n > own.wins);
  $('event-say').textContent = said || (picks ? `지금 한정 의상 ${picks}벌을 고를 수 있습니다` : next ? `${own.wins}번 깼습니다. ${next}번 깨면 한정 의상을 하나 고릅니다` : `${own.wins}번 깼습니다. 한정 의상을 모두 모았습니다`);
  $('event-say').classList.toggle('can', !!picks);
  $('event-goals').textContent = `${c.looks.join('번, ')}번째로 깰 때 하나씩 고릅니다. 어느 난이도든 셉니다`;
  $('event-looks').replaceChildren(...EVENT_LOOKS(key).map(v => eventLook(v, picks)));
  $('event-go').hidden = !now;
}
function eventLook({ id, costume }, picks) {
  const have = hasLook(id, costume), h = wallet.heroes[id], on = have && h?.wear === costume.id, who = CONFIG.characters[id].name;
  const box = Object.assign(document.createElement('div'), { className: `look ${costume.cost}` }), see = document.createElement('button'), b = document.createElement('button');
  see.className = 'see'; see.setAttribute('aria-label', `${who} ${costume.name} 미리 보기`);
  see.append(portrait(id, costume));
  see.addEventListener('click', () => { openShop(); shopTab('looks'); openFitting(id, costume, () => showLooks()); fitFrom = 'event'; });
  box.innerHTML = `<span class="grade">${CONFIG.looks[costume.cost].name}</span><b>${costume.name}</b><span class="dim">${who}${h ? '' : ' (아직 없음)'}</span>`;
  box.querySelector('b').before(see);
  b.id = `event-look-${costume.id}`; b.className = 'money';
  b.textContent = have ? !h ? '받았습니다' : on ? '입는 중' : '입기' : picks ? '고르기' : '깨서 받기';
  b.disabled = have ? !h : !picks;
  b.addEventListener('click', () => {
    let said = '';
    if (have) wearLook(id, on ? '' : costume.id);
    else if (takeEventLook(id, costume)) { sound('promote'); said = `${costume.name} 의상을 받았습니다${h ? '' : `. ${who} 캐릭터를 얻으면 입을 수 있습니다`}`; }
    showEvent(said); $(b.id)?.focus();
  });
  box.append(b);
  return box;
}
function takeEventLook(id, costume) {
  if (hasLook(id, costume) || !eventPicks(costume.event)) return false;
  const h = wallet.heroes[id];
  if (h) { h.looks.push(costume.id); h.wear = costume.id; } else (wallet.early[id] ||= []).push(costume.id);
  keep();
  return true;
}
let fitFrom = ''; // 이벤트 화면에서 연 미리 보기는 닫으면 이벤트로 돌아온다
$('fit-close').addEventListener('click', () => { if (fitFrom === 'event') openEvent(); fitFrom = ''; });
$('kind-event').addEventListener('click', openEvent);
$('event-go').addEventListener('click', () => { if (eventNow()) openHeroes('event'); else showEvent(); });
