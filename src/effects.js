// Moving parts share the scene's pixel shader. Coordinates are east, south, up.
import { T, Draw, put, rand, clamp, mix } from './vox.js';

const { sin, cos, PI, round, sqrt, min, max, abs, floor } = Math;
const tau = 2*PI;
const gold = 0xffcc57, ivory = 0xffec98, flame = 0xff6926, ice = 0xa8efff;
const smooth = f => (f=clamp(f), f*f*(3-2*f));
const fract = x => x-floor(x);

function prop(parent,x,y,z,paint){
  const d=new Draw();
  paint(d);
  return put(parent,d.mesh(),x,y,z);
}

// Every sprite in a moving batch has a fixed number of faces. Change vertex
// positions in place so a cascade of droplets costs a single draw call.
function batch(root,n,style){
  const mesh=prop(root,0,0,0,d=>{
    for(let i=0;i<n;i++){
      const [c,flag=6]=style(i);
      d.box(0,0,-.5,1,1,1,c,flag);
    }
  });
  mesh.frustumCulled=false;
  const attr=mesh.geometry.getAttribute('position').setUsage(T.DynamicDrawUsage);
  const a=attr.array,unit=a.slice(0,72);
  return (i,x,y,z,w,d=w,h=w)=>{
    const k=i*72;
    for(let j=0;j<72;j+=3){
      a[k+j]=x+unit[j]*w;
      a[k+j+1]=z+unit[j+1]*h;
      a[k+j+2]=y+unit[j+2]*d;
    }
    if(!i)attr.needsUpdate=true;
  };
}

function lantern(root,x,y,z,len=4,c=gold){
  return prop(root,x,y,z,d=>{
    d.box(0,0,-len,.42,.42,len,0x37273a);
    d.box(0,0,-len-1,3.1,3.1,1,0x815132);
    d.box(0,0,-len-4,2.3,2.3,3,c,4);
    for(const s of [-1,1])for(const q of [-1,1])d.box(s*1.14,q*1.14,-len-4,.33,.33,3,0x583c32);
    d.box(0,0,-len-4.6,2.95,2.95,.63,0x513544);
  });
}

function ripple(root,x,y,z,color,parts=19){
  const ring=batch(root,parts,()=>[color,3]);
  return (u,r,depth=1)=>{
    for(let j=0;j<parts;j++){
      const a=tau*j/parts+.45*u,b=r*u;
      const s=.16+r*.08*sin(PI*u);
      ring(j,x+b*cos(a),y+b*depth*sin(a),z,s*(1+abs(sin(a))),s*(.75+abs(cos(a))),.19);
    }
  };
}

function briar(root){
  const lanterns=[lantern(root,-35,26,15),lantern(root,35,26,15),lantern(root,0,26,16,2)];
  const smoke=batch(root,17,i=>[i%2?0x798298:0xaab1bc]);
  const shutters=[-1,1].map(s=>prop(root,s*4.7,24.7,22,d=>{
    for(let i=0;i<4;i++)d.box(-s*(i+.5),0,0,1,.55,8,i%2?0x7b3a27:0x9a5735);
    for(const z of [1,6])d.box(-s*2,.34,z,4,.35,.8,0x43242a);
  }));
  return (t,step,heat,age)=>{
    lanterns.forEach((l,i)=>{l.rotation.z=.15*sin(t*2.8+i*1.4)+.064*sin(t*4.2+i)});
    shutters.forEach((m,i)=>{m.rotation.y=(i?1:-1)*(.68+.067*sin(t*1.9+i)+1.42*smooth(age(1)))});
    for(let i=0;i<17;i++){
      const u=fract(t*.27+i*.3819),a=i%2?-30:11,b=i%2?-5:-10;
      const w=(2.6+5*u)*sin(PI*u)**.56;
      smoke(i,a-14*u+2*sin(i+t)*u,b+u*3*cos(i*4+t),(i%2?72:60)+21*u,w,w*.9,w*.68);
    }
  };
}

