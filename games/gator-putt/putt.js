/* Gator Putt: nine holes of beach mini golf seen from above. Drag back, let go. One to four players share a phone. */
const SLUG='gator-putt';
const SONG850={bpm:112,swing:.3,bass:'F2 . . C3 . . F2 . Bb2 . . F3 . . C3 . F2 . . C3 . . A2 . G2 . . D3 C3 . E3 .',lead:'A4 . C5 . . F5 . . D5 . . C5 . . . . A4 . C5 . . F5 . G5 . . E5 . C5 . . . F5 . . E5 . D5 . C5 . . D5 . . Bb4 . . A4 . . C5 . F4 . A4 . G4 . . F4 . . .',arp:'F4 . A4 C5',drums:'k..hs.h.k.khs.hh',wave:'triangle'};
const BR=4,MAXV=460,MAXS=8,COL=['#ffffff','#ff5aa5','#ffd23f','#5fd0f0'],NAME=['White','Pink','Yellow','Blue'];
const R4=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
const HOLES=[
 {n:'The Warm-Up',par:2,tip:'Use the wall. The wall is your friend.',bg:'sand',tee:[90,262],cup:[158,52],o:[[60,18],[186,18],[186,86],[120,86],[120,284],[60,284]],b:[[[60,18],[88,18],[60,46]]],bump:[[146,72,7]],sand:[[126,20,22,18]]},
 {n:'Gator Crossing',par:3,tip:'He bites. He also spits.',bg:'swamp',tee:[100,262],cup:[100,40],o:R4(36,16,164,284),water:[[36,142,48,30],[116,142,48,30]],gator:{y:92,x0:62,x1:138,v:38},b:[R4(36,196,66,204),R4(134,196,164,204)],bump:[[58,40,7],[142,40,7],[100,68,7]]},
 {n:'Timeshare Tower',par:3,tip:'Time the doors. Sign nothing.',bg:'sand',tee:[100,266],cup:[52,48],o:R4(26,16,174,284),b:[R4(26,128,86,158),R4(114,128,174,158),R4(92,60,100,104)],rotor:[100,182,25,1.5],sand:[[120,24,46,40]]},
 {n:'Two Bridges',par:3,tip:'The short way is short for a reason.',bg:'sea',tee:[104,266],cup:[104,42],o:R4(18,16,182,284),water:[[60,98,36,96],[112,98,70,96]],crab:{y:146,x0:26,x1:54,v:26},b:[R4(84,66,124,72)],bump:[[36,42,8]],boat:[148,170]},
 {n:'Pipe Dream',par:2,tip:'One pipe is great. One is fine. One is a joke.',bg:'sand',tee:[100,266],cup:[150,40],o:R4(26,16,174,284),b:[R4(26,158,174,174),R4(26,92,104,98)],pipes:[{a:[52,186],b:[52,148],d:[.5,-.87],c:'#ff8a3c'},{a:[100,186],b:[40,272],d:[1,-.25],c:'#a06ae0'},{a:[148,186],b:[150,148],d:[0,-1],c:'#39d08a'}],bump:[[70,226,7],[128,226,7]],sand:[[34,24,60,30]]},
 {n:'Mount Panama',par:3,tip:'It’s mostly a landfill. Mostly dormant.',bg:'jungle',tee:[100,268],cup:[100,102],o:[[60,16],[140,16],[180,56],[180,176],[130,204],[130,284],[70,284],[70,204],[20,176],[20,56]],hill:{x:100,y:102,r:62},b:[R4(78,184,122,191)],bump:[[36,74,7],[164,74,7]]},
 {n:'Hurricane Hole',par:3,tip:'Watch the palm trees, then putt.',bg:'storm',tee:[60,264],cup:[60,40],o:R4(24,16,176,284),wind:{y0:76,y1:206},water:[[142,76,34,130]],b:[R4(24,206,80,212),R4(56,68,112,74)],sand:[[118,26,46,26]]},
 {n:'Flamingo Alley',par:3,tip:'Every flamingo has something to say.',bg:'sand',tee:[100,268],cup:[100,38],o:R4(26,16,174,284),b:[[[26,16],[66,16],[26,62]],[[174,16],[134,16],[174,62]]],bump:[[60,208,8],[100,190,8],[140,208,8],[80,152,8],[120,152,8],[50,120,8],[150,120,8],[100,112,8],[74,76,8],[126,76,8]]},
 {n:'The Big One',par:2,tip:'He opens wide every few seconds.',bg:'swamp',tee:[100,268],cup:[100,46],o:[[78,16],[122,16],[122,96],[176,130],[176,284],[24,284],[24,130],[78,96]],b:[],gate:[78,96,122,96],gator:{y:172,x0:58,x1:142,v:52},bump:[[44,226,7],[156,226,7]]}];
