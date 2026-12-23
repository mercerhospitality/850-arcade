/* Fry Thief: a gull, a beach full of snacks and no shame. Hold to dive, let go to climb. */
const SLUG='fry-thief';
const SONGS850={play:{bpm:138,swing:.12,bass:'C2 . . C3 . . G2 . A2 . . A3 . . E2 . F2 . . F3 . . C3 . G2 . . G3 . B2 D3 .',lead:'E5 . G5 . . E5 . . C5 . E5 . . . . . A5 . . G5 . E5 . . D5 . . . B4 . . . E5 . G5 . . C6 . . A5 . . G5 . . . . F5 . A5 . G5 . E5 . D5 . D5 . C5 . . .',arp:'C4 E4 G4 E4',drums:'k.h.s.h.k.hks.hh'},
 frenzy:{bpm:172,bass:'A2 A2 A3 A2 G2 G2 G3 G2 F2 F2 F3 F2 E2 E2 E3 E2',lead:'A5 . C6 A5 . G5 E5 . A5 . C6 D6 E6 . D6 C6',arp:'A4 C5 E5 C5',drums:'k.hhs.hhkkhhs.hs'}};
const F={/* snacks: name, points, drawing */
 fries:{n:'Fries',p:10,d(x){poly(x,[[-5,0],[5,0],[4,7],[-4,7]],'#e8433a',1);for(let i=0;i<5;i++)bx(x,-5+i*2,-6+(i%2)*2,1.7,7,i%2?'#ffd23f':'#ffe58a')}},
 dog:{n:'Hot dog',p:15,d(x){oval(x,0,2,9,4,'#d89a4a',0,1);oval(x,0,-1,10,3,'#c8442e',0,1);line(x,[[-7,-2],[-3,0],[1,-2],[5,0]],1.4,'#ffd23f')}},
 corn:{n:'Corn dog',p:15,d(x){line(x,[[0,3],[0,9]],1.6,'#e8d8b0');oval(x,0,-2,4,8,'#c87a2e',0,1);oval(x,-1,-4,1.4,4,'#e8a85a')}},
 cone:{n:'Ice cream',p:20,d(x){poly(x,[[-4,0],[4,0],[0,9]],'#d89a4a',1);oval(x,0,-3,5.4,5,'#ff9cc2',0,1);oval(x,0,-8,3.6,3.4,'#fff6e4',0,1);bx(x,-1,-12,2,2,'#e8433a')}},
 shrimp:{n:'Shrimp basket',p:30,d(x){poly(x,[[-9,1],[9,1],[7,8],[-7,8]],'#e8b83a',1);for(let i=-1;i<2;i++){oval(x,i*5,-1,3.4,3.4,'#ff8a6a',0,1);oval(x,i*5+1,0,1.4,1.4,'#ffd8c8')}}},
 cake:{n:'Funnel cake',p:25,d(x){oval(x,0,4,10,3,'#fff',0,1);oval(x,0,0,8,5,'#d89038',0,1);line(x,[[-6,0],[-2,-3],[2,2],[6,-1]],1.6,'#8a4a18');bx(x,-4,-3,2,1,'#fff');bx(x,2,-2,2,1,'#fff')}},
 slice:{n:'Pizza slice',p:25,d(x){poly(x,[[-9,-4],[9,-5],[1,9]],'#ffd23f',1);line(x,[[-9,-4],[9,-5]],4,'#c8843a');oval(x,-2,0,2,2,'#d8332a');oval(x,3,-1,2,2,'#d8332a');oval(x,1,4,1.6,1.6,'#d8332a')}},
 grouper:{n:'THE GROUPER SANDWICH',p:100,d(x){oval(x,0,5,11,4,'#d89a4a',0,1);bx(x,-12,0,24,3,'#5fb04a');poly(x,[[-13,-1],[13,-2],[10,2],[-10,2]],'#f6e4b4',1);oval(x,0,-5,11,5,'#e8a85a',0,1);bx(x,-4,-8,2,1,'#fff');bx(x,2,-7,2,1,'#fff')}},
 fry:{n:'',p:3,d(x){line(x,[[-3,2],[3,-2]],3.6,OL);line(x,[[-3,2],[3,-2]],2,'#ffd23f')}}};
