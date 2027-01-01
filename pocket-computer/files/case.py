"""Pocket hacker computer: the printed case, and simple stand-ins for every real part.
Needs Python and cadquery.  python3 case.py  -> checks the fit, then writes STL and STEP files.
Millimetres. X is right, Y is up, Z is toward you. The front face is Z=0."""
import cadquery as cq,sys,json,os
# ---- outside
W,H,R,WALL=98.,147.,9.,2.4            # width, height, corner radius, side wall
SPLIT=-9.6                            # where the front shell ends and the back begins
BACK=-23.4                            # back of the body
SEAM=107.                             # the thick cover starts here and runs to the top
FACE=2.2;LIP=1.2                      # front skin, and the lip over the glass edge
XI=W/2-WALL
# ---- screen: Waveshare 3.5inch Capacitive Touch LCD (maker's drawing)
GW,GH=92.44,61.;GY=113.75;PW,PH=83.44,55.16;PX,PY=2.2,0.6   # glass, its center, circuit board and its shift from the glass center
LCDPCB=-LIP-6.33;STAND=-LIP-10.31;LH=[(PX+sx*(PW/2-4.8),GY+PY+sy*(PH/2-4.8)) for sx in(-1,1) for sy in(-1,1)]
AW,AH=73.44,48.96
# ---- keyboard: M5Stack CardKB2 (maker's drawing)
KX,KY=2.9,30.3;KPCB=-7.7;KEYROWS=[(8.36,17.3,10),(21.8,15.7,11),(35.3,15.7,11),(48.7,15.7,10)];KP=6.47
kx=lambda u:KX-42+u;ky=lambda v:KY+27-v
# ---- button board: perfboard cut to 80 x 22.9 with 6x6x5 switches
BY=70.65;BPCB=-8.6;DX=-26.98;DO=7.62;BX=[-9.2,3.5,16.2,28.9]
# ---- Pi Zero 2 W with the Waveshare ETH/USB HUB HAT (B) underneath
PIX,PIY=-44.9,143.3;PIZ=-15.1;GAP=5.;HATB=PIZ-1.4-GAP-1.6;USBZ=HATB-3.6;RJH=12.6   # GAP and RJH: measure these
CBACK=HATB-RJH-.3-2.2                                                                 # back of the cover
# ---- power board: Adafruit PowerBoost 1000C without its big USB socket, parts facing the back (maker's drawing)
PBW,PBH=36.2,22.86;RX,RY,RZ=XI-.7-PBW/2,71.75,-13.2
BAT=(79.,55.8,10.9);RIB=.8;BW=(60.5,50.5,7.6)                                                 # battery bay, and the battery: Adafruit 328. A 5000 mAh one up to 77.5 x 55.5 x 10 fits without the spacer
FRAME=(STAND-2.4,STAND)
def box(x0,x1,y0,y1,z0,z1):return cq.Workplane('XY').box(x1-x0,y1-y0,z1-z0,centered=False).translate((x0,y0,z0))
def cbox(x,y,z0,z1,w,h,r=0):
    b=cq.Workplane('XY').workplane(offset=z0).center(x,y).rect(w,h).extrude(z1-z0);return b.edges('|Z').fillet(r) if r else b
def rod(x,y,z0,z1,d):return cq.Workplane('XY').workplane(offset=z0).center(x,y).circle(d/2).extrude(z1-z0)
def shellbox(z0,z1,inset=0):return cbox(0,H/2,z0,z1,W-2*inset,H-2*inset,R-inset)
def sidehole(wall,u,z,du,dz,deep=8,r=.8):
    """An opening in the left, right, top or bottom wall. u runs along the wall."""
    b=cq.Workplane('XY').box(deep,du,dz).edges('|X').fillet(min(r,du/2-.01,dz/2-.01))
    if wall in'LR':return b.translate((W/2*(1 if wall=='R' else -1),u,z))
    return b.rotate((0,0,0),(0,0,1),90).translate((u,H if wall=='T' else 0,z))