for(const h of HOLES){h.seg=[];const ad=p=>p.forEach((q,i)=>{const w=p[(i+1)%p.length];h.seg.push([q[0],q[1],w[0],w[1],0,0])});ad(h.o);h.b.forEach(ad);h.bump=h.bump||[];h.water=h.water||[];h.sand=h.sand||[];h.pipes=h.pipes||[]}
const ping=(o,T)=>{const L=o.x1-o.x0,p=(T*o.v)%(2*L);return p<L?[o.x0+p,1]:[o.x1-(p-L),-1]};
const gateOpen=T=>(T%3.1)<1.75,windF=T=>{const p=T%5.2;return p<2.1?0:Math.min(1,(p-2.1)*2)*Math.min(1,(5.2-p)*2)},erupt=T=>(T%4.6)>3.9;
function segs(h,T){const s=h.seg.slice();if(h.rotor){const[x,y,l,w]=h.rotor;for(let i=0;i<4;i++){const a=T*w+i*1.5708;s.push([x,y,x+Math.cos(a)*l,y+Math.sin(a)*l,w,x,y])}}if(h.gate&&!gateOpen(T))s.push([...h.gate,0,0]);if(h.crab){const[x,d]=ping(h.crab,T),y=h.crab.y;for(const q of[[-9,-5,9,-5],[9,-5,9,6],[9,6,-9,6],[-9,6,-9,-5]])s.push([x+q[0],y+q[1],x+q[2],y+q[3],0,0,0,d*h.crab.v])}return s}
/* one physics step; pure apart from the ball, so the test bot can look ahead */
function sim(b,h,T,d){if(b.hold>0){b.hold-=d;if(b.gate){const[x]=ping(h.gator,T);b.x=x;b.y=h.gator.y}if(b.hold<=0){const a=b.gate?2.2+(T*7%4.6)-0.6:0;if(b.gate){b.vx=Math.cos(a)*250;b.vy=Math.sin(a)*250;b.cool=.9;b.gate=0;return'spit'}}return''}
  let ev='';const N=3,dt=d/N,S=segs(h,T);b.cool=Math.max(0,(b.cool||0)-d);
  for(let n=0;n<N;n++){let sp=Math.hypot(b.vx,b.vy),slow=78;for(const z of h.sand)if(b.x>z[0]&&b.x<z[0]+z[2]&&b.y>z[1]&&b.y<z[1]+z[3])slow=430;
    let ax=0,ay=0;if(h.hill){const dx=b.x-h.hill.x,dy=b.y-h.hill.y,l=Math.hypot(dx,dy);if(l<h.hill.r&&l>9){const f=erupt(T)?420:l>24?135:0;ax+=dx/l*f;ay+=dy/l*f}}
    if(h.wind&&b.y>h.wind.y0&&b.y<h.wind.y1)ax+=windF(T)*150;
    if(sp>0||ax||ay){b.vx+=ax*dt;b.vy+=ay*dt;sp=Math.hypot(b.vx,b.vy);const k=Math.max(0,sp-(slow+sp*.42)*dt)/(sp||1);b.vx*=k;b.vy*=k;b.x+=b.vx*dt;b.y+=b.vy*dt}
    for(const s of S){const ex=s[2]-s[0],ey=s[3]-s[1],t=clamp(((b.x-s[0])*ex+(b.y-s[1])*ey)/(ex*ex+ey*ey),0,1),px=s[0]+ex*t,py=s[1]+ey*t,dx=b.x-px,dy=b.y-py,l=Math.hypot(dx,dy);if(l<BR&&l>1e-6){const nx=dx/l,ny=dy/l;b.x=px+nx*BR;b.y=py+ny*BR;let wx=s[7]||0,wy=0;if(s[4]){wx=-(py-s[6])*s[4];wy=(px-s[5])*s[4]}const v=(b.vx-wx)*nx+(b.vy-wy)*ny;if(v<0){b.vx-=1.78*v*nx;b.vy-=1.78*v*ny;if(v<-25)ev='wall'}}}
    h.bump.forEach((q,i)=>{const dx=b.x-q[0],dy=b.y-q[1],l=Math.hypot(dx,dy);if(l<q[2]+BR){const nx=dx/l,ny=dy/l,v=b.vx*nx+b.vy*ny;b.x=q[0]+nx*(q[2]+BR);b.y=q[1]+ny*(q[2]+BR);if(v<0){b.vx-=2*v*nx;b.vy-=2*v*ny;b.vx+=nx*70;b.vy+=ny*70;ev='bump'+i}}});
    if(!b.cool)for(const p of h.pipes)if(Math.hypot(b.x-p.a[0],b.y-p.a[1])<9){const s=Math.max(120,Math.hypot(b.vx,b.vy)*.85);b.x=p.b[0];b.y=p.b[1];b.vx=p.d[0]*s;b.vy=p.d[1]*s;b.cool=.4;ev='pipe'}
    for(const w of h.water)if(b.x>w[0]&&b.x<w[0]+w[2]&&b.y>w[1]&&b.y<w[1]+w[3])return'water';
    if(h.gator&&!b.cool){const[x]=ping(h.gator,T);if(Math.hypot(b.x-x,b.y-h.gator.y)<14){b.hold=.9;b.gate=1;b.vx=b.vy=0;return'chomp'}}
    const cd=Math.hypot(b.x-h.cup[0],b.y-h.cup[1]);sp=Math.hypot(b.vx,b.vy);if(cd<6.6){if(sp<235)return'in';b.vx*=.93;b.vy*=.93;ev='lip'}}
  if(Math.hypot(b.vx,b.vy)<7&&!(h.wind&&b.y>h.wind.y0&&b.y<h.wind.y1&&windF(T)>0)&&!(h.hill&&Math.hypot(b.x-h.hill.x,b.y-h.hill.y)<h.hill.r&&Math.hypot(b.x-h.hill.x,b.y-h.hill.y)>24)){b.vx=b.vy=0;return'stop'}return ev}
