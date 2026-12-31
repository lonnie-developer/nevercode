// A pocket watch, built from code. Every gear has the tooth count of a real 18,000-beat movement:
// centre wheel 75 -> pinion 10, third wheel 64 -> pinion 8 (that is 60 to 1), fourth wheel 80 -> pinion 8, escape wheel 15 teeth.
(async()=>{
await Promise.all([document.fonts.load('40px Gloock','XII'),document.fonts.load('20px Fam','60')]).catch(()=>{});
const T=THREE,cv=document.getElementById('c'),lab=document.getElementById('lab'),svg=lab.firstElementChild;
const R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.0;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
const S=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.1,100);
// a small photo studio to reflect in the metal
{const e=new T.Scene();e.background=new T.Color('#7d4a42');const box=(x,y,z,w,h,k,c='#fff')=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
 box(-6,7,5,9,6,8,'#fff3e0');box(8,2,4,4,10,5);box(-9,1,1,5,7,2.2,'#ffd9b0');box(1,-3,10,9,3,1.6,'#ffc9a0');box(6,-6,6,5,5,1.8);box(0,-8,2,9,2,2,'#ff9a7a');box(-8,-2,2,1.2,9,5,'#ffe2c4');box(0,3,9,5,1.2,5);box(3,8,-3,6,2,5);
 S.environment=new T.PMREMGenerator(R).fromScene(e,.03).texture}
const sun=new T.DirectionalLight('#fff1dc',2.6);sun.position.set(-4,6,9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:1,far:26});sun.shadow.bias=-.0006;sun.shadow.normalBias=.012;S.add(sun);const fill=new T.DirectionalLight('#ffe9d0',2.2);fill.position.set(9,3,5);S.add(fill);
const M=(c,r,o={})=>new T.MeshPhysicalMaterial({color:c,metalness:1,roughness:r,...o});
const brass=M('#d9a441',.24),gold=M('#eab65a',.16),steel=M('#d8dade',.2),dark=M('#8b8f98',.34),blue=M('#1f4bd0',.2,{}),ruby=new T.MeshPhysicalMaterial({color:'#e3123f',roughness:.08,metalness:.1,emissive:'#7a0018',emissiveIntensity:.5});
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const add=(g,geo,m,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
const ext=(s,d,b=.008)=>{const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:48});g.translate(0,0,-d/2);return g};
const disc=(r,h,seg=72)=>{const g=new T.CylinderGeometry(r,r,h,seg);g.rotateX(Math.PI/2);return g};
const hole=(s,x,y,r)=>{const p=new T.Path();p.absarc(x,y,r,0,Math.PI*2,true);s.holes.push(p)};
function gear(r,n,d,spokes=5,add_=.045){const s=new T.Shape(),h=add_,st=Math.PI*2/n;for(let i=0;i<n;i++){const a=i*st;[[-.5,-h*.6],[-.27,-h*.55],[-.14,h*.35],[0,h*.6],[.14,h*.35],[.27,-h*.55]].forEach(([k,q],j)=>{const A=a+k*st,x=Math.cos(A)*(r+q),y=Math.sin(A)*(r+q);i||j?s.lineTo(x,y):s.moveTo(x,y)})}
 if(spokes){const o=r-.1,q=.09;for(let i=0;i<spokes;i++){const a=i*Math.PI*2/spokes,g=Math.PI*2/spokes,p=new T.Path(),w=.05;p.absarc(0,0,o,a+w/o,a+g-w/o,false);p.absarc(0,0,q,a+g-w*.7/q,a+w*.7/q,true);p.closePath();s.holes.push(p)}}
 return ext(s,d,.006)}
