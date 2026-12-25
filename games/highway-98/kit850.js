/* 850 Arcade kit: screen, input, sound, music and storage shared by the 850 games. No network code. */
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rand=(a,b)=>a+Math.random()*(b-a),pickOf=a=>a[(Math.random()*a.length)|0];
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem('850.kit.'+k));localStorage.setItem('850.kit.'+k,JSON.stringify(v))}catch(e){return null}}
/* the home page reads 850.<slug>.best */
function best(slug,v){let b=0;try{const k='850.'+slug+'.best';b=+localStorage.getItem(k)||0;if(v>b)localStorage.setItem(k,String(b=Math.round(v)))}catch(e){}return b}
const buzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};

/* ---- screen: the game draws at low resolution, then text and meters go on top at full resolution ---- */
/* W, H and s are in layout units: one unit is a CSS pixel on a phone and u pixels on a tablet or desktop, so text and meters grow with the screen. k is CSS pixels per game pixel, for reading touches */
const SCR={VW:240,VH:260,W:390,H:430,s:1.6,k:1.6,u:1,cap:2,low:mk(8,8),onsize:null};
/* the low-resolution picture is its own element and the browser enlarges it, which costs almost nothing; #c on top holds only text and meters */
SCR.low.id='lo';$('stage').prepend(SCR.low);
function sizeScreen(minW,minH,maxH){const c=$('c'),lo=SCR.low,r=$('stage').getBoundingClientRect(),d=Math.min(SCR.cap,devicePixelRatio||1),m=Math.min(innerWidth,innerHeight),u=m<600?1:clamp(m/540,1.2,1.65);if(!r.width||!r.height)return;
  let s=Math.max(Math.min(r.width/minW,r.height/minH),r.height/maxH);const VW=Math.ceil(r.width/s),VH=Math.ceil(r.height/s),cw=Math.round(r.width*d),ch=Math.round(r.height*d);
  SCR.W=r.width/u;SCR.H=r.height/u;SCR.s=s/u;SCR.k=s;SCR.u=u;SCR.VW=VW;SCR.VH=VH;if(SCR.d!==d*u){SCR.d=d*u;dropText()}
  if(!SCR.g||lo.width!==VW||lo.height!==VH){lo.width=VW;lo.height=VH;SCR.g=lo.getContext('2d',{alpha:false});SCR.g.imageSmoothingEnabled=false}
  lo.style.width=VW*s+'px';lo.style.height=VH*s+'px';if(!SCR.x||c.width!==cw||c.height!==ch){c.width=cw;c.height=ch;SCR.x=c.getContext('2d')}SCR.onsize&&SCR.onsize()}
/* ready the text layer for a new frame */
function blit(){const x=SCR.x;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.clearRect(0,0,SCR.x.canvas.width,SCR.x.canvas.height);x.setTransform(SCR.d,0,0,SCR.d,0,0);return x}
/* time since the last frame, with the timer's jitter ironed out so motion stays even */
const CLOCK={last:0,avg:1/60,slow:0};
function frameTime(now){let dt=(now-CLOCK.last)/1000;CLOCK.last=now;if(!(dt>0&&dt<.25))return 1/60;
  /* an older device that keeps falling behind gets a lighter text layer */if(dt>.026)CLOCK.slow+=dt;else CLOCK.slow=Math.max(0,CLOCK.slow-dt*.5);if(CLOCK.slow>2.5){CLOCK.slow=0;const c=Math.min(SCR.cap,devicePixelRatio||1);if(c>1){SCR.cap=Math.max(1,c-.5);window.onStage&&window.onStage()}}
  const A=CLOCK.avg;if(Math.abs(dt-A)<A*.3){CLOCK.avg=A+(dt-A)*.06;dt=CLOCK.avg;for(const hz of[60,120,90])if(Math.abs(dt*hz-1)<.03)dt=1/hz}else CLOCK.avg=A+(dt-A)*.12;return Math.min(.05,dt)}
