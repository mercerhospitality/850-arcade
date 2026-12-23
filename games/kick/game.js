{
/* goal line is z=0, the kicker is at +z, x runs left to right */
const S=stage(50),{sc,cam,r}=S,GW=3.66,GH=2.6,BR=.19;
const keep={};let on=false,score=0,goals=0,lives=5,streak=0,kick=0,phase='wait',pt=0,T0=0,bx=0,bz=18,ball={x:0,y:BR,z:18},shot=null,trail=[],swipe=null,wall=[],targets=[],kp={x:0,y:0,dx:0,a:0,st:0},kind=0,camT=0,netB=[],msgT=0,replay=0,golden=false,hint=1,wind=0,bonus=null,bonusAt=5,slow=1;

/* ---------- light and sky: dusk turning to night as you score ---------- */
const hemi=new THREE.HemisphereLight(0xffffff,0x5a7a50,1.9),sun=new THREE.DirectionalLight(0xffd9a0,2.2);sun.position.set(-7,9,10);sc.add(hemi,sun);
const C=h=>new THREE.Color(h);
const SK=[['#3f8fd0','#bfe3ee','#ffe9bf'],['#5b4aa3','#f58a6c','#ffd188'],['#0a1034','#26356f','#6a5a94']];
const skyM=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{a:{value:C(SK[0][0])},b:{value:C(SK[0][1])},c:{value:C(SK[0][2])},n:{value:0},nt:{value:NTEX}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform vec3 a,b,c;uniform float n;${NOISE}
 void main(){vec3 q=normalize(d);float h=max(q.y,0.);vec3 k=mix(c,b,smoothstep(.02,.2,h));k=mix(k,a,smoothstep(.16,.55,h));vec2 u=q.xz*2./(h+.14)+3.;float m=ns(u*1.2)*.6+ns(u*3.)*.3+ns(u*7.)*.1;k=mix(k,mix(c,vec3(1.),.4*(1.-n)),smoothstep(.6,.72,m)*.6*smoothstep(.05,.15,h)*(1.-n*.7));k+=n*step(.996,h2(floor(q.xy*140.)))*smoothstep(.15,.3,h);gl_FragColor=vec4(k,1.);
 #include <colorspace_fragment>
 }`});{const m=new THREE.Mesh(new THREE.SphereGeometry(300,20,12),skyM);m.renderOrder=10;sc.add(m)}/* sky last, so it only fills what is left open */
const SKC=SK.map(q=>q.map(C)),TMP=new THREE.Color();sc.fog=new THREE.Fog(0xffe9bf,60,190);
const now={a:C(SK[0][0]),b:C(SK[0][1]),c:C(SK[0][2]),n:0};
const glowM=[];

/* ---------- the lot behind the pub ---------- */
{const cv=document.createElement('canvas');cv.width=512;cv.height=1024;const x=cv.getContext('2d'),R=rng(3);for(let i=0;i<10;i++){x.fillStyle=i%2?'#3f9a4b':'#48a855';x.fillRect(0,i*102.4,512,103)}for(let i=0;i<9000;i++){x.fillStyle=R()<.5?'rgba(20,70,30,.16)':'rgba(190,235,140,.14)';x.fillRect(R()*512,R()*1024,2,3+R()*4)}
 /* 24 m wide by 40 m deep; goal line near the top */
 const X=m=>256+m*512/24,Z=m=>(m+4)*1024/40;x.strokeStyle='#f4f8ee';x.lineWidth=5;x.strokeRect(X(-11.3),Z(0),X(11.3)-X(-11.3),Z(40));x.strokeRect(X(-5.6),Z(0),X(5.6)-X(-5.6),Z(4.6)-Z(0));x.beginPath();x.moveTo(X(-10),Z(0));x.lineTo(X(-10),Z(13));x.lineTo(X(10),Z(13));x.lineTo(X(10),Z(0));x.stroke();x.fillStyle='#f4f8ee';x.beginPath();x.arc(X(0),Z(9),6,0,7);x.fill();x.beginPath();x.arc(X(0),Z(9),X(4.5)-X(0),.65,Math.PI-.65);x.stroke();
 const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.Mesh(new THREE.PlaneGeometry(24,40),new THREE.MeshLambertMaterial({map:t}));m.rotation.x=-Math.PI/2;m.position.set(0,0,16);sc.add(m);
 const g=new THREE.Mesh(new THREE.PlaneGeometry(400,400),new THREE.MeshLambertMaterial({color:'#b9ad98'}));g.rotation.x=-Math.PI/2;g.position.y=-.03;sc.add(g)}
const m0=new Mod(),gl=new Mod(),R0=rng(11);
/* pub: brick front, awning, big windows with a game on */
m0.box(0,3.1,-11.5,19,6.4,7,'#a8472f');for(let k=0;k<11;k++)m0.box(0,.35+k*.58,-7.98,19.04,.05,.03,'#8f3a26');m0.box(0,6.45,-11.5,19.8,.5,7.8,'#f3e6c8');m0.box(0,.35,-7.9,19.1,.7,.2,'#5c3a2c');
for(const s of[-1,1]){m0.box(s*5.7,2.4,-7.9,4.9,2.7,.16,'#2c1d18');gl.box(s*5.7,2.4,-7.8,4.6,2.4,.06,'#ffcf73');m0.box(s*5.7,2.4,-7.74,.1,2.4,.06,'#2c1d18');m0.box(s*5.7,4.25,-7.1,5.6,.12,1.9,'#1d6b3a',{rx:.45});for(let i=0;i<6;i++)m0.box(s*5.7-2.3+i*.93,4.27,-7.09,.45,.12,1.92,'#f6f0de',{rx:.45});
 gl.box(s*5.7-1.15*s,2.75,-7.72,1.5,.9,.05,'#3fbf6a');gl.box(s*5.7-1.15*s,2.75,-7.68,.05,.9,.03,'#ffffff')}
m0.box(0,1.75,-7.85,1.9,3.3,.2,'#2c1d18');m0.box(0,1.7,-7.76,1.6,3,.1,'#1d6b3a');gl.box(0,2.45,-7.7,1.1,.9,.05,'#ffcf73');
/* neighbours, palms, masts on the bay side */
[[-17,5,'#f3c9a5'],[17,4.4,'#a9d6cf'],[-28,6.5,'#f6e3a8'],[28,5.6,'#f2a69a']].forEach(([a,h,c])=>{m0.box(a,h/2,-13,9.5,h,8,c);m0.box(a,h+.2,-13,10.2,.4,8.6,'#fff8ea');for(let i=-1;i<=1;i++)for(let f=0;f<2;f++){m0.box(a+i*2.8,1.5+f*2.1,-8.95,1.5,1.3,.1,'#fff8ea');m0.box(a+i*2.8,1.5+f*2.1,-8.9,1.2,1,.1,'#3c6d85')}});
[[-11.6,-6.4,6.2],[11.6,-6.4,6.6],[-15,4,6.8],[15.2,3,6.4],[-15.6,14,7],[15.6,15,7],[-22,-5,8],[21,-4,7.6]].forEach(p=>m0.palm(p[0],0,p[1],p[2],R0));
for(let i=0;i<12;i++){const a=rand(24,60)*(i%2?1:-1);m0.cyl(a,5+R0()*3,-34-R0()*10,.09,.12,12+R0()*5,'#efe9da',5)}
/* low wall and ad boards round the pitch */
for(const s of[-1,1]){for(let i=0;i<7;i++){m0.box(s*12.6,.45,1+i*5,.25,.9,4.8,['#e8472b','#ffc23a','#1f6f9f','#f6f0de'][i%4]);m0.box(s*12.45,.45,1+i*5,.06,.3,3,i%4===3?'#1d6b3a':'#fff')}}
for(let i=0;i<4;i++)for(const s of[-1,1]){const a=s*(5.6+i*1.9);m0.box(a,.4,-2.6,1.8,.8,.2,['#1f6f9f','#ffc23a','#e8472b','#f6f0de'][i])}
/* string lights */
const bulbs=[];for(const [x0,z0,x1,z1] of[[-11.6,-6,0,-7.6],[0,-7.6,11.6,-6],[-11.6,-6,-15,4],[11.6,-6,15.2,3],[-15,4,-15.6,14],[15.2,3,15.6,15]])for(let i=0;i<=11;i++){const t=i/11,y=6-Math.sin(t*Math.PI)*1.1;if(i<11){const t2=(i+1)/11,y2=6-Math.sin(t2*Math.PI)*1.1,a=new THREE.Vector3(lerp(x0,x1,t),y,lerp(z0,z1,t)),b=new THREE.Vector3(lerp(x0,x1,t2),y2,lerp(z0,z1,t2)),d=b.clone().sub(a),L=d.length(),M=new THREE.Matrix4().compose(a.add(b).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()),new THREE.Vector3(1,1,1));m0.add(new THREE.CylinderGeometry(.018,.018,L,4),'#2b2b2b',M)}gl.ball(lerp(x0,x1,t),y-.12,lerp(z0,z1,t),.11,['#fff0b8','#ffd27a','#ffb0a0','#b8f0d0'][i%4],{d:0})}
/* goal frame */
const P0='#ffffff';m0.cyl(-GW,GH/2,0,.07,.07,GH,P0,10);m0.cyl(GW,GH/2,0,.07,.07,GH,P0,10);m0.cyl(0,GH,0,.07,.07,GW*2+.14,P0,10,{rz:Math.PI/2});[-1,1].forEach(s=>{m0.cyl(s*GW,.05,-1,.04,.04,2,'#ddd',6,{rx:Math.PI/2});m0.cyl(s*GW,GH*.5,-1.55,.035,.035,GH*1.12,'#ddd',6,{rx:-.36})});
sc.add(m0.mesh(),gl.mesh(true));
const mkSign=()=>sign3(8.4,1.7,(x,w,h)=>{x.fillStyle='#12402a';x.fillRect(0,0,w,h);x.strokeStyle='#ffc23a';x.lineWidth=8;x.strokeRect(10,10,w-20,h-20);x.fillStyle='#fff3d0';x.textAlign='center';x.textBaseline='middle';let z=66;do x.font=`${z--}px Disp`;while(x.measureText(NAME()).width>w-60);x.fillText(NAME(),w/2,h/2+4)});document.fonts.load('30px Disp').finally(()=>{const s=mkSign();s.position.set(0,5.45,-7.75);sc.add(s);S.warm()});
/* net: a grid of lines that bulges where the ball lands */
const NX=22,NY=9,netG=new THREE.BufferGeometry(),NP=[];const netP=(i,j)=>{const x=-GW+i/NX*GW*2,t=j/NY;if(t<.35){const q=t/.35;return[x,GH,-q*1]}const q=(t-.35)/.65;return[x,GH*(1-q),-1-q*1]};
for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){if(i<NX)NP.push([i,j,i+1,j]);if(j<NY)NP.push([i,j,i,j+1])}netG.setAttribute('position',new THREE.BufferAttribute(new Float32Array(NP.length*6),3));const net=new THREE.LineSegments(netG,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.5}));net.frustumCulled=false;sc.add(net);
const NB=NP.flatMap(q=>[netP(q[0],q[1]),netP(q[2],q[3])]);let netRest=0;
function netDraw(t){/* only a net that is moving needs work */if(!netB.length&&netRest)return;netRest=!netB.length;const a=netG.attributes.position.array;let k=0;for(const p of NB){let z=p[2];const y=p[1];for(const b of netB){const d=Math.hypot(p[0]-b.x,p[1]-b.y),w=Math.exp(-d*d*1.1)*b.p*Math.exp(-(t-b.t)*2.2)*(.6+.4*Math.cos((t-b.t)*16));z-=w;}a[k++]=p[0];a[k++]=y;a[k++]=z}netG.attributes.position.needsUpdate=true;netB=netB.filter(b=>t-b.t<2.5)}
/* ---------- people ---------- */
const SKIN=['#f0b490','#d99a6c','#a86d45','#7a4a30'],SHIRT=['#e8472b','#1f6f9f','#ffc23a','#28b5a8','#f6f0de','#8e4bb0','#ff8fa8'],HAIR=['#2a1a12','#6b4020','#d9a640','#8a8a8a','#b5452a'];
function guy(o){const g=new THREE.Group(),m=new Mod();o=o||{};const sk=o.skin||pick(SKIN),sh=o.shirt||pick(SHIRT),pa=o.pants||pick(['#2b3c5c','#c8b48a','#444']);[-1,1].forEach(s=>{m.cyl(s*.13,.2,0,.075,.07,.42,sk,6);m.cyl(s*.13,.55,0,.12,.1,.42,pa,7);m.box(s*.13,.05,.06,.15,.1,.3,'#fff')});m.cyl(0,1.03,0,.25,.23,.66,sh,8);if(o.stripe)m.cyl(0,1.05,0,.256,.25,.14,o.stripe,8);m.cyl(0,1.4,0,.08,.09,.12,sk,6);m.ball(0,1.6,0,.19,sk,{d:1,sy:1.1});
  if(o.beard)m.ball(0,1.52,.06,.17,o.beard,{d:1});if(o.hat==='cap'){m.cyl(0,1.74,0,.17,.2,.12,o.hc,8);m.box(0,1.7,.2,.26,.03,.2,o.hc)}else if(o.hat==='sun'){m.cyl(0,1.72,0,.36,.38,.04,'#f0dca4',10);m.cyl(0,1.8,0,.16,.2,.16,'#f0dca4',8)}else if(o.hat==='sail'){m.cyl(0,1.78,0,.2,.17,.12,'#fff',9)}else m.ball(0,1.66,-.04,.2,o.hair||pick(HAIR),{d:1,sy:.95});
  [-1,1].forEach(s=>m.box(s*.07,1.62,.18,.035,.045,.03,'#1a1210'));if(o.shades)m.box(0,1.62,.19,.28,.07,.04,'#111');g.add(m.mesh());
  g.arm=[-1,1].map(s=>{const a=new Mod();a.cyl(0,-.14,0,.085,.075,.3,sh,6);a.cyl(0,-.42,0,.06,.055,.34,sk,6);a.ball(0,-.6,0,.07,sk,{d:0});if(o.glove)a.ball(0,-.64,0,.13,o.glove,{d:1});if(o.beer&&s===1){a.cyl(0,-.66,.1,.075,.065,.2,'#ffb52e',8);a.cyl(0,-.545,.1,.08,.078,.05,'#fff',8)}const q=a.mesh();q.position.set(s*.31,1.3,0);g.add(q);return q});return g}
const crowd=[];for(let i=0;i<30;i++){const s=i%2?1:-1,back=i<14;const g=guy({beer:i%3===0,hat:pick(['cap','sun',0,0]),hc:pick(SHIRT)});if(back)g.position.set(s*(4.7+(i>>1)*1.05+rand(-.2,.2)),0,-3.7-rand(0,1.3));else{const k=(i-14)>>1;g.position.set(s*(13.5+rand(0,1)),0,1+k*2.5+rand(-.6,.6));g.rotation.y=-s*Math.PI/2}g.ph=rand(0,6);sc.add(g);crowd.push(g)}
/* keepers: each a group plus arms, about 1.8 m tall */
function pelican(){const g=new THREE.Group(),m=new Mod(),b='#8c7a68';m.ball(0,.85,-.05,.42,b,{d:2,sy:1.15,sz:1.05});m.ball(0,.8,.14,.32,'#efe6d4',{d:2,sy:1.15});m.cyl(0,1.4,.06,.11,.16,.6,'#f4ecd8',8,{rx:.12});m.ball(0,1.75,.1,.2,'#f8edc6',{d:2});m.box(0,1.68,.5,.13,.07,.8,'#f0a030',{rx:.22});m.ball(0,1.56,.42,.17,'#e8862a',{d:1,sy:.8,sz:1.9,rx:.22});[-1,1].forEach(s=>{m.ball(s*.13,1.82,.2,.05,'#fff',{d:1});m.ball(s*.145,1.82,.235,.028,'#111',{d:0});m.cyl(s*.16,.25,0,.04,.04,.5,'#e8862a',5);m.box(s*.16,.03,.1,.24,.05,.32,'#e8862a')});m.cone(0,.7,-.55,.2,.5,'#6b5b4c',5,{rx:-1.9});m.cyl(0,1.99,.06,.17,.19,.1,'#e8472b',8);m.box(0,1.96,.26,.24,.03,.2,'#e8472b');g.add(m.mesh());
 g.arm=[-1,1].map(s=>{const a=new Mod();a.box(0,-.4,0,.12,.85,.42,'#6b5b4c');a.box(0,-.82,-.06,.1,.4,.3,'#4c4036');a.box(s*-.02,-.3,.02,.14,.5,.34,'#a08c78');const q=a.mesh();q.position.set(s*.38,1.2,0);g.add(q);return q});return g}
function gator(){const g=new THREE.Group(),m=new Mod(),c='#5a9a3f',d='#457a30';m.ball(0,.85,0,.4,c,{d:2,sy:1.35});m.ball(0,.82,.12,.33,'#dfe6a8',{d:2,sy:1.35});m.ball(0,1.6,0,.27,c,{d:2});m.box(0,1.56,.45,.34,.12,.7,c);m.box(0,1.42,.42,.3,.09,.62,'#dfe6a8',{rx:.14});for(let i=0;i<5;i++)[-1,1].forEach(s=>m.cone(s*.15,1.475,.25+i*.12,.025,.07,'#fff',4,{rx:Math.PI}));[-1,1].forEach(s=>{m.ball(s*.13,1.82,.08,.09,c,{d:1});m.ball(s*.13,1.84,.14,.05,'#fff',{d:1});m.ball(s*.13,1.84,.18,.026,'#111',{d:0});m.cyl(s*.18,.25,0,.12,.13,.5,d,7);m.box(s*.18,.05,.1,.22,.1,.36,d)});for(let i=0;i<5;i++)m.cone(0,1.6-i*.24,-.3-(i<2?0:.08),.08,.16,d,4,{rx:-1.2});m.cone(0,.4,-.7,.2,1.1,c,6,{rx:-1.9});g.add(m.mesh());g.arm=[-1,1].map(s=>{const a=new Mod();a.cyl(0,-.25,0,.1,.09,.55,c,6);a.ball(0,-.58,0,.15,'#ffc23a',{d:1});const q=a.mesh();q.position.set(s*.4,1.25,0);g.add(q);return q});return g}
const KEEP=[{n:'Pete the Pelican',f:pelican,sp:3.1,re:.36,rc:1.02},{n:'Salty Sal',f:()=>guy({skin:'#d99a6c',shirt:'#f6f0de',stripe:'#1f4f8f',pants:'#1f3a6f',hat:'sail',beard:'#cfc8bb',glove:'#ffc23a'}),sp:3.3,re:.33,rc:.98},{n:'Tourist Todd',f:()=>{const g=guy({skin:'#ff9a80',shirt:'#ff8fa8',stripe:'#ffe14a',pants:'#28b5a8',hat:'sun',shades:1,glove:'#fff'});const m=new Mod();m.add(new THREE.TorusGeometry(.42,.17,7,14),'#ffd23a',Mod.m(0,.95,0,{rx:Math.PI/2}));m.ball(.0,1.2,.5,.15,'#ffd23a',{});m.cone(0,1.18,.68,.06,.16,'#e8862a',5,{rx:1.57});g.add(m.mesh());return g},sp:3.3,re:.3,rc:1.13},{n:'Gary the Gator',f:gator,sp:3.9,re:.28,rc:1.06}];
KEEP.forEach(k=>{k.g=k.f();k.g.visible=false;sc.add(k.g)});
const WALLG=[...Array(5)].map((_,i)=>{const g=guy({beer:i%2===0,hat:['cap',0,'sun','cap',0][i],hc:SHIRT[i],shirt:SHIRT[(i*2+1)%7],beard:i===3?'#8a5a2a':0,skin:SKIN[(i*3)%4]});g.visible=false;sc.add(g);return g});
/* corner targets: spinning bar signs */
const TG=[...Array(2)].map((_,i)=>{const g=new THREE.Group(),m=new Mod();m.cyl(0,0,0,.48,.48,.07,'#e8472b',20,{rx:Math.PI/2});m.cyl(0,0,.02,.36,.36,.07,'#fff',20,{rx:Math.PI/2});m.cyl(0,0,.04,.24,.24,.07,'#e8472b',20,{rx:Math.PI/2});m.cyl(0,0,.06,.11,.11,.07,'#ffc23a',14,{rx:Math.PI/2});g.add(m.mesh(true));g.visible=false;sc.add(g);return g});
/* ball */
const ballM=(()=>{const cv=document.createElement('canvas');cv.width=256;cv.height=128;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,256,128);x.fillStyle='#1c2226';for(let j=0;j<3;j++)for(let i=0;i<5;i++){const a=(i+(j%2)*.5)*51.2+12,b=24+j*40;x.beginPath();for(let k=0;k<5;k++){const t=k/5*TAU-1.57;x.lineTo(a+Math.cos(t)*12,b+Math.sin(t)*11)}x.fill()}const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return new THREE.Mesh(new THREE.SphereGeometry(BR,18,14),new THREE.MeshLambertMaterial({map:t}))})();sc.add(ballM);const PLAIN=ballM.material.clone();
const shM=()=>new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.28,depthWrite:false});const shG=new THREE.CircleGeometry(1,16);const shades=[...Array(7)].map(()=>{const m=new THREE.Mesh(shG,shM());m.rotation.x=-Math.PI/2;m.position.y=.015;sc.add(m);return m});

/* ---------- bonus round: two bar shelves of bottles in the goal, as many balls as you can kick ---------- */
const shelf=(()=>{const m=new Mod();for(const y of[.55,1.6]){m.box(0,y,.1,6.4,.1,.5,'#8a5a34');m.box(0,y-.07,.32,6.4,.12,.06,'#6b4326');}for(const s of[-1,0,1])m.box(s*3.1,.8,-.05,.12,1.6,.3,'#6b4326');const g=m.mesh();g.visible=false;sc.add(g);return g})();
const BOT=[...Array(12)].map((_,i)=>{const m=new Mod(),c=['#2f9a55','#8a4a1c','#e8b03a','#d8ecf0'][i%4];if(i%4===2){m.cyl(0,.24,0,.17,.14,.46,'#ffb52e',9);m.cyl(0,.5,0,.18,.17,.1,'#fff',9);m.box(.22,.26,0,.06,.24,.08,'#ffe9b0')}else{m.cyl(0,.22,0,.13,.13,.44,c,9);m.cyl(0,.52,0,.05,.12,.18,c,9);m.cyl(0,.66,0,.05,.05,.14,c,8);m.cyl(0,.22,0,.135,.135,.18,['#fff3d0','#e8472b','#fff','#1f6f9f'][i%4],9)}const g=m.mesh();g.visible=false;sc.add(g);return{g,c:i%4===2?'#ffb52e':c,x:-2.5+(i%6)*1,y:i<6?.6:1.65,on:0,f:0}});
let fly=[];const BPOOL=[];
function startBonus(){phase='bonus';pt=0;bonus={t:13,n:0,wait:1};golden=false;KEEP.forEach(k=>k.g.visible=false);WALLG.forEach(g=>g.visible=false);TG.forEach(g=>g.visible=false);wall=[];wall.move=0;targets=[];wind=0;shelf.visible=true;BOT.forEach(b=>{b.on=1;b.f=0;b.g.visible=true;b.g.rotation.set(0,0,0);b.g.position.set(b.x,b.y,.1)});bx=0;bz=13;ball.x=0;ball.y=BR;ball.z=13;shot=null;trail=[];swipe=null;camT=0;kp.st=0;word(S.G.W/2,S.G.H*.24,'Bottle smash!','#ffc23a',44);word(S.G.W/2,S.G.H*.32,'Kick as many as you can','#fff',22);Snd.cheer(1);Mus.speed(1.15)}
function bonusStep(dt){const b=bonus;if(b.wait>0){b.wait-=dt;return}const was=Math.ceil(b.t);b.t-=dt;if(b.t<4&&Math.ceil(b.t)!==was&&b.t>0)Snd.tone(880,.08,{vol:.08});
  for(const f of fly){if(f.live){f.t+=dt/f.s.T;const p=at(f.s,f.t);[f.x,f.y,f.z]=p;if(f.t>=1){f.live=0;f.vx=(f.s.x1-f.s.x0)/f.s.T*.3;f.vy=1;f.vz=-3;let hits=0;for(const q of BOT)if(q.on&&Math.hypot(q.x-f.x,(q.y+.34-f.y)*.85)<.62){q.on=0;q.f=.01;q.vx=rand(-2,2);q.vy=rand(2,4.5);hits++;b.n++;const sp=S.to2(V.set(q.x,q.y+.3,.1));burst(sp.x,sp.y,[q.c,'#fff',q.c],14,220);Snd.noise(.22,{f:4200,to:6500,q:3,vol:.16});Snd.tone(rand(1500,2300),.14,{type:'sine',vol:.05})}if(hits){const pts=hits*75*(hits>1?2:1);score+=pts;stat('score',num(score));const sp=S.to2(V.set(f.x,f.y,0));word(sp.x,sp.y-20,(hits>1?'Double! ':'')+'+'+pts,'#ffe14a',26);buzz(20)}else Snd.thud()}}else{f.vy-=11*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;f.l-=dt;if(f.y<BR){f.y=BR;f.vy*=-.5}if(f.l<0){f.m.visible=false;BPOOL.push(f.m)}}}
  fly=fly.filter(f=>f.live||f.l>0);for(const q of BOT)if(q.f>0){q.f+=dt;q.vy-=11*dt;q.g.position.x+=q.vx*dt;q.g.position.y+=q.vy*dt;q.g.rotation.z+=dt*9;if(q.f>.7)q.g.visible=false}
  const all=BOT.every(q=>!q.on);if((b.t<=0||all)&&!b.done){b.done=1;b.end=1.4;swipe=null;if(all){score+=1000;word(S.G.W/2,S.G.H*.28,'Last call! +1,000','#ffc23a',42);confetti();Snd.cheer(1.5);if(lives<5){lives++;stat('lives',lives);$('lives').classList.toggle('low',lives<=1);word(S.G.W/2,S.G.H*.4,'Extra miss earned','#8dff9a',26)}}else{word(S.G.W/2,S.G.H*.28,b.n+' smashed','#ffc23a',42);Snd.cheer(.8)}stat('score',num(score))}
  if(b.done&&(b.end-=dt)<0){bonus=null;shelf.visible=false;BOT.forEach(q=>q.g.visible=false);fly.forEach(f=>{f.m.visible=false;BPOOL.push(f.m)});fly=[];Mus.speed(1);setup()}}

/* ---------- setting up a kick ---------- */
function setup(){if(goals>=bonusAt){bonusAt=goals+6;return startBonus()}kick++;const lvl=goals;wind=lvl>=8&&Math.random()<.55?pick([-1,1])*rand(.5,Math.min(1.7,.7+lvl*.04)):0;if(wind&&!keep.w){keep.w=1;word(S.G.W/2,S.G.H*.44,'Sea wind: aim off to the side','#9fe6ff',24)}golden=kick%5===0;bz=kick===1?14:clamp(14+rand(0,4)+lvl*.28,14,23);bx=kick===1?0:rand(-1,1)*Math.min(6.5,2+lvl*.4);ball.x=bx;ball.y=BR;ball.z=bz;shot=null;trail=[];phase='aim';pt=0;camT=0;
  const nk=Math.min(KEEP.length-1,(lvl/4)|0)%KEEP.length,k2=lvl>=16?((lvl/4)|0)%4:nk;if(k2!==kind||kick===1){kind=k2;word(S.G.W/2,S.G.H*.24,'In goal: '+KEEP[kind].n,'#fff',26)}
  KEEP.forEach((k,i)=>k.g.visible=i===kind);Object.assign(kp,{x:clamp(-bx*.02,-1,1),y:0,vx:0,a:0,st:0,ty:0,rest:rand(0,6),/* early keepers are slower and often guess wrong */ease:Math.max(0,1-lvl/9),fool:kick===1||Math.random()<lerp(.45,.08,Math.min(1,lvl/14))?pick([-1,1]):0});
  const n=lvl<4?0:Math.min(5,2+((lvl-4)/5|0));wall=[];const d=Math.hypot(bx,bz),wz=bz-7.6,off=n?rand(-.9,.9):0,cx=lerp(0,bx,wz/bz)+off;WALLG.forEach((g,i)=>{g.visible=i<n;if(i<n){const w={g,x:cx+(i-(n-1)/2)*.62,z:wz,j:0,ph:rand(0,.12)};wall.push(w)}});
  wall.move=lvl>=12&&Math.random()<.6?rand(.6,1.4):0;
  targets=[];const tn=golden?2:lvl>=1&&Math.random()<.55?1:0;TG.forEach((g,i)=>{g.visible=i<tn;if(i<tn){const s=tn===2?(i?1:-1):pick([-1,1]);targets.push({g,x:s*(GW-.62),y:Math.random()<.7?GH-.62:.62,on:1})}});
  if(golden)word(S.G.W/2,S.G.H*.31,'Golden ball: double points','#ffc23a',26)}
/* ---------- shot ---------- */
const ray=new THREE.Raycaster(),V=new THREE.Vector3(),V2=new THREE.Vector2();
function aimAt(px,py){V2.set(px/S.G.W*2-1,1-py/S.G.H*2);ray.setFromCamera(V2,cam);const o=ray.ray.origin,d=ray.ray.direction;const t=-o.z/d.z;return{x:o.x+d.x*t,y:o.y+d.y*t}}
function shoot(pts){const a=pts[0],b=pts[pts.length-1],dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy);if(L<S.G.H*.06||dy>-10)return false;
  /* speed over the last part of the swipe, in screen heights per second */
  const sec=Math.max(.05,(b.t-a.t)/1000),spd=L/S.G.H/sec;const power=clamp((spd-.5)/2.1,0,1);
  /* bend: how far the middle of the swipe strays from the straight line */
  let bend=0;for(const p of pts){const q=((p.x-a.x)*dy-(p.y-a.y)*dx)/L;if(Math.abs(q)>Math.abs(bend))bend=q}bend=clamp(bend/L,-.4,.4);
  let g=aimAt(b.x,b.y);if(g.y<.12){const sc0=S.to2(V.set(bx,BR,bz)),k=(sc0.y-S.to2(V.set(0,.2,0)).y)/Math.max(8,sc0.y-b.y);g=aimAt(sc0.x+(b.x-sc0.x)*Math.max(1,k),S.to2(V.set(0,.3,0)).y);g.y=.22}
  /* thumbs overshoot, so a swipe that ends just past the frame is pulled back inside */
  if(g.y>GH-.25)g.y=GH-.25+(g.y-GH+.25)*.3;if(Math.abs(g.x)>GW-.25)g.x=Math.sign(g.x)*(GW-.25+(Math.abs(g.x)-GW+.25)*.4);
  if(phase==='bonus'){g.x=clamp(g.x,-GW,GW);g.y=clamp(g.y,.2,GH)}else g.x+=wind;
  const wild=power>.9?(power-.9)*6:0;g.x+=rand(-1,1)*(.1+wild*.5);g.y+=rand(-.08,.1)+wild*rand(0,.7);
  const T=lerp(1.12,.6,power)*lerp(.85,1.12,(bz-14)/9);
  if(!Number.isFinite(g.x+g.y+bend))return false;
  const sh={t:0,T:phase==='bonus'?T*.85:T,x0:bx,z0:bz,x1:clamp(g.x,-14,14),y1:clamp(g.y,.15,7),b:-bend*bz*.95,h:lerp(1.7,.35,power)*bz/16,power,spin:bend,w:wind};
  if(phase==='bonus'){const m=BPOOL.pop()||ballM.clone();m.material=PLAIN;if(!m.parent)sc.add(m);m.visible=true;fly.push({s:sh,m,t:0,live:1,l:1.2,x:bx,y:BR,z:bz});Snd.thud();return true}
  shot=sh;phase='fly';kp.t=0;Snd.thud();Snd.noise(.25,{f:500,to:1600,vol:.1});buzz(15);camT=0;hint=0;return true}
/* t past 1 keeps going in a straight line */
function at(s,t){const u=Math.min(t,1);let x=lerp(s.x0,s.x1-(s.w||0),u)+(s.w||0)*u*u+s.b*4*u*(1-u)*.5,y=lerp(BR,s.y1,u)+s.h*4*u*(1-u)*.5,z=s.z0*(1-u);return[x,Math.max(BR,y),z]}
/* where a keeper would guess it is going, from the ball's path right now */
function guess(s,t){const e=.02,a=at(s,t),b=at(s,Math.min(.999,t+e)),k=a[2]/Math.max(.001,a[2]-b[2]);return[(a[0]+(b[0]-a[0])*k)*.8+s.x1*.2,a[1]+(b[1]-a[1])*k]}
function end(type,x,y){phase=type;pt=0;const p=S.to2(V.set(x,y,0));
  if(type==='goal'){goals++;streak++;const m=Math.min(5,streak),corner=Math.abs(x)>GW-1&&(y>GH-.95),bends=Math.abs(shot.spin)>.13;let pts=100,tag=['Goal!','Get in!','What a hit!','Unstoppable!'][Math.min(3,streak-1)];if(corner){pts+=100;tag='Top corner!'}if(bends){pts+=50;if(!corner)tag='Bent it!'}if(shot.hitT){pts+=150;tag='Bullseye!'}else if(kp.fool&&!corner&&!bends)tag='Wrong way!';pts*=m*(golden?2:1);score+=pts;netB.push({x,y,p:.7+shot.power*.7,t:T0});word(S.G.W/2,S.G.H*.28,tag,'#ffc23a',44);word(S.G.W/2,S.G.H*.37,'+'+pts+(m>1?'  x'+m+' streak':''),'#fff',24);burst(p.x,p.y,['#fff','#ffc23a','#e8472b','#28b5a8'],30,300);Snd.cheer(corner||shot.hitT?1.4:1);if(streak%3===0)Snd.chime();if(streak%3===0&&lives<5){lives++;stat('lives',lives);bump('lives');$('lives').classList.toggle('low',lives<=1);word(S.G.W/2,S.G.H*.46,'Extra miss earned','#8dff9a',26)}shake(6);buzz(35);bump('score');stat('score',num(score));stat('goals',goals)}
  else{streak=0;lives--;stat('lives',Math.max(0,lives));bump('lives');$('lives').classList.toggle('low',lives<=1);const N=KEEP[kind].n.split(' ').pop(),tx={save:['Saved by '+(kind===1?'Sal':KEEP[kind].n.split(' ')[0])+'!'],wall:['Off the wall!','Spilled a beer!'],post:['Off the post!'],wide:['Wide!','Into the parking lot'],over:['Over the bar!','That one\'s in the bay']}[type];word(S.G.W/2,S.G.H*.28,pick(tx),'#ff9a80',38);Snd.groan();if(type==='post')Snd.tone(620,.5,{type:'sine',vol:.15});buzz(50)}}
/* loose ball after a save, a post or the wall */
let loose=null;
function step(dt){dt*=slow;const K=KEEP[kind];pt+=dt;if(phase==='bonus'&&on)return bonusStep(dt);
  /* a shot heading for a corner finishes in slow motion */
  slow=phase==='fly'&&!RM&&shot.t>.7&&(Math.abs(shot.x1)>GW-1.1||shot.y1>GH-.7)&&Math.abs(shot.x1)<GW+.3&&shot.y1<GH+.3?.32:1;
  if(wall.move)for(const w of wall)w.sx=Math.sin(T0*wall.move)*1.1;
  if(phase==='fly'){const s=shot,p0=at(s,s.t);s.t+=dt/s.T;const p=at(s,s.t);[ball.x,ball.y,ball.z]=p;kp.t+=dt;
    for(const w of wall){if(kp.t>.12+w.ph&&w.j===0)w.j=.001;const wx=w.x+(w.sx||0),hop=Math.max(0,Math.sin(clamp(w.j/.55,0,1)*Math.PI))*.42;if(p0[2]>=w.z&&p[2]<w.z&&Math.abs(p[0]-wx)<.34+BR&&p[1]<1.82+hop&&p[1]>hop-.1){loose={vx:(p[0]-wx)*5+rand(-1,1),vy:3,vz:rand(3,5)};Snd.thud();w.hit=1;end('wall',p[0],p[1]);return}}
    if(kp.t>K.re+kp.ease*.08){const g=guess(s,Math.min(.97,s.t)),tx=kp.fool?(Math.abs(s.x1)>.8?-Math.sign(s.x1):kp.fool)*2.4:clamp(g[0],-GW,GW),lv=1+Math.min(.3,Math.max(0,goals-12)*.012)-(kp.fool?-.35:kp.ease*.25);const d=tx-kp.x;kp.vx=clamp(d*9,-1,1)*K.sp*lv;kp.x+=clamp(kp.vx*dt,-Math.abs(d),Math.abs(d));kp.ty=lerp(kp.ty,clamp(g[1],.2,2.3),1-Math.exp(-9*dt));kp.a=lerp(kp.a,clamp(d*.9+kp.vx*.16,-1.35,1.35),1-Math.exp(-8*dt));kp.st=Math.min(1,kp.st+dt*4)}
    if(s.t>=1){const x=s.x1,y=Math.max(BR,s.y1);
      /* the keeper covers an oval, longer the way they are diving */
      const dx=x-kp.x,cy=.95+(kp.ty-.95)*.6*kp.st,dive=Math.sign(dx)===Math.sign(kp.a)?Math.abs(kp.a)*.32:0,rx=(K.rc-.38)+dive,ry=.95,q=(dx/rx)**2+((y-cy)/ry)**2;
      const inX=Math.abs(x)<GW-.02,inY=y<GH-.02,nearPost=(Math.abs(Math.abs(x)-GW)<.2&&y<GH+.2)||(Math.abs(y-GH)<.2&&Math.abs(x)<GW+.2);
      if(nearPost&&!(inX&&inY&&Math.random()<.45)){loose={vx:-Math.sign(x)*rand(1,3),vy:rand(1,3),vz:rand(4,7)};end('post',x,y)}
      else if(inX&&inY){if(q<1){loose={vx:Math.sign(dx||1)*rand(2,4),vy:rand(2,4),vz:rand(4,6)};Snd.thud();end('save',x,y)}else{targets.forEach(t=>{if(Math.hypot(t.x-x,t.y-y)<.66){t.on=0;s.hitT=1;t.g.visible=false;const p=S.to2(V.set(t.x,t.y,0));burst(p.x,p.y,['#e8472b','#fff','#ffc23a'],24,260)}});loose={vx:0,vy:0,vz:-1,net:1};end('goal',x,y)}}
      else{loose={vx:(s.x1-s.x0)/s.T*.7,vy:1,vz:-s.z0/s.T*.7};end(y>GH?'over':'wide',x,y)}}}
  else if(loose){const l=loose;if(l.net){ball.z=Math.max(-1.15,ball.z-dt*7);l.vy-=9*dt;if(ball.z<=-1.1)ball.y=Math.max(BR,ball.y+l.vy*dt)}else{l.vy-=11*dt;ball.x+=l.vx*dt;ball.y+=l.vy*dt;ball.z+=l.vz*dt;if(ball.y<BR){ball.y=BR;l.vy*=-.55;l.vx*=.8;l.vz*=.8}if(ball.z<-7.4&&l.vz<0&&Math.abs(ball.x)<9.5){l.vz*=-.4;Snd.thud()}}
    if(pt>(phase==='goal'?1.5:1.25)&&on){loose=null;if(lives<=0){on=false;phase='over';gameOver('Full time',`You scored ${goals} goal${goals===1?'':'s'}.`,score)}else setup()}}
  for(const w of wall)if(w.j>0)w.j+=dt;
  if(phase==='aim')kp.x=Math.sin(T0*1.4+kp.rest)*.45*(1+Math.min(1,goals*.05))}
const SONG={bpm:124,bass:'x..xx...x..xx.5.',k:'x...x...x...x...',s:'....x.......x...',h:'x.x.x.x.x.x.xxx.',chop:'..x...x...x...x.',len:1.2,pad:'sawtooth',lv:'square',ll:1.6,bars:[
 {ch:[45,49,52],lead:[69,0,69,71,73,0,76,0,73,0,71,0,69,0,0,0]},{ch:[50,54,57],lead:[74,0,74,73,74,0,78,0,76,0,74,0,73,0,0,0]},{ch:[52,56,59],lead:[76,0,76,74,71,0,74,0,76,0,0,0,80,0,0,0]},{ch:[45,49,52],lead:[81,0,0,76,73,0,76,0,69,0,0,0,0,0,0,0]}]};
SONG.pad='triangle';SONG.lv='triangle';
function start(){Snd.on();score=goals=streak=kick=0;lives=5;bonusAt=5;bonus=null;wind=0;slow=1;shelf.visible=false;BOT.forEach(q=>q.g.visible=false);fly.forEach(f=>{f.m.visible=false;BPOOL.push(f.m)});fly=[];kind=-1;on=true;swipe=null;loose=null;netB=[];P.length=FL.length=0;hide();stat('score',0);stat('goals',0);stat('lives',5);$('lives').classList.remove('low');Mus.play(SONG);Snd.mus&&(Snd.mus.gain.value=.38);Snd.noise(.4,{f:2600,q:9,vol:.25});setup()}
$('go').onclick=start;
/* ---------- swipe ---------- */
const c=$('c');const loc=e=>{const b=c.getBoundingClientRect();return{x:e.clientX-b.left,y:e.clientY-b.top,t:e.timeStamp||performance.now()}};
c.addEventListener('pointerdown',e=>{if(!on||swipe)return;swipe={id:e.pointerId,p:[loc(e)]};try{c.setPointerCapture(e.pointerId)}catch(q){}});
c.addEventListener('pointermove',e=>{if(!swipe||swipe.id!==e.pointerId)return;for(const q of(e.getCoalescedEvents?e.getCoalescedEvents():[]).concat(e))swipe.p.push(loc(q));
  /* a finger that rests first should not make a slow shot */
  const p=swipe.p;while(p.length>2&&p[p.length-1].t-p[0].t>90&&Math.hypot(p[p.length-1].x-p[0].x,p[p.length-1].y-p[0].y)<12)p.shift()});
const fin=e=>{if(!swipe||swipe.id!==e.pointerId)return;const p=swipe.p;swipe=null;/* a tap or swipe while the last result shows skips ahead */if(on&&loose&&phase!=='aim'&&phase!=='fly'&&phase!=='bonus'&&pt>.45){pt=9;return}if((phase==='aim'||phase==='bonus'&&!bonus.done)&&!shoot(p)&&p.length>1)word(S.G.W/2,S.G.H*.6,'Swipe up toward the goal','#fff',22)};c.addEventListener('pointerup',fin);c.addEventListener('pointercancel',()=>swipe=null);
/* keyboard: arrows aim, hold space for power */
let ka={x:0,y:1.2,c:0,on:0};addEventListener('keydown',e=>{if(!on||(phase!=='aim'&&phase!=='bonus'))return;const k=e.key;if(k.startsWith('Arrow')){ka.on=1;ka.x=clamp(ka.x+(k==='ArrowRight')*.3-(k==='ArrowLeft')*.3,-4,4);ka.y=clamp(ka.y+(k==='ArrowUp')*.2-(k==='ArrowDown')*.2,.2,3);e.preventDefault()}else if(k==='a'||k==='d')ka.c=clamp(ka.c+(k==='d'?.08:-.08),-.32,.32);else if((k===' '||k==='Enter')&&e.target.tagName!=='BUTTON'){e.preventDefault();ka.on=1;const a=S.to2(V.set(bx,BR,bz)),b=S.to2(V.set(ka.x,ka.y,0)),L=Math.hypot(b.x-a.x,b.y-a.y),n=[-(b.y-a.y)/L,(b.x-a.x)/L],p=[];for(let i=0;i<=10;i++){const t=i/10,o=ka.c*L*4*t*(1-t);p.push({x:lerp(a.x,b.x,t)+n[0]*o,y:lerp(a.y,b.y,t)+n[1]*o,t:t*230})}shoot(p)}});

/* ---------- drawing ---------- */
function draw(dt){T0+=dt;const lvl=Math.min(2,goals/7),i=Math.min(1,lvl|0),f=lvl-i,k=1-Math.exp(-1.2*dt),mx=(q,j)=>q.lerp(TMP.copy(SKC[i][j]).lerp(SKC[i+1][j],f),k);mx(now.a,0);mx(now.b,1);mx(now.c,2);now.n=lerp(now.n,Math.max(0,lvl-1),k);const u=skyM.uniforms;u.a.value.copy(now.a);u.b.value.copy(now.b);u.c.value.copy(now.c);u.n.value=now.n;sc.fog.color.copy(now.c);hemi.intensity=1.9-lvl*.28;sun.intensity=2.2-lvl*.55;sun.color.set(lvl<1?'#ffe2b0':'#ffc890');
  const tall=S.G.H>S.G.W*1.05;const cz=on||phase==='over'?bz:15,cx=on?bx:0;let px=cx*1.14,py=tall?1.95:1.8,pz=cz+(tall?4.6:5.4);if(phase!=='aim'&&phase!=='wait'&&phase!=='bonus'){camT=Math.min(1,camT+dt*1.5);pz-=camT*2.2;py+=camT*.25;px-=camT*cx*.12}cam.position.set(px,py,pz);cam.lookAt(cx*.12,tall?.95:.6,0);cam.fov=tall?46:38;cam.updateProjectionMatrix();
  ballM.position.set(ball.x,ball.y,ball.z);if(phase==='fly'||loose&&!loose.net){ballM.rotation.x-=dt*14;ballM.rotation.y+=dt*(shot?shot.spin*50:0)}ballM.material.color.set(golden?'#ffd24a':'#ffffff');
  fly.forEach(f=>{f.m.position.set(f.x,f.y,f.z);f.m.rotation.x-=dt*14});
  const K=KEEP[kind<0?0:kind],g=K.g;if(kind<0)g.visible=true;const d=Math.abs(kp.a),down=phase!=='aim'&&phase!=='fly'&&phase!=='wait'?clamp(pt*2.4,0,1):0;const yy=kp.st*Math.max(0,kp.ty-1)*.55*(1-down);g.position.set(kp.x,yy+(phase==='aim'?Math.abs(Math.sin(T0*4))*.05:0)+Math.sin(d)*.25*1,.12);g.rotation.z=-kp.a*(phase==='goal'||phase==='save'?1.05:1);const up=kp.st;g.arm.forEach((a,i)=>{const s=i?1:-1;a.rotation.z=s*lerp(.7+Math.sin(T0*5+i)*.12,2.6,up);a.rotation.x=0});if(phase==='save'&&down>.9){g.rotation.z*=Math.max(0,1-(pt-.42)*3);g.position.y*=.3;g.arm.forEach((a,i)=>a.rotation.z=(i?1:-1)*(2.2+Math.sin(T0*14)*.4))}
  for(const w of wall){const hop=Math.max(0,Math.sin(clamp(w.j/.55,0,1)*Math.PI))*.42;w.g.position.set(w.x+(w.sx||0),hop,w.z);w.g.rotation.y=0;w.g.rotation.x=w.hit?-Math.min(.5,pt*2):0;w.g.arm.forEach((a,i)=>{a.rotation.z=(i?-1:1)*-.08;a.rotation.x=w.j>0&&hop>.05?-2.6:-.55;a.rotation.z=(i?-.35:.35)})}
  const cheer=phase==='goal'?1:0,sad=['save','wall','post','wide','over'].includes(phase);crowd.forEach((q,i)=>{q.position.y=cheer?Math.abs(Math.sin(T0*9+q.ph))*.35:Math.abs(Math.sin(T0*2+q.ph))*.03;q.arm.forEach((a,j)=>{const s=j?1:-1;a.rotation.z=s*(cheer?2.7+Math.sin(T0*12+q.ph)*.3:sad?2.3:.15);a.rotation.x=cheer||sad?0:j?-1.1:0})});
  targets.forEach((t,i)=>{t.g.position.set(t.x,t.y,.1);t.g.rotation.y=Math.sin(T0*2+i)*.35;const s=1+Math.sin(T0*5)*.05;t.g.scale.setScalar(s)});
  shades.forEach((m,i)=>{let a;if(phase==='bonus'&&i){const f=fly[i-1];if(f)a=[f.x,f.z,BR*1.1]}else if(i===0)a=[ball.x,ball.z,BR*1.1*(1+ball.y*.12)];else if(i===1)a=[kp.x,.12,.45];else{const w=wall[i-2];if(w)a=[w.x+(w.sx||0),w.z,.36]}m.visible=!!a;if(a){m.position.x=a[0];m.position.z=a[1];m.scale.setScalar(a[2])}});
  netDraw(T0);r.render(sc,cam);
  const {x,W,H}=S.G;x.clearRect(0,0,W,H);x.save();doShake(x,dt);
  if(phase==='fly'||phase==='goal'||phase==='save')if(phase==='fly')trail.push({x:ball.x,y:ball.y,z:ball.z});if(trail.length>1&&(phase==='fly'||pt<.5)){x.lineCap='round';const A=phase==='fly'?1:1-pt*2;for(let i=1;i<trail.length;i++){const a=S.to2(V.copy(trail[i-1])),b=S.to2(V.copy(trail[i]));x.strokeStyle=golden?`rgba(255,205,70,${A*.7*i/trail.length})`:`rgba(255,255,255,${A*.6*i/trail.length})`;x.lineWidth=2+i/trail.length*7;x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.stroke()}}
  if(wind&&on&&(phase==='aim'||phase==='fly')){const w=Math.abs(wind),s=Math.sign(wind),n=w>1.2?3:w>.8?2:1;x.fillStyle='rgba(8,34,24,.7)';rr(x,W/2-64,14,128,36,18);x.fill();x.fillStyle='#9fe6ff';x.font='600 15px Rubik';x.textAlign='center';x.fillText('Wind',W/2-s*32,37);x.strokeStyle='#9fe6ff';x.lineWidth=4;x.lineCap=x.lineJoin='round';for(let i=0;i<n;i++){const a=W/2+s*(6+i*15+Math.sin(T0*6-i)*2);x.beginPath();x.moveTo(a,24);x.lineTo(a+s*9,32);x.lineTo(a,40);x.stroke()}}
  if(bonus&&on){const t=Math.max(0,bonus.t);x.fillStyle='rgba(8,34,24,.7)';rr(x,W/2-92,14,184,22,11);x.fill();x.fillStyle=t<4?'#ff5a3c':'#ffc23a';rr(x,W/2-88,18,Math.max(14,176*t/13),14,7);x.fill();if(swipe&&swipe.p.length>1){x.strokeStyle='rgba(255,226,120,.95)';x.lineWidth=7;x.lineCap=x.lineJoin='round';x.beginPath();swipe.p.forEach((p,i)=>i?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y));x.stroke()}}
  if(phase==='aim'&&on){const b=S.to2(V.set(bx,BR,bz));
    if(swipe&&swipe.p.length>1){x.strokeStyle='rgba(255,226,120,.95)';x.lineWidth=7;x.lineCap=x.lineJoin='round';x.beginPath();swipe.p.forEach((p,i)=>i?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y));x.stroke()}
    else if(ka.on){const p=S.to2(V.set(ka.x,ka.y,0));x.strokeStyle='#ffe14a';x.lineWidth=4;x.beginPath();x.arc(p.x,p.y,13,0,TAU);x.stroke()}
    else{const q=(T0*.9)%1;x.strokeStyle=`rgba(255,255,255,${.8*(1-q)})`;x.lineWidth=4;x.beginPath();x.arc(b.x,b.y,20+q*22,0,TAU);x.stroke();if(hint&&kick===1){const t=clamp((T0*.6%1)*1.3,0,1),e=S.to2(V.set(2.4,1.9,0)),mx0=(b.x+e.x)/2+W*.16,my=(b.y+e.y)/2;const qx=(1-t)**2*b.x+2*t*(1-t)*mx0+t*t*e.x,qy=(1-t)**2*b.y+2*t*(1-t)*my+t*t*e.y;x.strokeStyle='rgba(255,226,120,.55)';x.setLineDash([2,12]);x.lineWidth=5;x.lineCap='round';x.beginPath();x.moveTo(b.x,b.y);x.quadraticCurveTo(mx0,my,e.x,e.y);x.stroke();x.setLineDash([]);x.fillStyle='#fff';x.strokeStyle='rgba(8,24,34,.6)';x.lineWidth=2;x.beginPath();x.arc(qx,qy,15,0,TAU);x.fill();x.stroke()}}}
  fx(x,dt,W);x.restore()}
stat('best',best(0).toLocaleString());ball.z=15;bz=15;
Object.assign(window.T=window.T||{},{step,clean(){P.length=FL.length=0},g:()=>({on,phase,score,goals,lives,kick,kx:kp.x,kind,bz,bx,wall:wall.map(w=>[w.x+(w.sx||0),w.z])}),set(n){goals=n;bonusAt=n+6;bonus=null;setup()},bonus(){bonusAt=0;setup()},wind(w){wind=w},b:()=>bonus&&{t:bonus.t,n:bonus.n},
 fire(tx,ty,ms,curve){const a=S.to2(V.set(bx,BR,bz)),b=S.to2(V.set(tx,ty,0)),L=Math.hypot(b.x-a.x,b.y-a.y),n=[-(b.y-a.y)/L,(b.x-a.x)/L],p=[];for(let i=0;i<=12;i++){const t=i/12,o=(curve||0)*L*4*t*(1-t);p.push({x:lerp(a.x,b.x,t)+n[0]*o,y:lerp(a.y,b.y,t)+n[1]*o,t:t*ms})}return shoot(p)}});
run(dt=>{step(dt);draw(dt)},()=>S.fit());
}
