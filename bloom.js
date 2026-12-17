{
const $=(q,r=document)=>r.querySelector(q), $$=(q,r=document)=>[...r.querySelectorAll(q)];
const GW=192, GH=256, N=GW*GH, TAU=Math.PI*2, RAD=Math.PI/180;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, mix=(a,b,t)=>a+(b-a)*t, smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255), mix3=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
let seed=7;
const rnd=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* ---------- Flowers. A petal is a strip that bends from angle e0 to e1 as it leaves the centre. ---------- */
const ring=(n,o)=>Array.from({length:n},(_,i)=>({...o,az:(o.off||0)+i*TAU/n+(rnd()-.5)*(o.jit||0),ph:rnd()*9,L:o.L*(1+(rnd()-.5)*(o.vary||0))}));
const G={leaf:hex('#2f7d4a'),leafD:hex('#164a2e'),leafL:hex('#8fc068')};
const C=Object.fromEntries(Object.entries({
  white:'#fff8f2',blush:'#f6a3b4',yolk:'#ffb71f',crimson:'#d3122f',wine:'#5f0419',coral:'#ff5a52',lemon:'#fff07a',sun:'#ffd21c',amber:'#e88a06',
  pink:'#f26fae',rosepale:'#ffdcea',magenta:'#cf2f83',orange:'#ff9a0d',deep:'#d9560a',gold:'#ffd95a',red:'#c90c26',dark:'#6d0416',
  cream:'#fff3da',bronze:'#b06a3a',pod:'#c7cf52'}).map(([k,v])=>[k,hex(v)]));

const spiral=(n,f)=>Array.from({length:n},(_,i)=>({az:i*2.39996,ph:rnd()*9,...f(i/(n-1))}));
const FLOWERS={
  frangipani:{tilt:.42,shade:hex('#e3a3ad'),key:C.white,
    petals:()=>ring(5,{L:1.1,W:.5,p:.72,q:.42,e0:34,e1:0,twist:.3,cup:.1}),
    tint:(u,v)=>mix3(mix3(C.yolk,C.white,smooth(.12,.52,u+Math.abs(v)*.07)),C.blush,smooth(.35,1,v*.75+u*.5)*.85)},
  hibiscus:{tilt:.5,key:C.crimson,column:1,
    petals:()=>ring(5,{L:1.18,W:.56,p:.85,q:.3,e0:48,e1:-14,twist:.2,cup:-.06,ruf:.075,rf:7}),
    tint:u=>mix3(C.wine,mix3(C.crimson,C.coral,smooth(.55,1,u)*.55),smooth(.06,.4,u))},
  trumpet:{tilt:.55,shade:hex('#eaa23a'),key:C.lemon,
    petals:()=>ring(5,{L:1.15,W:.55,p:1.05,q:.3,e0:74,e1:-16,twist:.26,cup:-.05,ruf:.02,rf:4}),
    tint:u=>mix3(C.amber,mix3(C.sun,C.lemon,smooth(.45,.95,u)),smooth(.1,.42,u))},
  lotus:{tilt:.9,size:1.3,key:C.pink,stamens:260,pod:1,
    petals:()=>[...ring(9,{L:1.22,W:.3,p:.9,q:.72,e0:4,e1:38,cup:.5,jit:.12,vary:.1}),
      ...ring(8,{L:1.1,W:.3,p:.9,q:.72,e0:30,e1:62,cup:.6,off:.35,jit:.1,vary:.1}),
      ...ring(6,{L:.92,W:.27,p:.9,q:.72,e0:52,e1:84,cup:.6,off:.1})],
    tint:(u,v)=>mix3(C.rosepale,mix3(C.pink,C.magenta,smooth(.8,1,u)*.7),smooth(.15,.95,u+Math.abs(v)*.12))},
  marigold:{tilt:.62,shade:hex('#d9702a'),key:C.orange,
    petals:()=>spiral(150,t=>({L:mix(.22,.92,t**.75),W:mix(.1,.19,t),p:1.2,q:.22,e0:mix(88,20,t**.7),e1:mix(62,-16,t),cup:.5,ruf:.05,rf:9,r0:.02+.12*t,h0:.34*(1-t)})),
    tint:(u,v)=>mix3(C.deep,mix3(C.orange,C.gold,smooth(.72,1,u+Math.abs(v)*.15)),smooth(.15,.75,u))},
  rose:{tilt:.5,size:1.3,key:C.red,
    petals:()=>spiral(34,t=>({L:mix(.56,1,t**1.2),W:mix(.2,.54,t),p:.8,q:.24,e0:mix(89,28,t**1.3),e1:mix(98,-8,t**1.8),cup:mix(1.5,.35,t),r0:.03+.16*t,h0:.02,ruf:.02,rf:4})),
    tint:u=>mix3(C.dark,mix3(C.red,C.coral,smooth(.88,1,u)*.95),smooth(.3,.9,u))},
  moonflower:{tilt:.6,size:1.3,shade:hex('#d99a72'),key:C.cream,stamens:420,
    petals:()=>[...ring(13,{L:1.28,W:.085,p:.8,q:.6,e0:4,e1:-18,jit:.15,vary:.12,outer:1}),
      ...ring(12,{L:1.2,W:.18,p:.8,q:.68,e0:26,e1:10,cup:.5,off:.2,jit:.1,vary:.08}),
      ...ring(10,{L:1.02,W:.2,p:.8,q:.66,e0:44,e1:34,cup:.6,off:.05,jit:.1}),
      ...ring(7,{L:.8,W:.18,p:.8,q:.66,e0:60,e1:60,cup:.7,off:.4})],
    tint:(u,v,p)=>p.outer?mix3(C.bronze,C.gold,u*.5):mix3(C.gold,C.white,smooth(.02,.5,u))}
};

