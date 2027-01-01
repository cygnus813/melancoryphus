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
  gladius: ['......www.....', '.....wWWx.....', '.....wWWx.....', '.....wWWx.....', '.....wWWx.....', '.....wWWx.....', '.....wWWx.....', '.....wWWx.....', '..yyyyyyYYYY..', '......ll......', '......lL......', '......ll......', '.....yyYY.....'],
  charger: ['....WWWWWW....', '..WWwwwwwwxx..', '.Ww..w..w..wx.', '.WwwwwwwwwwWx.', 'Ww.wwyyyyww.Wx', 'WwwwyYYYYywwWx', 'Ww.wyYffYyw.Wx', 'WwwwyYffYywwWx', 'Ww.wyYYYYyw.Wx', '.WwwwyyyywwWx.', '.Ww.wwwwww.Wx.', '..WWw.ww.wxx..', '....WWWWxx....'],
  cheer: ['.f....f.....f.', '..f...f....f..', '.....ffff.....', '...ffyyyyff...', '..fyyyyyyyyf..', '..fyyYYYYyyf..', '...YYYYYYYY...', '.s..s....s..s.', 'ss.ssSssss.sss', 'sS.sSSssSS.sSS', 'bbbbBbbbbBbbbb', 'bBbbBBbbBBbbBB', 'BBBBBBBBBBBBBB'],
  undefeated: ['..G........G..', '.gG........Gg.', 'gG..........Gg', 'gGG...yy...GGg', '.gG..yffy..Gg.', 'gG..yyffyy..Gg', 'gGG.yffffy.GGg', '.gG..yffy..Gg.', '.gGG..yy..GGg.', '..gGG....GGg..', '...ggGGGGgg...', '.....gggg.....', '....rr..rr....', '...rr....rr...'],
  crowdking: ['......ff......', '.y....ff....y.', '.yy..yffy..yy.', '.yyyyyyyyyyyy.', '.yrryyrryyrry.', '.YYYYYYYYYYYY.', '..............', '.w..w..w..w...', 'www.ww.ww.www.', 'wWwwWwwWwwWww.', '.x..x..x..x...', 'o.o.o.oo.o.o.o', '.ooooooooooo..', 'OOOOOOOOOOOOO.'],
  pike: ['............ww', '...........wWw', '..........wWw.', '..gGg....lWw..', '.ggyyg..lL....', 'gGgyygglL.....', 'ggGgGglL......', '.gggglL.......', '..gglL........', '...lL.........', '..lL..........', '.lL...........', 'lL............'],
  plant: ['...f..........', '...lggggg.....', '...lgyyggGG...', '...lgyyggGGG..', '...lggggggGG..', '...lgggG..GG..', '...l..........', '...l..........', '...l..........', '.ttlttttttt...', 't..l.......tt.', 't..L.........t', '.tt........tt.', '...tttttttt...'],
  morale: ['......gg......', '.....gffg.....', '....gffffg....', '...gGgffgGg...', '..gG.gffg.Gg..', '.....gffg.....', '......gg......', '.....gyyg.....', '....gyyyyg....', '...gGgyygGg...', '..gG.gyyg.Gg..', '.....gyyg.....', '.....GGGG.....'],
  vanguard: ['.....o......o.', '....ooo....ooo', '...oofoo..oofo', '..oof.foooof.f', '.oof...foof...', '.of.....ff....', '..............', 'lrrrrr........', 'lrffrrRR..w...', 'lrffrrRRR.ww..', 'lrrrrrRRlllwww', 'l.........ww..', 'l.........w...', 'l.............'],
  bulwark: ['.b.b.b..b.b.b.', '.bbbbb..bbbbb.', '.bBBBbbbbBBBb.', '.bB..l.....Bb.', '.bB..lwwww.Bb.', '.bB..lwBww.Bb.', '.bB..lBBBw.Bb.', '.bB..lwBww.Bb.', '.bB..lwwww.Bb.', '..bB.l....Bb..', '..bB.l....Bb..', '...bBl...Bb...', '....bbBBbb....', '......bb......'],
  arms: ['w............w', 'Ww..........wW', '.Ww..rrrr..wW.', '..Ww......wW..', '...Ww....wWrrr', 'r...Ww..wW.r.r', 'r....WwwW..rrr', 'r....wWWw.....', 'r...wW..Ww....', '.y.wW....Ww.y.', '..yy......yy..', '..lyy....yyl..', '.l...y..y...l.', 'l............l'],
  grab: ['.......www....', '......wWx.....', '.....wWx......', '...y.Wx.......', '....yy........', '...lly........', '..ll..........', '..............', '.ss.ss.ss.....', '.ss.ss.ss.ss..', '.sssssssssss..', 'Ssssssssssss..', '.SsssssssSS...', '..SSSSSSS.....'],
  lastblow: ['.o.....o....o.', '..oo..ooo.oo..', '...oyyyyyyo...', '.ooyyw.wfyyoo.', '..oyfwwwwfyo..', 'ooyfwx..xwfyoo', '..yf.xwwx.fy..', 'ooyfwx..xwfyoo', '..oyfwwwwfyo..', '.ooyyf.wwyyoo.', '...oyyyyyyo...', '..oo..ooo.oo..', '.o.....o....o.'],
  armsmaster: ['......ww......', '......wW......', '......wW......', '......wW......', '.....yyyy.....', '..w...ll...w..', '.www.y..y.www.', 'wWlllly.lllWWw', '.www.y..y.www.', '..w...ll...w..', '.....yyyy.....', '....wwwwww....', '...w..ll..w...', '......ll......'],
  breaker: ['..ww......o...', '.wWWw...o...o.', 'wWxxWw....o...', 'wWx.xWo..o....', '.wWx..yo....o.', '..wWoyyffo....', '....oyffyo.o..', '...o.ofyyoWw..', '..o...oo..xWw.', '.lL......xxWWw', 'lL........xWWw', 'L...o......ww.', '..o.....o.....'],
  cape: ['llllllllllllll', '.rrrrrrrrrrrr.', '.rpprrrRrrrRr.', '.rprrrrRrrrRr.', '.rrrrrRRrrRRr.', '.rrrRrRrrrRrr.', '..rrRrrrrRRrr.', '..rrRrrrrRrr..', '..rRRrrrRRrr..', '...rRrrrRrr...', '...rrr.rrr....', '....r...r.....'],
  ole: ['y....y....y...', '.y...y...y....', '..y.....y.....', '....ssss......', 'yy.sKssKs..yy.', '...ssssss.....', '....sKKs......', '..rrrrrrrr....', '.rrRrrrrRrr...', 'rrr.rrrr.rrr..', 'rR..rrrr..rrr.', '....b..b...rr.', '...bb..bb.....', '..bb....bb....'],
  estoque: ['.............w', '............wW', '...........wW.', '..........wW..', '.........wW...', '...rr...wW....', '..rppr.wW.....', '..rprrwWr.....', '...rrwWrr.....', '....wWrr......', '.y.wWrr.......', '..yWr.........', '.syy..........', 's..y..........'],
  redcape: ['....rrrrrr....', '..rrrrrrrrrr..', '.rrpp....RRrr.', '.rp.......RRr.', 'rrp..kkkk..Rrr', 'rr..kkkkkk..rr', 'rr.Kw.KK.wK.rr', 'rr..KKKKKK..rr', 'rrR..KoKo..rrr', '.rR...KK..rrr.', '.rrRR....rrr..', '..rrrrrrrrr...', '....rrrrr.....'].map(r => r.replaceAll('k', 'K')),
  silverblade: ['......ww......', '......wW......', '......wW......', '.c....wW....c.', '..c...wW...c..', '......wW......', '......wW......', '.cc...wW...cc.', '......wW......', '..c...wW...c..', '.c..xxxxxx..c.', '......xx......', '......WW......', '.....xxxx.....'],
  hungry: ['...........RR.', '.........RRrR.', '........RrpR..', '.....R.RrrR...', '.....RRrrRR...', '....RRrrR.....', '...RRrpRR.....', '..R.RrrR......', '...RrrRR......', '.x.RrR........', '.xxRR.........', '..xxx.........', '.xK.xx........', 'xK............'],
  pull: ['..........RR..', 'vvv.....RRrR..', '......RRrrR.RR', 'vvvvRRrrpRRRrR', '....RrrrrrrrpR', 'vvvvRRrrpRRRrR', '......RRrrR.RR', 'vvv.....RRrR..', '..........RR..', '..............', '.KK..KK..KK...', '.rK..rK..rK...'].map(r => r.replaceAll('K', 'x')),
  feast: ['.rrrrrrrrrrrr.', 'rrwwrwwrwwrwwr', 'r.ww.ww.ww.w.r', 'r..w..w..w...r', 'R............R', 'R....RrrR....R', 'R...RrpprR...R', 'R...RrrrrR...R', 'R....RrrR....R', 'r..w..w..w...r', 'r.ww.ww.ww.w.r', 'rrwwrwwrwwrwwr', '.rrrrrrrrrrrr.'],
  devoured: ['r............r', 'rr..........rr', '.rR........Rr.', '.rRR.RRRR.RRr.', '..RRRRRRRRRR..', '..RRRRRRRRRR..', '.RRffRRRRffRR.', '.RRRffRRffRRR.', '.RRRRRRRRRRRR.', '..RwRwRRwRwR..', '..R.R.RR.R.R..', '..Rw.w..w.wR..', '...RRRRRRRR...', '....RRRRRR....'],
  mastered: ['......vv......', '.....vwwv.....', '.....vwVv.....', '.....vwVv.....', 'yy...vwVv...yy', '.yy..vwVv..yy.', '..yyyvwVvyyy..', '.....vwVv.....', '..yyyvwVvyyy..', '.yy..vwVv..yy.', 'yy.yyyyyyyy.yy', '......VV......', '......VV......', '.....yyyy.....'],
}, CREW_ICONS);

