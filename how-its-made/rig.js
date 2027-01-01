// Sparky + Ohm character rig. Every frame is a pure function of (state, t).
const TAU=Math.PI*2, INK='#231b2e';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), mix=(a,b,k)=>a+(b-a)*k;
const mixc=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
const rgb=(c,a=1)=>`rgba(${c.map(v=>Math.round(cl(v,0,255))).join(',')},${a})`;
const hash=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const hsv=(h,s,v)=>{const f=n=>{const k=(n+h*6)%6;return 255*(v-v*s*Math.max(0,Math.min(k,4-k,1)))};return[f(5),f(3),f(1)]};
const W=[255,255,255],K=[25,16,34];

// ---------- moods ----------
const SBASE={col:[240,40,44],glow:.55,blink:0,hz:2,rainbow:0,flick:0,soot:0,shake:0,bounce:4,bhz:1.1,eye:1,pup:1,px:0,py:0,lid:0,low:0,browY:0,browA:.1,browD:0,smile:.8,mw:1,mopen:0,lean:0,sq:0,lx:-170,ly:-190,rx:170,ry:-190,hl:'open',hr:'open',hearts:0,sparks:0,smoke:0,cheek:0,cross:0,tear:0,rays:0};
const S={
 neutral:{},
 happy:{col:[255,70,40],glow:.8,browY:8,smile:1,mopen:.35,ly:-230,ry:-310,lx:-165,rx:165,low:.25,cheek:.7,bounce:9,bhz:1.6},
 excited:{col:[255,60,60],glow:1.05,rainbow:1,blink:.3,hz:2.4,eye:1.18,pup:1.15,browY:18,smile:1,mopen:.8,mw:1.15,lx:-165,ly:-400,rx:165,ry:-400,bounce:34,bhz:2.2,sparks:1,cheek:.5},
 idea:{col:[255,206,70],glow:1.35,eye:1.2,pup:.85,browY:22,smile:.9,mopen:.45,rx:120,ry:-440,hr:'point',lx:-150,ly:-180,hl:'fist',rays:1,px:.3,py:-.5,bounce:6},
 sad:{col:[62,82,190],glow:.12,flick:.8,eye:.95,pup:1.25,py:.55,lid:.32,browY:4,browA:-.5,smile:-.9,mw:.7,lx:-125,ly:-110,rx:125,ry:-110,hl:'fist',hr:'fist',sq:.07,bounce:1.5,bhz:.5,tear:1},
 angry:{col:[255,96,40],glow:1.4,shake:3,eye:1,pup:.7,lid:.2,browY:-10,browA:.75,smile:-.9,mopen:.5,mw:1.1,lx:-160,ly:-150,rx:160,ry:-150,hl:'fist',hr:'fist',smoke:1,lean:.05,sq:-.03,bounce:2,bhz:3},
 burnt:{col:[92,72,82],glow:0,flick:.4,soot:1,eye:1.1,pup:.45,lid:.05,browY:10,browA:-.3,smile:-.2,mw:.5,lx:-130,ly:-115,rx:130,ry:-115,smoke:.8,bounce:0},
 love:{col:[255,92,170],glow:.95,eye:1.1,pup:1.45,browY:14,browA:-.15,smile:1,mopen:.25,lx:-60,ly:-205,rx:60,ry:-205,hl:'fist',hr:'fist',cheek:1,hearts:1,low:.2,bounce:7,bhz:1.2,lean:.06},
 scared:{col:[206,232,120],glow:.35,shake:4,eye:1.3,pup:.38,browY:20,browA:-.5,smile:-.5,mopen:.35,mw:.8,lx:-85,ly:-190,rx:85,ry:-190,hl:'fist',hr:'fist',sq:.05,bounce:0},
};
const OBASE={heat:0,frost:0,wiggle:0,shake:0,bounce:2,bhz:.6,eye:1,mag:1,pup:1,px:0,py:0,lid:.42,low:0,browL:-.12,browR:.2,browYL:0,browYR:7,smile:-.35,mw:.7,mopen:0,lean:0,sq:0,lx:-150,ly:-150,rx:150,ry:-150,hl:'fist',hr:'fist',hair:0,glint:0,smoke:0,shine:0,ohms:0,cheek:0,sweat:0,snow:0,gtilt:0};
const O={
 neutral:{lx:34,ly:-215,rx:-34,ry:-200},
 smug:{lid:.52,browYR:16,browR:.3,smile:.45,glint:1,shine:.4,rx:92,ry:-318,hr:'point',lx:-125,ly:-190,lean:-.03,py:.1},
 disagree:{lid:.45,browL:.35,browR:.35,browYL:-5,browYR:-5,smile:-.8,ohms:7,rx:150,ry:-360,hr:'point',lx:-125,ly:-190,lean:.03},
 happy:{wiggle:1,lid:.3,low:.2,browL:-.1,browR:-.1,browYL:9,browYR:9,smile:.6,mw:.55,cheek:.8,shine:1,px:.8,py:-.35,lx:-105,ly:-140,rx:105,ry:-140},
 angry:{heat:1,shake:2,smoke:1,lid:.28,browL:.6,browR:.6,browYL:-8,browYR:-8,smile:-.5,mw:.85,pup:.8,lx:-135,ly:-140,rx:135,ry:-140,hair:.5},
 sad:{frost:1,snow:1,lid:.5,browL:-.5,browR:-.5,browYL:2,browYR:2,smile:-.9,mw:.6,py:.6,pup:1.15,lx:-112,ly:-105,rx:112,ry:-105,sq:.04,hair:-1,bounce:1,bhz:.4},
 amazed:{mag:1.45,lid:0,eye:1.12,pup:1.1,browL:-.15,browR:-.15,browYL:24,browYR:24,smile:.1,mw:.4,mopen:.6,hair:1,rx:142,ry:-330,hr:'open',lx:-125,ly:-190,shine:.5},
 worried:{lid:.1,pup:.6,browL:-.45,browR:-.45,browYL:12,browYR:12,smile:-.55,mw:.75,sweat:1,ohms:3,lx:-50,ly:-225,rx:50,ry:-225,hair:.4,shake:.8,gtilt:.06},
};
// colour code: brown black gold gold = 1 ohm. Every step below is a real resistor code.
const C={bk:[34,30,38],br:[122,66,28],rd:[206,44,40],or:[238,124,30],ye:[244,206,50],gn:[52,150,76],bl:[46,98,200],gd:[222,172,44],vi:[132,70,190]};
const BANDS=[[['br','bk','gd'],'1 Ω'],[['br','bk','bk'],'10 Ω'],[['br','bk','br'],'100 Ω'],[['br','bk','rd'],'1 kΩ'],[['br','bk','or'],'10 kΩ'],[['br','bk','ye'],'100 kΩ'],[['br','bk','gn'],'1 MΩ'],[['br','bk','bl'],'10 MΩ'],[['ye','vi','br'],'470 Ω']];

