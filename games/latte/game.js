{
const c=$('c');let G=fit(c),bg=null;const setBg=backdrop(c);
/* ---------- the foam ----------
   Each pour is a polygon in cup units (the rim is radius 1). Adding milk pushes every outline away
   from the spout by the exact amount the new milk needs, so shapes stay crisp and layers hug each other. */
const RIM=.965;
class Foam{constructor(){this.b=[];this.v=0}
  inside(x,y){for(let k=this.b.length-1;k>=0;k--){const p=this.b[k];let q=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])q=!q}if(q)return k}return -1}
  pour(x,y,a){if(this.inside(x,y)<0){this.push(x,y,.0036);const p=[];for(let i=0;i<28;i++){const t=i/28*TAU;p.push([x+Math.cos(t)*.06,y+Math.sin(t)*.06])}this.b.push(p)}this.push(x,y,a);this.tidy()}
  push(x,y,a){this.v++;for(const p of this.b)for(const q of p){const dx=q[0]-x,dy=q[1]-y,d=dx*dx+dy*dy+1e-6,f=Math.sqrt(1+a/d);q[0]=x+dx*f;q[1]=y+dy*f;const r=Math.hypot(q[0],q[1]);if(r>RIM){q[0]*=RIM/r;q[1]*=RIM/r}}}
  pull(x,y,dx,dy){this.v++;const L=Math.hypot(dx,dy),n=Math.max(1,Math.ceil(L/.03));for(let s=0;s<n;s++){const cx=x+dx*(s+.5)/n,cy=y+dy*(s+.5)/n;for(const p of this.b)for(const q of p){const a=q[0]-cx,b=q[1]-cy,w=Math.exp(-(a*a+b*b)/.016)*.74;q[0]+=dx/n*w;q[1]+=dy/n*w;const r=Math.hypot(q[0],q[1]);if(r>RIM){q[0]*=RIM/r;q[1]*=RIM/r}}this.tidy()}}
  tidy(){for(let k=0;k<this.b.length;k++){const p=this.b[k],o=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d<.006&&p.length>24&&o.length&&i%2)continue;o.push(a);if(d>.045&&p.length<700)o.push([(a[0]+b[0])/2,(a[1]+b[1])/2])}this.b[k]=o}}
  path(x,p){const n=p.length;x.beginPath();x.moveTo((p[0][0]+p[n-1][0])/2,(p[0][1]+p[n-1][1])/2);for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];x.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}x.closePath()}
  draw(x,col){for(const p of this.b){this.path(x,p);x.lineJoin='round';x.lineWidth=.036;x.strokeStyle=col.edge;x.stroke();x.fillStyle=col.milk;x.fill()}
    /* light catches the raised edge */
    for(const p of this.b){this.path(x,p);x.save();x.clip();x.lineWidth=.05;x.strokeStyle='rgba(170,110,60,.16)';x.translate(.012,.016);this.path(x,p);x.stroke();x.restore()}}
  /* coarse, slightly blurred coverage map used for matching */
  map(){const n=40,cv=document.createElement('canvas');cv.width=cv.height=n*3;const x=cv.getContext('2d',{willReadFrequently:true});x.translate(n*1.5,n*1.5);x.scale(n*1.5,n*1.5);x.fillStyle='#fff';x.strokeStyle='#000';x.lineWidth=.03;for(const p of this.b){this.path(x,p);x.stroke();x.fill()}const d=x.getImageData(0,0,n*3,n*3).data,o=new Float32Array(n*n);for(let j=0;j<n*3;j++)for(let i=0;i<n*3;i++)o[(j/3|0)*n+(i/3|0)]+=d[(j*n*3+i)*4]/2295;
    const q=new Float32Array(n*n);for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){let s=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)s+=o[(j+a)*n+i+b]*(a&&b?1:a||b?2:4);q[j*n+i]=s/16}return q}}