/* drawing sprites ahead of time, a few milliseconds per frame, so nothing is drawn for the first time mid-fight */
const WARM=[];let warmId=0;
function warmUp(jobs,fresh){if(fresh)WARM.length=0;WARM.push(...jobs);if(!warmId)warmId=setTimeout(warmTick,30)}
function warmTick(){const t=performance.now();while(WARM.length&&performance.now()-t<3)WARM.shift()();warmId=WARM.length?setTimeout(warmTick,12):0}
/* shared scratch canvases: art is drawn large here, then shrunk and hardened. Kept in ordinary memory because the result is read back */
const SCRA=[null,null];
function scratch(i,w,h){let c=SCRA[i];if(!c||c.width<w||c.height<h){c=SCRA[i]=mk(Math.max(w,c?c.width:0),Math.max(h,c?c.height:0));c.x=c.getContext('2d',{willReadFrequently:true})}const x=c.x;x.save();x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);return x}
/* shrink a scratch drawing (sw by sh) without smoothing and harden its edge. With trim, empty margins are cut and ox, oy say by how much */
function crisp(src,w,h,sw,sh,trim){const x=scratch(1,w,h);x.imageSmoothingEnabled=false;x.drawImage(src,0,0,sw||src.width,sh||src.height,0,0,w,h);const d=x.getImageData(0,0,w,h),a=d.data;x.restore();let x0=0,y0=0,x1=w-1,y1=h-1;
  for(let i=3;i<a.length;i+=4)a[i]=a[i]>110?255:0;
  if(trim){x0=w;y0=h;x1=y1=-1;for(let y=0,i=3;y<h;y++)for(let q=0;q<w;q++,i+=4)if(a[i]){if(q<x0)x0=q;if(q>x1)x1=q;if(y<y0)y0=y;if(y>y1)y1=y}if(x1<0)x0=y0=x1=y1=0}
  const c=mk(x1-x0+1,y1-y0+1);c.getContext('2d').putImageData(d,-x0,-y0);c.ox=x0;c.oy=y0;return c}

/* ---- sound ---- */
let AC=null,BUS=null,MBUS=null,NOISE=null,muted=!!store('mute');
function audio(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return null}
    const c=AC.createDynamicsCompressor();c.threshold.value=-16;c.connect(AC.destination);BUS=AC.createGain();BUS.gain.value=muted?0:.9;BUS.connect(c);const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3200;MBUS=AC.createGain();MBUS.gain.value=.42;MBUS.connect(lp);lp.connect(BUS);
    NOISE=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NOISE.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  if(AC.state!=='running'){const p=AC.resume();p&&p.catch(()=>{})}return AC}
/* phones stop the sound after a call or an app switch, and may only restart it when a finger lifts */
for(const n of['pointerup','touchend','click','keydown'])addEventListener(n,()=>{if(AC&&AC.state!=='running')audio()},true);
function tone(f0,f1,dur,type,vol,at,bus){if(!audio())return;const t=at||AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=type||'square';o.frequency.setValueAtTime(f0,t);if(f1&&f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(bus||BUS);o.start(t);o.stop(t+dur+.02)}
function hiss(dur,freq,vol,at,bus,type,f1){if(!audio())return;const t=at||AC.currentTime,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NOISE;s.loop=true;f.type=type||'bandpass';f.frequency.setValueAtTime(freq,t);if(f1)f.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);g.connect(bus||BUS);s.start(t,Math.random()*.5);s.stop(t+dur+.02)}
const SFX={
 whoosh(){hiss(.12,900,.16,0,0,'bandpass',2600)},
 hit(){hiss(.09,1500,.5,0,0,'lowpass',300);tone(190,70,.11,'triangle',.4)},
 heavy(){hiss(.2,1100,.7,0,0,'lowpass',120);tone(150,38,.26,'triangle',.6)},
 slam(){hiss(.45,500,.8,0,0,'lowpass',60);tone(90,28,.5,'sine',.8)},
 clank(){tone(1250,880,.12,'square',.12);hiss(.08,3200,.25)},
 jump(){tone(220,520,.16,'square',.09)},ow(){tone(420,170,.18,'sawtooth',.12)},
 pick(){tone(660,660,.07,'square',.1);tone(990,990,.12,'square',.1,AC&&AC.currentTime+.07)},
 eat(){[523,659,784,1046].forEach((f,i)=>tone(f,f,.1,'square',.09,audio()&&AC.currentTime+i*.06))},
 warn(){tone(880,880,.05,'square',.06)},sel(){tone(520,780,.08,'square',.1)},
 go(){[392,523,659].forEach((f,i)=>tone(f,f,.13,'square',.11,audio()&&AC.currentTime+i*.1))},
 win(){[523,523,659,784,659,784,1046].forEach((f,i)=>tone(f,f,.17,'square',.11,audio()&&AC.currentTime+i*.12))},
 lose(){[392,349,311,233].forEach((f,i)=>tone(f,f*.97,.3,'triangle',.24,audio()&&AC.currentTime+i*.24))},
 horn(lo){const f=lo||392;[f,f*1.26].forEach(q=>{tone(q,q,.32,'sawtooth',.11);tone(q,q,.32,'square',.05)})},
 fog(){tone(98,92,1.1,'sawtooth',.3);tone(147,138,1.1,'sawtooth',.18);hiss(1,220,.25,0,0,'lowpass')},
 wash(){hiss(1.1,400,.6,0,0,'lowpass',2600)},squawk(){tone(900,480,.12,'sawtooth',.12);tone(760,420,.14,'sawtooth',.12,audio()&&AC.currentTime+.13)},
 crash(){hiss(.5,2400,.8,0,0,'lowpass',120);tone(120,34,.4,'square',.3);tone(1900,700,.2,'square',.08)},
 skid(){hiss(.25,2300,.12)}};
