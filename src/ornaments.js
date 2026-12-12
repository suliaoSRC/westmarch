import {vignette} from './vignette.js';
import {objectIcon} from './objects.js';
import {relic} from './relics.js';
import {rand} from './vox.js';
const el=id=>document.getElementById(id), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const verbs=[null,
 '读信 开门 收拾 会合','询问 打听 核对 辨认','侦察 举火 撤离','上行 聆听 商议 收好',
 '听风 通过 接绳 辨路','查看 读铭 低语 拉住 进门','举灯 绕行 潜行 离开','凝视 歇脚 领取',
 '解缆 稳船 呼应 系舟','会合 熄灯 划船 登岸','观察 避开 回应 回望','试探 搀扶 拉住 逃离 呼救',
 '交付 团聚 远眺','告别 托付 送行','辨认 敲击 寻访','辨认 寻找 敲击','校准 核验 提闸',
 '推箱 转动 交付','核对 敲击 开锁','静听 搬开 交谈','接信 送信 下马 放信',
 '侦察 拉紧 扶起 吹响','查看 辨认 记录 核对 摹写','观察 潜行 速写 撤回'
];
export const verb=s=>verbs[s.p.id].split(' ')[s.step]||'互动';
const palette={
 gold:['#483116','#ffdb83','#edd192','leaf'],
 autumn:['#542414','#ffda79','#fab854','maple'],
 dusk:['#291d36','#ffc48b','#ee9f66','dust'],
 moss:['#122d21','#efe68c','#b9ee82','leaf'],
 rain:['#0b2230','#cde5e9','#92bfdb','none'],
 snow:['#142f43','#e0fcff','#aedcfa','none'],
 mist:['#132e34','#ffdf9d','#e6eadf','mist'],
 moon:['#111734','#a9ebfa','#a0dfff','star'],
 cave:['#111321','#f9ca83','#d8be89','dust'],
 venom:['#0d2829','#b5feb3','#82cc80','star'],
 fire:['#360e14','#ffb569','#fa6035','ash']
};
function folio(){
 const leaves=Array.from({length:6},(_,i)=>{
  const a=(i*13+26)*Math.PI/180,x=50-43*Math.cos(a),y=50+43*Math.sin(a);
  return '<g transform="translate('+x+' '+y+') rotate('+(-i*14-23)+')"><path fill="#c79042" d="M1 0L-5-4 -9-7 -9-3 -6 2Z"/><path fill="currentColor" d="m-1 0-8-7 5 1Z"/><path fill="#ffecac" d="m1 1 2-7 3-3-1 6z"/></g>'
 }).join('');
 return '<svg viewBox="0 0 100 100" fill="none" aria-hidden="true"><circle cx="50" cy="50" r="41" stroke="#382318" stroke-width="6"/><circle cx="50" cy="50" r="41" stroke="currentColor" stroke-width="2.3"/><path d="M8 52Q12 94 51 94Q88 94 92 52" stroke="#463023" stroke-width="3"/><path d="M8 52Q12 94 51 94Q88 94 92 52" stroke="#c38a3f" stroke-width="1.3"/>'+leaves+'<g transform="translate(100 0) scale(-1 1)">'+leaves+'</g><path fill="#643215" stroke="currentColor" stroke-width="1.5" d="m50 85 6 7-6 7-6-7z"/><path fill="currentColor" d="m50 88 3 4-3 4-3-4Z"/></svg>'
}
function motes(kind,id){
 const parent=el('weather');
 parent.innerHTML='';parent.className=kind;
 if(reduced.matches||kind==='none')return;
 const r=rand(164+id);
 for(let i=0;i<(kind==='leaf'?7:kind==='maple'?13:18);i++){
  let leaf=kind==='maple'||kind==='leaf';
  const b=document.createElement('b');
  const y=i%3===0?r()*27:31+r()*61;
  const x=i%2?r()*21:73+r()*24;
  b.style.cssText='left:'+x+'%;top:'+y+'%;--drift:'+(r()*145+25)+'px;--s:'+(.48+r()*.68)+';--life:'+(leaf?10+r()*12:4+r()*7)+'s;--age:-'+(r()*14)+'s';
  b.appendChild(document.createElement('i'));
  parent.appendChild(b)
 }
}
const D=()=>'<svg viewBox="0 0 20 24"><use href="#i-diamond"/></svg>';
export function setupHud(){
 document.querySelectorAll('[data-icon]').forEach(n=>n.insertAdjacentHTML('afterbegin',objectIcon(n.dataset.icon)));
 el('filigree').innerHTML=folio();
 el('quill').innerHTML=objectIcon('feather');
 el('ruling').innerHTML='<i></i>'+D()+'<i></i>';
 el('marker').querySelector('.bead').insertAdjacentHTML('beforeend',D()+D());
}
export function musicIcon(on){
 const b=document.querySelector('[data-do="music"]');
 b.setAttribute('aria-pressed',on);
 b.querySelector('.object-icon').outerHTML=objectIcon(on?'sound':'mute')
}
let biome='',last='',route='',count=0;
function sprite(s){
 const goal=s.goal?.action||'';
 if(s.light)return objectIcon('lamp');
 if(s.trip)return objectIcon('compass');
 if(/读信|回信|传信|急信|告别/.test(goal))return objectIcon('letter');
 if(/手记|地图|书|路书/.test(goal))return objectIcon('book');
 if(/光|灯|火/.test(goal))return objectIcon('lamp');
 if(/脚|撤|离开|通过|进入/.test(goal))return objectIcon('boots');
 if(/开|铜把手|转动|拉住|搬开/.test(goal))return objectIcon('hand');
 if(/观察|回望|方向|侦察/.test(goal))return objectIcon('compass');
 return relic(s.p.id)
}
function pulse(node,frames,ms){
 if(!reduced.matches)node.animate(frames,{duration:ms,easing:'cubic-bezier(.2,.7,.18,1)'})
}
export function decorate(s){
 const {p,step,night,goal}=s;
 const key=night?'moon':p.id===4?'autumn':p.id===22&&step===4?'gold':p.atmos;
 if(key!==biome){
  biome=key;
  const [ink,gold,light,weather]=palette[key]||palette.gold;
  const style=document.documentElement.style;
  style.setProperty('--ambient',ink);style.setProperty('--glint',gold);style.setProperty('--mote',light);
  motes(weather,p.id)
 }
 const place=[p.id,key,s.trip,s.free,s.track].join('_');
 if(place!==last){
  last=place;el('landmark').innerHTML=vignette(s.trip||p.id,night);
  el('caption').lastElementChild.textContent=p.name;
  pulse(el('heading'),[{opacity:.16,transform:'translateX(-17px)'},{opacity:1,transform:'none'}],620);
  pulse(el('seal'),[{transform:'rotate(-12deg) scale(.82)'},{transform:'none'}],650)
 }
 const q=[p.id,step,s.light?.id,s.trip].join('_');
 if(route!==q){
  route=q;
  el('marker').querySelector('.bead span').innerHTML=sprite(s);
  el('progress').innerHTML=s.light||s.trip?'':p.goals.map((g,i)=>'<i class="'+(i<step?'filled':g===goal?'active':'')+'"></i>').join('');
  el('progress').setAttribute('aria-label','第 '+Math.min(step+1,p.goals.length)+' 步，共 '+p.goals.length+' 步');
  pulse(el('task'),[{opacity:.08,transform:'translateY(6px)'},{opacity:1,transform:'none'}],380);
  pulse(el('marker').querySelector('.bead span'),[{transform:'scale(.5)'},{transform:'scale(1.16)'},{transform:'none'}],450)
 }
 if(count!==s.total){
  count=s.total;const c=el('counter');
  c.textContent=count;c.hidden=!count;
  pulse(c,[{transform:'scale(1.5)'},{transform:'none'}],500)
 }
 el('go').classList.toggle('following',!!s.ride.length);
}
export function ornamentNote(s){
 const n=document.querySelector('article.note');
 if(n)n.insertAdjacentHTML('afterbegin','<div class="notepic" aria-hidden="true">'+vignette(s.p.id,s.night)+'</div>')
}
export function arrival(s){
 const load=el('loading');
 load.querySelector('.lamp').innerHTML=vignette(s.p.id,s.night);
 load.querySelector('small').textContent='前往'+s.p.name;
}
export function reveal(){
 pulse(el('shade'),[{backgroundColor:'rgba(254,226,165,.27)'},{backgroundColor:'rgba(254,226,165,0)'}],530)
}
