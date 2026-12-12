// Moving landmarks and local clues. Draw uses x, south, height, whereas
// Three.js puts height in .y. Each place owns all of its meshes and state.
import {Draw,T,clamp,put,rand} from './vox.js';
const {sin,cos,abs,PI,max,pow}=Math, turn=PI*2;
const honey=0xffcc57, cream=0xffec98, gold=0xe4a147, wood=0x613928;
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const at=(o,x,y,z)=>o.position.set(x,z,y);
function piece(parent,x,y,z,draw){
 const d=new Draw();
 draw(d);
 return put(parent,d.mesh(),x,y,z)
}

function hillPost(root){
 const flutter=banner(root,78,96,0,28,19,0x296445);
 const post=piece(root,78,96,0,d=>{
  for(let s of [-1,1]){
   d.box(s*3,0,0,1.5,2,10,wood);
   d.box(s*3,0,9,2,2,1,gold)
  }
  d.box(0,0,3,9,1,4,0x99582d);
  d.box(0,0,4,4,1.5,1.2,0xf5eabd)
 });
 const letter=piece(post,0,1,5,d=>{
  d.box(0,0,0,4,1,3,0xffedc2);
  d.box(0,.61,.7,1,.5,1,0xb52d23)
 });
 const answer=banner(root,10,36,22,14,12,0x296445);
 return (t,step)=>{
  const raised=step>=2;
  letter.visible=raised;
  flutter(t,raised?.93:.45+.23*sin(t*1.19));
  answer(t+.5,raised?1:.13)
 }
}
function hornburg(root){
 const supports=[-1,1].map(s=>piece(root,32+7*s,28,0,d=>{
  d.box(0,0,0,1.25,1.2,12,0x98643d);
  d.box(0,0,5,1.43,1.46,1,0x3c414a);
  d.box(0,0,10.2,1.43,1.46,1,0x3c414a)
 }));
 const sunlight=piece(root,-32,-14,82,d=>{
  for(let j=0;j<12;j++){
   const x=7*sin(turn*j/12),y=7*cos(turn*j/12);
   d.box(x,y,0,1,1,2,0xffd06f,4)
  }
 });
 const signal=banner(root,-24,16,44,13,15,0x33706a);
 return (t,step,cycle,since)=>{
  const f=step===2?ease(since/.85):step>2?1:0;
  for(let j=0;j<2;j++){
   supports[j].rotation.z=(j*2-1)*(.13+.75*f);
   supports[j].scale.y=.74+.43*f
  }
  signal(t,step>=4?1:.17);
  sunlight.visible=step>=4;
  if(sunlight.visible)sunlight.scale.y=.07+ease(since/1.4)
 }
}
function garden(root){
 const stones=[[6,45,1],[56,4,2],[7,-46,13],[-55,5,2]].map(([x,y,z],index)=>{
  const marker=piece(root,x,y,z,d=>{
   d.box(0,0,-z,7,5,z+5,0x686e68);
   d.box(0,0,5,8,6,1,0xa9ab8c);
   d.box(0,0,6,5,4,1,0xb4b899)
  });
  const marks=[0x242937,honey].map((color,layer)=>piece(marker,0,0,0,d=>{
   for(let i=0;i<=index;i++){
    let x=(i-index*.5)*1.55;
    d.box(x,2.5,1,.8,.5,3.4,color,layer*4);
    d.box(x,0,7,.8,3.2,.36,color,layer*4)
   }
  }));
  return marks
 });
 return (t,step)=>{
  for(let i=0;i<4;i++){
   stones[i][0].visible=step<=i;
   stones[i][1].visible=step>i
  }
 }
}
function beacon(root){
 // Narrow translucent cone with its apex at the crown. Its path continues
 // behind the tower for the quiet part of the cycle, away from the route.
 const arm=put(root,new T.Group(),0,-12,115);
 const glow=new T.MeshBasicMaterial({color:0xff5832,transparent:true,opacity:.1,
  blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false});
 const ray=new T.Mesh(new T.ConeGeometry(13,1,16,1,true),glow);
 ray.geometry.addEventListener('dispose',()=>glow.dispose());
 arm.add(ray);
 const footprint=piece(arm,0,0,0,d=>{
  for(let j=-7;j<=7;j++){
   let width=2*Math.round(Math.sqrt(49-j*j));
   if(width)d.plane(0,j*1.9,0,width,1.88,0xf30100)
  }
 });
 footprint.material=glow;
 const plume=piece(root,0,-12,123,d=>{
  for(let j=-11;j<=11;j++){
   const h=1+2.8*abs(sin(j*1.78+.5));
   d.box(j,sin(j)*2,-3-.033*j*j,.81,.94,h+3,0xff6a25,5)
  }
 });
 return (t,step,cycle)=>{
  const close=step===1;
  const dist=close?61:119;
  const angle=close?.738:.564;
  const f=cycle<.54?ease(cycle/.54):ease((cycle-.54)/.46);
  const yaw=cycle<.54?angle+.88-1.76*f:angle-.88-(turn-1.76)*f;
  arm.rotation.y=yaw;
  const drop=close?109:114.7;
  ray.scale.y=Math.hypot(drop,dist);
  ray.rotation.x=-Math.atan2(dist,drop);
  ray.position.set(0,-drop*.5,dist*.5);
  glow.opacity=(cycle<.54?.118:.041)+.008*sin(t*13);
  plume.scale.y=1+.21*sin(t*8.14)+.08*sin(t*11);
  plume.rotation.z=.085*sin(5*t);
  at(footprint,0,dist,-drop+.1)
 }
}
const factories={
 13(root){
  const petal=blossoms(root),wave=banner(root,-19,29,14,12,14,0x3b6492);
  return (t,step)=>{wave(t,.76+.21*cos(t));petal(t,step)}
 },
 14:shipAtQuay,15:willow,16:barrowBell,17:barrels,18:lakeCrane,
 19:mountainDoor,20:creek,21:hillPost,22:hornburg,23:garden,24:beacon
};
export function props(root,p){
 const setup=factories[p.id];
 if(!setup)return ()=>{};
 const model=root.children[0];
 const objects=put(root,new T.Group(),0,0);
 const animate=setup(objects,model);
 const cuts=[];
 model?.traverse(node=>{if(node.userData.cut)cuts.push(node)});
 let last=-1,start=0;
 return (t,step=0,cycle=0)=>{
  if(last!==step||start>t){
   start=t;
   last=step
  }
  objects.visible=true;
  for(const mesh of cuts)mesh.visible=model.userData.slices.visible;
  animate(t,step,cycle,t-start)
 }
}

