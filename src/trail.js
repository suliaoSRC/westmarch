import { Draw, T, put, clamp, mix, shade } from './vox.js';
import { floorZ } from './land.js';

const { sin, cos, hypot, min, max, floor } = Math;
const ease = x => (x=clamp(x), x*x*(3-2*x));
const gold=[0xd89745,0xffce65,0xffefb7];
const frost=[0x398597,0x96e9f2,0xffe8a0];

export function trail(root){
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  // One reusable mesh for the moving footprints, corner marks and motes.
  const d=new Draw();
  for(let j=0;j<80;j++)d.box(0,0,-.5,1,1,1,0xffffff,4);
  const mesh=put(root,d.mesh(),0,0);
  mesh.frustumCulled=false;
  const g=mesh.geometry;
  const pos=g.getAttribute('position').setUsage(T.DynamicDrawUsage);
  const dye=g.getAttribute('dye').setUsage(T.DynamicDrawUsage);
  const v=pos.array,c=dye.array,unit=v.slice(0,72);
  let count=0,previous,arrival=0,last=0;

  function pixel(x,y,z,w,depth,h,col){
    const k=count*72,l=count*96;
    for(let i=0,j=0;i<72;i+=3,j+=4){
      v[k+i]=x+unit[i]*w;
      v[k+i+1]=z+unit[i+1]*h;
      v[k+i+2]=y+unit[i+2]*depth;
      c[l+j]=col>>16;
      c[l+j+1]=col>>8&255;
      c[l+j+2]=col&255;
    }
    count++;
  }

  function footsteps(s,t,tones){
    const path=s.ride;
    let a=s,total=0;
    // Anchor spacing to the endpoint so advancing the player doesn't reset
    // the pattern, even on a path with many short winding stair segments.
    for(const b of path){
      total+=hypot(b.x-a.x,b.y-a.y);
      a=b;
    }
    const gap=3.8,rate=t*6.8;
    let n=floor((total+rate)/gap),at=total+rate-n*gap;
    let start=0;
    a=s;
    for(const b of path){
      const dx=b.x-a.x,dy=b.y-a.y,len=hypot(dx,dy);
      if(len>.001){
        while(at<start+len&&at<78){
          const f=(at-start)/len;
          const factor=ease((at-3)/6)*ease((min(total,78)-at)/14);
          if(factor>.04){
            const side=n%2?.59:-.59;
            const x=a.x+dx*f-side*dy/len,y=a.y+dy*f+side*dx/len;
            const z=b.z==null?floorZ(x,y):mix(a.z??floorZ(a.x,a.y),b.z,f);
            const beat=.5+.5*cos(1.7*t-.21*at);
            const w=(1.05+beat*.46)*factor;
            const color=shade(tones[0],tones[2],(.43+.54*beat)*factor);
            pixel(x,y,z+1.12,w,w,.43*w,color);
            if(w>.52)pixel(x-.97*dx/len,y-.97*dy/len,z+1.04,.49*w,.49*w,.39*w,tones[1]);
          }
          n--;
          at+=gap;
        }
      }
      start+=len;
      if(start>=78)break;
      a=b;
    }
  }

  function marker(s,q,t,tones){
    const x=s.p.x+q.x,y=s.p.y+q.y,z=q.z??floorZ(x,y);
    const breath=.5+.5*sin(2.15*t);
    const r=4.18-.64*arrival+.19*breath;
    const ink=shade(tones[1],tones[2],.28*breath+.59*arrival);
    const base=z+.86+.11*breath;
    for(let sx=-1;sx<2;sx+=2)for(let sy=-1;sy<2;sy+=2){
      pixel(x+sx*r,y+sy*r,base,.94,.94,.88,tones[2]);
      pixel(x+sx*(r-1.39),y+sy*r,base,1.9,.68,.49,ink);
      pixel(x+sx*r,y+sy*(r-1.39),base,.68,1.9,.49,ink);
    }
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4+.27+.09*sin(t+j);
      const phase=t*(.33+.06*(j%3))+j*.618;
      const u=phase-floor(phase),pulse=sin(Math.PI*u);
      const reach=5.26+.37*cos(3*j+t)-.75*arrival;
      const xx=x+reach*cos(a),yy=y+reach*sin(a);
      const zz=base+.43+u*(2.41+(j%3)+arrival);
      const w=(.68+.23*arrival)*pulse;
      pixel(xx,yy,zz,w,w,w*1.45,ink);
      if(pulse>.84&&j%2===0){
        pixel(xx,yy,zz,w*2.18,.31,.32,tones[2]);
        pixel(xx,yy,zz,.31,.31,w*2.66,tones[2]);
      }
    }
  }

  return s=>{
    const q=(!s.view&&!s.trip&&!s.light)?s.goal:null;
    mesh.visible=!s.view&&!!(s.ride.length||q);
    if(!mesh.visible)return;
    const still=reduced?.matches;
    const t=still?0:s.t,dt=clamp(s.t-last,0,.12);
    last=s.t;
    const ready=q&&s.ready?1:0;
    arrival=still||q!==previous?ready:mix(arrival,ready,1-Math.exp(-dt*8));
    previous=q;
    const tones=['snow','moon','cave','mist'].includes(s.p.atmos)?frost:gold;
    count=0;
    if(s.ride.length)footsteps(s,t,tones);
    if(q)marker(s,q,t,tones);
    g.setDrawRange(0,count*36);
    pos.needsUpdate=true;
    dye.needsUpdate=true;
  };
}