/* ---- a round ---- */
let S=null,NP=1;
function start(n){NP=n||NP;S={h:0,p:0,T:0,cards:Array.from({length:NP},()=>[]),st:'intro',t:0,sh:0,b:null,sq:{},pts:Array(NP).fill(0),aces:0};play();Music.play(SONG850);tee()}
const H=()=>HOLES[S.h];
function tee(){const h=H();S.b={x:h.tee[0],y:h.tee[1],vx:0,vy:0};S.sh=0;S.st='aim';S.drag=null;S.trail=[];S.t=0;S.spot=null;S.k={a:-1.5708,p:.5};banner(NP>1?NAME[S.p]+' to putt':(S.h+1)+'. '+h.n,NP>1?(S.h+1)+'. '+h.n+', par '+h.par:h.tip)}
function shot(dx,dy){const b=S.b;S.spot=[b.x,b.y];b.vx=dx;b.vy=dy;S.sh++;S.st='roll';S.t=0;hiss(.05,2600,.4);tone(900,500,.05,'triangle',.3);buzz(20);S.trail=[];UI.ban=null}
const NICE=['HOLE IN ONE!','EAGLE!','BIRDIE!','PAR','Bogey','Double bogey'];
function sink(){const h=H(),d=S.sh-h.par,w=S.sh===1?NICE[0]:d<=-2?NICE[1]:d===-1?NICE[2]:d===0?NICE[3]:d===1?NICE[4]:d===2?NICE[5]:'Got there';S.st='done';S.t=0;hole(w);const pt=Math.max(50,500-d*150)+(S.sh===1?500:0);S.pts[S.p]+=pt;S.cards[S.p].push(S.sh);if(S.sh===1)S.aces++;SFX.eat();if(d<=0||S.sh===1)SFX.win();buzz(40);const a=spot(...h.cup);for(let i=0;i<(S.sh===1?5:1);i++)burst(a[0]+rand(-20,20)*i/2,a[1]+rand(-14,14)*i/2,['#ffd23f','#ff5aa5','#5fd0f0','#fff','#39d08a'],22,170)}
function hole(w){banner(w,S.sh+(S.sh===1?' stroke':' strokes')+', par '+H().par)}
function next(){if(++S.p<NP)return tee();S.p=0;if(S.h<8){S.h++;return tee()}finish()}
function step(d){S.T+=d;S.t+=d;for(const k in S.sq)S.sq[k]-=d;if(S.st==='done'){if(S.t>2.1)next();return}
  if(S.st==='aim'){if(IN.x||IN.y){S.k.on=1;S.k.a+=IN.x*1.7*d;S.k.p=clamp(S.k.p-IN.y*.7*d,.06,1)}if(S.k.on&&(took('p')||took('j')||took('k'))){shot(Math.cos(S.k.a)*S.k.p*MAXV,Math.sin(S.k.a)*S.k.p*MAXV);S.k.on=0}return}
  if(S.st==='sunk'){if(S.t>1.2){S.b.x=S.spot[0];S.b.y=S.spot[1];S.b.vx=S.b.vy=0;S.st='aim';if(S.sh>=MAXS)pickup()}return}
  const b=S.b,e=sim(b,H(),S.T,d),a=spot(b.x,b.y);if((S.T*60|0)%2===0){S.trail.push([b.x,b.y]);if(S.trail.length>16)S.trail.shift()}
  if(e==='wall'){tone(240,160,.05,'triangle',.25);buzz(6)}else if(e.startsWith('bump')){S.sq[e.slice(4)]=.3;tone(620+Math.random()*300,980,.1,'square',.12);buzz(14);burst(a[0],a[1],['#ff9cc2','#fff'],5,90)}
  else if(e==='pipe'){tone(200,700,.3,'sine',.3);S.trail=[]}else if(e==='chomp'){SFX.slam();buzz(50);float(a[0],a[1]-20,'CHOMP','#a8e05f',24)}else if(e==='spit'){SFX.squawk();float(a[0],a[1]-20,'PTOOEY','#fff',20)}
  else if(e==='water'){SFX.wash();burst(a[0],a[1],['#5fd0f0','#fff'],20,130);S.st='sunk';S.t=0;S.sh++;float(a[0],a[1]-14,'SPLASH +1','#8fe0ff',22,1.1)}
  else if(e==='lip'&&!S.lip){S.lip=1;float(a[0],a[1]-16,'TOO HOT','#ff8a5c',18)}else if(e==='in')return sink();
  if(H().hill&&erupt(S.T)&&Math.random()<.5)burst(...spot(...H().cup),['#ff5d4a','#ffb52e','#ffe66b'],3,150);
  if(e==='stop'||S.t>14){b.vx=b.vy=0;S.lip=0;if(S.sh>=MAXS)pickup();else S.st='aim'}}