function willow(root){
 const twigs=[];
 for(let j=0;j<9;j++){
  let x=-39+2.65*j,y=15+3*sin(j),z=46+3*sin(j+2);
  const strand=piece(root,x,y,z,d=>{
   for(let i=0;i<24;i++){
    d.box(.54*sin(i*.63+j),0,-i*1.8-1,1.2,1.1,2.1,i%2?0x86a43a:0x679438,2);
    if(i%2)d.box(1.18*sin(i*.63+j),1,-i*1.8-1,1.6,.8,1.7,0xb7c954,2)
   }
  });
  twigs.push(strand)
 }
 return (t,step,cycle,since)=>{
  const f=step>2?1:step===2?ease(since/1.1):0;
  twigs.forEach((strand,j)=>{
   strand.rotation.z=.052*sin(2*t+j*.42)+(j<5?-1:1)*f*(.6-.075*abs(j-4));
   strand.rotation.x=.03*cos(t+j*.5)
  })
 }
}
function barrowBell(root){
 const bell=piece(root,9,28,15,d=>{
  d.box(0,0,-3,.4,.4,3,wood);
  d.box(0,0,-5.2,2.1,2.1,2.4,0xc58734);
  d.box(0,0,-6,3.75,3.75,1,gold);
  d.box(0,0,-7,1,1,1.1,cream,4)
 });
 const fire=piece(root,0,25,0,d=>{
  for(let s of [-1,1]){
   d.box(s*6,0,0,.9,.9,1.8,honey,4);
   d.box(s*6,0,1.5,.7,.7,2,cream,4)
  }
 });
 fire.position.y=5;
 return (t,step,cycle,since)=>{
  bell.rotation.z=sin(t*7)*((step===2?.42:.08)+.4*max(0,1-since*.8));
  fire.visible=step>=3;
  fire.scale.y=.9+.17*sin(t*11)
 }
}
function barrels(root){
 const barrels=Array.from({length:4},()=>piece(root,0,0,0,d=>{
  for(let k=0;k<9;k++){
   const w=k<2||k>6?5:6,c=k===1||k===6?0x383744:0xc28145;
   d.box(0,0,k,w-2,w,1,c);d.box(0,0,k,w,w-2,.95,c)
  }
  d.box(0,0,9,3.8,3.8,.42,0xe1ad62);
  d.box(1,0,9.43,.84,.84,.15,wood)
 }));
 return (t,step,cycle,since)=>{
  for(let j=0;j<barrels.length;j++){
   const b=barrels[j],x=((t*7+(step===3?since*7:0)+j*41+3)%164)-82;
   // The low arch admits the half-submerged barrels.
   const y=16-2*sin(x*.08)+1.7*cos(t*1.41+j),dip=1.75*ease((13-abs(x))/6);
   at(b,x,y,-4.3-dip+.37*sin(t*3+j));
   b.rotation.set(.2*cos(t*2+j),t*.6+j,.24*sin(t*2+j));
   b.visible=abs(x)<79&&(j===0||j===2||step===3)
  }
 }
}
function lakeCrane(root,model){
 const [box,cable]=detach(model,(x,y,z)=>{
  if(x>=-1.5&&x<=3.5&&y>=19.5&&y<=24.5&&z>=11&&z<=16)return 1;
  if(x>=.5&&x<=1.5&&y>=21.5&&y<=22.5&&z>=16&&z<25)return 2;
  return 0
 },2);
 const line=piece(root,1,22,26,d=>d.box(0,0,-1,.6,.6,1,0xe5bb82));
 cable.visible=false;
 const cargo=piece(root,25,-1,9,d=>{
  d.box(0,0,0,6,5,5,0xc5834b);
  for(let x of [-2,2])d.box(x,0,0,.75,5.2,5.2,wood);
  d.box(0,2.7,2,2,.4,1.6,cream)
 });
 return (t,step,cycle,since)=>{
  const rise=step===1?ease(since/1.7):step>=2?1:0;
  const down=step===2?ease(since/1.55):step>2?1:0;
  const height=11+7.25*rise-16*down;
  const swing=sin(t*2.1)*(.44+.38*rise)*(1-down);
  at(box,swing,0,height-11);
  box.visible=step<3&&(step!==2||since<2.1);
  line.scale.y=max(.01,box.visible?26-(height+4.5):5);
  line.rotation.z=swing/line.scale.y;
  cargo.visible=step>=3;
  cargo.position.y=9+4*(1-ease(since/.78))
 }
}
function mountainDoor(root){
 const seam=piece(root,37,6.6,37,d=>{
  d.box(0,0,0,5.2,.3,9,0xff9637,4);
  d.box(0,.2,0,.67,.32,9,cream,4)
 });
 const slab=piece(root,37,7,37,d=>{
  d.box(0,0,0,5.1,.63,9,0x786d6b);
  d.box(.8,.2,3,.95,.6,.9,0x4a3833)
 });
 const key=piece(slab,.8,.71,3,d=>{
  d.box(0,0,0,1.1,.7,1.25,honey,4);
  d.box(0,0,-.73,.5,.6,1,cream,4)
 });
 const bird=piece(root,43,11,41,d=>{
  d.box(0,0,0,3,2.3,2,0x9a5035);
  d.box(-1,0,1,2.6,2.3,2.2,0xb87f48);
  d.box(-2.9,0,1.2,1.7,1.2,.85,gold);
  d.box(-1.4,1.2,2,.6,.6,.6,0x291f22);
  d.box(2.1,0,1.2,2,2,.72,wood)
 });
 return (t,step,cycle,since)=>{
  const open=step>=3?ease(since/1.7):0;
  slab.position.x=37-4.92*open;
  seam.visible=step>=3;
  key.visible=step>=2&&(cycle>=.54||step===3);
  bird.rotation.z=step<3?.72*pow(max(0,sin(t*7)),3):-.14;
  bird.position.y=41+.3*sin(t*2.6)
 }
}
function creek(root){
 const branch=piece(root,-2,27,1,d=>{
  for(let i=-8;i<=8;i++){
   d.box(i*.67,i*.74,.6*cos(i*.6),2,2,1.5,0x65432c);
   if(i===-3||i===4)for(let j=1;j<5;j++)d.box(i*.67-j,i*.74,j*.56,1.4,1.6,1.4,wood)
  }
 });
 const current=piece(root,-2,27,1.05,d=>{
  for(let j=0;j<6;j++)d.plane(j*3,1.6*sin(j),0,1.63,.7,0xd8f9ed,3)
 });
 return (t,step,cycle,since)=>{
  const f=step===2?ease(since/1.52):step>2?1:0;
  at(branch,-2+19*f,27-9*f,1+4*sin(f*PI));
  branch.rotation.y=f*1.29;
  current.visible=f>.68;
  current.position.x=-13+(t*7)%10
 }
}
// A single baked landmark can contain multiple moving pieces. Partition
// complete quads, including the cut planes, so they still separate by layer.
// Child meshes reuse the static attributes and keep their own index lists.
function detach(model,which,count){
 const pivots=Array.from({length:count},()=>put(model,new T.Group(),0,0));
 for(const m of [model,model.userData.slices]){
  if(!m?.geometry?.index)continue;
  const g=m.geometry, V=g.getAttribute('position').array,I=g.index.array;
  const lists=Array.from({length:count+1},()=>[]);
  for(let j=0;j<I.length;j+=6){
   const a=I[j]*3,b=I[j+2]*3;
   const x=(V[a]+V[b])*.5,y=(V[a+2]+V[b+2])*.5,z=(V[a+1]+V[b+1])*.5;
   lists[which(x,y,z)].push(I[j],I[j+1],I[j+2],I[j+3],I[j+4],I[j+5]);
  }
  g.setIndex(lists[0]);
  pivots.forEach((pivot,j)=>{
   if(!lists[j+1].length)return;
   const part=new T.BufferGeometry();
   part.setAttribute('position',g.getAttribute('position'));
   part.setAttribute('dye',g.getAttribute('dye'));
   part.setIndex(lists[j+1]);
   const obj=new T.Mesh(part,m.material);
   obj.frustumCulled=false;
   if(m!==model)obj.userData.cut=true;
   pivot.add(obj)
  })
 }
 return pivots
}
// Wind acts most strongly at the free end. Vertices move together at
// shared column boundaries so the hem doesn't come apart on a gust.
function banner(root,x,y,z,h,w,col){
 piece(root,x,y,z,d=>{
  d.box(0,0,0,1,1,h,wood);
  d.box(0,0,h-1.7,1.6,1.6,1.2,gold);
  d.box(0,0,h,1,1,1.3,cream)
 });
 const flag=piece(root,x,y,z+h-2,d=>{
  for(let i=0;i<w;i++){
   let k=Math.max(1,Math.round((w-i)*.43));
   d.box(i+.5,0,-k,1,.55,k,i===1?gold:col);
   d.box(i+.5,0,-k-.65,1,.62,.65,gold);
   if(i>=3&&i<=5&&w>=13)d.box(i+.5,0,-3.2-abs(i-4),1,.7,1.3,cream)
  }
 });
 const pos=flag.geometry.attributes.position,base=pos.array.slice();
 pos.setUsage(T.DynamicDrawUsage);
 flag.frustumCulled=false;
 return (t,strength=1)=>{
  for(let i=0;i<base.length;i+=3){
   const u=base[i]/w;
   pos.array[i]=base[i]*(.32+.68*strength);
   pos.array[i+1]=base[i+1]+u*(strength*1.24*sin(u*7-t*5)-w*.75*(1-strength));
   pos.array[i+2]=base[i+2]+u*(2.2*strength*sin(u*8-t*6)+.45*sin(u*4-t*2.2))
  }
  pos.needsUpdate=true;
 }
}
function blossoms(root){
 const rng=rand(13);
 const petals=piece(root,0,0,0,d=>{
  for(let j=0;j<42;j++)d.box(0,0,0,1.1,.89,.56,j%3?0xffefdb:0xffb9bf,2)
 });
 const data=Array.from({length:42},()=>[rng(),rng(),rng()]);
 const pos=petals.geometry.attributes.position,base=pos.array.slice();
 pos.setUsage(T.DynamicDrawUsage);petals.frustumCulled=false;
 return (t,step)=>{
  petals.visible=step>=2;
  if(!petals.visible)return;
  for(let j=0;j<data.length;j++){
   const [a,b,c]=data[j],f=(t*(.09+b*.05)+a)%1;
   const x=7+b*13+sin(5*f+turn*c)*5+f*40,y=-3+45*f+c*8+3*sin(12*f+j);
   const z=89+c*3-87*f*f+1.2*sin(t*2+j);
   for(let i=j*72;i<(j+1)*72;i+=3){
    pos.array[i]=base[i]+x;
    pos.array[i+1]=base[i+1]+z;
    pos.array[i+2]=base[i+2]+y
   }
  }
  pos.needsUpdate=true
 }
}
function shipAtQuay(root,model){
 const [ship,plank]=detach(model,(x,y,z)=>{
  if(y>=12.5&&y<18&&z>4&&z<=11&&(abs(x+10)<4.6||abs(x+31)<1.6||abs(x-17)<1.6))return 2;
  if(y>12.5||y< -8.5||x< -58||x>44)return 0;
  if(y< -.5&&(x>36||x< -45))return 0;
  return 1
 },2);
 const foam=piece(root,0,0,0,d=>{
  for(let i=0;i<16;i++)for(let s of [-1,1]){
   d.plane(s*(6+i*.75),i*1.5,.05,1.4+i%3,1.1,0xc1e6d9,3)
  }
 });
 return (t,step,cycle,since)=>{
  const dt=step>=3&&!model.userData.slices.visible?since:0;
  const q=ease((dt-.65)/10),r=ease((dt-.75)/5);
  const scale=(1-.45*r-.28*q)*(1-ease((dt-9)/2));
  ship.visible=scale>.004;
  ship.scale.setScalar(max(.001,scale));
  ship.rotation.set(.011*sin(t*1.6),-r*1.42,.007*sin(.9*t));
  at(ship,8*r-20*q,-3*r-109*q,scale*.22*sin(t*1.7));
  plank.position.y=-14*ease(dt/.8);
  plank.visible=dt<.8;
  foam.visible=dt>2&&dt<11;
  at(foam,ship.position.x,ship.position.z+28*scale,-.88+.04*sin(3*t));
  foam.scale.setScalar(max(.01,scale*r));
 }
}