const food=k=>pix('f-'+k,30,28,F[k].d);
/* the hero: four wing poses, plus a dive tuck */
function gullSpr(i,hat){return pix('g'+i+hat,46,40,x=>{const w=[[-4,-15],[-7,-8],[-9,5],[-7,-3]][i]||[-17,-3];
  if(i<4)poly(x,[[2,-2],[w[0]-4,w[1]*.8],[w[0]-9,w[1]],[-6,1]],'#8b98a6',1);
  poly(x,[[-11,-1],[-19,-3],[-18,3],[-9,4]],'#f2f4f2',1);oval(x,-1,2,11,6,'#fbfbf4',.06,1);oval(x,-2,5,8,2.4,'#cdd6dc');
  oval(x,9,-3,5.6,5.2,'#fbfbf4',0,1);oval(x,5,0,5,4.6,'#fbfbf4');poly(x,[[13,-5],[21,-2.4],[20,.6],[13,0]],'#ffb52e',1);bx(x,18,-1,2,2,'#d8332a');bx(x,9,-6,2.6,2.8,'#1c1826');line(x,[[7,-8.6],[12.4,-6.8]],1.5,'#1c1826');
  if(i<4){poly(x,[[5,0],[w[0]+2,w[1]*1.1],[w[0]-12,w[1]*1.25],[-7,2]],'#a9b6c2',1);poly(x,[[w[0]-5,w[1]*1.16],[w[0]-13,w[1]*1.27],[w[0]-8,w[1]*.85]],'#20242e')}else{poly(x,[[4,-1],[-12,-7],[-22,-5],[-8,3]],'#a9b6c2',1);poly(x,[[-15,-6.4],[-23,-5],[-14,-2.4]],'#20242e')}
  if(hat===1){poly(x,[[4,-7],[5,-13],[13,-13],[14,-7]],'#e8433a',1);bx(x,3,-8,16,2.4,'#b82a22')}
  if(hat===2){poly(x,[[3,-7],[4,-14],[12,-13],[14,-6]],'#1c1826',1);bx(x,7,-12,3,3,'#fff')}
  if(hat===3){for(let q=0;q<3;q++)poly(x,[[4+q*3.4,-8],[4.6+q*3.4,-15],[7+q*3.4,-8]],'#ffd23f',1);bx(x,4,-9,10,2.4,'#ffd23f')}})}
const HATS=[['Gary','Regular gull.',0],['Gary, off duty','Score 1,500 to wear it.',1500],['Captain Gary','Score 4,000 to wear it.',4000],['King Gary','Score 8,000 to wear it.',8000]];
const ANGRY=['MY FRIES!','HEY!','Not again!','I paid $14 for that!','Come back here!','It was looking at me!','That’s a felony!','MOM!'],SPLAT=['EWWW','Is that sunscreen?!','WHY','It’s in my hair!','They say it’s lucky.'];
const ZONES=[{n:'The beach',sub:'Lunch is served',sky:['#3fa9e8','#8fd6f2','#e6f6ee'],sea:'#1f9ec0',sea2:'#38bcd0',sand:'#f0dcae',sand2:'#dcc28c',who:['dad','noodle','selfie','bird','bro']},
 {n:'The pier',sub:'Everything here is fried',sky:['#4a86d8','#9cc8f0','#ffe6c0'],sea:'#1a7fae',sea2:'#3aa0c8',sand:'#b98a58',sand2:'#9c6f42',pier:1,who:['bird','dad','sales','bro']},
 {n:'Sunset on the strip',sub:'Happy hour prices, happy hour portions',sky:['#5a3a8a','#e8607a','#ffc06a'],sea:'#6a4a90',sea2:'#d8788a',sand:'#e0a878',sand2:'#bb7f5c',strip:1,who:['selfie','bro','sales','noodle']},
 {n:'Night swoop',sub:'They will never see you',sky:['#0c1238','#20286a','#4a4a90'],sea:'#141c50',sea2:'#3a4a90',sand:'#7a7898',sand2:'#5c5a7e',night:1,who:['bro','selfie','dad','noodle','sales']}];
let S=null,hatN=0;
const gy=()=>SCR.VH-26,cruise=()=>Math.max(44,gy()-150);
const ZL=2600,AHEAD=340;/* things appear this far ahead of the gull on every screen */
let lastG=0;
function start(){lastG=gy();S={sx:SCR.VW*.27,x:0,y:cruise(),vy:0,sp:104,hp:3,inv:0,fuel:1,score:0,combo:0,ct:0,flock:0,fz:0,ammo:3,E:[],D:[],next:260,air:500,dist:0,zone:-1,eaten:0,splats:0,top:0,wing:0,tut:0,over:0,big:0,flip:0};UI.shake=0;play();Music.play(SONGS850.play);SFX.go()}
function mult(){return 1+Math.min(4,Math.floor(S.combo/4))}
function add(p,x,y,s,c){const v=Math.round(p*mult());S.score+=v;float(x-S.x,y,(s?s+' ':'')+'+'+v,c||'#ffd23f',p>=60?24:p>5?17:13,.9)}
function spawn(){const z=ZONES[Math.max(0,S.zone)%4],h=S.dist/ZL,x=S.x+S.sx+AHEAD,R=Math.random(),G=gy();
  const person=(o)=>S.E.push(Object.assign({k:'man',x,c:FOES[pickOf(z.who)],dir:Math.random()<.5?1:-1,food:pickOf(['fries','fries','dog','corn','cone','slice','cake','shrimp']),st:'idle',t:Math.random()*9,v:0},o));
  if(!S.big&&S.dist>900||S.dist>(S.big||0)+3400&&S.big){S.big=S.dist;person({food:'grouper',c:FOES.dad});S.next=x+170;return}
  if(R<.4){person({v:Math.random()<.4?rand(-26,26):0});S.next=x+rand(74,130)-h*4;return}
  if(R<.54){/* a line of stray fries that teaches the dive curve */const n=9,w=170;for(let i=0;i<n;i++){const t=i/(n-1);S.E.push({k:'bit',f:'fry',x:x+t*w,y:lerp(cruise()+14,G-36,Math.sin(t*3.1416))})}person({x:x+w*.5,v:0});S.next=x+w+50;return}
  if(R<.66){S.E.push({k:'umb',x:x+20,c:pickOf([['#e8433a','#fff3dc'],['#2aa7d8','#ffd23f'],['#39a86a','#fff3dc']])});S.E.push({k:'bit',f:pickOf(['cone','dog','fries']),x:x+20,y:G-92});if(Math.random()<.6)person({x:x+92});S.next=x+150;return}
  if(R<.77&&h>.25){S.E.push({k:'guard',x:x+20,t:0,dir:-1,c:GUARD,st:'idle'});person({x:x+92});S.next=x+180;return}
  if(R<.87&&h>.15){S.E.push({k:'dog',x:x+10,y:0,vy:0,t:0});person({x:x+64});S.next=x+150;return}
  if(R<.94){S.E.push({k:'tan',x:x+30,c:FOES[pickOf(['dad','bird','noodle'])],t:0});S.next=x+130;return}
  S.E.push({k:'grill',x:x+20,t:0,n:3});S.next=x+130}
