{
const c=$('c');let G=fit(c),bg=null,U=1;
/* ---------- flavors ---------- */
const FLV=[{n:'Strawberry cheesecake',c:['#ffc4d2','#f688a6','#d85a80'],m(x,R){swirl(x,R,'#d9305c',3);bits(x,R,['#f2d79c','#e0b566'],9,3.4)}},
{n:'Orange pineapple',c:['#ffd98a','#ffae3d','#e27e18'],m(x,R){swirl(x,R,'#ff7a1c',3);bits(x,R,['#fff09a','#ffe25a'],9,3.6)}},
{n:'Coconut',c:['#ffffff','#f3f1ea','#cfcabc'],m(x,R){x.lineCap='round';for(let i=0;i<26;i++){const p=spot(R),a=R()*6;x.strokeStyle=i%3?'#ffffff':'#d9cfb8';x.lineWidth=2;x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(p[0]+Math.cos(a)*6,p[1]+Math.sin(a)*6);x.stroke()}}},
{n:'Reindeer tracks',c:['#8a5a44','#5f3626','#3a1d13'],m(x,R){swirl(x,R,'#f3dfc0',4);bits(x,R,['#c9302c','#e8483f'],6,4.2)}},
{n:'Mint chip',c:['#c9f5dc','#86dcb2','#4fae86'],m(x,R){for(let i=0;i<13;i++){const p=spot(R);x.save();x.translate(p[0],p[1]);x.rotate(R()*6);x.fillStyle='#3a2018';x.fillRect(-3.6,-1.5,7.2,3);x.restore()}}},
{n:'Blueberry',c:['#c3b2f5','#8c74d8','#5b46a8'],m(x,R){swirl(x,R,'#4b36a0',3);bits(x,R,['#33246e'],7,4)}}];
const WILD=6,CRAB=7;
const spot=R=>{const a=R()*TAU,d=Math.sqrt(R())*36;return[Math.cos(a)*d,-4+Math.sin(a)*d*.86]};
function swirl(x,R,col,n){x.strokeStyle=col;x.lineCap='round';x.globalAlpha=.72;for(let i=0;i<n;i++){const y=-30+i*62/n+R()*8;x.lineWidth=4+R()*3;x.beginPath();x.moveTo(-46,y+R()*8);x.bezierCurveTo(-18,y-14+R()*10,8,y+22-R()*12,46,y-4+R()*10);x.stroke()}x.globalAlpha=1}
function bits(x,R,cs,n,s){for(let i=0;i<n;i++){const p=spot(R);x.fillStyle='rgba(80,20,30,.25)';x.beginPath();x.arc(p[0]+1,p[1]+1.5,s,0,TAU);x.fill();x.fillStyle=cs[i%cs.length];x.beginPath();x.ellipse(p[0],p[1],s,s*.75,R()*3,0,TAU);x.fill()}}
/* 120 x 120 art, scoop radius 44, ruffled skirt at the bottom */
const SP=[];function sprite(k){if(SP[k])return SP[k];return SP[k]=layer(120,120,Math.min(3,Math.max(1.5,G.d*U*.9)),x=>{x.translate(60,58);const R=rng(k*17+3);
  if(k===CRAB){x.lineCap='round';x.strokeStyle='#b5301c';x.lineWidth=5;for(const s of[-1,1]){for(let i=0;i<3;i++){x.beginPath();x.moveTo(s*24,8+i*6);x.quadraticCurveTo(s*44,4+i*9,s*46,20+i*9);x.stroke()}x.lineWidth=7;x.beginPath();x.moveTo(s*24,0);x.quadraticCurveTo(s*44,-6,s*40,-24);x.stroke();x.lineWidth=5;x.fillStyle='#e8472b';x.beginPath();x.arc(s*38,-32,13,0,TAU);x.fill();x.fillStyle='#5a1408';x.beginPath();x.moveTo(s*38,-32);x.lineTo(s*32,-48);x.lineTo(s*44,-47);x.fill()}x.fillStyle=grad(x,0,-20,0,30,'#ff7a56','#d43a20');x.beginPath();x.ellipse(0,8,34,24,0,0,TAU);x.fill();x.strokeStyle='#d43a20';for(const s of[-1,1]){x.beginPath();x.moveTo(s*10,-10);x.lineTo(s*11,-24);x.stroke();x.fillStyle='#fff';x.beginPath();x.arc(s*11,-27,8,0,TAU);x.fill();x.fillStyle='#221';x.beginPath();x.arc(s*9,-26,3.8,0,TAU);x.fill()}x.strokeStyle='#7a1a0c';x.lineWidth=3;x.beginPath();x.arc(0,24,9,3.6,5.8);x.stroke();return}
  const f=k===WILD?{c:['#fff7ff','#ffe3f4','#e6b4d4']}:FLV[k],shape=()=>{x.beginPath();x.moveTo(-47,24);x.bezierCurveTo(-54,-26,-28,-47,0,-47);x.bezierCurveTo(28,-47,54,-26,47,24);for(let i=0;i<7;i++){const a=47-i*94/7,b=47-(i+1)*94/7;x.quadraticCurveTo((a+b)/2,24+[17,22,14,21,16,23,15][i],b,24)}x.closePath()};
  shape();x.fillStyle=f.c[1];x.fill();x.save();shape();x.clip();const g=x.createRadialGradient(-16,-24,4,0,0,62);g.addColorStop(0,f.c[0]);g.addColorStop(.5,f.c[1]);g.addColorStop(1,f.c[2]);x.fillStyle=g;x.fillRect(-60,-60,120,120);
  if(k===WILD){const cs=['#ff4d6d','#ffb52e','#28b5a8','#5a7bff','#b45aff','#7ed957'];for(let i=0;i<34;i++){const p=spot(R);x.save();x.translate(p[0],p[1]);x.rotate(R()*6);x.fillStyle=cs[i%6];rr(x,-5,-1.8,10,3.6,1.8);x.fill();x.restore()}}else f.m(x,R);
  x.strokeStyle='rgba(255,255,255,.26)';x.lineWidth=3;for(let i=0;i<4;i++){x.beginPath();x.arc(-4,34,34+i*13,3.7+R()*.2,5+R()*.5);x.stroke()}x.fillStyle=grad(x,0,8,0,44,'rgba(70,10,40,0)','rgba(70,10,40,.28)');x.fillRect(-60,0,120,60);x.restore();x.fillStyle='rgba(255,255,255,.6)';x.beginPath();x.ellipse(-21,-26,11,6,-.7,0,TAU);x.fill();shape();x.strokeStyle='rgba(74,20,44,.55)';x.lineWidth=2.4;x.stroke()})}
const put=(x,k,px,py,r,a)=>{x.save();x.translate(px,py);if(a)x.rotate(a);const q=r/44;x.drawImage(sprite(k),-60*q,-58*q,120*q,120*q);x.restore()};

/* ---------- shop front ---------- */
function scene(){const {W,H,d}=G;return layer(W,H,Math.min(2,d),x=>{const R=rng(12),gy=H-Math.min(120*U,H*.2),top=H*.02;
  x.fillStyle=grad(x,0,0,0,gy,'#79cbe6','#d6f1ee','#fff1d8');x.fillRect(0,0,W,H);
  x.fillStyle='#fff';for(let i=0;i<4;i++){const a=R()*W,b=H*(.05+R()*.16),s=16+R()*16;x.globalAlpha=.85;for(const [p,q,k] of[[0,0,1],[1,.15,.8],[-1,.2,.75],[.4,-.45,.75]]){x.beginPath();x.arc(a+p*s,b+q*s,s*k,0,TAU);x.fill()}}x.globalAlpha=1;
  const bw=Math.min(W*1.04,560*U),bx=(W-bw)/2,by=Math.max(H*.2,Math.min(H*.3,154*U));
  /* palms either side when there is room, bay behind */
  x.fillStyle='#4aa9bd';x.fillRect(0,gy-H*.1,W,H*.1);x.fillStyle='rgba(255,255,255,.5)';for(let i=0;i<30;i++)x.fillRect(R()*W,gy-H*.1+R()*H*.09,14,2);
  if(W>bw+120)for(const s of[0,1])for(let k=0;k<2;k++){const px=s?W-(W-bw)/4+k*70-30:(W-bw)/4-k*70+30,h=H*(.42+k*.1);x.strokeStyle='#8a6a45';x.lineWidth=13;x.lineCap='round';x.beginPath();x.moveTo(px,gy+6);x.quadraticCurveTo(px+16,gy-h*.6,px+6,gy-h);x.stroke();for(let i=0;i<9;i++){const a=i/9*TAU;x.strokeStyle=i%2?'#3f9a55':'#2c7d45';x.lineWidth=12;x.beginPath();x.moveTo(px+6,gy-h);x.quadraticCurveTo(px+6+Math.cos(a)*44,gy-h+Math.sin(a)*22-20,px+6+Math.cos(a)*86,gy-h+Math.sin(a)*44+14);x.stroke()}}
  /* clapboard building */
  x.fillStyle='rgba(60,20,40,.18)';x.fillRect(bx+10,by+10,bw,gy-by);x.fillStyle='#bfe9e2';x.fillRect(bx,by,bw,gy-by);for(let y=by;y<gy;y+=17*U){x.fillStyle='rgba(40,110,110,.13)';x.fillRect(bx,y,bw,2);x.fillStyle='rgba(255,255,255,.28)';x.fillRect(bx,y+2,bw,2)}
  x.fillStyle='#fff';x.fillRect(bx-10,by-12*U,bw+20,14*U);x.fillStyle='rgba(60,20,40,.14)';x.fillRect(bx,by+2,bw,7);
  /* sign */
  const sw=Math.min(bw*.78,340*U),sh=62*U,sx=W/2-sw/2,sy=by-64*U;x.fillStyle='rgba(60,20,40,.25)';rr(x,sx+4,sy+6,sw,sh,18*U);x.fill();x.fillStyle='#e2447c';rr(x,sx,sy,sw,sh,18*U);x.fill();x.strokeStyle='#fff';x.lineWidth=4*U;rr(x,sx+6*U,sy+6*U,sw-12*U,sh-12*U,13*U);x.stroke();x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';let z=38*U;do x.font=`${z--}px Disp`;while(x.measureText(NAME()).width>sw-50*U);x.fillText(NAME(),W/2,sy+sh/2+2);x.textBaseline='alphabetic';
  /* window with tubs, flanked by menus */
  const ww=bw*.62,wx=W/2-ww/2,wy=by+58*U,wh=(gy-by)*.46;x.fillStyle='#fff';x.fillRect(wx-9*U,wy-9*U,ww+18*U,wh+18*U);x.fillStyle=grad(x,0,wy,0,wy+wh,'#6fa9b4','#8fc3c6');x.fillRect(wx,wy,ww,wh);x.fillStyle='rgba(255,255,255,.12)';x.beginPath();x.moveTo(wx+ww*.1,wy+wh);x.lineTo(wx+ww*.4,wy);x.lineTo(wx+ww*.55,wy);x.lineTo(wx+ww*.25,wy+wh);x.fill();x.fillStyle='#fff';x.fillRect(W/2-3*U,wy,6*U,wh);
  for(let i=0;i<6;i++){const a=wx+ww*(i+.5)/6,b=wy+wh-16*U;x.fillStyle=FLV[i].c[1];x.beginPath();x.ellipse(a,b-10*U,ww*.066,15*U,0,Math.PI,TAU);x.fill();x.fillStyle='#e9eef0';x.fillRect(a-ww*.07,b-10*U,ww*.14,20*U)}x.fillStyle='#fff';x.fillRect(wx-16*U,wy+wh+6*U,ww+32*U,12*U);
  /* awning */
  const ay=by+16*U,ah=46*U,n=Math.max(8,Math.round(bw/(38*U))),aw=bw/n;x.fillStyle='rgba(60,20,40,.16)';x.fillRect(bx,ay+ah,bw,14*U);for(let i=0;i<n;i++){x.fillStyle=i%2?'#fff7f0':'#f26d98';x.beginPath();x.moveTo(bx+i*aw,ay);x.lineTo(bx+(i+1)*aw,ay);x.lineTo(bx+(i+1)*aw,ay+ah);x.arc(bx+(i+.5)*aw,ay+ah,aw/2,0,Math.PI);x.closePath();x.fill()}x.fillStyle=grad(x,0,ay,0,ay+ah,'rgba(255,255,255,.25)','rgba(80,10,40,.12)');x.fillRect(bx,ay,bw,ah);
  /* lower wall panel, planters, sidewalk */
  x.fillStyle='#8fd3ca';x.fillRect(bx,gy-34*U,bw,34*U);x.fillStyle='rgba(255,255,255,.4)';x.fillRect(bx,gy-34*U,bw,3);for(const s of[.1,.9]){const a=bx+bw*s;for(let i=0;i<9;i++){x.fillStyle=['#ff6f91','#ffd23a','#fff'][i%3];x.strokeStyle='#3f9a55';x.lineWidth=3;const q=a+(i-4)*6*U,w=gy-44*U-R()*20*U;x.beginPath();x.moveTo(a,gy-20*U);x.lineTo(q,w);x.stroke();x.beginPath();x.arc(q,w,5*U,0,TAU);x.fill()}x.fillStyle='#c96a48';x.beginPath();x.moveTo(a-22*U,gy-28*U);x.lineTo(a+22*U,gy-28*U);x.lineTo(a+16*U,gy+4);x.lineTo(a-16*U,gy+4);x.fill()}
  x.fillStyle=grad(x,0,gy,0,H,'#f0e2cb','#d9c3a4');x.fillRect(0,gy,W,H-gy);x.strokeStyle='rgba(120,80,60,.28)';x.lineWidth=2;for(let i=-6;i<=6;i++){x.beginPath();x.moveTo(W/2+i*W*.12,gy);x.lineTo(W/2+i*W*.24,H);x.stroke()}x.beginPath();x.moveTo(0,gy+(H-gy)*.42);x.lineTo(W,gy+(H-gy)*.42);x.stroke();x.fillStyle='rgba(120,80,60,.3)';x.fillRect(0,gy,W,3);
  /* a light veil so scoops stand out from the building */
  x.fillStyle='rgba(255,250,244,.2)';x.fillRect(0,by,W,gy-by)})}
const CONE=(()=>{let k,cv;return()=>{const r=30*U;if(k===r&&cv)return cv;k=r;return cv=layer(130*U,190*U,Math.min(3,G.d),x=>{x.scale(U,U);x.translate(65,16);
  /* arm and hand behind, cone in front, fingers over it */
  x.fillStyle='#d99a6c';x.beginPath();x.moveTo(30,174);x.lineTo(42,92);x.quadraticCurveTo(38,66,14,66);x.lineTo(-24,72);x.quadraticCurveTo(-34,96,-16,118);x.lineTo(-14,174);x.fill();
  const cone=()=>{x.beginPath();x.moveTo(-31,0);x.lineTo(31,0);x.lineTo(5,112);x.quadraticCurveTo(0,120,-5,112);x.closePath()};cone();x.fillStyle=grad(x,-31,0,31,0,'#f0bd6c','#d8923e');x.fill();x.save();cone();x.clip();x.strokeStyle='rgba(140,76,24,.55)';x.lineWidth=2.6;for(let i=-9;i<14;i++){x.beginPath();x.moveTo(-60+i*13,0);x.lineTo(0+i*13,120);x.stroke();x.beginPath();x.moveTo(60-i*13,0);x.lineTo(0-i*13,120);x.stroke()}x.restore();x.fillStyle='#e7a854';rr(x,-36,-9,72,15,7);x.fill();x.strokeStyle='rgba(120,60,20,.5)';x.lineWidth=2;x.stroke();
  x.fillStyle='#e6ab7d';x.strokeStyle='rgba(130,66,30,.45)';x.lineWidth=1.8;for(let i=0;i<3;i++){rr(x,-25,64+i*15,38-i*3,15,7.5);x.fill();x.stroke()}x.save();x.translate(20,62);x.rotate(-.5);rr(x,-8,-6,17,40,8);x.fill();x.stroke();x.restore()})}})();

/* ---------- game ---------- */
let on=false,score=0,served=0,melt=100,tower=[],falls=[],loose=[],splats=[],cx=0,tx=0,vx=0,ax=0,th=0,om=0,T0=0,nextT=0,order=null,gull=null,gullT=9,eat=0,chain=0,elapsed=0,happy=0,last3=[];
const N=()=>Math.min(6,3+(served/5|0)),SPACE=()=>41*U,RAD=()=>30*U,MAX=11;
const coneY=()=>G.H-Math.min(150*U,G.H*.25);
const KIDS=[{n:'Mia',sk:'#f2bf9c',hair:'#8a4a22',long:1,bun:1,top:'#ffc23a'},{n:'Theo',sk:'#8a5a3c',hair:'#1f1512',top:'#28b5a8',glass:1},{n:'Beau',sk:'#eaa888',hair:'#e0b050',hat:'cap',hc:'#1f6f9f',top:'#e8472b'},{n:'Rosa',sk:'#c98a5a',hair:'#2a1a12',long:1,top:'#b45aff'},{n:'Grandpa Joe',sk:'#eaa888',hair:'#dedad2',beard:1,hat:'sun',top:'#5a7fb0',glass:1},{n:'Pelican',bird:1}];
function newOrder(){let f;do f=(Math.random()*N())|0;while(order&&f===order.f);let w;do w=pick(KIDS);while(order&&order.w===w);order={f,w,t:0}}
/* where scoop i sits, given the lean of the whole tower */
function pos(i){let x=cx,y=coneY()-16*U;const s=SPACE();for(let k=0;k<=i;k++){const a=th*(k+.4)/Math.max(3,tower.length)*1.7;x+=Math.sin(a)*s*(k?1:.35);if(k)y-=Math.cos(a)*s}const t=tower[i];return[x+(t?t.o:0),y,th*(i+.4)/Math.max(3,tower.length)*1.5]}
const topPos=()=>tower.length?(()=>{const p=pos(tower.length-1),a=th*1.7;return[p[0]+Math.sin(a)*SPACE(),p[1]-Math.cos(a)*SPACE()]})():[cx,coneY()-16*U];
function spawn(){const W=G.W,R=RAD(),diff=Math.min(1,elapsed/110),half=Math.min(W/2-R*1.2,230*U);let k;const r=Math.random();if(elapsed>14&&r<.07+diff*.07)k=CRAB;else if(r>.945)k=WILD;else if(r<.42&&tower.length&&tower[tower.length-1].k<6&&Math.random()<.62)k=tower[tower.length-1].k;else if(order.f>=0&&Math.random()<.3)k=order.f;else k=(Math.random()*N())|0;
  /* reachable from the last one, never the same column twice */
  const p=falls.length?falls[falls.length-1].x:cx;let x,n=0;do x=W/2+rand(-half,half);while(n++<12&&(Math.abs(x-p)>250*U*(1.1-diff*.2)||Math.abs(x-p)<R*1.6));
  falls.push({k,x,y:-R*2,vy:0,hold:.55-diff*.25,sp:(230+diff*190)*U,a:rand(-.2,.2)})}
function step(dt){if(!on)return;const R=RAD(),W=G.W,H=G.H;elapsed+=dt;const diff=Math.min(1,elapsed/110);
  melt-=dt*(2.05+diff*2.4);eat=Math.max(0,eat-dt);happy=Math.max(0,happy-dt);if(order.f<0&&!happy)newOrder();order.t+=dt;
  /* the cone chases the finger; hard moves rock the tower */
  const pv=vx,want=clamp((tx-cx)*13,-900*U,900*U);vx+=(want-vx)*(1-Math.exp(-16*dt));cx=clamp(cx+vx*dt,R,W-R);ax=(vx-pv)/Math.max(dt,.001);
  const n=tower.length,bias=n?tower.reduce((s,t,i)=>s+t.o*(i+1),0)/(R*n*4):0,k=Math.max(5,70-n*6.2);om+=(-k*(th-bias*.35)-om*(4.6-n*.18)-ax/U*(.0009+n*.00033))*dt;if(n>5)om+=Math.sin(T0*2.3)*dt*(n-5)*.28;th+=om*dt;
  if(n>2&&Math.abs(th)>.78)topple(Math.max(1,Math.floor(n*.3)),'Timber!');if(!n)th=om=0;
  nextT-=dt;if(nextT<=0){spawn();nextT=lerp(1.25,.62,diff)}
  const tp=topPos();
  for(const f of falls){if(f.hold>0){f.hold-=dt;f.y=lerp(f.y,132*U,1-Math.exp(-14*dt));if(f.hold<=0)Snd.tone(420,.07,{type:'sine',to:300,vol:.04});continue}const py=f.y;f.vy=Math.min(f.sp,f.vy+1500*U*dt);f.y+=f.vy*dt;f.a+=dt*(f.k===CRAB?2.4:.3);
    if(!f.gone&&py<=tp[1]+R*.35&&f.y>=tp[1]-R*.1&&Math.abs(f.x-tp[0])<R*1.12){f.gone=1;f.dead=1;land(f,f.x-tp[0])}
    else if(f.y>H-R*.8-26*U){f.dead=1;if(f.k===CRAB){loose.push({k:CRAB,x:f.x,y:f.y,vx:pick([-1,1])*150*U,vy:-120*U,a:0,w:0,run:1})}else{splat(f.x,H-22*U,f.k);chain=0}}}
  falls=falls.filter(f=>!f.dead);
  for(const l of loose){l.vy+=1300*U*dt;l.x+=l.vx*dt;l.y+=l.vy*dt;l.a+=l.w*dt;if(l.y>H-34*U){if(l.run){l.y=H-34*U;l.vy=0;if(l.x<-60||l.x>W+60)l.dead=1}else{l.dead=1;splat(l.x,H-22*U,l.k)}}}loose=loose.filter(l=>!l.dead);
  for(const s of splats)s.t-=dt;splats=splats.filter(s=>s.t>0);
  /* gull: warns, swoops, takes the top scoop unless you duck away from it */
  gullT-=dt;if(!gull&&gullT<0&&tower.length>1){const s=pick([-1,1]);gull={s,x:s>0?-60*U:W+60*U,y:tp[1]-90*U,t:0,got:-1};Snd.tone(1300,.16,{type:'sawtooth',to:850,vol:.05});Snd.tone(1350,.2,{type:'sawtooth',to:800,vol:.05,at:Snd.ac&&Snd.ac.currentTime+.2})}
  if(gull){const g=gull;g.t+=dt;g.x+=g.s*(170+diff*110)*U*dt;if(g.got<0&&!g.shoo){g.y+=clamp(tp[1]+R*.1-34*U-g.y,-90*U*dt,90*U*dt);if(Math.abs(g.x+g.s*20*U-tp[0])<20*U&&Math.abs(g.y+34*U-tp[1])<R*1.1&&tower.length){g.got=tower.pop().k;om+=g.s*1.2;word(g.x,g.y-30*U,'Hey! My scoop!','#fff',24);Snd.tone(900,.25,{type:'sawtooth',to:1400,vol:.05});chain=0}}else g.y-=130*U*dt;if(g.x<-90*U||g.x>W+90*U||g.y<-90*U){gull=null;gullT=rand(9,15)-diff*4}}
  melt=clamp(melt,0,100);const ms=Math.ceil(melt)+'%';if(stat('melt',ms))$('melt').classList.toggle('low',melt<25);stat('score',score.toLocaleString());
  if(melt<=0){on=false;gameOver('It melted',`You served ${served} triple${served===1?'':'s'}.`,score)}}
function splat(x,y,k){splats.push({x:clamp(x,20,G.W-20),y,k,t:5,s:rand(.8,1.1)});if(splats.length>14)splats.shift();Snd.noise(.12,{f:380,to:180,vol:.18});burst(x,y-6,[k<6?FLV[k].c[1]:'#ffe3f4','#fff'],8,130*U)}
function land(f,dx){const p=topPos();if(f.k===CRAB){Snd.tone(300,.12,{type:'sawtooth',to:700,vol:.06});word(f.x,p[1]-20,'Pinched!','#ff9a80',30);loose.push({k:CRAB,x:f.x,y:f.y-10,vx:pick([-1,1])*170*U,vy:-420*U,a:0,w:7,run:0});if(tower.length)topple(Math.max(0,tower.length-2),'');melt-=6;shake(8);buzz(40);return}
  const R=RAD(),off=clamp(dx,-R*.62,R*.62),good=Math.abs(dx)<R*.24;tower.push({k:f.k,o:off*.55,p:1});om+=dx/R*(.5+tower.length*.07);Snd.tone(330+tower.length*38,.1,{type:'sine',vol:.09});Snd.noise(.06,{f:700,vol:.07});buzz(8);score+=good?15:10;if(good)word(f.x,p[1]-26*U,'Dead center +15','#fff',18);melt+=.8;
  settle();if(tower.length>=MAX)topple(3,'Too tall!')}
/* sell any run of three or more, counting sprinkles as whatever they touch */
function settle(){for(let g=0;g<4;g++){let hit=null;for(let i=0;i<tower.length&&!hit;i++){let f=-1,j=i;for(;j<tower.length;j++){const k=tower[j].k;if(k===WILD)continue;if(f<0)f=k;else if(f!==k)break}if(j-i>=3)hit=[i,j-i,f<0?Math.max(0,order.f):f]}if(!hit)return;const [i,n,f]=hit;chain++;const mine=f===order.f,pts=(n*50+(n-3)*50)*(mine?2:1)*Math.min(5,chain);const q=pos(i+1);for(let k=i;k<i+n;k++){const p=pos(k);burst(p[0],p[1],[FLV[f].c[0],FLV[f].c[1],'#fff'],12,240*U)}tower.splice(i,n);score+=pts;served++;stat('served',served);bump('served');melt+=mine?34:17;th*=.5;om*=.4;
   word(q[0],q[1]-20*U,mine?'Order up!':chain>1?'Combo x'+Math.min(5,chain):'Sold!',mine?'#ffe06a':'#fff',mine?40:32);word(q[0],q[1]+22*U,'+'+pts,'#fff',22);Snd.chime(mine?[659,784,988,1319]:[523,659,784]);buzz(25);bump('melt');if(mine){happy=1;order.f=-1}if(served%10===0)confetti()}}
function topple(from,msg){const out=[];for(let i=from;i<tower.length;i++){const p=pos(i);out.push({k:tower[i].k,x:p[0],y:p[1],vx:(Math.sign(th)||pick([-1,1]))*rand(60,190)*U+vx*.3,vy:-rand(40,240)*U,a:0,w:rand(-6,6)})}loose.push(...out);tower.length=Math.min(tower.length,from);th=0;om=0;chain=0;if(msg){word(G.W/2,G.H*.4,msg,'#ff9a80',46);melt-=14;shake(12);buzz(70);Snd.groan()}}
function lick(){if(!on||!tower.length)return;if(eat>0){word(cx,coneY()-tower.length*SPACE()-30*U,'Brain freeze!','#9fe6ff',22);melt-=2;return}eat=3;const p=pos(tower.length-1),k=tower.pop().k;burst(p[0],p[1],[k<6?FLV[k].c[1]:'#ffe3f4','#fff'],8,120*U);word(p[0],p[1]-10,'Yum','#fff',24);Snd.noise(.16,{f:500,to:1700,q:3,vol:.13});th*=.6}
const SONG={bpm:128,swing:.18,bass:'x...5...x...5...',k:'x.......x.......',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.',chop:'....x.......x...',len:1.2,pad:'triangle',lv:'sine',ll:2,pan:1,bars:[
 {ch:[53,57,60],lead:[84,0,81,0,77,0,81,0,84,0,0,0,86,0,84,0]},{ch:[50,53,57],lead:[81,0,77,0,74,0,77,0,81,0,0,0,0,0,0,0]},{ch:[46,50,53],lead:[82,0,86,0,89,0,86,0,82,0,0,0,86,0,82,0]},{ch:[48,52,55],lead:[79,0,84,0,88,0,84,0,79,0,0,0,0,0,0,0]},
 {ch:[53,57,60],lead:[81,0,84,0,89,0,0,0,88,0,86,0,84,0,0,0]},{ch:[50,53,57],lead:[86,0,0,0,81,0,0,0,77,0,81,0,86,0,0,0]},{ch:[46,50,53],lead:[82,0,81,0,79,0,77,0,74,0,77,0,82,0,0,0]},{ch:[48,52,55],lead:[84,0,88,0,86,0,82,0,77,0,0,0,0,0,0,0]}]};
