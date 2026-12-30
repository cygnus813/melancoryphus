// 캐릭터 도트 그림. 글자 한 개가 픽셀 한 개이고, 글자마다 색이 정해져 있다. '.'은 빈 칸
const DOT = 2.5;                     // 픽셀 한 개의 크기(게임 거리)
const GRID = { w: 26, h: 28, x: 6 }; // 몸 그림 칸: 몸 너비 14에 양옆 여백 6씩, 발은 맨 아래 줄

const INK = { s: '#f8cfae', S: '#eab48e', K: '#17131c', m: '#c9765e', p: '#f5a793', w: '#ffffff', W: '#c3d6e6', x: '#93aac4', y: '#f7c948', Y: '#d99a2b',
  l: '#7a4a2c', L: '#5a3421', d: '#3a2a2c', g: '#b9c6d6', G: '#dbe5ee', q: '#8b9bb3', o: '#ff9a2e', O: '#f2602a', f: '#ffe07a', c: '#5fd6ff' };
const FLAT = 'KwcmfwsS'; // 질감을 넣지 않는 색

// 전직하면 cloth의 세 글자(밝은 색, 중간 색, 어두운 색)가 이 색으로 바뀌고, 관이나 깃털이 붙는다
const RANK = {
  power:    { cloth: ['#7f9ff0', '#3f63c4', '#28448e'], hat: 'crown' },
  swift:    { cloth: ['#86cf78', '#459a55', '#2c6c3c'], hat: 'feather' },
  holy:     { cloth: ['#fff8e2', '#f1e2b8', '#cdb27c'], hat: 'crown' },
  fire:     { cloth: ['#ffa45c', '#e8562a', '#a82f18'] },
  electric: { cloth: ['#a9e4ff', '#43a8f0', '#2469b8'], hat: 'band' },
  prism:    { cloth: ['#f3c6ff', '#d07fe8', '#8f4bb8'] },
  reaper:   { cloth: ['#f0647e', '#b02a48', '#74162f'], weapon: 'scythe', hand: [8, 16] }, // 대검 대신 낫을 든다
  necro:    { cloth: ["#4c6a68", "#2b3d42", "#19242b"], hat: 'bone', weapon: 'skull', hand: [7, 14] },
  puppet:   { cloth: ["#ff9cc0", "#d9558c", "#9c3262"], hat: 'tophat', weapon: 'goldcross', hand: [7.5, 14] },
  cryo:     { cloth: ['#7fc4f7', '#3f86d2', '#28589c'], hat: 'ice', weapon: 'crystal', hand: [8, 16] },
  dance:    { cloth: ['#ffffff', '#dfe7f4', '#a3b2cf'], weapon: 'ring', hand: [8, 16], two: true }, // 양손에 고리칼을 든다
  plague:   { cloth: ['#a07ad0', '#6a4696', '#432a66'], hat: 'thorns', weapon: 'censer' , hand: [8, 16] },
  alchemy:  { cloth: ['#fff3d6', '#e8c98c', '#b88f50'], weapon: 'trio', hand: [8, 16] },
  shadow:   { cloth: ['#7f7cf0', '#4340b0', '#262468'], ink: { t: '#b9b4ff', i: '#2b2a52', I: '#4a4890', j: '#1b1a38', k: '#0f0e22' }, hat: 'gloom', weapon: 'shadowblade', hand: [8, 16], two: 'reverse' },
  phantom:  { cloth: ['#f4f3f8', '#bcbccb', '#80829a'], ink: { i: '#c9c9d8', I: '#ffffff', j: '#8a8ca4', k: '#2a1a26' }, weapon: 'phantomblade', hand: [8, 16], two: 'reverse' },
  // 마르타의 전직. 달래는 탈마다 모습이 있다 (dallae.js의 MASKS)
  graveyard: { cloth: ['#4f8c84', '#2f5a58', '#1a3838'], ink: { r: '#7ae0c8' } },
  farewell: { cloth: ['#ffffff', '#d8d2e4', '#a49cb8'], ink: { w: '#3a3048', W: '#221a2c', r: '#ffd75e' } },
  bridemask: { cloth: ['#74d488', '#3aa860', '#1f7040'], ink: { b: '#d83a4c', B: '#f4707a' }, hat: 'brideface' },
  noblemask: { cloth: ['#ffffff', '#e8ecf4', '#a8b4cc'], ink: { b: '#5c7cb0', B: '#88a8d8' }, hat: 'nobleface' },
  jester:   { cloth: ['#ffe07a', '#ffb52e', '#c87a1c'], ink: { b: '#c8323c', B: '#ee5a56' } },
  jesterBride: { cloth: ['#ffe07a', '#ffb52e', '#c87a1c'], ink: { b: '#c8323c', B: '#ee5a56' }, hat: 'brideface' },
  jesterNoble: { cloth: ['#ffe07a', '#ffb52e', '#c87a1c'], ink: { b: '#c8323c', B: '#ee5a56' }, hat: 'nobleface' },
  oni:      { cloth: ['#4c4264', '#2a2438', '#16121f'], ink: { m: '#3c62b0', M: '#26407c', t: '#7aa4f0', b: '#3c1c50', B: '#643488', w: '#ffe07a', W: '#c89a3a' }, hat: 'onihorn' },
  myriad:   { cloth: ['#d8ac48', '#8a6a24', '#5a4214'], ink: { r: '#f4ecd8', R: '#bdb090' }, hat: 'laurel', weapon: 'goldblade', hand: [8, 13], two: true },
  titan:    { cloth: ['#a83c48', '#6a2030', '#3c1220'], ink: { r: '#3a3a48', R: '#1e1e2a' }, hat: 'visor', weapon: 'kingblade', hand: [8, 15], two: true },
  forge:    { cloth: ['#ff9a4a', '#a83a1c', '#5a1c14'], hat: 'blaze', weapon: 'lavamaul', hand: [8, 16] },
  anvil:    { cloth: ['#d8dce6', '#8a90a4', '#545a6e'], hat: 'iron', weapon: 'anvilmaul', hand: [8, 16] },
  night:    { cloth: ['#e6e0ff', '#9d92d6', '#6a5fa6'], hat: 'dark' },
  midnight: { cloth: ['#5a74d8', '#2c3c94', '#182258'], hat: 'moon', weapon: 'belfry', hand: [8, 16] },
  spring:   { cloth: ['#ffc46a', '#d9822e', '#9a5218'], hat: 'cog', weapon: 'gearstaff', hand: [8, 16] },
  thorn:    { cloth: ['#5f9a4c', '#33662f', '#1e4220'], hat: 'briar', weapon: 'rosewhip', hand: [8, 16] },
  pollen:   { cloth: ['#ffe9a0', '#e0b84c', '#a87e28'], hat: 'posy', weapon: 'pollenrod', hand: [8, 16] },
  tide:     { cloth: ['#ffffff', '#cfeaff', '#8fbfe8'], hat: 'crest', weapon: 'shellstaff', hand: [8, 16] },
  abyss:    { cloth: ['#3f6f8f', '#1c3a56', '#0e2036'], hat: 'horns', weapon: 'krakenstaff', hand: [8, 16] },
  wind:     { cloth: ['#9af0dc', '#3fbfa8', '#278070'], weapon: 'wand', hand: [7, 16] }, // 활 대신 정령 지팡이를 든다
};
const HAT = { brideface: [2, 5, 'hwwwwwwwwj', 'wwwwwwwwwW', 'wkkkwwkkkW', 'wwwwwwwwwW', 'wiiwwwwiiW', 'wwwwiiwwwW', 'wwwwiiwwWW', '.wwwwwwWW.'], nobleface: [0, 0, '....kkkkkk....', '....kkkkkk....', '....kkkkkk....', '.kkkkkkkkkkkk.', '..............', '..hooooooooj..', '..okkkookkkO..', '..oOkOooOkOO..', '..ooooOOoooO..', '..ooooOOoooO..', '..okooooookO..', '..ookkkkkkOO..', '...owwwwwOO...'], onihorn: [2, 1, 'y........y', 'yy......yy', '.yhhhhhhy.'], laurel: [2, 1, 'y........y', 'yY......Yy', '.yYyyyyYy.'], visor: [2, 1, '...gGGq...', '.gGGGGGqq.', 'gGyyyyyyqq'], blaze: [4, -2, '..f..f', '.of.fo', '.oyfyo', 'oyffyo'], iron: [4, 0, 'G.yy.q', 'GGyygq'], moon: [9, -1, '.ff.', 'ff..', 'ff.f', '.ff.'], cog: [4, -1, 'y.yy.y', 'yYyYyY'], briar: [2, -1, '..v....v..', 'g.gvggvg.g', 'GgGGgGGgGg'], posy: [5, -2, '.ff.', 'fYYf', 'fYYf', '.ff.'], crest: [3, 1, 'w.wccw.w', 'wcwccwcw'], horns: [1, -2, 'V..........V', 'VV........VV', '.vV......Vv.', '..v......v..'],
  gloom: [4, -2, '1..1..1', '2.121.2', '3223223'], thorns: [3, -2, 't...t..t', 'tuuTuuTu', 'uTtTuTtT'], ice: [3, -2, 'w..w...w', 'wc.wc.wc', 'wcwwccwc'], bone: [2, -2, 'g..gg..g', 'gG.gG.gq', 'GgGgGgqq'], tophat: [2, -5, '..kkkkk.', '..kVkkk.', '..kVkkk.', '..yyyyY.', 'kkkkkkkk'], dark: [4, -1, 'V.PP.V', 'VPVVPV'], crown: [4, -1, 'y.yy.y', 'yyyyyy'], feather: [9, -3, '...f', '..ff', '.ff.', 'fY..'], band: [2, 3, 'cccccccccc'] };

