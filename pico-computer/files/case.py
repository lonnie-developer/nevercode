"""Pico pocket computer: the printed case, and simple stand-ins for every real part.
Needs Python and cadquery.  python3 case.py  -> checks the fit, then writes STL and STEP files.
Millimetres. X is right, Y is up, Z is toward you. The front face is Z=0."""
import cadquery as cq,os,itertools
# ---- MEASURE THESE ON THE REAL PARTS (our guesses)
LCD_THICK=4.0        # front of the glass to the front of the screen's circuit board
SOCKET=11.0          # back of the screen's circuit board to the Pico's circuit board, when plugged in
USB_Y=0.0            # how far the Pico's USB is above (+) or below (-) the middle of the screen board
CARD_Y=-14.0         # the same for the memory card slot
SEE_X,SEE_Y=0.0,0.0  # how far the picture sits from the middle of the screen board
# ---- outside
W,H,D,R,WALL=98.,118.,30.,8.,2.4
SPLIT=-12.;FACE=2.2;LIP=1.2;XI=W/2-WALL;IN=-D+2.2
# ---- keyboard: M5Stack CardKB2 (maker's drawing)
KX,KY=2.9,30.35;KPCB=-7.7;KEYROWS=[(8.36,17.3,10),(21.8,15.7,11),(35.3,15.7,11),(48.7,15.7,10)];KP=6.47
kx=lambda u:KX-42+u;ky=lambda v:KY+27-v
# ---- screen board, 70.2 x 50.2
LW,LH=70.2,50.2;LX,LY=9.7,89.8;LF=-LIP-LCD_THICK;LB=LF-1.6;PICO=LB-SOCKET
# ---- battery holder, Pololu 142
BW,BH,BD=58.,48.,15.2;BX,BY=2.9,30.8;FLOOR=IN+BD+1.7
SCREWS=[(-42.6,64.2),(-42.6,111.6),(42.6,60.6)];CLIPS=[(-30.2,70.5),(-30.2,109.)]
SWY,SWZ=95.5,-20.2;GPY,GPZ=75.6,-20.2;PZX,PZY=-35.6,87.
OY,OZ0,OZ1=18.5,-4.6,-25.6               # the opening for the port plate
def box(x0,x1,y0,y1,z0,z1):return cq.Workplane('XY').box(x1-x0,y1-y0,z1-z0,centered=False).translate((x0,y0,z0))
def cbox(x,y,z0,z1,w,h,r=0):
    b=cq.Workplane('XY').workplane(offset=z0).center(x,y).rect(w,h).extrude(z1-z0);return b.edges('|Z').fillet(r) if r else b