const root=new T.Group();S.add(root);const parts=[];
const part=(z,e)=>{const g=new T.Group();g.userData={z,e};root.add(g);parts.push(g);return g};
const jewel=(g,x,y,z,r=.055)=>{add(g,new T.TorusGeometry(r+.018,.014,10,28),gold,x,y,z);add(g,disc(r,.03,28),ruby,x,y,z)};
const screw=(g,x,y,z,r=.06)=>{const s=new T.Shape();s.absarc(0,0,r,0,7);add(g,ext(s,.03,.008),blue,x,y,z);const b=add(g,new T.BoxGeometry(r*1.9,r*.26,.012),dark,x,y,z+Math.sign(z||1)*.021);b.rotation.z=x*3+y*5};
// positions of the train, solved so that each wheel meets the next pinion
const P={barrel:[-.55,.5],centre:[0,0],third:[.405,-.4925],fourth:[0,-.85],escape:[-.465,-1.02],balance:[-1.02,-.42]};
// crystal
const crystal=part(.44,5.3);{const pts=[];for(let i=0;i<=20;i++){const a=i/20*.62;pts.push(new T.Vector2(Math.sin(a)*3.05,Math.cos(a)*3.05-2.95))}const g=new T.LatheGeometry(pts,80);g.rotateX(Math.PI/2);const m=add(crystal,g,new T.MeshPhysicalMaterial({color:'#fff',roughness:.02,metalness:0,transparent:true,opacity:.16,envMapIntensity:1.8,side:T.DoubleSide,depthWrite:false}));m.castShadow=false;const r=add(crystal,new T.TorusGeometry(1.775,.018,8,90),new T.MeshPhysicalMaterial({color:'#fff',transparent:true,opacity:.5,roughness:.05}),0,0,-.42);r.castShadow=false}
// bezel
const bezel=part(.36,4.35);{const pts=[[1.76,-.05],[1.76,.05],[1.82,.085],[1.95,.075],[2.04,.0],[2.05,-.05],[1.76,-.05]].map(p=>new T.Vector2(...p));const g=new T.LatheGeometry(pts,120);g.rotateX(Math.PI/2);add(bezel,g,gold)}
// hands
const hands=part(.31,3.35),mk=(L,w,tail,m)=>{const g=new T.Group(),s=new T.Shape();s.moveTo(-w*.35,-tail);s.lineTo(w*.35,-tail);s.lineTo(w*.4,L*.5);s.quadraticCurveTo(w*1.7,L*.66,w*.35,L*.8);s.lineTo(0,L);s.lineTo(-w*.35,L*.8);s.quadraticCurveTo(-w*1.7,L*.66,-w*.4,L*.5);s.closePath();add(g,ext(s,.012,.006),m);return g};
const hh=mk(.95,.085,.16,blue),mh=mk(1.42,.066,.2,blue),sh=new T.Group();hh.position.z=-.03;mh.position.z=.01;add(hh,disc(.095,.03),blue);add(mh,disc(.08,.03),blue);add(mh,disc(.035,.06),gold);{const s=new T.Shape();s.moveTo(-.012,-.13);s.lineTo(.012,-.13);s.lineTo(.004,.33);s.lineTo(-.004,.33);s.closePath();add(sh,ext(s,.008,.003),blue);add(sh,disc(.03,.025),blue)}sh.position.set(0,-.85,-.05);hands.add(hh,mh,sh);
// dial
const dial=part(.2,2.35);{const N=1536,t=tex(N,N,(c)=>{const o=N/2,u=N/2/1.74;c.fillStyle='#fdf8ec';c.fillRect(0,0,N,N);c.translate(o,o);c.fillStyle='#1c1a22';c.strokeStyle='#1c1a22';
  for(let i=0;i<60;i++){c.save();c.rotate(i*Math.PI/30);c.fillRect(i%5?-1.6:-4,-1.66*u,i%5?3.2:8,.07*u);c.restore()}for(const r of[1.66,1.59]){c.lineWidth=3;c.beginPath();c.arc(0,0,r*u,0,7);c.stroke()}
  c.textAlign='center';c.textBaseline='middle';['XII','I','II','III','IIII','V','','VII','VIII','IX','X','XI'].forEach((s,i)=>{c.save();c.rotate(i*Math.PI/6);c.translate(0,-1.33*u);c.scale(.8,1.25);c.font=`${.3*u}px Gloock,serif`;c.fillText(s,0,0);c.restore()});
  c.font=`${.17*u}px Gloock,serif`;c.fillText('Second Hand',0,-.66*u);c.font=`${.075*u}px Fam,sans-serif`;c.fillText('mended since Tuesday',0,-.5*u);
  c.save();c.translate(0,.85*u);c.fillStyle='#f3ead6';c.beginPath();c.arc(0,0,.47*u,0,7);c.fill();c.fillStyle='#1c1a22';c.lineWidth=2.5;c.beginPath();c.arc(0,0,.45*u,0,7);c.stroke();for(let i=0;i<60;i++){c.save();c.rotate(i*Math.PI/30);const b=i%5?.03:.065;c.fillRect(-1.5,-.45*u,3,b*u);c.restore()}c.font=`${.085*u}px Fam,sans-serif`;[['60',0],['15',1],['30',2],['45',3]].forEach(([s,q])=>{const a=q*Math.PI/2;c.fillText(s,Math.sin(a)*.33*u,-Math.cos(a)*.33*u)});c.restore()});
 const enamel=new T.MeshPhysicalMaterial({map:t,roughness:.16,clearcoat:1,clearcoatRoughness:.04});add(dial,disc(1.74,.05,120),brass,0,0,-.03);add(dial,new T.CircleGeometry(1.74,120),enamel,0,0,.001)}
