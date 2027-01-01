// Play with the settings: the same rig.js that draws the video, drawn live by your browser.
(()=>{
const $=s=>document.querySelector(s),cv=$('#stage'),c=cv.getContext('2d');
// name, label, lowest, highest
const G={
 s:[['Mouth',['smile','Smile',-1,1.2],['mw','Mouth width',.3,2],['mopen','Mouth open',0,1.1]],
  ['Eyes',['eye','Eye size',.4,1.9],['pup','Pupil size',.2,2],['px','Look sideways',-1,1],['py','Look up and down',-1,1],['lid','Sleepy top lids',0,1],['low','Squint',0,1],['browY','Eyebrow height',-30,50],['browA','Eyebrow anger',-1,1.2],['browD','Lopsided eyebrows',-30,30]],
  ['Body',['sq','Squash',-.3,.5],['lean','Lean',-.4,.4],['bounce','Bounce height',0,80],['bhz','Bounce speed',0,5],['shake','Shaking',0,20]],
  ['Hands',['lx','Left hand sideways',-280,40],['ly','Left hand height',-460,-60],['rx','Right hand sideways',-40,280],['ry','Right hand height',-460,-60]],
  ['Light',['glow','Glow',0,2],['blink','Blinking light',0,1],['hz','Blink speed',0,8],['flick','Flicker',0,1],['rainbow','Rainbow',0,1]],
  ['Extras',['hearts','Hearts',0,3],['sparks','Sparks',0,3],['smoke','Smoke',0,3],['soot','Soot',0,1],['cheek','Blush',0,1],['tear','Tears',0,1],['cross','Dizzy eyes',0,1],['rays','Bright idea',0,1]]],
 o:[['Mouth',['smile','Smile',-1,1.2],['mw','Mouth width',.3,2],['mopen','Mouth open',0,1.1]],
  ['Eyes',['eye','Eye size',.4,1.9],['mag','Glasses strength',.5,1.8],['pup','Pupil size',.2,2],['px','Look sideways',-1,1],['py','Look up and down',-1,1],['lid','Sleepy top lids',0,1],['low','Squint',0,1],['browL','Left eyebrow tilt',-1,1],['browR','Right eyebrow tilt',-1,1],['browYL','Left eyebrow height',-30,40],['browYR','Right eyebrow height',-30,40]],
  ['Body',['sq','Squash',-.3,.5],['lean','Lean',-.4,.4],['bounce','Bounce height',0,80],['bhz','Bounce speed',0,5],['shake','Shaking',0,20],['wiggle','Wiggle',0,1]],
  ['Hands',['lx','Left hand sideways',-280,40],['ly','Left hand height',-460,-60],['rx','Right hand sideways',-40,280],['ry','Right hand height',-460,-60]],
  ['Temperature',['heat','Hot',0,1],['frost','Frozen',0,1]]]};
let who='s',st,t0=performance.now();
const base=(w,m)=>{const b=w==='s'?SBASE:OBASE,d=(w==='s'?S:O)[m]||{};return JSON.parse(JSON.stringify({...b,...d}))};
function panel(){
 const box=$('#dials');box.textContent='';
 const moods=$('#moods');moods.textContent='';
 for(const m of Object.keys(who==='s'?S:O)){const b=document.createElement('button');b.textContent=m;b.addEventListener('click',()=>{st=base(who,m);sync()});moods.append(b)}
 for(const [name,...rows] of G[who]){const d=document.createElement('details');if(['Mouth','Eyes'].includes(name))d.open=true;const s=document.createElement('summary');s.textContent=name;d.append(s);
  for(const [k,lab,a,b] of rows){if(!(k in st))continue;const l=document.createElement('label'),n=document.createElement('span'),r=document.createElement('input'),o=document.createElement('output');
   n.textContent=lab;r.type='range';r.min=a;r.max=b;r.step=(b-a)/200;r.dataset.k=k;r.addEventListener('input',()=>{st[k]=+r.value;o.value=(+r.value).toFixed(2)});l.append(n,r,o);d.append(l)}
  if(name==='Hands')for(const [k,lab] of [['hl','Left hand shape'],['hr','Right hand shape']]){const l=document.createElement('label'),n=document.createElement('span'),r=document.createElement('select');n.textContent=lab;r.dataset.h=k;for(const v of ['open','fist','point'])r.add(new Option(v,v));r.addEventListener('change',()=>{st[k]=r.value});l.append(n,r);d.append(l)}
  box.append(d)}
 $('#paint').hidden=who!=='s';
 for(const b of document.querySelectorAll('[data-who]'))b.setAttribute('aria-pressed',b.dataset.who===who);
 sync()}
function sync(){for(const r of document.querySelectorAll('#dials input')){r.value=st[r.dataset.k];r.nextSibling.value=(+st[r.dataset.k]).toFixed(2)}
 for(const r of document.querySelectorAll('#dials select'))r.value=st[r.dataset.h];
 if(who==='s')$('#col').value='#'+st.col.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('')}
function pick(w){who=w;st=base(w,w==='s'?'happy':'neutral');panel()}
function draw(now){const t=(now-t0)/1000;c.setTransform(1,0,0,1,0,0);c.fillStyle=who==='s'?'#1c7f70':'#4a2f86';c.fillRect(0,0,cv.width,cv.height);
 c.strokeStyle='rgba(240,255,190,.16)';c.lineWidth=2;c.beginPath();for(let i=0;i<=cv.width;i+=60){c.moveTo(i,0);c.lineTo(i,cv.height);c.moveTo(0,i);c.lineTo(cv.width,i)}c.stroke();
 c.translate(cv.width/2,cv.height-70);c.scale(1.22,1.22);
 if(who==='s')sparky(c,st,t,null);else ohm(c,st,t,null,null);
 requestAnimationFrame(draw)}
for(const b of document.querySelectorAll('[data-who]'))b.addEventListener('click',()=>pick(b.dataset.who));
$('#col').addEventListener('input',e=>{const h=e.target.value;st.col=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))});
$('#mix').addEventListener('click',()=>{for(const [,...rows] of G[who])for(const [k,,a,b] of rows)if(k in st){const d=base(who,'neutral')[k];st[k]=Math.random()<.45?a+(b-a)*Math.random():d}if(who==='s')st.col=[0,0,0].map(()=>40+Math.random()*215);sync()});
$('#save').addEventListener('click',()=>{const a=document.createElement('a');a.download=(who==='s'?'my-sparky':'my-ohm')+'.png';a.href=cv.toDataURL('image/png');a.click()});
pick('s');requestAnimationFrame(draw)})();