const easeBack=k=>{k=cl(k);const c=1.4;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};
function blend(a,b,k,dt){const o={};const e=easeBack(k),l=cl(k*1.3);
 for(const n in a){const x=a[n],y=b[n];
  o[n]=Array.isArray(x)?mixc(x,y,l):typeof x==='number'?(n==='ohms'?mix(x,y,cl(dt/1.3)):/x|y|l|r|q|lean|brow|smile|eye|mag/.test(n)&&!/col|blur|hearts|soot|rainbow|smoke/.test(n)?mix(x,y,e):mix(x,y,l)):(k>.35?y:x);}
 return o}
// track: [[time, mood, overrides, blendSeconds]]
function stateAt(who,track,t){const T=who==='s'?S:O,B=who==='s'?SBASE:OBASE;
 let cur=null;for(let i=0;i<track.length;i++){const[t0,m,ov={},d=.32]=track[i];if(t<t0&&i>0)break;const n={...B,...T[m],...ov};
  cur=cur?blend(cur,n,(t-t0)/d,t-t0):n;}
 return cur}

// ---------- primitives ----------
function line(c,pts,w,s){c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.lineWidth=w;c.strokeStyle=s;c.lineCap=c.lineJoin='round';c.stroke()}
function wire(c,path){c.lineCap=c.lineJoin='round';for(const[w,s,dx,dy]of[[21,INK,0,0],[13,'#8d99a8',0,0],[4,'#e4ebf2',-2,-2]]){c.save();c.translate(dx,dy);c.beginPath();path(c);c.lineWidth=w;c.strokeStyle=s;c.stroke();c.restore()}}
function arm(c,sx,sy,hx,hy,side,L=175){const dx=hx-sx,dy=hy-sy,d=Math.hypot(dx,dy)||1,h=Math.sqrt(Math.max(0,L*L-d*d))*.62;
 let nx=-dy/d,ny=dx/d;if(nx*side<0||(Math.abs(nx)<.15&&ny<0)){nx=-nx;ny=-ny}
 let ex=(sx+hx)/2+nx*h*1.25,ey=(sy+hy)/2+ny*h*1.25;
 const f=cl((sx*side-hx*side)/70);if(f>0){ex=mix(ex,sx+side*78,f);ey=mix(ey,Math.max(sy,hy)+34,f)}
 wire(c,c=>{c.moveTo(sx,sy);c.quadraticCurveTo(ex,ey,hx,hy)});return Math.atan2(hy-ey,hx-ex)}
function hand(c,x,y,a,type,side){c.save();c.translate(x,y);c.rotate(a);const fill='#fff4dc';
 const shape=(g)=>{ // finger strokes under palm
  const f=(x0,y0,x1,y1,w)=>{line(c,[[x0,y0],[x1,y1]],w+(g?9:0),g?INK:fill)};
  if(type==='open'){f(8,-10,31,-17,11);f(10,0,36,-1,11);f(8,10,31,15,11);f(-2,-14*side,9,-29*side,11)}
  else if(type==='point'){f(8,-9*side,45,-12*side,12);f(-3,-10*side,2,-29*side,11)}
  else f(2,-12*side,13,-15*side,11);
  c.beginPath();c.arc(3,0,g?24:19.5,0,TAU);c.fillStyle=g?INK:fill;c.fill()};
 shape(1);shape(0);
 c.beginPath();c.arc(3,0,15,.5,2.2);c.lineWidth=4;c.strokeStyle='rgba(214,170,120,.55)';c.stroke();
 if(type!=='open'){for(const q of[-6,2])line(c,[[13,q],[19,q]],2.5,'rgba(35,27,46,.5)')}
 c.restore()}
function eye(c,x,y,r,s,skin,o={}){const ry=r*s.eye*(o.blink??1);c.save();c.translate(x,y);
 if(ry<r*.14){c.restore();line(c,[[x-r*.9,y+2],[x,y+6],[x+r*.9,y+2]],6,INK);return}
 c.beginPath();c.ellipse(0,0,r*(.9+.1*s.eye),ry,0,0,TAU);c.save();c.clip();
 const g=c.createLinearGradient(0,-ry,0,ry);g.addColorStop(0,'#dfe3f2');g.addColorStop(.35,'#fff');c.fillStyle=g;c.fillRect(-60,-60,120,120);
 const px=s.px*r*.42,py=s.py*r*.38,pr=r*.5*s.pup;
 c.beginPath();c.arc(px,py,pr,0,TAU);c.fillStyle=INK;c.fill();
 c.beginPath();c.arc(px,py+pr*.25,pr*.62,0,TAU);c.fillStyle=o.iris||'#5a3f86';c.globalAlpha=.55;c.fill();c.globalAlpha=1;
 c.fillStyle='#fff';c.beginPath();c.arc(px+pr*.36,py-pr*.38,pr*.34,0,TAU);c.fill();c.beginPath();c.arc(px-pr*.38,py+pr*.4,pr*.15,0,TAU);c.fill();
 if(s.lid>0){const ly=-ry+2*ry*s.lid;c.beginPath();c.rect(-60,-80,120,80+ly);c.fillStyle=skin;c.fill();line(c,[[-60,ly],[60,ly]],5,INK)}
 if(s.low>0){c.beginPath();c.ellipse(0,ry*(2-s.low*1.4),r*1.5,ry,0,0,TAU);c.fillStyle=skin;c.fill();c.lineWidth=4;c.strokeStyle=INK;c.stroke()}
 c.restore();if(o.lw===0){c.restore();return}c.beginPath();c.ellipse(0,0,r*(.9+.1*s.eye),ry,0,0,TAU);c.lineWidth=o.lw??5.5;c.strokeStyle=INK;c.stroke();c.restore()}
