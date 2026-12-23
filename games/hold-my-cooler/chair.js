/* Hold My Cooler: a lawn chair, a giant slingshot and a man with a plan. */
const SLUG='hold-my-cooler';
Object.assign(POSE,{sit:{l:-14,an:[46,84],af:[60,96],ln:[84,14],lf:[92,26],w:120},whee:{l:-20,h:-10,an:[150,172],af:[168,190],ln:[96,60],lf:[84,44],w:120,ouch:1}});
const SONG850={bpm:148,swing:.18,bass:'E2 . . E3 . . B2 . E2 . G2 . A2 . B2 . A2 . . A3 . . E3 . A2 . C3 . B2 . D3 .',lead:'E5 . . G5 . . A5 . B5 . A5 . G5 . E5 . D5 . . E5 . . G5 . A5 . . . . . . . C6 . . B5 . . A5 . G5 . A5 . G5 . E5 . D5 . E5 . G5 . E5 . D5 . B4 . D5 . E5 .',arp:'E4 . B4 .',drums:'k.h.s.hkk.h.s.hh',wave:'sawtooth'};
const UP=[
 {k:'pow',n:'Bigger slingshot',d:'More bungee than is legal.',c:[25,90,260,650,1500,3200]},
 {k:'rok',n:'Bottle rockets',d:'One more to light mid-flight.',c:[30,110,300,750,1700,3400]},
 {k:'bou',n:'Bouncy chair',d:'Pool floats glued to the bottom.',c:[20,80,240,600,1400,3000]},
 {k:'slk',n:'Sunscreen',d:'Slide farther. Smell like coconut.',c:[20,80,220,550,1300,2800]},
 {k:'cap',n:'Bigger cooler',d:'Every bottle cap counts for more.',c:[40,140,360,900,2000,4000]}];
/* what you sit in. v is speed, wind is how much air slows you down */
const RIDE=[{n:'Lawn chair',d:'A classic.',c:0,v:1,wind:1,b:0,r:0},{n:'Party flamingo',d:'Bounces higher and flies faster.',c:2500,v:1.18,wind:.9,b:.07,r:0},{n:'Dad’s recliner',d:'Cuts right through the wind.',c:8000,v:1.36,wind:.62,b:.03,r:1},{n:'Porta-john',d:'Four extra rockets. Hold your breath.',c:20000,v:1.6,wind:.6,b:.05,r:4}];
const ride=()=>RIDE[save.ride];
/* dares: three at a time, each finished in a single flight */
const H=k=>S.hits[k]||0,GROUND=['tramp','pool','gator','house','castle','booth','ramp','truck','grill'];
const DARE=[['Fly 500 feet',()=>S.ft,500,60],['Hit 2 trampolines',()=>H('tramp'),2,60],['Do 4 flips',()=>S.tricks,4,80],['Get rolled by a gator',()=>H('gator'),1,90],['Fly 1,500 feet',()=>S.ft,1500,150],['Bounce off 2 bounce houses',()=>H('house'),2,160],['Get 100 feet up',()=>S.hi,100,160],['Hitch a ride on a plane',()=>H('plane'),1,200],['Bounce off 12 things',()=>S.bounce,12,260],['Fly 1,000 feet with no rockets',()=>S.used?0:S.ft,1000,320],['Meet 3 gators',()=>H('gator'),3,400],['Fly 5,000 feet',()=>S.ft,5000,500],['Get struck by lightning',()=>H('storm'),1,500],['Do 15 flips',()=>S.tricks,15,650],['Blow up 2 grills',()=>H('grill'),2,700],['Get 200 feet up',()=>S.hi,200,800],['Get help from 6 pelicans',()=>H('bird'),6,900],['Fly 10,000 feet',()=>S.ft,10000,1200],['Get abducted',()=>H('ufo'),1,1500],['Do 40 flips',()=>S.tricks,40,1600],['Fly 5,000 feet, skip every timeshare pitch',()=>H('booth')?0:S.ft,5000,1800],['Hit one of everything on the ground',()=>GROUND.filter(k=>H(k)).length,9,3000],['Fly 20,000 feet',()=>S.ft,20000,5000],['Fly 30,000 feet',()=>S.ft,30000,10000]];
const dares=()=>DARE.map((_,i)=>i).filter(i=>!save.dare.includes(i)).slice(0,3);
function checkDares(){for(const i of S.dares){const q=DARE[i];if(!S.did.includes(i)&&q[1]()>=q[2]){S.did.push(i);save.dare.push(i);S.caps+=q[3];put0();banner('Dare done!',q[0]+', +'+num(q[3])+' caps');SFX.win();buzz(40)}}}
const MARKS=[[0,'St. Andrews Pier'],[500,'Beach access 12'],[1200,'Somebody’s golf course'],[2500,'The swamp'],[4500,'Highway 98'],[7000,'Alabama. Technically.'],[10000,'Tennessee'],[15000,'Ohio, where the tourists come from'],[25000,'Canada, apologizing'],[40000,'The North Pole. In flip-flops.'],[60000,'Florida again, from the other side']];
const FT=7;/* world pixels per foot */
let save=Object.assign({caps:0,up:{pow:0,rok:0,bou:0,slk:0,cap:0},who:0,n:0,ride:0,own:[0],dare:[]},store('chair')||{}),S=null;
const GH=()=>SCR.VH-44,put0=()=>store('chair',save);
/* the pilot and the chair, drawn once per pose and spun as one piece */
function flier(p){const c=ROSTER[save.who];return PIXC['fl'+save.who+save.ride+p]||(PIXC['fl'+save.who+save.ride+p]=(()=>{const k=mk(120,120),g=k.getContext('2d');g.imageSmoothingEnabled=false;const ch=pix('chair',64,70,x=>{for(const o of[1,0]){const c=o?OL:'#c9d2d8',w=o?5:2.6;line(x,[[-20,-26],[-10,6],[20,8]],w,c);line(x,[[-10,6],[-14,28],[-18,28]],w,c);line(x,[[18,8],[20,28],[24,28]],w,c);line(x,[[-15,-8],[16,-8],[19,8]],w,c)}for(let i=0;i<5;i++)line(x,[[-19+i*2.1,-24+i*6.4],[-15+i*2.1,-25+i*6.4]],4,i%2?'#fff':'#17b3a6');line(x,[[-9,5],[18,7]],4,'#17b3a6');line(x,[[-3,5.4],[3,5.8]],4,'#fff');line(x,[[10,6.4],[15,6.8]],4,'#fff')});
   const R=save.ride,seat=R?SEAT[R-1]():ch;g.drawImage(seat,60-(seat.width>>1),66-(seat.height>>1)+(R?4:0));const sp=sprite(c,p,null);g.drawImage(sp,58-FX+sp.ox,92-FY+sp.oy);
   if(p==='sit'){g.drawImage(pix('cool',30,26,x=>{bx(x,-12,-6,24,16,OL);bx(x,-11,-5,22,14,'#d8332a');bx(x,-12,-10,24,6,OL);bx(x,-11,-9,22,4,'#fff');bx(x,-3,0,6,3,'#fff')}),62,46)}return k})())}
