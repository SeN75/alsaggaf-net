import {VS,FS} from './shader.js';
const {people:PP,scenes:SC}=JSON.parse(document.getElementById('data').textContent);
const $=s=>document.querySelector(s),W=1672,HH=941,K=1.8374,root=document.documentElement;
const still=matchMedia('(prefers-reduced-motion: reduce)').matches,query=new URLSearchParams(location.search);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=x=>x*x*(3-2*x),mix=(a,b,k)=>a+(b-a)*k;
const store=(s,k,v)=>{try{if(v===undefined)return s()[k];s()[k]=v}catch{}},local=()=>localStorage,session=()=>sessionStorage;
const links=[...document.querySelectorAll('nav a')],hits=links.map(a=>a.querySelector('.hit')),labs=links.map(a=>a.querySelector('.lab'));
const cv=$('canvas'),end=$('#end');

// ---------- language
const T={ar:{sound:'شغّل الصوت',mute:'وقّف الصوت',other:'English',all:'شوف الكل',this:'هذا',go:'اضغط وادخل موقعه'},en:{sound:'Sound on',mute:'Sound off',other:'عربي',all:'See everyone',this:'This is',go:'Click to enter the site'}};
let lang=query.get('lang')||store(local,'lang');if(lang!='en')lang='ar';
function speak(){const t=T[lang];root.lang=lang;root.dir=lang=='ar'?'rtl':'ltr';
 PP.forEach((p,i)=>{const a=links[i],q=s=>a.querySelector(s);q('.this').textContent=t.this+' ';q('.name').textContent=p.short[lang];q('.line').textContent=p.line[lang];q('.go').textContent=t.go;
  a.setAttribute('aria-label',p.name[lang]+(lang=='ar'?'، ':', ')+p.line[lang]);a.href=p.langParam&&lang=='en'?p.url+'?lang=en':p.url});
 $('#lang').textContent=t.other;$('#lang').lang=lang=='ar'?'en':'ar';$('#all').textContent=t.all;$('#sound').textContent=au.on?t.mute:t.sound;dirty=1}

// ---------- sound: nothing is downloaded or played before the button is pressed
const au={on:0,x:null,buf:{}};
const play=(k,v)=>{if(!au.on||!au.buf[k])return;const s=au.x.createBufferSource(),g=au.x.createGain();s.buffer=au.buf[k];g.gain.value=v;s.connect(g).connect(au.m);s.start()};
async function sound(on){au.on=on;store(local,'sound',on?'1':'0');$('#sound').textContent=T[lang][on?'mute':'sound'];$('#sound').setAttribute('aria-pressed',!!on);
 if(!au.x){if(!on)return;const x=au.x=new(window.AudioContext||webkitAudioContext)();au.m=x.createGain();au.m.gain.value=0;au.m.connect(x.destination);au.bed=x.createGain();au.bed.gain.value=.55;au.bed.connect(au.m);x.resume();
  const names=['music','enter','back',...new Set(PP.map(p=>p.tone))];
  await Promise.all(names.map(async n=>{try{au.buf[n]=await x.decodeAudioData(await(await fetch(`sound/${n}.mp3`)).arrayBuffer())}catch{}}));
  if(au.buf.music){const s=x.createBufferSource();s.buffer=au.buf.music;s.loop=true;s.loopStart=.5;s.loopEnd=58.682;s.connect(au.bed);s.start(0,.5)}}
 if(au.on)au.x.resume();const n=au.x.currentTime;au.m.gain.cancelScheduledValues(n);au.m.gain.setTargetAtTime(au.on?.8:0,n,au.on?.4:.15)}
const bed=(v,s)=>au.x&&au.bed.gain.setTargetAtTime(v,au.x.currentTime,s);
$('#sound').onclick=e=>{e.stopPropagation();sound(au.on?0:1)};
// chosen on an earlier visit: browsers allow it only after the first touch, and so do we
if(store(local,'sound')=='1'){const go=e=>{removeEventListener('pointerup',go);removeEventListener('keydown',go);if(!e.target.closest?.('#sound')&&!au.on)sound(1)};addEventListener('pointerup',go);addEventListener('keydown',go)}
let toneT;const tone=i=>{clearTimeout(toneT);if(i>=0)toneT=setTimeout(()=>play(PP[i].tone,.45),140)};

