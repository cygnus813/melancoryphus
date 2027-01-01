// 다인 플레이: 두 사람이 같은 맵에서 함께 싸운다
// 방장(host)의 게임이 몬스터를 움직이고, 두 사람은 각자 자기 캐릭터와 공격을 계산한다. 손님은 준 피해를 방장에게 보내고, 몬스터의 자리를 받아 그린다
// 두 기기는 WebRTC로 바로 이어진다. 인터넷이 그것을 막으면(학교 와이파이 등) 서버의 중계(remote.relay)로 이어진다 (사이트의 party-server.js)
const PARTY = {
  places: ['forest1', ...Object.keys(CONFIG.duos)], // 숲 입구와 둘이서만 하는 맵 (duo.js)
  more: 1.6, most: 80,   // 몬스터가 나오는 수의 배율, 동시에 살아 있는 최대 수
  tough: 2,              // 엘리트와 보스의 체력
  need: 0.8,             // 레벨업에 필요한 경험치. 구슬은 둘이 반씩 받으므로 1.6 × 0.5 = 0.8이면 혼자 할 때와 같은 빠르기
  cards: 15,             // 카드를 고를 시간(초)
  revive: { reach: 62, time: 3, longer: 1, health: 0.4, safe: 1.5 }, // 곁의 거리, 걸리는 시간, 쓰러질 때마다 늘어나는 시간, 일어날 때의 체력, 맞지 않는 시간
  rate: 15,              // 1초에 보내는 횟수
  direct: 7,             // 바로 잇기를 기다리는 시간(초). 지나면 중계로 잇는다
  lost: 15,              // 이만큼(초) 소식이 없으면 나간 것으로 본다
  version: 10,            // 두 사람의 판이 다르면 잇지 않는다
};