JOIN=[(-43.2,80.),(43.2,80.)];EAR=(-10.9,-8.5)    # frame to front shell, M2.5
BODYS=[(42.6,97.)]                                # back to frame, M3 into a brass insert
COVS=[(-42.8,110.6),(42.6,111.6)]                  # cover: the first goes into the back, the second into the frame
SIDE=[('T',38.),('R',125.),('L',108.5)];SZ=-7.3   # M2 screws through the front shell's wall into the frame
TOPS=30.;TOPZ=-12.                                # M2.5 through the cover's top wall into the frame
SWY,SWZ=67.6,-16.;GPY,GPZ=89.3,-17.4              # power switch and the outside pins, both on the left wall
SPX,SPY=23.5,94.6;IRX=(24.5,32.5);BAYH=8.9        # speaker, infrared, half width of the disk bay
STEPS=[]
def front(steps=False):
    log=[] 
    def s(name,b):
        if steps:log.append((name,b))
        return b
    b=s('Start with a block',shellbox(SPLIT,0))
    b=s('Round the front edge',b.faces('>Z').edges().fillet(2.2))
    b=s('Hollow it out',b.cut(shellbox(SPLIT-1,-FACE,WALL)))
    b=b.cut(cbox(0,GY,SPLIT-1,-LIP,GW+.6,GH+.6,3.2));b=s('Cut the window for the screen',b.cut(cbox(0,GY,-LIP-.1,1,86.5,55.6,3)))
    wx0,wx1=kx(11.2),kx(84.1);well=cbox((wx0+wx1)/2,KY,-5.7,-.5,wx1-wx0+2.8,53.6,4)
    b=b.union(well);b=b.cut(cq.Workplane('XY').workplane(offset=-4.3).center((wx0+wx1)/2,KY).sketch().rect(wx1-wx0-.4,50.6).vertices().fillet(3).finalize().extrude(4.4,taper=-14))
    for v,u,n in KEYROWS:b=b.cut(cbox(kx(u+(n-1)*KP/2),ky(v),-7,-3,n*KP+1.1,7.7,1))
    b=s('Sink the keyboard, so it can\'t be pressed in a pocket',b)
    for x in BX:b=b.cut(cbox(x,BY,-4,1,11.5,18.7,2.4))
    b=b.cut(cross(DX,BY,-4,1,21.4,8.0));b=s('Cut holes for the big buttons',b)
    for x,y in [(sx*39-1*0+KX,KY+sy*24) for sx in(-1,1) for sy in(-1,1)]:b=b.union(rod(x,y,KPCB,-4.5 if x>0 else -FACE+.1,4.6)).cut(rod(x,y,KPCB-1,-4.9,1.7))
    for x in(-37.6,37.6):
        for sy in(-1,1):b=b.union(rod(x,BY+sy*8.9,BPCB,-FACE+.1,4.4)).cut(rod(x,BY+sy*8.9,BPCB-1,-FACE-.9,1.7))
    for x,y in JOIN:b=b.union(rod(x,y,EAR[1],-FACE+.1,5.8)).cut(rod(x,y,EAR[1]-1,-FACE-.9,2.1))
    b=s('Add posts for the screws',b.intersect(shellbox(FRAME[1],1)))
    for w,u in SIDE:b=b.cut(hole_side(w,u,2.3,SZ)).cut(hole_side(w,u,4.1,SZ,1.0))
    for x in(-30,30):b=b.cut(cbox(x,1.6,SPLIT-1,SPLIT+2.6,14.6,1.9))
    for i in range(5):b=b.cut(cbox(-41.6+i*3.4,KY-19,-1,1,1.5,9,.7))
    b=b.cut(cq.Workplane('XY').workplane(offset=-.5).center(-34.8,KY+8).transformed(rotate=(0,0,90)).text('NEVER CODE',5.4,1,font='DejaVu Sans',kind='bold'))
    s('Cut side screw holes, grip lines and the name',b)
    return log if steps else b
def hole_side(w,u,d,z,deep=8):
    """A screw hole that starts at the outside face and goes in by deep."""
    c=cq.Workplane('YZ').circle(d/2).extrude(deep+2).translate((-deep,0,0))
    if w=='R':return c.translate((W/2,u,z))
    if w=='L':return c.mirror('YZ').translate((-W/2,u,z))
    return c.rotate((0,0,0),(0,0,1),90).translate((u,H,z))
