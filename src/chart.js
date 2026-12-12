// Ink survey of the travelled continent. Relief, forests, engraved coastlines
// and watercolour washes are drawn locally, without image or tile requests.
export const locations=[null,[211,247],[380,259],[467,242],[592,185],[635,289],[577,340],[655,367],[749,390],[834,527],[881,668],[974,656],[1060,601],[789,672],[87,209],[267,316],[326,311],[820,205],[932,167],[943,79],[663,480],[639,591],[532,622],[522,484],[1128,544]];

const {sin,cos,max,min,abs,hypot,PI}=Math;
const clamp=(x,l,h)=>min(h,max(l,x));
const pad=500,W=1200,H=800;
const places=locations;
let plate;
function engrave() {
 if(plate)return plate;
 const canvas=document.createElement('canvas');
 const dpr=innerWidth<720?1.25:1.76;
 const width=W+pad*2,height=H+pad*2;
 canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
 const g=canvas.getContext('2d',{alpha:false});
 g.scale(canvas.width/width,canvas.height/height);g.translate(pad,pad);
 g.lineCap='round';g.lineJoin='round';
 let seed=3157;
 const r=()=>((seed=seed*16807%2147483647)/2147483647);
 const R=(a,b)=>a+r()*(b-a);
 const path=(pts,stroke,w=1,fill=null,loop=false)=>{
   g.beginPath();g.moveTo(...pts[0]);
   for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);
   if(loop)g.closePath();
   if(fill){g.fillStyle=fill;g.fill()}
   if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
 };
 const shape=(d,ink,w,fill)=>{
   const p=new Path2D(d);
   if(fill){g.fillStyle=fill;g.fill(p)}
   if(ink){g.strokeStyle=ink;g.lineWidth=w;g.stroke(p)}
 };
 const stroked=(x,y,ex,ey,color,w=.65)=>path([[x,y],[ex,ey]],color,w);
 const disk=(x,y,s,col,ink,w=1)=>{
   g.beginPath();g.arc(x,y,s,0,2*PI);
   if(col){g.fillStyle=col;g.fill()}
   if(ink){g.lineWidth=w;g.strokeStyle=ink;g.stroke()}
 };
 const wash=(x,y,w,h,col,angle=0)=>{
   g.save();g.translate(x,y);g.rotate(angle);g.scale(w,h);
   const f=g.createRadialGradient(0,0,0,0,0,1);f.addColorStop(0,col);f.addColorStop(1,col.slice(0,7)+'00');
   g.fillStyle=f;g.fillRect(-1,-1,2,2);g.restore();
 };
 // Displace intermediate vertices perpendicular to each segment. Keep the
 // same coastline for land, water and the progressively thinner tide marks.
 function fault(a,b,strength,iterations=4) {
   const m=[(a[0]+b[0])*.5+(a[1]-b[1])*R(-strength,strength),(a[1]+b[1])*.5+(b[0]-a[0])*R(-strength,strength)];
   if(!iterations)return[m];
   return [...fault(a,m,strength,iterations-1),m,...fault(m,b,strength,iterations-1)];
 }
 const rough=(pts,k=.12,n=3)=>pts.flatMap((p,i)=>i?[...fault(pts[i-1],p,k,n),p]:[p]);
 g.fillStyle='#efdbab';g.fillRect(-pad,-pad,width,height);
 for(let j=0;j<570;j++)wash(R(-240,1650),R(-200,920),R(64,225),R(20,145),['#bd884129','#81864430','#97683817','#fff4bf62'][j%4],R(-1,1));
 wash(363,198,353,186,'#fff9d481');
 wash(415,469,350,325,'#cbb1754c');
 wash(815,211,285,205,'#7b935250');
 wash(1100,677,205,196,'#99502a90');
 wash(232,268,142,90,'#8594537b');
 wash(725,702,195,90,'#70834c58');
  // Pasture penstrokes. Sparse motes and small hillocks leave generous space
 // between the named settlements.
 for(let i=0;i<3920;i++){
   const x=R(-380,1840),y=R(-450,1140);
   if(i%9){
    const k=R(.9,3.9);
    for(let j=0;j<3;j++)stroked(x,y,x+(j-1.1)*k*.67,y-R(.44,1)*k,'#78633363',R(.42,.96))
   }else{
    const w=R(5,30),h=w*R(.14,.34);
    {
     path([[x-w,y],[x-.47*w,y-h*.49],[x-.13*w,y-h],[x+.16*w,y-h*.92],[x+.85*w,y]],'#805b319b',.72,'#b4a26438');
     for(let k=0;k<7;k++)stroked(x+k*.09*w,y-h*.9+k*h*.115,x+k*.09*w+h*.6,y,'#785f3755',.45);
    }
   }
 }
 const coast=rough([[-154,-580],[-71,-204],[-28,-75],[25,-1],[12,53],[28,106],[83,145],[64,177],[-1,189],[80,200],[114,212],[68,220],[22,237],[-32,245],[-17,284],[48,279],[93,302],[138,345],[61,410],[169,431],[219,402],[238,461],[179,534],[171,590],[199,630],[238,652],[296,609],[339,684],[402,693],[469,654],[544,725],[664,757],[718,772],[734,805],[841,759],[967,797],[1141,835],[1219,891],[1316,978],[1717,1169]],.16,4);
 const ocean=[...coast,[1990,1340],[-620,1340],[-620,-580]];
 path(ocean,null,0,'#86aaa0',true);g.save();g.clip();
 g.strokeStyle='#659690';g.lineWidth=11;g.stroke();
 for(let j=0;j<350;j++)wash(R(-550,1360),R(-450,1200),R(60,240),R(20,150),j%2?'#185f685e':'#fff3c746');
 for(let j=0;j<11200;j++){
   let x=R(-500,1550),y=R(-475,1190),w=R(1,29);
   path([[x,y],[x+w*.22,y-.6],[x+.41*w,y],[x+.74*w,y-.9],[x+w,y]],j%3?'#15435447':'#fff1c988',R(.38,1.28))
 }
 for(let i=12;i>=0;i--){
   const a=i*2.57;
   const c=coast.map(([x,y],k)=>[x-a*1.45+a*.15*sin(k*.23),y+a+a*.29*cos(k*.16)]);
   path(c,i%2?'#32545967':'#fffac678',R(.45,1.18));
 }
 g.restore();
 path(coast,'#fbecb3',5);path(coast,'#553f26',1.4);
 // The chief rivers, with thin feeder streams and chalk-washed banks.
 function stream(pts,w){
  const arc=rough(pts,.081,2);
  path(arc,'#a4875669',w+7);path(arc,'#fff0c6',w+3.2);
  path(arc,'#3d645d',w+1.2);path(arc,'#83aca4',w);
  if(w>3)path(arc,'#e8e2b1',.83)
 }
 stream([[763,-483],[709,-197],[757,-79],[718,10],[748,108],[740,179],[755,221],[732,303],[723,343],[752,390],[754,441],[803,497],[834,527],[827,581],[871,619],[882,668],[839,720],[826,768]],5);
 stream([[599,116],[588,170],[543,205],[502,214],[493,275],[527,326],[496,393],[435,451]],1.7);
 stream([[649,178],[605,148],[538,125],[513,159],[421,106],[330,139],[285,109],[255,87],[228,163],[219,212],[239,276],[264,313],[301,343],[323,408],[392,445]],2.38);
 stream([[710,421],[651,399],[608,422],[503,442],[453,440],[350,459],[306,448],[260,468],[233,442]],3.5);
 stream([[517,453],[503,503],[434,519],[396,564],[318,588],[285,623]],2.26);
 stream([[680,437],[733,461],[785,479]],1.64);
 stream([[615,551],[666,531],[794,494]],2.69);
 stream([[748,170],[783,194],[829,212],[869,183],[937,159]],1.96);
 stream([[944,88],[936,132]],2.52);
 stream([[946,189],[979,248],[977,278],[1040,327],[1242,315],[1557,418]],2.74);
 stream([[964,656],[933,641],[892,673]],1.53);
 stream([[654,476],[734,517],[830,544]],1.62);
 function lake(x,y,rx,ry){
   const pts=[];
   for(let j=0;j<56;j++){
    const a=j*PI/28,d=R(.83,1.1);
    pts.push([x+rx*cos(a)*d+rx*.23*sin(a*4),y+ry*sin(a)*d])
   }
   path(pts,'#faf1ce',4,'#86aba0',true);path(pts,'#476564',1,null,true);
   for(let i=0;i<39;i++)stroked(x-R(0,rx*.57),y+sin(i)*ry*.75,x+rx*.43,y+sin(i)*ry*.75,'#eee5bb9e',.72)
 }
 lake(939,156,21,42);lake(1246,333,81,43);lake(553,352,24,12);lake(767,284,19,39);
 const mountainInk='#513d2c';
 // Three engraved facets, contour hachures, broken snow, sloping scree.
 function peak(x,y,w,h,rock) {
   const summit=[x+w*R(-.2,.18),y-h],foot=[x-w*.63,y-1],end=[x+w*.65,y+1];
   const a=rough([foot,summit],.1,2),b=rough([summit,end],.12,2);
   const base=rough([foot,[x,y-h*.08],end],.056,2);
   const ridge=rough([summit,[x-w*.035,y-h*.46],[x+w*.19,y]],.115,2);
   const lit=rock?'#b49976':r()>.4?'#ead6ac':'#d7c7a6';
   const tint=rock?'#655042':r()>.4?'#9d9680':'#ada07c';
   path([...a,...b,...base.slice().reverse()],null,1,lit);
   path([...ridge,...b.slice().reverse()],null,1,tint);
   path(ridge,'#544335a3',.67);
   for(let j=0;j<12;j++){
     const p=R(.07,.96),k=R(.25,1);
     const px=summit[0]+(end[0]-summit[0])*p;
     const py=summit[1]+h*p;
     stroked(px,py,px-w*.46*p*k,py+.165*h*k*p,'#44362ab5',R(.38,.95));
     const u=summit[0]+(foot[0]-summit[0])*p;
     stroked(u+w*.086,py,u+w*.086-w*.065,py+R(.053,.139)*h,'#55463879',R(.29,.69))
   }
   if(h>32&&!rock){
     const a1=a[5],a2=b[3];
     path([a1,...a.slice(6),...b.slice(1,4),[x+w*.086,y-h*.689],[x+w*.091,y-h*.537],[x,y-h*.69],[x-w*.118,y-h*.509],[x-w*.107,y-h*.73]],'#806f5d77',.62,'#fff7d9')
   }
   path([...a,...b],mountainInk,w>50?1.24:.89);
   for(let j=0;j<9;j++){
     const t=R(-.55,.52),k=(1-abs(t))*h*.18;
     stroked(x+w*t,y-R(0,k),x+w*(t+.047),y+2,'#61492d77',.69)
   }
 }
 const relief=[];
 function ridge(nodes,w,h,dark=0) {
   for(let i=1;i<nodes.length;i++){
     const [x,y]=nodes[i-1],[xx,yy]=nodes[i],distance=hypot(x-xx,y-yy);
     const n=Math.ceil(distance/8);
     for(let j=0;j<n;j++){
       const dx=R(-1,1),d=R(.6,1.3)*(1.07-.62*abs(dx));
       relief.push([x+(xx-x)*j/n+w*.81*dx,y+(yy-y)*j/n+R(-.33,.33)*w,w*d*R(.84,1.35),h*d,dark])
     }
   }
 }
 ridge([[84,-61],[256,-2],[367,-20],[457,34],[557,-46],[620,-22],[666,-410]],51,51);
 ridge([[142,-180],[161,59],[142,115],[170,158],[125,214]],36,35);
 ridge([[127,242],[104,276],[166,344]],36,31);
 ridge([[628,-146],[614,-5],[650,88],[672,152],[623,237],[640,317],[604,387],[557,468]],58,56);
 ridge([[621,350],[564,390],[554,449]],32,26);
 ridge([[638,13],[740,18],[828,35]],33,29);
 ridge([[1001,66],[1073,35],[1233,69],[1648,90]],42,34);
 ridge([[923,69],[941,78],[946,99]],46,38);
 ridge([[344,593],[492,646],[561,632],[670,673],[710,634],[791,681]],47,40);
 ridge([[447,587],[466,611],[512,626]],30,24);
 ridge([[851,433],[943,483],[1041,488],[1145,477],[1244,489],[1591,606]],42,32,1);
 ridge([[942,477],[918,597],[953,713],[1193,753],[1336,745]],35,40,1);
 ridge([[918,620],[990,571],[1028,569]],27,32,1);
 ridge([[823,775],[990,831],[1309,926],[1416,1008]],38,38);
 for(const k of relief.sort((a,b)=>a[1]-b[1]))peak(...k);
 function tree(x,y,h,style) {
  const w=h*R(.27,.5),col=style===1?['#b39f43','#cfa653','#b69947']:style===2?['#949a65','#8b965e','#a3a565']:['#77916a','#687d5e','#849364'];
  const ink=style===1?'#785627':'#3a4a30',v=style===1?'#80602465':'#1d392858';
  const crown=style?[[0,-1],[.55,-.91],[.67,-.77],[.99,-.61],[1,-.42],[.75,-.21],[.54,-.27],[.26,-.19],[-.6,-.2],[-.94,-.37],[-.84,-.57],[-1,-.68],[-.74,-.83],[-.54,-.97]]:[[0,-1],[.84,-.54],[.49,-.56],[1,-.35],[.53,-.38],[.98,-.18],[-1,-.19],[-.55,-.33],[-.94,-.34],[-.43,-.58],[-.76,-.54]];
  const pts=crown.map(([a,b])=>[x+a*w,y+b*h]);
  path(pts,ink,.66,col[Math.floor(r()*3)],true);stroked(x,y,x,y-h*.51,ink,.8);
  path([[x,y-h*.87],...pts.slice(1,6),[x,y-.23*h]],null,1,v);
  stroked(x-w*.57,y-.61*h,x-w*.24,y-.72*h,'#fbefb371',.8);
  stroked(x+w*.06,y,x+w*.68,y-.4,ink,.53)
 }
 const trees=[];
 function wood(x,y,w,h,n,style=0){
   wash(x,y-h*.04,w*1.3,h*1.5,style===1?'#88682584':'#4e683fa3');
   for(let j=0;j<n;j++){
    const a=r()*PI*2,d=Math.sqrt(r())*(.93+.11*sin(a*4)+.16*sin(a*6));
    const X=x+w*d*cos(a),Y=y+h*d*sin(a);
    if(!places.slice(1).some(([xx,yy])=>hypot(X-xx,Y-yy)<14))trees.push([X,Y,R(6.2,16.3),style])
   }
 }
 wood(521,76,80,31,126);wood(510,96,51,26,57);
 wood(245,36,124,33,176);wood(182,231,33,21,38,2);wood(283,313,69,43,111,2);
 wood(475,127,66,27,91);wood(113,303,33,27,43);
 wood(380,184,76,21,74,2);wood(560,220,35,22,58,2);
 wood(426,466,34,19,45);wood(306,441,40,23,51,2);
 wood(842,147,65,58,204);wood(846,249,98,44,186);
 wood(858,333,95,74,319);wood(870,413,43,41,90);
 wood(714,390,65,47,169,1);wood(655,475,61,42,145,2);
 wood(830,465,31,19,40);wood(979,294,29,39,51,2);
 wood(891,712,29,27,49,2);wood(525,713,53,37,69,2);wood(350,529,53,24,41);
 wood(1062,174,91,29,114);
 for(const k of trees.sort((a,b)=>a[1]-b[1]))tree(...k);
 // Fine contour trails, waterways, and westbound homecoming.
 function itinerary(route,main=false){
   const pts=route.flatMap(a=>typeof a==='number'?[places[a]]:[a]);
   const road=rough(pts,.088,2);
   path(road,'#fff6cfbd',main?5.1:2.8);
   g.setLineDash(main?[5.7,4.1]:[2.4,3.8]);
   path(road,main?'#9a4028':'#725337',main?2.3:1.47);
   g.setLineDash([])
 }
 for(const r of [[1,15,16,2],[8,17,18,19],[8,20,21,22,23,20],[12,24]])itinerary(r);
 itinerary([1,[299,237],2,3,[532,212],4,[603,235],5,6,7,8,[784,452],9,[863,586],10,11,12,[1013,702],[917,735],13,[758,610],[646,535],[584,477],[462,366],[364,352],[257,362],[204,293],[121,260],14],true);
 // Small cuts of a graticule, a compass rose and sailing vessels.
 for(let j=-8;j<14;j++){
   stroked(j*154,-500,j*154,1260,'#53372018',.74);stroked(-500,j*154,1900,j*154,'#53372018',.74);
 }
 function compass(x,y){
   const ink='#213e39',glint='#edd4a3';
   g.save();g.translate(x,y);g.scale(.91,1.09);
   for(let j=0;j<16;j++){
     g.rotate(PI/8);stroked(0,68,0,960,'#29494227',.7)
   }
   for(const u of [52,61,64])disk(0,0,u,null,ink,u===61?1.65:.71);
   for(let j=0;j<64;j++){
    g.rotate(PI/32);
    stroked(0,60,0,j%2?56:53,ink,j%4?.74:1.4)
   }
   for(let j=0;j<8;j++){
    g.rotate(PI/4);const h=j%2===1?71:47,w=j%2===1?10:7;
    path([[0,0],[-w,-w],[0,-h],[w,-w]],ink,.86,glint,true);
    path([[0,0],[0,-h],[w,-w]],ink,.79,ink,true)
   }
   disk(0,0,7,ink,glint,1.3);disk(0,0,3,glint);
   g.fillStyle=ink;g.textAlign='center';g.font='bold 15px Georgia, serif';
   for(const [mark,x,y] of [['N',0,-79],['W',-83,5],['E',83,5],['S',0,90]])g.fillText(mark,x,y);
   g.restore()
 }
 compass(95,500);
 function ship(x,y,scale){
   const ink='#364437';
   g.save();g.translate(x,y);g.scale(scale,scale);
   shape('M-33 -7Q-2 0 30 -10L19 2L-16 3Z',ink,1.2,'#8a6645');
   for(const [x,y] of [[-13,-30],[3,-42],[18,-24]]){
    stroked(x,-3,x,y-4,ink,1.12);
    shape('M'+x+' '+y+'q-13 10 -14 21l14 -3Z',ink,.93,'#fff1ca');
    stroked(x-2,y+4,x-12,y+19,'#bca573',1)
   }
   shape('M3-46l16 4-16 3Z',ink,.9,'#a65537');
   for(let j=0;j<10;j++)stroked(R(-35,0),4+j,30*r(),4+j,ink,.6);
   g.restore()
 }
 ship(44,347,.69);ship(322,703,.91);ship(528,754,.62);
 for(let k=0;k<22;k++){
   let x=R(177,670),y=R(690,792);
   path([[x-6,y-3],[x-2,y-1],[x,y+2],[x+3,y-1],[x+6,y-2]],'#303f36',.95)
 }
 // Region labels in the quieter areas of the chart.
 function letter(name,x,y,spacing,sz,angle=0,alpha=.73,col='#5b3a27'){
   g.save();g.translate(x,y);g.rotate(angle);g.globalAlpha=alpha;
   g.font='600 '+sz+'px STKaiti, KaiTi, SimSun, serif';g.textAlign='center';
   g.fillStyle=col;g.strokeStyle='#f7e3ace0';g.lineWidth=3.55;
   [...name].forEach((v,j)=>{let u=(j-(name.length-1)/2)*spacing;g.strokeText(v,u,0);g.fillText(v,u,0)});
   g.restore()
 }
 letter('夏尔',227,178,35,17,-.09);
 letter('伊利雅德',375,95,44,26,-.046,.68);
 letter('迷雾山脉',588,90,31,16,1.03,.82);
 letter('幽暗密林',928,334,32,18,-.08,.9);
 letter('洛汗',540,552,55,25,-.03,.73);
 letter('刚铎',673,726,43,22,.041);
 letter('魔多',1112,689,47,26,-.067,.75,'#64291b');
 letter('安都因河',711,253,23,15,1.42,.95,'#294f50');
 letter('贝烈盖尔海',125,694,43,20,.11,.71,'#1c4140');
 letter('蓝山',87,100,28,18,1.19);
 letter('鲁恩',1160,258,43,21,-.15);
 // A tiny repeating fibre texture overlays the pigment, never the live labels.
 const tex=document.createElement('canvas');tex.width=tex.height=256;
 const raw=tex.getContext('2d');const im=raw.createImageData(256,256);
 for(let i=0;i<im.data.length;i+=4){
   const a=r()*255;im.data[i]=im.data[i+1]=im.data[i+2]=a;im.data[i+3]=255;
 }
 raw.putImageData(im,0,0);
 for(const [size,a] of [[.74,.19],[3.7,.066],[23,.058]]){
  g.save();g.scale(size,size);g.globalCompositeOperation='soft-light';g.globalAlpha=a;
  g.fillStyle=g.createPattern(tex,'repeat');g.fillRect(-pad/size,-pad/size,width/size,height/size);g.restore()
 }
 plate=canvas;return canvas
}


