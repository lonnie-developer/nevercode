// Buttons, the midnight clock and the frame loop.
'use strict';
let running=null,started=false,soundOn=true,lastMove=0,slow=0,frames=0;
const clean=s=>s.replace(/\s+/g,' ').trim().slice(0,22).toUpperCase();
const nameBox=$('#name');try{const m=location.hash.match(/name=([^&]*)/);if(m){nameBox.value=clean(decodeURIComponent(m[1]));$('#hello').textContent='Somebody sent you a firework. '+$('#hello').textContent}}catch{}
const midnight=()=>new Date(new Date().getFullYear()+1,0,1),left=()=>(midnight()-Date.now())/1000;
let doneYear=0;
function startShow(T0,year){if(running&&now<running.end)return;shells=[];sounds=[];running=show(T0,{name:clean(nameBox.value),year:String(year)})}
function clock(){const s=left(),d=new Date(),y=d.getFullYear(),into=(d-new Date(y,0,1))/1000;let t='';
 const soon=running&&now<running.T0||s<60&&!running;document.body.classList.toggle('final',!!soon);
 if(running&&now<running.end)t=now<running.T0?'0:'+String(Math.ceil(running.T0-now)).padStart(2,'0'):'';else if(s<60)t='0:'+String(Math.ceil(s)).padStart(2,'0');else if(s>86400*2)t=`${Math.floor(s/86400)} days until the next midnight show`;else{const h=Math.floor(s/3600),m=Math.floor(s/60%60),q=Math.floor(s%60),z=n=>String(n).padStart(2,'0');t=`The show starts by itself in ${h}:${z(m)}:${z(q)}. Leave this page open.`}
 if($('#count').textContent!==t)$('#count').textContent=t;
 if(started&&s<14&&s>0&&doneYear!==y+1){doneYear=y+1;running=null;startShow(now+s,y+1)}
 else if(started&&into<900&&doneYear!==y&&doneYear!==y+1){doneYear=y;running=null;startShow(now+13,y)}} // the page was asleep at midnight: run it now
function frame(ms){now=ms/1000;clock();if(started&&ac)for(let i=sounds.length-1;i>=0;i--){const e=sounds[i];if(e.at<now+.12){sounds.splice(i,1);if(soundOn&&e.at>now-.3)hear(e,ac.currentTime+Math.max(0,e.at-now))}}
 const t=performance.now();drawFrame();document.body.classList.toggle('idle',started&&now-lastMove>4&&document.activeElement!==nameBox);
 frames++;const gap=ms-(frame.p||ms);frame.p=ms;if(gap<200)slow+=(gap-slow)*.05;if(frames>90&&slow>25&&scale>.4){scale*=.82;frames=0} // too slow for this device: draw fewer pixels
 requestAnimationFrame(frame)}
function attract(){if(!started&&!CAP){const t=now+2;fire(pick(['peony','chrys','willow','ring']),t,{quiet:1});setTimeout(attract,1700)}}
if(gl&&!CAP){requestAnimationFrame(frame);setTimeout(attract,100)}
const awake=()=>{if(started&&document.visibilityState==='visible')navigator.wakeLock?.request('screen').catch(()=>{})};document.addEventListener('visibilitychange',awake);
$('#go').onclick=()=>{started=true;$('#start').hidden=true;lastMove=now;audio(new(window.AudioContext||window.webkitAudioContext)());ac.resume();awake();const n=clean(nameBox.value);if(n&&left()>30)fire('word',now+2.4,{x:0,h:240,z:-560,text:n,c:'gold',size:1.35});else if(left()>30)for(let i=0;i<3;i++)fire(['peony','chrys','crown'][i],now+2+i*.6,{x:(i-1)*180,h:240,c:['red','blue','gold'][i]})};
$('#bar').onsubmit=e=>{e.preventDefault();const n=clean(nameBox.value);if(!n){nameBox.focus();return}nameBox.blur();fire('word',now+1.9,{x:0,h:240,z:-560,text:n,c:pick(['gold','pink','teal','silver','red']),size:1.35});for(const x of[-300,300])fire('chrys',now+2.3,{x,h:210})};
$('#run').onclick=()=>{if(running&&now<running.end){running=null;shells=[];sounds=[];if(musicOut)musicOut.disconnect();$('#run').textContent='Run the show now';return}running=null;startShow(now+12,midnight().getFullYear())};
setInterval(()=>{$('#run').textContent=running&&now<running.end?'Stop the show':'Run the show now'},500);
$('#drone').onclick=()=>{const d=view!=='drone';view=d?'drone':'shore';droneT=now;look=[0,.235];$('#drone').textContent=d?'Back to the shore':'Fly the drone'};
$('#delay').onclick=()=>{realDelay=!realDelay;$('#delay').textContent=realDelay?'Bangs: real delay':'Bangs: no delay'};
$('#mute').onclick=()=>{soundOn=!soundOn;$('#mute').textContent=soundOn?'Sound on':'Sound off';if(ac)soundOn?ac.resume():ac.suspend()};
$('#share').onclick=async()=>{const n=clean(nameBox.value);if(!n){nameBox.focus();return}const u=location.origin+location.pathname+'#name='+encodeURIComponent(n);try{await navigator.clipboard.writeText(u);$('#share').textContent='Link copied'}catch{prompt('Copy this link',u)}setTimeout(()=>$('#share').textContent='Copy a link to this name',2500)};
for(const e of['pointermove','pointerdown','keydown'])addEventListener(e,()=>{lastMove=now});
let down0=null;const sky=$('#sky');sky.onpointerdown=e=>{nameBox.blur();down0=[e.clientX,e.clientY,...look,0];sky.setPointerCapture(e.pointerId)};
sky.onpointermove=e=>{if(!down0)return;const dx=e.clientX-down0[0],dy=e.clientY-down0[1];if(Math.hypot(dx,dy)>12)down0[4]=1;if(down0[4]){const k=2*cam.tan/innerHeight;look=[down0[2]-dx*k,Math.max(-.6,Math.min(1.2,down0[3]+dy*k))]}};
sky.onpointercancel=()=>down0=null;
sky.onpointerup=e=>{if(down0&&!down0[4]&&started){ // a tap: send a shell to where the finger pointed
  const x=(e.clientX/innerWidth*2-1)*cam.tan*cam.asp,y=(1-e.clientY/innerHeight*2)*cam.tan,d=[0,1,2].map(i=>cam.F[i]+cam.X[i]*x+cam.Y[i]*y),r=view==='drone'?300:640/Math.max(.3,-d[2]),p=eye.map((v,i)=>v+d[i]*r);
  fire(pick(['peony','peony','chrys','willow','crown','palm','ring','heart','star','smile','strobe','crackle','cross']),now+1.3,{x:p[0],h:Math.max(60,p[1]),z:p[2],rise:1.3,c2:rnd()<.3?pick(Object.keys(C)):0})}down0=null};
