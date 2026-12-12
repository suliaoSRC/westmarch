"""Stacked pixel art authoring tools, independent of the browser renderer."""
import math as m
import random, sys
from pathlib import Path
from functools import lru_cache
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, binary_dilation, binary_erosion
ROOT=Path(__file__).resolve().parent.parent
OUT=ROOT/'art'
OUT.mkdir(exist_ok=True)
(ROOT/'checks').mkdir(exist_ok=True)
@lru_cache(None)
def color(c):return (int(c.lstrip('#'),16) if isinstance(c,str) else int(c)) if c else 0
def tint(c,f):
    v=color(c)
    return sum(min(255,round((v>>b&255)*f))<<b for b in (0,8,16))
class Volume:
    def __init__(self,seed):
        self.a=np.zeros((144,111,157),dtype='uint32')
        self.rng=random.Random(seed)
    def dot(self,x,y,z,c):
        x,y,z=round(x)+78,round(y)+55,round(z)
        if 0<=x<=156 and 0<=y<=110 and 0<=z<=143:self.a[z,y,x]=color(c)
    def region(self,x,y,z,X,Y,Z):
        x,X=sorted((round(x),round(X)));y,Y=sorted((round(y),round(Y)));z,Z=sorted((round(z),round(Z)))
        return (slice(max(0,z),max(0,min(144,Z+1))),slice(max(0,y+55),max(0,min(111,Y+56))),slice(max(0,x+78),max(0,min(157,X+79))))
    def box(self,x0,y0,z0,x1,y1,z1,c):
        self.a[self.region(x0,y0,z0,x1,y1,z1)]=color(c)
    def grid(self,*b):
        k=self.region(*b)
        Z,Y,X=np.ogrid[k]
        return self.a[k],X-78,Y-55,Z
    def ell(self,x,y,z,rx,ry,rz,c):
        d,X,Y,Z=self.grid(x-rx,y-ry,z-rz,x+rx,y+ry,z+rz)
        d[((X-x)/max(.56,rx))**2+((Y-y)/max(.56,ry))**2+((Z-z)/max(.56,rz))**2<=1.01]=color(c)
    def cyl(self,x,y,z0,z1,r,c,r2=None,n=32):
        r2=r if r2 is None else r2
        b=max(r,r2);d,X,Y,Z=self.grid(x-b,y-b,z0,x+b,y+b,z1)
        l=np.hypot(X-x,Y-y)
        if n<28:
            a=m.pi/n;l*=np.cos((np.arctan2(X-x,Y-y)+a)%(2*a)-a)/m.cos(a)
        d[l<=r+(r2-r)*np.clip((Z-z0)/((z1-z0) or 1),0,1)+.08]=color(c)
    def line(self,a,b,r,c,r2=None):
        x,y,z=a;u,v,w=b
        r2=r if r2 is None else r2
        h=max(r,r2)
        if h<=.8:
            count=max(1,round(1.65*max(abs(x-u),abs(y-v),abs(w-z))))
            for j in range(count+1):
                t=j/count;self.dot(x+(u-x)*t,y+(v-y)*t,z+(w-z)*t,c)
            return
        d,X,Y,Z=self.grid(min(x,u)-h,min(y,v)-h,min(z,w)-h,max(x,u)+h,max(y,v)+h,max(z,w)+h)
        dx,dy,dz=u-x,v-y,w-z;X=X-x;Y=Y-y;Z=Z-z
        t=np.clip((X*dx+Y*dy+Z*dz)/(dx*dx+dy*dy+dz*dz or 1),0,1)
        d[(X-t*dx)**2+(Y-t*dy)**2+(Z-t*dz)**2 <= (r+(r2-r)*t+.04)**2]=color(c)
    def tree(self,x,y,z,h,c,pine=False):
        R=self.rng.uniform
        self.cyl(x,y,z,z+h*.74,max(1,h*.067),0x633f2c,.7)
        if pine:
            for i in range(4):
                k=h*(.23+.17*i)
                self.cyl(x,y,z+k,z+k+h*(.39-.039*i),max(1,h*(.23-.043*i)),tint(c,.76+.09*i),0,8)
            return
        for i in range(9):
            a=i*2.414;t=R(.078,.225)*h*(1-i*.075);r=R(.125,.219)*h
            end=(x+m.cos(a)*t,y+m.sin(a)*t,z+h*(.54+i*.033))
            self.line((x,y,z+.28*h),end,max(1,h*.046),0x74462e,.8)
            self.ell(*end,r,r*.94,r*.88,tint(c,R(.78,1.18)))
            for j in range(4):
                b=j*2.31+R(0,.8)
                self.ell(end[0]+.8*r*m.sin(b),end[1]+.81*r*m.cos(b),end[2]+R(-.18,.59)*r,r*.45,r*.39,r*.41,tint(c,R(.81,1.23)))
    def house(self,x,y,z,w,d,h,wall,roof):
        beam=0x66402f;dark=0x432e2a
        l,r=x-w/2,x+w/2;front=y+d/2;back=y-d/2
        self.box(l,back,z,r,front,z+h,wall)
        self.box(l-1,back-1,z,r+1,front+1,z+1,0x827060)
        for xx in l,r:
            for yy in front,back:self.box(xx-1,yy-1,z,xx+1,yy+1,z+h,beam)
        for i in range(round(w/2)+2):
            g=z+h-.6+i*.83
            self.box(l+i-.7,back,g,r-i+.7,front,g+.6,wall)
            for xx in [l+i-1,r-i+1]:
                self.box(xx-1,back-1,g-1,xx+1,front+1,g+1,tint(roof,self.rng.uniform(.86,1.11)))
                self.box(xx,front+2,g-1,xx+1,front+2,g,beam)
        self.box(x-1,back-2,z+h+w*.4,x+1,front+2,z+h+w*.4+1,tint(roof,1.15))
        self.box(l-1,back-1,z+h-1,r+1,front+1,z+h,beam)
        self.box(x-2,front,z,x+2,front+1,z+h*.63,dark)
        self.dot(x+1,front+2,z+h*.3,0xe9a946)
        for side in [-1,1]:
            for a in [-1,1]:
                xx=x+a*w*.31;yy=y+side*(d/2+1)
                self.box(xx-2,yy,z+h*.3-1,xx+2,yy,z+h*.7,beam)
                self.box(xx-1,yy+side,z+h*.3,xx+1,yy+side,z+h*.7-1,0xffcc57)
                self.line((xx,yy+side,z+h*.3),(xx,yy+side,z+h*.7),.5,beam)
                self.box(xx-2,yy+side,z+h*.5,xx+2,yy+side,z+h*.5,beam)
            xx=x+side*(w/2+1)
            self.box(xx,y-2,z+h*.32,xx,y+2,z+h*.63,beam)
            self.box(xx+side,y-1,z+h*.36,xx+side,y+1,z+h*.6,0xffcc57)
        self.box(x+w*.22,y-3,z+h,x+w*.22+2,y-1,z+h+w*.46,0x86523f)
