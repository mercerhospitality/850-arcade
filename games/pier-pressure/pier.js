/* Pier Pressure: drop a line, dodge on the way down, grab everything on the way up. */
const SLUG='pier-pressure';
Object.assign(POSE,{sit:{l:-8,an:[50,88],af:[62,98],ln:[84,6],lf:[92,16],w:112},situp:{l:-20,an:[96,140],af:[104,146],ln:[84,6],lf:[92,16],w:168,ouch:1}});
const SONGS850={calm:{bpm:96,swing:.2,bass:'D2 . . . A2 . . . B2 . . . F#2 . . . G2 . . . D2 . . . G2 . . . A2 . . .',lead:'F#5 . . . . . E5 . D5 . . . . . . . B4 . . . D5 . . . E5 . . . . . . .',arp:'D4 F#4 A4 F#4',drums:'k..hh..hs..hh..h',wave:'triangle'},
 reel:{bpm:156,bass:'D2 D3 D2 D3 D2 D3 D2 D3 B1 B2 B1 B2 B1 B2 B1 B2 G1 G2 G1 G2 G1 G2 G1 G2 A1 A2 A1 A2 A1 A2 C#2 C#3',lead:'D5 . F#5 . A5 . . F#5 . . D5 . E5 . F#5 . D5 . B4 . D5 . . F#5 . . B5 . A5 . F#5 . G5 . . B5 . . D6 . . B5 . A5 . . . . E5 . . A5 . . C#6 . B5 . A5 . . E5 . . .',arp:'D4 A4',drums:'k.hhs.hhk.hks.hh'}};
/* the locals: name, pounds, depth in feet, looks. l length, h height, c back, b belly, s shape */
const FISH=[
 {k:'pin',n:'Pinfish',lb:1,a:0,z:140,l:14,h:8,c:'#c9b45a',b:'#e8eef0',p:'v'},
 {k:'mullet',n:'Mullet',lb:3,a:0,z:200,l:22,h:8,c:'#7f95a5',b:'#e4ecee',p:'l'},
 {k:'cat',n:'Hardhead catfish',lb:2,a:40,z:240,l:20,h:9,c:'#6b7480',b:'#d8dcd8',w:1},
 {k:'trout',n:'Speckled trout',lb:5,a:60,z:300,l:26,h:9,c:'#8a9a8a',b:'#f2efe0',p:'d'},
 {k:'red',n:'Redfish',lb:8,a:110,z:380,l:28,h:11,c:'#d8803a',b:'#f6dcc0',p:'e'},
 {k:'trig',n:'Triggerfish',lb:9,a:180,z:480,l:22,h:17,c:'#7a7a90',b:'#a8a8b8',p:'v',tri:1},
 {k:'snap',n:'Red snapper',lb:14,a:220,z:620,l:29,h:15,c:'#e8433a',b:'#ffb0a0',f:1},
 {k:'lion',n:'Lionfish',lb:6,a:300,z:700,l:24,h:15,c:'#c8442e',b:'#fff1dc',p:'v',sp:1,bonus:1},
 {k:'cuda',n:'Barracuda',lb:22,a:380,z:850,l:46,h:9,c:'#6a8a9a',b:'#e8f0f2',p:'v',j:1,v:70},
 {k:'jack',n:'Amberjack',lb:32,a:450,z:1000,l:40,h:15,c:'#a88a4a',b:'#efe6c8',p:'l',v:52},
 {k:'group',n:'Goliath grouper',lb:90,a:650,z:1300,l:58,h:30,c:'#7a6a3a',b:'#c8b888',p:'d',v:16,j:1},
 {k:'tuna',n:'Yellowfin',lb:75,a:900,z:1700,l:50,h:20,c:'#2a4a8a',b:'#e8eef4',f:1,yf:1,v:95},
 {k:'sword',n:'Swordfish',lb:140,a:1200,z:2300,l:62,h:18,c:'#3a4a7a',b:'#c8d0e0',bill:1,f:1,v:70},
 {k:'squid',n:'Giant squid',lb:210,a:1600,z:3000,sq:1,v:20,l:60,h:20,c:'#c84a6a',b:'#f0a0b0'},
 {k:'angler',n:'Something with a light',lb:120,a:1800,z:9999,l:36,h:26,c:'#4a3a5a',b:'#6a5a7a',lamp:1,j:1,v:18},
 {k:'oar',n:'Oarfish',lb:260,a:2300,z:9999,l:100,h:9,c:'#c9d2e8',b:'#f0f4ff',f:1,crest:1,v:26}];