const LIGHT=(()=>{const l=[-.5,.62,.6],m=Math.hypot(...l);return l.map(x=>x/m)})();
const width=(p,u)=>{const m=p.p/(p.p+p.q);return p.W*Math.pow(u/m,p.p)*Math.pow((1-u)/(1-m),p.q)};
function spine(p,shut){
  const n=24,r=[p.r0??.03],h=[p.h0??0],k=shut?.8:1;
  for(let i=0;i<n;i++){const u=(i+.5)/n,e=(shut?mix(74,94,u):mix(p.e0,p.e1,u))*RAD;r.push(r[i]+Math.cos(e)*p.L*k/n);h.push(h[i]+Math.sin(e)*p.L*k/n)}
  return u=>{const x=clamp(u)*n,i=Math.min(n-1,x|0),f=x-i;return[mix(r[i],r[i+1],f),mix(h[i],h[i+1],f)]};
}
function onPetal(p,sp,u,v,shut){
  const [r,h]=sp(u), w=width(p,clamp(u,.001,.999))*(shut?.42:1);
  let x=r, y=v*w, z=h+(p.cup||0)*w*v*v+(p.twist||0)*v*w+(p.ruf||0)*u*u*Math.sin(v*(p.rf||5)+p.ph);
  if(shut){z=h;x=r+.1*(1-v*v)}
  const c=Math.cos(p.az),s=Math.sin(p.az);
  return[x*c-y*s,x*s+y*c,z];
}
const lean=(a,t)=>{const c=Math.cos(t),s=Math.sin(t);return[a[0],a[1]*c+a[2]*s,-a[1]*s+a[2]*c]};
const norm=a=>{const m=Math.hypot(...a)||1;return[a[0]/m,a[1]/m,a[2]/m]};
function surface(p,sp,u,v,tilt){
  const a=lean(onPetal(p,sp,u,v),tilt), b=lean(onPetal(p,sp,u+.02,v),tilt), c=lean(onPetal(p,sp,u,v+.04),tilt);
  const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]], e=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
  let n=norm([d[1]*e[2]-d[2]*e[1],d[2]*e[0]-d[0]*e[2],d[0]*e[1]-d[1]*e[0]]);
  const back=n[2]<0; if(back)n=n.map(x=>-x);
  return{a,lit:clamp(n[0]*LIGHT[0]+n[1]*LIGHT[1]+n[2]*LIGHT[2])};
}
function pickUV(p){for(;;){const u=rnd();if(rnd()*p.W<width(p,clamp(u,.001,.999)))return[u,rnd()*2-1]}}

