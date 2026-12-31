// 카드와 스킬 칸의 도트 아이콘. 16칸 안에 그리고, 글자 한 개가 픽셀 한 개
const ICON_INK = { w: '#ffffff', W: '#cfdbe8', x: '#8797ad', y: '#ffd75a', Y: '#d99a2b', f: '#fff3b8', r: '#f0475c', R: '#b0243c', p: '#ff9aa6', o: '#ff8c32', O: '#dd4f1e',
  b: '#6db4ff', B: '#2f6fd0', c: '#b8ecff', g: '#7fdc78', G: '#3a9a4c', t: '#7cebc8', T: '#2fa587', v: '#c39dff', V: '#7a4fd0', l: '#b07a48', L: '#6e4526', s: '#f8cfae', S: '#dba07c', K: '#17131c' };
const ICONS = {
  // 스탯
  strength: ['..ssss........', '.sssSss.......', '.ssSSsS.......', '.sssSs........', '..ssS.........', '..sss...sss...', '..sss..sssss..', '..sssssssssss.', '..ssssSsssssS.', '..ssssssSsssS.', '..SsssssssSS..', '...SSSSSSS....'],
  magic: ['......f.......', '......f.......', '.....fyf......', '.....yyy......', '...ffyyyff....', 'fffyyywyyyfff.', '...YYyyyYY....', '.....yyy...v..', '.....YyY..vvv.', '......y....v..', '.v....Y.......', '...........v..'],
  health: ['.rrr....rrr...', 'rpprr..rrrrr..', 'rpwprrrrrrrr..', 'rpprrrrrrrrR..', 'rrrrrrrrrrrR..', 'rrrrrrrrrrRR..', '.rrrrrrrrRR...', '..rrrrrrRR....', '...rrrrRR.....', '....rrRR......', '.....RR.......'],
  defense: ['WWWWWWwwwwww', 'WbbbbbBBBBBx', 'WbbbbbBBBBBx', 'WbbyyyyyyBBx', 'WbbbbyYBBBBx', 'WbbbbyYBBBBx', 'WbbbbyYBBBBx', '.WbbbyYBBBx.', '.WbbbbBBBBx.', '..WbbbBBBx..', '...WbbBBx...', '....WWxx....'],
  speed: ['.....lllll..', '.....LllLl..', '.....lllll..', 'ww...lllll..', '.....lllll..', 'www..lllll..', '.....llllll.', 'wwww.lllllll', '.....Lllllll', 'ww...LLLLLLL', '.....WWWWWWW'],
  haste: ['yyyyyyyyyy', 'YYYYYYYYYY', '.c......c.', '.cooooooc.', '..coooOc..', '...cooc...', '...cooc...', '..c.o..c..', '.c..o...c.', '.c.oooo.c.', 'yyyyyyyyyy', 'YYYYYYYYYY'],
  range: ['...wwwwww...', '..w......w..', '.w..yyyy..w.', 'w..y....y..w', 'w.y..rr..y.w', 'w.y.rppr.y.w', 'w.y.rrRR.y.w', 'w.y..RR..y.w', 'w..y....y..w', '.w..yyyy..w.', '..w......w..', '...wwwwww...'],
  // 스킬
  slash: ['.....wwwwww...', '...wwwwwwwwww.', '..ww....ffwwww', '.w.........fww', '.............w', '..........wW..', '.........wWx..', '........wWx...', '.......wWx....', '..Y...wWx.....', '..YY.wWx......', '...YYWx.......', '...lYY........', '..lL.YY.......', '.lL...........'],
  reap: ['..........www.', '.........wwvV.', '........wwvVV.', '.......wwvVV..', '......wwvVV...', '.....wwvVV....', '....wwvVV.....', '.x.wwvVV......', '.xxwvVV.......', '..xxVV........', '...xxx........', '..ll.xx.......', '.ll...x.......', 'll............'],
  nova: ['......vv......', '.v....vv....v.', '..v...VV...v..', '...VVVVVVVV...', '...VvvvvvvV...', '...VvwwwwvV...', 'vvVVvwKKwvVVvv', 'vvVVvwKKwvVVvv', '...VvwwwwvV...', '...VvvvvvvV...', '...VVVVVVVV...', '..v...VV...v..', '.v....vv....v.', '......vv......'],
  spin: ['....wwwwww....', '..wwwffffwww..', '.wwff......ww.', '.wf..........w', 'wwf....W.....w', 'wf....wW......', 'wf....wW......', 'wf....wW....w.', 'wwf..YYYY..www', '.wf...ll..wwww', '.wwf..LL....w.', '..wwff....www.', '...wwwwwwwww..', '.....wwwww....'],
  flame: ['......O.......', '.....OO.......', '.....OoO...O..', '....OooO..OO..', '..O.OooOO.OoO.', '.OO.OoooOOooO.', '.OoOooooooooO.', '.OoooofyoooooO', 'OooooyffyooooO', 'OoooyffffyoooO', 'OoooyfwwffyooO', '.OooyfwwwfyoO.', '..OooyffyyoO..', '...OOOooOOO...'],
  shock: ['...........wW.', '..........wWx.', '.yy......wWx..', '..yyy...wWx...', '....yy.wWx....', '...yyywWx..yy.', '..yy.wWx..yy..', '....wWx.yyyy..', '.Y.wWx....yy..', '.YYWx....yy...', '..YYY...yy....', '.lL.YY........', 'lL............'],
  electric: ['......fyyyy', '.....fyyyY.', '....fyyyY..', '...fyyyY...', '..fyyyY....', '.fyyyyyyyy.', '.YYYfyyyY..', '...fyyyY...', '...fyyY....', '..fyyY.....', '..fyY......', '.fyY.......', '.yY........', '.Y.........'],
  // 5레벨 갈림길
  'slash-0': ['ww........ww..', '.www.......ww.', '..www......www', '...www......ww', '....ww......ww', 'YY..www.....ww', '.YYYwww.....ww', '.YYYwww.....ww', 'YY..www.....ww', '....ww......ww', '...www......ww', '..www......www', '.www.......ww.', 'ww........ww..'],
  'slash-1': ['....wwwwww....', '..wwffffffww..', '.wff......ffw.', '.wf...rr...fw.', 'wf....rr....fw', 'wf...rYYr...fw', 'wf.rrYyyYrr.fw', 'wf.rrYyyYrr.fw', 'wf...rYYr...fw', 'wf....rr....fw', '.wf...rr...fw.', '.wff......ffw.', '..wwffffffww..', '....wwwwww....'],
  'spin-0': ['....WWWWWW....', '..WWwwwwwWWW..', '.Wwx......wWW.', '.Wx..WWWW..wW.', 'Wx..WwwwwW..wW', 'W..Ww....wW.wW', 'W..Wx.yy..W.wW', 'W..Wx.yyy.W.wW', 'W..wWx....W.wW', 'Wx..wWWxxWw.wW', '.Wx...wwww.wW.', '.WWx......wWW.', '..WWWxxxWWWw..', '....WWWWWw....'],
  'spin-1': ['..wwwwwwwwwww.', 'wwwWWWWWWWWwww', '.wwxxxxxxxxWw.', '...wwwwwwwww..', '..wwWWWWWWww..', '...wxxxxxWw...', '....wwwwwww...', '...wwWWWWw....', '....wxxxW.....', '.....wwwww....', '....wwWWw.....', '.....wxw......', '......ww......', '.......w......'],
  'bolt-0': ['..........bvv.', '.........vwwb.', '.........bvv..', '.......v......', '......v.......', 'VVvv.........v', 'Vvwwv..v..vwwv', 'Vvwwv..v..vwwv', 'VVvv.........v', '......v.......', '.......v......', '.........bvv..', '.........vwwb.', '..........bvv.'],
  'bolt-1': ['VvV...........', '.VvvV....rrr..', '...VvvV.r...r.', '.....Vvr..r..r', '......vr..r..r', '.......r..r..r', 'VvvvvvvwwwwrrR', 'VvvvvvvwwwwrrR', '.......r..r..r', '......vr..r..r', '.....Vvr..r..r', '...VvvV.r...r.', '.VvvV....rrr..', 'VvV...........'],
  'lance-0': ['.....w..w.....', '.....wwWw.....', 'ww....wW...www', 'wWw...wW..wWWw', '.wWw..wW.wWWw.', '..wWw.wW.wWw..', '...wWwwWwWw...', '....wWwWWw....', '.....YyyY.....', '......YY......', '......lL......', '......lL......', '......lL......', '......lL......'],
  'lance-1': ['x.x.......w...', '..........ww..', 'YlwwwwwwwwWWw.', '..........Wx..', '..........x...', 'x..x.....w....', '.........ww...', '..YlwwwwwWWw..', '.........Wx...', '.x..x.....w...', '..........www.', 'YlwwwwwwwwWWWw', 'YlWWWWWWWWxxx.', '..........xx..'],
  lance: ['............ww', '...........wW.', '..........wWx.', '.........wWx..', '........wWWx..', '.......wWWx...', '......wWWx....', '..YY.wWWx.....', '...YYWWx......', '....YYx.......', '...lLYY.......', '..lL..YY......', '.lL...........', 'lL............'],
  ward: ['....cccccc....', '..ccwwbbbbcc..', '.cwwb.....bBc.', '.cwb.......bc.', 'cwb...ww...bbc', 'cwb...ww...bbc', 'cb..wwwwww..bc', 'cb..wwwwww..bc', 'cbb...ww...bBc', 'cbb...ww...bBc', '.cb........Bc.', '.cbb.....bBBc.', '..ccbbbbBBcc..', '....cccccc....'],
  orbs: ['.....rrrr.....', '....rppoor....', '....rpoooO....', '....roooOO....', '.....OOOO.....', '..............', '..............', '.yyyy....bbbb.', 'yffyyY..bccbbB', 'yfyyyY..bcbbbB', 'yyyyYY..bbbbBB', '.YYYY....BBBB.'],
  shot: ['.....lll......', '...W..Lll.....', '...W....ll....', '...W.....ll...', '...W......l...', '...W......lw..', 'gg.W......lww.', '.gllllllllLwww', 'gg.W......lww.', '...W......lw..', '...W......l...', '...W.....ll...', '...W....ll....', '...W..Lll.....', '.....lll......'],
  power: ['.......yyyyyyy', '........yfwwfy', '.........ywwwy', '........yfwwfy', '.......yff.yyy', '......yff...yy', '.....yff.....y', '....yff.......', '.Y.yff........', '.YYff.........', '.YyYY.........', 'YyyYYY........', '.YY...........', '..Y...........'],
  rain: ['g..g......g..g', '.g...g.g...g..', '.l....l....l..', '.l...gll...l..', '.l....l....l..', '.l....l....l..', 'www...l...www.', '.w....l....w..', '......l.......', '.....www......', '......w.......', '..GGGGGGGGGG..', 'GG..........GG', '..GGGGGGGGGG..'],
  chakram: ['c...wwwwww...c', '.c.wwwwwwww.c.', '..wwbb..bbWW..', '.wwb......bWW.', '.wwb......bWW.', 'wwb........bWW', 'ww..........WW', 'ww..........Wx', 'wwb........bxx', '.wWb......bxx.', '.wWb......bxx.', '..WWbb..bbxx..', '.c.WWWxxxxx.c.', 'c...WWxxxx...c'],
  frost: ['......cc......', '...c..ww..c...', '....c.ww.c....', '.c...cwwc...c.', '..cw..ww..wc..', '...ww.ww.ww...', 'c...wwwwww...c', 'c...wwwwww...c', '...ww.ww.ww...', '..cw..ww..wc..', '.c...cwwc...c.', '....c.ww.c....', '...c..ww..c...', '......cc......'],
  cryo: ['......ww......', '.....wccb.....', '.....wccb.....', '.w..wcccbb..w.', '.wc.wcccbb.wcb', '.wcbwcccbb.wcb', '.wcbwcccbbwccb', 'wccbwcccbbwccb', 'wccbwcccbbwcbB', 'wccbwcccbbwcbB', '.wcbwccbbBwcB.', '.wcbbccbbBcbB.', '..wcbbcbBBbB..', '...bbbbBBBB...'],
  flask: ['.....llll.....', '.....LLLL.....', '......cW......', '......cW......', '.....cggW.....', '....cgggGW....', '...cgfggGGW...', '..cgfgggGGGW..', '..cgfggggGGW..', '..cggggGgGGW..', '..cgGgggGGGW..', '...cGGGGGGW...', '....WWWWWW....'],
  contagion: ['....gggg......', '...gffggG.....', '...gfgggG..gg.', '...ggggGG.gfgG', '....gGGG..ggGG', '.....GG.g..GG.', '......g.......', '..gg...g......', '.gfgG...g.gg..', '.gggG....gffgG', '..GG..g..gfggG', '....gg...ggggG', '....gG....GGG.'],
  plague: ['g....g....g...', 'gG..gfg..gG...', 'gGg.gGg.gGG...', 'GGGGGGGGGGG...', '..KKKKKKK.....', '.KKKKKKKKKK...', '.KKgKKKKKKWWf.', '.KKKKKKKWWWWWf', 'vKKKKKKKK..WWx', 'vVKKKKKKKK....', '.vVVKKKKKKKK..', '..vVVVKKKKKKK.', '....vVV..KKK..'],
  alchemist: ['.ll.......ll..', '.WW.......WW..', '.WW..ll...WW..', 'WrrW.WW..WccW.', 'WrRW.WW..WcbW.', 'WRRWWffW.WbbW.', '.WWWffyyWWWW..', '...WfyyyyW....', '...WyyyyYW....', '...WyyYYYW....', '....WWWWW.....'],
  dancer: ['...wwww.......', '..ww..WW......', '.ww....WW.....', '.w......W.....', '.w......W.....', '.ww....WW.....', '..ww..wwcc....', '...wwwwcccc...', '.....cc..bb...', '....cc....bb..', '....c......b..', '....c......b..', '....cc....bb..', '.....ccbbbb...'],
  needle: ['............ww', '...........wWw', '..........wWw.', '.........wWx..', '........wWx...', '.......wWx....', '.v....wWx.....', 'v.v..wWx......', 'v..vwWx.......', '.v.wvx........', '..wWx.v.......', '.wWx...v..v...', 'wWx.....vv....', 'Wx............'],
  doll: ['....llllll....', '...llllllll...', '..llsssssssl..', '..lsssssssSl..', '..lwKsssrsrl..', '..lKKssssrSl..', '..lsssssrsrl..', '...sKsKsKsS...', '....ssssSS....', '...bbKKKBB....', '..sbbbbbBBS...', '..s.bbbBB.S...', '....ss.sS.....', '....KK.KK.....'],
  raise: ['....g....g....', '..g...gg...g..', '....g.gg.g....', '...wwwwwwWW...', '..wwwwwwwwWW..', '..wwwwwwwwWx..', '..wKKwwKKwWx..', '..wKgwwKgwWx..', '..wwwKwwwwWx..', '...wwwwwwWx...', '....wKwKwx....', '....wwwwWx....', '.LLLLLLLLLLLL.', 'LlLlLLlLLlLLLL'],
  puppeteer: ['llllllllllllll', '.LlLLLllLLLlL.', '..w...ww...w..', '..w...ww...w..', '..w..rrrr..w..', '..w.rrrrrr.w..', '..w.rssssr.w..', '..w.rKssKr.w..', '..w..ssss..w..', '..w.bbbbbb.w..', '..sbbbbbbBBs..', '....bbbBBB....', '....ss..ss....', '....KK..KK....'],
  necromancer: ['...w..ww..w...', '...ww.ww.ww...', '...wwwwwwwW...', '..wwwwwwwwWW..', '.wwwwwwwwwWWx.', '.wwwwwwwwwWWx.', '.wKKKwwKKKwWx.', '.wKgKwwKgKwWx.', '.wKKKwwKKKwWx.', '..wwwwKwwwWx..', '...wwwwwwWx...', '...wKwKwKwx...', '...wwwwwwWx...', '....wwwwWx....'],
  // 루벤, 멜리사, 네리사
  hands: ['....yyyyyy....', '..yy..y...yy..', '.y....y.....y.', '.y....w.....y.', 'y.....w......y', 'y.....w......y', 'y.....w......y', 'yy....ff....yy', 'y......fw....y', 'y.......ww...y', '.y.......w..y.', '.y..........y.', '..yy..y...yy..', '....yyyyyy....'],
  bell: ['......yy......', '.....yffy.....', '....yffyyY....', '....yfyyyY....', '...yffyyyYY...', '...yfyyyyYY...', '...yfyyyyYY...', '..yffyyyyyYY..', '..yfyyyyyyYY..', '.yyyyyyyyyYYY.', '.YYYYYYYYYYYY.', '......lL......', 'w....llLL....w', '.w....LL....w.'],
  blade: ['............ww', '..........wwWw', 'x........wwWx.', '.x......wwWx..', '..x....wwWx...', '......wwWx....', '.x...wwWx.....', '..x.wwWx......', '.y.wwWx.......', '.yywWx...x....', '..yyx.....x...', '..lyyy........', '.ll.yy........', 'yl............'],
  recall: ['wW..........Ww', 'wwW........Www', '.wwW......Www.', '..wwy....yww..', '...yy....yy...', '..yy.l..l.yy..', '......yy......', '.....yffy.....', '......yy......', '......yy......', '.....yyyy.....', '......ww......', '......wW......', '......wW......'],
  hum: ['......yy......', '......ll......', '......ll......', '....yyyyyy....', '..c...wW...c..', '.c....wW....c.', 'c..c..wW..c..c', 'c.c...wW...c.c', 'c.c...wW...c.c', 'c..c..wW..c..c', '.c..LlwWlL..c.', '..cLlllllllc..', '...LLLLLLLL...', '.....cccc.....'],
  swordlord: ['......ww......', '.w....wW....w.', '.ww...wW...ww.', '..ww..yy..ww..', '...wy.ll.yw...', '....yl..ly....', 'wwwyl.fyyl.yww', 'WWWyl.lyyl.yWW'.slice(0, 14), '....yl..ly....', '...wy.ll.yw...', '..ww..yy..ww..', '.ww...wW...ww.', '.w....wW....w.', '......wW......'],
  greatblade: ['......yy......', '......RR......', '......RR......', '..yyyyyyyyyy..', '..YYYYYYYYYY..', '....wwwWWx....', '....wwwWWx....', '....wwrWWx....', '....wwrWWx....', '....wwrWWx....', '....wwrWWx....', '....wwwWWx....', '.o...wwWx...o.', '..oo..wx..oo..'],
  'blade-0': ['...y..........', '...ll.........', '..yylyy.......', '.....ww.......', '....GwwWG.....', '..GggggwWgG...', '.GgggggrrggG..', '.GgKKggrRKgG..', '.GgKKgggKKgG..', '.GggggggggGG..', '.GgKKKKKKgGG..', '..GgggggggG...', '...GG...GG....', '..............'],
  'blade-1': ['w.....ww.....w', 'ww....wW....ww', '.ww...wW...ww.', '.wW...wW...Ww.', '..wW..wW..Ww..', '..wW..wW..Ww..', '...wW.wW.Ww...', '...yy.wW.yy...', '..yyyyyyyyyy..', '.....lyyl.....', '......ll......', '.....llll.....', '.....yyyy.....', '..............'],
  coffin: ['x.............', 'Wx............', '.xW...........', '..Wx.LLLL.....', '...xLllllL....', '....LlyylL....', '...LlyyyylL...', '...LllyyllL...', '...LllyyllL...', '....LlyylL....', '....LlyylL....', '....LllllL....', '.....LllL.....', '.....LLLL.....'],
  snatch: ['....wwwwww....', '..wwW....Www..', '.wW........Ww.', '.w..........w.', 'wW..........Ww', 'w....x........', 'w...xWx...LLL.', '.....x...LllyL', '......x.LlyyyL', '.......xLllylL', '........LlllL.', '.......LlllL..', '.......LllL...', '........LL....'],
  bury: ['..t........t..', '.ttt..ww..ttt.', '.tKt.wwww.tKt.', '.ttt.wKwK.ttt.', '..t..wwww..t..', '.....w.w......', '..LLLLLLLLLL..', '.LltttttttlL..', '.LtttwwtttlLL.', '.LtttwwtttlllL', '.LtttttttlLllL', '..LLLLLLLL.LL.', '.T..t....t..T.', '...T..TT..T...'],
  gravelady: ['...KKKKKKKK...', '...KKKKKKKK...', '...KttttttK...', '.KKKKKKKKKKKK.', '......xx......', '.....x..x.....', '....x....x....', '.LLLx....xLLL.', 'LlylL....LlylL', 'LyyyL....LyyyL', 'LlylL....LlylL', 'LlylL....LlylL', '.LlL......LlL.', '.LLL......LLL.'],
  lastrite: ['......yy......', '..y...yy...y..', '...y......y...', '....WWWWWW....', '...WwwwwwwW...', '..WwwwyywwwW..', '..WwyyyyyywW..', '..WwwwyywwwW..', 'yyWwwwyywwwWyy', '...WwwyywwW...', '...WwwyywwW...', '....WwwwwW....', '....WWWWWW....', '..y..y..y..y..'],
  'coffin-0': ['....LLLLLL....', '...LllllllL...', '..LlllyylllL..', '..LlyyyyyylL..', '..LlllyylllL..', '..LlllyylllL..', '...LllyyllL...', '...LllyyllL...', '....LllllL....', '....LLLLLL....', 'o.oOOOOOOOOo.o', '.oo.o.oo.o.oo.', 'o...o....o...o', '..............'],
  'coffin-1': ['.....wwww.....', '....wwwwww....', '....wKwwKw....', '....wKwwKw....', '....wwwwww....', '....wwwwww.t..', '.t..w.ww.w....', '..LLLLLLLLLL..', '.LTttttttttTL.', '.LTTttttttTTL.', '.LlTTTTTTTTlL.', '.LllllyyllllL.', '..LLLLLLLLLL..', '..............'],
  mask: ['...llllllll...', '..llllllllll..', '.llllllllllll.', '.lKKKllllKKKl.', '.llKKKllKKKll.', '.lllKlssllKll.'.replace('ssllKll', 'ssl.Kll').replace('.Kll', 'Klll').slice(0, 13) + '.', '.llllssssllll.', '.lLlllsslllLl.', '.lLKKKKKKKKLl.', '.lLKwwwwwwKLl.', '..lLKwwwwKLl..', '..lLLKKKKLLl..', '...lLLLLLLl...', '....llllll....'],
  swap: ['...yyyyyy.....', '..yy....yy.y..', '.yy......yyy..', '.y......yyyy..', '..............', '.lll..www..sss', 'lKlKlwKwKwsKsK'.slice(0, 14), 'lllllwwwwwssss', 'lwwwlwwrwwsKKs', '.lll..www..ss.', '..............', '..yyyy......y.', '..yyy......yy.', '..y.yyyyyyyy..'],
  overlay: ['......wwwwwww.', '.....wwwwwwwww', '.....wKKwwwKKw', '.llllllllwwwww', 'llllllllllrwrw', 'lKKllllKKlwwww', 'llKKllKKllrrww', 'llllssllllwww.', 'lLKKKKKKLlww..', 'lLKwwwwKLl....', '.lLKKKKLl..y..', '..lllllll.yyy.', '.y.........y..', 'yyy...........'],
  jester: ['..y...yy...y..', '...y..yy..y...', '.....llll.....', 'yy..lKllKl..yy', '....lllllll...'.slice(0, 11) + '...', '....lwwwwl....', '.....llll.....', '..www....sss..', '.wKwKw..sKsKs.', '.wwwww..sssss.', '.wwrww..sKKKs.', '..www....sss..', 'y............y', '.yy..yyyy..yy.'],
  oni: ['.y..........y.', '.yy........yy.', '..yyKKKKKKyy..', '..KBBBBBBBBK..', '.KBBBBBBBBBBK.', '.KKKKBBBBKKKK.', '.KBKyBbbByKBK.', '.KBBBBbbBBBBK.', '.KBKKKKKKKKBK.', '.KBwKwwwwKwBK.', '.KBKKKKKKKKBK.', '.KBBwBBBBwBBK.', '..KBBBBBBBBK..', '...KKKKKKKK...'],
  'mask-0': ['y.....llllll..', '.yy..llllllll.', '....lKKllKKll.', 'yyy.llKllKlll.', '....lllssllll.', '.yy.lKKKKKKll.', 'y...lKwwwwKll.', '.....lKKKKll..', '......lllll...', '..yy......yy..', '.yYYy....yYYy.', '.yYYyyyyyyYYy.', '..yy......yy..', '..............'],
  'mask-1': ['..r........r..', '.rRr.llll.rRr.', '.rRrllllllrRr.', '..rlKKllKKlr..', '.r.llrllrll.r.', 'rRrlllssllrRr.'.slice(0, 13) + '.', 'rRrlKKKKKlrRr.', '.r.lKwwwKl.r..', '....lKKKl.....', '..r..lll..r...', '.rRr.....rRr..', '.rRRrrrrrRRr..', '..rrRRRRRrr...', '....rrrrr.....'],
  hammer: ['..yyyyyy......', '.xWWWWWWWx....', '.WWooffoWx....', '.WWooffoWx....', '.xWWWWWWxx....', '..yyyyyy......', '....lL........', '....lL........', '....lL........', 'f...lL...f....', '.f..lL..f..f..', '..o.lL.o..f...', 'o..oooooo...o.', '.oOOOOOOOOoo..'],
  pillar: ['......f.......', '.....ff...o...', '.o...fyf......', '.....yyy...o..', '....oyfyo.....', '....oyfyo.....', '...ooyffyo....', '...oyyffyo....', '...oyffwyo....', '..ooyfwwyoo...', '..oyyfwwfyo...', '.ooyffwwfyoo..', 'OooyyffffyyooO', '.OOOoooooOOOO.'],
  slag: ['......y.......', '..y...yy...o..', '.yf...fy......', '.oy....o..yy..', '..........fy..', '...o......oo..', '......oo......', '...ooooooooo..', '..oyyyyyyyyoo.', '.oyyfffyyffyyo', '.oyfwwffyyyfyo', '.ooyyfffyyyyoO', '..OooyyyyooOO.', '....OOOOOO....'],
  shoulder: ['.....ssss.....', '....ssssSS....', 'w...sKsKSS....', '....oooooO....', 'ww.lsoffoSSS..', '...lssooSSSSS.', 'www.lsssSSxxS.', '....llssSxWWx.', 'ww..lLllSxWWx.', '....lLllLLxx..', 'w...LlllL.....', '....LL.LL.....', '...LL...LL....', '...KK...KK....'],
  furnace: ['....o....o....', '..o.yo..oy.o..', '.xxxxxxxxxxxx.', '.xWWWWWWWWWWx.', '.xWxxxxxxxxWx.', '.xWxOooooOxWx.', '.xWxoyyyyoxWx.', '.xWxoyffyoxWx.', '.xWxyfwwfyxWx.', '.xWxyfwwfyxWx.', '.xWWWWWWWWWWx.', '.xxxxxxxxxxxx.', '..OooyyyyooO..', '...OOOOOOOO...'],
  anvilmaster: ['f.....f.....f.', '.f....f....f..', '..............', 'WWWWWWWWWWWWW.', '.xWWWWWWWWWWx.', '..xxxWWWWxxx..', '.....xWWx.....', '.....xWWx.....', '....xWWWWx....', '..xWWWWWWWWx..', '..xxxxxxxxxx..', '..............', '.y..yyyyyy..y.', '...y......y...'],
  rewind: ['..c...cccc....', '..cc.cccccc...', '..cccc....cc..', '..ccccc....cc.', '..cccccc....c.', '.........w..cc', '.......w.w..cc', '.......wwf..cc', '.c......f...cc', '.cc.........c.', '..cc.......cc.', '...cc....ccc..', '....cccccc....', '......ccc.....'],
  seed: ['..........gg..', '.........gGGg.', '........gG.gG.', '.......gG.....', '.....lllG.....', '....llwllL....', '...llwlllL....', '..llwllllL....', '..llllllLL....', '..lllllLL.....', '...LLLLL...g..', '.g...........g', '..g.......g...', '......g.......'],
  flower: ['...vvv..vvv...', '..vVVVvvVVVv..', '.vVwVwVwVwVVv.', '.vVKwKwKwKVVv.', 'vVKKKKKKKKKKVv', 'vVKKKvvvvKKKVv', 'vVwKwKwKwKwVVv', '.vVwVwVwVwVVv.', '..vVVVVVVVVv..', '...vvv.gvvv...', '......gG......', '.gg...gG..gg..', '.gGGg.gGgGGg..', '...gGGGGg.....'],
  prune: ['ww..........ww', '.wW........wW.', '..wW......wW..', '...wW....wW...', '....wW..wW....', '.....wWwW.....', '......yY......', '.....bb.B.....', '...bb.....BB..', '..b..b...B..B.', '..b..b...B..B.', '...bb.....BB..', '.g............', 'gGg...........'],
  stream: ['..............', 'bb............', 'cbbb..........', 'wccbbbb.......', '.wwccccbbbbb..', '...wwwcccccbbb', '......wwwwcccc', '.........wwwww', '...b........w.', '..bcb.....w...', '.bcwcb.......w', '.bcccb....b...', '..bbb....bcb..', '..........b...'],
  tide: ['.....wwww.....', '...wwccccw....', '..wcccbbbcw...', '.wccbbBBBbcw..', '.wcbbB..wBbw..', 'wccbB....w.w..', 'wcbbB.........', 'wcbBB.........', 'wcbbBB........', 'wccbbBBB......', '.ccbbbBBBBB...', 'bbccbbbbBBBBBB', 'BbbbccccbbbbbB', '.BBBBbbbBBBBB.'],
  ebb: ['bbbb..........', 'ccccbb........', 'wwwcccb.......', '...wwccb......', 'c....wwcb.....', 'cc.....wcb....', '.b...cc.wb..v.', 'c....cbc.w.vwv', '....cbbbc...v.', '.....cbc......', 'v.....c....c..', 'wv...........c', 'v....v....bb..', '....vwv..bccb.'],
  'fireball-0': ['.....ooo......', '...oorrroo....', '..orryyyrro...', '.orryffyyrro..', '.oryfwwfyro...', '.oryfwwfyro.o.', '.orryffyrro..o', '..orryyrro....', '...oorroo..oo.', '.....oo...oryo', '..oo......oyro', '.oryo..o...oo.', '.oyro.oyo.....', '..oo...o......'],
  'fireball-1': ['..........ooo.', '.........oyyyo', '........oyffyo', '.......oryffyo', '......orryyyo.', '.....o.orroo..', '....oo..oo....', '...oyo...o....', '..ooyoo.......', '.o.oyyo.......', 'oyo.ooo.......', 'oyyo..........', 'oyyoo.........', '.oooo.........'],
  'ward-0': ['c......c.....c', '.c.....c....c.', '..c.......cc..', '....BbbbbB....', '...bbwwccbb...', 'c.BbwwcccbbB..', '...bwccwwcbb.c', 'cc.bccwwwwbb..', '...bcccwwcbb.c', '..BbbcccccbB..', '...bbbccbbb...', '..c.BbbbbB.c..', '.c.....c....c.', 'c......c.....c'],
  'ward-1': ['....BBBBBB....', '..BBbbbbbbBB..', '.Bbb......bbB.', '.Bb..cccc..bB.', 'Bb..cwwbbc..bB', 'Bb.cwwbbbbc.bB', 'Bb.cwbbbbbc.bB', 'Bb.cwbbbbbc.bB', 'Bb.cbbbbbbc.bB', 'Bb..cbbbbc..bB', '.Bb..cccc..bB.', '.Bbb......bbB.', '..BBbbbbbbBB..', '....BBBBBB....'],
  'orbs-0': ['.....oooo.....', '....oyffyo....', '....oyffyo....', '....oyyyyo....', '.....oooo.....', '..............', '......vv......', '.....v..v.....', '.yyy......bbb.', 'yffyY....bwwcb', 'yffyY.vv.bwccb', 'yyyyY....bcccb', '.YYY......bbb.', '..............'],
  'orbs-1': ['....oooooo....', '..ooyyyyybbb..', '.ooyyvvvvbbbb.', '.oyvvwwwwvvbb.', 'ooyvwwwwwwvcbb', 'oyvwwwffwwwvcb', 'oyvwwffffwwvcb', 'oyvwwffffwwvcb', 'oyvwwwffwwwvcb', 'ooyvwwwwwwvcbb', '.oyvvwwwwvvcb.', '.ooyyvvvvccbb.', '..ooyyycccbb..', '....oobbbb....'],
  'shock-0': ['yy............', '.yyy......yyy.', '...yy....yy.yy', '....yyyyyy...y', '..ccc........y', '.cwwwc.....ccc', '.cwwwc....cwww', '..ccc.....cwww', '...y.......ccc', '...yy.......y.', '.ccc.yyy...yy.', 'cwwwc..yyyyy..', 'cwwwc.........', '.ccc..........'],
  'shock-1': ['.....fyyyyy...', '....fyyyyy....', '....fyyyy.....', '...fyyyy......', '...fyyyyyyy...', '..fyyyyyyy....', '..YYYfyyy.....', '....fyyy......', '....fyy.......', '...fyy........', '...fy.........', 'y.fyy..y...y..', '.yfyyyy.yyy.yy', 'yyyyyyyyyyyyy.'],
  'electric-0': ['....xWWWx.....', '..xWWwwwWxxx..', '.xWwwwwwWWWWx.', 'xWwwwwWWWWWWWx', 'xWWWWWWWWWWWWx', 'xxWWWxxWWWxxx.', '..xxx..xxx....', '...fy....fy...', '..fyy...fyy...', '..yyyy..yyyy..', '...fy....fy...', '..fy....fy....', '..y.....y.....', '..............'],
  'electric-1': ['....yyyyyy....', '..yyyffffyyy..', '.yyf......fyy.', '.yf........fy.', 'yyf........yyy', 'yf.........yyy', 'y....cc.....y.', '....cwwc......', '....cwwc....y.', '.y...cc....yy.', 'yyy.......fyy.', 'yyyf.....fyy..', '.yyyffffyyy...', '...yyyyyy.....'],
  'power-0': ['.........yyyy.', '..........ywwy', '........yyfwwy', '......yyf..yy.', '..Y.yyf.......', '..YYf....yyy..', '..YYffffffwwwy', '..YYffffffwwwy', '..YYf....yyy..', '..Y.yyf.......', '......yyf..yy.', '........yyfwwy', '..........ywwy', '.........yyyy.'],
  'power-1': ['t..t......t...', '.t..t....t....', '.tT..tt.t...t.', '..tT........t.', '...ttt....tt..', '.........yy...', 'YY.......ywy..', '.YYfffffffwwyy', '.YYfffffffwwyy', 'YY.......ywy..', '.........yy...', '...ttt....tt..', '..tT..tt....t.', '.tT..t..t...t.'],
  'spirit-0': ['.........t....', '..T.......tt..', '.TT..tttt..tt.', '....tcccct..t.', 'TTTtcwwwwct.tt', '...tcwwwwwct.t', 'TTTcwwwwwwct.t', 'TTTcwwwwwwct.t', '...tcwwwwwct.t', 'TTTtcwwwwct.tt', '....tcccct..t.', '.TT..tttt..tt.', '..T.......tt..', '.........t....'],
  'spirit-1': ['.tttttttttttt.', 'tTTTTTTTTTTTTt', 'tTTttt..tttTTt', 'tTttcctcccttTt', 'tTtccccccccTTt', 'tTtcKKccKKctTt', 'tTtcKKccKKctTt', 'tTtccccccccTt.', '.tTtccccccTTt.', '.tTTtccccTTTt.', '..tTTttttTTt..', '...tTTttTTt...', '....tTTTTt....', '.....tttt.....'],
  'rain-0': ['...xWWWWx.....', '.xWWwwwWWWWx..', 'xWwwwwwwwWWWx.', 'xWWWWWWWWWWWx.', '.xxxxxxxxxxx..', '..l...l...l...', '..l.l.l.l.l...', '..l.l.l.l.l...', '.www.l.www.l..', '..w..l..w..l..', '....www...www.', '.....w.....w..', 'gg.gg.gg.gg.gg', '.gg.gg.gg.gg..'],
  'rain-1': ['..g..g........', '...gg....g..g.', '...ll.....gg..', '...ll.....ll..', '...ll.....ll..', '.Gggggg...ll..', 'GggwggwgG.ll..', 'GgKggKggG.ll..', 'Gggggggggwwww.', '.GgllggG.wwww.', '..wwwwg...ww..', '..wwww....ww..', 'llLwwLlllLwwLl', '.LLLLLLLLLLLL.'],
  'shot-0': ['..............', '..........w...', '..........ww..', '.gg.......www.', '.ggg......wwW.', '..gglllllllwww', '..gglllllllwww', '..ggLLLLLLLwwW', '..ggLLLLLLLwwW', '.ggg......wwW.', '.gg.......wwW.', '..........WW..', '..........W...', '..............'],
  'shot-1': ['.........www..', '..........ww..', '.........l.w..', '.......ll.....', '.....ll...www.', '.cc.l..lllww..', 'ccc..ll....w..', '..clllllllllww', 'ccc..ll....w..', '.cc.l..lllww..', '.....ll...www.', '.......ll.....', '.........l.w..', '..........ww..'],
  'hands-0': ['....yyyyyy....', '..yy.....ryy..', '.y......r...y.', '.y.....r....y.', 'y.....r......y', 'y....r.......y', 'y...ww.......y', 'yy..wwfff...yy', 'y.....w......y', 'y.....w......y', '.y....w.....y.', '.y..........y.', '..yy......yy..', '....yyyyyy....'],
  'hands-1': ['f............f', '.f.YYYYYYYY.f.', '..YYyyyyyyYY..', '.YYy..w...yYY.', '.Yy...w....yY.', '.Yy...w....yY.', '.Yy...w....yY.', '.Yy...fff..yY.', '.Yy......w.yY.', '.YYy......yYY.', '..YYy....yYY..', '...YYyyyyYY...', '.f..YYYYYY..f.', 'f............f'],
  'flower-0': ['.vvv......vvv.', 'vVwVv....vVwVv', 'vwKwv....vwKwv', 'vVwVv....vVwVv', '.vvv......vvv.', '..G........G..', '..Gg......gG..', 'gGG...vvv..GGg', '..G..vVwVv.G..', '.....vwKwv....', '.....vVwVv....', '......vvv.....', '....g..G..g...', '.....gGGGg....'],
  'flower-1': ['..vvvvvvvvvv..', '.vVVVVVVVVVVv.', 'vVVwVVwVVwVVVv', 'vVKwKKwKKwKKVv', 'vVKKKKKKKKKKVv', 'vKKKKgggKKKKKv', 'vKKKgKgKgKKKKv', 'vKKKgggggKKKKv', 'vVKKKKKKKKKKVv', 'vVKwKKwKKwKKVv', 'vVVwVVwVVwVVVv', '.vVVVVVVVVVVv.', '..vvvvGGvvvv..', '..gGGGGGGGGg..'],
  'tide-0': ['.....w..w.....', '...wwc..cww...', '..wccb..bccw..', '.wcbb....bbcw.', '.wcb......bcw.', 'wcbb..ss..bbcw', 'wcb..ssss..bcw', 'wcb..bbbb..bcw', 'wcbb.bBBb.bbcw', '.wcb..BB..bcw.', '.wcbb....bbcw.', '..wccb..bccw..', '...wwc..cww...', '.....w..w.....'],
  'bell-0': ['...yy.........', '..yffy........', '..yfyY........', '.yffyyY.......', '.yfyyyY..xx...', 'yffyyyYYxWWx..', 'yyyyyyyyxWxx..', 'YYYYYYYxWWxxx.', '...lL..xWxxxx.', '......xWWxxxxx', 'w.....xxxxxxxx', '.w......xx....', '..ww.........w', '...........ww.'],
  'bell-1': ['f.....yy.....f', '.f...yffy...f.', '....yffyyY....', '....yfyyyY....', '...yffyyyYY...', '...yfyyyyYY...', '...yfyyyyYY...', '..yffyyyyyYY..', '.yyyyyyyyyYYY.', '.YYYYYYYYYYYY.', 'f.....lL.....f', '.....rrrr.....', '....rRrrRr....', '.....rrrr.....'],
  'rewind-0': ['.....yyyyyy...', '...yy..w...yy.', '..y....w.....y', '..y....w.....y', '.y.....ww....y', '.y......www..y', '.y...........y', 'c.y.........y.', 'cc.y.......yy.', 'ccc.yy...yy...', 'cccccyyyyy....', 'ccc..........c', 'cc.cc......cc.', 'c....cccccc...'],
  'rewind-1': ['..rrr...rrr...', '.rpprr.rrrrr..', 'rpwprrrrrrrRr.', 'rpprrrrrrrrRR.', 'rprrrrrrrrrRR.', '.rrryyyyyyRR..', '..yy......yR..', '...yyyyyyy....', '.........yy...', '...yyyyyyy....', '..yy..........', '...yyyyyyyy...', '......yy..yy..', '......yyyyyy..'],
  'stream-0': ['bb............', 'ccbb..........', 'wwccbb........', '.wwwccbb......', '...wwwcc......', '......ww......', '.....sSSs.....', '.....sSSs.....', '......ww......', '......ccwww...', '......bbccwww.', '........bbccww', '..........bbcc', '............bb'],
  'stream-1': ['..............', '............w.', 'B.........w...', 'bBB.......bw..', 'bbbBBBB..bcbw.', 'ccbbbbbBbbccw.', 'wwccccccbccwww', 'wwwwwwwwwwwwwf', 'wwccccccbccwww', 'ccbbbbbBbbccw.', 'bbbBBBB..bcbw.', 'bBB.......bw..', 'B.........w...', '............w.'],
  'ebb-0': ['.....wwww.....', '...wwcccbw....', '..wccbbBBbw...', '.wccbB..wBw...', '.wcbB....w....', 'wccbB.........', 'wcbbBB......BB', 'bbbbbbBBBBBBbb', '..............', '..yy..yy..yy..', '...yy..yy..yy.', '....yy..yy..yy', '...yy..yy..yy.', '..yy..yy..yy..'],
  'ebb-1': ['..........www.', '.........wccbw', '........wcbB.w', '.......wcbB...', '.....bbbcbB...', '....bcccbbb...', '...bccwccb....', '..bbccccbb....', '..bcccccb.....', '.bbcwwccb..v..', '.bcccccbb.vwv.', 'bbccwcbb..vvv.', 'bccccccb......', 'bbbbbbbb......'],
  'hammer-0': ['.xWWWWx.......', '.WWooWx.......', '.xWWWWx.......', '...lL.........', '...lL.........', '...lL....f....', '...lL...ox....', 'oo.lL..ooxx.o.', '.ooooooo.Lx.oo', 'LLLfofLLfoLLfo', 'lLLLLfffLLffLL', '.LLoLLLLoLLLoL', '..LL..LLL..LL.', '..............'],
  'hammer-1': ['....WWWWWW....', '..WWwwKwwxWW..', '.WwwwKKwwwxxx.', '.WwwwwKKwwwxx.', '.WwwwwwKwwwxx.', '.WwwKKKKfwwxx.', '.WwKKofKKwwxx.', '.WwwKfffKKwxx.', '..WwwKKKwKxx..', '..WwwwKwwwxx..', '...WwwKKwxx...', '....WwwKxx....', '.....WwKx.....', '......xx......'],
  'pillar-0': ['..............', '...f..........', '..fy..........', '..yyf.........', '.oyfo.........', '.oyfyo..f...f.', 'ooyfyo.fy...y.', 'oyffyo.yyo.oyo', 'oyfwfooyfyoofo', 'oyfwfoofwfoOoO', '.OooO..OoO....', 'oOOoOOoOOoOOoO', 'LLLLLLLLLLLLLL', '..............'],
  'pillar-1': ['......f.......', '.....fyf......', '.....yyy......', '....oyfyo.....', '....oyfyo.....', '...ooyffyo....', '...oyfwfyo....', '....ooooo.....', '......y.......', '.....yyy......', '....oyfyo.....', '...ooyffyoo...', '..ooyfwwfyoo..', '.OOOoooooOOOO.'],
  'slag-0': ['.f....y.....f.', '..y...f....y..', '...o..y...o...', 'y....fyf.....y', '.yo..ywy...oy.', '.....fwf......', '..o.oywyo.o...', '...ooywyoo....', '..oyyfwfyyoo..', '.oyyffwffyyoo.', '.oyfwwwwffyyo.', '.ooyyffffyyoO.', '..OooyyyyooO..', '....OOOOOO....'],
  'slag-1': ['..............', '..............', '....xxxx......', '..xxWWxxxx....', '..............', '...KKKoKKKK...', '.KKxxKooKxxKK.', '.KxxKKyyKKxxKK', 'oKKKKoffoKKKKo', 'oyoKKKyyKKKoyo', '.oKxxKKoKxxKoO', '.OoKKxxoKKKoO.', '..OOooooooOO..', '....OOOOOO....'],
  'tide-1': ['....wwwwwww...', '..wwccccccww..', '.wccbbbbbbccw.', '.wcbbBBBBBbcw.', 'wccbB...wBBbw.', 'wcbbB....wBbw.', 'wcbB......ww..', 'wcbB.....w....', 'wcbbB.........', 'wcbbBB........', 'wccbbBBB......', 'wccbbbBBBBB...', 'wcccbbbbBBBBBB', 'bbbbbbbbbbbbbB'],
  spirit: null, bolt: null, fireball: null, // 아래에서 effects.js의 그림을 쓴다
  // 전직
  swordsman: ['......w.......', '.....wWx......', '.....wWx......', '.....wWx......', '.....wWx......', '.....wWx......', '.....wWx......', '.....wWx......', '.....wWx......', '..yyyyyyyyY...', '..Y..yYY..Y...', '......l.......', '......L.......', '.....yYY......'],
  hunter: ['..........ggg.', '........ggggG.', '......gggggGG.', '.....ggggwgG..', '....gggwwgGG..', '...gggwggGG...', '...ggwggGG....', '..ggwggGG.....', '..gwggGG......', '..wGGG........', '.wW...........', 'wW............'],
  reaper: ['..xwwwwww.....', '..xrrrrwwww...', '..xRRRRrrrww..', '..x....RRrrw..', '..x......Rrw..', '..x.......Rrw.', '..x........Rw.', '..x.........w.', '..x...........', '..x...........', '..x...........', '..x...........', '..x...........', '..x...........'],
  nightlord: ['....vvvv......', '..vvvww....w..', '.vvww.........', '.vvw..........', 'vvww..........', 'vvw......w....', 'vvw...........', 'vvww.........w', '.vvww......wv.', '.vvvwwwwwwwvv.', '..vvvvvvvvvv..', '....vvvvvv....', '..............', '.V.VV.VV.VV.V.', '.VVVVVVVVVVVV.'],
  gale: ['....tttttt....', '..tttwwwtttt..', '.........ttt..', 'tttttt....tt..', '.wwwwttt.ttt..', '......tttt....', 'ttttttttttttt.', '..wwwwwwwwtttt', '...........ttt', '.tttttt....tt.', '....wwtttttt..', '..............', '..tttttttt....'],
  volt: ['..b...fyyyy..b', '.b...fyyyY..b.', '.b..fyyyY...b.', '...fyyyY......', 'b.fyyyY.....b.', '.fyyyyyyyy...b', '.YYYfyyyY.....', '...fyyyY..b...', 'b..fyyY....b..', '..fyyY...b....', '.bfyY.....b...', '.fyY..........', '.yY....b......', '.Y............'],
  spiritist: ['......tt......', '.....twwt.....', '..l.twwttt.l..', '..l.ttttTT.l..', '..ll.TttT.ll..', '...ll....ll...', '....llllll....', '.....lLL......', '..g..lLL......', '.gg..lLL..g...', '..ggglLLggg...', '.....lLL......', '.....lLL......', '.....lLL......'],
  marksman: ['...rrrrrr.....', '..rwwwwwwr....', '.rwwrrrrwwr...', 'rwwrwwwwrwwr..', 'rwrwwrrwwrwr..', 'rwrwrrrrwrwr..', 'rwrwrrrlwrwr..', 'rwrwwrrwlrwr..', 'rwwrwwwwrlwr..', '.rwwrrrrwwl...', '..rwwwwwwr.l.g', '...rrrrrr...lg', '...........ggg'],
  paladin: ['.....fyyY.....', '.....fyyY.....', '.w...fyyY...w.', '.....fyyY.....', 'ffffffyyyyyyyY', 'fyyyyyyyyyyyyY', 'yyyyyyyyyyyyYY', '.....fyyY.....', '.....fyyY.....', '.w...fyyY...w.', '.....fyyY.....', '.....fyyY.....', '.....YYYY.....'],
  guardian: ['yyyyyyyyyyyy', 'yWWWWWxxxxxY', 'yWWWWWxxxxxY', 'yWWrrrRRRxxY', 'yWWrrrRRRxxY', 'yWWWrrRRxxxY', 'yWWWrrRRxxxY', '.yWWWrRxxxY.', '.yWWWWxxxxY.', '..yWWWxxxY..', '...yWWxxY...', '....yyYY....'],
  tollkeeper: ['..........ff..', '.....vv....ff.', '....vyyv...ff.', '...vyffyv.ff..', '..vyffyyYvf...', '..vyfyyyYv....', '..vyfyyyYv....', '.vyffyyyYYv...', '.vyfyyyyYYv...', 'vyyyyyyyyYYv..', 'vYYYYYYYYYYv..', '.vvvvllvvvvv..', '....vLLv......', '.....vv.......'],
  mainspring: ['......OO......', '..OO.oooo.OO..', '..Ooooyyoooo..', '...oyyyyyyo...', '..ooyOOOOyoo..', '.ooyO.ff.Oyoo.', 'OoyyO.fwf.OyoO', 'OoyO.f..f.OyoO', '.ooyO.ffO.yoo.', '..ooyO...Oyo..', '...oyyOOyyyo..', '..Ooooyyoooo..', '..OO.oooo.OO..', '......OO......'],
  thornqueen: ['w............w', '.g..vvvvvv..g.', '.gGvVVVVVVvGg.', '..vVVvvvvVVv..', 'w.vVvVVVVvVvw.', '.GvVvVwwVvVvG.', '.gvVvVwVVvVvg.', '..vVvVVVvvVv..', 'w.vVVvvvVVVv.w', '.GGvVVVVVVvGG.', '..gGvvvvvvGg..', '.g..gGGGGg..g.', 'g....gGGg....g', '......Gg......'],
  pollinator: ['.....vvvv.....', '..vv.vVVv.vv..', '.vVVvvVVvvVVv.', '.vVVVvyyvVVVv.', '..vVvyffyvVv..', 'vvvvyfwwfyvvvv', 'vVVVyfwwfyVVVv', 'vvvvyffffyvvvv', '..vVvyffyvVv..', '.vVVVvyyvVVVv.', '.vVVvvVVvvVVv.', '..vv.vVVv.vv..', '.....vvvv..y..', '.y.........yy.'],
  tidequeen: ['w...w..w..w...', 'ww.www.wwwww..', 'wcwcwcwcwcw...', 'wccccccccccw..', '.wyyyyyyyyw...', '..............', '...wwww.......', '.wwccccww.....', 'wccbbbbccw....', 'wcbbBB.wbcw..w', 'ccbBB...wbccwc', 'bcbbBB...bbccb', 'BbccbbBBbbbbbB', '.BBbbbbbBBBB..'],
  abyssal: ['...tt....tt...', '..tTTt..tTTt..', '.tT..T..T..Tt.', '.tT....t...Tt.', '.tTT..ttt.TTt.', '..tTTtTTTtTt..', '...tTTwTwTT...', '....TwKwKwT...', '...tTTwTwTTt..', '.ttTTTTTTTTTt.', 'tTTtTTTTTTtTTt', 'tT..tTttTt..Tt', 'tT.tT.tT.Tt.Tt', '.tt.tt..tt.tt.'],
  pyro: null, storm: null, elementalist: null,
  // 메뉴
  play: ['w............w', 'wx..........xw', '.wx........xw.', '..wx......xw..', '...wx....xw...', '....wx..xw....', '.....wxxw.....', '......xx......', '.x...xwwx...x.', '..x.xw..wx.x..', '...xw....wx...', '..xxx....xxx..', '.xx..x..x..xx.', 'xx..........xx'],
  helm: ['.....wwww.....', '...wwwwxxx....', '..wwwwwxxxx...', '.wwwwwwxxxxx..', '.wwwwwwxxxxx..', '.wwwwwwxxxxx..', '.wKKKKwKKKKx..', '.wKKKKwKKKKx..', '.wwwwwwxxxxx..', '.wwwKwwxKxxx..', '.wwwwwwxxxxx..', '.wwwKwwxKxxx..', '..wwwwwxxxx...', '....wwwxx.....'].map(r => '.' + r.slice(0, 13)),
  map: ['..............', '.www......www.', '.wwwxx..wwwww.', '.wwwxxxxwwwww.', '.wwwxxxxwwKwK.', '.wKwxxxxwwwKw.', '.wwwxxKxwwKwK.', '.wKwxKxxwwwww.', '.wwKxxxxwwwww.', '.wwwxxxxwwwww.', '.wwwxxxxwwwww.', '.wwwwxxxxwwww.', '.www..xx..www.', '..............'],
  bag: ['....xx..xx....', '....wxxxxw....', '.....wwww.....', '....KKKKKK....', '.....wwww.....', '...wwwwwxxx...', '..wwwwKKxxxx..', '.wwwwKwwKxxxx.', '.wwwwKwwwxxxx.', '.wwwwwKKwxxxx.', '.wwwwwwwKxxxx.', '.wwwwKwwKxxxx.', '..wwwwKKxxxx..', '...wwwwxxxx...'],
  gear: ['.....wwww.....', '.....wwxx.....', '..ww.wwxx.xx..', '..wwwwwxxxxx..', '...wwwwxxxx...', 'wwwwwKKKKxxxxx', 'wwwwwK..Kxxxxx', 'wwwwwK..Kxxxxx', 'xxxxxKKKKxxxxx', '...wwwwxxxx...', '..wwwwwxxxxx..', '..ww.wwxx.xx..', '.....wwxx.....', '.....xxxx.....'],
  point: ['.....aa.....', '....abba....', '...abbbba...', '..abbwwbba..', '.abbwwwwbbc.', 'abbwwwbbbbbc', 'abbbwbbbbbcc', '.abbbbbbbcc.', '..abbbbbcc..', '...abbbcc...', '....abcc....', '.....cc.....'],
  cup: ['..wwwwwwwwww..', 'wwwwwwwxxxxxxx', 'w.wwwwwxxxxx.x', 'w.wwwwwxxxxx.x', 'ww.wwwwxxxx.xx', '.w.wwwwxxxx.x.', '..wwwwwxxxxx..', '....wwwxxx....', '.....wwxx.....', '......wx......', '......wx......', '....wwwxxx....', '...wwwwxxxx...', '...KKKKKKKK...', '..wwwwwxxxxx..'],
  party: ['.....wwww.....', '....wwwxxx....', '....wKwxKx....', '....wwwxxx....', '.ww..wwxx..xx.', 'wwwx.....wxxxx', 'wKKx.wwx.wKKxx', 'wwwxwwwxxwxxxx', '.wxwwwwxxxxxx.', '....wwwxxx....', 'wwwxwwwxxxwxxx', 'wwwxwwwxxxwxxx', 'wwwxwwwxxxwxxx', 'wwwxwwwxxxwxxx'],
  event: ['......ww......', '......ww......', '.....wwxx.....', '.....wwxx.....', '....wwwxxx....', 'wwwwwwwxxxxxxx', '.wwwwwKKxxxxx.', '..wwwKKKKxxx..', '...wwwKKxxx...', '...wwwwxxxx...', '..wwwwwxxxxx..', '..wwww..xxxx..', '.www......xxx.', '.w..........x.'],
  coin: ['....yyyy....', '..yyffffyy..', '.yffyyyyYYy.', '.yfyyffyyYY.', 'yfyyfyyyYyYY', 'yfyyfyyyYyYY', 'yfyyfyyyYyYY', 'yfyyfyyyYyYY', '.yyyyYYyyYY.', '.yYyyyyyYYY.', '..YYYYYYYY..', '....YYYY....'],
  lock: ['....wwww....', '...wx..xx...', '...w....x...', '...w....x...', '.wwwwwwwxxx.', '.wwwwwwwxxx.', '.wwwwKKxxxx.', '.wwwwKKxxxx.', '.wwwwwKxxxx.', '.wwwwwKxxxx.', '.wwwwwwwxxx.'],
  // 대시와 방패 돌진
  dagger: ['...........ww.', '..........wWx.', '.........wWx..', '........wWx...', '...ww..wWx....', '..wWx.yWx.....', '.wWx...yY.....', 'yWx...l.yY....', '.yY..r........', 'l.yY..........', 'r.............'],
  brand: ['......KK......', '.....KyyK.....', '....KyyyyK....', '...KyywwyyK...', '..KyywrrwyyK..', '.KyywrrrrwyyK.', '.KyywrrrrwyyK.', '..KyywrrwyyK..', '...KyywwyyK...', '....KyyyyK....', '.....KyyK.....', '......KK......'],
  shade: ['.........www..', 'rr......wwWx..', '..rrr..wwWx...', '......wwWx....', 'rrrr.wwWx.....', '...ryyWx......', '....yyyx......', 'rrr..ylyy.....', '...rl..yy.....', '..rl..........', 'rrr...........'],
  shadowlord: ['..v...v...v...', '..Vv.vVv.vV...', '..VVVVVVVVV...', '..KKKKKKKKK...', '.KVVKKKKKKKK..', '.KVKKKKKKKKK..', '.KKKvKKKvKKK..', '.KKKvKKKvKKK..', '.KKKKKKKKKKK..', '.rrrrrrrrrrR..', 'rrRrrrrrrrRRR.', 'r..VVrrrVVV...', '..VVVVrVVVVV..'],
  phantom: ['.w..........w.', '.wp........pw.', '..wp......pw..', '..wpr....rpw..', '...wpr..rpw...', '....wprrpw....', '.....wyyw.....', '.....yyyy.....', '....rpwwpr....', '...rpw..wpr...', '.xxpw....wpxx.', '..xx......xx..', '.l.x......x.l.', 'l............l'],
  dash: ['......ww......', '......www.....', 'cccc..wwww....', '......wwwww...', '.ccccccwwwww..', '........wwwww.', 'cccccc...wwwww', '........wwwww.', '.ccccccwwwww..', '......wwwww...', 'cccc..wwww....', '......www.....', '......ww......'],
  charge: ['.....yyyyyyyy.', '.....yWWWxxxY.', 'cccc.yWWWxxxY.', '.....yWrrRRxY.', '.ccc.yWrrRRxY.', '.....yWWrRxxY.', 'cccc.yWWrRxxY.', '.....yWWWxxxY.', '.ccc..yWWxxY..', '......yWWxxY..', '.......yWxY...', '........yY....'],
};
// 이미 있는 그림을 쓰는 아이콘
const BORROW = { spirit: 'spirit', bolt: 'bolt', fireball: 'fireball', gem: 'gem', soul: 'soul', silver: 'silver', basic: 'basic', fine: 'fine', best: 'best' };
// 액티브 아이템 (growth.js)
Object.assign(ICONS, {
  'item-heal': ['....llll....', '....LllL....', '....WwwW....', '.....ww.....', '....WwwW....', '..WW.gg.WW..', '.W.gggggg.W.', 'W.ggwwgggg.W', 'WggwwggggGgW', 'WggwggwggGgW', 'WggggwwwgGGW', 'WgggggwgGGGW', '.WgggGGGGGW.', '..WWWWWWWW..'],
  'item-magnet': ['.wwww....wwww.', '.wWWx....wWWx.', '.wWWx....wWWx.', '.rrrR....rrrR.', '.rprR....rprR.', '.rprR....rprR.', '.rprR....rprR.', '.rprrR..rrprR.', '.rrprrrrrprrR.', '..rrpppppprR..', '...rrrrrrRR...', '.....RRRR.....'],
  'item-guard': ['......ff......', '......ff......', '.....fyyf.....', '.....fyyf.....', 'fffffyyyyfffff', '.fyyyywwyyyyf.', '..fyywwwwyyf..', '...fywwwwyf...', '...fyywwyyf...', '..fyyyyyyyyf..', '..fyyyffyyyf..', '.fyyff..ffyyf.', '.fff......fff.'],
  'item-shield': ['....WWWWWWWWW.', '....WBBBBBBBx.', 'wwwwwwwwwBBBx.', 'wbbbbcbbwBBBx.', 'wbbbbcbbwBBBx.', 'wbccccccwBBBx.', 'wbbbbcbbwBBx..', 'wbbbbcbbwBBx..', '.wbbbcbwBBx...', '.wbbbcbwBx....', '..wbbbw.x.....', '...wbw........', '....w.........'],
  'item-boots': ['.....ttttt....', '.....tTTTt....', 'ww...llllL....', '.www.llllL....', '..wwwllllL....', 'ww..wllllL....', '.wwwwllllL....', '...wwllllll...', '.....llllllll.', '.....lllllllll', '.....LLLLLLLLL', '.....WW..WWWWW'],
  'item-glass': ['yyyyyyyyyyyy', '.YYYYYYYYYY.', '.c........c.', '.c.ffffff.c.', '..cffffffc..', '...cffffc...', '....cffc....', '....cffc....', '...c.ff.c...', '..c..ff..c..', '.c..ffff..c.', '.c.ffffff.c.', '.YYYYYYYYYY.', 'yyyyyyyyyyyy'],
  'item-horn': ['...........YY.', '..........Yyyo', '........wwYyoo', '......wwwsYyO.', '....wwwssSYY..', '...wwwssSS....', '..wwrrSSS.....', '.wwwrrSS......', '.wwssSS.......', 'Ywwss.........', 'YY.S..........'],
});
Object.assign(ICONS, { pyro: ICONS.flame, storm: ICONS.electric, elementalist: ICONS.orbs });