// A different miniature for each place. Paths use a 48 × 40 drawing frame.
const miniature=[
 null,
 ['M2 33Q9 13 24 15Q39 10 46 33Z','M31 17V8H35V18M8 34V28Q19 13 33 25L39 34Z','M12 34V28A7 7 0 0 1 26 28V34ZM29 28h5v4h-5Z','M20 16L17 8M19 14L28 6M4 35H45M19 29h1','M6 10Q6 4 13 5Q20 -1 28 4Q36 2 35 9Q32 13 24 11L20 12Q10 16 6 10Z'],
 ['M3 34V20L15 9L26 20V34ZM21 34V14L33 5L44 17V34Z','M8 19L15 11L22 19M25 16H42M7 20H23V34H7ZM15 12V31M34 7V33','M1 20L15 6L28 20H23L15 12L7 20ZM18 17L33 2L47 17H42L33 8L24 17ZM11 33V26H17V33','M6 23H44M26 35V18M9 23L16 30M40 23L32 33M4 35H46'],
 ['M3 33L7 29L12 26L16 20H32L43 33Z','M9 28V18H15V23H18V14Q19 7 27 10V14Q22 12 22 20V25H30V14H35V28Z','M31 9V7L35 12H31Z','M1 34H47M11 30L21 27M20 34L34 29M17 19H22M31 21H35M8 23H14'],
 ['M2 35L7 20H15L19 10L29 9L33 16H40L45 34Z','M7 33V17H14V31H20V10H27V29H34V17H40V33H35Q24 20 12 33ZM3 35H44','M4 18L10 5L17 18ZM17 11L24 1L30 11ZM31 18L37 8L44 18Z','M10 23V20M24 15V23M37 20V25M18 29L16 17M30 29L31 16M22 32L20 36M26 32L28 36'],
 ['M1 34L14 14L18 20L29 3L46 34Z','M4 34L14 15L16 23L20 25L24 16L29 4L39 23L34 21L32 25L28 18L21 31L16 29Z','M29 4L45 34L35 33L31 24L38 30L30 15Z','M3 35H45M14 15L9 28M25 23L18 34'],
 ['M5 33L8 11L24 4L41 12L45 33Z','M12 34V21A12 12 0 0 1 36 21V34ZM8 34V21H13V34ZM35 34V21H40V34Z','M16 34V22A8 8 0 0 1 32 22V34Z','M5 35H43M24 14V33M20 22L24 18L28 22L24 26Z'],
 ['M4 5L43 5V35H4Z','M3 5H45V11H3ZM3 32V28H7V14L4 10H15L13 14V28L16 32ZM18 32L21 28V14L18 10H30L27 14V28L30 32ZM33 32L36 28V14L33 10H44L42 14V28L45 32Z','M7 8H41M9 17H11V25H9ZM23 17H25V25H23ZM38 17H40V25H38Z','M2 35H46'],
 ['M7 17Q2 9 13 8Q20 -1 30 5Q43 1 42 12Q48 19 38 22Q28 20 24 25Q18 20 7 17Z','M17 34Q26 23 13 10L23 18L27 7L27 20L36 14Q25 25 30 33Z','M3 20H21L17 23H6ZM24 15H44L39 18H27ZM24 27H41L36 30H28Z','M7 34H42M7 20Q10 10 15 20M29 15L34 9L39 15'],
 ['M3 35V16L9 8L17 18L21 35ZM27 35L30 18L40 8L45 21V35Z','M5 34L8 16L13 12L10 6L13 8L17 4L19 12L22 15L22 9L25 9L24 22L19 20L20 34ZM28 34L31 17L35 13L33 6L37 8L40 3L41 14L44 15V10H47V22L42 20L44 34Z','M7 35L11 20L13 25L17 20L17 34ZM30 35L33 21L36 26L40 21L41 35Z','M2 36H45M22 31H26M11 16H18M33 16H40'],
 ['M4 33V17L11 9H17V25L31 26V13H39L43 33Z','M3 34V24H9V16L3 11V6H8V9H11V6H15V10L12 15V21Q21 12 25 19L22 23Q15 19 13 33ZM30 34V12H34V15H39V10H44V33Z','M34 34V22H39V34ZM7 16H10V23H7Z','M3 35H45M4 28H12M44 18H32'],
 ['M3 34L7 18L13 23L16 14L24 3L31 15L36 24L42 16L46 33Z','M6 34L9 22L19 29V15L15 12H33L30 16V29L40 22L43 34Z','M18 12L23 4L24 11L28 4L30 12ZM21 33V25Q24 21 27 25V33Z','M2 35H46M22 16V20M27 16V20M12 29L9 21M37 29L40 21'],
 ['M2 34L11 26L18 13L27 12L34 24L45 34Z','M15 24L18 15L23 17L27 13L33 24L24 21L18 28Z','M5 34L12 27L21 19L22 24ZM25 13L24 8L21 7L25 3L28 7L37 3L33 10Z','M3 35H45M27 23L34 32M21 27L16 32'],
 ['M4 34L7 18L13 21L21 9L24 3L27 11L38 19L44 34Z','M3 34V28H7V23H11V17H19V12H21V5H27V13H32V17H37V23H41V28H45V34Z','M5 30H44M8 25H40M12 20H36M17 33L24 14L31 33ZM20 6L24 1L28 6Z','M3 35H45M13 32V29M33 32V29M24 21V31'],
 ['M2 25Q23 33 46 23L38 33H12Z','M23 3Q17 12 6 22L23 25ZM27 7Q40 14 42 21L27 24Z','M23 1L35 4L23 7ZM12 31H39','M24 3V29M22 9L12 21M4 36Q11 34 23 36Q35 38 43 35'],
 ['M4 26V14Q5 9 11 10Q13 3 23 4Q40 1 43 18V26L40 23V30L36 21L33 26L30 16L26 20L18 15L11 25L9 22Z','M11 34Q22 29 21 19L17 10L24 18L31 9L28 20Q26 29 33 34Z','M7 12L16 10L9 19ZM32 9L38 11L42 21Z','M3 35H46M6 16V28M13 19V29M30 15V25M37 17V30'],
 ['M2 33Q12 14 25 18Q37 16 46 34Z','M7 33L11 10L16 8L17 33ZM31 33L30 10L36 5L40 33Z','M18 33V24Q24 21 27 26V33Z','M3 35H44M9 15L14 15M33 19L38 21'],
 ['M2 33L3 16L14 9L24 4L39 10L46 33Z','M10 33V23Q10 12 24 9Q38 12 38 22V33Z','M15 33V22Q17 15 24 14Q32 16 33 23V33ZM3 22L7 5L11 22ZM38 22L41 3L46 22Z','M24 14V32M17 20L24 27L31 20M3 35H43M17 37H31'],
 ['M5 25V16L12 7L20 16V9L29 4L37 16V24Z','M3 26H45V30H3ZM19 25V12H33V25ZM5 25V16H17V25ZM34 25V17H42V25Z','M2 16L11 5L20 16ZM14 13L26 2L37 13ZM31 17L38 10L46 17ZM23 26V19H29V26Z','M6 29V35M17 29V34M32 29V35M41 29V35M1 35L24 36L47 35'],
 ['M0 34L11 24L24 2L39 25L47 34Z','M7 34L24 4L21 21L31 12L23 6L37 24L32 22L26 29L19 22L14 25Z','M14 34V24L24 16L34 24V34H28V26L24 23L20 26V34Z','M1 35H47M10 23L4 33M37 25L43 31'],
 ['M3 22L11 4L20 22ZM27 21L37 5L45 21ZM12 17L24 2L34 17Z','M6 27L11 21L18 24L24 16L31 25L39 20L44 27ZM16 33L22 21L19 10L26 16L30 8L28 21L34 33Z','M5 32L12 21L15 34ZM33 34L37 22L45 32Z','M4 35H45M25 19V33'],
 ['M2 35Q14 17 24 23Q40 17 46 34Z','M7 30V16L24 5L41 16V30ZM9 33H39V29H9Z','M2 18L24 3L46 18L39 16L24 10L8 17ZM18 29V20H30V29Z','M9 18H39M24 20V29M14 19V29M35 19V29M16 2L26 10M31 2L23 10M3 35H45'],
 ['M2 33L7 14L17 6L35 8L45 27L46 34Z','M2 33V24H6L9 19V25H14V23H22V9H26V12H31V9H37V22H41V34Z','M12 34V29H21V34ZM28 32V18H32V32Z','M4 35H46M22 15H37M5 27H23'],
 ['M2 34L7 25L15 29L18 17L32 21L39 30L44 27L47 34Z','M10 34L15 29L18 16L14 2L20 6L22 11L25 3L29 11L34 4L31 16L33 27L37 34Z','M14 32L20 13L16 4L23 10L24 4L28 11L33 4L29 13L34 32L27 28L23 32Z','M3 35H45M21 16L19 30M28 16L29 29'],
 ['M2 34L10 21L14 26L20 11H30L35 24L41 18L46 33Z','M3 34L11 30V24L17 27L17 19L22 17L23 11L18 3L27 10L34 3L31 12L29 15L34 19L32 25L40 28L44 34Z','M6 34L15 29L20 30L23 16L28 19L32 31L38 24L41 34Z','M1 35H46M20 22H31M17 26H33','M19 7Q26 -1 33 7Q26 12 19 7Z']
];
function seal(i){
 const [land,body,detail,lines,crown]=miniature[i];
 const dark=[7,11,12,23,24].includes(i), pale=[4,5,9,13,14,18].includes(i);
 const fill=dark?'#918471':pale?'#fff5d9':'#e0c194';
 const ink=dark?'#2a241c':'#432d1b';
 const accent=['','#42634b','#a04b2e','#a58c68','#847766','#b7b7a8','#445861','#836d4f','#c79531','#6e654e','#55493b','#415344','#cc5c26','#9e917b','#a14c32','#789157','#574a3a','#375641','#784c31','#665844','#62774c','#b78033','#685e4d','#423f34','#503832'][i];
 const top=crown?'<path fill="'+(i===24?'#ff943d':'#8e9955')+'" d="'+crown+'"/>':'';
 return '<svg aria-hidden="true" viewBox="0 0 48 40" fill="none" stroke="'+ink+'" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+land+'" fill="'+(dark?'#776754':'#a99d70')+'"/><path fill="'+fill+'" d="'+body+'"/><path fill="'+accent+'" d="'+detail+'"/><path d="'+lines+'"/>'+top+(i===24?'<path d="M26 5v3"/>':'')+'</svg>'
}