function start(){Snd.on();on=true;score=served=chain=elapsed=0;melt=100;tower=[];falls=[];loose=[];splats=[];gull=null;gullT=16;th=om=vx=eat=0;cx=tx=G.W/2;nextT=.3;order=null;newOrder();P.length=FL.length=0;hide();stat('served',0);$('melt').classList.remove('low');Mus.play(SONG)}
$('go').onclick=start;
/* drag moves the cone by the same distance as the finger, so the thumb can rest anywhere */
let ptr=null;c.addEventListener('pointerdown',e=>{if(ptr)return;ptr={id:e.pointerId,x:e.clientX,t:performance.now(),m:0};try{c.setPointerCapture(e.pointerId)}catch(q){}});
c.addEventListener('pointermove',e=>{if(!ptr||ptr.id!==e.pointerId)return;const d=e.clientX-ptr.x;ptr.x=e.clientX;ptr.m+=Math.abs(d)+Math.abs(e.movementY||0)*.3;tx=clamp(tx+d*1.25,RAD(),G.W-RAD())});
const up=e=>{if(!ptr||ptr.id!==e.pointerId)return;if(e.type==='pointerup'&&ptr.m<9&&performance.now()-ptr.t<260)lick();ptr=null};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
const key={};addEventListener('keydown',e=>{key[e.key]=1;if((e.key===' '||e.key==='ArrowUp')&&on&&!e.repeat){e.preventDefault();lick()}});addEventListener('keyup',e=>key[e.key]=0);