function watch(root){
  const sparks=batch(root,19,i=>[[flame,gold,ivory][i%3],4]);
  // Indistinct shadows stop short of the fire, then scatter down the track.
  const shadows=[0,1,2].map(()=>prop(root,0,0,0,d=>{
    for(let j=0;j<5;j++)d.box(0,.45*j,j*2,8-j,5-.46*j,2.1,j===4?0x1c1729:0x292136);
    d.box(0,2,9,3.1,3.4,2.8,0x171524);
    for(let j=0;j<3;j++)d.box(j-1,-3-j,.18,2,6+j*2,.48,0x342b3b);
  }));
  return (t,step,heat,age)=>{
    const flare=step>=2?1-smooth(age(2)*.7):0;
    for(let j=0;j<19;j++){
      const u=fract(t*(.46+(j%4)*.13)+j*.387);
      const w=(1-u)*(.9+1.04*max(0,flare));
      sparks(j,-8-7*u*u+sin(j+t+u*4)*1.9,-11+1.8*cos(j*3.13+t+u),39+(10+12*max(0,flare))*u,w,w,w*(j%2?1:1.9));
    }
    shadows.forEach((m,i)=>{
      m.visible=step===1||(step>=2&&age(2)<1.8);
      const a=1-smooth(age(2)/1.8),u=(.16+.77*heat)*a;
      m.position.set(18-i*12+u*6,0,53+i*5-u*10+1.5*sin(t+i));
      m.scale.set(1.05,a*(.39+.65*heat),1.16);
    });
  };
}

function falls(root){
  // Follow the exact five lips carved into the rock in tools/east.py.
  const lips=[[-6,-33,9,55,24],[11,-33,5,55,24],[-10,-12,5,24,0],[2,-12,9,24,0],[14,-12,3,24,0]];
  const r=rand(432),drops=[],mist=[];
  for(const [cx,y,w,z,base] of lips){
    for(let j=0;j<w;j++){
      const x=cx+j-floor(w/2),edge=y+round(1.4*cos(.65*j));
      for(let i=0;i<3;i++)drops.push({x,edge,z,base,phase:r(),rate:.58+r()*.39,len:1+r()*3.2});
      for(let i=0;i<3;i++)mist.push({x,edge,base,phase:r(),dx:r()*3-1.5,reach:2+r()*4,h:1+r()*4});
    }
  }
  const stream=batch(root,drops.length,i=>[[0xdafdf4,0xa2e7e8,0x8ee2eb,0xf1fff9][i%4],3]);
  const foam=batch(root,mist.length,i=>[i%3?0xd6f0e8:0xa4d7d9,3]);
  const leaf=prop(root,0,0,0,d=>{
    d.box(0,0,0,1.8,3,.25,0xeb7432);
    d.box(0,-1.6,.05,.65,1,.22,0xffbf40);
    d.box(.35,-.6,.22,.29,3,.14,0xffcc68);
  });
  return (t,step,heat,age)=>{
    drops.forEach(({x,edge,z,base,phase,rate,len},i)=>{
      const u=fract(t*rate+phase),k=.31*u+.69*u*u;
      const height=min(1+(1+u)*len,2*(1-u)*(z-base));
      stream(i,x,edge+.62+round(1.55*k**.64),mix(z,base,k)-height*.42,.48+.33*sin(i),.38,height);
    });
    mist.forEach(({x,edge,base,phase,dx,reach,h},i)=>{
      const u=fract(t*1.65+phase),w=.24+sin(PI*u)*.77;
      foam(i,x+dx*u,edge+2+reach*u,base+.81+4*h*u*(1-u),w,w,.8*w);
    });
    const u=age(2);
    leaf.visible=step>=2&&u<10;
    if(leaf.visible){
      leaf.position.set(3*sin(t*1.26),max(-.68,36-u*10),18+max(0,u-3.7)*7);
      leaf.rotation.y=t*1.31;
      leaf.rotation.z=u<3.7?sin(t*3):0;
    }
  };
}