const GUARD=Object.assign({},FOES.bro,{hat:{k:'visor',c:'#e8433a'},hair:{k:'short',c:'#e6c56e'},shades:'#ffd23f',top:{k:'tank',c:'#e8433a'},legs:{k:'short',c:'#e8433a',p:'#fff'},zinc:1,stub:0});
function airSpawn(){const x=S.x+S.sx+AHEAD-20,h=S.dist/ZL,R=Math.random();if(R<.42)S.E.push({k:'kite',x,y:rand(34,cruise()+36),b:rand(0,6),c:pickOf([['#ff5aa5','#ffd23f'],['#39d08a','#fff'],['#ff8a3c','#5fd0f0']])});else if(R<.62)S.E.push({k:'ball',x,y:gy()-60,vx:-40,vy:-250});else if(R<.8&&h>.8)S.E.push({k:'drone',x,y:cruise()+20,t:0});else S.E.push({k:'bit',f:'fries',x,y:rand(40,cruise()+60)});S.air=S.dist+rand(300,520)/(1+h*.12)}
function hurt(e){if(S.inv>0||S.fz>0||S.over)return;S.hp--;S.inv=1.6;S.combo=0;S.vy=-150;UI.shake=.8;SFX.squawk();SFX.hit();buzz(60);burst(S.sx,S.y,['#fff','#cdd6dc','#a9b6c2'],16,130,120);float(S.sx,S.y-14,'OW','#ff5d4a',22);if(S.hp<=0)die('hit')}
function die(w){if(S.over)return;S.over=1;S.why=w;S.end=1.5;Music.stop();SFX.lose()}
function eat(e,p,x,y){const f=F[e];S.fuel=Math.min(1,S.fuel+(e==='fry'?.012:.12+f.p/600));if(e!=='fry'){S.combo++;S.ct=5;S.eaten++;S.ammo=Math.min(5,S.ammo+1);if(!(S.fz>0))S.flock+=e==='grouper'?.4:.09;SFX.pick();buzz(12);if(e==='grouper'){SFX.eat();banner('THE SANDWICH','A $19 grouper sandwich. Gone.')}burst(x-S.x,y,['#ffd23f','#e8433a','#fff'],7,90)}else SFX.warn();add(p,x,y,e==='grouper'?'GROUPER!':'');S.top=Math.max(S.top,mult());
  if(S.flock>=1){S.flock=0;S.fz=7;banner('FLOCK FRENZY','Call everyone');SFX.squawk();Music.stop();Music.play(SONGS850.frenzy)}}