function pickup(){S.st='done';S.t=0;S.cards[S.p].push(MAXS);S.pts[S.p]+=25;banner('Pick it up','Eight is plenty');SFX.lose()}
/* ---- aiming ---- */
/* on a wide screen the course lies on its side, tee on the left. Physics never changes, only the drawing and the touch direction */
const wide=()=>SCR.W>SCR.H*1.1;
const org=()=>wide()?[Math.round((SCR.VW-300)/2),Math.max(20,Math.round((SCR.VH-200)/2)+5)]:[Math.round((SCR.VW-200)/2),Math.max(20,Math.round((SCR.VH-300)/2)+6)];
const spot=(x,y)=>{const o=org();return wide()?[o[0]+300-y,o[1]+x]:[o[0]+x,o[1]+y]};
/* put the pen into course coordinates; returns the origin the drawing code adds */
function lay(g){const o=org();if(!wide())return o;g.translate(o[0]+300,o[1]);g.rotate(Math.PI/2);return[0,0]}
/* draw something that should stand upright at a point on the course */
function up(g,x,y,fn){g.save();g.translate(x,y);if(wide())g.rotate(-Math.PI/2);fn(g);g.restore()}
function aimV(){let dx=S.drag[0]-S.drag[2],dy=S.drag[1]-S.drag[3];if(wide())[dx,dy]=[dy,-dx];const l=Math.hypot(dx,dy),full=Math.min(84,230/SCR.k);/* a full-power pull is never longer than a thumb can reach */if(l<7)return null;const p=Math.pow(Math.min(1,(l-5)/full),1.25);return[dx/l*p*MAXV,dy/l*p*MAXV,p]}
const down=(x,y)=>{if(S.st==='aim'){S.drag=[x,y,x,y];S.k.on=0}},movep=(x,y)=>{if(S.drag){S.drag[2]=x;S.drag[3]=y}},upp=()=>{if(S.drag&&S.st==='aim'){const v=aimV();if(v)shot(v[0],v[1])}S.drag=null};
/* ---- drawing ---- */
const BGS={sand:['#f0dcae','#dcc28c'],swamp:['#4a6a3a','#3a5830'],sea:['#1f9ec0','#5fd0d8'],jungle:['#3a7a44','#2c6236'],storm:['#6a7488','#586274']};
const FLAM=pix('flam',26,34,x=>{line(x,[[-1,4],[-1,15]],2.6,OL);line(x,[[-1,4],[-1,15]],1.2,'#ff8a5c');oval(x,-1,1,8,5.6,'#ff6fa3',0,1);line(x,[[5,-1],[8,-7],[4,-12]],4.6,OL);line(x,[[5,-1],[8,-7],[4,-12]],2.8,'#ff8fb8');poly(x,[[3,-13],[-2,-10],[3,-9.6]],'#1c1826');oval(x,-3,0,4,2.6,'#ffb0d0')});
const TOPG=(i)=>pix('topg'+i,64,36,x=>{const w=i?3:-3;for(const[a,b]of[[-6,-10],[-6,10],[9,-10],[9,10]])line(x,[[a,b*.4],[a+(b>0?w:-w),b*1.2]],5,OL),line(x,[[a,b*.4],[a+(b>0?w:-w),b*1.2]],3.2,'#4f8f3a');poly(x,[[-8,-6],[-30,w],[-8,6]],'#4f8f3a',1);oval(x,1,0,13,8,'#5aa044',0,1);for(let k=-22;k<10;k+=5)bx(x,k,-1.2+(k<-10?w*.4:0),3,2.6,'#386b2a');poly(x,[[10,-6],[28,-9],[29,-4],[14,-1]],'#4f8f3a',1);poly(x,[[10,6],[28,9],[29,4],[14,1]],'#4f8f3a',1);poly(x,[[13,-1],[27,-4],[27,4],[13,1]],'#ff8a8a');for(let k=17;k<28;k+=3){bx(x,k,-5,1.6,2,'#fff');bx(x,k,3,1.6,2,'#fff')}oval(x,12,-5,2.4,2.4,'#ffe66b',0,1);oval(x,12,5,2.4,2.4,'#ffe66b',0,1)});
const CRAB=pix('crab',34,24,x=>{for(const s of[-1,1]){for(let i=0;i<3;i++)line(x,[[s*7,i*3-1],[s*13,i*4+1]],1.8,'#c8442e');line(x,[[s*7,-3],[s*12,-8]],3,'#e8553a');oval(x,s*12,-9,3.6,3,'#e8553a',0,1)}oval(x,0,1,9,6.4,'#e8553a',0,1);bx(x,-4,-7,2,4,'#fff');bx(x,2,-7,2,4,'#fff');bx(x,-3.4,-7,1.4,2,'#111');bx(x,2.6,-7,1.4,2,'#111')});
const HC={};
function trace(x,p,ox,oy){x.beginPath();p.forEach((q,i)=>i?x.lineTo(q[0]+ox,q[1]+oy):x.moveTo(q[0]+ox,q[1]+oy));x.closePath()}
function course(i){const W=SCR.VW,HH=SCR.VH,k=i+'|'+W+'|'+HH;if(HC[k])return HC[k];const h=HOLES[i],c=mk(W*2,HH*2),x=c.getContext('2d'),o0=org(),B=BGS[h.bg],R=rng(i+3);x.scale(2,2);x.fillStyle=B[0];x.fillRect(0,0,W,HH);for(let q=0;q<W*HH/160;q++)box(x,R()*W,R()*HH,2+R()*5,1,B[1]);
  /* bits of scenery outside the course */x.save();x.beginPath();x.rect(0,0,W,HH);x.clip();for(let q=0;q<9;q++){const a=q%2?R()*Math.max(8,o0[0]+14):W-R()*Math.max(8,o0[0]+14),b=30+R()*(HH-40);if(h.bg==='sea'){box(x,a-6,b,12,1,'#bff0f4')}else if(h.bg==='sand'){oval(x,a,b,3,2.4,'#fff6e4',0,1)}else{for(let l=0;l<5;l++)line(x,[[a,b],[a+(l-2)*4,b-8+Math.abs(l-2)*2]],2,l%2?'#2f9148':'#1f7038')}}x.restore();const[ox,oy]=lay(x);
  x.lineJoin='round';trace(x,h.o,ox+3,oy+5);x.lineWidth=13;x.strokeStyle='rgba(10,8,30,.3)';x.stroke();trace(x,h.o,ox,oy);x.lineWidth=14;x.strokeStyle=OL;x.stroke();x.lineWidth=11;x.strokeStyle='#a8683a';x.stroke();x.lineWidth=5;x.strokeStyle='#d8985a';x.stroke();
  trace(x,h.o,ox,oy);x.fillStyle='#46b45e';x.fill();x.save();trace(x,h.o,ox,oy);x.clip();for(let a=-10;a<20;a++)if(a&1){x.fillStyle='#3fa656';x.fillRect(0,oy+a*20,W,20)}
  for(const z of h.sand){oval(x,ox+z[0]+z[2]/2,oy+z[1]+z[3]/2,z[2]/2+1,z[3]/2+1,'#c8a868');oval(x,ox+z[0]+z[2]/2,oy+z[1]+z[3]/2+1,z[2]/2,z[3]/2,'#f0dcae');for(let q=0;q<14;q++)box(x,ox+z[0]+z[2]*(.2+R()*.6),oy+z[1]+z[3]*(.2+R()*.6),1,1,'#c8a868')}
  for(const w of h.water){box(x,ox+w[0]-1,oy+w[1]-2,w[2]+2,w[3]+4,'#1c5a70');box(x,ox+w[0],oy+w[1],w[2],w[3],'#1f9ec0')}
  if(h.n==='Two Bridges'){for(const[a,b]of[[18,42],[96,16]]){for(let q=98;q<194;q+=6){box(x,ox+a,oy+q,b,5,'#b98a58');box(x,ox+a,oy+q+5,b,1,'#8a6038')}}}
  if(h.n==='Gator Crossing')for(let q=84;q<116;q+=5){box(x,ox+q,oy+140,4,34,'#b98a58');box(x,ox+q+4,oy+140,1,34,'#8a6038')}
  if(h.hill){for(let r0=h.hill.r;r0>22;r0-=8)oval(x,ox+h.hill.x,oy+h.hill.y-(h.hill.r-r0)*.12,r0,r0*.97,mixc('#6a4a3a','#b87a4a',(h.hill.r-r0)/40));oval(x,ox+h.hill.x,oy+h.hill.y,24,23,OL);oval(x,ox+h.hill.x,oy+h.hill.y,22,21,'#e8553a');oval(x,ox+h.hill.x,oy+h.hill.y,17,16,'#46b45e')}
  if(h.wind)for(let y=h.wind.y0;y<h.wind.y1;y+=16)box(x,ox+26,oy+y,3,8,'#d8f0ff');
  x.fillStyle='rgba(10,30,20,.25)';trace(x,h.o,ox,oy);x.lineWidth=5;x.strokeStyle='rgba(10,30,20,.28)';x.stroke();x.restore();
  for(const p of h.b){trace(x,p,ox+2,oy+4);x.fillStyle='rgba(10,8,30,.3)';x.fill();trace(x,p,ox,oy);x.lineWidth=2.4;x.strokeStyle=OL;x.stroke();x.fillStyle='#a8683a';x.fill();x.save();x.clip();trace(x,p,ox,oy-3);x.fillStyle='#d8985a';x.fill();x.restore()}
  if(h.rotor){const a=ox+100,b=oy+118;for(const s of[-1,1]){const q=a+s*44;box(x,q-28,b-26,56,60,OL);box(x,q-26,b-24,52,56,'#f2eee2');for(let i=0;i<4;i++)for(let j=0;j<3;j++)win(x,q-21+i*12,b-19+j*17,7,9,'#5fd0f0','#17b3a6')}box(x,a-34,b-40,68,17,OL);box(x,a-32,b-38,64,13,'#ff5d4a');sign(x,'FREE TRIP*',a,b-31,9,'#fff')}
  if(h.boat)up(x,ox+h.boat[0],oy+h.boat[1],x=>{x.scale(.42,.42);wreckBoat(x,0,0,0,0)})
  /* tee mat and cup */box(x,ox+h.tee[0]-10,oy+h.tee[1]-6,20,12,'#2c7a40');for(const s of[-8,7])box(x,ox+h.tee[0]+s,oy+h.tee[1]-1,2,2,'#fff');oval(x,ox+h.cup[0],oy+h.cup[1],7.4,6.8,'#2c7a40');oval(x,ox+h.cup[0],oy+h.cup[1],5.6,5.2,'#0c1a14');
  return HC[k]=crisp2(c,W,HH)}
