// Miniatures for the location titles. Each image is painted on a small pixel grid,
// then converted to a set of inline paths so it remains sharp at any UI scale.
const swatches = {
  sun: 'b56862 feac60 ffdb87 fff9cd 996473 755361',
  rain: '2d395e 698ca7 a7c5c8 e5f3ce 536883 394461',
  mist: '568eb8 94d5d2 ffe4a3 ffffdf 718f97 4c7376',
  dusk: '353359 976282 f79e68 ffecc4 6c5472 403e5f',
  snow: '647db3 c0def4 ffe8cd fffffb 6680a5 36466b',
  night: '111735 2f4376 647db6 fefbd1 2a3b68 17294a',
  fire: '2e1c3a ac3536 ff9d48 ffd961 7d3043 481f32',
  moss: '224757 509684 d0dc84 fffecf 36655d 214347',
  venom: '0f1c37 1d5653 8feb9f cbffbf 1e484b 132d39'
};
const skies = 'sun sun rain dusk mist snow night fire night mist dusk venom fire mist sun moss rain moss rain dusk moss sun rain mist fire'.split(' ');
const palette = {
  k:'161c2f',d:'34293b',b:'604044',r:'ab5540',o:'f58136',y:'ffbe48',w:'fff3ae',
  f:'183735',g:'365f3e',h:'77a93e',l:'c8d945',t:'d99040',s:'ffdd7c',
  u:'355471',v:'528998',c:'91d4d3',i:'dbf9e7',n:'89ffb8',
  B:'293853',G:'526178',H:'899393',J:'c6c6ae',W:'fff6d7',R:'fa4932'
};
const cache = new Map();

