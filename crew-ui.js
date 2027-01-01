// 새 캐릭터들의 아이콘과 소리. icons.js와 sound.js 뒤에 읽는다
// 갈림길 아이콘은 스킬 아이콘의 오른쪽 아래에 표시(MARKS) 하나를 얹어 만든다
Object.assign(ICONS, {
  crossbow: ['........WW....', '.......WxxW...', '......Wx..xW..', '.....Wx....w..', '....Wx....w.w.', '...Wx....w..w.', '...Wx...l...w.', '....x..lLl..w.', '......lLlwwWw.', '.....lLl..xW..', '....lLl.xxW...', '...lLl.WW.....', '..rLl.........', '..Rr..........'],
  chase: ['.....rrrrr....', '...rr..r..rr..', '..r....r....r.', '..r.........r.', '.r....www....r', '.r...w...w...r', '.rrr.w.r.w.rrr', '.r...w...w...r', '.r....www....r', '..r.........r.', '..r....r....r.', 'WWWrr..r..rr..', '.WWWWrrrr.....', '..WWW.........'],
  wanted: ['.ssssssssssss.', '.sffffffffffS.', '.sfRRfRRfRRfS.', '.sffffffffffS.', '.sfffLLLLfffS.', '.sffLLLLLLffS.', '.sfffssssfffS.', '.sfffKssKfffS.', '.sffrrrrrrffS.', '.sffrrrrrrffS.', '.sffffffffffS.', '.sfyyyyyyyyfS.', '.sffffffffffS.', '.SSSSSSSSSSSS.'],
  redlist: ['....rrrrr.....', '..rr..r..rr...', '.r....r....r..', '.r....w....r..', 'rrrrrwwwrrrrr.', '.r....w....r..', '.r...rrrrr.r..', '..rrr..r..rr..', '...rr..r...rr.', '..r....w.....r', '..rrrrwwwrrrrr', '..r....w.....r', '...rr..r...rr.', '.....rrrrr....'],
  gamehunter: ['l...l....l...l', 'l..ll....ll..l', 'll.l......l.ll', '.lll......lll.', '..llL....Lll..', '...LLffffLL...', '....ffffff....', '...ffKffKff...', '...ffKffKff...', '....ffffff....', '....fWWWWf....', '.....fKKf.....', '.....ffff.....', '......ff......'],
  sunder: ['..........www.', '.........wWWw.', '........wWWxw.', '.......wWWxw..', '......wWWxw...', '.....wWWxw....', '....wWWxw.....', '.r.wWWxw......', '.rrWWxw.......', '..rrxw........', '..lrrr........', '.lL..rr.......', 'lL............', 'L.............'],
  shed: ['..o........o..', '...oWWwwWWo...', '..WWWWwWWWxx..', '.WWxWWwWWxWxx.', '.Wx.WWwWWx.xx.', '....WWwWWx....', 'o...WyyyyYx..o', '.o..WWwWWx..o.', '....WWwWWx....', '.....xxxx.....', '..o.oOffOo.o..', '...oOfyyfOo...', '..oOfywwyfOo..', '...oOOffOOo...'],
  plates: ['...WWWWWW.....', '..WwwwwwWx....', '..WwWWWWWxxx..', '..WwWWWWWxWx..', '..WwWWWWWxWxx.', '..WwWWWWWxWxWx', '..WwWWWWxxWxWx', '...WWWWxxWxxWx', '....WWxxWxxWxx', '.....xxWxxWxx.', '......xxxWxx..', '........xxx...', '.........x....'],
  ironfort: ['.y..y.yy.y..y.', '.yyyyyyyyyyyy.', '.YYYYYYYYYYYY.', '.WWwwwwwwwWWx.', '.WwbbbbbbbbWx.', '.WwbbbyybbbWx.', '.WwbbbyybbbWx.', '.WwbyyyyyybWx.', '.WwbbbyybbbWx.', '..WwbbyybbWx..', '..WwbbyybbWx..', '...WwbbbbWx...', '....WWbbWx....', '.....WWxx.....'],
  bareblade: ['...........ff.', '..........fyf.', '..o......fyo..', '.oo.....fyo...', '.oro...fyoO...', '..oo..fyoO..o.', '.....fyoO..oo.', '.r..fyoO..oro.', '.rrfyoO....oo.', '..rroO........', '..lrrr..o.....', '.lL..rr.oo....', 'lL.....oro....', 'L.......oo....'],
  stiletto: ['............w.', '...........wW.', '..........wW..', '.........wWx..', '........wWx...', '.......wWx....', '......wWx.....', '..G..wWx......', '..gGwWx.......', '...gGx........', '...KgG........', '..KK.gG.......', '.yK...........', '.yy...........'],
  hop: ['.....GGGG.....', '.....gggg.....', '.....gggg.....', '.....gggggg...', '.....llllllll.', '.....LLLLLLLL.', '..............', '.t..wwwwww..t.', 't..w......w..t', '...w......w...', '....wwwwww....', '..ww......ww..', '.w..........w.', '..wwwwwwwwww..'],
  bladerain: ['..w.....w.....', '..w..w..w..w..', '..W..w..W..w..', '..W..W..W..W..', '.ggg.W.ggg.W..', '..K.ggg.K.ggg.', '..K..K..K..K..', '.....K.....K..', '..............', '.tt........tt.', 't..tttttttt..t', '.t..........t.', '..tttttttttt..'],
  rooftop: ['.........ff...', '........f.....', '...vv...f.....', '..vvvv..ff....', '..vKKv........', '..vvvvV.......', '.VvvvvVV......', 'V.vvvv..V.....', '..v..v........', '.VV..VV.......', '....RRRRRR....', '..RRrrrrrrRR..', 'RRrrRRrrRRrrRR', 'rrRRrrRRrrRRrr'],
  knifestorm: ['......ww......', '......WW......', '.ww...WW...ww.', '.wWW..yy..WWw.', '..WWy.LL.yWW..', '...yL....Ly...', '..............', 'wWWyL.ff.LyWWw', '..............', '...yL....Ly...', '..WWy.LL.yWW..', '.wWW..yy..WWw.', '.ww...WW...ww.', '......ww......'],
}, CREW_ICONS);

