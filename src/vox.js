// Our horizontal sprite sheets run from the ground up, 12 layers per row.
// Decode the exposed faces only, retaining the layer ID for live separation.
// Logical coordinates are east, south, elevation. World Y points up on the GPU.
import * as T from 'three';
export {T};
export const U={
  mirror:{value:null},viewport:{value:new T.Vector2(1,1)},hasMirror:{value:0},
  clock:{value:0},climate:{value:new T.Vector3(1,1,1)},light:{value:new T.Vector3()},
  haze:{value:new T.Vector3(.95,.83,.61)},center:{value:new T.Vector3()},reach:{value:1},
  lightAt:{value:new T.Vector3()},glow:{value:0},hole:{value:new T.Vector3()},viewer:{value:new T.Vector3()},
  explode:{value:0},fogStart:{value:150},fogEnd:{value:385},wind:{value:1}
};
const vert=`
uniform float clock,explode,wind;
attribute vec4 dye;
varying vec3 C,W;
varying float ink;
void main(){
 vec3 p=position;
 float k=floor(dye.a*255.+.5);
 if(k>79.) p.y+=(k-80.)*explode;
 if(k==1.)p.x+=wind*(.29*sin(p.z*.45+p.x*.23+clock*3.1)+.35);
 if(k==2.)p.x+=wind*.45*sin(p.z*.14+p.x*.06+clock*1.7);
 vec4 v=modelMatrix*vec4(p,1.0);
 W=v.xyz;C=dye.rgb;ink=k;
 gl_Position=projectionMatrix*viewMatrix*v;
}
`;
const frag=`
uniform sampler2D mirror;
uniform vec2 viewport;
uniform float hasMirror;
uniform vec3 climate,light,haze,center,lightAt,hole,viewer;
uniform float clock,reach,glow,fogStart,fogEnd;
varying vec3 C,W;
varying float ink;
float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){
 vec3 col=C;
 float d=distance(W.xz,center.xz);
 if(hole.x>0.&&ink>1.5){
   vec3 dp=W-center;
   float a=dot(viewer,dp);
   float b=length(dp-viewer*a);
   if(a>5. && b<hole.x+1.8 && a<290. && b<hole.x+hash(gl_FragCoord.xy)*1.5)discard;
 }
 float lum=(ink==4. ? 1. :0.);
 if(ink>79. && ((col.r>.997&&col.b<.62&&col.g>.31) || (col.b>.99&&col.g>.91)))lum=1.;
 if(ink==3.){
   vec2 q=W.xz;
   float a=sin(q.y*1.05+.65*sin(q.x*.37)+clock*1.9);
   float b=sin(q.x*.19+q.y*.37-clock*1.4);
   if(hasMirror>.5){
     vec2 uv=gl_FragCoord.xy/viewport;
     vec4 ref=texture2D(mirror,uv+vec2(a*.0035,b*.008));
     col=mix(col,ref.rgb*vec3(.9,1.,1.12),ref.a*(.35+.07*b));
   }
   col+=vec3(.04,.083,.091)*(a*.38+b*.42)+vec3(.51,.57,.53)*smoothstep(1.78,2.,a+b);
 }
 if(ink==5.){
   col*=1.1+.14*sin(W.x+W.z*.8+clock*2.);
   lum=.94;
 }
 float spot=glow*max(0.,1.-distance(W,lightAt)*.033);
 vec3 normal=normalize(cross(dFdx(W),dFdy(W)));
 float shade=clamp(dot(normal,vec3(-.36,.85,.36)),0.,1.);
 float gain=1.-.20*(1.-shade);
 col*=mix(vec3(gain),vec3(.95+.08*shade),step(79.,ink));
 col=mix(col*climate+light+vec3(1.,.7,.28)*spot*spot*.73,C,lum);
 if(lum>.6)col+=vec3(.028,.029,.014);
 float f=smoothstep(fogStart*reach,fogEnd*reach,d-.43*W.y);
 gl_FragColor=vec4(mix(col,haze,f),1.);
}
`;
const mat=new T.ShaderMaterial({uniforms:U,vertexShader:vert,fragmentShader:frag,side:T.DoubleSide});
export function tint(c,g){
 return (Math.min(255,Math.round((c>>16&255)*g))<<16)|(Math.min(255,Math.round((c>>8&255)*g))<<8)|Math.min(255,Math.round((c&255)*g));
}
export function shade(a,b,f){
 return (Math.round((a>>16)*(1-f)+(b>>16)*f)<<16)|(Math.round((a>>8&255)*(1-f)+(b>>8&255)*f)<<8)|Math.round((a&255)*(1-f)+(b&255)*f);
}
export const rand=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
export const clamp=(a,l=0,h=1)=>Math.min(h,Math.max(l,a));
export const mix=(a,b,f)=>a+(b-a)*f;
export const rgb=c=>new T.Vector3((c>>16)/255,(c>>8&255)/255,(c&255)/255);
export class Draw {
  constructor(){this.vertices=[];this.tones=[]}
  quad(x,y,z,u,v,w,a,b,h,c,flag=0){
    this.vertices.push(x,z,y,x+u,z+w,y+v,x+u+a,z+w+h,y+v+b,x+a,z+h,y+b);
    const r=c>>16,g=c>>8&255,l=c&255;
    this.tones.push(r,g,l,flag,r,g,l,flag,r,g,l,flag,r,g,l,flag)
  }
  box(x,y,z,w,d,h,c,k=0){
    const l=x-w/2,t=y-d/2;
    this.quad(l,t,z+h,w,0,0,0,d,0,c,k);
    this.quad(l,t,z,w,0,0,0,d,0,c,k);
    this.quad(l,t,z,w,0,0,0,0,h,c,k);
    this.quad(l,t+d,z,w,0,0,0,0,h,c,k);
    this.quad(l,t,z,0,d,0,0,0,h,c,k);
    this.quad(l+w,t,z,0,d,0,0,0,h,c,k)
  }
  plane(x,y,z,w,h,c,k=0){this.quad(x-w*.5,y-h*.5,z,w,0,0,0,h,0,c,k)}
  mesh(){
    const v=this.vertices,n=v.length/12,I=new (v.length/3>65534?Uint32Array:Uint16Array)(6*n);
    for(let i=0,j=0,k=0;i<n;i++,j+=6,k+=4){I[j]=k;I[j+1]=k+1;I[j+2]=k+2;I[j+3]=k;I[j+4]=k+2;I[j+5]=k+3}
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(v,3));
    geom.setAttribute('dye',new T.Uint8BufferAttribute(this.tones,4,true));
    geom.setIndex(new T.BufferAttribute(I,1));this.tones=this.vertices=null;
    return new T.Mesh(geom,mat)
  }
}
// Cut planes are separate geometry: ordinary views don't pay to draw them.
export function decode(img){
  if(img.width!==1884||img.height!==1332)throw Error('切片尺寸不符');
  let tmp=document.createElement('canvas');tmp.width=1884;tmp.height=1332;
  let ctx=tmp.getContext('2d');ctx.drawImage(img,0,0);
  const data=new Uint32Array(ctx.getImageData(0,0,1884,1332).data.buffer);
  const X=159,Y=113,S=X*Y,vox=new Uint32Array(S*146);
  for(let z=0;z<144;z++)for(let y=0;y<111;y++){
    const i=(Math.floor(z/12)*111+y)*1884+z%12*157;
    vox.set(data.subarray(i,i+157),S*(z+1)+X*(y+1)+1);
  }
  const d=new Draw(),cuts=new Draw(),tops=new Int16Array(157*111).fill(-1);
  for(let z=0;z<144;z++){
    const k=80+Math.floor(z/12);
    for(let y=0;y<111;y++)for(let x=0,idx=S*(z+1)+(y+1)*X+1;x<157;x++,idx++){
      let b=vox[idx];if(!b)continue;
      let c=((b&255)<<16)|(b&65280)|((b>>16)&255);
      let l=x-78.5,t=y-55.5;
      if(!vox[idx-1])d.quad(l,t,z,0,1,0,0,0,1,c,k);
      if(!vox[idx+1])d.quad(l+1,t,z,0,1,0,0,0,1,c,k);
      if(!vox[idx-X])d.quad(l,t,z,1,0,0,0,0,1,c,k);
      if(!vox[idx+X])d.quad(l,t+1,z,1,0,0,0,0,1,c,k);
      if(!vox[idx-S])d.quad(l,t,z,1,0,0,0,1,0,c,k);
      if(!vox[idx+S])d.quad(l,t,z+1,1,0,0,0,1,0,c,k);
      else if(z%12===11)cuts.quad(l,t,z+1,1,0,0,0,1,0,c,k);
      tops[y*157+x]=z+1
    }
  }
  let model=d.mesh();let slices=cuts.mesh();slices.visible=false;model.add(slices);
  model.frustumCulled=false;model.userData={slices,tops};
  return model;
}
export function dispose(obj){obj.removeFromParent();obj.traverse(n=>n.geometry?.dispose())}
export function put(group,obj,x,y,z=0){obj.position.set(x,z,y);group.add(obj);return obj}
