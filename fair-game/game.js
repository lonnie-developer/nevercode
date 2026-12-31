// A Perfectly Fair Game. Made by AI for the Never Code channel.
// Everything runs in fixed steps of 1/60 second, with no random numbers: the same inputs always give the same game.
(function(root){
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k,TAU=Math.PI*2;
const hash=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),css=(c,a=1)=>`rgba(${c.map(v=>Math.round(v)).join(',')},${a})`;
const lerpc=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k)),ease=k=>{k=cl(k);return k*k*(3-2*k)};
const GY=380,SPAWN=220,RUN=4.6,GRAV=.62,JUMP=-11.2,PW=15,PH=44;   // ground height, start, speeds, player half width and height

// ---------- the level ----------
const SIGNS=[
 [-300,'TOLD YOU.'],[350,'THE EXIT IS|ON THE LEFT.'],[640,'MIND|THE SPIKE.'],[1150,'THIS FLOOR|IS SAFE.'],[1625,'FREE|COINS.'],
 [2255,'THIS CLOUD|IS FRIENDLY.'],[2715,'CHECKPOINT.|GOOD FOR|TEN GOES.'],[3130,'WE VALUE|YOUR FEEDBACK.'],[3705,'DO NOT|JUMP.'],[4190,'THERE IS|NO MONSTER.'],[4640,'SEE?|NO MONSTER.'],
 [5005,'THIS SPRING|WORKS.'],[5240,'THIS WALL|IS PAPER.'],[5435,'STILL|FRIENDLY.'],[6010,'LEFT|IS RIGHT.'],[6560,'THIS TREE|WILL NOT MOVE.'],[6900,'THIS IS|A DOOR.'],[7790,'BACK TO|THE START.']];
const GAPS=[[2010,2130],[3440,3560],[5500,5890],[7870,7980]];                       // holes you can see
const DROPS={left:[-100,20,4],drop:[870,1030,9],cp:[2785,3010,34]};     // floors that fall: from, to, wait
const LINES={spike:['The sign did mention the spike.','It has not moved.','That one was visible.'],drop:['That was not the spike.','You did mind the spike, though.','It fell last time, too.'],
 sun:['The floor was fine.','Not a scratch on the floor.','It was getting late.'],coins:['The coins were free. Jumping is extra.','Coins are heavy.','Money weighs you down.'],
 bush:['The cloud is very upset.','Nobody mentioned the bush.','The cloud did try to wave.'],cp:['Saved. Ten goes left.','Nine goes left.','Eight goes left.','Seven goes left.','Six goes left.','Five goes left.','Four goes left.','Three goes left.','Two goes left.','One go left.','Thank you for using Checkpoint.'],
 ceiling:['You jumped.','It was only three words.'],left:['So close.','So very close.'],boo:['That was not a monster. That was Ohm.','Rude.'],gap:['Mind the gap.','That was just a hole.'],ret:['Very sensible.'],poll:['Thank you for your feedback.','Your call is important to us.'],swap:['Left is right.','It was on the sign.'],sign:['The tree did not move.','The tree has never moved.']};
const COINS=[0,1,2,3].map(i=>1766+i*26);

