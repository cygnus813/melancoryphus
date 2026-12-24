// 시작 화면과 메뉴 뒤의 배경, 제목 글자, 카드와 버튼의 테두리. 모두 코드로 그린 도트 그림이다
const Title = (() => {
const SW = 400, SH = 225; // 배경의 크기(픽셀). 화면에 맞춰 키운다
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const hash = (x, y = 0) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const newCanvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
// 밝기(0~1)를 팔레트의 색으로 바꾼다. 사이 밝기는 점을 섞어 표현한다
function paint(g, palette, value) {
  const img = g.createImageData(SW, SH), colors = palette.map(rgb), top = colors.length - 1;
  for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
    const v = Math.max(0, Math.min(.999, value(x, y))) * top, k = Math.floor(v), c = colors[Math.min(top, k + (v - k > BAYER[(y & 3) * 4 + (x & 3)] ? 1 : 0))], i = (y * SW + x) * 4;
    img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2]; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
}
const pen = g => (x, y, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
const SILVER = ['#070708', '#0e0e10', '#17171a', '#222226', '#323237', '#4a4a50', '#6c6c73', '#9c9ca3', '#d4d4d8'];
const wave = (x, y) => Math.sin(x * .021 + Math.sin(y * .05) * 1.6) * .5 + Math.sin(x * .047 + y * .09 + 2) * .3 + Math.sin(y * .13 + x * .011) * .2;

/* ---------- 눈 내리는 전장 ---------- */
// 깃발: [자리, 꼭대기, 날리는 방향]. 세로 화면(tall)에서는 가운데로 모은다
const FLAGS = { wide: [[62, 46, 1], [338, 38, -1], [118, 84, 1], [290, 88, -1]], tall: [[156, 78, 1], [245, 88, -1]] };
function field(tall) {
  const X = x => tall ? 200 + (x - 200) * .46 : x; // 물건의 자리
  const c = newCanvas(SW, SH), g = c.getContext('2d'), dot = pen(g);
  const peak = x => 118 - 46 * Math.exp(-(((x - 96) / 52) ** 2)) - 58 * Math.exp(-(((x - 312) / 60) ** 2)) - 22 * Math.exp(-(((x - 205) / 44) ** 2)) + Math.sin(x * .3) * 2 + Math.sin(x * .13 + 1) * 4;
  const snow = x => 150 + Math.sin(x * .018 + 1) * 6 + Math.sin(x * .05) * 3;
  paint(g, SILVER, (x, y) => {
    if (y > snow(x)) { const d = y - snow(x); return Math.max(.12, .62 - d * .0074) + wave(x * 1.6, y * 3) * .06 + (d < 2 ? .1 : 0) - Math.abs(x - 200) * .0006; }
    const p = peak(x); if (y > p) { const lit = peak(x + 4) > p + (y - p) * .12 + Math.sin(y * .4 + x * .2); return Math.min(.42, (lit ? .4 : .2) - Math.min(.14, (y - p) * .004) + Math.max(0, y - 112) * .006); }
    const d = Math.hypot(x - 200, y - 58); if (d < 30) return .86 - Math.max(0, wave(x, y * 3)) * .3;
    return .13 + .42 * Math.max(0, 1 - (d - 30) / 150) ** 1.7 + wave(x, y * 1.4) * .09;
  });
  const K = '#0a0a0c';
  const sword = (x, y, s, lean) => { const L = Math.round(24 * s), w = Math.max(1, Math.round(1.6 * s)); for (let j = 0; j < L; j++) { dot(x + lean * j, y - j, K, w + 1); if (s > .8) dot(x + lean * j, y - j, '#85858d'); } const tx = x + lean * L, ty = y - L; dot(tx - 4 * s, ty, K, 9 * s, Math.max(1, 2 * s)); for (let j = 0; j < 8 * s; j++) dot(tx + lean * j, ty - j, K, w + 1); dot(tx + lean * 8 * s - 1, ty - 9 * s, K, w + 2, 2 * s); };
  const spear = (x, y, L, lean) => { for (let j = 0; j < L; j++) dot(x + lean * j, y - j, K, j > L - 8 ? Math.max(1, 4 - Math.abs(j - L + 6)) : 2); };
  for (let i = 0; i < 34; i++) { const x = X(hash(i, 21) * 396), y = 154 + (i / 34) ** 1.4 * 50, s = .35 + (i / 34) * .95; if (y > 168 && Math.abs(x - 200) < (tall ? 24 : 58)) continue; dot(x - 5 * s, y, '#26262b', 11 * s, 2 * s); i % 4 === 3 ? spear(x, y, 34 * s, (hash(i, 23) - .5) * .5) : sword(x, y, s, (hash(i, 22) - .5) * .6); }
  for (const [x, top] of FLAGS[tall ? 'tall' : 'wide']) { const foot = top < 60 ? 204 : 168, w = top < 60 ? 3 : 2; dot(x, top, K, w, foot - top); dot(x, top, '#6c6c73', 1, foot - top); dot(x - 1, top - 5, K, w + 2, 5); dot(x - 7, foot, '#1b1b1f', 17, 3); }
  for (const [x, y, s, lean] of [[26, 214, 2, .12], [376, 212, 2.1, -.16], [94, 212, 1.5, -.22], [311, 213, 1.5, .1]]) sword(X(x), y, s, lean);
  for (let x = 0; x < 400; x++) dot(x, 212 + Math.sin(x * .04) * 3, '#1b1b1f', 1, 20);
  return c;
}
function snowfall(g, t, tall) {
  const dot = pen(g);
  for (const [x, top, s] of FLAGS[tall ? 'tall' : 'wide']) { const big = top < 60, L = big ? 40 : 22, H = big ? 30 : 17; for (let i = 0; i < L; i++) { const y = top + 3 + Math.sin(i * .2 - t * .22) * (i / L) * 5 + i * .16, h = H * (1 - i / L * .25) - (hash(i, x) > .72 ? H * .3 * i / L : 0); const px = x + (s > 0 ? 3 : -1) + i * s; dot(px, y, '#131316', 1, h); dot(px, y, '#6c6c73'); if (big && i > 9 && i < 25 && Math.abs(i - 17) < 7) dot(px, y + 13 - (7 - Math.abs(i - 17)), '#55555c', 1, (7 - Math.abs(i - 17)) * 2 - 1); } }
  for (let i = 0; i < 130; i++) { const v = .5 + hash(i, 2) * 1.3, y = (hash(i, 1) * 228 + t * v) % 228, x = (hash(i, 3) * 420 + t * v * .5 + Math.sin(y * .05 + i) * 6) % 420 - 10, s = v > 1.5 ? 2 : 1; dot(x, y, v > 1.1 ? '#d4d4d8' : '#85858d', s, s); }
}

/* ---------- 제목 글자 (Cinzel Decorative, SIL Open Font License 1.1) ---------- */
// 글자 모양: 큰 것과 작은 것 [그림, 너비, 높이]
const LOGO = [["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAUQAAAAkCAYAAADxaUMoAAAD+klEQVR4nO2d2VLsMAxEHYr//+XcFxhgbhJraS1O+lRRUIDlTe4o3mbb930QQggZ4/Pr+5kqblkFIYSQaj6+vp8J3z7OxZIQQm7Fx6+ft3EfYVyprISQJnwe/G4b8YKyj/nrOLoMGnvIqQJJXSNsRNRXYhNRV3QeHl86ygvRtjMb3nEYUW5remk6jyZY2/lP+o+rPzqMI7iKWK32Vkbb9tL6SpxQ84ag/X9PHlI8vhT1diQpD7rcXp9A+RQqzVVaU79tk1XmiMWW3zYldrRl2Cd/t9i0oq1rlJ2j+lqfxtp06H6w1EWbn6ZcXl+S9G23cqN8Q5PnkR1pe0n86TJCnBnqPEe3eiQ4I6Ptz0RHGtVE5uF9lZOg8SGUvyHs3N33Laj8aSaIaDoLKZr3uiLrHtmOCNuWSMErQlUPCs//Zo2HJ487FRJBREWJ2fOPd+fp7VklikdAJvRJGa/2z44Qn8LZQKhcObfasw5WjUjcQRAyV76JHFU7ewVRsypIYujcthVC1609jsqDWmwjMsQ+IRHE7vNVGTa754/Is9scnIRuYuJdJSZxiLbhaCJE6zxJtUBVEb1CL91yQXAgVtnZT7FI99UeEj2HmN351c5m3QhrhaIYQ8abS2Z0+LRI1LyXUiuInmNI0Z3SSQwyowSKIhbE663n0IAH9v0PUlH802ZHZ5lRRHdOt86/GkjRZX3PYx/Piwq8oOf5Mvr9G8sZX4ut1ZD2wWu8WATxLJOzQSiJlhBnH1frSLRoURR9ZAoYEqQYStOs1E7f9ZGsdWwzQbRsvq5yLGnFo6kUIYqijyPf7d6GncvWCYk+7NZFFenh+6d0lmQO1ZLOQqfIufrhhOIu9SATTYqcQ6yiWoQ7DB5LlF4x1+mlQ1uT9TiNFqURomVu0JIGTfZm423yNUuPpPrBUIW33ive8ER+CL/cgcjoKEDaMiEvTEDczdeNVcp5ZyK3rLkF8WzAdVjqj3Le90ULDRXRB0KoOwpB5CURHR9udwC9q+IMs7/ePUJEO/aqZ1KzLzy1LDJ57xrM6oOOD4fVqbok5r/TQ1eCaL3LrYM4ZESc3a/yegdxAat0k6skT2seWWIYEoEQyJ0IplMoE7YxxuFnqliiIEthpfY9zle53cWTr2ZPpXV6QprO2laacmXkcZWPVfw8/oXyl4jpKe/DINK3IjaOv2xqBHFWGM0GVoljIkQre08e6gyzdnuKZVBYoqqIAZqRB8KmdFyg+i2i/702o3wyyq/UUzezT92LYtW5OELIjalaVKHwEULa0W2VmZPVhJAyKgWRJwIIIa2ojhApioSQNlQL4hjXokhhJISk0UEQx5hffkBhJISE0+36L64+E0LK+Adf9hs7t0TfdQAAAABJRU5ErkJggg==", 324, 36], ["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAALsAAAAUCAYAAADV2kxRAAACNElEQVR4nO1a4c7DIAiky97/lfv92RbLQO8UXduPS5YtK1LEExHd9n0XEdnliE0SiZvh8frW5NbkTyQuj2fxe5MjyXfBI7yWRSfLu40nz6wwqL0tOcaWWj9btrBtEZ+2/Kl19wY1NDii9qA+b2UgVT3bK41hFHrytRd7zzzH96RRnh09ci1bGKePDBj6DPnf0lfKsPoYu6Pal7IIpw6yD/nGinw9+h09Eao3qiEEQge71ZZdIa13RCJiVZiBWgD7/GeR3VPEPmth1qRibBodsFofzrjJ1/1FV8OroDqeCNm7FN8UbJ97I2FkBG0R+S5Ef8P1F0r2aGJH6hvVFbVJW9XWQqsP1uRZmfqthmlnjexsxQJ1xAyH6fyXyXVr1YArAq1IobK6DfOeVfA23gebn46QBb0DZkgyi0xRet99OdMAImAIqMdrJtF/ETy8MudnXC2yawXepsZ7XjPEMmYUtcoHM6BXjPCrbGaDAFKNmgWPsxu7QY3YvUdFzzL3/FqyOjES7RiZs690V4dZ1kXIPmNpj9K5GZ8Sq1aR6LZMupFXPcATWI/svfVj1tFRBzslRidSVHT/j6QbAZrqeulp099oGjMjurOHPzMmhgdmstcqU1pWD2irqoX6/Y7RvafiVz00K+/GIHc20GNw9gAl8iR25OBHo7XJHVlh2LaWPHPvBlrqCTmmTURfR20wL4L1YOZ9jEQiBCPXBUqc9YJQIvFBFNlFkvCJkyOS7CLYBiyR+An+AERqrRMcNXCpAAAAAElFTkSuQmCC", 187, 20]];
const LOOK = { pad: 5, out: '#070708', thick: 2, deep: 2, side: '#26262a', fill: (x, y, h, up, dn) => up ? '#ffffff' : dn ? '#55555c' : y / h < .46 ? ['#e6e6ea', '#cfcfd5', '#b3b3ba'][Math.floor(y / h / .46 * 3)] : ['#77777f', '#98989f', '#bcbcc3'][Math.min(2, Math.floor((y / h - .46) / .54 * 3))] };
async function logo(small) {
  const [src, w, h] = LOGO[small ? 1 : 0], look = LOOK, img = new Image();
  img.src = src; await img.decode();
  const m = newCanvas(w, h), mg = m.getContext('2d'); mg.drawImage(img, 0, 0);
  const bits = mg.getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && bits[(y * w + x) * 4 + 3] > 128;
  const c = newCanvas(w + look.pad * 2, h + look.pad * 2), dot = pen(c.getContext('2d')), p = look.pad, t = look.thick || 1, deep = small ? Math.min(2, look.deep || 0) : look.deep || 0;
  const each = f => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (on(x, y)) f(x, y); };
  each((x, y) => dot(p + x - t, p + y - t, look.out, 1 + t * 2, 1 + t * 2 + deep));
  if (deep) each((x, y) => dot(p + x, p + y, look.side, 1, 1 + deep));
  each((x, y) => dot(p + x, p + y, look.fill(x, y, h, !on(x, y - 1), !on(x, y + 1))));
  return c;
}

/* ---------- 테두리 ---------- */
// 그림 하나를 만들어 네 방향으로 뒤집어 쓴다. css의 border-image가 이 변수를 쓴다
function frames() {
  const url = (w, h, f) => { const c = newCanvas(w, h); f(pen(c.getContext('2d'))); const o = newCanvas(w * 3, h * 3), g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, w * 3, h * 3); return `url(${o.toDataURL()})`; };
  const root = document.documentElement.style;
  const corner = ['wwwwwwwwwwwwwwww', 'wkkkkkkkkkkkkkkk', 'wkwwwwkkkkkxkkkk', 'wkwkkwwkkkxxxkkk', 'wkwkxkkwwwwxwwww', 'wkwwkkxkkkkkkkkk', 'wkkwkxwxkkkkkkkk', 'wkkkwkxkwkkkkkkk', 'wkkkwkkwkkkkkkkk', 'wkkkwkkkkkkkkkkk', 'wkkxwkkkkkkkkkkk', 'wkxxxkkkkkkkkkkk', 'wkkxwkkkkkkkkkkk', 'wkkkwkkkkkkkkkkk', 'wkkkwkkkkkkkkkkk', 'wkkkwkkkkkkkkkkk'];
  const frame = (w, x, k) => url(33, 33, dot => { const ink = { w, x, k }; for (let j = 0; j < 33; j++) for (let i = 0; i < 33; i++) dot(i, j, ink[corner[Math.min(j, 32 - j, 15)][Math.min(i, 32 - i, 15)]]); });
  const plate = (w, x, k) => url(15, 15, dot => { for (let j = 0; j < 15; j++) for (let i = 0; i < 15; i++) { const a = Math.min(i, 14 - i), b = Math.min(j, 14 - j), d = a + b < 3 ? -1 : a + b === 3 || !a || !b ? 0 : a + b === 6 && a > 1 && b > 1 || (a === 2 && b > 3) || (b === 2 && a > 3) ? 2 : 1; if (d >= 0) dot(i, j, [w, k, x][d]); } });
  root.setProperty('--ornate', frame('#8d8d94', '#d9d9de', '#1b1b1e'));
  root.setProperty('--ornate-on', frame('#e4e4e8', '#ffffff', '#2c2c31'));
  root.setProperty('--plate', plate('#9a9aa1', '#45454b', '#1b1b1e'));
  root.setProperty('--plate-on', plate('#ffffff', '#a0a0a8', '#e4e4e8'));
}

let time = 0;
const still = {};
return {
  frames, logo, size: [SW, SH],
  // 다음 장면을 그린다. 움직이는 것은 눈과 깃발뿐이다
  draw(canvas, tall) { const g = canvas.getContext('2d'); g.drawImage(still[!!tall] ||= field(tall), 0, 0); snowfall(g, time++, tall); },
};
})();