/* music: a little step sequencer. Each part is 16ths, one note name or '.' per step; songs are original. */
const NN={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const hz=n=>{const m=/^([A-G])(#|b)?(\d)$/.exec(n);return m?440*2**((NN[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+12*(+m[3]+1)-69)/12):0};
const Music={id:0,play(song){this.stop();if(!song||!audio())return;const P={};for(const k of['bass','lead','arp'])P[k]=(song[k]||'').trim().split(/\s+/).map(hz);const D=song.drums.replace(/\s/g,''),st=60/song.bpm/4;let i=0,t=AC.currentTime+.08;this.song=song;
  const f=()=>{if(document.hidden){t=AC.currentTime+.1;return}while(t<AC.currentTime+.2){const at=t+(i%2?st*(song.swing||0):0),n=(a)=>a.length?a[i%a.length]:0;let q;if(q=n(P.bass))tone(q,q,st*1.7,'triangle',.5,at,MBUS);if(q=n(P.lead)){tone(q,q,st*2.4,song.wave||'square',.13,at,MBUS)}if(q=n(P.arp))tone(q,q,st*.9,'square',.06,at,MBUS);
      const d=D[i%D.length];if(d==='k'||d==='b')tone(130,40,.14,'sine',.75,at,MBUS);if(d==='s'||d==='b')hiss(.13,1800,.4,at,MBUS);if(d==='h')hiss(.035,7000,.16,at,MBUS,'highpass');if(d==='o')hiss(.12,6500,.14,at,MBUS,'highpass');i++;t+=st}};
  this.id=setInterval(f,50);f()},stop(){clearInterval(this.id);this.song=null}};

/* ---- input: thumb stick and buttons on touch, keys on a computer ---- */
const IN={x:0,y:0,hold:{},hit:{}};{const K={},MAP={KeyJ:'p',KeyZ:'p',KeyK:'k',KeyX:'k',Space:'j',KeyC:'j',KeyL:'j',KeyI:'s',KeyV:'s'};
  const press=b=>{if(!IN.hold[b])IN.hit[b]=.16;IN.hold[b]=true},rel=b=>IN.hold[b]=false;
  const ax=()=>{IN.kx=(K.ArrowRight||K.KeyD?1:0)-(K.ArrowLeft||K.KeyA?1:0);IN.ky=(K.ArrowDown||K.KeyS?1:0)-(K.ArrowUp||K.KeyW?1:0);IN.x=IN.kx;IN.y=IN.ky};
  addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('button,a')&&(e.code==='Space'||e.code==='Enter'))return;if(MAP[e.code]){press(MAP[e.code]);e.preventDefault()}if(/^Arrow|^Key[WASD]$/.test(e.code)){K[e.code]=1;ax();e.preventDefault()}});
  addEventListener('keyup',e=>{if(MAP[e.code])rel(MAP[e.code]);if(K[e.code]){K[e.code]=0;ax()}});addEventListener('blur',()=>{for(const k in K)K[k]=0;IN.x=IN.y=0;IN.hold={}});
  const joy=$('joy');if(joy){let id=null,ox=0,oy=0;const nub=joy.querySelector('b'),base=joy.querySelector('i');
    const set=(dx,dy)=>{const q=base.offsetWidth/122||1,l=Math.hypot(dx,dy)/q,m=Math.min(l,46)*q,a=Math.atan2(dy,dx);nub.style.transform=`translate(${Math.cos(a)*m}px,${Math.sin(a)*m}px)`;if(l<9){IN.x=IN.y=0}else{IN.x=Math.cos(a)*Math.min(1,l/34);IN.y=Math.sin(a)*Math.min(1,l/34)}};
    joy.addEventListener('pointerdown',e=>{if(id!==null)return;id=e.pointerId;try{joy.setPointerCapture(id)}catch(_){}const r=base.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;if(Math.hypot(e.clientX-cx,e.clientY-cy)<r.width*.62){ox=cx;oy=cy}else{ox=e.clientX;oy=e.clientY}set(e.clientX-ox,e.clientY-oy);audio();e.preventDefault()});
    joy.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;let dx=e.clientX-ox,dy=e.clientY-oy;const l=Math.hypot(dx,dy),q=base.offsetWidth/2;if(l>q){ox+=dx*(1-q/l);oy+=dy*(1-q/l)}set(e.clientX-ox,e.clientY-oy)});
    const up=e=>{if(e.pointerId!==id)return;id=null;nub.style.transform='';IN.x=IN.y=0};joy.addEventListener('pointerup',up);joy.addEventListener('pointercancel',up)}
  const keys=$('keys');if(keys){/* one listener for the whole cluster, so a thumb can slide between buttons */const held={};const at=e=>{let b=null,bd=.78;keys.querySelectorAll('button').forEach(q=>{const r=q.getBoundingClientRect(),d=Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)/r.width;if(d<bd){bd=d;b=q}});return b};
    const mv=(e,down)=>{const b=at(e),o=held[e.pointerId];if(b===o)return;if(o){o.classList.remove('on');rel(o.dataset.b)}held[e.pointerId]=b;if(b){b.classList.add('on');press(b.dataset.b)}};
    keys.addEventListener('pointerdown',e=>{try{keys.setPointerCapture(e.pointerId)}catch(_){}mv(e);audio();e.preventDefault()});keys.addEventListener('pointermove',e=>{if(e.pointerId in held)mv(e)});const up=e=>{const o=held[e.pointerId];if(o){o.classList.remove('on');rel(o.dataset.b)}delete held[e.pointerId]};keys.addEventListener('pointerup',up);keys.addEventListener('pointercancel',up)}}