// mainplate, with the watchmaker's little circles polished in
const plate=part(.05,1.35);{const N=1024,t=tex(N,N,c=>{c.fillStyle='#e6b75c';c.fillRect(0,0,N,N);const q=30;for(let y=0;y<N/q*1.3;y++)for(let x=0;x<N/q+1;x++){const X=x*q+(y%2)*q/2,Y=y*q*.8;const g=c.createRadialGradient(X-6,Y-6,1,X,Y,q*.62);g.addColorStop(0,'#ffe3a0');g.addColorStop(.7,'#d9a344');g.addColorStop(1,'#a06d1f');c.fillStyle=g;c.beginPath();c.arc(X,Y,q*.6,0,7);c.fill()}});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(.27,.27);const s=new T.Shape();s.absarc(0,0,1.72,0,Math.PI*2);for(const[k,r]of[['third',.13],['fourth',.12],['escape',.26],['balance',.34]])hole(s,...P[k],r);hole(s,0,0,.09);hole(s,1.15,.75,.26);hole(s,.6,1.2,.16);hole(s,1.3,-.35,.14);
 add(plate,ext(s,.12,.015),M('#fff',.3,{map:t}));for(const[x,y]of[[1.45,.2],[-1.45,.55],[.9,-1.25],[-.2,1.5]])screw(plate,x,y,.075);jewel(plate,1.02,.3,.07);jewel(plate,-.95,.95,.07)}
// gear train
const train=part(-.14,.25),wheel=(k,r,n,z,pr,pn,mat=brass,sp=5)=>{const g=new T.Group();g.position.set(...P[k],z);add(g,gear(r,n,.035,sp,r/n*2.6),mat);if(pr)add(g,gear(pr,pn,.13,0,.03),steel,0,0,.07);add(g,disc(.022,.34,16),steel);train.add(g);return g};
const barrel=wheel('barrel',.62,84,-.02,0,0,gold,0);add(barrel,disc(.5,.12,60),M('#e2ad4c',.3),0,0,-.05);add(barrel,disc(.13,.18),steel,0,0,-.05);for(let i=0;i<6;i++){const a=i*Math.PI/3;add(barrel,disc(.045,.135,20),dark,Math.cos(a)*.34,Math.sin(a)*.34,-.05)}
const centre=wheel('centre',.5625,75,.1,.09,12),third=wheel('third',.48,64,-.04,.075,10),fourth=wheel('fourth',.45,80,-.12,.06,8),escape=wheel('escape',.2,15,-.2,.045,8,steel,4);
const pallet=new T.Group();{const s=new T.Shape();s.moveTo(-.2,.03);s.lineTo(.2,.03);s.lineTo(.17,-.04);s.lineTo(.03,-.02);s.lineTo(.02,.34);s.lineTo(-.02,.34);s.lineTo(-.03,-.02);s.lineTo(-.17,-.04);s.closePath();add(pallet,ext(s,.03,.006),steel);add(pallet,new T.BoxGeometry(.05,.1,.04),ruby,-.17,-.05,0);add(pallet,new T.BoxGeometry(.05,.1,.04),ruby,.17,-.05,0);pallet.position.set(-.66,-.83,-.2);pallet.rotation.z=.72}train.add(pallet);
// bridges, striped the way good movements are
const bridge=part(-.42,-1.15);{const t=tex(512,512,c=>{for(let i=0;i<8;i++){const g=c.createLinearGradient(i*64,0,i*64+64,0);g.addColorStop(0,'#8f949d');g.addColorStop(.5,'#ffffff');g.addColorStop(1,'#a4a9b2');c.fillStyle=g;c.fillRect(i*64,0,64,512)}});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(.9,.9);const m=M('#f2f2f4',.26,{map:t});
 const a=new T.Shape();a.absarc(0,0,1.68,.35,2.95,false);a.quadraticCurveTo(-1.1,.02,-.62,-.06);a.quadraticCurveTo(-.2,-.3,.12,-.18);a.quadraticCurveTo(.55,.1,1.05,.25);a.closePath();hole(a,...P.barrel,.15);add(bridge,ext(a,.09,.014),m);
 const b=new T.Shape();b.absarc(0,0,1.68,-1.95,.12,false);b.quadraticCurveTo(1.1,-.05,.72,-.16);b.quadraticCurveTo(.3,-.24,.05,-.42);b.quadraticCurveTo(-.3,-.62,-.32,-.84);b.closePath();add(bridge,ext(b,.09,.014),m);
 for(const z of[.065,-.065]){jewel(bridge,0,0,z,.07);jewel(bridge,...P.third,z);jewel(bridge,...P.fourth,z);for(const[x,y]of[[1.3,.8],[-1.3,.75],[.1,1.48],[1.35,-.35],[.75,-1.25],[-.3,-1.5]])screw(bridge,x,y,z)}}