const RATE=.3;
/* p: hold until radius r. l: hold and swish sideways. c: pull through */
const REC={
 heart:{n:'Heart',s:[['p',0,-.06,.5],['c',0,-.86,0,.8]]},
 tulip:{n:'Tulip',s:[['p',0,-.22,.36],['p',0,.3,.3],['p',0,.64,.24],['c',0,.95,0,-.8]]},
 twins:{n:'Two hearts',s:[['p',-.42,-.1,.34],['p',.42,-.1,.34],['c',-.42,-.72,-.4,.6],['c',.42,-.72,.4,.6]]},
 dollar:{n:'Sand dollar',s:[['p',0,0,.66],...[0,1,2,3,4].map(i=>{const a=-Math.PI/2+i*TAU/5;return['c',Math.cos(a)*.95,Math.sin(a)*.95,Math.cos(a)*.18,Math.sin(a)*.18]})]},
 fern:{n:'Fern',s:[['l',0,-.05,.3,.27],['l',0,.22,.32,.27],['l',0,.46,.3,.25],['l',0,.68,.22,.2],['c',0,.95,0,-.86]]},
 star:{n:'Starfish',s:[['p',0,0,.42],...[0,1,2,3,4].map(i=>{const a=-Math.PI/2+i*TAU/5;return['c',Math.cos(a)*.12,Math.sin(a)*.12,Math.cos(a)*.9,Math.sin(a)*.9]})]},
 jelly:{n:'Jellyfish',s:[['p',0,-.27,.47],['c',-.24,-.05,-.36,.8],['c',0,0,0,.92],['c',.24,-.05,.36,.8]]},
 shell:{n:'Scallop',s:[['p',0,-.04,.56],...[-148,-112,-68,-32].map(d=>{const a=d*Math.PI/180;return['c',Math.cos(a)*.95,Math.sin(a)*.95,Math.cos(a)*.26,Math.sin(a)*.26+.05]}),['c',0,.25,0,.86]]},
 butterfly:{n:'Butterfly',s:[['p',-.42,-.24,.34],['p',.42,-.24,.34],['p',-.34,.4,.25],['p',.34,.4,.25],['c',-.98,.12,-.2,.08],['c',.98,.12,.2,.08]]},
 moon:{n:'Onion ring',s:[['p',0,0,.3],['p',0,-.02,.2],['p',0,0,.12]]},
 fish:{n:'Mullet',s:[['p',.16,0,.42],['c',.3,0,.93,0],['p',-.48,0,.25],['c',-.95,0,-.42,0]]}};
delete REC.moon;
function perform(f,s,wob){const n=wob||(()=>0);if(s[0]==='c'){const N=16;let px=s[1]+n(),py=s[2]+n(),ex=s[3]+n(),ey=s[4]+n(),lx=px,ly=py;for(let i=1;i<=N;i++){const x=lerp(px,ex,i/N),y=lerp(py,ey,i/N);f.pull(lx,ly,x-lx,y-ly);lx=x;ly=y}}else{const l=s[0]==='l',r=l?s[4]:s[3],ox=n(),oy=n(),N=18;const tot=r*r*(1+n()*2);for(let i=0;i<N;i++){const x=l?s[1]+Math.sin(i/N*TAU)*s[3]:s[1];f.pour(x+ox,s[2]+oy,tot/N)}}}
for(const k in REC){const q=REC[k];q.f=new Foam();q.s.forEach(s=>perform(q.f,s));q.m=q.f.map();/* what you score for only pouring, without shaping it */const f=new Foam();q.s.filter(s=>s[0]!=='c').forEach(s=>perform(f,s));q.lazy=Math.min(.8,raw(f,q))}
function raw(f,q){const a=f.map(),b=q.m;let lo=0,hi=0;for(let i=0;i<a.length;i++){lo+=Math.min(a[i],b[i]);hi+=Math.max(a[i],b[i])}return hi?lo/hi:0}
function match(f,q){const v=raw(f,q);return Math.round(clamp(v<q.lazy?(v-.3)/(q.lazy-.3)*60:60+(v-q.lazy)/(.93-q.lazy)*40,0,100))}