function crisp2(s,w,h){const c=mk(w,h),x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(s,0,0,w,h);return c}
function draw(g){if(!S){g.drawImage(course(0),0,0);return}const h=H(),T=S.T,b=S.b;g.drawImage(course(S.h),0,0);g.save();const[ox,oy]=lay(g);
  for(const w of h.water)for(let i=0;i<w[3];i+=9)for(let j=0;j<w[2];j+=16)box(g,ox+w[0]+(j+i*1.7+Math.sin(T*1.5+i)*4+8)%Math.max(8,w[2]-8),oy+w[1]+i+3,7,1,'#7fdcec');
  for(const p of h.pipes){for(const[q,e]of[[p.a,0],[p.b,1]]){oval(g,ox+q[0],oy+q[1],11,10,OL);oval(g,ox+q[0],oy+q[1],9.6,8.6,p.c);oval(g,ox+q[0],oy+q[1],6.6,5.6,e?shade(p.c,-.5):'#0c1a14')}}
  if(h.hill){const e=erupt(T),w=(T%4.6)>3.2;if(w&&!e&&(T*12|0)%2){g.globalAlpha=.4;oval(g,ox+h.cup[0],oy+h.cup[1],24,23,'#ff5d4a');g.globalAlpha=1}if(e){const k=((T%4.6)-3.9)/.7;g.lineWidth=5;g.strokeStyle='#ff8a3c';g.beginPath();g.arc(ox+h.cup[0],oy+h.cup[1],22+k*42,0,7);g.stroke();g.lineWidth=2;g.strokeStyle='#ffe66b';g.beginPath();g.arc(ox+h.cup[0],oy+h.cup[1],18+k*42,0,7);g.stroke()}}
  if(h.wind){const f=windF(T);for(let i=0;i<14;i++){const y=h.wind.y0+(i*37)%(h.wind.y1-h.wind.y0),q=((i*53+T*(40+f*320))%170);if(q<146&&f>.05){g.globalAlpha=f*.8;box(g,ox+26+q,oy+y,16*f+4,1,'#fff');g.globalAlpha=1}}up(g,ox+34,oy+206,g=>palm(g,0,0,48,4+f*26,1));up(g,ox+128,oy+72,g=>palm(g,0,0,44,4+f*26,1))}
  /* flag */const fl=Math.hypot(b.x-h.cup[0],b.y-h.cup[1])<30?12:0,fx=ox+h.cup[0],fy=oy+h.cup[1];
  h.bump.forEach((q,i)=>{const s=S.sq[i]>0?S.sq[i]:0;oval(g,ox+q[0]+2,oy+q[1]+3,q[2],q[2]*.8,'rgba(10,30,20,.3)');oval(g,ox+q[0],oy+q[1],q[2]+1,q[2],OL);oval(g,ox+q[0],oy+q[1],q[2],q[2]-1,s?'#fff':'#ff9cc2');up(g,ox+q[0],oy+q[1],g=>put(g,FLAM,0,-11,{sx:1+s,sy:1-s*.8}))});
  if(h.gator){const[x,dr]=ping(h.gator,T);oval(g,ox+x,oy+h.gator.y+4,20,8,'rgba(10,30,20,.3)');put(g,TOPG((T*5|0)%2),ox+x-(dr*6),oy+h.gator.y,{f:dr<0,s:1.05,sx:S.b.gate&&b.hold>0?1.15:1.05})}
  if(h.crab){const[x]=ping(h.crab,T);up(g,ox+x,oy+h.crab.y,g=>put(g,CRAB,0,0,{sy:1+Math.sin(T*14)*.06}))}
  if(h.rotor){const[x,y,l,w]=h.rotor;for(let i=0;i<4;i++){const a=T*w+i*1.5708,e=[ox+x+Math.cos(a)*l,oy+y+Math.sin(a)*l];line(g,[[ox+x+2,oy+y+3],[e[0]+2,e[1]+3]],5,'rgba(10,30,20,.3)');line(g,[[ox+x,oy+y],e],6,OL);line(g,[[ox+x,oy+y],e],3.6,i%2?'#ffd23f':'#17b3a6')}oval(g,ox+x,oy+y,4,4,'#ff5d4a',0,1)}
  if(h.gate){/* the big gator's face */const o=gateOpen(T),x=ox+100,y=oy+96;for(const s of[-1,1]){poly(g,[[x+s*22,y+2],[x+s*40,y+6],[x+s*46,y-40],[x+s*36,y-84],[x+s*22,y-86]],'#4f8f3a',1);oval(g,x+s*36,y-60,8,8,'#ffe66b',0,1);box(g,x+s*36-1,y-65,3,10,'#111');for(let i=0;i<5;i++)poly(g,[[x+s*22,y-10-i*14],[x+s*22,y-20-i*14],[x+s*15,y-15-i*14]],'#fff')}if(!o){for(let i=0;i<5;i++)poly(g,[[x-22+i*9,y-4],[x-13+i*9,y-4],[x-17.5+i*9,y+7]],'#fff',1);line(g,[[x-23,y-4],[x+23,y-4]],6,OL);line(g,[[x-23,y-4],[x+23,y-4]],3.6,'#5aa044')}}
  S.trail.forEach((p,i)=>{g.globalAlpha=i/26;box(g,ox+p[0]-1,oy+p[1]-1,3,3,'#fff')});g.globalAlpha=1;
  if(S.st!=='done'&&S.st!=='sunk'&&!(b.gate&&b.hold>0)){oval(g,ox+b.x+1.5,oy+b.y+2.5,4,3.4,'rgba(10,30,20,.4)');oval(g,ox+b.x,oy+b.y,4,4,COL[S.p],0,1);box(g,ox+b.x-2,oy+b.y-2,2,2,'#fff')}
  up(g,fx,fy,g=>{box(g,-1,-34-fl,3,34,OL);box(g,0,-33-fl,1,33,'#fff');const wv=Math.sin(T*6)*1.6;poly(g,[[1,-33-fl],[17,-28-fl+wv],[1,-22-fl]],'#ff5d4a',1)});
  const v=S.st==='aim'?(S.drag?aimV():S.k.on?[Math.cos(S.k.a)*S.k.p*MAXV,Math.sin(S.k.a)*S.k.p*MAXV,S.k.p]:null):null;
  if(v){const c=v[2]<.5?mixc('#39d08a','#ffd23f',v[2]*2):mixc('#ffd23f','#ff5d4a',v[2]*2-1),q={x:b.x,y:b.y,vx:v[0],vy:v[1]};for(let i=0;i<30;i++){for(let j=0;j<2;j++){const vy=sim(q,{seg:h.seg,sand:h.sand,water:[],pipes:[],bump:h.bump,cup:[-99,-99]},0,1/60);if(vy==='stop')i=99}if(i%2===0&&i<99)box(g,ox+q.x-1,oy+q.y-1,3,3,'#fff')}const l=Math.hypot(v[0],v[1]);line(g,[[ox+b.x,oy+b.y],[ox+b.x-v[0]/l*v[2]*44,oy+b.y-v[1]/l*v[2]*44]],5,OL);line(g,[[ox+b.x,oy+b.y],[ox+b.x-v[0]/l*v[2]*44,oy+b.y-v[1]/l*v[2]*44]],3,c);S.pw=[v[2],c]}else S.pw=null;g.restore();
  drawParts(g,0)}