function pass(root){
  // Add free tails to the fixed red scraps on the five route markers.
  const flags=[[-45,32,21,-1],[-25,27,30,-1],[11,24,41,-1],[53,11,50,1],[-21,6,67,-1],[-55,34,17,-1]];
  prop(root,-55,34,1,d=>{
    d.box(0,0,0,1.09,1.09,16,0x512939);
    d.box(0,0,16,1.42,1.42,.9,0xcca97b);
  });
  const cloth=batch(root,flags.length*14,i=>[
    i%14<2?0xe8793d:i%4?0xf02b23:0xb01c2a,0
  ]);
  const rope=prop(root,37,7,39,d=>{
    for(let j=0;j<16;j++){
      const a=j/16;
      d.box(4.6,7-14*a,8*a,.76,1.2,.72,0xd9ae6d);
      if(j===7||j===8)d.box(4.6,7-14*a,8*a-.45,1.3,1.32,1.43,0x84533a);
    }
  });
  return (t,step,heat,age)=>{
    rope.visible=step>=3;
    if(rope.visible)rope.scale.y=.38+.62*smooth(age(3)*1.34);
    flags.forEach(([x,y,z,dir],i)=>{
      const f=.05+.95*heat,angle=1.27*(1-f),a=sin(angle),b=cos(angle);
      for(let j=0;j<14;j++){
        const k=(j+.5)*.93,w=sin(k*.71-t*(6+13*f)+i*1.52)*min(1,k/4);
        const width=3.89-(j>10&&j<13?1.57:0);
        cloth(14*i+j,x+dir*(k*b+w*a*.59),y+1.28*w*f,z-.45-a*k+f*w*.71,
          1.28+a*width,.92,1.24+b*width);
      }
    });
  };
}

function doors(root){
  const sides=[-1,1].map(s=>{
    const hinge=put(root,new T.Group(),s*13.5,8,6);
    prop(hinge,0,0,0,d=>{
      for(let j=0;j<=13;j++){
        const x=s*((j||.25)-13.5),h=29+round(sqrt(196-j*j));
        d.box(x,0,0,j===0?.48:1,1.94,h,j%4?0x34435c:0x3a4b66);
      }
      for(const z of [3,26])d.box(-s*6.8,1.03,z,12.6,.44,1,0x26354c);
    });
    // Each leaf has an engraved tree, a nested archivolt and half a moon.
    const etching=prop(hinge,0,1.02,0,d=>{
      const line=(x1,z1,x2,z2,w=.55)=>{
        const n=1+Math.ceil(max(abs(x1-x2),abs(z1-z2))*1.9);
        for(let j=0;j<=n;j++){
          const x=mix(x1,x2,j/n),z=mix(z1,z2,j/n);
          d.box(s*(x-13.5),.27,z,w,.33,w,0x91c9e2,4);
        }
      };
      line(12,2,12,28,.82);
      for(let j=0;j<19;j++){
        const a=j*PI/40,b=(j+1)*PI/40;
        line(12*cos(a),28+12*sin(a),12*cos(b),28+12*sin(b),.73);
      }
      for(let i=0;i<8;i++){
        const a=.16*i+.16,x=10.2*cos(a),z=28+10.2*sin(a);
        line(x-.46,z+.12,x+.21,z+.77,.48);
        line(x-.17,z+.53,x+.61,z+.33,.48);
      }
      line(7,5,7,21,.88);line(7,20,5,24);line(5,24,6,27);
      for(const q of [-1,1]){
        line(7,7,7+4*q,4,.79);line(7,5,7+1.77*q,4);
        for(let j=0;j<3;j++){
          const z=10+j*4,x=7+q*(4-j*.54);
          line(7,z,x,z+4,.72);
          line(x,z+4,x-q*.83,z+6);
        }
      }
      for(let i=0;i<12;i++){
        const a=(i-6)*PI/13;
        line(3.4*cos(a),30+3.4*sin(a),3.4*cos(a+.22),30+3.4*sin(a+.22),.83);
      }
      line(.72,1,.72,26,.43);
    });
    const dye=etching.geometry.getAttribute('dye').setUsage(T.DynamicDrawUsage);
    const heights=etching.geometry.getAttribute('position').array;
    return {hinge,s,dye,heights,last:-1};
  });
  const slit=prop(root,0,9.46,6,d=>d.box(0,0,0,.64,.36,43,ice,4));
  const wakes=[ripple(root,7,33,-.83,0x87b8c6),ripple(root,7,33,-.77,0x598999)];
  const curl=batch(root,20,i=>[i%3===1?0x53697b:0x314558]);
  return (t,step,heat,age)=>{
    const u=age(3);
    slit.visible=step>=3&&u<.81;
    slit.scale.y=smooth(u/.63);
    for(const side of sides){
      const {hinge,s,dye,heights}=side;
      hinge.rotation.y=s*smooth((u-.57)/1.43)*1.64;
      const level=step>=3?1:step>=1?.63+.29*smooth(age(1)*.71)+sin(t*2.2)*.078:.11+.08*sin(t);
      const quant=round(level*22);
      if(side.last===quant)continue;
      side.last=quant;
      const d=dye.array;
      for(let i=0,j=1;i<d.length;i+=4,j+=3){
        const k=.10+.90*smooth((quant/22-.44*heights[j]/43)*1.8);
        d[i]=62+96*k;d[i+1]=85+143*k;d[i+2]=112+143*k;
        d[i+3]=k>.46?4:6;
      }
      dye.needsUpdate=true;
    }
    const alarm=step===3?smooth((u-.32)*.73):0;
    const wake=alarm*(.22+.78*heat);
    for(let i=0;i<wakes.length;i++)wakes[i](fract(t*.64+i*.5),4+12*wake,.68);
    for(let j=0;j<20;j++){
      const f=j/19;
      const reach=heat*alarm;
      const w=(3.42-f*2.38)*reach;
      curl(j,7+sin(f*4.62+t*2.2)*2.4*f,33-f*reach*13,
        -2.1+reach*(f*7.6+5.24*sin(f*PI*1.19)),w,w,w);
    }
  };
}

