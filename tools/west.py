"""Twelve original voxel scenes for the westward journey. Coordinates are in art pixels."""
from math import pi, sin, cos, sqrt, floor, ceil, atan2
import numpy as np

tau=2*pi
honey=0xffcc57
cream=0xffec98
silver=0xd9ded1
ivory=0xffefd3
gold=0xf0af45
oak=0x78462f
cedar=0xa0633b
wood=0x493037
iron=0x313641
dark=0x18202b

def path(v,pts,r,c):
    for a,b in zip(pts,pts[1:]):
        v.line(a,b,r,c)

def flag(v,x,y,z,h,w,c,dir=1):
    v.line((x,y,z),(x,y,z+h),.7,oak)
    v.dot(x,y,z+h+1,gold)
    for j in range(w):
        b=z+h-1+round(1.2*sin(.6*j))
        v.box(x+dir*j,y,b-round((w-j)*.44),x+dir*j,y,b,gold if j==1 else c)

def lantern(v,x,y,z):
    v.cyl(x,y,z,z+6,.56,wood)
    v.box(x-1,y-1,z+6,x+1,y+1,z+6,iron)
    v.box(x-.7,y-.7,z+7,x+.7,y+.7,z+8,cream)
    v.cyl(x,y,z+9,z+10,1.75,iron,.1,6)

def spikes(v,x,y,z,h,r,facade,roof,gilt=gold,windows=5):
    v.cyl(x,y,z,z+h,r,facade,r*.76,10)
    for t in [0,.12,.7,.97]:
        v.cyl(x,y,z+h*t,z+h*t+1,r*(1.12-t*.24),gilt,n=10)
    for i in range(windows):
        a=i*tau/windows
        X=x+.87*r*sin(a);Y=y+.87*r*cos(a)
        v.line((X,Y,z+h*.46),(X,Y,z+h*.66),.8,0x305065)
        v.line((X,Y,z+h*.56),(X,Y,z+h*.64),.61,cream)
    v.cyl(x,y,z+h,z+h+r*2.35,r*1.31,roof,.43,10)
    v.line((x,y,z+h+r*2.35),(x,y,z+h+r*2.35+3),.65,gilt)

def arch(v,x,y,z,r,h,t,stone,edge,depth,inside=dark):
    # A shallow vaulted opening behind a stepped ring of voussoirs.
    for dx in range(-r-t,r+t+1):
        cap=sqrt(max(0,(r+t)**2-dx**2))
        a=h+sqrt(max(0,r*r-dx*dx)) if abs(dx)<=r else 0
        e=stone if (dx+r+t)%3 else edge
        v.box(x+dx,y-depth,z,x+dx,y,z+h+cap,stone)
        if a>0:
            v.box(x+dx,y-depth,z,x+dx,y+1,z+a,inside)
        v.box(x+dx,y+1,z+a,x+dx,y+2,z+h+cap,e)
    for s in (-1,1):
        m=x+s*(r+.5*t)
        for k in (0,h-1):
            v.box(m-t*.76,y,z+k,m+t*.76,y+3,z+k+1,edge)

def cliff(v,x,y,z,w,d,h,low,mid,top,lean=0,n=9):
    # Tilt the stony facets without reducing the cliff to a pile of spheres.
    rng=v.rng
    ang=rng.random()*tau
    radii=[rng.uniform(.82,1.22) for _ in range(n)]
    zi=max(0,round(z))
    while zi<=min(143,round(z+h)):
        q=(zi-z)/h
        scale=1-q*.76
        if h>32:
            scale-=max(0,(q-.84)/.16)**1.88*(.21 if h>=80 else .13)
        rx=max(.5,w*scale)
        ry=max(.5,d*scale)
        X=x+q*lean
        lo,hi=max(-78,round(X-rx*1.3)),min(78,round(X+rx*1.3))
        fy,by=max(-55,round(y-ry*1.3)),min(55,round(y+ry*1.3))
        if hi<lo or by<fy: break
        Y,A=np.ogrid[fy-y:by-y+1,lo-X:hi-X+1]
        ab=((np.arctan2(A/rx,Y/ry)/tau-ang)*n)%n
        k=ab.astype(int)%n
        r=np.asarray(radii)[k]*(1-ab%1)+np.asarray(radii)[(k+1)%n]*(ab%1)
        r=r*cos(pi/n)/np.cos((ab%1-.5)*tau/n)
        m=(A/rx)**2+(Y/ry)**2<r*r
        t=q+.058*np.sin(A*.4+Y*.55)+.021*np.sin(A+Y*1.7)
        c=np.where(t<.37,low,np.where(t<.83,mid,top))
        v.a[zi,fy+55:by+56,lo+78:hi+79][m]=c[m]
        zi+=1

def little(v,x,y,z,w,d,h,wall,roof,trim=oak):
    # Twin-sided gables with eaves, corner posts and a lit dormer.
    a=w//2;b=d//2
    v.box(x-a,y-b,z,x+a,y+b,z+h,wall)
    for j in range(a+2):
        e=a+1-j
        if e>0:v.box(x-e+1,y-b,z+h+j,x+e-1,y+b,z+h+j,wall)
        for s in (-1,1):
            v.box(x+s*e,y-b-1,z+h+j,x+s*e,y+b+1,z+h+j+1,roof)
    v.box(x,y-b-1,z+h+a+2,x,y+b+1,z+h+a+2,trim)
    for s in (-1,1):
        for t in (-1,1):
            v.box(x+a*s,y+b*t,z,x+a*s,y+b*t,z+h,trim)
        v.box(x-a,y+b*s,z+h,x+a,y+b*s,z+h,trim)
    v.box(x-1,y+b,z+1,x+1,y+b,z+3,trim)
    v.dot(x,y+b+1,z+h+2,honey)
    for s in (-1,1):
        v.box(x+s*a,y-1,z+h*.46,x+s*a,y+1,z+h*.66,cream)