function steal(e){const y=gy()-52;const f=e.food;e.food=null;e.st='hurt';e.t=0;e.mad=1;e.say=f==='grouper'?'I WAITED AN HOUR!':pickOf(ANGRY);e.sayT=1.3;eat(f,F[f].p,e.x+e.dir*16,y)}
function step(d){const G=gy(),dive=IN.hold.k||IN.hold.j||S.touch||IN.y>.5,h=S.dist/ZL;
  if(S.over){S.end-=d;S.vy+=420*d;S.y=Math.min(G-6,S.y+S.vy*d);if(S.end<=0)return finish();move(d);return}
  S.inv-=d;S.ct-=d;if(S.ct<=0&&S.combo){S.combo=0}
  const base=Math.min(196,100+h*13)+(S.fz>0?50:0);S.sp+=((base+(dive&&S.y<G-20?46:0))-S.sp)*d*2.2;S.x+=S.sp*d;S.dist=S.x;
  if(dive){S.vy+=(300-S.vy)*d*7}else{const t=clamp((cruise()-S.y)*3.4,-250,120);S.vy+=(t-S.vy)*d*6.5}
  S.y+=S.vy*d;if(S.y>G-10){S.y=G-10;S.vy=0;if(Math.random()<.4)burst(S.sx-8,G-4,[ZONES[S.zone%4].sand2],1,50)}S.y=Math.max(16,S.y);S.sx=SCR.VW*.27;S.wing+=d*(S.vy<-40?16:7);
  S.fuel-=d*(.034+h*.0022);if(S.fuel<=0&&!(S.fz>0))die('hungry');
  if(S.fz>0){S.fz-=d;if(S.fz<=0){Music.stop();Music.play(SONGS850.play)}}
  const zi=Math.max(0,Math.floor(S.dist/ZL));if(zi!==S.zone){S.zone=zi;const z=ZONES[zi%4];if(zi){SFX.go();if(S.hp<3){S.hp++;float(S.sx,S.y-20,'+1 ♥','#ff5d4a',22,1.2)}}banner(z.n,zi>3?'Lap '+(1+(zi>>2))+', hungrier than ever':z.sub)}
  if(took('p')||took('s')){if(S.ammo>0){S.ammo--;S.D.push({x:S.x+S.sx-6,y:S.y+6,vy:60});tone(700,220,.16,'sine',.2)}else tone(160,140,.08,'square',.08)}
  if(S.x+S.sx+AHEAD>S.next)spawn();if(S.dist>S.air)airSpawn();move(d)}
function hitR(x,y,r){const X=S.x+S.sx+3;return Math.hypot(x-X,y-S.y)<r}
function move(d){const G=gy(),X=S.x+S.sx,fz=S.fz>0;
  for(const b of S.D){b.vy+=520*d;b.y+=b.vy*d;b.x+=S.sp*.55*d;if(b.y>G+6){b.dead=1;burst(b.x-S.x,G,['#fff','#e8efe0'],5,60)}}
  for(const e of S.E){e.t=(e.t||0)+d;if(e.sayT>0)e.sayT-=d;const near=Math.abs(e.x-X);
    if(e.k==='man'){if(e.st==='hurt'&&e.t>.35){e.st='run';e.dir=1}if(e.st==='run')e.x+=(e.t<2.6?S.sp*.82:20)*d;else if(e.v){e.x+=e.v*d;e.dir=Math.sign(e.v)}
      if(e.food&&!S.over&&(hitR(e.x+e.dir*16,G-50,fz?74:21)))steal(e)}
    if(e.k==='tan'||e.k==='man'||e.k==='guard'){for(const b of S.D)if(!b.dead&&!e.wet&&Math.abs(b.x-e.x)<(e.k==='tan'?26:14)&&b.y>G-(e.k==='tan'?14:82)){b.dead=1;e.wet=1;e.say=pickOf(SPLAT);e.sayT=1.5;S.splats++;S.combo++;S.ct=5;add(e.k==='guard'?60:e.k==='tan'?50:25,e.x,b.y-10,e.k==='tan'?'BULLSEYE':'SPLAT','#c8f6ff');burst(b.x-S.x,b.y,['#fff','#eef4e4'],14,120);SFX.slam();buzz(25);if(e.k==='guard')e.st='hurt';if(e.k==='man'&&e.food){e.food&&S.E.push({k:'toss',f:e.food,x:e.x,y:G-60,vy:-260,vx:S.sp+30});e.food=null;e.st='hurt';e.t=0}}}
    if(e.k==='bit'&&!S.over){if(fz&&hitR(e.x,e.y,80)){e.x+=(X-e.x)*d*12;e.y+=(S.y-e.y)*d*12}if(hitR(e.x,e.y,e.f==='fry'?18:21)){e.dead=1;eat(e.f,F[e.f].p,e.x,e.y)}}
    if(e.k==='toss'){e.vy+=420*d;e.y+=e.vy*d;e.x+=e.vx*d;if(e.y>G)e.dead=1;if(e.t>.25&&hitR(e.x,e.y,24)){e.dead=1;float(S.sx,S.y-26,'IN MID AIR!','#5fd0f0',15);eat(e.f,F[e.f].p*2,e.x,e.y)}}
    if(e.k==='umb'&&!S.over){const top=G-74;if(near<30&&S.y>top-6&&S.y<top+16&&S.vy>0){S.vy=-330;S.y=top-7;e.sq=.25;tone(180,420,.16,'sine',.3);add(5,e.x,top-10,'BOING','#fff')}else if(near<7&&S.y>top+20)hurt(e);e.sq=Math.max(0,(e.sq||0)-d)}
    if(e.k==='guard'&&e.st!=='hurt'){if(e.st==='idle'&&e.x-X<96&&e.x>X-10&&S.y>G-104){e.st='wind';e.t=0;SFX.warn()}if(e.st==='wind'&&e.t>.34){e.st='swing';e.t=0;SFX.whoosh()}if(e.st==='swing'){if(e.t<.2&&Math.abs(e.x-26-X)<26&&S.y>G-84)hurt(e);if(e.t>.6){e.st='idle';e.t=0;e.done=1}}}
    if(e.k==='dog'){if(!e.up&&e.x-X<72&&e.x>X-20&&S.y>G-90){e.up=1;e.vy=-265;tone(300,180,.09,'sawtooth',.2);tone(320,170,.1,'sawtooth',.2,AC&&AC.currentTime+.12)}if(e.up){e.vy+=640*d;e.y+=e.vy*d;e.x-=20*d;if(e.y>0){e.y=0;e.vy=0;e.up=e.x<X?1:0;if(e.x<X)e.vy=0}}if(hitR(e.x-4,G-13+e.y,20))hurt(e)}
    if(e.k==='kite'){e.yy=e.y+Math.sin(e.t*1.6+e.b)*22;if(hitR(e.x,e.yy,19))hurt(e)}
    if(e.k==='drone'){e.x+=S.sp*.45*d;e.y+=clamp(S.y-e.y,-26,26)*d;if(hitR(e.x,e.y,17))hurt(e)}
    if(e.k==='ball'){e.vy+=300*d;e.x+=e.vx*d;e.y+=e.vy*d;if(e.y>G-8){e.y=G-8;e.vy=-280}if(hitR(e.x,e.y,17))hurt(e)}
    if(e.k==='grill'&&e.n>0&&!S.over&&hitR(e.x,G-34,24)){e.n=0;for(const q of['dog','dog','corn'])eat(q,F[q].p,e.x+rand(-14,14),G-40);e.say='MY COOKOUT!';e.sayT=1.5}
    if(e.x<S.x-90)e.dead=1}
  S.E=S.E.filter(e=>!e.dead);S.D=S.D.filter(b=>!b.dead)}