const JUNK=[{k:'flip',n:'One flip-flop',lb:0,j:1},{k:'plate',n:'License plate',lb:1},{k:'phone',n:'Somebody’s phone',lb:0},{k:'tire',n:'Tire',lb:20},{k:'chairj',n:'A lawn chair',lb:6},{k:'chest',n:'Pirate chest',lb:300}];
const UP=[{k:'len',n:'Longer line',d:'Deeper water, stranger fish.',c:[40,130,360,900,2200,5000]},{k:'str',n:'Stronger rod',d:'Haul up more fish at once.',c:[30,100,280,750,1800,4000]},{k:'bait',n:'Tougher bait',d:'Shrug off one more bump going down.',c:[50,160,420,1000,2400,5200]},{k:'net',n:'Bigger net',d:'Easier catches in the air.',c:[25,80,220,600,1500,3400]}];
const DEPTH=[180,340,620,1000,1600,2300,3200],CAP=[8,12,17,23,30,38,50],PF=9;/* px per foot at the top, squeezed deeper down */
const y2ft=y=>y<=0?0:y/PF*(1+y/9000),MAXY=ft=>{let a=0,b=20000;for(let i=0;i<30;i++){const m=(a+b)/2;y2ft(m)<ft?a=m:b=m}return a};
let save=Object.assign({cash:0,up:{len:0,str:0,bait:0,net:0},log:{},n:0,deep:0,who:3},store('pier')||{}),S=null;const keep=()=>store('pier',save);
function fishSpr(f,i){return pix('fi'+f.k+i,f.l+(f.bill?60:26),f.h+(f.lamp||f.sp||f.sq?34:20),x=>{const L=f.l/2,H=f.h/2,t=i?3:-3;
  if(f.sq){for(let q=0;q<6;q++)line(x,[[4,q*2.4-6],[18,(q-2.5)*3.4+t],[28,(q-2.5)*5-t]],3.4,OL);for(let q=0;q<6;q++)line(x,[[4,q*2.4-6],[18,(q-2.5)*3.4+t],[28,(q-2.5)*5-t]],1.8,f.b);poly(x,[[6,-9],[-16,-8],[-30,0],[-16,8],[6,9]],f.c,1);poly(x,[[-18,-7],[-28,-13],[-30,0],[-28,13],[-18,7]],f.c,1);oval(x,2,-3,4,4,'#fff',0,1);bx(x,2,-5,2,4,'#111');return}
  poly(x,[[-L+3,0],[-L-8,-H*.9+t],[-L-4,0],[-L-8,H*.9+t]],f.yf?'#ffd23f':shade(f.c,-.15),1);
  if(f.sp)for(let q=-3;q<4;q++)line(x,[[q*3,-H*.6],[q*4-3,-H-9]],1.6,q%2?'#fff1dc':f.c);
  if(f.f)poly(x,[[-L*.3,-H+1],[0,-H-6],[L*.35,-H+2]],f.yf?'#ffd23f':shade(f.c,-.2),1);if(f.tri){poly(x,[[-L*.5,-H+3],[-L*.6,-H-6],[L*.1,-H+2]],shade(f.c,-.2),1);poly(x,[[-L*.5,H-3],[-L*.6,H+6],[L*.1,H-2]],shade(f.c,-.2),1)}
  if(f.bill)line(x,[[L-6,-1],[L+26,-3]],3.4,OL),line(x,[[L-6,-1],[L+26,-3]],1.6,'#8a9ac0');
  const body=()=>{x.beginPath();x.ellipse(0,0,L,H,0,0,7)};body();x.lineWidth=2;x.strokeStyle=OL;x.stroke();x.save();body();x.clip();bx(x,-L,-H,L*2,H*2,f.c);oval(x,2,H*.75,L,H*.8,f.b);
  if(f.p==='v')for(let q=-L+5;q<L-6;q+=5)bx(x,q,-H,2,H*1.3,shade(f.c,-.35));if(f.p==='l')bx(x,-L,-1,L*2,1.6,f.k==='jack'?'#ffd23f':shade(f.c,-.25));if(f.p==='d'){const R=rng(5);for(let q=0;q<L;q++)bx(x,-L+R()*L*1.6,-H+R()*H*1.2,f.k==='group'?3:1.6,f.k==='group'?2.4:1.6,shade(f.c,-.4))}x.fillStyle='rgba(255,255,255,.3)';x.fillRect(-L*.5,-H*.7,L,1.4);x.restore();
  if(f.p==='e')oval(x,-L+5,-2,2.4,2.4,'#1c1826');if(f.crest){for(let q=0;q<9;q++)bx(x,-L*.6+q*L*.17,-H-3,3,3,'#e8433a');line(x,[[L-6,-4],[L+2,-13]],2,'#e8433a')}
  poly(x,[[L*.1,1],[-L*.15,H*.8+t*.4],[L*.3,H*.3]],shade(f.c,-.25),0);const r0=f.k==='group'||f.lamp?3.4:2.2;oval(x,L*.62,-H*.25,r0,r0,'#fff',0,1);bx(x,L*.62,-H*.25-1.2,1.6,2.4,'#111');if(f.j){line(x,[[L*.98,H*.1],[L*.5,H*.42]],1.6,OL);for(let q=0;q<3;q++)poly(x,[[L*.6+q*3,H*.3-q],[L*.66+q*3,H*.3+3],[L*.72+q*3,H*.26-q]],'#fff')}
  if(f.w)for(const q of[-3,1])line(x,[[L-3,1],[L+5,4+q]],1,'#2a2834');if(f.lamp){line(x,[[2,-H],[10,-H-9],[17,-H-4]],1.8,'#8a7a9a');oval(x,18,-H-2,3.4,3.4,'#a8ffea',0,0)}})}
