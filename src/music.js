// 《余晖归路》. Six original airs in compound time. Notation uses scale
// degrees, a dash ties the previous note, and a dot is a written rest.
// The left digit of each bar names the bass, the rest is the upper voice.
const airs = {
  hill: [
    '0.2-423 34--2-- 52-1234 46--4-1 05-420- 31-325- 44-1-21 00----.',
    '27-6742 55--4-- 36-54-3 42--1-4 05-7464 32--30- 41-2341 00--...'
  ],
  mist: [
    '5..42-0 23---1- 32-20-3 41--4-- 54-62-4 32---.0 12--31- 00----.',
    '08--742 55--.64 32-304- 41--... 52--.42 31-02-3 41--.6- 00----.'
  ],
  water: [
    '0.427-- 48-74-- 59--7-5 37--2-- 04--2-- 33-20-- 41--4-6 07----.',
    '37--.56 54-52-- 28--7-- 53--2-. 35--.35 04-67-- 48--6-- 07----.'
  ],
  silver: [
    '07--9-- 28---4- 55--724 39--7-- 44---.6 35--3-- 42-146- 07----.',
    '58-79-- 27--4-- 32-5-76 42--.14 31---05 04-27-- 48--6-- 07----.'
  ],
  stone: [
    '00----. 6..1-3- 52--... 45----. 0.0--4- 22--1-- 60--.1- 00----.',
    '0..4--- 51--2-3 42--... 66--.3- 02---1- 50--4-- 31----. 00----.'
  ],
  black: [
    '0.0---- 5...... 61--0-- 4..4--1 00----. 3...1-- 61--3-- 00----.',
    '04----. 52--1-0 6...1-- 44----. 3.2--1- 51--.3- 42--1-- 00----.'
  ],
};
for (const seq of Object.values(airs)) {
  for (let i = 0; i < seq.length; ++i) seq[i] = seq[i].split(' ');
}
// The same tune changes register, scale, pace and air as one crosses a pass.
const regions = [
  'hill 60 60 field', 'hill 62 66 field', 'mist 59 54 rain', 'stone 57 57 wind',
  'silver 62 56 water', 'stone 59 61 wind', 'silver 57 49 lake', 'stone 55 46 cave',
  'silver 64 50 field', 'water 60 55 water', 'mist 57 49 lake', 'black 57 55 wind',
  'black 55 62 vent', 'hill 65 59 field', 'water 62 48 sea', 'mist 60 53 water',
  'stone 56 49 cave', 'silver 59 55 water', 'water 60 61 lake', 'mist 58 51 wind',
  'mist 55 47 field', 'hill 63 72 field', 'stone 58 66 rain', 'silver 60 52 field',
  'black 58 53 vent',
].map(x => {
  const [air, key, tempo, airspace] = x.split(' ');
  return {air, root:+key, pulse:20 / tempo, airspace};
});
const scales = {
  hill: [0,2,4,5,7,9,11], water:[0,2,4,5,7,9,10], silver:[0,2,4,6,7,9,11],
  mist:[0,2,3,5,7,9,10], stone:[0,2,3,5,7,8,10], black:[0,1,3,5,7,8,10]
};
const Hz = n => 440 * Math.pow(2, (n-69)/12);
const panMap = { harp:-.30, reed:.25, flute:.08, bow:-.12, glass:.28, bass:-.08 };
const rate = {ok:.16, click:.061, error:.35, end:2.5, step:.214, chime:.3,
  open:.56, danger:1.13, beat:.11, water:.33, horse:.38};

