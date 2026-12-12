// Pixel patterns for the travel collection. One letter represents one texel.
// The palette and the outer ink line are shared across the set.
const inks = {
  K: '201622', d: '502732', r: '954635', s: 'c27b43', t: 'ebb560', p: 'ffde93', w: 'fff6d1',
  a: '8d2332', l: 'd33631', o: 'fb722c', j: 'ffac28', y: 'ffe558',
  B: '273047', b: '475372', u: '768ea3', c: '99c7cc', i: 'cbf1e8', W: 'ffffff',
  f: '21504b', e: '398852', g: '83be44', h: 'daea5c', n: '71f6b0', m: '25beb3'
};

const patterns = [null,
  // 折角的便笺
  `
.wwwwwwwwwwpp
wppwwwwpwwwwst
wpwwwwwwwwwpswt
wpprsssswwppswwt
wpwwwwwwwwppsssss
wpprssppswwwwppps
wpwwwwwwwwwpppppt
.pwwwwwprwwwwpppt
wpwwwegedppwpppts
wpwwggerrrwwppppt
wppwwrstssrppppts
wpwprsssrsrrpppts
wppwwdtjjsrppptts
tppwwwrsjrrppptts
tppttppprppptttts
stpttttpttttttssr
.rssrrsssssssrrr`,
  // 黄铜马牌
  `
.......pwt
......pw.ts
.....pwyyjjs
..pwyyjjjjjjjjs
pwyyjjjjjjjjjjjjs
wyjjjjKjsrrjjjjjs
wyjjjjKKKKKrrjjjs
wyjjjKjKKKKKrrjjs
wyjjKKKKKKKKKrrjs
pyjKKKKKKKKKKrrjs
.pjKKjjjKKKKKKjs
.pjjjjjKKKKKKKjs
..pjjjKKKKKKKjjs
..syjjjjjjjjjjs
...sjjjsssssjs
....ssjjjjjjs
.....ssjjjjs
.......sjs
........s`,
  // 熄灭的松枝
  `
..............c
.............iu
..............cc
...........b...u
.........c....u
....i.....u
.....c....u...ub
.....u.c..bc.ulo
.....uc.u.uuojlK
......bbubbllKb
...u...cutrKK
....ccurssKK..uuc
.....bbttdrKccc
......tstruu
..u..ttss..uu
...utrss.....u
..tssrd
.tssrd
prrrd
.rrd`,
  // 秋叶路书
  `
...pyyyyyyyyyyyys
..wjrsrrrrrrrrrras
.ppdfffffffefeffds
.pjrfeeeeeeeeeefds
.psdfefeejyeeeefds
.psdfeeeejyeeeefds
.pjdfejeyyjjeeyfds
.psdfeoyyjjjyyefds
.psdfeoojyjjjoefds
.psdfeejjyoooeeeds
.pjdfeoooyooleefds
.psdfeeeoyeeoeefds
.psdfeeejeeeeeefds
.pjrrrrrrrrrrrraas
.prsssssssssssssas
.sswwwwpppppppptsd
.sppptppllapppptsd
.rrrsssslldsssssrd
........l.a`,
  // 结冰的路绳
  `
....WWiiWWWWii
..WiiiWcciiiccm
.Wcmccuucmcccmuu
.Wstuispuitscists
iyjsriysriescijrr
itsrtyjrrtiysmjjsr
.cjssrrsssrtrmsrrs
.ptstsr...ssrisstr
.tsrtr.....ssrsssr
.pjryr.....strstsr
.tsrssr...tyrstrsr
.srtrysrrrtprsrrsr
.stsrrspyysrrsstsr
.srrptrrrrssptssr
..psrsyytttssrrr
.ptssrrrrrrrr
.tsr
.ysr
..s`,
  // 银色门铭
  `
.......W
.....Wiiic
...Wiiucuiic
..Wicbbibbuic
.WcbBBiWiBBbuc
.iubBbiwibBBbc
icbBiBBiBBiBBuc
icBiBBBBBBBicbc
WiWcBiBiBiBcWib
cwiBbiiiiibBiwb
ubbbBbiWibBBbbu
WiubBBBcBBBbciW
cicbBBBiBBBbcic
cicbBBBiBBBbcic
cicbBBBiBBBbcic
cicbBBBiBBBbcic
iWicbbbubbbciWi
WuWWiccccciWWuW
buuuuubbbuuuuub`,
  // 石柱拓片
  `
.wwwwwwwwp..wpp
wppwwwwwpppppptt
pppbbbBBbbBBbppp
.wpKBuuciuuBKppt
pwwbKBuuuuBKbppt
ppppbKKKKKKbpppt
pwpppKbuubKpppp
.wpppKbuubKpppt
pwpppKbuubKpppps
pppppKbuubKptpps
pppppKbuubKpppts
ppptpKbuubKpttts
pptpbKKKKKKbptt
pptbKBuccuBKbtt
tpbKBbbbbbbBKbts
pttppppptpttttts
.tsspttsssttt.s
....s..r..sss`,
  // 金叶别针
  `
...............p
......W.....pwyj
.....pWp..pwyjjs
......W.pwyjyjjs
.......wyssyjysr
.....pwyjjyyjjsr
....wyyjjyyssyjsr
...pyjsjyyjsyjsr
..pyjysyyjsyysr
..pjjyyysyyjsr
.pwjyyjjssjjr
.pyyyysjjjsr
.pwyjsrrrs
.wyjjssr...W
.pymjs....pWp
.pmins.....W
pwmj
.yp
..s`,
  // 河心石
  `
......iWW
....Wiccmcic
...icccffmmcm
..Wiccfebbmmm
..icfWcbuubfmf
.iciicuuubbbfmf
.cmbuuuuubbbBmm
imbuuuuubbbBBffc
cmfbuubbbbbBfmfm
.mffbbbbbBffmmf
iicmffBBffmmiiccci
..iciimmmmcccc
....ccccciiiiiii
..ii...ccccc
.........cc`,
  // 旧城船桨
  `
...............jt
..............pjjr
...............sjrs
..............psrr
.............ptd
............ptd
...........psd
..........std
....i..wppsr
..c....wsjrd
.....ppjjrsrd
...pwjjsrsrd
..pwjjsrsrd
.pwjjsrsrd.....ii
pwjjjrsrd...icmm
.sjjrsrd..mi
..sjsrd..mc
...rsd..c
....d`,
  // 秘阶碎石
  `
.........n
........nem
........nmc
...m...mcuBe
......mcuuuue
......mcuuBBe
.....ncuuuBen
..c..nuuBeneB
.nummuuBenBBu...m
.nucmcuenBuuBe
.mcucBenBuuBBe.m
..ncBenuuBBKeemcu
..muenBBBBKenuuBe
..neBBBBKeenBBBe
.eBBBBKenBBKee...e
.eeKeenKeeee...ee
...eeKee
......m....ee`,
  // 焦黑的绳结
  `
..........rjllo
....bcubbobrKdul
...cubbuuKb..dudu
..ubdKKduKcu..rbd
..bud...cuKbbcbu
...uub..bcuKbub
....ubbucbuuKK
...cuKbbubbcu
.cuKuuKubbKucu
.ubuK.bubbuKuuKcb
uub..uKuc..bcKbulol
bbKcuKcu...bu..dloo
jubKubb...ubK..rl
.olubbbccuub
..lorubbbbK
......rl`,
  // 白树花瓣
  `
..............wW
.......WW....wWi
......WiWW....c
..WWW.WWiwW
.WWwiWWiwpW..W
.WWwwiWpwpWWWWi
.WiwppwpypwiWWWi
..ciwpyyjywwiWii
....ipjysjppiic
...Wwwpjyywwwc
..WWwwpwwpwWWWi
..wWWicwpiwWWwi
..iiicWWWiiiwc
......WWWi
....p..ic.....w
.iW..........iWi
Wwi...........i
.ic`,
  // 白帆剪影
  `
........ps
........pjjs
.......cpr
......Wipt
.....Wwipsc
....WWwipric
...WWwwipriWc
..WWwwwiprwiWc
..WwwwiiprwwWi
.WWwwwiiprwwwic
.Wwwiiicpriwwic
iiiiicccpriiiii
.ccu....sr...pjs
.pjttppppsjsjjr
..srssrrrrrrrd
..icffbbbBBBmmi
ccmmmiiciiimmcc
....mmmcmmc
.......cm`,
  // 白色河卵石
  `
.................h
...........g...hg
.......WiiiW..hg
.....WWWWWWii.ge
....WWWWwwwWii.g.h
...WWWWwwwwwwicgg
..WWWWwwwwwwwiihe
..WWWwwwwwwwiiice
.iWWwwwwwwwiiicce
.iWwwwwwwwiiiccue
.ciwwwwwiiicccum
.ciiiiiiiccccum
.iccccccucummmc
immmummmmmciicci
....ccccmmi
.........mmcc`,
  // 古冢铜铃
  `
........oa
.......ol
......oolla
......aaaol
......wyjja
.....pys.ss
......yyjs
....pwyjjtss
...pwyjjjseef
..pwyjttjeeffs
..wyjsjssffrfr
..yjsnsjjsrrfr
..ysmmsjjrsrfr
..pjsssssrrsfr
.pjjsneeeffrrrs
.wyjjyjjjsjjjjs
sjssssrrrdddrdrs
.drrddsyjrsrrrd
......sjsr`,
  // 双叶木签
  `
.......wpt
......ps.rs
......ts.rs
.....tsssss
...tptsdddssj
..psrrrsrrsrrs
.tsrrsdrrrdrrsr
.psrrddpwddrrss
.tsdddpWWpdddsr
.pshdddypdddhss
.tsghddddddghsr
.psdgghddhggrss
.tsddgehhgerrsr
.psrrrgeegrdrss
.tsrsdrhhrrsrsr
.psrrsryjrsrrsr
.rssstssssssssr
..rrrssrrrsrrr`,
  // 冬粮货单
  `
..wwwwwwwwwwwwpt
.wpsssssssssssstp
.wpptttttttpptptr
..wwppwwppwwpppt
..wbbbbbbbbpbbpt
..wppppppppppppt
..wbbbppbbppbbpt.t
..wpppppppppppt.jj
..wbbbbbpppbbptjjs
..wppppppppppjtyrs
..wllallllaaajyjs
..wpppppppppjyypt
.ptpppptpptjjyjjs
pwwwwwwpwpyyyjsr
pstttttttysrrrr
tsrsrrssysrssss
.rrrrrsjrddddd
......tr`,
  // 黄铜钥匙
  `
...........pyys
..........pwyjjs
.........pjsrsjjs
........pjs...sjjs
....W..pys..y..sjs
...pWp.wyjrypyrjjs
....W..pys..j..sjs
.......sjjr...sjjs
......pjswjsrsjjr
.....pyjsrsyjjjr
....pyjsr..rsrr
...pyjss
..pyjsjsr
.pyjs.sjs
pyjsjs.rs
yjrsjjs
.s..sjs
.....s`,
  // 一枝新芽
  `
..............hhhg
...........hhhggge
..........hhggggge
.........hhghhhgef
.........hgghggeef
.........hhggeeeef
hhgg......ggeeeff
ghhhgg...heffff
eghhggg.he
egghhge.ge....hhg
.eeggggfeg...hgge
..eeefffeg.hhgeef
....fff.sghheef
........ttfff
........tsr
.......tsr
.......tsr
......psr
......rr`,
  // 金殿回信
  `
.wppppwwwwwwppptt
wstpppppppppppppst
wwstpppppppppppstp
wwpstpppppppppstpp
wpppstpppppppspppt
wppppstoolalstpppt
wpppppollllaappppt
wppppoltyjallaappt
wppppoljyyallaappt
wpppsollllaaaasppt
wppsppaleeaaspptst
wpstpeegjjgeetppst
wstpeeegpjgeeetptt
pttpeeepttpeeeptts
tsspeepttttpeepsss
....e.......ee`,
  // 号角系带
  `
.....jooooaa
....joaaaoooa
...joa....jooa
..joa......joa
..oa.......joa
..oa......jooaa
..joa....jooaao
...joapwyjjrjoa
....jowyssjsjoa
.....jyr..sjsoa
.....wjjsrsjsa
.....joysjjsaa
...jjooajssojoaa
..joooaa...aooooa
.joaoooa...aoaoooa
.joaoooa...joaojoa
.oa.joa...joao.oa
.a..oa....oaa..a
....a.....a`,
  // 园路拓本
  `
..wppppppppppptt
.ptssssstssssssts
.ptffffeeffffffsr
.psfhghhhghhghfsr
.psegifeefefigesr
.psehffwiifffhesr
.psefefcciffefesr
.psegffficffegesr
.pseefigciffefesr
.pseefiwfffefeesr
.psegfiwifffegesr
.psefffciiiifhesr
.psehffffwWifhesr
.psehgfeiwWifgesr
.ptfeffiwWWiiffsr
.psttppppppptttsr
.sppwwppppppttssr
.rrrsssrrrrrrrrr`,
  // 黑石速写
  `
..wwwwwwwwwww
.wppwwwwpwwwwts
.wsrppwwwlwwwptt
.wppprwpoloowpptr
ptpprpwllyjolpppr
pppppppBollBwpprt
ppsspppBKaaBwppt
ptpppppBKKBKpppt
tpptpppbKKKbpppt
.pppppBbKKbKBppts
.wpsppBbKKbKBppts
.pppptBbKKbKBppts
.pppBpbKKKbbbBpt
psppBbbKKKKbbBpts
pptbBKBKKKKBBBbt
tssrKBBKKBBBBBrts
.ssrrssrrssssrr
.....rr...sr`,
];

