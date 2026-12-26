/* Shared kit for the neighbor games: page chrome, sound, music, particles, best score. No network code. */
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rand=(a,b)=>a+Math.random()*(b-a),pick=a=>a[(Math.random()*a.length)|0],TAU=Math.PI*2;
function rng(a){a>>>=0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const Store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const buzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
/* older iPhones have no roundRect */
if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(a,b,w,h,r){r=Math.max(0,Math.min(Array.isArray(r)?r[0]:r||0,Math.abs(w)/2,Math.abs(h)/2));this.moveTo(a+r,b);this.arcTo(a+w,b,a+w,b+h,r);this.arcTo(a+w,b+h,a,b+h,r);this.arcTo(a,b+h,a,b,r);this.arcTo(a,b,a+w,b,r);this.closePath()};
let bestMem=0;
function best(v){bestMem=Math.max(bestMem,+Store.get('850.'+SLUG+'.best')||0);if(v>bestMem){bestMem=v;Store.set('850.'+SLUG+'.best',String(v))}return bestMem}

/* ---------- sound ---------- */
const Snd={ac:null,vol:1,muted:Store.get('850.mute')==='1',
  on(){if(!this.ac){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const a=this.ac=new AC(),m=this.out=a.createGain(),c=a.createDynamicsCompressor();m.gain.value=this.muted?0:this.vol;m.connect(c);c.connect(a.destination);
      this.mus=a.createGain();this.mus.gain.value=.5;this.mus.connect(m);
      const n=this.nb=a.createBuffer(1,a.sampleRate,a.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
    if(this.ac.state!=='running'&&this.ac.state!=='closed')this.ac.resume().catch(()=>{})},
  mute(m){this.muted=m;Store.set('850.mute',m?'1':'0');this.volume(this.vol);Mus.volume(Mus.vol)},
  volume(v){this.vol=v;if(this.out)this.out.gain.value=this.muted?0:v},
  tone(f,d,o){if(!this.ac)return;o=o||{};const a=this.ac,t=o.at||a.currentTime,s=a.createOscillator(),g=a.createGain();s.type=o.type||'triangle';s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+d);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(o.vol||.12,t+(o.a||.008));g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(g);g.connect(o.bus||this.out);s.start(t);s.stop(t+d+.03)},
  noise(d,o){if(!this.ac)return;o=o||{};const a=this.ac,t=o.at||a.currentTime,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=this.nb;s.loop=true;f.type=o.type||'bandpass';f.Q.value=o.q||.8;f.frequency.setValueAtTime(o.f||900,t);if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,t+d);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(o.vol||.15,t+(o.a||.01));g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(o.bus||this.out);s.start(t,Math.random()*.8);s.stop(t+d+.03)},
  chime(up){(up||[523,659,784,1047]).forEach((f,i)=>this.tone(f,.28,{type:'sine',vol:.1,at:this.ac&&this.ac.currentTime+i*.08}))},
  splash(v){this.noise(.28,{f:1500,to:420,vol:.16*(v||1),q:.6})},
  thud(){this.tone(150,.16,{type:'sine',to:55,vol:.4});this.noise(.05,{f:1800,vol:.18})},
  cheer(v){this.noise(1.5,{f:1000,to:1500,q:.7,a:.18,vol:.2*(v||1)});this.noise(1.1,{f:2400,q:1.4,a:.25,vol:.07*(v||1)});for(let i=0;i<4;i++)this.tone(rand(500,750),.4,{type:'sine',to:rand(850,1200),vol:.018,at:this.ac&&this.ac.currentTime+rand(0,.4)})},
  groan(){this.noise(.9,{f:620,to:300,q:1.1,a:.08,vol:.2});this.tone(260,.5,{type:'sine',to:150,vol:.05})},
  sad(){[392,349,294].forEach((f,i)=>this.tone(f,.3,{vol:.1,at:this.ac&&this.ac.currentTime+i*.15}))}};
/* small step sequencer. song={bpm,swing,bars:[{ch:[midi...],bass:'x..x....',lead:[..16 or null]}],voice,drums:{k,s,h}} */
/* TRACK in config.js names an mp3 to play instead of the built-in tune; set it to '' for the tune */
const FIXVOL=(()=>{const a=new Audio();a.volume=.5;return a.volume!==.5})();
const Mus={id:0,vol:1,
  /* the player's own music volume, 0 to 1 */
  volume(v){this.vol=v;if(this.a){this.a.muted=Snd.muted;this.a.volume=.42*v}if(this.g)this.g.gain.value=Snd.muted?0:.42*v;if(Snd.mus)Snd.mus.gain.value=.5*v},
  play(song){this.stop();if(!Snd.ac)return;if(window.TRACK){const a=this.a=this.a||new Audio(TRACK);a.loop=true;a.volume=.42*this.vol;a.muted=Snd.muted;
      /* iPhones ignore volume on a song, which would drown the game sounds, so turn it down through the mixer instead */
      if(!this.via&&FIXVOL&&location.origin!=='null'){try{const n=Snd.ac.createMediaElementSource(a),g=Snd.ac.createGain();g.gain.value=Snd.muted?0:.42*this.vol;n.connect(g);g.connect(Snd.ac.destination);this.g=g;this.via=1}catch(e){this.via=1}}a.currentTime=0;a.playbackRate=1;a.play().catch(()=>{});return}let st=0,t=Snd.ac.currentTime+.1;const F=n=>440*2**((n-69)/12),bus=Snd.mus;this.rate=1;
    const tick=()=>{if(Snd.ac.state!=='running'){t=Snd.ac.currentTime+.1;return}while(t<Snd.ac.currentTime+.25){const s16=60/(song.bpm*this.rate)/4,i=st%16,b=song.bars[(st>>4)%song.bars.length],at=t+(i%2?s16*(song.swing||0):0);
        const hit=(p)=>p&&p[i%p.length]!=='.';
        if(hit(song.k)){Snd.tone(120,.13,{type:'sine',to:45,vol:.3,at,bus})}if(hit(song.s))Snd.noise(.1,{f:1900,vol:.1,at,bus});if(hit(song.h))Snd.noise(.035,{f:7500,type:'highpass',vol:.045,at,bus});
        const bs=song.bass[i%song.bass.length];if(bs!=='.')Snd.tone(F(b.ch[0]-12+(bs==='o'?12:bs==='5'?7:0)),s16*2.4,{type:'triangle',vol:.24,at,bus});
        if(hit(song.chop))b.ch.forEach(n=>Snd.tone(F(n+12),s16*(song.len||1.3),{type:song.pad||'triangle',vol:.045,at,bus}));
        const n=b.lead&&b.lead[i];if(n){Snd.tone(F(n),s16*(song.ll||3),{type:song.lv||'sine',vol:.1,at,bus});if(song.pan)Snd.tone(F(n)*2.01,s16*2,{type:'sine',vol:.035,at,bus})}
        t+=s16;st++}};
    tick();this.id=setInterval(tick,90)},speed(r){this.rate=r;if(this.a)this.a.playbackRate=r},stop(){clearInterval(this.id);this.id=0;if(this.a)this.a.pause()}};
/* a call or a switch to another app pauses the game until the player is ready */
let paused=false;
function pause(){if(paused||!$('ov').hidden)return;paused=true;Mus.was=!!(Mus.a&&!Mus.a.paused);if(Mus.a)Mus.a.pause();if(Snd.ac)Snd.ac.suspend();let e=$('pz');if(!e){e=document.createElement('div');e.id='pz';e.className='overlay';e.innerHTML='<div><h2>Paused</h2><button class="btn">Keep going</button></div>';e.querySelector('button').onclick=()=>{paused=false;e.hidden=true;Snd.on();if(Mus.was)Mus.a.play().catch(()=>{})};$('ov').after(e)}e.hidden=false}
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();if(Snd.ac)Snd.ac.suspend()}else if(!paused&&Snd.ac)Snd.ac.resume().catch(()=>{})});