def city(v):
    r=v.rng
    # Seven convex curtain walls against a continuous folded mass of rock.
    for x,h in [(-55,44),(-43,83),(-25,101),(-7,111),(11,90),(26,75),(43,58),(55,42)]:
        cliff(v,x,-36,0,19,16,h,0x4d5964,0x718193,0x9cabb0,-8)
    for x in range(-68,69,12):
        cliff(v,x,-31,0,10,13,84-abs(x)*.78,0x445261,0x75838e,0xa4afb5,-2)
    yy,xx=np.mgrid[-55:56,-78:79]
    for j,(a,b) in enumerate([(71,53),(65,46),(58,40),(50,34),(43,28),(35,22),(26,16)]):
        base=j*11;top=base+10
        u=xx/a;w=(yy+19)/np.where(yy<-19,b*.49,b)
        dist=np.sqrt(u*u+w*w)
        solid=dist<=1
        v.a[base:top+1,solid]=0xe6dfc9
        v.a[base:base+2,solid]=0xabb7bb
        v.a[top-1,solid]=0xb3bfc5
        v.a[top,solid]=0xd6d3c7
        lip=solid&(dist>1-2/a)
        v.a[top:top+2,lip]=0xfff5d8
        v.a[top+2,lip & (np.sin(np.arctan2(w,u)*a*1.3)>0)]=0xfff5d8
        # The angular streets have open intervals at the gates.
        gx=[-26,26,-17,17,-20,11,-11][j]
        gy=round(-19+b*sqrt(1-(gx/a)**2))
        for q in np.arange(-1.7,1.71,5.7/a):
            x=round(a*sin(q));y=round(-19+b*cos(q))
            if abs(x)<6 or abs(x-gx)<5: continue
            if r.random()<.39:
                v.cyl(x,y,base,top+1,1.8,0xd9d7ca,1.6,6)
                v.cyl(x,y,top,top+2,2.1,ivory,n=6)
            else:
                v.box(x,y,base+4,x,y+1,base+6,0x647486)
            if j<6 and r.random()<.91:
                X=round((a-4)*sin(q));Y=round(-19+(b-4)*cos(q))
                little(v,X,Y,top+1,4,4,r.choice([3,4,5]),r.choice([ivory,0xc6c2ae,0xe1d4c6]),r.choice([0x58718a,0x737981,0x78736f]),0xada88e)
                if r.random()<.28:v.cyl(X+1,Y+1,top+4,top+8,.7,ivory)
        arch(v,gx,gy,base,3,4,2,ivory,0xbec4ba,4,0x3b4450)
        for s in (-1,1):
            v.cyl(gx+5*s,gy,base,top+3,2.1,ivory,n=8)
            v.cyl(gx+5*s,gy,top+2,top+4,2.45,0xe9e6db,n=8)
        if j in [0,2,5]:
            flag(v,gx-5,gy,top+4,8,6,0x274576)
    # The prow of the cliff projects from the high court to the plain.
    for z in range(79):
        front=23+z*.19
        fill=(yy>=-19)&(yy<front)&(abs(xx-1)<1.7+.162*(front-yy)+.3*np.sin(yy*.4))
        v.a[z,fill]=0x78848a if z<76 else ivory
    for s in [-1,1]:
        for j in range(6):
            y=-3+6*j
            path(v,[(1+s*int(2+.16*(23-y)),y,0),(1+s*int(2+.16*(35-y)),y,74)],1,0x939ea2)
        for y in range(-1,38,2):
            x=1+s*round(1+.16*(38-y))
            v.box(x,y,78,x,y,79+(y%4==1),ivory)
    for j in range(4):
        v.box(-17,-28+j*3,78,-3,-14,84-j,ivory)
    little(v,12,-23,77,13,14,9,ivory,0x657693,0xb6b593)
    for x,y,z,h,d in [(-16,-16,77,17,4),(-4,-22,77,43,5),(1,-18,77,15,3),(23,-17,62,16,4),(-36,-12,52,21,4),(40,-14,44,22,3)]:
        spikes(v,x,y,z,h,d,ivory,0x466786,0xc7c8b7)
    flag(v,-4,-22,134,7,7,0x285188)
    v.cyl(4,-5,78,80,4,0xc2cdd5)
    v.cyl(4,-5,80,80,3,0x57bcc4)
    v.line((4,-5,80),(4,-5,84),.7,0x99e3e6)
    # White tree, deliberately small relative to the tower.
    path(v,[(13,-7,76),(12,-7,82),(13,-6,87),(12,-6,90)],1.4,ivory)
    for j in range(10):
        s=j*tau/10
        a=(13+6*cos(s),-7+5*sin(s),r.randint(87,91))
        v.line((12,-6,83),a,.9,ivory)
        v.ell(*a,3.5,3,2.5,r.choice([0xfff5de,0xeffbfb,0xffd8c7]))
    for x in [-66,-56,-47,44,59,66]:
        v.tree(x,9+round((66-abs(x))*.81),0,r.randint(9,16),0x6a8b47,True)

def build(v,i):
    globals()['city harbor willow barrow gate laketown lonely deepwood edoras keep orthanc watch'.split()[i-13]](v)

def pier(v,x,y,X,Y,z,c=cedar):
    if X-x>Y-y:
        for j in range(x,X+1,3):
            v.box(j,y,z-1,min(j+2,X),Y,z,c if (j-x)%9 else oak)
    else:
        for j in range(y,Y+1,3):
            v.box(x,j,z-1,X,min(j+2,Y),z,c if (j-y)%9 else oak)
    for i in [x,X]:
        for j in range(y,Y+1,12):
            v.cyl(i,j,0,z+2,1.2,wood)
            v.dot(i,j,z+3,0xd9b379)
    for j in [y,Y]:
        for i in range(x,X+1,13):
            v.cyl(i,j,0,z+2,1.2,wood)