function orchestra(ctx, initial) {
  const master=ctx.createGain(), bed=ctx.createGain(), bus=ctx.createGain();
  const echo=ctx.createDelay(1), tone=ctx.createBiquadFilter(), reflection=ctx.createGain();
  master.gain.value=0; echo.delayTime.value=.301; tone.frequency.value=2650;
  reflection.gain.value=.19;
  bed.connect(bus); bus.connect(master);
  bus.connect(echo).connect(tone).connect(reflection);
  reflection.connect(master);reflection.connect(echo);
  const limiter=ctx.createDynamicsCompressor();
  limiter.threshold.value=-8;limiter.ratio.value=4;limiter.knee.value=7;
  master.connect(limiter).connect(ctx.destination);
  const wave=(...s)=>ctx.createPeriodicWave(new Float32Array(s.length+1),Float32Array.from([0,...s]));
  const waves={
    harp:wave(1,.36,.24,.12,.065,.035,.013),
    flute:wave(1,.11,.035,.019,.01),
    reed:wave(1,.24,.38,.1,.16,.045,.07,.021,.018),
    bow:wave(1,.47,.255,.19,.076,.068,.032,.011),
    glass:wave(1,.26,.036,.014),
    bass:wave(1,.42,.13,.03)
  };
  const noise=ctx.createBuffer(1,Math.round(ctx.sampleRate*5.7),ctx.sampleRate);
  const a=noise.getChannelData(0);
  for(let i=0;i<a.length;i++)a[i]=2*Math.random()-1;
  let place=initial, region=regions[initial], beatIndex=0, next=0, tick=0, sleep=0, playing=false;
  const last=new Map();
  const breeze=ctx.createBufferSource(), cloud=ctx.createBiquadFilter(), mist=ctx.createGain();
  const weather={
    field:[510,.58,.016], rain:[3100,.37,.026], wind:[340,1.32,.054],
    lake:[870,.66,.023], water:[1380,.54,.032], sea:[620,.54,.053],
    cave:[146,2.5,.035], vent:[171,1.2,.074]
  };
  breeze.buffer=noise;breeze.loop=true;cloud.type='bandpass';mist.gain.value=0;
  breeze.connect(cloud).connect(mist).connect(master);breeze.start();
  const breath=ctx.createOscillator(), width=ctx.createGain();
  breath.frequency.value=.127;width.gain.value=66;
  breath.connect(width).connect(cloud.frequency);breath.start();
  function weatherChange() {
    const [frequency,Q,volume]=weather[region.airspace], t=ctx.currentTime;
    cloud.frequency.setTargetAtTime(frequency,t,.53);
    cloud.Q.setTargetAtTime(Q,t,.51); mist.gain.setTargetAtTime(volume,t,.55);
  }
  weatherChange();
  function envelope(node,dest,t,d,amp,rise,hold,pan) {
    const ampNode=ctx.createGain(),stereo=ctx.createStereoPanner();
    stereo.pan.value=pan;
    node.connect(ampNode).connect(stereo).connect(dest);
    const v=ampNode.gain;
    v.setValueAtTime(0,t);
    v.linearRampToValueAtTime(amp,t+rise);
    if(hold>rise)v.linearRampToValueAtTime(amp*.76,t+hold);
    v.exponentialRampToValueAtTime(.000005,t+d);
  }
  function note(inst,n,t,d,volume,pan=panMap[inst],fx=false){
    const o=ctx.createOscillator();
    const hz=Hz(n),bow=inst==='bow',wind=inst==='flute'||inst==='reed';
    o.setPeriodicWave(waves[inst]);o.frequency.value=hz;
    let rise=.008,hold=0;
    if(wind||bow){
      rise=bow?d*.31:Math.min(.12,.21*d);hold=d*(bow?.69:.6);
      const ease=o.detune;
      ease.setValueAtTime(wind?-13:0,t);
      ease.linearRampToValueAtTime(0,t+rise);
      // Light vibrato after the tongued attack; no per-voice LFO.
      for(let j=0,u=rise+.11;u<hold;j++,u+=.109)ease.linearRampToValueAtTime((j%2?1:-1)*(bow?3:7),t+u);
    }else if(inst==='bass')rise=.034;
    envelope(o,fx?bus:bed,t,d,volume,rise,hold,pan);
    o.start(t);o.stop(t+d+.015);
  }
  function brush(t,d,level,center,pan,Q=.9){
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
    src.buffer=noise;src.connect(filter);filter.type='bandpass';filter.Q.value=Q;
    filter.frequency.setValueAtTime(center,t);
    filter.frequency.exponentialRampToValueAtTime(center*.49,t+d);
    envelope(filter,bus,t,d,level,Math.min(.055,d*.12),0,pan);
    src.start(t,Math.random()*3);src.stop(t+d+.02);
  }
  const scale=n=>region.root+scales[region.air][(n%7+7)%7]+12*Math.floor(n/7);
  function renderBeat(t,b) {
    const {air,pulse:u,airspace}=region;
    const bar=Math.floor(b/6),i=b%6,phrase=(bar>>3)%4;
    const sparse=air==='black'||air==='stone',warm=air==='hill';
    const part=airs[air][[0,1,0,1][phrase]][bar%8];
    const root=+part[0],n=part[i+1];
    const beat=t+(i%3===1?.013:0);
    const offset=root>=4?-7:0;
    const chord=root+offset;
    if(i===0){
      note('bass',scale(chord)-12,t,6*u,.09);
      // Slowly moving pairs beneath the plucks, alternating reeds and bowed strings.
      for(const j of [2,4]){
        const inst=warm&&j===4?'reed':'bow';
        const pitch=scale(chord+j)-(chord+j>=5?12:0)-(sparse?12:0);
        note(inst,pitch,t+.022*j,7*u,inst==='bow'?.038:.018,j===4?-.28:.27);
      }
      if(airspace==='sea')brush(t,1.98,.056,780,bar%2?.32:-.32,.44);
      if(airspace==='vent'&&bar%2===0)brush(t,2.53,.21,138,.22,1.4);
      if(airspace==='rain')brush(t,1.85,.022,3100,.52,.62);
    }
    const fig=(bar%2?[0,4,7,2,9,4]:[0,2,4,7,4,9])[i];
    if(!sparse||i%3===0){
      if(i!==5||bar%2===0)note('harp',scale(chord+fig)-(i===0?12:0),
        beat,4.74*u,(i===0?.064:.036)*(phrase===2?.7:1),i%2?.29:-.35);
    }
    if(n!=='-'&&n!=='.'){
      let len=1;while(part[i+1+len]==='-')len++;
      const lead=warm&&phrase%2===1?'reed':sparse&&phrase===1?'bow':'flute';
      const pitch=scale(+n)-(sparse?12:0);
      if(phrase!==2||bar%2){
        note(lead,pitch,beat,(len+.32)*u,(i%3===0?.09:.072)*(lead==='reed'?.78:1));
        if(len>2&&!sparse)note('glass',pitch+12,beat+.035,2.45,.015,-.3);
      }else note('harp',pitch+12,beat,2.5,.036,.4);
      if(phrase===3&&len>=3)note('harp',scale(+n+4),beat+u*1.52,1.75,.031);
    }
  }
  function schedule(){
    if(!playing)return;
    const t=ctx.currentTime;
    if(next<t+.012)next=t+.03;
    while(next<t+.165){
      renderBeat(next,beatIndex);
      beatIndex=(beatIndex+1)%192;next+=region.pulse;
    }
    tick=setTimeout(schedule,80)
  }
  function play(on){
    clearTimeout(sleep);clearTimeout(tick);
    playing=on;
    master.gain.setTargetAtTime(on?.81:0,ctx.currentTime,on?.13:.044);
    if(on){ctx.resume().catch(()=>{});schedule()}
    else{sleep=setTimeout(()=>ctx.suspend().catch(()=>{}),320);last.clear()}
  }
  function change(id){
    if(id===place)return;
    place=id;
    const nextRegion=regions[place];
    if(nextRegion.air!==region.air||nextRegion.root!==region.root){
      // Finish the outgoing gesture, then start the new place on a downbeat.
      next=ctx.currentTime+.55;
      beatIndex=place%2?0:48;
    }
    region=nextRegion;weatherChange();
  }
  function cue(type) {
    if(!playing||!Object.hasOwn(rate,type))return;
    const now=ctx.currentTime;
    if(now-(last.get(type)??-10)<rate[type])return;
    last.set(type,now);
    const t=now+.008, side=Math.random()*.22-.11;
    const sing=(inst,pitch,q,d,v,pan=side)=>note(inst,pitch,t+q,d,v,pan,true);
    const harp=(keys,step,volume=.075)=>keys.forEach((n,j)=>{
      sing('harp',n,j*step,1.57,volume);
      sing('glass',n+12,j*step+.008,.93,volume*.21,-side)
    });
    switch(type){
    case 'click':
      brush(t,.095,.042,1530,side);sing('harp',76,0,.22,.026);break;
    case 'ok':
      harp([scale(2),scale(4),scale(7)],.094);break;
    case 'chime':
      harp([scale(4),scale(8),scale(11)],.15);
      sing('glass',scale(11),.32,2.45,.043);break;
    case 'end':
      [50,57,62,66,69,74].forEach((n,j)=>sing('bow',n,j*.13,3.73,.042,(j-2.5)*.14));
      harp([62,66,69,74,76,78,81,86],.136,.072);
      sing('flute',74,1.11,2.24,.079);break;
    case 'error':
      sing('harp',60,0,.51,.08);sing('harp',55,.126,.52,.087);break;
    case 'danger':
      brush(t,.83,.11,345,.21);sing('bass',39,0,1.73,.13);
      sing('reed',51,0,.61,.062,.24);sing('reed',50,.19,.9,.063,-.23);break;
    case 'open':
      brush(t,1.08,.12,493,-.22,1.65);sing('bow',43,0,.66,.055);
      sing('harp',55,.38,1.15,.063);sing('harp',62,.49,1.13,.056);break;
    case 'beat':
      sing('bass',48,0,.42,.18);brush(t,.17,.18,827,side);break;
    case 'horse':
      [0,.147].forEach((s,i)=>{
        sing('harp',i?47:43,s,.19,.11);
        brush(t+s,.17,.176,i?733:581,side,1.67)
      });break;
    case 'water':
      brush(t,1.04,.093,1300,side,.49);
      brush(t+.122,.69,.087,572,-side,.65);break;
    case 'step':{
      const stone=[2,6,7,10,11,12,13,14,16,19,22,23,24].includes(place);
      brush(t,.166,stone?.062:.043,stone?813:2050,side);
      sing('bass',42+Math.random()*3,0,.163,stone?.041:.026);break
    }
    }
  }
  return {play,change,cue}
}

let player, enabled=false, id=0;
const visible=()=>!document.hidden;
const sync=()=>player?.play(enabled&&visible());
export const audio={
  enable(on) {
    if(on&&!player){
      const Context=window.AudioContext||window.webkitAudioContext;
      if(!Context)return false;
      try{
        player=orchestra(new Context(),id);
        document.addEventListener('visibilitychange',sync);
        window.addEventListener('pagehide',()=>player.play(false));
        window.addEventListener('pageshow',sync);
        window.addEventListener('blur',()=>player.play(false));
        window.addEventListener('focus',sync);
      }catch{return false}
    }
    enabled=Boolean(on&&player);sync();return enabled;
  },
  setPlace(k) {
    id=Number.isInteger(k)&&regions[k]?k:0;
    player?.change(id);
  },
  cue(type){if(enabled)player?.cue(type)}
};