/* ---------- drinks, cups and people ---------- */
const DR=[{n:'latte',base:['#c98a4e','#a7652f','#7c431c'],edge:'rgba(120,64,28,.75)',milk:'#fff3df'},{n:'matcha',base:['#a9c25c','#86a441','#5e7d2a'],edge:'rgba(74,104,30,.7)',milk:'#fbfbe4'},{n:'mocha',base:['#8a5638','#66391f','#3f1f10'],edge:'rgba(50,22,10,.8)',milk:'#ffeeda'},{n:'chai',base:['#dda45c','#c28341','#96592a'],edge:'rgba(140,80,34,.7)',milk:'#fff6e6'}];
const CUP=[['#2b8c8a','#1f6b6a'],['#f4ecdc','#d8cbb2'],['#e0583a','#b03f26'],['#efb93e','#c9932a'],['#5a7fb0','#40618c']];
const WHO=[{n:'Captain Ray',sk:'#d99a6c',hair:'#d8d4cc',hat:'capt',beard:1,top:'#24456e'},{n:'Miss Pearl',sk:'#8a5a3c',hair:'#cfcac4',hat:0,bun:1,top:'#c8508a',glass:1},{n:'Kai',sk:'#c98a5a',hair:'#e8c258',long:1,top:'#28b5a8'},{n:'Dockside Dave',sk:'#eaa888',hair:'#7a4a2a',hat:'cap',hc:'#e8472b',beard:1,top:'#6b8f3c'},{n:'Jen',sk:'#f2bf9c',hair:'#a5452a',long:1,top:'#8e6bc0',bun:1},{n:'Big Lou',sk:'#7a4a30',hair:'#1f1512',top:'#ffc23a',glass:1},{n:'A tourist',sk:'#ff9f86',hair:'#c98a3a',hat:'sun',top:'#ff8fa8',glass:2},{n:'Pelican',bird:1}];
/* ---------- layout and the table ---------- */
function geo(){const {W,H}=G,wide=W>H*1.5;if(wide){const R=Math.min(H*.37,W*.27);const ox=Math.max(14,W*.03);return{wide,R,cx:W*.66,cy:H*.54,ox,oy:H*.1,ow:Math.min(W*.66-R*1.36-ox-12,350)}}const ow=Math.min(W-24,440),R=Math.min(W*.385,(H-190)*.4);return{wide,R,cx:W/2,cy:172+(H-172)*.49,ox:(W-ow)/2,oy:12,ow}}
function table(){const {W,H,d}=G,g=geo();return layer(W,H,Math.min(d,2),x=>{const R=rng(8);x.fillStyle='#b8794a';x.fillRect(0,0,W,H);const pw=74;for(let i=0;i*pw<W;i++){const v=R();x.fillStyle=`rgb(${176+v*26|0},${112+v*22|0},${66+v*18|0})`;x.fillRect(i*pw,0,pw-2,H);for(let k=0;k<16;k++){x.strokeStyle=`rgba(96,48,20,${.06+R()*.12})`;x.lineWidth=.8+R()*1.4;const a=i*pw+R()*pw,b=R()*H;x.beginPath();x.moveTo(a,b);x.bezierCurveTo(a+R()*8-4,b+60,a+R()*8-4,b+120,a+R()*6-3,b+150+R()*180);x.save();x.beginPath();x.rect(i*pw,0,pw-2,H);x.restore();x.stroke()}x.fillStyle='rgba(70,32,12,.55)';x.fillRect(i*pw+pw-2,0,2,H)}
  /* morning light through the window */
  x.save();x.globalAlpha=.16;x.fillStyle='#ffe9b8';x.translate(W*.1,0);x.transform(1,0,-.5,1,0,0);for(let i=0;i<4;i++)x.fillRect(i*W*.3+H*.2,0,W*.2,H);x.restore();
  const {cx,cy,R:r}=g,sh=(a,b,q)=>{x.fillStyle='rgba(50,20,6,.28)';x.beginPath();x.arc(a+7,b+11,q,0,TAU);x.fill()};
  /* napkin with the shop name, a cookie, beans, a shell */
  const nx=g.wide?cx+r*1.55:cx-r*.98,ny=cy+r*1.24;x.save();x.translate(nx,ny);x.rotate(-.2);x.fillStyle='rgba(50,20,6,.25)';x.fillRect(-44,-40,96,92);x.fillStyle='#fffaf0';x.fillRect(-50,-46,96,92);x.strokeStyle='#2b8c8a';x.lineWidth=2;x.strokeRect(-45,-41,86,82);x.fillStyle='#2b8c8a';x.textAlign='center';let z=26;do x.font=`${z--}px Disp`;while(x.measureText(NAME()).width>76);x.fillText(NAME(),-2,2);x.font='600 11px Rubik';x.fillText('St. Andrews',-2,20);x.restore();
  const kx=cx+r*1.02,ky=cy+r*1.3;if(!g.wide||1){const q=r*.27;sh(kx,ky,q);x.fillStyle='#d99a52';x.beginPath();for(let i=0;i<=60;i++){const a=i/60*TAU,z=q*(1+.03*Math.sin(a*4));x.lineTo(kx+Math.cos(a)*z,ky+Math.sin(a)*z)}x.fill();x.fillStyle='rgba(255,225,160,.35)';x.beginPath();x.arc(kx-q*.2,ky-q*.25,q*.62,0,TAU);x.fill();for(let i=0;i<9;i++){const a=i*2.4,b=Math.sqrt((i+.4)/9)*q*.8;x.fillStyle='#4a2412';x.beginPath();x.ellipse(kx+Math.cos(a)*b,ky+Math.sin(a)*b,4+R()*3,3+R()*2,a,0,TAU);x.fill()}}
  for(let i=0;i<12;i++){const a=(g.wide?cx+r*1.35:W*.86)+R()*50-10,b=cy-r*1.22+R()*34;x.save();x.translate(a,b);x.rotate(R()*6);x.fillStyle='rgba(50,20,6,.3)';x.beginPath();x.ellipse(2,3,7,4.6,0,0,TAU);x.fill();x.fillStyle='#5b2f18';x.beginPath();x.ellipse(0,0,7,4.6,0,0,TAU);x.fill();x.strokeStyle='#33170a';x.lineWidth=1.4;x.beginPath();x.moveTo(-6,0);x.quadraticCurveTo(0,2.4,6,0);x.stroke();x.restore()}
  /* saucer */
  x.fillStyle='rgba(50,20,6,.32)';x.beginPath();x.arc(cx+8,cy+14,r*1.36,0,TAU);x.fill();x.fillStyle=grad(x,cx-r,cy-r,cx+r,cy+r,'#fffaf0','#dccfba');x.beginPath();x.arc(cx,cy,r*1.36,0,TAU);x.fill();x.strokeStyle='rgba(130,100,70,.28)';x.lineWidth=2;x.beginPath();x.arc(cx,cy,r*1.25,0,TAU);x.stroke()})}
