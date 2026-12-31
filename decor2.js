// 더한 장식 (2026-12-30): 새 수식언, 프레임, 배경과 개발자 전용 세트. 쓰는 법은 decor.js와 같다. decor.js 바로 다음, game.js보다 먼저 읽는다
(() => {
  const add = (kind, cost, list, more) => { for (const [id, name] of list) DECOR.push({ id, kind, name, cost, ...more }); };
  add('title', 'plain', [['t-bored', '심심한'], ['t-busy', '부지런한'], ['t-quiet', '말 없는'], ['t-smile', '웃음 많은'], ['t-late', '늦잠 잔'], ['t-snack', '간식을 숨긴'], ['t-corner', '구석을 좋아하는'], ['t-new', '어제 도착한']]);
  add('title', 'special', [['t-moonlight', '달빛을 모으는'], ['t-map', '지도를 잃어버린'], ['t-wind', '바람을 따라온'], ['t-shadow', '그림자와 걷는'], ['t-orc', '오크보다 튼튼한'], ['t-slime', '슬라임을 키우는'], ['t-door', '성문을 두드린']]);
  add('title', 'epic', [['t-dragon', '용을 길들인'], ['t-bolt', '번개를 쥔'], ['t-time', '시간을 훔친'], ['t-winter', '겨울을 불러온'], ['t-fall', '별을 떨어뜨린']]);
  add('title', 'legend', [['t-gods', '신을 웃긴'], ['t-end', '끝을 본'], ['t-myth', '이름이 전설이 된'], ['t-deep', '밤보다 깊은']]);
  add('frame', 'plain', [['f-rope', '밧줄 매듭'], ['f-brick', '벽돌 담'], ['f-leaf', '낙엽']]);
  add('frame', 'special', [['f-chain', '녹슨 사슬'], ['f-shell', '바다 조개'], ['f-candle', '촛불 제단'], ['f-mush', '버섯 고리']]);
  add('frame', 'epic', [['f-gear', '태엽 장치'], ['f-crystal', '자수정 동굴'], ['f-kraken', '심해의 촉수'], ['f-rose', '핏빛 장미']]);
  add('frame', 'legend', [['f-dragon', '잠자는 용'], ['f-zodiac', '별자리 고리'], ['f-void', '공허의 눈']]);
  add('back', 'plain', [['b-field', '황금 밀밭'], ['b-fog', '안개 낀 산'], ['b-desert', '붉은 사막']]);
  add('back', 'special', [['b-sea', '밤바다'], ['b-castle', '달빛 아래 성'], ['b-camp', '모닥불 야영'], ['b-graves', '잠든 묘지']]);
  add('back', 'epic', [['b-storm', '벼락 치는 들판'], ['b-abyss', '깊은 바닷속'], ['b-library', '마법 서재']]);
  add('back', 'legend', [['b-dragon', '용이 나는 하늘'], ['b-eclipse', '검은 태양']]);
  // 개발자 전용 세트: 쿠폰으로만 준다. 셋을 다 쓰면 명함 테두리와 닉네임도 빛난다 (profile.js의 nameCard)
  // 다인 플레이의 보상: 처음 깨면 받는 수식언과 달조각으로 바꾸는 것 (duo-box.js)
  add('title', 'special', [['t-duo1', '달밤을 함께 걷는']], { pass: true });
  add('title', 'epic', [['t-duo2', '별실로 이어진']], { pass: true });
  add('title', 'legend', [['t-duo3', '월식을 걷어 낸']], { pass: true });
  // 플레이어 레벨의 보상 (config.js의 account)
  add('title', 'special', [['t-lv10', '길을 아는']], { pass: true });
  add('title', 'epic', [['t-lv30', '백 번 살아 돌아온']], { pass: true });
  add('title', 'legend', [['t-lv50', '전장의 전설']], { pass: true });
  add('frame', 'legend', [['f-lv50', '전설의 월계관']], { pass: true });
  add('frame', 'special', [['f-duomoon', '초승달 고리']], { pass: true });
  add('frame', 'epic', [['f-duothread', '별실 매듭']], { pass: true });
  add('back', 'special', [['b-duomoon', '갈라진 달']], { pass: true });
  add('title', 'dev', [['dev-title', '세계를 만든']], { pass: true });
  add('frame', 'dev', [['dev-frame', '창조주의 왕관']], { pass: true });
  add('back', 'dev', [['dev-back', '태초의 블랙홀']], { pass: true });

  const { frames: F, backs: B, around, rnd, wash, hills, pine, stars, disc, W, H, E } = DecorArt.kit;
  const { sin, cos, floor, round, hypot, atan2, PI, max, min, abs } = Math;
  // 테두리 k번째 자리에서 바깥 쪽 [가로, 세로]
  const out = (x, y) => [x < 7 ? -1 : x > 28 ? 1 : 0, y < 7 ? -1 : y > 28 ? 1 : 0];
  const line = (dot, x0, y0, x1, y1, c) => { const n = max(abs(x1 - x0), abs(y1 - y0), 1); for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c); };

  /* ---------- 프레임 ---------- */
  F['f-lv50'] = { live: true, draw: ({ ring, dot, art }, t) => {
    ring(3, '#3a2608'); ring(4, '#d99a2b', '#ffe89a'); ring(5, '#a8701c', '#f2c230'); ring(6, '#241706');
    for (const s of [0, 1]) for (let i = 0; i < 8; i++) { const y = 31 - i * 3.2, x = 3 - sin(i / 7 * PI) * 2, at = v => s ? 35 - v : v; for (const [dx, dy, c] of [[0, 0, '#5fbf62'], [1, -1, '#d0f7a8'], [2, 0, '#2f6f3c'], [1, 1, '#3f9a4c'], [-1, 1, '#5fbf62']]) dot(at(x + dx), y + dy, c); }
    art(['f...f...f', 'yf.yfy.fy', 'yyfyyyfyy', 'yyyrwryyy', 'YYYYYYYYY'], { f: '#fffbd0', y: '#ffd75a', Y: '#d99a2b', r: '#f0475c', w: '#ffffff' }, 13, 0);
    for (let i = 0; i < 3; i++) { const [x, y] = around(floor(t * 4) + i * 36, 4); dot(x, y, '#ffffff', 2, 2); }
  } };
  F['f-duomoon'] = { live: true, draw: ({ ring, dot, corner, art }, t) => {
    ring(3, '#1c2750'); ring(4, '#8fa8e8', '#dfe8ff'); ring(5, '#4f64a8', '#6f86c8'); ring(6, '#141a38');
    corner(['..yyy..', '.yyw...', 'yyw....', 'yyw....', 'yyw...y', '.yyyyy.', '..yyy..'], { y: '#ffe9a8', w: '#fffbe6' }, 0, 0);
    for (let i = 0; i < 4; i++) { const [x, y] = around(floor(t * 3) + i * 27, 4); dot(x, y, '#ffffff', 2, 2); }
  } };
  F['f-duothread'] = { live: true, draw: ({ ring, dot, corner }, t) => {
    ring(3, '#221c44'); ring(6, '#141028');
    for (let k = 0; k < 108; k++) for (const s of [0, PI]) { const [x, y] = around(k, 4), [ox, oy] = out(x, y), w = round(sin(k * .47 + s + t * .4) * 1.4); dot(x + ox * w, y + oy * w, s ? '#ffd86a' : '#8fd8ff'); }
    corner(['..y..', '.yyy.', 'yywyy', '.yyy.', '..y..'], { y: '#ffe08a', w: '#ffffff' }, 1, 1);
    const [x, y] = around(floor(t * 5), 4); dot(x - 1, y, '#ffffff', 3); dot(x, y - 1, '#ffffff', 1, 3);
  } };
  B['b-duomoon'] = { still: d => { wash(d, ['#3c4a86', '#2a3468', '#1a2048', '#0e1230'], (x, y) => min(1, hypot(x - 92, y - 20) / 76)); stars(d, 40, 14); disc(d, 86, 20, 13, '#eef2ff'); disc(d, 82, 16, 2, '#b9c6ea'); disc(d, 84, 27, 2, '#b9c6ea');
    for (let y = 6; y < 35; y++) { const x = 88 + [0, 1, 2, 1, 0, -1, 0, 1][y % 8]; d(x, y, '#141a3c', 3); if (hypot(x + 6 - 90, y - 20) < 13) d(x + 3, y, '#ffe08a', max(0, round(12 - abs(y - 20) * .75))); } hills(d, 48, 6, '#0a0c20', 2); } };
  F['f-rope'] = { draw: ({ ring, dot, corner }) => {
    ring(3, '#4a3520'); ring(6, '#2c1f12');
    for (let k = 0; k < 108; k++) { const [x, y] = around(k, 4), [a, b] = around(k, 5), c = ['#e0c08a', '#c49a60', '#8f6a3c'][k % 3]; dot(x, y, c); dot(a, b, ['#8f6a3c', '#e0c08a', '#c49a60'][k % 3]); }
    corner(['.kkkk.', 'kwccck', 'kcwdck', 'kcdwck', 'kcccdk', '.kkkk.'], { k: '#4a3520', w: '#f0d8a8', c: '#d0a86c', d: '#8f6a3c' }, 2, 2);
    dot(4, 32, '#d0a86c', 1, 3); dot(6, 32, '#c49a60', 1, 4); dot(31, 32, '#d0a86c', 1, 4); dot(29, 32, '#c49a60', 1, 3);
  } };
  F['f-brick'] = { draw: ({ ring, dot }) => {
    for (let n = 2; n < 7; n++) ring(n, '#3a2520');
    for (let y = 2; y < 34; y += 3) for (let x = 0; x < 6; x++) { const at = 2 + x * 6 - (y % 2 ? 3 : 0); for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { const px = at + i, py = y + j; if (px > 1 && px < 34 && py < 34 && (px < 6 || px > 29 || py < 6 || py > 29)) dot(px, py, j ? ['#8a4a3a', '#7a4034', '#96543f'][(x + y) % 3] : ['#b0644c', '#9c5644', '#bd7256'][(x + y) % 3]); } }
    ring(6, '#241613'); for (const [x, y] of [[4, 28], [5, 29], [30, 5], [31, 4], [30, 30]]) dot(x, y, '#5f8a42', 2);
  } };
  F['f-leaf'] = { draw: ({ ring, dot }) => {
    ring(4, '#4a3020', '#6b4a30'); ring(5, '#3a2618', '#573a26'); ring(6, '#22160e');
    const leaf = (x, y, c, d) => { dot(x, y - 1, c, 2); dot(x - 1, y, c, 4); dot(x, y + 1, c, 2); dot(x, y, d, 2); dot(x + 2, y + 1, d); };
    for (let i = 0; i < 22; i++) { const [x, y] = around(i * 5, 3 + i % 2), k = floor(rnd(i, 4) * 4); leaf(x, y, ['#e08a34', '#c85a2c', '#e8b84a', '#a8442a'][k], ['#a85a1e', '#8a3a1c', '#b8862c', '#702a1a'][k]); }
  } };
  F['f-chain'] = { draw: ({ ring, dot, art }) => {
    ring(6, '#17130f');
    for (let k = 0; k < 108; k++) { const [x, y] = around(k, 4), [dx, dy] = out(x, y), side = floor(k / 27) % 2, m = k % 6; if (m < 4) { const c = m === 0 || m === 3 ? '#8a7460' : '#b89c80'; if (m === 0 || m === 3) dot(x, y, c); else { dot(x + (side ? 1 : 0), y + (side ? 0 : 1), '#8a7460'); dot(x - (side ? 1 : 0), y - (side ? 0 : 1), c); } } else dot(x, y, '#d8c0a0'); if (k % 11 === 0) dot(x + dx, y + dy, '#b05a2c'); }
    art(['..kkkk..', '.kggggk.', '.kg..gk.', 'kyyyyyyk', 'kyykkyyk', 'kyyykyyk', 'kYYYYYYk', '.kkkkkk.'], { k: '#2a2018', g: '#b8b0a8', y: '#c89a4a', Y: '#8f6a2c' }, 14, 28);
  } };
  F['f-shell'] = { draw: ({ ring, dot, corner, art }) => {
    ring(3, '#5a7f8a'); ring(4, '#d8c49a', '#f2e4c0'); ring(5, '#b89c70', '#dcc698'); ring(6, '#2a4048');
    for (let k = 3; k < 108; k += 7) { const [x, y] = around(k, 4); dot(x, y, k % 2 ? '#ffffff' : '#8fc8c8'); }
    corner(['..kkk..', '.kpwpk.', 'kpwpwpk', 'kwpwpwk', 'kpwpwpk', '.kpppk.', '..kkk..'], { k: '#a85a6a', p: '#f0a8a0', w: '#fde0d0' }, 0, 0);
    art(['...k...', '..kok..', 'kkkookk', 'kooOook', '.kooOk.', '.kokok.', '.kk.kk.'], { k: '#a85a2c', o: '#f0a04a', O: '#ffd08a' }, 15, 0);
    for (const [x, y] of [[13, 32], [22, 32]]) { dot(x, y - 1, '#f4f0ff', 2, 3); dot(x - 1, y, '#d0c8e8', 4); dot(x, y, '#ffffff', 2); }
  } };
  F['f-candle'] = { live: true, draw: ({ ring, dot }, t) => {
    ring(4, '#3a3440', '#5a5264'); ring(5, '#2a2630', '#443e4e'); ring(6, '#141218');
    for (const [x, h] of [[2, 7], [6, 4], [27, 5], [31, 8], [13, 3], [21, 3]]) {
      const y = x > 9 && x < 25 ? 5 : 33; dot(x, y - h, '#f0e4c8', 3, h); dot(x + 2, y - h, '#c8b48c', 1, h); dot(x, y - h + 1 + (x % 2), '#fff8e6', 1, 2);
      const f = round(sin(t * .9 + x * 2)); dot(x + 1, y - h - 1, '#ff9a3c'); dot(x + 1, y - h - 2, '#ffe27a'); if (y - h - 3 >= 0) dot(x + 1 + (f > 0 ? 1 : 0), y - h - 3, f ? '#ffb84a' : '#fff3b8'); if (f < 0) dot(x, y - h - 2, '#ff9a3c');
    }
    dot(0, 33, '#5a5264', 36, 1); dot(1, 34, '#3a3440', 34, 1);
  } };
  F['f-mush'] = { draw: ({ ring, dot, art }) => {
    for (let k = 0; k < 216; k++) { const [x, y] = around(k >> 1, 4 + k % 2); dot(x, y, ['#3f6b38', '#335a30', '#4f7f42'][floor(rnd(k, 6) * 3)]); } ring(6, '#142010');
    const cap = (x, y, r, R, big) => art(big ? ['..rrrr..', '.rrwrrr.', 'rrrrrwrr', 'rwrrrrrR', 'RRRRRRRR', '..ssss..', '..sssS..', '..sssS..'] : ['.rrr.', 'rrwrr', 'RRRRR', '.ss..', '.sS..'], { r, R, w: '#fff4e0', s: '#f0e0c4', S: '#c0a880' }, x, y);
    cap(0, 0, '#d8503c', '#9c3428', true); cap(29, 3, '#c88a3c', '#8f5c22'); cap(26, 28, '#7a6ac8', '#4f4290', true); cap(1, 27, '#c88a3c', '#8f5c22'); cap(7, 30, '#d8503c', '#9c3428'); cap(15, 0, '#7a6ac8', '#4f4290');
  } };
  F['f-gear'] = { live: true, draw: ({ ring, dot }, t) => {
    ring(3, '#3a2a18'); ring(4, '#b8803c', '#e0b064'); ring(5, '#8a5a28', '#b8803c'); ring(6, '#2a1c0e');
    const gear = (cx, cy, r, a, c, d) => { for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) { const q = hypot(x, y), w = atan2(y, x) + a; if (q < 1) dot(cx + x, cy + y, '#1c120a'); else if (q <= r - .6) dot(cx + x, cy + y, q > r - 1.8 ? d : c); else if (q <= r + 1 && cos(w * (r > 4 ? 8 : 6)) > .1) dot(cx + x, cy + y, d); } };
    gear(5, 5, 4, t * .09, '#e8c078', '#a87434'); gear(30, 30, 4, -t * .09, '#e8c078', '#a87434'); gear(31, 4, 3, -t * .14, '#c0c4cc', '#7c828c'); gear(4, 31, 3, t * .14, '#c0c4cc', '#7c828c');
    for (let i = 0; i < 9; i++) { const x = 11 + (i * 2 + floor(t * .5)) % 15; dot(x, 4, '#5a3a18'); dot(35 - x, 31, '#5a3a18'); }
  } };
  F['f-crystal'] = { live: true, draw: ({ ring, dot }, t) => {
    ring(4, '#3a2c50', '#584478'); ring(5, '#2c2040', '#443460'); ring(6, '#140e1f');
    const spike = (x, y, dx, dy, n, i) => { for (let j = 0; j < n; j++) { const w = j < n - 2 ? 2 : 1, on = floor(t * .6 + i * 3) % 14 === j; dot(x + dx * j, y + dy * j, on ? '#ffffff' : '#c79cff', 1, 1); if (w > 1) { dot(x + dx * j + (dy ? 1 : 0), y + dy * j + (dx && !dy ? 1 : 0), on ? '#f4e8ff' : '#8a58d8'); dot(x + dx * j - (dy ? 1 : 0), y + dy * j - (dx && !dy ? 1 : 0), '#e4ccff'); } } };
    [[3, 6, -1, -1, 4], [6, 4, -1, -1, 5], [9, 4, 0, -1, 4], [4, 10, -1, 0, 3], [32, 6, 1, -1, 4], [28, 4, 1, -1, 4], [31, 11, 1, 0, 4], [4, 25, -1, 0, 4], [5, 30, -1, 1, 5], [9, 31, 0, 1, 4], [30, 30, 1, 1, 5], [26, 31, 0, 1, 3], [31, 24, 1, 0, 3], [18, 4, 0, -1, 3], [21, 31, 0, 1, 4]].forEach((s, i) => spike(...s, i));
    for (let i = 0; i < 4; i++) if (sin(t * .4 + i * 1.7) > .7) { const [x, y] = [[4, 3], [31, 5], [5, 32], [31, 31]][i]; dot(x - 1, y, '#ffffff', 3); dot(x, y - 1, '#ffffff', 1, 3); }
  } };
  F['f-kraken'] = { live: true, draw: ({ ring, dot }, t) => {
    ring(4, '#12324a', '#1c4a68'); ring(5, '#0e2638', '#163c56'); ring(6, '#071420');
    const arm = (from, n, dir, i) => { for (let j = 0; j < n; j++) { const [x, y] = around(from + j * dir, 3), [dx, dy] = out(x, y), w = sin(j * .55 + t * .28 + i) * 1.6, fat = j < n * .6 ? 2 : 1, px = x + (dx && !dy ? w : 0), py = y + (dy && !dx ? w : 0); dot(px, py, '#9a4a8a', fat, fat); dot(px, py, '#c86aa8'); if (j % 3 === 1 && fat > 1) dot(px + 1, py + 1, '#ffc8e0'); } };
    arm(3, 24, 1, 0); arm(-3, 24, -1, 2); arm(62, 22, 1, 4); arm(56, 22, -1, 1);
    for (const x of [15, 20]) { const shut = floor(t) % 26 < 2; dot(x, 32, '#071420', 3, 3); if (!shut) { dot(x, 32, '#ffd75a', 2, 2); dot(x + 1, 32, '#1a0e10', 1, 2); } }
    for (let i = 0; i < 5; i++) { const p = (t * .02 + rnd(i, 3)) % 1; dot(i % 2 ? 1 + rnd(i) * 3 : 32 + rnd(i) * 3, 34 - p * 34, '#8fd8f0'); }
  } };
  F['f-rose'] = { live: true, draw: ({ ring, dot, art }, t) => {
    ring(6, '#1a0a0c');
    for (let k = 0; k < 108; k++) { const [x, y] = around(k, 4), s = floor(k / 27) % 2, w = round(sin(k * .7) * 1.2); dot(x + (s ? w : 0), y + (s ? 0 : w), k % 4 ? '#2f5a34' : '#4a8046'); if (k % 9 === 4) { const [dx, dy] = out(x, y); dot(x + dx * 2, y + dy * 2, '#5f9a50', 2, 1); } }
    const R = ['..rrr..', '.rRrRr.', 'rRkRkRr', 'rrRkRrr', 'rkRRRkr', '.rkkkr.', '..rrr..'], S = ['.rr.', 'rRkr', 'rkRr', '.rr.'], ink = { r: '#a81c34', R: '#e0405a', k: '#64101f' };
    art(R, ink, 0, 0); art(R, ink, 29, 29); art(R, ink, 29, 0); art(R, ink, 0, 29); art(S, ink, 16, 2); art(S, ink, 16, 30);
    for (let i = 0; i < 5; i++) { const p = (t * .022 + rnd(i, 2)) % 1, x = (i % 2 ? 2 : 32) + sin(p * 10 + i) * 2; dot(x, 6 + p * 24, p > .85 ? '#64101f' : '#e0405a', 1 + i % 2, 1); }
  } };
  F['f-dragon'] = { live: true, draw: ({ ring, dot, art }, t) => {
    ring(5, '#7a5216', '#e8b84a'); ring(6, '#1c1006');
    // 비늘 몸통이 테두리를 감고, 위에 머리, 아래에 꼬리
    for (let k = 8; k < 102; k++) { const [x, y] = around(k, 4), [dx, dy] = out(x, y), on = floor(t * 1.4) % 108 === k || floor(t * 1.4) % 108 === k + 1; dot(x, y, on ? '#fff0b0' : k % 3 ? '#b03a2c' : '#e0603c'); dot(x + dx, y + dy, k % 3 === 1 ? '#d84a34' : '#7c2420'); if (k % 5 === 0 && k < 96) { dot(x + dx * 2, y + dy * 2, '#ffd27a'); } }
    const breath = sin(t * .12) > 0, open = floor(t) % 60 > 48;
    art(['k.....k......', 'yk...ky......', '.yk.kykk.....', '..yrrrrrkk...', '.krrRrrrrrkk.', '.krRwerrrrrrk', '.krrRrrrrRrnk', '..krrrrrrrrkk', '...kkyyyykk..'], { k: '#4a1412', y: '#ffd27a', r: '#c8402e', R: '#e8694a', w: open ? '#ffe27a' : '#7c2420', e: open ? '#1a0a08' : '#7c2420', n: '#2a0c0a' }, 1, breath ? 0 : 1);
    for (let i = 0; i < 3; i++) { const p = (t * .03 + i / 3) % 1; if (p < .8) dot(15 + p * 9, 4 - p * 4 + sin(p * 9), p > .5 ? '#6a6068' : '#b0a4a8', p > .3 ? 2 : 1, 1); }
    art(['..y', '.yr', 'yrr', '.yr', '..y'], { y: '#ffd27a', r: '#b03a2c' }, 1, 11);
  } };
  F['f-zodiac'] = { live: true, draw: ({ ring, dot, four }, t) => {
    ring(3, '#0c1230'); ring(4, '#1a2454', '#24306c'); ring(5, '#c8a24a', '#ffe08a'); ring(6, '#080c20'); ring(2, '#8a6c2c');
    const at = [2, 9, 17, 24, 33, 41, 48, 57, 64, 71, 79, 87, 95, 102], pts = at.map((k, i) => { const [x, y] = around(k, 3 + i % 2); return [x, y]; });
    const run = (t * .25) % at.length;
    pts.forEach(([x, y], i) => { const [a, b] = pts[(i + 1) % pts.length], hot = floor(run) === i; if (x === a || y === b || hypot(a - x, b - y) < 9) line(dot, x, y, a, b, hot ? '#e8f0ff' : '#4a5ca8'); });
    pts.forEach(([x, y], i) => { const b = sin(t * .35 + i * 2.3), hot = floor(run) === i || floor(run) === i - 1; dot(x, y, '#ffffff'); if (b > .2 || hot) { const c = hot ? '#ffe9a0' : '#a8c4ff'; dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); } });
    four(1, 1, '#ffe08a'); four(2, 2, '#fff8d8'); four(0, 1, '#8a6c2c'); four(1, 0, '#8a6c2c');
    const m = floor(t * .08) % 4; dot(16, 0, '#1a2454', 5, 5); dot(17, 0, '#f4eecb', 3, 5); dot(16, 1, '#f4eecb', 5, 3); if (m) dot(m === 1 ? 18 : 16, 1, '#3a4470', m === 2 ? 3 : 2, 3); // 차고 기우는 달
  } };
  F['f-void'] = { live: true, draw: ({ ring, dot, art }, t) => {
    ring(5, '#4a1f7a', '#8a3fd0'); ring(6, '#0a0414');
    for (let k = 0; k < 108; k++) { const [x, y] = around(k, 4), [dx, dy] = out(x, y), h = 1.3 + sin(k * .5 + t * .3) * 1.2 + sin(k * 1.3 - t * .17); for (let j = 0; j <= max(0, h); j++) dot(x + dx * j, y + dy * j, j > 2 ? '#3a1a60' : j === 2 ? '#22103c' : '#12081f'); if ((k + floor(t * .8)) % 27 < 2) dot(x, y, '#e8a8ff'); }
    // 귀퉁이의 눈은 저마다 깜박이고, 위의 큰 눈은 좌우를 살핀다
    const look = round(sin(t * .1) * 1.4), wink = floor(t) % 34 < 2;
    art(wink ? ['.........', '.ppppppp.', 'pkkkkkkkp', '.ppppppp.'] : ['..ppppp..', '.pwwwwwp.', 'pwwwwwwwp', 'pwwwwwwwp', '.pwwwwwp.', '..ppppp..'], { p: '#8a3fd0', w: '#f4e8ff', k: '#12081f' }, 14, wink ? 1 : 0);
    if (!wink) { dot(17 + look, 1, '#c02ae0', 3, 4); dot(18 + look, 1, '#12081f', 1, 4); }
    [[2, 7], [32, 12], [1, 24], [32, 27], [11, 32], [24, 33]].forEach(([x, y], i) => { if ((floor(t * .5) + i * 5) % 17 > 2) { dot(x - 1, y, '#8a3fd0', 4, 2); dot(x, y, '#ffe27a', 2, 2); dot(x + (sin(t * .1 + i) > 0 ? 1 : 0), y, '#12081f', 1, 2); } });
  } };
  // 개발자 전용: 흐르는 오색 빛 고리, 금빛 날개와 왕관, 도는 두 개의 혜성, 아래의 </>
  const PRISM = ['#ff5a7a', '#ff9a4a', '#ffe15a', '#7af08a', '#4ae0e8', '#5a9aff', '#a06aff', '#ff6ae0'];
  F['dev-frame'] = { live: true, draw: ({ ring, dot, art, corner }, t) => {
    ring(3, '#120c04'); ring(5, '#b8801e', '#ffe27a'); ring(6, '#0a0806');
    for (let k = 0; k < 108; k++) { const [x, y] = around(k, 4); dot(x, y, PRISM[floor((k / 108 * 16 - t * .35) % 8 + 8) % 8]); }
    const beat = sin(t * .22) > 0 ? 1 : 0;
    corner(['g......', 'yg.....', 'gyg....', 'wyyg...', '.gyyg..', 'gwyyyg.', '.ggyyyg', '..gwyyg', '...ggyg', '.....gg'], { g: '#8a5a14', y: '#ffd75a', w: '#fffbe0' }, 0, 7 - beat, true);
    corner(['ggg', 'gyw', 'gwg'], { g: '#8a5a14', y: '#ffe27a', w: '#fffbe0' }, 2, 31);
    corner(['.g.', 'gwg', '.g.'], { g: '#ffe27a', w: '#ffffff' }, 2, 2);
    const gem = PRISM[floor(t * .4) % 8];
    art(['g...w...g', 'yg.gyg.gy', 'yygyyygyy', 'yyyycyyyy', 'yyyccpyyy', 'gyyycyyyg', '.ggggggg.'], { g: '#8a5a14', y: '#ffd75a', w: '#ffffff', c: gem, p: '#ffffff' }, 14, 0);
    dot(10, 30, '#0a0806', 15, 6); dot(11, 30, '#ffd75a', 13, 1); dot(10, 31, '#8a5a14', 1, 5); dot(24, 31, '#8a5a14', 1, 5);
    art(['..a...w.b..', '.a...w...b.', 'a....w....b', '.a..w....b.', '..a.w...b..'], { a: gem, b: gem, w: '#ffffff' }, 12, 31);
    for (const from of [t * 1.6, t * 1.6 + 54]) for (let j = 0; j < 9; j++) { const [x, y] = around(floor(from) - j, 3); if (y > 29 && x > 9 && x < 25) continue; if (y < 6 && x > 13 && x < 23) continue; dot(x, y, j < 2 ? '#ffffff' : j < 5 ? '#fff3b8' : '#c89a3c'); }
    for (let i = 0; i < 5; i++) if (sin(t * .5 + i * 2.6) > .75) { const [x, y] = [[3, 3], [32, 3], [1, 15], [34, 20], [18, 1]][i]; dot(x - 1, y, '#ffffff', 3); dot(x, y - 1, '#ffffff', 1, 3); }
  } };

  /* ---------- 카드 배경 ---------- */
  B['b-field'] = { still: d => { wash(d, ['#ffe6a8', '#f8c878', '#e0a060', '#a88068'], (x, y) => 1 - y / 34); disc(d, 104, 14, 6, '#fff6d8'); hills(d, 36, 8, '#8a7a50', 2); for (let y = 30; y < H + 2; y++) for (let x = 0; x < W; x++) d(x, y + sin(x * .1) * 1.5, ['#e0a83c', '#c88c2c', '#f0c45a', '#b0761f'][floor(rnd(x, y) * 4)]); for (let i = 0; i < 40; i++) { const x = rnd(i, 1) * W, y = 32 + rnd(i, 2) * 12; d(x, y, '#ffe08a', 1, 3); d(x + 1, y + 1, '#8a5c18', 1, 3); } } };
  B['b-fog'] = { still: d => { wash(d, ['#c8d0d4', '#a4b0b8', '#7c8a96'], (x, y) => 1 - y / 40); for (let i = 0; i < 4; i++) { hills(d, 26 + i * 8, 20 - i * 3, ['#94a2ac', '#74848e', '#546570', '#364650'][i], i * 2.3 + 1); for (let k = 0; k < 40; k++) d(rnd(k, i) * W, 27 + i * 8 + rnd(k, i + 5) * 4, ['#b4c0c6', '#94a2ac', '#74848e', '#546570'][i], 4 + rnd(k, 9) * 8, 1); } } };
  B['b-desert'] = { still: d => { wash(d, ['#ffc890', '#e88a5c', '#a8505a', '#5a3050'], (x, y) => 1 - y / 36); disc(d, 60, 18, 8, '#ffe8c0'); for (let i = 0; i < 3; i++) for (let x = 0; x < W; x++) { const y = 28 + i * 7 + sin(x * .045 + i * 2) * 5; d(x, y, ['#c86a44', '#a84e38', '#7a3430'][i], 1, H); d(x, y, ['#f0a064', '#d07048', '#a04a3a'][i], 1, 1); }
    for (const [x, y, s] of [[104, 34, 9], [96, 38, 6], [114, 40, 7]]) { d(x, y - s, '#3a2430', 2, s); d(x - 3, y - s + 3, '#3a2430', 2, 3); d(x - 2, y - s + 5, '#3a2430', 3, 1); d(x + 3, y - s + 2, '#3a2430', 2, 3); d(x + 1, y - s + 4, '#3a2430', 3, 1); } } };
  B['b-sea'] = { live: true, still: d => { wash(d, ['#2a4a78', '#1c3258', '#10203c', '#0a1428'], (x, y) => 1 - y / 26); stars(d, 40, 3, '#e8f0ff', 22); disc(d, 98, 12, 7, '#f0f0dc'); d(0, 25, '#0c2440', W, H); },
    move: (d, t) => { for (let i = 0; i < 26; i++) { const y = 26 + i * .85, w = 3 + i * .45, x = 98 + sin(i * 1.9 + t * .16) * (1 + i * .35); d(x - w / 2, y, i % 3 ? '#8fb0d0' : '#f0f0dc', w * (.5 + .5 * abs(sin(i + t * .2)))); } for (let i = 0; i < 34; i++) d((rnd(i, 1) * W + t * (.2 + rnd(i, 3) * .3)) % W, 27 + rnd(i, 2) * 20, '#24507c', 3 + rnd(i, 4) * 6);
      const y = 27 + round(sin(t * .12)); d(20, y + 1, '#060c18', 17, 3); d(22, y + 4, '#060c18', 13, 1); d(28, y - 11, '#060c18', 1, 12); for (let j = 0; j < 9; j++) { d(29, y - 10 + j, '#c8c0a8', 1 + j * .8); d(27 - j * .5, y - 9 + j, '#a89c84', j * .5); } } };
  B['b-castle'] = { still: d => { wash(d, ['#5a5a9a', '#34346c', '#1c1c44', '#101028'], (x, y) => min(1, hypot(x - 92, y - 18) / 74)); stars(d, 30, 14); disc(d, 92, 18, 13, '#e8e4f8'); disc(d, 88, 14, 2, '#c8c4e0'); disc(d, 96, 23, 3, '#c8c4e0'); hills(d, 48, 14, '#0e0e20', 6);
    const K = '#0a0a18', tower = (x, w, h) => { d(x, 44 - h, K, w, h); for (let i = 0; i < w; i += 2) d(x + i, 43 - h, K); }; tower(74, 38, 12); tower(72, 6, 20); tower(84, 7, 27); tower(96, 6, 22); tower(107, 6, 18); for (const [x, y] of [[74, 18], [86, 9], [98, 14], [109, 19]]) for (let j = 0; j < 6; j++) d(x + 1 - j * .6, y + j - 1, K, 1 + j * 1.2); for (const [x, y] of [[74, 29], [87, 22], [87, 28], [98, 27], [109, 30], [80, 36], [92, 36], [103, 36]]) d(x, y, '#ffd278', 1, 2); } };
  B['b-camp'] = { live: true, still: d => { wash(d, ['#2c3a48', '#1c2836', '#101a26', '#0a1018'], (x, y) => 1 - y / 44); stars(d, 34, 5, '#d8e4f0', 18); for (let i = 0; i < 18; i++) pine(d, i * 8 + rnd(i, 3) * 4, 40, 14 + rnd(i, 5) * 14, i % 2 ? '#14282a' : '#0c1a1c'); d(0, 40, '#141c18', W, 8); for (let j = 0; j < 12; j++) { d(110 - j, 29 + j, '#8a5c38', j * 2 + 1); d(110, 29 + j, '#a87448', j + 1); } d(108, 34, '#1a1210', 4, 7); },
    move: (d, t) => { for (let i = 0; i < 60; i++) { const a = rnd(i, 1) * PI * 2, r = rnd(i, 2) * 17 + sin(t * .4) * 1; d(88 + cos(a) * r, 41 + sin(a) * r * .24, '#3a2c1a', 2); } d(83, 42, '#4a3020', 11, 2); d(85, 41, '#6a4830', 7, 1); for (let x = -4; x <= 4; x++) { const h = (5 - abs(x)) * (1.6 + .6 * sin(t * .8 + x * 1.7)); for (let j = 0; j < h; j++) d(88 + x, 41 - j, j < h * .35 ? '#fff0a8' : j < h * .7 ? '#ffab3d' : '#e8582a'); } for (let i = 0; i < 8; i++) { const p = (t * .03 + rnd(i, 7)) % 1; d(88 + sin(p * 8 + i * 2) * 5, 34 - p * 28, p > .5 ? '#a8492a' : '#ffc85a'); } } };
  B['b-graves'] = { live: true, still: d => { wash(d, ['#3a5048', '#24362f', '#16241f', '#0c1613'], (x, y) => 1 - y / 46); disc(d, 108, 11, 7, '#dce8d0'); hills(d, 46, 10, '#13211c', 3);
    for (const [x, y, s] of [[48, 42, 1], [64, 44, 0], [80, 41, 1], [96, 44, 0], [114, 42, 1]]) { if (s) { d(x, y - 10, '#5a6a64', 2, 12); d(x - 3, y - 7, '#5a6a64', 8, 2); d(x, y - 10, '#7c8c84', 1, 12); } else { d(x - 3, y - 7, '#5a6a64', 8, 9); d(x - 2, y - 8, '#7c8c84', 6, 1); d(x - 1, y - 5, '#34443e', 4, 1); d(x - 1, y - 3, '#34443e', 3, 1); } } d(0, 44, '#0a1410', W, 4); let x = 24, y = 44; for (let j = 0; j < 26; j++) { d(x + sin(j * .3) * 2, y - j, '#08100d', j < 12 ? 3 : 2); if (j > 8 && j % 4 === 0) line(d, x, y - j, x + (j % 8 ? 9 : -9), y - j - 6, '#08100d'); } },
    move: (d, t) => { for (let i = 0; i < 4; i++) { const x = 56 + i * 19 + sin(t * .07 + i * 2) * 8, y = 26 + sin(t * .1 + i) * 6; d(x - 1, y - 1, '#2f8f7a', 3, 3); d(x, y - 2, '#7af0c8', 1, 3); d(x, y, '#e8fff4'); } for (let i = 0; i < 18; i++) d((rnd(i, 1) * 150 + t * .35) % 150 - 14, 38 + rnd(i, 2) * 8, '#3a4f47', 9 + rnd(i, 3) * 8); } };
  B['b-storm'] = { live: true, still: d => { wash(d, ['#4a4a66', '#33334c', '#202034', '#141422'], (x, y) => .95 - y / 60 + .22 * sin(x * .07 + y * .2) * sin(y * .24)); hills(d, 47, 7, '#0c0c16', 2); d(24, 33, '#0c0c16', 2, 10); disc(d, 25, 32, 5, '#0c0c16'); },
    move: (d, t) => { const n = floor(t / 13), age = t % 13; if (age < 5) { if (age < 1) for (let y = 0; y < 40; y += 2) d(0, y, 'rgba(190,190,255,.28)', W, 1); let x = 54 + rnd(n, 1) * 66; for (let y = 0; y < 43; y++) { x += (rnd(n * 50 + y, 2) - .5) * 4; d(x, y, age < 3 ? '#ffffff' : '#a8a8ff', 2); d(x - 1, y, '#8a7aff'); if (y === 16 || y === 25) { let q = x; for (let j = 0; j < 11; j++) { q += rnd(n + j, y) * 2.4 * (y > 20 ? -1 : 1); d(q, y + j, '#c8c0ff'); } } } } for (let i = 0; i < 40; i++) { const y = (rnd(i, 1) * 58 + t * 6) % 58 - 6; d(rnd(i, 2) * 146 - y * .35, y, '#7c84a8', 1, 3); } } };
  B['b-abyss'] = { live: true, still: d => { wash(d, ['#1f6a8a', '#134a6a', '#0b2c48', '#061828'], (x, y) => max(0, 1 - y / 50 - abs(x - 90) / 320)); for (let i = 0; i < 5; i++) for (let y = 0; y < 34; y++) if ((y + i) % 2) d(60 + i * 15 + y * .4, y, '#256f90', 3 + i % 2); hills(d, 48, 6, '#040f1a', 4); for (let i = 0; i < 9; i++) for (let j = 0; j < 7 + rnd(i) * 9; j++) d(44 + i * 10 + sin(j * .7 + i) * 1.4, 46 - j, i % 2 ? '#0e3a3a' : '#123048', 2); },
    move: (d, t) => { for (let i = 0; i < 3; i++) { const x = 62 + i * 25 + sin(t * .03 + i) * 5, y = 16 + i * 5 % 9 + sin(t * .09 + i * 2) * 5, p = round(sin(t * .25 + i * 2)), c = ['#ff9ad8', '#9ad8ff', '#c8a8ff'][i]; d(x - 2, y - 3, c, 5); d(x - 4 + (p > 0 ? 1 : 0), y - 2, c, 9 - (p > 0 ? 2 : 0), 3); d(x - 2, y - 2, '#ffffff', 2); for (let k = 0; k < 4; k++) for (let j = 0; j < 7; j++) if ((j + k) % 3) d(x - 3 + k * 2 + sin(j * .8 + t * .2 + k) * 1.2, y + 1 + j, c); } for (let i = 0; i < 14; i++) { const p = (t * .012 + rnd(i, 1)) % 1; d(40 + rnd(i, 2) * 86 + sin(p * 12) * 2, 46 - p * 48, '#8fd8f0', 1 + i % 2, 1 + i % 2); } } };
  B['b-library'] = { live: true, still: d => { d(0, 0, '#1a100c', W, H); for (let r = 0; r < 4; r++) { let x = 1; while (x < W - 1) { const w = 2 + floor(rnd(x, r) * 3), h = 7 + floor(rnd(x, r + 4) * 3), c = floor(rnd(x, r + 9) * 6); if (rnd(x, r + 20) > .08) { d(x, 11 + r * 12 - h, ['#7a2f34', '#2f4f7a', '#3f6a44', '#8a6a2c', '#5a3a78', '#6a4430'][c], w, h); d(x, 13 + r * 12 - h, ['#c86a5a', '#6a9ad0', '#7ab87a', '#e8c86a', '#a87ad0', '#b88a5c'][c], w, 1); } x += w + (rnd(x, 3) > .8 ? 2 : 0); } d(0, 11 + r * 12, '#5a3a22', W, 1); d(0, 12 + r * 12, '#38220f', W, 1); } for (const x of [40, 84, 126]) { d(x, 0, '#4a2e1a', 3, H); d(x, 0, '#6a4628', 1, H); } },
    move: (d, t) => { for (let i = 0; i < 4; i++) { const x = 50 + i * 21, y = 21 + (i % 2) * 7 + sin(t * .12 + i * 1.6) * 3; d(x, y, '#f0e4c8', 2, 5); d(x, y - 1, '#ff9a3c', 2); d(x + (sin(t * .9 + i) > 0 ? 1 : 0), y - 3, '#fff0a8', 1, 2); d(x - 2, y - 2, 'rgba(255,200,90,.25)', 6, 5); } const x = 108, y = 24 + sin(t * .1) * 3, f = sin(t * .3) > 0; d(x - 6, y - (f ? 1 : 0), '#f4ecd8', 6, 5); d(x + 1, y - (f ? 1 : 0), '#f4ecd8', 6, 5); d(x, y, '#7a5a8a', 1, 6); d(x - 6, y + 5, '#5a3a78', 13, 1); for (let i = 0; i < 9; i++) { const p = (t * .02 + rnd(i, 1)) % 1; d(x + sin(p * 9 + i * 2) * 8, y - p * 22, ['#c7a7ff', '#ffe27a', '#8fd8f0'][i % 3]); } } };
  B['b-dragon'] = { live: true, still: d => { wash(d, ['#ffb05a', '#e0603c', '#8a2f3c', '#451c34', '#1c1024'], (x, y) => 1 - y / 46 + .1 * sin(x * .09 + y * .3)); disc(d, 100, 22, 12, '#ffe0a0'); hills(d, 47, 12, '#2a1020', 1); hills(d, 49, 8, '#12080f', 4); },
    move: (d, t) => { const x = 92 + sin(t * .03) * 12, y = 17 + sin(t * .07) * 4, w = sin(t * .22), K = '#14060e'; // 날개 치는 용
      for (let j = 0; j < 22; j++) { d(x - 4 - j, y + 1 + sin(j * .35 + t * .12) * 2, K, 2, j < 9 ? 3 : j < 16 ? 2 : 1); } d(x - 6, y, K, 14, 4); for (let j = 0; j < 9; j++) d(x + 7 + j, y - j * .5 + sin(t * .1) * .6, K, 2, 3); d(x + 15, y - 6, K, 6, 4); d(x + 20, y - 4, K, 4, 2); d(x + 13, y - 8, K, 3, 2); d(x + 18, y - 5, '#ffe27a');
      for (const s of [1, 0]) for (let j = 0; j < 18; j++) { const h = (j < 9 ? j / 9 : 1 - (j - 9) / 11) * (s ? 12 : 15) * (.25 + w * .95) - (j % 4 === 3 ? 1.5 : 0) * (w > 0 ? 1 : -1), q = x + 5 - j * 1.05 + s * 4; d(q, h > 0 ? y - h : y + 2, s ? '#3a1424' : K, 2, max(1, abs(h) + 1)); } // 뒤와 앞의 날개
      if (floor(t / 40) % 2) for (let j = 0; j < 14; j++) d(x + 23 + j, y - 4 + j * .4 + sin(j + t) * j * .16, j < 4 ? '#fff0a8' : j < 9 ? '#ffab3d' : '#e8582a', 1, 1 + j * .28); for (let i = 0; i < 14; i++) { const p = (t * .02 + rnd(i, 1)) % 1; d(rnd(i, 2) * W + p * 10, 46 - p * 46, '#ffab3d'); } } };
  B['b-eclipse'] = { live: true, still: d => { wash(d, ['#6a3a5a', '#3a1f44', '#1c1030', '#0c0818'], (x, y) => min(1, hypot(x - 94, (y - 21) * 1.2) / 62)); stars(d, 46, 18, '#ffffff', 40); hills(d, 48, 6, '#06040c', 2); },
    move: (d, t) => { for (let i = 0; i < 48; i++) { const a = i / 48 * PI * 2, r = 14 + (i % 4 ? 3 : 8) + sin(t * .13 + i * 2.1) * 3; for (let j = 13; j < r; j++) d(94 + cos(a) * j, 21 + sin(a) * j, j < 15 ? '#fff6d8' : j < 18 ? '#ffc878' : '#c8604a'); } disc(d, 94, 21, 13, '#fff6d8'); disc(d, 94, 21, 12, '#050308'); const a = -.7 + sin(t * .03) * .25, x = 94 + cos(a) * 13, y = 21 + sin(a) * 13; disc(d, round(x), round(y), 2, '#ffffff'); d(x - 6, y, '#ffffff', 13); d(x, y - 6, '#ffffff', 1, 13); } };
  // 개발자 전용: 빛을 삼키는 블랙홀. 금빛과 보랏빛 고리가 돌고 별이 빨려 든다
  B['dev-back'] = { live: true, still: d => { wash(d, ['#5a2f8f', '#2c1a5c', '#140e34', '#080614', '#030208'], (x, y) => min(1, hypot((x - 107) * .72, y - 23) / 46 + .12 * sin(x * .13 + y * .2))); stars(d, 110, 41, '#ffffff', H); for (let i = 0; i < 26; i++) d(rnd(i, 51) * 60, rnd(i, 52) * H, ['#8a6aff', '#ffd27a', '#6ae0ff'][i % 3]); },
    move: (d, t) => { const cx = 107, cy = 23, disk = front => { for (let i = 0; i < 330; i++) { const r = 14 + (i % 16) * 1.3, a = rnd(i, 1) * PI * 2 + t * 1.5 / r, s = sin(a); if ((s > 0) !== front) continue; const x = cx + cos(a) * r, y = cy + s * r * .27 + (x - cx) * -.14, heat = (r - 14) / 20; d(x, y, heat < .12 ? '#ffffff' : heat < .35 ? '#fff0a8' : heat < .6 ? '#ffb84a' : heat < .8 ? '#e0609a' : '#8a5aff', heat < .5 ? 3 : 2, 1); } };
      for (let i = 0; i < 26; i++) { const p = (t * .012 + rnd(i, 7)) % 1, r = (1 - p) ** 1.6 * 58 + 10, a = rnd(i, 8) * PI * 2 + p * 5; for (let k = 0; k < 3; k++) d(cx + cos(a - k * .06) * (r + k), cy + sin(a - k * .06) * (r + k) * .62, k ? '#6a5ac8' : '#e8e4ff'); }
      disk(false); for (let i = 0; i < 64; i++) { const a = i / 64 * PI * 2, b = sin(a * 2 + t * .15); d(cx + cos(a) * 12.4, cy + sin(a) * 12.4, b > .3 ? '#ffffff' : '#ffd27a', 2, 2); } disc(d, cx, cy, 11, '#000000'); disk(true);
      const q = (t % 50) / 50; if (q < .5) for (let j = 0; j < 40; j++) if (j / 40 < q * 2) { const c = j > 30 ? '#6a4aff' : '#c8e0ff'; d(cx + 3 + j * .18, cy - 11 - j, c); d(cx - 3 - j * .18, cy + 11 + j, c); } } };
})();