// ---------- WebGL
const gl=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance'});
let tex={},U={},pr;
const u=n=>U[n]??=gl.getUniformLocation(pr,n),f1=(n,x)=>gl.uniform1f(u(n),x),f2=(n,x)=>gl.uniform2fv(u(n),x),f3=(n,x)=>gl.uniform3fv(u(n),x),f4=(n,x)=>gl.uniform4fv(u(n),x);
function setup(){U={};const sh=(y,s)=>{const o=gl.createShader(y);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
 pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);const l=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0)}
const texture=(img,near)=>{const t=gl.createTexture(),f=near?gl.NEAREST:gl.LINEAR;gl.bindTexture(gl.TEXTURE_2D,t);
 img?gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img):gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array(3));
 for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,f],[gl.TEXTURE_MAG_FILTER,f]])gl.texParameteri(gl.TEXTURE_2D,a,b);return t};
const image=src=>new Promise((y,n)=>{const i=new Image;i.onload=()=>y(i);i.onerror=n;i.src=src});
// inverse of the square-to-quad transform: from the drawing to the television screen
function homog(p){const[a,b,c,d]=p,dx1=b[0]-c[0],dx2=d[0]-c[0],sx=a[0]-b[0]+c[0]-d[0],dy1=b[1]-c[1],dy2=d[1]-c[1],sy=a[1]-b[1]+c[1]-d[1],D=dx1*dy2-dx2*dy1,g=(sx*dy2-dx2*sy)/D,h=(dx1*sy-sx*dy1)/D;
 const[A,B,C,E,F,G,I,J,L]=[b[0]-a[0]+g*b[0],d[0]-a[0]+h*d[0],a[0],b[1]-a[1]+g*b[1],d[1]-a[1]+h*d[1],a[1],g,h,1];let r=[F*L-G*J,C*J-B*L,B*G-C*F,G*I-E*L,A*L-C*I,C*E-A*G,E*J-F*I,B*I-A*J,A*F-B*E];const s=Math.sign(A*r[0]+B*r[3]+C*r[6]);r=r.map(x=>x*s);return[r[0],r[3],r[6],r[1],r[4],r[7],r[2],r[5],r[8]]}

// ---------- which scene: a new visit gets the other one, the same visit keeps its own
function turn(){try{let s=sessionStorage.scene;if(!SC[s]){s=localStorage.scene=='a'?'b':'a';localStorage.scene=sessionStorage.scene=s}return s}catch{return Math.random()<.5?'a':'b'}}
const sc=SC[query.get('s')]||SC[turn()],Z=sc.tv,tv=[0,1].map(i=>(Z[0][i]+Z[1][i]+Z[2][i]+Z[3][i])/4);

// ---------- state
const N=PP.length,rgb=PP.map(p=>new Float32Array(p.colors.flatMap(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255))));
let sel=-1,prev=-1,t0=-9,dv=-1,now=0,last=0,hv=[0,0,0],dirty=1,vw=1,vh=1,tall=false,wide=true,pos=0,at=0,drag=null,q=1,cam=null,moved=false,intro=0;
function pick(i){if(i==sel||dv>=0)return;prev=sel;sel=i;t0=now;dirty=1;tone(i);links.forEach((a,k)=>{a.classList.toggle('on',k==i);a.classList.toggle('off',i>=0&&k!=i)});
 if(i>=0&&!links[i].warm){links[i].warm=1;const l=document.createElement('link');l.rel='preconnect';l.href=new URL(PP[i].url).origin;document.head.append(l)}}