const JS={flip:x=>{oval(x,0,0,10,4.6,'#18b0a4',0,1);line(x,[[7,0],[0,-3],[0,3]],1.6,'#fff')},plate:x=>{bx(x,-13,-7,26,14,OL);bx(x,-12,-6,24,12,'#f4f8ff');x.font='400 8px Bungee,sans-serif';x.textAlign='center';x.fillStyle='#2f9148';x.fillText('850',0,3)},phone:x=>{bx(x,-5,-9,10,18,OL);bx(x,-4,-7,8,13,'#5fd0f0');line(x,[[-3,-6],[1,0],[-2,5]],1,'#fff')},tire:x=>{oval(x,0,0,12,12,'#2a2834',0,1);oval(x,0,0,5.6,5.6,'#6a7488',0,1);for(let i=0;i<8;i++)bx(x,Math.cos(i*.785)*10-1,Math.sin(i*.785)*10-1,2,2,'#4a4858')},chairj:x=>{line(x,[[-9,-12],[-4,3],[10,4]],4,OL);line(x,[[-9,-12],[-4,3],[10,4]],2.4,'#17b3a6');line(x,[[-4,3],[-7,12]],2,'#c9d2d8');line(x,[[9,4],[11,12]],2,'#c9d2d8')},chest:x=>{bx(x,-15,-9,30,20,OL);bx(x,-14,-1,28,11,'#8a5a30');bx(x,-14,-8,28,6,'#a8733e');bx(x,-14,-3,28,3,'#ffd23f');bx(x,-3,-4,6,7,'#ffe66b');oval(x,-8,-9,3,2,'#ffd23f');oval(x,5,-10,3,2,'#ffd23f')}};
const itemSpr=(f,i)=>JS[f.k]?pix('jk'+f.k,34,30,JS[f.k]):fishSpr(f,i|0);
const SHARK=i=>pix('shark'+i,96,46,x=>{const t=i?4:-4;poly(x,[[-34,0],[-46,-14+t],[-41,0],[-45,10+t]],'#5f7080',1);poly(x,[[-6,-9],[2,-21],[10,-9]],'#5f7080',1);oval(x,0,0,36,10,'#6f8292',0,1);oval(x,4,5,30,5,'#e4ecee');poly(x,[[2,5],[-8,17],[14,7]],'#5f7080',1);poly(x,[[20,3],[36,0],[24,9]],'#8a1c2a',1);for(let q=0;q<4;q++)poly(x,[[21+q*3.4,3-q*.6],[23+q*3.4,6.4-q*.6],[24.6+q*3.4,2.4-q*.6]],'#fff');bx(x,20,-5,3,3,'#111');for(let q=0;q<3;q++)bx(x,8+q*3,-3,1.2,5,'#4a5866')});
const JELLY=i=>pix('jel'+i,40,46,x=>{for(let q=-2;q<3;q++)line(x,[[q*4,2],[q*4+(i?3:-3),10],[q*4-(i?2:-2),18]],1.8,'#ff9cc2');x.beginPath();x.ellipse(0,0,13,i?12:10,0,Math.PI,0);x.closePath();x.lineWidth=2;x.strokeStyle=OL;x.stroke();x.fillStyle='#ff6fa3';x.fill();oval(x,-4,-5,4,2.4,'#ffd0e4')});
const TURT=i=>pix('turt'+i,64,40,x=>{const t=i?6:-6;poly(x,[[8,0],[14,14+t],[2,6]],'#5aa044',1);poly(x,[[-10,2],[-20,10-t*.6],[-14,0]],'#5aa044',1);oval(x,22,-3,7,5.6,'#7ac05a',0,1);bx(x,24,-6,2,3,'#111');oval(x,0,-2,17,10,'#8a6a3a',0,1);for(const[a,b]of[[-7,-4],[1,-6],[8,-3],[-2,1]])oval(x,a,b,3.4,2.6,'#c09a56')});
/* ---- a cast ---- */
const WW=()=>200,/* the lane is the same width on every screen */X0=()=>(SCR.VW-WW())/2;
function cast(){const lim=MAXY(DEPTH[save.up.len]);S={st:'ready',t:0,y:0,x:WW()/2,tx:WW()/2,sp:0,lim,cap:CAP[save.up.str],bait:save.up.bait+1,E:[],C:[],next:120,shield:0,zap:0,haul:0,cnt:0,fly:null,miss:0,combo:0,cam:0,got:{},fresh:[],lost:0,rec:null,maxd:0};for(const f of save.n?[]:[1])S.tut=1;play();Music.play(SONGS850.calm);save.n++}
const inDepth=(ft)=>FISH.filter(f=>ft>=f.a&&ft<=f.z);
function spawnTo(y){while(S.next<y&&S.next<S.lim+160){const ft=y2ft(S.next),W=WW(),R=Math.random(),d=Math.random()<.5?1:-1,x=rand(0,W);const L=inDepth(ft);if(R<.06&&ft>130)S.E.push({k:'jelly',x,y:S.next,vx:d*8,t:rand(0,9)});else if(R<.1&&ft>260)S.E.push({k:'shark',x,y:S.next,vx:d*rand(60,90),t:0});else if(R<.125&&ft>90&&ft<900)S.E.push({k:'turtle',x,y:S.next,vx:d*24,t:0});else if(R<.185){const j=JUNK[Math.random()<.08&&ft>400?5:Math.random()*5|0];S.E.push({k:'f',f:j,x,y:S.next,vx:0,t:0})}
   else{const f=L[Math.min(L.length-1,Math.random()*L.length|0)]||FISH[0],n=f.lb<6?2+(Math.random()*2|0):f.lb<20&&Math.random()<.4?2:1,v=d*(f.v||30)*rand(.7,1.3);for(let i=0;i<n;i++)S.E.push({k:'f',f,x:x-d*i*(f.l+6),y:S.next+(i%2)*9,vx:v,t:rand(0,5)})}
   S.next+=rand(26,44)*(1+S.next/15000)*(S.next<500?1.6:1)}}