/* Points are [x,y,z, shutX,shutY,shutZ, r,g,b, size, kind]; kind 0 petal, 1 green, 2 heart */
function grow(f){
  const petals=[],green=[],heart=[],P=f.petals(),T=f.tilt;
  const nG=Math.round(N*.2), nH=Math.round(N*(f.column?.07:f.stamens?.08:.015)), nP=N-nG-nH;
  let acc=0; const cum=P.map(p=>acc+=p.L*p.W), sp=P.map(p=>spine(p)), sh=P.map(p=>spine(p,1));
  for(let k=0;k<nP;k++){
    const t=rnd()*acc; let i=cum.findIndex(c=>c>=t); if(i<0)i=P.length-1;
    const p=P[i],[u,v]=pickUV(p), s=surface(p,sp[i],u,v,T), b=lean(onPetal(p,sh[i],u,v,1),T), c=f.tint(u,v,p);
    const vein=1-.1*Math.pow(Math.abs(Math.sin(v*11+u*1.5)),6)*smooth(.1,.4,u);
    const l=clamp(.12+1.05*s.lit)*mix(.75,1,smooth(0,.35,u)), g=vein*(.96+rnd()*.08);
    const o=c.map((x,j)=>mix(x*(f.shade?f.shade[j]:x*.72+.1),x,l)*g);
    petals.push([...s.a,...b,...o,f.size||1,0]);
  }
  const axis=lean([0,0,1],T), k1=axis.map(x=>-x*.9), end=[.16,-3.1,-.5];
  const bez=t=>[0,1,2].map(i=>2*k1[i]*t*(1-t)+end[i]*t*t);
  const leaves=[{at:.42,az:.35,L:1.15,W:.27},{at:.55,az:2.75,L:1.3,W:.3},{at:.8,az:-.3,L:1,W:.24}].map(o=>({...o,p:.7,q:.7,e0:38,e1:-12,cup:.35,ph:0})), ls=leaves.map(p=>spine(p));
  const sepals=ring(5,{L:.42,W:.1,p:.6,q:.7,e0:-30,e1:20,off:.6}), ss=sepals.map(p=>spine(p));
  for(let k=0;k<nG;k++){
    const t=rnd(); let a,c;
    if(t<.22){
      const s=rnd(),q=rnd()*TAU,b=bez(s),r=.034+.012*s;
      a=[b[0]+Math.cos(q)*r,b[1],b[2]+Math.sin(q)*r]; c=mix3(G.leafD,G.leafL,clamp(.45-Math.cos(q)*.45));
    }else{
      const sep=t>.94,set=sep?sepals:leaves,i=(rnd()*set.length)|0,p=set[i],[u,v]=pickUV(p),s=surface(p,(sep?ss:ls)[i],u,v,sep?T:1.25),o=sep?[0,0,-.03]:bez(p.at);
      a=s.a.map((x,j)=>x+o[j]);
      const rib=smooth(.1,.02,Math.abs(v))+.5*Math.pow(Math.abs(Math.sin((u*9-Math.abs(v)*2.2)*3.1)),14);
      c=mix3(mix3(G.leafD,G.leaf,clamp(.25+s.lit)),G.leafL,clamp(rib*.5+(s.lit-.75)*.8));
    }
    const j=.94+rnd()*.12;
    green.push([...a,a[0]*.8,a[1]*.97,a[2],c[0]*j,c[1]*j,c[2]*j,1,1]);
  }
  for(let k=0;k<nH;k++){
    let a,c,z=1;
    if(f.column){
      const s=rnd(), bend=x=>[.1*x*x,.06*x,x*1.35];
      if(s<.45){const x=rnd(),q=rnd()*TAU,r=.035*(1-.4*x),b=bend(x);a=[b[0]+Math.cos(q)*r,b[1]+Math.sin(q)*r,b[2]];c=mix3(C.crimson,C.blush,x)}
      else{
        const i=(rnd()*70)|0,x=.5+.5*((i*.7549)%1),q=i*2.4,b=bend(x),r=.1+.05*((i*.37)%1),tip=rnd()>.3,g=tip?1:rnd(),m=tip?.056:0;
        a=[b[0]+Math.cos(q)*r*g+(rnd()-.5)*m,b[1]+Math.sin(q)*r*g+(rnd()-.5)*m,b[2]+.03*g+(rnd()-.5)*m]; c=tip?mix3(C.sun,C.white,rnd()*.4):C.coral;
      }
    }else if(f.pod&&rnd()<.45){
      const q=rnd()*TAU,r=Math.sqrt(rnd())*.24,side=rnd()<.35;
      a=side?[Math.cos(q)*.24,Math.sin(q)*.24,.12+rnd()*.24]:[Math.cos(q)*r,Math.sin(q)*r,.37];
      c=mix3(C.pod,G.leafD,side?.35:Math.abs(Math.sin(r*26))*Math.abs(Math.sin(q*4))>.75?.6:.08);
    }else if(f.stamens){
      const i=(rnd()*f.stamens)|0,q=i*2.4,o=f.pod?.27:.03,e=(i*.7549)%1,R=f.pod?.16+.14*e:.12+.42*e,Z=f.pod?.42:.62-.3*e,tip=rnd()>.6,g=tip?1:rnd(),m=tip?.04:0;
      a=[Math.cos(q)*(o+R*g*g)+(rnd()-.5)*m,Math.sin(q)*(o+R*g*g)+(rnd()-.5)*m,.05+Z*g+(rnd()-.5)*m*.5]; c=tip?C.yolk:mix3(C.gold,C.white,.4); z=.7;
    }else{
      const q=rnd()*TAU,r=rnd()*.05; a=[Math.cos(q)*r,Math.sin(q)*r,.04]; c=f.tint(.2,0,P[0]);
    }
    const b=lean([a[0]*.3,a[1]*.3,a[2]*.7],T), l=.92+rnd()*.1; a=lean(a,T);
    heart.push([...a,...b,c[0]*l,c[1]*l,c[2]*l,z,2]);
  }
  return{petals,green,heart};
}