def cross(x,y,z0,z1,l,a,r=1.6):return cbox(x,y,z0,z1,l,a,r).union(cbox(x,y,z0,z1,a,l,r))
def frame():
    """The skeleton: the screen screws to it, and so do the back and the cover."""
    z0,z1=FRAME;y0=84.6;b=box(-XI+.3,XI-.3,y0,112.6,z0,z1).union(box(21.5,XI-.3,112,H-WALL-.3,z0,z1))
    b=b.cut(box(-29,17,95.5,104,z0-1,z1+1)).cut(box(25,35.4,113,132,z0-1,z1+1))
    for x,y in JOIN:                                                            # two ears that step forward over the power board
        a,c=sorted((x/abs(x)*40.3,x/abs(x)*(XI-.3)));b=b.union(box(a,c,y-3.2,y0+4,*EAR)).union(box(a,c,y0,y0+4,z0,EAR[1])).cut(rod(x,y,z0-1,0,2.9))
    for x,y in LH:
        if not(x<20 and y>113):b=b.union(rod(x,y,z0,z1,7.4)).cut(rod(x,y,z0-1,z1+1,3.3))
    for x,y in BODYS+COVS[1:]:b=b.union(rod(x,y,z0-2.6,z1,7.4)).cut(rod(x,y,z0-3,z1+1,4.0))
    for w,u in SIDE:
        t=box(XI-2.5,XI-.1,u-4,u+4,z0,SZ+2.1) if w=='R' else box(-XI+.1,-XI+2.5,u-4,u+4,z0,SZ+2.1) if w=='L' else box(u-3.5,u+3.5,H-WALL-2.5,H-WALL-.1,z0,SZ+2.1)
        b=b.union(t).cut(hole_side(w,u,1.6,SZ))
    b=b.union(box(TOPS-4,TOPS+4,H-WALL-8,H-WALL-.3,z0,-9.9)).cut(hole_side('T',TOPS,2.1,TOPZ,10))
    return b.intersect(shellbox(-30,0,WALL+.1))
def back():
    b=shellbox(BACK,SPLIT);b=b.faces('<Z').edges().fillet(2.2);b=b.cut(shellbox(BACK+2.2,SPLIT+1,WALL)).cut(box(-60,60,SEAM,160,BACK-1,1))
    b=b.union(box(-XI+.25,XI-.25,SEAM-2.2,SEAM+2.4,BACK+2.2,BACK+4.2))                                   # ledge the cover sits over
    bx,by,bz=BAT;y0=WALL+.1
    for x0,x1,ya,yb in((-bx/2-1.3,-bx/2,y0,y0+by),(bx/2,bx/2+1.3,y0,y0+by),(-bx/2-1.3,bx/2+1.3,y0+by,y0+by+RIB)):b=b.union(box(x0,x1,ya,yb,BACK+2.2,BACK+2.2+bz))
    b=b.cut(box(-8,6,y0+by-.1,y0+by+1.4,BACK+6,0))
    for x,y in BODYS:b=b.union(rod(x,y,BACK+1,FRAME[0]-2.6-.1,7.4)).cut(rod(x,y,BACK-1,0,3.3)).cut(rod(x,y,BACK-1,BACK+5,6.2))
    x,y=COVS[1];b=b.cut(rod(x,y,BACK+2.1,0,8).intersect(box(0,60,SEAM-.1,160,-60,0)))
    x,y=COVS[0];b=b.union(box(-XI,x+3.7,SEAM-2.2,113.,BACK+2.2,BACK+6.6)).cut(rod(x,y,BACK,BACK+7,4.0))
    for dx,dy in PBH2:b=b.union(rod(RX+dx,RY+dy,BACK+1,RZ-1.65,4.4)).cut(rod(RX+dx,RY+dy,BACK+2.4,0,1.7))       # two M2 screws
    b=b.union(box(RX-PBW/2-1.4,RX-PBW/2+1,RY-3.5,RY+3.5,BACK+1,RZ-1.65))                                      # and a rest under the far end
    b=b.cut(sidehole('R',RY,RZ-1.6-1.35,8.6,3.6,r=.8)).cut(sidehole('R',RY,RZ-1.6-1.35,12,8,deep=2.8,r=1.5))    # micro USB, for charging
    b=b.cut(sidehole('L',GPY,GPZ,26.2,5.9,r=.3))                                                   # GPIO socket
    b=b.cut(sidehole('L',SWY,SWZ,13.6,9.0,r=.3))                                                       # power switch
    for i in range(-3,4):
        for j in range(-2,3):b=b.cut(rod(SPX-.9+i*3.6+(j%2)*1.8,SPY+j*3.1,BACK-1,BACK+3,2))                # speaker holes
    for dx,dy in((11.9,-10.3),(8.3,-10.3),(12.7,9.3),(-15.7,-10.)):b=b.cut(rod(RX+dx,RY+dy,BACK-1,BACK+1.7,2.4))   # thin spots: two charging lights, low battery, power
    for x in(-30,30):b=b.union(cbox(x,1.6,SPLIT-.1,SPLIT+2.3,14,1.5))
    return b
