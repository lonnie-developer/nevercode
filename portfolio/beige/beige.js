// There is no picture of a wall here. A canvas holds how HIGH each point is, and a shader works out the light and the shadows.
(async()=>{
await Promise.all([document.fonts.load('700 80px Jost','Beige'),document.fonts.load('20px Jost','a')]).catch(()=>{});
const $=i=>document.getElementById(i),cv=$('c'),gl=cv.getContext('webgl',{antialias:false});
const TINS=[['Beige','#d6c3a3','The original. We tried to improve it and apologized.'],['Unsent Email','#dccdb4','You wrote it. You felt better. You deleted it.'],['Toast, Briefly','#d2b58a','Taken out four seconds early.'],['Waiting Room','#cdc0a6','The doctor will see you shortly.'],['Cardigan','#c9ad84','Goes with your other cardigan.'],['Tuesday','#d9c9ae','Not Monday. Not yet Wednesday.'],['Good Envelope','#e2d5bd','The thick kind. Somebody is getting married.'],['Someone\'s Uncle','#c4a67c','Has a boat. Will mention the boat.']];
const VS='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}';
const FS=`precision highp float;varying vec2 v;uniform sampler2D T;uniform vec2 S,L;uniform vec3 A,B;uniform float t,k,r;
float n1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(n1(i),n1(i+vec2(1.,0.)),f.x),mix(n1(i+vec2(0.,1.)),n1(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;a*=.5;}return s;}
float H(vec2 q){return texture2D(T,vec2(q.x*S.y/S.x,q.y)).r;}
void main(){float as=S.x/S.y;vec2 q=vec2(v.x*as,v.y);float e=1.4/S.y;
 // plaster: broad trowel sweeps plus fine grain
 float edge=v.x*as+.10*(fb(vec2(q.y*3.,1.))-.5)+.018*sin(q.y*70.)*n2(vec2(q.y*30.,3.));float front=k*(as+.35)-.15;float wet=smoothstep(front+.006,front-.006,edge);
 float hh=H(q);
 #define P(x) (.0045*fb((x)*vec2(3.,7.)+fb((x)*2.)*2.)+.0011*n2((x)*170.)+.0007*n2((x)*420.))
 vec2 g=vec2(H(q+vec2(e,0.))-H(q-vec2(e,0.)),H(q+vec2(0.,e))-H(q-vec2(0.,e)))/(2.*e)*.052;
 float e2=.0016;float p0=P(q);g+=vec2(P(q+vec2(e2,0.))-p0,P(q+vec2(0.,e2))-p0)/e2*.55;
 // fresh roller marks behind the moving edge
 float near=wet*exp(-(front-edge)*2.2)*step(.001,k)*step(k,.999);g+=vec2(0.,cos(q.y*260.)*.16)*near;
 vec3 N=normalize(vec3(-g,1.));vec3 lp=vec3(L.x*as,L.y,.34);vec3 pos=vec3(q,hh*.052);vec3 l=normalize(lp-pos);
 float sh=1.;vec2 dir=(lp.xy-q);float dl=length(dir);dir/=max(dl,.001);float slope=(lp.z-pos.z)/max(dl,.02);float jit=n1(v*S)*.6+.4;
 for(int i=1;i<=30;i++){float s=float(i)/30.;s=s*s*.26*jit+.0015;if(s>dl)break;float hz=pos.z+s*slope;float h2=H(q+dir*s)*.052;sh=min(sh,1.-clamp((h2-hz)/(.0022+s*.035),0.,1.));}
 float df=max(dot(N,l),0.);float fall=1./(1.+dl*dl*.75);vec3 base=mix(A,B,wet);
 float ao=clamp(1.-(texture2D(T,v).g-hh)*.55,.55,1.);
 vec3 warm=vec3(1.04,1.,.93),cool=vec3(.99,.975,.965);
 vec3 c=base*(warm*df*sh*fall*.74+cool*.70*ao*(.88+.12*dot(N,normalize(vec3(-.3,-.8,.6)))));
 vec3 hv=normalize(l+vec3(0.,0.,1.));c+=vec3(1.,.97,.9)*pow(max(dot(N,hv),0.),38.)*sh*(.035+.42*near);
 c=pow(clamp(c,0.,1.),vec3(.96));c+=(n1(v*S+7.)-.5)*.008;gl_FragColor=vec4(c,1.);}`;
const sh=(k,s)=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o},P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const lp=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
const U=Object.fromEntries(['S','L','A','B','t','k','r'].map(n=>[n,gl.getUniformLocation(P,n)]));
gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);
const hex=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,1));
let W,H,D,sel=0,old=0,k=1,press=TINS.map((_,i)=>i?0:1),rects=[];
const box=(a,w,h,r)=>{const o=new Float32Array(a.length);for(let pass=0;pass<2;pass++){const s=pass?o.slice():a;for(let y=0;y<h;y++){let u=0;const q=y*w;for(let x=-r;x<=r;x++)u+=s[q+Math.min(w-1,Math.max(0,x))];for(let x=0;x<w;x++){o[q+x]=u/(2*r+1);u+=s[q+Math.min(w-1,x+r+1)]-s[q+Math.max(0,x-r)]}}const m=o.slice();for(let x=0;x<w;x++){let u=0;for(let y=-r;y<=r;y++)u+=m[Math.min(h-1,Math.max(0,y))*w+x];for(let y=0;y<h;y++){o[y*w+x]=u/(2*r+1);u+=m[Math.min(h-1,y+r+1)*w+x]-m[Math.max(0,y-r)*w+x]}}}return o};
function layout(){W=innerWidth;H=innerHeight;const tall=W<H*.9,m=Math.max(20,W*.05),cols=tall?2:4,rows=tall?4:2,g=tall?12:Math.min(20,W*.014),cw=(W-2*m-g*(cols-1))/cols,ch=tall?Math.min(62,H*.075):Math.min(92,H*.115),top=H-(tall?58:58)-rows*ch-(rows-1)*g;
 rects=TINS.map((_,i)=>[m+(i%cols)*(cw+g),top+Math.floor(i/cols)*(ch+g),cw,ch]);$('chips').innerHTML='';rects.forEach(([x,y,w,h],i)=>{const b=document.createElement('button');b.textContent=TINS[i][0];b.onclick=()=>pick(i);Object.assign(b.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});$('chips').append(b)});
 document.querySelector('.now').style.top=top-(tall?96:92)+'px'}