function go(i){clearTimeout(intro);at=clamp(i,0,N-1);if(tall){setWide(false);dots()}pick(at)}
function setWide(w){wide=w;root.classList.toggle('all',tall&&w);if(tall&&w)pick(-1);dirty=1}
function dots(){[...$('#dots').children].forEach((d,i)=>d.setAttribute('aria-current',i==at))}
function enter(i){if(dv>=0)return;clearTimeout(intro);if(sel!=i)pick(i);at=i;dv=now;store(session,'last',String(i));root.classList.add('diving');clearTimeout(toneT);play('enter',.5);bed(.12,.4);
 const l=document.createElement('link');l.rel='prefetch';l.href=links[i].href;document.head.append(l);end.style.background=PP[i].colors[0];
 const out=still?60:1150;setTimeout(()=>{if(dv>=0)end.style.opacity=1},out);setTimeout(()=>{if(dv>=0)location.href=links[i].href},out+300)}
function reset(){dv=-1;end.style.opacity=0;root.classList.remove('diving');bed(.55,.8);dirty=1}
addEventListener('pageshow',e=>{if(e.persisted){reset();play('back',.35)}});

// ---------- camera: a rectangle of the drawing. Portrait screens get one person at a time
function size(){vw=innerWidth;vh=innerHeight;const was=tall;tall=vw/vh<1;root.classList.toggle('tall',tall);const d=Math.min(devicePixelRatio||1,2)*q,c=Math.min(1,1700/(Math.max(vw,vh)*d));cv.width=Math.round(vw*d*c);cv.height=Math.round(vh*d*c);
 if(was!=tall){if(tall&&sel>=0){at=sel;pos=at}setWide(tall?sel<0:true);dots();cam=null}dirty=1}
const fx=x=>{const i=clamp(Math.floor(x),0,N-2);return mix(sc.focus[i],sc.focus[i+1],x-i)};
function target(){const a=vw/vh;if(!tall){const w=a>=16/9&&a<1.9?W:Math.max(W,HH*a),h=w/a;return[(W-w)/2,(HH-h)/2,w,h]}
 if(wide){const w=W*1.02,h=w/a;return[(W-w)/2,HH/2-h*.32,w,h]}
 const w=Math.max(HH*a,484),h=w/a;return[fx(pos)-w/2,(HH-h)*.42,w,h]}
function lerpCam(a,b,k){const w=a[2]*Math.pow(b[2]/a[2],k),h=w*vh/vw,s=Math.abs(b[2]-a[2])<1?k:(w-a[2])/(b[2]-a[2]);return[mix(a[0]+a[2]/2,b[0]+b[2]/2,s)-w/2,mix(a[1]+a[3]/2,b[1]+b[3]/2,s)-h/2,w,h]}
let from=null,mode='';
function camera(dt){const g=target(),m=tall+'|'+wide;if(!cam||still)cam=g;else if(m!=mode){from={c:cam,t:now}}mode=m;
 if(from){const k=clamp((now-from.t)/.8);cam=lerpCam(from.c,g,ease(k));if(k>=1)from=null}else cam=g;
 if(dv>=0&&!still){const k=ease(clamp((now-dv)/1.1)),w=Math.min((Z[1][0]-Z[0][0])*.62,(Z[2][1]-Z[1][1])*.62*vw/vh),h=w*vh/vw;return lerpCam(cam,[tv[0]-w/2,tv[1]-h/2,w,h],k)}return cam}