const lab=(r,g,b)=>[(r+g+b)*.33,(r-g)*1.25,((r+g)*.5-b)*1.1];
const near=(px,c)=>{const a=lab(...c);return i=>{const b=lab(px[i*4]/255,px[i*4+1]/255,px[i*4+2]/255);return(a[0]-b[0])**2*.6+(a[1]-b[1])**2*2+(a[2]-b[2])**2*2}};
/* The pixels nearest the dress colour become petals; the greenest of the rest become leaves. */
function pair(px,f){
  const g=grow(f), idx=Array.from({length:N},(_,i)=>i), kd=Float32Array.from(idx,near(px,f.key)), ld=Float32Array.from(idx,near(px,[.25,.4,.2]));
  idx.sort((a,b)=>kd[a]-kd[b]);
  const nP=g.petals.length, nG=g.green.length, rest=idx.slice(nP).sort((a,b)=>ld[a]-ld[b]);
  const F=new Float32Array(N*8), FC=new Uint8Array(N*4), H=new Float32Array(N*8), HC=new Uint8Array(N*4); let n=0;
  for(const [pts,ids] of [[g.petals,idx.slice(0,nP)],[g.green,rest.slice(0,nG)],[g.heart,rest.slice(nG)]]){
    const jp=pts.map(p=>[p[0]+rnd()*.5,p]).sort((a,b)=>a[0]-b[0]), ji=ids.map(i=>[(i%GW)/GW+rnd()*.3,i]).sort((a,b)=>a[0]-b[0]);
    for(let k=0;k<pts.length;k++,n++){
      const p=jp[k][1],i=ji[k][1],own=p[10]===0?.14:.06,c=[0,1,2].map(j=>px[i*4+j]);
      F.set([p[0],p[1],p[2],p[10],p[3],p[4],p[5],p[9]],n*8);
      FC.set([0,1,2].map(j=>clamp(mix(p[6+j],c[j]/255,own))*255),n*4);
      const x=(i%GW+.5)/GW-.5, y=(.5-((i/GW|0)+.5)/GH)*GH/GW;
      H.set([x,y,0,9,x,y,0,1],n*8); HC.set(c,n*4);
    }
  }
  return{flower:[F,FC],photo:[H,HC]};
}