function startReel(why){S.st='up';S.t=0;S.shield=.3;Music.stop();Music.play(SONGS850.reel);SFX.go();banner(why,'Now grab everything');buzz(30);S.maxd=y2ft(S.y);save.deep=Math.max(save.deep,Math.round(S.maxd))}
function hook(e){if(S.C.length>=S.cap){/* a full rod still trades up for something heavier */const lo=S.C.reduce((a,b)=>b.f.lb<a.f.lb?b:a);if(e.f.lb>lo.f.lb){e.dead=1;lo.f=e.f;SFX.pick();buzz(10);float(X0()+S.x,hy()-16,'TRADED UP: '+e.f.n,'#5fd0f0',14,1);if(!save.log[e.f.k]&&!S.fresh.includes(e.f))S.fresh.push(e.f);return}if(!(S.full>0)){S.full=1.4;float(X0()+S.x,hy()-24,'ROD’S FULL','#ff8a5c',16)}return}const f=e.f;e.dead=1;S.C.push({f,o:rand(-14,14),q:rand(-10,10),r:rand(-.4,.4),y:S.y+8});S.combo++;SFX.pick();buzz(10);float(X0()+S.x,hy()-14,f.n+(f.lb?' '+f.lb+' lb':''),f.lb>70?'#ffd23f':'#fff',f.lb>70?19:13,.9);if(!save.log[f.k]&&!S.fresh.includes(f))S.fresh.push(f)}
const hy=()=>S.y-S.cam+SURF();const SURF=()=>Math.max(134,Math.round(SCR.VH*.4));
function step(d){S.t+=d;const W=WW();if(S.full>0)S.full-=d;
  if(S.st==='ready'){if(took('p')||took('j')||took('k'))drop();return}
  if(S.st==='air')return air(d);
  S.zap=Math.max(0,S.zap-d);S.shield=Math.max(0,S.shield-d);if(IN.x)S.tx=clamp(S.tx+IN.x*230*d,8,W-8);if(!S.zap)S.x+=clamp((S.tx-S.x)*12*d,-420*d,420*d);
  const dn=S.st==='down',deep=1+S.y/3800;
  if(dn){const v=(IN.y>.5||S.fast?1.25:1)*Math.min(330,125*deep);S.sp+=(v-S.sp)*d*3;S.y+=S.sp*d;if(S.y>=S.lim){S.y=S.lim;startReel('End of the line')}}
  else{const v=-Math.min(300,(S.ride>0?230:S.C.length>=S.cap?150:112)*deep*(S.t<.5?S.t*2:1));S.ride=Math.max(0,(S.ride||0)-d);S.sp+=(v-S.sp)*d*4;S.y+=S.sp*d;if(S.y<=6){S.y=0;return surface()}}
  spawnTo(S.y+440);S.cam+=(S.y+(SCR.VH<300?(dn?1:-.4)*Math.min(56,S.y*.3):0)-S.cam)*Math.min(1,d*8);S.cam=Math.max(0,S.cam);
  for(const e of S.E){e.t+=d;e.x+=e.vx*d;if(e.k==='shark'&&!dn&&S.C.length&&Math.abs(e.y-S.y)<90){e.vx+=Math.sign(S.x-e.x)*120*d;e.vx=clamp(e.vx,-120,120);e.y+=Math.sign(S.y+14-e.y)*18*d}const m=e.f?e.f.l||20:40;if(e.x<-m){e.x=W+m}if(e.x>W+m){e.x=-m}
    const r=e.k==='f'?Math.max(9,(e.f.l||18)*.42):e.k==='shark'?26:e.k==='turtle'?20:13,ry=e.k==='f'?Math.max(7,(e.f.h||16)*.5):e.k==='shark'?13:12;if(Math.abs(e.x-S.x)<r+5&&Math.abs(e.y-S.y)<ry+6){
      if(e.k==='turtle'){if(!e.done){e.done=1;S.shield=2.2;if(!dn)S.ride=1.6;SFX.eat();float(X0()+S.x,hy()-20,'TURTLE TAXI','#a8ff9a',19,1.2)}}
      else if(S.shield>0){if(!dn&&e.k==='f')hook(e)}
      else if(e.k==='jelly'){e.dead=1;S.zap=.9;S.shield=1.1;SFX.crash();buzz(60);UI.shake=.6;float(X0()+S.x,hy()-20,'ZAP','#ff9cc2',24);if(dn)bump()}
      else if(e.k==='shark'){S.shield=1.4;SFX.slam();buzz(80);UI.shake=1;if(dn)startReel('SHARK');else{const n=Math.ceil(S.C.length/3);S.C.splice(-n);S.lost+=n;float(X0()+S.x,hy()-20,n?'SHARK TAX -'+n:'CHOMP','#ff5d4a',24,1.3);burst(X0()+S.x,hy()+16,['#fff','#ff5d4a','#8fb0c0'],20,150,60)}}
      else if(dn){if(e.f.lb===0){hook(e)}else bump(e)}else hook(e)}
    if(e.y<S.y-SCR.VH&&dn&&false)e.dead=1}
  S.E=S.E.filter(e=>!e.dead);S.C.forEach((c,i)=>{c.y+=((S.y+8+i*3.2)-c.y)*Math.min(1,d*(14-i*.18))})}
