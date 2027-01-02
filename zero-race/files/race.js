// node race.js FRAMES WORKERS  draws Sparky and Ohm with the real NeverCode host code and encodes the clip.
// Version 2: hands back memory as it goes. Version 1 ran out of memory on the Pi Zero 2 W about 10 minutes in.
// Writes race-log-<worker>.txt: one line per second of finished video, with real elapsed time. Nothing else is recorded.
const {createCanvas,GlobalFonts}=require('@napi-rs/canvas'),{spawn,fork}=require('child_process'),fs=require('fs'),path=require('path');
const W=1280,H=720,FPS=30,N=+process.argv[2],P=+process.argv[3],me=process.argv[4];
if(me===undefined){const t0=Date.now();let left=P,bad=0;
 for(let i=0;i<P;i++)fork(__filename,[N,P,i,t0],{execArgv:['--expose-gc']}).on('exit',x=>{bad|=x;if(--left)return;
  const draw=(Date.now()-t0)/1000;if(bad){console.log('FAILED');process.exit(1)}
  fs.writeFileSync('parts.txt',[...Array(P).keys()].map(k=>`file 'part-${k}.mp4'`).join('\n'));
  spawn('ffmpeg',['-y','-loglevel','error','-f','concat','-i','parts.txt','-c','copy','race.mp4']).on('close',c=>{
   const s=(Date.now()-t0)/1000;console.log(JSON.stringify({frames:N,workers:P,seconds:+s.toFixed(2),fps:+(N/s).toFixed(2),ok:c===0}))})});
}else{
 GlobalFonts.registerFromPath(path.join(__dirname,'Bangers.ttf'),'Bangers');const R=globalThis.RIG=require('./rig.js'),t0=+process.argv[5];
 const cv=createCanvas(W,H),c=cv.getContext('2d'),sm=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)};
 const TS=[[0,'neutral'],[1.5,'excited'],[4,'angry'],[6,'scared'],[8,'idea'],[10.5,'love'],[13,'excited'],[16,'burnt'],[18.5,'happy']],TO=[[0,'neutral'],[2,'disagree'],[4.5,'smug'],[7,'worried'],[9,'amazed'],[11.5,'happy'],[14,'angry'],[17,'sad'],[19,'smug']];
 const talk=(t,on)=>on?{o:.45+.4*Math.sin(t*19)*Math.sin(t*7.3),w:.5+.4*Math.sin(t*11)}:null;
 function frame(T){const t=T%20,who=Math.floor(T/2.5)%2;
  const g=c.createRadialGradient(640,300,40,640,300,900);g.addColorStop(0,'#8fd0c0');g.addColorStop(1,'#2f7d88');c.fillStyle=g;c.fillRect(0,0,W,H);
  c.save();c.globalAlpha=.1;c.fillStyle='#fff';for(let x=0;x<W;x+=80)c.fillRect(x,0,40,575);c.restore();
  const q=c.createLinearGradient(0,575,0,H);q.addColorStop(0,'#a5643c');q.addColorStop(1,'#5a2f24');c.fillStyle=q;c.fillRect(0,575,W,145);
  const s=R.stateAt('s',TS,t),o=R.stateAt('o',TO,t),L=R.sparkyLight(s,t);
  c.save();c.translate(370,668);c.scale(1,1);R.sparky(c,s,t,talk(t,!who));c.restore();
  R.COS.cup=1;const p=T%7.5,k=sm((p-.2)/.5)*(1-sm((p-2)/.5));o.lx=-122+68*k;o.ly=-196-128*k;o.tilt=.5*k;o.hl='fist';
  c.save();c.translate(930,668);c.scale(.92,.92);R.ohm(c,o,t+.4,talk(t,who),{...L,near:.6});c.restore();R.COS.cup=0;
  c.font='54px Bangers';c.textAlign='center';c.lineJoin='round';c.lineWidth=9;c.strokeStyle='#0d0a18';c.fillStyle='#fff';const m=who?'I shall put the kettle on.':'ARE WE RENDERED YET?';c.strokeText(m,640,84);c.fillText(m,640,84)}
 const a=Math.floor(N*me/P),b=Math.floor(N*(+me+1)/P),log=fs.openSync(`race-log-${me}.txt`,'w');
 const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s',`${W}x${H}`,'-r',FPS,'-i','-','-c:v','libx264','-threads','1','-preset','faster','-crf','19','-pix_fmt','yuv420p',`part-${me}.mp4`],{stdio:['pipe','inherit','inherit']});
 ff.on('close',x=>process.exit(x));
 (async()=>{for(let i=a;i<b;i++){frame(i/FPS);const d=cv.data();if(!ff.stdin.write(Buffer.from(d.buffer,d.byteOffset,d.byteLength)))await new Promise(r=>ff.stdin.once('drain',r));
  if(i%5===0)global.gc();
  if((i-a+1)%15===0)fs.writeSync(log,`${((Date.now()-t0)/1000).toFixed(2)} ${i-a+1}\n`)}ff.stdin.end()})();
}