function brow(c,x,y,len,a,side,w=11){c.save();c.translate(x,y);c.rotate(a*side*.62);c.beginPath();c.moveTo(-len,3);c.quadraticCurveTo(0,-10,len,3);c.lineWidth=w;c.lineCap='round';c.strokeStyle=INK;c.stroke();c.restore()}
function mouth(c,x,y,w,s,talk){const open=cl(Math.max(s.mopen*(talk?.35:1),0)+(talk?talk.o:0),0,1.15),W=w*s.mw*(talk?1+.18*(talk.w-.5):1),k=s.smile;c.save();c.translate(x,y);
 const cy=-k*w*.2,top=k*w*.34;
 if(open<.07){c.beginPath();c.moveTo(-W,cy);c.quadraticCurveTo(0,cy+k*w*.75,W,cy);c.lineWidth=7;c.lineCap='round';c.strokeStyle=INK;c.stroke();c.restore();return}
 const bot=Math.max(top+6,top*.5)+open*w*1.75;
 const lips=()=>{c.beginPath();c.moveTo(-W,cy);c.quadraticCurveTo(0,cy+top,W,cy);c.bezierCurveTo(W*1.02,cy+bot*.62,W*.5,cy+bot*.86,0,cy+bot*.86);c.bezierCurveTo(-W*.5,cy+bot*.86,-W*1.02,cy+bot*.62,-W,cy);c.closePath();};lips();
 c.save();c.clip();c.fillStyle='#5b1030';c.fillRect(-90,-90,180,220);
 c.beginPath();c.ellipse(0,cy+bot*.92,W*.62,Math.max(1,bot*.36),0,0,TAU);c.fillStyle='#f0687c';c.fill();
 c.beginPath();c.moveTo(-W,cy-6);c.quadraticCurveTo(0,cy+top-3,W,cy-6);c.lineTo(W,cy+3+open*5);c.quadraticCurveTo(0,cy+top+8+open*7,-W,cy+3+open*5);c.fillStyle='#fff';c.fill();
 c.restore();lips();c.lineWidth=6.5;c.lineJoin='round';c.strokeStyle=INK;c.stroke();c.restore()}
function glowAt(c,x,y,r,col,a){if(a<=.003)return;c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgb(col,a));g.addColorStop(.35,rgb(col,a*.42));g.addColorStop(.7,rgb(col,a*.1));g.addColorStop(1,rgb(col,0));c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()}
function smoke(c,x,y,t,amt,col=[205,205,220],seed=0){if(amt<.03)return;const rate=7,life=1.9,n0=Math.floor(t*rate);for(let i=n0-Math.ceil(life*rate);i<=n0;i++){const age=t-i/rate;if(age<0||age>life)continue;const k=age/life,r=9+38*k,px=x+(hash(i+seed)-.5)*26+Math.sin(age*3+i)*10*k,py=y-150*Math.pow(k,.85);
  const g=c.createRadialGradient(px,py,0,px,py,r);const a=amt*.6*Math.sin(Math.PI*Math.min(1,k*1.05+.05));g.addColorStop(0,rgb(col,a));g.addColorStop(.6,rgb(col,a*.55));g.addColorStop(1,rgb(col,0));c.fillStyle=g;c.fillRect(px-r,py-r,2*r,2*r)}}