const CC={};function cupArt(r,col,drink){const key=r+col[0]+drink.n;if(CC[key])return CC[key];const q=r*1.75;return CC[key]=layer(q*2,q*2,Math.min(G.d,2),x=>{x.translate(q,q);x.fillStyle='rgba(60,30,10,.25)';x.beginPath();x.arc(r*.05,r*.09,r*1.13,0,TAU);x.fill();
  x.strokeStyle='rgba(60,30,10,.25)';x.lineWidth=r*.17;x.beginPath();x.arc(r*1.23,r*.1,r*.24,-1.9,1.9);x.stroke();x.strokeStyle=col[1];x.beginPath();x.arc(r*1.2,0,r*.24,-1.9,1.9);x.stroke();x.strokeStyle=col[0];x.lineWidth=r*.1;x.beginPath();x.arc(r*1.19,-r*.015,r*.24,-1.9,1.9);x.stroke();
  x.fillStyle=grad(x,-r,-r,r,r,col[0],col[1]);x.beginPath();x.arc(0,0,r*1.13,0,TAU);x.fill();x.fillStyle=grad(x,-r,-r,r,r,'#d9c7ab','#fffaf0');x.beginPath();x.arc(0,0,r*1.055,0,TAU);x.fill();
  const g=x.createRadialGradient(-r*.2,-r*.25,r*.1,0,0,r);drink.base.forEach((c,i)=>g.addColorStop([0,.62,1][i],c));x.fillStyle=g;x.beginPath();x.arc(0,0,r,0,TAU);x.fill();x.save();x.clip();const R=rng(5);for(let i=0;i<240;i++){const a=R()*TAU,d=Math.sqrt(R())*r;x.fillStyle=R()<.5?'rgba(255,225,170,.13)':'rgba(60,24,6,.12)';x.beginPath();x.arc(Math.cos(a)*d,Math.sin(a)*d,.8+R()*r*.018,0,TAU);x.fill()}for(let i=0;i<5;i++){x.strokeStyle='rgba(255,224,170,.12)';x.lineWidth=r*.05;const a=R()*TAU;x.beginPath();x.arc(R()*r*.2,R()*r*.2,r*(.35+i*.12),a,a+1.4+R());x.stroke()}x.restore()})}
function pitcher(x,s,tilt){x.save();x.rotate(tilt);x.scale(s,s);x.fillStyle='rgba(50,20,6,.22)';x.beginPath();x.ellipse(58,-28,46,42,0,0,TAU);x.fill();x.strokeStyle='#7f8b92';x.lineWidth=11;x.beginPath();x.arc(100,-58,20,-1.5,2.2);x.stroke();x.fillStyle=grad(x,10,-90,96,0,'#f6fafb','#aab6bc','#e8eef0');x.beginPath();x.moveTo(-4,-4);x.quadraticCurveTo(4,-34,18,-54);x.bezierCurveTo(30,-92,96,-84,94,-42);x.bezierCurveTo(92,-6,40,0,22,-14);x.quadraticCurveTo(8,-10,-4,-4);x.fill();x.strokeStyle='#7f8b92';x.lineWidth=2;x.stroke();x.fillStyle='#fffaf0';x.beginPath();x.ellipse(56,-48,29,24,-.2,0,TAU);x.fill();x.beginPath();x.moveTo(0,-7);x.quadraticCurveTo(12,-30,30,-44);x.lineTo(38,-30);x.quadraticCurveTo(14,-14,0,-7);x.fill();x.restore()}

/* ---------- a day at the counter ---------- */
let on=false,score=0,served=0,lives=3,streak=0,foam=new Foam(),ord=null,si=0,poured=0,cutL=0,ptr=null,state='idle',st=0,T0=0,idle=0,seen={},slide=1,res=null,spill=0,lastWho=-1,lastPat='',top=null,crit=0;
const PLAN=['heart','heart','tulip','twins','jelly','fern','fish','dollar','shell','butterfly'];const CRITIC={n:'The food critic',sk:'#eaa888',hair:'#2a2020',top:'#2b2b38',glass:1,beard:1};
function next(){const n=served+(3-lives);let k;if(n<PLAN.length)k=PLAN[n];else{do k=pick(Object.keys(REC));while(k===lastPat)}lastPat=k;let w;do w=(Math.random()*WHO.length)|0;while(w===lastWho);lastWho=w;seen[k]=(seen[k]||0)+1;const base=9+REC[k].s.length*1.9;const max=Math.max(base*.44,base*(1.35-n*.035));
  ord={k,q:REC[k],w:WHO[w],t:max,max,need:n<3?35:n<6?42:Math.round(Math.min(75,50+Math.max(0,served-8)*.9)),cup:CUP[n%CUP.length],dr:n<3?DR[0]:pick(DR),guide:seen[k]<=2?1:.4};crit=n>4&&(n+1)%6===0;if(crit){Object.assign(ord,{w:CRITIC,need:Math.max(65,ord.need),guide:.4,crit:1});word(geo().cx,geo().cy-geo().R*1.1,'The critic is here!','#ffd23a',32);word(geo().cx,geo().cy-geo().R*.82,'Double points','#fff',22);Snd.tone(220,.5,{vol:.1});Snd.tone(262,.5,{vol:.1,at:Snd.ac&&Snd.ac.currentTime+.18});Snd.tone(311,.7,{vol:.1,at:Snd.ac&&Snd.ac.currentTime+.36})}
  foam=new Foam();si=0;poured=cutL=0;state='in';st=0;ptr=null;Snd.tone(880,.25,{type:'sine',vol:.06});Snd.tone(1175,.35,{type:'sine',vol:.05,at:Snd.ac&&Snd.ac.currentTime+.12})}