PBH2=[(PBW/2-2.6,-8.83),(PBW/2-2.6,8.83)]
SPACER=16.6
def battery_spacer():
    """Fills the battery space beside the 50 x 60 mm battery. Leave it out for a 5000 mAh one."""
    x=BAT[0]/2-.4;b=box(-x,-x+SPACER,WALL+.5,WALL+BAT[1]-.3,BACK+2.3,BACK+12.3);return b.cut(box(-x+1.6,-x+SPACER-1.6,WALL+2.1,WALL+BAT[1]-1.9,BACK+3.9,BACK+13))
def rodY(x,y0,y1,z,d):return cq.Workplane('XZ').circle(d/2).extrude(-(y1-y0)).translate((x,y0,z))
def cover():
    b=shellbox(CBACK,SPLIT).cut(box(-60,60,-5,SEAM+.15,CBACK-1,1));b=b.faces('<Z').edges().fillet(2.2)
    b=b.cut(shellbox(CBACK+2.2,SPLIT+1,WALL).intersect(box(-60,60,SEAM+.15+WALL,160,-60,1))).cut(box(-XI,XI,SEAM-1,SEAM+5,BACK+.1+.1,1))
    for i in range(6):b=b.cut(cbox(-25+i*6,119,CBACK-1,CBACK+3,2.2,16,1))                                # air for the processor
    hx,hy=PIX,PIY
    for dx in(3.5,61.5):
        for dy in(3.5,26.5):b=b.union(rod(hx+dx,hy-dy,CBACK+1,HATB,5.6)).cut(rod(hx+dx,hy-dy,CBACK+3,0,2.1))
    b=b.cut(sidehole('T',PIX+12.4,PIZ+1.65,11.9,4.2)).cut(sidehole('T',PIX+12.4,PIZ+1.65,14.5,7.5,deep=2.2,r=1.5))
    b=b.cut(sidehole('T',PIX+22.9,HATB-RJH/2+.4,16.9,RJH+1.1,r=.4)).cut(sidehole('T',PIX+44.7,USBZ,14.9,7.9,r=.4))
    b=b.cut(sidehole('L',PIY-14.8,USBZ,14.9,7.9,r=.4)).cut(sidehole('L',PIY-16.9,PIZ+.9,13,2.9,r=.5)).cut(cq.Workplane('XY').sphere(9).translate((-W/2-5.6,PIY-16.9,PIZ+.9)))
    ty,tz=PIY-14.8,USBZ;t=cq.Workplane('XY').box(XI-21.2+1,2*BAYH+2.6,13.6,centered=(False,True,True)).translate((21.2,ty,tz))
    b=b.union(t.intersect(box(0,XI+.5,0,H,CBACK+.5,PIZ+2))).cut(cq.Workplane('XY').box(40,2*BAYH,11.2,centered=(False,True,True)).edges('|X').fillet(1.5).translate((20,ty,tz)))  # disk bay
    for x,y in COVS[1:]:b=b.union(rod(x,y,CBACK+1,FRAME[0]-2.6-.1,7.4)).cut(rod(x,y,CBACK-1,0,3.3)).cut(rod(x,y,CBACK-1,CBACK+13,6.2))
    x,y=COVS[0];b=b.union(rod(x,y,CBACK+1,BACK+2.1,7.4).intersect(box(-60,0,SEAM+.15,113.,-60,0).union(box(-60,0,113,160,-60,-26)))).cut(rod(x,y,CBACK-1,0,3.3)).cut(rod(x,y,CBACK-1,CBACK+9,6.2))
    for x in IRX:b=b.cut(rodY(x,H-5,H+1,-16.8,5.2))                                                     # infrared
    b=b.cut(hole_side('T',TOPS,2.8,TOPZ)).intersect(shellbox(CBACK-1,SPLIT))
    return b