function build(){D=Math.min(devicePixelRatio,1.5);const w=cv.width=Math.round(W*D),h=cv.height=Math.round(H*D);gl.viewport(0,0,w,h);const o=document.createElement('canvas');o.width=w;o.height=h;const c=o.getContext('2d',{willReadFrequently:true});c.scale(D,D);c.fillStyle='rgb(110,0,0)';c.fillRect(0,0,W,H);
 const tall=W<H*.9,top=rects[0][1];c.textAlign='left';c.textBaseline='alphabetic';c.font='700 100px Jost';const mm=c.measureText('Beige'),avail=top-(tall?185:180);const f=Math.min(100*(W-2*rects[0][0])/(mm.width*1.02),avail/.98);c.font=`700 ${f}px Jost`;const tw=c.measureText('Beige').width;c.fillStyle='rgb(235,0,0)';c.fillText('Beige',tall?rects[0][0]:rects[0][0]-f*.04,(tall?70+avail*.5+f*.3:66+f*.80));
 rects.forEach(([x,y,cw,ch],i)=>{const q=press[i],b=178-q*118;c.fillStyle=`rgb(${b},0,0)`;c.beginPath();c.roundRect(x,y,cw,ch,14);c.fill();c.fillStyle=`rgb(${b-58+q*92},0,0)`;c.textAlign='center';let z=Math.min(ch*.46,34);c.font=`700 ${z}px Jost`;const l=c.measureText(TINS[i][0]).width;if(l>cw-24){z*=(cw-24)/l;c.font=`700 ${z}px Jost`}c.fillText(TINS[i][0],x+cw/2,y+ch/2+z*.33)});
 const d=c.getImageData(0,0,w,h).data,a=new Float32Array(w*h);for(let i=0;i<a.length;i++)a[i]=d[i*4];const s=box(a,w,h,Math.max(1,Math.round(1.1*D))),s2=box(a,w,h,Math.round(9*D)),out=new Uint8Array(w*h*4);for(let i=0;i<a.length;i++){out[i*4]=s[i];out[i*4+1]=s2[i];out[i*4+3]=255}
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,out)}
function pick(i){if(i===sel&&k>=1)return;old=sel;sel=i;k=0;press=TINS.map((_,j)=>j===i?1:0);build();say()}
const say=()=>{$('n').textContent=TINS[sel][0];$('d').textContent=TINS[sel][2]};
const all=()=>{layout();build()};all();say();addEventListener('resize',all);
let lx=.2,ly=.15,mx=null,my=0,last=0;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;addEventListener('pointermove',e=>{mx=e.clientX/W;my=e.clientY/H;last=performance.now()});
function frame(ms){requestAnimationFrame(frame);const t=ms/1000;const idle=mx===null||ms-last>6000;const gx=idle?(calm?.18:.5+.46*Math.cos(t*.42+2.4)):mx,gy=idle?(calm?.1:.24+.20*Math.sin(t*.61)):my;lx+=(gx-lx)*.07;ly+=(gy-ly)*.07;k=calm?1:Math.min(1,k+1/75);const kk=k*k*(3-2*k);
 gl.uniform2f(U.S,cv.width,cv.height);gl.uniform2f(U.L,lx,ly);gl.uniform3f(U.A,...hex(TINS[old][1]));gl.uniform3f(U.B,...hex(TINS[sel][1]));gl.uniform1f(U.t,t);gl.uniform1f(U.k,k>=1?1:kk);gl.drawArrays(gl.TRIANGLES,0,3)}
frame(performance.now());window.__light=(x,y)=>{mx=x;my=y;last=1e12};
})();
