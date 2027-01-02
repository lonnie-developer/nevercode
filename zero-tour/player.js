// A small terminal: replays a recording [[seconds,text],...] and draws it. Only what our recordings use.
const P16=['#16181d','#e5534b','#57ab5a','#e0b13d','#539bf5','#b083f0','#39c5cf','#cdd3de','#6b7484','#ff938a','#6bc46d','#f0cc5a','#6cb6ff','#dcbdfb','#56d4dd','#ffffff'];
const p256=n=>n<16?P16[n]:n>231?(v=>`rgb(${v},${v},${v})`)(8+(n-232)*10):(n-=16,`rgb(${[n/36|0,(n/6|0)%6,n%6].map(v=>v?55+v*40:0).join(',')})`);
class Term{constructor(text,C,R){this.C=C;this.R=R;this.ev=text.trim().split('\n').slice(1);this.end=JSON.parse(this.ev.at(-1))[0];this.reset()}
 next(){const l=this.ev[this.n++];return l?JSON.parse(l):null}
 first(ch){if(this.t0===undefined){const k=this.now;this.reset();let e;while((e=this.next())&&!e[1].includes(ch));this.t0=e[0];this.reset();if(k>0)this.seek(k)}return this.t0}
 reset(){this.g=[...Array(this.R)].map(()=>this.row());this.x=this.y=0;this.fg=this.bg=null;this.b=0;this.i=0;this.top=0;this.bot=this.R-1;this.sv=[0,0];this.n=0;this.now=-1;this.pend='';this.peek=null}
 row(){return Array(this.C).fill(null)}
 nl(){if(this.y===this.bot){this.g.splice(this.top,1);this.g.splice(this.bot,0,this.row())}else if(this.y<this.R-1)this.y++}
 write(s){s=this.pend+s;this.pend='';let i=0;while(i<s.length){const ch=s[i];if(ch==='\x1b'){const r=s.slice(i,i+80);let m;if(m=/^\x1b\[([0-9;?]*)([a-zA-Z])/.exec(r)){this.csi(m[1],m[2]);i+=m[0].length;continue}if(m=/^\x1b\][^\x1b\x07]*(\x1b\\|\x07)/.exec(r)){i+=m[0].length;continue}if(m=/^\x1b[78=>]/.exec(r)){if(r[1]==='7')this.sv=[this.x,this.y];if(r[1]==='8')[this.x,this.y]=this.sv;i+=2;continue}if(m=/^\x1b[()]./.exec(r)){i+=3;continue}if(s.length-i<40){this.pend=s.slice(i);return}i++;continue}
   if(ch==='\r')this.x=0;else if(ch==='\n'){if(this.crlf)this.x=0;this.nl()}else if(ch==='\b')this.x=Math.max(0,this.x-1);else if(ch==='\ufffd'){if(!this.bad){this.bad=1;const k=this.last||'▀';this.put(k)}}else if(ch>=' '){this.bad=0;if(ch>'\x7f')this.last=ch;this.put(ch)}i++}}
 // a letter that was cut in half by the recorder arrives as 2 or 3 marks: put one back
 put(ch){if(this.x>=this.C){this.x=0;this.nl()}this.g[this.y][this.x++]=[ch,this.fg,this.bg,this.b]}
 csi(a,k){const n=a.replace('?','').split(';').map(Number);if(a[0]==='?')return;if(k==='m'){if(a==='')n[0]=0;for(let i=0;i<n.length;i++){const v=n[i];if(v===0){this.fg=this.bg=null;this.b=0}else if(v===1)this.b=1;else if(v===22)this.b=0;else if(v===7)[this.fg,this.bg]=[this.bg??'#101319',this.fg??'#dfe5ee'];else if(v===38||v===48){let q;if(n[i+1]===5){q=p256(n[i+2]);i+=2}else{q=`rgb(${n[i+2]},${n[i+3]},${n[i+4]})`;i+=4}if(v===38)this.fg=q;else this.bg=q}else if(v>=30&&v<38)this.fg=P16[v-30];else if(v===39)this.fg=null;else if(v>=40&&v<48)this.bg=P16[v-40];else if(v===49||v===27)this.bg=null;else if(v>=90&&v<98)this.fg=P16[v-82]}return}
  const d=n[0]||1;if(k==='H'||k==='f'){this.y=Math.min(this.R-1,d-1);this.x=Math.min(this.C-1,(n[1]||1)-1)}else if(k==='A')this.y=Math.max(0,this.y-d);else if(k==='B')this.y=Math.min(this.R-1,this.y+d);else if(k==='C')this.x=Math.min(this.C-1,this.x+d);else if(k==='D')this.x=Math.max(0,this.x-d);else if(k==='G')this.x=d-1;else if(k==='d')this.y=Math.min(this.R-1,d-1);else if(k==='X')for(let x=this.x;x<Math.min(this.C,this.x+d);x++)this.g[this.y][x]=null;
  else if(k==='r'){this.top=(n[0]||1)-1;this.bot=Math.min(this.R,n[1]||this.R)-1;this.x=this.y=0}else if(k==='K'){const r=this.g[this.y],v=n[0]||0;for(let x=v===0?this.x:0;x<(v===1?this.x+1:this.C);x++)r[x]=null}else if(k==='J'){const v=n[0]||0;if(v===2||v===3)this.g=this.g.map(()=>this.row());else for(let y=this.y;y<this.R;y++)for(let x=y===this.y?this.x:0;x<this.C;x++)this.g[y][x]=null}}
 seek(t){if(t<this.now)this.reset();this.now=t;for(;;){this.peek??=this.next();if(!this.peek||this.peek[0]>t)break;const e=this.peek;this.peek=null;this.write(e[1])}}
 draw(c,x,y,w,h,px,z=1){px=Math.round(px*z);const cw=w*z/this.C,ch=h*z/this.R,X=i=>Math.round(x+i*cw),Y=j=>Math.round(y+j*ch);c.textAlign='left';c.textBaseline='alphabetic';for(let j=0;j<Math.min(this.R,Math.ceil(this.R/z));j++)for(let i=0;i<Math.min(this.C,Math.ceil(this.C/z));i++){const q=this.g[j][i];if(!q)continue;const[s,f,b,bo]=q,x0=X(i),y0=Y(j),W=X(i+1)-x0,H=Y(j+1)-y0;if(b){c.fillStyle=b;c.fillRect(x0,y0,W,H)}if(s===' ')continue;c.fillStyle=f??'#dfe5ee';
   if(s==='▀')c.fillRect(x0,y0,W,Math.round(H/2));else if(s>='█'&&s<='▏')c.fillRect(x0,y0,Math.round(W*(0x2590-s.charCodeAt(0))/8),H);else{c.font=`${bo?'bold ':''}${px}px Menlo,Consolas,"DejaVu Sans Mono",monospace`;c.fillText(s,x0,y0+H*.78)}}}}


