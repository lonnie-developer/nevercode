// The word and the bottle are drawn once on a flat canvas. A shader then bends, drips and burns that picture as the heat goes up.
(async()=>{
await Promise.all([document.fonts.load('80px Chango','REGRET'),document.fonts.load('800 20px Fig','a')]).catch(()=>{});
const $=i=>document.getElementById(i),cv=$('c'),gl=cv.getContext('webgl',{antialias:false,premultipliedAlpha:false}),inp=$('h');
// heat: background, word, second colour
const PAL=[[1,'#9fe0b0','#0b4a32','#d8f5c4'],[3,'#ffe14a','#7a3200','#fff6b0'],[5,'#ff9d2e','#6e0f0a','#ffd65c'],[7,'#ff4b3a','#4a0016','#ffb02e'],[8.6,'#ff2f7d','#3a0030','#ffd21f'],[10,'#1a0008','#ffe25c','#ffb02e']];
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),css=c=>`rgb(${c.map(Math.round)})`;
const pal=h=>{let i=0;while(i<PAL.length-2&&h>PAL[i+1][0])i++;const a=PAL[i],b=PAL[i+1];let k=Math.min(1,Math.max(0,(h-a[0])/(b[0]-a[0])));k=k*k*(3-2*k);return[1,2,3].map(j=>{const x=hex(a[j]),y=hex(b[j]);return x.map((v,q)=>v+(y[q]-v)*k)})};
const SAY=[['A polite tingle.','Fine for bishops, librarians and people from Ohio.','Nobody has complained.'],['Oh, hello.','You will notice it. You will not mention it.','One person coughed.'],['Now we\'re talking.','Goes on eggs. Goes on everything.','Our most sensible bottle.'],['Warm in here?','You have taken your sweater off. Good call.','Keep some bread nearby.'],['That\'s spicy.','Your ears have joined in.','Milk works better than water.'],['Properly hot.','You are now telling people you\'re fine.','You are not fine.'],['Bad idea.','The label is a warning. The warning is a dare.','Do not touch your eyes.'],['Very bad idea.','You can hear colors, and they are all red.','Seriously. Your eyes. Don\'t.'],['Call your mother.','Tell her you love her. Tell her about the sauce.','She did warn you.'],['Regret.','This is the one we named it after.','No refunds.']];
const VS='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}';
const FS=`precision highp float;varying vec2 v;uniform sampler2D T;uniform vec2 S;uniform vec3 A,B,C;uniform float t,h;
float n1(float x){return fract(sin(x*127.1)*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=dot(i,vec2(1.,57.));return mix(mix(n1(a),n1(a+1.),f.x),mix(n1(a+57.),n1(a+58.),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p=p*2.03+7.1;a*=.5;}return s;}
float s1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(n1(i),n1(i+1.),f);}
void main(){float as=S.x/S.y;vec2 u=v,q=vec2(v.x*as,v.y);
 float w=smoothstep(2.5,8.,h),m=smoothstep(6.2,10.,h);
 // heat haze
 u.x+=w*.007*sin(q.y*26.-t*4.2+sin(q.x*7.+t))/as;u.y+=w*.006*sin(q.x*19.+t*3.1)+w*.012*(fb(q*5.+vec2(0.,t*1.1))-.5);
 // each narrow column of the word slides down by its own amount, so the letters melt
 float cx=q.x*13.;float dr=pow(s1(cx+3.),2.2)*.75+pow(s1(cx*2.7+9.),3.)*.35;
 vec4 o=vec4(0.);float len=m*dr*(.5+.05*sin(t*.8+cx));
 for(int i=0;i<22;i++){float f=float(i)/21.;vec4 s=texture2D(T,vec2(u.x+m*.004*sin(u.y*30.+cx),u.y-len*f));if(s.r>o.r)o.r=s.r;}
 vec2 ub=u;ub.x+=m*.012*sin(q.y*9.+t*2.)/as;vec4 bt=texture2D(T,ub);
 // background: slow blobs that turn into flame
 float y=1.-v.y;float bl=fb(q*2.2+vec2(sin(t*.2),-t*(.12+w*.9)));
 float fl=smoothstep(.0,.55,bl-y*(1.5-m*.55)+.1+w*.18)*w;
 float dots=smoothstep(.0,.12,(bl+.12-y*.75)*.9-length(fract(q*vec2(46.)+.5*vec2(0.,mod(floor(q.x*46.),2.)))-.5));
 vec3 c=mix(A,C,dots*.55*(1.-w));vec3 hot=mix(C,mix(vec3(.62,.03,.03),vec3(.93,.2,.03),smoothstep(.25,.75,bl-y*.5)),m);c=mix(c,hot,fl);
 vec3 word=mix(B,mix(vec3(1.,.93,.45),vec3(1.,.28,.05),clamp(v.y*1.3+.3*fb(q*6.-t)-.2,0.,1.)),smoothstep(0.,.3,m));
 c=mix(c,word,smoothstep(.35,.6,o.r));
 // a glossy lip on each drip
 if(m>.02){float e=smoothstep(.35,.6,o.r)-smoothstep(.35,.6,texture2D(T,vec2(u.x-.004,u.y-len)).r);c+=clamp(e,0.,1.)*m*.10;}
 // bottle: g = flat shade, b = highlight, a = mask
 vec3 glass=mix(B*.55,vec3(.75,.05,.03),.55+.3*m);vec3 bc=glass*(.45+1.25*bt.g);bc=mix(bc,mix(vec3(1.),A,.12),bt.b);
 c=mix(c,bc,bt.a<.999?smoothstep(.0,.2,1.-bt.a):0.);
 gl_FragColor=vec4(c,1.);}`;
const sh=(k,s)=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o},P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(P,0,'p');gl.vertexAttribPointer(gl.getAttribLocation(P,'p'),2,gl.FLOAT,false,0,0);
const U=n=>gl.getUniformLocation(P,n),uT=U('T'),uS=U('S'),uA=U('A'),uB=U('B'),uC=U('C'),ut=U('t'),uh=U('h');
const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);
// picture channels: red = the word, green = bottle shading, blue = bottle highlight and label, alpha below 1 = inside the bottle
function paint(W,H){const word=document.createElement('canvas');word.width=W;word.height=H;let c=word.getContext('2d',{willReadFrequently:true});c.fillStyle='#000';c.fillRect(0,0,W,H);const tall=W<H*.9;c.fillStyle='#f00';c.textAlign='center';c.textBaseline='alphabetic';
 const fit=(s,w)=>{c.font='100px Chango';return 100*w/c.measureText(s).width};
 if(tall){const z=fit('GRET',W*.94);const f=Math.min(z,H*.2);c.font=`${f}px Chango`;c.fillText('RE',W/2,H*.105+f*.75);c.fillText('GRET',W/2,H*.105+f*1.55)}else{const f=Math.min(fit('REGRET',W*.95),H*.6);c.font=`${f}px Chango`;c.fillText('REGRET',W/2,H*.10+f*.78)}
 const wd=c.getImageData(0,0,W,H);
 const bot=document.createElement('canvas');bot.width=W;bot.height=H;c=bot.getContext('2d',{willReadFrequently:true});const k=tall?H*.46/640:H*.80/640,bx=W/2,by=tall?Math.min(H*.68,H-282*W/cv.clientWidth):H*.975;c.translate(bx,by);c.rotate(tall?.1:.07);c.scale(k,k);
 const body=()=>{c.beginPath();c.moveTo(-88,0);c.quadraticCurveTo(-104,0,-104,-18);c.lineTo(-104,-300);c.bezierCurveTo(-104,-372,-40,-392,-36,-452);c.lineTo(-34,-540);c.lineTo(34,-540);c.lineTo(36,-452);c.bezierCurveTo(40,-392,104,-372,104,-300);c.lineTo(104,-18);c.quadraticCurveTo(104,0,88,0);c.closePath()};
 const cap=()=>{c.beginPath();c.roundRect(-46,-622,92,92,[16,16,8,8])};const px=(g,b)=>`rgb(255,${g},${b})`;
 body();c.fillStyle=px(120,0);c.fill();c.save();body();c.clip();c.fillStyle=px(60,0);c.beginPath();c.moveTo(40,20);c.lineTo(120,20);c.lineTo(120,-640);c.lineTo(14,-640);c.bezierCurveTo(20,-420,66,-400,62,-300);c.closePath();c.fill();c.fillStyle=px(200,0);c.fillRect(-92,-300,16,270);c.restore();
 cap();c.fillStyle=px(18,0);c.fill();c.fillStyle=px(70,0);for(let i=0;i<5;i++)c.fillRect(-38+i*18,-614,6,76);
 c.save();body();c.clip();c.fillStyle=px(0,255);c.fillRect(-120,-272,240,196);c.fillStyle=px(40,30);c.textAlign='center';c.font='58px Chango';const z=Math.min(58,58*186/c.measureText('REGRET').width);c.font=`${z}px Chango`;c.fillText('REGRET',0,-214);
 // the little face: it is having a hard time
 c.lineWidth=9;c.lineCap='round';c.strokeStyle=px(40,30);c.beginPath();c.moveTo(-46,-178);c.lineTo(-22,-166);c.lineTo(-46,-154);c.moveTo(46,-178);c.lineTo(22,-166);c.lineTo(46,-154);c.stroke();c.beginPath();c.ellipse(0,-126,26,20,0,0,7);c.fill();c.fillStyle=px(150,0);c.beginPath();c.ellipse(4,-110,13,20,0,0,7);c.fill();c.restore();
 c.fillStyle=px(0,215);c.save();body();c.clip();c.beginPath();c.roundRect(-86,-350,13,60,7);c.fill();c.beginPath();c.roundRect(-24,-520,9,70,5);c.fill();c.restore();
 const bd=c.getImageData(0,0,W,H),out=new Uint8Array(W*H*4);for(let i=0;i<out.length;i+=4){const m=bd.data[i+3];out[i]=wd.data[i];out[i+1]=bd.data[i+1];out[i+2]=bd.data[i+2];out[i+3]=255-Math.min(255,m)}
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,out)}
function size(){const d=Math.min(devicePixelRatio,1.5),W=Math.round(cv.clientWidth*d),H=Math.round(cv.clientHeight*d);if(W===cv.width&&H===cv.height)return;cv.width=W;cv.height=H;gl.viewport(0,0,W,H);paint(W,H)}
size();addEventListener('resize',size);
let heat=1,last=-1;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function frame(ms){requestAnimationFrame(frame);heat+=(+inp.value-heat)*.12;const[a,b,c]=pal(heat),n=Math.round(+inp.value),r=document.documentElement.style;r.setProperty('--bg',css(a));r.setProperty('--ink',css(b));
 if(n!==last){last=n;const[x,y,z]=SAY[n-1];$('t').textContent=x;$('d').textContent=y;$('w').textContent=z;$('o').textContent=n;$('b').textContent=n===10?'Buy it anyway, $9':'Buy a bottle, $9'}
 gl.uniform1i(uT,0);gl.uniform2f(uS,cv.width,cv.height);for(const[u,k]of[[uA,a],[uB,b],[uC,c]])gl.uniform3f(u,k[0]/255,k[1]/255,k[2]/255);gl.uniform1f(ut,calm?1:ms/1000);gl.uniform1f(uh,heat);gl.drawArrays(gl.TRIANGLES,0,3)}
$('b').onclick=()=>{$('b').textContent='This shop is pretend. Your mouth is safe.'};
frame(performance.now());
})();
