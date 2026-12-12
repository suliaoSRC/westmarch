import {places} from './places.js';
import {itinerary,nearest,dist,floorZ,lake,beacons} from './land.js';
import {audio} from './music.js';
import {mix,clamp} from './vox.js';
const {sin,cos,abs,sqrt,min,max,hypot,atan2}=Math;
const key='arda.sky.v1';
export const S={
 x:55,y:85,z:0,p:places[1],dir:-.02,moving:0,pace:0,fx:42,fy:91,fz:0,fd:0,history:[],
 t:0,steps:{},done:{},cycle:.12,still:0,ride:[],trip:0,view:false,mount:'',star:{},
 track:0,night:false,
 get light(){return beacons.find(l=>!this.star[l.id]&&(this.track===l.id||(!this.track&&!this.trip&&dist(this.x,this.y,l)<16)))},
 get step(){return this.steps[this.p.id]||0},
 get goal(){return this.p.goals[this.step]},
 get hasFriend(){return !!this.done[1]||this.p.id!==1},
 get ready(){return !this.trip&&!!this.goal&&distance(this.goal)<10.1&&abs(this.z-this.goal.z)<6.2},
 get total(){return Object.keys(this.done).length},
 get mainDone(){return places.slice(1,15).every(p=>this.done[p.id])},
 get free(){return dist(this.x,this.y,this.p)>145},
 get next(){
  if(this.p.id===14||this.p.id===24)return places.slice(1).find(p=>!this.done[p.id])?.id||1;
  return this.p.id+1
 }
};
const s=S;
export function resetCam(){
 Object.assign(s,{pitch:s.p.id===1?.303:.39,yaw:s.p.id===1?-.19:.22,zoom:1,panX:0,panY:0,panZ:0,spread:0,orbit:false})
}
export function save(){
 try{localStorage.setItem(key,JSON.stringify({steps:s.steps,done:s.done,star:s.star,track:s.track,night:s.night,pos:[s.x,s.y,s.z,s.dir]}));return true}catch{return false}
}
export function recover(){
 let data;try{data=JSON.parse(localStorage.getItem(key))}catch{}
 if(data?.pos?.length===4&&data.pos.every(Number.isFinite)){
  for(let p of places.slice(1)){
   if(data.done?.[p.id])s.done[p.id]=true;
   if(data.star?.[p.id])s.star[p.id]=true;
   let k=data.steps?.[p.id];
   if(Number.isInteger(k)&&k>=0&&k<=p.goals.length)s.steps[p.id]=k;
  }
  ;[s.x,s.y,s.z,s.dir]=data.pos;
  s.p=nearest(s.x,s.y);s.track=data.track||0;s.night=!!data.night
 }
 audio.setPlace(s.p.id);resetCam();resetMotion()
}
function resetMotion(){
 stop();s.history=[];s.moving=0;s.still=0;s.fx=s.x+9;s.fy=s.y+6;s.fz=s.z;s.fd=s.dir;
 mode()
}
export const distance=q=>hypot(s.x-s.p.x-q.x,s.y-s.p.y-q.y);
const absolute=q=>({x:s.p.x+q.x,y:s.p.y+q.y,z:q.z});
export function checkpoint(first=false){
 let q=first?s.p.route[0]:(s.p.goals[s.step-1]||s.p.route[0]);
 Object.assign(s,absolute(q));s.dir=-.02;resetMotion();save()
}
export function visit(id,replay=false){
 if(!places[id])return;
 s.p=places[id];audio.setPlace(id);s.track=0;
 if(replay)s.steps[id]=0;
 resetCam();checkpoint(true)
}
export function stop(){s.ride=[];s.trip=0}
function mode(){
 const {p,step}=s;
 const dx=s.x-p.x,dy=s.y-p.y;
 let boat=(p.id===9&&step<4&&abs(dx)<28&&dy>-61&&dy<130)||(p.id===10&&step>=2&&step<4&&abs(dx)<21)
  ||(p.id===18&&step===2&&s.z<2&&dy<28);
 let horse=p.id===21&&step>0&&step<3;
 s.mount=horse?'horse':boat?'boat':''
}
// Find the closest walkable piece in three dimensions, including the two
// overlapping turns of the tree stair. Use route index to break ties.
function project(x,y,z,last=s.p.route.length-1){
 const {p}=s;x-=p.x;y-=p.y;
 let error=Infinity,r;
 for(let i=1;i<=last;i++){
  let a=p.route[i-1],b=p.route[i],u=b.x-a.x,v=b.y-a.y,h=b.z-a.z;
  let q=clamp(((x-a.x)*u+(y-a.y)*v)/(u*u+v*v||1));
  let dx=a.x+u*q,dy=a.y+v*q,dz=a.z+h*q;
  let off=hypot(x-dx,y-dy),cost=off*off+((z-dz)*.88)**2;
  if(cost<error){error=cost;r={x:p.x+dx,y:p.y+dy,z:dz,off,j:i-1+q}}
 }
 return r
}
export function navigate(){
 const p=s.p;
 if(s.ride.length){stop();return}
 if(!s.goal)return;
 const end=s.goal.j,node=project(s.x,s.y,s.z,end);
 s.ride=[node,...p.route.slice(Math.floor(node.j)+1,end+1).map(absolute)];
}
export function travel(to){
 s.track=0;
 if(to===s.p.id){checkpoint(true);return}
 const p=s.p,node=project(s.x,s.y,s.z);
 let back=[node,...p.route.slice(0,Math.ceil(node.j)).reverse().map(absolute)];
 if(s.free)back=[absolute(p.route[0])];
 s.trip=to;s.ride=[...back,...itinerary(p.id,to)];s.zoom=.83
}
function allowed(x,y,world){
 const {p,z,step}=s;
 const dx=x-p.x,dy=y-p.y;
 if(x< -829||x>4860||y< -1050||y>2350)return;
 if(hypot(dx,dy)>109)return floorZ(x,y);
 if(p.id===1&&step<2&&dy<19.5&&dy>-8&&abs(dx+11)<12)return;
 if(p.id===6&&step<3&&dy<11&&dy>-14&&abs(dx)<14)return;
 if((p.id===4||p.id===10)&&abs(dx)<25&&abs(dy-85)<8)return 0;
 if(s.mount==='boat'&&p.id===9&&abs(dx)>22&&dy> -52)return;
 let node=project(x,y,z);
 if(node.off<6.4&&abs(z-node.z)<5.1)return node.z;
 let top=world.top(p,x,y);
 if(top>z+2.55||top<z-6&&z>7)return;
 if(lake(p.id,dx,dy)&&!s.mount&&top<1&&node.off>6.6&&![9,10,18].includes(p.id))return;
 return max(top,floorZ(x,y))
}
function manual(dx,dy,world){
 const n=Math.ceil(hypot(dx,dy)/1.22);
 for(let i=0;i<n;i++){
   let ax=s.x+dx/n,ay=s.y+dy/n;
   for(let [x,y] of [[ax,ay],[ax,s.y],[s.x,ay]]){
    let z=allowed(x,y,world);
    if(z!==undefined){s.x=x;s.y=y;s.z=z;break}
   }
 }
}
let foot=0;
export function advance(dt,dx,dy,run,world,say){
 const ax=s.x,ay=s.y;
 if(dx||dy)stop();
 if(s.ride.length){
  let toGo=dt*(s.trip?115:s.mount==='horse'?60:39);
  while(toGo>0&&s.ride.length){
   const q=s.ride[0],d=dist(s.x,s.y,q),dz=q.z??floorZ(q.x,q.y);
   let ratio=min(1,toGo/max(.001,d));
   s.x=mix(s.x,q.x,ratio);s.y=mix(s.y,q.y,ratio);s.z=mix(s.z,dz,ratio);toGo-=d;
   if(ratio===1)s.ride.shift()
  }
 }else if(dx||dy){
   let length=(s.mount==='horse'?61:s.mount==='boat'?28:run?51:29)*dt/max(1,hypot(dx,dy));
   manual((dx*cos(s.yaw)-dy*sin(s.yaw))*length,(dx*sin(s.yaw)+dy*cos(s.yaw))*length,world)
 }
 const d=hypot(s.x-ax,s.y-ay);
 s.still=d>.012?0:s.still+dt;s.moving=mix(s.moving,d>.012?1:0,clamp(dt*17));
 if(d>.012){
  s.pace+=min(d,dt*48)*.38;
  let turn=atan2(s.x-ax,s.y-ay)-s.dir;s.dir+=atan2(sin(turn),cos(turn))*clamp(dt*19);
  if(s.t-foot>.32){audio.cue(s.mount==='horse'?'horse':s.mount==='boat'?'water':'step');foot=s.t}
  s.history.unshift({x:s.x,y:s.y,z:s.z,len:d});let behind=0;
  const idx=s.history.findIndex(a=>(behind+=a.len)>11);
  if(idx>=0){
   const b=s.history[idx],a=clamp(dt*18);s.history.length=idx+1;
   s.fd=atan2(b.x-s.fx,b.y-s.fy);s.fx=mix(s.fx,b.x,a);s.fy=mix(s.fy,b.y,a);s.fz=mix(s.fz,b.z,a)
  }
  if(s.history.length>160)s.history.length=160;
 }
 const local=nearest(s.x,s.y);
 if(s.p!==local){s.p=local;audio.setPlace(local.id);if(!s.trip)say('进入 '+local.region+' · '+local.name)}
 if(s.trip&&!s.ride.length){s.trip=0;resetCam();say('抵达 '+s.p.name);audio.cue('chime');save()}
 mode()
}
export function complete(){
 let id=s.p.id,q=s.goal;stop();
 s.steps[id]=s.step+1;
 if(!s.goal)s.done[id]=true;
 mode();s.still=0;
 save();return q
}
export function target(){
 if(s.light)return {...s.light,z:s.light.z+36};
 const q=s.trip?places[s.trip]:s.goal;
 if(!q)return null;
 return s.trip?{x:q.x,y:q.y+85,z:15}:{...absolute(q),z:q.z+21.2}
}