const Party = (() => {
  const el = (tag, id, text = '') => Object.assign(document.createElement(tag), { id, textContent: text });
  const STATES = ['chase', 'windup', 'rest', 'charge', 'air', 'landed', 'aim', 'rush', 'split', 'down'];
  const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];
  let at = PARTY.places[1], remote = null, pc = null, sure = null, fast = null, role = null, code = '', tries = 0, heard = 0, mateIs = null, relay = null, met = false, failed = false, level = 'normal';

  /* ---------- 화면 ---------- */
  const page = Object.assign(el('section', 'party'), { className: 'book', hidden: true });
  page.innerHTML = `<header><button class="back">뒤로</button><h2>다인 플레이</h2><button id="party-box">달조각 교환소</button></header>
    <div class="body">
      <div id="party-login" class="only-here" hidden><span></span><button>구글로 로그인</button></div>
      <div id="party-ways">
        <div class="way"><h3>방 만들기</h3><p>코드가 나오면 친구에게 알려 주세요.</p><b id="party-code"></b><button id="party-make">방 만들기</button><button id="party-call">친구 목록에서 초대하기</button></div>
        <div class="way"><h3>들어가기</h3><p>친구가 알려 준 코드 6글자를 적으세요.</p><div class="ask"><input id="party-in" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" aria-label="방 코드" placeholder="예: ABC234"><button id="party-join">들어가기</button></div></div>
      </div>
      <div id="party-two" hidden>
        <div class="way"><h3>나</h3><p id="party-me"></p><button id="party-hero">캐릭터 바꾸기</button></div>
        <div class="way"><h3 id="party-mate"></h3><p id="party-they"></p></div>
        <div class="way"><h3>난이도</h3><div id="party-modes"></div><h3>맵</h3><div id="party-maps"></div><p id="party-rule"></p><p id="party-pay" class="dim"></p></div>
      </div>
      <p id="party-say" class="say" role="status"></p>
      <p class="dim">최고 기록과 다음 맵 열기에는 들어가지 않습니다. 코인, 보석, 영혼석은 받습니다. 두 기기를 바로 잇기 때문에 상대 기기에 인터넷 주소(IP)가 전해지고, 바로 잇지 못하면 서버가 중계합니다. 아는 친구와만 하세요.</p>
    </div>
    <footer><button id="party-go" hidden>시작</button></footer>`;
  $('kinds').after(page);
  VIEWS.push('party');
  const card = $('kind-party');
  card.classList.remove('soon'); card.removeAttribute('aria-disabled'); card.dataset.say = '친구와 둘이 전용 맵에서 함께 싸우고 달조각을 모읍니다';
  const mateBox = Object.assign(el('div', 'mate'), { hidden: true });
  mateBox.innerHTML = '<b></b><i><u></u></i><span></span>';
  const notice = Object.assign(el('div', 'together'), { hidden: true });
  $('levelup').before(mateBox, notice);
  const tell = text => { $('party-say').textContent = text; };
  const tidyCode = t => t.normalize('NFKC').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const joined = () => !!sure && sure.readyState === 'open' && !!mateIs;
  const heroLine = m => `${CONFIG.characters[m.who].name}, ${CONFIG.jobs[jobOf(m.who)].name}`;
  function draw() {
    const on = !!remote && !testing, two = joined();
    $('party-login').hidden = on || two;
    $('party-login').querySelector('span').textContent = testing ? '관리자 모드를 끄면 할 수 있습니다.' : $('login') ? '로그인하면 친구와 함께할 수 있습니다.' : '다인 플레이는 게임 사이트에서만 됩니다.';
    $('party-login').querySelector('button').hidden = testing || !$('login');
    $('party-ways').hidden = !on || two;
    $('party-two').hidden = !two;
    $('party-code').textContent = code;
    $('party-make').hidden = !!code;
    $('party-go').hidden = !two || role !== 'host';
    if (!two) return;
    $('party-me').textContent = heroLine({ who: scene.who });
    $('party-mate').textContent = mateIs.nick;
    $('party-they').textContent = heroLine(mateIs);
    const land = landOf(at);
    $('party-maps').replaceChildren(...PARTY.places.map(k => {
      const b = el('button', ''), name = document.createElement('b');
      name.textContent = landOf(k).name; b.append(landscape(scene, k), name);
      b.setAttribute('aria-pressed', k === at); b.disabled = role !== 'host';
      b.addEventListener('click', () => { at = k; send({ k: 'level?', level, place: at }); draw(); });
      return b;
    }));
    $('party-rule').textContent = land.rule || land.text;
    $('party-pay').textContent = `보스 ${land.title || CONFIG[land.boss].name}. ${typeof duoPayLine === 'function' ? duoPayLine(at, level) : ''}`;
    $('party-modes').replaceChildren(...MODES.map(m => {
      const b = el('button', '', CONFIG.modes[m].name);
      b.setAttribute('aria-pressed', m === level); b.disabled = role !== 'host';
      b.addEventListener('click', () => { level = m; send({ k: 'level?', level, place: at }); draw(); });
      return b;
    }));
  }
  const open = () => { view('party'); draw(); };
  const me = () => ({ k: 'me', version: PARTY.version, who: scene.who, job: scene.coop ? scene.job : null, wear: wornBy(scene.who), nick: nickFits(myNick()) ? myNick() : '친구' });

  /* ---------- 두 기기 잇기 ---------- */
  function send(o) { if (sure?.readyState === 'open') sure.send(JSON.stringify(o)); }
  function quick(data) { if (fast?.readyState === 'open' && fast.bufferedAmount < 60000) fast.send(data); }
  function close(say) {
    const was = pc;
    tries++;
    if (role === 'host' && code) remote?.drop(code).catch(() => {});
    const by = relay;
    pc = sure = fast = mateIs = relay = null; met = failed = false; role = null; code = '';
    was?.close(); by?.close?.();
    if (say !== undefined) tell(say);
    draw();
  }
  function wire(ch) {
    ch.binaryType = 'arraybuffer';
    if (ch.label === 'sure') {
      sure = ch;
      const hello = () => { heard = performance.now(); send(me()); };
      ch.onopen = hello; if (ch.readyState === 'open') hello();
      ch.onclose = () => { if (sure === ch) gone(); };
    } else fast = ch;
    ch.onmessage = e => { heard = performance.now(); try { typeof e.data === 'string' ? hear(JSON.parse(e.data)) : scene.coop?.on && readMobs(scene, new DataView(e.data)); } catch (err) { console.error(err); } };
  }
  function connect() {
    pc = new RTCPeerConnection({ iceServers: ICE });
    const own = pc;
    pc.ondatachannel = e => wire(e.channel);
    pc.onconnectionstatechange = () => { if (own !== pc || own.connectionState !== 'failed') return; if (sure?.readyState === 'open') gone(); else failed = true; };
  }
  // 중계: 이어지지 않을 때를 위해 처음부터 함께 열어 둔다. 상대도 열었으면 met. 어느 길을 쓸지는 방장이 정한다
  // relay: null 여는 중, false 쓸 수 없음, 아니면 { sure, fast, close } (RTCDataChannel처럼 쓴다)
  function openRelay(key, my) {
    if (!remote?.relay || !key) { relay = false; return; }
    remote.relay(key, role === 'host' ? 'h' : 'g').then(got => {
      if (my !== tries) return got.close();
      relay = got;
      got.sure.onmessage = e => { const { k } = JSON.parse(e.data); if (k === 'knock') met = true; else if (k === 'use' && role === 'guest') useRelay(); };
      got.sure.onclose = () => { if (relay === got) relay = false; }; // 규칙을 게시하지 않았으면 여기로 온다
      got.sure.send(JSON.stringify({ k: 'knock' }));
    }, () => { if (my === tries) relay = false; });
  }
  function useRelay() {
    const old = pc, by = relay;
    if (sure) sure.onclose = null;
    sure = null; mateIs = null;
    pc = { close() {} }; // 이어진 상태라는 표시
    old?.close();
    if (role === 'host') by.sure.send(JSON.stringify({ k: 'use' }));
    wire(by.fast); wire(by.sure);
  }
  // 내 주소를 모두 모은 뒤 한 번에 보낸다
  const gathered = () => new Promise(done => { const own = pc; if (own.iceGatheringState === 'complete') return done(); own.addEventListener('icegatheringstatechange', () => own.iceGatheringState === 'complete' && done()); setTimeout(done, 3000); });
  const pause = ms => new Promise(done => setTimeout(done, ms));
  const why = e => e?.code === 'permission-denied' ? '서버가 받지 않았습니다. 코드가 틀렸거나, 새 규칙을 아직 게시하지 않았습니다.' : '연결하지 못했습니다. 잠시 뒤 다시 하세요.';
  async function make() {
    if (!remote || pc) return;
    const my = ++tries;
    try {
      tell('방을 만드는 중입니다.');
      const key = [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('');
      role = 'host'; connect();
      wire(pc.createDataChannel('sure')); wire(pc.createDataChannel('fast', { ordered: false, maxRetransmits: 0 }));
      await pc.setLocalDescription(await pc.createOffer()); await gathered();
      if (my !== tries) return;
      const made = await remote.make(JSON.stringify({ sdp: pc.localDescription.sdp, relay: key }));
      if (my !== tries) return void remote?.drop(made).catch(() => {});
      code = made; draw(); tell('친구를 기다리는 중입니다. 10분 동안 열려 있습니다.');
      for (let i = 0; i < 240; i++) { // 처음 1분은 2초, 그 뒤에는 3초마다 본다
        await pause(i < 30 ? 2000 : 3000);
        if (my !== tries) return;
        const got = await remote.look(code).catch(() => null);
        if (my !== tries) return;
        if (!got?.answer) continue;
        tell('친구와 잇는 중입니다.');
        openRelay(key, my);
        await pc.setRemoteDescription({ type: 'answer', sdp: got.answer }).catch(() => { failed = true; }); // 오래 가려져 있어 못 쓰게 됐어도 중계로 잇는다
        remote.drop(code).catch(() => {});
        return waitOpen(my, 45);
      }
      close('시간이 지나 방이 닫혔습니다. 다시 만드세요.');
    } catch (e) { if (my === tries) close(why(e)); }
  }
  async function join() {
    const want = tidyCode($('party-in').value);
    if (!remote || pc && role !== 'guest' && !code) return;
    if (want.length !== 6) return tell('방 코드는 6글자입니다.');
    if (want === code) return tell('내 방의 코드입니다. 친구의 코드를 적으세요.');
    if (pc) close();
    const my = ++tries;
    try {
      tell('방을 찾는 중입니다.');
      const room = await remote.look(want);
      if (my !== tries) return;
      if (!room) return tell('없는 방입니다. 코드를 다시 확인하세요.');
      if (room.answer) return tell('이미 다른 사람이 들어간 방입니다.');
      const { sdp, relay: key } = JSON.parse(room.offer);
      role = 'guest'; connect();
      await pc.setRemoteDescription({ type: 'offer', sdp });
      await pc.setLocalDescription(await pc.createAnswer()); await gathered();
      if (my !== tries) return;
      await remote.answer(want, pc.localDescription.sdp);
      openRelay(key, my);
      tell('친구와 잇는 중입니다. 친구도 게임 화면을 켜 두어야 합니다.');
      return waitOpen(my, 90); // 방장이 코드를 보내러 다른 앱에 가 있을 수 있다
    } catch (e) { if (my === tries) close(why(e)); }
  }
  async function waitOpen(my, limit) {
    const from = performance.now(), age = () => (performance.now() - from) / 1000;
    while (age() < limit) {
      if (my !== tries || joined()) return;
      const direct = sure?.readyState === 'open';
      if (role === 'host' && !direct && relay && met && (failed || age() > PARTY.direct) && sure !== relay.sure) useRelay();
      if (relay === false && (failed || age() > 25)) break;
      await pause(250);
    }
    if (my === tries && !joined()) close(relay === false || failed && !relay ? '두 기기를 바로 잇지 못했고, 중계 서버도 쓸 수 없습니다. 와이파이나 데이터를 바꾸어 다시 해 보세요.' : '친구의 화면에서 답이 없습니다. 둘 다 게임 화면을 켜 둔 채로 다시 해 보세요.');
  }
  // 상대가 나갔거나 끊겼다
  function gone() {
    const s = scene, c = s.coop;
    close('친구와 연결이 끊어졌습니다.');
    if (!c) return;
    hideNotice(); mateBox.hidden = true;
    if (c.mate) { for (const o of c.mate.art) o.destroy(); c.mate = null; }
    if (c.role === 'host' && !s.result) { // 혼자 계속한다
      c.wait = null; c.held = false;
      s.say('친구가 나갔습니다. 혼자 계속합니다');
      if (s.down) ending(s, 'lose');
      c.solo = true;
    } else if (!s.result) { bank(s); $('levelup').hidden = true; s.choices = null; toTitle('party'); draw(); }
  }
  // 게임을 시작한다. 방장이 누르면 두 사람이 함께
  function start(o) {
    hideNotice();
    onward = null;
    Object.assign(scene, { place: o.place, mode: o.mode, rival: null, work: jobOf(scene.who) });
    scene.coop = { on: true, role, mate: null, ids: 0, mobs: new Map(), dead: new Map(), orbs: new Map(), hits: [], sent: 0, seq: 0, ack: 0, tick: 0, seen: -1, wait: null, held: false, solo: false, falls: 0 };
    scene.down = null;
    view('party'); onTitle(false); begin(true);
    if (scene.land.title) $('boss-name').textContent = scene.land.title;
    scene.player.x += role === 'host' ? -40 : 40; // 겹쳐서 시작하지 않는다
    makeMate(scene, mateIs);
    $('restart').hidden = true;
  }
  function makeMate(s, m) {
    const c = s.coop, look = CONFIG.promotions[m.job]?.look || '', img = key => s.add.image(-99, -99, key).setScale(1 / RES);
    const body = heroLook(s, m.who, look, m.wear), held = heldBy(m.who, look).weapon, tool = weaponTexture(s, held, m.wear, m.who);
    if (c.mate) { for (const o of c.mate.art) o.destroy(); }
    const old = c.mate || { x: s.player.x, y: s.player.y, tx: s.player.x, ty: s.player.y, hp: 1, maxHp: 1, aim: 0, dash: null, hurt: 0, r: PLAYER_R, bolts: [] };
    const shadow = img('shadow').setDepth(-500), one = img(body + '-stand').setOrigin(.5, 1), sword = img(tool), ward = img('ward').setVisible(false), off = img(tool).setVisible(false), two = heldBy(m.who, look).two;
    c.mate = Object.assign(old, { nick: m.nick, who: m.who, look: body, job: m.job, wear: m.wear, two, shadow, body: one, sword, off, ward, art: [shadow, one, sword, off, ward], pool: [], shots: [] });
    c.mate.see = null; c.mate.see = MateSight.make(s, c.mate); MateSight.build(c.mate, c.mate.build);
    s.children.bringToTop(one);
  }

  /* ---------- 받은 소식 ---------- */
  function hear(o) {
    const s = scene, c = s.coop;
    if (o.k === 'me') {
      if (o.version !== PARTY.version) return close('두 사람의 게임 판이 다릅니다. 둘 다 화면을 새로고침한 뒤 다시 하세요.');
      if (!IDS.includes(o.who)) return;
      const first = !mateIs;
      mateIs = { who: o.who, job: o.job, wear: o.wear, nick: nickFits(o.nick) ? o.nick : '친구' };
      if (first) { if (relay && sure !== relay.sure) { const by = relay; setTimeout(() => { if (relay === by && sure !== by.sure) { by.close(); relay = false; } }, 15000); } tell(`이어졌습니다${relay && sure === relay.sure ? '(중계)' : ''}. ${role === 'host' ? '준비되면 시작을 누르세요.' : '방장이 시작하기를 기다리는 중입니다.'}`); if (role === 'host') send({ k: 'level?', level, place: at }); }
      draw();
      if (c?.on && !c.solo) makeMate(s, mateIs);
      return;
    }
    if (o.k === 'level?') { if (MODES.includes(o.level)) level = o.level; if (PARTY.places.includes(o.place)) at = o.place; return draw(); }
    if (o.k === 'start') return role === 'guest' && PARTY.places.includes(o.place) && MODES.includes(o.mode) ? start(o) : undefined;
    if (o.k === 'busy' && role === 'host') return tell('친구가 아직 결과를 보고 있습니다. 잠시 뒤 다시 누르세요.');
    if (o.k === 'bye') return gone();
    if (!c?.on) return;
    if (o.k in NEWS) NEWS[o.k](s, c, o);
  }
  const NEWS = {
    state(s, c, o) { // 상대 캐릭터의 지금 모습
      const m = c.mate;
      if (!m || o.n <= (m.n ?? -1)) return;
      const fell = o.down && !m.down;
      Object.assign(m, { n: o.n, tx: o.x, ty: o.y, hp: o.hp, maxHp: o.maxHp, pose: o.pose, flip: o.flip, tool: o.tool, level: o.level, down: o.down, warded: o.ward, dash: o.dash, shots: o.shots, hand: o.off });
      if (Math.hypot(m.x - o.x, m.y - o.y) > 400) { m.x = o.x; m.y = o.y; }
      if (fell) { s.say(`${m.nick} 님이 쓰러졌다! 곁에서 일으키세요`); sound('hurt'); }
      if (c.role === 'guest') { s.xp = o.xp; if (Math.abs(o.time - s.time_) > .25) s.time_ = o.time; }
      if (s.down && m.down && c.role === 'host') ending(s, 'lose');
    },
    build(s, c, o) { if (c.mate) { c.mate.build = o; MateSight.build(c.mate, o); } }, // 친구의 능력치와 스킬 레벨
    kit(s, c, o) { const m = c.mate; if (!m || o.n <= (m.kitAt ?? -1)) return; m.kitAt = o.n; MateSight.read(s, m, o); }, // 친구가 만든 것 (mates.js)
    mob(s, c, o) { // 방장의 몬스터가 새로 나왔다
      c.fresh = true;
      const g = s.addEnemy(o.type, o.x, o.y, { hp: o.hp, strength: o.strength, r: o.r, speed: o.speed });
      c.fresh = false;
      Object.assign(g, { id: o.id, tx: o.x, ty: o.y, host: o.hp, late: [], base: null }, o.z ? { z: o.z } : null);
      c.mobs.set(o.id, g);
      if (BOSSES.includes(o.type)) { s.boss = g; s.bossMax = s.bosses().reduce((n, b) => n + b.maxHp, 0); sound('roar'); }
    },
    big(s, c, o) { // 큰 몬스터의 동작과 위험 표시
      for (const b of o.list) { const g = c.mobs.get(b.id); if (g) Object.assign(g, { z: b.z, t: b.t, chargeTime: b.c, mark: b.mark, line: b.line, cone: b.cone, a: b.a }); }
    },
    hit(s, c, o) { // 손님이 준 피해
      c.seq = o.n;
      for (const [id, damage, vx, vy, dx, dy, stun, iced, chillLeft, numbLeft, chill] of o.list) {
        const g = c.mobs.get(id);
        if (!g || g.hp <= 0) continue;
        const { arena } = CONFIG;
        g.x = clamp(g.x + dx, g.r, arena.width - g.r); g.y = clamp(g.y + dy, g.r, arena.height - g.r);
        if (vx || vy) { g.vx = vx; g.vy = vy; }
        Object.assign(g, { stun: Math.max(g.stun, stun), iced: Math.max(g.iced || 0, iced), numbLeft: Math.max(g.numbLeft || 0, numbLeft) });
        if (chillLeft > (g.chillLeft || 0)) { g.chillLeft = chillLeft; g.chill = Math.max(chill, .01); }
        if (damage > 0) { g.hp -= damage; g.flash = .12; if (g.hp <= .001 && !s.result) killedByMate(s, g); }
      }
    },
    slam(s, c, o) { s.slam(o.mark, o.damage); },
    cleave(s, c, o) { s.cleave(o.cone, o.damage); },
    shot(s, c, o) { c.fresh = true; s.fire({ x: o.x, y: o.y }, o.key, o.a, o.speed, o.size, o.damage); c.fresh = false; },
    danger(s, c, o) { c.fresh = true; s.danger(o.x, o.y, o.r, o.time, o.damage); c.fresh = false; },
    orb(s, c, o) { c.fresh = true; s.drop(o.x, o.y, o.key, o.what); c.fresh = false; const orb = s.orbs[s.orbs.length - 1]; orb.id = o.id; c.orbs.set(o.id, orb); },
    take(s, c, o) { const orb = c.orbs.get(o.id); if (orb) taken(s, orb, false); }, // 손님이 주웠다
    took(s, c, o) { // 방장이 정했다: mine이면 내가 주운 것
      const orb = c.orbs.get(o.id);
      if (!orb) return;
      c.orbs.delete(o.id); orb.gone = true; orb.o.destroy();
      reap(s, orb, o.mine);
    },
    coin(s, c, o) { s.purse.coins += o.n; },
    say(s, c, o) { s.say(o.text); },
    duo(s, c, o) { s.hearDuo(o); }, // 달빛 자리 (duo.js)
    boss(s) { s.clearGoblins(); s.dropWalls(); s.coop.mobs.clear(); },
    level(s, c) { c.wait = { me: false, mate: false, at: performance.now() }; s.xp = s.need(); levelUp.call(s); },
    picked(s, c) { if (c.wait) c.wait.mate = true; through(s); },
    hold(s, c, o) { c.held = o.on; o.on ? showNotice(`${c.mate?.nick || '친구'} 님이 잠시 멈췄습니다.`) : hideNotice(); },
    flare(s, c, o) {
      const { kind, x, y, more } = o, m = c.mate, ink = Array.isArray(o.ink) ? o.ink : GLOW_AT[o.ink] || GLOW.steel, skin = s.skin;
      if (!m || !PAINT[kind]) return;
      c.fresh = true; s.skin = null; // 조각은 내 의상의 것이라 뿌리지 않는다
      try { s.flare(kind, x, y, { ...more, ink, on: o.on ? m : null, ...o.to ? { to: m } : null }); } finally { s.skin = skin; c.fresh = false; }
    },
    end(s, c, o) { if (!s.result) { s.down = null; finish.call(s, o.result); } },
  };
  const GLOW_AT = Object.values(GLOW);
  const showNotice = text => { notice.textContent = text; notice.hidden = false; }, hideNotice = () => { notice.hidden = true; };

  /* ---------- 규칙: Arena의 동작을 함께할 때만 바꾼다 ---------- */
  const A = Arena.prototype, base = {};
  const on = s => s.coop?.on && !s.coop.solo, host = s => on(s) && s.coop.role === 'host', guest = s => on(s) && s.coop.role === 'guest';
  const patch = (name, make) => { const old = base[name] = A[name]; A[name] = make(old); };
  const finish = A.finish, levelUp = A.checkLevel;
  const alive = m => m && !m.down && m.hp > 0;
  // 둘이서만 하는 맵의 규칙 (duo.js)
  patch('readyRealm', old => function () { old.call(this); this.readyDuo(); });
  patch('tendRealm', old => function (dt) { old.call(this, dt); this.tendDuo(dt); });
  patch('drawRealm', old => function () { old.call(this); this.drawDuo(); });
  A.tellMate = function (o) { if (host(this)) send(o); };
  A.duoKill = function (g) { killedByMate(this, g); };

  patch('need', old => function () { return Math.round(old.call(this) * (this.coop?.on ? PARTY.need : 1)); });
  patch('perMinute', old => function () { return old.call(this) * (host(this) ? PARTY.more : 1); });
  patch('spawn', old => function (dt) {
    if (guest(this)) return;
    if (!host(this)) return old.call(this, dt);
    if (this.boss) return;
    this.spawnIn -= dt;
    while (this.spawnIn <= 0) { this.spawnIn += 60 / this.perMinute() * rand(.4, 1.6); if (this.goblins.length < PARTY.most) this.addGoblin(); }
  });
  // 절반은 친구의 화면 밖에서 나온다
  patch('spawnPoint', old => function () {
    const m = host(this) && this.coop.mate;
    if (!m || Math.random() < .5) return old.call(this);
    const { arena, view } = CONFIG, keep = this.center;
    this.center = { x: clamp(m.x, view.width / 2 - WALL, arena.width + WALL - view.width / 2), y: clamp(m.y, view.height / 2 - WALL, arena.height + WALL - view.height / 2) };
    try { return old.call(this); } finally { this.center = keep; }
  });
  patch('addGoblin', old => function () { if (!guest(this)) return old.call(this); });
  patch('addElite', old => function (type, x, y, health) { return old.call(this, type, x, y, health * (host(this) ? PARTY.tough : 1)); });
  patch('addEnemy', old => function (type, x, y, stats) {
    const c = this.coop;
    if (guest(this) && !c.fresh) return { }; // 몬스터는 방장만 만든다
    const g = old.call(this, type, x, y, stats);
    if (host(this)) {
      g.id = c.ids = (c.ids + 1) % 65536;
      c.mobs.set(g.id, g);
      send({ k: 'mob', id: g.id, type, x: Math.round(x), y: Math.round(y), hp: g.hp, strength: g.strength, r: g.r, speed: g.speed, z: BOSSES.includes(type) ? 620 : 0 });
    }
    return g;
  });
  patch('schedule', old => function () {
    if (guest(this)) return;
    const was = this.notice;
    old.call(this);
    if (host(this) && this.notice !== was && this.notice) send({ k: 'say', text: this.notice.text });
  });
  patch('bossTime', old => function () { if (host(this)) send({ k: 'boss' }); this.coop?.mobs.clear(); old.call(this); });

  // 몬스터는 살아 있는 두 사람 중 가까운 쪽을 쫓는다
  patch('preyOf', old => function (g) {
    const m = host(this) && this.coop.mate, p = this.player;
    if (!alive(m)) return old.call(this, g);
    if (this.down) return m;
    if (Math.hypot(m.x - g.x, m.y - g.y) >= Math.hypot(p.x - g.x, p.y - g.y)) return old.call(this, g);
    return m;
  });
  // 친구를 노리는 동안에는 몬스터의 동작이 친구를 캐릭터로 본다
  for (const [k, act] of Object.entries(ACT)) if (act) ACT[k] = function (g, dt) {
    if (!host(this)) return act.call(this, g, dt);
    const real = this.player, was = this.notice;
    if (g.prey === this.coop.mate && g.prey) this.player = g.prey;
    try { act.call(this, g, dt); } finally { this.player = real; }
    if (this.notice !== was) send({ k: 'say', text: this.notice.text });
  };
  const asReal = (s, run) => { const keep = s.player; if (s.hero) s.player = s.hero; try { return run(); } finally { s.player = keep; } };
  patch('slam', old => function (mark, damage) { if (host(this) && !this.coop.quiet) send({ k: 'slam', mark: { x: mark.x, y: mark.y, r: mark.r }, damage }); asReal(this, () => old.call(this, mark, damage)); });
  patch('cleave', old => function (cone, damage) { if (host(this)) send({ k: 'cleave', cone, damage }); asReal(this, () => old.call(this, cone, damage)); });
  patch('fire', old => function (g, key, a, speed, size, damage) { if (guest(this) && !this.coop.fresh) return; if (host(this)) send({ k: 'shot', x: g.x, y: g.y, key, a, speed, size, damage }); old.call(this, g, key, a, speed, size, damage); });
  patch('danger', old => function (x, y, r, time, damage) { if (guest(this) && !this.coop.fresh) return; if (host(this)) send({ k: 'danger', x, y, r, time, damage }); old.call(this, x, y, r, time, damage); });
  patch('moveShots', old => function (dt) { if (!on(this)) return old.call(this, dt); this.coop.quiet = true; try { old.call(this, dt); } finally { this.coop.quiet = false; } }); // 바닥의 원은 두 화면에서 따로 터진다

  patch('moveGoblins', old => function (dt) {
    if (guest(this)) return followMobs(this, dt);
    old.call(this, dt);
    const m = host(this) && this.coop.mate;
    if (!alive(m)) return;
    for (const g of this.goblins) { // 친구와 겹치지 않게 한다. 맞았는지는 친구의 화면이 정한다
      const dx = g.x - m.x, dy = g.y - m.y, d = Math.hypot(dx, dy) || .01, touch = PLAYER_R + g.r - 3;
      if (d < touch && !g.z && !g.big) { g.x = m.x + dx / d * touch; g.y = m.y + dy / d * touch; }
    }
  });

  /* ---------- 손님: 방장의 몬스터를 따라 그리고, 내가 준 것을 모아 보낸다 ---------- */
  const TIMES = ['stun', 'iced', 'chillLeft', 'numbLeft'];
  const mark = g => { g.base = { hp: g.hp, x: g.x, y: g.y, vx: g.vx, vy: g.vy, ...Object.fromEntries(TIMES.map(k => [k, g[k] || 0])) }; };
  function gather(s, gone = null) {
    const c = s.coop;
    for (const g of gone ? [gone] : s.goblins) {
      const b = g.base;
      if (!b || g.id === undefined) { mark(g); continue; }
      const damage = b.hp - g.hp, push = g.vx !== b.vx || g.vy !== b.vy, dx = g.x - b.x, dy = g.y - b.y, more = TIMES.map(k => (g[k] || 0) > b[k] + .001 ? +(g[k]).toFixed(2) : 0);
      if (damage > 0 || push || Math.abs(dx) + Math.abs(dy) > .01 || more.some(Boolean)) {
        let h = c.hits.find(q => q[0] === g.id);
        if (!h) c.hits.push(h = [g.id, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
        h[1] += damage; if (push) { h[2] = Math.round(g.vx); h[3] = Math.round(g.vy); }
        h[4] += dx; h[5] += dy; more.forEach((v, i) => { h[6 + i] = Math.max(h[6 + i], v); }); h[10] = g.chill || 0;
        if (damage > 0) g.late.push([c.sent + 1, damage]);
      }
      mark(g);
    }
  }
  function followMobs(s, dt) {
    gather(s);
    const p = s.player, m = s.coop.mate, { arena } = CONFIG, ease = 1 - Math.exp(-13 * dt);
    for (const g of s.goblins) {
      g.prey = s.down && m || m && alive(m) && Math.hypot(m.x - g.x, m.y - g.y) < Math.hypot(p.x - g.x, p.y - g.y) ? m : p;
      for (const k of ['flash', ...TIMES]) g[k] = Math.max(0, (g[k] || 0) - dt);
      if (g.state !== 'chase') g.t -= dt;
      const x = g.x, y = g.y;
      g.x += (g.tx - g.x) * ease + g.vx * dt; g.y += (g.ty - g.y) * ease + g.vy * dt;
      const slow = Math.exp(-9 * dt); g.vx *= slow; g.vy *= slow;
      if (Math.hypot(g.x - x, g.y - y) > 12 * dt) g.walk += dt * (g.big ? 8 : 14);
      const dx = g.x - p.x, dy = g.y - p.y, d = Math.hypot(dx, dy) || .01, touch = PLAYER_R + g.r - 3;
      if (d < touch + 5 && !g.z && !s.down && !(s.immune && g.big)) {
        if (g.big && g.state !== 'rush' && d < touch) { p.x = clamp(g.x - dx / d * touch, PLAYER_R, arena.width - PLAYER_R); p.y = clamp(g.y - dy / d * touch, PLAYER_R, arena.height - PLAYER_R); }
        if (!p.hurt && !s.immune && !s.result && !(g.iced && !g.big) && !(g.swept > s.time_)) s.bitten(g, () => s.playerHit((g.state === 'rush' ? CONFIG[g.type].rush.damage : g.strength) * s.sapped(g)));
      }
      s.bumpMinions(g);
      mark(g);
    }
  }
  // 몬스터 하나에 10바이트: 번호, 자리, 체력, 동작, 상태
  function writeMobs(s) {
    const c = s.coop, list = s.goblins.slice(0, 400), v = new DataView(new ArrayBuffer(8 + list.length * 10));
    v.setUint32(0, ++c.tick); v.setUint32(4, c.seq);
    list.forEach((g, i) => {
      const o = 8 + i * 10;
      v.setUint16(o, g.id); v.setUint16(o + 2, clamp(g.x, 0, 4000) * 16); v.setUint16(o + 4, clamp(g.y, 0, 4000) * 16);
      v.setUint16(o + 6, Math.ceil(clamp(g.hp / g.maxHp, 0, 1) * 65535)); v.setUint8(o + 8, Math.max(0, STATES.indexOf(g.state)));
      v.setUint8(o + 9, (g.flash ? 1 : 0) | (g.stun ? 2 : 0) | (g.iced ? 4 : 0) | (g.numbLeft ? 8 : 0) | (g.chillLeft ? 16 : 0) | (g.burn ? 32 : 0));
    });
    quick(v.buffer);
    const bigs = s.goblins.filter(g => g.big || g.z || g.mark || g.line || g.cone || g.state === 'aim');
    if (bigs.length || c.hadBig) quick(JSON.stringify({ k: 'big', list: bigs.map(g => ({ id: g.id, z: Math.round(g.z), t: +g.t.toFixed(3), c: g.chargeTime, mark: g.mark, line: g.line, cone: g.cone, a: g.a })) }));
    c.hadBig = bigs.length;
  }
  function readMobs(s, v) {
    const c = s.coop, tick = v.getUint32(0), ack = v.getUint32(4), here = new Set();
    if (c.role !== 'guest' || tick <= c.seen || s.result) return;
    c.seen = tick;
    gather(s); // 아직 보내지 않은 피해를 먼저 챙긴다
    for (let o = 8; o + 10 <= v.byteLength; o += 10) {
      const id = v.getUint16(o), g = c.mobs.get(id);
      here.add(id);
      if (!g || g.away) continue;
      g.tx = v.getUint16(o + 2) / 16; g.ty = v.getUint16(o + 4) / 16; g.host = v.getUint16(o + 6) / 65535 * g.maxHp;
      g.state = STATES[v.getUint8(o + 8)]; if (g.state === 'chase') g.mark = g.line = g.cone = null;
      const f = v.getUint8(o + 9);
      if (f & 1 && !g.flash) g.flash = .08;
      [['stun', 2], ['iced', 4], ['numbLeft', 8], ['chillLeft', 16]].forEach(([k, bit]) => { if (f & bit) g[k] = Math.max(g[k] || 0, .12); });
      g.late = g.late.filter(([n]) => n > ack);
      g.hp = Math.max(.01, g.host - g.late.reduce((sum, [, d]) => sum + d, 0)); // 방장이 아직 모르는 내 피해를 뺀다
      mark(g);
    }
    for (const [id, g] of c.mobs) {
      if (g.away) { if (!here.has(id)) c.mobs.delete(id); else if (performance.now() - g.away > 1200) back(s, g); continue; } // 내 화면에서는 쓰러졌다
      if (here.has(id)) { g.met = true; continue; }
      if (!g.met && tick < (g.wait ??= tick + 5)) continue; // 막 나온 몬스터의 소식이 자리보다 먼저 왔다
      c.mobs.delete(id);
      const at = s.goblins.indexOf(g);
      if (at < 0) continue;
      s.goblins.splice(at, 1);
      g.shadow.destroy(); s.burst(g.x, g.y - 10, BLOOD[g.type] || 0x9fd44e, 8); s.fallen(g);
      if (g === s.boss) s.boss = s.bosses()[0] || s.boss;
    }
  }
  // 쓰러뜨린 줄 알았지만 방장의 게임에서는 살아 있다: 다시 보여 준다
  function back(s, g) {
    g.away = 0; g.late = []; g.hp = g.host;
    g.shadow = s.add.image(g.x, g.y, 'shadow').setDepth(-500);
    g.body = s.add.image(g.x, g.y, g.type + '-stand').setScale(1 / RES).setOrigin(.5, 1);
    s.goblins.push(g); mark(g);
  }

  /* ---------- 쓰러뜨리기, 줍기, 레벨 ---------- */
  patch('kill', old => function (g) {
    if (!guest(this)) { const r = old.call(this, g); if (this.coop?.on && !this.goblins.includes(g)) this.coop.mobs.delete(g.id); return r; }
    if (BOSSES.includes(g.type) || this.canRise(g)) return; // 보스가 쓰러졌는지는 방장이 정한다
    gather(this, g);
    g.away = performance.now();
    const c = this.coop; c.mine = true;
    try { old.call(this, g); } finally { c.mine = false; }
  });
  // 친구가 쓰러뜨린 것은 내 처치 수, 게이지, 회복에 들어가지 않는다
  const OWN_COUNT = ['kills', 'streak', 'gauge', 'drained', 'brink', 'casts', 'sip', 'veil', 'healed', 'spreads', 'lastBlow'];
  function killedByMate(s, g) {
    const keep = Object.fromEntries(OWN_COUNT.map(k => [k, s[k]])), dash = s.player.dash?.won;
    s.coop.ally = true;
    try { s.kill(g); } finally { s.coop.ally = false; Object.assign(s, keep); if (s.player.dash) s.player.dash.won = dash; }
  }
  for (const k of ['mend', 'fill', 'onKill', 'reviving', 'spreadFrom']) patch(k, old => function (...a) { return this.coop?.ally ? 0 : old.apply(this, a); });
  patch('drop', old => function (x, y, key, what) {
    const c = this.coop;
    if (guest(this) && !c.fresh) return;
    old.call(this, x, y, key, what);
    if (!host(this)) return;
    const orb = this.orbs[this.orbs.length - 1];
    orb.id = ++c.drops || (c.drops = 1);
    c.orbs.set(orb.id, orb);
    send({ k: 'orb', id: orb.id, x: Math.round(x), y: Math.round(y), key, what });
  });
  patch('reward', old => function (g, rank) {
    if (guest(this)) return;
    if (host(this)) send({ k: 'coin', n: CONFIG.rewards[rank].coins });
    old.call(this, g, rank);
  });
  patch('collect', old => function (dt) {
    if (!on(this)) return old.call(this, dt);
    const p = this.player, c = this.coop;
    for (const o of [...this.orbs]) {
      const dx = p.x - o.x, dy = p.y - o.y, d = Math.hypot(dx, dy) || 1;
      if (d < CONFIG.level.pickup && !this.down) o.pull = true;
      if (o.pull && !this.down && !o.asked) {
        o.v = Math.min(620, o.v + 1400 * dt);
        if (d < PLAYER_R + o.v * dt) {
          if (host(this)) taken(this, o, true); else { o.asked = true; o.o.setVisible(false); send({ k: 'take', id: o.id }); }
          continue;
        }
        o.x += dx / d * o.v * dt; o.y += dy / d * o.v * dt;
      }
      o.o.setPosition(o.x, o.y + Math.sin(this.time_ * 5 + o.phase) * 2);
    }
    this.orbs = this.orbs.filter(o => !o.gone);
  });
  // 방장: 누가 주웠는지 정한다
  function taken(s, o, mine) {
    s.coop.orbs.delete(o.id); o.gone = true; o.o.destroy();
    send({ k: 'took', id: o.id, mine: !mine });
    reap(s, o, mine);
  }
  // 구슬은 누가 주워도 둘이 반씩, 보석은 둘 다, 물약은 주운 사람만
  function reap(s, o, mine) {
    if (o.heal) {
      if (!mine || s.down) return;
      const p = s.player, n = Math.min(p.maxHp - p.hp, Math.round(p.maxHp * o.heal));
      p.hp += n; sound('potion'); s.number(p.x, p.y - 50, `+${n}`, '#7dea8c');
    } else if (o.gems) { if (!o.paid) s.purse.gems += o.gems; o.paid = true; if (mine) sound('gem'); }
    else { if (s.coop.role === 'host') s.xp += o.value / 2; if (mine) sound('shard'); }
  }
  // 레벨은 방장이 올리고, 두 사람이 모두 고를 때까지 함께 멈춘다
  patch('checkLevel', old => function () {
    if (!on(this)) return old.call(this);
    if (guest(this) || this.xp < this.need()) return;
    this.coop.wait = { me: false, mate: false, at: performance.now() };
    send({ k: 'level' });
    old.call(this);
  });
  function through(s) { const w = s.coop?.wait; if (w?.me && w.mate) { s.coop.wait = null; hideNotice(); } }
  function waiting(s) {
    const c = s.coop, w = c.wait, left = Math.max(0, Math.ceil(PARTY.cards - (performance.now() - w.at) / 1000));
    if (s.choices) {
      if (left) return;
      while (s.choices) { $('levelup').hidden = true; s.pick(s.choices[0]); } // 시간이 다 되면 첫 카드
      hush(false);
    }
    if (!w.me) { w.me = true; send({ k: 'picked' }); }
    through(s);
    if (c.wait) showNotice(`${c.mate?.nick || '친구'} 님이 카드를 고르는 중입니다. ${left}`);
  }

  /* ---------- 쓰러지고 일어나기 ---------- */
  patch('playerHit', old => function (power) { if (!this.down) old.call(this, power); });
  patch('finish', old => function (result) {
    if (!on(this) || this.result) return old.call(this, result);
    if (result === 'win') { if (this.coop.role === 'guest') return; return ending(this, 'win'); }
    if (this.coop.mate?.down) return ending(this, 'lose');
    const p = this.player, { revive } = PARTY;
    this.down = { got: 0, need: revive.time + revive.longer * this.coop.falls++ };
    p.hp = 0; p.dash = p.yank = null; p.fall = 1;
    this.swing = this.spin = this.jab = null; this.gyre = null; this.jabsLeft = 0;
    this.dropUlt(); this.shake = 9; sound('lose');
    this.say('쓰러졌습니다. 친구가 곁에 오면 일어납니다');
    state(this); // 바로 알린다
  });
  function ending(s, result) { if (s.result) return; send({ k: 'end', result }); s.down = null; if (result === 'lose') s.player.hp = 0; finish.call(s, result); }
  function rising(s, dt) {
    const p = s.player, d = s.down, m = s.coop.mate, { reach, health, safe } = PARTY.revive;
    const near = alive(m) && Math.hypot(m.x - p.x, m.y - p.y) < reach;
    d.got = clamp(d.got + (near ? dt : -dt * .5), 0, d.need);
    if (d.got < d.need) return;
    s.down = null; p.fall = 0; p.hp = Math.round(p.maxHp * health); p.hurt = safe;
    sound('promote'); s.flare('pillar', p.x, p.y, { on: p, r: 34, ink: GLOW.holy }); s.flare('wave', p.x, p.y, { r: 110, ink: GLOW.holy });
  }
  patch('useActive', old => function () { if (!this.down) old.call(this); });
  patch('useUlt', old => function () { if (!this.down) return old.call(this); });
  patch('dress', old => function () { old.call(this); if (this.coop?.on) send({ ...me(), job: this.job }); });
  // 친구에게도 보이는 스킬 효과. 맞은 순간의 작은 빛은 보내지 않는다
  patch('flare', old => function (kind, x, y, more = {}) {
    old.call(this, kind, x, y, more);
    if (!on(this) || this.coop.fresh || kind === 'hit' || !this.running) return;
    const { on: tied, ink, ...rest } = more, mine = rest.to === this.player;
    if (mine) delete rest.to;
    try { quick(JSON.stringify({ k: 'flare', kind, x: Math.round(x), y: Math.round(y), on: tied === this.player, to: mine, ink: GLOW_AT.includes(ink) ? GLOW_AT.indexOf(ink) : ink, more: rest })); } catch {}
  });

  /* ---------- 매 순간 ---------- */
  function state(s) {
    const p = s.player, w = p.sword, c = s.coop, r = v => Math.round(v * 10) / 10;
    quick(JSON.stringify({ k: 'state', n: c.out = (c.out || 0) + 1, time: r(s.time_ * 10) / 10, x: r(p.x), y: r(p.y), hp: Math.ceil(p.hp), maxHp: p.maxHp, pose: poseOf(s), flip: p.body.flipX, dash: !!p.dash, ward: s.ward > 0 || s.aegis > 0, level: s.level, xp: r(s.xp), down: s.down && { got: r(s.down.got), need: s.down.need },
      tool: [r(w.x - p.x), r(w.y - p.y), +w.rotation.toFixed(2), +w.scaleX.toFixed(2), w.flipX, +w.originX.toFixed(3), +w.originY.toFixed(3), w.visible], off: p.off.visible && [r(p.off.x - p.x), r(p.off.y - p.y), p.off.flipX, p.off.flipY, +p.off.originX.toFixed(3), +p.off.originY.toFixed(3)],
      shots: s.bolts.slice(0, 40).map(b => [b.o.texture.key.split('@')[0], Math.round(b.o.x), Math.round(b.o.y), +b.o.rotation.toFixed(2), +b.o.scaleX.toFixed(2)]) }));
    quick(JSON.stringify({ k: 'kit', n: c.out, ...packKit(s) }));
    const build = JSON.stringify(packBuild(s));
    if (build !== c.build) { c.build = build; send({ k: 'build', ...packBuild(s) }); }
  }
  function drawMate(s, dt) {
    const m = s.coop.mate, ease = 1 - Math.exp(-15 * dt);
    if (!m) return;
    m.x += (m.tx - m.x) * ease; m.y += (m.ty - m.y) * ease;
    m.shadow.setPosition(m.x, m.y + 16);
    const key = `${m.look}-${m.pose || 'stand'}`;
    if (s.textures.exists(key)) m.body.setTexture(key);
    m.body.setAlpha(1).setPosition(m.x, m.y + 18).setFlipX(!!m.flip).setAngle(m.down ? -90 : 0).setDepth(m.y);
    if (m.down) m.body.setTint(0x9aa0b4); else m.body.clearTint();
    const [x, y, a, size, flip, ox, oy, seen] = m.tool || [0, 0, 0, 0, false, .5, .5, false];
    m.sword.setVisible(seen && !m.down).setPosition(m.x + x, m.y + y).setRotation(a).setScale(size).setFlipX(flip).setOrigin(ox, oy).setDepth(m.y + 1);
    m.off.setVisible(!!m.hand && !m.down);
    if (m.hand) { const [hx, hy, fx, fy, hox, hoy] = m.hand; m.off.setPosition(m.x + hx, m.y + hy).setFlip(fx, fy).setOrigin(hox, hoy).setDepth(m.y + 1); }
    m.ward.setVisible(!!m.warded && !m.down).setPosition(m.x, m.y - 12).setDepth(m.y + 2);
    // 친구가 쏜 것
    const list = (m.shots || []).filter(b => s.textures.exists(b[0])).map(b => [m.see.shotSkin(b[0]), ...b.slice(1)]);
    m.pool ||= [];
    while (m.pool.length < list.length) { const o = s.add.image(0, 0, 'bit'); m.pool.push(o); m.art.push(o); }
    m.pool.forEach((o, i) => { const b = list[i]; o.setVisible(!!b); if (b) o.setTexture(b[0]).setPosition(o.was === b[0] ? o.x + (b[1] - o.x) * ease : b[1], o.was === b[0] ? o.y + (b[2] - o.y) * ease : b[2]).setRotation(b[3]).setScale(b[4]).setDepth(3400).setAlpha(.75); o.was = b?.[0]; });
    MateSight.draw(s, m, dt); // 친구가 만든 것
    for (const [q, d] of [[m, m.down], [s.player, s.down]]) if (d) { // 일으키는 원
      const { reach } = PARTY.revive;
      s.ground.fillStyle(0xf2c230, .1).fillCircle(q.x, q.y, reach).lineStyle(DOT * 1.4, 0xf2c230, .6).strokeCircle(q.x, q.y, reach).fillStyle(0xffe88a, .3).fillCircle(q.x, q.y, reach * d.got / d.need);
    }
    if (m.down || Math.hypot(m.x - s.center.x, m.y - s.center.y) > 250) s.pointTo(m);
    // 머리 위 체력
    if (!m.down) s.arc.fillStyle(0x150f1a, .9).fillRect(m.x - 22, m.y - 52, 44, 7).fillStyle(0x5fbf62, 1).fillRect(m.x - 20, m.y - 50, 40 * clamp(m.hp / m.maxHp, 0, 1), 3);
    mateBox.hidden = !s.running;
    mateBox.classList.toggle('down', !!m.down);
    const [name, bar, line] = mateBox.children;
    put(name, `${m.nick} · ${CONFIG.characters[m.who].name}`); fit(bar.firstChild, 'X', clamp(m.hp / m.maxHp, 0, 1));
    put(line, m.down ? (m.down.got > 0 ? `일으키는 중 ${Math.ceil(m.down.need - m.down.got)}초` : '쓰러짐! 곁에 서세요') : s.down ? (s.down.got > 0 ? '나를 일으키는 중' : '내 곁으로 와야 합니다') : `레벨 ${m.level || 1}`);
  }
  patch('effects', old => function (dt) { old.call(this, dt); if (on(this)) drawMate(this, dt); });
  patch('tick', old => function (ms) {
    const c = this.coop;
    if (!c?.on || c.solo) return old.call(this, ms);
    if (this.running && !this.result) {
      if (c.wait) { waiting(this); if (c.wait) return; }
      if (c.held) return;
    }
    old.call(this, ms);
  });
  patch('step', old => function (dt, dir) {
    const c = this.coop;
    this.hero = this.player;
    if (!on(this)) return old.call(this, dt, dir);
    if (this.down) { // 쓰러진 동안에는 세상만 움직인다
      this.time_ += dt;
      this.player.hurt = 0;
      rising(this, dt);
      this.spawn(dt); this.moveGoblins(dt); this.burning(dt); this.moveBolts(dt); this.moveShots(dt); this.collect(dt); this.schedule(); this.tendDuo(dt);
      this.effects(dt); this.follow();
      if (!this.result && !this.down) this.player.fall = 0;
      if (!this.result) this.checkLevel();
      hud(this);
    } else old.call(this, dt, dir);
    if (this.result) return;
    if (guest(this)) gather(this);
    c.next = (c.next || 0) - dt;
    if (c.next > 0) return;
    c.next = Math.max(0, c.next + 1 / PARTY.rate);
    state(this);
    if (host(this)) writeMobs(this);
    else if (c.hits.length) { c.sent++; send({ k: 'hit', n: c.sent, list: c.hits.map(h => h.map(v => Math.round(v * 100) / 100)) }); c.hits = []; }
  });

  /* ---------- 멈추기, 끝내기 ---------- */
  const wrap = (old, make) => make(old);
  setRunning = wrap(setRunning, old => on_ => {
    old(on_);
    const c = scene?.coop;
    if (!c?.on || c.solo || scene.result) return;
    if (scene.running !== on_) return;
    send({ k: 'hold', on: !on_ });
    $('restart').hidden = true;
  });
  settleRun = wrap(settleRun, old => s => {
    if (!s.coop?.on) return old(s);
    for (const o of s.orbs) if (s.result === 'win' && o.gems && !o.paid) { s.purse.gems += o.gems; o.paid = true; }
    bank(s); s.soul = paySouls(s);
    if (typeof payDuo === 'function') payDuo(s);
  });
  showResult = wrap(showResult, old => s => {
    old(s);
    if (!s.coop?.on) return;
    mateBox.hidden = true; onward = null;
    $('start').textContent = joined() ? '함께 다시 하기' : '다인 플레이로';
    $('restart').hidden = $('to-pick').hidden = true;
    if (s.result === 'win') $('menu-text').textContent = `${withObject(s.land.title || CONFIG[s.land.boss].name)} 함께 쓰러뜨렸습니다.`;
    else if (s.boss && s.land.title) $('menu-text').textContent = `${s.land.title}의 체력이 ${Math.max(1, Math.ceil(s.bossRest() * 100))}% 남았습니다.`;
    $('event-got').hidden = !s.duoGot; $('event-got').textContent = s.duoGot || '';
  });
  const leave = () => { const s = scene; if (s.place in CONFIG.duos) s.place = place; // 혼자 하는 맵으로 되돌린다
    s.coop = null; s.down = null; hideNotice(); mateBox.hidden = true; };
  begin = wrap(begin, old => fresh => {
    if (fresh && scene?.coop?.on && scene.result) { dropMate(); leave(); toTitle('party'); return draw(); }
    old(fresh);
  });
  const dropMate = () => { const m = scene.coop?.mate; if (m) for (const o of m.art) o.destroy(); };
  toTitle = wrap(toTitle, old => where => {
    if (scene.coop?.on) { const playing = !scene.result && !scene.coop.solo; dropMate(); leave(); if (playing && pc) { send({ k: 'bye' }); setTimeout(() => close(''), 200); } if (!where) where = 'party'; }
    old(where); if (where === 'party') draw();
  });

  /* ---------- 누르기 ---------- */
  card.addEventListener('click', open);
  page.querySelector('.back').addEventListener('click', () => { if (pc) { send({ k: 'bye' }); const own = pc; setTimeout(() => own === pc && close(''), 200); } view('kinds'); });
  $('party-login').querySelector('button').addEventListener('click', () => $('login').click());
  $('party-make').addEventListener('click', make);
  $('party-join').addEventListener('click', join);
  $('party-call').addEventListener('click', () => Friends.open());
  if (typeof openDuoBox === 'function') { openDuoFrom = open; $('party-box').addEventListener('click', openDuoBox); }
  $('party-in').addEventListener('keydown', e => { if (e.code === 'Escape') return; e.stopPropagation(); if (e.code === 'Enter' && !e.isComposing) join(); });
  $('party-hero').addEventListener('click', () => openHeroes('party'));
  // 캐릭터를 고르고 돌아온다
  $('go').addEventListener('click', e => { if (picking !== 'party') return; e.stopImmediatePropagation(); send(me()); open(); }, true);
  $('pick-back').addEventListener('click', e => { if (picking !== 'party') return; e.stopImmediatePropagation(); send(me()); open(); }, true);
  $('party-go').addEventListener('click', () => {
    if (!joined() || role !== 'host') return;
    const o = { k: 'start', place: at, mode: level };
    send(o); start(o);
  });
  // 소식이 끊기면 나간 것으로 본다. 화면이 가려져도 살아 있다고 알린다
  setInterval(() => { if (sure?.readyState !== 'open') return; send({ k: 'beat' }); if (scene.coop?.wait && document.hidden) waiting(scene); if (performance.now() - heard > PARTY.lost * 1000) gone(); }, 2000);
  addEventListener('pagehide', () => send({ k: 'bye' }));

  return {
    get on() { return joined(); }, get role() { return role; }, tell,
    // 친구 초대 (friends.js). 방이 없으면 만들고 그 코드를 돌려준다. 할 수 없으면 까닭을 돌려준다: { code } 또는 { text }
    async host() {
      if (joined()) return { text: '이미 다른 친구와 이어져 있습니다.' };
      if (!remote || pc && role !== 'host') return { text: '지금은 초대할 수 없습니다. 잠시 뒤 다시 하세요.' };
      open();
      if (!pc) make();
      const my = tries;
      while (!code && my === tries && pc) await pause(150);
      return code ? { code } : { text: '방을 만들지 못했습니다. 잠시 뒤 다시 하세요.' };
    },
    // 초대를 받아들인다
    enter(want) { open(); if (joined()) return; $('party-in').value = want; join(); },
    plug(to) { remote = to; draw(); },
    unplug() { remote = null; if (!scene?.coop?.on) close(); draw(); },
  };
})();