/* ---------- drawing ---------- */
function gullArt(x,g){x.save();x.translate(g.x,g.y);x.scale(g.s*U,U);const f=Math.sin(g.t*13);if(g.got>=0)put(x,g.got,30,30,27,0);x.lineJoin='round';x.fillStyle='#b9c3cb';x.beginPath();x.moveTo(4,-6);x.quadraticCurveTo(-20,-34*f-12,-52,-38*f);x.quadraticCurveTo(-30,-8*f,-20,2);x.fill();x.fillStyle='#fff';x.beginPath();x.ellipse(0,0,30,14,.08,0,TAU);x.fill();x.beginPath();x.moveTo(-24,-4);x.lineTo(-48,2);x.lineTo(-24,7);x.fill();x.beginPath();x.arc(28,-9,12,0,TAU);x.fill();x.fillStyle='#ffb52e';x.beginPath();x.moveTo(37,-13);x.lineTo(56,-4);x.lineTo(37,-3);x.fill();x.fillStyle='#ff5a3c';x.fillRect(46,-7,4,3);x.fillStyle='#231';x.beginPath();x.arc(31,-12,2.6,0,TAU);x.fill();x.strokeStyle='#231';x.lineWidth=2.4;x.beginPath();x.moveTo(26,-19);x.lineTo(35,-15);x.stroke();x.fillStyle='#d5dce1';x.beginPath();x.moveTo(8,-4);x.quadraticCurveTo(-8,-44*f-14,-40,-54*f);x.lineTo(-46,-46*f);x.quadraticCurveTo(-24,-4*f,-14,5);x.fill();x.fillStyle='#2b3138';x.beginPath();x.moveTo(-40,-54*f);x.lineTo(-54,-52*f);x.lineTo(-46,-42*f);x.fill();x.restore()}
function dipper(x,f){const R=RAD();x.save();x.translate(f.x,f.y);x.strokeStyle='#7f8b92';x.lineWidth=9*U;x.lineCap='round';x.beginPath();x.moveTo(0,-6*U);x.lineTo(0,-400*U);x.stroke();x.fillStyle=grad(x,-R,0,R,0,'#f6fafb','#98a5ad');x.beginPath();x.arc(0,0,R*1.12,Math.PI,TAU);x.fill();x.restore()}
function draw(dt){T0+=dt;const {x,W,H}=G,R=RAD();x.clearRect(0,0,W,H);x.save();doShake(x,dt);if(!bg)bg=scene();x.drawImage(bg,0,0,W,H);if(on){const d=(key.ArrowRight||key.d?1:0)-(key.ArrowLeft||key.a?1:0);if(d)tx=clamp(tx+d*480*U*dt,R,W-R)}
  for(const s of splats){x.save();x.globalAlpha=Math.min(1,s.t);x.translate(s.x,s.y);x.scale(U*s.s,U*s.s*.42);x.fillStyle=s.k<6?FLV[s.k].c[1]:'#ffe3f4';for(let i=0;i<9;i++){const a=i/9*TAU+s.x,q=i%3?22:30;x.beginPath();x.arc(Math.cos(a)*q,Math.sin(a)*q,[13,9,15][i%3],0,TAU);x.fill()}x.beginPath();x.arc(0,0,30,0,TAU);x.fill();x.fillStyle='rgba(255,255,255,.4)';x.beginPath();x.ellipse(-10,-10,10,5,0,0,TAU);x.fill();x.restore()}
  if(!on&&!tower.length&&!$('ov').hidden){cx=W/2;tower=[2,3,0,4].map(k=>({k,o:0,p:0}));th=Math.sin(T0*1.4)*.12}
  /* landing guide for the next scoop */
  const tp=topPos(),nf=falls.find(f=>f.hold<=0&&f.y<tp[1]);if(nf&&on){x.strokeStyle=nf.k===CRAB?'rgba(220,50,30,.55)':'rgba(255,255,255,.75)';x.lineWidth=3;x.setLineDash([3,10]);x.lineCap='round';x.beginPath();x.moveTo(nf.x,nf.y+R);x.lineTo(nf.x,Math.max(nf.y+R,tp[1]));x.stroke();x.setLineDash([])}
  const cy=coneY(),cv=CONE();x.fillStyle='rgba(90,40,40,.22)';x.beginPath();x.ellipse(cx,H-14*U,46*U,9*U,0,0,TAU);x.fill();x.drawImage(cv,cx-65*U,cy-16*U,130*U,190*U);
  for(let i=0;i<tower.length;i++){const p=pos(i),t=tower[i];t.p=Math.max(0,t.p-dt*4);const sq=1+Math.sin(t.p*6)*.13*t.p;x.save();x.translate(p[0],p[1]);x.rotate(p[2]);x.scale(sq,2-sq);put(x,t.k,0,-R*.28,R,0);x.restore()}
  /* drips when it is nearly gone */
  if(melt<40&&tower.length&&on&&Math.random()<dt*8){const p=pos((Math.random()*tower.length)|0),k=tower[0].k;P.push({x:p[0]+rand(-R,R)*.8,y:p[1]+R*.6,vx:0,vy:20,l:1,c:k<6?FLV[k].c[1]:'#fff',s:6*U,r:0,g:500})}
  for(const f of falls){put(x,f.k,f.x,f.y-(f.k===CRAB?0:0),R,f.a);if(f.hold>0)dipper(x,f)}for(const l of loose)put(x,l.k,l.x,l.y,R,l.a);
  if(gull)gullArt(x,gull);
  if(order&&on){/* order card */const w=Math.min(196*U,W*.5),h=74*U,a=12,b=12;x.fillStyle='rgba(74,20,44,.25)';rr(x,a+2,b+4,w,h,14);x.fill();x.fillStyle='#fffaf4';rr(x,a,b,w,h,14);x.fill();x.save();rr(x,a,b,w,h,14);x.clip();x.fillStyle=happy>0?'#bfe6c4':'#ffd3df';x.fillRect(a,b,62*U,h);x.translate(a+1*U,b+h-60*U+(happy>0?-Math.abs(Math.sin(T0*10))*5:0));x.scale(.6*U,.6*U);face(x,order.w,happy>0?1:melt<25?-1:0,T0);x.restore();x.fillStyle='#4a1c33';x.textAlign='left';
    if(order.f>=0){const F=FLV[order.f],ws=F.n.split(' ');put(x,order.f,a+w-28*U,b+h/2+2*U,19*U,0);x.font=`600 ${14*U}px Rubik`;const mw=w-62*U-60*U;x.fillText('Wants 3',a+70*U,b+22*U,mw);x.font=`${14*U}px Rubik`;x.fillText(ws[0],a+70*U,b+42*U,mw);if(ws[1])x.fillText(ws[1],a+70*U,b+59*U,mw)}else{x.font=`${20*U}px Disp`;x.fillText('Thanks!',a+72*U,b+44*U)}
    /* melt bar and the eat button state */
    const mw=Math.min(150*U,W*.36),mx=W-mw-12;x.fillStyle='rgba(74,20,44,.55)';rr(x,mx,12,mw,18*U,9*U);x.fill();const f=clamp(melt/100,0,1);if(f>.05){x.fillStyle=f>.5?'#5fd0c0':f>.25?'#ffc23a':'#ff5a3c';rr(x,mx+3,15,(mw-6)*f,18*U-6,6*U);x.fill()}
    x.font=`600 ${14*U}px Rubik`;x.textAlign='right';const s=eat>0?'Brain freeze '+Math.ceil(eat):'Tap to eat one';const tw=x.measureText(s).width+18;x.fillStyle=eat>0?'rgba(60,120,160,.75)':'rgba(74,20,44,.55)';rr(x,W-12-tw,12+24*U,tw,24*U,12*U);x.fill();x.fillStyle='#fff';x.fillText(s,W-21,12+41*U)}
  fx(x,dt,W);x.restore()}