function bump(e){if(S.bait>0){S.bait--;S.shield=.9;SFX.hit();float(X0()+S.x,hy()-20,'BAIT HELD','#ffd23f',17);if(e)e.vx*=-2.5}else{if(e)hook(e);startReel(e?'Fish on!':'Line’s shocked')}}
function drop(){S.st='down';S.t=0;SFX.whoosh();setTimeout(()=>SFX.wash(),150);buzz(20)}
/* everything flies out of the water; tap it into the cooler before a pelican gets it */
function surface(){S.st='air';S.t=0;S.cam=0;S.E=[];Music.stop();S.fly=S.C.map((c,i)=>({f:c.f,at:.35+i*Math.min(.24,5.5/S.C.length),x:0,y:0,vx:0,vy:0,r:0,s:0}));S.combo=0;if(!S.C.length)return finish();SFX.wash();for(let i=0;i<3;i++)burst(X0()+S.x,SURF(),['#fff','#8fe0ff','#5fd0f0'],20,220);UI.shake=1;banner('Tap them!','Before the pelicans do')}
function air(d){const G=470;for(const p of S.fly){if(S.t<p.at)continue;if(!p.s){p.s=1;p.x=clamp(S.x,30,WW()-30)+rand(-16,16);p.y=0;const H=SURF()-44;p.vy=-Math.sqrt(2*G*rand(H*.6,H*.98));p.vx=(rand(64,WW()-20)-p.x)/(-2*p.vy/G);p.vr=rand(-7,7);tone(rand(300,500),900,.1,'sine',.12)}
    if(p.s===1){p.vy+=G*d;p.x+=p.vx*d;p.y+=p.vy*d;p.r+=p.vr*d;if(p.y>4&&p.vy>0){p.s=3;S.combo=0;S.miss++;burst(X0()+p.x,SURF(),['#8fe0ff','#fff'],8,90);tone(260,120,.15,'sine',.15)}}
    if(p.s===2){p.k+=d*3.4;if(p.k>=1)p.s=4}}
  if(IN.hold.j||IN.hold.p||IN.hold.k){const c=S.fly.filter(p=>p.s===1&&p.vy>-60).sort((a,b)=>b.y-a.y)[0];if(c&&S.t-(S.kt||0)>.18){S.kt=S.t;grab(c)}}
  /* a pelican crosses now and then and takes one */if(!S.pel&&S.fly.length>5&&S.t>1.6&&Math.random()<d*.5)S.pel={x:-30,y:-rand(60,SURF()-60),d:1};if(S.pel){S.pel.x+=95*d;for(const p of S.fly)if(p.s===1&&!S.pel.f&&Math.hypot(p.x-S.pel.x-14,p.y-S.pel.y)<20){p.s=5;S.pel.f=p.f;S.miss++;SFX.squawk();float(X0()+p.x,SURF()+p.y,'THIEF!','#ff8a5c',18)}if(S.pel.x>WW()+60)S.pel=S.t<S.fly.length*.2?null:{x:9999}}
  if(S.fly.every(p=>p.s>2)&&S.fly.length){S.done=(S.done||0)+d;if(S.done>.8)finish()}}
function grab(p){p.s=2;p.k=0;p.x0=p.x;p.y0=p.y;S.combo++;S.cnt++;const v=p.f.lb*(S.combo>=10?2:S.combo>=5?1.5:1);S.haul+=v;S.got[p.f.k]=(S.got[p.f.k]||0)+1;if(!S.rec||p.f.lb>S.rec.lb)S.rec=p.f;tone(420+S.combo*40,760+S.combo*50,.09,'square',.12);buzz(12);const a=X0()+p.x,b=SURF()+p.y;burst(a,b,['#fff','#8fe0ff','#ffd23f'],7,110);float(a,b-8,p.f.lb?Math.round(v)+' lb':p.f.n,v>70?'#ffd23f':'#fff',v>70?24:16);if(S.combo===5)banner('Hot hands','x1.5');if(S.combo===10)banner('On fire','x2')}
function swipe(x,y){if(S.st!=='air')return;const r=20+save.up.net*3.4;for(const p of S.fly)if(p.s===1&&Math.hypot(X0()+p.x-x,SURF()+p.y-y)<r+(p.f.l||18)*.25)grab(p)}
let dg=null;function down(x,y){if(S.st==='ready')return drop(),dg=[x,S.tx];if(S.st==='air')return swipe(x,y);dg=[x,S.tx]}function movep(x,y){if(S.st==='air')return swipe(x,y);if(dg)S.tx=clamp(dg[1]+(x-dg[0])*1.25,8,WW()-8)}
/* ---- drawing ---- */
const DC=['#2aa7c8','#1c7fae','#155a94','#123f78','#0f2a5a','#0c1a40','#080f28','#050818'];
function water(y){const f=y2ft(Math.max(0,y));const st=[0,120,300,560,900,1400,2100,3000];let i=0;while(i<6&&f>st[i+1])i++;return mixc(DC[i],DC[i+1],clamp((f-st[i])/(st[i+1]-st[i]),0,1))}
function rock(g,x,y,w,h,k,c,c2){for(let i=0;i<h;i+=4){const q=Math.sin((y+i)*.05+k)*6+Math.sin((y+i)*.13+k*2)*4+10;box(g,k?x+w-q-4:x,i+0,q+4,4,c);box(g,k?x+w-q-4:x+q+2,i,2,4,c2)}}
/* reef walls either side of the lane on a wide screen */
function reef(g,x0,ww,W,HH,top,wl){for(let y=top-((top-wl)%4);y<HH;y+=4){const d=y-wl,q=Math.max(0,Math.min(x0,x0-10-Math.sin(d*.045)*5-Math.sin(d*.13+2)*4)),r=Math.max(0,Math.min(x0,x0-10-Math.sin(d*.05+3)*5-Math.sin(d*.11)*4)),b=(d/4|0)*7919%23,c=mixc(water(d),'#0a1428',.55),e=mixc(water(d),'#8fd0c8',.22);
    box(g,0,y,q,4,c);box(g,q-2,y,2,4,e);box(g,W-r,y,r+1,4,c);box(g,W-r,y,2,4,e);if(b<9&&q>14){box(g,q*(.1+b*.09),y,7,2,e);box(g,W-r*(.1+b*.09),y,7,2,e)}}
  const T=UI.t,first=Math.floor((top-wl)/90);for(let i=first;i<first+7;i++)for(const s of[0,1]){const y=i*90+s*40+wl+30;if(y<top+40||i<0||x0<34)continue;const x=s?W-x0*(.3+(i*37%40)/100):x0*(.3+(i*53%40)/100),c=['#ff6fa3','#ffb52e','#39d08a','#a06ae0'][(i+s)%4];g.globalAlpha=.75;for(let j=0;j<9;j++)box(g,x+Math.sin(T*1.4+j*.5+i)*j*.5-2,y-j*4,4-j*.3,4,c);g.globalAlpha=1}}