const SEAT=[()=>pix('seatF',104,84,x=>{oval(x,0,20,34,12,'#ff5aa5',0,1);oval(x,0,16,24,6,'#d83a80');oval(x,-4,14,30,5,'#ff9cc2');line(x,[[28,14],[38,-2],[34,-18],[40,-26]],12,OL);line(x,[[28,14],[38,-2],[34,-18],[40,-26]],9,'#ff6fb0');poly(x,[[42,-30],[51,-23],[42,-20]],'#ffd23f',1);poly(x,[[47,-26],[51,-23],[46,-21]],'#1c1826');bx(x,38,-30,3,3,'#1c1826');poly(x,[[-32,14],[-46,2],[-28,6]],'#ff6fb0',1)}),
 ()=>pix('seatR',92,84,x=>{poly(x,[[-36,-32],[-20,-36],[-6,8],[-20,16]],'#7a4a2c',1);poly(x,[[-32,-29],[-22,-32],[-10,6],[-18,10]],'#a0683e');bx(x,-22,6,48,18,OL);bx(x,-20,8,44,14,'#8a5634');bx(x,-20,8,44,4,'#b87a4a');poly(x,[[24,8],[42,14],[40,22],[24,18]],'#a0683e',1);bx(x,-12,-6,28,9,OL);bx(x,-10,-4,24,5,'#b87a4a');line(x,[[20,2],[26,-6]],3,OL);oval(x,27,-8,3,3,'#ffd23f',0,1);for(const a of[-16,18])bx(x,a,24,5,6,OL)}),
 ()=>pix('seatP',84,116,x=>{bx(x,-34,-50,62,96,OL);bx(x,-32,-48,58,92,'#2aa7d8');bx(x,-32,-48,12,92,'#1c7fae');bx(x,-18,-36,40,74,'#123f58');poly(x,[[-38,-48],[-30,-58],[24,-58],[32,-48]],'#f4f8ff',1);for(let i=0;i<4;i++)bx(x,-29,-40+i*5,6,2,'#0f2a3a');line(x,[[24,-34],[40,-30],[40,36],[24,40]],3,OL);poly(x,[[24,-34],[40,-30],[40,36],[24,40]],'#5fd0f0',1);bx(x,30,0,5,4,'#fff');bx(x,-26,46,10,6,OL);bx(x,12,46,10,6,OL)})];
function gap(){return rand(230,420)}
function launchPad(){S={ph:'aim',x:0,y:-46,vx:0,vy:0,a:0,va:0,r:3+save.up.rok+ride().r,dares:dares(),did:[],used:0,E:[],next:430,air:380,caps:0,ft:0,t:0,mark:0,camx:-SCR.VW*.54,hi:0,tricks:0,spin:0,pull:null,trail:[],cam:0,hits:{},bounce:0,stuck:0,end:0,px:-54,py:-22,tut:save.n<2};play();UI.shake=0;Music.play(SONG850)}
const POW=()=>560+save.up.pow*125;
function go(){const dx=-S.px,dy=S.py+60,l=Math.hypot(S.px,S.py+46),k=clamp(l/96,.25,1),an=Math.atan2(-(S.py+46),-S.px);const v=POW()*k;S.x=S.px;S.y=S.py;S.vx=Math.max(90,Math.cos(-an)*v);S.vy=-Math.abs(Math.sin(an))*v-60;S.va=rand(3,6);S.ph='fly';S.t=0;save.n++;SFX.heavy();SFX.whoosh();tone(120,900,.4,'sawtooth',.2);UI.shake=1;buzz(80);burst(0,GH()-60,['#fff','#ffd23f','#ff5aa5'],24,220);float(80,GH()-150,'HOLD MY COOLER!','#ffd23f',26,1.3)}
/* things on the ground and what they do to a flying lawn chair */
const T={
 tramp:{w:30,h:24,p:6,hit(e){S.vy=-Math.max(360,Math.abs(S.vy)*1.08+60);S.vx+=40;tone(160,640,.25,'sine',.4);say2('BOING','#5fd0f0')}},
 pool:{w:28,h:16,p:5,hit(e){S.vy=-Math.max(270,Math.abs(S.vy)*.85);S.vx+=25;SFX.wash();burst(sx(),GH()-8,['#5fd0f0','#fff','#2aa7d8'],22,190);say2('SPLASH','#8fe0ff')}},
 gator:{w:34,h:18,p:4,hit(e){S.grab={t:.75,e};S.va=22;SFX.squawk();SFX.heavy();say2('DEATH ROLL!','#a8e05f')}},
 house:{w:46,h:58,p:3,hit(e){S.vy=-Math.max(560,Math.abs(S.vy)*1.15+120);S.vx+=90;tone(120,760,.4,'sine',.45);say2('BOUNCE HOUSE!','#ff9cc2')}},
 castle:{w:20,h:20,p:3,hit(e){S.vx*=.72;S.vy=-Math.abs(S.vy)*.3;SFX.slam();burst(sx(),GH()-14,['#f0d8a0','#d8b878'],26,170);say2('SORRY, KID','#f0d8a0');e.dead=1}},
 booth:{w:30,h:52,p:2,hit(e){S.vx*=.42;S.vy=-140;SFX.lose();say2('TIMESHARE PITCH','#ff8a5c');burst(sx(),GH()-40,['#fff','#22b0c8'],22,170)}},
 ramp:{w:36,h:26,p:4,hit(e){const v=Math.hypot(S.vx,S.vy)*1.05+90;S.vx=v*.74;S.vy=-v*.67;SFX.go();say2('SENT IT','#ffd23f')}},
 truck:{w:46,h:36,p:3,hit(e){S.vx+=240;S.vy=-Math.max(300,Math.abs(S.vy)*.7);SFX.horn();SFX.crash();say2('THANKS FOR THE LIFT','#ffd23f')}},
 grill:{w:16,h:32,p:2,hit(e){S.vy=-430;S.vx+=130;SFX.crash();burst(sx(),GH()-34,['#ff5d4a','#ffd23f','#fff2a8','#6a6a78'],34,240);UI.shake=1;say2('PROPANE!','#ff5d4a');e.dead=1}}};