function serve(){if(state!=='pour')return;state='out';st=0;const m=match(foam,ord.q),L=geo();let tag,col='#fff';const ok=m>=ord.need;
  if(ok){streak=m>=80?streak+1:0;const mult=Math.min(4,1+(streak/3|0)),tb=Math.round(ord.t/ord.max*50),pts=(m+(m>=95?50:0)+tb)*mult*(ord.crit?2:1);if(!top||m>=top.m)top={m,f:foam,q:ord.q,dr:ord.dr,cup:ord.cup};score+=pts;served++;tag=ord.crit&&m>=80?'Five stars!':m>=95?'Perfect!':m>=80?'Beautiful!':m>=65?'Nice pour':'Drinkable';col=m>=80?'#ffc23a':'#fff';word(L.cx,L.cy-L.R*.2,tag,col,44);word(L.cx,L.cy+L.R*.2,m+'% match  +'+pts,'#fff',22);if(m>=80){Snd.chime(m>=95?[523,659,784,1047,1319]:[523,659,784]);burst(L.cx,L.cy,['#fff3df','#ffc23a','#ff8a6a'],m>=95?40:20,320)}else Snd.chime([523,659]);if(m>=95){confetti();if(lives<3){lives++;stat('lives','♥'.repeat(lives)+'♡'.repeat(3-lives));bump('lives');word(L.cx,L.cy+L.R*.45,'Heart back!','#8dff9a',26)}}stat('score',num(score));stat('served',served);bump('score')}
  else{word(L.cx,L.cy-L.R*.2,'What is that?','#ff9a80',38);word(L.cx,L.cy+L.R*.2,m+'% match, needed '+ord.need+'%','#fff',22);lose()}
  res={m,ok}}
/* the end screen frames the best cup of the shift */
function showBest(){let e=$('cup');if(e)e.remove();if(!top)return;e=document.createElement('div');e.id='cup';const cv=document.createElement('canvas'),d=Math.min(3,devicePixelRatio||1);cv.width=cv.height=150*d;const x=cv.getContext('2d');x.scale(d,d);miniCup(x,75,75,64,top,top.dr,top.cup);const t=document.createElement('p');t.textContent=`Best cup: ${top.q.n}, ${top.m}%`;e.append(cv,t);$('ovP').after(e)}
function lose(){streak=0;lives--;Snd.groan();shake(8);buzz(60);stat('lives','♥'.repeat(Math.max(0,lives))+'♡'.repeat(3-Math.max(0,lives)));bump('lives')}
const SONG={bpm:84,swing:.32,bass:'x.....5.x..o....',k:'x.....x...x.....',s:'....x.......x...',h:'x.xxx.x.x.xxx.x.',chop:'..x.....x.....x.',len:3,pad:'sine',lv:'triangle',ll:3.4,bars:[
 {ch:[50,57,60,64],lead:[0,0,69,0,72,0,0,71,0,69,0,0,65,0,0,0]},{ch:[43,53,59,64],lead:[0,0,67,0,0,0,71,0,74,0,0,72,0,0,71,0]},{ch:[48,55,59,64],lead:[0,0,76,0,74,0,0,71,0,0,67,0,0,0,0,0]},{ch:[45,55,60,64],lead:[0,0,0,0,64,0,67,0,69,0,72,0,0,0,0,0]}]};