/* ---- drawing ---- */
const BG={};
function backdrop(g,z,zi){const W=SCR.VW,H=SCR.VH,G=gy(),hor=G-58,k=zi%4+'|'+W+'|'+H;if(!BG[k]){const c=mk(W,H),x=c.getContext('2d');skyBands(x,W,H,z.sky,hor);if(z.night){const R=rng(4);for(let i=0;i<60;i++)box(x,R()*W,R()*hor*.8,1,1,'#fff');disc(x,W*.74,46,17,'#fff4d0');disc(x,W*.74+7,42,14,'#20286a')}else disc(x,W*.76,z.strip?hor-34:40,z.strip?24:14,z.strip?'#ffe08a':'#fff6c8');BG[k]=c}g.drawImage(BG[k],0,0);
  const cx=S?S.x:UI.t*40;for(let i=0;i<4;i++){const q=((i*150-cx*.08)%600+600)%600-60;cloud(g,q,40+i%3*26,12,z.night?'#3a4480':z.strip?'#ffb0a0':'#ffffff',z.night?'#2c3568':z.strip?'#e88a90':'#d6ecf4')}
  box(g,0,hor,W,60,z.sea);for(let j=0;j<7;j++)for(let i=-1;i<W/40+2;i++){const q=(i*40+j*17-(cx*(.12+j*.03))%40+Math.sin(UI.t+j)*4);box(g,q,hor+3+j*6,14+j*2,1,z.sea2)}
  /* boats and hotels far off */const b=((260-cx*.14)%520+520)%520-60;box(g,b,hor-4,34,5,'#fff');box(g,b+8,hor-12,14,8,'#e8eef0');box(g,b+15,hor-24,1,12,'#fff');
  const sy=G-24;if(z.pier){for(let i=-1;i<W/44+2;i++){const q=i*44-cx%44;box(g,q,sy-22,4,24,'#7a5230');box(g,q+1,sy-22,1,24,'#a8784a')}box(g,0,sy-22,W,4,'#a8784a');box(g,0,sy-12,W,2,'#8a6038');box(g,0,sy,W,H-sy,z.sand);for(let j=0;j<5;j++)box(g,0,sy+j*11,W,1,z.sand2);for(let i=-1;i<W/36+2;i++)for(let j=0;j<5;j++)box(g,(i*36+(j*17)%36)-cx%36,sy+j*11,1,11,z.sand2)}
  else{box(g,0,sy-5,W,4,z.night?'#8a92c8':'#fff');box(g,0,sy-2+Math.sin(UI.t*1.4)*2,W,H,z.sand);const o=cx%64;for(let i=-1;i<W/16+5;i++){const q=i*16-o;box(g,q+(i*7+ (cx/64|0)*0)%9,sy+8+(((i%4)+4)%4)*12,5,1,z.sand2);box(g,q+6,sy+15+(((i%4)+4)%4)*9,2,1,z.sand2)}}
  if(z.strip)for(let i=0;i<3;i++){const q=((i*210-cx*.6)%630+630)%630-130;box(g,q,sy-66,96,66,'#2c2448');box(g,q+3,sy-63,90,60,'#483a70');awn(g,q-3,sy-40,102,['#e8433a','#17b3a6','#ffb52e'][i],'#fff3dc');sign(g,['BEACH TEES','CORN DOGS','AIRBRUSH'][i],q+48,sy-52,11,'#ffd23f');box(g,q+8,sy-24,80,24,'#2a2040');for(let j=0;j<4;j++)box(g,q+12+j*19,sy-20,13,14,['#ff5aa5','#5fd0f0','#ffd23f','#39d08a'][j])}
  else if(!z.pier)for(let i=0;i<2;i++){const q=((i*330+90-cx*.8)%660+660)%660-60;palm(g,q,sy+4,74,i?14:-12,z.night)}}