export function vignette(id, night = false) {
  id = id >= 1 && id <= 24 ? +id : 1;
  const key = id + (night ? 24 : 0);
  if (cache.has(key)) return cache.get(key);
  const sky = night ? 'night' : skies[id];
  const colors = {...palette, ...swatches[sky].split(' ')};
  const dark = sky === 'night';
  const pixels = Array.from({length:48}, () => []);
  let seed = id * 3457;
  const rnd = n => (seed = seed * 16807 % 2147483647) % n;
  const put = (x,y,c) => { if (pixels[y] && x>=0 && x<48) pixels[y][x] = c; };
  function box(x,y,w,h,c) {
    for(let j=y;j<y+h;j++) for(let i=x;i<x+w;i++) put(i,j,c);
  }
  function line(x,y,u,v,c) {
    const n=Math.max(1,Math.abs(x-u),Math.abs(y-v));
    for(let i=0;i<=n;i++) put(Math.round(x+(u-x)*i/n),Math.round(y+(v-y)*i/n),c);
  }
  function oval(x,y,w,h,c) {
    for(let j=-h;j<=h;j++) {
      const r=Math.round(w*Math.sqrt(1-j*j/(h+.25)**2));
      box(x-r,y+j,r*2+1,1,c);
    }
  }
  function tri(x,y,left,right,base,c) {
    for(let j=0;j<=base-y;j++) line(Math.round(x+(left-x)*j/(base-y)),y+j,Math.round(x+(right-x)*j/(base-y)),y+j,c);
  }
  function dots(x,y,w,h,count,cols) {
    for(let i=0;i<count;i++) put(x+rnd(w),y+rnd(h),cols[rnd(cols.length)]);
  }
  function hill(x,y,w,h) {
    oval(x,y,w,h,'f');oval(x,y-2,w,h-1,'g');oval(x-3,y-4,w-2,h-2,'h');
    oval(x-4,y-5,w-4,h-3,'l');
    dots(x-w+2,y-4,w*2-4,5,25,'hhgl');
  }
  function tree(x,y,s,gold=false) {
    const [a,b,c,e]=gold?'brty':'fghl';
    box(x-1,y-s,3,s+1,'d');box(x-1,y-s,1,s,'b');
    line(x,y-3,x-s+2,y-s,'d');line(x,y-3,x+s-2,y-s,'d');
    for(const [i,j] of [[-3,0],[3,-1],[0,-4]]) {
      const u=x+Math.round(i*s/6),v=y-s+Math.round(j*s/6);
      oval(u,v,s-2,s-3,a);oval(u,v-1,s-2,s-3,b);
      oval(u-1,v-2,s-3,s-4,c);
      dots(u-s+3,v-s+2,s,Math.max(1,s-3),s,e+c);
    }
  }
  function water(y) {
    box(0,y,48,48-y,'u');box(0,y,48,4,'v');
    for(let i=0;i<55;i++) box(rnd(46),y+rnd(48-y),1+rnd(5),1,'cuvvB'[rnd(5)]);
    for(let i=0;i<16;i++) box(13+rnd(8),y+rnd(45-y),1+rnd(5),1,'i');
  }
  function house(x,y,s,roof='r') {
    box(x-s,y-s,2*s+1,s+1,'d');box(x-s+1,y-s,2*s-1,s,'t');
    for(let i=x-s+2;i<x+s;i+=3) {
      box(i-1,y-s,1,s,'b');box(i,y-s+2,1,s-3,'w');
    }
    box(x-1,y-3,3,4,'d');box(x,y-2,1,2,'y');
    tri(x,y-2*s-1,x-s-2,x+s+2,y-s+1,'d');
    tri(x,y-2*s-2,x-s-2,x+s+2,y-s-1,roof);
    tri(x,y-2*s-2,x,x+s+1,y-s-1,roof==='y'?'t':'b');
    line(x,y-2*s-2,x-s-2,y-s-1,'s');
  }
  function tower(x,y,w,h,style='stone') {
    const [a,b,c,e]=style==='black'?'kdGB':style==='white'?'GHWJ':'BGJH';
    box(x-w,y,2*w+1,h,a);box(x-w,y,w+1,h,e);box(x-w,y,1,h,c);
    box(x+1,y,w-1,h,b);
    for(let i=y+3;i<y+h-1;i+=5) {
      box(x-1,i,1,2,style==='black'?'o':'B');
      if(w>3) box(x+2,i,1,2,'y');
    }
    box(x-w-1,y,2*w+3,3,b);box(x-w-1,y,2*w+2,1,c);
    for(let i=x-w-1;i<=x+w+1;i+=3) box(i,y-2,2,2,e);
  }
  function arch(x,y,w,h,c) {
    oval(x,y,w,w,c);box(x-w,y,2*w+1,h,c);
  }
  function mountain(x,y,w,b,snow) {
    tri(x,y,x-w,x+w,b,'G');tri(x,y,x,x+w,b,'B');
    tri(x-1,y+2,x-w,x-5,b,'H');
    if(snow){
      const z=Math.floor((b-y)/3),r=Math.floor(w/3);
      tri(x,y,x-r,x+r,y+z,'W');tri(x,y,x,x+r,y+z,'c');
      line(x-1,y+z,x-r,y+z+4,'W');line(x-r+1,y+z-1,x-r-2,y+z+3,'W');
    }
  }
  box(0,0,48,48,'0');box(0,8,48,7,'1');box(0,15,48,20,'2');
  const sunX = [4,6,10,19,23].includes(id) ? 34 : 14;
  oval(sunX,12,5,5,'3');
  if(dark) oval(sunX+2,10,4,4,'1');
  for(let i=0;i<8;i++) {
    const x=rnd(44),y=9+rnd(11);
    box(x,y,6+rnd(7),1,'2');box(x+3,y-1,4,1,'2');
  }
  for(let i=0;i<9;i++) {
    const x=rnd(48);tri(x,12+rnd(13),x-13,x+12,30,'4');
  }
  for(let i=0;i<15;i++) {
    const x=rnd(48);tri(x,20+rnd(9),x-9,x+11,33,'5');
  }
  box(0,31,48,17,'g');box(0,36,48,12,'f');
  switch(id) {
    case 1:
      tree(38,26,10);tree(2,30,7);box(14,14,4,9,'b');box(13,13,6,2,'r');
      hill(22,34,26,14);
      arch(23,29,12,7,'b');arch(23,29,11,7,'t');
      oval(22,29,9,9,'d');oval(22,29,8,8,'f');oval(22,29,7,7,'g');
      for(let x=18;x<=26;x+=3) box(x,24,1,11,'f');
      line(15,27,17,24,'h');line(18,23,24,22,'h');box(21,28,3,3,'b');box(21,28,2,2,'y');put(21,28,'w');
      for(const x of [8,36]) {
        oval(x,29,4,4,'b');oval(x,29,3,3,'w');box(x,26,1,7,'r');box(x-3,29,7,1,'r');
      }
      box(15,37,15,2,'J');box(13,39,19,2,'H');tri(22,32,12,34,49,'t');
      box(17,37,11,1,'s');break;
    case 2:
      water(35);box(34,10,4,17,'b');house(30,33,9);house(16,35,10);
      box(23,17,14,2,'b');box(27,19,1,4,'d');box(34,19,1,4,'d');
      box(25,21,12,9,'d');box(26,22,10,7,'y');box(28,25,5,2,'b');box(32,23,2,4,'b');
      put(28,27,'b');put(32,27,'b');break;
    case 3:
      hill(25,39,26,13);
      tower(17,16,4,11);tower(30,20,4,7);box(13,24,23,5,'G');
      box(20,13,6,3,'J');box(23,15,5,2,'H');box(21,18,2,4,'H');
      tri(26,32,20,32,42,'o');tri(24,36,22,28,42,'y');break;
    case 4:
      mountain(11,11,17,30,true);water(35);
      box(17,23,7,16,'c');box(19,22,2,17,'i');
      house(15,24,5);house(27,24,7);house(37,26,5);
      box(8,25,33,4,'W');arch(12,30,4,6,'J');arch(32,30,4,6,'J');
      tree(4,36,8,true);tree(42,39,10,true);break;
    case 5:
    case 19:
      mountain(8,14,17,36,true);mountain(44,11,20,37,true);
      mountain(24,5,22,38,true);
      if(id===5){
        tri(4,22,-15,36,48,'c');tri(45,22,12,55,48,'i');tri(3,24,-10,42,49,'W');
        box(16,23,1,15,'b');box(17,23,7,4,'R');box(20,25,6,2,'r');
        dots(3,4,42,29,48,'iW');
      } else {
        arch(24,28,6,10,'H');arch(24,28,4,10,'k');arch(24,33,2,5,'o');
        for(let j=0;j<4;j++) box(17-j,38+j*2,15+j*2,1,'H');
      }break;
    case 6:
    case 17:
      if(id===17){tree(8,27,12);tree(39,27,12)}
      arch(24,23,14,13,'B');arch(24,23,12,13,id===6?'c':'y');
      arch(24,23,11,13,'k');
      for(const x of [15,33]){
        box(x,20,1,15,'i');line(x,26,x+(x<24?5:-5),21,'c');
        line(x,30,x+(x<24?4:-4),26,'c');
      }
      line(24,14,24,21,'w');box(21,17,7,1,'w');box(23,16,3,3,'W');
      if(id===17){house(24,35,5,'h');tree(4,34,6,true)}
      water(35);break;
    case 7:
      box(0,0,48,48,'k');oval(24,35,18,19,'b');oval(24,37,13,16,'r');oval(24,38,8,12,'y');
      for(const x of [10,38,18,30]){
        const w=x===10||x===38?4:2;
        box(x-w,0,w*2,35,'B');box(x-w,0,2,34,'G');box(x+w,0,1,35,'o');
        for(const y of [9,12,29,32])box(x-w-1,y,w*2+3,2,'H');
      }
      box(5,34,38,3,'k');box(5,33,38,1,'y');
      dots(6,36,36,10,26,'Roy');break;
    case 8:
      tree(24,39,15,true);box(22,15,5,24,'b');
      for(const [x,y] of [[13,25],[31,21],[23,31]]){
        house(x,y,4,'y');box(x-6,y,13,1,'s');line(x-4,y+1,24,y+5,'t');
      }
      tree(43,40,8,true);tree(4,38,7,true);dots(4,12,40,29,26,'wy');break;
    case 9:
      water(31);
      for(const x of [11,36]) {
        const d=x<20?1:-1;
        tri(x,10,x-7,x+7,35,'G');box(x-4,15,9,19,'H');
        box(x-3,8,7,8,'G');box(x-2,9,5,5,'J');box(x-2,11,5,1,'B');
        box(x-2,15,2,18,'J');box(x+1,19,1,16,'G');
        box(x+(d>0?2:-10),16,9,3,'H');box(x+d*9,11,2,7,'J');
        box(x-7,34,15,3,'B');
      }
      box(21,40,7,2,'b');box(23,38,2,2,'y');break;
    case 10:
      water(31);tower(10,17,5,15);tower(38,23,5,10);
      box(4,28,40,4,'J');box(21,28,4,5,'u');box(8,32,6,5,'G');box(30,32,6,5,'G');
      box(12,24,7,4,'H');arch(31,19,5,9,'J');arch(31,19,3,8,'B');
      box(17,37,11,2,'d');box(19,35,2,2,'y');break;
    case 11:
    case 23:
    case 24: {
      const c=id===11?'n':id===24?'R':'J';
      if(id===23){hill(18,42,22,13);tree(37,36,7)}
      else box(0,31,48,17,'k');
      tower(24,15,5,21,'black');
      for(const x of [18,28]) tri(x+1,5,x-1,x+3,18,'k');
      box(17,15,15,2,'k');box(20,16,9,1,c);box(23,18,1,13,c);
      if(id===24){oval(24,11,4,2,'o');oval(24,11,3,1,'w');box(24,9,1,5,'k')}
      if(id===11){tower(11,25,4,11,'black');tower(37,25,4,11,'black')}
      if(id!==23)for(let j=0;j<5;j++) box(21-j,35+j*2,7+2*j,1,c);
      break;
    }
    case 12:
      box(0,30,48,18,'d');tri(24,8,-5,54,39,'k');tri(24,8,-5,24,39,'b');
      for(let i=0;i<12;i++)oval(21+rnd(9),rnd(12),5,4,'4');
      for(const x of [10,22,37]){
        line(24,13,x,35,'R');line(25,13,x+1,35,'o');line(x,35,x+5,43,'R');
      }
      box(18,13,13,3,'R');box(19,13,11,1,'y');dots(10,5,28,12,28,'oy');break;
    case 13:
      tower(24,9,3,23,'white');tower(15,18,4,18,'white');tower(31,18,4,18,'white');
      for(let i=0;i<3;i++)tower(24,23+6*i,12+i*3,6,'white');
      box(23,15,3,26,'W');arch(24,38,3,3,'B');break;
    case 14:
      water(27);box(22,8,1,26,'b');tri(21,10,6,21,29,'W');tri(24,12,24,37,28,'i');
      tri(20,18,10,20,29,'J');box(23,9,7,3,'R');box(5,31,35,2,'t');
      box(8,33,29,3,'b');box(12,36,21,1,'d');break;
    case 15:
    case 20:
      water(31);tree(9,27,11);tree(39,24,9);
      box(19,10,8,27,'d');box(20,14,3,20,'b');line(18,10,20,36,'t');
      for(const i of [4,9,13]) line(24,27,9+i*2,38,'b');
      tree(23,24,14);
      if(id===15){
        for(const x of [6,10,13,30,36,38,42])box(x,14,2,9+rnd(10),'h');
      }else{
        tree(37,37,7,true);tree(6,36,7);
        box(18,22,2,2,'y');box(25,22,2,2,'y');box(21,27,4,1,'k');
      }
      dots(5,16,37,22,16,'wy');break;
    case 16:
      hill(24,40,24,16);arch(24,29,7,9,'H');arch(24,30,5,8,'k');box(16,24,17,3,'J');
      for(const [x,y] of [[8,23],[13,18],[24,12],[33,19],[38,24]]){
        box(x-2,y,5,10,'G');box(x-2,y,2,10,'J');box(x-1,y-1,3,1,'H');
      }
      dots(12,28,22,11,13,'n');break;
    case 18:
      water(27);house(6,29,6);house(37,29,7);house(22,31,10);
      box(2,32,44,2,'b');
      for(let i=7;i<44;i+=5)box(i,33,2,6,'d');
      break;
    case 21:
      hill(24,39,24,13);house(12,31,5,'y');house(35,31,6,'y');
      house(23,32,11,'y');box(12,21,23,2,'d');
      for(const x of [14,18,27,31])box(x,22,2,11,'s');
      for(let i=0;i<7;i++)box(20-i,33+i*2,7+i*2,1,'J');break;
    case 22:
      mountain(5,10,16,39,false);mountain(44,9,16,39,false);
      tower(17,17,7,20);tower(32,23,5,17);tower(23,31,21,10);arch(23,36,4,5,'k');
      box(16,9,1,9,'d');box(17,10,8,4,'h');box(18,11,4,1,'s');break;
  }
  if([1,3,4,8,13,15,16,17,20,21,23].includes(id)) {
    for(const x of [2,44,39,7]) {
      const y=38+rnd(6);oval(x,y,8,4,'f');oval(x-1,y-1,7,3,'g');
      dots(x-4,y-4,9,5,14,'hlwgy');
    }
  }
  const paths = {};
  for(let y=0;y<48;y++) {
    const r=Math.round(Math.sqrt(24**2-(y-23.5)**2));
    for(let x=24-r;x<24+r;) {
      const a=x,c=pixels[y][x++];
      while(x<24+r && pixels[y][x]===c) x++;
      paths[c]=(paths[c]||'')+`M${a} ${y}h${x-a}v1H${a}Z`;
    }
  }
  function tint(c) {
    const hex=colors[c];
    if(!night || '012345ywonR'.includes(c))return hex;
    const p=parseInt(hex,16);
    const rgb=[(p>>16)*.46+2,((p>>8)&255)*.55+5,(p&255)*.65+37];
    return rgb.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
  }
  const image=Object.entries(paths).map(([c,path])=>`<path fill="#${tint(c)}" d="${path}"/>`).join('');
  const glint=dark?'<path fill="#fffbcc" d="M21 5h1v1h-1zM30 10h1v1h-1zM9 15h1v1H9zM35 7h1v1h-1zM26 13h1v1h-1z"/>':'';
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" class="vignette" viewBox="0 0 48 48" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${image}${glint}</svg>`;
  cache.set(key,svg);
  return svg;
}