const A={
 cap:{r:22,hit(e){const v=1+save.up.cap;S.caps+=v;e.dead=1;SFX.warn()}},
 bird:{r:26,hit(e){S.vy=Math.min(S.vy,0)-150;SFX.squawk();burst(sx(),sy(),['#e9e2d2','#8d7b68'],12,130);say2('PELICAN ASSIST','#e9e2d2');e.dead=1}},
 bal:{r:26,hit(e){S.lift=1.6;SFX.eat();say2('UP YOU GO','#ff9cc2');e.dead=1}},
 rok:{r:24,hit(e){S.r++;SFX.pick();say2('+1 ROCKET','#ff5d4a');e.dead=1}},
 plane:{r:34,hit(e){S.tow={t:2.2,e};SFX.go();say2('HITCH A RIDE','#fff')}},
 storm:{r:34,hit(e){S.vx+=260;S.vy-=260;SFX.crash();UI.shake=1;S.zap=.5;say2('STRUCK BY LIGHTNING','#fff2a8');e.dead=1}},
 ufo:{r:40,hit(e){S.beam={t:1.6};SFX.win();say2('THEY WERE CURIOUS','#a8ff9a');e.dead=1}}};
const sx=()=>S.x-S.camx,sy=()=>GH()+S.y+S.cam;
function say2(s,c){float(sx()+10,clamp(sy()-34,40,SCR.VH-60),s,c,20,1.1)}
function pickW(o,h){let n=0;const k=Object.keys(o);for(const q of k)n+=o[q].p;let v=Math.random()*n;for(const q of k)if((v-=o[q].p)<=0)return q;return k[0]}
function spawn(){while(S.next<S.x+660){const k=pickW(T);S.E.push({k,x:S.next,g:1,t:0});S.next+=gap()*(1+Math.min(S.ft,14000)/4200)}
  while(S.air<S.x+720){const alt=Math.max(90,-S.y),R=Math.random(),y=-rand(Math.max(70,alt*.55),alt*1.25+90),x=S.air;if(R<.46){const n=7,up=Math.random()<.5;for(let i=0;i<n;i++)S.E.push({k:'cap',x:x+i*24,y:y-(up?Math.sin(i/6*3.14)*44:i*10)})}else if(R<.62)S.E.push({k:'bird',x,y,t:0});else if(R<.74)S.E.push({k:'bal',x,y,t:0});else if(R<.83)S.E.push({k:'rok',x,y,t:0});else if(R<.92)S.E.push({k:'plane',x:x+60,y,t:0});else if(alt>1300)S.E.push({k:'ufo',x,y,t:0});else S.E.push({k:'storm',x,y:y-40,t:0});S.air+=rand(150,300)*(1+S.ft/9000)}}