function start(){Snd.on();on=true;top=null;score=served=streak=0;lives=3;seen={};P.length=FL.length=0;hide();stat('score',0);stat('served',0);stat('lives','♥♥♥');Mus.play(SONG);next()}
$('go').onclick=start;
const loc=e=>{const b=c.getBoundingClientRect(),g=geo();return[(e.clientX-b.left-g.cx)/g.R,(e.clientY-b.top-g.cy)/g.R]};
/* pour point sits a little above the fingertip so the thumb never hides it */
const LIFT=.0;
c.addEventListener('pointerdown',e=>{if((state!=='pour'&&state!=='in')||ptr)return;const p=loc(e);if(Math.hypot(...p)>1.35)return;ptr={id:e.pointerId,x:p[0],y:p[1]-LIFT,sx:p[0],sy:p[1]};try{c.setPointerCapture(e.pointerId)}catch(q){}});
c.addEventListener('pointermove',e=>{if(!ptr||ptr.id!==e.pointerId)return;const p=loc(e),s=ord.q.s[si];if(s&&s[0]==='c'&&state==='pour'){const dx=p[0]-ptr.x,dy=p[1]-LIFT-ptr.y;cutL+=Math.hypot(dx,dy);foam.pull(ptr.x,ptr.y,dx,dy)}ptr.x=p[0];ptr.y=p[1]-LIFT});
const up=e=>{if(!ptr||ptr.id!==e.pointerId)return;ptr=null;advance()};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
function advance(){const s=ord&&ord.q.s[si];if(!s||state!=='pour')return;const r=s[0]==='l'?s[4]:s[3];if(s[0]==='c'?cutL>Math.hypot(s[3]-s[1],s[4]-s[2])*.5:poured>r*r*.55){si++;poured=cutL=0;idle=0;Snd.tone(660+si*60,.09,{type:'sine',vol:.05})}else if(s[0]==='c')cutL=0}
addEventListener('keydown',e=>{if(e.key==='Enter'&&state==='pour'&&foam.b.length)serve()});
function step(dt){st+=dt;if(state==='in'&&st>.45){state='pour';st=0;idle=0}
  if(state==='pour'){ord.t-=dt;const s=ord.q.s[si];if(ptr&&s&&s[0]!=='c'&&Math.hypot(ptr.x,ptr.y)<.97){const a=RATE*dt;let px=ptr.x,py=ptr.y;foam.pour(px,py,a);const r0=s[0]==='l'?s[4]:s[3],f0=poured/(r0*r0);poured+=a;/* a ding when the ring is full, so a thumb over the cup is no problem */if(f0<.94&&poured/(r0*r0)>=.94){Snd.tone(1047,.14,{type:'sine',vol:.09});buzz(14)}if(Math.random()<dt*20)Snd.noise(.09,{f:700+poured*2600,vol:.035,q:2})}
    if(!s){idle+=dt;if(idle>.4)serve()}else if(ord.t<=0){ptr=null;state='out';st=0;res={ok:false,m:0};const L=geo();word(L.cx,L.cy,'Walked out!','#ff9a80',40);lose()}
    else if(ord.t<4&&((ord.t*2)|0)!==((ord.t+dt)*2|0))Snd.tone(740,.05,{vol:.05})}
  if(state==='out'&&st>1.25){if(lives<=0){on=false;state='idle';gameOver('Closing time',`You served ${served} drink${served===1?'':'s'}.`,score);showBest()}else next()}}

/* ---------- drawing ---------- */
function guide(x,s,R,t,a,now){x.save();x.lineCap=x.lineJoin='round';x.globalAlpha=a;const lw=Math.max(3,R*.022);
  if(s[0]==='c'){const L=Math.hypot(s[3]-s[1],s[4]-s[2]),q=now?(t*.8)%1:0,ux=(s[3]-s[1])/L,uy=(s[4]-s[2])/L;for(const [w,c2] of[[lw+4,'rgba(60,24,6,.55)'],[lw,'#ffd23a']]){x.strokeStyle=c2;x.lineWidth=w;x.setLineDash([R*.05,R*.075]);x.beginPath();x.moveTo(s[1]*R,s[2]*R);x.lineTo(s[3]*R,s[4]*R);x.stroke();x.setLineDash([]);const h=R*.09,ex=s[3]*R,ey=s[4]*R;x.beginPath();x.moveTo(ex-(ux+uy*.8)*h,ey-(uy-ux*.8)*h);x.lineTo(ex,ey);x.lineTo(ex-(ux-uy*.8)*h,ey-(uy+ux*.8)*h);x.stroke()}if(now){x.fillStyle='#fff';x.strokeStyle='rgba(60,24,6,.6)';x.lineWidth=2;x.beginPath();x.arc(lerp(s[1],s[3],q)*R,lerp(s[2],s[4],q)*R,R*.06,0,TAU);x.fill();x.stroke()}}
  else{const l=s[0]==='l',r=(l?s[4]:s[3])*R,w=l?s[3]*R:0;const sh=()=>{x.beginPath();if(l){const h=r*.62;x.roundRect(s[1]*R-w-h*.6,s[2]*R-h*.8,w*2+h*1.2,h*1.6,h*.8)}else x.arc(s[1]*R,s[2]*R,r,0,TAU)};x.strokeStyle='rgba(60,24,6,.55)';x.lineWidth=lw+4;x.setLineDash([R*.06,R*.06]);sh();x.stroke();x.strokeStyle='#ffd23a';x.lineWidth=lw;sh();x.stroke();x.setLineDash([]);if(now){const ps=1+Math.sin(t*6)*.15,mx=l?Math.sin(t*5)*w:0;x.fillStyle='#fff';x.strokeStyle='rgba(60,24,6,.6)';x.lineWidth=2;x.beginPath();x.arc(s[1]*R+mx,s[2]*R,R*.055*ps,0,TAU);x.fill();x.stroke()}}x.restore()}