function hud(x){const h=H(),W=SCR.W;x.fillStyle='rgba(12,20,30,.82)';x.fillRect(0,0,W,34);word(x,(S.h+1)+'/9',26,18,16,'#ffd23f');txt(x,h.n,54,18,14,'#fff','left');txt(x,'Par '+h.par,W-118,18,14,'#cfe4f2','right');word(x,'Stroke '+(S.st==='aim'?S.sh+1:S.sh),W-10,18,15,NP>1?COL[S.p]:'#fff','right');
  if(S.pw){x.fillStyle='#16121e';x.fillRect(W/2-72,SCR.H-24,144,16);x.fillStyle=S.pw[1];x.fillRect(W/2-70,SCR.H-22,140*S.pw[0],12)}else if(S.st==='aim'&&!S.h&&S.sh<2&&!UI.ban)word(x,'Drag back, let go',W/2,SCR.H-22,17,'#fff');drawFloats(x,0)}
/* ---- cards ---- */
function table(){const tot=S.cards.map(c=>c.reduce((a,b)=>a+b,0)),par=HOLES.reduce((a,h)=>a+h.par,0),mn=Math.min(...tot);return{tot,par,html:`<table class="score"><tr><th>Hole</th><th>Par</th>${S.cards.map((_,i)=>`<th style="color:${COL[i]}">${NP>1?NAME[i]:'You'}</th>`).join('')}</tr>${HOLES.map((h,i)=>`<tr><td>${h.n}</td><td>${h.par}</td>${S.cards.map(c=>`<td class="${c[i]<h.par?'lead':''}">${c[i]}</td>`).join('')}</tr>`).join('')}<tr><td><b>Total</b></td><td>${par}</td>${tot.map(t=>`<td class="${t===mn?'lead':''}"><b>${t}</b></td>`).join('')}</tr></table>`}}
function finish(){UI.st='over';Music.stop();const t=table(),top=Math.max(...S.pts),old=best(SLUG,0),b=best(SLUG,top),nw=top>old&&old>0;SFX.win();const mn=Math.min(...t.tot),w=t.tot.map((v,i)=>v===mn?NAME[i]:0).filter(Boolean),d=t.tot[0]-t.par;
  const head=NP>1?(w.length>1?w.join(' and ')+' Tie, Demand Recount':w[0]+' Ball Takes the Front Beach Open'):S.aces?'Hole in One Witnessed by Gator':d<=0?'Local Putter Humbles Course':d<8?'Golfer Survives Gator Putt':'Course Wins Again';
  panel(`${paper(head,NP>1?'The losers are buying.':d===0?'Dead even with par.':`Finished ${Math.abs(d)} ${d<0?'under':'over'} par.`)}${t.html}<div class="tot">${num(top)}<span>${nw?'New best!':'Best '+num(b)}</span></div><div class="stick"><div class="row"><button class="btn" id="mn">Players</button><button class="btn pri" id="go">Play again</button></div></div>`);$('go').onclick=()=>start();$('mn').onclick=menu}