function took(b){if(IN.hit[b]>0){IN.hit[b]=0;return true}return false}
function tickInput(dt){for(const k in IN.hit)IN.hit[k]-=dt}

/* ---- header and page manners ---- */
{const a=document.querySelector('.top a'),b=$('snd');const set=()=>{b.textContent=muted?'♪ Off':'♪ On';b.setAttribute('aria-label','Sound');b.setAttribute('aria-pressed',String(!muted))};set();b.onclick=()=>{muted=!muted;store('mute',muted);if(audio())BUS.gain.value=muted?0:.9;set();b.blur()};
  /* inside the private preview shell, ask it to go home */if(window.name==='a850shell')a.addEventListener('click',e=>{e.preventDefault();parent.postMessage({tk:'home'},'*')})}
['gesturestart','contextmenu','dblclick'].forEach(n=>document.addEventListener(n,e=>e.preventDefault()));
document.addEventListener('touchmove',e=>{if(!e.target.closest('#ov'))e.preventDefault()},{passive:false});
function panel(html){const o=$('ov');o.innerHTML='<div>'+html+'</div>';o.hidden=false;o.scrollTop=0;document.body.classList.add('menu');return o}
function closePanel(){$('ov').hidden=true;document.body.classList.remove('menu','cold')}
document.body.classList.add('cold');/* nothing played yet: the cover picture sits behind the first menu */
/* iPads and phones select text, zoom or show a magnifier on a long press unless the touch itself is refused */
for(const n of['c','pad']){const e=$(n);e&&e.addEventListener('touchstart',v=>v.cancelable&&v.preventDefault(),{passive:false})}
for(const n of['selectstart','dragstart'])document.addEventListener(n,e=>e.preventDefault());
/* a tablet with a trackpad hides the thumb controls until someone touches the glass */
addEventListener('pointerdown',e=>{if(e.pointerType==='touch')document.body.classList.add('touched')},true);
/* switching apps mid-game pauses it */
const PAUSE={on:false};{const p=document.createElement('button');p.id='pz';p.hidden=true;p.innerHTML='<b>Paused</b>Tap to keep going';$('stage').append(p);const go=()=>{if(!PAUSE.on)return;PAUSE.on=false;p.hidden=true;audio()};p.onclick=go;
  PAUSE.set=()=>{if(PAUSE.on||!$('ov').hidden)return;PAUSE.on=true;p.hidden=false;IN.x=IN.y=0;IN.hold={};IN.hit={}};
  addEventListener('keydown',e=>{if(PAUSE.on&&!e.repeat&&(e.code==='Space'||e.code==='Enter')){e.preventDefault();e.stopImmediatePropagation();go()}},true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)PAUSE.set()})}