const sprites = new Map();
const size = 22;

export function relic(id) {
  if (sprites.has(id)) return sprites.get(id);
  if (!Number.isInteger(id) || !patterns[id]) return '';
  const rows = patterns[id].trim().split('\n');
  const left = Math.round((size - Math.max(...rows.map(row => row.length))) / 2);
  const top = Math.floor((size - rows.length) / 2);
  const cells = Array.from({length:size}, () => Array(size).fill('.'));

  // Lay a one-pixel ink border behind the opaque cells, including interior gaps.
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const color = row[x];
      if (color === '.') continue;
      const px = left + x, py = top + y;
      cells[py][px] = color;
      for (const [i, j] of [[px - 1, py], [px + 1, py], [px, py - 1], [px, py + 1]]) {
        if (cells[j][i] === '.') cells[j][i] = 'K';
      }
    }
  });

  // Contiguous runs share one path per ink, keeping the collectible grid light.
  const paths = {};
  cells.forEach((row, y) => {
    for (let x = 0; x < row.length;) {
      const start = x, color = row[x++];
      while (row[x] === color) x++;
      if (color === '.') continue;
      paths[color] = (paths[color] || '') + `M${start} ${y}h${x - start}v1H${start}Z`;
    }
  });
  const body = Object.entries(paths).map(([key, path]) => `<path fill="#${inks[key]}" d="${path}"/>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="relic" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${body}</svg>`;
  sprites.set(id, svg);
  return svg;
}
