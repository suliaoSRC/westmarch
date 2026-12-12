import {T,Draw,clamp,put,tint} from './vox.js';
const {cos,sin,abs,PI}=Math;
function build(parent,fn,x=0,y=0,z=0){const d=new Draw();fn(d);return put(parent,d.mesh(),x,y,z)}
function walker(parent,blue=false){
 const root=put(parent,new T.Group(),0,0),skin=blue?0xe8a266:0xffc17e,
 edge=blue?0x154854:0x751e20,cloth=blue?0x247888:0xd13d21,glint=blue?0x57c2be:0xff6940;
 const body=put(root,new T.Group(),0,0);
 const leg=[-1,1].map(s=>build(body,d=>{
  d.box(0,0,-2.4,1.75,1.85,2.8,0x54332a);
  d.box(0,.4,-3.55,2,2.9,1.5,0x321f25);
  d.box(0,.95,-2.6,1.85,1.8,.41,0x965233)
 },s*1.28,0,3.57));
 build(body,d=>{
  d.box(0,0,3,5.3,3.9,4,0x5f3829);
  d.box(0,0,4.5,5.2,4.2,3.3,0xeabc76);
  d.box(0,-.88,4,6.5,3.4,3.9,cloth);
  d.box(0,0,7.1,6.9,5.8,1.2,edge);
  d.box(0,.4,7.74,6.3,5.5,1,glint);
  d.box(0,3.14,7.3,1.35,.45,1.3,0xffca42,4);
  // hood, fringe and face
  d.box(0,-.5,8.4,7.35,5.7,5.35,edge);
  d.box(0,-.72,9.2,7.7,5.7,4.65,cloth);
  d.box(0,1.7,8.4,5.3,2.48,4.2,skin);
  d.box(0,1.9,12,6.2,2.4,1.45,0x592921);
  d.box(.4,2.9,11.2,1,1,1.7,0x592921);
  for(let s of [-1,1]){
    d.box(s*1.46,3.01,9.56,.8,.54,1.51,0x30151b);
    d.box(s*2.1,2.96,9.13,.91,.3,.57,0xdc6d46);
    d.box(s*3.2,1.9,9.2,1.26,2.2,4.39,cloth)
  }
  d.box(0,-.07,12.9,7.48,6.89,1.4,glint);
  d.box(0,-.75,14.3,5.5,5.8,1.1,cloth);
  d.box(0,-2.1,15.39,3.4,3.56,.84,edge);
  // brass clasp on a leather rucksack
  d.box(0,-3.32,4.3,4.86,2.15,4.95,0x51281b);
  d.box(0,-3.46,4.75,4.24,2.22,3.8,0xb96a2b);
  d.box(0,-3.55,7.1,4.59,2.45,1.65,0xe2993c);
  d.box(0,-4.8,6.39,.89,.58,1.5,0xffdc70,4);
  d.box(0,-3.75,8.82,6.52,1.86,1.57,0xf4d297);
  for(let s of [-1,1])d.box(s*1.91,-3.82,8.8,.66,2,1.59,0x70402a)
 });
 const coat=build(body,d=>{
   d.box(0,-.14,-4,6.4,1.18,4.1,edge);d.box(0,-.67,-4.9,7.5,1.1,2.44,cloth)
 },0,-2.4,7.2);
 const arms=[-1,1].map(s=>build(body,d=>{
  d.box(0,0,-2.5,1.64,2.6,2.94,cloth);
  d.box(0,.25,-3.31,1.58,2,1.21,skin)
 },s*3.12,0,7.03));
 const shadow=build(root,d=>{
   d.plane(0,0,.16,7.45,5.2,0x433832);
   d.plane(0,0,.17,5.2,6.44,0x433832)
 });
 if(blue)root.scale.setScalar(.91);
 return {root,body,walk(t,speed,bob,dir,lift){
  let g=sin(bob)*speed;
  body.rotation.y=dir;
  shadow.visible=!lift;
  body.position.y=abs(g)*1.32+.14*(sin(t*2.7)+1)+lift;
  body.rotation.x=speed*.14;
  leg[0].rotation.x=g*.84;leg[1].rotation.x=-g*.84;
  arms[0].rotation.x=-g*.67;arms[1].rotation.x=g*.67;
  coat.rotation.x=.13+speed*.51+sin(t*4)*.15
 }};
}
export function cast(parent){
 const guy=walker(parent),friend=walker(parent,true);
 const hull=build(parent,d=>{
   for(let i=-6;i<=6;i++){
    let w=Math.round(10.7-i*i*.158);
    d.box(0,i*2,0,w,2.07,1.32,0x63321e);
    for(let s of [-1,1]){
     let x=s*(w*.5-.35);d.box(x,i*2,1,1.42,2,1.6+i*i*.067,0x9e5429);
     d.box(x,i*2,2.6+i*i*.067,1.42,2,.8,0xdb9b49)
    }
    if(i%4===2)d.box(0,i*2,1.2,w,1.94,.49,0xaf6e41)
   }
   d.box(0,12,2,3,1.7,4,0xad733d);
   for(let s of [-1,1])for(let j=0;j<8;j++)d.plane(s*(5.4-j*.28),-3-j*2,0,1.28,1.45,0x83dfe4,3)
 });
 const horse=build(parent,d=>{
   d.box(0,0,4.48,6,13,5.2,0x904326);
   d.box(0,5,6.5,4.7,3.7,6.8,0xa85126);
   d.box(0,7,11.1,4.24,5.79,4.5,0xb45e33);
   d.box(0,9.73,10.9,4,2.5,2.69,0x54281c);
   d.box(0,-1,9.36,6.9,6.6,1.44,0x513428);
   d.box(0,3,8,1.8,2,7,0x492923);d.box(0,-7,2.8,2,2.51,6,0x472120);
   for(let s of [-1,1]){
    d.box(1.5*s,6.7,15,1.15,1.4,2.6,0x672e1f);
    d.box(2.12*s,7.4,13.4,.31,1,1.21,0x291c1d);
   }
 });
 const legs=[-1,1,-1,1].map((s,i)=>build(horse,d=>{
  d.box(0,0,-5.5,1.8,2,5.5,0x844223);d.box(0,.13,-5.5,1.9,2.4,1.6,0x36231c)
 },s*1.95,i>1?4:-4,5.5));
 return state=>{
  const {x,y,z,dir,t,pace,moving,step,p,mount}=state;
  let boat=mount==='boat',riding=mount==='horse',lift=boat?1.4+.55*sin(t*2.1):riding?8:0;
  guy.root.position.set(x,z,y);guy.walk(t,moving*(lift?0:1),pace,dir,lift);
  horse.visible=riding;hull.visible=boat;
  if(boat){hull.position.set(x,z+lift-1.5,y);hull.rotation.y=dir;hull.rotation.z=.06*sin(t*2.4)}
  if(riding){horse.position.copy(guy.root.position);horse.rotation.y=dir;legs.forEach((l,i)=>l.rotation.x=(i%3?-1:1)*sin(pace)*moving*.6)}
  let waiting=p.id===1&&step<4;
  friend.root.visible=waiting||(!lift&&state.hasFriend&&p.id<=14);
  if(waiting)friend.root.position.set(p.x-36,0,p.y+60);
  else friend.root.position.set(state.fx,state.fz,state.fy);
  friend.walk(t,waiting?0:moving,pace+.88,waiting?1.3:state.fd,0);
 };
}
export function cottage(root){
 const door=build(root,d=>{
  for(let j=-10;j<=10;j++){
    const h=Math.floor(Math.sqrt(10.43**2-j*j)),k=10+j;
    d.box(k,0,11-h,1,1.52,1+h*2,0x122c25);
    d.box(k,.92,11-h,1,1.04,1+h*2,tint(0x21744c,[.68,1.18,.95][k%3]));
    if(k%3===1)d.box(k,1.53,11-h,.48,.21,1+h*2,0x459353)
  }
  for(let i of [7,15]){d.box(4,1.6,i,6,.7,1.13,0x463224);d.box(6,2,i,.7,.41,.63,0xe5aa40)}
  d.box(10,1.76,9.5,4,1,4,0x8c5024);
  d.box(10,2.75,10,3,2,3,0xe99b29);
  d.box(9.47,3.3,11.8,1.66,1.51,1.1,0xffed92,4)
 },-21,17);
 const smoke=Array.from({length:8},(_,j)=>build(root,d=>{d.box(0,0,0,1,1,1,tint(0xe6d6be,.86+j*.018))}));
 const flies=Array.from({length:6},(_,j)=>build(root,d=>{
   for(let s of [-1,1])d.box(.76*s,0,.05,.98,1.4,1.28,[0xffd064,0xfffee5,0x78dfdf][j%3],4)
 }));
 const pack=build(root,d=>{
   d.box(0,0,0,5,4,5,0xaf5d20);d.box(0,0,3,5.47,4.44,1.4,0xffba4b);d.box(0,2.5,2,1,.5,1,0xffec80,4)
 },-17,0,1);
 const letter=build(root,d=>{d.box(0,0,0,5.36,3.45,.7,0xfff1b5);d.box(0,.3,.6,1.16,1,.54,0xb03922)},24,38,5.15);
 let swing=0,last=0;
 return (t,step)=>{
  swing=clamp(swing+Math.min(1,t-last)*(step>1?1:-1)*1.2);last=t;
  door.rotation.y=(.5-.5*cos(swing*PI))*1.53;
  pack.visible=step<3;letter.visible=step===0;
  smoke.forEach((o,j)=>{
   let k=(t*.167+j/8)%1;o.position.set(-36.5+22*k*k+sin(t+j)*1.3,55+k*28,-6+sin(t+j)*1.8);
   o.scale.setScalar((.55+sin(k*PI)*4.4)*(k>.82?(1-k)*5:1))
  });
  flies.forEach((o,j)=>{
   o.position.set(j*13-40+sin(t*.84+j*3)*4,7.7+sin(t*2.37+j*2.3)*2.8,34+cos(t+j)*4);
   o.scale.x=.24+abs(cos(t*9+j))*.74;o.rotation.y=t*.93+j
  })
 }
}