new ResizeObserver(()=>window.onStage&&window.onStage()).observe($('stage'));

/* ---- particles and floating words ---- */
const PT=[],FL=[];
function burst(x,y,cols,n,v,g){if(RM)n=Math.min(n,4);for(let i=0;i<n;i++){const a=Math.random()*6.283,s=v*(.3+Math.random());PT.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-v*.3,c:cols[i%cols.length],l:.35+Math.random()*.4,s:1+(Math.random()*3|0),g:g==null?300:g})}}
function stepParts(dt){for(let i=PT.length;i--;){const p=PT[i];p.l-=dt;if(p.l<=0){PT.splice(i,1);continue}p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}for(let i=FL.length;i--;){const f=FL[i];f.t-=dt;f.y-=dt*(f.v==null?26:f.v);if(f.t<=0)FL.splice(i,1)}}
function drawParts(g,cx){for(const p of PT){g.fillStyle=p.c;g.fillRect(p.x-cx|0,p.y|0,p.s,p.s)}}
function float(x,y,s,c,z,t){FL.push({x,y,s,c:c||'#ffd23f',z:z||16,t:t||.8})}
const TXT=new Map();function dropText(){for(const e of TXT.values())if(e.c)e.c.width=0;TXT.clear()}
if(document.fonts&&document.fonts.addEventListener)document.fonts.addEventListener('loadingdone',dropText);
/* outlined words. A word seen twice is kept as a picture, because outlining text is slow */
function rawWord(x,s,px,py,size,col,al,w){x.font=`400 ${size}px Bungee,Rubik,sans-serif`;x.textAlign=al;x.textBaseline='middle';x.lineJoin='round';x.lineWidth=w;x.strokeStyle='#16121e';x.strokeText(s,px,py);x.fillStyle=col;x.fillText(s,px,py)}
function word(x,s,px,py,size,col,al,w){s=String(s);col=col||'#fff';al=al||'center';w=w||Math.max(3,size*.2);if(x!==SCR.x)return rawWord(x,s,px,py,size,col,al,w);const k=s+'|'+size+'|'+col+'|'+w;let e=TXT.get(k);
  if(!e){if(TXT.size>140){const[q,o]=TXT.entries().next().value;if(o.c)o.c.width=0;TXT.delete(q)}TXT.set(k,{});return rawWord(x,s,px,py,size,col,al,w)}
  if(!e.c){x.font=`400 ${size}px Bungee,Rubik,sans-serif`;const m=x.measureText(s).width,d=SCR.d,p=Math.ceil(w)+2;e.m=m;e.p=p;e.h=Math.ceil(size*1.5)+p*2;e.w=Math.ceil(m)+p*2;e.c=mk(Math.ceil(e.w*d),Math.ceil(e.h*d));const g=e.c.getContext('2d');g.scale(d,d);rawWord(g,s,p,e.h/2,size,col,'left',w)}else{TXT.delete(k);TXT.set(k,e)}
  x.textAlign=al;x.textBaseline='middle';/* callers write plain text right after */
  const d=SCR.d,X=px-e.p-(al==='center'?e.m/2:al==='right'?e.m:0);x.drawImage(e.c,Math.round(X*d)/d,Math.round((py-e.h/2)*d)/d,e.c.width/d,e.c.height/d)}
/* 1,234 without the slow built-in formatter */
const commas=n=>{const s=String(Math.round(n));return s.length<4?s:s.replace(/\B(?=(\d{3})+$)/g,',')};
function drawFloats(x,cx){for(const f of FL){x.globalAlpha=Math.min(1,f.t*4);word(x,f.s,clamp((f.x-cx)*SCR.s,Math.min(SCR.W/2,f.s.length*f.z*.36),SCR.W-Math.min(SCR.W/2,f.s.length*f.z*.36)),f.y*SCR.s,f.z,f.c)}x.globalAlpha=1}