function step(d){S.t+=d;if(S.ph==='aim'){S.camx=-SCR.VW*.54;S.cam=0;return}
  if(S.ph==='done'){S.end-=d;if(S.end<=0)finish();return}
  const G=GH(),dive=(IN.hold.k||IN.hold.j||S.touch||IN.y>.5);
  if(S.grab){S.grab.t-=d;S.a+=26*d;S.x+=20*d;S.y=-26-Math.abs(Math.sin(S.grab.t*12))*14;if(Math.random()<.5)burst(sx(),G-10,['#f0dcae','#6fb060'],2,140);if(S.grab.t<=0){S.vx=Math.max(S.vx*.95,240)+170;S.vy=-470;S.grab.e.dead=1;S.grab.e.done=1;S.grab=null;S.va=14;SFX.whoosh();UI.shake=.8}}
  else if(S.tow){const e=S.tow.e;S.tow.t-=d;S.vx=Math.max(S.vx,430);S.vy=-30;S.x+=S.vx*d;S.y+=S.vy*d;e.x=S.x+30;e.y=S.y-6;S.a*=.9;if(S.tow.t<=0||took('p')){e.dead=1;S.tow=null;S.vy=-190;S.va=8}}
  else if(S.beam){S.beam.t-=d;S.vx=900;S.x+=S.vx*d;S.y-=40*d;S.a+=9*d;if(S.beam.t<=0){S.beam=null;S.vx=560;S.vy=60}}
  else{if(S.lift>0){S.lift-=d;S.vy+=(-190-S.vy)*d*4}else S.vy+=(dive?1250:470)*d;if(dive)S.vx+=36*d;S.vx*=1-(.035+Math.min(S.ft,26000)/160000)*ride().wind*d;S.x+=S.vx*ride().v*d;S.y+=S.vy*d;S.a+=S.va*d;S.spin+=Math.abs(S.va*d);if(S.spin>6.283){S.spin-=6.283;if(S.y<-60)S.tricks++}
   if(took('p')||took('s')){if(S.r>0){S.r--;S.used++;S.vx+=230+save.up.pow*12;S.vy=Math.min(S.vy,40)-300;S.fire=.35;S.va=rand(6,10);SFX.whoosh();hiss(.5,700,.5,0,0,'bandpass',3000);buzz(40);UI.shake=.5;burst(sx()-16,sy()+10,['#ff5d4a','#ffd23f','#fff2a8','#fff'],24,240)}else tone(140,110,.1,'square',.1)}}
  S.fire=Math.max(0,(S.fire||0)-d);S.zap=Math.max(0,(S.zap||0)-d);if(S.fire>0)burst(sx()-14,sy()+14,['#ffd23f','#ff5d4a','#9a9aa8'],2,120,60);
  spawn();const B=S.y+28;
  for(const e of S.E){e.t=(e.t||0)+d;if(e.k==='bird')e.x-=34*d;if(e.k==='plane'&&!S.tow)e.x+=60*d;const o=T[e.k];if(o){if(!e.used&&!S.grab&&!S.tow&&!S.beam&&S.vy>-40&&Math.abs(e.x-S.x)<o.w&&B>-o.h){e.used=1;S.hits[e.k]=(S.hits[e.k]||0)+1;S.y=Math.min(S.y,-o.h-26);S.va=rand(5,11)*(Math.random()<.5?-1:1);S.bounce++;buzz(30);e.sq=.3;o.hit(e)}e.sq=Math.max(0,(e.sq||0)-d)}
    else if(!e.dead&&!S.beam&&!S.tow&&Math.hypot(e.x-S.x,e.y-S.y)<A[e.k].r+(e.k==='cap'?6:0)){S.hits[e.k]=(S.hits[e.k]||0)+1;A[e.k].hit(e)}if(e.x<S.camx-120)e.dead=1}
  S.E=S.E.filter(e=>!e.dead);
  if(S.y>-28&&!S.grab&&S.vy>=0){S.y=-28;const v=S.vy;if(v>60){S.vy=-v*(.34+save.up.bou*.055+ride().b);S.vx*=.7+save.up.slk*.028;S.va=S.vx*.02*(Math.random()<.4?-1:1);SFX.hit();burst(sx(),G,['#f0dcae','#dcc28c'],Math.min(18,v/25),v*.4);if(v>300)UI.shake=.5}else{S.vy=0;S.vx-=S.vx*d*(1.7-save.up.slk*.17)+20*d;S.a+=(Math.round(S.a/6.283)*6.283-S.a)*d*8;S.va=0;if(Math.random()<.4)burst(sx()-12,G,['#f0dcae'],1,70);if(S.vx<16)land()}}
  S.ft=Math.max(S.ft,S.x/FT);S.hi=Math.max(S.hi,-S.y/FT);if((S.tk=(S.tk||0)+1)%10===0)checkDares();while(MARKS[S.mark+1]&&S.ft>=MARKS[S.mark+1][0]){S.mark++;const b=15*S.mark*(1+save.up.cap*.3)|0;S.caps+=b;banner(MARKS[S.mark][1],'+'+b+' bottle caps');SFX.win()}
  S.camx+=((S.x-SCR.VW*.3)-S.camx)*Math.min(1,d*9);const top=SCR.VH*.36;S.cam=Math.max(0,S.cam+((-S.y-(GH()-top))-S.cam)*Math.min(1,d*10));if(-S.y-GH()+top<0&&S.cam<1)S.cam=0;
  if(S.t%.05<d){S.trail.push([S.x,S.y]);if(S.trail.length>14)S.trail.shift()}}
