import {Draw,T,rand,tint,shade,clamp,mix,dispose,put} from './vox.js';
import {places} from './places.js';
const {sin,cos,hypot,abs,min,max,round,floor}=Math;
const biomes={
 green:[0xa5be52,0x78923c,0xe5bc70,0x458640],moor:[0xafa96c,0x807847,0xd0ac74,0x82784c],
 gold:[0xcdb455,0x838940,0xdab577,0xac811f],stone:[0x8c8975,0x666457,0xb89977,0x496347],
 forest:[0x679042,0x38553a,0xb49659,0x396c49],river:[0x8e9879,0x6d6e5c,0xb49273,0x44835a],
 coast:[0xa1ab78,0x797963,0xe2c19b,0x698c65],rock:[0x74716a,0x494747,0x918070,0x496650],
 ash:[0x504349,0x30252f,0x846056,0x68382b],snow:[0xf0f6fa,0xbdcfde,0xadc2ce,0x5e8b8e],
 autumn:[0xd7a74b,0x9b7f3b,0xe3b471,0xcd631e]};
export const nearest=(x,y)=>{let best=1e20,at;for(let i=1;i<places.length;i++){let p=places[i],d=(p.x-x)**2+(p.y-y)**2;if(d<best){best=d;at=p}}return at}
export const dist=(x,y,p)=>hypot(x-p.x,y-p.y);
export const sq=(x,y,p)=>((x-p.x)**2+(y-p.y)**2);
export const graph=[[14,1],[1,15],[15,16],[16,2],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,11],[11,12],[12,24],[10,13],[13,21],[21,20],[23,20],[22,23],[21,22],[20,8],[8,17],[17,18],[18,19],[6,23],[9,21],[1,23]];
export const roads=graph.map(([a,b],j)=>{
 const p=places[a],q=places[b],out=[];
 let n=Math.ceil(hypot(q.x-p.x,q.y-p.y)/21);
 const ang=Math.atan2(q.y-p.y,q.x-p.x);
 for(let i=0;i<=n;i++){
  let t=i/n,l=sin(t*Math.PI)*sin(t*7+j)*23;
  out.push({x:mix(p.x,q.x,t)-l*sin(ang),y:mix(p.y,q.y,t)+85+l*cos(ang)})
 }
 return {a,b,points:out};
});
const fields=roads.flatMap(r=>r.points.slice(1).map((b,i)=>{let a=r.points[i],x=b.x-a.x,y=b.y-a.y;return {a,b,x,y,l:1/(x*x+y*y)}}));
function roadDist(x,y,lines){
 let d=1e10;
 for(let l of lines){
   let u=x-l.a.x,w=y-l.a.y;
   if(abs(u)>43||abs(w)>43)continue;
   let t=clamp((u*l.x+w*l.y)*l.l);
   d=min(d,(u-t*l.x)**2+(w-t*l.y)**2)
 }
 return Math.sqrt(d)
}
export function itinerary(from,to){
 let cost=places.map(()=>Infinity),prev=[],seen=new Set();cost[from]=0;
 while(true){
   let n=0;for(let i=1;i<places.length;i++)if(!seen.has(i)&&cost[i]<cost[n])n=i;
   if(!n||n===to)break;
   seen.add(n);
   for(let r of roads)if(n===r.a||n===r.b){
     let b=r.a===n?r.b:r.a,l=cost[n]+r.points.length;
     if(l<cost[b]){cost[b]=l;prev[b]=r}
   }
 }
 let tail=[],id=to;
 while(id!==from&&prev[id]){
   let r=prev[id],part=r.b===id?r.points:[...r.points].reverse();tail.unshift(...part);id=r.a+r.b-id
 }
 return tail;
}
export function lake(id,x,y){
 switch(id){
 case 4:return abs(x-7*sin(y*.03)*clamp((abs(y)-50)/50))<(14+2*sin(y*.09))*clamp((270-abs(y))/120);
 case 6:return (x/39)**2+((y-33)/16)**2<1;
 case 9:case 10:{const off=id===9?0:235;const v=id===9?y:y+705;const bend=clamp((v-95)/513);const u=235*bend*bend*(3-2*bend)-off+min(0,v+90)*.43+max(0,v-795)*.6;return abs(x-u-sin(v*.047)*3.3-12*sin(v*.022)*clamp((abs(y)-80)/100))<(id===9?24:17)+min(7,abs(y)*.03)}

 case 14:case 18:return y<44+sin(x*.1)*1.6;
 case 15:return abs(x+36+4*sin(y*.08))<8;
 case 17:return abs(y-16+2*sin(x*.08))<9;
 case 19:return abs(x+10)<5&&y<40;
 case 20:return abs(y-26-sin(x*.09)*4)<4;
 default:return false;
 }
}
function details(x,y,zone){
 const dx=x-zone.x,dy=y-zone.y,r=hypot(dx,dy),id=zone.id;
 const shore=lake(id,dx,dy)&&(id===14||id===9||id===10||id===18&&r<248+sin(dx*.026)*29||r<243);
 const mound=sin(x*.032+y*.019)*cos(y*.038)+sin(x*.022-y*.017)*.6+sin(x*.069-y*.085)*.19;
 let amp=clamp((r-91)/95);amp=amp*amp*(3-2*amp);
 let cliff=clamp((dy*-1-70)/100)*clamp(1-r/345);
 let high=[3,4,5,7,9,12,13,19,22,24].includes(id);
 let h=round((mound+1.41)*amp*(high?13:5)+cliff*(high?86:19)*(1+.3*cos(x*.09)));
 if(id===21&&abs(dx-74)<26&&abs(dy-102)<36)h=0;
 if(id===9||id===10)h=round(h*clamp((abs(dx)-23)/59));
 if(id===4)h=round(h*clamp((abs(dx)-9)/48));
 if(id===14||id===18)h=round(h*clamp((r-223)/61));
 if(shore)h=-1;
 return {id,dx,dy,r,mound,h,shore}
}
export function floorZ(x,y){let p=nearest(x,y);return max(0,details(x,y,p).h)}
export const beacons=[
 [1,2,'篱间灯','有家人把蜂蜜留在了灯座下。'],
 [3,4,'谷风灯','石堆里夹着一封没能送出的家书。'],
 [7,8,'落叶灯','一片金叶落在出山的第一段平路上。'],
 [17,18,'湖畔灯','有人用桶板为赶夜路的人搭了遮雨棚。'],
 [21,22,'草海灯','远处的马群听见了归途的铃声。'],
 [11,12,'余烬灯','荒原尽头，还有一缕火苗为旅人照明。']
].map(([a,b,title,note],i)=>{
 const path=roads.find(r=>r.a===a&&r.b===b).points;
 let pt=path[Math.floor(path.length/2)];
 return {a,b,id:i+1,title,note,...pt,z:floorZ(pt.x,pt.y)}
});
export function roadLights(root){
 const lights=beacons.map(q=>{
  const d=new Draw();
  d.box(0,0,-6,7,7,7.5,0x65554c);
  d.box(0,0,1.5,5,5,2,0xb5a181);
  d.box(0,0,3,2.6,2.6,11,0x704431);
  d.box(0,0,13,6.6,6.6,1.4,0xb27632);
  for(let x of [-2.6,2.6])for(let y of [-2.6,2.6])d.box(x,y,14,1.1,1.1,6,0x493127);
  for(let i=0;i<4;i++)d.box(0,0,20+i,9-i*2,9-i*2,1.1,tint(0x227263,.71+i*.23));
  d.box(0,0,24,1.2,1.2,2,0xdda53d);
  const obj=put(root,d.mesh(),q.x,q.y,q.z);
  const lit=new Draw();lit.box(0,0,14,4.58,4.58,6,0xffdf6a,4);
  for(let i=0;i<4;i++)lit.box(7*cos(1.57*i),7*sin(1.57*i),19+1.5*i,.81,.81,1.2,0xffb247,4);
  const flame=put(obj,lit.mesh(),0,0);
  const mark=new Draw();mark.box(0,0,0,2,2,6,0xffde82,4);mark.box(0,0,2,5,5,2,0xfff5be,4);
  const star=put(obj,mark.mesh(),0,0,28);
  return s=>{
   obj.visible=dist(s.x,s.y,q)<310;
   star.visible=!s.star[q.id];star.position.y=28+sin(s.t*2.8)*1.5;
   flame.visible=!star.visible;flame.rotation.y=s.t*1.44;
  }
 });
 return s=>lights.forEach(render=>render(s))
}
function cluster(rng,s,pine){
 const d=new Draw(),sc=1,leaf=pine?0x367660:[0x669d38,0x7ead36,0x507e33,0xc9922e,0x4e8546,0xafcf58][s];
 let h=22+rng()*11;
 d.box(0,0,0,3.7,3.7,h*.73,0x79482e);
 for(let j=0;j<4;j++)d.box(1.85*cos(j*1.57),1.85*sin(j*1.57),0,2,2,4+rng()*4,0x67432d);
 if(pine){
  for(let j=0;j<8;j++){
    let w=(8-j)*1.44+2;
    d.box(0,0,6+h*j*.103,w*.67,w,4,tint(leaf,.75+j*.06),2);
    d.box(0,0,6+h*j*.103,w,w*.69,4.3,tint(leaf,.83+j*.055),2)
  }
 }else{
   for(let j=0;j<8;j++){
    let a=j*2.4,t=9-j*.97,x=cos(a)*t,y=sin(a)*t,z=h*.46+j*1.52;
    d.box(x*.5,y*.5,z-4,max(2,abs(x)),max(2,abs(y)),3,0x664428);
    for(let k=0;k<7;k++){
      let cx=x+cos(k*2.4)*3.4,cy=y+sin(k*2.4)*3.4,cz=z+3*rng(),w=6+rng()*3.8;
      let c=tint(leaf,.67+.065*j+rng()*.24);
      d.box(cx,cy,cz,w,w,w*.75,c,2);d.box(cx,cy,cz+w*.75,w*.62,w*.57,1.8,tint(c,1.08),2);
    }
   }
 }
 return d.mesh()
}
export function landscape(root){
 // Timber footbridges carry the approach paths over the river at the two
 // river towns. The centre stays clear for the lower water route.
 for(const id of [4,10]){
  const p=places[id],bank=id===4?1:-1;
  let d=new Draw();
  for(let i=-12;i<=12;i++){
   const c=i%2?0xac7548:0xba8553;
   d.box(i*2,85,-1.1,1.93,15,1.25,c);
   if(!(i%4)){
    for(const side of [1,-1]){
     if(side===-1&&(i===0||i*bank>0))continue;
     d.box(i*2,85+side*7,-1.5,1.61,1.5,5.7,0x74452e);
     d.box(i*2,85+side*7,4.2,1.81,1.74,.62,0xe0b06f)
    }
   }
  }
  for(let i=0;i<14;i++){
   d.box((2+i*1.54)*bank,79-i*1.4,-1,10.2,1.55,1.21,i%2?0xc3925d:0x9f6c49);
  }
  put(root,d.mesh(),p.x,p.y)
 }
 const chunks=new Map(),plants=Array.from({length:7},(_,i)=>cluster(rand(i+98),i,i===6)),size=120;
 function add(ix,iy){
  const ox=ix*size,oy=iy*size,rng=rand((ix*19873^iy*50207)+46183),group=new T.Group(),d=new Draw();
  const lines=fields.filter(l=>l.a.x>ox-47&&l.a.x<ox+size+47&&l.a.y>oy-47&&l.a.y<oy+size+47);
  const chance=()=>rng()*2-1;
  const grid=4;
  for(let y=oy+2;y<oy+size;y+=grid)for(let x=ox+2;x<ox+size;x+=grid){
   let p=nearest(x,y),{id,dx,dy,r,h,shore,mound}=details(x,y,p),b=biomes[p.land];
   let ne=clamp((sin(x*.063+y*.012)+cos(y*.082-x*.026))*.19+rng()*.19+.48);
   let c=tint(shade(b[0],b[1],ne),.97+.065*rng());
   let rd=roadDist(x,y,lines);
   if(dy>18&&dy<92)rd=min(rd,hypot(dx-(id===1?-10+sin(dy*.12)*4:0)*clamp((90-dy)/22),0));
   if(id===1&&dy>29&&dy<62&&abs(dx)<27)rd=min(rd,abs(dy-53));
   let path=rd<5.6+rng()*1.5;
   if(id===7&&abs(dx)<13)path=true;
   let lava=p.land==='ash'&&abs(sin(dx*.09+dy*.06)+cos(dy*.173))<.077&&!path;
   if(path)c=tint(b[2],.92+.14*rng());
   if(shore)c=id===6?0x25455d:id===14?0x33859a:0x348892;
   if(lava)c=0xf76830;
   const shadeZone=clamp((52-Math.abs(dy))*.08)*clamp((72-abs(dx))*.12);
   c=tint(c,1-.24*shadeZone);
   d.plane(x,y,h,4.015,4.015,c,shore?3:lava?5:0);
   if(h!==0||r>=86||[4,6,9,10,14,15,17,18,19,20].includes(id)){
    for(let side of [0,1]){
     let xx=x+4*side,yy=y+4*(1-side),other=details(xx,yy,nearest(xx,yy)).h;
     if(other!==h)d.quad(x-2+4*side,y+2-4*side,min(other,h),4*(1-side),4*side,0,0,0,abs(other-h),tint(c,.82))
    }
   }
   if(shore&&path&&r>112)d.box(x,y,-.85,4.03,3.95,.98,tint(0x94653f,.95+.15*rng()));
   if(shore||lava)continue;
   let short=['rock','ash','snow','stone'].includes(p.land);
   if(path){
    if(rng()<.33)d.box(x+chance(),y+chance(),h,1+rng()*1.4,.6+rng(),.37,tint(c,1.17));
    continue
   }
   if(rng()<(short?.14:.68)){
    let len=short?.8:1.6+rng()*1.5;
    for(let j=0;j<(short?1:3);j++){
     let u=x+chance()*1.7,v=y+chance()*1.4;
     let ink=tint(c,.84+rng()*.47);
     d.quad(u,v,h,.66,0,0,.3,0,len*rng()+.5,ink,1);
     if(!short&&rng()<.085&&r<142&&r>47)d.box(u,v,h+len*.54,1.06,1.1,1,[0xfffaab,0xffc130,0xfff3d1,0xf58264,0xce96f2][floor(rng()*5)],1);
    }
   }
   if(r>96&&rd>13&&!(abs(dx)<60&&dy>0)&&!(id===21&&abs(dx-74)<30&&abs(dy-102)<41)){
    if(!short&&rng()<(p.land==='forest'?.044:.017)||id===5&&rng()<.011){
     const type=id===5||p.land==='forest'&&rng()<.42?6:['autumn','gold'].includes(p.land)&&rng()<.84?3:floor(rng()*3);
     let obj=plants[type].clone(),scale=(.46+rng()*1.04)*(r<147?.87:1);
     obj.scale.setScalar(scale);put(group,obj,x,y,h-1);
     d.plane(x+2,y-1,h+.09,10*scale,9*scale,tint(c,.6));
    }else if(rng()<.015||short&&rng()<.04){
      let w=rng()*6+1;
      d.box(x,y,h,w,w*.87,w*.74,shade(c,0x625968,.54));
      d.box(x-.25*w,y,h+w*.68,w*.47,w*.52,w*.2,shade(c,0xc1aea3,.42))
    }
   }
  }
  group.add(d.mesh());root.add(group);return group;
 }
 let last='';
 return (x,y)=>{
   const a=floor(x/size),b=floor(y/size);let key=a+'/'+b;
   if(key===last)return;last=key;
   let keep=new Set();
   for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
     let k=(a+i)+'/'+(b+j);keep.add(k);
     if(!chunks.has(k))chunks.set(k,add(a+i,b+j))
   }
   chunks.forEach((g,k)=>{if(!keep.has(k)){g.removeFromParent();g.children.at(-1).geometry.dispose();chunks.delete(k)}})
 }
}