class Game{
 constructor(o={}){this.deaths=o.deaths||0;this.seen={};this.ev=[];this.frame=0;this.cam=0;this.reset()}
 say(e){this.ev.push([this.frame,e])}
 reset(at){
  this.p={x:at||SPAWN,y:at?290:GY,vx:0,vy:0,on:!at,face:1,run:0,coins:0,air:0,buf:0,sq:0};
  this.mode='play';this.mt=0;this.t=0;this.fall={};this.sun={s:0,t:0,x:0,y:0};this.night=0;this.got={};this.bush=0;this.sad=0;this.plate=null;this.squeak=0;
  this.boo=0;this.booed=0;this.lamps=0;this.spr=0;this.paper=0;this.cloud={x:5585,on:0};this.pet=2430;this.door={x:7060,s:0,t:0,v:0};this.swap=0;this.swapped=0;this.poll=0;this.top=0;this.exit=0;this.parts=[];this.kid=null;
  if(!at){this.cp=0;this.cpx=0;this.goes=0}else this.fall.cp=99;
 }
 die(why){if(this.mode!=='play')return;const n=this.seen[why]=(this.seen[why]||0)+1,L=LINES[why];this.msg=why==='cp'?L[Math.min(10,this.goes)]:L[(n-1)%L.length];
  this.deaths++;this.mode='dead';this.mt=0;this.why=why;this.say('die:'+why);const p=this.p;for(let i=0;i<22;i++){const a=hash(i+n)*TAU,s=2+hash(i+40)*6;this.parts.push({x:p.x,y:p.y-22,vx:Math.cos(a)*s,vy:Math.sin(a)*s-4,r:3+hash(i+9)*6,k:i%4})}}
 floorAt(x){for(const[a,b]of GAPS)if(x>a&&x<b)return 0;for(const k in DROPS){const d=DROPS[k];if(x>d[0]&&x<d[1]&&this.fall[k]>d[2])return 0}return 1}
 step(inp){this.frame++;this.t++;const p=this.p;
  for(const q of this.parts){q.x+=q.vx;q.y+=q.vy;q.vy+=.35;q.life=(q.life||0)+1}this.parts=this.parts.filter(q=>q.life<70);
  for(const k in DROPS)if(this.fall[k]!=null)this.fall[k]++;
  if(this.squeak)this.squeak--;if(this.sad)this.sad++;if(this.bush)this.bush++;if(this.paper)this.paper++;if(this.spr)this.spr++;if(this.plate)this.plate.t++;
  const s=this.sun;if(s.s===1){s.t++;s.vy+=1.05;s.y+=s.vy;this.night=cl(this.night+.02);if(s.y>GY-46){s.y=GY-46;s.s=2;s.t=0;s.vy=-9;this.say('sun');this.shake=16}}
  else if(s.s===2){s.t++;if(s.t>26){s.vy+=.5;s.y+=s.vy;s.x-=3.4}this.night=cl(this.night+.02)}
  if(this.shake)this.shake--;
  this.mt++;
  if(this.mode==='dead'){if(this.top)this.top++;const w=this.cp&&this.goes<10?22:64;if(this.why==='drop'||this.why==='coins'||this.why==='left'||this.why==='cp'||this.why==='gap'||this.why==='poll'||this.why==='swap'||this.why==='ret')p.y+=9;if(this.mt>=w&&!this.hold){if(this.cp&&this.goes<10){this.goes++;this.say('again');const g=this.goes,c=this.cpx;this.reset(c);this.goes=g;this.cp=1;this.cpx=c;this.night=1;this.sun={s:2,t:99,x:0,y:9999,vy:0}}else{this.reset();this.say('start')}}this.camera();return}
  if(this.mode==='win'){p.x+=(-420-p.x)*.08;this.camera();return}
  if(this.mode==='space'){const f=this.mt;if(f===1)this.say('boing');
   if(f<150){const k=f/150;p.y=GY-4300*(1-Math.pow(1-k,2.2));p.x=5160+6*f}
   else if(f<230){p.y=GY-4300-Math.sin((f-150)/80*Math.PI)*60;p.x=6060}
   else{if(f===230){p.x=SPAWN-0;const d=this.deaths;this.reset();this.mode='space';this.mt=230;this.deaths=d;this.cam=0}const k=(f-230)/62;p.x=SPAWN;p.y=GY-4300*(1-k*k);if(k>=1){p.y=GY;p.vy=0;p.on=true;p.sq=12;this.mode='play';this.shake=14;this.say('land');for(let i=0;i<14;i++)this.parts.push({x:p.x,y:GY-4,vx:(hash(i)-.5)*9,vy:-hash(i+5)*5,r:4+hash(i+8)*5,k:9})}}
   p.on=p.on&&this.mode==='play';this.camera();return}
  // running and jumping
  const w=((+inp.r||0)-(+inp.l||0))*(this.swap?-1:1);p.vx=mix(p.vx,w*RUN,.35);if(Math.abs(p.vx)<.1)p.vx=0;if(w)p.face=Math.sign(w);
  if(inp.j&&!this.pj)p.buf=7;this.pj=inp.j;if(p.buf)p.buf--;p.air=p.on?0:p.air+1;
  if(p.buf&&p.air<6&&!p.jumped){p.vy=JUMP+p.coins*1.4;p.on=false;p.air=9;p.buf=0;p.jumped=1;p.sq=-8;this.say('jump');
   if(p.x>3770&&p.x<4000&&!this.plate){this.plate={x:p.x+30,t:0};this.say('plate')}}
  if(!inp.j&&p.vy<-4)p.vy=mix(p.vy,-4,.35);
  p.vy=Math.min(p.vy+GRAV,15);const oy=p.y;p.x+=p.vx;p.y+=p.vy;if(p.sq)p.sq-=Math.sign(p.sq);if(p.on)p.run+=Math.abs(p.vx);
  if(p.x<-470){p.x=-470}if(p.x>8140)p.x=8140;
  const was=p.on;p.on=false;const solid=this.floorAt(p.x)||(this.floorAt(p.x-PW*.6)&&this.floorAt(p.x+PW*.6));
  if(p.vy>=0&&solid&&p.y>=GY&&oy<=GY+13){p.y=GY;p.vy=0;p.on=true}
  const c=this.cloud,cy=346+Math.sin(this.t*.05)*3;if(p.vy>=0&&Math.abs(p.x-c.x)<58&&p.y>=cy&&oy<=cy+13&&p.x>5480){p.y=cy;p.vy=0;p.on=true;if(!c.on){c.on=1;this.say('ride')}}
  if(c.on&&!c.home&&c.x<5825){c.x+=1.55;if(p.on&&p.y<GY-5)p.x+=1.55}if(c.on&&p.on&&p.y===GY&&p.x>5880)c.home=1;if(c.home&&c.x>5585)c.x-=6
  if(p.on){p.jumped=0;if(!was){this.say('step');p.sq=6}}
  // traps
  if(p.x>6080&&p.x<6380&&!this.swapped){this.swap=this.swapped=1;this.say('swap')}if(this.swap&&p.x>6380){this.swap=0;this.say('unswap')}
  if(p.x>3235&&p.x<3600){if(!this.poll)this.say('poll');this.poll++}else if(this.poll>0)this.poll=-1;
  if(p.x>6600&&!this.top){this.top=1;this.say('creak')}if(this.top){this.top++;if(this.top===24){this.say('slam');this.shake=8}if(this.top>21&&this.top<30&&p.x>6540&&p.x<6690)this.die('sign')}
  if(p.on&&p.y===GY){for(const k in DROPS){const d=DROPS[k];if(k!=='cp'&&p.x>d[0]-4&&p.x<d[1]&&this.fall[k]==null){this.fall[k]=0;this.say('crumble')}}}
  if(p.y>GY+150)this.die(p.x<100?'left':p.x<1100?'drop':p.x<2200?'coins':p.x<3060?'cp':p.x<3700?'poll':p.x>7500?'ret':this.swap?'swap':'gap');
  if(Math.abs(p.x-800)<PW+9&&p.y>GY-28)this.die('spike');
  if(p.x>1290&&!s.s&&p.x<1500){s.s=1;s.x=p.x+158;s.y=-60;s.vy=-1;this.say('sunfall')}
  if(s.s===1&&s.y>200&&Math.abs(p.x-s.x)<62||s.s===2&&s.t<26&&Math.abs(p.x-s.x)<48)if(p.x>1250)this.die('sun');
  COINS.forEach((x,i)=>{if(!this.got[i]&&Math.abs(p.x-x)<22&&p.y>GY-34){this.got[i]=1;p.coins++;this.say('coin')}});
  if(Math.abs(p.x-2520)<40&&p.y>GY-42&&!this.bush){this.bush=1;this.sad=1;this.kid=1;this.say('chomp');this.die('bush');this.parts=[]}
  if(!this.cp&&Math.abs(p.x-2860)<16&&p.y>GY-64){this.cp=1;this.cpx=2870;this.goes=0;this.fall.cp=0;this.say('check')}
  if(this.plate){const y=this.plate.y=mix(-60,250,cl(this.plate.t/9));if(Math.abs(p.x-this.plate.x)<95&&p.y-PH<y+26&&this.plate.t<120)this.die('ceiling')}
  if(Math.abs(p.x-3890)<20&&p.on&&!this.squeak&&Math.abs(p.vx)>.4&&!this.sq1){this.squeak=34;this.sq1=1;this.say('squeak')}if(Math.abs(p.x-3890)>40)this.sq1=0;
  if(p.x>4730&&!this.boo&&p.x<4900){this.boo=1;this.say('boo')}
  if(this.boo){this.boo++;if(this.boo>9&&this.boo<75&&(w||!p.on))this.die('boo');if(this.boo===100)this.say('lamps');if(this.boo>100)this.lamps=cl(this.lamps+.04)}
  if(Math.abs(p.x-5130)<PW+16&&p.y>GY-24&&!this.spr){this.spr=1;this.mode='space';this.mt=0;p.vx=0;p.on=false}
  if(p.x>5305&&!this.paper){this.paper=1;this.say('rip');for(let i=0;i<16;i++)this.parts.push({x:5312,y:GY-20-hash(i)*130,vx:2+hash(i+4)*5,vy:-3+hash(i+7)*3,r:5+hash(i+2)*8,k:8})}
  const d=this.door;if(d.s===0&&p.x>d.x-95){d.s=1;d.t=0;this.say('legs')}
  if(d.s){d.t++;if(d.s===1&&d.t>24){d.v=mix(d.v,d.x<7460?5.5:0,.12);d.x+=d.v;if(d.x>=7460&&d.v<.2){d.s=2;d.t=0;this.say('puff')}}
   else if(d.s===2&&p.x>d.x-70){d.s=3;d.t=0;this.say('legs')}else if(d.s===3){d.v=mix(d.v,d.x<7670?3.1:0,.12);d.x+=d.v;if(d.v<.15&&d.t>30&&p.x>d.x-38){d.s=4;d.t=0;this.say('open')}}}
  if(p.x<-398&&p.on){this.mode='win';this.mt=0;this.say('win')}
  this.camera()}
 camera(){const p=this.p,f=this.frac||.35,W=this.vw||960;let tx=p.x-f*W+(this.mode==='play'?0:0);if(this.mode==='dead'){this.camy=(this.camy||0)*.8;return}
  tx=p.x>60?Math.max(0,tx):p.x-(1-f)*W*.86-40+ (1-f)*W*.0;if(p.x<=60)tx=Math.max(p.x>-112?-205:-525,Math.min(0,p.x-W*.45)); // the door stays hidden until the hole is behind you

  this.cam=Math.abs(tx-this.cam)>900?tx:mix(this.cam,tx,.16);this.camy=p.y<60?p.y-60- (this.mode==='space'?120:0):0;if(this.mode!=='space')this.camy=Math.max(this.camy,-40)}
}

