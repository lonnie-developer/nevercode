// Never Code fireworks simulator. No libraries, no images, no sound files: everything you see and hear is computed here.
// The trick: nothing remembers where a spark was. path() in the shader is a formula that takes a spark's age
// and says where it must be, so the graphics chip can work out every spark at once.
'use strict';
const TAU=Math.PI*2,$=s=>document.querySelector(s);
let seed=1;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647},rr=(a,b)=>a+(b-a)*rnd(),pick=a=>a[Math.floor(rnd()*a.length)];
const Q=new URLSearchParams(location.search),CAP=Q.has('cap');seed=CAP?+(Q.get('seed')||7):1+Date.now()%2147483000;

// ---------- colors: named after the metal salts that make them in real fireworks
const C={red:[1,.085,.05],       // strontium
 green:[.1,1,.2],                // barium
 blue:[.10,.24,1],               // copper (the hard one)
 yellow:[1,.72,.1],              // sodium
 gold:[1,.55,.16],               // charcoal and iron
 silver:[.85,.93,1.1],           // titanium, magnesium
 orange:[1,.32,.04],             // calcium
 purple:[.62,.13,1],             // strontium and copper together
 pink:[1,.25,.5],teal:[.06,.85,.75]};

// ---------- graphics setup
const cv=$('#sky'),gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:CAP});
if(!gl)document.body.classList.add('nogl');if(CAP)document.body.classList.add('cap');
const hdr=gl&&(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));
function prog(vs,fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\nprecision highp float;precision highp int;\n'+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h)+s.split('\n').map((l,i)=>i+3+' '+l).join('\n'));gl.attachShader(p,h)}
 gl.bindAttribLocation(p,0,'aD');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name.replace('[0]','');u[a]=gl.getUniformLocation(p,a)}return{p,u}}

const HASH=`float h1(float n){return fract(sin(n*127.1+3.7)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;

// ---------- the sparks
const PATH=HASH+`
in vec4 aD;                      // direction and speed of this spark, plus a random number
uniform mat4 uVP;uniform vec2 uRes;uniform float uT,uFlip,uR,uK,uG,uLife,uTrail,uSplit,uSeed;uniform vec3 uP0,uP1;uniform int uKind;uniform vec2 uTurn;
float q(float t){return(1.-exp(-uK*t))/uK;}
vec3 path(float t){              // where is this spark, t seconds after it was lit?
 if(uKind==1){float u=clamp(t/uLife,0.,1.),e=1.-(1.-u)*(1.-u);vec3 p=mix(uP0,uP1,e);p.x+=sin(t*9.+uSeed)*1.2*u;return p;} // rising shell
 vec3 d=aD.xyz;d.yz=mat2(cos(uTurn.x),sin(uTurn.x),-sin(uTurn.x),cos(uTurn.x))*d.yz;d.xz=mat2(cos(uTurn.y),-sin(uTurn.y),sin(uTurn.y),cos(uTurn.y))*d.xz;float s=q(t);
 vec3 p=uP0+d*uR*uK*s;           // thrown outward, slowed by air
 if(uSplit>0.&&t>uSplit){float a=float(gl_InstanceID%4)*1.5708+aD.w*.01;vec3 n=normalize(d+1e-4),x=normalize(cross(n,vec3(.3,1,.2))),y=cross(n,x);p+=(x*cos(a)+y*sin(a))*uR*uK*.42*q(t-uSplit);}
 p.y-=uG/uK*(t-s);               // pulled down by gravity, up to a top falling speed
 p.x+=3.*(t-s);                  // and nudged by the wind
 return p;}