function hall(root){
  const lamp=lantern(root,37.8,-12,17,7,ice);
  const water=ripple(root,-9,25,1.14,0x7197b8,13);
  const drops=batch(root,4,()=>[0x92bcd1]);
  const procession=batch(root,4,i=>[i%2?0xcc7950:0xffb56a,4]);
  return (t,step,heat,age)=>{
    lamp.visible=step>=1;
    lamp.rotation.z=.11*sin(t*1.71);
    const u=fract(.36*t);
    water(smooth((u-.61)*2.62),3.4,.69);
    for(let j=0;j<4;j++){
      const f=fract(t*.36+.27*j);
      drops(j,[-9,15,-2,-8][j],[25,-18,-28,25][j],f<.61?70-69*(f/.61)**2:-1,.42,.42,1.31);
      const k=step===2?heat:0;
      procession(j,37+2*j,-25-3*j,5.5+.37*sin(t*4+j),.77*k,.79*k,1.46*k);
    }
  };
}

function garden(root){
  const lamps=[[-47,-2,36],[12,5,57],[45,-4,58],[-15,0,28]].map(([x,y,z])=>lantern(root,x,y,z,4));
  const rings=[ripple(root,38,25,9.12,0xb0e9e5,13),ripple(root,38,25,9.16,0xe7f7ea,11)];
  const swan=prop(root,38,25,9.27,d=>{
    d.box(0,0,0,3.9,.81,.24,0xb9ecee,4);
    d.box(1.62,0,.22,.49,.52,1.08,0xf0f6f6,4);
    d.box(1.34,0,1.13,.96,.42,.36,0xe5ffff,4);
    d.box(-.5,0,.2,1.63,.61,.52,0xeefff2,4);
  });
  const leaves=batch(root,26,i=>[[0xe3ad4c,0xffce63,0xc0912a][i%3]]);
  return (t,step,heat,age)=>{
    lamps.forEach((m,i)=>{m.rotation.z=.12*sin(1.34*t+2*i);m.rotation.x=.07*cos(t+i)});
    const a=age(1);
    rings.forEach((draw,i)=>draw(fract(t*.51+i*.5),step>=1&&a<6?4:2.3,.78));
    swan.visible=step>=1&&a<5;
    if(swan.visible){
      swan.position.x=36.8+2.55*smooth(a/5);
      swan.rotation.y=.21*sin(t);
      swan.scale.setScalar(smooth(a*1.35)*smooth(5-a));
    }
    for(let i=0;i<26;i++){
      const f=fract(t*.078+i*.6126),width=1.33*sin(PI*f);
      leaves(i,51*cos(i*2.4)+5*sin(i+f*21),13+13*sin(3*i)+2*cos(f*29),78-77*f,width,.6*width,.28+.46*abs(sin(i+t*4)));
    }
  };
}