/* ---------- WebGL ---------- */
const cv=$('#petals'), gl=cv.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true});
const VS=`
precision highp float;
attribute vec4 aP,bP,aQ,bQ; attribute vec3 aC,bC; attribute vec4 rn;
uniform vec4 uA,uB,uO; uniform vec2 uRes,uPtr;
uniform float uMix,uTime,uDpr,uPush,uTurn,uMove;
varying vec3 vC; varying float vS; varying vec2 vR;
vec4 place(vec4 p,vec4 q,vec4 T,float open,float bare,out float size){
  float photo=step(8.,p.w); vec3 s=p.xyz;
  if(photo<.5){
    float o=clamp(open*1.35-rn.x*.35,0.,1.); o=o*o*(3.-2.*o);
    s=mix(q.xyz,p.xyz,o)*mix(.72,1.,open);
    float a=(uTurn+.16*sin(uTime*.5)*uMove)*(1.-bare); s=vec3(s.x*cos(a)+s.z*sin(a),s.y,s.z*cos(a)-s.x*sin(a));
    s.x+=.035*sin(uTime*.9+s.y*1.3)*uMove*(1.-s.y*.4)*(1.-bare);
  }
  float per=1./(1.-s.z*.16*(1.-photo));
  vec2 xy=T.xy+vec2(s.x,-s.y)*T.z*per;
  size=mix(T.z*.039*q.w*per*mix(.8,1.2,rn.y),T.z/${GW}.*1.5,photo);
  if(p.w>.5&&p.w<1.5) size*=1.-smoothstep(0.,.35,bare);
  if(p.w<.5&&rn.w<.0022){ /* a few loose petals on the air */
    float k=rn.w/.0022, f=fract(rn.z+uTime*uMove*(.018+.02*k));
    xy=vec2(fract(rn.x+.05*sin(uTime*.35+k*9.)*uMove+f*.12)*uRes.x,(f*1.2-.1)*uRes.y); size=(9.+k*13.)*clamp(min(uRes.x,uRes.y)/760.,.62,1.)*step(bare,.5)*smoothstep(.3,.9,open); s.z=1.6;
  }
  return vec4(xy,s.z*(1.-photo),photo);
}
void main(){
  float sa,sb; vec4 a=place(aP,aQ,uA,uO.x,uO.z,sa), b=place(bP,bQ,uB,uO.y,uO.w,sb);
  float m=clamp(uMix*1.55-.55*(rn.x*.55+rn.y*.45),0.,1.); m=m*m*(3.-2.*m);
  float air=sin(m*3.14159), still=mix(a.w,b.w,m);
  vec2 p=mix(a.xy,b.xy,m); float w=rn.z*6.283+m*3.5;
  p+=air*vec2(cos(w),sin(w)*.75-.35)*min(uRes.x,uRes.y)*(.05+.17*rn.y);
  vec2 d=p-uPtr; float R=min(uRes.x,uRes.y)*.17, g=exp(-dot(d,d)/(R*R))*uPush;
  p+=normalize(d+.001)*g*R*(.35+.5*rn.y)*mix(1.,.5,still);
  float size=mix(sa,sb,m)*(1.+air*.5);
  gl_Position=vec4(p.x/uRes.x*2.-1.,1.-p.y/uRes.y*2.,-clamp(mix(a.z,b.z,m)*.2+rn.y*.002,-.95,.95),1.);
  gl_PointSize=size*uDpr; if(size<.05)gl_Position=vec4(9.,9.,9.,1.);
  vC=mix(aC,bC,smoothstep(.15,.85,m)); vS=still*(1.-air);
  float q=rn.z*6.283+(uTime*.8*uMove+rn.y*6.)*step(rn.w,.0022)+air*4.; vR=vec2(cos(q),sin(q));
}`, FS=`
precision mediump float; varying vec3 vC; varying float vS; varying vec2 vR;
void main(){
  vec2 p=gl_PointCoord*2.-1., r=vec2(p.x*vR.x-p.y*vR.y,p.x*vR.y+p.y*vR.x);
  float petal=length(vec2(r.x*(1.45+.35*r.y),r.y)), sq=max(abs(p.x),abs(p.y));
  float d=mix(petal,sq*.6,vS); if(d>1.)discard;
  gl_FragColor=vec4(vC*(1.+.05*r.y*(1.-vS)),1.);
}`;
function program(){
  const p=gl.createProgram();
  for(const [t,s] of [[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){
    const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);
    if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));
    gl.attachShader(p,o);
  }
  gl.linkProgram(p); if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  return p;
}
const buf=d=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);return b};
const pixels=src=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>{const c=document.createElement('canvas');c.width=GW;c.height=GH;const x=c.getContext('2d');x.drawImage(i,0,0,GW,GH);ok(x.getImageData(0,0,GW,GH).data)};i.onerror=no;i.src=src});