function kiteDraw(g,e,x){const y=e.yy||e.y,r0=Math.sin(e.t*2)*.2;g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=1;g.beginPath();g.moveTo(x,y+12);g.quadraticCurveTo(x+26,y+70,x+44,gy());g.stroke();put(g,pix('kite'+e.c[0],34,44,q=>{poly(q,[[0,-18],[13,-4],[0,16],[-13,-4]],e.c[0],1);poly(q,[[0,-18],[13,-4],[0,-4]],e.c[1]);poly(q,[[0,16],[-13,-4],[0,-4]],e.c[1])}),x,y,{r:r0});for(let i=1;i<5;i++)box(g,x+Math.sin(e.t*5+i)*3-2,y+15+i*6,4,2,e.c[i%2])}
const DOG=u=>pix('dog'+u,44,36,x=>{const c='#c88a48';poly(x,[[-12,-2],[-20,-10],[-18,-1]],c,1);if(u){line(x,[[-9,5],[-16,13]],4.4,OL);line(x,[[-9,5],[-16,13]],2.8,c);line(x,[[7,4],[15,-3]],4.4,OL);line(x,[[7,4],[15,-3]],2.8,c)}else for(const a of[-9,-5,5,9]){line(x,[[a,4],[a,14]],4.4,OL);line(x,[[a,4],[a,14]],2.8,c)}oval(x,0,1,13,6.4,c,0,1);oval(x,12,-7,6.6,6,c,0,1);poly(x,[[16,-8],[23,-6],[22,-1],[15,-2]],c,1);if(u)poly(x,[[15,-2],[22,-1],[20,4],[14,2]],'#d8332a',1);bx(x,21,-7,2.4,2.4,'#1c1826');bx(x,13,-10,2.2,2.4,'#1c1826');poly(x,[[8,-12],[4,-4],[9,-3]],'#8a5a2c',1);bx(x,5,-1,4,3,'#17b3a6')});
function drawMan(g,e,x){const G=gy(),run=e.st==='run'&&e.t<2.6;let p=e.st==='hurt'?'hurt':run?'run'+((e.t*11|0)%6):e.v||e.st==='run'?'walk'+((e.t*7|0)%8):(e.food?'grab':'idle'+((e.t*2|0)%2));box(g,x-13,G-1,26,3,'rgba(10,8,30,.25)');putSprite(g,e.c,p,null,x,G+2,e.dir);if(e.wet){box(g,x-5,G-86,10,4,'#fff');box(g,x-3,G-82,3,6,'#fff');box(g,x+3,G-82,2,4,'#eef4e4')}
  if(e.food){const fx=x+e.dir*(e.v?14:22),fy=G-(e.v?46:52)+Math.sin(e.t*3)*1.5;if(e.food==='grouper'){for(let i=0;i<8;i++){const a=i/8*6.283+UI.t*2;box(g,fx+Math.cos(a)*20-1,fy+Math.sin(a)*20-1,3,3,'#ffd23f')}}put(g,food(e.food),fx,fy)}}