float life(){return uKind==1?uLife:uLife*(.82+.36*h1(aD.w*7.));}
`;
const COL=`uniform vec3 uC0,uC1,uCt;uniform float uGain,uChange,uFx;out vec3 vC;
vec3 burn(float t,float L){      // color and brightness of the spark at age t
 vec3 c=mix(uC0,uC1,smoothstep(uChange-.12,uChange+.12,t/L));
 c=mix(vec3(1.3,1.1,.9)*1.6,c,smoothstep(0.,.16,t));
 float b=1.-smoothstep(.62*L,L,t);
 if(uFx==1.&&t>.3*L)b*=step(.62,h1(aD.w*31.+floor(t*11.+aD.w*9.)))*3.4; // strobe
 return c*b;}`;
const ribbon=gl&&prog(PATH+COL+`out float vS;const float N=15.;
void main(){float j=float(gl_VertexID/2)/N,side=float(gl_VertexID&1)*2.-1.,L=life();
 float t=uT-j*uTrail*(uKind==1?1.:.75+.5*h1(aD.w)),tc=clamp(t,0.,L);
 vec3 p=path(tc),p2=path(max(0.,tc-.02)),p3=path(tc+.02);float a=max(0.,uT-tc);p.y-=1.6*a*a;p2.y-=1.6*a*a;p3.y-=1.6*a*a;
 p.y*=uFlip;p2.y*=uFlip;p3.y*=uFlip;
 vec4 q=uVP*vec4(p,1),A=uVP*vec4(p2,1),B=uVP*vec4(p3,1);
 vec2 d=(B.xy/max(B.w,.1)-A.xy/max(A.w,.1))*uRes;d=length(d)<1e-4?vec2(0,1):normalize(d);
 float w=uRes.y*(uKind==1?1.1:.85)/max(q.w,2.),px=max(w,1.15);px=min(px,uRes.y*.02);
 float b=exp(-3.1*j)*(t<0.||t>L?0.:1.)*min(1.,w/px*1.4);
 vC=mix(burn(tc,L),uCt*(1.-.5*tc/L)*step(tc,L),smoothstep(0.,.25,j)*step(.001,uCt.r+uCt.g+uCt.b));
 if(uFx==2.)vC*=.35+3.2*step(.7,h1(aD.w*91.+floor(tc*60.)))*smoothstep(.02,.2,j);           // glitter tail
 vC*=b*uGain;vS=side;q.xy+=vec2(-d.y,d.x)*side*px/uRes*q.w;if(q.w<1.5)q=vec4(2,2,2,1);gl_Position=q;}`,
`in vec3 vC;in float vS;out vec4 o;void main(){float a=1.-vS*vS;o=vec4(vC*a*a,1);}`);
const heads=gl&&prog(PATH+COL+`
void main(){float L=life(),t=uT;vec3 p=path(min(t,L));vC=vec3(0);float s=1.;
 if(t<L){vC=burn(t,L)*2.2;}
 else if(uFx==3.&&t<L+.55){float f=floor(t*22.);p+=(vec3(h1(aD.w+f),h1(aD.w*3.+f),h1(aD.w*5.+f))-.5)*15.;vC=vec3(1.5,1.2,.7)*4.*step(.5,h1(aD.w*17.+f));s=1.2;} // crackle
 p.y*=uFlip;vec4 q=uVP*vec4(p,1);float w=uRes.y*2.3*s/max(q.w,2.),px=clamp(w,2.,uRes.y*.03);gl_PointSize=px;vC*=uGain*min(1.,w/px);if(q.w<1.5)q=vec4(2,2,2,1);gl_Position=q;}`,
`in vec3 vC;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float a=max(0.,1.-dot(p,p));o=vec4(vC*a*a,1);}`);

// ---------- soft round things: flashes and smoke
const puff=gl&&prog(HASH+`uniform mat4 uVP;uniform vec4 uPos;uniform vec3 uX,uY;uniform float uFlip;out vec2 v;void main(){v=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec3 p=uPos.xyz+(uX*v.x+uY*v.y)*uPos.w;p.y*=uFlip;gl_Position=uVP*vec4(p,1);}`,
HASH+`in vec2 v;uniform vec3 uC;uniform vec2 uN;out vec4 o;void main(){float r=dot(v,v);if(r>1.)discard;float a=(1.-r);a*=a;if(uN.x>0.){vec2 p=v*1.7+uN;a*=smoothstep(.25,.85,ns(p*2.)*.6+ns(p*5.)*.4);}else a=exp(-r*9.)+.12*(1.-r)*(1.-r);o=vec4(uC*a,1);}`);

// ---------- the city
const city=gl&&prog(HASH+`in vec4 aD;in vec4 aE;uniform mat4 uVP;uniform float uFlip;out vec3 vP,vN;out vec4 vI;
void main(){int f=gl_VertexID/6,k=gl_VertexID%6;vec2 c=vec2[6](vec2(0,0),vec2(1,0),vec2(1,1),vec2(0,0),vec2(1,1),vec2(0,1))[k];vec3 p,n;
 if(f==0){p=vec3(c.x-.5,c.y,.5);n=vec3(0,0,1);}else if(f==1){p=vec3(.5,c.y,.5-c.x);n=vec3(1,0,0);}else if(f==2){p=vec3(-.5,c.y,c.x-.5);n=vec3(-1,0,0);}else if(f==3){p=vec3(.5-c.x,c.y,-.5);n=vec3(0,0,-1);}else{p=vec3(c.x-.5,1,.5-c.y);n=vec3(0,1,0);}
 vP=p*vec3(aD.z,aE.x,aE.y)+vec3(aD.x,0,aD.y);vN=n;vI=vec4(aD.w,aE.zw,vP.y/aE.x);vec3 w=vP;w.y*=uFlip;gl_Position=uVP*vec4(w,1);}`,
HASH+`in vec3 vP,vN;in vec4 vI;uniform vec3 uLP[4],uLC[4];uniform float uNow;out vec4 o;
void main(){vec3 c=vec3(.0012,.0018,.0045)*(.4+.6*vI.w);for(int i=0;i<4;i++){vec3 d=uLP[i]-vP;float r=length(d);c+=uLC[i]*max(0.,dot(vN,d/r)*.8+.2)*9000./(r*r+9000.)*.10;}
 if(vN.y<.5){vec2 g=vec2(abs(vN.x)>.5?vP.z:vP.x,vP.y)/vec2(6.5,5.),id=floor(g),f=fract(g);float on=step(h2(id+vI.x*77.),vI.y)*step(.8,id.y);
  float fl=step(.985,h2(id.yy+vI.x*7.));on=max(on,fl*.7);vec2 w=fwidth(g);float s=smoothstep(.1,.1+w.x,f.x)*smoothstep(.1,.1+w.x,1.-f.x)*smoothstep(.15,.15+w.y,f.y)*smoothstep(.15,.15+w.y,1.-f.y);
  float far=clamp(max(w.x,w.y)*1.2-.3,0.,1.);on=mix(on,vI.y,far);s=mix(s,.55,far);
  c+=mix(vec3(1.,.62,.28),vec3(.6,.8,1.),step(.82,h1(vI.x*13.+id.y*.3)))*on*s*.34*pow(h2(id*3.1+vI.x),1.6);}
 if(vI.x<.0){c=vec3(.01);float l=fract(vP.x/28.);c+=vec3(1.,.6,.25)*smoothstep(.12,.0,abs(l-.5))*2.2*step(2.,vP.y);}
 o=vec4(c,1);}`);

// ---------- full-screen steps: glow, then sky + water + film response
const FS=`out vec2 v;void main(){v=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);gl_Position=vec4(v*2.-1.,0,1);}`;
const down=gl&&prog(FS,`in vec2 v;uniform sampler2D uA;uniform vec2 uPx;uniform float uTh;out vec4 o;vec3 s(float x,float y){return min(texture(uA,v+vec2(x,y)*uPx).rgb,vec3(60));}
void main(){vec3 c=s(0.,0.)*.25+(s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.))*.125+(s(-2.,0.)+s(2.,0.)+s(0.,-2.)+s(0.,2.))*.0625;o=vec4(c,1);}`);
const up=gl&&prog(FS,`in vec2 v;uniform sampler2D uA;uniform vec2 uPx;uniform float uTh;out vec4 o;vec3 s(float x,float y){return texture(uA,v+vec2(x,y)*uPx).rgb;}
void main(){o=vec4((s(0.,0.)*4.+(s(-1.,0.)+s(1.,0.)+s(0.,-1.)+s(0.,1.))*2.+s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.))/16.*uTh,1);}`);
const fin=gl&&prog(FS,HASH+`in vec2 v;uniform sampler2D uA,uB,uM,uS;uniform mat4 uInv;uniform vec3 uEye,uLP[4],uLC[4];uniform float uNow,uExp,uFade;uniform vec2 uRes;out vec4 o;
vec3 film(vec3 x){x*=uExp;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec4 f=uInv*vec4(v*2.-1.,1,1);vec3 d=normalize(f.xyz/f.w-uEye),c=vec3(0);
 vec3 amb=vec3(0);for(int i=0;i<4;i++)amb+=uLC[i];
 if(d.y>0.){c=mix(vec3(.016,.013,.030),vec3(.0012,.0018,.008),pow(clamp(d.y*2.2,0.,1.),.6));vec2 g=vec2(atan(d.x,-d.z),asin(d.y))*95.;vec2 id=floor(g);float h=h2(id);if(h>.90){vec2 q=fract(g)-.5-.35*(vec2(h2(id+3.),h2(id+9.))*2.-1.);c+=vec3(.7,.8,1.)*exp(-dot(q,q)*900.)*(h-.9)*9.*smoothstep(.02,.25,d.y);}
  c+=amb*.0009*exp(-d.y*3.);c+=texture(uA,v).rgb+texture(uS,v).rgb;}
 else{float t=-uEye.y/d.y;vec2 p=uEye.xz+d.xz*t;float k=clamp(1.-t/2600.,.12,1.);vec2 w=p*vec2(.05,.11);float a=ns(w+vec2(uNow*.35,uNow*.5))+.5*ns(w*2.7-vec2(uNow*.6,-uNow*.4))+.25*ns(p*vec2(.4,.9)+uNow)-.87;float b=ns(w.yx*1.3+uNow*.3)-.5;
  vec3 r=vec3(0);for(int i=0;i<7;i++){float j=(float(i)-3.+h2(v*uRes+fract(uNow))-.5)/3.;vec2 u=v+vec2(b*.010+a*.004*j,(a*.030+j*.030)*(.5+k));u.y=clamp(u.y,.002,.998);r+=texture(uM,u).rgb*exp(-j*j*1.5);}
  c=vec3(.003,.005,.012)+r/4.2*mix(.7,1.1,pow(1.-abs(d.y),6.))*vec3(.86,.95,1.05);c=mix(vec3(.014,.012,.026)+amb*.0009,c,exp(-t/3800.));c+=texture(uA,v).rgb;}
 c+=texture(uB,v).rgb*.085;c=film(c)*uFade;c=pow(c,vec3(1./2.2));c+=(h2(v*uRes+fract(uNow)*17.)-.5)/160.;vec2 e=v-.5;c*=1.-dot(e,e)*.45;o=vec4(c,1);}`);

let W=0,H=0,scale=1,RT={};
function target(w,h,depth){const t=gl.createTexture(),f=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,hdr?gl.RGBA16F:gl.RGBA8,w,h,0,gl.RGBA,hdr?gl.HALF_FLOAT:gl.UNSIGNED_BYTE,null);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
 gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);let r;if(depth){r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,r)}return{t,f,w,h,r}}
function resize(){const dpr=Math.min(devicePixelRatio||1,2)*scale,w=Math.max(2,Math.round(innerWidth*dpr)),h=Math.max(2,Math.round(innerHeight*dpr));if(w===W&&h===H)return;W=cv.width=w;H=cv.height=h;
 for(const k in RT)for(const r of[].concat(RT[k])){gl.deleteTexture(r.t);gl.deleteFramebuffer(r.f);if(r.r)gl.deleteRenderbuffer(r.r)}
 RT.a=target(W,H,1);RT.m=target(W>>1,H>>1,1);RT.s=target(W>>2,H>>2);RT.b=[];for(let i=1;i<7;i++)RT.b.push(target(Math.max(2,W>>i),Math.max(2,H>>i)))}

// ---------- shapes: which way does each spark go?
const buf=d=>{const b=gl.createBuffer(),a=new Float32Array(d);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);return{b,n:a.length/4}};
const ball=(n,lo=.93,hi=1)=>{const o=[];for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.399963,s=rr(lo,hi);o.push(Math.cos(a)*r*s,y*s,Math.sin(a)*r*s,rnd()*100)}return o};
const flat=(pts,j=.012)=>pts.flatMap(([x,y])=>[x+rr(-j,j),y+rr(-j,j),rr(-j,j),rnd()*100]);
const curve=(n,f)=>Array.from({length:n},(_,i)=>f(i/n*TAU,i/n));
const heart=t=>[.062*16*Math.sin(t)**3,.062*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))+.1];
const starShape=n=>curve(n,(t,u)=>{const k=u*10,i=Math.floor(k),f=k-i,p=i=>{const a=Math.PI/2+i*Math.PI/5,r=i%2?.42:1;return[Math.cos(a)*r,Math.sin(a)*r]},a=p(i),b=p(i+1);return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]});
const SH=gl&&{small:buf(ball(110)),ball:buf(ball(260)),big:buf(ball(420,.9,1)),willow:buf(ball(170,.72,1)),
 ring:buf(flat(curve(90,t=>[Math.cos(t),Math.sin(t)]))),heart:buf(flat(curve(130,heart))),star:buf(flat(starShape(130))),
 smile:buf(flat([...curve(90,t=>[Math.cos(t),Math.sin(t)]),...curve(40,(t,u)=>{const a=Math.PI*(1.15+.7*u);return[.62*Math.cos(a),.62*Math.sin(a)+.05]}),...curve(14,t=>[-.35+.07*Math.cos(t),.32+.1*Math.sin(t)]),...curve(14,t=>[.35+.07*Math.cos(t),.32+.1*Math.sin(t)])])),
 palm:buf(Array.from({length:13},(_,i)=>{const a=i*2.4,y=-.15+1.0*(i/12),r=Math.sqrt(Math.max(.05,1-y*y));return Array.from({length:9},()=>[Math.cos(a)*r+rr(-.05,.05),y+rr(-.05,.05),Math.sin(a)*r+rr(-.05,.05),rnd()*100]).flat()}).flat()),
 cross:buf(ball(26,.95,1).reduce((o,_,i,a)=>{if(i%4===0)for(let k=0;k<4;k++)o.push(a[i],a[i+1],a[i+2],a[i+3]+k);return o},[])),
 mine:buf(Array.from({length:120},()=>{const a=rnd()*TAU,r=rnd()*.28,s=rr(.55,1);return[Math.cos(a)*r*s,s,Math.sin(a)*r*s,rnd()*100]}).flat()),
 one:buf([0,0,0,1])};
const tc=document.createElement('canvas'),tx=tc.getContext('2d',{willReadFrequently:true}),words={};
function word(s){ // turn writing into spark directions: draw it, then read the pixels back
 if(words[s])return words[s];const ls=s.length>9&&s.includes(' ')?(()=>{const w=s.split(' ');let b=1,m=1e9;for(let i=1;i<w.length;i++){const d=Math.max(w.slice(0,i).join(' ').length,w.slice(i).join(' ').length);if(d<m){m=d;b=i}}return[w.slice(0,b).join(' '),w.slice(b).join(' ')]})():[s];
 const px=90;tx.font=`800 ${px}px system-ui,Inter,sans-serif`;const w=Math.ceil(Math.max(...ls.map(l=>tx.measureText(l).width)))+20,h=ls.length*px*1.05+30;tc.width=w;tc.height=h;tx.font=`800 ${px}px system-ui,Inter,sans-serif`;tx.textAlign='center';tx.textBaseline='middle';tx.fillStyle='#fff';ls.forEach((l,i)=>tx.fillText(l,w/2,15+px*(.55+i*1.05)));
 const d=tx.getImageData(0,0,w,h).data,p=[],st=Math.max(3.6,Math.sqrt(w*h/9000));for(let y=0;y<h;y+=st)for(let x=(Math.round(y/st)%2)*st/2;x<w;x+=st)if(d[(Math.floor(y)*w+Math.floor(x))*4+3]>110)p.push([(x-w/2)/(w/2),(h/2-y)/(w/2)]);
 const o=buf(flat(p,.004));o.wide=Math.min(1,w/330);return words[s]=o}

// ---------- shells: what each kind of firework is made of
const K={ // shape, size in meters, air drag, falling, seconds alight, tail length in seconds
 peony:{s:'ball',R:105,k:2.1,g:9.8,L:2.0,tr:.22},chrys:{s:'big',R:125,k:1.9,g:9.8,L:2.3,tr:.55},
 willow:{s:'willow',R:120,k:1.15,g:11,L:4.6,tr:1.5,fx:2,tail:[.9,.42,.1],gain:.9},
 crown:{s:'ball',R:140,k:1.35,g:10,L:4.0,tr:1.1,fx:2,tail:[1,.5,.13],gain:.9},
 palm:{s:'palm',R:125,k:1.3,g:11,L:2.7,tr:.9,tail:[1,.42,.08],gain:1.3},
 ring:{s:'ring',R:95,k:2,g:9.8,L:2.0,tr:.2,face:1,gain:3},heart:{s:'heart',R:95,k:2.2,g:7,L:2.5,tr:.14,face:1,gain:3},star:{s:'star',R:100,k:2.2,g:7,L:2.5,tr:.14,face:1,gain:3},smile:{s:'smile',R:95,k:2.2,g:7,L:2.5,tr:.14,face:1,gain:3},
 strobe:{s:'ball',R:110,k:1.7,g:9,L:3.3,tr:.06,fx:1},crackle:{s:'ball',R:105,k:1.9,g:9.8,L:1.7,tr:.4,fx:3,tail:[.9,.4,.1]},
 cross:{s:'cross',R:115,k:1.5,g:9.8,L:1.9,tr:.4,split:.62,gain:2.4},
 mine:{s:'mine',R:120,k:1.2,g:14,L:2.2,tr:.5,ground:1},small:{s:'small',R:62,k:2.3,g:9.8,L:1.5,tr:.22},
 word:{s:'word',R:150,k:3.4,g:1.6,L:3.4,tr:.07,face:1,gain:2.2},digit:{s:'word',R:78,k:5,g:1,L:1.25,tr:.06,face:1,gain:1.8}};
let realDelay=true;let shells=[],smoke=[],sounds=[],now=0;
// fire(kind, burst time, {x,h,z,c,c2,...}) : everything about a shell is decided here, once
function fire(kind,at,o={}){const k=o.k?{...K[kind],...o.k}:K[kind],p1=[o.x??rr(-300,300),k.ground?2:o.h??rr(170,300),o.z??rr(-700,-560)],rise=k.ground?0:o.rise??1.9;
 const s={k,kind,at,rise,p1,p0:[p1[0]*.55+rr(-12,12),1,p1[2]],R:k.R*(o.size||1),c0:C[o.c]||o.c||C[pick(Object.keys(C))],shape:k.s==='word'?word(o.text):SH[k.s],seed:rnd()*100,gain:(k.gain||1)*(o.gain||1),L:k.L*(o.L||1),quiet:o.quiet,noRise:o.noRise,change:o.c2?.5:9};
 s.c1=C[o.c2]||o.c2||s.c0;if(k.s==='word')s.R*=s.shape.wide*(o.size?1:1);s.tilt=k.s==='word'?[0,0]:k.face?[rr(-.12,.12),rr(-.3,.3)]:[rr(0,3),rr(0,3)];if(k.ground||k.s==='palm')s.tilt[0]=0;
 shells.push(s);const e=eye;const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
 if(!o.quiet){const D=d(p1,e),v=realDelay?D/343:0;if(!k.ground)sounds.push({at:at-rise+(realDelay?d(s.p0,e)/343:0),k:'lift',d:D,x:p1[0]});sounds.push({at:at+v,k:kind==='small'||kind==='digit'?'pop':k.ground?'lift':'boom',d:D,x:p1[0],s:Math.min(200,s.R)/105,v:rnd()});if(k.fx===3)sounds.push({at:at+v+k.L*.92,k:'crackle',d:D,x:p1[0],v:rnd()});if(k.fx===2)sounds.push({at:at+v+.5,k:'fizz',d:D,x:p1[0],v:rnd()})}
 if(!k.ground&&kind!=='digit')for(let i=0;i<3;i++)smoke.push({at:at+.05,p:[p1[0]+rr(-35,35),p1[1]+rr(-30,25),p1[2]+rr(-20,20)],r:rr(28,46),n:[rr(1,90),rr(1,90)]});return s}

// ---------- camera
let eye=[0,3,60],look=[0,.235],view='shore',droneT=0,drag=0,vShore=1;
const mul=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)o[j*4+i]+=a[k*4+i]*b[j*4+k];return o};
function inv(m){const a=[...m],o=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];for(let c=0;c<4;c++){let p=c;for(let r=c;r<4;r++)if(Math.abs(a[c*4+r])>Math.abs(a[c*4+p]))p=r;for(let k=0;k<4;k++){[a[k*4+c],a[k*4+p]]=[a[k*4+p],a[k*4+c]];[o[k*4+c],o[k*4+p]]=[o[k*4+p],o[k*4+c]]}const d=a[c*4+c];for(let k=0;k<4;k++){a[k*4+c]/=d;o[k*4+c]/=d}for(let r=0;r<4;r++)if(r!==c){const f=a[c*4+r];for(let k=0;k<4;k++){a[k*4+r]-=f*a[k*4+c];o[k*4+r]-=f*o[k*4+c]}}}return new Float32Array(o)}
let cam={};
function camera(){const asp=W/H,t=now;if(view==='drone'){const u=t-droneT,a=1.15*Math.cos(u*.13),r=310+250*Math.cos(u*.21); // stay on the river side: the first path went through the city
  eye=[Math.sin(a)*r,150+95*Math.sin(u*.17+.4),-630+Math.cos(a)*r]}else eye=[Math.sin(t*.05)*4,3,60];
 let yaw=look[0],pit=look[1];if(view==='drone'){const d=[-eye[0],225-eye[1],-630-eye[2]];yaw+=Math.atan2(d[0],-d[2]);pit+=Math.atan2(d[1],Math.hypot(d[0],d[2]))-.235}
 const vf=asp>1?.70:Math.min(1.15,2*Math.atan(Math.tan(.30)/asp)),f=1/Math.tan(vf/2),n=1,z=6000,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit);
 const F=[sy*cp,sp,-cy*cp],X=[cy,0,sy],Y=[-sy*sp,cp,cy*sp],D=(a)=>-(a[0]*eye[0]+a[1]*eye[1]+a[2]*eye[2]);
 const V=[X[0],Y[0],-F[0],0,X[1],Y[1],-F[1],0,X[2],Y[2],-F[2],0,D(X),D(Y),-D(F),1],P=[f/asp,0,0,0,0,f,0,0,0,0,(z+n)/(n-z),-1,0,0,2*z*n/(n-z),0];const vp=mul(P,V);cam={vp,inv:inv(vp),X,Y,F,tan:Math.tan(vf/2),asp}}

// ---------- the city's buildings
let cityB;if(gl){const s0=seed;seed=4242;const a=[],b=[];const add=(x,z,w,h,d,id,on,al)=>{a.push(x,z,w,id);b.push(h,d,on,al)};add(0,-1010,4200,7,20,-1,0,0);
 for(let i=0;i<230;i++){const x=rr(-1900,1900),c=Math.exp(-(((x-140)/420)**2))+.55*Math.exp(-(((x+760)/260)**2)),row=rnd();add(x,-1060-row*520,rr(26,58),18+rr(10,60)+c*rr(20,190)*(.5+row*.7),rr(26,50),rnd()*50+1,rr(.12,.5),0)}seed=s0;
 cityB={v:gl.createVertexArray(),n:a.length/4};gl.bindVertexArray(cityB.v);for(const[l,d]of[[0,a],[gl.getAttribLocation(city.p,'aE'),b]]){gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(l,1)}}
const vao=gl&&gl.createVertexArray(),none=gl&&gl.createVertexArray();

// ---------- draw one frame
let count=0;
function sparks(flip,rw,rh){count=0;gl.bindVertexArray(vao);gl.enableVertexAttribArray(0);gl.vertexAttribDivisor(0,1);
 for(const pass of flip>0?[ribbon,heads]:[ribbon]){gl.useProgram(pass.p);const u=pass.u;gl.uniformMatrix4fv(u.uVP,false,cam.vp);gl.uniform2f(u.uRes,rw,rh);gl.uniform1f(u.uFlip,flip);
  for(const s of shells){const k=s.k,T=now-s.at;
   if(T<0){if(s.noRise||k.ground||T<-s.rise)continue;gl.uniform1i(u.uKind,1);gl.uniform2f(u.uTurn,0,0);gl.uniform1f(u.uT,T+s.rise);gl.uniform1f(u.uLife,s.rise+.01);gl.uniform1f(u.uTrail,.5);gl.uniform3fv(u.uP0,s.p0);gl.uniform3fv(u.uP1,s.p1);gl.uniform1f(u.uK,1);gl.uniform1f(u.uG,0);gl.uniform1f(u.uR,0);gl.uniform1f(u.uSplit,0);gl.uniform1f(u.uSeed,s.seed);gl.uniform3fv(u.uC0,C.gold);gl.uniform3fv(u.uC1,C.gold);if(u.uCt)gl.uniform3f(u.uCt,1,.45,.12);gl.uniform1f(u.uGain,1.5);gl.uniform1f(u.uChange,9);gl.uniform1f(u.uFx,2);put(SH.one,pass);continue}
   if(T>s.L*1.2+Math.max(k.tr,.6))continue;if(k.s==='word'&&!s.aimed){s.aimed=1;if(view==='drone')s.tilt=[0,Math.atan2(eye[0]-s.p1[0],eye[2]-s.p1[2])]} // turn writing to face the viewer
   gl.uniform2fv(u.uTurn,s.tilt);gl.uniform1i(u.uKind,0);gl.uniform1f(u.uT,T);gl.uniform1f(u.uLife,s.L);gl.uniform1f(u.uTrail,Math.min(k.tr,T+.02));gl.uniform3fv(u.uP0,s.p1);gl.uniform1f(u.uK,k.k);gl.uniform1f(u.uG,k.g);gl.uniform1f(u.uR,s.R);gl.uniform1f(u.uSplit,k.split||0);gl.uniform1f(u.uSeed,s.seed);gl.uniform3fv(u.uC0,s.c0);gl.uniform3fv(u.uC1,s.c1);if(u.uCt)gl.uniform3fv(u.uCt,k.tail||[0,0,0]);gl.uniform1f(u.uGain,2.6*s.gain);gl.uniform1f(u.uChange,s.change);gl.uniform1f(u.uFx,k.fx||0);put(s.shape,pass)}}
 function put(b,pass){gl.bindBuffer(gl.ARRAY_BUFFER,b.b);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);count+=pass===ribbon?b.n:0;pass===ribbon?gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,32,b.n):gl.drawArraysInstanced(gl.POINTS,0,1,b.n)}}
function drawFrame(){resize();camera();shells=shells.filter(s=>now<s.at+s.L*1.2+1.6);smoke=smoke.filter(s=>now<s.at+14).slice(-110);
 const L=shells.filter(s=>now>=s.at&&now<s.at+s.L).map(s=>{const T=now-s.at,e=(1.6*Math.exp(-T*9)+Math.exp(-T*1.1)*(1-T/s.L))*Math.min(2,s.shape.n/220)*s.gain;return{p:s.p1,c:(T/s.L>s.change?s.c1:s.c0).map(v=>v*e*5),e}}).sort((a,b)=>b.e-a.e);
 const LP=new Float32Array(12),LC=new Float32Array(12);L.slice(0,4).forEach((l,i)=>{LP.set(l.p,i*3);LC.set(l.c,i*3)});
 gl.disable(gl.BLEND);const scene=(rt,flip)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,rt.f);gl.viewport(0,0,rt.w,rt.h);gl.clearColor(0,0,0,1);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
  gl.useProgram(city.p);gl.bindVertexArray(cityB.v);gl.uniformMatrix4fv(city.u.uVP,false,cam.vp);gl.uniform1f(city.u.uFlip,flip);gl.uniform3fv(city.u.uLP,LP);gl.uniform3fv(city.u.uLC,LC);gl.drawArraysInstanced(gl.TRIANGLES,0,30,cityB.n);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);sparks(flip,rt.w,rt.h);
  gl.useProgram(puff.p);gl.bindVertexArray(none);gl.uniformMatrix4fv(puff.u.uVP,false,cam.vp);gl.uniform3fv(puff.u.uX,cam.X);gl.uniform3fv(puff.u.uY,cam.Y);gl.uniform1f(puff.u.uFlip,flip);gl.uniform2f(puff.u.uN,0,0);
  for(const s of shells){const T=now-s.at;if(T<0||T>.3)continue;const e=Math.exp(-T*15)*(s.k.face?.3:s.k.ground?.3:1.15);gl.uniform4f(puff.u.uPos,...s.p1,Math.min(200,s.R)*(s.k.ground?.2:.6));gl.uniform3f(puff.u.uC,e*(.6+s.c0[0]),e*(.6+s.c0[1]),e*(.6+s.c0[2]));gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}};
 scene(RT.m,-.34);const n0=count;scene(RT.a,1);
 gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,RT.s.f);gl.viewport(0,0,RT.s.w,RT.s.h);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(puff.p);gl.uniform1f(puff.u.uFlip,1);
 for(const s of smoke){const T=now-s.at;if(T<0)continue;const r=s.r*(1+1.1*Math.sqrt(T)),p=[s.p[0]+T*4.5,s.p[1]-T*1.2,s.p[2]],a=.036*Math.min(1,T*2)*Math.pow(1-T/14,1.5);let c=[.02,.02,.03];for(const l of L.slice(0,10)){const d2=(l.p[0]-p[0])**2+(l.p[1]-p[1])**2+(l.p[2]-p[2])**2,f=6000/(d2+6000);c=c.map((v,i)=>v+l.c[i]*f)}
  const D=(p[0]-eye[0])*cam.F[0]+(p[1]-eye[1])*cam.F[1]+(p[2]-eye[2])*cam.F[2];if(D<r*1.2)continue;gl.uniform4f(puff.u.uPos,...p,r);gl.uniform3f(puff.u.uC,c[0]*a,c[1]*a,c[2]*a);gl.uniform2f(puff.u.uN,...s.n);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
 gl.disable(gl.BLEND);const step=(pg,src,dst,th,add)=>{gl.useProgram(pg.p);gl.bindFramebuffer(gl.FRAMEBUFFER,dst.f);gl.viewport(0,0,dst.w,dst.h);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,src.t);gl.uniform1i(pg.u.uA,0);gl.uniform2f(pg.u.uPx,1/src.w,1/src.h);gl.uniform1f(pg.u.uTh,th);add?gl.enable(gl.BLEND):gl.disable(gl.BLEND);gl.drawArrays(gl.TRIANGLES,0,3)};
 let p=RT.a;for(const b of RT.b){step(down,p,b,0);p=b}for(let i=RT.b.length-1;i>0;i--)step(up,RT.b[i],RT.b[i-1],1.15,1);gl.disable(gl.BLEND);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.useProgram(fin.p);const u=fin.u;[[RT.a,'uA'],[RT.b[0],'uB'],[RT.m,'uM'],[RT.s,'uS']].forEach(([r,n],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,r.t);gl.uniform1i(u[n],i)});gl.uniformMatrix4fv(u.uInv,false,cam.inv);gl.uniform3fv(u.uEye,eye);gl.uniform3fv(u.uLP,LP);gl.uniform3fv(u.uLC,LC);gl.uniform1f(u.uNow,now%1000);gl.uniform1f(u.uExp,1.05);gl.uniform1f(u.uFade,1);gl.uniform2f(u.uRes,W,H);gl.drawArrays(gl.TRIANGLES,0,3);gl.activeTexture(gl.TEXTURE0)}

// ---------- sound: every bang is made from noise and a falling tone, and arrives as late as it would in real life
let ac,out,verb,B={},musicOut;
function bang(sr,sec,f){const n=Math.floor(sr*sec),b=new Float32Array(n);f(b,n,sr);let m=0;for(const v of b)m=Math.max(m,Math.abs(v));for(let i=0;i<n;i++)b[i]/=m||1;return b}
const hiss=(b,n,sr,cut,amp)=>{let y=0;const a=1-Math.exp(-TAU*cut/sr);for(let i=0;i<n;i++){y+=a*(Math.random()*2-1-y);b[i]+=y*amp(i/sr)*Math.sqrt(sr/cut)*.35}};
function audio(ctx){ac=ctx;const sr=ctx.sampleRate,mk=f=>{const b=ctx.createBuffer(1,f.length,sr);b.copyToChannel(f,0);return b};
 const boom=k=>mk(bang(sr,2.6,(b,n)=>{hiss(b,n,sr,900*k,t=>Math.exp(-t*13));hiss(b,n,sr,150*k,t=>1.2*Math.exp(-t*3.4));for(let i=0;i<n;i++){const t=i/sr;b[i]+=1.5*Math.exp(-t*7)*Math.sin(TAU*(34*t+7*k*(1-Math.exp(-t*16))))}const e=[[.31,.28],[.52,.18],[.83,.12],[1.2,.07]];const c=b.slice();for(const[d,g]of e){const o=Math.floor(d*k*sr);for(let i=o;i<n;i++)b[i]+=c[i-o]*g}for(let i=0;i<n;i++)b[i]*=Math.min(1,(n-i)/sr/.4)}));
 B={boom:[boom(1),boom(1.18),boom(.86),boom(1.08)],pop:[mk(bang(sr,.5,(b,n)=>{hiss(b,n,sr,1800,t=>Math.exp(-t*30));hiss(b,n,sr,300,t=>Math.exp(-t*12))}))],
  lift:[mk(bang(sr,.7,(b,n)=>{hiss(b,n,sr,420,t=>Math.exp(-t*14));for(let i=0;i<n;i++){const t=i/sr;b[i]+=Math.exp(-t*14)*Math.sin(TAU*(60*t+3*(1-Math.exp(-t*20))))}}))],
  crackle:[mk(bang(sr,1.2,(b,n)=>{for(let j=0;j<150;j++){const o=Math.floor(Math.pow(Math.random(),1.3)*n*.85),g=.3+Math.random();for(let i=0;i<sr*.012&&o+i<n;i++)b[o+i]+=g*(Math.random()*2-1)*Math.exp(-i/sr*420)}}))],
  fizz:[mk(bang(sr,3.2,(b,n)=>{hiss(b,n,sr,7000,t=>Math.min(1,t*3)*Math.exp(-t*.9)*(.6+.4*Math.random()))}))]};
 const lim=ctx.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=6;lim.attack.value=.004;lim.release.value=.25;const post=ctx.createGain();post.gain.value=.6;lim.connect(post);post.connect(ctx.destination);out=ctx.createGain();out.gain.value=.85;out.connect(lim);
 const ir=ctx.createBuffer(2,sr*2.4,sr);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let y=0;for(let i=0;i<d.length;i++){y+=.35*(Math.random()*2-1-y);d[i]=y*Math.exp(-i/sr*2.4)}}verb=ctx.createConvolver();verb.buffer=ir;const wet=ctx.createGain();wet.gain.value=.5;verb.connect(wet);wet.connect(out)}
const LEVEL={boom:.95,pop:.4,lift:.22,crackle:.30,fizz:.06};
function hear(e,when){const s=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter(),p=ac.createStereoPanner(),b=B[e.k];s.buffer=b[Math.floor((e.v||0)*b.length)];s.playbackRate.value=1/Math.pow(e.s||1,.5);
 g.gain.value=LEVEL[e.k]*Math.min(2.2,680/Math.max(120,e.d))*(e.s||1);f.type='lowpass';f.frequency.value=Math.min(16000,5.5e6/e.d);p.pan.value=Math.max(-.7,Math.min(.7,e.x/450));s.connect(f);f.connect(g);g.connect(p);p.connect(out);s.start(when)}

// ---------- the show: Auld Lang Syne, one shell for every note
// Sound needs time to cross the water. All the show's shells burst 750 meters away, so every bang is 2.19 seconds late.
// The music's beat is exactly a third of that, which puts every late bang back on the beat.
const FAR=750,BEAT=FAR/343/3;
const VERSE=[[60,1],[65,1.5],[65,.5],[65,1],[69,1],[67,1.5],[65,.5],[67,1],[69,1],[65,1.5],[65,.5],[69,1],[72,1],[74,3],[74,1],[72,1.5],[69,.5],[69,1],[65,1],[67,1.5],[65,.5],[67,1],[69,1],[65,1.5],[62,.5],[62,1],[60,1],[65,3]];
const CHORUS=[[74,1],[72,1.5],[69,.5],[69,1],[65,1],[67,1.5],[65,.5],[67,1],[74,1],[72,1.5],[69,.5],[69,1],[72,1],[74,3],[74,1],[72,1.5],[69,.5],[69,1],[65,1],[67,1.5],[65,.5],[67,1],[69,1],[65,1.5],[62,.5],[62,1],[60,1],[65,3]];
const F_=[41,65,69,72],C7=[36,64,67,70],Bb=[46,65,70,74],CH=[[F_,4],[C7,4],[F_,4],[Bb,4],[F_,4],[C7,4],[Bb,2],[C7,2],[F_,3]];
const HUE={60:'red',62:'orange',65:'yellow',67:'green',69:'teal',72:'blue',74:'purple'};
function show(T0,o={}){ // T0 is the moment of midnight
 const at=(x,h)=>60-Math.sqrt(FAR*FAR-x*x-(h-3)*(h-3)),S=(t,k,x,h,p={})=>fire(k,t,{x,h,z:at(x,h),...p}),M=(t,x,p)=>fire('mine',t,{x,z:at(x,2),...p});
 for(let i=10;i>0;i--)fire('digit',T0-i,{x:0,h:205,z:-600,text:String(i),c:i>3?'gold':'red',rise:.8,size:1.35});
 fire('word',T0,{x:0,h:235,z:-600,text:o.year||'2027',c:'silver',c2:'gold',size:1.75,L:1.15,rise:.9});
 for(const x of[-345,345])for(const d of[0,.7])S(T0+.05+d,'crown',x*(1-d*.12),250-d*150,{c:'gold',size:.85});for(let i=0;i<9;i++)M(T0+Math.abs(i-4)*.09,(i-4)*85,{c:pick(['red','gold','silver'])});
 const b0=T0+4*BEAT,play=[];let b=0;const beat=n=>b0+n*BEAT;
 for(const[m,l]of VERSE){play.push([b,m,l,0]);const x=(m-67)*34+rr(-14,14),h=185+(m-60)*8;S(beat(b),l>2?'chrys':'peony',x,h,{c:HUE[m],size:l>=3?1.2:l<1?.55:.82});if(l>2){S(beat(b+1),'ring',-230,230,{c:'pink'});S(beat(b+2),'ring',230,230,{c:'teal'})}b+=l}
 for(let bar=0;bar<8;bar+=2)M(beat(1+bar*4),bar%4?-300:300,{c:'silver',gain:.6});
 if(o.name)fire('word',beat(30),{x:0,h:285,z:-560,text:o.name,c:'pink',c2:'gold',size:1.35,L:1.1});
 const c1=b;CHORUS.forEach(([m,l],i)=>{play.push([b,m,l,1]);const x=(i%2?1:-1)*(70+(i*53)%230),h=205+(m-60)*7,kinds=['peony','chrys','cross','strobe','palm','crackle'];S(beat(b),l>2?'willow':kinds[i%6],x,h,{c:HUE[m],c2:i%3===0?'silver':0,size:l<1?.7:1.1});if(l>=1.5){S(beat(b),'peony',-x,h-25,{c:HUE[m],size:.8});S(beat(b),'small',-x,h-25,{c:'silver',quiet:1,noRise:1})}if(l>2){S(beat(b+1),i<20?'heart':'star',-190,220,{c:'red'});S(beat(b+1),i<20?'heart':'star',190,220,{c:'red'})}b+=l});
 for(let q=1;q<32;q+=4)for(const x of[-340,340])M(beat(c1+q),x,{c:pick(['blue','purple','green'])});
 const c2=b;CHORUS.forEach(([m,l],i)=>{play.push([b,m+2,l,2]);const n=l<1?1:3;for(let j=0;j<n;j++){const x=(j-1)*210+rr(-60,60)+(n===1?210*(i%2*2-1)+210:0),h=rr(200,320);S(beat(b)+j*.02,pick(['peony','chrys','cross','crackle','strobe','peony']),x,h,{c:j===1?HUE[m]:pick(Object.keys(C)),c2:rnd()<.35?'silver':0,size:rr(.9,1.35)})}if(l>2)for(let j=0;j<5;j++)S(beat(b+j*.5),'crown',(j%2?1:-1)*j*75,260,{c:'gold'});b+=l});
 for(let q=1;q<30;q++)M(beat(c2+q),((q*2)%9-4)*85,{c:pick(['gold','red','silver','blue'])});
 for(let q=0;q<22;q++)S(beat(c2+17+q*.5),pick(['small','small','peony']),rr(-340,340),rr(130,210),{c:pick(Object.keys(C)),size:rr(.8,1.2),quiet:q%2});
 const E=beat(b);for(let j=0;j<9;j++)S(E-3*BEAT+j*.12,'willow',(j-4)*88,245+18*Math.cos((j-4)*.8),{c:'gold',size:1.35,L:1.35});
 fire('word',E+.2,{x:0,h:285,z:-560,text:'HAPPY NEW YEAR',c:'silver',c2:'gold',size:1.6,L:1.5});for(let j=0;j<5;j++)S(E+.25,'crown',(j-2)*170,200,{c:'gold',L:1.2});
 if(ac)music(play,b0,b);return{T0,b0,end:E+7,c1:beat(c1),c2:beat(c2)}}

function music(play,b0,len){const T=x=>ac.currentTime+(b0-now)+x*BEAT,o=musicOut=ac.createGain();o.gain.value=.55;o.connect(out);o.connect(verb);const hz=m=>440*2**((m-69)/12);
 const tone=(t,m,d,type,g,cut,att=.01,det=0)=>{const a=ac.createOscillator(),v=ac.createGain(),f=ac.createBiquadFilter();a.type=type;a.frequency.value=hz(m);a.detune.value=det;f.type='lowpass';f.frequency.setValueAtTime(cut*.6,t);f.frequency.linearRampToValueAtTime(cut,t+att+.05);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+att);v.gain.setValueAtTime(g,t+Math.max(att,d*.55));v.gain.exponentialRampToValueAtTime(.0008,t+d);a.connect(f);f.connect(v);v.connect(o);a.start(t);a.stop(t+d+.05)};
 const bell=(t,m,g)=>{for(const[r,a,d]of[[1,1,1.8],[2,.35,1.1],[3.01,.18,.6],[5.4,.08,.25]]){const s=ac.createOscillator(),v=ac.createGain();s.frequency.value=hz(m)*r;v.gain.setValueAtTime(g*a,t);v.gain.exponentialRampToValueAtTime(.0005,t+d);s.connect(v);v.connect(o);s.start(t);s.stop(t+d)}};
 const hit=(t,k,g,rate=1)=>{const s=ac.createBufferSource(),v=ac.createGain();s.buffer=B[k][0];s.playbackRate.value=rate;v.gain.value=g;s.connect(v);v.connect(o);s.start(t)};
 for(const[b,m,l,p]of play){const t=T(b),d=l*BEAT*1.02;if(p===0){bell(t,m+12,.17);tone(t,m,d,'triangle',.09,2200,.04)}else{for(const c of[-7,7])tone(t,m,d,'sawtooth',.075,p===2?3800:2700,.025,c);tone(t,m-12,d,'sawtooth',.045,1700,.03);bell(t,m+12,p===2?.12:.07);if(p===2)tone(t,m+12,d,'sawtooth',.035,5200,.03)}}
 for(let v=0;v<3;v++){let b=v*32+1;const tr=v===2?2:0;for(const[c,l]of CH){const last=v===2&&b>=93,d=(last?7:l)*BEAT;c.slice(1).forEach((m,i)=>{tone(T(b),m-12+tr,d*1.04,'sawtooth',v?.032:.022,v?1300:800,.18,i*5-5);if(v)tone(T(b),m+tr,d*1.04,'triangle',.028,2200,.12)});
   for(let q=0;q<l;q+=v?1:2)tone(T(b+q),c[0]+tr,BEAT*(v?.95:1.9),'triangle',.20,600,.015);if(v){for(let q=0;q<l;q++){hit(T(b+q),'lift',q%2?.16:.42,.8);if(q%2)hit(T(b+q),'pop',.20,1.3);if(v===2)for(const h of[0,.5])hit(T(b+q+h),'pop',.05,3.2)}}b+=l}
  if(v<2)for(let q=0;q<8;q++)hit(T(v*32+31+q*.25-.5),'pop',.03+.022*q,1.2)}
 hit(T(len-3),'fizz',.35,1.4);hit(T(len-3),'lift',.6,.6)}