// 몸: 너비 14. legs는 다리가 시작하는 줄, hip은 허리 줄(이 위가 숨 쉬고 기운다), arm은 왼팔의 첫 줄과 끝 줄
// tail은 몸 뒤로 날리는 것 [칸, 줄, 그림], hand는 무기를 쥔 손의 자리 [몸 가운데에서 몇 칸, 줄], top은 관을 쓰는 줄
const HEROES = {
  johnson: { weapon: 'sword', legs: 19, hip: 16, arm: [13, 15], hand: [8, 15], top: 0, cloth: 'erR',
    ink: { h: '#7d4c2c', H: '#9a6238', b: '#6a3f27', n: '#39426b', e: '#f0605a', r: '#d63a3f', R: '#b3262f' }, body: [
    '....h..hh.h...',
    '...hHhHHhhhh..',
    '..hHHHHhhhhh..',
    '.hhHHhhhhhhhh.',
    '..hHhhhshhhh..',
    '..hhshsssshh..',
    '..hssKssKssh..',
    '..hssKssKssh..',
    '..bssssssssb..',
    '..bbssmmssbb..',
    '...bbbbbbbb...',
    '..erreerrrrr..',
    '.GGrrrrrrRggq.',
    'RGgGGrrRGgggqR',
    'RggGGGGGggqgqR',
    'RssLLLyyLLLssR',
    'RssnnnyynnnssR',
    'RRnnnnnnnnnnRR',
    'RR.nnn..nnn.RR',
    'R..Ggg..Ggg..R',
    '...ggq..ggq...',
    '...ddd..ddd...'] },
  nick: { weapon: 'katana', legs: 19, hip: 17, arm: [13, 17], hand: [8, 16], top: 0, cloth: 'ijJ', tail: [[-3, 11, 'jjjjj'], [-4, 12, 'ijjjjJ'], [-3, 13, 'jJJ']],
    ink: { h: '#f2c34e', H: '#ffe08a', b: '#2f5fc4', B: '#4a80e6', n: '#23408c', k: '#2b2c44', i: '#ffe07a', j: '#f7c948', J: '#d99a2b' }, body: [
    '...h.hh..h....',
    '..hhHhhHhhh.h.',
    '.hhHHHHHhhhhh.',
    '..hHHHHhhhhhh.',
    '.hhHHhhhshhh..',
    '..hhhshssshh..',
    '..hssKssKssh..',
    '..hssKssKssh..',
    '...ssssssss...',
    '...sssmmsss...',
    '....ssssss....',
    '..ijjjjjjjjJ..',
    '.bjjijjjjjJJn.',
    'bBbjBBjJgbbbnn',
    'bBbBBgjJgbbbbn',
    'bbyBBgjJgbbybn',
    'sslllYYllllLss',
    'ssbbbbnnbbbnss',
    '.bbbbn..nbbbn.',
    '.y.kkk..kkk.y.',
    '...BBb..BBb...',
    '...bbn..bbn...'] },
  jaina: { weapon: 'staff', legs: 0, hip: 17, arm: [14, 18], hand: [8, 18], top: 0, cloth: 'Uuv',
    ink: { h: '#d8482e', H: '#f0703c', U: '#9a5cc8', u: '#7a3fa8', v: '#59297f', r: '#d63a3f', R: '#b3262f' }, body: [
    '...uUu........',
    '...uUUuu......',
    '....uUUuuu....',
    '...uUUUuuuv...',
    '...yyyyyryY...',
    '.UUUUuuuuuuvv.',
    'uuuuvvvvvvvvvv',
    '..hHhhhhhhhh..',
    '..hHhshsshhh..',
    '..HhsKssKshh..',
    '..HhsKssKshh..',
    '..Hhpssssphh..',
    '..HhssmmssHh..',
    '.hHhhsssshhHh.',
    '.hUurryrrRuvh.',
    'hHUUurrrRuuvhh',
    'hUUuuuryRuuuvh',
    'hUuyyyrryyyuvh',
    'hssUuurrRuuvss',
    '.hUUuurrRuuvh.',
    '..UUuurrRuuv..',
    '.UUUuurrRuuvv.',
    '.UUuuurrRuuuv.',
    '.yYyyYyyYyyYy.'] },
  eleanor: { weapon: 'bow', legs: 19, hip: 16, arm: [14, 16], hand: [10.5, 14], top: 0, cloth: 'Aat',
    ink: { h: '#d3e28e', H: '#edf5b8', A: '#48b981', a: '#2f9a68', t: '#1f7350', W: '#e9eeec', w: '#d2dcdc', c: '#48e0a8' }, body: [
    '.....hhhh.....',
    '...hhHHhhhh...',
    '..hhHHHhhhhh..',
    '..hHHHhhhhhh..',
    '..hyyyycyyyh..',
    '..hHhssssshh..',
    'sshsKssKsshhss',
    '.shsKssKsshhs.',
    '..hpsssssphh..',
    '..hhssmmsshh..',
    '..hHhssssHhh..',
    '.hHaaAAAaahhh.',
    '.hAAaayyaaaah.',
    'hHAaAAAaaaatHh',
    'hWWAAAaaaattwh',
    'hWWllllyllLwwh',
    '.ssAAaaaaatss.',
    '..AAAaaaaaat..',
    '..yyAyyayyty..',
    '...WWx..WWx...',
    '...lll..lll...',
    '...lLL..lLL...'] },
  // 메리: 흰 도자기 피부의 인형 소녀. 머리색은 h(가운데), H(밝은 쪽), j(어두운 쪽). 은빛 머리로 바꾸려면 #8f96ad, #bcc3d4, #686f88
  iris: { weapon: 'ring', legs: 20, hip: 17, arm: [14, 16], hand: [8, 16], top: 2, cloth: 'Aan', toss: true, tail: [[-2, 11, 'ww'], [-3, 12, 'www'], [-4, 13, 'wwwW'], [-4, 14, 'wwwWW'], [-4, 15, 'wwWWx'], [-4, 16, 'ewWWWx'], [-3, 17, 'eWWWWx'], [-2, 18, 'xWWWx']],
    ink: { h: '#c6d1e3', H: '#f1f6fd', j: '#94a5c4', A: '#b4e6fc', a: '#74c0ea', n: '#4a8fc4', k: '#3d4d6e', e: '#8fd0f2', W: '#d6e2f0', x: '#a9bcd6' }, body: [
    '.ww........wW.',
    '.wew......weW.',
    '.weewwwwwweeW.',
    '.wwwwwwwwwwWW.',
    'wwwwwwwwwwwWWx',
    'wwWhhHhhhhhWWx',
    'wwhHHhhshhhhWx',
    'wwhsshsssshhWx',
    'wWhssKssKsshWx',
    '.WhssKssKsshx.',
    '.WhpssssssphW.',
    '..WhssmmsshW..',
    '...wwwwwwwW...',
    '.AAwWwwwWwaan.',
    'AAaawwccwWaann',
    'AaaaAawwaaaann',
    'ssAaaaaaaaanss',
    '..qqqqGGqqqq..',
    '..AAaaaaaaan..',
    '..wWwWwWwWwW..',
    '...kkk..kkk...',
    '...Www..Www...'] },
  // 모르텐: 부리 가면과 챙 넓은 모자. over는 몸 밖으로 나온 모자챙과 부리 [칸, 줄, 그림]
  corvo: { weapon: 'flask', legs: 21, hip: 16, arm: [14, 17], hand: [8, 16], top: 0, cloth: 'Aan',
    ink: { A: '#646883', a: '#42455c', n: '#2c2e40', b: '#f0e6cb', B: '#cdbb92', v: '#94805a', t: '#c6ff3d', T: '#79d42a', u: '#3f8f22', i: '#3a3b4e', I: '#5a5d78', j: '#262736' },
    over: [[-2, 5, 'ii'], [14, 5, 'jj'], [-1, 6, 'j'], [14, 6, 'j'], [5, 10, 'bbbbbbbB'], [4, 11, 'bbwwbbbbbbB'], [5, 12, 'vBBbbbKbbbbB'], [7, 13, 'vvvBBbbbbBv'], [12, 14, 'vvBBBv'], [16, 15, 'vv']], body: [
    '....iiiiii....',
    '...iIIiiiij...',
    '...iIiiiiij...',
    '...iIiiiijj...',
    '...ttTTTTuu...',
    'iiIIIiiiiiijjj',
    '.jjjjjjjjjjjj.',
    '..bKKKbKKKbB..',
    '..bKtKbKtKbB..',
    '..bKtKbKtKBB..',
    '..bbbbbbbbBB..',
    '..nbbbbbbbBn..',
    '..Anbbbbbvnn..',
    '.AAaaaaaaaann.',
    'AAaaaaaaaaaann',
    'AaaaaaGaaaaann',
    'lLaaaanaaaannL',
    'lLllllyylllLlL',
    '..Aaaanaaaan..',
    '..AaaanaaaTn..',
    '.AAa.anaa.nnn.',
    '...lL....lL...'] },
  // 녹스: 검은 두건과 해진 붉은 목도리. 왼손 단검은 거꾸로 쥔다
  nox: { weapon: 'fang', two: 'reverse', march: true, legs: 20, hip: 17, arm: [13, 16], hand: [8, 16], top: 0, cloth: 'Aan', tail: [[-1, 10, 'er'], [-2, 11, 'eerr'], [-4, 12, 'eerrrR'], [-4, 13, 'errRRR'], [-4, 14, 'rrRrr'], [-4, 15, 'R.err'], [-3, 16, 'errR'], [-4, 17, 'errR'], [-4, 18, 'rR'], [-4, 19, 'R']],
    ink: { A: '#5c617c', a: '#3a3d54', n: '#252739', k: '#14141f', i: '#3f4259', I: '#666b88', j: '#292b3d', t: '#ff4a4a', e: '#ff6a5e', r: '#e02c3a', R: '#9c1a30', '1': '#dcd8ff', '2': '#8f86ff', '3': '#4a3fc4' }, body: [
    '.....iii......',
    '...iIIIiii....',
    '..iIIIiiiiij..',
    '.iIIIiiiiiijj.',
    '.iIIiiiiiiijj.',
    '.iIikkkkkkijj.',
    '.iIkkkkkkkkjj.',
    '.iikktkktkkjj.',
    '.iikktkktkkjj.',
    '.iikkkkkkkkjj.',
    '.ieerrrrrrrRj.',
    'eeerrrrrrrrrRR',
    '.erreerrrrRRR.',
    '.AAarrrrRRann.',
    'AAaaaarRaaaann',
    'AaaqaaaaaaqGnn',
    'ssaaqaaaaqaass',
    '..lllqGGqlll..',
    '..Aaanaanaan..',
    '..Aaan..naan..',
    '..qqq....qqq..',
    '..kkk....kkk..'] },
  // 루벤: 태엽 장식 모자와 외알 안경, 가슴의 시계
  ruben: { weapon: 'windkey', legs: 20, hip: 17, arm: [14, 16], hand: [8, 16], top: 1, cloth: 'Aan',
    ink: { s:'#efc6a2', S:'#c89a78', h:'#c9a24a', H:'#f0d080', j:'#8e6c2c', a:'#4c3a2c', A:'#705840', n:'#32261e', y:'#ffd75e', Y:'#c98a2b', w:'#f6eedc', W:'#c8bca0', k:'#1e1814', c:'#7ae0e8' }, body: [
    '..............',
    '....jjjjjj....',
    '...jyYyYyYj...',
    '..jHHhhhhhhj..',
    '..hHhhhhhhhj..',
    '..hhhshhshhj..',
    '..hhssssssjj..',
    '..hYYYssKssj..',
    '..hYcYYYKssj..',
    '..hYYYssssshh.',
    '..hhssssssjj..',
    '...hsswwssj...',
    '...wwwAAwww...',
    '.AAawwAnwwann.',
    'AAaaayyyyaaann',
    'AaaaywwkwyaAnn',
    'ssaaywkkwyaass',
    '..Aaywwwwyan..',
    '..Aaayyyyaan..',
    '..Aan.aa.aan..',
    '...nnn..nnn...',
    '...kkk..kkk...'] },
  // 멜리사: 머리에 핀 식인꽃 두 송이와 덩굴 치마
  melissa: { weapon: 'sprout', legs: 21, hip: 17, arm: [14, 16], hand: [8, 16], top: 0, cloth: 'Aan',
    ink: { v: '#dcb8ff', g: '#8cc454', G: '#4f8f3a', s:'#e8c8a4', S:'#bf9872', h:'#5a8f3c', H:'#8cc454', j:'#3a6430', a:'#7a4a6a', A:'#a06a90', n:'#523048', r:'#a86cf0', R:'#6c3cb8', y:'#ffd75e', b:'#6a4a30', k:'#2a2018', w:'#fff0f0' }, body: [
    '..rr....rr....',
    '.rRyr..rRyr...',
    '..rrhhhhrrh...',
    '..hHHhhhhhhj..',
    '.hHHhhhhhhhhj.',
    '.hHhhhhhhhhhj.',
    '.hhhhshhshhhj.',
    '.hhssssssssjj.',
    '.hhssKssKsshj.',
    '.hhssKssKsshj.',
    '.hHssssssssjj.',
    '..hhssSSsshj..',
    '.hHhAssssahhj.',
    '.hAAaaaaaannj.',
    'AAaahaaaahaann',
    'AaaaahaahaaAnn',
    'ssabbbbbbbbass',
    '..Aahaaaahan..',
    '.AahHaaaahHan.',
    '.AaahaaaahAan.',
    'hAahaahaahaahj',
    '...kkk..kkk...'] },
  // 네리사: 산호 뿔과 진주 관, 물결 치마
  nerissa: { weapon: 'trident', legs: 0, hip: 17, arm: [15, 16], hand: [8, 16], top: 0, cloth: 'Aan',
    ink: { v: '#5fd6c8', V: '#1f8f9a', s:'#a8dcd4', S:'#78b4b4', h:'#2f6fc4', H:'#6ab0f0', j:'#1e4888', a:'#1f8f9a', A:'#4cc8c8', n:'#135e6e', w:'#f4fbff', W:'#a8d8f0', r:'#ff8a7a', y:'#ffe6a8', k:'#12303e' }, body: [
    '...r......r...',
    '...rr.rr.rr...',
    '...yyyyyyyy...',
    '..hHHhhhhhhj..',
    '.hHHhhhhhhhhj.',
    '.hHhhhshhshhj.',
    '.hhhsssssshhj.',
    'AhhssKssKsshjn',
    'AhhssKssKsshjn',
    '.hhssssssssjj.',
    '.hHhssSSsshhj.',
    'hHhhhssssshhjj',
    'hHhAyyyyyyahjj',
    'hhAAaaaaaannhj',
    'hAAaaawwaaannj',
    '.AaaaawwaaaAn.',
    'ssaaaaaaaaaass',
    '.AaAaaAaaAaan.',
    '.AaaAaaAaaAan.',
    'Aaaaaaaaaaaann',
    'wWwwWwwWwwWwwW',
    '.w..w...w..w..'] },
  // 군터: 뿔, 이마에 올린 보안경, 불씨 같은 수염, 가죽 앞치마
  gunter: { weapon: 'maul', legs: 20, hip: 17, arm: [12, 17], hand: [8, 16], top: 0, cloth: 'Aan',
    ink: { s: '#c97a58', S: '#9c553c', H: '#e8d8b8', J: '#a08a68', A: '#8a5a3a', a: '#5f3a26', n: '#3c2418', o: '#f2682a', O: '#b83a1c', f: '#ffc24a', y: '#fff0a8', g: '#8b93a6', q: '#565c70', u: '#3a3038', k: '#1c1618' }, body: [
    '.H..........H.',
    '.HJ........JH.',
    '.HJJsssssSJJH.',
    '..JsssssssSJ..',
    '..gyfgaagyfq..',
    '..sssssssssS..',
    '..sssKssKssS..',
    '..sssKssKssS..',
    '..oossssssSO..',
    '..ooossssoOO..',
    '..ofoooooofO..',
    '.sofyfoofyfOS.',
    'sssofyffyfoOSS',
    'ssSaoffyfoOaSS',
    'ssSAaoffoOanSS',
    'gGqAaaooOaanGq',
    'ssSAaaaaaaanss',
    'ssSAafyyfaanss',
    '..uAaafyaaanu.',
    '..uAaaaaaaanu.',
    '..uuuu..uuuu..',
    '..kkkk..kkkk..'] },
  // 마르타: 실크해트, 단발, 레이스 달린 검은 드레스
  marta: { weapon: 'chain', hip: 17, arm: [12, 17], hand: [6, 16], top: 0, cloth: 'Aan',
    ink: { s:'#f0e4ea', S:'#c6b0c0', h:'#2c2434', H:'#54465e', j:'#1a1420', a:'#3a3048', A:'#5c4c70', n:'#221a2c', w:'#f8f4fc', W:'#bdb2cc', r:'#a83248', y:'#ffd75e', Y:'#b9862e', k:'#141018' }, body: [
    '....kkkkkk....',
    '....kHkkkk....',
    '....kHkkkk....',
    '....rrrrrr....',
    '.kkkkkkkkkkkk.',
    '..hHHhhhhhhj..',
    '.hHHhhhhhhhhj.',
    '.hHhhssssshhj.',
    '.hhhsssssshhj.',
    '.hhssKssKsshj.',
    '.hhssKssKsshj.',
    '.hhssssssSshj.',
    '.hh.ssSSss.hj.',
    '...wwwyywww...',
    '.AAaawwwwaann.',
    'AAaaaayyaaaann',
    'AaaaaaaaaaaAnn',
    'wwaaaayyaaaaWW',
    'ssAaaaaaaaanss',
    '.AAaaaaaaaann.',
    '.AaaaaaaaaaAn.',
    'wWwWwWwWwWwWwW'] },
  // 달래: 상투, 붉은 저고리, 길게 늘어진 흰 소매. 얼굴은 탈이다
  dallae: { weapon: 'dancefan', legs: 21, hip: 17, arm: [14, 19], hand: [8, 17], top: 0, cloth: 'Aan',
    ink: { s: '#f2cba8', S: '#cf9f7c', h: '#22202a', H: '#48445a', j: '#14121a', m: '#b5623c', M: '#8a4026', t: '#e08a5a', a: '#c8323c', A: '#ee5a56', n: '#8a1e30', b: '#2f62b8', B: '#5a92e0', w: '#ffffff', W: '#ccd2e4', y: '#ffd75e', k: '#1a1420', i: '#e0444c', o: '#e8b878', O: '#b5804c' }, body: [
    '......hh......',
    '.....hHHh.....',
    '......aa......',
    '...hhhhhhhj...',
    '..hHHhhhhhhj..',
    '..hmmmmmmmmj..',
    '..mtttmmtttM..',
    '..mkkkmmkkkM..',
    '..mmkmttmkmM..',
    '..mtmmttmmtM..',
    '..mmkkkkkkmM..',
    '..mMkwwwwkMM..',
    '...mMkkkkMM...',
    '..AAawwwwaan..',
    '.AAaaawwaaann.',
    'wwAaaawaaaanWW',
    'wwbbbbybbbbbWW',
    'wwBbbbybbbbbWW',
    'wwBbbbbbbbbbWW',
    'wwBbbbbbbbbbWW',
    'w.BBbbbbbbbb.W',
    '...www..www...'] },
  // 오르반: 잿빛 머리, 붉은 목도리, 낡은 외투. 두 자루의 칼이 어깨 옆에 떠 있다
  orban: { weapon: 'gravesword', two: true, toss: true, legs: 19, hip: 17, arm: [12, 17], hand: [8, 13], top: 0, cloth: 'Aan',
    ink: { s: '#eec6a6', S: '#c4967a', h: '#aeb6c6', H: '#e6ecf4', j: '#78829a', a: '#2f4a54', A: '#4a7480', n: '#1c2e38', r: '#c23a3a', R: '#842430', b: '#5a4030', k: '#1a1a22' }, body: [
    '....hhhhhh....',
    '...hHHhhhhj...',
    '..hHHhhhhhhj..',
    '..hHhhhhhhhj..',
    '.hHhhhhshhhhj.',
    '.hhhhsshhsshj.',
    '.hhhssssssshj.',
    '..hssKssKssj..',
    '..hssKssKssj..',
    '..hssssssSsj..',
    '...sssSSsss...',
    '..rrrrrrrrRR..',
    '.rrrrrrrrrrRR.',
    'AAarrRRrraRann',
    'AaaaabbaaaaRRn',
    'AaaaabyaaaannR',
    'ssaaaabbaaanss',
    '.Aaabbyybbaan.',
    '.Aaaaaaaaaann.',
    'Aa.akkk.kkka.n',
    'a...kkk..kkk..',
    '...bbbb.bbbb..'] },
  mary: { weapon: 'cross', legs: 0, hip: 16, arm: [15, 16], hand: [7.5, 14], top: 0, cloth: 'Aan',
    ink: { s: '#f4f4fa', t: '#cfcde0', c: '#8a87a3', e: '#e0243c', m: '#a01c30', h: '#2b2733', H: '#4a4559', j: '#1a1721', A: '#b53a50', a: '#8a2338', n: '#5e1628', k: '#2a1c28', V: '#d9558c' }, body: [
    '....hhhhh.....',
    '..hhHHHhhAhA..',
    '.hhHHHHhhhnh..',
    '.hHHHhhhhAhAj.',
    '.hHHhhhhhhhhj.',
    '.hHhhhhhhhhhj.',
    '.hHssKssKcshj.',
    '.hHssKsseschj.',
    '.hHstsssscchj.',
    '.hHsssmmssshj.',
    '.hHstsssstshj.',
    '.hHwWkkkkWwhj.',
    '.hHAawkkwanhj.',
    '.hHaaakkaaahjn',
    '.hhAaakkaanhWW',
    '.WWkkkkkkkkn..',
    '.ssAaakkaan...',
    '..AAaaaaaaan..',
    '.AAaaaAaaaann.',
    '.AaaaAaaanaan.',
    'AAaaaaaaaaaann',
    'wWwWwWwWwWwWwW'] },
  lena: { weapon: 'greatsword', legs: 19, hip: 17, arm: [13, 16], hand: [8, 16], top: 0, cloth: 'PVv',
    ink: { h: '#eebb45', H: '#ffe293', j: '#c98d2c', a: '#39324a', A: '#574d70', n: '#262031', P: '#a673e0', V: '#713ab0', v: '#512480', u: '#3b1a60' }, body: [
    '....hhhhh.....',
    '..hhHHHhhhh...',
    '.hhHHHHhhhhh..',
    '.hHHHHhhhhhhh.',
    '.hHHhhhhhhhhh.',
    '.hHhhssshhhhh.',
    '.hHssKssKsshh.',
    '.hHssKssKsshh.',
    '.hHsssssssshh.',
    '.hHhssmmsshhh.',
    'hhHhhsssshhhhj',
    'hHPVvAAaavvhhj',
    'hPVVvAaaavvuhj',
    'hVvvAAPVaavuuj',
    'hAanAaVvaanaaj',
    'hAannnPVnnnaaj',
    'hssAaaVvaansss',
    'hPVvaaVvaaPVuj',
    '.hVva.vu.avuj.',
    '...Aaa..Aan...',
    '...PVv..PVv...',
    '...ann..ann...'] },
  gareth: { weapon: 'lance', legs: 21, hip: 18, arm: [14, 19], hand: [8, 17], top: 5, cloth: 'Bbn',
    ink: { h: '#34303f', H: '#262330', B: '#69a0f5', b: '#3a72d8', n: '#2650a4' }, body: [
    '......BB......',
    '.....BBbb.....',
    '....BBbbbb....',
    '...GGBbbgqq...',
    '..GGGGbgggqq..',
    '..GGGggggggq..',
    '..GyyyyyyyYq..',
    '..GhsssssshY..',
    '..GhsKssKshq..',
    '..GhsKssKshq..',
    '..ghssssssHq..',
    '..ghssmmsshq..',
    '...ghssssHq...',
    '.GGGyyyyyyggq.',
    'GGGgbBBbbnggqq',
    'GGgGbByybngggq',
    'yYygbyyyynyYyY',
    'ggGgbByybnggqq',
    'ggLyyyyyyyyLgq',
    'gg.gbBBbbng.gq',
    '...GbBbbbnq...',
    '...Ggq..Ggq...',
    '...ggq..ggq...',
    '...qqq..qqq...'] },
};