def rod(x,y,z0,z1,d):return cq.Workplane('XY').workplane(offset=z0).center(x,y).circle(d/2).extrude(z1-z0)
def rodY(x,y0,y1,z,d):return cq.Workplane('XZ').circle(d/2).extrude(-(y1-y0)).translate((x,y0,z))
def shell(z0,z1,i=0):return cbox(0,H/2,z0,z1,W-2*i,H-2*i,R-i)
def front(steps=False):
    log=[]
    def s(n,b):log.append((n,b));return b
    b=s('Start with a block',shell(SPLIT,0).faces('>Z').edges().fillet(2.2))
    b=s('Hollow it out',b.cut(shell(SPLIT-1,-FACE,WALL)))
    b=b.cut(cbox(LX,LY,SPLIT,-LIP,LW+.6,LH+.6));b=s('Cut the window for the screen',b.cut(cbox(LX+SEE_X,LY+SEE_Y,-5,1,60.4,46,2)))
    wx0,wx1=kx(11.2),kx(84.1);wc=(wx0+wx1)/2
    b=b.union(cbox(wc,KY,-5.7,-.5,wx1-wx0+2.8,53.4,4));b=b.cut(cq.Workplane('XY').workplane(offset=-4.3).center(wc,KY).sketch().rect(wx1-wx0-.4,50.6).vertices().fillet(3).finalize().extrude(4.4,taper=-14))
    for v,u,n in KEYROWS:b=b.cut(cbox(kx(u+(n-1)*KP/2),ky(v),-7,-3,n*KP+1.1,7.7,1))
    s('Sink the keyboard',b)
    for sx,sy in itertools.product((-1,1),(-1,1)):
        x,y=KX+sx*39,KY+sy*24;b=b.union(rod(x,y,KPCB,-4.5 if x>0 else -FACE+.1,4.6).intersect(shell(-20,0,.5))).cut(rod(x,y,KPCB-1,-4.9,1.7))
    for x,y in SCREWS:b=b.union(rod(x,y,SPLIT,-FACE+.1,6.4).intersect(shell(-20,0,.5))).cut(rod(x,y,SPLIT-1,-4.,2.1))
    for x,y in CLIPS:b=b.union(rod(x,y,LB+.15,-FACE+.1,6)).cut(rod(x,y,LB-1,-FACE-.9,1.7))
    for sy in(-1,1):                                                             # two hooks hold the screen board's right corners
        y0,y1=sorted((LY+sy*21.3,LY+sy*25.0));x1=LX+LW/2
        b=b.union(box(x1+.3,XI+.5,y0,y1,LB-2.,-FACE)).union(box(x1-1.6,XI+.5,y0,y1,LB-2.,LB-.2))
    b=s('Add posts, and hooks for the screen board',b)
    b=b.union(rod(PZX,PZY,-5.4,-FACE+.1,16)).cut(rod(PZX,PZY,-6,-FACE,13.4))
    for dx,dy in((0,0),(3.2,0),(-3.2,0),(0,3.2),(0,-3.2)):b=b.cut(rod(PZX+dx,PZY+dy,-4,1,1.8))
    b=b.cut(box(XI-.3,W,LY-OY,LY+OY,SPLIT-1,OZ0)).cut(box(XI-1.6,XI+.1,LY-OY-1.7,LY+OY+1.7,SPLIT-1,OZ0+1.7))
    for x in(-30,30):b=b.cut(cbox(x,1.7,SPLIT-1,SPLIT+2.6,14.6,1.5))
    b=b.cut(cq.Workplane('XY').workplane(offset=-.5).center(-35.6,106.5).text('POCKET',3.9,1,font='DejaVu Sans',kind='bold'))
    b=s('Cut the sound holes, the port opening and the name',b)
    return log if steps else b
def back():
    b=shell(-D,SPLIT).faces('<Z').edges().fillet(2.2).cut(shell(IN,SPLIT+1,WALL))
    bw,bh=BW+1.2,BH+1.2
    b=b.union(cbox(BX,BY,IN-.1,FLOOR,bw+2.8,bh+2.8).cut(cbox(BX,BY,-D,0,bw,bh)))
    b=b.cut(cbox(BX,BY,-D-1,IN+1,bw-.6,bh-.6))
    for sx,sy in itertools.product((-1,1),(-1,1)):x,y=BX+sx*(bw/2+3.2),BY+sy*(bh/2-6);b=b.union(rod(x,y,IN-.1,FLOOR,5)).cut(rod(x,y,FLOOR-9,FLOOR+1,1.7))
    b=b.cut(cbox(BX-20,BY+bh/2+.7,FLOOR-4,FLOOR+1,8,3))                                 # wires out
    for x in(-15,20):b=b.cut(box(x-5.3,x+5.3,BY-bh/2-2.9,BY-bh/2+1,IN-.1,IN+1.9))        # the door's two hooks
    yt=BY+bh/2+5.6;b=b.cut(cbox(BX,yt-3.5,-D-1,IN,10.4,14.4,1)).union(box(BX-9,BX+9,BY+bh/2+1.3,yt+4.5,IN,IN+3)).union(box(BX-9,BX-5.3,BY+bh/2+1.3,yt+4.5,IN-.1,IN+1)).union(box(BX+5.3,BX+9,BY+bh/2+1.3,yt+4.5,IN-.1,IN+1)).union(rod(BX,yt,IN,IN+8,7)).cut(rod(BX,yt,IN-1,IN+7,2.1))
    for x,y in SCREWS:b=b.union(rod(x,y,IN-.1,SPLIT-.1,7.4).intersect(shell(-D,0,.5))).cut(rod(x,y,-D-1,0,2.9)).cut(rod(x,y,-D-1,SPLIT-4,5.4))
    b=b.cut(box(XI-.3,W,LY-OY,LY+OY,OZ1,SPLIT+1)).cut(box(XI-1.6,XI+.1,LY-OY-1.7,LY+OY+1.7,OZ1-1.2,SPLIT+1))
    b=b.cut(box(-W,-XI+.5,SWY-6.8,SWY+6.8,SWZ-4.5,SWZ+4.5)).cut(box(-W,-XI+.5,GPY-6.7,GPY+6.7,GPZ-2.7,GPZ+2.7))
    b=b.union(box(-XI-.2,-XI+8,GPY-8.1,GPY-6.9,IN-.1,GPZ+2.7)).union(box(-XI-.2,-XI+8,GPY+6.9,GPY+8.1,IN-.1,GPZ+2.7))   # cheeks for the pin socket
    for x in(-30,30):b=b.union(cbox(x,1.7,SPLIT-.1,SPLIT+2.3,14,1.1))
    return b