function miniCup(x,cx,cy,r,q,dr,cup){x.save();x.translate(cx,cy);x.fillStyle=cup[0];x.beginPath();x.arc(0,0,r*1.12,0,TAU);x.fill();x.fillStyle='#fffaf0';x.beginPath();x.arc(0,0,r*1.05,0,TAU);x.fill();x.fillStyle=dr.base[1];x.beginPath();x.arc(0,0,r,0,TAU);x.fill();x.scale(r,r);q.f.draw(x,dr);x.restore()}
/* the cup with its foam, repainted only when the milk has moved */
let CL=null,CK=null;
function cupLayer(R,o){const q=R*1.75,d=G.d,n=Math.ceil(q*2*d);if(CK&&CK.f===foam&&CK.v===foam.v&&CK.o===o&&CK.n===n)return CL;CK={f:foam,v:foam.v,o,n};if(!CL||CL.width!==n){CL=document.createElement('canvas');CL.width=CL.height=n}const x=CL.getContext('2d'),ca=cupArt(R,o.cup,o.dr);x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,q*2,q*2);x.save();x.translate(q,q);x.drawImage(ca,-q,-q,q*2,q*2);x.save();x.beginPath();x.arc(0,0,R,0,TAU);x.clip();x.save();x.scale(R,R);foam.draw(x,o.dr);x.restore();
  /* shade at the rim and a window glint on the milk */
  const g=x.createRadialGradient(0,0,R*.8,0,0,R);g.addColorStop(0,'rgba(40,14,0,0)');g.addColorStop(1,'rgba(40,14,0,.3)');x.fillStyle=g;x.fillRect(-R,-R,R*2,R*2);x.fillStyle='rgba(255,255,255,.16)';x.beginPath();x.ellipse(-R*.55,-R*.6,R*.24,R*.09,-.75,0,TAU);x.fill();x.restore();x.restore();return CL}
/* the card's words and picture, painted once for each order */
let TL=null,TK=null;
function ticket(o,w,h,mr0){if(TK&&TK.o===o&&TK.w===w&&TK.d===G.d)return TL;TK={o,w,d:G.d};const a=0,b=0,bw=108;return TL=layer(w+6,h+8,G.d,x=>{x.fillStyle='rgba(50,20,6,.3)';rr(x,a+3,b+6,w,h,16);x.fill();x.fillStyle='#fffaf0';rr(x,a,b,w,h,16);x.fill();
  x.fillStyle='#4a2414';x.textAlign='left';x.font='600 14px Rubik';x.fillText(o.w.n+(o.need>50?', '+o.need+'%+':''),a+bw+14,b+26,w-bw-mr0-36);x.fillStyle='#8a5a3c';x.font='14px Rubik';const mr=44,tw=w-bw-mr*2-36;x.fillText(o.dr.n[0].toUpperCase()+o.dr.n.slice(1)+' with a',a+bw+14,b+50,tw);x.fillStyle='#4a2414';let fz=22;do x.font=`${fz--}px Disp`;while(x.measureText(o.q.n).width>tw&&fz>12);x.fillText(o.q.n,a+bw+14,b+75);
  miniCup(x,a+w-mr-16,b+h/2-6,mr,o.q,o.dr,o.cup);x.fillStyle='#ead9c2';rr(x,a+bw+14,b+h-22,w-bw-28,9,5);x.fill();})}
