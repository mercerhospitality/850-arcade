/* 850 Arcade fighters: every person is a jointed puppet drawn in code, rasterised to small hard-edged sprites with an outline. */
const FW=204,FH=140,FX=94,FY=130,SS=4,OL='#1b1424';
const D2=Math.PI/180,vec=(a,l)=>[Math.sin(a*D2)*l,Math.cos(a*D2)*l];
function shade(h,k){const n=parseInt(h.slice(1),16);const f=v=>clamp(Math.round(k<0?v*(1+k):v+(255-v)*k),0,255);return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`}
/* poses. Angles are absolute: 0 hangs down, 90 points ahead, 180 points up. n = near limb, f = far limb. */
const POSE={
 idle0:{l:5,an:[18,128],af:[48,122],ln:[-20,-26],lf:[24,6],w:140},idle1:{l:6,hy:1.5,an:[14,122],af:[44,116],ln:[-24,-28],lf:[28,4],w:137},
 jab:{l:12,hx:3,an:[-20,112],af:[82,90],ln:[-28,-34],lf:[34,8],w:120},cross:{l:18,hx:6,an:[88,90],af:[10,120],ln:[-36,-38],lf:[40,6],w:92},
 upper0:{l:22,hy:9,an:[-10,60],af:[30,120],ln:[-10,-62],lf:[58,2],w:60},upper:{l:-8,hy:-3,an:[158,176],af:[-14,70],ln:[-16,-22],lf:[18,2],w:176},
 kick0:{l:-4,an:[10,110],af:[40,120],ln:[62,-24],lf:[-4,-8],w:140},kick:{l:-24,hx:4,an:[-34,40],af:[36,110],ln:[96,92],lf:[-10,-6],w:100},
 jump:{l:8,an:[-30,80],af:[70,130],ln:[52,-34],lf:[76,-8],w:150},jkick:{l:-14,an:[-40,30],af:[30,110],ln:[72,74],lf:[62,-46],w:120},
 wind:{l:-14,hx:-3,an:[-70,-120],af:[60,110],ln:[-14,-20],lf:[20,2],w:-150},swing:{l:20,hx:6,an:[74,80],af:[-20,50],ln:[-34,-36],lf:[42,6],w:72},over:{l:-12,an:[176,196],af:[160,184],ln:[-14,-20],lf:[18,2],w:205},
 hurt:{l:-22,hx:-3,h:-18,an:[-30,38],af:[24,70],ln:[-8,-26],lf:[30,14],w:40,ouch:1},
 fall:{l:-8,hx:14,rot:-62,hy:-14,h:-10,an:[120,150],af:[70,100],ln:[28,-10],lf:[56,20],w:160,ouch:1},down:{l:0,hx:34,rot:-90,hy:31,h:-6,an:[150,166],af:[30,60],ln:[6,-14],lf:[14,4],w:160,ouch:1},
 up:{l:44,hy:17,an:[40,20],af:[60,40],ln:[34,-74],lf:[84,-4],w:70},
 roar:{l:-10,h:-14,an:[128,168],af:[112,160],ln:[-22,-24],lf:[26,6],w:170,ouch:1},win0:{l:-4,an:[150,178],af:[-24,52],ln:[-12,-12],lf:[12,6],w:178},win1:{l:-6,hy:-2,an:[164,190],af:[-20,58],ln:[-12,-12],lf:[12,6],w:186},
 grab:{l:14,hx:3,an:[62,98],af:[70,104],ln:[-24,-28],lf:[30,6],w:100},knee:{l:4,hx:4,an:[62,104],af:[70,108],ln:[96,-6],lf:[-8,-10],w:100},block:{l:-6,hy:3,an:[34,150],af:[52,160],ln:[-26,-34],lf:[34,2],w:165},
 roll0:{l:52,hy:16,an:[60,110],af:[70,120],ln:[70,-50],lf:[84,-30],w:100},roll1:{l:58,hx:4,rot:80,gy:-25,an:[60,130],af:[70,140],ln:[96,-40],lf:[104,-30],w:100},roll2:{l:58,hx:8,rot:178,gy:-25,an:[60,130],af:[70,140],ln:[96,-40],lf:[104,-30],w:100},roll3:{l:56,hx:10,rot:276,gy:10,an:[60,130],af:[70,140],ln:[92,-40],lf:[100,-30],w:100},
 dash:{l:34,hx:6,an:[-50,-10],af:[70,90],ln:[-48,-70],lf:[60,0],w:80}
};
for(let i=0;i<8;i++){const p=i/8*6.283,s=Math.sin(p),c=Math.cos(p);POSE['walk'+i]={l:7,hy:Math.abs(c)*-1.6,an:[-s*24+8,70-s*18],af:[s*24+16,84+s*18],ln:[s*30,s*30-Math.max(0,c)*46-4],lf:[-s*30,-s*30-Math.max(0,-c)*46-4],w:130}}

for(let i=0;i<6;i++){const p=i/6*6.283,s=Math.sin(p),c=Math.cos(p);POSE['run'+i]={l:22,hx:2,an:[-s*52,80-s*40],af:[s*52+6,96+s*34],ln:[s*50+8,s*46-Math.max(0,c)*78-6],lf:[-s*50+8,-s*46-Math.max(0,-c)*78-6],w:120}}

function line(x,pts,w,col){x.lineCap=x.lineJoin='round';x.lineWidth=w;x.strokeStyle=col;x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke()}
function shadeLine(x,pts,w,col){line(x,pts,w,shade(col,-.24));line(x,pts.map(p=>[p[0]+w*.13,p[1]-w*.12]),w*.68,col);line(x,pts.map(p=>[p[0]+w*.24,p[1]-w*.22]),w*.2,shade(col,.28))}
function oval(x,a,b,rx,ry,col,r,ol){x.beginPath();x.ellipse(a,b,rx,ry,r||0,0,7);x.fillStyle=col;if(ol){x.lineWidth=2;x.strokeStyle=OL;x.stroke()}x.fill()}
function poly(x,p,col,ol){x.beginPath();p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.closePath();if(ol){x.lineWidth=2;x.lineJoin='round';x.strokeStyle=OL;x.stroke()}x.fillStyle=col;x.fill()}
const bx=(x,a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};

/* things people hold or throw. Origin is the grip, +x points away from the hand. */
const PROP={
 noodle(x){line(x,[[-4,0],[14,-2],[30,1],[42,-2]],8,OL);line(x,[[-4,0],[14,-2],[30,1],[42,-2]],6,'#ff5aa5');line(x,[[-4,-1],[14,-3],[30,0],[41,-3]],1.6,'#ffb0d6')},
 flamingo(x){line(x,[[-4,0],[20,0]],3.4,OL);line(x,[[-4,0],[20,0]],1.6,'#c9d2d8');oval(x,27,0,9,6,'#ff6fa3',0,1);line(x,[[32,-3],[38,-9],[35,-15]],5,OL);line(x,[[32,-3],[38,-9],[35,-15]],3,'#ff8fb8');bx(x,34,-17,4,2,'#20202a');oval(x,25,1,5,2.6,'#ff9cc2')},
 umbrella(x){line(x,[[-8,0],[44,0]],4,OL);line(x,[[-8,0],[44,0]],2,'#e8e2d4');poly(x,[[18,-4],[46,-10],[52,0],[46,10],[18,4]],'#ff5d4a',1);poly(x,[[18,-1.5],[48,-4],[52,0],[48,4],[18,1.5]],'#fff3dc')},
 bigumb(x){line(x,[[-16,0],[54,0]],5,OL);line(x,[[-16,0],[54,0]],2.6,'#e8e2d4');poly(x,[[14,-9],[50,-16],[60,0],[50,16],[14,9]],'#2aa7d8',1);poly(x,[[14,-3],[55,-6],[60,0],[55,6],[14,3]],'#ffd23f')},
 oar(x){line(x,[[-10,0],[32,0]],4.4,OL);line(x,[[-10,0],[32,0]],2.6,'#c08a4e');poly(x,[[28,-3],[34,-6],[50,-5],[52,0],[50,5],[34,6],[28,3]],'#d8a868',1);bx(x,44,-4,3,8,'#c8321c')},
 fish(x){poly(x,[[0,0],[-6,-5],[-7,5]],'#7f95a5',1);oval(x,14,0,15,6,'#8fa9b8',0,1);oval(x,14,2,12,3,'#dfe8ea');bx(x,23,-3,2,2,'#111');line(x,[[8,-5],[14,-9],[17,-5]],2,'#6b8494')},
 knife(x){bx(x,-3,-2.6,8,5.2,OL);bx(x,-2,-1.6,6,3.2,'#7a4a28');poly(x,[[5,-2.4],[17,-2],[21,1],[5,2.4]],'#dfe9f0',1);bx(x,6,-1.4,10,1.2,'#fff')},
 hook(x){bx(x,-3,-4,7,8,OL);bx(x,-2,-3,5,6,'#555b66');line(x,[[4,0],[12,0],[17,4],[13,9],[8,8]],4.6,OL);line(x,[[4,0],[12,0],[17,4],[13,9],[8,8]],2.4,'#d8e2ea')},
 ladle(x){line(x,[[-4,0],[22,0]],4,OL);line(x,[[-4,0],[22,0]],2,'#cfd8de');oval(x,27,1,7,6,'#aeb9c2',0,1);oval(x,27,-1,5,3,'#5b3a24')},
 pan(x){line(x,[[-4,0],[12,0]],5,OL);line(x,[[-4,0],[12,0]],3,'#6b4a30');oval(x,22,0,11,10,'#3a3f4a',0,1);oval(x,21,-2,8,6.5,'#59606e')},
 anchor(x){line(x,[[-22,0],[10,0]],3.4,OL);for(let i=-20;i<10;i+=5)oval(x,i,0,2.2,1.5,'#9aa4ae');line(x,[[10,0],[40,0]],7,OL);line(x,[[10,0],[40,0]],4.6,'#5f6975');line(x,[[28,-15],[39,-9],[42,0],[39,9],[28,15]],7.4,OL);line(x,[[28,-15],[39,-9],[42,0],[39,9],[28,15]],4.8,'#707b88');line(x,[[15,-7],[15,7]],4,'#707b88')},
 stick(x){line(x,[[-3,0],[30,0]],3.4,OL);line(x,[[-3,0],[30,0]],1.5,'#b9c4cc');bx(x,29,-6,6,12,OL);bx(x,30,-5,4,10,'#8fe0ff')},
 detector(x){line(x,[[-10,0],[30,0]],3.6,OL);line(x,[[-10,0],[30,0]],1.8,'#8a949e');oval(x,34,0,5,10,'#2d3540',0,1);oval(x,34,0,2.6,7,'#ffb52e');bx(x,0,-5,7,5,'#2d3540')},
 camera(x){bx(x,-3,-5,12,9,OL);bx(x,-2,-4,10,7,'#30363f');oval(x,8,-1,3.4,3.4,'#7fd0f0',0,1)},
 paper(x){poly(x,[[-7,-6],[7,-5],[8,6],[-6,5]],'#fff',1);bx(x,-5,-4,11,4,'#22b0c8');bx(x,-4,2,8,1,'#888')},
 ball(x){oval(x,0,0,8.6,8.6,'#23262e',0,1);oval(x,-1.5,-2,5.6,5,'#3c414d');oval(x,-3,-4,2,1.6,'#9aa4b4')},
 mop(x){line(x,[[-10,0],[34,0]],4,OL);line(x,[[-10,0],[34,0]],2.2,'#c08a4e');bx(x,31,-7,5,14,OL);bx(x,32,-6,3,12,'#5a7ad8');for(let i=-3;i<4;i++)line(x,[[35,i*2],[46+(i%2?0:4),i*3.6]],3.4,i%2?'#d8dccf':'#f4f2e6')},
 record(x){oval(x,0,0,11,11,'#1c1826',0,1);oval(x,0,0,8,8,'#34304a');oval(x,0,0,6.4,6.4,'#1c1826');oval(x,0,0,4,4,'#ff5aa5');oval(x,0,0,1.2,1.2,'#fff');bx(x,3,-8,3,2,'#8a86a8')},
 rocket(x){line(x,[[-16,0],[2,0]],2.4,'#c08a4e');bx(x,-3,-4.4,16,9,OL);bx(x,-2,-3.4,14,7,'#e8433a');bx(x,3,-3.4,3,7,'#fff');poly(x,[[12,-5],[20,0],[12,5]],'#ffd23f',1);poly(x,[[-18,-3],[-26,0],[-18,3]],'#ff8a3c')},
 glow(x){line(x,[[-3,0],[34,0]],8,OL);line(x,[[-3,0],[34,0]],5.6,'#39f08a');line(x,[[0,-1],[32,-1]],1.8,'#d8ffe6')},
 sparkler(x){line(x,[[-4,0],[24,0]],2.6,OL);line(x,[[-4,0],[24,0]],1.2,'#c9d2d8');for(let i=0;i<10;i++){const a=i*.628,r=i%2?13:8;line(x,[[24,0],[24+Math.cos(a)*r,Math.sin(a)*r]],i%2?1.4:2.4,i%2?'#ffe66b':'#fff6c8')}oval(x,24,0,3.4,3.4,'#fff')},
 tray(x){oval(x,4,0,13,4,'#b7c2ca',0,1);bx(x,0,-9,5,8,'#ff7a4a');bx(x,8,-7,4,6,'#ffe07a')},
 flip(x){oval(x,3,0,10,4.4,'#18b0a4',0,1);oval(x,3,-1,8,2.6,'#6fe0d4');line(x,[[8,0],[3,-3],[3,3]],1.6,'#0b5a55')},
 shell(x){oval(x,0,0,7,5,'#cfc8bb',.4,1);oval(x,1,-1,4,2.6,'#f7f3ea',.4)},
 net(x){x.strokeStyle='#d7cfae';x.lineWidth=1.2;for(let i=-10;i<=10;i+=5){x.beginPath();x.moveTo(i,-10);x.lineTo(i+3,10);x.moveTo(-10,i);x.lineTo(10,i);x.stroke()}for(let i=0;i<8;i++){const a=i/8*6.28;oval(x,Math.cos(a)*11,Math.sin(a)*11,1.8,1.8,'#6b7480',0,1)}},
 lasso(x){oval(x,0,0,12,5,OL);oval(x,0,0,10.5,3.6,'#ffd23f')},
 gator(x){poly(x,[[-36,0],[-14,-7],[8,-8],[14,-6],[38,-3],[38,1],[14,7],[-14,7]],'#4f8f3a',1);poly(x,[[-34,2],[-12,4],[12,4],[36,1],[14,7],[-14,7]],'#c9d98a');for(let i=-28;i<10;i+=6)poly(x,[[i,-5-(i>-16?2:0)],[i+3,-10],[i+6,-6]],'#386b2a');bx(x,12,-9,4,4,'#fff');bx(x,14,-8,2,2,'#111');for(let i=18;i<37;i+=4)bx(x,i,0,2,2,'#fff');line(x,[[-10,6],[-12,12]],4,'#4f8f3a');line(x,[[8,6],[10,12]],4,'#4f8f3a')},
 pelican(x){oval(x,-4,0,13,7,'#8d7b68',0,1);poly(x,[[-6,-3],[-26,-14],[-16,2]],'#6f5f50',1);poly(x,[[-2,-4],[4,-20],[8,-2]],'#a08e7a',1);line(x,[[7,-2],[14,-5]],6,'#e9e2d2');poly(x,[[14,-8],[36,-1],[15,4]],'#f0a53a',1);poly(x,[[15,-2],[33,0],[18,8]],'#e08a5a');bx(x,14,-7,2,2,'#111')},
 trap(x){bx(x,-11,-9,22,18,OL);bx(x,-10,-8,20,16,'#c7a56a');x.strokeStyle='#5a4322';x.lineWidth=1.4;for(let i=-8;i<=8;i+=4){x.beginPath();x.moveTo(i,-8);x.lineTo(i,8);x.moveTo(-10,i);x.lineTo(10,i);x.stroke()}}
};
const PC={};/* prop sprites by kind and 16 angles */
function prop(kind,ang){const i=((Math.round(ang/22.5)%16)+16)%16,k=kind+i;if(PC[k])return PC[k];const x=scratch(0,256,256);x.scale(2,2);x.translate(64,64);x.rotate(i*22.5*D2);PROP[kind](x);x.restore();return PC[k]=crisp(x.canvas,128,128,256,256)}
function drawTorso(x,c,L){const b=c.b||1,sw=8.6*b,ww=(c.fem?5.6:7)*b,T=c.top||{},col=T.c||c.skin,path=()=>{x.beginPath();x.moveTo(-ww,1);x.quadraticCurveTo(-ww-1,-L*.5,-sw,-L+3);x.quadraticCurveTo(-sw+1,-L-2,0,-L-2.5);x.quadraticCurveTo(sw,-L-2,sw,-L+4);if(c.belly)x.bezierCurveTo(sw+c.belly*.6,-L*.62,ww+c.belly*1.3,-L*.12,ww-1,2);else if(c.fem)x.bezierCurveTo(sw+4.4,-L*.72,sw+1.5,-L*.5,ww-1,1);else x.quadraticCurveTo(sw+.6,-L*.5,ww,1);x.closePath()};
  path();x.lineWidth=2;x.strokeStyle=OL;x.lineJoin='round';x.stroke();x.save();path();x.clip();x.fillStyle=col;x.fillRect(-30,-50,70,60);
  const skin=c.skin,k=T.k;
  if(k==='tank'){x.fillStyle=skin;x.fillRect(-30,-50,70,50-L+5);x.fillStyle=col;x.fillRect(-sw*.55,-L-3,3,10);x.fillRect(sw*.35,-L-3,3,10)}
  if(k==='haw'||k==='open'){const R=rng(9);for(let i=0;i<16;i++){const a=-sw+R()*(sw*2+10),q=-L+R()*L;x.fillStyle=(T.p||['#fff','#ffd23f'])[i%2];x.fillRect(a-1.4,q-.4,2.8,1);x.fillRect(a-.5,q-1.4,1,2.8)}}
  if(k==='open'||k==='vest'){x.fillStyle=skin;poly(x,[[sw*.05,-L-3],[sw+20,-L-3],[sw+20,4],[ww*.15,4]],skin);x.fillStyle=shade(skin,-.18);x.fillRect(ww*.5,-L*.45,5,.9);x.fillRect(ww*.45,-L*.28,5,.9)}
  if(k==='stripe'){x.fillStyle=T.p||'#24406a';for(let q=-L-2;q<4;q+=5)x.fillRect(-30,q,70,2.4)}
  if(k==='bikini'){x.fillStyle=skin;x.fillRect(-30,-50,70,60);x.fillStyle=col;x.fillRect(-sw,-L*.78,sw*2+6,L*.26);x.fillRect(-sw*.2,-L-3,2,8)}
  if(k==='apron'){x.fillStyle=T.p||'#f4efe2';x.fillRect(sw*.0,-L*.86,30,40);x.fillStyle='rgba(120,60,30,.55)';x.fillRect(sw*.6,-L*.4,4,2);x.fillRect(sw*.2,-L*.2,3,2)}
  if(k==='over'){x.fillStyle=T.p||'#c9a227';x.fillRect(-30,-L*.55,70,40);x.fillRect(-sw*.4,-L-3,3.4,20);x.fillRect(sw*.42,-L-3,3.4,20);x.fillStyle='#fff';x.fillRect(sw*.5,-L*.52,1.6,1.6)}
  if(k==='coat'){x.fillStyle=T.p||'#ffd23f';x.fillRect(sw*.35,-L*.85,1.8,1.8);x.fillRect(sw*.35,-L*.6,1.8,1.8);x.fillRect(sw*.35,-L*.35,1.8,1.8);x.fillStyle=shade(col,.2);x.fillRect(sw*.05,-L,1,50)}
  if(k==='suit'){poly(x,[[sw*.1,-L-3],[sw+9,-L-3],[sw*.75,-L*.35]],'#fff');poly(x,[[sw*.5,-L-1],[sw*.9,-L-1],[sw*.95,-L*.42],[sw*.72,-L*.34]],T.p||'#e63b6f')}
  if(k==='bare'){x.fillStyle=shade(skin,-.2);x.fillRect(ww*.2,-L*.62,6,1);if(!c.belly){x.fillRect(ww*.45,-L*.4,4,.9);x.fillRect(ww*.45,-L*.24,4,.9)}}
  if(k==='logo'){x.fillStyle=T.p||'#fff';x.fillRect(sw*.05,-L*.72,6,1.6);x.fillRect(sw*.05,-L*.58,4.6,1.6)}
  /* light from the front, shade down the back */x.globalAlpha=.24;x.fillStyle='#1b0f2a';x.beginPath();x.moveTo(-30,-50);x.lineTo(-sw*.45,-50);x.quadraticCurveTo(-ww*.1,-L*.5,-ww*.35,6);x.lineTo(-30,6);x.fill();x.fillRect(-30,-2.5,70,5);x.globalAlpha=.16;x.fillStyle='#fff';x.fillRect(sw*.55,-L-3,3,L*.55);x.globalAlpha=1;x.restore();
  bx(x,-ww-.5,-1.2,ww*2+(c.belly?c.belly*.4:0),2.6,c.belt||shade(c.legs.c,-.35))}
function drawHead(x,c,ouch){const s=c.skin,h=c.hair||{},hc=h.c||'#5a3a22';
  if(c.head==='gator'){/* a very large alligator, standing up */poly(x,[[-9,2],[-10,-9],[-4,-15],[3,-15],[8,-11],[27,-9],[30,-6],[29,-3],[8,-1]],s,1);poly(x,ouch?[[4,0],[27,6],[25,9],[2,6]]:[[4,0],[28,-2],[27,2],[2,5]],shade(s,-.2),1);bx(x,-3,-19,8,6,OL);oval(x,1,-15.5,3.4,3.4,'#ffe66b');bx(x,1.4,-17,1.8,3.6,'#111');for(let i=10;i<28;i+=4)poly(x,[[i,-3.4],[i+3,-3.4],[i+1.5,0]],'#fff');bx(x,26,-9,2,1.6,'#20301a');x.fillStyle=shade(s,-.3);for(let i=0;i<4;i++)x.fillRect(-9+i*3,-13+i*2,2,2);
    if(c.hat)hat(x,c,-1.5,-13);return}
  if(c.head==='crab'){/* a crab, promoted */const d=shade(s,-.22),lt=shade(s,.25);
    poly(x,[[-15,-6],[-11,-13],[-2,-15],[9,-14],[16,-8],[14,0],[6,4],[-7,4],[-14,0]],s,1);poly(x,[[-13,-6],[-9,-11.6],[0,-13.4],[8,-12.6],[12,-9],[2,-10],[-8,-8]],lt);poly(x,[[-13,0],[13,0],[6,3.4],[-7,3.4]],d);for(const a of[-10,-5,0])oval(x,a,-5,1.3,1.3,d);for(const a of[-15,-13.5,15,13.6])bx(x,a-1,-5+Math.abs(a)%2*3,2.4,2.4,d);if(ouch)oval(x,8,-2,2.8,2.6,'#5a1420');else line(x,[[4,-1.6],[8,-2.6],[12,-1.4]],1.5,'#5a1420');if(c.hat)hat(x,c,-2,-14);for(const[a,b]of[[7,-17],[13,-15]]){line(x,[[a-1,-9],[a+1,b]],4,OL);line(x,[[a-1,-9],[a+1,b]],2,s);oval(x,a+1.4,b,3.5,3.7,'#fff',0,1);bx(x,ouch?a:a+2,b-1.6,2,3.4,'#111')}return}
  /* hair behind */
  if(h.k==='mullet'){poly(x,[[-8,-12],[-11,-2],[-14,7],[-6,8],[-2,-2]],hc,1);x.fillStyle=shade(hc,.2);x.fillRect(-11,0,1.4,6)}
  if(h.k==='long'){poly(x,[[-7,-16],[-11,-4],[-13,12],[-5,13],[1,-3]],hc,1);x.fillStyle=shade(hc,.22);x.fillRect(-10,-2,1.4,11);x.fillRect(-7.4,0,1.2,10)}
  if(h.k==='pony'){poly(x,[[-7,-13],[-15,-12],[-19,-2],[-15,6],[-13,-2],[-8,-6]],hc,1);bx(x,-9,-12,2.6,3,'#ff5d4a')}
  if(h.k==='bun')oval(x,-6,-17,4.6,4.6,hc,0,1);
  /* skull and jaw */
  x.beginPath();x.moveTo(-8,-6);x.bezierCurveTo(-9.4,-19,8.4,-19.4,8.2,-8);x.lineTo(10.6,-4.6);x.lineTo(8.6,-3.2);x.lineTo(8.4,1.4);x.quadraticCurveTo(6,4.6,1,3.4);x.quadraticCurveTo(-6,2,-8,-6);x.closePath();x.lineWidth=2;x.strokeStyle=OL;x.lineJoin='round';x.stroke();x.fillStyle=s;x.fill();
  x.save();x.clip();x.fillStyle='rgba(40,10,40,.2)';x.beginPath();x.ellipse(-8,-3,6.5,13,.2,0,7);x.fill();if(c.burn){x.fillStyle='rgba(225,40,30,.5)';x.fillRect(-2,-9,16,8)}x.restore();
  oval(x,-2.6,-4.6,2,2.7,shade(s,-.16));
  /* face */
  if(c.stub){x.fillStyle='rgba(50,30,30,.35)';x.fillRect(1,-1,7.4,4.4)}
  if(c.beard){const bc=c.beard;poly(x,[[-3,-4],[1,-1.4],[8.6,-2],[9,4],[6,4+(c.bl||4)],[0,3+(c.bl||4)],[-4,2]],bc,1);x.fillStyle=shade(bc,.25);x.fillRect(2,3,1,(c.bl||4));x.fillRect(5,2,1,(c.bl||4))}
  if(ouch){bx(x,4,-.6,4.4,3.4,'#5a1420');bx(x,4.6,-.6,3.4,1,'#fff')}else bx(x,4.6,.4,3.8,1.1,c.beard?'#f0c0a8':shade(s,-.45));
  if(c.stache){poly(x,[[2.6,-1.6],[9.6,-2.4],[10,1.6],[7,.2],[3,1.8]],c.stache,0)}
  if(c.shades){bx(x,1.6,-10,8.4,4.4,OL);bx(x,2.6,-9.4,3,2,c.shades);bx(x,7,-9.4,2.2,2,c.shades);bx(x,-3.6,-9.6,6,1.3,OL)}
  else if(c.patch){bx(x,2.4,-9.8,5.4,4.6,OL);bx(x,-8,-11,12,1.3,OL)}
  else if(ouch){line(x,[[3.6,-9],[6,-7.6],[3.6,-6.4]],1.2,OL);line(x,[[8.6,-9],[7.2,-7.6],[8.6,-6.4]],1,OL)}
  else{bx(x,3,-9.2,3.4,3.2,'#fff');bx(x,4.8,-9,1.7,2.9,'#1c1826');bx(x,7.6,-8.8,1.5,2.6,'#1c1826');if(!c.fem)line(x,[[2.4,-11.4],[6.8,-10.2]],1.5,h.c||c.beard||'#3a2a20');else{line(x,[[2.4,-11],[6.6,-11.2]],1.1,hc);bx(x,2.4,-9.9,1.2,1.1,OL)}}
  if(c.fem&&!ouch)bx(x,5,.2,3.4,1.5,'#d43a55');if(c.zinc)bx(x,7,-6.4,4,2.6,'#fff');
  /* hair on top */
  if(h.k&&h.k!=='bald'){if(h.k==='side'){poly(x,[[-8.6,-8],[-8,-13],[-4,-12],[-3.6,-6],[-6,-3]],hc,0)}else{poly(x,[[-9,-5],[-9.6,-13],[-5,-18.6],[3,-19.4],[8.8,-15],[9,-11.4],[4,-13.4],[-1,-12.6],[-3.4,-9],[-5,-4]],hc,1);x.fillStyle=shade(hc,.3);x.fillRect(-3,-17.4,6,1.2);if(h.k==='spike')for(let i=0;i<4;i++)poly(x,[[-6+i*4,-16],[-3+i*4,-24+Math.abs(i-1.5)*2],[-1+i*4,-16]],hc,0);if(h.k==='curl')for(let i=0;i<6;i++)oval(x,-8+i*3.2,-16-Math.sin(i*.6)*3,3,3,hc)}}
  if(c.hat)hat(x,c,0,-13);
}
function hat(x,c,ox,oy){const H=c.hat,a=H.c||'#fff',b=H.c2||shade(a.length===7?a:'#888888',-.3);x.save();x.translate(ox,oy);
  if(H.k==='cap'||H.k==='truck'){poly(x,[[-9.4,1],[-9,-5],[-4,-9],[4,-9],[8.6,-4],[9,0]],H.k==='truck'?b:a,1);if(H.k==='truck')poly(x,[[-1,0],[0,-9],[4,-9],[8.6,-4],[9,0]],a,0);poly(x,[[4,-1],[17,-.4],[17,1.8],[4,2]],a,1);bx(x,3,-6,3,2.4,'#fff')}
  if(H.k==='back'){poly(x,[[-9.4,1],[-9,-5],[-4,-9],[4,-9],[8.6,-4],[9,0]],a,1);poly(x,[[-6,-1],[-16,1],[-16,3.4],[-6,2]],b,1)}
  if(H.k==='bicorne'){poly(x,[[-17,3],[-13,-4],[-4,-11],[5,-11],[13,-5],[17,3],[8,0],[-8,0]],a,1);line(x,[[-15,1.6],[-11.6,-4],[-3.6,-9.4],[4.6,-9.4],[11.6,-4.4],[15,1.6]],1.4,b);oval(x,1,-4.6,2.8,2.8,b,0,1);bx(x,0,-5.6,2,2,'#c8321c')}
  if(H.k==='phones'){line(x,[[-6,3],[-7,-6],[-1,-9.6],[5,-6]],4.6,OL);line(x,[[-6,3],[-7,-6],[-1,-9.6],[5,-6]],2.6,a);oval(x,-3,4,4.4,5.4,b,0,1);oval(x,-3,4,2.2,3,a)}
  if(H.k==='party'){poly(x,[[-7,0],[2,-19],[8,-1]],a,1);poly(x,[[-4.4,-5],[-2.4,-9],[6,-6],[7,-3]],b);oval(x,2,-19,2.6,2.6,'#ffd23f',0,1)}
  if(H.k==='visor'){bx(x,-9.4,-2,18,4,OL);bx(x,-8.6,-1.2,17,2.6,a);poly(x,[[4,-1.4],[17,.4],[17,2.4],[4,2]],a,1)}
  if(H.k==='bucket'){poly(x,[[-8,-1],[-6.6,-9],[6.6,-9],[8,-1]],a,1);poly(x,[[-13,3],[-8,-2],[8,-2],[14,3]],a,1);bx(x,-7.4,-3.6,15,1.6,b)}
  if(H.k==='straw'){poly(x,[[-7,-1],[-5.4,-9.6],[5.4,-9.6],[7,-1]],a,1);poly(x,[[-17,1.6],[-8,-2.4],[8,-2.4],[18,1.4],[8,2.6],[-8,2.8]],a,1);bx(x,-7,-4,14,2.2,H.c2||'#c8321c')}
  if(H.k==='cptn'){poly(x,[[-11,-3],[-10,-9],[-2,-11.4],[8,-11],[11.6,-6],[9,-3]],a,1);bx(x,-9,-3.6,18,3.8,OL);bx(x,-8.4,-3,17,2.6,'#1d2c4a');poly(x,[[4,0],[14,1],[13,3],[4,2.4]],'#1a1a24',1);oval(x,5,-4,2.6,2.6,'#ffd23f')}
  if(H.k==='sail'){poly(x,[[-9,0],[-8,-6],[8,-6],[9,0]],a,1);poly(x,[[-6,-5],[-4,-9.6],[4,-9.6],[6,-5]],a,1);bx(x,-8,-3,16,1,b)}
  if(H.k==='knit'){poly(x,[[-9.4,1],[-9,-6],[-4,-10.4],[4,-10.4],[8.6,-6],[9.4,1]],a,1);bx(x,-9.4,-2,18.6,3.6,b)}
  if(H.k==='band'){poly(x,[[-9.4,0],[-8.4,-6],[-3,-8],[5,-8],[9,-3],[9,0]],a,1);poly(x,[[-8,-1],[-16,1],[-14,5],[-8,2]],a,1);bx(x,-4,-5,1.6,1.6,'#fff');bx(x,1,-6,1.6,1.6,'#fff');bx(x,4,-3,1.6,1.6,'#fff')}
  if(H.k==='sou'){poly(x,[[-8,0],[-7,-8],[0,-11],[7,-8],[8,0]],a,1);poly(x,[[-17,6],[-10,-1.6],[8,-2],[14,1.4],[4,1.4],[-8,4]],a,1)}
  if(H.k==='cook'){bx(x,-8.4,-4,17,5,OL);bx(x,-7.6,-3.2,15.4,3.6,'#eee6d8');oval(x,-5,-9,6,5.4,'#fff',0,1);oval(x,5,-9,6,5.4,'#fff',0,1);oval(x,0,-11,6.4,5.4,'#fff');bx(x,-6,-6,12,3,'#fff')}
  if(H.k==='shade'){poly(x,[[-9.4,1],[-9,-5],[-4,-9],[4,-9],[8.6,-4],[9,0]],a,1);poly(x,[[4,-1],[15,0],[15,2],[4,2]],a,1);poly(x,[[-9,-1],[-14,12],[-5,13],[-4,-1]],a,1)}
  x.restore()}
/* one pose of one person */
function render(c,pn,held){const P=POSE[pn],x=scratch(0,FW*SS,FH*SS);x.scale(SS,SS);const T=c.t||1,LL=19*T,AL=13.4*T,L=25*T,bl=c.b||1,lw=(c.fem?6.2:7.4)*(.75+bl*.25),aw=(c.fem?4.8:6)*(.7+bl*.3)*(c.arm||1);
  let hy=0;/* put the lower foot on the ground */const legEnd=(q)=>{const a=vec(q[0],LL),d=vec(q[1],LL);return[a[0]+d[0],a[1]+d[1]]};const air=pn==='jump'||pn==='jkick';
  hy=P.rot?-14+(P.gy!=null?P.gy:P.hy>20?6:-20):-(air?LL*1.9:Math.max(legEnd(P.ln)[1],legEnd(P.lf)[1]))-3;
  x.translate(FX+(P.hx||0),FY+hy+(P.rot?0:0));if(P.rot)x.rotate(P.rot*D2);
  const lean=P.l,top=vec(180-lean,L);
  const foot=(kx,ky,sa,far)=>{const F=c.foot||{},an=clamp(sa,-60,96),d=air||pn==='kick'||P.rot?an*.75:Math.max(-28,Math.min(0,an*.5));x.save();x.translate(kx,ky);x.rotate(-d*D2);const k=F.k||'flip',col=F.c||'#18b0a4';
    if(k==='boot'){poly(x,[[-4.4,-10],[4,-10],[4.2,-3],[10.4,-1.4],[10.6,3],[-4.6,3]],shade(col,-.16),1);poly(x,[[-1,-10],[4,-10],[4.2,-3],[10.4,-1.4],[10.4,1],[-1,1]],col);bx(x,-4.6,1.6,15.2,1.6,shade(col,-.5))}
    else if(k==='sneak'){poly(x,[[-4.4,-4],[3,-4],[10,-.6],[10.4,3],[-4.6,3]],col,1);bx(x,-4.6,1.4,15,1.8,'#fff')}
    else{const sock=k==='sock';poly(x,[[-3.8,-4],[2.8,-4],[9.6,-.4],[9.6,2],[-4,2]],sock?'#f3f1ec':c.skin,1);if(sock)bx(x,-3.8,-9,7,6,'#f3f1ec');if(k!=='bare'){bx(x,-4.6,1.4,15,2,sock?'#6b4a30':col);line(x,[[1,1],[4.6,-3]],1.8,sock?'#6b4a30':col)}}
    if(far){x.globalAlpha=.25;bx(x,-5,-10,17,14,'rgba(0,0,0,0)')}x.restore()};
  const leg=(q,hx,far)=>{const k=vec(q[0],LL),e=vec(q[1],LL),A=[hx,0],K=[hx+k[0],k[1]],E=[K[0]+e[0],K[1]+e[1]],C=c.legs,sk=far?mixDark(c.skin):c.skin,lc=far?mixDark(C.c):C.c;line(x,[A,K,E],lw+2.2,OL);shadeLine(x,[A,K,E],lw,sk);
    if(C.k==='pants')shadeLine(x,[A,K,E],lw+.6,lc);else{const m=C.k==='brief'?.12:C.k==='jort'?.72:.95,M=[A[0]+k[0]*m,A[1]+k[1]*m];line(x,[A,M],lw+3.4,OL);x.lineCap='butt';line(x,[A,M],lw+3.4,OL);x.lineCap='round';shadeLine(x,[A,M],lw+1.6,lc);if(C.k==='jort'){line(x,[[M[0]-3.6,M[1]+1.6],[M[0]+3.6,M[1]+.4]],1.4,'#e6eef5')}if(C.p){x.fillStyle=C.p;x.fillRect(M[0]-1,M[1]-6,2,2);x.fillRect(M[0]+1.4,M[1]-10,2,2)}}
    foot(E[0],E[1],q[1],far)};
  const arm=(q,sx,sy,far)=>{const u=vec(q[0],AL),f=vec(q[1],AL),A=[sx,sy],K=[sx+u[0],sy+u[1]],E=[K[0]+f[0],K[1]+f[1]],sk=far?mixDark(c.skin):c.skin,T=c.top||{},tc=far?mixDark(T.c||c.skin):T.c||c.skin;line(x,[A,K,E],aw+2.2,OL);shadeLine(x,[A,K,E],aw,sk);
    const s=T.sl==null?({tank:0,bare:0,bikini:0,vest:0,coat:2,suit:2,over:2,haw:1,open:1}[T.k]??1):T.sl;if(s===1){const M=[A[0]+u[0]*.62,A[1]+u[1]*.62];line(x,[A,M],aw+3.6,OL);shadeLine(x,[A,M],aw+1.8,tc)}if(s===2){const M=[K[0]+f[0]*.8,K[1]+f[1]*.8];shadeLine(x,[A,K,M],aw+1,tc)}
    if(!far&&c.tat&&s<1){bx(x,A[0]+u[0]*.4-1,A[1]+u[1]*.4-1.4,2.8,2.8,'#2a4a7a')}
    if(!far&&held){x.save();x.translate(E[0],E[1]);x.rotate((90-(P.w||120))*D2);PROP[held](x);x.restore()}
    if(c.claw){const h=c.claw;x.save();x.translate(E[0],E[1]);x.rotate(Math.atan2(f[1],f[0]));poly(x,[[-3,-4],[4,-9],[15,-8],[19,-2],[9,-3],[4,1]],far?mixDark(h):h,1);poly(x,[[-3,2],[4,1],[9,1],[17,2],[12,7],[2,6]],far?mixDark(h):shade(h,-.12),1);poly(x,[[3,-7],[13,-7],[15,-5],[5,-5]],shade(h,.25));x.restore();return E}const r=(c.fist||1)*(aw*.62+.8);oval(x,E[0]+f[0]*.1,E[1]+f[1]*.1,r+.4,r,c.glove?c.glove:sk,0,1);oval(x,E[0]+f[0]*.1+.6,E[1]+f[1]*.1-.8,r*.55,r*.4,shade(c.glove||c.skin,.22));return E};
  if(c.tail){const a=[[-4,-4],[-18,2],[-30,14],[-44,16]];line(x,a,12,OL);line(x,a.slice(0,3),10,c.skin);line(x,a.slice(1),6,c.skin);for(let i=0;i<4;i++)poly(x,[[-10-i*8,-6+i*5],[-8-i*8,-12+i*5],[-5-i*8,-5+i*5]],shade(c.skin,-.3))}
  arm(P.af,top[0]+3.4*bl,top[1]+4.6,1);leg(P.lf,2.4*bl,1);leg(P.ln,-1.8*bl);
  x.save();x.rotate(lean*D2);drawTorso(x,c,L);x.restore();
  /* neck and head */x.save();x.translate(top[0],top[1]);x.rotate((lean*.45+(P.h||0))*D2);line(x,[[0,0],[1,-4]],7*(.8+bl*.2),OL);line(x,[[0,1],[1,-4]],5.4*(.8+bl*.2),shade(c.skin,-.14));x.translate(1.2,-5.6);const hs=c.hs||1.06;x.scale(hs,hs);drawHead(x,c,P.ouch);x.restore();
  arm(P.an,top[0]-4.4*bl,top[1]+5,0);
  x.restore();return crisp(x.canvas,FW,FH,FW*SS,FH*SS,1)}
/* one flat colour in the shape of a sprite, for hit flashes */
function tint(s,col){const o=mk(s.width,s.height),g=o.getContext('2d');g.drawImage(s,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,s.width,s.height);o.ox=s.ox;o.oy=s.oy;return o}
const MD={};function mixDark(h){if(MD[h])return MD[h];const n=parseInt(h.slice(1),16),f=(v,t)=>Math.round(v*.74+t*.08).toString(16).padStart(2,'0');return MD[h]='#'+f(n>>16,40)+f(n>>8&255,20)+f(n&255,90)}
const FC=new Map();
function sprite(c,pose,held,white){let m=FC.get(c);if(!m)FC.set(c,m={});const k=pose+'|'+(held||'')+(white||'');return m[k]||(m[k]=white?tint(sprite(c,pose,held),white):render(c,pose,held))}
function putSprite(g,c,pose,held,x,y,dir,white,sc){const s=sprite(c,pose,held,white),k=sc||1,ox=(s.ox-FX)*k,oy=(s.oy-FY)*k;x=Math.round(x);y=Math.round(y);if(dir<0){g.save();g.translate(x,y);g.scale(-1,1);g.drawImage(s,ox,oy,s.width*k,s.height*k);g.restore()}else g.drawImage(s,x+ox|0,y+oy|0,s.width*k,s.height*k)}
/* bounding strip above the hips, for portraits */
function portrait(g,c,x,y,w,h){const s=sprite(c,'idle0',null),T=c.t||1,cy=FY-(38*T+3+25*T+11);g.imageSmoothingEnabled=false;g.drawImage(s,FX-13+(c.head==='gator'?6:0)-s.ox,cy-14-s.oy,30,30*h/w,x,y,w,h)}
