"""Original screenprint-style bread illustrations for the Dough Beirut concept.
Every picture is a height map, lit from the top left, then separated into flat ink tones.
Run: python3 scripts/art/draw.py [name ...]   (needs numpy, opencv-python, pillow)"""
import sys, os, zlib
import numpy as np, cv2
from PIL import Image
OUT = os.path.join(os.path.dirname(__file__), '../../public/art')
os.makedirs(OUT, exist_ok=True)
SS = 2

def hexs(*h): return np.array([[int(c[i:i+2],16) for i in (0,2,4)] for c in h], np.float32)
CRUST = hexs('FBE9C3','F3CF92','E2A65A','C47B36','94501F','5E2D12')
DARK  = hexs('F6D9A2','DFA35A','BA7132','8E4A1D','613012','3A1B0B')
PASTRY= hexs('FCE6AE','F6C66C','E79C3A','C87222','984A14','632B0C')
CHEESE= hexs('FFF8E1','FDEBB8','F8D47E','EBB049','C97F2B','945019')
TOMATO= hexs('F2805A','E2573A','C93B26','A62A1C','7C1D15','571410')
ZAATAR= hexs('A9A44E','848338','636528','484B1D','333615','22240E')
MEAT  = hexs('D39A78','B5734F','965439','743C28','542A1C','391B12')
KISHEK= hexs('FBDDB4','F2BD84','E39A5B','C67A3E','9C5828','6F3B19')
CREAM = hexs('FFFBEF','FBF0D6','F0DDB4','DFC38D','C3A067','9C7842')
CHOC  = hexs('A06A48','7B4A2E','5C331E','432313','30170C','1F0E07')
PALE  = hexs('FFF3D8','F8E2B8','EDCB94','D9AB6C','B98248','8E5B2C')
GREEN = hexs('D3D98A','ACBD5B','849C3E','647E2E','486022','314517')
YELLOW= hexs('FFE47A','FBCB35','F0AE17','D58D0D','AA690A','7A4708')
NAVY  = hexs('7389B8','4B639A','334A7E','243766','19284D','101A35')
LEAF  = hexs('A9C46A','86A84C','658A38','4B6C2A','36501F','263A16')
OLIVE = hexs('6B5B73','4B3E55','352B3E','262030','1A1622','110E17')
PINK  = hexs('F9BFA8','F09A80','E17A62','C75C49','9F4236','752D26')
MUSH  = hexs('FFF4E0','EFDcbd'.upper(),'D8BB92','B69066','8B6743','5E4229')
WHITE = hexs('FFFFFF','FAF6EE','EFE8DA','DDD2BE','C3B59B','A39476')
RED   = hexs('E56A5F','C93E3E','A9282F','861C26','62141C','440D13')
NUT   = hexs('E9BF87','CF9A5B','AE763B','875527','613A19','40250F')
PIST  = hexs('D8E08C','B5C75B','8EA83E','6B862D','4D6420','354716')