function land(){checkDares();S.ph='done';S.end=1.3;Music.stop();SFX.slam();say2('STUCK IT','#ffd23f')}
/* ---- slingshot ---- */
function down(x,y){if(S.ph==='aim'){S.drag=[x,y,S.px,S.py]}else S.touch=1}
function movep(x,y){if(S.ph!=='aim'||!S.drag)return;let dx=S.drag[2]+x-S.drag[0],dy=S.drag[3]+y-S.drag[1]+46;const l=Math.hypot(dx,dy),m=Math.min(l,96);dx=Math.min(-14,dx/l*m);dy=clamp(dy/l*m,-4,GH()>0?40:40);S.px=dx;S.py=dy-46;S.set=1;if((l|0)%9===0)tone(120+m*2,130+m*2,.03,'triangle',.08)}
function upp(){S.touch=0;if(S.ph==='aim'&&S.drag){S.drag=null;if(S.set)go()}}
function keyAim(d){if(S.ph!=='aim'||S.drag)return;if(IN.x||IN.y){S.px=clamp(S.px+IN.x*60*d,-92,-14);S.py=clamp(S.py+IN.y*60*d,-46,-6);S.set=1}if(took('p')||took('k')||took('j')){go();IN.hold={}}}
/* ---- drawing ---- */
const LAND=[{s:['#3fa9e8','#9fe0f4','#eef8ea'],g:'#f0dcae',g2:'#dcc28c'},{s:['#3fa9e8','#9fe0f4','#eef8ea'],g:'#f0dcae',g2:'#dcc28c'},{s:['#4ab0e8','#a8e0f0','#f4f8e0'],g:'#58b04a',g2:'#46983c'},{s:['#5a8a7a','#9cc8a0','#e8e8b8'],g:'#5a6a3a',g2:'#48572e'},{s:['#6a5aa8','#f08a7a','#ffd08a'],g:'#6a6a74',g2:'#585862'},{s:['#ff8a5a','#ffc07a','#ffeab0'],g:'#c86a4a',g2:'#a8543a'},{s:['#3a3a8a','#8a6ac0','#f0a8b0'],g:'#4a7a4a',g2:'#3a663c'},{s:['#101840','#2a3a7a','#6a7ac0'],g:'#8a7a50',g2:'#74663e'},{s:['#4a88b8','#b8dcf0','#ffffff'],g:'#f4f8ff',g2:'#d0dcec'}];
const spr={
 tramp:()=>pix('tramp',70,36,x=>{for(const a of[-26,-10,10,26])line(x,[[a,-4],[a,14]],4,OL);oval(x,0,-6,31,6,'#2aa7d8',0,1);oval(x,0,-7,25,4,'#1c1826')}),
 pool:()=>pix('pool',72,40,x=>{oval(x,0,8,30,9,'#ff5aa5',0,1);oval(x,0,5,25,6,'#5fd0f0',0,1);line(x,[[24,4],[29,-8],[24,-13]],8,OL);line(x,[[24,4],[29,-8],[24,-13]],5.6,'#ff9cc2');poly(x,[[22,-15],[15,-12],[22,-10]],'#1c1826')}),
 house:()=>pix('house',110,82,x=>{bx(x,-46,22,92,16,OL);bx(x,-44,23,88,13,'#ff5aa5');bx(x,-40,-14,80,36,OL);bx(x,-38,-12,76,34,'#7a3fc0');for(let i=-30;i<34;i+=12)bx(x,i,-12,2,34,'#a06ae0');for(const a of[-40,40]){line(x,[[a,24],[a,-22]],14,OL);line(x,[[a,24],[a,-22]],11,'#ffd23f');poly(x,[[a-8,-26],[a+8,-26],[a,-39]],'#e8433a',1)}line(x,[[-34,-16],[0,-26],[34,-16]],10,OL);line(x,[[-34,-16],[0,-26],[34,-16]],7,'#39d08a')}),
 booth:()=>pix('booth',84,76,x=>{for(const a of[-28,28])line(x,[[a,-16],[a,34]],4,OL);bx(x,-32,6,64,28,OL);bx(x,-30,8,60,24,'#17b3a6');poly(x,[[-38,-14],[-30,-32],[30,-32],[38,-14]],'#ff8a3c',1);x.font='400 9px Bungee,sans-serif';x.textAlign='center';x.fillStyle='#fff';x.fillText('FREE TRIP*',0,23);bx(x,-12,-6,24,10,'#fff');bx(x,-9,-4,14,1.4,'#8a94a0');bx(x,-9,0,18,1.4,'#8a94a0')}),
 ramp:()=>pix('ramp',92,42,x=>{poly(x,[[-40,18],[36,-14],[36,18]],'#c08a4e',1);poly(x,[[-40,18],[36,-14],[36,-8],[-28,18]],'#e8b86a');for(let i=0;i<4;i++)poly(x,[[-14+i*12,8-i*5],[-6+i*12,4-i*5],[-10+i*12,12-i*5]],'#e8433a')}),
 truck:()=>pix('truck',120,60,x=>{for(const a of[-32,32]){oval(x,a,18,11,11,'#1c1826',0,1);oval(x,a,18,5,5,'#c9d2d8')}bx(x,-52,-4,106,18,OL);bx(x,-50,-2,102,14,'#e8433a');poly(x,[[6,-4],[12,-24],[34,-24],[42,-4]],'#e8433a',1);poly(x,[[12,-6],[16,-20],[30,-20],[36,-6]],'#8fe0ff',1);bx(x,-50,-18,50,15,OL);bx(x,-48,-16,46,12,'#5fd0f0');for(let i=0;i<5;i++)oval(x,-44+i*9,-17,3,2.4,'#fff');bx(x,50,0,4,5,'#fff2a8')}),
 bal:()=>pix('bal',50,66,x=>{for(const[a,b,c]of[[-11,-16,'#ff5d4a'],[11,-15,'#ffd23f'],[0,-22,'#5fd0f0'],[-4,-9,'#ff5aa5'],[8,-5,'#39d08a']]){line(x,[[a,b+8],[0,28]],1,'#fff');oval(x,a,b,8,9.4,c,0,1);oval(x,a+3,b-4,2,2.4,'rgba(255,255,255,.7)')}}),
 bird:i=>pix('pel'+i,60,44,x=>{poly(x,[[-2,-2],[i?-14:-12,i?-20:16],[i?-24:-22,i?-16:12],[-10,2]],'#6f5f50',1);oval(x,-3,2,13,6,'#a08e7a',0,1);line(x,[[-12,0],[-14,-7]],5,OL);line(x,[[-12,0],[-14,-8]],3.4,'#f4eedd');poly(x,[[-13,-12],[-29,-6],[-26,0],[-14,-6]],'#f0a53a',1);oval(x,-12,-9,4.4,4.4,'#f4eedd',0,1);bx(x,-14,-10,2,2,'#111')}),
 plane:()=>pix('plane',80,40,x=>{poly(x,[[-30,-2],[-34,-14],[-26,-14],[-18,-3]],'#e8433a',1);oval(x,0,2,28,7.6,'#ffd23f',0,1);poly(x,[[4,-5],[8,-12],[16,-11],[18,-3]],'#8fe0ff',1);poly(x,[[-10,3],[10,3],[0,12],[-14,12]],'#e8433a',1);bx(x,27,-1,4,6,'#1c1826')}),
 storm:()=>pix('storm',84,60,x=>{for(const[a,b,r0]of[[-20,-6,14],[0,-12,18],[20,-5,14],[4,0,16],[-10,2,13]])oval(x,a,b,r0,r0*.7,'#4a4a68',0,1);for(const[a,b,r0]of[[-20,-6,12],[0,-12,16],[20,-5,12],[4,0,14],[-10,2,11]])oval(x,a,b,r0,r0*.6,'#5e5e80');poly(x,[[4,8],[-5,20],[2,19],[-3,29],[12,15],[5,16],[10,8]],'#ffe66b',1)}),
 ufo:()=>pix('ufo',90,50,x=>{oval(x,0,-7,15,13,'#a8ff9a',0,1);oval(x,0,-5,5,6,'#3a7a3a');bx(x,-3,-8,2,3,'#111');bx(x,2,-8,2,3,'#111');oval(x,0,4,36,9,'#9aa4b8',0,1);oval(x,0,2,28,4,'#c9d2d8');for(let i=-2;i<3;i++)oval(x,i*12,7,2.4,2,i%2?'#ffd23f':'#ff5aa5')}),
 rok:()=>pix('rokp',30,44,x=>{line(x,[[0,4],[0,20]],2,'#c08a4e');bx(x,-5,-12,10,18,OL);bx(x,-4,-11,8,16,'#e8433a');bx(x,-4,-6,8,4,'#fff');poly(x,[[-6,-12],[6,-12],[0,-20]],'#ffd23f',1)}),
 cap:()=>pix('capc',14,14,x=>{oval(x,0,0,5.6,5.6,'#ffb52e',0,1);oval(x,0,0,3.4,3.4,'#fff2a8')})};
