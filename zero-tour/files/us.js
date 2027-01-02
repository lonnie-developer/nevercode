// Sparky and Ohm, drawn by the Zero and sent as text. node us.js us-long.json 160 45   |   node us.js us-short.json 90 80
// Needs rig.js beside it and @napi-rs/canvas. Draws as many pictures a second as the computer can manage; the time on the wall decides the pose.
const fs=require('fs'),path=require('path');const {createCanvas}=require(process.env.CANVAS||'@napi-rs/canvas');const R=require(path.join(__dirname,'rig.js'));
const D=JSON.parse(fs.readFileSync(process.argv[2])),C=+process.argv[3],ROW=+process.argv[4],W=C,H=(ROW-1)*2,cv=createCanvas(W,H),c=cv.getContext('2d',{willReadFrequently:true});
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=k=>{k=cl(k);return k*k*(3-2*k)};
const FIX={s:{worried:'scared',amazed:'excited',disagree:'angry',smug:'happy'},o:{excited:'amazed',scared:'worried',love:'happy',idea:'smug',burnt:'sad'}};
const TR={s:[[0,'excited',{px:0}]],o:[[0,'amazed',{px:0}]]};for(const l of D.lines){const w=l.who,o=w==='s'?'o':'s';TR[w].push([l.start-.1,FIX[w][l.mood]??l.mood,{px:w==='s'?.35:-.35}]);TR[o].push([l.start+.3,FIX[o][l.react]??l.react,{px:o==='s'?.7:-.7}])}
const talk=(w,t)=>{for(const l of D.lines)if(l.who===w&&t>=l.start&&t<l.end){const e=l.env[Math.min(l.env.length-1,Math.floor((t-l.start)*60))];return{o:e[0]*.95,w:e[1]}}return null};
const state=(w,t)=>{const q=TR[w];let i=q.length-1;while(i&&q[i][0]>t)i--;const s=R.stateAt(w,q.slice(Math.max(0,i-3),i+1),t);const a=D.wave[w==='s'?0:1],k=sm((t-a)/.3)*sm((a+(w==='s'?2.6:1.9)-t)/.3);if(k>0){const g=w==='s'?1:-1,x=(w==='s'?150:185)+38*Math.sin(t*11),y=w==='s'?-330:-430;if(w==='s'){s.rx+=(x-s.rx)*k;s.ry+=(y-s.ry)*k}else{s.lx+=(-x-s.lx)*k;s.ly+=(y-s.ly)*k}}return s};
const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#1c2f6e');bg.addColorStop(.72,'#4a2f86');bg.addColorStop(.721,'#0f6a5d');bg.addColorStop(1,'#08352f');
function host(w,t,x,y,k){c.save();c.translate(x,y);c.scale(k,k);w==='s'?R.sparky(c,state('s',t),t,talk('s',t)):R.ohm(c,state('o',t),t+.4,talk('o',t),null,null);c.restore()}
function draw(t){c.globalAlpha=1;c.fillStyle=bg;c.fillRect(0,0,W,H);for(let i=0;i<26;i++){const x=R.hash(i)*W,y=R.hash(i+50)*H*.6;c.fillStyle=`rgba(255,255,255,${.25+.6*Math.abs(Math.sin(t*1.5+i))})`;c.fillRect(x|0,y|0,1,1)}
 if(D.tall){const k=W/560;host('o',t,W*.66,H*.62,k*1.12);host('s',t,W*.34,H*.97,k*1.3)}else{const k=H/590;host('o',t,W*.69,H*.965,k);host('s',t,W*.31,H*.965,k*1.12)}}
let prev=new Int32Array(W*H).fill(-1),out=[],n=0,t0=0,last=0,fps=0;
function send(t){let d=c.getImageData(0,0,W,H).data,px=new Int32Array(W*H);const b=t<1.1?[12,8,5,3,2][Math.min(4,Math.floor(t/.22))]:1,m=D.melt!=null&&t>D.melt?Math.min(1,(t-D.melt)/.5)*Math.min(1,Math.max(0,(D.melt+3.2-t)/.5)):0;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){let X=x,Y=y;if(b>1){X=Math.min(W-1,(x/b|0)*b+(b>>1));Y=Math.min(H-1,(y/b|0)*b+(b>>1))}if(m){X=cl(Math.round(x+m*7*Math.sin(y*.11+t*5)),0,W-1);Y=cl(Math.round(y-m*9*Math.abs(Math.sin(x*.17+t*2))),0,H-1)}const i=(Y*W+X)*4;px[y*W+x]=(d[i]&248)<<16|(d[i+1]&248)<<8|(d[i+2]&248)}
 let s='\x1b[?2026h',f=-1,g=-1;for(let r=0;r<H;r+=2){let pen=-9;for(let x=0;x<W;x++){const a=px[r*W+x],e=px[(r+1)*W+x];if(a===prev[r*W+x]&&e===prev[(r+1)*W+x])continue;if(pen!==x)s+=`\x1b[${r/2+1};${x+1}H`;if(a!==f){s+=`\x1b[38;2;${a>>16};${a>>8&255};${a&255}m`;f=a}if(e!==g){s+=`\x1b[48;2;${e>>16};${e>>8&255};${e&255}m`;g=e}s+='▀';pen=x+1}}prev=px;
 const bar=` Raspberry Pi Zero 2 W   picture ${String(n).padStart(4)}   ${fps.toFixed(1)} a second`;return s+`\x1b[${ROW};1H\x1b[0m\x1b[38;2;255;210;63m${bar.padEnd(C-1).slice(0,C-1)}\x1b[0m\x1b[?2026l`}
process.stdout.write('\x1b[?25l\x1b[2J');draw(0);send(0);prev.fill(-1);t0=performance.now();
(function go(){const t=(performance.now()-t0)/1000;if(t>D.dur){process.stdout.write(`\x1b[0m\x1b[?25h\x1b[${ROW};1H\x1b[2K${n} pictures in ${t.toFixed(1)} seconds, ${(n/t).toFixed(1)} a second\n`);return}
 draw(t);n++;if(last)fps=fps?fps*.85+.15*1000/(performance.now()-last):1000/(performance.now()-last);last=performance.now();const s=send(t);const nx=()=>setTimeout(go,Math.max(0,n*1000/30-(performance.now()-t0)));if(process.stdout.write(s))nx();else process.stdout.once('drain',nx)})();