function draw(g){const zi=S?Math.max(0,S.zone):0,z=ZONES[zi%4],G=gy();backdrop(g,z,zi);if(!S){put(g,gullSpr((UI.t*7|0)%4,hatN),SCR.VW*.5,SCR.VH*.3+Math.sin(UI.t*2)*8,{s:2});return}
  for(const e of S.E){const x=e.x-S.x;if(x<-90||x>SCR.VW+90)continue;
    if(e.k==='man')drawMan(g,e,x);
    if(e.k==='guard'){box(g,x-13,G-1,26,3,'rgba(10,8,30,.25)');putSprite(g,e.c,e.st==='wind'?'wind':e.st==='swing'?'swing':e.st==='hurt'?'hurt':'idle'+((e.t*2|0)%2),null,x,G+2,-1);const n=pix('bnet',60,30,q=>{line(q,[[-26,0],[8,0]],3.6,OL);line(q,[[-26,0],[8,0]],1.8,'#c08a4e');oval(q,17,0,10,11,'rgba(0,0,0,0)',0,1);q.strokeStyle='#ffd23f';q.lineWidth=2.4;q.beginPath();q.ellipse(17,0,9.4,10.4,0,0,7);q.stroke();q.strokeStyle='#fff';q.lineWidth=.9;for(let i=8;i<27;i+=4){q.beginPath();q.moveTo(i,-8);q.lineTo(i,8);q.stroke()}for(let i=-6;i<8;i+=4){q.beginPath();q.moveTo(9,i);q.lineTo(25,i);q.stroke()}});if(e.st!=='hurt')put(g,n,x-(e.st==='wind'?-8:e.st==='swing'?30:10),G-(e.st==='wind'?82:e.st==='swing'?48:74),{r:e.st==='wind'?-.9:e.st==='swing'?3.1:-2});if(e.wet)box(g,x-5,G-84,10,5,'#fff')}
    if(e.k==='umb'){const q=(e.sq||0)*30;box(g,x-1,G-66,3,68,'#e8e2d4');for(let i=0;i<20;i++){const w=6+Math.sqrt(i/20)*31;const seg=w*2/6;for(let j=0;j<6;j++)box(g,x-w+j*seg,G-78+q+i*(1-q/14),seg,1,e.c[j%2])}box(g,x-37,G-59+q*.4,75,1,OL)}
    if(e.k==='dog'){box(g,x-13,G-1,26,3,'rgba(10,8,30,.25)');put(g,DOG(e.y<-2?1:0),x,G-13+e.y,{f:1,r:e.y<-2?.3:0})}
    if(e.k==='tan'){box(g,x-36,G-4,76,7,'#5fd0f0');box(g,x-36,G-4,76,2,'#fff');putSprite(g,e.c,'down',null,x-34,G+2,1);if(e.wet)box(g,x-6,G-14,14,4,'#fff');else{const s=4+Math.sin(UI.t*6);g.strokeStyle='#ff5d4a';g.lineWidth=1.5;g.beginPath();g.arc(x,G-12,s+5,0,7);g.arc(x,G-12,s,0,7);g.stroke()}}
    if(e.k==='grill'){box(g,x-14,G-24,2,26,OL);box(g,x+12,G-24,2,26,OL);disc(g,x,G-26,13,'#2a2834');box(g,x-15,G-40,30,12,z.sand==='x'?0:'rgba(0,0,0,0)');box(g,x-15,G-30,30,3,'#8a94a0');for(let i=0;i<e.n;i++)put(g,food(i<2?'dog':'corn'),x-9+i*9,G-36,{s:.8});if(!RM)for(let i=0;i<4;i++){const p=(UI.t*.6+i*.25)%1;g.globalAlpha=(1-p)*.5;box(g,x-4+Math.sin(i*4+UI.t*2)*6,G-44-p*34,5+p*6,5+p*4,'#fff');g.globalAlpha=1}}
    if(e.k==='bit'||e.k==='toss')put(g,food(e.f),x,e.y+(e.f==='fry'?0:Math.sin(UI.t*4+e.x)*2),e.k==='toss'?{r:e.t*9}:0);
    if(e.k==='kite')kiteDraw(g,e,x);
    if(e.k==='ball')put(g,pix('ball',22,22,q=>{oval(q,0,0,8.6,8.6,'#fff',0,1);poly(q,[[0,0],[-8,-3],[-3,-8]],'#e8433a');poly(q,[[0,0],[8,-3],[7,5]],'#2aa7d8');poly(q,[[0,0],[-2,8],[-7,5]],'#ffd23f')}),x,e.y,{r:e.t*4});
    if(e.k==='drone'){put(g,pix('drone',40,22,q=>{line(q,[[-13,-3],[13,-3]],3,OL);poly(q,[[-7,-5],[7,-5],[5,5],[-5,5]],'#3a4454',1);bx(q,-2,0,4,3,'#ff5d4a')}),x,e.y);const w=(UI.t*30|0)%2?9:4;box(g,x-13-w,e.y-7,w*2,1,'#dfe9f0');box(g,x+13-w,e.y-7,w*2,1,'#dfe9f0')}}
  for(const b of S.D){box(g,b.x-S.x-2,b.y-4,4,7,'#fff');box(g,b.x-S.x-1,b.y-7,2,3,'#eef4e4')}
  if(S.fz>0)for(let i=0;i<6;i++){const a=UI.t*3+i*1.05;put(g,gullSpr(((UI.t*12+i)|0)%4,0),S.sx+Math.cos(a)*46-8,S.y+Math.sin(a*1.3)*34,{s:.8})}
  if(!(S.inv>0&&(UI.t*14|0)%2)){const div=S.vy>120;box(g,S.sx-9,G+1,18,2,'rgba(10,8,30,.2)');put(g,gullSpr(S.over?2:div?4:(S.wing|0)%4,hatN),S.sx,S.y,{r:clamp(S.vy/430,-.5,.75)})}
  drawParts(g,0)}
