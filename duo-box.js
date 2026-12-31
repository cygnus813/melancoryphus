// 다인 플레이의 보상과 교환소. 맵과 규칙은 duo.js, 잇는 것은 party.js
// 저장은 wallet.duo = { earned: 지금까지 받은 달조각, spent: 쓴 달조각, wins: { 맵: 깬 난이도의 비트 } }. 산 것은 장식과 의상에 따로 저장된다
const DUO_BOX = {
  pay: { forest1: [2, 3, 5], duo1: [3, 5, 8], duo2: [4, 7, 11], duo3: [5, 9, 14] }, // 깨면 받는 달조각 (쉬움, 보통, 어려움)
  lose: { late: 240, some: 1, boss: 2 },      // 졌을 때: late초를 넘기면 some, 보스까지 갔으면 boss
  first: 8,                                   // 전용 맵을 처음 깨면 더 받는 달조각
  gifts: { duo1: 't-duo1', duo2: 't-duo2', duo3: 't-duo3' }, // 처음 깨면 받는 수식언
  goods: [
    { look: ['johnson', 'sunknight'], cost: 40 }, { look: ['jaina', 'moonwitch'], cost: 40 },
    { decor: 'f-duomoon', cost: 20 }, { decor: 'f-duothread', cost: 30 }, { decor: 'b-duomoon', cost: 20 },
    { silver: 20, cost: 6 }, { souls: 10, cost: 8 },
  ],
};
const moonLeft = () => wallet.duo.earned - wallet.duo.spent;
const MOON_PIC = '<svg class="moonbit" viewBox="0 0 9 9" shape-rendering="crispEdges" aria-hidden="true"><path fill="#fff6cf" d="M3 0h3v1H3zM2 1h2v1H2zM1 2h2v5H1zM2 7h2v1H2zM3 8h3v1H3z"/><path fill="#9fc4ff" d="M4 1h2v1H4zM3 2h2v5H3zM4 7h2v1H4zM6 0h1v1H6zM6 8h1v1H6zM5 2h1v1H5zM5 6h1v1H5z"/></svg>';
const duoPayLine = (at, level) => `깨면 달조각 ${DUO_BOX.pay[at][MODES.indexOf(level)]}개${at in DUO_BOX.gifts && !wallet.duo.wins[at] ? `, 처음 깨면 ${DUO_BOX.first}개 더와 수식언 "${decorOf('title', DUO_BOX.gifts[at]).name}"` : ''}.`;

// 판이 끝났을 때 (party.js의 settleRun). 친구가 중간에 나갔어도 받는다
function payDuo(s) {
  const { pay, lose, first, gifts } = DUO_BOX, m = MODES.indexOf(s.mode), own = wallet.duo, win = s.result === 'win', gift = win && !own.wins[s.place] && gifts[s.place];
  const n = win ? pay[s.place][m] + (gift ? first : 0) : s.boss ? lose.boss : s.time_ >= lose.late ? lose.some : 0;
  wallet.duo = { ...own, earned: own.earned + n, wins: win ? { ...own.wins, [s.place]: own.wins[s.place] | 1 << m } : own.wins };
  if (gift) giveDecor(gift);
  s.duoGot = n ? `다인 플레이 보상: 달조각 ${n}개${gift ? `, 수식언 "${decorOf('title', gift).name}"` : ''} (모두 ${comma(moonLeft())}개)` : '';
  keep();
}