def port_plate():
    c=box(XI,W/2,LY-OY+.2,LY+OY-.2,OZ1+.2,OZ0-.2).union(box(XI-1.2,XI,LY-OY-1.4,LY+OY+1.4,OZ1-.9,OZ0+1.4))
    uz=PICO-1-1.5;c=c.cut(cq.Workplane('XY').box(20,11.6,8).edges('|X').fillet(1.5).translate((XI,LY+USB_Y,uz)))
    return c.cut(cq.Workplane('XY').box(20,14,3.4).edges('|X').fillet(1).translate((XI,LY+CARD_Y,LB-1.1))).cut(cq.Workplane('XY').sphere(6.2).translate((W/2+4.6,LY+CARD_Y,LB-1.1)))
def battery_floor():
    bw,bh=BW+1.2,BH+1.2;b=cbox(BX,BY,FLOOR,FLOOR+1.2,bw+2.8,bh+2.8)
    for sx,sy in itertools.product((-1,1),(-1,1)):x,y=BX+sx*(bw/2+3.2),BY+sy*(bh/2-6);b=b.union(cbox(x-sx*1.5,y,FLOOR,FLOOR+1.2,8,6,1)).cut(rod(x,y,0,-D,2.2))
    return b
def door():
    bw,bh=BW+1.2,BH+1.2;yt=BY+bh/2+5.6
    b=cbox(BX,BY,-D,IN,bw-1.,bh-1.).union(cbox(BX,yt-3.5,-D,IN-.1,10,14,1)).cut(rod(BX,yt,-D-1,0,2.7)).cut(rod(BX,yt,-D-1,-D+1.2,5))
    for x in(-15,20):b=b.union(box(x-5,x+5,BY-bh/2-2.4,BY-bh/2+3,IN+.1,IN+1.4)).union(box(x-5,x+5,BY-bh/2+.8,BY-bh/2+3,IN-.1,IN+.2))
    for i in range(5):b=b.cut(cbox(BX-8+i*4,BY+10,-D-1,-D+.6,1.6,12,.7))
    return b
def clip(i):
    x,y=CLIPS[i];return cbox(x+3.6,y,LB-2.6,LB,13.4,6.4,1.5).cut(rod(x,y,-30,0,2.3))
def fit_test():
    """Print this first: a thin slice of the front around the screen, to check the window and the board."""
    return front().intersect(box(LX-LW/2-3,W/2,LY-LH/2-3,H,-7.5,0))
