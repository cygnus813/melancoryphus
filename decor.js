// 프로필 장식의 목록과 그림: 수식언(닉네임 앞에 붙는 말), 프레임, 카드 배경. 화면은 profile.js, 가격은 config.js의 decor
// 장식 하나 = { id, kind, name, cost(등급), season?, pass?, earn? }. id는 저장되므로 바꾸지 않는다
//   season: 그 시즌에만 판다 (config.js의 seasons). pass: 팔지 않고 giveDecor(id)로만 준다. earn: 조건을 채우면 그냥 쓴다 { text, done(기록) }
// 새 장식을 더하는 법: 아래 목록에 한 줄을 넣고, 프레임은 FRAME_ART, 배경은 BACK_ART에 같은 id의 그림을 더한다
const DECOR = (() => {
  const all = [], add = (kind, cost, list, more) => { for (const [id, name, extra] of list) all.push({ id, kind, name, cost, ...more, ...extra }); };
  // 수식언: 닉네임 앞에 붙여 읽는다. "밤을 걷는 ○○"
  add('title', 'plain', [['t-sleepy', '졸린'], ['t-hungry', '배고픈'], ['t-easy', '느긋한'], ['t-lost', '길 잃은'], ['t-brave', '용감한'], ['t-odd', '수상한']]);
  add('title', 'special', [['t-night', '밤을 걷는'], ['t-stars', '별을 세는'], ['t-famous', '소문난'], ['t-fearless', '겁 없는'], ['t-goblin', '고블린을 울린']]);
  add('title', 'epic', [['t-hidden', '이름을 숨긴'], ['t-moon', '달을 삼킨'], ['t-death', '죽음을 속인']]);
  add('title', 'legend', [['t-crown', '검은 왕관의'], ['t-edge', '세상 끝에서 돌아온']]);
  add('title', 'special', [['t-snowman', '눈사람을 만든']], { season: 'christmas' });
  add('title', 'epic', [['pass-title-1', '골렘을 부순']], { pass: true });
  add('title', 'legend', [['t-eve', '밤을 지새운']], { pass: true }); // 이벤트 보상 (event.js)
  add('title', 'legend', [['pass-title-2', '끝까지 버틴']], { pass: true });
  const earn = (id, name, text, done) => all.push({ id, kind: 'title', name, cost: 'plain', earn: { text, done } });
  const maps = Object.keys(CONFIG.places), hard = Object.keys(CONFIG.modes).length - 1, heroes = d => Object.keys(d.wallet.heroes).length;
  earn('e-first', '첫걸음을 뗀', '한 판 하기', d => d.record.plays >= 1);
  earn('e-win', '보스를 쓰러뜨린', '한 번 이기기', d => d.record.wins >= 1);
  earn('e-again', '다시 일어선', '30판 하기', d => d.record.plays >= 30);
  earn('e-wins', '승리에 익숙한', '10번 이기기', d => d.record.wins >= 10);
  earn('e-hard', '두려움을 모르는', '아무 맵이나 가장 높은 난이도로 깨기', d => Object.values(d.cleared).some(n => n >= hard));
  earn('e-friends', '동료를 모은', '캐릭터 6명 모으기', d => heroes(d) >= 6);
  earn('e-land', '모든 땅을 밟은', '모든 맵 깨기', d => maps.every(k => k in d.cleared));
  earn('e-hundred', '백 번 싸운', '100판 하기', d => d.record.plays >= 100);
  // 프레임
  add('frame', 'plain', [['f-wood', '나무 액자'], ['f-iron', '무쇠 테'], ['f-stone', '이끼 낀 돌']]);
  add('frame', 'special', [['f-thorn', '가시덤불'], ['f-bone', '뼈 액자'], ['f-rune', '룬 석판']]);
  add('frame', 'epic', [['f-frost', '서리 결정'], ['f-slime', '흐르는 슬라임'], ['f-crown', '금빛 왕관']]);
  add('frame', 'legend', [['f-flame', '꺼지지 않는 불꽃'], ['f-storm', '번개 고리'], ['f-raven', '까마귀의 밤']]);
  add('frame', 'special', [['f-wreath', '크리스마스 리스']], { season: 'christmas' });
  add('frame', 'legend', [['pass-frame-1', '골렘의 심장']], { pass: true });
  add('frame', 'legend', [['f-lantern', '청사초롱']], { pass: true }); // 이벤트 보상
  // 카드 배경
  add('back', 'plain', [['b-night', '고요한 밤'], ['b-dusk', '해 질 녘']]);
  add('back', 'special', [['b-rain', '비 오는 숲'], ['b-moon', '커다란 달']]);
  add('back', 'epic', [['b-aurora', '오로라'], ['b-lava', '용암 동굴']]);
  add('back', 'legend', [['b-stars', '별이 쏟아지는 밤']]);
  add('back', 'special', [['b-village', '눈 오는 마을']], { season: 'christmas' });
  add('back', 'epic', [['pass-back-1', '골렘 유적']], { pass: true });
  for (const k of maps) all.push({ id: 'map-' + k, kind: 'back', name: CONFIG.places[k].name, cost: 'plain', map: k, earn: { text: '이 맵 깨기', done: d => k in d.cleared } });
  return all;
})();
const decorOf = (kind, id) => DECOR.find(d => d.kind === kind && d.id === id);
// 저장한 프로필을 지금 형식으로 맞춘다 (game.js의 tidy가 부른다). 모르는 것은 버린다
// have: 사거나 받은 장식. title, frame, back: 쓰는 장식. face: 초상화 '캐릭터/의상' (비면 고른 캐릭터를 따라간다)
function tidyProfile(raw) {
  const p = raw || {}, have = DECOR.filter(d => !d.earn && Array.isArray(p.have) && p.have.includes(d.id)).map(d => d.id);
  const worn = kind => { const d = decorOf(kind, p[kind]); return d && (d.earn || have.includes(d.id)) ? d.id : ''; };
  return { have, title: worn('title'), frame: worn('frame'), back: worn('back'), face: faceKey(p.face) };
}
// '캐릭터/의상'이 맞는 글자인지 보고, 틀리면 빈 글자
function faceKey(key) {
  const [id, look = ''] = typeof key === 'string' ? key.split('/') : [];
  if (!CONFIG.order.includes(id)) return '';
  return `${id}/${(COSTUMES[id] || []).some(c => c.id === look) ? look : ''}`;
}

