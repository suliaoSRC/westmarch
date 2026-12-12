// A 32-pixel sprite set drawn as flat-colour runs. All icons keep a solid
// one-pixel silhouette, including where a bright sky shows through a loop.
const colors={
 ink:'#27181a',shade:'#63331f',rust:'#995025',oak:'#ad572e',leather:'#d57438',
 terra:'#f49d51',bronze:'#c57a24',brass:'#f4a832',gold:'#ffcd50',sun:'#ffe78b',
 shine:'#fff9df',sand:'#daa057',paper:'#f9cd7b',ivory:'#ffe7ab',milk:'#fff1c8',
 wine:'#8f2830',red:'#e54735',coral:'#ff8060',green:'#38723e',leaf:'#7eb340',
 lime:'#b8d958',night:'#1b293a',water:'#245667',sea:'#338b95',sky:'#68ced3',
 ice:'#b6f1e7',white:'#fffef0'
};
const cache=new Map();
function sprite(name){
 const size=32;
 const pixels=Array.from({length:size},()=>Array(size).fill(''));
 const dot=(c,x,y)=>{if(pixels[y]&&x>=0&&x<size)pixels[y][x]=c};
 function rect(c,x,y,X,Y){
  for(let j=y;j<=Y;j++)for(let i=x;i<=X;i++)dot(c,i,j)
 }
 function line(c,...coords){
  for(let i=2;i<coords.length;i+=2){
   const x=coords[i-2],y=coords[i-1],dx=coords[i]-x,dy=coords[i+1]-y;
   const n=Math.max(1,Math.abs(dx),Math.abs(dy));
   for(let k=0;k<=n;k++)dot(c,x+Math.round(k*dx/n),y+Math.round(k*dy/n))
  }
 }
 function poly(c,...coords){
  const n=coords.length;
  for(let y=0;y<size;y++){
   const xx=[];
   for(let i=0;i<n;i+=2){
    const j=(i+2)%n;
    const x=coords[i],v=coords[i+1],X=coords[j],V=coords[j+1];
    if((v<=y&&V>y)||(V<=y&&v>y))xx.push(x+(y-v)*(X-x)/(V-v))
   }
   xx.sort((a,b)=>a-b);
   for(let k=1;k<xx.length;k+=2)rect(c,Math.ceil(xx[k-1]),y,Math.floor(xx[k]),y)
  }
  line(c,...coords,coords[0],coords[1])
 }
 function disk(c,x,y,r){
  for(let j=-r;j<=r;j++){
   const w=Math.floor(Math.sqrt((r+.26)**2-j*j));
   rect(c,x-w,y+j,x+w,y+j)
  }
 }
 function star(x,y){
  poly('bronze',x,y-5,x+1,y-1,x+4,y,x+1,y+1,x,y+5,x-1,y+1,x-4,y,x-1,y-1);
  poly('sun',x,y-5,x+1,y-1,x+4,y,x+1,y,x,y+4,x-1,y,x-4,y,x-1,y-1);
  rect('shine',x,y-1,x,y)
 }
 switch(name){
 case 'map':
  // Three folds with curled ends, an alpine stream and a dotted trail.
  poly('rust',2,6,11,4,19,7,27,4,29,6,28,23,26,26,19,28,12,25,4,27,2,25);
  poly('paper',3,6,11,4,19,7,27,4,27,23,19,26,12,23,4,25);
  poly('milk',4,7,11,5,12,22,5,24);
  poly('ivory',19,8,26,5,26,22,19,25);
  poly('sand',12,5,14,6,14,23,12,22);
  line('shine',3,6,11,4,19,7,27,4);
  line('sand',18,8,18,25);
  line('shine',19,8,19,24);
  line('sea',16,8,16,12,19,15,19,18,22,21,22,24);
  line('sky',17,8,17,12,20,15,20,18,23,21,23,24);
  poly('green',5,15,8,9,10,12,12,8,16,15);
  poly('leaf',5,14,8,10,10,14);
  poly('lime',9,14,12,9,12,14);
  line('shine',7,11,8,10,9,11);
  line('shine',11,10,12,9,13,10);
  for(const [x,y] of [[7,20],[10,18],[13,19],[16,20],[19,18],[21,15]])rect('red',x,y,x+1,y+1);
  for(let i=0;i<2;i++){
   line('wine',21+i,9,24+i,12);
   line('red',24+i,9,21+i,12)
  }
  poly('bronze',1,6,3,5,5,6,6,9,2,10,1,9);
  line('shine',1,7,2,6,4,6,5,8);
  rect('shade',2,8,3,9);
  poly('brass',22,24,25,22,28,22,30,24,29,26,24,27);
  line('sun',23,24,25,23,28,23,29,24);
  rect('rust',26,24,28,25);dot('paper',26,24);
  break;
 case 'book':
  poly('shade',5,8,24,4,27,6,27,24,8,29,5,27,4,24);
  poly('brass',6,20,26,16,26,23,8,27,5,25);
  poly('ivory',6,21,25,16,25,22,8,26,6,25);
  line('sand',8,24,25,20);
  line('shine',8,25,25,21);
  poly('wine',18,20,22,19,22,28,20,26,18,29);
  line('red',19,20,19,26);
  line('coral',20,20,20,25);
  poly('ink',4,7,6,5,24,2,27,3,27,19,7,24,4,23);
  poly('oak',5,7,7,6,25,3,26,4,26,18,7,22,5,22);
  poly('leather',9,6,25,3,25,17,9,21);
  poly('shade',10,8,24,5,24,16,10,19);
  poly('oak',11,9,23,6,23,15,11,18);
  line('brass',10,7,24,4,24,16,10,19,10,7);
  line('terra',11,9,22,7);
  line('sun',8,6,24,3);
  line('shade',8,7,8,21);
  line('terra',5,8,5,21);
  for(let y of [8,17]){
   rect('bronze',4,y,7,y+2);
   rect('gold',4,y,7,y+1);
   dot('shine',5,y)
  }
  poly('gold',22,4,26,3,26,7);
  poly('gold',22,18,26,14,26,18);
  dot('shine',25,4);dot('sun',25,17);
  star(17,12);
  break;
 case 'camera':
  rect('shade',4,6,10,9);rect('gold',5,5,9,7);rect('shine',5,5,8,5);
  poly('shade',11,9,14,4,21,4,24,9);
  poly('gold',12,9,14,4,21,4,23,8);
  rect('night',15,5,20,8);rect('sky',16,6,19,7);dot('shine',16,6);
  rect('brass',25,6,27,8);rect('sun',25,6,27,6);
  poly('shade',2,10,4,8,27,8,29,10,29,24,27,26,4,26,2,24);
  rect('rust',3,10,28,23);
  rect('leather',4,13,27,21);
  rect('gold',3,9,28,11);rect('sun',4,8,27,9);rect('shine',5,9,11,9);
  rect('bronze',3,22,28,24);rect('gold',4,22,27,23);
  rect('shade',4,12,8,21);rect('oak',4,13,7,21);rect('leather',4,13,4,20);
  for(let y of [14,17,20])rect('rust',5,y,7,y);
  rect('shade',24,13,27,16);rect('wine',25,14,26,15);dot('coral',25,14);
  disk('ink',16,17,9);
  disk('bronze',16,17,8);
  disk('sun',16,16,7);
  disk('gold',16,17,7);
  disk('shade',16,17,6);
  disk('night',16,17,5);
  disk('water',16,16,4);
  disk('night',17,17,3);
  line('sky',18,20,20,18);
  rect('ice',13,14,15,15);dot('ice',13,16);dot('shine',14,14);
  rect('white',12,11,14,11);
  break;
 case 'mute':
 case 'sound':
  // Coiled brass horn. The bell faces upper left, the cue sits lower right.
  disk('shade',13,18,9);disk('brass',13,18,8);disk('sun',13,17,7);
  disk('bronze',13,18,6);disk('shade',13,18,5);disk('',13,18,4);
  poly('shade',5,6,20,15,19,21,15,22,5,16);
  poly('bronze',6,6,19,15,18,20,6,15);
  poly('gold',7,6,18,14,17,17,8,12);
  line('shine',10,9,18,15);
  poly('shade',16,19,21,11,26,10,27,13,22,14,19,20);
  line('gold',17,18,21,12,26,11);line('sun',18,18,22,12,26,12);
  rect('bronze',26,9,28,13);rect('sun',26,9,27,11);
  poly('shade',2,5,5,3,7,4,12,14,12,17,9,19,6,17,2,9);
  poly('gold',2,5,5,3,7,5,11,14,11,17,9,18,6,15,2,8);
  poly('rust',3,6,5,5,10,15,8,16,4,10);
  poly('shade',4,6,5,6,9,14,7,13);
  line('shine',3,5,5,4,7,6,10,12);
  line('sun',6,21,9,24,13,25,16,24);
  if(name==='sound'){
   poly('ink',20,18,29,15,29,24,26,25,24,23,25,21,27,21,27,19,23,20,23,26,19,28,17,26,18,24,20,23);
   poly('gold',21,19,29,16,29,18,21,21);
   rect('sun',21,19,22,25);rect('sun',28,17,29,23);
   disk('gold',20,26,2);disk('gold',27,24,2);
   rect('shine',19,25,20,25);rect('shine',26,23,27,23)
  }else{
   for(let i=0;i<9;i++)for(let y of [18+i,26-i])rect('ink',18+i,y-2,22+i,y+2);
   for(let i=0;i<9;i++)for(let y of [18+i,26-i]){
    rect('red',19+i,y-1,21+i,y+1);dot('coral',20+i,y-1)
   }
  }
  break;
 case 'pause':
  for(let x of [6,18]){
   poly('shade',x,6,x+1,4,x+6,4,x+7,6,x+7,26,x+6,27,x+1,27,x,26);
   rect('bronze',x,6,x+6,25);
   rect('brass',x+1,5,x+5,25);
   rect('gold',x+1,5,x+4,23);
   rect('sun',x,6,x+1,24);
   rect('shine',x+1,4,x+5,5);
   rect('shine',x+1,7,x+1,12);
   line('sun',x+2,16,x+5,13);line('sun',x+2,17,x+5,14);
   rect('rust',x+1,24,x+6,25);rect('brass',x,24,x+4,24)
  }
  break;
 case 'close':
  for(let [c,lo,hi,n] of [['shade',-3,4,1],['bronze',-3,3,0],['gold',-2,2,0],['sun',-1,1,-1]]){
   for(let i=0;i<=17;i++){
    for(let j=lo;j<=hi;j++){
     const a=7+i+Math.floor(j/2),b=7+i-Math.ceil(j/2)+n;
     dot(c,a,b);dot(c,31-a,b)
    }
   }
  }
  line('shine',7,6,12,11);line('shine',24,6,19,11);
  line('shine',6,23,10,19);
  break;
 case 'compass':
  disk('rust',16,5,4);disk('gold',16,5,3);disk('shade',16,5,2);disk('',16,5,1);
  rect('sun',15,2,17,2);
  disk('shade',16,18,12);
  disk('bronze',16,17,12);
  disk('gold',16,17,11);
  disk('sun',16,16,10);
  disk('shade',16,17,9);
  disk('night',16,17,8);
  disk('water',16,17,7);
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,x=Math.round(7*Math.cos(a)),y=Math.round(7*Math.sin(a));
   line(i%2?'sea':'sun',16+x,17+y,16+Math.round(.68*x),17+Math.round(.68*y))
  }
  line('shine',7,12,10,9,13,8);line('sun',6,14,6,18);
  line('brass',22,26,25,23);
  poly('night',9,25,14,14,23,9,19,20);
  poly('milk',10,24,14,15,18,19);
  poly('ice',10,24,16,17,18,19);
  poly('red',14,15,22,10,18,19);
  poly('coral',14,15,22,10,16,17);
  disk('shade',16,17,2);disk('gold',16,17,1);dot('shine',16,16);
  break;
 case 'hand':
  // Raised forefinger, three bent fingers and a stitched leather cuff.
  poly('shade',4,14,6,12,10,15,10,5,12,3,14,3,16,5,16,11,19,10,21,12,23,11,25,13,27,14,27,20,24,25,12,25,9,21,4,17);
  poly('sand',4,14,6,12,11,16,11,5,12,3,14,3,15,5,15,13,20,13,26,15,26,19,23,24,13,24,9,20,5,17);
  poly('ivory',4,14,6,13,11,17,11,5,12,3,14,3,15,5,15,15,23,17,24,20,22,22,13,22,10,19,6,17);
  poly('milk',11,5,12,3,14,3,14,12,13,17,11,17);
  line('white',12,4,12,14);line('shine',6,13,10,17);
  for(let [x,y] of [[16,11],[20,12],[24,14]]){
   rect('rust',x-1,y+1,x+2,17);
   rect('sand',x,y,x+2,16);
   rect('milk',x,y,x+1,15);
   dot('white',x,y);dot('ivory',x+2,y+1)
  }
  line('sand',10,18,13,17,15,19);
  poly('shade',11,23,24,22,25,28,12,29);
  poly('oak',12,24,23,23,24,27,13,28);
  line('gold',12,23,24,22);line('brass',13,27,23,26);
  rect('gold',19,24,21,26);dot('shine',19,24);dot('sea',20,25);
  break;
 case 'feather':
  poly('water',7,22,7,16,10,12,10,10,16,5,23,3,28,3,27,10,23,16,20,17,20,19,15,22,11,22,9,24);
  poly('ice',8,20,8,16,11,13,11,10,16,6,24,3,28,3,26,8,23,10,25,10,22,14,18,15,20,17,16,20,11,21);
  poly('milk',8,20,8,16,12,13,12,10,16,6,24,3,28,3,21,8,14,14);
  poly('white',11,13,13,9,16,6,23,4,16,9);
  line('sky',11,20,17,19);line('sea',15,17,21,15);
  line('sky',20,12,24,10);line('sky',22,9,25,7);
  line('sand',10,19,11,15);line('sand',14,15,15,10);
  poly('shade',4,27,8,21,12,19,13,22,8,26,3,29);
  line('brass',4,27,10,20,19,11,25,6);
  line('sun',4,26,12,18,19,11,25,6);
  line('gold',6,23,10,26);line('bronze',7,22,10,25);
  line('shine',7,23,9,25);
  dot('shine',4,26);
  break;
 case 'boots':
  // Rear boot recedes behind the ochre highlights of the near boot.
  for(let side of [0,1]){
   const x=side?30:1,u=side?-1:1,y=side?7:3;
   const pts=(...v)=>v.map((n,i)=>i%2?n+y:x+u*n);
   poly('ink',...pts(0,16,2,13,7,11,7,1,17,0,16,19,13,21,0,21));
   poly('shade',...pts(1,16,3,14,8,12,8,2,16,1,15,19,13,20,1,20));
   poly('oak',...pts(1,16,3,14,8,12,8,2,15,1,14,16,11,18,1,18));
   poly('leather',...pts(2,16,4,14,9,12,9,4,12,4,11,13,7,16));
   poly('rust',...pts(7,1,17,0,17,4,7,5));
   poly('brass',...pts(7,1,16,0,16,2,7,3));
   line('sun',...pts(7,1,15,0));line('terra',...pts(9,5,9,9));
   line('terra',...pts(2,16,5,14,7,14));line('gold',...pts(3,15,5,14));
   poly('shade',...pts(7,9,15,10,15,12,7,11));
   poly('gold',...pts(8,9,11,9,11,12,8,12));dot('rust',x+u*10,y+10);
   line('sand',...pts(1,18,9,18,13,17));
   line('rust',...pts(1,19,9,19));line('bronze',...pts(12,19,14,19))
  }
  break;
 case 'letter':
  poly('shade',2,8,4,6,27,6,29,8,29,24,27,26,4,26,2,24);
  rect('brass',3,7,28,24);
  poly('paper',2,8,4,7,27,7,29,8,29,22,27,24,4,24,2,22);
  poly('milk',3,9,13,15,3,23);
  poly('ivory',28,9,18,15,28,23);
  poly('rust',3,23,15,13,27,23);
  poly('ivory',4,23,15,14,27,23);
  line('shine',4,23,14,15);line('paper',17,16,26,23);
  poly('rust',3,8,28,8,16,19);
  poly('sand',3,8,28,8,16,18);
  poly('milk',3,7,28,7,16,16);
  line('white',4,7,27,7);line('shine',4,8,16,16);
  poly('wine',13,16,18,16,20,22,17,21,16,23,14,21,11,22);
  disk('wine',16,16,4);disk('red',16,15,3);
  line('coral',13,15,15,13,17,13);
  rect('wine',15,15,17,17);dot('gold',16,16);dot('shine',14,14);
  break;
 case 'lamp':
  disk('shade',16,7,6);disk('gold',16,7,5);disk('rust',16,7,4);disk('',16,7,3);
  line('shine',12,4,14,2,17,2);
  poly('shade',8,10,23,10,26,15,26,22,23,26,8,26,5,22,5,15);
  poly('bronze',8,11,23,11,25,15,25,21,22,25,9,25,6,21,6,15);
  poly('shade',9,12,22,12,24,16,24,21,21,24,10,24,7,21,7,16);
  poly('rust',11,11,20,11,22,18,21,23,10,23,9,18);
  poly('terra',11,12,20,12,21,19,20,23,11,23,10,18);
  poly('gold',11,20,14,15,15,19,17,13,20,20,18,23,13,23);
  poly('shine',14,21,17,16,18,21,16,23);
  line('sun',7,14,6,17,6,21,8,23);line('gold',24,15,25,18,24,21);
  line('shine',11,14,11,17);dot('shine',20,15);
  poly('shade',6,11,10,8,12,6,19,6,21,8,25,11,24,13,7,13);
  poly('bronze',7,11,11,8,13,7,18,7,20,8,24,11);
  rect('gold',7,11,24,11);rect('sun',9,10,17,11);rect('shine',10,10,13,10);
  rect('gold',13,6,18,7);rect('shine',13,6,15,6);
  poly('shade',10,23,21,23,25,27,24,29,7,29,6,27);
  poly('bronze',10,24,21,24,24,27,7,27);
  rect('brass',8,26,23,27);rect('sun',9,26,17,26);rect('shine',10,26,12,26);
  rect('rust',15,24,17,27);rect('gold',15,24,16,26);
  break;
 default:return ''
 }
 // Merge adjacent pixels into horizontal runs, then group runs by paint.
 const paths=new Map();
 function colorAt(x,y){
  if(pixels[y][x])return pixels[y][x];
  for(let j=y-1;j<=y+1;j++)for(let i=x-1;i<=x+1;i++){
   if(pixels[j]?.[i])return 'ink'
  }
  return ''
 }
 for(let y=0;y<size;y++)for(let x=0;x<size;){
  const c=colorAt(x,y);
  let end=x+1;
  while(end<size&&colorAt(end,y)===c)end++;
  if(c)paths.set(c,(paths.get(c)||'')+'M'+x+' '+y+'h'+(end-x)+'v1H'+x+'z');
  x=end
 }
 const shapes=Array.from(paths,([color,d])=>'<path fill="'+colors[color]+'" d="'+d+'"/>');
 return '<svg class="object-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true" focusable="false">'+shapes.join('')+'</svg>'
}
export function objectIcon(name){
 if(!cache.has(name))cache.set(name,sprite(name));
 return cache.get(name)
}