// ---------- drawing: everything is cut paper ----------
const DAY={sky:['#6fcbe4','#fff1c9'],hills:['#a6dcc4','#6fc59d','#3fa27e'],grass:'#69c25a',grass2:'#4ea24b',soil:['#c98a58','#a96c43','#8a5434'],ink:'#2b2338'},
NIGHT={sky:['#0e1440','#7a4c93'],hills:['#54509a','#3a3b80','#262a63'],grass:'#3f7f86',grass2:'#2d6070',soil:['#5c4670','#46345c','#33264a'],ink:'#0d0a18'};
let PAL;const pal=n=>{const q=(a,b)=>lerpc(hex(a),hex(b),n);return{sky:[0,1].map(i=>q(DAY.sky[i],NIGHT.sky[i])),hills:[0,1,2].map(i=>q(DAY.hills[i],NIGHT.hills[i])),grass:q(DAY.grass,NIGHT.grass),grass2:q(DAY.grass2,NIGHT.grass2),soil:[0,1,2].map(i=>q(DAY.soil[i],NIGHT.soil[i])),n}};
function cut(c,f,fill,d=5,a=.2){c.save();c.translate(d*.5,d);c.beginPath();f(c);c.fillStyle=`rgba(20,10,40,${a})`;c.fill();c.restore();c.beginPath();f(c);c.fillStyle=typeof fill==='string'?fill:css(fill);c.fill()}
const FONT='Gloock, Georgia, serif';
function words(c,s,x,y,px,col,al='center',st,sw=.2){c.font=`${px}px ${FONT}`;c.textAlign=al;c.textBaseline='alphabetic';if(st){c.lineJoin='round';c.lineWidth=px*sw;c.strokeStyle=st;c.strokeText(s,x,y)}c.fillStyle=col;c.fillText(s,x,y)}
function sign(c,x,s,o={}){const L=s.split('|'),px=o.px||24;c.font=`${px}px ${FONT}`;const w=Math.max(...L.map(l=>c.measureText(l).width))+30,h=L.length*(px+4)+18,y=GY-52-h;
 c.save();c.translate(x,0);cut(c,c=>c.rect(-6,GY-60,12,62),'#7d5434',4);c.rotate((hash(x)-.5)*.03);cut(c,c=>c.roundRect(-w/2,y,w,h,7),'#fffaf0',6,.28);c.strokeStyle='rgba(43,35,56,.35)';c.lineWidth=2;c.beginPath();c.roundRect(-w/2+5,y+5,w-10,h-10,4);c.stroke();L.forEach((l,i)=>words(c,l,0,y+9+px*.86+i*(px+4),px,'#2b2338'));c.restore()}
function hill(c,W,H,par,cam,y,amp,per,col,seed){const off=cam*par;cut(c,c=>{c.moveTo(-20,H);for(let x=-20;x<=W+20;x+=14){const u=(x+off)/per+seed;c.lineTo(x,y-amp*(.5+.5*Math.sin(u))-amp*.35*Math.sin(u*2.3+seed))}c.lineTo(W+20,H)},col,-6,.12)}
function cloudShape(c,s){c.moveTo(-60*s,14*s);c.bezierCurveTo(-84*s,8*s,-76*s,-26*s,-46*s,-20*s);c.bezierCurveTo(-40*s,-52*s,4*s,-54*s,12*s,-28*s);c.bezierCurveTo(34*s,-46*s,64*s,-28*s,54*s,-8*s);c.bezierCurveTo(82*s,-6*s,78*s,16*s,58*s,14*s);c.closePath()}
function friend(c,x,y,mood,t,s=1){c.save();c.translate(x,y);cut(c,c=>cloudShape(c,s),'#ffffff',7,.2);c.save();c.beginPath();cloudShape(c,s);c.clip();c.fillStyle='rgba(120,160,220,.22)';c.fillRect(-90*s,2*s,180*s,20*s);c.restore();
 c.fillStyle='#2b2338';const b=(t%190)<7?.15:1;for(const d of[-1,1]){c.beginPath();c.ellipse(d*17*s,-12*s,4*s,6*s*b,0,0,TAU);c.fill();c.fillStyle='rgba(255,120,140,.55)';c.beginPath();c.ellipse(d*30*s,-3*s,7*s,4*s,0,0,TAU);c.fill();c.fillStyle='#2b2338'}
 c.beginPath();if(mood==='sad'){c.arc(0,4*s,7*s,Math.PI*1.15,Math.PI*1.85)}else c.arc(0,-8*s,9*s,.25,Math.PI-.25);c.lineWidth=3*s;c.lineCap='round';c.strokeStyle='#2b2338';c.stroke();
 if(mood==='sad')for(const d of[-1,1]){const k=((t*.02)+(d>0?.5:0))%1;c.globalAlpha=1-k;c.fillStyle='#5fb8ef';c.beginPath();c.ellipse(d*20*s,(-2+k*44)*s,3.5*s,5.5*s,0,0,TAU);c.fill()}c.restore()}