/* ---------- 그림 ---------- */
const DecorArt = (() => {
  const SIDE = 36, IN = 7, W = 128, H = 48; // 초상화 한 변, 초상화에서 테두리의 두께, 배경의 크기. 모두 픽셀(도트) 수
  const paper = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const pen = g => (x, y, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const rnd = (x, y = 0) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
  const E = SIDE - 1;
  // 테두리를 그리는 도구: ring = 바깥에서 n번째 네모 줄, four = 네 귀퉁이에 똑같이, corner = 글자 그림을 귀퉁이마다 뒤집어서
  function tools(g) {
    const dot = pen(g), four = (x, y, c) => { dot(x, y, c); dot(E - x, y, c); dot(x, E - y, c); dot(E - x, E - y, c); };
    return { dot, four,
      ring: (n, c, lit = c) => { const l = SIDE - n * 2; dot(n, n, lit, l, 1); dot(n, n, lit, 1, l); dot(n, E - n, c, l, 1); dot(E - n, n, c, 1, l); },
      corner: (rows, ink, x0 = 0, y0 = 0, top = false) => rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '.') return; if (top) { dot(x0 + x, y0 + y, ink[ch]); dot(E - x0 - x, y0 + y, ink[ch]); } else four(x0 + x, y0 + y, ink[ch]); })),
      art: (rows, ink, x0, y0) => rows.forEach((r, y) => [...r].forEach((ch, x) => ch === '.' || dot(x0 + x, y0 + y, ink[ch]))) };
  }
  // 테두리를 한 바퀴 도는 자리 k (0부터 둘레-1까지), 바깥에서 n번째 줄
  const around = (k, n) => { const l = E - n * 2, m = ((k % (l * 4)) + l * 4) % (l * 4), s = Math.floor(m / l), r = m % l; return [[n + r, n], [E - n, n + r], [E - n - r, E - n], [n, E - n - r]][s]; };
  // 프레임마다: draw(도구, 시각). live면 움직인다
  const FRAME_ART = {
    '': { draw: ({ ring }) => { ring(4, '#0e0e10'); ring(5, '#55555c', '#77777f'); ring(6, '#0e0e10'); } },
    'f-wood': { draw: ({ ring, dot, corner }) => {
      ring(3, '#3a2415', '#5a3a20'); ring(4, '#7a4f2a', '#a8723d'); ring(5, '#6a4323', '#8f5e31'); ring(6, '#2c1a0f');
      for (let i = 6; i < 30; i += 5) { dot(i, 4, '#6a4323', 2); dot(i + 2, E - 4, '#5a3a20', 2); dot(4, i, '#6a4323', 1, 2); dot(E - 4, i + 2, '#5a3a20', 1, 2); }
      corner(['nnnn', 'nyyn', 'nyyn', 'nnnn'], { n: '#3a2415', y: '#d9b25a' }, 2, 2);
    } },
    'f-iron': { draw: ({ ring, corner, four, dot }) => {
      ring(3, '#17171c', '#2c2c34'); ring(4, '#4a4a57', '#85858f'); ring(5, '#3a3a45', '#6a6a78'); ring(6, '#17171c');
      corner(['.kkkkkk', 'kwwwwwk', 'kwggggk', 'kwgkk..', 'kwgk...', 'kwgk...', 'kkk....'], { k: '#17171c', w: '#b9b9c4', g: '#6a6a78' }, 1, 1);
      four(4, 4, '#e4e4ec'); for (const i of [13, 22]) { dot(i, 4, '#d4d4dc'); dot(i, E - 4, '#b9b9c4'); dot(4, i, '#d4d4dc'); dot(E - 4, i, '#b9b9c4'); }
    } },
    'f-stone': { draw: ({ ring, dot }) => {
      ring(2, '#23262a'); ring(3, '#5c636b', '#8b939c'); ring(4, '#4f565d', '#747c85'); ring(5, '#434a50', '#5f666e'); ring(6, '#1c1f22');
      for (let i = 3; i < 33; i += 6) { dot(i, 3, '#23262a', 1, 3); dot(i + 3, E - 5, '#23262a', 1, 3); dot(3, i + 2, '#23262a', 3, 1); dot(E - 5, i + 4, '#23262a', 3, 1); }
      for (let i = 0; i < 46; i++) { const [x, y] = around(Math.floor(i * 1.7) + (i > 22 ? 50 : 0), 2 + Math.floor(rnd(i) * 3)); dot(x, y, ['#6f9a45', '#4f7a34', '#8fb85a'][i % 3]); if (i % 6 === 0) dot(x, y + 1, '#4f7a34', 1, 2); }
    } },
    'f-thorn': { draw: ({ ring, dot }) => {
      ring(6, '#120f0d');
      for (let k = 0; k < 108; k++) { const [x, y] = around(k, 4), w = Math.round(Math.sin(k * .52)); const side = Math.floor(k / 27) % 2; dot(x + (side ? w : 0), y + (side ? 0 : w), '#5a4632'); dot(x - (side ? w : 0), y - (side ? 0 : w), '#34523a'); }
      for (let k = 2; k < 108; k += 6) { const [x, y] = around(k, 4), dx = x < 6 ? -1 : x > 29 ? 1 : 0, dy = y < 6 ? -1 : y > 29 ? 1 : 0; dot(x + dx * 2, y + dy * 2, '#8a7458'); dot(x + dx * 3, y + dy * 3, '#d8c8a4'); }
      for (const [x, y] of [[3, 27], [28, 3], [6, 31], [31, 24]]) { dot(x, y - 1, '#7d63c9', 2, 4); dot(x - 1, y, '#9c84e6', 4, 2); dot(x, y, '#f0e6a8', 2, 2); }
    } },
    'f-bone': { draw: ({ ring, dot, corner, art }) => {
      ring(3, '#2a251f'); ring(4, '#c4b795', '#efe6cc'); ring(5, '#a3966f', '#d6caa8'); ring(6, '#2a251f');
      corner(['.kk.kk.', 'kwwkwwk', 'kwwwwwk', '.kwwwk.', 'kwwwwwk', 'kwwkwwk', '.kk.kk.'], { k: '#2a251f', w: '#efe6cc' }, 1, 1);
      art(['.kkkkkkk.', 'kwwwwwwwk', 'kwwwwwwwk', 'kwkkwkkwk', 'kwkkwkkwk', 'kwwwkwwwk', '.kwwwwwk.', '.kwkwkwk.', '..kkkkk..'], { k: '#2a251f', w: '#fff8e2' }, 13, 0);
    } },
    'f-rune': { live: true, draw: ({ ring, dot }, t) => {
      ring(2, '#14161f'); ring(3, '#3a4056', '#525a75'); ring(4, '#2f3447'); ring(5, '#3a4056', '#262a3a'); ring(6, '#14161f');
      const signs = ['101/010/101', '010/111/010', '110/011/110', '101/111/101'];
      for (let i = 0; i < 12; i++) { const side = Math.floor(i / 3), at = 8 + (i % 3) * 8, on = .5 + .5 * Math.sin(t * .5 - i * Math.PI / 6 * 2), c = on > .75 ? '#c8f4ff' : on > .4 ? '#6fc8f0' : '#3f7fae';
        signs[i % 4].split('/').forEach((r, y) => [...r].forEach((b, x) => { if (b === '1') { const p = [[at + x, 3 + y], [E - 5 + x, at + y], [at + x, E - 5 + y], [3 + x, at + y]][side]; dot(...p, c); } })); }
    } },
    'f-frost': { live: true, draw: ({ ring, four, dot, corner }, t) => {
      ring(4, '#5f9fd0', '#a8dcf7'); ring(5, '#8fc8ea', '#e4f7ff'); ring(6, '#2b4a6b');
      corner(['..w....', '..iw..w', 'wiii.iw', '.wiiiii', '...iiw.', '..iiwi.', '.wwi...'], { w: '#f4fcff', i: '#8fd0f5' });
      for (let k = 6; k < 30; k += 4) { const h = 1 + Math.floor(rnd(k, 1) * 3); dot(k, 4 - h, '#bfe8fb', 1, h); dot(k + 1, E - 3, '#8fd0f5', 1, 1 + Math.floor(rnd(k, 2) * 3)); dot(4 - h, k, '#bfe8fb', h, 1); dot(E - 3, k + 1, '#8fd0f5', 1 + Math.floor(rnd(k, 3) * 3), 1); }
      const [x, y] = around(Math.floor(t * 2) * 13, 4); dot(x - 1, y, '#ffffff', 3); dot(x, y - 1, '#ffffff', 1, 3);
    } },
    'f-slime': { live: true, draw: ({ ring, dot }, t) => {
      ring(3, '#2c6b2f', '#3f8f3c'); ring(4, '#4fae45', '#7ddb5f'); ring(5, '#4fae45', '#66c653'); ring(6, '#1d4a24');
      for (let i = 0; i < 9; i++) { const x = 3 + i * 3 + (i > 4 ? 2 : 0), h = 2 + Math.round((1 + Math.sin(t * .35 + i * 2.1)) * 2.2); dot(x, 4, '#66c653', 2, h); dot(x, 4 + h, '#a8f07f', 2, 1); }
      for (let i = 0; i < 6; i++) { const x = 5 + i * 5, h = Math.round((1 + Math.sin(t * .3 + i * 1.7)) * 1.2); dot(x, E - 3, '#4fae45', 3, 1 + h); }
      for (const [x, y] of [[2, 2], [30, 2]]) { dot(x, y, '#7ddb5f', 4, 4); dot(x + 1, y + 1, '#173a1c'); dot(x + 3, y + 1, '#173a1c'); dot(x, y - 1, '#a8f07f', 3); }
    } },
    'f-crown': { live: true, draw: ({ ring, corner, dot, art }, t) => {
      ring(3, '#6b4a12'); ring(4, '#d99a2b', '#ffe27a'); ring(5, '#b87a1e', '#f0b83c'); ring(6, '#4a320c');
      corner(['.nnnn', 'nyyyn', 'nywyn', 'nyyyn', '.nnnn'], { n: '#6b4a12', y: '#f7cf55', w: '#6fa8f0' }, 2, 2);
      art(['...n....n....n...', '..nyn..nyn..nyn..', '..nyyn.nyn.nyyn..', '..nyyynyyynyyyn..', '..nyyyyybyyyyyn..', '..nYYYYYYYYYYYn..', '..nnnnnnnnnnnnn..'], { n: '#6b4a12', y: '#ffe27a', Y: '#d99a2b', b: '#6fa8f0' }, 9, 0);
      const s = Math.floor(t * .8) % 26; if (s < 13) { dot(12 + s, 5, '#fffbe0'); dot(12 + s, 4, '#ffffff'); }
    } },
    'f-flame': { live: true, draw: ({ ring, dot }, t) => {
      for (let i = 0; i < 108; i++) { const [x, y] = around(i, 4), side = Math.floor(i / 27), up = side === 0 ? 3.6 : side === 2 ? 1.2 : 2.4, h = Math.max(0, Math.round(up * (.5 + .5 * Math.sin(t * 1.1 + i * 1.9) * Math.cos(t * .37 + i * .7)) + rnd(i, Math.floor(t)) * 1.4));
        const dx = side === 1 ? 1 : side === 3 ? -1 : 0, dy = side === 0 ? -1 : side === 2 ? 1 : 0;
        for (let j = h; j >= 0; j--) dot(x + dx * j, y + dy * j - (dx && j > 1 ? 1 : 0), j >= 3 ? '#a8391c' : j === 2 ? '#e8682a' : j === 1 ? '#ffab3d' : '#ffe27a'); }
      ring(5, '#e8682a', '#ffab3d'); ring(6, '#3a140c');
      for (let i = 0; i < 4; i++) { const p = (t * .06 + rnd(i, 5)) % 1; dot(3 + rnd(i, Math.floor(t * .06 + rnd(i, 5))) * 30, 4 - p * 5, '#ffd75a'); }
    } },
    'f-storm': { live: true, draw: ({ ring, dot, corner }, t) => {
      ring(4, '#2a2f5c', '#3d4688'); ring(5, '#4a56a8', '#6b7ad6'); ring(6, '#14172e');
      corner(['..yy', '.yy.', 'yyyy', '..yy', '.yy.', '.y..'], { y: '#8f9cf0' }, 1, 0);
      for (let b = 0; b < 3; b++) { const from = Math.floor(t * 3.1) + b * 36; for (let k = 0; k < 13; k++) { const [x, y] = around(from + k, 4), j = Math.round((rnd(k + from, Math.floor(t * 1.5)) - .5) * 4), up = y === 4 || y === E - 4; dot(x + (up ? 0 : j), y + (up ? j : 0), k > 9 ? '#ffffff' : k > 4 ? '#ffe96b' : '#c7a7ff'); } }
    } },
    'f-raven': { live: true, draw: ({ ring, dot, art, corner }, t) => {
      ring(3, '#0c0c12'); ring(4, '#22222e', '#33334a'); ring(5, '#5b4a86', '#8a72c4'); ring(6, '#0c0c12');
      // 양쪽으로 펼친 날개와 위에 앉은 까마귀
      const flap = Math.sin(t * .25) > .3 ? 1 : 0;
      corner(['kk.....', 'kbkk...', '.kbbkk.', 'kkbbbbk', '.kbvbbk', 'kkbbvbk', '.kkbbvk', '..kkbbk', '...kkbk', '.....kk'], { k: '#14141f', b: '#474768', v: '#8a72c4' }, 0, 3 - flap, true);
      art(['....kkkkk....', '...kbbbbbk...', '..kbebbbebk..', '..kbbbybbbk..', '...kbyyybk...', '...kbbybbk...', '....kkkkk....'], { k: '#0c0c12', b: '#26263a', e: Math.floor(t) % 22 < 2 ? '#26263a' : '#ffd75a', y: '#d9a33a' }, 11, 0);
      for (let i = 0; i < 2; i++) { const p = (t * .03 + i * .5) % 1, x = i ? 31 : 3; dot(x + Math.round(Math.sin(p * 9) * 1.5), 14 + p * 20, '#33334a', 1, 2); dot(x + 1 + Math.round(Math.sin(p * 9) * 1.5), 15 + p * 20, '#8a72c4'); }
      corner(['vv', 'v.'], { v: '#c7a7ff' }, 4, 30);
    } },
    'f-wreath': { live: true, draw: ({ ring, dot, art }, t) => {
      ring(6, '#12301c');
      for (let k = 0; k < 216; k++) { const [x, y] = around(k * 7, 3 + k % 3), c = ['#2f7a3d', '#3f9a4a', '#1f5a30', '#58b85c'][Math.floor(rnd(k, 3) * 4)]; dot(x, y, c, 1 + (k % 2), 1); if (k % 5 === 0) dot(x + (x < 6 ? -1 : x > 29 ? 1 : 0), y + (y < 6 ? -1 : y > 29 ? 1 : 0), c); }
      for (let i = 0; i < 12; i++) { const [x, y] = around(5 + i * 9, 4), on = (Math.floor(t * .5) + i) % 3 === 0, c = ['#ffd75a', '#6fc8f0', '#f4f4f8'][i % 3]; dot(x, y, on ? '#ffffff' : c, 2, 2); }
      art(['rrr...rrr', 'rRrr.rrRr', 'rRrrrrrRr', 'rrr.r.rrr', '...rrr...', '..rr.rr..', '..r...r..'], { r: '#d8384a', R: '#ff8a8f' }, 14, 0);
    } },
    'f-lantern': { live: true, draw: ({ ring, dot, art }, t) => {
      ring(3, '#2a1a12'); ring(4, '#7a4c34', '#a06a44'); ring(5, '#573424', '#7a4c34'); ring(6, '#1a100c');
      for (let i = 8; i < 30; i += 6) { dot(i, 4, '#e8b84a', 2); dot(i, E - 4, '#a87c2c', 2); dot(4, i, '#e8b84a', 1, 2); dot(E - 4, i, '#a87c2c', 1, 2); }
      const glow = i => Math.sin(t * .35 + i * 2) > -.3 ? '#fff3b0' : '#ffd278';
      [[0, 1], [28, 1], [0, 21], [28, 21]].forEach(([x, y], i) => art(['...k...', '..yyy..', '.rrrrr.', 'rrrlrrr', 'rrlllrr', 'bbbllbb', '.bbbbb.', '..yyy..', '...y...', '...y...'], { k: '#2a1a12', y: '#e8b84a', r: '#e4525a', b: '#3f6cb8', l: glow(i) }, x, y));
    } },
    'pass-frame-1': { live: true, draw: ({ ring, dot, corner, art }, t) => {
      ring(2, '#1f1c1a'); ring(3, '#6d645a', '#a0958a'); ring(4, '#5a5249', '#857b70'); ring(5, '#4a433c', '#6d645a'); ring(6, '#1f1c1a');
      corner(['kkkkkkk', 'kssssgk', 'ksssggk', 'kssggk.', 'ksggk..', 'kggk...', 'kkk....'], { k: '#1f1c1a', s: '#b0a598', g: '#7a7066' });
      const beat = [0, 2, 3, 2, 1, 0, 0, 0][Math.floor(t) % 8], glow = ['#2f8f7a', '#46b89c', '#74e8c8', '#d0fff0'][beat];
      for (const [x, y] of [[9, 4], [10, 3], [11, 4], [24, 4], [25, 3], [26, 4], [4, 12], [3, 13], [4, 14], [31, 21], [32, 22], [31, 23], [12, 31], [13, 32], [23, 31]]) dot(x, y, glow);
      art(['..kkkkk..', '.kgssgk..', 'kgsccsgk.', 'kscwwcsk.', 'kscwwcsk.', 'kgsccsgk.', '.kgssgk..', '..kkkk...'].map(r => r.replace(/kkkkk/, 'kkkk.')), { k: '#1f1c1a', g: '#6d645a', s: '#a0958a', c: glow, w: beat > 1 ? '#ffffff' : '#b8f5e2' }, 14, 0);
    } },
  };

  /* ---------- 카드 배경 ---------- */
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
  // 밝기(0~1)를 팔레트의 색으로. 사이 밝기는 점을 섞는다
  const wash = (dot, colors, value) => { const top = colors.length - 1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = Math.max(0, Math.min(.999, value(x, y))) * top, k = Math.floor(v); dot(x, y, colors[Math.min(top, k + (v - k > BAYER[(y & 3) * 4 + (x & 3)] ? 1 : 0))]); } };
  const hills = (dot, base, high, c, seed) => { for (let x = 0; x < W; x++) { const y = Math.round(base - high * (.5 + .3 * Math.sin(x * .06 + seed) + .2 * Math.sin(x * .17 + seed * 3))); dot(x, y, c, 1, H - y); } };
  const pine = (dot, x, y, s, c) => { for (let j = 0; j < s; j++) { const w = 1 + Math.floor((j % 4) + j / 4); dot(x - w, y - s + j, c, w * 2 + 1); } dot(x, y, c, 1, 3); };
  const stars = (dot, n, seed, c = '#d4d4e8', low = 30) => { for (let i = 0; i < n; i++) dot(rnd(i, seed) * W, rnd(i, seed + 1) * low, i % 4 ? '#7f86a8' : c); };
  const disc = (dot, x, y, r, c) => { for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j + r * .6)); dot(x - w, y + j, c, w * 2 + 1); } };
  const BACK_ART = {
    '': { still: d => wash(d, ['#141417', '#1d1d21', '#2a2a2f'], (x, y) => .75 - y / H * .6) },
    'b-night': { still: d => { wash(d, ['#1f2a4a', '#18203c', '#10162c', '#0b0f20'], (x, y) => 1 - y / H); stars(d, 40, 1); hills(d, 44, 14, '#0c1122', 1); hills(d, 47, 8, '#070a16', 4); } },
    'b-dusk': { still: d => { wash(d, ['#ffb868', '#e8804f', '#a85060', '#5c3a68', '#2c2648'], (x, y) => 1 - y / 40); disc(d, 98, 30, 7, '#ffe6a8'); hills(d, 45, 14, '#3a2444', 2); hills(d, 48, 9, '#1c1428', 5); } },
    'b-rain': { live: true, still: d => { wash(d, ['#3a4f52', '#2a3c42', '#1c2a31', '#131d24'], (x, y) => 1 - y / 44); for (let i = 0; i < 16; i++) pine(d, i * 9 + rnd(i, 3) * 5, 42 + rnd(i, 4) * 3, 16 + rnd(i, 5) * 10, '#172428'); for (let i = 0; i < 12; i++) pine(d, i * 12 + rnd(i, 6) * 6, 48, 18 + rnd(i, 7) * 10, '#0c1518'); },
      move: (d, t) => { for (let i = 0; i < 46; i++) { const y = (rnd(i, 1) * 60 + t * 5) % 60 - 6; d(rnd(i, 2) * 140 - y * .25, y, '#8fb0b8', 1, 3); } } },
    'b-moon': { still: d => { wash(d, ['#32406e', '#222c54', '#151b38', '#0c1024'], (x, y) => Math.min(1, Math.hypot(x - 92, y - 20) / 72)); stars(d, 26, 8); disc(d, 92, 20, 15, '#f4eecb'); disc(d, 87, 15, 3, '#d8cfa2'); disc(d, 97, 25, 4, '#d8cfa2'); disc(d, 98, 13, 2, '#e2dab2'); hills(d, 48, 7, '#080b18', 3);
      for (const [x, y] of [[62, 14], [70, 9], [56, 21]]) { d(x, y, '#080b18', 1); d(x - 2, y - 1, '#080b18', 2); d(x + 1, y - 1, '#080b18', 2); } } },
    'b-aurora': { live: true, still: d => { wash(d, ['#16284a', '#101c38', '#0a1226'], (x, y) => 1 - y / H); stars(d, 34, 12); },
      move: (d, t) => { for (let x = 0; x < W; x += 2) for (let b = 0; b < 2; b++) { const y = 9 + b * 8 + Math.sin(x * .05 + t * .06 + b * 2) * 5 + Math.sin(x * .13 - t * .04) * 2, l = 8 + 6 * Math.sin(x * .09 + t * .09 + b); for (let j = 0; j < l; j += 1) if (BAYER[((y + j) & 3) * 4 + ((x >> 1) & 3)] > j / l) d(x, y + j, b ? '#7a62d8' : j < 3 ? '#b8ffe0' : '#3fc89a', 2, 1); } hills(d, 47, 13, '#0b1626', 2); for (let i = 0; i < 14; i++) pine(d, i * 10 + rnd(i, 9) * 5, 47, 8 + rnd(i, 8) * 8, '#060c16'); } },
    'b-lava': { live: true, still: d => { wash(d, ['#5a2418', '#381812', '#20100e', '#120a0a'], (x, y) => 1 - y / 46 + .12 * Math.sin(x * .15) * Math.sin(y * .3)); for (let i = 0; i < 22; i++) { const x = i * 6, h = 4 + rnd(i, 3) * 12; for (let j = 0; j < h; j++) d(x + j * .2, j, '#0c0707', Math.max(1, 6 - j * .5), 1); } },
      move: (d, t) => { for (let x = 0; x < W; x++) { const y = 39 + Math.sin(x * .11 + t * .12) * 1.4 + Math.sin(x * .29 - t * .09); d(x, y, '#ffd75a', 1, 1); d(x, y + 1, '#ff8f2e', 1, 2); d(x, y + 3, '#c84a1c', 1, 9); if (rnd(x >> 2, 9) > .55) d(x, y + 4 + rnd(x >> 2, 4) * 4 + Math.sin(t * .1 + (x >> 2)), '#ff8f2e'); } for (let i = 0; i < 12; i++) { const p = (t * .025 + rnd(i, 1)) % 1; d(rnd(i, 2) * W + Math.sin(p * 8 + i) * 3, 40 - p * 34, p > .6 ? '#a8391c' : '#ffb03d'); } } },
    'b-stars': { live: true, still: d => { wash(d, ['#5a3f8f', '#33306f', '#1b2050', '#0d1230', '#080b20'], (x, y) => Math.min(1, Math.abs((x - 20) * .36 - (y - 0) + 2) / 34 + .1)); stars(d, 90, 21, '#ffffff', H); hills(d, 48, 6, '#070916', 1); },
      move: (d, t) => { for (let i = 0; i < 8; i++) { const p = (t * (.035 + rnd(i, 7) * .02) + rnd(i, 1)) % 1.4; if (p > 1) continue; const x = 20 + rnd(i, 2) * 110 - p * 46, y = p * 40 - 4; for (let k = 0; k < 9; k++) d(x + k * 1.15, y - k, ['#ffffff', '#fff3b8', '#ffe27a', '#c7a7ff', '#8a72c4', '#5b4a86'][Math.min(5, k)], k < 2 ? 2 : 1); } for (let i = 0; i < 9; i++) if (Math.sin(t * .4 + i * 2) > .4) { const x = Math.floor(rnd(i, 31) * W), y = Math.floor(rnd(i, 32) * 34); d(x - 1, y, '#e8e4ff', 3); d(x, y - 1, '#e8e4ff', 1, 3); } } },
    'b-village': { live: true, still: d => { wash(d, ['#4a5a8a', '#2f3c68', '#1c2648', '#131a34'], (x, y) => 1 - y / H); hills(d, 42, 12, '#8d9cc4', 2); hills(d, 47, 8, '#d5def0', 5);
      for (const [x, y, w] of [[60, 43, 13], [80, 41, 11], [98, 44, 15]]) { d(x, y - 7, '#5a4034', w, 8); for (let j = 0; j < 5; j++) d(x - 2 + j, y - 8 - j, j > 3 ? '#ffffff' : '#e9f0fa', w + 4 - j * 2); d(x + 3, y - 5, '#ffd75a', 2, 2); d(x + w - 5, y - 5, '#ffd75a', 2, 2); }
      pine(d, 118, 45, 20, '#24503a'); for (const [x, y] of [[118, 29], [115, 34], [121, 38], [116, 42]]) d(x, y, '#ffd75a'); d(117, 23, '#ffe27a', 3); d(118, 22, '#ffe27a', 1, 3); },
      move: (d, t) => { for (let i = 0; i < 44; i++) { const y = (rnd(i, 1) * 52 + t * (.5 + rnd(i, 3) * .5)) % 52 - 2; d(rnd(i, 2) * W + Math.sin(y * .2 + i) * 3, y, i % 3 ? '#c3cfe8' : '#ffffff'); } } },
    'pass-back-1': { live: true, still: d => { wash(d, ['#7a6f5c', '#544c42', '#35302c', '#1f1c1a'], (x, y) => Math.min(1, Math.hypot((x - 90) * .7, y - 26) / 52)); for (const [x, h] of [[56, 24], [72, 30], [106, 30], [122, 22]]) { d(x - 3, H - h, '#3d3730', 7, h); d(x - 4, H - h - 2, '#4a433b', 9, 2); d(x - 3, H - h, '#5a5248', 2, h); }
      d(82, 20, '#2b2622', 15, 28); d(79, 28, '#2b2622', 21, 14); d(84, 13, '#332d28', 11, 9); d(76, 30, '#332d28', 5, 13); d(98, 30, '#332d28', 5, 13); hills(d, 48, 4, '#14110f', 2); },
      move: (d, t) => { const c = Math.sin(t * .3) > 0 ? '#74e8c8' : '#46b89c'; d(86, 16, c, 2, 2); d(91, 16, c, 2, 2); d(88, 29, c, 4, 4); d(89, 28, c, 2, 6); for (let i = 0; i < 10; i++) { const p = (t * .015 + rnd(i, 1)) % 1; d(50 + rnd(i, 2) * 78, 46 - p * 40, '#8fcdb8'); } } },
  };

  // 얼굴: 캐릭터의 도트 그림에서 머리와 어깨만. 바탕은 어두운 회색
  function face(g, key) {
    const [id, look] = faceKey(key).split('/'), dot = pen(g), size = SIDE - IN * 2;
    dot(IN, IN, '#2b2b31', size, size); dot(IN, IN + size / 2, '#232328', size, size / 2);
    if (!id) return;
    const dots = heroDots(id, '', 'stand', COSTUMES[id]?.find(c => c.id === look)), body = HEROES[id].body.length;
    const xs = dots.map(p => p[0]), left = Math.round((SIDE - 14) / 2), top = Math.min(3, Math.max(2, Math.max(...dots.map(p => p[1])) - body + 2));
    for (const [x, y, c] of dots) { const px = x + left, py = IN + top + body - 1 - y; if (px >= IN && px < IN + size && py >= IN && py < IN + size) dot(px, py, c); }
  }
  const alive = new Set(); // 움직이는 그림. 화면에서 사라지면 뺀다
  let time = 0;
  const moving = () => !(typeof calm !== 'undefined' && calm.matches);
  setInterval(() => { if (document.hidden) return; time++; for (const a of alive) { if (!a.canvas.isConnected) { if (time - a.born > 20) alive.delete(a); } else if (moving() && a.canvas.offsetParent) a.paint(time); } }, 120);
  function put(canvas, live, paint) { paint(time); if (live) alive.add({ canvas, paint, born: time }); return canvas; }
  // 프레임을 두른 초상화. key가 null이면 얼굴 없이 프레임만
  function avatar(key, frame) {
    const c = paper(SIDE, SIDE), g = c.getContext('2d'), base = paper(SIDE, SIDE), art = FRAME_ART[decorOf('frame', frame)?.id || ''];
    face(base.getContext('2d'), key);
    c.className = 'avatar';
    return put(c, art.live, t => { g.clearRect(0, 0, SIDE, SIDE); g.drawImage(base, 0, 0); art.draw(tools(g), t); });
  }
  function backdrop(id) {
    const c = paper(W, H), g = c.getContext('2d'), item = decorOf('back', id), base = paper(W, H), bg = base.getContext('2d'), art = BACK_ART[item && !item.map ? item.id : ''];
    c.className = 'backdrop';
    if (item?.map && typeof scene !== 'undefined' && scene) { bg.imageSmoothingEnabled = false; const land = landscape(scene, item.map); bg.drawImage(land, 0, 0, land.width, land.width * H / W, 0, 0, W, H); } else art.still(pen(bg));
    return put(c, art.live && !item?.map, t => { g.drawImage(base, 0, 0); art.move?.(pen(g), t); });
  }
  // kit: 다른 파일이 그림을 더할 때 쓴다 (decor2.js). 프레임은 kit.frames[id], 배경은 kit.backs[id]
  return { avatar, backdrop, kit: { frames: FRAME_ART, backs: BACK_ART, around, rnd, wash, hills, pine, stars, disc, pen, paper, SIDE, W, H, E } };
})();