const size=()=>{const o=G.W;G=fit(c);U=clamp(Math.min(G.W/390,G.H/640),.6,1.5);bg=null;SP.length=0;cx=cx/o*G.W;tx=tx/o*G.W;for(const f of falls)f.x=f.x/o*G.W};size();new ResizeObserver(size).observe(c);document.fonts.load('20px Disp').then(()=>{bg=null});stat('best',best(0).toLocaleString());
Object.assign(window.T=window.T||{},{step,clean(){P.length=FL.length=0},g:()=>({on,score,served,melt:Math.round(melt),n:tower.length,elapsed:Math.round(elapsed),th}),set(t,e){tower=t.map(k=>({k,o:0,p:0}));elapsed=e;served=20},gull(){gullT=-1},
 bot(sk){/* catches scoops that match the top one or the order, dodges crabs */const tp=topPos();const f=falls.filter(q=>q.y<tp[1]).sort((a,b)=>b.y-a.y)[0];if(!f)return;const top=tower.length?tower[tower.length-1].k:-1,want=f.k!==CRAB&&(f.k===top||f.k===WILD||top<0||(tower.length<6&&!(tower.length>1&&tower[tower.length-2].k===top)));if(f.b==null)f.b=rand(-1,1)*(1-sk)*RAD()*1.6;if(want){tx=clamp(f.x+f.b-(tp[0]-cx),RAD(),G.W-RAD())}else if(Math.abs(f.x-tp[0])<RAD()*2.2)tx=clamp(cx+(cx>f.x?1:-1)*RAD()*2.4,RAD(),G.W-RAD());if(tower.length>6&&eat<=0)lick()}});
run(dt=>{step(dt);draw(dt)});
}