const MARKS = {
  twin: ['w.w', 'w.w', 'w.w'], boom: ['y.y.y', '.yfy.', 'yfwfy', '.yfy.', 'y.y.y'], times2: ['w.w.ww', '.w...w', 'w.w.ww', '....w.', '....ww'], again: ['.ttt.', 't..tt', 't.ttt', 't....', '.ttt.'],
  crown: ['y.y.y', 'yyyyy', 'yrryy', 'YYYYY'], three: ['r...r', '.....', '..r..', '.....'], up: ['..g..', '.ggg.', 'ggggg', '..g..', '..g..'], quick: ['y..y.', '.y..y', '..y..y', '.y..y', 'y..y.'],
  spread: ['w.w.w', '.w.w.', 'w...w', '.w.w.', 'w.w.w'], keep: ['.bbb.', 'b...b', 'bbbbb', 'bbwbb', 'bbbbb'], thorn: ['..w..', '.wWw.', 'wW.Ww', '..w..'], anvil: ['xxxxx', '.xxx.', '..x..', '.xxx.'],
  far: ['...w.', 'wwwww', '...w.'], wide: ['.www.', 'w...w', 'w...w', 'w...w', '.www.'], heavy: ['ooooo', '.ooo.', '..o..'], few: ['ww.', '..w', 'ww.', '..w', 'ww.'], heart: ['r.r.r', 'rrrrr', '.rrr.', '..r..'], duel: ['w...w', '.w.w.', '..w..', '.w.w.', 'y...y'], call: ['w...w', '.w.w.', '.....', '.w.w.', 'w...w'], stop: ['y.y', 'y.y', 'y.y', 'y.y'], fly: ['..ww', '.www', 'ww..', 'w...'], plus: ['..g..', '..g..', 'ggggg', '..g..', '..g..'], skull: ['.www.', 'wKwKw', 'wwwww', '.w.w.'], bite: ['w.w.w', 'w.w.w', '.....', '.w.w.', '.w.w.'],
};
function forkIcon(base, mark) {
  const art = ICONS[base].map(r => r.padEnd(14, '.').split('')), m = MARKS[mark], w = Math.max(...m.map(r => r.length)), h = m.length, x0 = 14 - w - 1, y0 = 14 - h - 1;
  while (art.length < 14) art.push(Array(14).fill('.'));
  for (let y = y0 - 1; y <= y0 + h; y++) for (let x = x0 - 1; x <= x0 + w; x++) art[y][x] = m[y - y0]?.[x - x0] && m[y - y0][x - x0] !== '.' ? m[y - y0][x - x0] : 'K';
  return art.map(r => r.join(''));
}
Object.assign(CREW_MARKS, { crossbow: ['twin', 'boom'], chase: ['times2', 'again'], wanted: ['crown', 'three'], sunder: ['heavy', 'quick'], shed: ['spread', 'keep'], plates: ['thorn', 'anvil'], stiletto: ['far', 'times2'], hop: ['heavy', 'far'], bladerain: ['few', 'wide'],
  gladius: ['wide', 'duel'], charger: ['call', 'stop'], cheer: ['times2', 'heart'], pike: ['far', 'wide'], plant: ['times2', 'fly'], morale: ['far', 'keep'], arms: ['plus', 'heavy'], grab: ['far', 'times2'], lastblow: ['spread', 'boom'],
  cape: ['wide', 'skull'], ole: ['again', 'quick'], estoque: ['far', 'heart'], hungry: ['up', 'keep'], pull: ['bite', 'again'], feast: ['plus', 'boom'] });