const MARKS = {
  twin: ['w.w', 'w.w', 'w.w'], boom: ['y.y.y', '.yfy.', 'yfwfy', '.yfy.', 'y.y.y'], times2: ['w.w.ww', '.w...w', 'w.w.ww', '....w.', '....ww'], again: ['.ttt.', 't..tt', 't.ttt', 't....', '.ttt.'],
  crown: ['y.y.y', 'yyyyy', 'yrryy', 'YYYYY'], three: ['r...r', '.....', '..r..', '.....'], up: ['..g..', '.ggg.', 'ggggg', '..g..', '..g..'], quick: ['y..y.', '.y..y', '..y..y', '.y..y', 'y..y.'],
  spread: ['w.w.w', '.w.w.', 'w...w', '.w.w.', 'w.w.w'], keep: ['.bbb.', 'b...b', 'bbbbb', 'bbwbb', 'bbbbb'], thorn: ['..w..', '.wWw.', 'wW.Ww', '..w..'], anvil: ['xxxxx', '.xxx.', '..x..', '.xxx.'],
  far: ['...w.', 'wwwww', '...w.'], wide: ['.www.', 'w...w', 'w...w', 'w...w', '.www.'], heavy: ['ooooo', '.ooo.', '..o..'], few: ['ww.', '..w', 'ww.', '..w', 'ww.'], heart: ['r.r', 'rrr', '.r.'],
};
function forkIcon(base, mark) {
  const art = ICONS[base].map(r => r.padEnd(14, '.').split('')), m = MARKS[mark], w = Math.max(...m.map(r => r.length)), h = m.length, x0 = 14 - w - 1, y0 = 14 - h - 1;
  while (art.length < 14) art.push(Array(14).fill('.'));
  for (let y = y0 - 1; y <= y0 + h; y++) for (let x = x0 - 1; x <= x0 + w; x++) art[y][x] = m[y - y0]?.[x - x0] && m[y - y0][x - x0] !== '.' ? m[y - y0][x - x0] : 'K';
  return art.map(r => r.join(''));
}
Object.assign(CREW_MARKS, { crossbow: ['twin', 'boom'], chase: ['times2', 'again'], wanted: ['crown', 'three'], sunder: ['heavy', 'quick'], shed: ['spread', 'keep'], plates: ['thorn', 'anvil'], stiletto: ['far', 'times2'], hop: ['heavy', 'far'], bladerain: ['few', 'wide'] });
for (const [k, list] of Object.entries(CREW_MARKS)) list.forEach((m, i) => { ICONS[`${k}-${i}`] ||= forkIcon(k, m); });

Object.assign(SFX, {
  crossbow: { gap: .05, h: [{ f: 2600, to: 900, time: .08, vol: .36 }], t: [{ wave: 'square', f: 210, to: 90, time: .06, vol: .08 }] },
  claim: { gap: .08, t: [{ wave: 'triangle', f: 1046, time: .08, vol: .16 }, { wave: 'triangle', f: 1568, time: .16, vol: .14, at: .06 }] },
  sunder: { gap: .08, h: [{ f: 420, to: 2400, time: .2, vol: .55, rise: .05 }], t: [{ wave: 'triangle', f: 140, to: 60, time: .18, vol: .26 }] },
  plate: { gap: .1, h: [{ type: 'highpass', f: 3400, to: 5200, time: .07, vol: .2 }], t: [{ wave: 'square', f: 620, to: 540, time: .07, vol: .05 }, { wave: 'triangle', f: 930, time: .16, vol: .12, at: .05 }] },
  stiletto: { gap: .05, h: [{ f: 3400, to: 1700, time: .06, vol: .3 }] },
  hop: { gap: .06, h: [{ type: 'lowpass', f: 900, to: 260, time: .1, vol: .34 }], t: [{ wave: 'sine', f: 420, to: 980, time: .13, vol: .16 }] },
  bladerain: { h: [{ f: 5200, to: 1200, time: .24, vol: .4, rise: .06 }], t: [1760, 1480, 1976].map((f, i) => ({ wave: 'thin', f, time: .08, vol: .06, at: i * .05 })) },
});