/* ---------- 교환소 ---------- */
(() => {
  const page = Object.assign(document.createElement('section'), { id: 'duo', className: 'book', hidden: true });
  page.innerHTML = `<header><button class="back">뒤로</button><h2>달조각 교환소</h2><span id="duo-own" class="money"></span></header>
    <div class="body"><p class="dim">달조각은 다인 플레이에서만 나옵니다. 맵이 어렵고 난이도가 높을수록 많이 받습니다.</p><p id="duo-say" role="status"></p><div id="duo-goods" class="looks"></div></div>`;
  $('kinds').after(page);
  VIEWS.push('duo');
  page.querySelector('.back').addEventListener('click', () => openDuoFrom());
})();
let openDuoFrom = () => view('kinds'); // party.js가 다인 플레이 화면으로 바꾼다
function openDuoBox() { view('duo'); showDuoBox(); }
function duoHas({ look, decor }) { return look ? hasLook(look[0], lookOf(look[0], look[1])) : decor ? wallet.profile.have.includes(decor) : false; }
function takeDuo(good) {
  if (duoHas(good) || moonLeft() < good.cost) return '';
  wallet.duo = { ...wallet.duo, spent: wallet.duo.spent + good.cost };
  if (good.silver) { wallet.silver += good.silver; keep(); return `은실 ${good.silver}개를 받았습니다`; }
  if (good.souls) { const got = giveSouls(scene.who, good.souls); keep(); return `${CONFIG.characters[scene.who].name}의 영혼석 ${got.souls}개${got.silver ? `와 은실 ${got.silver}개` : ''}를 받았습니다`; }
  if (good.decor) { giveDecor(good.decor); keep(); return `${DECOR.find(d => d.id === good.decor).name}을 받았습니다. 프로필에서 쓸 수 있습니다`; }
  const [id, key] = good.look, h = wallet.heroes[id];
  if (h) { h.looks.push(key); h.wear = key; } else (wallet.early[id] ||= []).push(key);
  keep();
  return `${lookOf(id, key).name} 의상을 받아 입었습니다`;
}
function showDuoBox(said = '') {
  $('duo-own').innerHTML = `${MOON_PIC}<b>${comma(moonLeft())}</b>`;
  $('duo-own').setAttribute('aria-label', `가진 달조각 ${moonLeft()}`);
  $('duo-say').textContent = said;
  $('duo-goods').replaceChildren(...DUO_BOX.goods.map((good, i) => {
    const { look, decor } = good, d = decor && DECOR.find(v => v.id === decor), costume = look && lookOf(...look), cost = (costume || d)?.cost || 'plain', have = duoHas(good), h = look && wallet.heroes[look[0]], on = have && look && h?.wear === look[1];
    const box = Object.assign(document.createElement('div'), { className: `look ${cost}` }), b = document.createElement('button');
    let art = document.createElement('div');
    if (look) {
      art = Object.assign(document.createElement('button'), { className: 'see' });
      art.setAttribute('aria-label', `${costume.name} 미리 보기`); art.append(portrait(look[0], costume));
      art.addEventListener('click', () => { openShop(); shopTab('looks'); openFitting(look[0], costume, () => showLooks()); fitFrom = 'duo'; });
    } else if (d) art.append(decorArt(d));
    else art.innerHTML = `<svg class="ware" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${iconOf(good.silver ? 'silver' : 'soul')}</svg>`;
    art.classList.add('duo-art');
    const name = costume?.name || d?.name || (good.silver ? `은실 ${good.silver}개` : `영혼석 ${good.souls}개`), note = look ? CONFIG.characters[look[0]].name : d ? d.kind === 'frame' ? '프레임' : '배경' : good.souls ? `지금 고른 ${CONFIG.characters[scene.who].name}` : '여러 번 바꿀 수 있음';
    box.innerHTML = `<span class="grade">${look || d ? CONFIG.looks[cost].name : '재료'}</span><b>${name}</b><span class="dim">${note}</span>`;
    box.querySelector('b').before(art);
    b.id = 'duo-good-' + i; b.className = 'money';
    if (have) b.textContent = look && h ? on ? '입는 중' : '입기' : '받았습니다'; else b.innerHTML = `${MOON_PIC}<b>${good.cost}</b>`;
    if (!have) b.setAttribute('aria-label', `${name}, 달조각 ${good.cost}개로 바꾸기`);
    b.disabled = have ? !(look && h) : moonLeft() < good.cost || !!good.souls && !wallet.heroes[scene.who];
    b.addEventListener('click', () => {
      let text = '';
      if (have) wearLook(look[0], on ? '' : look[1]); else if ((text = takeDuo(good))) sound('promote');
      showDuoBox(text); $(b.id)?.focus();
    });
    box.append(b);
    return box;
  }));
}
$('fit-close').addEventListener('click', () => { if (fitFrom === 'duo') { openDuoBox(); fitFrom = ''; } });