// 무기: 위를 향하게 세워 그린다(활은 오른쪽을 향한다). 쥔 손까지 무기 그림에 들어 있다
// grip은 손의 자리 [칸, 줄], swing은 휘두르거나 찌를 때의 크기
const WEAPONS = {
  windkey: { grip: [3, 13], ink: { k: '#5a3a14' }, art: ['.yy.yy.', 'yfYyfYy', 'yY.y.Yy', 'yYy.yYY', '.YYyYY.', '...y...', '...yY..', '...yY..', '...yY..', '...yY..', '...yY..', '...yY..', '..ssS..', '..ssS..', '...yY..', '...yYy.', '...yYYy', '...yYy.'] },
  belfry: { grip: [3, 14], ink: { v: '#5a74d8', V: '#2c3c94' }, art: ['..fyY..', '.yvvvY.', '.y.f.Y.', '.yfyyY.', '.yfyyY.', 'yfyyyYY', 'yyyyYYY', '...K...', '..vVV..', '...V...', '...V...', '...V...', '...V...', '..ssS..', '..ssS..', '...V...', '...V...', '...V...', '...V...'] },
  gearstaff: { grip: [4, 14], ink: { l: '#8a5a2a', L: '#5a3718' }, art: ['...yy....', '.y.yy.y..', '.yyffyyY.', '..fYYfy..', 'yyfY.YfYY', 'yyfY.YfYY', '..yYYyY..', '.YyyyYYY.', '.Y.yY.Y..', '...yY....', '...lL....', '...lL....', '...lL....', '...ssS...', '...ssS...', '...lL....', '...lL....', '...lL....', '...yY....'] },
  chain: { grip: [1, 1], ink: { g: '#c6cedc', q: '#7c8598' }, art: ['.ss.', '.ss.', '.gg.', 'g..q', 'g..q', '.qq.', '.gg.', 'g..q', '.qq.'] },
  dancefan: { grip: [4, 8], swing: 1.35, ink: { r: '#ee5a56', R: '#c8323c', l: '#8a5a3a' }, art: ['..wwwww..', '.wrwrwrw.', 'wrwrwrwrw', 'wrRwRwRrw', '.wRwRwRw.', '..wRwRw..', '...lRl...', '....l....', '...ss....', '...ss....'] },
  gravesword: { grip: [2, 5], ink: { g: '#c6d2e0', G: '#ffffff', q: '#8294ae', y: '#ffd75e', Y: '#b9862e', b: '#5a4030' }, art: ['..y..', '..b..', '..b..', 'yyyYY', '.GGg.', ...Array(6).fill('.Ggq.'), '..g..'] },
  goldblade: { grip: [2, 5], ink: { g: '#ffe6a0', G: '#fffbe8', q: '#d8a83c', y: '#ffffff', Y: '#e0c068', b: '#8a3a2a' }, art: ['..y..', '.ybY.', '..b..', 'yyyYY', '.GGg.', ...Array(7).fill('.Ggq.'), '..g..'] },
  kingblade: { grip: [3, 6], ink: { g: '#b8bccc', G: '#eef0f8', q: '#6a6e84', y: '#e0a83c', Y: '#8a5a1c', b: '#3a1c28', r: '#c23a3a' }, art: ['..yYY..', '...b...', '...b...', 'yyyyyYY', '.GGrgq.', ...Array(8).fill('.GGggq.'), '..Ggq..', '...g...'] },
  maul: { grip: [3.5, 14], swing: 1.35, ink: { s: '#c97a58', S: '#9c553c', o: '#f2682a', f: '#ffc24a', q: '#565c70', g: '#8b93a6', G: '#c3cad8' }, art: ['..yyyY..', 'GGGGgggq', 'GggggggqX'.slice(0, 7) + 'q', 'GgoffoqQ'.slice(0, 7) + 'q', 'GgoffoqQ'.slice(0, 7) + 'q', 'Gggggggq', 'gqqqqqqq', '..yyyY..', ...Array(5).fill('...lL...'), '..ssS...', '..ssS...', ...Array(4).fill('...lL...'), '...yY...'] },
  lavamaul: { grip: [3.5, 14], swing: 1.35, ink: { s: '#c97a58', S: '#9c553c', o: '#f2682a', O: '#b83a1c', f: '#ffc24a', w: '#fff6c8', k: '#3a2020', K: '#2a1416' }, art: ['.o.oo.o.', 'kkkkkkkk', 'kofkofkk', 'ofwfofok', 'kofwwfok', 'kkofkofk', 'kkkkkkkK', '..oOoO..', ...Array(5).fill('...kK...'), '..ssS...', '..ssS...', ...Array(4).fill('...kK...'), '...oO...'] },
  anvilmaul: { grip: [3.5, 14], swing: 1.35, ink: { s: '#c97a58', S: '#9c553c', a: '#8a90a4', A: '#d8dce6', n: '#545a6e' }, art: ['wAAAAAAw', 'AAAaaaan', 'wyyyyyYn', 'AaaaaaaN'.slice(0, 7) + 'n', 'AaaaaaaN'.slice(0, 7) + 'n', 'wyyyyyYn', 'Aaaaaann', 'annnnnnn', ...Array(5).fill('...lL...'), '..ssS...', '..ssS...', ...Array(4).fill('...lL...'), '...yY...'] },
  sprout: { grip: [2, 11], ink: { g: '#8cc454', G: '#4f8f3a', r: '#a86cf0', R: '#6c3cb8' }, art: ['.rr...', 'rRRr..', 'rKKRr.', '.rRr.g', '..G.gG', 'gGG.G.', '.gGG..', '..GG..', '..G...', '..GG..', '.ssS..', '.ssS..', '..GG..', '..G...', '.GG...', '..G...'] },
  rosewhip: { grip: [3, 13], ink: { g: '#7cb84c', G: '#33662f', r: '#d8b4ff', R: '#9a54e8', u: '#5a2a98' }, art: ['..rrr...', '.rRRRu..', 'rRruRRu.', 'rRuuRRu.', '.uRRRu..', '..uuu..g', 'g..G..gG', 'gG.Gg.G.', '.GGG.g..', '...GG...', '.g.G....', '..GGg...', '..ssS...', '..ssS...', '...G.g..', '.g.GG...', '..GG....', '...Gg...', '...G....'] },
  pollenrod: { grip: [3, 12], ink: { v: '#dcb8ff', V: '#9a54e8', G: '#4f8f3a', g: '#8cc454' }, art: ['..vvv..', '.vVvVv.', 'vVfyfVv', 'vvyYyvv', 'vVfyfVv', '.vVvVv.', '..vvv..', '...G.g.', '.g.GG..', '..GG...', '...G...', '..ssS..', '..ssS..', '...G...', '...Gg..', '...G...', '...G...'] },
  trident: { grip: [3, 13], ink: { s: '#a8dcd4', S: '#78b4b4', c: '#9fe4ff', a: '#4cc8c8', A: '#1f8f9a', r: '#ff8a7a' }, art: ['w..w..w', 'w..w..w', 'wc.w.cw', 'wc.w.cw', 'cc.c.cc', '.ccacc.', '..aaA..', '...A...', '...aA..', '...aA..', '...aA..', '...aA..', '..ssS..', '..ssS..', '...aA..', '...aA..', '...aA..', '...aA..', '...rr..'] },
  shellstaff: { grip: [3, 13], ink: { s: '#a8dcd4', S: '#78b4b4', c: '#cfeaff', x: '#7fb4e8', a: '#ffe6a8', A: '#d9b46a' }, art: ['..www..', '.wcwcw.', 'wcxwxcw', 'wcxwxcw', 'cxcwcxc', '.xcwcx.', '..xwx..', '..aaA..', '...a...', '...aA..', '...aA..', '...aA..', '..ssS..', '..ssS..', '...aA..', '...aA..', '...aA..', '...aA..', '...AA..'] },
  krakenstaff: { grip: [3, 14], ink: { s: '#a8dcd4', S: '#78b4b4', c: '#8ff0e0', v: '#1f8f9a', V: '#10404e', a: '#3f6f8f', A: '#1c3a56' }, art: ['.vV.....', 'vV..vvV.', 'vV.vV.vV', 'vVv.c.vV', '.vVccc.V', '..vccwV.', '..vVccV.', '...vVV..', '...aA...', '...aAv..', '..vaA...', '...aA...', '...aA...', '..ssS...', '..ssS...', '...aA...', '...aAv..', '..vaA...', '...aA...', '...AA...'] },
  fang: { grip: [3, 7], ink: { r: '#e02c3a' }, art: ['..w..', '.wG..', '.wGq.', '.wGq.', '.wGq.', '.wGq.', 'yyyYY', '.ss..', '..r..'] },
  shadowblade: { grip: [3, 8], ink: { v: '#dcd8ff', V: '#8f86ff', u: '#4a3fc4' }, art: ['..v..', '.vV..', '.vVu.', '.vVu.', 'vvVuu', '.vVu.', '.vVu.', 'uVVVu', '.ss..', '..V..'] },
  phantomblade: { grip: [3, 11], ink: { t: '#ff4a4a', T: '#ffb0a4', r: '#e02c3a', R: '#9c1a30' }, art: ['..w..', '..w..', '.wT..', '.wT..', ...Array(6).fill('.wTt.'), 'GGGqq', '.ss..', '..R..'] },
  flask: { grip: [2, 3], ink: { g: '#d8f0dc', G: '#a9cdb4', t: '#c6ff3d', T: '#79d42a', u: '#3f8f22' }, art: ['..lLL..', '..gwG..', '..gtG..', 'llgTG..', '.gttTG.', 'gtwtTTG', 'gtwTTTG', 'gtTTtuG', 'gTtTuuG', '.GGGGG.'] },
  censer: { grip: [2, 1], ink: { G: '#dbe5ee', t: '#c6ff3d', T: '#79d42a', u: '#3f8f22' }, art: ['...G...', 'llll...', '...G...', '...q...', '..yYy..', '.yYYYY.', 'yYtYtYY', 'YttTtTY', 'YtTtTuY', '.YYYYY.', '..tYT..', '.t..T..', '..T..u.'] },
  trio: { grip: [3, 4], ink: { g: '#d8f0dc', G: '#a9cdb4', r: '#ff6a3a', R: '#c93524', e: '#8be4ff', E: '#3f9fe0', H: '#fff0b0', D: '#e8bd4a' }, art: ['.ll.....ll.', '.gG.ll..gG.', '.gG.gG..gG.', 'grRGgGgeEG.', 'lwrRgGgweEG', 'grrRGgeeeEG', 'gRRRHHDeEEG', '.GGgwHDDGG.', '..gHHHDDG..', '..gHDDDDG..', '...GGGGG...'] },
  ring: { grip: [1, 5], ink: { W: '#cfeaf8', x: '#7fb9de', c: '#5fd6ff' }, art: ['...wwwW..c', '.cwwWWWWc.', '.ww....Wc.', 'wwW....WWx', 'wW......Wx', 'ss......Wx', 'wWW....Wxx', '.cW....xx.', '.cWWxxxxc.', 'c..Wxxx..c'] },
  crystal: { grip: [1, 6], ink: { W: '#bfe9ff', x: '#5a9fe0', c: '#3f7fd6' }, art: ['.....ww.....', '.w..wWWx..w.', '..wwWWWWxW..', '..wW....Wx..', '.wW......Wx.', 'wWW......WWx', 'ssW......WWx', '.wW......Wx.', '..WW....Wx..', '..WxWWWxxx..', '.x..WWxx..x.', '.....xx.....'] },
  sword: { grip: [2, 15], swing: 1.35, art: ['..w.', ...Array(11).fill('.wW.'), '.wx.', 'yyyY', '.ss.', '.ss.', '.Yy.'] },
  katana: { grip: [2, 12], swing: 1.5, art: ['...w.', 'c..wW', '..cwW', '..wW.', '..wWc', 'c.wW.', '.wW..', '.wW.c', '.wx..', '.wx..', 'yyYY.', '.ss..', '.ss..', '.LL..'] },
  staff: { grip: [3, 15], art: ['..o...', '.fo...', '.fwoO.', '.owfO.', 'yOfoOy', 'Yy..yY', '.YyyY.', '..yY..', ...Array(6).fill('..lL..'), '..ss..', '..ss..', ...Array(5).fill('..lL..')] },
  bow: { grip: [3.5, 8.5], art: ['yY...', 'xyY..', 'x.yY.', 'x..y.', 'x..y.', 'x..yY', 'x..yY', 'x..lL', 'WWWsL', 'x..lL', 'x..yY', 'x..yY', 'x..y.', 'x..y.', 'x.yY.', 'xyY..', 'yY...'] },
  wand: { grip: [2.5, 11], ink: { a: '#3fbf9c', b: '#7cebc8', c: '#c4fbe8', w: '#ffffff', v: '#6fcf72' }, art: ['..bb..', '.bwcb.', '.bcca.', 'l.ba.l', 'lL..lL', '.lllL.', '..lL.v', '..lLv.', 'v.lL..', '.vlL..', '..lL..', '..ss..', '..ss..', '..lL..', '..lL..', '..lL..', '...L..'] },
  cross: { grip: [0.5, 1], ink: { s: '#f4f4fa', t: '#e9c9ff', h: '#cf5140', b: '#ecd3a8', u: '#6f8dd6' }, art: ['llllLLL', 'ss.t..t', '...t..t', '...t..t', '...hhhh', '...KbbK', '...bbbb', '...uuuu', '...b..b'] },
  goldcross: { grip: [0.5, 1], ink: { s: '#f4f4fa', t: '#ffc4e0', h: '#ffd56a', b: '#ecd3a8', u: '#7f62c9' }, art: ['yyyyYYY', 'ss.t..t', '...t..t', '...t..t', '...hhhh', '...KbbK', '...bbbb', '...uuuu', '...b..b'] },
  skull: { grip: [1, 12], ink: { s: '#f4f4fa', z: '#5cf0b0', v: '#3a3340', V: '#564b60' }, art: ['.GGGGg.', 'GGggggq', 'GKzgKzq', 'GKKgKKq', '.ggKgq.', '.gKgKq.', '..Vv...', '.VVvv..', '..Vv...', '..Vv...', '..Vv...', '..Vv...', '.sss...', '..Vv...', '..Vv...', '..Vv...', '..Vv...', '..Vv...', '..Vv...', '..Vv...'] },
  greatsword: { grip: [3, 21], swing: 1.2, ink: { P: '#a673e0', V: '#713ab0', A: '#574d70', n: '#262031' }, art: ['.w....', '.wP...', '.wPV..', ...Array(14).fill('.wPVx.'), 'AAAAAn', 'PAPVPn', '..nn..', '..ss..', '..ss..', '..nn..', '..PV..'] },
  scythe: { grip: [2, 19], swing: 1.2, ink: { r: '#f0647e', R: '#a02642', a: '#574d70', n: '#2f2740' }, art: ['.anwwww....', '.anRrrrww..', '.anRRRrrrw.', '.an...RRrw.', '.an.....Rrw', '.an......Rw', '.an.......w', ...Array(11).fill('.an........'), '.ss........', '.ss........', ...Array(5).fill('.an........')] },
  lance: { grip: [3, 19], swing: 1.5, ink: { b: '#3a72d8', n: '#2650a4' }, art: ['..w...', '..w...', ...Array(3).fill('..wx..'), '..bn..', '..wx..', '..wx..', '.wWx..', '.wWx..', '.bbn..', '.wWx..', '.wWWx.', '.wWWx.', '.bbnn.', '.wWWx.', 'yyyyYY', '.yyYY.', '..gq..', '..gq..', '..lL..', '..lL..', '..yY..'] },
};