// links and names follow the camera
function place(c){const s=vw/c[2],px=x=>(x-c[0])*s,py=y=>(y-c[1])*s,all=tall&&wide;
 const fs=all?Math.min(48,vh*.055):tall?Math.min(60,vw*.13):clamp(50*s,21,64);root.style.setProperty('--fs',fs+'px');
 const floor=tall?0:Math.min(vh-Math.max(6,vh*.018),py(HH)-4);
 sc.box.forEach((b,i)=>{const h=hits[i].style;h.transform=`translate(${px(b[0])}px,${py(b[1])}px)`;h.width=(b[2]-b[0])*s+'px';h.height=(b[3]-b[1])*s+'px';
  const l=labs[i];if(dirty){l.w=l.offsetWidth;l.h=l.offsetHeight}
  let x=tall?vw/2:px(sc.label[i]*W),y=all?py(HH)+vh*.05+i*(fs*1.15+22):tall?vh-safe()-64-l.h:floor-l.h;x=clamp(x-l.w/2,12,Math.max(12,vw-12-l.w));l.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`});}
let sb=0;const safe=()=>sb;

// ---------- drawing
const bump=(t,per,off,len)=>{const x=((t+off)%per)/len;return x<1?Math.sin(x*Math.PI):0},H=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const flat=(a,k)=>a.flatMap(p=>p.map(x=>x*k)),C={P:flat(sc.body,K),hd:flat(sc.head,K),th:flat(sc.thumbs,K),ey:sc.eyes.flat(),Q:homog(Z)};
function draw(t){const dt=Math.min(.1,t-last);last=now=t;hv=hv.map((h,i)=>h+((i==sel)-h)*(still?1:1-Math.exp(-dt*5)));
 if(tall&&!drag)pos+=(at-pos)*(still?1:1-Math.exp(-dt*11));
 const c=camera(dt);place(cam);dirty=0;const age=t-t0,s=still?1:t,D=dv<0?0:t-dv;
 gl.viewport(0,0,cv.width,cv.height);[['I',tex.i],['M',tex.m],['C',tex.c]].forEach(([n,x],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x);gl.uniform1i(u(n),i)});
 f4('cam',c);f2('px',[HH*vw/vh*(tall?.62:1),HH*(tall?.62:1)]);f2('bars',[c[2]>W+1&&!(tall&&!wide)?1:0,c[3]>HH+1?1:0]);
 f1('t',s);f1('mot',still?0:1);f1('rad',still?9e3:Math.pow(clamp(age/1.15),1.6)*2100);f1('sw',still?(sel<0?0:1):sel<0?clamp(1-age/.4):clamp(age/1.1));f1('idx',sel<0?-1:PP[sel].clip);
 f1('dive',still?0:clamp((D-.72)/.4));f1('hasC',sel>=0?1:0);f1('hasP',prev>=0?1:0);if(sel>=0)f3('cl',rgb[sel]);if(prev>=0)f3('pl',rgb[prev]);
 const o=Math.max(sel>=0?sel:prev,0);f2('org',[sc.body[o][0]*K,(sc.body[o][2]+30)*K]);f2('tv',tv);gl.uniformMatrix3fv(u('Q'),false,C.Q);f2('led',sc.led);
 f4('P',C.P);f4('hd',C.hd);f4('th',C.th);f4('ey',C.ey);['st1','st2','st3'].forEach((n,i)=>f3(n,sc.steam[i]));f3('hv',hv);
 // breathing always; now and then one leans with the game, another nods
 const lean=[bump(s,7.3,2,1.9)*7,bump(s,8.9,6.2,2.1)*-7+Math.sin(s*.55)*1.5,bump(s,7.9,4.6,1.8)*7];
 f4('X',[0,1,2].flatMap(i=>[lean[i],Math.sin(s*(1.5+i*.17)+i*2.1)*1.9+hv[i]*5,Math.sin(s*.8+i*1.7)*.006+lean[i]*.0035,bump(s,6.1+i,i*2.3,.7)*2.2]));
 const pz=i=>{const r=H(Math.floor(s*6+i*.37),i);return r>.62?1:r<.3?-1:0};f4('press',[pz(0),pz(1),pz(2),0]);
 f2('bl',still?[0,0]:[clamp(bump(s,4.3,1.2,.24)*1.5),clamp(bump(s,5.2,3.4,.24)*1.5)]);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}

// ---------- input
links.forEach((a,i)=>{a.draggable=false;
 a.addEventListener('pointerenter',e=>{if(e.pointerType=='mouse'&&!tall)pick(i)});
 a.addEventListener('focus',()=>{if(a.matches(':focus-visible'))tall?go(i):pick(i)});
 a.addEventListener('click',e=>{if(moved){e.preventDefault();return}if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button)return;e.preventDefault();
  const key=e.detail==0;if(tall&&(wide||i!=at)&&!key)return go(i);if(!tall&&!key&&e.pointerType!='mouse'&&sel!=i)return pick(i);enter(i)})});
document.addEventListener('pointerleave',e=>{if(e.pointerType=='mouse'&&!tall&&!links.includes(document.activeElement))pick(-1)});
const inTV=e=>{const x=cam[0]+e.clientX/vw*cam[2],y=cam[1]+e.clientY/vh*cam[3],r=C.Q,w=r[2]*x+r[5]*y+r[8],a=(r[0]*x+r[3]*y+r[6])/w,b=(r[1]*x+r[4]*y+r[7])/w;return a>0&&a<1&&b>0&&b<1};
cv.addEventListener('click',e=>{if(!moved&&sel>=0&&inTV(e))enter(sel)});
cv.addEventListener('pointermove',e=>{cv.style.cursor=sel>=0&&cam&&inTV(e)?'pointer':''});
addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d&&dv<0){e.preventDefault();const f=links.indexOf(document.activeElement),b=f>=0?f:sel;links[b<0?(d>0?0:N-1):clamp(b+d,0,N-1)].focus({focusVisible:true})}});
// portrait: swipe between people. The first 24px at each side belong to the browser's own back gesture
addEventListener('pointerdown',e=>{moved=false;if(!tall||wide||dv>=0||!e.isPrimary||e.clientX<24||e.clientX>vw-24||e.target.closest('.ui'))return;drag={x:e.clientX,p:pos,t:e.timeStamp}});
addEventListener('pointermove',e=>{if(!drag||!e.isPrimary)return;const d=e.clientX-drag.x;if(Math.abs(d)>9)moved=true;if(!moved)return;pos=clamp(drag.p-d/(vw*.9),-.12,N-.88);const n=clamp(Math.round(pos),0,N-1);if(n!=sel)pick(n)});
const drop=e=>{if(!drag||!e.isPrimary)return;const d=e.clientX-drag.x,quick=e.timeStamp-drag.t<350&&Math.abs(d)>35,b=Math.round(drag.p);drag=null;if(moved)go(quick?b-Math.sign(d):Math.round(pos))};
addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
PP.forEach((p,i)=>{const b=document.createElement('button');b.style.setProperty('--c',p.colors[2]);b.setAttribute('aria-label',p.short.ar+' '+p.short.en);b.onclick=()=>go(i);$('#dots').append(b)});
$('#all').onclick=()=>setWide(true);
$('#lang').onclick=()=>{lang=lang=='ar'?'en':'ar';store(local,'lang',lang);speak()};
addEventListener('resize',size);document.addEventListener('visibilitychange',()=>{if(au.x)document.hidden?au.x.suspend():au.on&&au.x.resume()});

// ---------- start
async function boot(){setup();const[i,m]=await Promise.all([image(sc.img),image(sc.mask)]);tex={i:texture(i),m:texture(m,1),c:texture()};
 const probe=document.createElement('div');probe.style.cssText='position:fixed;height:env(safe-area-inset-bottom)';document.body.append(probe);sb=probe.offsetHeight;probe.remove();
 size();speak();document.fonts.ready.then(()=>dirty=1);document.fonts.onloadingdone=()=>dirty=1;
 let start=performance.now(),slow=0,n=0,sum=0,before=start;
 const loop=ts=>{requestAnimationFrame(loop);const d=ts-before;before=ts;if(d<200){sum+=d;if(++n==45){slow=sum/n>24?slow+1:0;n=sum=0;if(slow>1&&q>.45){q*=.8;slow=0;size()}}}draw(Math.max(0,ts-start)/1000+3)};requestAnimationFrame(loop);root.classList.add('ready');
 if(tall){const l=+store(session,'last');at=l>0&&l<N?l:0;pos=at;const back=store(session,'last')!==undefined;setWide(!back);dots();if(back)go(at);else intro=setTimeout(()=>{if(tall&&wide&&dv<0)go(at)},2200)}
 image('img/channels.webp').then(x=>tex.c=texture(x)).catch(()=>{});
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();location.reload()},{once:true});
 window.room={state:()=>({sel,at,wide,tall,dv,q,cam,size:[cv.width,cv.height],audio:au.x?.state,on:au.on}),enter,pick,go}}
if(!gl)root.classList.remove('live');else boot().catch(e=>{console.error(e);root.classList.remove('live')});