def battery_lid():
    bx,by,_=BAT;z=BACK+2.2+BAT[2];return box(-bx/2-1.3,bx/2+1.3,WALL+.1,WALL+.1+RIB+by,z,z+.9).cut(box(-8,6,50,70,z-1,z+2))
def key(x,letter):
    b=cbox(x,BY,-3.3,1.3,10.8,18,2.1).faces('>Z').edges().fillet(.9).union(cbox(x,BY,-3.4,-2.5,12.4,19.9,2.4))
    return b.cut(cq.Workplane('XY').workplane(offset=.7).center(x,BY).text(letter,8,2,font='DejaVu Sans',kind='bold'))
def dpad():
    b=cross(DX,BY,-3.3,1.5,20.7,7.3).faces('>Z').edges().fillet(.8).cut(cq.Workplane('XY').sphere(7).rotate((0,0,0),(1,0,0),90).translate((DX,BY,7.6)))
    return b.union(cross(DX,BY,-3.45,-2.5,22.4,9.4)).union(rod(DX,BY,BPCB+.5,-3,4))                        # center post, so it tips instead of sinking
# ---- stand-ins for the real parts: outside sizes only
def parts():
    P={}
    lcd=cbox(0,GY,-LIP-1.1,-LIP,GW,GH,7).union(cbox(0,GY,LCDPCB+1.6,-LIP-1,AW+5,AH+6)).union(cbox(PX,GY+PY,LCDPCB,LCDPCB+1.6,PW,PH,3))
    for x,y in LH:lcd=lcd.union(rod(x,y,STAND,LCDPCB,5))
    P['screen']=lcd
    kb=cbox(KX,KY,KPCB-1,KPCB,84,54,3)
    for v,u,n in KEYROWS:
        for i in range(n):kb=kb.union(cbox(kx(u+i*KP),ky(v),KPCB,KPCB+3.,6,6)).union(rod(kx(u+i*KP),ky(v),KPCB+3,KPCB+3.9,5.2))
    kb=kb.union(box(kx(-.7),kx(6.6),KY-4.4,KY+4.6,KPCB,KPCB+3.3)).union(box(kx(-.3),kx(7.4),KY-19.5,KY-8.2,KPCB,KPCB+5.15))
    for sx in(-1,1):
        for sy in(-1,1):kb=kb.cut(rod(KX+sx*39,KY+sy*24,-20,0,2.2))
    P['keyboard']=kb
    bb=cbox(0,BY,BPCB-1.6,BPCB,80,22.86)
    for x,y in [(x,BY) for x in BX]+[(DX+DO,BY),(DX-DO,BY),(DX,BY+DO),(DX,BY-DO)]:bb=bb.union(cbox(x,y,BPCB,BPCB+3.5,6,6)).union(rod(x,y,BPCB+3.5,BPCB+5,3.4))
    P['buttonboard']=bb
    pcb=lambda z:cbox(PIX+32.5,PIY-15,z-1.4,z,65,30,3)
    pi=pcb(PIZ).union(box(PIX+6.8,PIX+18,PIY-6.9,PIY+.5,PIZ,PIZ+3.3)).union(box(PIX+37.5,PIX+45.3,PIY-4.6,PIY+.8,PIZ,PIZ+2.6)).union(box(PIX+50.1,PIX+57.9,PIY-4.6,PIY+.8,PIZ,PIZ+2.6)).union(box(PIX+1.5,PIX+13.5,PIY-23,PIY-11,PIZ,PIZ+1.5)).union(cbox(PIX+25.5,PIY-15.5,PIZ,PIZ+1,15,13)).union(box(PIX-2.2,PIX+2,PIY-22.4,PIY-11.4,PIZ+.4,PIZ+1.1))
    holes=[(PIX+a,PIY-b) for a in(3.5,61.5) for b in(3.5,26.5)]
    hat=cbox(PIX+32.5,PIY-15,HATB,HATB+1.6,65,30,3).union(box(PIX-.5,PIX+10,PIY-21.6,PIY-8,HATB-7.1,HATB)).union(box(PIX+55,PIX+65.6,PIY-21.6,PIY-8,HATB-7.1,HATB)).union(box(PIX+38.2,PIX+51.2,PIY-10,PIY+.6,HATB-7.1,HATB)).union(box(PIX+14.7,PIX+31.1,PIY-14.9,PIY+.7,HATB-RJH,HATB))
    for a in(13.8,49.9):hat=hat.union(rod(PIX+a,PIY-24.5,HATB-6,HATB,6.3))
    for x,y in holes:pi=pi.cut(rod(x,y,-40,0,2.75));hat=hat.cut(rod(x,y,-40,0,2.75))
    P['pi']=pi;P['hub']=hat
    z=RZ-1.6;e=RX+PBW/2;r=cbox(RX,RY,z,RZ,PBW,PBH,1.5).union(box(e-5.5,e+.6,RY-3.9,RY+3.9,z-2.8,z)).union(box(e-14.8,e-6.5,RY+3.1,RY+PBH/2,z-5.9,z)).union(box(e-27.5,e-21.6,RY+1.6,RY+7.2,z-4,z)).union(box(e-31,e-6.5,RY-9,RY+3,z-1.6,z))
    for dx,dy in PBH2:r=r.cut(rod(RX+dx,RY+dy,-40,0,2.9))
    P['power']=r
    P['battery']=cbox(BAT[0]/2-.5-BW[0]/2,WALL+.6+BW[1]/2,BACK+2.3,BACK+2.3+BW[2],BW[0],BW[1],3)
    P['speaker']=cbox(SPX,SPY,BACK+2.25,BACK+7.3,30,20,9.9)
    P['amp']=cbox(30.8,124.5,-19.7,-16.2,19,18)
    P['expander']=cbox(-13.5,94.2,BACK+2.3,BACK+7.3,43,18);P['gauge']=cbox(-20,74.2,BACK+2.3,BACK+9.5,25.7,20.3)
    P['gpio']=box(-W/2+.6,-W/2+9.1,GPY-12.95,GPY+12.95,GPZ-2.8,GPZ+2.8)
    P['switch']=box(-W/2-1.5,-W/2,SWY-7.5,SWY+7.5,SWZ-5.2,SWZ+5.2).union(box(-W/2,-W/2+13,SWY-6.6,SWY+6.6,SWZ-4.3,SWZ+4.3))
    for n,x in zip(('irled','irsensor'),IRX):P[n]=rodY(x,H-9.2,H-.6,-16.8,4.9)
    P['drive']=box(21,49,PIY-14.8-8,PIY-14.8+8,USBZ-4.2,USBZ+4.2)
    return P