function bushShape(c,o){c.moveTo(-44,2);c.bezierCurveTo(-60,-14,-46,-36,-30,-32);c.bezierCurveTo(-24,-56,8,-58,14,-38);c.bezierCurveTo(34,-48,54,-28,44,-14);c.bezierCurveTo(52,-6,48,2,44,2);c.closePath()}
function bush(c,x,bite,t){c.save();c.translate(x,GY);const g=css(PAL.grass2);if(!bite){cut(c,bushShape,g,5);c.fillStyle='rgba(255,255,255,.14)';c.beginPath();c.ellipse(-18,-32,13,8,-.4,0,TAU);c.fill();for(let i=0;i<4;i++){c.fillStyle='#ff7f8a';c.beginPath();c.arc(-26+i*18,-14-(i%2)*14,4,0,TAU);c.fill()}}
 else{const k=bite<10?bite/10:bite<22?1:bite<30?1-(bite-22)/8:.12+.08*Math.sin(bite*.5),s=1+.55*ease(bite/10)-(bite>30?.4:0);c.scale(s,s);cut(c,c=>{c.roundRect(-46,-14,92,18,8)},g,5);c.fillStyle='#7a1030';c.fillRect(-38,-14-40*k,76,40*k+4);c.fillStyle='#fff';for(let i=0;i<6;i++){c.beginPath();c.moveTo(-40+i*14,-12);c.lineTo(-33+i*14,-27);c.lineTo(-26+i*14,-12);c.fill()}
  c.save();c.translate(0,-12-44*k);cut(c,bushShape,g,4);c.fillStyle='#fff';for(let i=0;i<6;i++){c.beginPath();c.moveTo(-40+i*14,0);c.lineTo(-33+i*14,15);c.lineTo(-26+i*14,0);c.fill()}for(const d of[-1,1]){c.fillStyle='#fff';c.beginPath();c.arc(d*15-2,-30,9,0,TAU);c.fill();c.fillStyle='#2b2338';c.beginPath();c.arc(d*15-2+d*-2,-28,4.5,0,TAU);c.fill()}c.restore()}c.restore()}
