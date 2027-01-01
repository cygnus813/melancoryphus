// 메뉴의 캐릭터 화면: 등급별로 모아 보고, 누르면 스킬, 전직과 궁극기, 강화를 자세히 본다. 그림은 codex.css
// 판을 시작할 때 고르는 화면(#pick)은 따로다. 글과 숫자는 모두 CARDS와 CONFIG에서 가져오므로 캐릭터나 스킬이 늘어도 여기는 고치지 않는다
const codex = { id: null, only: 'all', tab: 'skills', skill: null }; // id가 없으면 모아 보기
const CODEX_TABS = { skills: '스킬', jobs: '전직과 궁극기', grow: '강화' };
const NO_DAMAGE = ['doll', 'raise', 'flask', 'contagion', 'slag']; // 피해가 여러 번 나뉘거나 소환체를 따르는 스킬은 숫자 하나로 적지 않는다
const heroGroups = () => [['start', '시작', IDS.filter(id => !tierOf(id))], ...Object.entries(CONFIG.tiers).map(([k, t]) => [k, t.name, IDS.filter(id => t.heroes.includes(id))])].filter(g => g[2].length);
const heroesSeen = () => heroGroups().map(([k, name, ids]) => [name, codex.only === 'own' ? ids.filter(hasHero) : ['all', k].includes(codex.only) ? ids : [], ids]).filter(g => g[1].length);
const withMark = word => word + ((word.charCodeAt(word.length - 1) - 0xac00) % 28 ? '과' : '와');

function openCodex() { picking = false; codex.id = null; showCodex(); view('codex'); }
function showCodex() {
  const page = !!codex.id;
  $('codex-title').textContent = page ? '캐릭터 정보' : '캐릭터';
  for (const [id, on] of [['codex-only', !page], ['codex-list', !page], ['codex-step', page], ['codex-page', page]]) $(id).hidden = !on;
  if (page) showCodexHero(); else showCodexList();
}
function goCodex(id) { // 화면을 옮길 때는 맨 위부터 본다. 모아 보기로 돌아오면 보던 캐릭터 자리로
  const from = codex.id;
  codex.id = id;
  if (id !== from) codex.skill = null;
  showCodex();
  $('codex').querySelector('.body').scrollTop = 0;
  if (!id) { $('codex-' + from)?.scrollIntoView({ block: 'nearest' }); $('codex-' + from)?.focus({ preventScroll: true }); }
}

/* ---------- 모아 보기 ---------- */
function showCodexList() {
  $('codex-only').replaceChildren(...[['all', '전체'], ['own', '보유'], ...heroGroups()].map(([k, name]) => {
    const b = Object.assign(document.createElement('button'), { textContent: name });
    b.dataset.only = k;
    b.setAttribute('aria-pressed', k === codex.only);
    b.addEventListener('click', () => { codex.only = k; showCodexList(); $('codex').querySelector('.body').scrollTop = 0; $('codex-only').querySelector(`[data-only=${k}]`).focus({ preventScroll: true }); });
    return b;
  }));
  $('codex-list').replaceChildren(...heroesSeen().map(([name, ids, every]) => {
    const part = document.createElement('div'), title = document.createElement('h3'), row = Object.assign(document.createElement('div'), { className: 'faces' });
    title.append(name, Object.assign(document.createElement('small'), { textContent: `${every.filter(hasHero).length} / ${every.length}` }));
    row.append(...ids.map(id => {
      const { name } = CONFIG.characters[id], own = hasHero(id), b = tile('codex-' + id, portrait(id), name, false, own, () => goCodex(id));
      b.removeAttribute('aria-pressed');
      if (!own) { b.insertAdjacentHTML('beforeend', `<i>${svg('lock')}</i>`); b.setAttribute('aria-label', `${name}, 잠김`); }
      else if (canGrow(id)) { b.classList.add('can'); b.setAttribute('aria-label', `${name}, 강화할 수 있음`); }
      return b;
    }));
    part.append(title, row);
    return part;
  }));
}