/* ---------- Scroll to scene ---------- */
const garland=$('#garland'), stalk=$('#stalk'), last=$('#last'), lastFig=$('figure',last);
const scenes=$$('.flower').map(el=>({el,name:el.dataset.flower,fig:$('figure',el),img:$('img',el),say:$$('.say p',el)}));
const order=['frangipani',...scenes.map(s=>s.name)], states=['frangipani',...scenes.flatMap(x=>[x.name,x.name+'*']),'frangipani'], END=states.length-1;
const bufs={}, U={}, loc={}; let rnBuf;
let W=0,H=0,dpr=1,narrow=false,s=0,started=0,turn=0,turnTo=0,push=0,pushTo=0,land=0; const ptr=[-999,-999];
function size(){
  W=document.documentElement.clientWidth; H=cv.clientHeight; narrow=innerWidth<=760||innerWidth/innerHeight<=1; dpr=2;
  if(cv.width!==W*dpr||cv.height!==H*dpr){cv.width=W*dpr;cv.height=H*dpr} /* a phone's address bar sliding away must not wipe the canvas */
}
const box=f=>{const r=f.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height}};
function where(i){ /* centre x, centre y, scale */
  if(i===0){ /* the first flower is the dot on the i of her name */
    const fs=parseFloat(getComputedStyle(stalk).fontSize), r=stalk.getBoundingClientRect(), base=stalk.lastChild.getBoundingClientRect().bottom, k=fs*(narrow?.43:.58);
    return[Math.min(r.left+r.width/2,W-k*1.24),base-fs*.47-k*.93,k,0];
  }
  if(i===END){
    const b=box(lastFig), big=[b.x,b.y,b.h*.36], hair=[b.x-b.w/2+b.w*.367,b.y-b.h/2+b.h*.2425,b.w*.088];
    return[0,1,2].map(k=>mix(big[k],hair[k],land)).concat(0);
  }
  const b=box(scenes[(i-1)>>1].fig);
  return i%2?[b.x,b.y-b.h*.05,b.h*(narrow?.34:.43),0]:[b.x,b.y,b.w,0];
}
function read(){
  const vh=innerHeight; let t=0;
  scenes.forEach((c,k)=>{
    const r=c.el.getBoundingClientRect(); c.e=clamp((vh-r.top)/vh); c.t=clamp(-r.top/(r.height-vh));
    if(c.e>0)t=2*k+smooth(.1,1,c.e)+smooth(.34,.62,c.t);
  });
  const r=last.getBoundingClientRect(); last.e=clamp((vh-r.top)/vh); last.q=clamp(-r.top/(r.height-vh));
  if(last.e>0)t=END-1+smooth(.05,1,last.e);
  land=smooth(.3,.72,last.q);
  return t;
}
function openOf(i,now){
  if(i===0)return calm?1:smooth(0,1,(now-started)/3600);
  if(i===END)return smooth(.5,1,last.e);
  if(i%2===0)return 1;
  const c=scenes[(i-1)>>1]; return clamp(.12+.4*smooth(.5,1,c.e)+.6*smooth(0,.2,c.t));
}
const attr=(n,b,c,type,st,off,nz)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(loc[n]);gl.vertexAttribPointer(loc[n],c,type,!!nz,st,off)};
function frame(now){
  requestAnimationFrame(frame);
  if(gl.isContextLost())return;
  const to=read(); if(Math.abs(to-s)>1.6)s=to-Math.sign(to-s)*1.2;
  s+=(to-s)*(calm?1:.14); if(Math.abs(to-s)<.0005)s=to;
  turn+=(turnTo-turn)*.05; push+=(pushTo-push)*.07; pushTo*=.965;
  const i=Math.min(END-1,Math.floor(s)), m=s-i;
  scenes.forEach((c,k)=>{
    const d=s-2*k, v=d<=2?smooth(1.95,2,d)*smooth(.64,.72,c.t):1-smooth(2,2.07,d);
    c.img.style.opacity=v.toFixed(3);
    c.say[0].style.opacity=(1-smooth(.34,.42,c.t)).toFixed(3); if(c.say[1])c.say[1].style.opacity=smooth(.55,.64,c.t).toFixed(3);
  });
  lastFig.style.opacity=smooth(.12,.4,last.q).toFixed(3);
  cv.style.opacity=(1-smooth(.74,.86,last.q)).toFixed(3);
  const g=garland.getBoundingClientRect(); if(g.top<=0&&g.bottom>=innerHeight)return; /* nothing to see behind the garland */
  gl.viewport(0,0,cv.width,cv.height); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const A=bufs[states[i]], B=bufs[states[i+1]]; if(last.q>.87||!A||!B)return;
  for(const [n,S] of [['a',A],['b',B]]){attr(n+'P',S[0],4,gl.FLOAT,32,0);attr(n+'Q',S[0],4,gl.FLOAT,32,16);attr(n+'C',S[1],3,gl.UNSIGNED_BYTE,4,0,true)}
  attr('rn',rnBuf,4,gl.FLOAT,16,0);
  const bare=x=>x===END?smooth(.12,.5,last.q):x===0?.4:0;
  gl.uniform4f(U.uA,...where(i)); gl.uniform4f(U.uB,...where(i+1)); gl.uniform4f(U.uO,openOf(i,now),openOf(i+1,now),bare(i),bare(i+1));
  gl.uniform2f(U.uRes,W,H); gl.uniform2f(U.uPtr,ptr[0],ptr[1]);
  for(const [k,v] of Object.entries({uMix:m,uTime:now/1000,uDpr:dpr,uPush:push,uTurn:turn,uMove:calm?0:1}))gl.uniform1f(U[k],v);
  gl.drawArrays(gl.POINTS,0,N);
}
let running=false;
async function start(){
  if(!gl)throw Error('WebGL is not available');
  const prog=program(); gl.useProgram(prog);
  for(const n of ['aP','bP','aQ','bQ','aC','bC','rn'])loc[n]=gl.getAttribLocation(prog,n);
  for(const n of ['uA','uB','uO','uRes','uPtr','uMix','uTime','uDpr','uPush','uTurn','uMove'])U[n]=gl.getUniformLocation(prog,n);
  gl.enable(gl.DEPTH_TEST);
  rnBuf=buf(Float32Array.from({length:N*4},rnd));
  const make=async n=>{const r=pair(await pixels(SEEDS[n]),FLOWERS[n]);bufs[n]=r.flower.map(buf);bufs[n+'*']=r.photo.map(buf)};
  size();
  await make(order[0]); await make(order[1]);
  if(!running){running=true;started=performance.now();s=read();requestAnimationFrame(frame)}
  for(const n of order.slice(2)){await new Promise(r=>setTimeout(r,60));await make(n)}
}
const plain=e=>{console.error(e);document.documentElement.classList.add('plain')};
start().catch(plain); addEventListener('resize',size);
/* Phones may drop the canvas while she is in another app; grow it again when she comes back. */
cv.addEventListener('webglcontextlost',e=>e.preventDefault());
cv.addEventListener('webglcontextrestored',()=>{for(const k in bufs)delete bufs[k];start().catch(plain)});