function draw(dt){T0+=dt;const {x,W,H}=G,L=geo(),R=L.R;x.clearRect(0,0,W,H);x.save();doShake(x,dt);if(!bg)setBg(bg=table());
  const o=ord||(ord={k:'heart',q:REC.heart,w:WHO[0],t:1,max:1,cup:CUP[0],dr:DR[0],guide:1,demo:1});if(o.demo)foam=REC.heart.f;
  const e=v=>1-(1-v)**3;let ox=0;if(state==='in')ox=-(1-e(clamp(st/.45,0,1)))*W;if(state==='out')ox=clamp((st-.75)/.45,0,1)**2*W*1.1;
  x.save();x.translate(L.cx+ox,L.cy);const q=R*1.75;x.drawImage(cupLayer(R,o),-q,-q,q*2,q*2);
  const s=o.q.s[si];if(state==='pour'&&s){if(o.guide===1)for(let i=si+1;i<o.q.s.length&&i<si+2;i++)guide(x,o.q.s[i],R,T0,.28,false);if(o.guide===1||!ptr)guide(x,s,R,T0,ptr?.5:1,!ptr);
    if(ptr){const px=ptr.x*R,py=ptr.y*R;if(s[0]!=='c'){const r=s[0]==='l'?s[4]:s[3],f=poured/(r*r);x.lineWidth=7;x.strokeStyle='rgba(40,14,0,.45)';x.beginPath();x.arc(px,py-R*.02,Math.max(R*.17,34),0,TAU);x.stroke();x.strokeStyle=f>1.18?'#ff5a3c':f>.88?'#6fe06a':'#ffd23a';x.beginPath();x.arc(px,py-R*.02,Math.max(R*.17,34),-Math.PI/2,-Math.PI/2+TAU*Math.min(1,f));x.stroke();x.strokeStyle='#fffaf0';x.lineWidth=R*.05;x.lineCap='round';x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+2,py-R*.2,px+R*.1,py-R*.36);x.stroke();x.fillStyle='rgba(255,255,255,.8)';x.beginPath();x.arc(px,py,R*.045+Math.sin(T0*30)*1.5,0,TAU);x.fill();x.save();x.translate(px+R*.1,py-R*.36);pitcher(x,R/150,-.35+Math.sin(T0*9)*.02);x.restore()}
      else{x.strokeStyle='#fffaf0';x.lineWidth=3;x.lineCap='round';x.beginPath();x.moveTo(px,py);x.lineTo(px+R*.1,py-R*.42);x.stroke();x.save();x.translate(px+R*.1,py-R*.42);pitcher(x,R/150,-.12);x.restore()}}}
  x.restore();
  /* the order ticket */
  const {ox:a,oy:b,ow:w}=L,h=132,mr0=88;x.drawImage(ticket(o,w,h,mr0),a,b,w+6,h+8);x.save();rr(x,a,b,w,h,16);x.clip();const bw=108,mood=state==='out'?(res&&res.ok?1:-1):o.t<o.max*.38?-1:0;x.fillStyle=mood<0?'#f7b59c':mood>0?'#bfe6c4':o.crit?'#ffd23a':'#a9dbe0';x.fillRect(a,b,bw,h);x.save();x.translate(a+4,b+h-101+(mood>0?Math.abs(Math.sin(T0*10))*-6:0)+(state==='in'?(1-e(clamp(st/.45,0,1)))*90:0));if(mood<0&&state==='pour')x.translate(Math.sin(T0*30)*1.2,0);face(x,o.w,mood,T0);x.restore();x.restore();
  const f=clamp(o.t/o.max,0,1);if(f>.02){x.fillStyle=f>.5?'#3fa65a':f>.25?'#efa52e':'#e0472b';rr(x,a+bw+14,b+h-22,(w-bw-28)*f,9,5);x.fill()}
  if(state==='pour'&&s){const t=s[0]==='c'?'Swipe to pull through':s[0]==='l'?'Hold and swish side to side':'Hold to pour';x.font='600 16px Rubik';const tw=x.measureText(t).width+32,ty=L.wide?H-46:Math.min(H-44,L.cy+R*1.36+14);x.fillStyle='rgba(44,20,10,.82)';rr(x,L.cx-tw/2,ty,tw,34,17);x.fill();x.fillStyle=s[0]==='c'?'#ffd23a':'#fff';x.textAlign='center';x.fillText(t,L.cx,ty+22.5)}
  if(streak>=3){const m=Math.min(4,1+(streak/3|0));x.font='22px Disp';x.textAlign='left';x.fillStyle='#ffd23a';x.strokeStyle='rgba(44,20,10,.85)';x.lineWidth=5;x.strokeText('x'+m,14,H-18);x.fillText('x'+m,14,H-18)}
  fx(x,dt,W);x.restore()}
const refit=()=>{G=fit(c);bg=CK=TK=null;for(const k in CC)delete CC[k]};new ResizeObserver(refit).observe(c);document.fonts.load('20px Disp').then(()=>{bg=TK=null});stat('best',best(0).toLocaleString());
Object.assign(window.T=window.T||{},{step,clean(){P.length=FL.length=0},REC,g:()=>({on,state,score,served,lives,k:ord&&ord.k,si,t:ord&&ord.t}),ord(k){ord=Object.assign({},ord,{k,q:REC[k],guide:1,t:20,max:20});foam=new Foam();si=0;state='pour'},
 geo,sim(k,w){const f=new Foam();REC[k].s.forEach(s=>perform(f,s,()=>rand(-w,w)));return match(f,REC[k])},
 raw:k=>+REC[k].lazy.toFixed(2),lazy(k,j){const f=new Foam();REC[k].s.slice(0,j).forEach(s=>perform(f,s));return match(f,REC[k])},cross(a,b){return match(REC[a].f,REC[b])},
 show(){/* contact sheet of the reference pours */const {x,W,H}=G;x.fillStyle='#b8794a';x.fillRect(0,0,W,H);Object.values(REC).forEach((q,i)=>miniCup(x,W*.25+(i%2)*W*.5,H*.13+(i>>1)*H*.245,W*.18,q,DR[i%4],CUP[i%5]))},
 async play(w){/* plays the current order through real pointer events */const s=ord.q.s[si];if(!s||state!=='pour')return;const L=geo(),b=c.getBoundingClientRect(),n=()=>rand(-w,w),ev=(t,x,y)=>c.dispatchEvent(new PointerEvent(t,{pointerId:1,clientX:b.left+L.cx+x*L.R,clientY:b.top+L.cy+y*L.R}));const ox=n(),oy=n();ev('pointerdown',s[1]+ox,s[2]+oy);if(s[0]==='c'){const ex=n(),ey=n();for(let i=1;i<=12;i++){ev('pointermove',lerp(s[1]+ox,s[3]+ex,i/12),lerp(s[2]+oy,s[4]+ey,i/12));step(1/60)}}else{const r=s[0]==='l'?s[4]:s[3],N=Math.round(r*r/RATE*60*(1+n()*2));for(let i=0;i<N;i++){if(s[0]==='l')ev('pointermove',s[1]+ox+Math.sin(i/N*TAU)*s[3],s[2]+oy);step(1/60)}}if(w>=0)ev('pointerup',0,0)}});
run(dt=>{step(dt);draw(dt)},refit);
}