function menu(){UI.st='menu';S=null;Music.stop();panel(`<h2>Gator Putt</h2><p>Nine holes of beach mini golf. The gators are not decorations.</p><div class="how"><span><b>Drag back</b> anywhere and let go to putt.</span><span><b>Play together</b> by passing the screen after each hole.</span></div><div class="picks">${[1,2,3,4].map(i=>`<button class="pick" id="np${i}" aria-pressed="${i===NP}" style="padding-top:8px"><b>${i} player${i>1?'s':''}</b></button>`).join('')}</div><div class="stick"><div class="row"><button class="btn pri" id="go">Tee off</button></div></div>`);
  for(let i=1;i<5;i++)$('np'+i).onclick=()=>{NP=i;SFX.sel();for(let j=1;j<5;j++)$('np'+j).setAttribute('aria-pressed',j===i)};$('go').onclick=()=>start()}
const warm=()=>[()=>TOPG(0),()=>TOPG(1),...HOLES.map((_,i)=>()=>course(i))];
mini({warm,view:()=>{const r=$('stage').getBoundingClientRect();return r.width>r.height*1.1?[340,232,9999]:[212,332,9999]},size(){const k=SCR.VW+'|'+SCR.VH;if(HC.k!==k){for(const q in HC)delete HC[q];HC.k=k;if(S)S.drag=null}},menu,step,draw,hud,down,move:movep,up:upp,hook:{start,sim,HOLES,shot,go(i){S.h=i;tee();UI.ban=null},get s(){return S}}});