const BGC={};
function sky(g,m,alt){const L=LAND[Math.min(m,LAND.length-1)],k='s'+m+'|'+SCR.VW+'|'+SCR.VH;if(!BGC[k]){const c=mk(SCR.VW,SCR.VH);skyBands(c.getContext('2d'),SCR.VW,SCR.VH,L.s,SCR.VH);BGC[k]=c}g.drawImage(BGC[k],0,0);const a=clamp((alt-90)/220,0,.92);if(a>0){g.globalAlpha=a;box(g,0,0,SCR.VW,SCR.VH,'#0c1030');g.globalAlpha=1;const R=rng(7);for(let i=0;i<70;i++){const q=R()*SCR.VW,w=R()*SCR.VH;if(R()<a)box(g,q,w,1,1,'#fff')}}}
function ground(g,m,cx,G){const L=LAND[Math.min(m,LAND.length-1)],W=SCR.VW;const hor=G-26;
  if(m<2){box(g,0,hor-10,W,30,'#1f9ec0');for(let j=0;j<4;j++)for(let i=-1;i<W/40+2;i++)box(g,i*40+j*17-(cx*.2)%40,hor-6+j*4,14,1,'#5fd0d8')}
  else if(m===2)for(let i=0;i<4;i++){const q=((i*170-cx*.35)%680+680)%680-90;for(let j=0;j<16;j++)box(g,q-j*3,hor-16+j,60+j*6,1,'#6cc05a')}
  else if(m===3)for(let i=0;i<9;i++){const q=((i*70-cx*.4)%630+630)%630-40,h=60+(i*37)%40;box(g,q,hor-h,7,h+20,'#4a4030');for(let j=0;j<5;j++)box(g,q-16+j*2,hor-h+j*7,36-j*5,5,j%2?'#3f6a40':'#4d7a4a')}
  else if(m===4)for(let i=0;i<5;i++){const q=((i*130-cx*.4)%650+650)%650-90,h=50+(i*43)%60;box(g,q,hor-h,54,h+20,'#4a3a6a');for(let a=0;a<4;a++)for(let b=0;b<h/12;b++)box(g,q+6+a*12,hor-h+6+b*12,6,6,(a+b*3+i)%3?'#ffd08a':'#6a5a8a')}
  else for(let i=0;i<4;i++){const q=((i*180-cx*.3)%720+720)%720-120,h=46+(i*31)%40;for(let j=0;j<h;j+=2)box(g,q+j*.9,hor-j,Math.max(4,170-j*1.9),2,m===8&&j>h*.5?'#fff':m===5?'#a85a48':m===7?'#2c3866':'#4a5a7a')}
  box(g,0,hor+4,W,SCR.VH-hor,L.g);box(g,0,hor+4,W,2,L.g2);for(let i=-1;i<W/16+3;i++){const q=i*16-cx%16;const s=((Math.floor(cx/16)+i)*7919)%5;box(g,q+s,hor+12+s*8,6,1,L.g2)}
  if(m===4){box(g,0,G-2,W,24,'#4a4a56');for(let i=-1;i<W/40+2;i++)box(g,i*40-cx%40,G+9,20,3,'#ffd23f')}}