function sun(c,x,y,r,t,face){c.save();c.translate(x,y);const g=c.createRadialGradient(0,0,r*.6,0,0,r*3);g.addColorStop(0,'rgba(255,226,120,.5)');g.addColorStop(1,'rgba(255,226,120,0)');c.fillStyle=g;c.fillRect(-r*3,-r*3,r*6,r*6);
 c.save();c.rotate(t*.006);cut(c,c=>{for(let i=0;i<24;i++){const a=i/24*TAU,q=i%2?r*1.02:r*1.3;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.closePath()},'#ffb53b',5,.15);c.restore();cut(c,c=>c.arc(0,0,r,0,TAU),'#ffd75a',4,.15);
 c.strokeStyle='#8a4a12';c.fillStyle='#8a4a12';c.lineWidth=r*.07;c.lineCap='round';if(face==='fall'){for(const d of[-1,1]){c.beginPath();c.arc(d*r*.32,-r*.14,r*.11,0,TAU);c.fill()}c.beginPath();c.ellipse(0,r*.32,r*.15,r*.2,0,0,TAU);c.fill()}else{for(const d of[-1,1]){c.beginPath();c.arc(d*r*.32,-r*.08,r*.13,Math.PI*1.1,Math.PI*1.9);c.stroke()}c.beginPath();c.arc(0,r*.08,r*.36,.3,Math.PI-.3);c.stroke()}c.restore()}
function spike(c,x,sq,h=34){c.save();c.translate(x,GY+2);if(sq){const k=Math.sin(sq*.9)*.18*sq/34;c.transform(1+Math.abs(k),0,k*2.2,1-.45*sq/34,0,0)}cut(c,c=>{c.moveTo(-19,0);c.quadraticCurveTo(-5,-h*.5,0,-h);c.quadraticCurveTo(5,-h*.5,19,0);c.closePath()},'#dfe4ee',4,.25);c.fillStyle='rgba(60,60,110,.35)';c.beginPath();c.moveTo(0,-h);c.quadraticCurveTo(5,-h*.5,19,0);c.lineTo(3,0);c.closePath();c.fill();c.restore()}
function hero(c,p,t,o={}){ // the little red LED
 const sx=1+p.sq*.02+p.coins*.045,sy=1-p.sq*.022-p.coins*.006,air=!p.on,run=p.run*.075,mv=Math.abs(p.vx)>.5;c.save();c.translate(p.x,p.y);if(o.rot)c.rotate(o.rot);c.scale(sx,sy);
 const g=c.createRadialGradient(0,-24,4,0,-24,60);g.addColorStop(0,'rgba(255,90,70,.45)');g.addColorStop(1,'rgba(255,90,70,0)');c.fillStyle=g;c.fillRect(-60,-84,120,120);
 for(const d of[-1,1]){const a=air?d*.5+.2:mv?Math.sin(run+(d>0?Math.PI:0))*.85:0,k=mv&&!air?Math.max(0,Math.cos(run+(d>0?Math.PI:0)))*4:0;c.save();c.translate(d*5.5,-13);c.rotate(-a*p.face*(air?1:1));c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(0,0);c.lineTo(0,12-k);c.lineTo(5*p.face,12-k);c.lineWidth=5.5;c.strokeStyle='#2b2338';c.stroke();c.lineWidth=2.6;c.strokeStyle='#c9d1dd';c.stroke();c.restore()}
 c.save();c.rotate(cl(p.vx*.018,-.1,.1));const y=-14;c.lineWidth=5;c.lineJoin='round';c.strokeStyle='#2b2338';c.beginPath();c.moveTo(-12,y);c.lineTo(-12,y-17);c.bezierCurveTo(-12,y-34,12,y-34,12,y-17);c.lineTo(12,y);c.closePath();c.stroke();const q=c.createRadialGradient(-2,y-15,2,0,y-14,20);q.addColorStop(0,'#ff8d78');q.addColorStop(.6,'#f2392f');q.addColorStop(1,'#b81c26');c.fillStyle=q;c.fill();
 c.beginPath();c.roundRect(-15,y-4,30,7,3);c.stroke();c.fillStyle='#d32a2c';c.fill();c.beginPath();c.moveTo(-8,y-20);c.quadraticCurveTo(-7,y-26,-2,y-27);c.lineWidth=2.4;c.lineCap='round';c.strokeStyle='rgba(255,255,255,.8)';c.stroke();
 const f=p.face*3;for(const d of[-1,1]){c.fillStyle='#fff';c.beginPath();c.ellipse(d*4.6+f,y-15,4,air?5.4:4.7,0,0,TAU);c.fill();c.fillStyle='#2b2338';c.beginPath();c.arc(d*4.6+f+p.face*1.2,y-15+(air?(p.vy<0?-1.5:1.5):0),2.2,0,TAU);c.fill()}
 c.beginPath();if(air){c.ellipse(f,y-7.6,2.4,2.6,0,0,TAU);c.fillStyle='#5b1030';c.fill()}else{c.arc(f,y-9.6,3,.2,Math.PI-.2);c.lineWidth=1.7;c.strokeStyle='#2b2338';c.stroke()}
 c.restore();for(let i=0;i<p.coins;i++){c.fillStyle='#ffce3a';c.strokeStyle='#8a5a00';c.lineWidth=1.5;c.beginPath();c.arc((i%2?1:-1)*(13+i*.8),-17-Math.floor(i/2)*7,4.6,0,TAU);c.fill();c.stroke()}c.restore()}
function coin(c,x,y,t){const w=Math.abs(Math.cos(t*.06+x));cut(c,c=>c.ellipse(x,y,2+9*w,11,0,0,TAU),'#ffce3a',3);c.strokeStyle='#c98a00';c.lineWidth=2;c.beginPath();c.ellipse(x,y,1+5.5*w,7,0,0,TAU);c.stroke()}
function door(c,d,x,t,o={}){c.save();c.translate(x,GY);const run=d&&(d.s===1&&d.t>24||d.s===3)&&d.v>.3,up=d&&d.s?Math.min(26,d.t*2+(d.s>1?26:0)):0;let y=-up;if(run)y-=Math.abs(Math.sin(t*.5))*5;if(d&&d.s===2)y+=Math.sin(t*.25)*2;
 if(up)for(const s of[-1,1]){const a=run?Math.sin(t*.5+(s>0?Math.PI:0))*.9:0;c.save();c.translate(s*12,-up);c.rotate(-a);c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(0,-2);c.lineTo(0,up-3);c.lineTo(9,up-3);c.lineWidth=8;c.strokeStyle='#2b2338';c.stroke();c.lineWidth=4;c.strokeStyle='#c9d1dd';c.stroke();c.restore()}
 c.translate(0,y);if(run)c.rotate(.06);cut(c,c=>c.roundRect(-34,-104,68,104,[34,34,2,2]),'#8a4a1c',6);const op=d?(d.s===4?ease(d.t/22):0):(o.open||0);
 c.save();c.beginPath();c.roundRect(-27,-97,54,97,[27,27,0,0]);c.clip();if(o.light){c.fillStyle='#fff6c9';c.fillRect(-30,-100,60,100)}else{c.fillStyle='#b9563c';c.fillRect(-30,-100,60,100);c.strokeStyle='#f0d9c4';c.lineWidth=2;for(let i=0;i<9;i++){const yy=-100+i*12;c.beginPath();c.moveTo(-30,yy);c.lineTo(30,yy);for(let j=-2;j<3;j++){c.moveTo(j*20+(i%2)*10,yy);c.lineTo(j*20+(i%2)*10,yy+12)}c.stroke()}}
 c.fillStyle=o.light?'#3fa27e':'#e0a03a';c.fillRect(-27,-100,54*(1-op*.86),100);c.fillStyle='rgba(0,0,0,.14)';if(op<.5){c.fillRect(-18,-74,36,26);c.fillRect(-18,-40,36,30)}c.fillStyle='#2b2338';if(op<.5){c.beginPath();c.arc(17,-46,3.6,0,TAU);c.fill()}c.restore();
 if(d&&d.s&&d.s<4){const w=d.s===2;for(const s of[-1,1]){c.fillStyle='#fff';c.beginPath();c.arc(s*10,-68,7,0,TAU);c.fill();c.fillStyle='#2b2338';c.beginPath();c.arc(s*10-(w?0:2.5),-68+(w?2:0),3.4,0,TAU);c.fill()}}
 if(d&&d.s===4&&d.t>26){const k=ease((d.t-26)/12);c.save();c.translate(0,-54);c.scale(k,k);c.rotate(-.05);cut(c,c=>c.rect(-22,-20,44,34),'#fffaf0',3);words(c,'← EXIT',0,1,11,'#2b2338');c.restore()}c.restore()}

function draw(c,W,H,g,o={}){ // W,H in game units. Ground sits 160 units above the bottom unless o.under says otherwise
 const under=o.under??160,oy=H-under-GY,p=g.p,t=g.t+(o.t0||0),cam=g.cam,cy=g.camy||0,alt=Math.max(0,-cy);PAL=pal(ease(g.night));const Pl=PAL;c.save();c.beginPath();c.rect(0,0,W,H);c.clip();
 const sp=cl(alt/2600),S0=lerpc(Pl.sky[0],[8,8,30],sp),S1=lerpc(Pl.sky[1],lerpc(Pl.sky[0],[14,12,44],cl(alt/2000)),cl(alt/900));let q=c.createLinearGradient(0,0,0,H-under);q.addColorStop(0,css(S0));q.addColorStop(1,css(S1));c.fillStyle=q;c.fillRect(0,0,W,H);
 const st=Math.max(ease(g.night),cl((alt-900)/1200));if(st>.02)for(let i=0;i<80;i++){const x=hash(i)*W,y=((hash(i+200)*H*1.2-cy*.12*(1+hash(i+5)))%(H*1.2));c.globalAlpha=st*(.45+.55*Math.sin(t*.05+i*2)**2);c.fillStyle='#fff';const r=1+hash(i+70)*1.6;c.fillRect(x,y,r,r)}c.globalAlpha=1;
 if(g.night>.05){const mx=W*.78,my=mix(H*.6,86+oy*.3,ease(g.night))-cy*.3;cut(c,c=>c.arc(mx,my,34,0,TAU),'#fdf6d8',4,.2);c.fillStyle='rgba(160,150,190,.35)';for(const[a,b,r]of[[-10,-8,8],[12,6,6],[-4,14,5]]){c.beginPath();c.arc(mx+a,my+b,r,0,TAU);c.fill()}}
 if(!g.sun.s)sun(c,W*.80,78+oy*.35-cy*.25,38,t);
 c.save();c.translate(0,oy-cy*.5);for(let i=0;i<5;i++){const x=((i*330+hash(i)*160-cam*.12)%(W+400)+W+400)%(W+400)-200;c.globalAlpha=.55-.25*g.night;c.save();c.translate(x,70+hash(i+3)*110);cut(c,c=>cloudShape(c,.55+hash(i+8)*.5),'#fff',4,.1);c.restore()}c.globalAlpha=1;c.restore();
 c.save();c.translate(0,oy-cy*.75);hill(c,W,H+900,.12,cam,300,70,210,Pl.hills[0],1);hill(c,W,H+900,.25,cam,340,60,150,Pl.hills[1],4);hill(c,W,H+900,.45,cam,378,46,110,Pl.hills[2],2);c.restore();
 c.save();const sh=g.shake?Math.sin(g.shake*2.4)*g.shake*.5:0;c.translate(-cam,oy-cy+sh);
 const X0=cam-120,X1=cam+W+120,see=(x,m=140)=>x>X0-m&&x<X1+m;
 // hallway behind the player
 const inHall=X1>4060&&X0<4940;if(inHall){c.fillStyle='#2a2140';c.fillRect(4080,40,830,GY-40);for(let x=4100;x<4900;x+=46){c.fillStyle=(x/46|0)%2?'rgba(255,255,255,.035)':'rgba(0,0,0,.08)';c.fillRect(x,40,23,GY-40)}c.fillStyle='#6d4a33';c.fillRect(4080,GY-60,830,6);
  for(const[x,k]of[[4340,0],[4480,1],[4780,0]]){cut(c,c=>c.roundRect(x-26,150,52,66,4),'#c99a4a',5);c.fillStyle='#efe5d0';c.fillRect(x-20,156,40,54);c.strokeStyle='#4a3a55';c.lineWidth=3;c.beginPath();if(k){c.arc(x-7,180,6,0,TAU);c.moveTo(x+13,180);c.arc(x+7,180,6,0,TAU);c.moveTo(x-5,196);c.lineTo(x+5,196)}else{c.roundRect(x-9,168,18,30,6);for(const b of[176,183,191]){c.moveTo(x-9,b);c.lineTo(x+9,b)}}c.stroke()}}
 // paper wall
 if(see(5312)&&!0){const r=g.paper;c.save();if(!r)cut(c,c=>c.rect(5300,GY-170,22,172),'#f6ead2',6);else{const k=ease(r/14);cut(c,c=>{c.moveTo(5300,GY-170);c.lineTo(5322,GY-170);c.lineTo(5322,GY-92);for(let i=0;i<5;i++)c.lineTo(5322-i*5.5,GY-(i%2?70:88))},'#f6ead2',5);cut(c,c=>{c.moveTo(5300,GY);for(let i=0;i<5;i++)c.lineTo(5300+i*5.5+k*8,GY-(i%2?20:8));c.lineTo(5322,GY)},'#f6ead2',3)}if(!r){c.strokeStyle='rgba(120,90,60,.3)';c.lineWidth=2;for(let y=0;y<4;y++){c.beginPath();c.moveTo(5300,GY-30-y*40);c.lineTo(5322,GY-30-y*40);c.stroke()}}c.restore()}
 for(const x of[500,1080,1560,2205,2640,3680,4950,5395,5930,6440,7180,7560,-200])if(see(x)&&this_ok(g,x))bush(c,x,0,t);
 for(const x of[90,1420,2350,4040,6080,7330,7700]){if(see(x)){c.save();c.translate(x,GY);const z=.8+hash(x)*.5;c.scale(z,z);cut(c,c=>c.rect(-6,-46,12,48),'#8a5434',4);for(let i=0;i<3;i++)cut(c,c=>{c.moveTo(-40+i*8,-34-i*30);c.lineTo(0,-92-i*28);c.lineTo(40-i*8,-34-i*30);c.closePath()},i%2?Pl.grass2:Pl.hills[2],5,.2);c.restore()}}
 for(const[x,s]of SIGNS)if(see(x))if(x===6560&&g.top){const k=cl(g.top/24),a=1.52*k*k*k+(g.top>24&&g.top<36?-.05*Math.sin((g.top-24)*.5):0);c.save();c.translate(x,GY);c.rotate(a);c.translate(-x,-GY);sign(c,x,s);c.restore()}else sign(c,x,s);
 if(see(6760,220)){c.save();c.translate(6760,GY);const z=1.75,b=1+Math.sin(t*.035)*.02;c.scale(z,z*b);cut(c,c=>c.rect(-9,-46,18,48),'#8a5434',4);for(let i=0;i<3;i++)cut(c,c=>{c.moveTo(-44+i*8,-34-i*30);c.lineTo(0,-96-i*28);c.lineTo(44-i*8,-34-i*30);c.closePath()},i%2?Pl.grass2:Pl.hills[2],5,.2);c.strokeStyle='#fff';c.lineWidth=2.6;c.lineCap='round';for(const d of[-1,1]){c.beginPath();c.arc(d*10,-60,5,.15*Math.PI,.85*Math.PI);c.stroke()}c.fillStyle='#fff';c.beginPath();c.ellipse(0,-46,3,3+1.5*Math.sin(t*.035),0,0,TAU);c.fill();c.restore();for(let i=0;i<3;i++){const k=((t*.008)+i/3)%1;c.globalAlpha=Math.sin(k*Math.PI);words(c,'z',6790+k*50+Math.sin(k*9)*6,GY-150-k*90,18+k*22,'#fff','center','#2b2338')}c.globalAlpha=1}
 // ground
 const Dp=under+60+alt,chunk=(a,b,dy=0,rot=0)=>{if(b<X0||a>X1)return;a=Math.max(a,X0);b=Math.min(b,X1);c.save();if(rot){c.translate((a+b)/2,GY);c.rotate(rot);c.translate(-(a+b)/2,-GY)}c.translate(0,dy);const h=dy||rot?90:Dp;c.fillStyle=css(Pl.soil[0]);c.fillRect(a,GY,b-a,h);c.fillStyle=css(Pl.soil[1]);c.beginPath();c.moveTo(a,GY+h);for(let x=a;x<=b+11;x+=12){const u=Math.min(x,b);c.lineTo(u,GY+44+7*Math.sin(u*.03)+4*Math.sin(u*.071))}c.lineTo(b,GY+h);c.fill();c.fillStyle=css(Pl.soil[2]);if(h>95){c.beginPath();c.moveTo(a,GY+h);for(let x=a;x<=b+11;x+=12){const u=Math.min(x,b);c.lineTo(u,GY+104+8*Math.sin(u*.021+2)+4*Math.sin(u*.06))}c.lineTo(b,GY+h);c.fill()}
   for(let i=Math.ceil(a/86);i*86<b;i++){const x=i*86+hash(i)*30,y=GY+30+hash(i+90)*Math.min(110,h-50);if(x<a+14||x>b-14)continue;c.save();c.translate(x,y);c.rotate(hash(i+4)*3);c.globalAlpha=.35;c.fillStyle='#fff3da';if(i%3===0){c.fillRect(-11,-4,22,8);c.fillRect(-18,-1,36,2)}else if(i%3===1){c.fillRect(-9,-6,18,12);for(const k of[-6,0,6]){c.fillRect(k-1,-10,2,20)}}else{c.beginPath();c.arc(0,0,4,0,TAU);c.fill()}c.restore()}
   c.fillStyle='rgba(20,10,40,.22)';c.beginPath();c.moveTo(a,GY);for(let x=a;x<b;x+=16)c.quadraticCurveTo(Math.min(x+8,b),GY+25,Math.min(x+16,b),GY+13);c.lineTo(b,GY);c.fill();c.fillStyle=css(Pl.grass);c.beginPath();c.moveTo(a,GY-3);for(let x=a;x<b;x+=16)c.quadraticCurveTo(Math.min(x+8,b),GY+20,Math.min(x+16,b),GY+9);c.lineTo(b,GY-3);c.fill();c.fillStyle='rgba(255,255,255,.2)';c.fillRect(a,GY-3,b-a,3);c.restore()};
 const cuts=[...GAPS.map(q=>[...q]),...Object.keys(DROPS).filter(k=>g.fall[k]!=null).map(k=>[DROPS[k][0],DROPS[k][1],k])].sort((a,b)=>a[0]-b[0]);let a=-1400;for(const[l,r,k]of cuts){chunk(a,l);if(k){const u=Math.max(0,g.fall[k]-DROPS[k][2]),m=u?0:Math.sin(g.fall[k]*2)*1.6;const n=3;if(u<60)for(let i=0;i<n;i++){const v=Math.max(0,u-i*2);chunk(mix(l,r,i/n)+1,mix(l,r,(i+1)/n)-1,.55*v*v+(m||.01),(hash(i+l)-.5)*v*.02)}}a=r}chunk(a,9900);
 // hall roof and front frame
 if(inHall){cut(c,c=>{c.moveTo(4052,60);c.lineTo(4100,-10);c.lineTo(4890,-10);c.lineTo(4938,60);c.closePath()},'#7a3f4d',8);c.fillStyle='#4a2c4a';c.fillRect(4080,50,830,20);cut(c,c=>c.rect(4072,50,18,120),'#4a2c4a',4);cut(c,c=>c.rect(4900,50,18,120),'#4a2c4a',4)}
 // things
 if(see(800))spike(c,800,0);if(see(3890))spike(c,3890,g.squeak);
 COINS.forEach((x,i)=>{if(!g.got[i]&&see(x))coin(c,x,GY-17+Math.sin(t*.07+i)*3,t)});
 if(see(2860)){const f=g.fall.cp!=null?Math.max(0,g.fall.cp-34):0;if(f<60||g.cp){c.save();c.translate(2860,0);cut(c,c=>c.rect(-4,GY-86,8,g.cp?500:88),'#e9e4f0',4);const wv=Math.sin(t*.1)*4;cut(c,c=>{c.moveTo(4,GY-86);c.quadraticCurveTo(30,GY-92+wv,58,GY-84+wv);c.lineTo(50,GY-66+wv);c.lineTo(58,GY-48+wv);c.quadraticCurveTo(30,GY-54+wv,4,GY-46);c.closePath()},g.cp?'#3fc06a':'#ee4d5a',4);if(g.cp)words(c,String(10-g.goes),28,GY-56+wv,26,'#fff');c.restore()}}
 if(see(5130)){const k=g.spr?Math.max(0,1-g.spr/14):0,h=24+k*36;c.save();c.translate(5130,GY);cut(c,c=>c.roundRect(-18,-6,36,8,3),'#2b2338',3);c.strokeStyle='#8f9bb0';c.lineWidth=4;c.lineJoin='round';c.beginPath();for(let i=0;i<=5;i++)c.lineTo(i%2?12:-12,-6-(h-12)*i/5);c.stroke();cut(c,c=>c.roundRect(-20,-h,40,9,4),'#ee4d5a',3);c.restore()}
 if(see(-420))door(c,null,-420,t,{light:1,open:g.mode==='win'?ease(g.mt/14):.0});if(see(g.door.x))door(c,g.door,g.door.x,t);
 if(see(2520))bush(c,2520,g.bush,t);
 if(see(2430)){const wx=2430+Math.sin(t*.02)*16;friend(c,wx,212+Math.sin(t*.04)*6,g.sad?'sad':'happy',t,1)}
 if(see(g.cloud.x))friend(c,g.cloud.x,360+Math.sin(t*.05)*3,'happy',t+60,.98);
 const s=g.sun;if(s.s===1||s.s===2&&s.y<900){const k=s.s===2&&s.t<10?1-Math.sin(s.t/10*Math.PI)*.22:1;c.save();c.translate(s.x,s.y+(1-k)*46);c.scale(2-k,k);sun(c,0,0,50,t,'fall');c.restore()}
 // up in space
 if(alt>300){for(const[x,y,f]of[[5600,-900,0],[5860,-1500,1]])if(f===0){friend(c,x-90,y,'happy',t,.8)}c.save();c.translate(6060+230,GY-4300-10+Math.sin(t*.03)*6);c.rotate(-.06);cut(c,c=>c.roundRect(-92,-44,184,78,8),'#fffaf0',6);words(c,'NOT THE EXIT',0,-14+18,24,'#2b2338');c.restore();
  c.save();c.translate(5850,GY-4420);c.rotate(.3+t*.003);cut(c,c=>c.rect(-18,-12,36,24),'#cfd6e4',4);for(const d of[-1,1])cut(c,c=>c.rect(d*46-24,-9,48,18),'#3a6fd0',4);c.restore()}
 if(g.plate){const y=g.plate.y;c.save();c.translate(g.plate.x,y);cut(c,c=>c.rect(-100,-600,200,606),'#8a93a8',6);cut(c,c=>{c.moveTo(-100,4);for(let i=0;i<8;i++){c.lineTo(-87.5+i*25,30);c.lineTo(-75+i*25,4)}c.closePath()},'#dfe4ee',4);c.restore()}
 // player
 if(g.mode==='win'){if(g.mt<12)hero(c,p,t)}else if(g.mode!=='dead')hero(c,p,t,g.mode==='space'?{rot:g.mt<230?g.mt*.11:0}:{});else if(!/bush|spike|sun|ceiling|boo|sign/.test(g.why)&&p.y<900)hero(c,p,t);
 const col=['#ff5a4a','#ffd34d','#ffffff','#b81c26'];for(const u of g.parts){c.globalAlpha=cl(2-(u.life||0)/35);c.save();c.translate(u.x,u.y);c.rotate((u.life||0)*.2);c.fillStyle=u.k===8?'#f6ead2':u.k===9?'rgba(255,255,255,.8)':col[u.k];c.fillRect(-u.r/2,-u.r/2,u.r,u.r*.8);c.restore()}c.globalAlpha=1;
 // the dark
 const dk=ease(Math.min((p.x-4040)/140,(5000-p.x)/90))*(1-g.lamps);if(dk>0&&(g.mode==='play'||g.mode==='dead')){const fx=p.x,fy=Math.min(p.y,GY)-24,R=175+5*Math.sin(t*.13)+3*Math.sin(t*.37);q=c.createRadialGradient(fx,fy,20,fx,fy,R);q.addColorStop(0,`rgba(8,4,20,0)`);q.addColorStop(.45,`rgba(8,4,20,${.35*dk})`);q.addColorStop(1,`rgba(8,4,20,${.965*dk})`);c.fillStyle=q;c.fillRect(X0-300,-900,W+900,2200)}
 c.restore();
 // not a monster
 if(g.boo&&(g.mode==='play'&&g.boo<112||g.mode==='dead'&&g.why==='boo')){const R=root.RIG,b=g.boo,k=g.mode==='dead'?1.5+.5*cl(b/6):b<100?.3+1.7*Math.pow(cl(b/6),.6):2*(1-ease((b-100)/12))+.01;c.fillStyle=`rgba(5,2,14,${.93*cl(k/1.4)})`;c.fillRect(0,0,W,H);
  if(R){const m=b<60||g.mode==='dead';c.save();c.translate(W/2+(b<30?Math.sin(b*3)*(30-b)*.35:0),(H-under)*.62+ (o.booY||0));const z=k*Math.min(W/420,(H-under)/330)*.8;c.scale(z,z);c.translate(0,392);const os=R.COS.o,fl=R.COS.flat;R.COS.o=null;R.COS.flat=1;R.ohm(c,{...R.OBASE,...(m?R.O.amazed:R.O.smug),smile:m?.7:.6,mopen:m?.9:.0,mw:1,shine:0,hr:'open',hl:'open',lx:-150,ly:-330,rx:150,ry:-330,hair:m?1:0,px:0,py:.1},1.2+b*.004,o.talk||null,{col:[255,90,60],g:1,near:1.1});R.COS.o=os;R.COS.flat=fl;c.restore()}}
 if(g.poll>0&&g.mode!=='win'){const k=g.poll<10?1-Math.pow(1-g.poll/10,3):1,w=Math.min(470,W*.74),h=300,x=W>600?W*.375:W*.24,y=oy+GY-178+(1-k)*300;c.save();c.globalAlpha=cl(k*1.5);cut(c,c=>c.roundRect(x,y,w,h,14),'#ffffff',10,.35);c.fillStyle='#3a6fd0';c.beginPath();c.roundRect(x,y,w,44,[14,14,0,0]);c.fill();words(c,'A quick question',x+18,y+31,24,'#fff','left');words(c,'How would you rate this game?',x+w/2,y+96,Math.min(28,w/15),'#2b2338');for(let i=0;i<5;i++){const cx=x+w/2+(i-2)*w*.15,on=g.poll>60&&i===0;c.beginPath();for(let j=0;j<10;j++){const a=-Math.PI/2+j*Math.PI/5,r=j%2?11:25;c.lineTo(cx+Math.cos(a)*r,y+158+Math.sin(a)*r)}c.closePath();c.fillStyle=on?'#ffce3a':'#e6e2ee';c.fill();c.lineWidth=2.5;c.strokeStyle='#8a84a0';c.stroke()}c.beginPath();c.roundRect(x+w/2-86,y+222,172,42,21);c.fillStyle='#3fa27e';c.fill();words(c,'Not now',x+w/2,y+251,24,'#fff');c.restore()}
 // words on top
 if(!o.nohud){words(c,`Deaths: ${g.deaths}`,o.hudx??24,(o.hudy??46),30,'#fff','left','#2b2338')}
 if(g.mode==='dead'&&!o.nomsg){const k=ease(g.mt/8),px=Math.min(38,W/18);c.globalAlpha=k;words(c,g.msg,W/2,(g.why==='boo'?H-under*.42:(o.msgy??(oy+GY)*.36))+(1-k)*12,g.why==='boo'?Math.min(px,W/22):px,'#fff','center','#2b2338');c.globalAlpha=1}
 if(g.door.s===4&&g.mode==='play'&&!o.nomsg){const k=ease((g.door.t-30)/14);c.globalAlpha=k;words(c,'The exit is on the left.',W/2,(oy+GY)*.32,Math.min(46,W/12),'#fff','center','#2b2338');c.globalAlpha=1}
 if(g.mode==='win'){const k=ease((g.mt-14)/12);if(k>0){for(let i=0;i<70;i++){const u=g.mt-14,x=hash(i)*W,y=(hash(i+30)*-H*.8+u*(2.4+hash(i+9)*2.4))%(H*1.1);if(y<0)continue;c.save();c.translate(x+Math.sin(u*.06+i)*14,y);c.rotate(u*.08+i);c.fillStyle=['#ff5a4a','#ffd34d','#5fd0a0','#6aa8ff','#fff'][i%5];c.fillRect(-5,-3,10,6);c.restore()}c.globalAlpha=k;words(c,'You win.',W/2,(oy+GY)*.36,Math.min(84,W/6),'#fff','center','#2b2338',.14);if(!o.nowin)words(c,`${g.deaths} ${g.deaths===1?'death':'deaths'}. The exit was on the left.`,W/2,(oy+GY)*.36+50,Math.min(28,W/18),'#fff','center','#2b2338');c.globalAlpha=1}}
 c.restore()}
const this_ok=(g,x)=>1;
const api={Game,draw,GY,SIGNS,words,hero,friend,sun,spike,bush,door,sign,cut,setPal:n=>PAL=pal(n)};
if(typeof module!=='undefined'&&module.exports)module.exports=api;root.FAIR=api;
})(typeof window!=='undefined'?window:globalThis);