function boats(root){
  const fleet=[-1,1].map(s=>{
    const boat=put(root,new T.Group(),0,0,0);
    prop(boat,0,0,0,d=>{
      for(let j=-6;j<=6;j++){
        const k=1-(j/7)**2;
        d.box(0,j,-.78,4.74*k,1.04,1.26,0x6c4534);
        for(const a of [-1,1]){
          d.box(a*2.04*k,j,0,.84,1.04,1.04+.024*j*j,0xb47c43);
          d.box(a*2.04*k,j,1.02+.024*j*j,.97,1.04,.44,0xddb56b);
        }
      }
      d.box(0,-2,.61,3.86,.97,.73,0xb57a45);
      d.box(0,2,.61,3.86,.97,.73,0xb57a45);
      d.box(0,2,1.31,2.81,2.22,1.79,s<0?0x586750:0x955145);
      d.box(0,2,3.1,.56,2.22,.29,0xb59172);
    });
    const oar=prop(boat,s*1.84,-1,1.45,d=>{
      d.box(2.73*s,0,0,7.88,.61,.58,0x9c7042);
      d.box(6.3*s,0,-.18,2.75,1.45,.87,0xd0a367);
    });
    const wake=batch(boat,10,i=>[i%2?0x5fbaba:0x9ad3c9,3]);
    return {boat,s,oar,wake};
  });
  const foam=batch(root,28,i=>[i%2?0xcceeea:0x7caca6,3]);
  prop(root,-14,20,-1,d=>{
    d.box(0,0,0,5.24,5.42,1.6,0x4a5260);
    d.box(-1.18,-.77,1.58,2.86,3.17,1.56,0x64656c);
  });
  return (t,step,heat,age)=>{
    const offset=18*smooth(age(1)/4)+22*smooth(age(2)/5)+38*smooth(age(3)/6)+31*smooth(age(4)/6);
    for(const {boat,s,oar,wake} of fleet){
      const k=t*2.74+s;
      const x=s*8.4+sin(t*.61+s)*1.82+smooth(age(4)/6)*5;
      boat.position.set(x,-.42+.32*cos(k),55+6*s-offset);
      boat.rotation.y=.08*sin(t*.76+s);
      boat.rotation.z=.056*sin(k);
      oar.rotation.y=.54*cos(k);
      oar.rotation.z=s*(-.24+.16*sin(k));
      for(let j=0;j<10;j++){
        const f=fract(j*.618+t*.61);
        wake(j,(j%2?1:-1)*(1.45+3*f),3+10*f,-.23,.62*(1-f),1.93*(1-f),.36);
      }
    }
    for(let j=0;j<28;j++){
      const a=j*2.41,u=fract(.92*t+j*.73),m=.24+(step<2?heat*.76:0);
      foam(j,-14+cos(a)*(3+3*u),20+sin(a)*(3+3*u)-u*4,-.72+2.1*m*sin(PI*u),.93*m,2*m,1.01*m);
    }
  };
}

function quay(root){
  prop(root,-24,32,0,d=>{
    d.box(0,0,0,1.39,1.39,13.38,0x543328);
    d.box(1.95,0,13.13,5.49,1,1,0x74412c);
  });
  const lamp=lantern(root,-20,32,13,2);
  const patrol=lantern(root,0,0,12,2,0xff8841);
  const beam=batch(root,17,i=>[i%2?0x92553c:0xb17447]);
  const waves=batch(root,24,i=>[i%2?0xb2d2cb:0x74a6a1,3]);
  return (t,step,heat,age)=>{
    const scale=1-smooth(age(2)*3.76);
    lamp.visible=step<2||scale>0;
    lamp.scale.set(1,scale,1);
    lamp.rotation.z=.12*sin(t*2.34);
    patrol.position.set(29,13+.36*sin(t*5.3),-5+20*heat);
    patrol.rotation.z=.31*sin(t*2.74);
    const level=step<2?heat:0;
    for(let i=0;i<17;i++){
      const u=i/17;
      beam(i,21-42*u,14+15*u+1.25*cos(i+t),u>.1&&u<.85?-.79:.23,(1+u*2.11)*level,(1.5+1.45*sin(i+t))*level,.17);
    }
    for(let j=0;j<24;j++){
      const u=fract(t*.74+j*.31),a=step===2?.21+heat:.4;
      waves(j,-8+16*u,23-6*u+3*sin(j*2.43),-.71+.36*a*sin(PI*u),.78*a,2.15*a,.44*a);
    }
  };
}