PRINT=dict(front=front,frame=frame,back=back,cover=cover,battery_lid=battery_lid,battery_spacer=battery_spacer,dpad=dpad,key_A=lambda:key(BX[0],'A'),key_B=lambda:key(BX[1],'B'),key_X=lambda:key(BX[2],'X'),key_Y=lambda:key(BX[3],'Y'))
def check(pr,pa):
    """Every pair must not overlap. Returns the overlaps in cubic millimetres."""
    import itertools;bad=[];n=0;ok={('hub','drive'),('pi','hub')}
    A={**pr,**pa};bb={k:v.val().BoundingBox() for k,v in A.items()}
    for a,b in itertools.combinations(A,2):
        p,q=bb[a],bb[b]
        if p.xmax<=q.xmin or q.xmax<=p.xmin or p.ymax<=q.ymin or q.ymax<=p.ymin or p.zmax<=q.zmin or q.zmax<=p.zmin:continue
        n+=1;v=A[a].intersect(A[b]);vol=sum(s.Volume() for s in v.solids().vals())
        if vol>.05 and (a,b) not in ok:x=v.val().BoundingBox();bad.append((a,b,round(vol,1),[round(c,1) for c in(x.xmin,x.xmax,x.ymin,x.ymax,x.zmin,x.zmax)]))
    return n,sorted(bad,key=lambda t:-t[2])
if __name__=='__main__':
    os.makedirs('out',exist_ok=True);pr={k:f() for k,f in PRINT.items()};pa=parts();print('cover back',CBACK,'hat',HATB)
    for k,v in pr.items():print(k,'solids',v.solids().size(),'valid',v.val().isValid(),'cm3',round(sum(s.Volume() for s in v.solids().vals())/1000,1))
    n,bad=check(pr,pa);print(n,'close pairs checked,',len(bad),'overlaps')
    for b in bad:print(b)
    for k,v in {**pr,**{'part_'+k:v for k,v in pa.items()}}.items():cq.exporters.export(v,f'out/{k}.stl',tolerance=.04,angularTolerance=.15)
    for k,v in pr.items():cq.exporters.export(v,f'out/{k}.step')