class C:
    def __init__(s, name, size, h=1.0, w=1.0):
        s.rng=np.random.default_rng(zlib.crc32(name.encode())); s.name=name
        s.W=int(size*SS); s.H=int(size*SS*h/w)
        s.k=2.36/s.W                          # normalised units per pixel
        s.x,s.y=np.meshgrid((np.arange(s.W)-s.W/2)*s.k,(np.arange(s.H)-s.H/2)*s.k)
        s.x=s.x.astype(np.float32); s.y=s.y.astype(np.float32)
        s.rgb=np.zeros((s.H,s.W,3),np.float32); s.a=np.zeros((s.H,s.W),np.float32)
        g=s.rng.random((s.H//2+1,s.W//2+1)).astype(np.float32)
        s.grain=cv2.resize(cv2.GaussianBlur(g,(0,0),.7),(s.W,s.H),interpolation=cv2.INTER_LINEAR)
        s.grain=(s.grain-.5)/s.grain.std()
    def n(s, f, oct=3, sx=1, sy=1):
        """value noise, about -1..1; f = features per unit"""
        o=np.zeros((s.H,s.W),np.float32); amp=1; tot=0
        for _ in range(oct):
            gw=max(3,int(2.4*f*sx)+3); gh=max(3,int(2.4*f*sy*s.H/s.W)+3)
            g=s.rng.standard_normal((gh,gw)).astype(np.float32)
            o+=amp*cv2.resize(g,(s.W,s.H),interpolation=cv2.INTER_CUBIC); tot+=amp*amp; f*=2; amp*=.55
        return o/np.sqrt(tot)
    def light(s, h):
        gy,gx=np.gradient(h,s.k); nz=1/np.sqrt(1+gx*gx+gy*gy)
        return ((-gx*-.52+-gy*-.62)*nz+.6*nz)   # 0.6 = flat
    def ink(s, mask, ramp, tone, grain=.13, levels=None):
        """tone 0 = lightest ink, 1 = darkest"""
        N=len(ramp); q=np.clip(np.floor(tone*N+s.grain*grain*2),0,N-1).astype(np.int32)
        col=ramp[q]; m=np.clip(mask,0,1)[...,None]
        s.rgb=s.rgb*(1-m)+col*m; s.a=s.a+(1-s.a)*m[...,0]
    def sm(s,d,w=None): # signed distance (positive inside) -> coverage
        return np.clip(d/(w or s.k*1.5)+.5,0,1)
    def solid(s, d, ramp, h, tone=.32, k=.55, grain=.13, extra=0):
        s.ink(s.sm(d),ramp,tone+k*(.6-s.light(h))+extra,grain)
    # local stamp: small pieces painted in their own rotated frame
    def pieces(s, pts, fn, ramp, h=.06, tone=.3, k=.6, shadow=.02):
        for (px,py,ang,sc) in pts:
            R=int(sc*1.7/s.k)+3; cx=int(px/s.k+s.W/2); cy=int(py/s.k+s.H/2)
            x0,x1,y0,y1=max(0,cx-R),min(s.W,cx+R),max(0,cy-R),min(s.H,cy+R)
            if x1-x0<4 or y1-y0<4: continue
            sl=(slice(y0,y1),slice(x0,x1)); X=s.x[sl]-px; Y=s.y[sl]-py
            ca,sa=np.cos(ang),np.sin(ang); u=(X*ca+Y*sa)/sc; v=(-X*sa+Y*ca)/sc
            d,ht=fn(u,v)                               # both in piece units
            if shadow:
                us=((X-shadow)*ca+(Y-shadow)*sa)/sc; vs=(-(X-shadow)*sa+(Y-shadow)*ca)/sc
                ds,_=fn(us,vs); m=np.clip(ds*sc/(s.k*1.5)+.5,0,1)[...,None]*.42
                s.rgb[sl]=s.rgb[sl]*(1-m)+np.array([40,22,12],np.float32)*m
            H=ht*h; gy,gx=np.gradient(H,s.k); nz=1/np.sqrt(1+gx*gx+gy*gy)
            L=(gx*.52+gy*.62)*nz*-1*-1; L=(-gx*-.52-gy*-.62)*nz+.6*nz
            t=tone+k*(.6-L); q=np.clip(np.floor(t*len(ramp)+s.grain[sl]*.2),0,len(ramp)-1).astype(int)
            m=np.clip(d*sc/(s.k*1.5)+.5,0,1)[...,None]
            s.rgb[sl]=s.rgb[sl]*(1-m)+ramp[q]*m; s.a[sl]=np.maximum(s.a[sl],m[...,0])
    def scatter(s, n, r, sc, gap=0, r0=0, sq=1):
        out=[]; t=0
        while len(out)<n and t<n*60:
            t+=1; a=s.rng.random()*6.283; q=np.sqrt(s.rng.uniform((r0/r)**2,1))*r
            p=(q*np.cos(a),q*np.sin(a)*sq)
            if all((p[0]-o[0])**2+(p[1]-o[1])**2>gap*gap for o in out):
                out.append((p[0],p[1],s.rng.random()*6.283,sc*s.rng.uniform(.82,1.18)))
        return out
    def save(s, shadow=.05):
        sh=int(shadow/s.k); M=np.float32([[1,0,sh*.7],[0,1,sh]])
        b=cv2.warpAffine(s.a,M,(s.W,s.H))
        for i in (.35,.7): b=np.maximum(b,cv2.warpAffine(s.a,np.float32([[1,0,sh*.7*i],[0,1,sh*i]]),(s.W,s.H)))
        b*=.3; a=s.a+b*(1-s.a)
        rgb=(s.rgb*s.a[...,None]+np.array([24,26,12],np.float32)*(b*(1-s.a))[...,None])
        pm=np.dstack([rgb,a*255]); pm=cv2.resize(pm,(s.W//SS,s.H//SS),interpolation=cv2.INTER_AREA)
        al=np.maximum(pm[...,3:]/255,1e-4); o=np.dstack([np.clip(pm[...,:3]/al,0,255),pm[...,3]]).round().astype(np.uint8)
        im=Image.fromarray(o,'RGBA'); W0,H0=im.size
        # hero pictures get three sizes: name (phones, small uses), name-md (fatayer, full-screen on phones), name-lg (desktop)
        for tag,w,ql in ((('',480,70),*((('-md',720,72),) if s.name.startswith('fatayer') else ()),('-lg',W0,80)) if W0>=900 else (('',W0,72),)):
            v=im if w==W0 else im.resize((w,round(w*H0/W0)),Image.LANCZOS)
            v.save(f'{OUT}/{s.name}{tag}.webp',quality=ql,alpha_quality=85,method=6)

# ---------- small pieces (return inside-distance, height) in unit frame
def disc(u,v): r=np.hypot(u,v); return 1-r, np.sqrt(np.clip(1-r*r,0,1))
def seed(u,v): r=np.hypot(u,v*2.1/(1.15+.35*np.clip(u,-1,1))); return (1-r)*.5, np.sqrt(np.clip(1-r*r,0,1))
def pep(u,v): r=np.hypot(u,v); return 1-r, .25*np.clip((r-.7)/.3,0,1)*(r<1)
def ring(u,v): r=np.hypot(u,v); return np.minimum(1-r,r-.42), np.sqrt(np.clip(1-((r-.71)/.29)**2,0,1))
def strip(u,v): v=v-.16*np.sin(u*5); d=np.minimum(1-abs(u),.36-abs(v)); return d,.35*np.sin(u*9)*.5+.3
def chunk(u,v):
    a=np.arctan2(v,u); r=np.hypot(u,v)*(1+.16*np.sin(3*a+1)+.1*np.sin(5*a)); return 1-r, np.sqrt(np.clip(1-r*r,0,1))*(1+.25*np.sin(u*7+v*3))
def leaf(u,v):
    w=.36*np.sin(np.clip((u+1)/2,0,1)*np.pi)**.7*(1+.34*np.sin(u*10)); return np.minimum(w-abs(v),1-abs(u)), .25-abs(v)*.5
def mush(u,v):
    cap=np.minimum(1-np.hypot(u,v*1.15),.12-v); stem=np.minimum(.24-abs(u),np.minimum(v+.1,.78-v)); d=np.maximum(cap,stem)
    gill=np.where((v<.1)&(v>-.22)&(abs(u)<.62),-.35,0); return d,np.clip(d*2,0,.4)+gill
def cube(u,v): d=.72-np.maximum(abs(u),abs(v)); return d-.0, np.clip(d*3,0,.55)

# ---------- breads
def flat(c, R=1.0, rim=.2, bake=.0):
    a=np.arctan2(c.y,c.x); w=np.clip(c.n(1.6,2),-1.6,1.6)*.019
    r=np.hypot(c.x,c.y)+w; d=R-r
    t=np.clip(d/rim,0,1.6); h=.17*np.sin(np.clip(t,0,1)*np.pi)**.75*(d<rim)+.02
    b=c.n(5,3); h=h+np.clip(b-.5,0,1)*.03*(d<rim*1.1)
    char=np.clip(c.n(6.5,2)-1.05,0,1)*1.1
    c.solid(d,CRUST,cv2.GaussianBlur(h,(0,0),.012/c.k),.3+bake,.62,extra=.09*c.n(3,2)+char*(d<rim*1.05)+.25*np.clip(.05-d,0,.05)/.05)
    return R-rim*.86-np.hypot(c.x,c.y)-c.n(3.2,3)*.028
def cheese(c,d,ramp=CHEESE,tone=.2,brown=.5):
    b=c.n(4.2,3); h=.05*np.clip(d/.05,0,1)+.022*b
    c.solid(d,ramp,cv2.GaussianBlur(h,(0,0),.01/c.k),tone,.6,extra=brown*np.clip(c.n(3.4,3)-.75,0,1))
def grit(c,d,ramp,f=22,amp=.045,tone=.42):
    h=amp*c.n(f,2)+.04*np.clip(d/.05,0,1); c.solid(d,ramp,h,tone,.5,extra=.09*c.n(2.5,2))
def blobs(c,d,f=2.6,th=.15): return np.minimum(d,(c.n(f,2)-th)*.16)

def twobite(kind):
    def f(c):
        d=flat(c); P=lambda n,sc,gap=0,r=.68:c.scatter(n,r,sc,gap)
        if kind in('zaatar','manakish'):
            big=kind=='manakish'
            grit(c,d,ZAATAR,34 if big else 20,.026 if big else .042); c.pieces(P(150 if big else 60,.026 if big else .04,.05 if big else .08,.72),seed,CREAM,.02,.12,shadow=.008)
        if kind=='kishek': grit(c,d,KISHEK,14,.04,.3); c.pieces(P(55,.038,.08),seed,CREAM,.02,.08,shadow=.008)
        if kind=='cheese': cheese(c,d)
        if kind=='lahm': grit(c,d,MEAT,15,.07,.42); c.pieces(P(16,.05,.2),chunk,TOMATO,.04,.25,shadow=.01)
        if kind in('pizza','pepperoni'):
            grit(c,d,TOMATO,9,.03,.3); cheese(c,blobs(c,d-.03,2.4,-.1 if kind=='pizza' else -.35),CHEESE,.13,.4)
        if kind=='pizza': c.pieces(P(46,.026,.08),chunk,LEAF,.01,.45,shadow=.006)
        if kind=='pepperoni': c.pieces(P(6,.2,.42,.5),pep,TOMATO,.12,.34)
        if kind=='turkey': cheese(c,d); c.pieces(P(9,.21,.3,.56),strip,PINK,.05,.28)
        if kind=='goat':
            cheese(c,d,CREAM,.12,.35); c.pieces(P(6,.22,.36,.5),leaf,LEAF,.1,.32); c.pieces(P(8,.085,.24,.58),chunk,NUT,.06,.3)
            c.ink(c.sm(np.minimum(.016-abs(np.sin(c.x*7+c.y*2)*.12+(((c.y*3+c.x)%.62)-.31)),d-.06)),YELLOW,.42+0*c.x)
        if kind=='mushroom': cheese(c,d,CREAM,.2,.45); c.pieces(P(9,.19,.34,.54),mush,MUSH,.08,.24); c.pieces(P(26,.022,.1),chunk,LEAF,.01,.45,shadow=.005)
        if kind=='chocolate':
            h=.03*np.sin((np.hypot(c.x+.1,c.y)+.06*np.arctan2(c.y,c.x))*30)*np.clip(d/.1,0,1)+.05*np.clip(d/.05,0,1)
            c.solid(d,CHOC,h,.36,.55); c.pieces(P(44,.045,.1,.62),chunk,PIST,.03,.25,shadow=.012)
        # flour dust on the rim
        r=np.hypot(c.x,c.y); c.ink(c.sm((c.n(17,2)-1.45)*.03)*(r<.95)*(r>.8)*.6,WHITE,.05+0*r)
    return f

def fatayer(ramp,blush):
    def f(c):
        x,y=c.x,c.y+.22; ax,ay,ar=0,-.32,1.0; bx,by,br=0,1.32,1.62
        th=np.arctan2(y-ay,x-ax); ra=np.hypot(x-ax,y-ay); n=26
        sc=abs(np.sin(th*n/2)); dA=ar+.035*sc-.02-ra+c.n(2,2)*.008; dB=br-np.hypot(x-bx,y-by)+c.n(1.5,2)*.012
        d=np.minimum(dA,dB); q=np.clip(np.minimum(dB+.02,np.maximum(dA-.13,0)*1.05)/.46,0,1)
        dome=.36*np.sqrt(np.clip(1-(1-q)**2,0,1))
        band=np.clip(1-dA/.17,0,1)*(dB>.03)
        s2=np.sin(th*n+ (dA*16)); h=dome+.06*np.clip(dA/.05,0,1)+band*.05*s2
        h=cv2.GaussianBlur(h,(0,0),.011/c.k)+.006*c.n(9,3)
        ex=.05*c.n(2.6,3)+blush*np.clip(c.n(2.2,3)-.55,0,1)+blush*.75*np.clip(.05-d,0,.05)/.05+.16*np.clip(1-abs(dA-.165)/.035,0,1)*(dB>.06)
        c.solid(d,ramp,h,.29,.56,extra=ex)
        c.ink(c.sm((c.n(19,2)-1.5)*.03)*(q>.25)*.7,WHITE,.05+0*x)
    return f

def loaf(kind):
    def f(c):
        a=-.62; u=c.x*np.cos(a)+c.y*np.sin(a); v=-c.x*np.sin(a)+c.y*np.cos(a)
        e=(abs(u/1.08)**2.3+abs(v/.75)**2.2)**(1/2.25); d=(1-e)*.78+c.n(1.6,2)*.014
        h=.55*np.sqrt(np.clip(1-e*e,0,1))
        cut=.155*(1-(np.clip(abs(u)/.86,0,1))**2.2)-abs(v+.05-.1*(1-(u/.9)**2)+.012*c.n(5,2)); op=np.clip(cut/.05,0,1)
        h=h-.12*op+.09*np.exp(-(((cut+.03)/.028)**2))*(abs(u)<.86)
        leafs=np.full_like(u,-1)
        for sgn in(-1,1):
            for i in range(6):
                u0=-.62+i*.245; vv=sgn*(v+.05); p=(vv-.23)/.33; cu=u-(u0+.2*p)
                leafs=np.maximum(leafs,np.where((p>0)&(p<1),.034*np.sin(np.clip(p,0,1)*np.pi)**.6-abs(cu),-1))
        L=np.clip(leafs/.02,0,1); h=h-.045*L
        rings=np.sin(e*46+c.n(1.4,2)*.7)
        flour=np.clip(rings*.9+c.n(11,3)*.55-.25,0,1)*(op<.05)*(L<.1)*np.clip((1-e)*7,0,1)*np.clip((e-.18)*4,0,1)
        hh=cv2.GaussianBlur(h,(0,0),.009/c.k)+.006*c.n(12,3)
        c.solid(d,DARK,hh,.42,.5,extra=.1*c.n(3,3)+.2*np.clip(.06-d,0,.06)/.06)
        if kind!='seeds': c.ink(c.sm((flour-.42)*.05)*c.sm(d),CREAM,.12+.5*(.6-c.light(hh)))
        c.ink(c.sm(leafs-.004),PALE,.32+.6*(.6-c.light(hh)))
        crumb=.03*c.n(10,3); c.ink(c.sm(cut-.012),PALE,.3+.5*(.6-c.light(hh+crumb))+.28*np.clip(1-cut/.05,0,1))
        def on(pts,m=.86): return [p for p in pts if abs((p[0]*np.cos(a)+p[1]*np.sin(a))/1.08)**2.3+abs((-p[0]*np.sin(a)+p[1]*np.cos(a))/.75)**2.2<m]
        if kind=='seeds':
            c.pieces(on(c.scatter(330,1.05,.036,.052)),seed,CREAM,.03,.2,shadow=.012); c.pieces(on(c.scatter(110,1.05,.034,.08)),seed,CHOC,.03,.3,shadow=.012)
        if kind=='olives': c.pieces(on(c.scatter(17,.95,.075,.24),.72),chunk,OLIVE,.07,.3,shadow=.014)
    return f

def baguette(seeds):
    def f(c):
        a=-.72; u=c.x*np.cos(a)+c.y*np.sin(a); v=-c.x*np.sin(a)+c.y*np.cos(a)
        w=.235*(1-np.clip(abs(u)/1.27,0,1)**5)**.6; d=np.where(abs(u)<1.26,w-abs(v),-1)*.95+c.n(2,2)*.006
        h=.9*np.sqrt(np.clip(w*w-v*v,0,1)); cuts=np.full_like(u,-1)
        for i in range(5):
            p=u-(-.86+i*.43); q=p-v*1.35; cuts=np.maximum(cuts,np.minimum(.062*(1-np.clip(abs(v)/.18,0,1)**2)-abs(q)*.62,.17-abs(v)))
        op=np.clip(cuts/.03,0,1); h=h-.05*op+.04*np.exp(-((cuts+.012)/.014)**2); h=cv2.GaussianBlur(h,(0,0),.008/c.k)+.005*c.n(14,3)
        c.solid(d,DARK,h,.33,.45,extra=.1*c.n(4,2)); c.ink(c.sm(np.minimum(cuts,d)),PALE,.26+.5*(.6-c.light(h+.015*c.n(12,2))))
        c.ink(c.sm((c.n(12,3)-1.0)*.03)*c.sm(d)*.85,CREAM,.1+0*u)
        if seeds: c.pieces([p for p in c.scatter(420,1.15,.032,.04) if abs(-p[0]*np.sin(a)+p[1]*np.cos(a))<.18 and abs(p[0]*np.cos(a)+p[1]*np.sin(a))<1.12],seed,CREAM,.03,.2,shadow=.01)
    return f

def focaccia(c):
    a=.14; u=c.x*np.cos(a)+c.y*np.sin(a); v=-c.x*np.sin(a)+c.y*np.cos(a)
    q=np.maximum(np.hypot(np.maximum(abs(u)-.66,0),np.maximum(abs(v)-.46,0)),np.maximum(abs(u)-.9,abs(v)-.7)); d=.3-q+c.n(2.2,2)*.02
    h=.2*np.sqrt(np.clip(1-(1-np.clip(d/.22,0,1))**2,0,1))+.02*c.n(5,2); dm=c.scatter(30,1.0,.09,.24)
    for p in dm: h-=.09*np.exp(-((c.x-p[0])**2+(c.y-p[1])**2)/.0042)
    c.solid(d,PASTRY,cv2.GaussianBlur(h,(0,0),.01/c.k),.27,.5,extra=.1*c.n(3,3)+.3*np.clip(c.n(3,2)-1,0,1))
    pt=[p for p in c.scatter(17,.82,.1,.32,sq=.72)]
    c.pieces([(x,y,t,.135) for x,y,t,_ in pt[::2]],disc,RED,.09,.24); c.pieces([(x-.03,y-.035,t,.04) for x,y,t,_ in pt[::2]],disc,PINK,.01,.05,shadow=0)
    c.pieces([(x,y,t,.105) for x,y,t,_ in pt[1::2]],ring,OLIVE,.08,.25); c.pieces(c.scatter(40,.85,.03,.1,sq=.7),seed,LEAF,.02,.4,shadow=.008)

def croissant(kind):
    def f(c):
        cy,R0=.74,.98; x,y=c.x,c.y+.13; r=np.hypot(x,y-cy); th=np.arctan2(x,-(y-cy)); T=1.12
        s=th/T; w=.43*np.clip(1-abs(s)**1.75,0,1)**.8+.03; v=(r-R0+.1)/w; 
        k=7; ph=s*k/2+.5+.22*np.sign(s)*0+ .16*v*np.sign(s)*1.0; seg=np.floor(ph); fr=ph-seg; fr=np.where(s<0,1-fr,fr)
        d=np.minimum((1-abs(v))*w,(1-abs(s))*R0*T)
        edge=.05*np.sin(np.clip(fr,0,1)*np.pi)**.6; d=d-.045+edge
        body=.62*w*np.sqrt(np.clip(1-v*v,0,1)); h=body+.10*np.sin(np.clip(fr,0,1)*np.pi)**.55*np.clip(w/.3,.25,1)
        lam=np.sin(fr*24+c.n(2,2)*.7+v*1.4); h=cv2.GaussianBlur(h,(0,0),.008/c.k)+.0035*lam+.004*c.n(9,2)
        ex=.30*np.exp(-(np.minimum(fr,1-fr)/.055)**2)+.07*lam+.1*c.n(2.5,2)-.05
        c.solid(d,PASTRY,h,.33,.5,extra=ex)
        ins=lambda pts:[p for p in pts if np.hypot(p[0],p[1]+.13-cy)<1.14 and np.hypot(p[0],p[1]+.13-cy)>.64 and abs(np.arctan2(p[0],-(p[1]+.13-cy)))<.85]
        if kind=='almond':
            fl=lambda u,v:((1-np.hypot(u,v*1.7))*.6,np.clip(1-np.hypot(u,v*1.7),0,.2)); c.pieces(ins(c.scatter(90,1.1,.1,.13)),fl,CREAM,.05,.14,shadow=.016)
            c.ink(c.sm((c.n(12,2)-.95)*.04)*c.sm(d)*.9,WHITE,.03+0*x)
        if kind=='thyme': c.pieces(ins(c.scatter(420,1.1,.028,.04)),chunk,ZAATAR,.02,.4,shadow=.008); c.pieces(ins(c.scatter(110,1.1,.028,.08)),seed,CREAM,.02,.1,shadow=.008)
        if kind=='cheese': cheese(c,np.minimum(d-.05,(c.n(3.4,2)-.45)*.12)); 
    return f

def painchoc(c):
    a=-.2; u=c.x*np.cos(a)+c.y*np.sin(a); v=-c.x*np.sin(a)+c.y*np.cos(a)
    d=.2-np.hypot(np.maximum(abs(u)-.72,0),np.maximum(abs(v)-.42,0))+c.n(2,2)*.012
    for q in(-.24,.24): c.ink(c.sm(.075-np.hypot(np.maximum(abs(u)-.93,0),v-q)),CHOC,.35+.0*u+.5*(abs(v-q)/.08)**2)
    fr=np.clip((v+.62)/1.24,0,1); h=.4*np.sqrt(np.clip(1-(v/.64)**2,0,1))*np.clip(d/.12,0,1)**.4-.1*np.exp(-(v/.05)**2)
    lam=np.sin(u*30+c.n(2,2)); h=cv2.GaussianBlur(h,(0,0),.01/c.k)+.003*lam+.004*c.n(9,2)
    c.solid(d,PASTRY,h,.34,.5,extra=.07*lam+.1*c.n(2.5,2)+.25*np.exp(-(v/.03)**2))

def quiche(kind):
    def f(c):
        a=np.arctan2(c.y,c.x); r=np.hypot(c.x,c.y); fl=.03*np.cos(a*30); d=1.02+fl-r
        h=.22*np.sin(np.clip(d/.17,0,1)*np.pi*.62)+fl*1.4*np.clip(1-d/.2,0,1)
        c.solid(d,CRUST,cv2.GaussianBlur(h,(0,0),.008/c.k),.3,.6,extra=.08*c.n(4,2)); di=.85-r+.012*c.n(4,2); cheese(c,di,CHEESE,.22,.62)
        P=lambda n,s,g,q=.7:c.scatter(n,q,s,g)
        if kind=='salmon': c.pieces(P(9,.17,.34),strip,PINK,.05,.2); c.pieces(P(12,.07,.24),chunk,LEAF,.06,.3)
        if kind=='chicken': c.pieces(P(12,.13,.3),leaf,LEAF,.08,.42); c.pieces(P(9,.1,.3),chunk,CREAM,.07,.22)
        if kind=='mushroom': c.pieces(P(10,.17,.34),mush,MUSH,.08,.26)
        cheese(c,np.minimum(di,(c.n(3,2)-.55)*.12),CHEESE,.16,.5)
    return f

def cake(kind):
    def f(c):
        a=-.12; u=c.x*np.cos(a)+c.y*np.sin(a); v=-c.x*np.sin(a)+c.y*np.cos(a)+.02
        top=-.62-.16*np.cos(u*1.5)+.02*c.n(3,2); d=np.minimum(np.minimum(v-top,.72-v),.86+.06*(-v)-abs(u)); d=d+.0
        ramp=CREAM if kind=='english' else MEAT; CR=PASTRY if kind=='english' else CHOC
        c.solid(d,CR,.1*np.clip(d/.08,0,1)+.01*c.n(8,2),.42,.5)
        g=.05*c.n(16,2); body=hexs('FFF0B8','FBE08F','F2C964','DFA940','B97F28','8D5B1A') if kind=='english' else hexs('C99160','AE7443','8E5930','6E4122','503018','362010')
        c.solid(d-.075,body,g,.3,.35,extra=.05*c.n(3,2)); c.pieces([p for p in c.scatter(40,.8,.03,.12) if p[1]>-.55],disc,CR,-.03,.4,shadow=0)
        if kind=='toffee': c.pieces([p for p in c.scatter(14,.68,.075,.26)],chunk,CHOC,.04,.36,shadow=.01)
    return f

def cup(kind):
    def f(c):
        r=np.hypot(c.x,c.y); a=np.arctan2(c.y,c.x)
        c.solid(1.02-r,WHITE,.05*np.sin(np.clip((1.02-r)/.3,0,1)*np.pi),.2,.8)
        hd=np.minimum(.085-abs(np.hypot(c.x-.72,c.y+.42)-.17),1); c.solid(hd,WHITE,.2*np.clip(hd/.06,0,1),.22,.5)
        c.solid(.74-r,WHITE,.2*np.clip((.74-r)/.05,0,1),.16,.5); d=.655-r
        b={'velvet':RED,'ginger':NUT,'hotchoc':CHOC}[kind]; c.solid(d,b,.01*c.n(5,2),.36,.4,extra=.3*np.clip(.05-d,0,.05)/.05)
        if kind!='hotchoc':
            # poured heart, drawn as a curve then turned into a distance field
            t=np.linspace(0,6.283,200); hx=16*np.sin(t)**3; hy=-(13*np.cos(t)-5*np.cos(2*t)-2*np.cos(3*t)-np.cos(4*t))
            pts=np.stack([(hx*.0285)/c.k+c.W/2,(hy*.0285-.02)/c.k+c.H/2],1).astype(np.int32)
            m=np.zeros((c.H,c.W),np.uint8); cv2.fillPoly(m,[pts],255)
            ros=(cv2.distanceTransform(m,cv2.DIST_L2,5)-cv2.distanceTransform(255-m,cv2.DIST_L2,5))*c.k
            for k in (.07,.15): ros=np.where((ros>k)&(ros<k+.024)&(c.y>-.12),-np.minimum(ros-k,k+.024-ros),ros)
            c.ink(c.sm(ros),CREAM,.12+.12*c.n(4,2)); c.pieces(c.scatter(34,.56,.026,.1),chunk,RED if kind=='velvet' else CRUST,.02,.45 if kind=='velvet' else .6,shadow=.006)
        else:
            sw=.06*np.sin((r*1.0+.09*a)*26); e=.47-r+.05*np.cos(a*7); c.solid(e,WHITE,.14*np.clip(e/.2,0,1)+sw,.16,.45)
            c.pieces([(.3*np.cos(t),.3*np.sin(t),t*1.7,.135) for t in np.arange(5)*1.257+.4]+[(0,0,.5,.13)],cube,hexs('FFFDFA','FDEFEC','F7DAD6','E9BDB9','CF9A97','A97472'),.11,.12); c.pieces(c.scatter(26,.45,.025,.09),chunk,CHOC,.02,.4,shadow=.005)
    return f

def salad(c):
    r=np.hypot(c.x,c.y); c.solid(1.02-r,WHITE,.16*np.sin(np.clip((1.02-r)/.16,0,1)*np.pi),.2,.6); c.solid(.86-r,LEAF,.05*c.n(6,3),.6,.4)
    for ramp,t,n in((LEAF,.45,34),(GREEN,.3,30),(LEAF,.28,26)): c.pieces(c.scatter(n,.72,.24,.13),leaf,ramp,.16,t,shadow=.03)
    c.pieces(c.scatter(7,.6,.13,.36),disc,RED,.1,.24); c.pieces(c.scatter(8,.62,.11,.3),cube,CREAM,.09,.16); c.pieces(c.scatter(9,.6,.075,.26),chunk,NUT,.06,.3)
def slice_(c):
    x,y=c.x*1.02,c.y+.05; top=-.52-.3*np.sqrt(np.clip(1-(x/1.0)**2,0,1)); w=.98-.1*np.clip((y+.1)/.8,0,1)-.13*np.exp(-((y+.12)/.13)**2)
    d=np.minimum(np.minimum(y-top,.74-y-.1*np.clip(abs(x)-.6,0,1)),(w-abs(x)))+.015*c.n(3,2)
    c.solid(d,DARK,.14*np.clip(d/.1,0,1)+.01*c.n(9,2),.42,.5)
    ho=c.n(7,2); g=.03*c.n(14,2)-.05*np.clip(ho-.7,0,1); c.solid(d-.085,PALE,g,.2,.5,extra=.3*np.clip(ho-.85,0,.6)+.05*c.n(3,2))
    ins=lambda p:[q for q in p if abs(q[0])<.66 and -.56<q[1]<.5]
    c.pieces(ins(c.scatter(13,.85,.25,.3)),leaf,LEAF,.1,.36); c.pieces(ins(c.scatter(8,.8,.17,.4)),pep,TOMATO,.1,.3); c.pieces(ins(c.scatter(9,.85,.12,.36)),ring,OLIVE,.07,.25); c.pieces(ins(c.scatter(12,.85,.1,.28)),cube,CREAM,.08,.14)
def pot(c):
    r=np.hypot(c.x,c.y); q=np.maximum(abs(c.x)-.72,0); e=.2-np.hypot(q,np.maximum(abs(c.y)-.02,0)*1.1)
    T=hexs('B9C48A','8FA45B','6B8240','4C622B','35461D','222E12')
    c.solid(np.maximum(np.where(abs(c.x)<1.12,.17-np.hypot(np.maximum(abs(c.x)-.95,0),c.y),-1),-1),T,.1+0*r,.3,.5); c.solid(.93-r,T,.16*np.sin(np.clip((.93-r)/.16,0,1)*np.pi),.3,.6)
    grit(c,.76-r,TOMATO,9,.03,.32); cheese(c,np.minimum(.75-r,(c.n(2.6,2)+.35)*.14),CHEESE,.16,.6); c.pieces(c.scatter(7,.56,.11,.34),disc,RED,.1,.26); c.pieces(c.scatter(9,.6,.17,.3),leaf,LEAF,.09,.38)

B=900; S=340
J={'salad':(salad,420),'slice':(slice_,420),'pot':(pot,420),'loaf':(loaf('plain'),B),'manakish':(twobite('manakish'),B),'croissant':(croissant('plain'),B),
 'fatayer-sambousik':(fatayer(PALE,.55),B),'fatayer-bakleh':(fatayer(GREEN,.35),B),'fatayer-musakhan':(fatayer(YELLOW,.4),B),'fatayer-shrimp':(fatayer(NAVY,.2),B),
 'loaf-multicereal':(loaf('seeds'),S),'loaf-olives':(loaf('olives'),S),'baguette':(baguette(0),S),'baguette-multicereal':(baguette(1),S),'focaccia':(focaccia,S),
 'croissant-almond':(croissant('almond'),S),'croissant-thyme':(croissant('thyme'),S),'croissant-cheese':(croissant('cheese'),S),'pain-au-chocolat':(painchoc,S),
 **{'bite-'+k:(twobite(k),S) for k in('zaatar','kishek','cheese','lahm','pizza','turkey','goat','pepperoni','mushroom','chocolate')},
 **{'quiche-'+k:(quiche(k),S) for k in('salmon','chicken','lorraine','mushroom')},
 'cake-english':(cake('english'),S),'cake-toffee':(cake('toffee'),S),
 **{'cup-'+k:(cup(k),420) for k in('velvet','ginger','hotchoc')}}
if __name__=='__main__':
    for k in (sys.argv[1:] or J):
        fn,s=J[k]; c=C(k,s,.62 if k.startswith(('fatayer','croissant')) else 1); fn(c); c.save()