// balance wheel and hairspring
const bal=part(-.3,-2.15),bw=new T.Group();bw.position.set(...P.balance,0);{add(bw,new T.TorusGeometry(.53,.035,14,90),gold);for(let i=0;i<3;i++){const b=add(bw,new T.BoxGeometry(.53,.05,.03),gold);b.geometry.translate(.265,0,0);b.rotation.z=i*Math.PI*2/3}for(let i=0;i<14;i++){const a=i*Math.PI/7+.2,s=add(bw,new T.CylinderGeometry(.03,.03,.07,14),gold,Math.cos(a)*.59,Math.sin(a)*.59);s.rotation.z=a-Math.PI/2}add(bw,disc(.05,.24),steel);jewel(bw,0,0,-.13,.04);bal.add(bw)}
class Sp extends T.Curve{constructor(k){super();this.k=k}getPoint(t,v=new T.Vector3()){const a=t*Math.PI*2*7+this.k*(1-t),r=.07+.36*t;return v.set(Math.cos(a)*r,Math.sin(a)*r,-.08)}}
const spring=new T.Mesh(new T.TubeGeometry(new Sp(0),420,.007,5),blue);spring.position.set(...P.balance,0);bal.add(spring);const SP=[...Array(13)].map((_,i)=>new T.TubeGeometry(new Sp((i-6)*.28),420,.007,5));
{const s=new T.Shape();const[x,y]=P.balance;s.moveTo(x+.12,y-.1);s.absarc(x,y,.17,-.7,1.6,false);s.lineTo(-1.52,.18);s.lineTo(-1.66,-.16);s.quadraticCurveTo(-1.45,-.4,x-.1,y-.14);s.closePath();const c=part(-.5,-2.9);add(c,ext(s,.07,.014),steel);jewel(c,x,y,.055);jewel(c,x,y,-.055);screw(c,-1.45,-.02,-.055)}
// case, crown and bow
const kase=part(-.2,-4.4);{const pts=[[0,-.5],[1.5,-.48],[1.88,-.36],[2.04,-.1],[2.06,.18],[2.02,.42],[1.8,.46],[1.78,.4],[1.78,-.18],[1.5,-.32],[0,-.36]].map(p=>new T.Vector2(...p));const g=new T.LatheGeometry(pts,120);g.rotateX(Math.PI/2);add(kase,g,M('#e6b052',.17,{side:T.DoubleSide}));
 add(kase,new T.CylinderGeometry(.15,.19,.3,32),gold,0,2.16,0);const cr=add(kase,new T.CylinderGeometry(.24,.24,.24,40),gold,0,2.42,0);for(let i=0;i<30;i++){const a=i*Math.PI/15,b=add(cr,new T.BoxGeometry(.03,.23,.03),gold,Math.cos(a)*.245,0,Math.sin(a)*.245);b.rotation.y=-a}add(kase,new T.SphereGeometry(.2,28,14,0,7,0,1.5),gold,0,2.5,0);const bow=add(kase,new T.TorusGeometry(.44,.05,16,60,4.6),gold,0,2.52,0);bow.rotation.z=-.73}
