import {setupHud,musicIcon,decorate,ornamentNote,verb,arrival,reveal} from './ornaments.js';
import {stage} from './stage.js';
import {audio} from './music.js';
import {places,names} from './places.js';
import {chart} from './chart.js';
import {relic} from './relics.js';
import {clamp} from './vox.js';
import {beacons,dist} from './land.js';
import {S as s,save,recover,visit,stop,checkpoint,resetCam,navigate,travel,advance,complete,target} from './travel.js';
const el=q=>document.getElementById(q),$=q=>document.querySelector(q),pad=n=>String(n).padStart(2,'0');
const {atan2,hypot,PI,min,max,abs}=Math;
const ui=Object.fromEntries(['world','panel','hud','marker','place','goal','region','counter','toast','timer','photo','go','act','pad','loading','lift'].map(id=>[id,el(id)]));
const icon=q=>'<svg aria-hidden="true"><use href="#i-'+q+'"/></svg>';
const btn=(name,label,gold=false)=>'<button data-do="'+name+'"'+(gold?' class="gold"':'')+'>'+label+'</button>';
const keys=new Set(),touch={x:0,y:0},pointers=new Map();
let world,dialog='',busy=true,toastID,lastUI='',snap=true,enabled=false,beat=[],beatTime=0,watched=null;
let freeze=false,saveAt=0,nearStep=0,failCount=0;
const timing={wind:['风雪太强','风势减弱'],heat:['热气喷发','落石停歇'],tide:['暗流翻涌','水面平静'],shadow:['危险逼近','阴影退去'],sun:['锁孔仍隐在石壁里','最后一束光']};
function say(msg,ms=2450){
 ui.toast.textContent=msg;ui.toast.classList.add('show');clearTimeout(toastID);
 toastID=setTimeout(()=>ui.toast.classList.remove('show'),ms)
}
function release(){
 keys.clear();pointers.clear();touch.x=touch.y=0;ui.pad.firstElementChild.style.transform=''
}
function close(){
 dialog='';ui.panel.hidden=true;ui.panel.className='';ui.panel.innerHTML='';release();lastUI='';
 ui.hud.hidden=s.view;ui.photo.hidden=!s.view;ui.toast.classList.remove('show')
}
function show(k,html,type=''){
 release();dialog=k;ui.panel.hidden=false;ui.hud.hidden=true;ui.panel.className='overlay '+type;
 ui.toast.classList.remove('show');
 ui.panel.innerHTML='<article role="dialog" aria-modal="true" class="paper '+type+'"><button class="cross" aria-label="关闭" data-do="close">'+icon('quit')+'</button>'+html+'</article>';
 ui.panel.dataset.kind=k;
 if(k==='note')ornamentNote(s);
 ui.panel.firstChild.scrollTop=0
}
function jump(id,replay=false){
 close();visit(id,replay);snap=true;failCount=0;beat=[];audio.cue('chime');
 if(!world.has(id)){arrival(s);ui.loading.hidden=false;busy=true}
 else reveal()
}
function map(mode='atlas'){
 close();dialog='map';release();ui.hud.hidden=true;
 chart({panel:ui.panel,names,done:s.done,current:s.p.id,mode,onClose:close,
  onPick:id=>{if(mode==='atlas')jump(id);else{close();travel(id);say('沿路前往'+names[id]+'，移动可中断行程')}},
  onRoam:()=>map('roam')})
}
function entries(){
 const cards=places.slice(1).map((p,i)=>{
  const owned=s.done[p.id],current=p.id===s.p.id;
  const label=owned?p.relic:p.name;
  return '<button class="'+(owned?'earned':'locked')+(current?' here':'')+'" title="'+label+'" data-do="entry-'+p.id+'">'+
    relic(p.id)+'<span>'+p.name+'</span></button>'
 });
 const n=Object.keys(s.done).filter(n=>+n<=14).length;
 show('log','<div class="binding"><div class="leaf">' +
  '<small>中土行记　·　纪念物 '+s.total+' / 24</small><h2>旅程手记</h2>'+
  '<h3>东行与归途 <span>'+n+' / 14</span></h3><div class="collection">'+cards.slice(0,14).join('')+'</div></div>'+
  '<div class="leaf"><div class="quests">'+btn('lamps','✦ 守夜人的六盏灯　'+Object.keys(s.star).length+' / 6')+'</div>'+
  '<h3>各地旧闻 <span>'+(s.total-n)+' / 10</span></h3><div class="collection">'+cards.slice(14).join('')+'</div></div></div>'+
  '<div class="strip">'+btn('map','展开舆图')+btn('close','继续旅行',true)+'</div>','wide')
}
function lanterns(){
 const count=Object.keys(s.star).length;
 let options=beacons.map(l=>btn('seek-'+l.id,(s.star[l.id]?'✦ ':'◇ ')+l.title+' · '+names[l.a]+' — '+names[l.b])).join('');
 show('lights','<small>支线 · '+count+' / 6</small><h2>守夜人的六盏灯</h2><p>选一盏灯，从附近的镇口出发。沿金色标记步行寻找，在灯下按 E 点亮它。集齐六盏灯后可以开启夜行。</p><div class="choices">'+options+(count===6?btn('night',s.night?'恢复各地原有光线':'开启夜行',true):'')+'</div><div class="strip">'+btn('log','手记')+btn('close','返回')+'</div>')
}
function lightLamp(){
 const l=s.light;
 if(dist(s.x,s.y,l)>16){say('跟着金色标记走近路灯，按住 Shift 可以奔跑。');return}
 s.star[l.id]=true;s.track=0;stop();save();audio.cue('end');
 let count=Object.keys(s.star).length;
 show('lamp','<small>守夜人的六盏灯　·　'+count+' / 6</small><h2>'+l.title+' 已亮起</h2><p>'+l.note+'</p>'+(count===6?'<p class="end">六盏灯全部点亮了。夜色里，路灯和萤火会伴随你继续旅行。</p>':'')+'<div class="strip">'+btn('close','继续探索')+(count===6?btn('night','开启夜行',true):btn('lamps','寻找下一盏',true))+'</div>')
}
function entry(id){
 const p=places[id],k=s.steps[id]||0;
 const notes=p.goals.slice(0,k).map(q=>'◇ '+q.note).join('\n');
 show('entry','<div class="reward">'+relic(id)+'</div><small>'+pad(id)+' · '+p.era+'</small><h2>'+p.name+'</h2><p class="end">'+(s.done[id]?'已收藏 · '+p.relic:'待寻找 · '+p.relic)+'</p><p>'+notes+'</p><p class="muted">'+(p.goals[k]?'接下来 · '+p.goals[k].action:p.passage)+'</p><div class="strip">'+btn('log','手记')+btn('jump-'+id,'抵达入口',true)+(s.done[id]?btn('replay-'+id,'重玩本章'):'')+'</div>')
}
function pause(){
 const stored=save();
 show('pause','<small>中土行记　·　旅行暂停</small><h2>'+s.p.name+'</h2><p>'+s.p.region+'　/　'+s.p.era+'</p><div class="choices">'+btn('close','继续旅行',true)+btn('retry','回到上一个落脚点')+btn('map','离开此地 · 展开舆图')+btn('help','操作与玩法')+'</div><p class="muted">'+(stored?'已保存到当前浏览器。下次打开可从这里继续。':'当前浏览器无法保存，下次打开将重新开始。')+'</p>')
}
function help(){
 show('help','<small>中土行记　·　行前须知</small><h2>沿路拾起记忆</h2><p>方向键或 WASD 行走，Shift 奔跑。手机用左下摇杆。拖动画面环视，滚轮或双指缩放。</p><p>漂浮的小物件指向目标。R 沿路寻到目标，再按 E 互动。危险时留意提示条，等指针走进绿色区域。</p><p>M 展开舆图，可以直达地点，也可以选「漫游中土」沿路赶往。J 翻阅手记，V 观景或截图。Esc 暂停，卡住时可返回落脚点。</p><p class="muted">14 段主线与 10 篇旧闻可自由探索。地形经过压缩，旅人、任务和对白为原创改编。</p><div class="strip">'+btn('pause','返回')+btn('close','出发',true)+'</div>')
}
function endcard(q=null,milestone=''){
 const p=s.p,id=p.id,n=s.total===24?1:s.next;
 let heading=milestone||(id<=14?'旅程 '+pad(id)+' · '+p.name:'旧闻 · '+p.name);
 show('end','<small>'+heading+'</small><div class="row"><div class="reward">'+relic(id)+'</div><h2>'+p.relic+'</h2></div>'+(q?'<p>'+q.note+'</p>':'')+'<p class="end">'+p.passage+'</p>'+
  (milestone?'<p>手记已收录 '+s.total+' 件纪念物。'+(s.total===24?'旅程在这里合上，你随时都能回到那扇绿门前。':'舆图上还有未收集的旧闻。')+'</p>':'')+
  '<div class="choices">'+btn('jump-'+n,(s.total===24&&n===1?'回到夏尔 · ':id===14?'下一处 · ':'启程 · ')+names[n]+icon('arrow'),true)+btn('ride-'+n,'沿路赶往'+names[n])+'</div><div class="strip">'+btn('close','留在此地')+btn('log','手记')+btn('map','舆图')+'</div>')
}
function success(){
 const wasMain=s.mainDone,wasTotal=s.total;
 const q=complete();beat=[];failCount=0;nearStep=0;
 audio.cue(!s.goal?'end':q.action.includes('门')?'open':'ok');
 if(!s.goal){
  let title=s.total===24&&wasTotal<24?'二十四件旧物 · 大陆全境已走访':s.mainDone&&!wasMain?'归航 · 十四段主线已完成':'';
  endcard(q,title);return
 }
 show('note','<small>'+s.p.name+'　·　'+s.step+' / '+s.p.goals.length+'</small><p>'+q.note+'</p><div class="strip">'+btn('close','继续<kbd>E</kbd>',true)+'</div>','note')
}
function choice(i){
 let puzzle=s.goal?.challenge;
 if(puzzle?.correct===i){close();success();return}
 audio.cue('error');
 if(s.p.id===14){close();say('可以再沿着海堤走一走。');return}
 let prev=s.p.goals[s.step-1];
 el('tip').textContent='再想一想。'+(prev?.note||'回忆沿途的线索。')
}
function interact(){
 if(s.light){lightLamp();return}
 if(s.trip){stop();say('已停在路边');return}
 const q=s.goal;
 if(!q){endcard();return}
 if(!s.ready){if(!s.ride.length)navigate();return}
 stop();const c=q.challenge;
 if(!c){success();return}
 if(typeof c==='object'){
   show('quiz','<small>'+s.p.name+'　·　'+q.action+'</small><h2>'+c.q+'</h2><div class="choices">'+btn('choose-0',c.a)+btn('choose-1',c.b)+'</div><p id="tip" class="muted"></p>');return
 }
 if(c==='beat'){
  if(!beat.length||beat[0]!==q||s.t-beatTime>2.45){beat=[q];beatTime=s.t;audio.cue('beat');say('再快敲一下',900);return}
  const ago=s.t-beatTime;
  if(beat.length===1&&ago<1.05){beat.push(q);beatTime=s.t;audio.cue('beat');say('停一拍，等提示变绿',725);return}
  if(beat.length===2&&ago>=.7){success();return}
  beat=[];say('节奏错开了。前两下连敲，再等一拍。');audio.cue('error');return
 }
 if(c==='listen'){
  if(s.still>2)success();else say('站定片刻，听清溪水的方向。');return
 }
 if(s.cycle<.54){
   audio.cue('danger');failCount++;
   if(failCount>=2){checkpoint();failCount=0;say('退回安全处。等指针走进绿色区域再试。')}
   else say(timing[c][0]+'，等到绿色区域再行动。');return
 }
 success()
}
function changeView(){
 release();
 if(!s.view){
  watched={yaw:s.yaw,pitch:s.pitch,zoom:s.zoom};
  s.view=true;s.orbit=false;s.zoom=1;s.spread=0;s.panX=s.panY=s.panZ=0;
 }else{
  Object.assign(s,watched);s.view=false;s.spread=0;s.orbit=false
 }
 ui.lift.value=0;
 ui.photo.hidden=!s.view;ui.hud.hidden=s.view;
 document.body.classList.toggle('framing',s.view);
 $('[data-do=rotate]').setAttribute('aria-pressed','false')
}
function shoot(){
 world.resizeDetail(1.7);world.draw(s,0,true);
 ui.world.toBlob(blob=>{
  if(!blob){say('截图未能生成');return}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='中土行记-'+s.p.name+'.png';
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)
 });
 world.resizeDetail(1);world.draw(s,0,true)
}
function action(key){
 if(!key||busy)return;
 let [what,arg]=key.split('-');let id=+arg;
 switch(what){
 case 'act':interact();break;
 case 'go':if(s.track){s.track=0;save();say('已停止追踪路灯')}else if(s.trip||s.goal)navigate();else map('roam');break;
 case 'lamps':lanterns();break;
 case 'night':s.night=!s.night;save();close();break;
 case 'seek':{
   const l=beacons[id-1];
   if(s.star[id]){say(l.note);return}
   jump(l.a);s.track=id;save();say('跟随标记，亲自走到路灯旁。');break
 }
 case 'pause':pause();break;
 case 'close':close();break;
 case 'retry':close();checkpoint();snap=true;break;
 case 'replay':jump(id,true);break;
 case 'help':help();break;
 case 'jump':jump(id);break;
 case 'ride':close();travel(id);break;
 case 'map':map();break;
 case 'log':entries();break;
 case 'entry':entry(id);break;
 case 'view':changeView();break;
 case 'rotate':s.orbit=!s.orbit;$('[data-do=rotate]').setAttribute('aria-pressed',s.orbit);break;
 case 'resetcam':resetCam();ui.lift.value=0;$('[data-do=rotate]').setAttribute('aria-pressed',false);break;
 case 'shot':shoot();break;
 case 'music':enabled=audio.enable(!enabled);musicIcon(enabled);say(enabled?'已开启配乐与音效':'声音已关闭');audio.cue('chime');break;
 case 'choose':choice(id);break;
 }
}
function renderUI(){
 if(dialog||s.view)return;
 const {p,step,ready,goal}=s;
 const lamp=s.light,meters=lamp?Math.round(dist(s.x,s.y,lamp)):0;
 const code=[p.id,step,ready,s.night,s.trip,s.ride.length>0,s.total,s.free,lamp?.id,meters].join('/');
 const c=goal?.challenge;
 if(code!==lastUI){
  lastUI=code;decorate(s);
  ui.region.textContent=s.trip?'远行 · 目的地':(p.id>14?'旧闻 · ':'')+p.region+'　'+(s.night?'夜行':p.era);
  ui.place.textContent=s.trip?names[s.trip]:s.free?p.region+'旷野':p.name;
  ui.goal.textContent=s.trip?'沿路穿行 · 移动可停下':goal?goal.action:'已收录 · '+p.relic;
  ui.act.classList.toggle('ready',ready||!goal);
  ui.act.querySelector('span').textContent=s.trip?'暂停赶路':goal?ready?verb(s):'互动':'启程';
  ui.marker.setAttribute('aria-label',ready?verb(s):'前往目标');
  ui.go.querySelector('span').textContent=s.ride.length?'停下':goal?'寻路':'漫游';
  ui.marker.classList.toggle('near',ready);
  ui.timer.hidden=!(goal&&!s.trip&&c&&typeof c==='string'&&(ready||timing[c]));
  ui.marker.hidden=!goal&&!s.trip&&!lamp;
  if(lamp){
   ui.timer.hidden=true;
   ui.region.textContent='守夜人的六盏灯　'+Object.keys(s.star).length+' / 6';
   ui.place.textContent=lamp.title;
   ui.goal.textContent=meters<=16?'在灯下点火':'步行寻找 · 还剩 '+meters+' 步';
   ui.act.querySelector('span').textContent='点灯';ui.act.classList.toggle('ready',meters<=16);
   ui.marker.classList.toggle('near',meters<=16);
   ui.marker.setAttribute('aria-label','点灯');
   if(s.track)ui.go.querySelector('span').textContent='取消追踪'
  }
 }
 let dest=target();
 if(dest){
  // Settle the icon over the prop, then lift it clear of the traveller's hood.
  if(goal&&!s.trip&&!lamp){
   const d=hypot(dest.x-s.x,dest.y-s.y);
   dest.z-=7.3*clamp((d-11)/18)
  }
  let [x,y]=world.project(dest);
  if(innerWidth<680)y-=9;
  if(ready)y-=9;
  const edge=x<28||x>innerWidth-28||y<30||y>innerHeight-28;
  ui.marker.classList.toggle('edge',edge);
  if(edge)ui.marker.style.setProperty('--angle',atan2(y-innerHeight/2,x-innerWidth/2)+PI/2+'rad');
  ui.marker.style.transform='translate('+Math.round(clamp(x,28,innerWidth-28)-22)+'px,'+Math.round(clamp(y,32,innerHeight-38)-23)+'px)'
 }
 if(!ui.timer.hidden){
  let value=s.cycle,safe=value>=.54,label;
  const dt=s.t-beatTime;
  if(c==='beat'){
   if(beat[0]!==goal||dt>2.45)beat=[];
   value=beat.length===2?min(1,dt*.54/.71):0;safe=value>=.54;
   label=!beat.length?'快敲两下，停一拍，再敲一下':beat.length===1?'再快敲一下':safe?'现在敲最后一下':'等一拍…'
  }else if(c==='listen'){
   value=clamp(s.still/2);safe=value>=1;label=safe?'听清了 · 可以互动':'原地静听两秒'
  }else label=timing[c][+safe]+(safe?' · 可以行动':' · 等待');
  ui.timer.classList.toggle('safe',safe);ui.timer.querySelector('b').style.left=value*100+'%';
  ui.timer.lastElementChild.textContent=label
 }
}
function input(){
 document.addEventListener('click',e=>{
  let b=e.target.closest('[data-do]');
  if(b){b.blur();action(b.dataset.do)}
 });
 window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||busy)return;
  let k=e.code;
  if(['ArrowRight','ArrowLeft','ArrowDown','ArrowUp','Space','Tab'].includes(k)&&!dialog&&!(e.target instanceof HTMLButtonElement))e.preventDefault();
  if(e.repeat)return;
  if(e.target instanceof HTMLButtonElement&&(e.code==='Enter'||e.code==='Space'))return;
  if(k==='Escape'||k==='KeyP'){
   if(dialog==='map')$('[data-chart=close]').click();
   else if(dialog)close();else if(s.view)changeView();else pause();return
  }
  if(dialog){
   if(dialog==='map'&&k==='KeyM')$('[data-chart=close]').click();
   else if(dialog==='log'&&k==='KeyJ'||dialog==='note'&&['KeyE','Enter','Space'].includes(k))close();
   else if(dialog==='quiz'&&['Digit1','Digit2'].includes(k))choice(k==='Digit1'?0:1);
   return
  }
  keys.add(k);
  if(s.view){if(k==='KeyV')changeView();if(k==='KeyF')shoot();return}
  action(({KeyR:'go',KeyE:'act',Space:'act',KeyJ:'log',KeyM:'map',Tab:'map',KeyV:'view',KeyH:'help',KeyB:'music'})[k])
 });
 addEventListener('keyup',e=>keys.delete(e.code));
 addEventListener('blur',()=>{freeze=true;release();save()});
 addEventListener('focus',()=>{freeze=false});
 addEventListener('pagehide',save);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){release();save()}freeze=document.hidden});
 let w=ui.world,zoomBy=r=>s.zoom=clamp(s.zoom*r,.58,s.view?3.8:2.65);
 w.addEventListener('wheel',e=>{e.preventDefault();zoomBy(Math.exp(-e.deltaY*.0011))},{passive:false});
 w.addEventListener('contextmenu',e=>e.preventDefault());
 w.onpointerdown=e=>{
  if(dialog)return;
  pointers.set(e.pointerId,e);w.setPointerCapture(e.pointerId);s.orbit=false;$('[data-do=rotate]').setAttribute('aria-pressed',false)
 };
 w.onpointermove=e=>{
  let a=pointers.get(e.pointerId);if(!a)return;
  if(pointers.size>1){
    let b=[...pointers.values()].find(t=>t.pointerId!==a.pointerId);
    const d=o=>max(1,hypot(b.clientX-o.clientX,b.clientY-o.clientY));zoomBy(d(e)/d(a))
  }else{
    s.yaw+=(e.clientX-a.clientX)*.008;
    s.pitch=clamp(s.pitch+(e.clientY-a.clientY)*.005,.155,1.29)
  }
  pointers.set(e.pointerId,e)
 };
 w.onpointercancel=w.onpointerup=w.onlostpointercapture=e=>pointers.delete(e.pointerId);
 ui.lift.oninput=()=>{s.spread=+ui.lift.value};
 const move=e=>{
  if(!ui.pad.hasPointerCapture(e.pointerId))return;
  const b=ui.pad.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,l=max(30,hypot(x,y));
  touch.x=x/l;touch.y=y/l;ui.pad.firstElementChild.style.transform='translate('+touch.x*30+'px,'+touch.y*30+'px)'
 };
 ui.pad.onpointerdown=e=>{ui.pad.setPointerCapture(e.pointerId);move(e)};ui.pad.onpointermove=move;
 ui.pad.onpointercancel=ui.pad.onlostpointercapture=ui.pad.onpointerup=()=>{touch.x=touch.y=0;ui.pad.firstElementChild.style.transform=''}
}
let prev=0,qaHold=false;
const down=(a,b)=>+(keys.has(a)||keys.has(b));
function update(dt){
 if(freeze)return;
 if(!dialog||['note','end','quiz'].includes(dialog))s.t+=dt;
 let dx=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+touch.x,dy=down('KeyS','ArrowDown')-down('KeyW','ArrowUp')+touch.y;
 if(s.view){
   if(s.orbit)s.yaw+=dt*.21;
   s.panX=clamp(s.panX+Math.cos(s.yaw)*dx*dt*60,-120,120);s.panY=clamp(s.panY+Math.sin(s.yaw)*dx*dt*60,-120,120);
   s.panZ=clamp(s.panZ-dy*dt*60,-75,125);
 }else if(!dialog&&!busy){
  s.cycle=(s.cycle+dt/4.9)%1;
  advance(dt,dx,dy,keys.has('ShiftLeft')||keys.has('ShiftRight')||hypot(touch.x,touch.y)>.94,world,say);
  if(s.t-saveAt>3){save();saveAt=s.t}
 }
}
function paint(dt){
 const ok=world.draw(s,dt,snap);
 if(ok){if(busy)reveal();busy=false;ui.loading.hidden=true;snap=false}
 renderUI()
}
function frame(time){
 const dt=min(.083,max(0,(time-prev)/1000));prev=time;
 if(!qaHold&&(!freeze||busy)&&(!dialog||['note','end','quiz'].includes(dialog)||busy)){
   update(dt);paint(dt)
 }
 requestAnimationFrame(frame)
}
function boot(){
 setupHud();recover();
 try{world=stage(ui.world,p=>{
  if(p===s.p){ui.loading.hidden=false;busy=false;show('error','<h2>未能载入'+p.name+'</h2><p>请检查网络，再试一次。</p><div class="strip">'+btn('map','舆图')+'<button id="retryLoad">重新载入</button></div>');el('retryLoad').onclick=()=>{close();world.retry(p)}}
 })}catch(e){
   console.error(e);ui.loading.hidden=true;
   show('error','<h2>需要 WebGL 2</h2><p>请在浏览器中启用图形加速，或使用支持 WebGL 2 的浏览器打开。</p><div class="strip"><button id="demo">浏览中土舆图</button></div>');el('demo').onclick=()=>chart({panel:ui.panel,names,mode:'story',onClose:()=>location.reload()});return
 }
 input();requestAnimationFrame(frame);
 if(__QA__)window.qa={s,action,world,advance:update,paint,jump,hold:v=>{qaHold=v},get busy(){return busy},get dialog(){return dialog},run(dt){while(dt>1e-6){let d=min(dt,1/40);update(d);dt-=d}paint(.25)}}
}
boot()