const notes=[null,
 ['夏尔','橡树下的绿圆门映着暖光。收好行囊，告别花园。'],
 ['布理山','沿雨夜的石街走进旅店，核对旅客们的口信。'],
 ['大东路','登上残塔侦察远方，在火光里护送同伴撤离。'],
 ['幽谷','从瀑布旁的石桥走向议席，在秋树下选定路线。'],
 ['赤角山隘','看风吹动的布条，趁风雪短暂停歇横越山隘。'],
 ['西门黑水潭','在月光下辨读门铭，寻出石门开启的秘密。'],
 ['凯萨督姆','让微弱的灯光领你穿过石柱，在断阶前绕道。'],
 ['黄金森林','登上穿行金叶间的细桥，听一听林中的歌。'],
 ['安都因河','掌稳小舟，从两尊守望峡口的巨像间驶过。'],
 ['刚铎旧都','穿过断墙与拱廊，从隐蔽的旧码头渡往对岸。'],
 ['阴影山脉','避开桥头的幽光，沿黑岩间的秘阶攀向高处。'],
 ['魔多腹地','从避风岩脊进入山腹，直面裂隙中的炽热光芒。'],
 ['刚铎白城','沿山城街道向上，回到白树开花的喷泉庭院。'],
 ['路恩湾','珍珠灰的海面上，一艘白船正等待西行。'],
 ['柳条河','顺着白石和隐约的歌声，在林缘寻找灯火。'],
 ['孤立的石阵','穿越草丘间的浓雾，用一段节拍向远方求援。'],
 ['幽暗密林','穿过森林河上的小桥，核实通往石门的凭据。'],
 ['长湖','穿行于桩木与栈桥之间，把物资交给市场。'],
 ['孤山西坡','聆听画眉的敲击，等最后一缕光照见锁孔。'],
 ['法贡林缘','在交错的根系间停下，听古老林木的回答。'],
 ['洛汗草原','骑马向远处的岗哨送信，循石路返回金殿。'],
 ['号角堡','登上湿冷的城墙，照顾伤员，等候破晓。'],
 ['艾辛格花园','走过塔脚的四面园路，用刻痕辨别方向。'],
 ['黑塔外围','从岩石之间观察扫过高地的光，悄悄撤回。']
];
const displace=[null,[-6,-7],[12,-10],[12,1],[-10,-3],[18,-7],[-9,1],[1,11],[8,13],[2,7],[3,24],[18,10],[6,-22],[-25,-7],[0,-2],[-8,9],[5,15],[14,-6],[12,7],[1,-4],[0,-4],[0,0],[0,1],[-2,-6],[24,-10]];
const icons={
 plus:'M3 10h14M10 3v14',minus:'M3 10h14',fit:'M2 8V2h6m4 0h6v6m0 4v6h-6m-4 0H2v-6M6 10l4-4 4 4-4 4z',
 list:'M7 4H18M7 10H18M7 16H18M2 4h1M2 10h1M2 16h1',cross:'M4 4l12 12M16 4L4 16',
 compass:'M10 1a9 9 0 1 0 .01 0M15 5l-3 7-7 3 3-7z',arrow:'M1 10h18M13 4l6 6-6 6'
};
const svg=k=>'<svg viewBox="0 0 20 20" width="18" height="18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
const num=i=>String(i).padStart(2,'0');
export function chart({panel,names,done={},current=0,mode='atlas',onPick,onClose,onRoam}){
 panel.className='chartOpen';panel.hidden=false;
 const active=mode==='atlas', preview=mode==='story', order=Array.from({length:24},(_,i)=>i+1);
 const count=order.filter(i=>done[i]).length;
 const pressed=(key,k,text,title=text)=>'<button type="button" data-chart="'+key+'" aria-label="'+title+'" title="'+title+'">'+svg(k)+'<span>'+text+'</span></button>';
 const badges=order.map(i=>'<button type="button" class="mcPin'+(done[i]?' visited':'')+(current===i?' current':'')+'" data-place="'+i+'" aria-label="'+names[i]+(current===i?'，当前位置':'')+(done[i]?'，已走访':'')+'" aria-pressed="false">'+seal(i)+'<span>'+names[i]+'</span></button>').join('');
 const directory=order.map(i=>'<button type="button" data-index-place="'+i+'"><i>'+num(i)+'</i><span>'+names[i]+'</span>'+(done[i]?'✓':'')+'</button>');
 panel.innerHTML='<div class="mcPage">'+
 '<header><h2><svg width="44" height="40" viewBox="0 0 44 40" fill="none" stroke="currentColor"><path d="M1 31L15 11L27 30M6 35L15 16L25 35M22 16L28 5L43 31M24 21L28 10L38 35M1 35Q22 28 43 35M6 7L8 3L10 7L14 9L10 11L8 15L6 11L2 9Z"/></svg>中土舆图</h2><span class="mcCount">'+(active?'已走访 '+count+' / 24':preview?'旅程手记':'选择目的地')+'</span><div class="mcTop">'+pressed('list','list','地点索引')+(active?pressed('roam','compass','漫游中土'):'')+pressed('close','cross','','关闭舆图')+'</div></header>'+
 '<div class="mcWindow"><div class="mcPlane"></div>'+badges+'<div class="mcTools">'+pressed('plus','plus','','放大')+pressed('minus','minus','','缩小')+pressed('fit','fit','','复位')+'</div><div class="mcKey"><em></em>行旅主线<span>·</span><i></i>地方记录</div></div>'+
 '<footer><div class="mcMini"></div><div class="mcDesc"><p class="mcKind"></p><h3></h3></div><p class="mcInfo"></p><button type="button" data-enter-place>'+(active?'进入此地':preview?'返回手记':'沿路前往')+svg('arrow')+'</button></footer>'+
 '<section hidden class="mcIndex"><div><h3>行旅主线</h3><div>'+directory.slice(0,14).join('')+'</div><h3>地方记录</h3><div>'+directory.slice(14).join('')+'</div></div></section></div>';
 const $=s=>panel.querySelector(s),page=$('.mcPage'),view=$('.mcWindow'),art=$('.mcPlane'),idx=$('.mcIndex'),list=$('[data-chart="list"]');
 const markers=Array.from(page.querySelectorAll('.mcPin'));
 const stamp=engrave();stamp.className='mcPlate';art.append(stamp);
 let selected=places[current]?current:1;
 let w=0,h=0,cx=0,cy=0,sx=1,sy=1,ratio=1,panned=false,init=false;
 const currentPoint=i=>[places[i][0]+displace[i][0]/ratio,places[i][1]+displace[i][1]/ratio];
 function update(){
   const xScale=sx*ratio,yScale=sy*ratio;
   cx=clamp(cx,-pad+w/(2*xScale),W+pad-w/(2*xScale));
   cy=clamp(cy,-pad+h/(2*yScale),H+pad-h/(2*yScale));
   const x=w*.5-cx*xScale,y=h*.5-cy*yScale;
   art.style.transform='translate3d('+(x-pad*xScale)+'px,'+(y-pad*yScale)+'px,0) scale('+xScale+','+yScale+')';
   const k=clamp(min(Math.sqrt(xScale*yScale),xScale*1.015,yScale*1.18),.75,1.32);
   view.style.setProperty('--sigil',k);
   view.classList.toggle('tiny',Math.min(xScale,yScale)<.635);
   markers.forEach((pin,n)=>{
     const [a,b]=currentPoint(n+1);
     pin.style.transform='translate3d('+Math.round(a*xScale+x)+'px,'+Math.round(b*yScale+y)+'px,0) translate(-50%,-61%)';
   });
 }
 function moveTo(id){
   const [a,b]=currentPoint(id);
   cx=a;cy=b;update()
 }
 function reset(){
   ratio=max(1,w/(W+pad*2-4)/sx,h/(H+pad*2-4)/sy);cx=W*.5;cy=384;
   if(w<950||h<488)moveTo(selected);else update()
 }
 function resize(){
   if(!view.isConnected){observer.disconnect();return}
   const rect=view.getBoundingClientRect();
   w=rect.width;h=rect.height;
   if(!w||!h)return;
   sy=max(.765,h/765);sx=max(.85,min(w/1230,sy*1.33));
   if(w<960){sx=sy=clamp(min(w,h)/419,.91,1.15)}
   const minimum=max(.28,w/(W+pad*2-4)/sx,h/(H+pad*2-4)/sy);
   ratio=max(ratio,minimum);
   if(!init||!panned){init=true;reset()}else update();
 }
 const observer=new ResizeObserver(resize);observer.observe(view);
 function pick(id,focus=false){
   selected=id;
   markers.forEach((el,n)=>el.setAttribute('aria-pressed',String(n+1===id)));
   page.querySelectorAll('[data-index-place]').forEach((el,n)=>el.setAttribute('aria-pressed',String(n+1===id)));
   $('.mcMini').innerHTML=seal(id);
   $('.mcKind').textContent=(current===id?'当前位置':id<=14?'行旅主线':'地方记录')+'　/　'+num(id)+'　'+notes[id][0];
   $('.mcDesc h3').textContent=names[id];
   $('.mcInfo').textContent=notes[id][1];
   if(focus&&w){
    const [x,y]=currentPoint(id);
    if(ratio<1)ratio=1;
    if(Math.abs(x-cx)*sx*ratio>w/2-80||Math.abs(y-cy)*sy*ratio>h/2-60)moveTo(id);else update()
   }
 }
 function toggle(open){
   idx.hidden=!open;list.setAttribute('aria-expanded',String(open));view.inert=open;
   if(open)idx.querySelector('[aria-pressed="true"]').scrollIntoView({block:'nearest'})
 }
 function finish(cb){
   observer.disconnect();
   cb?.()
 }
 function zoom(delta,x=w/2,y=h/2){
   const low=max(.3,min(.76,min(w/1220/sx,h/752/sy)),w/(W+pad*2-4)/sx,h/(H+pad*2-4)/sy);
   const next=clamp(ratio*delta,low,max(low,3.2));
   cx+=(x-w/2)*(1/ratio-1/next)/sx;
   cy+=(y-h/2)*(1/ratio-1/next)/sy;
   ratio=next;update()
 }
 const fingers=new Map();
 const pinch=()=>{const [a,b]=fingers.values();return [hypot(a.x-b.x,a.y-b.y),(a.x+b.x)*.5,(a.y+b.y)*.5]};
 const pos=e=>{const a=view.getBoundingClientRect();return {x:e.clientX-a.left,y:e.clientY-a.top}};
 view.addEventListener('pointerdown',e=>{
   if(e.target.closest('.mcTools')||e.button!==0)return;
   const p=pos(e);
   if(!fingers.size)panned=false;else panned=true;
   fingers.set(e.pointerId,p);
   (e.target.closest('button')||view).setPointerCapture(e.pointerId);
   view.classList.add('moving')
 });
 view.addEventListener('pointermove',e=>{
   if(!fingers.has(e.pointerId))return;
   const a=fingers.get(e.pointerId),b=pos(e);
   if(fingers.size===2){
    const [d,x,y]=pinch();fingers.set(e.pointerId,b);
    zoom(pinch()[0]/max(1,d),x,y);return
   }
   const dx=b.x-a.x,dy=b.y-a.y;
   if(!panned&&hypot(dx,dy)<4)return;
   panned=true;cx-=dx/sx/ratio;cy-=dy/sy/ratio;
   fingers.set(e.pointerId,b);update()
 });
 for(const type of ['lostpointercapture','pointerup','pointercancel'])view.addEventListener(type,e=>{
   fingers.delete(e.pointerId);if(!fingers.size)view.classList.remove('moving')
 });
 view.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();const p=pos(e);zoom(Math.exp(clamp(-e.deltaY*.0014,-.38,.38)),p.x,p.y)},{passive:false});
 page.addEventListener('click',e=>{
   const b=e.target.closest('button');
   if(!b){if(e.target===idx)toggle(false);return}
   if(b.dataset.place){
    if(e.detail&&panned)return;
    pick(+b.dataset.place,true);return
   }
   if(b.dataset.indexPlace){toggle(false);pick(+b.dataset.indexPlace,true);return}
   if(b.hasAttribute('data-enter-place')){finish(preview?onClose:()=>onPick(selected));return}
   switch(b.dataset.chart){
    case 'list':toggle(idx.hidden);break;
    case 'roam':finish(onRoam);break;
    case 'close':finish(onClose);break;
    case 'plus':zoom(1.24);break;
    case 'minus':zoom(1/1.24);break;
    case 'fit':reset();break
   }
 });
 pick(selected);resize();
 return ()=>observer.disconnect()
}
