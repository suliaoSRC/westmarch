import {T,U,Draw,put,decode,clamp,rand,mix,dispose,rgb} from './vox.js';
import {landscape,dist,roadLights} from './land.js';
import {places} from './places.js';
import {trail} from './trail.js';
import {cottage,cast} from './cast.js';
import {effects} from './effects.js';
import {props} from './props.js';
const {cos,sin,PI,min,max,abs,round,exp,hypot}=Math;
const climate={
  gold:[0xffdc9c,1.08,1.01,.89],rain:[0x507489,.67,.77,.89],
  dusk:[0x9a778b,.87,.74,.82],snow:[0xcfedfc,.85,.99,1.06],
  mist:[0xdff2ea,.96,1.02,1.02],moon:[0x416689,.61,.79,.96],
  moss:[0x759e82,.84,.97,.89],cave:[0x191d2b,.48,.58,.77],
  fire:[0xd4532c,1.09,.8,.75],venom:[0x2b5a54,.58,.88,.77]
};
export function stage(canvas,alarm){
 const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:true});
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,1700);
 const player=cast(scene),land=landscape(scene),lights=roadLights(scene),loaded=new Map(),pending=new Set(),problems=new Set();
 const pathFX=trail(scene);
 const target=new T.WebGLRenderTarget(352,216,{magFilter:T.NearestFilter,minFilter:T.NearestFilter});
 const reflection=new T.Scene(),surface=new T.ShaderMaterial({
  side:T.DoubleSide,
  vertexShader:`attribute vec4 dye; varying vec3 shade; void main(){
   shade=dye.rgb;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
  fragmentShader:`varying vec3 shade;void main(){gl_FragColor=vec4(shade,1.);}`
 });
 let lastReflection='';
 const twin=put(reflection,new T.Mesh(new T.BufferGeometry(),surface),0,0,-2);
 twin.frustumCulled=false;twin.scale.y=-1;
 let cx,cy,cz,eyeSize,drawN=0,limit=1,prevID,roll=0;
 const vec=new T.Vector3(),clear=new T.Color();
 function size(){
   const res=min(.77,Math.sqrt(385000/(innerWidth*innerHeight)))*limit;
   renderer.setSize(round(innerWidth*res),round(innerHeight*res),false)
 }
 size();addEventListener('resize',size);
 const rnd=rand(318);
 const weather=Array.from({length:3},(_,i)=>{
   const d=new Draw();
   for(let j=0;j<(i===2?56:385);j++){
    let x=rnd()*326,y=rnd()*326,z=rnd()*159;
    let c=i===0?0xa8c9d3:i===1?0xf5faff:[0xfad977,0xffb536,0xffe478][j%3];
    if(i===0)d.quad(x,y,z,.34,.12,0,-1.6,0,7,c,4);
    else d.box(x,y,z,.88,.82,.85,c,4)
   }
   let g=new T.Group();scene.add(g);
   const mesh=d.mesh();
   for(let x=0;x<2;x++)for(let y=0;y<2;y++)for(let z=0;z<2;z++)put(g,mesh.clone(),-326*x,-326*y,-159*z);
   return g;
 });
 async function load(p){
  if(loaded.has(p.id)||pending.has(p.id)||problems.has(p.id))return;
  pending.add(p.id);
  try{
   let img=new Image();
   const paths=__ART__;
   img.src=paths[p.id];await img.decode();
   let model=decode(img),group=new T.Group();group.add(model);
   let act=p.id===1?cottage(put(group,new T.Group(),0,0)):p.id<=12?effects(group,p):props(group,p);
   let high=Math.max(...model.userData.tops);
   put(scene,group,p.x,p.y);
   loaded.set(p.id,{group,model,act,high,last:drawN});
  } catch(e){console.error(p.name,e);problems.add(p.id);alarm(p)}
  finally{pending.delete(p.id)}
 }
 function resizeDetail(value){limit=value;size()}
 function top(p,x,y){
  let dx=round(x-p.x),dy=round(y-p.y);
  if(abs(dx)>78||abs(dy)>55)return 0;
  return loaded.get(p.id)?.model.userData.tops[(dy+55)*157+dx+78]??0
 }
 function worldToScreen(point){
  vec.set(point.x,point.z,point.y).project(camera);
  return [(vec.x+1)*.5*innerWidth,(1-vec.y)*.5*innerHeight]
 }
 function draw(state,dt,snap=false){
  drawN++;
  const {p,step,t,x,y,z,cycle,view,yaw,pitch,zoom,spread,trip}=state;
  land(x,y);lights(state);load(p);
  for(let a=1;a<places.length;a++){
   if(a!==p.id&&dist(x,y,places[a])<335)load(places[a])
  }
  let here=loaded.get(p.id),near=dist(x,y,p);
  for(let [key,item] of loaded){
   let focus=key===p.id;
   item.group.visible=focus||dist(x,y,places[key])<314;
   if(!item.group.visible){
    if(loaded.size>3&&drawN-item.last>5){dispose(item.group);loaded.delete(key)}
    continue
   }
   item.last=drawN;
   item.model.userData.slices.visible=view&&spread>.005;
   item.act?.(t,state.steps[key]||0,cycle);
   for(const node of item.group.children)if(node!==item.model)node.visible=!item.model.userData.slices.visible;
  }
  if(prevID!==p.id){
   prevID=p.id;
   if(cx===undefined||hypot(cx-x,cy-y)>300)snap=true
  }
  let high=here?.high||90,rise=view?spread*8:0;
  let zoomH=max(148,high+79),atHome=p.id===1;
  const aspect=innerWidth/innerHeight;
  let h=view?(high+rise+49):atHome?153:zoomH;
  let away=clamp((near-91)/92);
  let inside=(atHome&&y-p.y<21&&y-p.y>-8&&abs(x-p.x+11)<10)||(p.id===2&&y-p.y<16&&near<22);
  if(!view&&inside)h=86;
  let centerBl=(view?.96:trip?.08:inside?.04:.73)*(1-away);
  let qx=mix(x,p.x,centerBl),qy=mix(y,p.y,centerBl);
  if(!view&&away<1){
    qx+=2*sin(yaw)*(1-away);
    qy-=2*cos(yaw)*(1-away);
  }
  let qz=mix(z+10,high*(view?.5:atHome?.464:.52)+rise*.52,centerBl);
  if(view){qx+=state.panX;qy+=state.panY;qz+=state.panZ}
  let adj=clamp((zoom-1)*.95);
  if(!view){
    qx=mix(qx,x,adj);qy=mix(qy,y,adj);qz=mix(qz,z+9,adj)
  }
  let sizeTo=max(h, (view?195:inside?121:201)/aspect)/zoom;
  let speed=(snap||!eyeSize)?1:1-exp(-dt*(trip?12:7));
  cx=mix(cx??qx,qx,speed);cy=mix(cy??qy,qy,speed);cz=mix(cz??qz,qz,speed);
  eyeSize=mix(eyeSize??sizeTo,sizeTo,speed);
  camera.top=eyeSize/2;camera.bottom=-camera.top;camera.right=camera.top*aspect;camera.left=-camera.right;
  camera.updateProjectionMatrix();
  let direction=U.viewer.value.set(-sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch));
  camera.position.set(cx,cz,cy).addScaledVector(direction,780);camera.lookAt(cx,cz,cy);
  U.center.value.set(x,z+7,y);U.hole.value.x=view?0:inside?24:10.4;
  U.explode.value=view?spread:0;U.clock.value=t;
  U.wind.value=p.atmos==='snow'?3:1;
  const w=state.night?'moon':p.id===22&&step===4?'gold':p.atmos;
  const [mist,r,g,b]=climate[w]||climate.gold;
  U.haze.value.lerp(rgb(mist),speed);
  U.climate.value.lerp(vec.set(r,g,b),speed);
  U.light.value.set(.013,.014,.02);
  if(['cave','moon','dusk','venom','rain'].includes(w))U.light.value.set(.068,.072,.091);
  U.reach.value=clamp(eyeSize/159,1,1.24);
  U.fogStart.value=view?142:117;
  U.fogEnd.value=w==='mist'?279:w==='cave'?233:369;
  let haze=U.haze.value;
  renderer.setClearColor(clear.setRGB(haze.x,haze.y,haze.z,T.SRGBColorSpace));
  U.lightAt.value.set(x,z+9,y);
  U.glow.value=w==='cave'?(step>.1?1.16:.29):state.mount==='boat'?.1:w==='gold'?.08:.39;
  if(atHome){U.lightAt.value.set(p.x-11,10,p.y+16);U.glow.value=step>1?.69:.10}
  if(p.id===6&&step>=2){U.lightAt.value.set(p.x,22,p.y+15);U.glow.value=.54+.09*sin(t*2)}
  if(p.id===19&&step===2&&cycle>.54){U.lightAt.value.set(p.x+37,40,p.y+8);U.glow.value=.97}
  if(state.night){U.lightAt.value.set(x,z+8,y);U.glow.value=.97}
  let index=w==='rain'?0:w==='snow'?1:['fire','moon','moss'].includes(w)?2:-1;
  for(let [i,field] of weather.entries()){
    field.visible=i===index;
    if(field.visible){
     let fall=i===0?-132:i===1?-18:6;
     let ox=t*(i===0?24:i===1?(cycle>.54?6:21):4);
     field.position.set(x+((ox+163)%326-163),((t*fall%159+238.5)%159)-79.5+58,y)
    }
  }
  player(state);pathFX(state);
  U.hasMirror.value=0;
  if(here&&near<218&&[4,6,9,10,14,15,17,18,19,20].includes(p.id)&&!U.explode.value){
   const stamp=[p.id,cx.toFixed(1),cy.toFixed(1),cz.toFixed(1),eyeSize.toFixed(2),yaw,pitch,aspect].join('/');
   if(stamp!==lastReflection){
    lastReflection=stamp;twin.geometry=here.model.geometry;
    twin.position.set(p.x,-2,p.y);
    renderer.setRenderTarget(target);renderer.setClearColor(0,0);renderer.render(reflection,camera);
    renderer.setRenderTarget(null);renderer.setClearColor(clear,1);
   }
   U.hasMirror.value=1;U.mirror.value=target.texture;
   U.viewport.value.set(canvas.width,canvas.height);
  }
  renderer.render(scene,camera);
  return !!here
 }
 return {draw,top,project:worldToScreen,resizeDetail,has:id=>loaded.has(id),retry:p=>{problems.delete(p.id);load(p)},get stats(){return renderer.info.render}};
}