// the page's player
const $=s=>document.querySelector(s),cv=$('#term'),c=cv.getContext('2d'),REC=[...document.querySelectorAll('[data-rec]')];let Q=null,pos=0,play=false,last=0,cur='';
function paint(){const full=Q&&Q.C>100;c.fillStyle='#101319';c.fillRect(0,0,cv.width,cv.height);if(Q){Q.seek(pos);full?Q.draw(c,0,0,cv.width,cv.height,14):Q.draw(c,16,12,cv.width-32,cv.height-24,20)}$('#seek').value=Q?pos/Q.end*1000:0;$('#time').textContent=Q?pos.toFixed(1)+' of '+Q.end.toFixed(1)+' s':''}
function tick(n){if(play&&Q){pos=Math.min(Q.end,pos+Math.min(.5,(n-last)/1000)*+$('#speed').value);if(pos>=Q.end)set(false);paint()}last=n;requestAnimationFrame(tick)}
function set(v){play=v;$('#play').textContent=v?'Pause':'Play'}
async function load(b){const mine=cur=b.dataset.rec;set(false);REC.forEach(x=>x.setAttribute('aria-pressed',x===b));$('#note').textContent=b.dataset.note;$('#time').textContent='Loading';
 try{const r=await fetch('rec/'+mine);if(!r.ok)throw 0;const s=mine.endsWith('.gz')?await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).text():await r.text();if(mine!==cur)return;
  Q=new Term(s,+(b.dataset.c||100),+(b.dataset.r||30));pos=+(b.dataset.from||0);$('#speed').value=b.dataset.speed||1;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;if(calm)pos=Q.end*.6;paint();set(!calm)}
 catch(e){console.error(e);if(mine===cur){Q=null;paint();$('#note').textContent="That recording didn't load. Check your connection, then press its button again."}}}
REC.forEach(b=>b.onclick=()=>load(b));$('#play').onclick=()=>{if(!Q)return;if(!play&&pos>=Q.end)pos=0;set(!play)};$('#seek').onchange=e=>{if(Q){set(false);pos=e.target.value/1000*Q.end;paint()}};
load(REC[0]);requestAnimationFrame(tick);
