"""A hill dwelling, carved out of a meadow layer by layer."""
import numpy as np, math as m
from bake import tint
def build(v,i):
    r=v.rng;R=r.uniform;choose=r.choice
    # Long turf roof with banks curving around the patio.
    z,y,x=np.ogrid[:144,-55:56,-78:79]
    h=np.sqrt(np.maximum(0,1-((x+3)/74)**2-((y+10)/48)**2))*41
    h+=1.1*np.sin(x*.161+y*.123)+.75*np.sin(x*.25-y*.29)
    h=np.maximum(h,16*np.maximum(0,1-((np.abs(x)-55)/18)**2-((y-20)/22)**2))
    turf=(h>=z)&(h>.3)
    lawn=turf&(h-z<3)
    v.a[turf]=0x734d36
    v.a[lawn]=0x87a439
    for a,c in [(.2,0x799436),(.5,0x6a8d34),(.83,0x678335)]:
        v.a[lawn&(np.cos(x*.17-y*.13)*np.sin(x*.055+y*.17)>a)]=c
    for _ in range(2800):
        a,b=r.randint(-75,75),r.randint(-52,39)
        k=h[0,b+55,a+78]
        if k<3:continue
        col=choose([0xa4bd44,0x7d9e38,0x77912b,0xb0ba50,0x89ae42])
        v.line((a,b,k-.7),(a+1,b,k+R(0,1.6)),.5,col)
        if r.random()<.06:v.dot(a,b,k+1.7,choose([0xffca4a,0xffdfa8,0xff9e48]))
    v.box(-51,11,0,46,55,28,None)
    for a in range(-50,47):
        t=11+max(0,abs(a)-28)*.18
        for k in range(0,25):
            v.dot(a,t,k,choose([0xf3d797,0xddb878,0xe7c487]))
    for a in [-47,-26,4,26,42]:
        v.box(a,11,0,a+1,15,24,0x6e3c24)
        v.box(a-1,12,1,a+2,16,3,0x7e6252)
        v.line((a,15,18),(a+4,15,23),1.1,0x713923)
    for k in range(3):
        v.box(-48,11,22+k,43,16,22+k,[0x482a22,0x67341f,0x804122][k])
    for a in range(-47,46,2):
        t=23+.9*m.cos(a*.07)
        v.line((a,8,t+4),(a,19,t),1.35,choose([0x9b4026,0xaf5027,0xb85e32,0x7e3622]))
        v.ell(a,14,28+R(-.8,.8),3.3,6,2.45,choose([0x73932d,0x96ac39,0x62822d]))
        if r.random()<.48:
            for k in range(3):v.line((a+k,18,26),(a+k,19,R(16,23)),.7,choose([0x587126,0x82912d,0x9eb241]))
    for a in range(-48,45,5):
        for k in range(2):v.box(a+2*k,12,k*2,a+3+2*k,16,k*2+1,choose([0x99745a,0xb3886d,0x987660]))
    def circle(cx,cy,cz,rad,c,w=1):
        for a in range(-rad,rad+1):
            n=int((rad**2-a**2)**.5)
            v.box(cx+a,cy,cz-n,cx+a,cy+w-1,cz+n,c)
    beam=0x5e321e
    def arch(cx,cz,R,door=False):
        for k in range(22):
            a=m.tau*k/22
            v.line((cx+m.cos(a)*(R+.5),14,cz+m.sin(a)*(R+.5)),(cx+m.cos(a)*(R+2),16,cz+m.sin(a)*(R+2)),1.46,choose([0x9a472c,0x9f5434,0x853a23,0xbb663f]))
        circle(cx,15,cz,R+1,0x472619,3)
        if door:return
        circle(cx,17,cz,R,0xb46a31)
        circle(cx,18,cz,R-1,0xffcc57)
        circle(cx,19,cz,R-2,0xffec98)
        v.line((cx,20,cz-R),(cx,20,cz+R),.8,beam)
        v.line((cx-R,20,cz),(cx+R,20,cz),.8,beam)
        for a in [-1,1]:
            for b in [-1,1]:v.line((cx+a*(R-2),20,cz),(cx,20,cz+b*(R-2)),.55,0x9a5525)
        v.box(cx-R-1,14,cz-R-1,cx+R+1,20,cz-R,0x663b25)
    for a,k,t in [(-36,13,6),(15,13,7),(34,12,5)]:arch(a,k,t)
    arch(-11,11,11,True)
    # A cutaway foyer behind an actual animated door (provided at runtime).
    v.box(-24,-8,0,2,11,22,None)
    for a in range(-23,2,3):
        v.box(a,-8,0,a+2,13,0,choose([0xa45426,0x985028,0xc07039]))
    v.box(-24,-9,1,2,-9,22,0xc07b36)
    for a in (-23,-17,-5,1):v.box(a,-8,0,a+1,-7,22,beam)
    v.box(-13,-8,2,-9,-5,8,0xb5682b)
    v.box(-12,-7,9,-10,-5,12,0xffcc57)
    for a in range(-10,11):
        n=int((10.36**2-a*a)**.5)
        v.box(-11+a,8,max(1,11-n),-11+a,20,11+n,None)
    for a in [-26,4]:
        v.box(a,15,17,a,20,17,beam)
        v.box(a-1,18,11,a+1,20,15,0xffec98)
        for b in (10,16):v.box(a-2,17,b,a+2,21,b,0x482721)
        for b in (-1,1):v.box(a+b,21,11,a+b,21,15,beam)
    # Brick chimney.
    v.box(-40,-9,24,-33,-2,53,0x903f28)
    for z0 in range(33,54,2):
        for a in range(2):
            v.box(-40+a*4,-2,z0,-37+a*4,-2,z0+1,choose([0xa34c2c,0x98472e,0xc16a39]))
    v.box(-41,-10,52,-32,-1,54,0x6b3925)
    v.box(-39,-8,54,-34,-3,54,0x301e18)
    # The great oak. Multiple reclining limbs hold each lobe of the crown.
    bark=0x623922
    v.line((11,-8,38),(18,-10,61),6,bark,4)
    for k in range(9):
        a=k*.698
        v.line((13,-8,42),(11+m.cos(a)*17,-8+m.sin(a)*13,37),2.2,bark,.7)
    for k in range(12):
        a=k*2.4;r0=1 if k<8 else .58
        xx=17+m.cos(a)*r0*R(31,47);yy=-12+m.sin(a)*r0*R(19,27)
        zz=R(65,72)+14*(1-r0)
        joint=(17+(xx-17)*.56,-10+(yy+10)*.54,zz-9)
        v.line((16,-9,R(48,59)),joint,R(2,3.5),bark,1.9)
        v.line(joint,(xx,yy,zz),1.85,0x4d2c1d,.88)
        for j in range(10):
            a0=j*2.4
            ax=xx+R(2,12)*m.cos(a0);ay=yy+R(1,10)*m.sin(a0)
            az=zz+R(1,6)+.085*(22-ax)
            v.line(joint,(ax,ay,az),.94,0x53321e,.63)
            c0=choose([0x455e29,0x50702a,0x67892f,0x8c9c37,0x728731])
            v.ell(ax,ay,az,R(7,12),R(6,10),R(4,7),c0)
            for _ in range(11):
                dx=R(-9,9);dy=R(-7,7)
                v.ell(ax+dx,ay+dy,az+R(1,5),R(2,4),R(2,4),R(1.5,3),tint(c0,R(1.04,1.4)))
    # Flowers and dry stone borders.
    for n in range(2):
        for a in (range(-60,-21) if not n else range(3,52)):
            yy=31+3*m.sin(a*.17)
            v.ell(a,yy,1,1.6,2,1.5,choose([0xb0926f,0x99745a,0x837360]))
            for _ in range(5):
                b=R(20,yy-2);h0=R(2,6)
                v.ell(a,b,h0*.44,1.4,1.6,h0*.63,choose([0x426529,0x598630,0x729e36]))
                if r.random()<.69:v.ell(a,b,h0+.4,1,1,.94,choose([0xfbb531,0xffdb5d,0xffebb1,0xf96c4f,0xe65d5a,0xbc8bed]))
    for a in (-28,7):
        v.cyl(a,32,0,5,2,0xa65229,3.4)
        v.cyl(a,32,5,6,3.8,0xd17d43)
        for j in range(14):
            b=R(0,6.28)
            v.ell(a+3*m.cos(b),32+3*m.sin(b),7+R(-.7,2),1.2,1.4,1,choose([0xe05e5b,0xff8a93,0xc63940,0x688829]))
    for a in range(-64,62,8):
        if -23<a<6:continue
        y0=44+2*m.cos(a*.09)
        v.box(a-1,y0-1,0,a+1,y0+1,8,0x875737)
        for h0 in (2,6):
            if a!=-24 and a<56:v.line((a,y0,h0),(a+8,44+2*m.cos((a+8)*.09),h0),.94,0xae7942)
    for a in (21,33):
        v.box(a,35,0,a+1,39,3,beam)
        v.box(a,35,4,a+1,35,8,beam)
    v.box(19,35,4,36,39,4,0xcc8e47);v.box(19,35,7,36,35,8,0xb5723f)
    for k in range(9):
        xx=-11+4*m.sin(k*.36)
        for a in [-5,1]:v.box(xx+a,18+4*k,0,xx+a+5,20+4*k,0,choose([0xb8946b,0xd2b689,0xd9c39b]))