def parts():
    P={};l=cbox(LX,LY,LB,LF,LW,LH,2).union(cbox(LX,LY,LF,-LIP-.05,66,49))
    for sy in(-1,1):l=l.union(box(LX+LW/2-54,LX+LW/2-3,*sorted((LY+USB_Y+sy*7.6,LY+USB_Y+sy*10.2)),PICO+2.5,LB))
    P['screen']=l.union(cbox(LX+LW/2-8,LY+CARD_Y,LB-1.9,LB,15,14))
    x1=LX+LW/2-1;y=LY+USB_Y
    P['pico']=cbox(x1-25.5,y,PICO-1,PICO,51,21).union(box(x1-4.3,x1+1.3,y-4,y+4,PICO-4,PICO-1)).union(cbox(x1-40,y,PICO-2.6,PICO-1,12,10)).union(cbox(x1-22,y,PICO-2,PICO-1,7,7)).union(box(x1-50,x1-1.5,y-10.2,y-7.6,PICO,PICO+2.5)).union(box(x1-50,x1-1.5,y+7.6,y+10.2,PICO,PICO+2.5))
    k=cbox(KX,KY,KPCB-1,KPCB,84,54,3)
    for v,u,n in KEYROWS:
        for i in range(n):k=k.union(cbox(kx(u+i*KP),ky(v),KPCB,KPCB+3.,6,6)).union(rod(kx(u+i*KP),ky(v),KPCB+3,KPCB+3.9,5.2))
    k=k.union(box(kx(-.7),kx(6.6),KY-4.4,KY+4.6,KPCB,KPCB+3.3)).union(box(kx(-.3),kx(7.4),KY-19.5,KY-8.2,KPCB,KPCB+5.15))
    for sx,sy in itertools.product((-1,1),(-1,1)):k=k.cut(rod(KX+sx*39,KY+sy*24,-20,0,2.2))
    P['keyboard']=k
    c=cbox(BX,BY,FLOOR-BD-.2,FLOOR-.2,BW,BH).cut(cbox(BX,BY,FLOOR-BD-1,FLOOR-1.2,BW-5,BH-2))
    P['holder']=c;a=None
    for i in(-1,0,1):
        r=cq.Workplane('YZ').circle(7.25).extrude(49.5).translate((BX-24.75,BY+i*15,FLOOR-8.8)).union(cq.Workplane('YZ').circle(2.6).extrude(1).translate((BX+24.7,BY+i*15,FLOOR-8.8)));a=r if a is None else a.union(r)
    P['batteries']=a
    P['piezo']=rod(PZX,PZY,-FACE-3.1,-FACE-.05,13)
    P['switch']=box(-W/2-1.5,-W/2,SWY-7.5,SWY+7.5,SWZ-5.2,SWZ+5.2).union(box(-W/2,-W/2+13,SWY-6.6,SWY+6.6,SWZ-4.3,SWZ+4.3))
    P['pins']=box(-W/2+.4,-W/2+8.9,GPY-6.5,GPY+6.5,GPZ-2.5,GPZ+2.5)
    return P
PRINT=dict(front=front,back=back,port_plate=port_plate,battery_floor=battery_floor,door=door,clip_1=lambda:clip(0),clip_2=lambda:clip(1))
def check(A):
    bad=[];n=0;bb={k:v.val().BoundingBox() for k,v in A.items()}
    for a,b in itertools.combinations(A,2):
        p,q=bb[a],bb[b]
        if p.xmax<=q.xmin or q.xmax<=p.xmin or p.ymax<=q.ymin or q.ymax<=p.ymin or p.zmax<=q.zmin or q.zmax<=p.zmin:continue
        n+=1;v=A[a].intersect(A[b]);vol=sum(s.Volume() for s in v.solids().vals())
        if vol>.05:x=v.val().BoundingBox();bad.append((a,b,round(vol,1),[round(c,1) for c in(x.xmin,x.xmax,x.ymin,x.ymax,x.zmin,x.zmax)]))
    return n,sorted(bad,key=lambda t:-t[2])
if __name__=='__main__':
    os.makedirs('out',exist_ok=True);pr={k:f() for k,f in PRINT.items()};pa=parts();print('Pico board at',PICO,'its back at',PICO-4,'inside of the back at',IN,'battery floor',FLOOR)
    for k,v in pr.items():print(k,'pieces',v.solids().size(),'valid',v.val().isValid(),'cm3',round(sum(s.Volume() for s in v.solids().vals())/1000,1))
    n,bad=check({**pr,**pa});print(n,'close pairs checked,',len(bad),'overlaps')
    for b in bad:print(b)
    pr['fit_test']=fit_test()
    for k,v in {**pr,**{'part_'+k:v for k,v in pa.items()}}.items():cq.exporters.export(v,f'out/{k}.stl',tolerance=.04,angularTolerance=.15)
    for k,v in pr.items():cq.exporters.export(v,f'out/{k}.step')