/* The pointer is a breeze: moving it parts the petals, tapping is a gust. */
addEventListener('pointermove',e=>{
  ptr[0]=e.clientX;ptr[1]=e.clientY;turnTo=(e.clientX/innerWidth-.5)*.7;
  if(e.pointerType==='mouse')pushTo=Math.min(1,pushTo+Math.hypot(e.movementX||0,e.movementY||0)*.012);
},{passive:true});
let down=null; /* a tap is a gust; a swipe is only a scroll */
addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]},{passive:true});
addEventListener('pointerup',e=>{if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<10){ptr[0]=e.clientX;ptr[1]=e.clientY;pushTo=1.5}down=null},{passive:true});
addEventListener('pointercancel',()=>{down=null});

/* ---------- Garland: file, relative width, description ---------- */
const WILD=[['breeze.mp4',1.15,'Sarwani laughing in a garden as the camera moves'],['laugh',.95,'Sarwani laughing in a mustard floral top'],
  ['chandelier',1.15,'Sarwani in a coral sari beside an ornate sofa and chandelier'],['daydream',1,'Sarwani resting her chin on her hand, a frangipani in her hair'],
  ['wink',.9,'Sarwani winking and pouting'],['lilac',1.05,'Sarwani in a lilac kurta and sunglasses, arms folded'],['garden',1.2,'Sarwani outdoors in a yellow kurta, a frangipani in her hair'],
  ['navy',.9,'Sarwani in a navy sari, smiling into a mirror'],['lamps',1.1,'Sarwani carrying a plate of lit lamps through a doorway'],['bouquet',.95,'A wrapped bouquet made of Sarwani’s own faces'],
  ['lemon',1,'Sarwani in a pale yellow embroidered dress'],['shades',.95,'Sarwani in dark sunglasses'],['checks',.9,'Sarwani in a pale gold sari with a flower in her hair'],
  ['vibes',.9,'Sarwani looking over tiny sunglasses'],['curls',1,'Sarwani smiling behind her hair'],['youcan',1,'A close portrait of Sarwani with a small smile'],['hmm',.95,'Sarwani resting her cheek on her hand']];