/* ---------- canvas helpers ---------- */
/* A tablet has up to six times the pixels of a phone, so sharpness comes from a pixel budget.
   QK shrinks if the device can't keep up. UI scales words and controls up on tablets. */
let QK=1,UI=1;
const sharp=(w,h,top,budget)=>Math.max(.75,Math.min(top,window.devicePixelRatio||1,Math.sqrt(budget/(w*h)))*QK);
function fit(c){const r=c.getBoundingClientRect(),W=r.width||1,H=r.height||1,d=sharp(W,H,2,3.2e6);if(c.id==='c')UI=clamp(Math.min(W,H)/520,1,1.5);c.width=Math.max(1,Math.round(W*d));c.height=Math.max(1,Math.round(H*d));const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);return{x,W,H,d}}
const layer=(w,h,d,draw)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w*d));c.height=Math.max(1,Math.ceil(h*d));const x=c.getContext('2d');x.scale(d,d);draw(x,w,h);return c};
function grad(x,x0,y0,x1,y1,...cs){const g=x.createLinearGradient(x0,y0,x1,y1);cs.forEach((c,i)=>g.addColorStop(i/(cs.length-1),c));return g}
/* scenery that never moves gets its own canvas behind the game, so it isn't redrawn every frame */
function backdrop(c){const b=document.createElement('canvas');b.setAttribute('aria-hidden','true');c.before(b);return im=>{b.width=im.width;b.height=im.height;b.getContext('2d').drawImage(im,0,0)}}
function rr(x,a,b,w,h,r){x.beginPath();x.roundRect(a,b,w,h,r)}
const P=[],FL=[];
function burst(px,py,cols,n,spd,g){if(RM)n=Math.min(n,5);for(let i=0;i<n;i++){const a=Math.random()*TAU,v=spd*(.3+Math.random());P.push({x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v-spd*.4,l:1,c:cols[i%cols.length],s:3+Math.random()*5,r:a,g:g==null?600:g})}}
function word(px,py,s,c,size){size=(size||26)*UI;/* new words push older ones out of the way */for(const f of FL)if(Math.abs(f.y-py)<size&&Math.abs(f.x-px)<120)f.y=py-size*1.05;FL.push({x:px,y:py,s,c:c||'#fff',t:1.1,z:size})}
function fx(x,dt,W){for(let i=P.length-1;i>=0;i--){const p=P[i];p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt*1.5;p.r+=dt*7;if(p.l<=0){P.splice(i,1);continue}x.save();x.globalAlpha=Math.min(1,p.l*2);x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/2,p.s,p.s*.7);x.restore()}
  for(let i=FL.length-1;i>=0;i--){const f=FL[i];f.t-=dt;f.y-=dt*38;if(f.t<=0){FL.splice(i,1);continue}let k=f.t>1?1+(f.t-1)*3:1;x.save();x.globalAlpha=Math.min(1,f.t*2.5);x.font=`${f.z}px Disp,"Arial Black",sans-serif`;const mw=x.measureText(f.s).width;if(W&&mw>W-24)k*=(W-24)/mw;const w=mw*k/2+8;x.translate(W?clamp(f.x,w,Math.max(w,W-w)):f.x,f.y);x.scale(k,k);x.textAlign='center';x.lineJoin='round';x.lineWidth=f.z*.24;x.strokeStyle='rgba(8,24,34,.85)';x.strokeText(f.s,0,0);x.fillStyle=f.c;x.fillText(f.s,0,0);x.restore()}}
