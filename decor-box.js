// 기간 한정 상자에서만 나오는 장식. 목록의 뜻과 그리는 도구는 decor.js에 있다. 확률은 config.js의 banners
DECOR.push(
  { id: 'box-dawn-title', kind: 'title', name: '첫 해를 맞이한', cost: 'legend', pass: true },
  { id: 'box-dawn-frame', kind: 'frame', name: '해돋이 파도', cost: 'legend', pass: true },
  { id: 'box-dawn-back', kind: 'back', name: '첫 해가 뜨는 바다', cost: 'legend', pass: true },
);
(() => {
  const { frames, backs, rnd, wash, disc, W, H, E } = DecorArt.kit;
  // 위에는 떠오르는 해, 아래에는 일렁이는 파도
  frames['box-dawn-frame'] = { live: true, draw: ({ ring, dot, art }, t) => {
    ring(3, '#1b2f5e'); ring(4, '#e8963c', '#ffd98a'); ring(5, '#b8622c', '#f2ac54'); ring(6, '#1a1830');
    for (let i = 16; i <= E - 3; i++) { const c = i > 26 ? '#1f4f96' : i > 20 ? '#4a5a9a' : '#a8608a'; dot(4, i, c); dot(E - 4, i, c); dot(5, i, c); dot(E - 5, i, c); }
    const up = Math.sin(t * .12) > 0 ? 0 : 1;
    art(['....ooo....', '..oofffoo..', '.offwwwffo.', '.ofwwwwwfo.', 'offwwwwwffo', 'offwwwwwffo'], { o: '#ffb04a', f: '#ffe08a', w: '#fffbe0' }, 12, up);
    art(['.ww....', 'wwwww..', '.wwwwww'], { w: '#fff0dc' }, 6, 4); art(['....ww.', '..wwwww', 'wwwwww.'], { w: '#fff0dc' }, 23, 4);
    for (let x = 0; x <= E; x++) { // 파도 두 겹
      const a = 29.5 + Math.sin(x * .5 + t * .28) * 1.6 + Math.abs(x - E / 2) * -.12, b = 32 + Math.sin(x * .42 - t * .22) * 1.2, near = Math.abs(x - E / 2) < 11;
      if (!near) { dot(x, a, '#ffffff'); dot(x, a + 1, '#7cc4f8', 1, 2); dot(x, a + 3, '#2f6fc0', 1, Math.max(1, E - a - 2)); }
      dot(x, b, x % 5 ? '#bfe6ff' : '#ffffff'); dot(x, b + 1, '#3f8fd8', 1, Math.max(1, E - b));
    }
    for (let i = 0; i < 4; i++) { const p = (t * .035 + rnd(i, 4)) % 1, x = i % 2 ? 31 + i : 2 + i; dot(x + Math.sin(p * 7 + i), 28 - p * 14, p > .6 ? '#ffd98a' : '#ffffff'); }
  } };
  // 수평선에서 떠오르는 해, 물 위의 금빛 길, 갈매기
  backs['box-dawn-back'] = { live: true,
    still: d => {
      wash(d, ['#ffe6a8', '#ffc070', '#f08c62', '#a8648c', '#584a84', '#2a2c5c'], (x, y) => Math.min(1, Math.hypot((x - 92) * .55, (y - 28) * 1.25) / 44));
      disc(d, 92, 24, 9, '#fff6d0'); disc(d, 92, 24, 7, '#ffffff');
      for (const [x, y, w] of [[8, 9, 26], [16, 12, 30], [52, 6, 18], [58, 8, 24], [110, 11, 18], [104, 14, 24]]) { d(x, y, '#ffd0a0', w); d(x + 3, y + 1, '#d88a80', w - 5); }
      for (const [x, h, w] of [[6, 7, 16], [15, 10, 9], [24, 5, 12]]) for (let j = 0; j < h; j++) d(x - (j * w / h) / 4, 30 - h + j, '#3a2f5e', 2 + j * w / h);
    },
    move: (d, t) => {
      for (let y = 30; y < H; y++) { const deep = (y - 30) / (H - 30); d(0, y, deep < .2 ? '#6a6aa8' : deep < .5 ? '#3f5a9c' : '#26407e', W); }
      d(0, 30, '#ffd9a0', W);
      for (let y = 31; y < H; y++) { const w = 7 + (y - 30) * .9; for (let i = 0; i < 4; i++) { const x = 92 + (rnd(i, y) - .5) * w * 2 + Math.sin(t * .22 + y * 1.3 + i) * 2; d(x, y, i % 3 ? '#ffd98a' : '#fffbe0', 2 + rnd(y, i) * 5); } }
      for (let i = 0; i < 16; i++) { const y = 33 + Math.floor(rnd(i, 7) * 14); d((rnd(i, 8) * 150 + t * (.12 + y * .006)) % 150 - 12, y, '#8fb8ec', 5 + rnd(i, 9) * 7); }
      for (let i = 0; i < 3; i++) { const x = (150 - (t * .22 + i * 46) % 170), y = 13 + i * 5 + Math.sin(t * .1 + i) * 2, up = Math.sin(t * .5 + i * 2) > 0; for (const s of [-1, 1]) { d(x + s, y, '#ffffff'); d(x + s * 2, y + (up ? -1 : 0), '#ffffff'); d(x + s * 3, y + (up ? -1 : 1), '#d8dcf0'); } d(x, y + 1, '#ffffff'); }
    } };
})();