const line=$('#line'), tag=([f,,a])=>f.endsWith('.mp4')?`<video src="photos/${f}" poster="photos/breeze.jpg" autoplay muted loop playsinline aria-label="${a}"></video>`:`<img src="photos/${f}.jpg" alt="${a}" draggable="false">`;
function rosette(x,y,r,o){
  const n=11,at=(t,k)=>`${(x+Math.cos(t)*k).toFixed(1)} ${(y+Math.sin(t)*k).toFixed(1)}`; let d='M'+at(o,r);
  for(let i=0;i<n;i++)d+='Q'+at(o+(i+.5)*TAU/n,r*1.42)+' '+at(o+(i+1)*TAU/n,r); return d+'Z';
}
const bead=(x,y,r,warm)=>(warm?['#d9500b','#ff8410','#ffc93a']:['#a80e28','#d8283a','#ff7c6b']).map((c,i)=>`<path d="${rosette(x,y,r*[1,.68,.34][i],i*.3)}" fill="${c}"/>`).join('');
function scallop(w){
  const y=t=>14+57*t*(1-t)*4/1.9, n=Math.max(8,2*Math.round(w/50)); let o='';
  for(let i=1;i<n;i+=2){const t=i/n,l=44;o+=`<path d="M${t*w} ${y(t)}q-13 ${l*.6} 0 ${l}q13 ${-l*.4} 0 ${-l}" fill="${i%4===1?'#2f7436':'#4a9444'}"/>`}
  for(let i=0;i<=n;i++){const t=i/n;o+=bead(t*w,y(t),11.5,i%4)}
  return o;
}
line.innerHTML=WILD.map((w,i)=>`<div class="hang" style="--w:calc(clamp(210px,min(21vw,44vh),360px)*${w[1]})"><button type="button" data-i="${i}"><i></i>${tag(w)}</button><svg aria-hidden="true"></svg></div>`).join('');
const string=()=>$$('.hang>svg').forEach(v=>v.innerHTML=scallop(v.getBoundingClientRect().width));
string(); let strung=innerWidth; addEventListener('resize',()=>{if(innerWidth!==strung){strung=innerWidth;string()}});
const hung=$$('.hang button'); let sway=0,vel=0,prevX=0;
if(!calm)(function swing(){
  requestAnimationFrame(swing);
  const x=line.scrollLeft; vel+=(clamp((x-prevX)*.35,-9,9)-sway)*.05; vel*=.93; sway+=vel; prevX=x;
  if(Math.abs(sway)>.01||Math.abs(vel)>.01)hung.forEach((b,i)=>b.style.setProperty('--sw',(sway*(.7+.3*((i*7)%5)/4)).toFixed(2)+'deg'));
})();
let grab=null,moved=0;
line.addEventListener('pointerdown',e=>{moved=0;if(e.pointerType==='mouse')grab=[e.clientX,line.scrollLeft]});
addEventListener('pointermove',e=>{if(grab){moved=Math.max(moved,Math.abs(e.clientX-grab[0]));if(moved>4)line.classList.add('drag');line.scrollLeft=grab[1]-(e.clientX-grab[0])}});
addEventListener('pointerup',()=>{grab=null;line.classList.remove('drag')});
const pull=d=>line.scrollBy({left:d*innerWidth*.7,behavior:calm?'auto':'smooth'});
$('#prev').onclick=()=>pull(-1); $('#next').onclick=()=>pull(1);
const dlg=$('#closer');
line.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||moved>6)return;$('div',dlg).innerHTML=tag(WILD[b.dataset.i]);dlg.showModal()});
$('#shut').onclick=()=>dlg.close();
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
dlg.addEventListener('close',()=>{$('div',dlg).textContent=''});
$('#again').onclick=()=>{scrollTo({top:0,behavior:'instant'});s=0;started=performance.now()+500};
}