let shakeV=0;const shake=v=>{if(!RM)shakeV=Math.max(shakeV,v)};
function doShake(x,dt){if(shakeV>.2)x.translate(rand(-shakeV,shakeV)/2,rand(-shakeV,shakeV)/2);shakeV=Math.max(0,shakeV-dt*40)}
function confetti(){if(RM)return;const cv=document.createElement('canvas');cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9';document.body.appendChild(cv);const g=fit(cv),x=g.x,q=[...Array(120)].map(()=>({x:g.W/2+rand(-80,80),y:g.H*.35,vx:rand(-420,420),vy:rand(-800,-150),r:rand(0,6),c:pick(['#e8472b','#ffc23a','#28b5a8','#fff','#ff8fa8']),w:rand(6,12)}));let t=0,l=performance.now();(function f(n){const dt=Math.min(.05,(n-l)/1000);l=n;t+=dt;x.clearRect(0,0,g.W,g.H);q.forEach(p=>{p.vy+=850*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=dt*9;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.w/2,-p.w/4,p.w,p.w/2);x.restore()});if(t<2.2)requestAnimationFrame(f);else cv.remove()})(l)}

/* ---------- page chrome ---------- */
const NAME=()=>SHOP;
const NF=new Intl.NumberFormat(),num=n=>NF.format(n),SV={};
function stat(id,v){if(SV[id]===v)return false;SV[id]=v;$(id).textContent=v;return true}
function bump(id){const e=$(id);e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump')}
const hide=()=>{$('ov').hidden=true};
function gameOver(title,text,score){Mus.stop();const old=best(0),b=best(score),rec=score>old&&score>0;$('ovT').textContent=title;$('ovP').textContent=text+(rec?' That is a new best!':' Best so far: '+b.toLocaleString()+'.');let g=$('ovS');if(!g){g=document.createElement('div');g.id='ovS';g.className='big';$('ovP').before(g)}g.textContent=score.toLocaleString();$('go').textContent='Play again';Goals.end();$('ov').hidden=false;if(rec){confetti();Snd.chime()}else Snd.sad();
  /* a thumb still tapping the game must not restart it by accident */
  $('go').disabled=true;setTimeout(()=>{$('go').disabled=false},600)}
{const b=document.createElement('button');b.className='snd';b.id='snd';const set=()=>{b.textContent=Snd.muted?'♪ Off':'♪ On';b.setAttribute('aria-label',Snd.muted?'Turn sound on':'Turn sound off')};b.onclick=()=>{Snd.mute(!Snd.muted);set()};set();document.querySelector('.top').appendChild(b);
 /* no loupe, text selection or page drag while a finger is on the game */
 for(const e of['touchstart','touchmove'])$('c').addEventListener(e,v=>v.cancelable&&v.preventDefault(),{passive:false});
 for(const e of['contextmenu','gesturestart','dblclick','selectstart'])document.addEventListener(e,v=>v.preventDefault());
 /* iPhones only allow sound to start as a finger lifts */
 for(const e of['pointerdown','pointerup','touchend','click'])addEventListener(e,()=>{if(!paused)Snd.on()},true);addEventListener('keydown',()=>Snd.on(),true)}
/* fixed cap on frame time; T.tick lets tests step the clock */
function run(frame,refit){let l=0,n=0,sum=0,was=0,done=false;
 /* too slow: soften the picture a step. If a step doesn't help, the picture isn't the problem, so put it back */
 const watch=ms=>{if(done||ms>200||!refit)return;sum+=ms;if(++n<90)return;const a=sum/n;n=sum=0;if(was&&a>was*.9){QK/=.72;done=true;refit()}else if(a>24&&QK>.55){was=a;QK*=.72;refit()}else was=0};
 const T=window.T=window.T||{};T.frame=frame;T.watch=watch;
 /* resizing empties the picture, so it is always repainted before the screen shows it: a turned tablet keeps its picture, also while paused */
 new ResizeObserver(()=>{if(l&&!T.hold)frame(0)}).observe($('c'));
 requestAnimationFrame(function f(t){const ms=t-l,dt=Math.min(.05,ms/1000||0);l=t;if(!T.hold&&!paused){if($('ov').hidden&&!document.hidden)watch(ms);frame(dt)}requestAnimationFrame(f)})}

/* ---------- customers ---------- */
function face(x,w,mood,t){/* 100 x 100 box, feet at the bottom edge */x.save();x.lineCap=x.lineJoin='round';const blink=(t%3.4)<.12;
  if(w.bird){x.fillStyle='#8c7a68';x.beginPath();x.ellipse(50,96,34,26,0,0,TAU);x.fill();x.fillStyle='#f4ecd8';rr(x,39,34,22,52,11);x.fill();x.fillStyle='#f9efc8';x.beginPath();x.arc(48,32,18,0,TAU);x.fill();x.fillStyle='#ef9430';x.beginPath();x.moveTo(56,30);x.lineTo(98,46);x.quadraticCurveTo(86,70,62,50);x.closePath();x.fill();x.strokeStyle='#b8641a';x.lineWidth=2;x.beginPath();x.moveTo(58,39);x.lineTo(96,mood<0?50:46);x.stroke();x.fillStyle='#fff';x.beginPath();x.arc(52,27,6.5,0,TAU);x.fill();x.fillStyle='#221611';x.beginPath();x.arc(54,27,blink?1:3.4,0,TAU);x.fill();if(mood<0){x.strokeStyle='#221611';x.lineWidth=3;x.beginPath();x.moveTo(44,17);x.lineTo(59,22);x.stroke()}x.restore();return}
  x.fillStyle=w.top;x.beginPath();x.moveTo(10,102);x.quadraticCurveTo(12,74,38,72);x.lineTo(62,72);x.quadraticCurveTo(88,74,90,102);x.fill();x.fillStyle='rgba(0,0,0,.13)';x.beginPath();x.moveTo(62,72);x.quadraticCurveTo(88,74,90,102);x.lineTo(70,102);x.fill();
  if(w.long){x.fillStyle=w.hair;rr(x,20,22,60,62,26);x.fill()}if(w.bun){x.fillStyle=w.hair;x.beginPath();x.arc(50,9,11,0,TAU);x.fill()}
  x.fillStyle=w.sk;rr(x,41,60,18,20,8);x.fill();x.fillStyle='rgba(90,30,10,.2)';rr(x,41,66,18,7,3);x.fill();x.fillStyle=w.sk;x.beginPath();x.ellipse(50,44,24,27,0,0,TAU);x.fill();x.beginPath();x.arc(26,46,5,0,TAU);x.arc(74,46,5,0,TAU);x.fill();
  x.fillStyle=w.hair;if(w.beard){x.beginPath();x.moveTo(26,46);x.quadraticCurveTo(26,76,50,77);x.quadraticCurveTo(74,76,74,46);x.quadraticCurveTo(68,58,60,56);x.quadraticCurveTo(50,52,40,56);x.quadraticCurveTo(32,58,26,46);x.fill()}
  if(!w.hat){x.beginPath();x.moveTo(25,42);x.quadraticCurveTo(22,13,50,13);x.quadraticCurveTo(78,13,75,42);x.quadraticCurveTo(68,27,50,28);x.quadraticCurveTo(32,27,25,42);x.fill()}else if(w.hat==='sun'){x.fillStyle='#f0dca4';x.beginPath();x.ellipse(50,27,41,9,0,0,TAU);x.fill();rr(x,29,5,42,22,11);x.fill();x.fillStyle='#28b5a8';x.fillRect(29,19,42,6)}else{x.fillStyle=w.hat==='capt'?'#fff':w.hc;x.beginPath();x.moveTo(24,30);x.quadraticCurveTo(24,6,50,6);x.quadraticCurveTo(76,6,76,30);x.fill();x.fillStyle=w.hat==='capt'?'#1b2c44':'rgba(0,0,0,.25)';rr(x,23,25,54,7,3);x.fill();x.beginPath();x.ellipse(52,33,25,5,0,0,Math.PI);x.fill();if(w.hat==='capt'){x.fillStyle='#ffc23a';x.beginPath();x.arc(50,18,4.5,0,TAU);x.fill()}}
  x.fillStyle='#2a1710';for(const s of[-1,1]){x.beginPath();x.ellipse(50+s*9.5,43,3,blink?.7:3.9,0,0,TAU);x.fill()}x.strokeStyle='#2a1710';x.lineWidth=2.6;for(const s of[-1,1]){x.beginPath();x.moveTo(50+s*14,mood<0?33:35);x.lineTo(50+s*6,mood<0?37.5:34);x.stroke()}
  if(w.glass===1){x.strokeStyle='#4a2f22';x.lineWidth=2.2;for(const s of[-1,1]){x.beginPath();x.arc(50+s*9.5,43,7.5,0,TAU);x.stroke()}}if(w.glass===2){x.fillStyle='#1c1512';rr(x,31,38,17,11,4);x.fill();rr(x,52,38,17,11,4);x.fill();x.fillRect(46,40,8,3)}
  x.strokeStyle='#7a2f22';x.lineWidth=2.8;x.beginPath();if(mood>0){x.fillStyle='#7a2f22';x.moveTo(41,57);x.quadraticCurveTo(50,69,59,57);x.closePath();x.fill()}else if(mood<0){x.moveTo(43,62);x.quadraticCurveTo(50,56,57,62);x.stroke()}else{x.moveTo(43,58);x.quadraticCurveTo(50,62.5,57,58);x.stroke()}
  x.fillStyle='rgba(230,90,70,.22)';x.beginPath();x.arc(34,53,5,0,TAU);x.arc(66,53,5,0,TAU);x.fill();x.restore()}