def bake(i,v,stem=None):
    a=v.a;sel=a>0;outer=sel&~binary_erosion(sel)
    z,y,x=np.nonzero(outer)
    if not len(x):raise RuntimeError('empty model')
    mask=sel.astype('f')
    soft=gaussian_filter(mask,1.12)
    ao=gaussian_filter(mask,3.2)[outer]
    nz,ny,nx=[-ar[outer] for ar in np.gradient(soft)]
    dot=(-nx*.55+ny*.24+nz*.8)/np.maximum(.0001,np.sqrt(nx*nx+ny*ny+nz*nz))
    sun=np.round(np.clip(dot,0,1)*5)*.2
    f=(.78+.33*sun+.09*dot)*np.clip(1.24-ao*.59,.6,1.11)
    rgba=np.empty((*a.shape,4),np.uint8)
    for j,k in enumerate([16,8,0]):
        arr=rgba[:,:,:,j];arr[:]=(a>>k)&255
        arr[outer]=np.clip(arr[outer]*f+[0,3,13][j]*(1-sun)+[10,6,0][j]*sun,1,255)
    rgba[:,:,:,3]=sel*255
    glow=np.isin(a,[0xffcc57,0xffec98,0xff6a25,0x84f8a4,0xa8efff])
    for j,k in enumerate([16,8,0]):rgba[:,:,:,j][glow]=a[glow]>>k&255
    name=stem or f'{i:02d}'
    strip=rgba.reshape(12,12,111,157,4).transpose(0,2,1,3,4).reshape(1332,1884,4)
    Image.fromarray(strip).save(OUT/(name+'.png'),compress_level=6)
    views=[]
    for rot in (.37,2.72):
        u=(x-78)*m.cos(rot)+(y-55)*m.sin(rot);t=-(x-78)*m.sin(rot)+(y-55)*m.cos(rot)
        j=(106+u).round().astype(int);k=(172+t*.38-z*.925).round().astype(int)
        sort=np.argsort(t*.925+z*.38);im=np.zeros((216,212,4),np.uint8)
        im[k[sort],j[sort]]=rgba[z[sort],y[sort],x[sort]]
        out=(im[:,:,3]>0);rim=binary_dilation(out)&~out;im[rim]=[39,38,49,255];im[~(out|rim)]=[255,226,186,255]
        views.append(im)
    Image.fromarray(np.hstack(views)).resize((1272,648),Image.Resampling.NEAREST).save(ROOT/'checks'/(name+'.png'))
    print(name,len(x),z.max(),flush=True)
if __name__=='__main__':
    for arg in sys.argv[1:]:
        i=int(arg)
        if i==1:from shire import build
        elif i<13:from east import build
        else:from west import build
        v=Volume(i);build(v,i);bake(i,v)