function draw(g){const W=SCR.VW,HH=SCR.VH,sf=SURF(),cam=S?S.cam:0,wl=sf-cam;
  if(wl>0){const k='sky|'+W+'|'+HH;if(!PIXC[k]){const c=mk(W,HH);skyBands(c.getContext('2d'),W,HH,['#3a5aa8','#e88a8a','#ffd08a'],sf);disc(c.getContext('2d'),W*.78,sf-30,18,'#fff0b0');PIXC[k]=c}g.drawImage(PIXC[k],0,-cam);for(let i=0;i<4;i++)cloud(g,((i*110+UI.t*4)%(W+90))-50,40+i%3*22-cam,10,'#ffd8c8','#e8a8a8')}
  for(let y=Math.max(0,wl);y<HH;y+=6)box(g,0,y,W,6,water(y-wl));const T=UI.t;
  /* shafts of light, bubbles, and things on the way down */if(cam<1500){g.globalAlpha=.1*(1-cam/1500);for(let i=0;i<5;i++)poly(g,[[i*70-20,Math.max(0,wl)],[i*70+8,Math.max(0,wl)],[i*70-30+Math.sin(T*.4+i)*12,HH],[i*70-80+Math.sin(T*.4+i)*12,HH]],'#fff');g.globalAlpha=1}
  for(let i=0;i<16;i++){const y=((i*61-T*22-cam*.7)%HH+HH)%HH;if(y>wl)box(g,(i*47+Math.sin(T+i)*5)%W,y,1+i%2,1+i%2,'rgba(220,245,255,.45)')}
  const x0=S?X0():(W-WW())/2,ww=WW();if(W>ww+10)reef(g,x0,ww,W,HH,Math.max(0,wl),wl)
  /* wreck and sea floor marks at set depths */for(const[ft,fn]of MARK){const y=MAXY(ft)-cam+sf;if(y>-120&&y<HH+120)fn(g,x0,y,ww)}
  /* pier */const py=wl-46;if(wl>-420){for(const a of[8,56]){box(g,x0+a,py+6,9,420,'#5a3e28');box(g,x0+a,py+6,3,420,'#7a5636');for(let i=0;i<14;i++)if(py+60+i*26>wl)box(g,x0+a-1,py+60+i*26,11,4,'#4a7a5a')}}
  if(wl>-10){box(g,0,py,x0+88,8,'#a8784a');box(g,0,py,x0+88,2,'#c8985a');box(g,0,py+8,x0+88,3,'#5a3e28');const up=S&&(S.st==='air'||S.st==='up'),c=ROSTER[save.who];putSprite(g,c,up?'situp':'sit',null,x0+58,py+21,1);
    const rx=x0+(up?104:112),ry=py-(up?66:42);line(g,[[x0+(up?80:80),py-(up?36:26)],[rx,ry]],3,OL);line(g,[[x0+80,py-(up?36:26)],[rx,ry]],1.4,'#e8b86a');SMASH.cooler.draw(g,x0+22|0,py|0);S&&(S.rod=[rx,ry+cam]);if(!S)line(g,[[rx,ry],[x0+ww*.62,wl]],1,'#fff')}
  if(wl>-6)for(let i=-1;i<W/14+1;i++)box(g,i*14+Math.sin(T*2+i)*3,wl-1+Math.sin(T*2.4+i*.8)*1.5,9,2,'#d8f6ff');
  if(!S)return;
  for(const e of S.E){const x=x0+e.x,y=e.y-cam+sf;if(y<-40||y>HH+40)continue;const i=(e.t*(e.k==='jelly'?2:5)|0)%2;
    if(e.k==='f'){if(e.f.lamp||e.f.crest){g.globalAlpha=.16;disc(g,x+(e.vx<0?-1:1)*17|0,y-14|0,26,'#a8ffea');g.globalAlpha=1}put(g,itemSpr(e.f,i),x,y+Math.sin(e.t*2)*1.5,{f:e.vx<0})}
    else put(g,e.k==='shark'?SHARK(i):e.k==='turtle'?TURT(i):JELLY(i),x,y,{f:e.vx<0&&e.k!=='jelly'})}
  if(S.st!=='air'&&S.st!=='ready'){const x=x0+S.x,y=hy(),r=S.rod||[x0+112,0];g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=1;g.beginPath();g.moveTo(r[0],r[1]-cam);if(cam>150)g.moveTo(x,-5);else g.lineTo(x,Math.max(wl,0));g.lineTo(x,y-8);g.stroke();
    S.C.forEach((c,i)=>{put(g,itemSpr(c.f,(T*8+i|0)%2),x+c.o*Math.min(1,.4+i*.05),c.y-cam+sf+10+c.q*.3,{r:1.57*-1+c.r+Math.sin(T*9+i)*.2})});
    put(g,pix('lure',18,26,q=>{line(q,[[0,-10],[0,3],[3,7],[6,4]],3.6,OL);line(q,[[0,-10],[0,3],[3,7],[6,4]],1.8,'#e8eef4');oval(q,0,-5,4,5,'#ff5d4a',0,1);bx(q,-3,-6,6,2,'#fff')}),x,y);if(S.shield>0){g.strokeStyle=(T*12|0)%2?'#fff':'#a8ff9a';g.lineWidth=1.5;g.beginPath();g.arc(x,y,15,0,7);g.stroke()}if(S.zap>0)for(let i=0;i<4;i++)box(g,x+rand(-14,14),y+rand(-14,14),3,2,'#ffe66b')}
  if(y2ft(cam)>700&&S.st!=='air'){/* lamp light in the deep */const a=clamp((y2ft(cam)-700)/900,0,.5),x=x0+S.x,y=hy();for(let r0=0;r0<HH;r0+=8){const dy=Math.abs(r0-y);const w=dy<96?Math.sqrt(96*96-dy*dy):0;g.fillStyle=`rgba(2,4,14,${a})`;g.fillRect(0,r0,Math.max(0,x-w|0),8);g.fillRect(x+w|0,r0,W,8)}}
  if(S.st==='air'){for(const p of S.fly){if(p.s===1)put(g,itemSpr(p.f,(T*10|0)%2),x0+p.x,sf+p.y,{r:p.r});if(p.s===2){const k=p.k;put(g,itemSpr(p.f,0),lerp(x0+p.x0,x0+22,k),lerp(sf+p.y0,py-14,k)-Math.sin(k*3.14)*34,{r:k*9,s:1-k*.5})}}if(S.pel&&S.pel.x<999){put(g,pix('pelF'+((T*6|0)%2),60,44,x=>{const i=(T*6|0)%2;poly(x,[[-2,-2],[i?-14:-12,i?-20:16],[i?-24:-22,i?-16:12],[-10,2]],'#6f5f50',1);oval(x,0,2,13,6,'#a08e7a',0,1);line(x,[[10,0],[13,-8]],5,OL);line(x,[[10,0],[13,-8]],3.4,'#f4eedd');poly(x,[[13,-12],[29,-6],[26,0],[14,-6]],'#f0a53a',1);oval(x,12,-9,4.4,4.4,'#f4eedd',0,1);bx(x,13,-10,2,2,'#111')}),x0+S.pel.x,sf+S.pel.y);if(S.pel.f)put(g,itemSpr(S.pel.f,0),x0+S.pel.x+24,sf+S.pel.y+4,{r:1.2})}}
  drawParts(g,0)}