def harbor(v):
    r=v.rng
    stone=0xc6bbad
    # Framing quays and two receding headlands.
    for sign in (-1,1):
        x=sign*57
        v.ell(x,-29,1,20,24,13,stone)
        v.ell(x,-26,0,20,25,15,0x6a996c)
        v.box(x-13,-27,0,x+13,-7,9,stone)
        v.box(x-14,-27,9,x+14,-6,10,ivory)
        for j in (-1,1):
            arch(v,x+6*j,-6,0,3,4,2,stone,ivory,3,0x49676a)
        little(v,x+3,-23,12,12,13,14,ivory,0x6f9f9f,0xb79561)
        spikes(v,x-6*sign,-25,11,30 if sign==1 else 35,4,ivory,0x498194)
        spikes(v,x+9*sign,-15,10,19,3,ivory,0x417c87)
        for zz in [-32,-20,-11]:
            v.tree(x+sign*14,zz,8,22+r.randint(0,8),0x356355,True)
        v.tree(x-14*sign,-29,10,19,0xc4924f)
    X=-7
    Y=2
    # Narrow white swan ship in the foreground with a raised stern and prow.
    for x in range(-43,44):
        q=abs(x)/43
        h=10+round(8*q**5)
        w=max(1,round(9.5*(1-q**1.8)))
        for z in range(2,h+1):
            a=max(1,w*min(1,z*.135))
            shade=0x84634a if z<4 else 0xf3d590 if z==6 or z==h-1 else 0xfff8e7
            v.box(X+x,Y-a,z-2,X+x,Y+a,z-2,shade)
        v.box(X+x,Y-w+1,h-2,X+x,Y+w-1,h-2,0xc49665)
        for side in [-1,1]:
            v.dot(X+x,Y+side*w,h-1,ivory)
            if x%3==0:v.box(X+x,Y+side*w,h-1,X+x,Y+side*w,h+1,ivory)
            v.dot(X+x,Y+side*w,h+2,gold)
            if x%7==0 and q<.7:v.box(X+x,Y+side*w,5,X+x+1,Y+side*w,6,0x284959)
    for sign in (-1,1):
        pts=[(X+sign*x,Y,z) for x,z in [(39,12),(44,18),(49,25),(48,31),(44,32),(42,29)]]
        path(v,pts,1.5,ivory)
        v.ell(*pts[4],2,1,2,gold)
        v.line((X+44*sign,Y,30),(X+48*sign,Y,38 if sign>0 else 28),1,gold,.62)
        for j in range(4):
            v.line((X+(32+j)*sign,Y+1,11+j),(X+(44-j)*sign,Y+1,20+j),.65,ivory)
    for x,h,w,base in [(-8,76,41,25),(22,52,18,21),(-34,48,17,20)]:
        v.cyl(x,Y,7,h,1.5,0x965e39,.75)
        v.cyl(x,Y,h-1,h+1,1.4,gold)
        v.line((x,Y,h-5),(X-40,Y,15),.65,0x9e794d)
        v.line((x,Y,h-5),(X+41,Y,15),.65,0x9e794d)
        v.line((x,Y,h-6),(x,Y+8,11),.6,0xb98d55)
        flag(v,x,Y,h-1,5,14,0x50a6aa)
        for z in range(base,h-5):
            q=(z-base)/(h-5-base)
            center=x+round(3*sin(q*pi))
            width=round(w*(1-.79*q)*.54)
            for a in range(-width,width+1):
                edge=(a/width)**2
                y=round(Y+1+sin(q*pi)*6-.5*edge)
                c=0xd7ad60 if abs(a)==width or z==base else 0xfffcde
                if abs(a)%6==3 and a!=0 and abs(a)<width:c=0xe8dcc1
                if x==-8:
                    d=z-44
                    if abs(d)<12 and (abs(d)+abs(a)*1.68<=5 or (abs(d)<2 and abs(a)<8) or (abs(a)<1 and abs(d)<10)):c=0xeeb549
                v.box(center+a,y,z+round(3*edge),center+a,y+1,z+round(3*edge)+1,c)
        v.line((x-w//2-1,Y,base+2),(x+w//2+1,Y,base+2),.7,0xc5a06a)
    pier(v,-16,22,-4,45,5,0xb48e6e)
    pier(v,-35,18,20,26,5,0xb49374)
    for j in (-3,3):
        v.line((-10+j,20,5),(-10+j,10,10),.88,0xd8b477)
    for j in range(-2,3):
        v.line((-10+j,19,5),(-10+j,10,9),.71,0xae8d65)
    for x in [-32,16]:
        lantern(v,x,25,5)
        v.line((x,19,7),(x+2,10,9),.68,0xb89368)
    for x,y,z,w in [(-27,-21,76,6),(26,-33,62,4),(36,-28,65,3)]:
        path(v,[(x-w,y,z+2),(x-2,y,z+2),(x,y,z),(x+2,y,z+2),(x+w,y,z+3)],.68,ivory)

def leaf(v,x,y,z,r,col):
    R=v.rng
    v.ell(x,y,z,r,r*.81,r*.75,col)
    for i in range(8):
        a=tau*i/8
        k=R.uniform(.36,.69)*r
        v.ell(x+r*.72*cos(a),y+r*.58*sin(a),z+R.uniform(-.22,.33)*r,k,k*.91,k*.8,col)

def branch(v,pts,w,c):
    for j,(a,b) in enumerate(zip(pts,pts[1:])):
        v.line(a,b,w*(1-(j*.77/(len(pts)-1))),c,w*(1-((j+1)*.77/(len(pts)-1))))

def hedge(v,x,y,X,Y,z,c,h=6):
    R=v.rng
    n=1+int(np.hypot(X-x,Y-y)/3)
    for i in range(n+1):
        t=i/n;a=x+(X-x)*t;b=y+(Y-y)*t
        v.ell(a,b,z+h*.39,3,3,R.uniform(.4,.66)*h,c)
        for _ in range(7):
            v.ell(a+R.uniform(-2,2),b+R.uniform(-2,2),z+R.uniform(.65,.96)*h,1.2,1.1,1.12,R.choice([0xe24d3d,0xffdb5c,0xfff2e1,0xee8096]))

def willow(v):
    R=v.rng
    bark=0x754331
    # Upstream woodland gives way to a small sunlit kitchen garden.
    for x in [-61,-7,2,28,43,56,65]:
        v.tree(x,-31,0,R.randint(36,55),R.choice([0x3c8054,0x7c9f36,0x6b9140]))
    v.tree(-66,-2,0,43,0x48774e)
    v.tree(60,3,0,34,0x9eb338)
    for j in range(12):
        a=tau*j/12
        v.line((-22,-5,13),(-20+15*sin(a),-4+17*cos(a),4),3.5,bark,1.6)
        branch(v,[(-20+15*sin(a),-4+17*cos(a),4),(-21+20*sin(a+.1),-3+22*cos(a+.1),2),(-20+23*sin(a+.3),-3+24*cos(a+.3),0)],2.4,bark)
    path0=[(-21,-5,0),(-20,-5,12),(-26,-5,24),(-32,-6,35),(-29,-4,48),(-36,-3,64)]
    branch(v,path0,11,bark)
    for s in (-1,1):
        for j in range(3):
            path(v,[(x+s*(4+j),y+8,z) for x,y,z in path0[:4]],1.3,[0x5a3627,0x906433,0x8b5329][j])
    v.ell(-24,4,14,4,2,8,0x3f2926)
    v.ell(-25,4,13,3,3,5,0x261e25)
    for j in range(11):
        a=tau*j/11
        x=-30+24*cos(a);y=-1+21*sin(a);z=R.randint(42,63)
        branch(v,[(-29,-5,29),(-32+12*cos(a+.3),-4+12*sin(a+.3),37), (x,y,z-3),(x+2,y+3,z+3)],5.7,bark)
        leaf(v,x,y,z,13,[0x518740,0x75a542,0x7da739,0x92b345][j%4])
        for m in range(23):
            b=R.uniform(0,tau)
            tx=x+12*cos(b);ty=y+10*sin(b)
            h=R.randint(13,40)
            if -30<tx<3 and ty>0:h=min(h,z-29)
            if tx< -69:continue
            c=R.choice([0x72a633,0x9ab536,0x5b823b,0xadbf4b,0x829e32])
            branch(v,[(tx,ty,z),(tx+3*cos(b),ty+3*sin(b),z-5),(tx+4*cos(b),ty+5*sin(b),z-h*.53),(tx+4*cos(b)+sin(b)*2,ty+5*sin(b),z-h)],R.uniform(.88,2.08),c)
    leaf(v,-35,-3,66,18,0xa0bf49)
    leaf(v,-21,-4,61,12,0x8fb039)
    for j in range(9):
        x=-38+R.randrange(-6,6); y=R.randrange(7,42)
        v.ell(x,y,.45,2,2,.61,0x408148)
        v.dot(x,y,1,0xffdee2)
    # A single low domestic wing, amber windows, pots and clothesline.
    v.house(28,-5,0,37,30,19,0xffe6a0,0xc94e30)
    v.house(44,2,0,18,24,13,0xfed47b,0xc46135)
    for x in [17,39]:
        for s in (-1,1):
            v.box(x+3*s,11,6,x+4*s,12,14,0xf2b338)
            v.line((x+3*s,12,14),(x+s,12,12),.7,0xffdd58)
        v.box(x-4,12,5,x+4,14,6,0x5a8463)
        hedge(v,x-2,13,x+2,13,7,0x60933d,3)
    v.box(24,11,0,32,12,11,0x3d8077)
    for j in range(4):
        v.box(23,13+2*j,0,33,14+2*j,3-j,0xbba683)
    v.dot(30,13,6,gold)
    lantern(v,21,14,1)
    for x in [6,19,43,56]:
        v.cyl(x,24,0,9,1,oak)
    for offset in [0,37]:
        for dx in [7,10,13,16,19]:
            v.line((offset+dx,24,0),(offset+dx,24,7),.9,cedar)
        v.box(offset+6,24,3,offset+19,24,4,cedar)
    for j in range(3):
        for k in range(3):
            x=8+5*j;y=12+4*k
            v.ell(x,y,1,2.4,1.9,2.2,0xe67a28 if j<2 else 0x9fc848)
            v.dot(x,y,4,0x61913b)
    hedge(v,38,28,59,28,0,0x508439)
    for x in [42,62]:
        v.cyl(x,19,0,13,1,oak)
    v.line((42,19,12),(62,19,12),.63,0xd7b18b)
    for i,c in enumerate([ivory,0x65a2a2,0xe67253,ivory]):
        v.box(43+5*i,19,6+i%3,46+5*i,19,12,c)
    for j in range(20):
        v.ell(28+R.randint(-3,3),R.randint(23,40),0,R.randrange(2,4),1,.6,0xcbb497)

def barrow(v):
    R=v.rng
    for x,y,w,d,h in [(-42,-29,33,24,26),(46,-18,31,29,22),(1,-9,38,35,31)]:
        v.ell(x,y,-3,w,d,h,0x85954c)
        for i in range(150):
            theta=R.uniform(.1,1.56)
            a=R.uniform(0,tau)
            X=x+w*cos(a)*sin(theta);Y=y+d*sin(a)*sin(theta);Z=h*cos(theta)-3
            t=R.uniform(1,3)
            v.ell(X,Y,Z,t,t,t*.52,R.choice([0x98a54d,0x7f8d46,0x8f9c53,0x9daa69]))
            if R.random()<.26:
                v.line((X,Y,Z),(X+1,Y,Z+2),.6,0xe2c374)
    for x,y,z,h,lean in [(-55,-21,18,22,-6),(-31,-24,19,27,3),(17,-15,20,18,-2),(49,-20,18,25,6),(-29,28,0,48,-3),(-15,29,0,39,4),(45,15,0,36,2),(55,12,0,25,-2),(-56,9,0,22,-2)]:
        cliff(v,x,y,z,6,5,h,0x525b59,0x768077,0xa0a59c,lean,5)
        for k in range(5):
            a=z+7+4*k
            X=x+lean*(a-z)/h
            Y=y+4-3*(a-z)/h
            if a>=z+h-3:continue
            v.line((X-1,Y,a),(X+1,Y,a+2),.75,0xb4ad7c)
            v.dot(X+1,Y,a,0x666a5e)
        for j in range(6):
            v.ell(x+R.uniform(-6,6),y+R.uniform(-6,6),z,2.7,2.7,2,0x85866f)
    # Carve a low chamber with a real opening, stone vault and two deep jambs.
    v.box(-10,-21,0,10,30,12,None)
    for j in range(5):
        v.box(-10+j,-21,12+j,10-j,22,12+j,None)
    for k in range(5):
        y=19-8*k
        for s in [-1,1]:
            v.box(10*s-1,y-1,0,10*s+1,y+1,13,0x646963)
            v.line((9*s,y,11),(6*s,y,15),1.8,0x7c8073)
        v.box(-6,y-1,14,6,y+1,15,0x817d67)
    v.box(-8,-19,0,8,19,0,0x535951)
    v.box(-5,-6,1,5,0,3,0xa58949)
    v.box(-4,-5,4,4,0,4,0xd7bf78)
    for s in [-1,1]:
        v.line((6*s,17,1),(6*s,17,5),1,0x516056)
        v.ell(6*s,17,6,1.4,1.4,2,0x84f8a4)
        v.box(10*s-2,20,0,10*s+2,26,13,0x676d6c)
        v.line((10*s,26,2),(10*s,26,11),.65,0xbba666)
    v.box(-14,19,13,14,26,17,0x7b8178)
    v.box(-12,21,17,12,25,18,0x929c67)
    v.box(-7,-17,0,7,-16,13,dark)
    v.box(-7,5,11,7,6,13,dark)
    for x in [-12,12]:
        v.ell(x,27,5,2.6,2.2,4,0x786e5c)
        v.ell(x,28,9,1.3,1.3,2,0x84f8a4)
    for i in range(-10,11,4):
        v.line((i,27,14),(i+2,27,16),.6,0xd3b364)
    for j in range(70):
        x=R.choice([-1,1])*R.randrange(13,64);y=R.randrange(17,41)
        v.line((x,y,0),(x+R.uniform(-2,0),y,R.randint(1,4)),.61,R.choice([0x9c913f,0xb8b562,0xd1bf74]))
    for j in range(6):
        v.ell(sin(j*.72)*3,25+j*3,0,R.randrange(3,6),2,.72,0x9d9586)

def gate(v):
    r=v.rng
    moss=0x3d744d
    for x in range(-61,62,13):
        cliff(v,x,-25,0,17,22,r.randrange(34,64),0x38505c,0x556964,0x53734f,r.randint(-5,5))
    for s in [-1,1]:
        for i in range(4):
            x=s*(26+i*9);y=-4-i%2*12
            h=r.randrange(77,106)
            v.cyl(x,y,0,h-8,5.2,0x5b4031,2.6,9)
            for j in range(6):
                a=tau*j/6
                branch(v,[(x,y,14),(x+5*cos(a),y+5*sin(a),4),(x+14*cos(a),y+8*sin(a),0)],4,0x745039)
                branch(v,[(x,y,h*.56),(x+11*cos(a),y+13*sin(a),h-18),(x+19*cos(a),y+15*sin(a),h-10)],3,0x745039)
            leaf(v,x,y,h-5,14,r.choice([0x336a42,0x3b7354,0x4b8042]))
            leaf(v,x,y-12,h+6,16,r.choice([0x2e684d,0x568647]))
            for j in range(6):
                v.ell(x+r.randint(-11,11),y+3,3,6,5,5,moss)
    v.box(-22,-21,0,22,-8,37,0x546665)
    arch(v,0,-4,3,12,19,5,0x729180,0x9cae8d,10,0x253e3b)
    for x in range(-10,11):
        z=22+sqrt(121-x*x)
        v.box(x,-4,2,x,-3,z,0x355348 if x%4 else 0x253938)
    for s in [-1,1]:
        v.line((s,-2,4),(s,-2,31),.66,0xeba950)
        v.line((s*2,-2,8),(s*3,-2,21),.77,0xe8b24e)
        for j in range(4):
            z=11+j*4
            v.line((s*3,-2,z),(s*(10-j),-2,z+5),.64,0xf1b854)
            v.ell(s*(9-j),-2,z+5,1.4,1,2,0xacc355)
        lantern(v,16*s,1,4)
        branch(v,[(s*30,-2,1),(s*23,-4,21),(s*19,-3,40),(s*5,-3,50)],5,0x523a2e)
        leaf(v,18*s,-11,43,8,0x548644)
        v.line((s*5,-3,50),(0,-3,52),1.4,0x523a2e)
        v.line((s*9,-3,47),(s*9,-3,41),.72,0x986834)
        v.ell(s*9,-3,41,1.4,1.8,2.1,honey)
    v.line((0,-3,51),(0,-3,39),.75,0xb28743)
    for j in range(8):
        a=j*tau/8
        v.line((0,-1,37),(6*cos(a),-1,37+6*sin(a)),.72,0xe0b04c)
    v.ell(0,-1,37,2,1.3,2,cream)
    for j in range(6):
        v.box(-12,1+j,0,12,2+j,5-j*.46,0x9baa97)
    # Arched crossing leaves a passage under the crown of the bridge.
    for j in range(26):
        z=2+round(4*sin(pi*j/25))
        v.box(-7,6+j,z-2,7,6+j,z,0x897764 if j%3 else 0x9d907e)
        for s in [-1,1]:
            if j%4==0:
                v.cyl(7*s,6+j,z,z+4,1,0x635247)
            v.dot(7*s,6+j,z+4,0xcd9b55)
    for x,y in [(-17,1),(20,3),(27,3),(-27,31),(22,31)]:
        v.cyl(x,y,0,7,3.6,cedar,n=10)
        for z in [1,5]:
            v.cyl(x,y,z,z,3.8,iron)
    for s in [-1,1]:
        for j in range(5):
            v.ell(s*(24+10*j),31+r.randint(-4,2),1,6,6,r.randint(4,9),moss)
        lantern(v,s*9,30,0)

def laketown(v):
    r=v.rng
    # Pile houses on both sides of a narrow customs channel.
    roof=[0x526579,0x475464,0x396979,0x784543,0x8a553d]
    wall=[0xba7642,0xad7a5d,0x995942,0xd59963,0x87929b]
    pier(v,-22,6,-10,45,6)
    for y in range(9,43,10):
        for x in [-22,-10]:
            v.box(x,y,7,x,y,10,oak)
            v.box(x,7,10,x,44,10,0xa37d5b)
    for x,y,X,Y in [(-67,-44,-10,-14),(-59,-16,-9,12),(-58,10,-34,27),
                     (9,-43,62,10),(13,7,52,23),(54,-29,70,-5),(-16,-42,15,-33)]:
        pier(v,x,y,X,Y,8,0xb68a66)
        for a in range(x+1,X-7,8):
            v.line((a,Y,0),(a+7,Y,7),.89,wood)
            v.line((a+7,Y,0),(a,Y,7),.89,oak)
    for j,(x,y,w,d,h) in enumerate([(-57,-31,16,21,19),(-37,-30,18,19,26),(-18,-28,13,21,17),
                                   (-50,-3,15,18,14),(-31,-4,16,16,20),(-45,16,14,13,11),
                                   (19,-31,15,16,24),(40,-31,20,19,20),(58,-26,12,15,12),
                                   (52,-5,17,18,13),(42,11,12,12,11)]):
        v.house(x,y,9,w,d,h,wall[j%5],roof[j%5])
        if h>=19:
            v.box(x-w//2-1,y-d//2-1,19,x+w//2+1,y+d//2+1,20,wood)
            for side in (-1,1):
                for t in range(-5,6,5):
                    v.box(x+side*w/2,y+t-1,23,x+side*(w/2+1),y+t+1,25,honey)
            for t in [-4,4]:
                v.box(x+t-1,y+d//2,24,x+t+1,y+d//2+1,26,honey)
    # Wharf hall's tall bell lantern with an open gallery.
    spikes(v,-37,-31,36,23,6,0xbc875f,0x355869,0xae6f3c)
    flag(v,-37,-31,71,12,13,0xc24239)
    for x,y in [(-57,11),(-25,7),(13,18),(33,20),(65,-9),(-18,37)]:
        lantern(v,x,y,8 if y<37 else 6)
    for x,y in [(20,-9),(35,-8),(-18,-6)]:
        for s in [-1,1]:
            v.cyl(x+s*5,y,8,17,.73,wood)
        for j in range(-6,7):
            v.line((x+j,y-3,20),(x+j,y+4,17),.8,0xd24741 if j%6<3 else 0xffd694)
        v.box(x-5,y-1,9,x+5,y+2,11,oak)
        for j in range(11):
            v.ell(x-5+j,y+1,12,.98,1,.84,r.choice([0xd98235,0xc94432,0x9ca457]))
    # Crane, cargo slings and a cluster of barrels.
    v.cyl(12,13,8,31,1.8,oak)
    v.cyl(12,13,30,33,2.25,wood)
    v.line((15,10,24),(1,22,26),1.21,cedar)
    v.line((12,13,13),(5,19,25),.86,wood)
    path(v,[(12,13,32),(1,22,27),(1,22,15)],.6,0xc69566)
    v.box(-1,20,11,3,24,15,0xbf6d39)
    for x in [0,2]:
        v.box(x,20,11,x,24,15,oak)
    for x,y in [(-30,8),(-27,11),(-56,22),(22,16),(28,18),(30,13),(59,5)]:
        v.cyl(x,y,9,14,2.48,0xd48747,n=8)
        for h in [10,13]:v.cyl(x,y,h,h,2.59,wood,n=8)
    for j in range(31):
        z=4-2*(abs(j-15)/15)**2
        w=max(.5,4*(1-((j-15)/15)**2))
        v.box(j+23,32-w,0,j+23,32+w,6-z,wood)
        v.box(j+23,32-w,7-z,j+23,32+w,7-z,0xb37d55)
        if w>2 and j%6:v.box(j+23,33-w,7-z,j+23,31+w,7-z,wood)
    # Lines of drying cloth and mooring ropes.
    for a,b in [((-44,24,21),(-21,12,20)),((-17,-18,28),(20,-22,25)),((23,16,20),(46,18,23))]:
        for p in [a,b]:v.cyl(p[0],p[1],8,p[2],.64,wood)
        for j in range(41):
            t=j/40
            x,y,z=[p+(q-p)*t for p,q in zip(a,b)]
            z-=3*sin(t*pi)
            v.dot(x,y,z,wood)
            if (j//3)%2 and j<38:v.box(x,y,z-3,x,y,z-1,[ivory,0xc34939,0x578faf,gold][(j//6)%4])

def lonely(v):
    r=v.rng
    shale=0x495061;ridge=0x747986;snow=0xd7e7ea
    for x,y,w,d,h,k in [(0,-24,42,26,123,-7),(-29,-24,29,23,89,16),(34,-28,29,25,77,-12),
                        (-48,-15,22,22,49,12),(53,-17,22,19,51,-11),(-5,-12,32,18,90,-3),
                        (24,-12,16,23,71,-10),(-31,0,18,16,57,6),(41,-3,17,17,49,-7)]:
        cliff(v,x,y,0,w,d,h,shale,ridge,snow if h>85 else 0x959eaa,k,7)
    for j in range(45):
        x=r.randint(-68,67)
        y=r.randint(-32,-5) if abs(x)<21 else r.randint(-31,10)
        h=r.randint(24,56)*max(.43,(95-abs(x))/64)
        cliff(v,x,y,0,r.randint(4,11),9,h,0x323846,shale,r.choice([0x9f8171,ridge,0x838f9e]),-x*.15,5)
    v.box(-17,-12,0,-3,40,17,None)
    v.box(-17,5,0,-3,40,29,None)
    for s in [-1,1]:
        for j in range(3):
            x=-10+s*(7+j*3)
            v.box(x-1,-10,0,x+1,5+j,18-j*4,0x726962)
            v.box(x-1,4+j,6,x+1,6+j,7,0xb17e58)
            v.line((x,5+j,18-j*4),(-10,5+j,24-j*3),1.55,0x928675)
        v.line((-10+s*6,6,16),(-10,6,21),.71,0xf5ad56)
    v.box(-15,-6,0,-5,3,17,0x171822)
    for j in range(6):v.box(-15+j,-6,17+j,-5-j,3,17+j,dark)
    # The west terrace doubles back along a scree slope to a concealed door.
    steps=[(9,37,0),(31,28,7),(47,29,13),(57,19,20),(24,18,28),(37,10,36)]
    for a,b in zip(steps,steps[1:]):
        n=int(max(abs(p-q) for p,q in zip(a,b)))
        for j in range(n):
            x,y,h=[round(p+(q-p)*j/n) for p,q in zip(a,b)]
            v.box(x-2,y-3,0,x+2,y+2,h,shale)
            v.box(x-2,y-3,h,x+2,y+2,h,r.choice([0x99867a,0xb49980,0x948579]))
    v.box(31,0,0,45,13,35,shale)
    v.box(30,0,36,46,13,36,0xb69269)
    v.box(29,-10,36,44,6,49,0x706a65)
    v.box(34,6,37,40,6,46,0x3d404c)
    v.box(35,6,37,39,6,45,0x7c7169)
    v.dot(38,7,40,honey)
    v.ell(43,11,38,2,2,2,0x927f78)
    v.ell(43,11,41,1.5,1,1.33,0xb35a3b)
    v.dot(42,11,42,gold)
    for x,y,h in [(15,15,20),(23,19,22),(45,22,19),(58,12,28),(66,4,22),(28,30,6)]:
        cliff(v,x,y,0,6,5,h,0x434253,0x5d6174,0x917561,1,6)
    for j in range(40):
        x=r.randint(-71,63);y=r.randint(15,40)
        if -18<x<62:continue
        v.ell(x,y,0,r.uniform(1.5,5),3,r.uniform(1,6),r.choice([0x353e4e,shale,0x795b4c]))
    for x,y in [(-46,19),(-33,31),(-61,26),(2,27),(63,21)]:
        h=r.randint(8,17)
        branch(v,[(x,y,0),(x+1,y,h*.6),(x-2,y,h)],1.8,0x2f2422)
        v.line((x,y,h*.52),(x+4,y,h*.8),.9,0x44312c,.4)

def deepwood(v):
    r=v.rng
    bark=[0x604431,0x54332b,0x815131,0x87603a,0x633d2d]
    leaves=[0x53612e,0x748339,0x93983d,0x46653c,0x657532,0x35543b]
    # The crowns meet high above an irregular, shadowed ford.
    for x,y,h,w in [(-52,-28,81,9),(-27,-34,98,9),(6,-34,91,8),(32,-30,72,11),
                    (55,-34,94,10),(49,1,62,9),(-61,2,40,7),(23,-3,85,10),(-22,-8,84,15)]:
        b=r.choice(bark)
        branch(v,[(x,y,0),(x-1,y+2,h*.29),(x+2,y,h*.54),(x-3,y,h*.82)],w,b)
        for i in range(13):
            a=tau*i/13
            u=sin(a);t=cos(a)
            c=r.choice(bark)
            pts=[(x+u*k*w+d,y+t*k*w+dy,z*h)
                 for k,d,dy,z in [(1,0,0,0),(.8,-1,2,.24),(.63,2,0,.47),(.47,-1,0,.63)]]
            branch(v,pts,w*r.uniform(.16,.32),c)
            if i%2==0:
                ex=max(-72,min(72,x+w*u*2.25))
                ey=min(36,y+w*t*2)
                branch(v,[pts[1],(x+u*w*1.24,y+t*w*1.26,5),(ex,ey,1)],w*.38,b)
                v.ell(ex,ey,1,4,3,1.76,0x6b7e36)
        for j in range(8):
            a=2.4*j;u=sin(a);t=cos(a)
            f=18-1.3*j
            px=max(-60,min(60,x+u*f));py=max(-37,y+t*f)
            z=h*(.77+.024*j)
            branch(v,[(x,y,h*.49),(x+u*f*.67,y+t*f*.67,h*.58),(px,py,z)],w*.48,b)
            k=r.uniform(9,13)
            leaf(v,px,py,z,k,r.choice(leaves[:5] if y>-20 else leaves[3:]))
            for i in range(3):
                leaf(v,px+6*sin(i*2),py+6*cos(i*2),z+5,k*.56,r.choice(leaves))
            if j%3==0 and y>=-10:
                for k in range(4):
                    xx=px+k-2
                    v.line((xx,py+4,z),(xx+1,py+5,z-r.randint(10,24)),.6,r.choice(leaves))
    # Two amber glints, lichens and thorn brows form a forest spirit in the bark.
    for s in [-1,1]:
        v.ell(-22+5*s,3,40,4.3,2.4,3,0x302321)
        v.ell(-22+5*s,5,40,2,1,1.2,honey)
        v.dot(-22+5*s,6,40,wood)
        branch(v,[(-22+2*s,5,42),(-22+8*s,5,46),(-22+14*s,1,45),(-22+17*s,0,49)],2.7,0x9c733e)
        v.ell(-22+7*s,5,46,4.2,2,1.6,0x9a9b40)
    branch(v,[(-22,3,43),(-22,8,34),(-24,11,33)],3.5,0x936037)
    for j in range(17):
        x=-30+j
        z=27+round(abs(j-8)*.44)
        branch(v,[(x,4,z+6),(x+sin(j),7,z-1),(x+2,6,z-r.randint(4,11))],1.5,r.choice([0x95a24b,0x6a7d3c,0x526c37]))
    # Large hollow root spanning the walk.
    pts=[(-17,14,3),(-12,15,19),(-6,15,24),(4,14,26),(15,11,19),(21,5,3)]
    path(v,pts,4,0x64402b)
    path(v,[(x,y+3,z-1) for x,y,z in pts],1.6,0x956138)
    for j in range(12):
        x=r.randint(-8,11)
        z=28-abs(2-x)*.32
        v.ell(x,14,z,3,4,2,0x92a446)
        if j%3==0:
            v.line((x,15,z+1),(x,15,z+5),.7,ivory)
            v.ell(x,15,z+5,2,2,1,0xe45e35)
    for x in range(-61,62):
        y=round(29+5*cos(x*.09)+.5*sin(x*.5))
        v.box(x,y-3,0,x,y+3,0,0x478189)
        if x%7==0:
            v.ell(x,y+2,1,2.5,1.5,1,0x9bbbb2)
        if r.random()<.46:
            v.ell(x,y+r.choice([-5,5]),1,r.randint(2,4),3,r.uniform(2,4),r.choice([0x5e6d3e,0x65754d,0x77994c]))
    for x in [-5,1,7]:v.ell(x,33,2,2.6,4,1,0x9a977e)
    for x,y in [(-49,21),(28,22),(50,16),(-31,28)]:hedge(v,x-4,y,x+5,y+1,0,0x487534,4)

def edoras(v):
    r=v.rng
    grass=[0xa6b250,0x94a346,0x9ea33f,0xb9b750,0x8c9d49]
    beams=0x66362a
    thatch=0xbf7e35
    # Curved terraces are cut into one long wind-swept hill.
    for j in range(39):
        w=69-.75*j
        d=43-.59*j
        y=-5-j*.33
        v.ell(0,y,j,w,d,1,grass[j//4%5])
    for x,y,z,w,d,h in [(-50,-18,13,15,15,11),(-36,-33,17,14,13,8),(-49,3,15,14,14,11),
                      (-29,-8,34,14,13,10),(-27,11,23,12,13,8),(34,-19,30,14,15,11),
                      (50,-27,12,13,13,9),(49,-4,15,15,17,10),(35,9,19,13,15,10)]:
        v.box(x-w/2,y-d/2,0,x+w/2,y+d/2,z,0x8c844f)
        v.house(x,y,z,w,d,h,0xba8048,r.choice([0xa85d35,0xb78b44,0xce8938]))
    # Main hall with side aisles, lapped straw and crossed horsehead ridge boards.
    v.box(-19,-40,19,25,-1,38,0x928773)
    v.box(-19,-40,38,25,-1,39,0xc9af83)
    v.box(-15,-38,40,21,-6,57,0x96542b)
    for x in [-14,-9,-4,10,15,20]:
        v.box(x-1,-6,40,x+1,-4,58,beams)
    for j in range(21):
        h=56+round(j*.66+max(0,j-6)*.41)
        v.box(-17+j,-38,55,23-j,-6,h,0xb76e36)
        for s in [-1,1]:
            x=3+s*(20-j)
            v.box(x-1,-41,h-1,x+1,-3,h+1,r.choice([0xe69b32,0xfabb47,0xf7ad30,0xe69834]))
            v.box(x,-3,h-1,x,-2,h+1,0x773523)
            for y in range(-39,-4,8):
                v.box(x,y,h+1,x,y,h+2,0xc07938)
    for y in [-40,-2]:
        for s in [-1,1]:
            u=3+8*s
            path(v,[(3-17*s,y,57),(3,y,75),(u,y,82),(u+2*s,y,79)],1.3,beams)
            path(v,[(3-17*s,y+1,56),(3,y+1,74),(u,y+1,81),(u+2*s,y+1,79)],.63,gold)
            v.dot(u,y,83,honey)
    v.box(2,-41,75,4,-2,77,beams)
    v.box(-1,-5,40,7,-2,54,0x462422)
    for s in [-1,1]:
        for i in [4,12]:
            v.box(3+s*i-1,-5,50,3+s*i+1,-4,55,honey)
        v.box(3+s*8-1,-4,40,3+s*8+1,-2,56,beams)
        v.line((3+s*9,-3,55),(3,-3,66),1.34,beams)
        v.box(3+s*8-2,-3,51,3+s*8+2,-2,52,gold)
        flag(v,3+s*15,-1,39,22,12,0x236040)
    v.ell(3,-4,60,3,1,3,0xeab248)
    v.ell(3,-3,60,2,1,2,0x2e6756)
    for x in [-15,21]:
        for y in range(-36,-9,6):
            v.box(x-1,y-1,40,x+1,y+1,56,beams)
            v.box(x-1,y+2,47,x+1,y+4,53,honey)
            v.box(x-1,y+2,50,x+1,y+4,50,beams)
    for x in [-13,-6,1,8,15]:
        v.box(x-1,-39,40,x+1,-38,58,beams)
        v.box(x+2,-39,48,x+5,-38,53,honey)
        v.box(x+2,-39,50,x+5,-38,50,beams)
        v.tree(x,-43,5,29,0x63753b,True)
    # A worn stepped route converges upon the main hall.
    for j in range(40):
        y=37-j
        x=round(3*j/39+11*sin(j*.185))
        v.box(x-6,y,j,x+6,y,j+7,None)
        v.box(x-6,y,0,x+6,y,j,0x807761)
        v.box(x-5,y,j+1,x+5,y,j+1,r.choice([0xc6b497,0xe2c995,0xd6b18d]))
    for i in range(103):
        a=i*tau/103
        x=66*sin(a);y=-5+42*cos(a)
        if abs(x)<9 and y>0:continue
        v.cyl(x,y,0,8,2,cedar,1.56)
        v.cyl(x,y,8,11,1.6,0xa06a3b,.1)
    for x in [-10,10]:
        v.box(x-2,33,0,x+2,39,17,oak)
        v.cyl(x,36,17,23,5,thatch,0,4)
        lantern(v,x,40,5)
    v.box(-8,33,12,8,39,15,beams)
    flag(v,-10,36,22,12,11,0x296747)
    v.box(37,8,0,55,22,8,0x968255)
    little(v,46,15,9,18,12,10,0xad6e36,0xc38d42)
    for xx in (41,46,51):
        v.box(xx-1,21,10,xx+1,22,16,0x472828)
        v.box(xx-2,22,10,xx+2,22,11,0x82512c)
    flag(v,37,22,9,16,10,0x295a42)
    for s in [-1,1]:
        for j in range(2):
            a=(.62+j*.25)*s
            v.tree(71*sin(a),-3+44*cos(a),0,16+j*6,0x73893b)
    for x,y,c in [(28,39,0xe0ceb1),(44,34,0x934b2c)]:
        v.ell(x,y,5,4.1,1.7,1.96,c)
        v.line((x-2,y,5),(x-4,y,9),1.48,c)
        v.ell(x-5,y,9,2.3,1.3,1.2,c)
        v.line((x+3,y,6),(x+5,y,2),1.19,0x543322,.61)
        v.line((x-1,y,6),(x-4,y,11),.73,0x543322)
        v.dot(x-5,y+1,9,wood)
        v.ell(x,y,7,1.7,1.6,1,beams)
        for a in [-1,1]:
            for b in [-2,2]:v.cyl(x+b,y+a,0,4,.65,0x502c20)

def keep(v):
    r=v.rng
    rock=0x475267;stone=0x758397;light=0xa1adba
    for x,y,h in [(-59,-24,72),(-48,-34,91),(-30,-30,94),(-10,-35,82),(6,-35,60),
                  (26,-27,40),(51,-30,44),(64,-13,69),(62,7,41),(-57,-2,43)]:
        cliff(v,x,y,0,17,17,h,0x3c475a,rock,0x636e81,-6,7)
        cliff(v,x-3,y+6,0,8,11,h*.8,0x465065,0x536079,0x808a9b,3,7)
    # Inner and outer wards and the high horn lookout.
    def roundel(x,y,z,h,w):
        v.cyl(x,y,z,h,w,stone,w*.86,16)
        for zz in [h-6,h-3,h]:
            v.cyl(x,y,zz,zz+1,w*.98,light,n=16)
        v.cyl(x,y,h+1,h+1,w*.73,rock)
        for j in range(12):
            a=tau*j/12
            X=x+.88*w*sin(a);Y=y+.88*w*cos(a)
            v.box(X-1,Y-1,h+1,X+1,Y+1,h+4,stone)
            if j%2==0:
                v.line((X,Y,h-16),(X,Y,h-9),1.01,rock)
                v.line((X+sin(a),Y+cos(a),h-14),(X+sin(a),Y+cos(a),h-11),.77,honey if j%6==0 else dark)
    roundel(-27,-10,0,28,32)
    roundel(-28,-10,25,42,24)
    roundel(-35,-14,41,61,14)
    roundel(-33,-13,58,77,8)
    roundel(-5,-17,0,44,9)
    flag(v,-33,-13,78,12,14,0x2f6051)
    for x,y in [(-54,-2),(-40,12),(-26,16),(-8,-3)]:
        roundel(x,y,0,r.randint(34,41),7)
    # Arcing curtain wall with battered masonry and an open culvert.
    for x in range(-2,67):
        y=round(21-(x-24)**2*.013)
        for z in range(23):
            k=round(y+4*(1-z/22)**2)
            c=r.choice([0x7a8794,0x7a8794,0x7f8b9f,0x8393a5]) if z%4 else 0x657489
            v.box(x,y-7,z,x,k,z,c)
        v.box(x,y-8,21,x,y+1,22,light)
        v.box(x,y-8,23,x,y+1,23,stone)
        v.box(x,y-1,24,x,y+1,25,light)
        if x%5<3:v.box(x,y-1,25,x,y+1,27,stone)
        if (x+4)%13==0:
            v.box(x-2,y,0,x+2,y+5,15,rock)
            v.line((x,y+3,14),(x,y,21),2.2,stone)
    arch(v,32,25,0,5,3,2,stone,light,9,dark)
    for j in range(-3,4,2):
        v.line((32+j,27,1),(32+j,27,7),.69,iron)
    for y in range(27,43):
        x=round(32-4*sin(y*.35))
        v.box(x-5,y,0,x+5,y,0,0x618ca4)
        for a in [-5,5]:v.ell(x+a,y,0,r.uniform(.7,2),2,r.uniform(.6,2.1),rock)
    # Ramp arches read clearly in the three-quarter view.
    v.box(-25,-2,0,-3,13,35,stone)
    v.box(-22,9,0,-6,20,31,stone)
    arch(v,-14,20,16,6,6,3,stone,light,6,0x432d28)
    for i in range(-4,5,2):
        v.line((-14+i,22,16),(-14+i,22,25),.71,0x644336)
    for j in range(24):
        x=round(-14-1.05*j);y=20+j;h=round(16-j*.69)
        v.box(x-6,y,0,x+6,y,h,rock)
        v.box(x-6,y,h,x+6,y,h+1,light)
        for s in [-1,1]:
            v.box(x+s*6,y,h+1,x+s*6,y,h+3,stone)
            v.dot(x+s*6,y,h+4,light)
    for x,y,z in [(-23,17,18),(-5,17,18),(13,22,26),(46,17,26),(-26,14,40)]:
        v.cyl(x,y,z,z+4,1,iron,2.4)
        v.ell(x,y,z+5,2.2,2,2.4,0xff6a25)
        v.line((x,y,z+4),(x+1,y,z+9),1.62,honey,.5)

def orthanc(v):
    r=v.rng
    slate=0x242c41;black=0x151a2b;edge=0x444e67
    for j in range(105):
        a=tau*j/105
        x,y=67*sin(a),-5+44*cos(a)
        if abs(x)<17 and y>15:continue
        h=6-3*cos(a)+r.uniform(-1,1)
        v.cyl(x,y,0,h,4,0x596458,2.88,7)
        v.cyl(x,y,h-1,h+1,3.2,0x8c9c52,2.4)
        if j%3==0:
            v.tree(x,y,h,r.randint(15,29),r.choice([0x59744a,0x3d685b,0x487350,0x638140]),True)
    # Winding pale paths, sheltered orchards and flowering terraces.
    for x in range(-56,57):
        for s in [-1,1]:
            y=-6+s*29*sqrt(1-(x/56)**2)
            v.ell(x,y,.3,3,3,.8,0xc7b48e)
    for s in [-1,1]:
        for j in range(8):
            x=s*r.randint(29,48);y=r.randint(-22,10)
            v.tree(x,y,0,r.randint(15,25),r.choice([0x67904a,0x4e8462,0x76934a,0xbd6a4d,0x426849]))
        for j in [0,1]:
            hedge(v,s*(14+j*16),28-j*5,s*(25+j*18),25-j*13,0,0x477544,4)
        for j in range(7):
            x=s*(9+j*6);y=24-(j*.45)**2
            v.cyl(x,y,0,6,2,0x5b863d,1.7)
            v.ell(x,y,6,1.9,2,2,0x679645)
    cy=-7
    # One solid cross-shaped core, with a channel along each seam between the four flutes.
    v.cyl(0,cy,0,6,30,slate,27,8)
    v.cyl(0,cy,7,11,26,black,24,8)
    v.cyl(0,cy,11,12,24,edge,n=8)
    v.cyl(0,cy,12,98,19,black,10,8)
    for i in range(4):
        a=pi*.245+pi*.5*i
        u,t=cos(a),sin(a)
        for z in range(8,131):
            q=(z-8)/90
            w=7+5*max(0,1-q)**2
            k=w+.5+max(0,z-95)*.29
            if z>95:w*=1-((z-95)/36)**1.55
            x=k*u;y=cy+k*t
            v.cyl(x,y,z,z,w,slate,n=7)
            for j in [-1,0,1]:
                b=a+j*.77
                dx,dy=cos(b),sin(b)
                v.cyl(x+dx*w,y+dy*w,z,z,max(.5,w*.19),edge if j==0 else 0x384055,n=5)
                if j!=0 and z<98:
                    x1=x+dx*w*1.01;y1=y+dy*w*1.01
                    v.dot(x1,y1,z,black if z%21>6 else 0x58607a)
                    if z in [37,38,39,79,80,81]:
                        v.dot(x1+dx,y1+dy,z,honey)
        # Rising diagonal banding on each recessed face.
        for z in [22,63,89]:
            k=9+9*((98-z)/90)**2
            x=k*u;y=cy+k*t
            for j in [-1,1]:
                v.line((x-t*j*5,y+u*j*5,z),(x+4*u,y+4*t,z+7),1.1,0x3f4862)
    for j in range(13):
        v.box(-8,14+j*1.44,0,8,16+j*1.44,12-j,slate)
        v.box(-8,15+j*1.44,12-j,8,16+j*1.44,12-j,edge)
    arch(v,0,12,12,4,8,2,slate,edge,9,0x090e19)
    for s in [-1,1]:
        v.cyl(8*s,13,11,28,2,slate,.4,6)
        lantern(v,9*s,21,7)

def watch(v):
    r=v.rng
    basalt=0x393449;black=0x221e31;edge=0x4b475d;light=0x716177
    cy=-8
    # Slabs of volcanic rock cradle the retaining walls, break away at the front.
    for j in range(62):
        a=tau*j/62
        x,y=round(60*sin(a)),cy+round(31*cos(a))
        h=round(23-11*cos(a)+r.randint(-8,8))
        cliff(v,x,y,0,r.randint(5,11),r.randint(6,10),h,0x352e40,0x4a4052,0x635261,-5*sin(a),6)
    for s in [-1,1]:
        for j in range(10):
            x=s*(18+j*5)
            y=r.randint(25,35)
            v.ell(x,y,1,r.randint(4,7),5,r.randint(3,8),r.choice([basalt,0x4a3f50,0x52454b]))
        pts=[(x*s,y,1) for x,y in [(61,16),(45,22),(42,29),(30,32),(20,39)]]
        path(v,pts,1.8,0x952d31)
        path(v,[(x,y,z+1) for x,y,z in pts],.71,0xff6a25)
    # Stair-stepped concentric rings gathered by fin-like flying buttresses.
    for j,(radius,base,top,count) in enumerate([(42,0,21,24),(35,17,35,18),(26,33,48,14),
                                                (18,48,67,10),(13,67,91,8)]):
        v.cyl(0,cy,base,top,radius,black,radius*.89,16)
        for h,w,c in [(top-7,.96,basalt),(top-4,.98,edge),(top-2,1,black),(top,1.01,edge)]:
            v.cyl(0,cy,h,h+1,radius*w,c,n=16)
        v.cyl(0,cy,top+1,top+1,radius*.81,black,n=16)
        for i in range(count):
            a=tau*(i+.5)/count
            u,t=sin(a),cos(a)
            X,Y=radius*u,cy+radius*t
            w=2.4+radius*.035
            h=top+r.randint(3,7)
            v.cyl(X,Y,base,h,w,basalt,1.5,6)
            v.cyl(X,Y,h-4,h+7,2.4,edge,.2,6)
            k=radius*(1.2 if j else 1.04)
            v.line((k*u,cy+k*t,base),(X,Y,h-3),w,edge,1.28)
            v.line((k*u,cy+k*t,base+1),(X,Y,h-6),1.6,black,.8)
            if i%3==1:
                v.line((X+u*2,Y+t*2,top-7),(X+u*2,Y+t*2,top-4),.6,0xff6a25)
            if i%2 and j<4:
                v.line((X,Y,top-1),(X*.59,cy+radius*.59*t,top+13),2.6,basalt,1.1)
        if j>=2:
            for i in range(16):
                a=i*tau/16
                X,Y=.93*radius*sin(a),cy+.93*radius*cos(a)
                v.line((X,Y,base),(X,Y,top-1),.86,edge)
    v.box(-8,34,0,8,44,17,None)
    arch(v,0,37,0,6,10,3,black,edge,11,0x100f1b)
    for s in [-1,1]:
        x=s*10
        v.cyl(x,34,0,23,4.5,black,3,7)
        v.cyl(x,34,22,37,4,edge,.2,7)
        v.line((x,38,14),(x,38,19),.81,0xff6a25)
    # Canted obsidian fins rise around a spindle of molten glass.
    cy=-12
    v.cyl(0,cy,90,98,14,black,17,10)
    v.cyl(0,cy,97,99,17,0x65313c,15,10)
    for s in [-1,1]:
        for z in range(90,135):
            q=(z-90)/45
            x=s*(9+13*sin(q*pi*.86))
            w=7.5*(1-q)**.62
            v.cyl(x,cy,z,z,w,basalt,n=6)
            v.cyl(x+s*w*.65,cy,z,z,w*.61,black,n=5)
            if z>98:
                v.cyl(x-s*w*.7,cy,z,z,w*.52,0xa14333,n=6)
                v.cyl(x-s*w*.91,cy,z,z,w*.21,0xe25b29,n=5)
            v.dot(x+s*w*.38,cy+w*.94,z,edge)
    # Vary the combustion pattern around the volume so the sides and back have relief too.
    for x in range(-17,18):
        for y in range(-8,9):
            h=1-(x/17)**2-(y/8)**2
            if h<=0:continue
            h=10*h**.72
            z0=115+.08*x
            for z in range(round(z0-h),round(z0+h)+1):
                p=z-z0
                d=abs(x)/17+(p/13)**2+abs(y)/42+r.uniform(-.1,.1)
                c=0xd53422 if d>.96 else 0xff6a25 if d>.72 else honey if d>.54 else cream
                if abs(x)<2.65*(1-(p/9.6)**2):
                    c=0x210f18
                v.dot(x,cy+y,z,c)
            if r.random()<.16:
                v.line((x,cy+y,z0+h-1),(x+1,cy+y,z0+h+r.randint(0,4)),.78,0xff6a25)