function hud(x){const W=SCR.W;x.textBaseline='middle';word(x,num(S.score),W-10,20,24,'#fff','right');const m=mult();if(m>1||S.fz>0)word(x,'x'+m,W-10,48,20,'#5fd0f0','right');
  /* hunger bar */const bw=Math.min(150,W*.36);x.fillStyle='#16121e';x.fillRect(8,8,bw+4,18);x.fillStyle='#4a3040';x.fillRect(10,10,bw,14);x.fillStyle=S.fuel<.28?((UI.t*6|0)%2?'#fff':'#ff5d4a'):'#ffd23f';x.fillRect(10,10,bw*clamp(S.fuel,0,1),14);txt(x,S.fuel<.28?'SO HUNGRY':'Belly',14,17,11,'#fff','left');
  for(let i=0;i<3;i++){x.globalAlpha=i<S.hp?1:.25;word(x,'♥',19+i*22,41,20,'#ff5d4a')}x.globalAlpha=1;for(let i=0;i<5;i++){x.fillStyle='#16121e';x.beginPath();x.arc(92+i*15,41,6,0,7);x.fill();x.fillStyle=i<S.ammo?'#fff':'#4a5a6a';x.beginPath();x.arc(92+i*15,41,4,0,7);x.fill()}
  const fw=Math.min(150,W*.36);x.fillStyle='#16121e';x.fillRect(8,56,fw+4,12);x.fillStyle=S.fz>0?'#ff5aa5':'#5fd0f0';x.fillRect(10,58,fw*clamp(S.fz>0?S.fz/7:S.flock,0,1),8);txt(x,'Flock',14,62,10,'#fff','left');
  drawFloats(x,0);for(const e of S.E)if(e.sayT>0)say(x,e.say,(e.x-S.x)*SCR.s,(gy()-98)*SCR.s);
  if(S.dist<700)word(x,S.dist<420?'Hold to dive':'Let go to climb',W/2,SCR.H*.5,20,'#fff')}
function finish(){UI.st='over';const old=best(SLUG,0),b=best(SLUG,S.score),nw=S.score>old&&old>0;const head=S.why==='hungry'?pickOf(['Gull Collapses Ten Feet From a Hot Dog','Hungry Bird Goes Home']):S.splats>S.eaten?'Beachgoers Advised to Bring Umbrellas':S.eaten>40?'Snack Bar Closes, Blames One Bird':pickOf(['Seagull at Large Near Snack Bar','Tourists Vow to Eat Indoors','Local Bird Has No Regrets']);
  panel(`${paper(head,`Witnesses report ${S.eaten} stolen snack${S.eaten===1?'':'s'} and ${S.splats} direct hit${S.splats===1?'':'s'}.`)}<div class="tot">${num(S.score)}<span>${nw?'New best!':'Best '+num(b)}</span></div><div class="stick"><div class="row"><button class="btn" id="mn">Hats</button><button class="btn pri" id="go">Fly again</button></div></div>`);$('go').onclick=start;$('mn').onclick=menu;if(nw)SFX.win()}
function menu(){UI.st='menu';S=null;Music.stop();const b=best(SLUG,0);hatN=Math.min(store('gull-hat')||0,3);if(b<HATS[hatN][2])hatN=0;
  panel(`<h2>Fry Thief</h2><p>You are a seagull. That is their lunch. You see the problem.</p><div class="how"><span><b>Hold Dive</b> to swoop. Let go to climb.</span><span><b>Splat</b> anyone you like. Snacks refill it.</span></div><div class="picks">${HATS.map((h,i)=>`<button class="pick" id="h${i}" aria-pressed="${i===hatN}" ${b<h[2]?'disabled style="opacity:.5"':''}><canvas width="46" height="40"></canvas><b>${h[0]}</b><span>${b<h[2]||!i?h[1]:'Yours.'}</span></button>`).join('')}</div><div class="stick"><div class="row"><button class="btn pri" id="go">Steal lunch</button></div></div>`);
  HATS.forEach((h,i)=>{const e=$('h'+i);e.querySelector('canvas').getContext('2d').drawImage(gullSpr(0,i),0,0);e.onclick=()=>{hatN=i;store('gull-hat',i);SFX.sel();HATS.forEach((_,j)=>$('h'+j).setAttribute('aria-pressed',j===i))}});$('go').onclick=start}
const people=[...new Set(ZONES.flatMap(z=>z.who))].map(k=>FOES[k]),poses=['idle0','idle1','grab','hurt',...[0,1,2,3,4,5].map(i=>'run'+i),...[0,1,2,3,4,5,6,7].map(i=>'walk'+i)];
const warm=()=>[...Object.keys(F).map(k=>()=>food(k)),...[0,1,2,3,4].map(i=>()=>gullSpr(i,hatN)),()=>DOG(0),()=>DOG(1),...['idle0','idle1','wind','swing','hurt'].map(p=>()=>sprite(GUARD,p,null)),...poses.flatMap(p=>people.map(c=>()=>sprite(c,p,null))),...[0,1,2,3].map(i=>()=>gullSpr(i,0)),...['dad','bird','noodle'].map(k=>()=>sprite(FOES[k],'down',null))];
mini({warm,view:()=>[210,226,330],size(){/* turned mid-flight: everything stays where it was, measured from the sand and the gull */const G=gy();if(S){const d=G-lastG,o=SCR.VW*.27;S.x+=S.sx-o;S.sx=o;S.y+=d;for(const e of S.E)if(e.k!=='dog'&&e.y!=null)e.y+=d;for(const b of S.D)b.y+=d;PT.length=0}lastG=G},menu,step,draw,hud,down(){S&&(S.touch=1)},up(){S&&(S.touch=0)},hook:{start,get s(){return S}}});