// 동작. lift: 드는 다리(-1 왼쪽, 1 오른쪽), dip: 숨 쉬며 내려앉는 칸, lean: 기우는 칸, wide: 다리를 벌리는 칸, sway: 옷자락이 흔들리는 칸, swing: 무기 든 손을 몸에서 뗀다
const POSES = {
  stand: {}, breathe: { dip: 1 },
  stepL: { lift: -1, sway: 1 }, stepR: { lift: 1, sway: -1 },
  ready: { lean: -1, wide: 1, swing: true }, strike: { lean: 1, wide: 1, arm: 1, sway: -1, swing: true },
  toss: { lean: 1, wide: 1, arm: 1, sway: -1 }, // 무기를 던져 빈손이 보인다 (toss가 있는 캐릭터만)
};
const WALK = ['stepL', 'stand', 'stepR', 'stand'];

// 던지는 무기. 날아갈 때 손이 있던 자리를 채우는 색
const THROWN = { ring: 'w', crystal: 'w' };

// 지금 든 무기와 쥔 손의 자리
const heldBy = (id, look) => RANK[look]?.weapon ? RANK[look] : HEROES[id];

const tint = (hex, k) => '#' + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('');
// 글자를 색으로 바꾼다. 면마다 아주 약한 색 차이를 넣는다
function shade(ch, ink, x, y, rows) {
  const color = ink[ch] || INK[ch], n = Math.abs(Math.sin((x >> 1) * 12.99 + (y >> 1) * 78.23) * 437.58) % 1;
  return FLAT.includes(ch) && !ink[ch] ? color : tint(color, (n < .25 ? .955 : n > .75 ? 1.045 : 1) - .05 * y / rows);
}
// 한 동작의 픽셀 목록 [칸, 줄, 색]. 줄은 맨 아래가 0이고 위로 갈수록 커진다
// 의상을 입으면 전직해도 옷은 의상 그대로이고, 무기와 머리 장식이 바뀐다. 모자나 뿔이 있는 의상은 머리 장식을 쓰지 않는다
const capped = costume => !!costume?.over.some(([, y]) => y < 1);
function heroDots(id, look, pose, costume) {
  const h = HEROES[id], rank = RANK[look], ink = { ...h.ink, ...costume?.ink }, last = h.body.length - 1, mid = 7;
  const { lift = 0, dip = 0, lean = 0, wide = 0, arm = 0, sway = 0, swing } = POSES[pose];
  if (rank && !costume) [...h.cloth].forEach((ch, i) => { ink[ch] = rank.cloth[i]; });
  if (!costume) Object.assign(ink, rank?.ink);
  const low = [], high = [];
  const put = (list, x, y, ch, dx = 0, dy = 0) => list.push([x + dx, last - y + dy, shade(ch, ink, x + 4, y + 4, last)]);
  for (const [x, y, ...rows] of costume?.back || []) rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') put(low, x + i, y + j, ch, lean, -dip + (sway ? 1 : 0)); })); // 날개와 자루는 걸을 때 함께 흔들린다
  for (const [x, y, art] of h.tail || []) [...art].forEach((ch, i) => ch !== '.' && put(low, x + i, y, ch, lean, i < 3 ? sway : 0));
  const cell = (ch, x, y) => {
    if (ch === '.') return;
    const right = x >= mid, up = y < h.hip;
    if (h.legs && y >= h.legs && x > 1 && x < 12) return put(low, x, y, ch, right ? wide : -wide, lift === (right ? 1 : -1) ? 1 : 0);
    if (!h.legs && y > last - 3) return put(low, x, y, ch, y > last - 2 ? sway || (right ? wide : -wide) : 0); // 치맛자락
    if (swing && x > 11 && y >= h.arm[0] && 'sS'.includes(ch)) return; // 무기를 휘두르는 손은 무기 그림에 있다
    const hand = x < 2 && y >= h.arm[0] && y <= h.arm[1] ? arm + (lift > 0 ? 1 : 0) : 0;
    put(up ? high : low, x, y, ch, up ? lean : 0, (up ? -dip : 0) + hand);
  };
  h.body.forEach((row, y) => [...row].forEach((ch, x) => cell(ch, x, y)));
  for (const [x, y, ...rows] of [...h.over || [], ...costume?.over || []]) rows.forEach((row, j) => [...row].forEach((ch, i) => cell(ch, x + i, y + j)));
  if (rank?.hat && !capped(costume)) { const [x, y, ...art] = HAT[rank.hat]; art.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') put(high, x + i, h.top + y + j, ch, lean, -dip); })); }
  return [...low, ...high];
}
const weaponDots = (key, dye, bare) => (dye?.art || WEAPONS[key].art).map(r => bare ? r.replace(/s/g, THROWN[key]) : r).flatMap((row, y) => [...row].flatMap((ch, x) => ch === '.' ? [] : [[x, y, shade(ch, { ...WEAPONS[key].ink, ...dye?.ink }, x, y, 40)]]));

// 그림을 만든다: 캐릭터와 전직마다 모든 동작, 무기, 메뉴에 쓰는 전신 그림
const dotAt = (g, x, y, color) => { g.fillStyle = color; g.fillRect(x * DOT, y * DOT, DOT, DOT); };
function heroTextures(s) {
  for (const key in WEAPONS) weaponTexture(s, key);
  for (const id in HEROES) for (const look of ['', ...promotionsOf(id, CONFIG.characters[id].job).map(j => CONFIG.promotions[j].look)]) heroLook(s, id, look);
}
// 의상을 입었을 때 무기의 색과 모양. 전직해서 받은 다른 무기는 장식(TRIM)만 의상의 색을 따른다
const TRIM = { dancefan: 'rR', goldblade: 'gyY', kingblade: 'ryY', anvilmaul: 'yY', lavamaul: 'wfo', belfry: 'fyY', gearstaff: 'fyY', rosewhip: 'rRu', pollenrod: 'fyY', shellstaff: 'wcx', krakenstaff: 'cvV',  scythe: 'rR', skull: 'z', goldcross: 'tu', crystal: 'Wxc', ring: 'Wxc', wand: 'cba', censer: 'tTu', shadowblade: 'vVu', phantomblade: 'Tt' }; // 밝은 색부터
const GLOWING = ['censer', 'shadowblade', 'phantomblade']; // 스킬과 같은 색으로 빛나는 무기. 공격 이펙트가 바뀌는 의상에서만 바뀐다
function dyeOf(id, key, costume) {
  if (!costume) return null;
  if (HEROES[id].weapon === key) return costume.weapon || costume.art ? { ink: costume.weapon, art: costume.art } : null;
  const { cloth, ink } = HEROES[id], tones = costume.fx ? [2, 1, 0].map(i => '#' + costume.fx.ink[i].toString(16).padStart(6, '0')) : [...cloth].map(ch => costume.ink[ch] || ink[ch] || INK[ch]);
  return TRIM[key] && (costume.fx || !GLOWING.includes(key)) ? { ink: Object.fromEntries([...TRIM[key]].map((ch, i) => [ch, tones[i]])) } : null;
}
// 무기 그림의 이름. 의상이 무기의 색이나 모양을 바꾸면 따로 만든다
function weaponTexture(s, key, costume, id, bare) {
  const dye = dyeOf(id, key, costume), name = (dye ? `${key}@${id}-${costume.id}` : key) + (bare ? '-fly' : ''), { art } = WEAPONS[key];
  if (!s.textures.exists(name)) texture(s, name, art[0].length * DOT, art.length * DOT, g => { for (const [x, y, c] of weaponDots(key, dye, bare)) dotAt(g, x, y, c); });
  return name;
}
// 캐릭터, 전직 모습, 의상 한 벌의 그림을 만들고 이름을 돌려준다. 이미 있으면 이름만 돌려준다
function heroLook(s, id, look = '', costume) {
  const h = HEROES[id], name = id + CONFIG.characters[id].job + look + (costume ? '@' + costume.id : '');
  if (s.textures.exists(name)) return name;
  for (const pose in POSES) if (pose !== 'toss' || h.toss) texture(s, `${name}-${pose}`, GRID.w * DOT, GRID.h * DOT, g => { for (const [x, y, c] of heroDots(id, look, pose, costume)) dotAt(g, x + GRID.x, GRID.h - 1 - y, c); });
  const { weapon, hand, two } = heldBy(id, look), { grip } = WEAPONS[weapon], left = 7 + hand[0] - grip[0], top = h.body.length - 1 - hand[1] + grip[1];
  const dye = dyeOf(id, weapon, costume);
  const tool = weaponDots(weapon, dye).map(([x, y, c]) => [x + Math.round(left), Math.round(top) - y, c]);
  const all = [...heroDots(id, look, 'stand', costume), ...tool, ...(two ? tool.map(([x, y, c]) => [13 - x, two === 'reverse' ? 2 * (h.body.length - 1 - hand[1]) - y : y, c]) : [])];
  const xs = all.map(d => d[0]), ys = all.map(d => d[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  texture(s, name, (Math.max(...xs) - x0 + 1) * DOT, (y1 - y0 + 1) * DOT, g => { for (const [x, y, c] of all) dotAt(g, x - x0, y1 - y, c); });
  return name;
}

// 지금 상황에 맞는 동작을 고른다
function poseOf(s) {
  const p = s.player, act = s.swing || s.jab || s.spin;
  if (p.fall) return 'stand';
  if (act) return act.age < .035 ? 'ready' : 'strike';
  if (p.cast && HEROES[s.who].toss) return 'toss';
  if (p.cast && !(p.walk && HEROES[s.who].march)) return p.cast > .2 ? 'ready' : 'strike';
  if (p.dash) return 'strike';
  if (p.walk) return WALK[Math.floor(p.walk / (Math.PI / 2)) % 4];
  return s.time_ % 1.2 < .7 ? 'stand' : 'breathe';
}