// 아이콘을 svg 안에 넣을 네모들로 바꾼다. 같은 색이 이어지면 하나로 합친다
function iconOf(key) {
  const from = BORROW[key] && EFFECTS[BORROW[key]], art = from ? from.art : ICONS[key], ink = from ? from.ink : ICON_INK;
  const w = Math.max(...art.map(r => r.length)), size = Math.max(16, w), left = Math.floor((size - w) / 2), top = Math.floor((size - art.length) / 2), out = [];
  art.forEach((row, y) => {
    for (let x = 0, n; x < row.length; x += n) {
      for (n = 1; row[x + n] === row[x];) n++;
      if (row[x] !== '.') out.push(`<rect x="${(left + x) * 16 / size}" y="${(top + y) * 16 / size}" width="${n * 16 / size}" height="${16 / size}" fill="${ink[row[x]]}"/>`);
    }
  });
  return out.join('');
}

// 잠긴 캐릭터의 카드에 두르는 사슬과 자물쇠. 사슬 두 줄이 가운데에서 엇갈리고 그 위에 자물쇠가 달린다
let chainArt = null;
function chains() {
  const W = 140, H = 90, make = () => Object.assign(document.createElement('canvas'), { width: W, height: H });
  if (!chainArt) {
    chainArt = make();
    const g = chainArt.getContext('2d'), dot = (x, y, c) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); };
    const draw = (inside) => { // 어두운 외곽선을 먼저, 그 위에 색을 칠한다
      const list = [];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = inside(x, y); if (c) list.push([x, y, c]); }
      for (const [x, y] of list) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) dot(x + i, y + j, '#0a0a0c');
      for (const p of list) dot(...p);
    };
    for (const side of [1, -1]) draw((x, y) => {
      const c = Math.cos(.56), n = Math.sin(.56) * side, dx = x - W / 2 + .5, dy = y - H / 2 + .5;
      const along = dx * c + dy * n, off = dy * c - dx * n, at = ((along % 10) + 10) % 10;
      if (Math.abs(at - 8) < 2.6 && Math.abs(off) < .8) return '#8d8d94'; // 옆으로 선 고리
      const ring = ((at - 3.5) / 3.7) ** 2 + (off / 2.6) ** 2;
      return ring < 1.05 && ring > .36 ? (off < 0 ? '#e4e4e8' : '#a0a0a8') : null; // 앞을 보는 고리
    });
    const lock = ICONS.lock, tone = { w: '#f2f2f5', x: '#a0a0a8', K: '#17171a' }, left = (W - 12) / 2, top = (H - lock.length) / 2 | 0;
    draw((x, y) => tone[lock[y - top]?.[x - left]]);
  }
  const copy = make(), box = Object.assign(document.createElement('span'), { className: 'chain' });
  copy.getContext('2d').drawImage(chainArt, 0, 0);
  box.setAttribute('aria-hidden', 'true');
  box.append(copy);
  return box;
}