const MARK=[[330,(g,x,y,w)=>{for(let i=0;i<5;i++){const a=x+(i%2?w-14-i*3:8+i*3);poly(g,[[a-12,y+20],[a-6,y-6-i*3],[a,y+6],[a+6,y-10],[a+12,y+20]],['#ff8a6a','#ff5aa5','#ffd23f','#a06ae0','#39d08a'][i],1)}}],
 [560,(g,x,y,w)=>{g.save();g.translate(x+w*.5,y+50);g.rotate(-.16);g.globalAlpha=.55;for(let i=0;i<26;i++)box(g,-80+i*1.6,-34+i,150-i*2,1,'#1c3448');box(g,-30,-62,44,28,'#1c3448');box(g,-10,-88,4,28,'#1c3448');for(let i=0;i<4;i++)box(g,-50+i*28,-24,8,6,'#4a7a8a');g.restore();g.globalAlpha=1}],
 [1500,(g,x,y,w)=>{g.globalAlpha=.6;oval(g,x+w*.5,y+20,62,18,'#c9a227');box(g,x+w*.5-12,y-10,26,16,'#c9a227');g.globalAlpha=1;for(let i=0;i<4;i++)disc(g,x+w*.5-36+i*24|0,y+20|0,5,'#a8e0ff');sign(g,'S.S. YOLO',x+w*.5,y+4,8,'#1c1826')}],
 [3190,(g,x,y,w)=>{box(g,x-200,y+46,w+400,200,'#1a1626');for(let i=0;i<w;i+=11)box(g,x+i,y+40+(i*7)%9,9,14,'#2a2438');sign(g,'YOU FOUND THE BOTTOM',x+w/2,y+68,10,'#a8ffea')}]];
function hud(x){const W=SCR.W;if(S.st==='ready'){word(x,'Tap to cast',W/2,SCR.H*.62,28,'#fff');txt(x,`Line ${num(DEPTH[save.up.len])} ft   ·   Holds ${S.cap} fish`,W/2,SCR.H*.62+32,14,'#cfeaf6');if(S.tut)txt(x,'Drag to steer. Dodge going down.',W/2,SCR.H*.62+56,15,'#ffd23f');return}
  if(S.st==='air'){word(x,num(S.haul)+' lb',W/2,28,30,'#ffd23f');if(S.combo>1)word(x,S.combo+' in a row',W/2,58,16,'#5fd0f0')}
  else{word(x,num(y2ft(S.y))+' ft',W/2,26,26,'#fff');word(x,S.C.length+'/'+S.cap,W-10,22,18,S.C.length>=S.cap?'#ff8a5c':'#ffd23f','right');for(let i=0;i<S.bait;i++){x.fillStyle='#16121e';x.beginPath();x.arc(18+i*17,22,7,0,7);x.fill();x.fillStyle='#ff5d4a';x.beginPath();x.arc(18+i*17,22,5,0,7);x.fill()}
   const h=SCR.H-90;x.fillStyle='rgba(8,14,30,.5)';x.fillRect(W-9,60,4,h);x.fillStyle=S.st==='down'?'#ffd23f':'#39d08a';x.fillRect(W-12,58+h*S.y/S.lim,10,4);if(S.tut&&S.st==='down'&&S.t<4)word(x,'Dodge the fish!',W/2,SCR.H*.72,20,'#ffd23f');if(S.tut&&S.st==='up'&&S.t>2.3&&S.t<5)word(x,'Now hit them all',W/2,SCR.H*.72,20,'#ffd23f')}
  drawFloats(x,0)}