/* ---------- 자세히 ---------- */
function showCodexHero() {
  const { id } = codex, work = jobOf(id), c = heroOf(id, work), job = CONFIG.jobs[work], open = hasHero(id), tier = tierOf(id);
  $('codex-face').classList.toggle('locked', !open);
  $('codex-face').replaceChildren(portrait(id), ...(open ? [] : [chains()]));
  $('codex-name').textContent = c.name;
  $('codex-tags').textContent = `${tier ? tier.name + ', ' : ''}${job.name}, ${TYPE[c.type]}, ${ELEMENT[c.element]} 속성`;
  $('codex-text').textContent = `${c.text} ${job.text}`;
  lockText($('codex-lock'), open ? '' : '상점의 상자에서 얻을 수 있습니다');
  const h = wallet.heroes[id], looks = ['', ...(h?.looks || [])], b = $('codex-wear');
  b.hidden = looks.length < 2;
  b.textContent = wornBy(id)?.name || '기본 모습';
  b.setAttribute('aria-label', `의상 바꾸기, 지금은 ${b.textContent}`);
  b.onclick = () => { wearLook(id, looks[(looks.indexOf(h.wear) + 1) % looks.length]); showCodex(); };
  $('codex-stats').innerHTML = STATS.filter(k => k !== 'range').map(k => {
    const v = k === 'haste' ? 1 + c.haste : c[k], full = { haste: 1.5, defense: 4 }[k] || 16;
    return `<div><dt>${CARDS[k].name}</dt><dd>${CARDS[k].show(v)}</dd><i><u style="width:${Math.min(1, v / full) * 100}%"></u></i></div>`;
  }).join('');
  $('codex-tabs').replaceChildren(...Object.entries(CODEX_TABS).map(([k, name]) => {
    const b = Object.assign(document.createElement('button'), { textContent: name, className: k === 'grow' && canGrow(id) ? 'can' : '' });
    b.dataset.tab = k;
    b.setAttribute('aria-pressed', k === codex.tab);
    b.addEventListener('click', () => { codex.tab = k; showCodex(); $('codex-tabs').querySelector(`[data-tab=${k}]`).focus({ preventScroll: true }); });
    return b;
  }));
  $('codex-pane').innerHTML = { skills: codexSkills, jobs: codexJobs, grow: codexGrow }[codex.tab](id, work, c);
  for (const b of $('codex-pane').querySelectorAll('[data-skill]')) b.addEventListener('click', () => { codex.skill = b.dataset.skill; showCodex(); $('codex-pane').querySelector(`[data-skill=${codex.skill}]`).focus({ preventScroll: true }); });
  $('codex-grow')?.addEventListener('click', () => { if (growHero(id)) { sound('promote'); showCodex(); } });
}
// 스킬: 위에서 하나를 고르면 아래에 설명, 레벨마다 좋아지는 것, 5레벨 갈림길이 나온다
function codexSkills(id, work, c) {
  const job = CONFIG.jobs[work], keys = c.skills, k = keys.includes(codex.skill) ? codex.skill : codex.skill = keys[0], s = CONFIG[k];
  const stats = { ...c, range: 0 }, when = c.start.includes(k) ? '처음부터 씀'
    : c.learn.includes(k) ? c.learn.length > 1 ? `레벨 ${c.learnAt}에 ${withMark(CARDS[c.learn[0]].name)} ${CARDS[c.learn[1]].name} 중 하나를 고름` : `레벨 ${c.learnAt}에 배움` : '레벨업 카드로 배움';
  const facts = [['배우는 때', when]], wait = job.intervals?.[k] ?? s.interval, rate = job.rates?.[k] ?? s.rate;
  const level = wallet.heroes[id]?.level || 1, special = level >= GROW.specialAt && GROW.special[id]?.skills.includes(k) ? GROW.special[id] : {}; // 강화로 좋아진 만큼
  const more = (special.damage || 0) + (k === c.start[0] && level >= GROW.basicAt ? GROW.basic : 0);
  if (wait) facts.push(['쿨타임', num(wait / (1 + c.haste) * (1 - (special.faster || 0))) + '초']);
  if (rate && !NO_DAMAGE.includes(k)) facts.push(['기본 피해', num(Math.round((s.type === 'magic' ? stats.magic : stats.strength) * rate * (1 + (c.element === 'none' ? CONFIG.plainBonus : 0)) * (s.type === c.type ? 1 + c.bonus : 1) * (1 + more) * 10) / 10)]);
  const levels = CONFIG.skills[k].map((l, i) => [i + 1, l]).filter(([n, l]) => n > 1 && !l.fork), forks = CONFIG.forks[k];
  return `<div class="codex-row">${keys.map(x => `<button data-skill="${x}" aria-pressed="${x === k}">${svg(x)}<span>${CARDS[x].name}</span></button>`).join('')}</div>
    <div class="codex-box"><h3>${svg(k)}${CARDS[k].name}<small>${kind({ elementOf: x => CONFIG[x].element || c.element }, k)} 스킬</small></h3><p>${CARDS[k].text()}.</p>
    <dl class="codex-facts">${facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div>
    <ol class="codex-levels">${levels.map(([n, l]) => `<li><b>${n}레벨</b><span>${l.text}${job.peak && n === CONFIG.skills[k].length ? `, 이 스킬 피해 +${percent(job.peak)}` : ''}</span></li>`).join('')}</ol>
    ${forks ? `<h4>5레벨 갈림길: 둘 중 하나를 고릅니다${job.peak ? `. 이 스킬 피해 +${percent(job.peak)}` : ''}</h4><div class="codex-two">${forkKeys(k).map(f => `<div class="codex-box"><h3>${svg(f)}${CARDS[f].name}</h3><p>${CARDS[f].text()}.</p></div>`).join('')}</div>` : ''}`;
}
// 전직 조건을 한 줄로
function goalLine(goal, n) {
  if (goal === 'level') return `레벨 ${n}`;
  if (CARDS[goal]) return `${CARDS[goal].name} ${n}레벨`;
  const own = { sweeps: `한 번에 2마리 넘게 ${n}번 처치`, streak: `피해를 받지 않고 ${n}마리 연속 처치`, hurt: `피해 ${n} 받기`, blend: `처음 두 스킬의 레벨 합 ${n}`, drained: `처치로 체력 ${n} 회복`, spreads: `독 ${n}번 옮기기`, swaps: `탈 ${n}번 바꾸기` }[goal];
  if (CREW_LINES[goal]) return CREW_LINES[goal](n);
  return own || GOAL[goal].replace(/처치$/, `${n}마리 처치`);
}
function codexJobs(id, work, c) {
  const h = wallet.heroes[id], ready = testing || h?.level >= GROW.ultAt;
  return `<div class="codex-two tall">${c.promotions.map(j => {
    const p = CONFIG.promotions[j], u = CONFIG.ultimates[j], goals = Object.entries(p.goals).map(([k, n]) => goalLine(k, n));
    if (!p.goals.level) goals.unshift(`레벨 ${CONFIG.promotions.minLevel} 이상`);
    return `<div class="codex-box"><h3>${svg(j)}${CARDS[j].name}</h3><p class="dim">조건: ${goals.join(', ')}</p><p>${CARDS[j].text({ job: j })}.</p>
      ${u ? `<h4>궁극기</h4><h3>${u.name}<small>${TYPE[u.type]}${u.element === 'none' ? '' : ', ' + ELEMENT[u.element]}</small></h3><p>${u.text}.</p>` : ''}</div>`;
  }).join('')}</div>
  <p class="dim">한 판에 하나로만 전직합니다. 전직한 뒤 몬스터를 쓰러뜨리면 궁극기 게이지가 차고, 다 차면 E 키나 궁극기 버튼으로 씁니다.${ready ? '' : ` 궁극기는 강화 ${GROW.ultAt}레벨에 열립니다.`}</p>`;
}
function codexGrow(id) {
  const h = wallet.heroes[id], top = h?.level >= GROW.max;
  return `<div class="codex-box codex-up"><h3>강화<small>${h ? `${h.level} / ${GROW.max}` : '아직 없는 캐릭터'}</small></h3>
      ${h ? `<span class="pips">${Array.from({ length: GROW.max }, (_, i) => `<i class="${i < h.level ? 'on' : ''}"></i>`).join('')}</span>` : ''}
      ${h && !top ? `<div class="souls">${svg('soul')}<i><u style="width:${(testing ? 1 : Math.min(1, h.souls / GROW.cost)) * 100}%"></u></i><span>${testing ? '무한' : `${h.souls} / ${GROW.cost}`}</span></div><button id="codex-grow" ${!testing && h.souls < GROW.cost ? 'disabled' : ''}>강화하기</button>` : ''}
      <p class="dim">${top ? '강화를 모두 마쳤습니다.' : `영혼석 ${GROW.cost}개를 모으면 강화합니다. 영혼석은 상점의 상자와 판에서 얻습니다.`}</p></div>
    <ol class="codex-levels">${Array.from({ length: GROW.max - 1 }, (_, i) => i + 2).map(n => `<li class="${h && n <= h.level ? 'have' : ''}"><b>${n}레벨</b><span>스탯 +${percent(GROW.step * (n - 1))}, ${growText(id, n)}${h && n <= h.level ? ' ✓' : ''}</span></li>`).join('')}</ol>`;
}
function stepCodex(by) {
  const seen = heroesSeen().flatMap(g => g[1]), list = seen.includes(codex.id) ? seen : IDS;
  goCodex(list[(list.indexOf(codex.id) + by + list.length) % list.length]);
}
$('codex-before').addEventListener('click', () => stepCodex(-1));
$('codex-after').addEventListener('click', () => stepCodex(1));
$('codex-back').addEventListener('click', () => codex.id ? goCodex(null) : view('lobby'));
addEventListener('keydown', e => { if (codex.id && !$('codex').hidden && !$('title').hidden && !e.repeat && ['ArrowLeft', 'ArrowRight'].includes(e.code)) stepCodex(e.code === 'ArrowLeft' ? -1 : 1); });
