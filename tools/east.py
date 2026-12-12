"""The East Road. Original volumetric scenery for eleven miniature landscapes."""
from math import sin, cos, sqrt, atan2, hypot, pi, tau, floor
import numpy as np

GOLD = 0xffcc57
HONEY = 0xffec98
ACORN = 0x6b3c30
BARK = 0x453140
IRON = 0x313347
BRASS = 0xe7a85a
SLATE = 0x4b5679
IVORY = 0xffe5b2
X, Y = np.meshgrid(np.arange(-78,79), np.arange(-55,56))

def _field(v,heights,colors,cap=None,split=1.0):
    """Laminated stone, fractured in three dimensions. Heights are exclusive."""
    h = np.rint(np.clip(heights,0,144)).astype(int)
    strata = .27*X-.18*Y + 1.34*np.sin(.19*X-.13*Y)+2.9*np.cos(.067*X+.134*Y)
    faults = np.sin(.63*X+.19*Y)+np.cos(.33*Y-.11*X)
    shades = np.array(colors, np.uint32)
    cap = np.asarray(cap) if cap is not None else None
    for z in range(int(h.max())):
        m = (h>z)
        a = v.a[z]
        # Narrow seams alternating with broad strata. A single surface noise
        # term keeps sediment continuous round the rear and through cutaways.
        t = (z*split+strata*1.13+faults*.51)
        level = np.floor((.35+.37*z/h.max()+.13*np.sin(t*.47)+.095*faults-.25*((t%11)<1))*len(shades))
        a[m] = shades[np.clip(level[m].astype(int),0,len(shades)-1)]
        if cap is not None:
            mm = h==z+1
            a[mm] = cap if cap.ndim==0 else cap[mm]

def _cliff(x,y,rx,ry,height,batter=1):
    r = np.sqrt(((X-x)/rx)**2+((Y-y)/ry)**2)
    phase = np.sin(2.4*X/rx+Y*.26)+.6*np.cos(X*.6-Y*.13)+.35*np.sin(X*.81+Y*.70)
    return height*np.clip((1-r+.055*phase)*batter,0,1)

