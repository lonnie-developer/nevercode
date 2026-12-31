// One shader paints everything: sky, sea, lighthouse, weather. The two sliders only change two numbers, the hour and the storm.
(async()=>{
const $=i=>document.getElementById(i),cv=$('c'),gl=cv.getContext('webgl',{antialias:false}),fix=document.body.dataset.fix,hs=$('h'),ws=$('w');
const VS='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const FS=`precision highp float;varying vec2 v;uniform vec2 S;uniform float t,h,w,F;
float n1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(n1(i),n1(i+vec2(1.,0.)),f.x),mix(n1(i+vec2(0.,1.)),n1(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;a*=.5;}return s;}
float hz,as;vec2 sun,moon;float el,day,dusk,night;
vec3 sky(vec2 p,float soft){float y=max(p.y,0.);
 vec3 z=mix(vec3(.012,.025,.075),vec3(.10,.34,.68),day),b=mix(vec3(.035,.075,.16),vec3(.62,.80,.90),day);
 z=mix(z,vec3(.16,.13,.38),dusk*.85);b=mix(b,vec3(1.,.50,.24),dusk);
 float side=exp(-abs(p.x-sun.x)*1.1);vec3 mid=mix(b,z,smoothstep(0.,.85,y));mid=mix(mid,vec3(.93,.33,.38),dusk*smoothstep(.0,.16,y)*(1.-smoothstep(.16,.55,y))*.75);mid=mix(mid,vec3(1.,.72,.34),dusk*side*exp(-y*6.)*.9);
 vec3 c=mid;float d=length(p-sun);
 float cl=fb(vec2(p.x*1.3+t*.012,y*3.6/(1.+y*.6)+2.)+t*.004);float cov=mix(.60,.28,w);float k=smoothstep(cov,cov+.30,cl);
 if(soft<.5){vec2 g=p*70.;vec2 gi=floor(g);float r=n1(gi+.5);vec2 o=fract(g)-.5-(vec2(n1(gi+3.),n1(gi+7.))-.5)*.6;c+=night*(1.-w)*step(.965,r)*smoothstep(.13,.0,length(o))*(.55+.45*sin(t*2.+r*900.))*smoothstep(.02,.3,y);
  float mw=fb(vec2(p.x*2.+p.y*1.6,p.y*2.-p.x*1.2)*2.);c+=night*(1.-w)*vec3(.10,.11,.20)*smoothstep(.45,.8,mw)*exp(-pow(p.y-.35-p.x*.35,2.)*9.);}
 c+=(1.-w*.9)*(vec3(1.,.82,.55)*exp(-d*7.)*.55+vec3(1.,.6,.3)*exp(-d*2.2)*.28*dusk)*smoothstep(-.12,.05,sun.y);
 c=mix(c,vec3(1.,.96,.84)*1.15,(1.-w)*smoothstep(.056,.050,d*(1.+step(as,.9)*.6))*(1.-soft)*step(-.06,sun.y));
 float md=length(p-moon);c+=night*(1.-w*.8)*vec3(.45,.55,.8)*exp(-md*6.)*.4;c=mix(c,vec3(.93,.94,1.),night*(1.-w)*(1.-soft)*smoothstep(.040,.036,md*(1.+step(as,.9)*.6))*(.8+.2*n2(p*60.)));
 vec3 cc=mix(mix(vec3(.05,.07,.13),vec3(.97,.97,.98),day),vec3(1.,.55,.42),dusk*.8);cc=mix(cc,mix(vec3(.025,.035,.06),vec3(.36,.42,.48),day),w*.92);cc*=.72+.5*smoothstep(cov+.32,cov,cl);
 c=mix(c,cc,k*mix(.55,.97,w));c=mix(c,mix(vec3(.03,.045,.075),vec3(.40,.46,.51),day),w*.45*exp(-y*3.));return c;}
float sg(float a,float b,float x){return smoothstep(a,b,x);}
float box(vec2 p,vec2 c,vec2 b){vec2 q=abs(p-c)-b;return max(q.x,q.y);}
void main(){as=S.x/S.y;float tall=step(as,.9);hz=mix(.40,.43,tall);vec2 p=vec2((v.x-.5)*as,v.y-hz);
 float a=(h-6.)/12.*3.14159;el=sin(a);sun=vec2(-cos(a)*min(as*.42,.8),el*mix(.44,.25,tall));moon=vec2(cos(a)*min(as*.36,.7),-el*mix(.42,.25,tall));
 day=sg(-.06,.42,el);dusk=exp(-pow((el-.05)/.17,2.))*(1.-w*.8);night=1.-sg(-.28,.02,el);
 float fl=F*w;vec3 c;float px=1.2/S.y;
 float k=mix(1.,.64,tall);vec2 L=vec2(mix(as*.27,.03,tall),0.);vec2 q=(p-L)/k;
 float ra=t*.9,ca=cos(ra),sa=sin(ra);vec2 lamp=vec2(.135,.418);
 if(p.y>0.)c=sky(p,0.);
 else{float dist=.16/(-p.y+.004);vec2 wp=vec2(p.x*dist*2.2,dist*2.2);float amp=mix(.35,1.5,w),sp=mix(.35,1.1,w);vec2 e=vec2(.05+.02*dist,0.);vec2 m=wp*vec2(1.6,2.4)+vec2(t*.12*sp,t*sp);
  #define WV(x) (fb(x)+.5*fb((x)*2.3+vec2(-t*sp*.7,t*.3)))
  float a0=WV(m),ax=WV(m+e.xy),ay=WV(m+e.yx);vec2 g=vec2(a0-ax,a0-ay)/e.x*amp*.20/(1.+dist*.05);
  vec2 rp=vec2(p.x+g.x*.35,abs(-p.y*.9)+.02+abs(g.y)*.30);vec3 rf=sky(rp,1.);float fr=mix(.28,.92,exp(p.y*5.));fr=clamp(fr+g.y*.35,0.05,1.);
  vec3 deep=mix(vec3(.008,.025,.055),vec3(.015,.20,.29),day);deep=mix(deep,mix(vec3(.01,.025,.04),vec3(.10,.19,.22),day),w);c=mix(deep,rf,fr);
  float gx=(p.x-sun.x)/(.045+.30*-p.y);c+=vec3(1.,.72,.38)*(1.-w)*sg(-.05,.08,sun.y)*exp(-gx*gx)*pow(clamp(.5+g.y*.9+g.x*.5,0.,1.),3.)*2.2*mix(.6,1.3,dusk);
  float mx=(p.x-moon.x)/(.03+.28*-p.y);c+=vec3(.6,.7,.95)*night*(1.-w)*exp(-mx*mx)*pow(clamp(.5+g.y*.9,0.,1.),3.)*1.1;
  c+=vec3(1.,.8,.45)*(1.-day)*exp(-pow((p.x-L.x-lamp.x*k)/(.02+.12*-p.y),2.))*pow(clamp(.5+g.y,0.,1.),3.)*(.35+1.1*pow(max(sa,0.),12.));
  float foam=sg(.88,1.05,a0+.12*w)*w+sg(.62,.95,a0)*w*.35;c=mix(c,mix(vec3(.25,.30,.38),vec3(.86,.92,.94),day),foam*sg(-.0,-.05,p.y)*.75);}
 // the headland, the inn and the lighthouse
 vec3 amb=mix(mix(vec3(.05,.07,.13),vec3(.95),day),vec3(1.,.66,.52),dusk*.75);amb*=1.-w*.42;amb+=fl*.8;float lit=clamp(.62+.5*(q.x-.13)*sign(sun.x-L.x)*5.,.35,1.);
 float rock=.125*sg(-.36,-.12,q.x)*(1.-.0*q.x)+.02*sg(-.1,.1,q.x)+.028*(fb(vec2(q.x*9.,1.))-.5)-.012;rock=mix(rock,rock*sg(.95,.55,q.x)+.0,1.);
 float shore=-.055-.02*fb(vec2(q.x*8.,4.))+(1.-sg(-.42,-.2,q.x))*.06+sg(.6,1.,q.x)*.06;
 if(q.y<rock&&q.y>shore&&q.x>-.40){float r=fb(q*vec2(16.,11.));float r2=fb(q*vec2(16.,11.)+vec2(.35,-.2));vec3 gr=mix(vec3(.30,.27,.26),vec3(.55,.49,.43),r);gr*=.62+2.2*clamp(r-r2+.2,0.,.6);float top=sg(rock-.04-.03*r,rock-.008,q.y);gr=mix(gr,vec3(.27,.40,.17)*(.7+.7*r),top);c=mix(c,gr*amb*.9,sg(0.,px*2.,rock-q.y));float sf=sg(shore+.022+.008*sin(t*1.2+q.x*20.),shore,q.y);c=mix(c,amb*vec3(.9,.95,.97),sf*(.55+.4*w));}
 float win=(1.-day*.92);vec3 glow=vec3(1.,.70,.30);
 // inn: a main house, a wing, roofs, chimney, windows
 {float base=.118;float d1=box(q,vec2(-.055,base+.045),vec2(.075,.045)),d2=box(q,vec2(.045,base+.03),vec2(.04,.03));vec3 wall=vec3(.93,.90,.84)*amb*lit;c=mix(c,wall*.92,sg(px,-px,d2));c=mix(c,wall,sg(px,-px,d1));
  float r1=max(abs(q.x+.055)-.088*(1.-(q.y-base-.09)/.062),max(base+.088-q.y,0.)*50.);float r2=max(abs(q.x-.045)-.05*(1.-(q.y-base-.06)/.04),max(base+.058-q.y,0.)*50.);vec3 rf=vec3(.27,.30,.36)*amb*(.85+.15*sin(q.y*900.));c=mix(c,rf*.9,sg(px,-px,r2)*step(q.y,base+.1));c=mix(c,rf,sg(px,-px,r1)*step(q.y,base+.152));c=mix(c,vec3(.55,.33,.27)*amb,sg(px,-px,box(q,vec2(-.095,base+.137),vec2(.008,.03))));
  for(int i=0;i<4;i++)for(int j=0;j<2;j++){vec2 wc=vec2(-.112+float(i)*.038,base+.026+float(j)*.038);if(i==2&&j==0)wc.y-=.006;float d=box(q,wc,vec2(.0085,i==2&&j==0?.019:.0115));float on=step(.25,n1(vec2(float(i)+1.3,float(j)+2.1)));c=mix(c,mix(vec3(.22,.30,.38)*amb,glow*1.15,win*on),sg(px,-px,d));c+=glow*win*on*exp(-max(d,0.)*70.)*.16;}
  float d=box(q,vec2(.045,base+.028),vec2(.017,.012));c=mix(c,mix(vec3(.22,.30,.38)*amb,glow*1.15,win),sg(px,-px,d));c+=glow*win*exp(-max(d,0.)*60.)*.2;
  for(int i=0;i<5;i++){float f=fract(t*.09+float(i)*.2);vec2 s=vec2(-.095+f*.09*(1.+w*2.)+.008*sin(t+float(i)*4.),base+.17+f*.13*(1.-w*.6));c=mix(c,mix(vec3(.16,.18,.24),vec3(.95),day),.22*(1.-f)*sg(.022*(1.+f*1.5),0.,length(q-s)));}}
 // lighthouse
 {float base=.125,hh=(q.y-base)/.27,wd=mix(.036,.022,clamp(hh,0.,1.));float x=q.x-lamp.x;float d=max(abs(x)-wd,max(base-q.y,q.y-(base+.27)));float stripe=step(.5,fract(hh*2.5+.02));float cyl=.55+.45*cos((x/wd-.35*sign(sun.x-L.x))*1.25);vec3 tc=mix(vec3(.94,.92,.88),vec3(.80,.13,.13),stripe)*amb*cyl;c=mix(c,tc,sg(px,-px,d));
  for(int i=0;i<2;i++){float dw=box(q,vec2(lamp.x+.003,base+.07+float(i)*.108),vec2(.0045,.009));c=mix(c,mix(vec3(.12,.15,.2),glow,win),sg(px,-px,dw));}
  float g=box(q,vec2(lamp.x,base+.273),vec2(.032,.0045));c=mix(c,vec3(.12,.13,.16)*(amb+.1),sg(px,-px,g));float rl=max(box(q,vec2(lamp.x,base+.285),vec2(.031,.008)),.0013-abs(fract((q.x-lamp.x)*110.)-.5)/110.*-1.-.0);
  float gw_=box(q,vec2(lamp.x,base+.293),vec2(.0165,.0165));c=mix(c,mix(vec3(.55,.68,.75)*amb,vec3(1.,.90,.62)*1.25,.25+.75*win),sg(px,-px,gw_));c=mix(c,vec3(.12,.13,.16)*(amb+.1),sg(px,-px,box(q,vec2(lamp.x,base+.293),vec2(.0014,.017))));
  float dm=length((q-vec2(lamp.x,base+.309))*vec2(1.,1.15))-.021;dm=max(dm,base+.309-q.y);c=mix(c,vec3(.72,.12,.12)*amb*(.7+.5*sg(.02,-.02,x)),sg(px,-px,dm));c=mix(c,vec3(.12)*amb,sg(px,-px,box(q,vec2(lamp.x,base+.335),vec2(.0012,.012))));}
 // the beam sweeps round: long when it points sideways, a flash when it points at you
 {float on=(1.-day)*(.9+.35*w);vec2 d=q-lamp;for(int i=0;i<2;i++){float s=i==0?1.:-1.;float al=d.x*ca*s;float len=2.6*abs(ca)+.02;float x=abs(d.x);float wd=.010+x*mix(.075,.16,pow(abs(sa),2.));float b=step(0.,al)*exp(-pow((d.y+x*.02)/wd,2.)*1.6)*exp(-x*1.5/len*1.6)*(.018/(.018+wd)+.22);c+=vec3(1.,.90,.66)*b*on*(.55+.45*s*sa+.2)*.95;}
  float r=length(d);c+=vec3(1.,.85,.55)*on*(exp(-r*26.)*.7+pow(max(sa,0.),22.)*(exp(-r*7.)*1.1+exp(-abs(d.y)*90.)*exp(-abs(d.x)*3.5)*.5));}
 // rain and lightning
 if(w>.25){float R=sg(.25,1.,w);vec2 g=vec2(p.x*1.+p.y*.22,p.y);for(int i=0;i<3;i++){float z=26.+float(i)*22.;vec2 u=vec2(g.x*z,g.y*z*.10+t*(3.4-float(i)*.5));vec2 id=floor(u);u.y+=n1(vec2(id.x,float(i)))*7.;id=floor(u);float r=n1(id+float(i)*9.);vec2 f=fract(u);c+=mix(vec3(.35,.42,.55),vec3(.75),day)*step(.62,r)*sg(.09,.0,abs(f.x-.5))*sg(0.,.3,f.y)*sg(1.,.5,f.y)*.20*R;}}
 c+=fl*vec3(.55,.62,.85)*(p.y>0.?.55+.5*fb(p*3.):.25);
 {float x0=-.45*as+.1+.25*sin(floor(t/5.)*7.);float bx=x0;float yy=p.y;bx+=.09*(fb(vec2(yy*7.,floor(t/5.)*3.))-.5)+.03*(n2(vec2(yy*40.,2.))-.5);c+=vec3(.85,.9,1.)*fl*step(0.,yy)*(sg(.0045,.0,abs(p.x-bx))*1.6+exp(-abs(p.x-bx)*40.)*.35);}
 c*=1.-.28*pow(length((v-.5)*vec2(.9,1.)),2.)*1.6;c=pow(clamp(c,0.,1.),vec3(.94));c+=(n1(v*S+fract(t))-.5)*.012;gl_FragColor=vec4(c,1.);}`;
const sh=(k,s)=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o},P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const lp=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
const U=Object.fromEntries(['S','t','h','w','F'].map(n=>[n,gl.getUniformLocation(P,n)]));
let scale=Math.min(devicePixelRatio,1.25);const size=()=>{cv.width=Math.round(cv.clientWidth*scale);cv.height=Math.round(cv.clientHeight*scale);gl.viewport(0,0,cv.width,cv.height)};size();addEventListener('resize',size);
const SAY=[[4.6,'The light is on.','Somebody has to stay up. Tonight it isn\'t you.'],[7.6,'Good morning.','Coffee is on. The sea has been up for hours.'],[11.5,'Late breakfast.','Nobody here will tell you what time it is.'],[15.5,'Do nothing, by the sea.','We looked at the schedule. There isn\'t one.'],[17.2,'Shoes off.','The tide is out and the rocks are warm.'],[19.2,'Watch this bit.','It happens every evening. We still go outside for it.'],[21.5,'Soup\'s ready.','Come in. The fire is lit.'],[24.1,'The light is on.','Somebody has to stay up. Tonight it isn\'t you.']],ST=['Let it blow.','Four walls, one fire, and a very good roof.'];
let h=fix?+fix.split(',')[0]:+hs.value,w=fix?+fix.split(',')[1]:+ws.value,gh=h,gw=w,key='',t0=0,slow=0,lastMs=0;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clock=x=>{x=(x+24)%24;const H=Math.floor(x),m=Math.floor((x-H)*60);return`${H%12||12}:${String(m).padStart(2,'0')} ${H<12?'AM':'PM'}`};
if(!fix){hs.oninput=()=>gh=+hs.value;ws.oninput=()=>gw=+ws.value;let dr=null;cv.addEventListener('pointerdown',e=>{dr=[e.clientX,gh];cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(dr){gh=Math.max(0,Math.min(24,dr[1]+(e.clientX-dr[0])/innerWidth*18));hs.value=gh}});cv.addEventListener('pointerup',()=>dr=null);cv.addEventListener('pointercancel',()=>dr=null);
 document.querySelectorAll('.two button').forEach(b=>b.onclick=()=>{hs.value=gh=+b.dataset.h;ws.value=gw=+b.dataset.w;scrollTo({top:0,behavior:calm?'auto':'smooth'})})}
function frame(ms){requestAnimationFrame(frame);const t=calm?3:ms/1000;const dt=ms-lastMs;lastMs=ms;if(dt>45&&dt<400&&++slow>25&&scale>.5&&!window.__step){scale*=.8;slow=0;size()} // slower phones get a smaller picture instead of a slow one
 h+=(gh-h)*.10;w+=(gw-w)*.07;const el=Math.sin((h-6)/12*Math.PI);
 if(!fix){hs.value=document.activeElement===hs||1?gh:gh;$('ho').textContent=clock(h);$('wo').textContent=['Calm','Breezy','Choppy','Wild'][Math.min(3,Math.floor(w*4))];const s=w>.6?ST:SAY.find(s=>h<s[0]).slice(1);if(s[0]!==key){key=s[0];$('t').textContent=s[0];$('d').textContent=s[1]}document.documentElement.style.setProperty('--ink',el>.30&&w<.5?'#0c2a40':'#fff')}
 const c=t%5,F=calm?0:Math.max(0,Math.exp(-Math.max(0,c-3.2)*5)*(c>3.2?1:0));
 gl.uniform2f(U.S,cv.width,cv.height);gl.uniform1f(U.t,t);gl.uniform1f(U.h,h);gl.uniform1f(U.w,w);gl.uniform1f(U.F,w>.55?F:0);gl.drawArrays(gl.TRIANGLES,0,3)}
frame(performance.now());
})();