for (const [k, list] of Object.entries(CREW_MARKS)) list.forEach((m, i) => { ICONS[`${k}-${i}`] ||= forkIcon(k, m); });

Object.assign(SFX, {
  gladius: { gap: .06, h: [{ f: 800, to: 3600, time: .13, vol: .45, rise: .03 }] },
  clash: { gap: .1, h: [{ type: 'lowpass', f: 1000, to: 160, time: .2, vol: .5 }], t: [{ wave: 'square', f: 320, to: 140, time: .09, vol: .08 }] },
  ovation: { gap: .2, h: [{ f: 900, to: 1700, time: .7, vol: .4, rise: .25 }], t: [523, 659, 784].map((f, i) => ({ wave: 'triangle', f, time: .22, vol: .12, at: i * .07 })) },
  pike: { gap: .06, h: [{ f: 2200, to: 800, time: .13, vol: .42, rise: .02 }], t: [{ wave: 'triangle', f: 440, to: 180, time: .1, vol: .16 }] },
  flag: { gap: .1, h: [{ type: 'lowpass', f: 700, to: 120, time: .22, vol: .55 }, { f: 1400, to: 2600, time: .2, vol: .2, at: .06 }], t: [{ wave: 'triangle', f: 392, time: .12, vol: .14 }, { wave: 'triangle', f: 587, time: .2, vol: .14, at: .09 }] },
  arms: { gap: .06, h: [{ f: 700, to: 3000, time: .14, vol: .45, rise: .03 }] },
  grab: { gap: .08, h: [{ type: 'highpass', f: 3000, to: 5000, time: .06, vol: .2 }], t: [{ wave: 'triangle', f: 660, time: .07, vol: .15 }, { wave: 'triangle', f: 990, time: .12, vol: .14, at: .05 }] },
  thud: { gap: .05, h: [{ type: 'lowpass', f: 800, to: 120, time: .14, vol: .45 }] },
  cape: { gap: .08, h: [{ f: 600, to: 2200, time: .15, vol: .34, rise: .05 }] },
  ole: { gap: .1, h: [{ f: 1200, to: 3200, time: .24, vol: .26, rise: .08 }], t: [{ wave: 'triangle', f: 784, time: .1, vol: .18 }, { wave: 'triangle', f: 1175, time: .22, vol: .17, at: .09 }] },
  estoque: { h: [{ f: 5200, to: 900, time: .24, vol: .6 }], t: [{ wave: 'triangle', f: 1318, to: 330, time: .3, vol: .2 }] },
  hungry: { gap: .08, h: [{ f: 420, to: 2300, time: .2, vol: .5, rise: .05 }], t: [{ wave: 'sawtooth', f: 110, to: 62, time: .2, vol: .09 }] },
  bite: { gap: .1, h: [{ type: 'lowpass', f: 1400, to: 300, time: .08, vol: .4 }], t: [{ wave: 'square', f: 150, to: 80, time: .1, vol: .1 }] },
  gulp: { gap: .08, t: [{ wave: 'sine', f: 340, to: 110, time: .14, vol: .3 }, { wave: 'sine', f: 190, to: 300, time: .08, vol: .18, at: .12 }] },
  pull: { h: [{ f: 400, to: 2800, time: .26, vol: .5, rise: .06 }], t: [{ wave: 'sawtooth', f: 90, to: 200, time: .22, vol: .1 }] },
  feast: { h: [{ type: 'lowpass', f: 300, to: 1500, time: .6, vol: .6, rise: .2 }], t: [{ wave: 'sawtooth', f: 73, to: 147, time: .6, vol: .14 }, { wave: 'triangle', f: 220, to: 440, time: .5, vol: .16 }] },
  crossbow: { gap: .05, h: [{ f: 2600, to: 900, time: .08, vol: .36 }], t: [{ wave: 'square', f: 210, to: 90, time: .06, vol: .08 }] },
  claim: { gap: .08, t: [{ wave: 'triangle', f: 1046, time: .08, vol: .16 }, { wave: 'triangle', f: 1568, time: .16, vol: .14, at: .06 }] },
  sunder: { gap: .08, h: [{ f: 420, to: 2400, time: .2, vol: .55, rise: .05 }], t: [{ wave: 'triangle', f: 140, to: 60, time: .18, vol: .26 }] },
  plate: { gap: .1, h: [{ type: 'highpass', f: 3400, to: 5200, time: .07, vol: .2 }], t: [{ wave: 'square', f: 620, to: 540, time: .07, vol: .05 }, { wave: 'triangle', f: 930, time: .16, vol: .12, at: .05 }] },
  stiletto: { gap: .05, h: [{ f: 3400, to: 1700, time: .06, vol: .3 }] },
  hop: { gap: .06, h: [{ type: 'lowpass', f: 900, to: 260, time: .1, vol: .34 }], t: [{ wave: 'sine', f: 420, to: 980, time: .13, vol: .16 }] },
  bladerain: { h: [{ f: 5200, to: 1200, time: .24, vol: .4, rise: .06 }], t: [1760, 1480, 1976].map((f, i) => ({ wave: 'thin', f, time: .08, vol: .06, at: i * .05 })) },
});