def _path(v,pts,r=4,top=0xc6a077,base=0x746274,rail=False,depth=11):
    """Cut steps into the escarpment; the stones continue into the hillside."""
    B = v.box
    ds=np.full_like(X,r*r+.1,dtype=float)
    z=np.full_like(X,-1)
    col=np.zeros_like(X)
    colors=np.atleast_1d(top)
    for i,(a,b) in enumerate(zip(pts,pts[1:])):
        x0,y0,z0=a
        dx,dy,dz = (b[j]-a[j] for j in range(3))
        t=np.clip(((X-x0)*dx+(Y-y0)*dy)/(dx*dx+dy*dy),0,1)
        d=(X-x0-t*dx)**2+(Y-y0-t*dy)**2
        m=d<ds
        ds[m]=d[m]
        z[m]=np.rint(z0+dz*t[m])
        col[m]=colors[(np.rint(t[m]*hypot(dx,dy)).astype(int)//3+i)%len(colors)]
    for k in range(144):
        arr=v.a[k]
        arr[(z>=0)&(k>=z)]=0
        arr[(k<z)&(k>=z-depth)&(arr==0)]=base
        m=(z==k+1)
        arr[m]=col[m]
    if not rail:return
    for i,(a,b) in enumerate(zip(pts,pts[1:])):
        dx,dy,dz=[b[k]-a[k] for k in range(3)]
        n=max(1,round(hypot(dx,dy)/7))
        for j in range(n+1):
            x=a[0]+dx*j/n-r*dy/hypot(dx,dy)
            y=a[1]+dy*j/n+r*dx/hypot(dx,dy)
            z=a[2]+dz*j/n
            B(x,y,z-4,x+1,y+1,z+4,ACORN)
            if j:v.line(last,(x,y,z+4),.63,0xa26440)
            last=(x,y,z+4)

def _arch(v,x,y,z,r,h,d,c,trim,erase=False,pointed=False):
    """Voussoirs, piers and deep reveals of an arch facing south."""
    b=v.box
    for j in range(-r-2,r+3):
        edge=abs(j)/r
        val=(max(0,1-edge)**.72 if pointed else sqrt(max(0,1-edge*edge)))
        k=z+h+round(val*r)
        if abs(j)<r:
            if erase:b(x+j,y-d,z,x+j,y+1,k,None)
            b(x+j,y-d,k+1,x+j,y,k+3,c)
            b(x+j,y+1,k+1,x+j,y+1,k+2,trim if j%4 else c)
        else:
            b(x+j,y-d,z,x+j,y,z+h+3,c)
    for s in (-1,1):
        a=x+s*(r+1)
        b(a-2,y-d-1,z+h-1,a+2,y+1,z+h+1,trim)
        b(a-2,y-d-1,z,a+2,y+1,z+2,trim)
    b(x-1,y,z+h+r,x+1,y+2,z+h+r+4,trim)

def _lamp(v,x,y,z):
    b=v.box
    b(x-1,y-1,z-1,x+1,y+1,z+4,BARK)
    b(x-1,y-1,z,x+1,y+1,z+3,GOLD)
    b(x,y+1,z+1,x,y+1,z+2,HONEY)
    b(x,y,z+5,x,y,z+6,BRASS)

def _fire(v,x,y,z,r=4):
    rr=v.rng
    for j in range(10):
        a=tau*j/10
        v.ell(x+r*sin(a),y+r*cos(a),z+.5,1.6,1.4,1.45,rr.choice([0x74555b,0x99807b,0x665568]))
    for j in [-1,1]:
        v.line((x-3,y+j*2,z+1),(x+3,y-j*2,z+2),1.35,ACORN)
    for j in range(7):
        v.line((x+rr.randint(-2,2),y+rr.randint(-2,2),z+2),(x+rr.randint(-2,2),y,z+rr.uniform(4,10)),1.55,rr.choice([GOLD,HONEY,0xff681f,0xed4c20]),.42)

def _fern(v,x,y,z,c):
    for i in range(5):
        a=i*2.4
        v.line((x,y,z),(x+2.4*sin(a),y+2.4*cos(a),z+2.1+i*.43),.86,c,.48)

def _window(v,x,y,z,w=6,h=7,c=GOLD):
    B=v.box
    r=w//2
    B(x-r-1,y,z-1,x+r+1,y+1,z+h,BARK)
    B(x-r,y+1,z,x+r,y+1,z+h-1,c)
    B(x-r,y+2,z+h-3,x+r,y+2,z+h-3,ACORN)
    B(x,y+2,z,x,y+2,z+h-1,ACORN)
    B(x-r-2,y,z-2,x+r+2,y+3,z-1,0xb06e46)

def _barrel(v,x,y,z=0):
    v.cyl(x,y,z,z+3,3,0x854630,4,10)
    v.cyl(x,y,z+3,z+8,4,0x9b5836,3,10)
    for h in (1,6):
        v.cyl(x,y,z+h,z+h+1,3.95,0x4c3d49,None,10)
    v.cyl(x,y,z+8,z+8,2.35,0xcb8c53)

def _bree(v):
    B=v.box; L=v.line; R=v.rng
    # Wet cobbles give way to a cluster of little houses on the hillside.
    h=np.maximum.reduce([_cliff(x,-35,31,22,n,1.6) for x,n in ((-42,17),(-6,28),(40,20))])
    _field(v,h,[0x292336,0x553a43,0x615345,0x686545,0x718440],0x718c50)
    for x,y,z,w,d,q,c in [(-47,-31,9,25,22,23,0x61536b),(-4,-34,15,32,21,30,0x4a5270),(33,-33,11,23,20,22,0x734354),(56,-18,0,22,20,17,SLATE),(-58,-5,0,22,21,16,0x565978)]:
        v.house(x,y,z,w,d,q,0xd6ac79,c)
    # Common hall, side wings projecting into the court, open central hallway.
    B(-38,-20,0,37,17,34,0xe1b485)
    B(-39,-21,0,38,18,4,0x796171)
    B(-40,-22,16,40,20,17,ACORN)
    B(-38,-22,18,38,20,34,0xffda9f)
    B(-16,-1,0,16,22,14,None)
    B(-16,-1,0,16,-1,14,0x8f4d35)
    _fire(v,0,1,0)
    for x in (-12,12):
        B(x-2,1,0,x+2,8,3,ACORN)
        B(x-2,1,4,x+2,8,4,BRASS)
        _lamp(v,x,2,5)
    for side in (-1,1):
        for x in range(-38,40,9):
            B(x-1,-21 if side<0 else 17,17,x+1,-20 if side<0 else 21,34,ACORN)
        for x in (-38,38):
            for y in (-19,-8,4,16):
                B(x-1,y,0,x+1,y+1,34,ACORN)
            B(x-1,-19,13,x+1,17,14,ACORN)
            B(x-1,-19,31,x+1,17,32,ACORN)
        x=side*22
        B(x-15,-19,34,x+15,20,36,BARK)
        for j in range(24):
            r=round(17-j*.702)
            B(x-r,-18,36+j,x+r,20,36+j,0xf5c794)
            B(x,20,36+j,x+1,21,36+j,ACORN)
            for dx in (-r,r):
                color=[0x42516b,0x556781,0x6d8099][j%3]
                B(x+dx-2,-23,35+j,x+dx+2,23,36+j,color)
                B(x+dx-2,23,35+j,x+dx+2,24,36+j,ACORN)
                for y in range(-22+j%2,21,7):
                    B(x+dx,y,36+j,x+dx,y,37+j,0x45546c)
        B(x-2,-24,60,x+2,25,61,0x8792a2)
        for dx in (-12,12):L((x+dx,21,37),(x,21,50),1.02,ACORN)
        B(x-10,21,44,x+10,21,45,ACORN)
        _window(v,x,22,39,5,6,HONEY)
        for dx in (-7,6): _window(v,x+dx,21,21,6,9,R.choice([GOLD,HONEY,0xff922e]))
        _window(v,x+side*6,18,6,10,8,HONEY)
    for j in range(13):
        B(-8+j//2,-21,34+j,8-j//2,20,34+j,[0x4a5976,0x687493,0x47526b][j%3])
    _window(v,0,21,21,8,9,HONEY)
    # Porch and square chimney stacks.
    for j in range(4):B(-38,19+2*j,18-j,38,21+2*j,18-j,[0x824c38,0xb36134][j%2])
    for x in (-35,-16,16,35):
        B(x-1,24,0,x+1,26,14,ACORN)
        for a in (-1,1):L((x,25,10),(x+5*a,25,15),1,BARK)
        if abs(x)==16:_lamp(v,x,28,7)
    for x,y,z in [(-30,-5,70),(11,-10,58)]:
        B(x-3,y-3,34,x+3,y+3,z,0x78616a)
        for j in range(42,z,3):
            B(x-3,y+3,j,x+3,y+3,j,0xa26c55)
            B(x-2+(j%5),y+3,j+1,x-2+(j%5),y+3,j+2,0x4a3642)
        B(x-4,y-4,z,x+4,y+4,z+2,0x584250)
        B(x-2,y-2,z+2,x+2,y+2,z+2,0x231d32)
    # Carved gilded pony on a dark green inn sign.
    B(-32,25,19,-32,34,20,ACORN);B(-39,33,18,-25,34,19,BARK)
    B(-38,33,6,-26,34,16,BRASS);B(-37,34,7,-27,34,15,0x28494a)
    for j,row in enumerate(['        ## ','       ### ','      #### ',' ########  ','# ##### #  ','  # ##   # ',' ##  #     ']):
        for k,a in enumerate(row):
            if a=='#':v.dot(-37+k,35,14-j,HONEY)
    for x,y in [(-50,20),(-58,24),(-46,29),(53,11),(54,17)]:_barrel(v,x,y)
    # Waggon with spoked wheels and cream cloth.
    B(32,28,4,52,37,6,ACORN)
    for y in (27,38):
        for x in (36,48):
            for a in range(28):
                q=a*tau/28
                v.dot(x+4*cos(q),y,4+4*sin(q),BARK)
            for a in range(6):L((x,y,4),(x+4*cos(a*pi/3),y,4+4*sin(a*pi/3)),.55,0xad6635)
            v.dot(x,y,4,BRASS)
    for j in range(11):
        y=28+j
        for k in range(32,53):
            z=round(9+sqrt(max(0,30-(j-5)**2)))
            B(k,y,6,k,y,9,0xa86138)
            v.dot(k,y,z,0xe5bf88 if k%7 else 0x886050)
    for j in range(2):
        for x in range(53,65):v.dot(x,29+j*7,5,ACORN)
    for x,y in [(-66,7),(-57,33),(65,21)]:
        v.tree(x,y,0,R.randint(18,26),R.choice([0x58744d,0x37615c,0x485560]))

def _weather(v):
    B=v.box;R=v.rng
    r=np.hypot(X,(Y+8)*1.22)
    jag=np.sin(X*.4+Y*.48)+1.5*np.cos(Y*.49-X*.13)+2*np.sin(np.arctan2(Y+8,X)*13)
    h=np.clip((66-r+jag)*.89,0,36)
    h=np.where(r<27,36,h)
    ledge=25-(X+32)*.08-Y
    cut=11+(X+32)*.26+np.minimum(ledge,0)*.65+np.clip(ledge-4,0,50)*2.7
    h=np.minimum(h,np.maximum(0,cut+jag+np.maximum(abs(X+7)-26,0)*2.6))
    _field(v,h,[0x373147,0x514e6b,0x636381,0x817984,0x959098],
           np.where(np.sin(X*.21)+np.cos(Y*.37)>.16,0x95894e,0x727046))
    # The ring is laid out stone by stone with two breaks in the perimeter.
    for i in range(33):
        a=i*tau/33
        if cos(a)>.63 or (sin(a)>.84 and -.3<cos(a)<.21):continue
        x,y=round(25*sin(a)),round(21*cos(a)-7)
        for j in range(R.randint(1,4)):
            c=R.choice([0x636078,0x837d87,0x9d94a1,0x716981])
            B(x-3,y-3,36+3*j,x+3,y+3,38+3*j,c)
    for x,y,h1,r in [(-11,-24,18,10),(11,-24,18,10),(23,-15,11,5),(-24,-6,7,6)]:
        c=0x7d7c94;t=0xb8b1b0
        _arch(v,x,y,36,r,h1,4,c,t)
        for j in range(1,5):
            if x>0 and j==2:continue
            a=x-r-1
            B(a-1,y,36+j*4,a+1,y+1,37+j*4,0x969099)
    B(13,-31,55,29,-15,76,None)
    B(-32,-17,46,-23,0,54,None)
    for x,y,z0 in [(-18,6,46),(23,-2,45),(-26,-13,55),(17,-24,65)]:
        v.cyl(x,y,35,z0,3.4,0x938d94,2.8,8)
        v.cyl(x,y,35,38,5,0x68667e,4,8)
    v.line((4,-14,39),(18,-10,40),3.1,0x908c9a)
    v.line((-25,-13,43),(-31,-10,57),1.88,0x4e3540,1.1)
    for j in range(7):
        x,y,z=-31,-10,56
        for k in range(3):
            b=(x+R.randint(-9,1),y+R.randint(-4,3),z+R.randint(-2,8))
            v.line((x,y,z),b,1.42-k*.32,0x443444,.8-k*.15)
            x,y,z=b
    _path(v,[(-32,42,0),(-32,25,11),(18,21,24),(18,8,33),(0,4,36),(-14,-4,36)],4,(0x988487,0xb6a194,0x907c88),0x57556a)
    _fire(v,-8,-11,36)
    for j in range(90):
        x=R.randrange(-61,61); y=R.randrange(-40,40)
        z=h[y+55,x+78]
        if 1<z<30 and abs(x)>35:
            if j%4:v.ell(x,y,z,2,2,1.7,R.choice([0x5b566a,0x7a7481,0x807576]))
            else:_fern(v,x,y,z-1,0xb89250)

def _rivendell(v):
    B=v.box;L=v.line;C=v.cyl;R=v.rng
    stone=0xf6cd95; trim=0xffdea8; cedar=0x764339; moss=0xa9a050
    h=np.maximum.reduce([
        _cliff(-46,-3,35,35,35,4),_cliff(46,-1,30,35,29,4.6),
        _cliff(-58,-40,24,24,81,1.52),_cliff(-34,-35,19,26,71,1.73),
        _cliff(59,-39,23,27,71,1.55),_cliff(34,-34,18,23,63,1.24),
        _cliff(1,-46,37,23,55,2.96),_cliff(2,-32,24,22,24,6.15)])
    h=np.where((abs(X)<18)&(Y>-9),0,h)
    h=np.where((X>22)&(X<56)&(Y>=6)&(Y<17),29,h)
    h=np.where((X<=-20)&(X>-55)&(Y>=1)&(Y<17),35,h)
    _field(v,h,[0x44506a,0x5d606f,0x786774,0x9c8580,0xbf9e88],
           np.where(np.cos(.18*X+Y*.13)>.13,0x80884a,moss))
    # A pool at the head of each tier; narrow individual curtains wrap the rock.
    for x,y,w,z,drop in [(-6,-33,9,55,24),(11,-33,5,55,24),(-10,-12,5,24,0),(2,-12,9,24,0),(14,-12,3,24,0)]:
        for j in range(w):
            a=x+j-w//2
            yf=y+round(1.4*cos(.65*j))
            q=R.choice([0x83dfdc,0x58bcd4,0x76d4d7,0xb3ece4,0xa2e0d8])
            B(a,y-20,z-3,a,yf,z-1,q)
            B(a,y-19,z,a,yf+2,66,None)
            B(a,yf-1,drop,a,yf+3,z-1,None)
            for k in range(z-drop):
                f=round(1.55*(k/(z-drop))**.64)
                co=q if k%13>1 else 0xcceede
                B(a,yf-2+f,z-1-k,a,yf+f,z-1-k,co)
            v.ell(a,yf+2,drop+1,2,2.7,R.uniform(1,3),R.choice([0x98dbe0,0xe1faef,0x9ecfd0]))
            for k in range(3):v.dot(a+R.randint(-1,1),yf+R.randint(2,5),drop+R.randint(2,6),0xeefbfb)
    for x,y,z in [(-22,-13,27),(20,-25,27),(-14,-47,55),(19,-39,55)]:
        v.tree(x,y,z,16,0x547546,True)
    def hall(x,y,z,n,roof,loft=False):
        span=14*n
        B(x-span//2-2,y-10,z-5,x+span//2+2,y+10,z-1,0xc08b62)
        B(x-span//2-2,y-10,z-1,x+span//2+2,y+11,z-1,trim)
        B(x-span//2,y-9,z,x+span//2,y+2,z+16,stone)
        for j in range(n):
            xx=x-span//2+7+j*14
            for side in (1,-1):
                _window(v,xx,y-12 if side<0 else y+2,z+3,6,8,GOLD if j%2 else HONEY)
            _arch(v,xx,y+9,z,6,8,2,cedar,stone,False,True)
            L((xx-6,y+10,z+13),(xx,y+10,z+17),.75,0xcd8f62)
            L((xx+6,y+10,z+13),(xx,y+10,z+17),.75,0xcd8f62)
        B(x-span//2-1,y-9,z+16,x+span//2+1,y+10,z+18,cedar)
        B(x-span//2-2,y-10,z+18,x+span//2+2,y+11,z+19,trim)
        if loft:
            B(x-11,y-4,z+19,x+11,y+4,z+23,stone)
        # Double curvature of the eaves, with an upturned ridge and copper ends.
        length=span//2+4
        for dx in range(-length,length+1):
            lift=round(4*(abs(dx)/length)**5)
            for dy in range(-13,14):
                k=z+19+round(12*(1-abs(dy)/13)**1.7)+lift
                B(x+dx,y+dy,k-2,x+dx,y+dy,k,roof[abs(dy)%len(roof)])
                if abs(dx)==length or abs(dy)==13:
                    B(x+dx,y+dy,k-2,x+dx,y+dy,k,0xb06946)
                    v.dot(x+dx,y+dy,k+1,trim)
            B(x+dx,y-1,z+30+lift,x+dx,y+1,z+32+lift,0xb26d50)
        for s in (-1,1):
            L((x+s*(length-4),y,z+34),(x+s*(length+2),y,z+42),1.56,BRASS,.4)
    hall(-43,-8,35,3,[0x72608c,0x574e72,0x947299,0x73648b],True)
    hall(43,-7,29,2,[0x586685,0x485477,0x7381a1])
    for x,y,z,r in [(-38,-25,77,8),(51,-21,56,6)]:
        C(x,y,33,z,r,stone,r-1,8)
        C(x,y,z-16,z-15,r+2,cedar,None,8)
        for k in range(8):
            a=tau*(k+.5)/8
            xx=x+(r-1.25)*cos(a);yy=y+(r-1.25)*sin(a)
            C(xx,yy,z-13,z-4,1.5,ACORN)
            C(xx,yy,z-12,z-6,1.12,GOLD)
        C(x,y,z-2,z,r+1,trim,r+3,8)
        C(x,y,z,z+3,r+4,0x775172,r,8)
        C(x,y,z+3,z+21,r,0x675577,1,8)
        L((x,y,z+18),(x,y,z+28),1.35,BRASS,.6)
    for x,y,k,co in [(-63,-40,26,0xc74a32),(-30,-41,27,0xf19428),(28,-35,31,0xe76d27),
                     (-66,6,33,0xea782d),(63,1,38,0xe49b27),(-58,17,21,0xa53225),(59,17,16,0xc9431d),
                     (66,-29,18,0x747e36),(-27,-20,19,0x8e8d37),(37,-24,21,0x9d4228),(-13,-28,13,0xea802d)]:
        v.tree(x,y,int(h[y+55,x+78])-2,k,co)
    _path(v,[(49,43,0),(49,12,29),(21,12,29)],4,(0xddad79,0xeac691,0xd19c70),0x856975,False,24)
    for dx in range(-25,26):
        k=35-round(6*max(dx,0)/21) if dx<21 else 29
        low=round(27*sqrt(max(0,1-(dx/22)**2)))
        B(dx,8,low,dx,16,k-2,0xc38961)
        B(dx,8,k-2,dx,16,k-1,stone)
        for y in (7,17):
            B(dx,y,low,dx,y,low+2,trim if dx%4 else 0xddac6f)
            B(dx,y,k-2,dx,y,k-1,0xe5b770)
            v.dot(dx,y,k+3,trim)
            if dx%3==0:B(dx,y,k,dx,y,k+2,cedar)
    for dx in (-23,23):
        for y in (7,17):
            k=35 if dx<0 else 29
            C(dx,y,0,k+4,1.8,stone,1.4,6)
            _lamp(v,dx,y,k+4)
    # A ring of seats and a low table open towards the bridge.
    C(-43,12,28,34,13,0xd6a275,14,16)
    C(-43,12,34,34,13,0xe3bf8f)
    for j in range(2,11):
        a=tau*j/12
        x,y=-43+8*cos(a),12+8*sin(a)
        C(x,y,35,37,1.84,cedar,None,6)
        C(x,y,37,37,1.9,0xc67536)
        L((x+2*cos(a),y+2*sin(a),35),(x+2.7*cos(a),y+2.7*sin(a),40),1,ACORN,.73)
        if j%2:
            xx=-43+13*cos(a);yy=12+13*sin(a)
            C(xx,yy,33,39,1.2,BRASS)
    for j in range(1,10):
        a,b=pi*j/10,pi*(j+1)/10
        L((-43+13*cos(a),12+13*sin(a),39),(-43+13*cos(b),12+13*sin(b),39),.64,stone)
    C(-44,7,35,36,1.5,cedar)
    C(-44,7,37,37,3,0xb57148)

def _caradhras(v):
    R=v.rng;L=v.line
    # Ice builds on leeward slopes and breaks along the windward scarps.
    h=np.zeros_like(X,dtype=float)
    for x,y,rx,ry,w in [(-44,-18,35,50,86),(-11,-27,57,64,136),(12,-31,40,57,105),
                         (38,-15,35,43,83),(50,-6,26,44,56),(-41,5,33,33,39),
                         (-7,-4,56,51,66),(33,6,34,30,48)]:
        a=np.arctan2(Y-y,X-x)
        r=np.hypot((X-x)/rx,(Y-y)/ry)
        jag=.038*np.sin(17*a)+.05*np.cos(8*a+1.26)+.015*np.sin(.8*X+.42*Y)
        h=np.maximum(h,w*np.clip(1-r*(1+jag*1.75),0,1)**.87)
    h+=np.where(h>3,1.7*np.cos(.41*Y-.55*X)+1.2*np.sin(.83*X+.24*Y),0)
    for left,right,y0,m,z0,b in [(-37,37,23,-5/74,13,23/74),(-12,37,0,2/49,57,-12/49)]:
        ledge=y0+m*(X-left)-Y
        cut=z0+b*(X-left)+np.minimum(ledge,0)*1.2+np.clip(ledge-4,0,50)*3.26
        cut+=np.maximum(np.maximum(left-X,X-right),0)*3.3
        cut+=2.3*np.sin(X*.54-Y*.31)+1.7*np.sin(Y*.45)
        if left==-12:cut=np.where(Y>13,200,cut+np.maximum(Y-7,0)*2)
        h=np.minimum(h,np.maximum(0,cut))
    h=np.rint(h)
    _field(v,h,[0x2a2942,0x472635,0x693044,0x85404a,0xb46253],split=.69)
    gy,gx=np.gradient(h)
    slope=np.hypot(gx,gy)
    t=h/39-slope*.62+.27*np.sin(.44*X+.08*Y)+np.cos(.17*X-.23*Y)*.47
    snow=(t>-.12)|(h>97+.32*slope)
    rgb=np.where(gx>.05,0xf7f6ff,np.where(gx<-.65,0x94b8df,0xc0d6f0))
    for j in range(8):
        m=(h>j)&snow&((j<t+1.3)|(h>94+j*2))
        yy,xx=np.nonzero(m)
        v.a[h[m].astype(int)-1-j,yy,xx]=rgb[m] if j==0 else (0xb8cbe6 if j<=2 else 0x8b9fc1)
    for x,y,w in [(-62,9,12),(-58,11,21),(-67,-12,16),(57,19,13),(61,15,20),(39,24,11),(-50,25,13)]:
        z=h[y+55,x+78]
        v.tree(x,y,max(0,z-1),w,0x355260,True)
        v.cyl(x,y,z+w*.74,z+w,round(w*.092),0xd5eff6,0,6)
    _path(v,[(-58,41,0),(-37,23,13),(37,18,36),(37,2,45),(-12,0,57)],4,
          (0xe5d7ce,0xffebdc,0xcdbfc9,0xead7ca),0x8c5257,False,34)
    for x,y,z in [(-36,32,11),(-16,27,20),(20,24,31),(44,11,40),(-12,6,57)]:
        L((x,y,z-7),(x,y,z+10),.86,0x512d37)
        for j in range(10):
            xx=x+j if x>40 else x-j
            v.box(xx,y+cos(.57*j),z+6+j//4,xx,y+cos(.57*j),z+10,0xdd4430 if j%4 else 0xb12622)
        v.ell(x,y,z-.5,2,2.2,1.5,0xafa5b5)
    # Short wind shelter on the return leg.
    for x,y,z in [(-20,1,53),(-17,-4,55),(-6,-6,58),(2,-7,56)]:
        v.cyl(x,y,z-13,z+12,5,0x65394c,2,7)
        v.cyl(x,y,z+9,z+15,3.5,0xf5f4ff,1.6,7)
    _fire(v,-12,-5,58,2.6)

def _doors(v):
    B=v.box;L=v.line;R=v.rng
    dark=0x23283d; trim=0x78849c;st=0x485775;silver=0xb4e2ff;moon=0xa8efff
    h=np.maximum.reduce([_cliff(x,y,a,b,z,s) for x,y,a,b,z,s in [
        (-54,-7,23,27,73,2.2),(-32,-26,28,36,86,2),(-5,-23,41,35,96,2),
        (16,-31,25,32,115,1.84),(39,-15,36,35,78,1.4),(55,-14,25,40,93,1.7)]])
    h=np.where((abs(X)<32)&(Y>5),0,h)
    _field(v,h,[0x191e35,0x242843,0x303b57,0x484f6a,0x545e78],split=.59)
    # Matching portal reveals surround a dark, hollow vestibule.
    B(-24,-18,0,24,5,57,0x333c56)
    B(-13,-20,6,13,9,34,None)
    _arch(v,0,7,6,14,28,26,st,trim,True)
    for j in range(3):
        _arch(v,0,8-j,6,14+j*3,28,2,[st,dark,st][j],[moon,st,silver][j])
    # Inlaid archivolt, interrupted by tiny squared-off runes.
    for j in range(29):
        a=pi*j/28
        x=round(18*cos(a));z=round(34+18*sin(a))
        v.dot(x,9,z,moon if j%3 else trim)
        if j%2:L((x,9,z),(x+cos(a),9,z+sin(a)),.5,silver)
    for s in (-1,1):
        B(s*22,6,7,s*22,8,37,trim)
        for z in range(8,34,4):
            v.dot(s*18,9,z,moon)
            v.dot(s*19,9,z+1,silver)
        for j in range(3):
            x=s*(22+j*4)
            height=43-j*6
            B(x-2,1,0,x+2,7,height,st if j%2 else 0x34435d)
            B(x-2,5,height,x+2,8,height+1,trim)
            if j!=1:B(x,8,8,x,8,height-3,0x6787a3)
    for j in range(8):
        x=sin(tau*j/8);z=cos(tau*j/8)
        L((0,9,59),(x*(4 if j%2 else 6),9,59+z*(4 if j%2 else 6)),1.18,moon,.55)
    v.ell(0,9,59,2,1,2,HONEY)
    for j in range(8):
        r=12+j//2
        B(-r,10+j,0,r,10+j,6-j,trim if j%2 else 0x606c89)
    B(-13,-18,0,13,10,5,st)
    # Holly trees, broad weathered roots, broken branchlets and pale leaf sprays.
    for s in (-1,1):
        x=39*s;y=12
        for j in range(10):
            a=j*2.4
            L((x,y,11),(x+10*sin(a),y+7*cos(a),2),3.2,0x9c93a3,1.95)
            L((x+10*sin(a),y+7*cos(a),2),(x+17*sin(a),y+12*cos(a),0),1.8,0xc3b6a7,.62)
        L((x,y,0),(x-4*s,y+2,28),5,0xaa9e9d,3.1)
        L((x-4*s,y+2,28),(x+2*s,y+3,45),3.4,0xd7c7b7,1.7)
        for j in range(13):
            a=j*2.4
            p=(x-4*s,y+2,21+j*1.32)
            q=(x+14*sin(a),y+7*cos(a),35+j*1.41)
            L(p,q,2.04,0xcdbcae,.92)
            for k in range(5):
                b=a+k*1.81
                u=q[0]+R.uniform(5,13)*sin(b);w=q[1]+7*cos(b);z=q[2]+R.uniform(5,13)
                L(q,(u,w,z),1.28,0xe6d8bf,.6)
                if k<3:
                    v.ell(u,w,z,R.uniform(2.5,5.6),3.6,R.uniform(1,3.8),
                          R.choice([0x668695,0x567886,0x95aea3,0x9db8ae,0x95c0b5]))
    for j in range(54):
        x=R.choice([-1,1])*R.randint(35,67)
        y=R.randint(11,36)
        v.ell(x,y,0,R.randint(1,6),R.randint(1,5),R.randint(1,6),R.choice([st,trim,dark]))

def _moria(v):
    C=v.cyl;B=v.box;L=v.line;R=v.rng
    # Fluted octagonal pillars with stepped corbels sharing the load of a beam.
    for i,y in enumerate((30,6,-18,-42)):
        light=[0x798fa6,0x667f9b,0x576681,0x3b4966][i]
        stone=[0x4a5774,0x394765,0x313e5d,0x252e4b][i]
        shade=[0x29354f,0x222f4c,0x1b2742,0x191f35][i]
        for x in (-60,-25,25,60):
            broken=(x==-60 and i==0) or (x==60 and i==1)
            zmax=R.randint(12,27) if broken else 86
            for z,z1,r,r1,c in [(0,2,12,12,stone),(3,4,12,11,light),(5,8,10,10,shade),
                                  (9,10,11,10,light),(11,14,10,8,stone),(15,16,9,8,light),
                                  (17,zmax,8,6,stone)]:
                C(x,y,z,z1,r,c,r1,8)
            for j in range(8):
                a=tau*(j+.5)/8
                dx,dy=cos(a),sin(a)
                def node(r,z):return (x+dx*r,y+dy*r,z)
                L(node(7.3,17),node(5.3,zmax-1),1.26,shade,1.04)
                L(node(7.5,17),node(6.0,24 if not broken else zmax),1.5,light,1.1)
                if not broken:
                    L(node(5.8,77),node(6.7,84),.86,light,1.51)
            if broken:
                for j in range(10):
                    C(x+R.randint(-4,4),y+R.randint(-4,4),zmax,zmax+R.randint(1,9),2.3,R.choice([stone,shade,light]),.5,5)
                continue
            for z,z1,r,r1,c in [(84,85,7,7,light),(86,89,7,8,stone),(90,91,9,9,light),
                                  (92,97,9,13,stone),(98,99,13,13,shade),(100,101,13,13,light)]:
                C(x,y,z,z1,r,c,r1,8)
            for j in (-1,1):
                L((x+6*j,y,83),(x+13*j,y,98),2,stone,3.7)
                L((x,y+6*j,83),(x,y+11*j,98),2,stone,3.6)
                L((x-5,y+j*8,92),(x,y+j*12,99),1.1,light)
                L((x+5,y+j*8,92),(x,y+j*12,99),1.1,light)
        for s in (-1,1):
            B(16*s,y-6,102,71*s,y+6,110,stone)
            for z in (102,107):
                B(16*s,y-7,z,71*s,y+7,z,light if z==102 else shade)
            for x in range(19,70,7):
                B(s*x,y-8,104,s*(x+2),y+8,106,shade)
            for x in (24,60):
                if x==60 and i==0 and s==-1:continue
                B(s*x-4,max(-51,y-12),110,s*x+4,y+12,115,stone)
                B(s*x-5,max(-51,y-12),114,s*x+5,y+12,115,light)
        if i==3:
            B(-18,y-6,102,18,y+6,110,stone)
            for x in range(-17,18):
                k=round(max(0,1-abs(x)/18)*15)
                B(x,y-5,85+k,x,y+5,103,stone)
                B(x,y+6,85+k,x,y+6,87+k,light)
    for x,y in [(-47,31),(43,6),(-64,18),(66,-4)]:
        for i in range(5):
            B(x-8+i,y-10,0,x+8-i,y+10-4*i,i,0x59657a if i%2 else 0x454f6b)
        for j in range(22):
            v.ell(x+R.uniform(-12,11),y+R.uniform(-10,12),R.randint(0,4),R.uniform(1,4),R.uniform(1,4),R.uniform(1,5),R.choice([0x39445d,0x6b7488,0x596683]))
    # Dusty flagstones and two small puddles catching the traveler's light.
    for x in range(-69,70,9):
        for y in range(-49,41,10):
            if R.random()<.37:continue
            arr=v.a[0,y+55:y+64,x+78:x+86]
            arr[arr==0]=R.choice([0x1f2b40,0x27334a,0x303c55,0x222d43])
    for x,y in [(-9,25),(14,-18),(-3,-28)]:
        v.ell(x,y,0,5,3,.7,0x293c58)
        L((x-3,y,0),(x,y,0),.57,0x7294af)
        L((x,y-1,0),(x+2,y-1,0),.5,0x455d7e)


def _lorien(v):
    R=v.rng;B=v.box;C=v.cyl;L=v.line
    bark=0x746678; ash=0x9b92a0; silk=0xd8c5b4; bronze=0xac7247; rim=0xdba465; leaf=0x536873
    leaves=(0xd58c2d,0xf1ab3d,0xffc754,0xcb7030,0xf0b54e,0xe18827,0xe5a02a)
    def mallorn(x,y,h,r,w):
        for j in range(11):
            a=tau*j/11
            rr=r*R.uniform(1.76,2.55)
            p=(x+.6*r*cos(a),y+.6*r*sin(a),r*2.65)
            q=(x+rr*cos(a),y+rr*sin(a),2)
            L(p,q,.39*r,ash,.2*r)
            L(q,(q[0]+8*cos(a),q[1]+8*sin(a),0),.24*r,bark,.67)
        C(x,y,0,h*.83,r,bark,.46*r,11)
        for j in range(13):
            a=tau*j/13
            q=(x+.63*r*cos(a+.32),y+.63*r*sin(a+.32),h*.44)
            L((x+r*cos(a),y+r*sin(a),2),q,1.72,R.choice([bark,ash,0xb4a49d]),1.27)
            L(q,(x+.35*r*cos(a-.34),y+.35*r*sin(a-.34),h*.8),1.78,ash,.7)
        for j in range(10):
            a=j*2.4;reach=w*(1-.073*j)
            xx=x+reach*cos(a);yy=y+reach*sin(a)
            zz=h*(.74+.021*j)
            p=(x,y,h*.56+j*.016*h);q=(xx,yy,zz-6)
            L(p,q,3.9 if r>7 else 2.8,ash,1.7)
            for k in range(5):
                b=2.4*k
                u=xx+cos(b)*w*.29;t=yy+sin(b)*w*.29
                z=zz+R.uniform(1,8)
                L(q,(u,t,z),1.95,0xc3b3ad,.65)
                radius=w*R.uniform(.21,.39)
                co=R.choice(leaves)
                v.ell(u,t,z,radius,.8*radius,radius*.71,co)
                for m in range(3):
                    a2=m*2.094+R.uniform(-.7,.7)
                    v.ell(u+.76*radius*cos(a2),t+.7*radius*sin(a2),z+radius*R.uniform(-.18,.51),
                          radius*.51,radius*.45,radius*.44,R.choice(leaves))
    def perch(x,y,z,r):
        C(x,y,z-5,z-2,r*.52,bronze,r,16)
        C(x,y,z-2,z-1,r,rim,None,16)
        C(x,y,z-1,z-1,r-1,0xaa7651,None,16)
        for i in range(18):
            a=tau*i/18
            dx,dy=cos(a),sin(a)
            if i%2==0:
                L((x+5*dx,y+5*dy,z-16),(x+(r-1)*dx,y+(r-1)*dy,z-2),2.56,ash,1.57)
            if abs(sin(a))<.3 or (x==0 and sin(a)>.25):continue
            for m in (-1,1):
                L((x+(r-1)*dx,y+(r-1)*dy,z-1),
                  (x+r*cos(a+.19*m),y+r*sin(a+.19*m),z+4),.58,silk)
            if i%6==2:
                L((x+r*dx,y+r*dy,z),(x+r*dx,y+r*dy,z-7),.6,bronze)
                _lamp(v,x+r*dx,y+r*dy,z-9)
    def bud(x,y,z,r):
        for j in range(7):
            a=tau*j/7;dx,dy=r*cos(a),r*sin(a)
            L((x+dx,y+dy,z),(x+dx*1.25,y+dy*1.25,z+10),.92,silk)
            L((x+dx*1.25,y+dy*1.25,z+10),(x,y,z+22),.87,rim)
            for k in range(13):
                t=(1-k/12)**.64
                rx=(1.25*dx)*t;ry=(1.25*dy)*t
                v.ell(x+rx,y+ry,z+10+k,.8+3*t,.8+3*t,1.56,leaf if j%2 else 0x89988b)
            L((x+dx*1.48,y+dy*1.48,z+10),(x+dx*.76,y+dy*.76,z+18),.73,rim)
        L((x,y,z+21),(x,y,z+28),1.1,silk,.55)
        _lamp(v,x,y,z+4)
    for tree in [(-54,-14,101,7,14),(-29,-36,110,7,15),(38,-33,95,7,14),
                 (56,-6,110,6,15),(-58,21,65,5,11),(0,-6,133,10,24)]:
        mallorn(*tree)
    for x,y,z,r in [(-54,-14,39,15),(0,-6,30,17),(0,-6,60,18),(56,-6,60,16),(-29,-36,76,14)]:
        perch(x,y,z,r)
    for x,y,z,r in [(-54,-3,39,6),(-12,-14,60,7),(56,4,60,6),(-33,-28,76,5)]:
        bud(x,y,z,r)
    # Two flights with exactly one rising revolution per level. Sparse rails keep
    # the landing edges readable from below and between the other branches.
    for k in range(284):
        a=k*4*pi/283
        z=round(a*30/tau)
        x=22*sin(a);y=-6+22*cos(a)
        L((x*.8,-6+(y+6)*.8,z-2),(x*1.17,-6+(y+6)*1.17,z-2),1.22,bronze)
        L((x*.8,-6+(y+6)*.8,z-1),(x*1.17,-6+(y+6)*1.17,z-1),.83,rim if z%2 else 0xd3ae87)
        xx=26*sin(a);yy=-6+26*cos(a)
        v.dot(xx,yy,z+4,silk)
        if k%8==0:L((xx,yy,z-2),(xx,yy,z+4),.68,ash)
        if k%14==0:L((x*.32,-6+(y+6)*.32,z-11),(x,y,z-3),1.73,bark,1.22)
        if k%51==22:_lamp(v,xx,yy,z+4)
    for z in (30,60):
        B(-4,8,z-2,4,17,z-1,rim)
    for j in range(38):
        a=(pi/2)*j/37
        L((16*sin(a),-6+16*cos(a),58.5),(24*sin(a),-6+24*cos(a),58.5),1.42,rim if j%4 else bronze)
        if j<33:
            v.dot(25*sin(a),-6+25*cos(a),63,silk)
            if j%4==1:L((25*sin(a),-6+25*cos(a),58),(25*sin(a),-6+25*cos(a),63),.68,silk)
    for j in range(41):
        x=17+j
        B(x,-9,58,x,-3,59,rim if j%3 else bronze)
        for y in (-10,-2):
            if j<8 and y==-2:continue
            v.dot(x,y,63+1.44*cos(j*.3),silk)
            if j%4==0:B(x,y,58,x,y,63+1.44*cos(j*.3),silk)
    for i in range(34):
        x=-14-i;y=-6-.22*i;z=min(39,30+i)
        B(x,y-3,z-2,x,y+3,z-1,rim if i%2 else bronze)
        for dy in (-4,4):
            v.dot(x,y+dy,z+4,silk)
            if i%4==0:L((x,y+dy,z-2),(x,y+dy,z+4),.64,ash)
    # A small basin at the edge of the moss garden.
    x,y=38,25
    C(x,y,0,1,8,0x62687c,7,12)
    C(x,y,2,4,4,ash,2,12)
    C(x,y,4,7,2,0xcad9e3,6,12)
    C(x,y,7,8,6,0xe2edf6,None,12)
    C(x,y,8,8,4.7,0x64b6c4)
    L((35,25,8),(39,25,8),.6,0xbce3eb)
    for i in range(45):
        a=R.uniform(-.7,3.8);r=R.uniform(11,24)
        xx=x+r*cos(a);yy=y-r*sin(a)
        _fern(v,xx,yy,0,R.choice([0x42625e,0x4a776d,0x859858]))
        if i%2==0:v.ell(xx+1,yy,2,1.28,1.17,1.45,R.choice([0xf1ba5d,0xc4a2bb,0xf4da93]))
    # Prune branches immediately above the bottom flight, keeping roots intact.
    for j in range(62):
        a=.028*j;x=22*sin(a);y=-6+22*cos(a);z=round(a*30/tau)
        B(x-2,y-2,z+2,x+2,y+2,z+11,None)

def _argona(v):
    C=v.cyl;B=v.box;L=v.line;E=v.ell;R=v.rng
    h=np.maximum.reduce([_cliff(side*x,y,r,d,z,b) for side in (-1,1)
           for x,y,r,d,z,b in [(52,-30,29,27,95,1.72),(37,-32,20,28,82,1.45),
                               (52,-8,27,42,74,1.23),(66,-10,15,33,57,2.5),
                               (45,1,26,33,14,4.6),(48,19,24,18,12,1.7)]])
    h=np.where(abs(X)>18,h,0)
    h=np.where(Y>11,np.minimum(h,np.maximum(0,12-(Y-17)*.55+2*np.sin(X*.4))),h)
    _field(v,h,[0x1d3146,0x304958,0x49616a,0x64787b,0x83938b],split=.43)
    for side in (-1,1):
        x=46*side
        high=0xcfc5a4 if side<0 else 0xc9c4b0
        stone=0x95a5a0 if side<0 else 0x93a4a5
        mid=0x768c90;shade=0x506773;deep=0x394c59
        # Hem, shoes, coarse cloak channels and softer robe folds.
        for s in (-1,1):
            E(x+s*8,14,15,6,12 if s==side else 9,4,mid)
            E(x+s*8,18,16,5,8 if s==side else 6,3,stone)
            L((x+s*8,6,15),(x+s*6,4,37),5.1,mid)
        C(x,-2,14,64,19,mid,14,10)
        C(x,-2,63,83,14,stone,18,10)
        E(x,-2,84,20,14,7,stone)
        for j in range(14):
            a=tau*j/14
            u=19*cos(a);w=19*sin(a)
            p=(x+u,-2+w,R.randint(14,19))
            q=(x+.7*u+1,-2+.7*w,63)
            L(p,q,2.75,stone if j%3 else mid,1.6)
            if j%2==1:L((p[0]-.7,p[1],p[2]+2),(q[0]-.75,q[1],q[2]),.83,0xb4b9a4)
        # Belt, long borders, round fastening, diagonal folds on the chest.
        C(x,-2,60,64,15.3,shade,None,12)
        C(x,-2,63,64,15.9,mid,None,12)
        for s in (-1,1):
            L((x+s*5,15,17),(x+s*3,12,64),1.38,high)
            L((x+s*3,12,64),(x+s*13,10,88),1.9,mid)
            L((x+s*2,13,64),(x+s*11,12,88),.9,high)
        for j in range(5):
            L((x-9,10,68+j*4),(x+8,12,76+j*2.4),1.26,mid)
        E(x+8*side,12,82,3.37,2.51,3.5,high)
        E(x+8*side,14,82,1.6,1.3,1.6,shade)
        # Individual portraits with an angular brow, inset sockets, nose and beard.
        C(x,-1,84,101,8.6,mid,8.4,9)
        E(x,0,103,11,10,13,mid)
        E(x,2,104,9.5,9.6,12,stone)
        B(x-7,7,101,x+7,10,110,stone)
        for s in (-1,1):
            E(x+s*8,1,103,3.4,6,11,mid)
            L((x+s*9,0,104),(x+s*12,-2,87),3.86,mid,1.77)
            E(x+s*9,5,102,1.62,1.7,3.7,stone)
            E(x+s*4,11,105,3.7,1.5,2.25,shade)
            L((x+s*2,12,105),(x+s*5,12,105),.67,mid)
            L((x+s,12,106),(x+s*7,10,108 if side==1 else 107),1.7,high,1.2)
            E(x+s*5,10,101,3.63,2.41,2.64,stone)
            L((x+s*6,10,99),(x+s*3,12,95),2.4,mid,1.6)
        L((x,11,108),(x,14,101),1.4,high,2.1)
        B(x-1,12,100,x+1,14,100,mid)
        L((x-4,12,98),(x+4,12,98),.92,deep)
        for j in range(-4,5):
            p=(x+j*1.68,10-(j/3)**2,97+abs(j))
            q=(x+j*.83,14-abs(j)*.4,(83 if side<0 else 88)+abs(j)*1.5)
            L(p,q,2.43,stone if j%2 else mid,.87)
        for s in (-1,1):
            L((x,13,99),(x+6*s,12,96),1.1,high,1.47)
        C(x,0,110,114,11.35,mid,11.7,12)
        C(x,0,110,111,11.83,high,None,12)
        C(x,0,113,114,12,high,None,12)
        C(x,0,114,117,10,stone,8,12)
        for j in range(8 if side<0 else 12):
            a=tau*j/(8 if side<0 else 12)
            u=x+10*sin(a);w=10*cos(a)
            k=(130 if side<0 else 125) if j==0 else ((124 if side<0 else 121) if j%2==0 else 119)
            C(u,w,113,k,3.17,stone,1 if side<0 else .52,5)
            L((u,w+1,114),(u,w,k),.88,high,.51)
        if side==1:
            for s in (-1,1):
                for j in range(3):
                    L((x+s*9,j*2,109+j*2),(x+s*(17-j*2),j*2,117+j*4),2.16,mid if j%2 else high,.69)
        # Raised left arm. Four fingers are separately sculpted around a broad
        # palm, with the thumb rising on its outer edge. Both statues face +Y.
        u=x+19 if side<0 else x+20
        z=93 if side<0 else 90
        L((x+14,-1,82),(x+20,11,71),7.81,mid,6.73)
        L((x+20,11,71),(u,25,z-8),6.6,stone,4.3)
        L((x+16,12,72),(u-3,25,z-8),1.61,high,1.13)
        L((u,22,z-12),(u,25,z-8),6.15,mid,5.7)
        L((u,25,z-8),(u,27,z-4),3.94,stone)
        E(u,28,z,6.2,3.4,7.26,stone)
        E(u+2,30,z-2,3.37,1.67,3.75,high)
        for j,hh in enumerate([11,14,16,15]):
            xx=u-4.8+3.2*j
            L((xx,28,z+3),(xx+(j-1.5)*.69,27,z+hh),1.54,stone if j%2 else 0xbcc0ae,1.04)
        L((u+4,29,z-2),(u+9,30,z+4),2.48,stone,1.4)
        # Different silhouettes on the opposite side distinguish the pair.
        u=x-18
        L((x-15,-1,82),(x-20,8,64),7.34,mid,6.75)
        L((x-20,8,64),(u,19,66 if side<0 else 60),6.31,stone,4.83)
        if side<0:
            L((u-1,21,23),(u,21,87),1.8,high)
            for j in range(12):
                w=round(6+j*.38)
                B(u-j,19,82-w,u-j,22,82+w,mid if j<9 else high)
            B(u,19,80,u+5,23,85,stone)
        else:
            L((u,21,19),(u,21,53),.94,high,3.55)
            L((u,23,25),(u,23,53),.86,stone,1.2)
            L((u-8,21,51),(u+8,21,51),1.9,high)
            L((u,21,52),(u,21,69),1.83,mid)
            E(u,21,70,2.77,2.68,3.45,high)
        k=66 if side<0 else 60
        E(u,21,k,4.3,4.3,5.66,stone)
        for j in range(4):L((u-3,24,k-3+j*2),(u+2,25,k-3+j*2),.96,high if j%2 else stone)
        for xx,yy in [(24,-41),(33,-36),(59,-27),(65,19),(37,25),(28,18)]:
            x0=xx*side
            z0=h[55+yy,78+x0]
            if z0>1:v.tree(x0,yy,z0-1,R.randint(9,17),0x526351,True)

def _osgil(v):
    R=v.rng;B=v.box;L=v.line;C=v.cyl
    trim=0xbab5b1; face=0x968d98; shadow=0x625b70; chalk=0xd4c9bb;blue=0x65758e
    def tower(x,y,r,z,domed=False):
        C(x,y,0,z,r,face,None,12)
        C(x,y,0,6,r+2,shadow,r+1,12)
        C(x,y,z-4,z,r+1,trim,r+1,12)
        for k in range(14,z-2,17):
            C(x,y,k,k+1,r+1,trim,None,12)
        C(x,y,4,z+2,r-3,None,None,12)
        for k in range(9):
            a=(k+.5)*tau/9
            xx=x+(r-1)*cos(a);yy=y+(r-1)*sin(a)
            for zz in range(18,z-5,17):
                C(xx,yy,zz,zz+7,2.1,None)
                C(xx,yy,zz+7,zz+10,2.1,None,.4)
            C(x+r*cos(a),y+r*sin(a),z,z+R.randint(3,7),1.94,trim,None,5)
        if domed:
            for j in range(r+2):
                w=sqrt(max(1,(r+1)**2-j*j))
                C(x,y,z+j,z+j,w,blue if j%4 else 0x7c8ca1,None,16)
                if w>2:C(x,y,z+j,z+j,w-2,None,None,16)
            C(x,y,z+r,z+r+9,3.16,trim,.51,6)
            for k in range(10):
                a=tau*k/10
                for j in range(21):
                    q=j*pi/40
                    v.dot(x+(r+1)*cos(a)*cos(q),y+(r+1)*sin(a)*cos(q),z+(r+1)*sin(q),trim)
        # A stepped bite out of the dome or crenellation reveals the inner wall.
        for j in range(r+1):
            B(x+j+2,y-4,z-R.randint(2,7)-j,x+j+3,y+r+3,z+24,None)
    tower(-48,-29,16,53,True)
    tower(54,-31,12,63)
    tower(29,-33,9,33)
    tower(-64,-4,9,35)
    for x,y,w,z in [(-52,-13,37,23),(51,-21,42,29),(61,8,22,17)]:
        B(x-w//2,y-6,0,x+w//2,y,z,face)
        for j in range(-w//2,w//2+1):
            if j%3==0:B(x+j,y-7,z-4,x+j+2,y+1,z+R.randint(-3,5),R.choice([trim,shadow,face]))
        for j in range(-w//2+8,w//2-3,14):
            _arch(v,x+j,y+1,0,5,z-10,8,face,trim,True)
            B(x+j-1,y+1,z-4,x+j+1,y+3,z-2,chalk)
    # Ruined gallery on the first shore. A stair winds up to an open lookout.
    B(-58,-14,0,-34,0,20,0x737485)
    B(-60,-12,20,-34,0,22,trim)
    _arch(v,-51,0,23,8,9,3,face,chalk)
    _arch(v,-35,0,23,6,9,3,face,trim)
    B(-37,-4,31,-26,3,48,None)
    for i in range(23):
        B(-43,23-i,0,-35,23-i,i,shadow)
        B(-43,23-i,i,-35,23-i,i,trim if i%3 else face)
    L((-58,4,2),(-60,22,5),3.64,0x9c9a9b)
    C(-58,4,0,6,5,face,4,8)
    for x,y in [(-62,28),(42,26)]:
        _arch(v,x,y,0,9,10,4,face,trim)
        B(x+4,y-5,15,x+14,y+2,29,None)
        B(x+7,y-5,9,x+14,y+2,18,None)
        for k in range(4):
            B(x-13,y-6,6+4*k,x-8,y+1,7+4*k,chalk)
    # Bridge abutments stop short of the navigable channel.
    for side in (-1,1):
        x=side*24
        C(x,-7,0,13,6,shadow,5,8)
        C(x,-7,13,15,7,trim,6,8)
        B(x-5,-12,16,x+5,-2,17,face)
        for j in range(12):
            k=16-round(15*sqrt(max(0,1-(j/12)**2)))
            B(x-j*side,-11,16-k,x-j*side,-3,18 if j<8 else 15-j//2,face)
            B(x-j*side,-2,16-k,x-j*side,-2,17-k,chalk)
        for j in range(4):B(side*(21+j*3),-12,17,side*(22+j*3),-11,R.randint(17,21),face)
    for j in range(93):
        s=R.choice([-1,1]);x=s*R.randint(36,67);y=R.randint(-26,33)
        if s<0 and x>-46 and y>0:continue
        v.ell(x,y,1,R.uniform(1,4),R.uniform(1,4),R.uniform(1,4),R.choice([face,trim,shadow,blue]))
    for x,y,s in [(-21,28,-1),(22,15,1)]:
        for j in range(-6,12,2):
            B(x+j*s,y-5,1,x+(j+1)*s,y+5,2,R.choice([0x824f3d,0x956b50,0x72473d]))
            v.dot(x+j*s,y-4,2,IRON)
            v.dot(x+j*s,y+4,2,IRON)
        for j in range(-5,12,8):
            for k in (-5,5):
                C(x+j*s,y+k,0,R.randint(4,7),1.48,BARK)
                C(x+j*s,y+k,3,4,1.67,0xb89368)
        for j in range(5):
            C(x+R.randint(-6,4),y+R.randint(9,12),0,R.randint(1,6),1.55,BARK)
    for x,y,z in [(38,-13,0),(-58,4,3),(63,-16,6)]:
        _fire(v,x,y,z,3)
    _barrel(v,-47,23)
    _barrel(v,-51,24)

def _morgul(v):
    C=v.cyl;B=v.box;L=v.line;R=v.rng
    green=0x84f8a4; jade=0x42a48b; dark=0x182237;slab=0x334757; patina=0x547070
    h=np.maximum.reduce([_cliff(x,y,rx,ry,z,p) for x,y,rx,ry,z,p in [
        (-44,-32,29,33,77,1.2),(-60,-25,18,32,67,1.5),(-25,-38,31,22,44,1.7),
        (25,-42,33,21,63,1.12),(48,-30,20,25,81,1.19),(57,-21,24,33,63,1.74),
        (58,6,22,33,37,1.58),(48,15,15,31,26,1.45),(-59,6,22,28,43,1.64)]])
    _field(v,h,[0x181a2e,0x282940,0x3a3e50,0x454f5d,0x585a62],split=.77)
    # Three star-shaped terraces, with a tapering spur between adjacent fins.
    for z,r,h1,n in [(0,43,24,14),(24,31,17,12),(41,19,14,10)]:
        C(0,-13,z,z+h1,r,slab,r-2,n)
        C(0,-13,z+h1-5,z+h1-4,r-1,patina,None,n)
        C(0,-13,z+h1-3,z+h1-2,r-1,jade,None,n)
        C(0,-13,z+h1-1,z+h1,r,dark,None,n)
        for j in range(n):
            a=tau*j/n
            dx,dy=sin(a),cos(a)
            if j==0 and z==0:continue
            for k in range(12):
                p=r-3+k
                C(p*dx,-13+p*dy,z,z+h1+k*.14,6.2-.44*k,slab if k<10 else patina,5.45-.41*k,5)
            u,w=(r+6)*dx,-13+(r+6)*dy
            C(u,w,z+h1-1,z+h1+12,3.05,patina,.42,5)
            L((u+dx,w+dy,z+5),(u+dx,w+dy,z+h1-1),.82,jade)
            C(u,w,z+h1,z+h1+1,1.71,green,None,6)
            for m in (-1,1):
                xx=(r-.8)*sin(a+m*1.88/n);yy=-13+(r-.8)*cos(a+m*1.88/n)
                L((xx,yy,z+h1-10),(xx,yy,z+h1-5),.81,green)
    def spire(x,y,z,r,top):
        C(x,y,z,top-8,r,slab,.66*r,8)
        for j in range(8):
            a=tau*j/8
            dx,dy=cos(a),sin(a)
            L((x+r*dx,y+r*dy,z),(x+r*.6*dx,y+r*.6*dy,top-10),1.44,patina,.94)
            L((x+r*.85*dx,y+r*.85*dy,top-12),(x+r*.76*dx,y+r*.76*dy,top-6),.84,green)
        C(x,y,top-9,top-7,.89*r,dark,r+1.58,8)
        C(x,y,top-6,top-4,r+1.3,green,r,8)
        C(x,y,top-3,top,r,slab,r+2,8)
        C(x,y,top,top+1,r+1.6,patina,None,8)
        C(x,y,top+2,top+4,r-1,jade,None,8)
        for j in range(6):
            a=tau*j/6
            u=cos(a)*r;w=sin(a)*r
            L((x+u,y+w,top),(x+u*1.16,y+w*1.16,top+5+r*.98),2.15,patina,.31)
    spire(0,-13,50,10,115)
    C(0,-13,120,139,5.3,slab,.43,6)
    C(0,-13,123,128,3.4,jade,2.4,6)
    for x,y,z,h1 in [(-21,-23,29,72),(21,-23,28,75),(-29,-4,20,53),(29,-4,20,56),(-10,8,39,66),(10,8,39,67)]:
        spire(x,y,z,4.5,h1)
    # Sealed gate with a sickly fissure, facing a narrow causeway.
    B(-11,18,0,11,29,24,dark)
    _arch(v,0,30,5,7,12,5,patina,jade,False,True)
    for s in (-1,1):
        spire(s*12,25,0,4.7,31)
        for j in range(6):
            B(j*s,30,5,j*s,30,22-j,slab if j%2 else dark)
        L((s,31,6),(s,31,22),.84,green)
    for j in range(18):
        y=28+j;z=5-j//4
        B(-7,y,0,7,y,z-1,slab)
        B(-6,y,z-1,6,y,z-1,patina if j%3 else 0x84948e)
        for s in (-1,1):
            B(s*7,y,0,s*7,y,z+1,slab)
            if j%7==1:
                C(s*7,y,z,z+6,1.64,patina,1,5)
                C(s*7,y,z+5,z+6,1.27,green,None,5)
    _path(v,[(51,39,0),(57,14,18),(65,-14,33)],4,(0x7a7984,0x696f80,0x9a9392),0x474859,False,26)
    for x,y,z in [(44,24,12),(48,6,20),(69,16,9),(72,0,16),(-66,-4,19)]:
        C(x,y,z-13,z+8,5.71,dark,4,6)
        C(x,y,z+8,z+20,4,slab,.54,6)
    for i in range(24):
        x=R.choice([-1,1])*R.randrange(21,49);y=R.randint(18,39)
        v.ell(x,y,0,R.uniform(1,4),R.uniform(1,4),R.uniform(1,4),R.choice([dark,slab,0x414555]))

def _doom(v):
    B=v.box;L=v.line;C=v.cyl;R=v.rng
    ember=0xff6a25; red=0xca2921; core=0xffb743; obsidian=0x211829
    # A fractured caldera, sloping outward from an elliptical rim and inward to
    # an incandescent crater. Different channels cut through the outer slopes.
    dx=X+5;dy=(Y+8)*1.33
    angle=np.arctan2(dy,dx)
    r=np.hypot(dx,dy)
    flow=.86*np.sin(.24*X+.33*Y)+1.1*np.cos(.18*X-.06*Y)
    ribs=1+.064*np.sin(angle*14+flow*.47)+.042*np.sin(angle*22+.7)+.026*np.cos(29*angle)
    lip=16+2.56*np.sin(5*angle)+1.1*np.sin(8*angle)
    d=r-lip
    h=np.where(d>0,103*np.maximum(0,1-d*ribs/58)**1.59,102+2.8*d)
    h+=np.where(h>1,flow+2.88*np.cos(angle*8)+2.52*np.sin(.73*X-.33*Y),0)
    h=np.maximum(h,_cliff(25,12,24,25,39,1.73))
    h=np.maximum(h,_cliff(43,20,17,21,19,1.32))
    h=np.maximum(h,_cliff(-42,6,27,31,27,1.15))
    h=np.rint(np.clip(h,0,120)).astype(int)
    streams=np.full_like(r,80.,dtype=float)
    for a,w,k in [(-2.33,1.24,41),(-1.27,.92,27),(-.56,.72,25),(.18,.9,33),(.8,.97,17),
                  (1.68,1.24,56),(2.46,.83,34),(2.89,.96,26)]:
        phi=angle-a-.092*np.sin(r*.22+a*8)-.04*np.cos(.5*r-a)
        dist=r*np.abs(phi)/w
        streams=np.minimum(streams,np.where(d<k,dist,88))
    channels=(streams<2)&(d>=-3)
    h=np.maximum(0,h-2*channels)
    _field(v,h,[0x191626,0x2b1e2d,0x3c2634,0x512e38,0x6b383a],split=.67)
    for m,c,depth in [((d<-2)|(streams<2.5),0x962025,5),
                      ((d<-4)|(streams<1.5),red,4),
                      ((d<-6)|(streams<.88),ember,3),
                      (((d<-8)&(flow>.11))|((streams<.48)&(flow<-.31)),core,2)]:
        for k in range(depth):
            j,i=np.nonzero(m&(h>k))
            v.a[h[j,i]-k-1,j,i]=c
    # Columns of dark basalt flank the eastern entrance. Its throat opens into
    # a chamber with a standing ledge and a lower, recessed molten cleft.
    for x,y,z in [(10,20,42),(8,19,49),(32,17,44),(36,12,48),(40,8,37)]:
        C(x,y,0,z-8,5,obsidian,4,6)
        C(x,y,z-9,z,4,0x53404b,2,6)
    B(13,-9,0,31,21,43,0x33202b)
    _path(v,[(44,44,0),(22,23,23)],4,(0x976056,0x7f5557,0x926259),0x472d37,False,26)
    B(14,9,16,30,24,22,0x643e40)
    _arch(v,22,23,23,7,9,20,0x472832,0x764044,True,True)
    B(13,-5,23,31,13,41,None)
    B(14,-4,15,30,7,22,None)
    B(14,-4,14,30,6,14,red)
    B(15,-2,14,29,4,14,ember)
    B(18,3,16,26,12,22,0x6f383b)
    for x in (16,28):
        L((x,-3,15),(x,2,29),1.35,red,.85)
        L((x+1,-1,15),(x+1,3,27),1.02,ember,.64)
        L((x,22,23),(x,22,31),.91,red,.61)
    for j in range(54):
        x=R.randint(-65,63);y=R.randint(-16,41)
        k=h[y+55,x+78]
        if 1<k<29 and not (x>12 and y>9):
            C(x,y,k-6,k+R.randint(2,13),R.uniform(1.86,4.1),R.choice([obsidian,0x362738,0x46313c]),R.uniform(.84,2.4),6)
def build(v,i):
    makers=(_bree,_weather,_rivendell,_caradhras,_doors,_moria,
            _lorien,_argona,_osgil,_morgul,_doom)
    makers[i-2](v)