function drawE(g,e){const x=e.x-S.camx,G=GH()+S.cam,q=1-(e.sq||0)*1.4;if(T[e.k]){if(x<-90||x>SCR.VW+90||G>SCR.VH+80)return;box(g,x-T[e.k].w,G-1,T[e.k].w*2,3,'rgba(10,8,30,.25)');
   if(e.k==='gator'){if(S.grab&&S.grab.e===e)put(g,prop('gator',0),x,G-14,{s:1.5,sy:Math.cos(UI.t*30)*1.5});else put(g,prop('gator',0),x,G-10,{s:1.5,f:1,r:Math.sin(UI.t*4+e.x)*.04})}
   else if(e.k==='castle'){SMASH.castle.draw(g,x|0,G|0)}else if(e.k==='grill'){box(g,x-12,G-22,2,22,OL);box(g,x+10,G-22,2,22,OL);disc(g,x,G-25,13,'#e8433a');box(g,x-14,G-29,28,3,'#1c1826');box(g,x+14,G-14,9,14,'#fff');box(g,x+15,G-17,6,3,'#8a94a0')}
   else{const s=spr[e.k](),h=s.height;put(g,s,x,G-h*q/2+(e.k==='truck'?0:3),{sy:q,s:1})}}
  else{const y=G+e.y;if(y<-60||y>SCR.VH+60||x<-120||x>SCR.VW+160)return;if(e.k==='cap'){put(g,spr.cap(),x,y,{sx:Math.max(.25,Math.abs(Math.cos(UI.t*5+e.x)))});return}
   if(e.k==='bird'){put(g,spr.bird((UI.t*6+e.x|0)%2),x,y);return}
   if(e.k==='plane'){put(g,spr.plane(),x,y);box(g,x+30,y-(UI.t*30%2<1?10:4),2,(UI.t*30%2<1?20:8),'#dfe9f0');box(g,x-60,y,30,1,'#fff');box(g,x-176,y-9,118,18,OL);box(g,x-174,y-7,114,14,'#fff');g.font='400 9px Bungee,sans-serif';g.textAlign='center';g.fillStyle='#d8332a';g.fillText('ALL U CAN EAT CRAB',x-117,y+3);return}
   if(e.k==='ufo')for(let i=0;i<40;i+=2)box(g,x-8-i*.4,y+12+i,16+i*.8,1,'rgba(168,255,154,.5)');put(g,spr[e.k](),x,y+Math.sin(UI.t*3+e.x)*3)}}
function draw(g){const G=GH();if(!S){sky(g,0,0);ground(g,0,UI.t*30,G);put(g,flier('whee'),SCR.VW/2,SCR.VH*.2+Math.sin(UI.t*2)*6,{r:Math.sin(UI.t)*.3});return}
  const m=S.mark;sky(g,m,-S.y/FT);for(let i=0;i<9;i++){const q=((i*97-S.camx*.25)%520+520)%520-60,y=GH()-150-i*150+S.cam*.8;if(y>-30&&y<G)cloud(g,q,y,12,'#fff','#dceaf4')}
  const cg=G+S.cam;if(cg<SCR.VH+130)ground(g,m,S.camx,cg);
  /* pier and slingshot at the start */const o=-S.camx;if(o>-140){for(const a of[-120,-70,-20])box(g,o+a,cg-22,7,40,'#6a4a30');box(g,o-150,cg-24,170,7,'#a8784a');box(g,o-150,cg-24,170,2,'#c8985a');for(const s of[-1,1]){box(g,o-3+s*9,cg-92,6,70,s<0?'#6a4a30':'#8a5a30');box(g,o-4+s*9,cg-96,8,6,'#e8433a')}
    if(S.ph==='aim'){for(const s of[-9,9])line(g,[[o+s,cg-90],[o+S.px-14,cg+S.py]],3,s<0?'#b83a6a':'#ff5aa5')}else line(g,[[o-9,cg-90],[o+Math.sin(S.t*30)*18*Math.max(0,1-S.t),cg-80],[o+9,cg-90]],3,'#ff5aa5')}
  for(const e of S.E)drawE(g,e);
  S.trail.forEach((p,i)=>{if(S.ph==='fly'&&S.vx>240){g.globalAlpha=i/40;box(g,p[0]-S.camx-6,G+p[1]+S.cam-2,12,4,'#fff');g.globalAlpha=1}});
  if(S.beam){g.globalAlpha=.5;box(g,sx()-26,0,52,sy()+20,'#a8ff9a');g.globalAlpha=1}
  const X=S.ph==='aim'?o+S.px:sx(),Y=S.ph==='aim'?cg+S.py:sy();if(S.ph!=='aim'&&cg<SCR.VH)box(g,X-16,cg,32,3,'rgba(10,8,30,.25)');
  if(S.zap>0&&(UI.t*20|0)%2)box(g,0,0,SCR.VW,SCR.VH,'rgba(255,255,255,.5)');put(g,flier(S.ph==='fly'&&(S.vy<-60||S.grab)?'whee':'sit'),X,Y,{r:S.ph==='aim'?0:S.a});
  if(S.ph==='aim'&&S.set){const l=Math.hypot(S.px,S.py+46),k=clamp(l/96,.25,1),an=Math.atan2(-(S.py+46),-S.px),v=POW()*k;let x=S.px,y=S.py,vx=Math.max(90,Math.cos(an)*v),vy=-Math.abs(Math.sin(an))*v-60;for(let i=0;i<13;i++){for(let j=0;j<3;j++){vy+=470/60;x+=vx/60;y+=vy/60}box(g,x-S.camx-1,G+y-1,3,3,i%2?'#ffd23f':'#fff')}}
  drawParts(g,0)}
function hud(x){const W=SCR.W;if(S.ph==='aim'){word(x,'Pull back, let go',W/2,40,Math.min(26,W/14),'#fff');txt(x,'Best '+num(best(SLUG,0))+' ft',W/2,68,14,'#ffd23f');S.dares.forEach((i,n)=>txt(x,'Dare: '+DARE[i][0],W/2,94+n*20,13,'#cfe4f2'));if(!S.set){const p=(UI.t*.7)%1;x.globalAlpha=1-p;word(x,'●',(SCR.VW*.54-54-p*40)*SCR.s,(GH()-22+p*18)*SCR.s,30,'#ffd23f');x.globalAlpha=1}return}
  word(x,num(S.ft)+' ft',W/2,26,30,'#fff');const n=MARKS[S.mark+1];if(n)txt(x,'Next: '+n[1]+' at '+num(n[0])+' ft',W/2,52,12,'#cfe4f2');
  for(let i=0;i<Math.min(S.r,9);i++){x.fillStyle='#16121e';x.fillRect(9+i*13,9,11,20);x.fillStyle='#ff5d4a';x.fillRect(11+i*13,13,7,14);x.fillStyle='#ffd23f';x.fillRect(12.5+i*13,10,4,4)}word(x,'● '+S.caps,W-10,20,16,'#ffb52e','right');
  if(S.y<-300)txt(x,num(-S.y/FT)+' ft up',W/2,SCR.H-18,14);if(S.tut&&S.t<5&&S.ph==='fly')word(x,S.t<2.6?'Tap Rocket to boost':'Hold Dive to aim',W/2,SCR.H*.72,Math.min(19,W/20),'#ffd23f');drawFloats(x,0)}