/* ---- market ---- */
function finish(){UI.st='over';const lb=Math.round(S.haul),old=best(SLUG,0),b=best(SLUG,lb),nw=lb>old&&old>0;save.cash+=lb;const fr=S.fresh.filter(f=>S.got[f.k]);for(const k in S.got)save.log[k]=(save.log[k]||0)+S.got[k];keep();shop({lb,b,nw,fr})}
const total=FISH.length+JUNK.length;
function shop(r){const seen=Object.keys(save.log).length,h=r&&(!S.cnt?'Man Feeds Fish, Goes Home':S.rec.k==='chest'?'Pirate Chest Found Under Pier':S.rec.lb>100?S.rec.n+' Pulled Up, Pier Closes Early':S.lost?'Shark Collects Its Cut':S.got.phone?'Fisherman Catches 47 Missed Calls':pickOf(['Cooler Reported Full','Local Angler Not Lying This Time','Fish Fry Tonight, Bring Chairs']));
  const o=panel(`${r?paper(h,`${S.cnt} landed, ${S.miss} got away. Reached ${num(S.maxd)} feet.${S.rec&&S.rec.lb?' Best catch: '+S.rec.n+', '+S.rec.lb+' pounds.':''}`):'<h2>Bait shop</h2>'}<div class="stats">${r?`<div class="tot">${num(r.lb)} lb<span>${r.nw?'New best!':'Best '+num(r.b)+' lb'}</span></div>`:''}<div class="tot" style="color:#ffb52e">${num(save.cash)}<span>clams to spend</span></div></div>${r&&r.fr.length?`<p>New in your logbook: ${r.fr.map(f=>f.n).join(', ')}</p>`:''}
<div class="shop">${UP.map((u,i)=>{const l=save.up[u.k],c=u.c[l];return`<button data-i="${i}" ${c==null||save.cash<c?'disabled':''}><span><b>${u.n}</b>${u.d}<span class="pips" aria-label="Level ${l} of 6">${'●'.repeat(l)+'○'.repeat(6-l)}</span></span><u>${c==null?'Max':num(c)}</u></button>`}).join('')}</div><div class="stick"><div class="row"><button class="btn" id="mn">Logbook ${seen}/${total}</button><button class="btn pri" id="go">Cast again</button></div></div>`);
  o.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const u=UP[+b.dataset.i],c=u.c[save.up[u.k]];if(c==null||save.cash<c)return;save.cash-=c;save.up[u.k]++;keep();SFX.eat();const y=o.scrollTop;shop(r);o.scrollTop=y});$('go').onclick=cast;$('mn').onclick=()=>log(r)}
function log(r){const all=FISH.concat(JUNK),o=panel(`<h2>Logbook</h2><p>${Object.keys(save.log).length} of ${total} found. Deepest line: ${num(save.deep)} ft.</p><div class="picks three">${all.map((f,i)=>`<div class="pick" style="padding-top:6px;cursor:default"><canvas data-f="${i}" width="110" height="44" style="width:100%"></canvas><b style="font-size:12px">${save.log[f.k]?f.n:'???'}</b><span>${save.log[f.k]?(f.lb?f.lb+' lb, ':'')+'caught '+save.log[f.k]:f.a?'Below '+f.a+' ft':'Keep looking'}</span></div>`).join('')}</div><div class="stick"><div class="row"><button class="btn" id="bk2">Back</button><button class="btn pri" id="go">Cast</button></div></div>`);
  o.querySelectorAll('[data-f]').forEach(c=>{const f=all[+c.dataset.f],x=c.getContext('2d'),s=itemSpr(f,0),k=Math.min(1,106/s.width,42/s.height);x.imageSmoothingEnabled=false;x.drawImage(s,55-s.width*k/2,22-s.height*k/2,s.width*k,s.height*k);if(!save.log[f.k]){x.globalCompositeOperation='source-in';x.fillStyle='#0c141e';x.fillRect(0,0,110,44)}});$('bk2').onclick=()=>r?shop(r):menu();$('go').onclick=cast}
function menu(){UI.st='menu';S=null;Music.stop();panel(`<h2>Pier Pressure</h2><p>There is something down there. There is a lot of something down there.</p><div class="how"><span><b>Going down:</b> drag to dodge. Deeper is better.</span><span><b>Coming up:</b> hit every fish you can.</span><span><b>At the top:</b> tap them into the cooler.</span></div><div class="picks">${ROSTER.map((c,i)=>`<button class="pick" id="pk${i}" aria-pressed="${i===save.who}"><canvas width="96" height="72"></canvas><b>${c.n}</b></button>`).join('')}</div><div class="stick"><div class="row">${save.n?'<button class="btn" id="sh">Bait shop</button>':''}<button class="btn pri" id="go">Go fishing</button></div></div>`);
  ROSTER.forEach((c,i)=>{const e=$('pk'+i);portrait(e.querySelector('canvas').getContext('2d'),c,0,0,96,72);e.onclick=()=>{save.who=i;keep();SFX.sel();ROSTER.forEach((_,j)=>$('pk'+j).setAttribute('aria-pressed',j===i))}});$('go').onclick=cast;if($('sh'))$('sh').onclick=()=>shop()}
const warm=()=>[...['sit','situp'].map(p=>()=>sprite(ROSTER[save.who],p,null)),...FISH.concat(JUNK).flatMap(f=>[()=>itemSpr(f,0),()=>itemSpr(f,1)]),...[0,1].flatMap(i=>[()=>SHARK(i),()=>JELLY(i),()=>TURT(i)])];
mini({warm,view:()=>[200,240,460],menu,step,draw,hud,down,move:movep,up(){dg=null},hook:{start:cast,drop,grab,FISH,UP,DEPTH,MAXY,y2ft,log,get s(){return S},save}});