const L=[[crystal,'Crystal','Polished until you forget it is there.',0,-1.6,1],[hands,'Hands','Steel, heated until it turns blue.',.1,.25,-1],[dial,'Dial','Baked enamel. It never fades.',0,-1.65,1],[plate,'Mainplate','The floor that everything stands on.',0,1.65,-1],[train,'Gear train','Turns once an hour here, once a minute there.',0,-1.2,1],[bal,'Balance wheel','Swings five times every second.',-1,.15,-1],[kase,'Case','Keeps out rain, dust and pockets.',0,-1.9,1]].map(([g,t,d,x,y,s])=>{const e=document.createElement('div');e.innerHTML=`<b>${t}</b>${d}`;lab.append(e);const l=document.createElementNS('http://www.w3.org/2000/svg','path');l.setAttribute('fill','none');l.setAttribute('stroke','#fbeedd');l.setAttribute('stroke-width','1.5');svg.append(l);return{g,e,l,p:new T.Vector3(x,y,0),s}});
let W,H,tall;const size=()=>{W=innerWidth;H=innerHeight;tall=W<H*.9;R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()};size();addEventListener('resize',size);
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*x*(x*(x*6-15)+10)},mix=(a,b,k)=>a+(b-a)*k;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let mx=0,my=0,smx=0,smy=0;addEventListener('pointermove',e=>{mx=e.clientX/W-.5;my=e.clientY/H-.5});
const q=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'XYZ')),v=new T.Vector3();let sc=0;
function frame(){requestAnimationFrame(frame);const max=document.documentElement.scrollHeight-H,goal=max>0?scrollY/max:0;sc+=(goal-sc)*(calm?1:.14);smx+=(mx-smx)*.06;smy+=(my-smy)*.06;
 const x=sm(.07,.46,sc)-sm(.66,.9,sc),end=sm(.66,.92,sc);
 const d=new Date(),s=d.getSeconds()+d.getMilliseconds()/1000,m=d.getMinutes()+s/60,h=d.getHours()%12+m/60,b=s*5,bi=Math.floor(b),bf=b-bi,tick=bi+Math.min(1,bf*5),beat=tick/5,A=Math.PI*2; // five beats a second
 hh.rotation.z=-h/12*A;mh.rotation.z=-m/60*A;sh.rotation.z=-beat/60*A;fourth.rotation.z=-beat/60*A;third.rotation.z=beat/60*A/8;centre.rotation.z=-beat/60*A/60+.02;barrel.rotation.z=.1;escape.rotation.z=beat/6*A;pallet.rotation.z=.72+(bi%2?1:-1)*.09*Math.min(1,bf*6)*1;const sw=Math.sin(b*Math.PI)*1.9;bw.rotation.z=sw;spring.geometry=SP[Math.round((sw/1.9)*6)+6];
 for(const g of parts)g.position.z=g.userData.z+g.userData.e*x*(tall?.62:.78);
 const f=tall?q(.18+smy*.2,.1+smx*.3,.05):q(-.16+smy*.35,-.42+smx*.6,.07),o=tall?q(1.02+smy*.2,.12+smx*.25,-.1):q(.26+smy*.25,1.12+smx*.25,-.02),z=tall?q(-.08,.2+smx*.3,-.04):q(-.1+smy*.3,.34+smx*.5,-.05);
 root.quaternion.copy(f).slerp(z,end).slerp(o,x);root.position.set(tall?0:mix(1.75,0,x)+end*(1-x)*-.05,tall?mix(mix(1.0,6.28,end),.55,x):mix(-.15,0,x),0);
 cam.position.set(0,0,tall?mix(mix(18.6,42,end),24,x):mix(12.6,15.2,x));cam.lookAt(0,0,0);R.render(S,cam);
 const la=sm(.72,.97,x);L.forEach(({g,e,l,p,s},i)=>{v.copy(p);g.localToWorld(v);v.project(cam);const X=(v.x*.5+.5)*W,Y=(-v.y*.5+.5)*H;let ex,ey,lx;const bw_=e.offsetWidth||190,bh=e.offsetHeight||80;
  if(tall){ex=(W-bw_)/2;ey=H*.83;l.setAttribute('d',`M${W/2} ${ey-8}L${X} ${Y}`)}
  else{ex=Math.min(W-bw_-20,Math.max(20,X-20));ey=s>0?H*.8:H*.115;l.setAttribute('d',`M${ex+20} ${s>0?ey-8:ey+bh+8}L${X} ${Y}`)}
  const w=(sc-.42)/.25*L.length-i,k=tall?Math.max(0,Math.min(1,w*5,(1-w)*5)):Math.min(1,Math.max(0,la*2.2-i*.17));e.style.transform=`translate(${ex}px,${ey+(1-k)*14}px)`;e.style.opacity=l.style.opacity=k})}
frame();
})();