function morgul(root){
  const beacon=batch(root,32,i=>[i%4===0?0x7af3a1:0x4dc18c,4]);
  const pulse=batch(root,24,i=>[i%3?0x458974:0x88f8b3,4]);
  const watchlights=[-1,1].map(s=>lantern(root,s*5,28,14,4,0x6bda86));
  return (t,step,heat)=>{
    const v=step<2?heat:.17;
    for(let i=0;i<32;i++){
      const a=i*tau/32+t*.29,r=9.45+v;
      beacon(i,r*cos(a),-13+r*sin(a),109.4+v*1.28*sin(t*2+a*4),1.3*v,1.3*v,.92+6.7*v);
    }
    for(let i=0;i<24;i++){
      const j=i>>1,u=j/11;
      pulse(i,(i%2?-1:1)*(u*12.1+6),45+u*9,.28,
        (.34+u*2.61)*v,(1.61+.72*sin(t*3+i))*v,.14);
    }
    watchlights.forEach((m,i)=>{
      m.position.set(i?-5:5,15-4*v+.18*cos(t*4+i*3),26+(13+i*3)*v);
      m.rotation.z=.13*sin(4*t+i);
    });
  };
}

function volcano(root){
  const ash=batch(root,52,i=>[i%3?0x69606a:0x49444b]);
  const jets=batch(root,48,i=>[i%3?flame:gold,5]);
  const vents=[[-25,68],[44,44],[11,57]];
  const cracks=batch(root,39,i=>[i%2?0xe4451e:0xff8631,5]);
  const stones=batch(root,19,i=>[i%2?0x47333a:0x6b4845]);
  return (t,step,heat,age)=>{
    const blast=step>=3?1-smooth(age(3)/3.8):0;
    const v=step>=4?.08:heat;
    for(let i=0;i<52;i++){
      const plume=i<24;
      const u=fract(i*.614+t*(plume?.23:.61)),a=i*2.4+u*.64;
      const x=plume?-5:vents[i%3][0],y=plume?-8:vents[i%3][1];
      const radius=plume?5+u*9:1+u*2;
      const w=(plume?9+u*8:3.41*v)*sin(PI*u);
      ash(i,x+radius*sin(a)+u*(plume?18:7),y+radius*cos(a),
        (plume?91:0)+u*(plume?58:22*v),w,w*.91,w*.92);
    }
    for(let i=0;i<48;i++){
      const u=fract(i*.791+t*.74),a=i*2.4;
      const r=u*(11+17*blast),h=4*u*(1-u);
      const w=(.68+.8*blast)*(1-u);
      jets(i,-5+r*cos(a),-8+r*sin(a),92+h*(14+6*sin(i)+26*blast),w,w,2.65*w);
    }
    for(let i=0;i<39;i++){
      const [x,y]=vents[i%3],j=floor(i/3)-6;
      const m=(step<4?.14+v*.86:0)*(1+.21*sin(i+t*7));
      cracks(i,x+j*1.59,y+1.24*sin(j*1.61+i%3),.21,1.93*m,1.37*m,.33+1.21*m);
    }
    for(let i=0;i<19;i++){
      const u=fract(i*.375+t*.48),s=step===3?v:0,w=(1+abs(sin(i)))*s;
      stones(i,31+10*sin(i)+7*u,24+18*u,48*(1-u*u),w,w*.68,w*.84);
    }
  };
}

const build=[null,null,briar,watch,falls,pass,doors,hall,garden,boats,quay,morgul,volcano];

export function effects(root,p){
  const make=build[p.id];
  if(!make)return ()=>{};
  const layer=put(root,new T.Group(),0,0,0);
  const draw=make(layer);
  const milestones=[];
  let last,now;
  // Loaded milestones are already settled. Only a newly completed objective
  // should fire a one-shot event, even if another step immediately follows.
  const age=i=>i>last?0:max(0,now-milestones[i]);
  return (t,step=0,cycle=0)=>{
    layer.visible=true;
    now=t;
    if(last===undefined){
      for(let i=1;i<=step;i++)milestones[i]=-Infinity;
    }else if(step>last){
      for(let i=last+1;i<=step;i++)milestones[i]=t;
    }
    last=step;
    const heat=smooth((.564-cycle)/.048)*(.64+.36*smooth(cycle/.064));
    draw(t,step,heat,age);
  };
}