function bolt(c,x,y,s,a,al){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);c.globalAlpha=al;c.beginPath();c.moveTo(5,-20);c.lineTo(-10,3);c.lineTo(-1,3);c.lineTo(-6,20);c.lineTo(11,-5);c.lineTo(1,-5);c.closePath();c.lineWidth=7;c.lineJoin='round';c.strokeStyle=INK;c.stroke();c.fillStyle='#ffe14d';c.fill();c.restore()}
function heart(c,x,y,s,al){c.save();c.translate(x,y);c.scale(s,s);c.globalAlpha=al;c.beginPath();c.moveTo(0,14);c.bezierCurveTo(-26,-4,-14,-24,0,-10);c.bezierCurveTo(14,-24,26,-4,0,14);c.lineWidth=6;c.strokeStyle=INK;c.stroke();c.fillStyle='#ff6bb0';c.fill();c.restore()}
const blinkAt=(t,seed)=>{const p=3.1+seed*.7,k=((t+seed*1.7)%p);return k<.14?Math.abs(k-.07)/.07:1};
function shadow(c,w,al=.45){c.save();c.scale(1,.16);const g=c.createRadialGradient(0,0,0,0,0,w);g.addColorStop(0,`rgba(0,0,0,${al})`);g.addColorStop(.6,`rgba(0,0,0,${al*.7})`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(-w,-w,2*w,2*w);c.restore()}

// effective light, also used by the scene to light the room and Ohm
function sparkyLight(s,t){let col=s.col,g=s.glow;
 if(s.rainbow>0)col=mixc(col,hsv((t*.55)%1,.78,1),s.rainbow);
 if(s.blink>0)g*=1-s.blink+s.blink*(.5+.5*Math.sin(t*TAU*s.hz))*1.6;
 if(s.flick>0){const q=Math.floor(t*11);g*=1-s.flick*(hash(q)>.62?.85:.15*hash(q+9))}
 return{col,g:Math.max(0,g)}}

// ---------- SPARKY: red LED. origin = feet ----------
function sparky(c,s,t,talk){const L=sparkyLight(s,t),{col,g}=L;
 const hop=Math.abs(Math.sin(t*Math.PI*s.bhz))*s.bounce,sh=s.shake?(hash(Math.floor(t*30))-.5)*2*s.shake:0;
 const sq=s.sq+(s.bounce>12?(1-hop/s.bounce)*.06:0)+Math.sin(t*2.2)*.006;
 c.save();shadow(c,150-hop*.8,.5);
 if(!COS.flat)glowAt(c,0,-280,560,col,.42*g);
 c.translate(sh,-hop);
 // legs: long anode leg has the knee, short cathode leg is straight (true of a real LED)
 const wob=hop*.25;
 wire(c,c=>{c.moveTo(-42,-135);c.lineTo(-42,-10);c.lineTo(-74,-10)});
 wire(c,c=>{c.moveTo(42,-135);c.lineTo(42,-92);c.lineTo(66+wob,-58);c.lineTo(48,-10);c.lineTo(80,-10)});
 c.save();c.translate(0,-120);c.rotate(s.lean+Math.sin(t*1.7)*.012);c.scale(1+sq*.7,1-sq);
 const ax=99,ay=-62,al=arm(c,-ax,ay,s.lx,s.ly+120,-1),ar0=()=>arm(c,ax,ay,s.rx,s.ry+120,1);
 const front=Math.abs(s.lx)<100;let ar;if(!front)ar=ar0();
 // dome
 const base=mixc(col,K,cl(.42-.42*g)),hot=mixc(base,W,cl(g*.34)),dark=mixc(base,K,.42);
 const dome=()=>{c.beginPath();c.moveTo(-100,-36);c.lineTo(-100,-190);c.bezierCurveTo(-100,-322,100,-322,100,-190);c.lineTo(100,-36);c.closePath()};
 dome();c.lineWidth=15;c.lineJoin='round';c.strokeStyle=INK;c.stroke();
 const G=c.createRadialGradient(-10,-165,10,0,-160,175);G.addColorStop(0,rgb(hot));G.addColorStop(.55,rgb(base));G.addColorStop(1,rgb(dark));c.fillStyle=G;c.fill();
 c.save();dome();c.clip();
 // lead frame showing through the plastic
 c.globalAlpha=.2;c.fillStyle=rgb(mixc(base,K,.75));
 c.beginPath();c.moveTo(-62,-30);c.lineTo(-62,-84);c.lineTo(-74,-112);c.lineTo(4,-112);c.lineTo(-22,-84);c.lineTo(-22,-30);c.fill();c.beginPath();c.moveTo(34,-30);c.lineTo(34,-112);c.lineTo(62,-100);c.lineTo(54,-30);c.fill();c.globalAlpha=1;
 // rim light + sheen
 c.beginPath();c.moveTo(80,-46);c.lineTo(80,-190);c.quadraticCurveTo(78,-262,30,-280);c.lineWidth=10;c.lineCap='round';c.strokeStyle=rgb(mixc(base,W,.35),.45);c.stroke();
 c.beginPath();c.moveTo(-76,-205);c.quadraticCurveTo(-68,-262,-24,-277);c.lineWidth=17;c.strokeStyle=`rgba(255,255,255,${.72-.3*s.soot})`;c.stroke();
 c.beginPath();c.arc(-78,-176,8,0,TAU);c.fillStyle=`rgba(255,255,255,${.65-.3*s.soot})`;c.fill();
 if(s.soot>0){for(let i=0;i<9;i++){const x=(hash(i+3)-.5)*180,y=-50-hash(i+20)*230,r=16+hash(i+40)*26;const q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(18,12,20,${.62*s.soot})`);q.addColorStop(1,'rgba(18,12,20,0)');c.fillStyle=q;c.fillRect(x-r,y-r,2*r,2*r)}}
 c.restore();
 // rim (flat on the cathode side, like the real part)
 const rim=()=>{c.beginPath();c.roundRect(-112,-40,240,46,[8,16,16,8])};rim();c.lineWidth=15;c.strokeStyle=INK;c.stroke();const R=c.createLinearGradient(0,-40,0,6);R.addColorStop(0,rgb(mixc(base,W,.18)));R.addColorStop(.45,rgb(mixc(base,K,.12)));R.addColorStop(1,rgb(mixc(base,K,.45)));c.fillStyle=R;c.fill();
 line(c,[[-98,-28],[108,-28]],5,rgb(mixc(base,W,.55),.6));
 // face
 const skin=rgb(mixc(base,K,.16)),b=blinkAt(t,.3);
 if(s.cheek>0){for(const x of[-68,68]){c.beginPath();c.ellipse(x,-122,17,10,0,0,TAU);c.fillStyle=`rgba(255,190,200,${.5*s.cheek})`;c.fill()}}
 eye(c,-38,-178,34,s,skin,{blink:b,iris:'#8a3b1d'});eye(c,38,-180,30,s,skin,{blink:b,iris:'#8a3b1d'});
 brow(c,-40,-226-s.browY,27,s.browA,1);brow(c,40,-226-s.browY,25,s.browA,-1);
 mouth(c,0,-112,42,s,talk);
 if(s.tear>.05){const k=(t*.55)%1;c.save();c.globalAlpha=s.tear*(1-k*k);c.beginPath();const tx=-56,ty=-142+k*92;c.moveTo(tx,ty-15);c.quadraticCurveTo(tx+13,ty+4,tx,ty+9);c.quadraticCurveTo(tx-13,ty+4,tx,ty-15);c.fillStyle='#8fd4ff';c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke();c.restore()}
 glowAt(c,0,-165,190,mixc(col,W,.45),.36*cl(g-.35,0,1.2));
 if(COS.s)wear[COS.s](c,t);
 if(front)ar=ar0();
 if(COS.pad){c.save();c.translate((s.lx+s.rx)/2,(s.ly+s.ry)/2+120);c.rotate(Math.sin(t*9)*.05);blob(c,c=>{c.moveTo(-46,-22);c.quadraticCurveTo(0,-30,46,-22);c.bezierCurveTo(78,-20,84,34,62,36);c.bezierCurveTo(46,38,40,14,26,12);c.lineTo(-26,12);c.bezierCurveTo(-40,14,-46,38,-62,36);c.bezierCurveTo(-84,34,-78,-20,-46,-22)},'#f3eefb',10);line(c,[[-34,-13],[-34,3]],7,INK);line(c,[[-42,-5],[-26,-5]],7,INK);for(const[x,y,k]of[[28,-10,'#ee4d5a'],[40,-2,'#3a8fe0'],[28,4,'#ffce3a']]){c.beginPath();c.arc(x,y,5,0,7);c.fillStyle=k;c.fill()}c.restore()}
 hand(c,s.lx,s.ly+120,al,s.hl,-1);hand(c,s.rx,s.ry+120,ar,s.hr,1);
 if(s.soot>.3)smoke(c,10,-300,t,s.smoke,[120,116,130]);else smoke(c,0,-300,t,s.smoke*.8,[235,225,225]);
 c.restore();
 if(s.rays>.05){for(let i=0;i<9;i++){const a=-Math.PI+i*Math.PI/8,r=235+10*Math.sin(t*6),q=s.rays*30;if(i===6)continue;line(c,[[Math.cos(a)*r,-300+Math.sin(a)*r],[Math.cos(a)*(r+q),-300+Math.sin(a)*(r+q)]],11,rgb([255,220,90],s.rays))}}
 if(s.sparks>.05)for(let i=0;i<5;i++){const k=(t*1.3+i*.21)%1,a=-Math.PI*(.12+.76*hash(i*7+Math.floor(t*1.3+i*.21))),r=190+110*k;bolt(c,Math.cos(a)*r,-260+Math.sin(a)*r,1.15,a+1.6,s.sparks*Math.sin(Math.PI*k))}
 if(s.hearts>.05)for(let i=0;i<4;i++){const k=(t*.6+i*.25)%1;heart(c,(i-1.5)*62+Math.sin(t*3+i*2)*12,-400-120*k,.8+.6*k,s.hearts*Math.sin(Math.PI*k))}
 c.restore();return L}

// ---------- OHM: one-ohm resistor. origin = feet ----------
function ohm(c,s,t,talk,light,font){
 const hop=Math.abs(Math.sin(t*Math.PI*s.bhz))*s.bounce,sh=(s.shake?(hash(Math.floor(t*30)+5)-.5)*2*s.shake:0),wg=s.wiggle*Math.sin(t*TAU*2.6);
 c.save();shadow(c,140,.5);if(s.heat>0&&!COS.flat)glowAt(c,0,-290,430,[255,84,20],.5*s.heat*(.9+.1*Math.sin(t*9)));if(s.frost>0&&!COS.flat)glowAt(c,0,-290,360,[90,170,255],.2*s.frost);
 c.translate(sh,-hop);
 for(const d of[-1,1])wire(c,c=>{const kx=d*38+wg*26+d*Math.abs(wg)*8;c.moveTo(d*36,-120);c.quadraticCurveTo(kx+wg*12,-62,d*38-wg*6,-10-(wg*d>0?wg*d*14:0));c.lineTo(d*72-wg*6,-10-(wg*d>0?wg*d*22:0))});
 c.save();c.translate(0,-108);c.rotate(s.lean-wg*.035+Math.sin(t*1.1)*.006);c.scale(1+s.sq*.7,1-s.sq+Math.sin(t*1.8)*.004);
 // top lead = one stubborn hair
 const h=s.hair,hw=Math.sin(t*3)*2;wire(c,c=>{c.moveTo(0,-385);if(h>=0){c.quadraticCurveTo(0,-412-22*h,mix(20,2,h)+hw,mix(-414,-440,h));c.quadraticCurveTo(mix(38,4,h)+hw,mix(-414,-452,h),mix(38,3,h)+hw,mix(-396,-462,h))}else{c.quadraticCurveTo(4,-406,28,-402);c.quadraticCurveTo(56,-396,58+hw,-370)}});
 const ax=78,ay=-185,al=arm(c,-ax,ay,s.lx,s.ly+108,-1,200),front=Math.abs(s.rx)<100;let ar;const ar0=()=>arm(c,ax,ay,s.rx,s.ry+108,1,200);if(!front)ar=ar0();
 let skin=[233,198,140];skin=mixc(skin,[255,92,36],s.heat*.72);skin=mixc(skin,[150,196,232],s.frost*.55);
 const body=()=>{c.beginPath();c.moveTo(-66,-392);c.lineTo(66,-392);c.bezierCurveTo(108,-392,108,-318,90,-286);c.bezierCurveTo(80,-262,80,-126,90,-104);c.bezierCurveTo(108,-72,108,0,66,0);c.lineTo(-66,0);c.bezierCurveTo(-108,0,-108,-72,-90,-104);c.bezierCurveTo(-80,-126,-80,-262,-90,-286);c.bezierCurveTo(-108,-318,-108,-392,-66,-392);c.closePath()};
 body();c.lineWidth=15;c.lineJoin='round';c.strokeStyle=INK;c.stroke();
 const G=c.createLinearGradient(-104,0,104,0);G.addColorStop(0,rgb(mixc(skin,K,.34)));G.addColorStop(.22,rgb(mixc(skin,W,.2)));G.addColorStop(.55,rgb(skin));G.addColorStop(1,rgb(mixc(skin,K,.42)));c.fillStyle=G;c.fill();
 c.save();body();c.clip();
 // bands
 const special=s.ohms>=7.99,idx=special?8:Math.round(cl(s.ohms,0,7)),cols=[...BANDS[idx][0],'gd'],ys=[-176,-138,-100,-34],roll=special?0:Math.abs(s.ohms-idx);
 cols.forEach((k,i)=>{const y=ys[i],hh=i===3?20:25,cc=C[k],p=()=>{c.beginPath();c.moveTo(-120,y-hh/2);c.quadraticCurveTo(0,y-hh/2+15,120,y-hh/2);c.lineTo(120,y+hh/2);c.quadraticCurveTo(0,y+hh/2+15,-120,y+hh/2);c.closePath()};
  p();const g=c.createLinearGradient(-100,0,100,0);g.addColorStop(0,rgb(mixc(cc,K,.45)));g.addColorStop(.25,rgb(mixc(cc,W,.25)));g.addColorStop(.6,rgb(cc));g.addColorStop(1,rgb(mixc(cc,K,.5)));c.fillStyle=g;c.fill();
  if(i===2&&roll>.05){c.fillStyle=`rgba(255,255,255,${roll*1.1})`;c.fill()}
  if(s.shine>.02&&k==='gd'){const q=((t*.7+i*.13)%1.4)*260-160;const z=c.createLinearGradient(q-34,0,q+34,0);z.addColorStop(0,'rgba(255,255,255,0)');z.addColorStop(.5,`rgba(255,255,230,${.9*s.shine})`);z.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=z;c.fill()}});
 // sheen, heat from below, frost from above, Sparky's light from the side
 c.beginPath();c.moveTo(-78,-352);c.quadraticCurveTo(-86,-322,-70,-284);c.quadraticCurveTo(-60,-200,-70,-100);c.lineWidth=9;c.lineCap='round';c.strokeStyle='rgba(255,255,255,.38)';c.stroke();
 if(s.heat>0){const q=c.createLinearGradient(0,0,0,-392);q.addColorStop(0,`rgba(255,232,120,${.55*s.heat})`);q.addColorStop(.5,`rgba(255,70,20,${.12*s.heat})`);q.addColorStop(1,`rgba(255,50,10,${.45*s.heat})`);c.fillStyle=q;c.fillRect(-120,-400,240,410)}
 if(s.frost>0){const q=c.createLinearGradient(0,-392,0,-290);q.addColorStop(0,`rgba(240,250,255,${.95*s.frost})`);q.addColorStop(1,'rgba(240,250,255,0)');c.fillStyle=q;c.fillRect(-120,-400,240,120)}
 if(light&&light.g>.02){const q=c.createLinearGradient(-105,0,20,0);q.addColorStop(0,rgb(light.col,cl(.55*light.g*(light.near??1),0,.8)));q.addColorStop(1,rgb(light.col,0));c.fillStyle=q;c.fillRect(-120,-400,240,410)}
 c.restore();
 if(s.frost>.1){for(const[x,l]of[[-60,26],[-34,40],[-8,22],[42,34],[66,24]]){c.beginPath();c.moveTo(x-9,-388);c.lineTo(x+9,-388);c.lineTo(x,-388+l*s.frost);c.closePath();c.fillStyle='#e9f7ff';c.fill();c.lineWidth=3;c.strokeStyle='#6fa9d6';c.stroke()}}
 // face
 const sk=rgb(mixc(skin,K,.13)),b=blinkAt(t,.9),R=33*s.mag;
 if(s.cheek>0)for(const x of[-62,62]){c.beginPath();c.ellipse(x,-262,15,9,0,0,TAU);c.fillStyle=`rgba(240,100,100,${.5*s.cheek})`;c.fill()}
 brow(c,-40,-352-s.browYL-(s.mag-1)*18,28,s.browL,1,12);brow(c,40,-352-s.browYR-(s.mag-1)*18,28,s.browR,-1,12);
 mouth(c,0,-228,34,s,talk);
 c.save();c.translate(0,-304);c.rotate(s.gtilt);
 const gx=40+(s.mag-1)*16;for(const d of[-1,1]){eye(c,d*gx,0,R-3,s,sk,{blink:b,iris:'#2f6f73',lw:0});c.beginPath();c.arc(d*gx,0,R,0,TAU);c.lineWidth=9;c.strokeStyle=INK;c.stroke();c.lineWidth=3;c.strokeStyle='#6d6480';c.stroke();
  c.save();c.beginPath();c.arc(d*gx,0,R-4,0,TAU);c.clip();c.fillStyle='rgba(255,255,255,.2)';c.beginPath();c.moveTo(d*gx-R,R*.1);c.lineTo(d*gx-R*.1,-R);c.lineTo(d*gx+R*.3,-R);c.lineTo(d*gx-R,R*.6);c.fill();
  if(s.glint>.02){const q=((t*.8)%1.6)*3*R-2*R;c.fillStyle=`rgba(255,255,255,${.9*s.glint})`;c.beginPath();c.moveTo(d*gx+q-14,R);c.lineTo(d*gx+q+12,-R);c.lineTo(d*gx+q+34,-R);c.lineTo(d*gx+q+8,R);c.fill()}c.restore()}
 const br=gx-R;c.beginPath();c.moveTo(-br-1,-3);c.quadraticCurveTo(0,-13,br+1,-3);c.lineWidth=8;c.strokeStyle=INK;c.stroke();
 if(s.glint>.4){const p=Math.pow(Math.max(0,Math.sin(((t*.8)%1.6)*2)),6),x=gx+R*.7,y=-R*.75;c.save();c.translate(x,y);c.scale(p,p);c.fillStyle='#fff';c.beginPath();for(let i=0;i<8;i++){const r=i%2?7:34,a=i*Math.PI/4;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.fill();c.restore()}
 c.restore();
 if(s.sweat>.05){const k=(t*.8)%1;c.save();c.globalAlpha=s.sweat*(1-k);c.beginPath();const tx=84,ty=-352+k*70;c.moveTo(tx,ty-17);c.quadraticCurveTo(tx+14,ty+4,tx,ty+10);c.quadraticCurveTo(tx-14,ty+4,tx,ty-17);c.fillStyle='#8fd4ff';c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke();c.restore()}
 if(COS.o)wear[COS.o](c,t);
 if(front)ar=ar0();
 if(COS.padO){c.save();c.translate((s.lx+s.rx)/2,(s.ly+s.ry)/2+108);c.rotate(Math.sin(t*9)*.05);blob(c,c=>{c.moveTo(-46,-22);c.quadraticCurveTo(0,-30,46,-22);c.bezierCurveTo(78,-20,84,34,62,36);c.bezierCurveTo(46,38,40,14,26,12);c.lineTo(-26,12);c.bezierCurveTo(-40,14,-46,38,-62,36);c.bezierCurveTo(-84,34,-78,-20,-46,-22)},'#f3eefb',10);line(c,[[-34,-13],[-34,3]],7,INK);line(c,[[-42,-5],[-26,-5]],7,INK);for(const[x,y,k]of[[28,-10,'#ee4d5a'],[40,-2,'#3a8fe0'],[28,4,'#ffce3a']]){c.beginPath();c.arc(x,y,5,0,7);c.fillStyle=k;c.fill()}c.restore()}
 if(COS.cup){c.save();c.translate(s.lx-4,s.ly+108-10);c.rotate(s.tilt||0);c.beginPath();c.arc(-34,-8,14,0,7);c.lineWidth=17;c.strokeStyle=INK;c.stroke();c.lineWidth=7;c.strokeStyle='#fff';c.stroke();blob(c,c=>{c.moveTo(-34,-34);c.lineTo(34,-34);c.bezierCurveTo(34,14,18,20,0,20);c.bezierCurveTo(-18,20,-34,14,-34,-34);c.closePath()},'#ffffff',9);c.fillStyle='#8a4a1c';c.beginPath();c.ellipse(0,-32,29,5,0,0,7);c.fill();c.strokeStyle='#4f8fd0';c.lineWidth=5;c.beginPath();c.moveTo(-30,-16);c.quadraticCurveTo(0,-8,30,-16);c.stroke();blob(c,c=>c.ellipse(0,26,48,8,0,0,7),'#fff',8);c.restore();if(!(s.tilt>.05))smoke(c,s.lx-4,s.ly+60,t,.35,[255,255,255],9)}
 hand(c,s.lx,s.ly+108+16,al,s.hl,-1);hand(c,s.rx,s.ry+108,ar,s.hr,1);
 smoke(c,0,-400,t,s.smoke,[225,215,215],50);
 // resistance read-out appears only when he is resisting
 const ra=cl(s.ohms*1.5);if(ra>.02){c.save();c.globalAlpha=ra;c.translate(0,-505);c.beginPath();c.roundRect(-92,-34,184,64,14);c.fillStyle='#10231d';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke();c.lineWidth=2.5;c.strokeStyle='#49e09a';c.stroke();c.fillStyle='#6dffb8';c.font=`700 40px "${font||'Inter'}"`;c.textAlign='center';c.textBaseline='middle';c.fillText(BANDS[idx][1],0,0);c.restore()}
 c.restore();
 if(s.snow>.05)for(let i=0;i<9;i++){const k=(t*.35+hash(i))%1,x=(hash(i+60)-.5)*300+Math.sin(t*1.5+i)*14;c.beginPath();c.arc(x,-540+k*520,4+3*hash(i+9),0,TAU);c.fillStyle=`rgba(235,247,255,${s.snow*Math.sin(Math.PI*k)})`;c.fill()}
 c.restore()}

// ---------- costumes (client video). Set COS.s / COS.o before drawing ----------
const COS={s:null,o:null,pad:0,padO:0,cup:0};
const blob=(c,f,fill,w=11)=>{c.beginPath();f(c);c.lineWidth=w;c.lineJoin=c.lineCap='round';c.strokeStyle=INK;c.stroke();c.fillStyle=fill;c.fill()};
const beret=(c,x,y,r,col)=>{c.save();c.translate(x,y);c.rotate(r);line(c,[[4,-46],[10,-64]],15,INK);line(c,[[4,-46],[10,-64]],6,col);blob(c,c=>{c.moveTo(-78,2);c.bezierCurveTo(-118,-28,-70,-62,0,-58);c.bezierCurveTo(74,-60,104,-24,72,4);c.quadraticCurveTo(0,22,-78,2)},col);c.beginPath();c.moveTo(-66,-22);c.quadraticCurveTo(-30,-46,18,-46);c.lineWidth=7;c.strokeStyle='rgba(255,255,255,.28)';c.stroke();c.restore()};
const tash=(c,x,y,k,col,r=0)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);blob(c,c=>{c.moveTo(0,-10);c.bezierCurveTo(-18,-26,-46,-16,-62,4);c.quadraticCurveTo(-72,14,-86,2);c.bezierCurveTo(-82,34,-40,34,0,10);c.bezierCurveTo(40,34,82,34,86,2);c.quadraticCurveTo(72,14,62,4);c.bezierCurveTo(46,-16,18,-26,0,-10);c.closePath()},col,10);c.restore()};
const wear={
 watch(c){c.save();c.translate(2,-246);c.rotate(-.05);blob(c,c=>{c.moveTo(-96,8);c.bezierCurveTo(-112,-50,-40,-74,14,-64);c.bezierCurveTo(74,-58,104,-26,98,6);c.quadraticCurveTo(0,-14,-96,8)},'#6f7f5c');blob(c,c=>{c.moveTo(-98,6);c.quadraticCurveTo(-40,-14,18,-6);c.quadraticCurveTo(-30,26,-116,26);c.quadraticCurveTo(-124,14,-98,6)},'#58684a');c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=4;for(const x of[-40,0,40]){c.beginPath();c.moveTo(x,-58);c.lineTo(x+14,-12);c.stroke()}c.restore();tash(c,0,-128,.92,'#f4efe6')},
 sauce(c,t){c.save();c.translate(0,-250);blob(c,c=>{c.moveTo(-92,8);c.bezierCurveTo(-92,-62,92,-62,92,8);c.quadraticCurveTo(0,-14,-92,8)},'#19b36b');blob(c,c=>{c.moveTo(78,-6);c.quadraticCurveTo(136,-14,154,6);c.quadraticCurveTo(130,18,84,12);c.closePath()},'#0f8a50');c.beginPath();c.arc(0,-46,8,0,7);c.fillStyle='#0f8a50';c.fill();c.restore();
  for(const d of[-1,1])blob(c,c=>{c.roundRect(d*40-36,-206,72,48,[10,10,24,24])},'#1a1420',10);line(c,[[-8,-196],[8,-196]],13,INK);for(const d of[-1,1]){c.beginPath();c.roundRect(d*40-36,-206,72,48,[10,10,24,24]);c.lineWidth=5;c.strokeStyle='#ffce3a';c.stroke()}line(c,[[-8,-196],[8,-196]],5,'#ffce3a');const q=((t*.6)%2)*110-60;c.save();c.beginPath();for(const d of[-1,1])c.roundRect(d*40-31,-201,62,38,[8,8,20,20]);c.clip();c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.moveTo(q-50,-150);c.lineTo(q-20,-210);c.lineTo(q,-210);c.lineTo(q-30,-150);c.fill();c.restore();
  c.beginPath();c.moveTo(-96,-64);c.quadraticCurveTo(0,20,96,-64);c.lineWidth=17;c.strokeStyle=INK;c.stroke();c.lineWidth=10;c.strokeStyle='#ffce3a';c.stroke();c.setLineDash([2,14]);c.lineWidth=5;c.strokeStyle='#a86a00';c.stroke();c.setLineDash([]);blob(c,c=>c.arc(0,-8,23,0,7),'#ffce3a',9);c.fillStyle='#a86a00';c.font='30px Bangers';c.textAlign='center';c.textBaseline='middle';c.fillText('$',0,-6)},
 inn(c){blob(c,c=>{c.moveTo(-98,-150);c.bezierCurveTo(-112,-60,-60,6,0,10);c.bezierCurveTo(60,6,112,-60,98,-150);c.bezierCurveTo(88,-128,74,-134,58,-132);c.bezierCurveTo(48,-52,-48,-52,-58,-132);c.bezierCurveTo(-74,-134,-88,-128,-98,-150)},'#f7f4ee');c.strokeStyle='rgba(120,130,150,.5)';c.lineWidth=5;for(const x of[-56,-24,14,46]){c.beginPath();c.moveTo(x,-52+Math.abs(x)*-.4);c.quadraticCurveTo(x+6,-30,x+2,-14);c.stroke()}
  c.save();c.translate(0,-250);c.rotate(.06);blob(c,c=>{c.moveTo(-94,-6);c.lineTo(-112,-52);c.quadraticCurveTo(0,-98,112,-52);c.lineTo(94,-6);c.closePath()},'#f7f4ee');blob(c,c=>c.roundRect(-94,-16,188,24,6),'#1a2c55');blob(c,c=>{c.moveTo(-86,8);c.quadraticCurveTo(0,38,86,8);c.quadraticCurveTo(0,14,-86,8)},'#11182c');c.strokeStyle='#ffce3a';c.lineWidth=7;c.beginPath();c.arc(0,-50,8,0,7);c.moveTo(0,-42);c.lineTo(0,-18);c.moveTo(-17,-32);c.quadraticCurveTo(0,-6,17,-32);c.stroke();c.restore()},
 designer(c){beret(c,16,-262,.14,'#2f55d4')},
 ohmDesigner(c){beret(c,-14,-388,-.1,'#22202c');c.save();c.translate(98,-318);c.rotate(-.35);blob(c,c=>c.rect(-6,-54,12,74),'#ffce3a',8);blob(c,c=>{c.moveTo(-6,20);c.lineTo(0,38);c.lineTo(6,20)},'#f3d9b0',7);c.restore()},
 ohmClient(c){c.save();c.translate(4,-390);c.rotate(.05);blob(c,c=>{c.moveTo(-60,0);c.bezierCurveTo(-66,-92,66,-92,60,0);c.closePath()},'#4b3a2c');blob(c,c=>c.rect(-61,-20,122,18),'#241a14',9);blob(c,c=>{c.moveTo(-100,-8);c.quadraticCurveTo(0,14,100,-8);c.quadraticCurveTo(104,10,84,12);c.quadraticCurveTo(0,26,-84,12);c.quadraticCurveTo(-104,10,-100,-8)},'#4b3a2c');c.restore();tash(c,3,-246,.56,'#4b3a2c',.09);
  c.save();c.translate(6,-46);c.rotate(-.07);blob(c,c=>c.roundRect(-52,-34,104,66,8),'#fff',9);c.fillStyle='#d8323f';c.fillRect(-48,-30,96,20);c.fillStyle='#fff';c.font='15px Inter,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('HELLO I AM A',0,-19);c.fillStyle=INK;c.font='30px Bangers';c.fillText('CLIENT',0,11);c.restore()}
};