function finish(){UI.st='over';const old=best(SLUG,0),b=best(SLUG,S.ft),nw=S.ft>old&&old>0,e=Math.round(S.ft/20*(1+save.up.cap*.25))+S.tricks*2,tot=e+S.caps;save.caps+=tot;put0();shop({ft:S.ft,tot,nw,b,did:S.did})}
const HEAD=r=>S.hits.gator?'Gator Helps Man Travel '+num(r.ft)+' Feet':S.hits.ufo?'Lawn Chair Abducted, Returned With Notes':S.hits.grill?'Grill Launches Local Man':S.hits.booth?'Flying Man Now Owns Week 34':r.ft<150?'Man Falls Off Pier':r.ft>5000?'Florida Man Spotted Over '+MARKS[S.mark][1].split(/[.,]/)[0]:pickOf(['Florida Man Airborne Again','Lawn Chair Exceeds Speed Limit','“It Was Fine,” Says Man in Tree']);
const dareList=r=>`<div class="how"><b>Dares ${save.dare.length}/${DARE.length}</b>${r&&r.did?r.did.map(i=>`<span style="color:#7fe08a">Done: ${DARE[i][0]}</span>`).join(''):''}${dares().map(i=>`<span>${DARE[i][0]} <span style="color:#ffb52e">+${num(DARE[i][3])}</span></span>`).join('')||'<span>You did every single one. Go outside.</span>'}</div>`;
function shop(r){const o=panel(`${r?paper(HEAD(r),`Flew ${num(r.ft)} feet, peaked at ${num(S.hi)} feet and spun ${S.tricks} time${S.tricks===1?'':'s'}. The cooler survived.`):'<h2>The shed</h2>'}<div class="stats">${r?`<div class="tot">${num(r.ft)} ft<span>${r.nw?'New best!':'Best '+num(r.b)+' ft'}</span></div>`:''}<div class="tot" style="color:#ffb52e">${num(save.caps)}<span>${r?'caps (+'+num(r.tot)+')':'bottle caps'}</span></div></div>
${dareList(r)}<div class="shop">${UP.map((u,i)=>{const l=save.up[u.k],c=u.c[l];return`<button data-i="${i}" ${c==null||save.caps<c?'disabled':''}><span><b>${u.n}</b>${u.d}<span class="pips" aria-label="Level ${l} of 6">${'●'.repeat(l)+'○'.repeat(6-l)}</span></span><u>${c==null?'Max':num(c)}</u></button>`}).join('')}${RIDE.map((q,i)=>{const own=save.own.includes(i),on=save.ride===i;return`<button data-r="${i}" ${on||!own&&save.caps<q.c?'disabled':''}><span><b>${q.n}</b>${q.d}</span><u>${on?'In use':own?'Use':num(q.c)}</u></button>`}).join('')}</div><div class="stick"><div class="row"><button class="btn" id="mn">Pilots</button><button class="btn pri" id="go">Launch</button></div></div>`);
  const top=o.scrollTop;o.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const u=UP[+b.dataset.i],c=u.c[save.up[u.k]];if(c==null||save.caps<c)return;save.caps-=c;save.up[u.k]++;put0();SFX.eat();const y=o.scrollTop;shop(r);o.scrollTop=y});o.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const i=+b.dataset.r;if(!save.own.includes(i)){if(save.caps<RIDE[i].c)return;save.caps-=RIDE[i].c;save.own.push(i);SFX.win()}else SFX.sel();save.ride=i;put0();const y=o.scrollTop;shop(r);o.scrollTop=y});$('go').onclick=launchPad;$('mn').onclick=menu}
function menu(){UI.st='menu';S=null;Music.stop();panel(`<h2>Hold My Cooler</h2><p>One lawn chair. One giant slingshot. How far can a Florida man go?</p><div class="how"><span><b>Pull back</b> and let go to launch.</span><span><b>Dive</b> onto trampolines, gators and grills. <b>Rocket</b> when you run out of sky.</span></div><div class="picks">${ROSTER.map((c,i)=>`<button class="pick" id="pk${i}" aria-pressed="${i===save.who}"><canvas width="96" height="72"></canvas><b>${c.n}</b></button>`).join('')}</div><div class="stick"><div class="row">${save.n?'<button class="btn" id="sh">The shed</button>':''}<button class="btn pri" id="go">Strap in</button></div></div>`);
  ROSTER.forEach((c,i)=>{const e=$('pk'+i);portrait(e.querySelector('canvas').getContext('2d'),c,0,0,96,72);e.onclick=()=>{save.who=i;put0();SFX.sel();ROSTER.forEach((_,j)=>$('pk'+j).setAttribute('aria-pressed',j===i))}});$('go').onclick=launchPad;if($('sh'))$('sh').onclick=()=>shop()}
const warm=()=>[()=>flier('sit'),()=>flier('whee'),()=>prop('gator',0),()=>spr.bird(0),()=>spr.bird(1),...Object.keys(spr).filter(k=>k!=='bird').map(k=>spr[k])];
mini({warm,view:()=>[230,236,350],size(){if(S&&S.ph!=='aim')S.camx=S.x-SCR.VW*.3},menu,step(d){keyAim(d);step(d)},draw,hud,down,move:movep,up:upp,hook:{start:launchPad,go,get s(){return S},save,UP,RIDE,DARE}});
