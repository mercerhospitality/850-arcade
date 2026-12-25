{
const S=stage(58),{sc,cam,r}=S,HALF=8.2,ZLEN=320,GATE=110;
let on=false,x=0,z=0,v=0,yaw=0,yv=0,held=0,heldT=0,time=0,score=0,bonus=0,charge=1,lastSide=0,beat=0,inv=0,gateN=0,streak=0,nextGate=0,nextRow=0,T0=0,lean=0,strokeT=1,strokeS=1,draft=0,zone=-1,spin=0,warn=0,air=0,vy=0,trick=0,trickN=0,shark=null,sharkAt=480,spd=1;

/* ---------- light, sky and water ---------- */
const hemi=new THREE.HemisphereLight(0xffffff,0x4a8a90,2.1),sun=new THREE.DirectionalLight(0xfff1d0,2.3);sun.position.set(-6,10,5);sc.add(hemi,sun);
sc.fog=new THREE.Fog(0xcfeaf0,55,170);
const TIMES=[{top:'#2a86cf',mid:'#8fd0ee',hor:'#e3f4f1',sun:'#fff6d8',l:2.1,s:2.3,sc:'#fff1d0',cl:'#ffffff'},{top:'#4a4aa0',mid:'#f0846a',hor:'#ffd08a',sun:'#ffe9a0',l:1.75,s:2.3,sc:'#ffb070',cl:'#ffc2a8'},{top:'#070b2a',mid:'#1d2c66',hor:'#3f5a94',sun:'#f2f6ff',l:1.35,s:1.1,sc:'#a8c0ff',cl:'#31447e'}];
const WAT=[['#1b7f86','#4fb79f'],['#1767a0','#3aa0b8'],['#1798b0','#7fe0cc']];
const C=h=>new THREE.Color(h);
const skyM=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:C('#fff')},mid:{value:C('#fff')},hor:{value:C('#fff')},sunC:{value:C('#fff')},cl:{value:C('#fff')},t:{value:0},night:{value:0},nt:{value:NTEX}},
 vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform vec3 top,mid,hor,sunC,cl;uniform float t,night;${NOISE}void main(){vec3 n=normalize(d);float h=max(0.,n.y);vec3 c=mix(hor,mid,smoothstep(0.,.17,h));c=mix(c,top,smoothstep(.12,.6,h));
 float s=dot(n,normalize(vec3(-.3,.27,-1.)));c=mix(c,sunC,smoothstep(.9965,.9972,s));c+=sunC*.35*pow(max(0.,s),40.)*(1.-night*.6);
 vec2 q=n.xz/(h+.12);float k=ns(q*1.3+t*.01)*.6+ns(q*3.1+t*.02)*.3+ns(q*7.)*.12;c=mix(c,cl,smoothstep(.56,.66,k)*.85*smoothstep(.03,.12,h));
 c+=night*step(.9965,h2(floor(n.xy*160.)))*smoothstep(.1,.3,h)*(1.-smoothstep(.56,.6,k));gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`});
const dome=new THREE.Mesh(new THREE.SphereGeometry(420,24,16),skyM);dome.renderOrder=10;/* last, so it only fills what is left open */sc.add(dome);
const waterM=new THREE.ShaderMaterial({uniforms:{t:{value:0},deep:{value:C('#1b7f86')},shal:{value:C('#4fb79f')},hor:{value:C('#fff')},sunC:{value:C('#fff')},cam:{value:new THREE.Vector3()},k:{value:new THREE.Vector4()},night:{value:0},glow:{value:0},nt:{value:NTEX}},
 vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
 fragmentShader:`varying vec3 w;uniform float t,night,glow;uniform vec3 deep,shal,hor,sunC,cam;uniform vec4 k;${NOISE}
 void main(){vec2 p=w.xz;float dist=length(w-cam);float bank=smoothstep(5.,11.5,abs(p.x)+ns(p*.25)*3.-1.);
 float a=ns(p*.95+vec2(t*.4,t*.55)),b=ns(p*2.1-vec2(t*.6,-t*.4)),c=ns(p*vec2(4.,1.9)+vec2(t*.7,t*1.));float n=a*.5+b*.3+c*.2;
 vec3 col=mix(deep,shal,bank*.85+n*.28);float lin=1.-smoothstep(.0,.028+dist*.0012,abs(n-.5));float far=1.-smoothstep(8.,60.,dist);col=mix(col,shal*1.35+.06,lin*.55*far);
 col*=.86+n*.3;float g=smoothstep(.66,.74,ns(p*vec2(1.1,3.2)+vec2(t*.4,t*1.6)));col+=sunC*g*.3*smoothstep(6.,50.,dist)*smoothstep(26.,2.,abs(p.x+(cam.z-p.y)*.3));
 vec2 q=p-k.xy;float sd=length(q*vec2(1.25,.42));col*=1.-.4*smoothstep(1.1,.45,sd);
 float back=q.y;float wake=smoothstep(.22,0.,abs(abs(q.x)-(.35+back*.2)))*smoothstep(.6,2.6,back)*exp(-back*.2)*k.z*(.55+c);vec3 fo=mix(vec3(.93,1.,.98),vec3(.15,1.,.85),glow);col=mix(col,fo,wake*(.45+.4*c));
 col+=glow*vec3(.02,.55,.5)*lin*.5*far;
 float edge=smoothstep(9.8,10.5,abs(p.x)+sin(t*1.4+p.y*.4)*.3+n*.6)*(1.-smoothstep(10.8,12.,abs(p.x)));col=mix(col,vec3(1.),edge*.35*(1.-night*.5));
 col=mix(col,hor,smoothstep(55.,170.,dist));gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`});
const water=new THREE.Mesh(new THREE.PlaneGeometry(500,420),waterM);water.rotation.x=-Math.PI/2;water.renderOrder=5;sc.add(water);
/* every colour the day passes through, made once */
const TC=TIMES.map(t=>({top:C(t.top),mid:C(t.mid),hor:C(t.hor),sun:C(t.sun),cl:C(t.cl),sc:C(t.sc),l:t.l,s:t.s})),WC=[1,.8,.3].map(d=>WAT.map(w=>w.map(h=>C(h).multiplyScalar(d))));
const cur={top:C(TIMES[0].top),mid:C(TIMES[0].mid),hor:C(TIMES[0].hor),sun:C(TIMES[0].sun),cl:C(TIMES[0].cl),deep:C(WAT[0][0]),shal:C(WAT[0][1]),sc:C(TIMES[0].sc),l:2.1,s:2.3,n:0};
function mood(k){const zn=(z/ZLEN|0)%3,lap=Math.min(2,(z/(ZLEN*3))|0),t=TC[lap],w=WC[lap][zn];cur.top.lerp(t.top,k);cur.mid.lerp(t.mid,k);cur.hor.lerp(t.hor,k);cur.sun.lerp(t.sun,k);cur.cl.lerp(t.cl,k);cur.sc.lerp(t.sc,k);cur.l=lerp(cur.l,t.l,k);cur.s=lerp(cur.s,t.s,k);cur.n=lerp(cur.n,lap===2?1:0,k);
  cur.deep.lerp(w[0],k);cur.shal.lerp(w[1],k);
  const u=skyM.uniforms;u.top.value.copy(cur.top);u.mid.value.copy(cur.mid);u.hor.value.copy(cur.hor);u.sunC.value.copy(cur.sun);u.cl.value.copy(cur.cl);u.night.value=cur.n;const q=waterM.uniforms;q.deep.value.copy(cur.deep);q.shal.value.copy(cur.shal);q.hor.value.copy(cur.hor);q.sunC.value.copy(cur.sun);q.night.value=cur.n;q.glow.value=cur.n;sc.fog.color.copy(cur.hor);hemi.intensity=cur.l;sun.intensity=cur.s;sun.color.copy(cur.sc)}

/* ---------- models ---------- */
function person(m,x0,y,z0,o){m.cyl(x0,y+.28,z0,.2,.26,.56,o.vest,7);m.box(x0,y+.3,z0+.2,.24,.3,.08,o.vest2||'#fff');m.ball(x0,y+.74,z0,.19,o.skin,{d:1});if(o.hat){m.cyl(x0,y+.86,z0,.36,.38,.05,o.hat,10);m.cyl(x0,y+.96,z0,.17,.21,.18,o.hat,8);m.cyl(x0,y+.9,z0,.215,.215,.05,'#c8321c',8)}else m.ball(x0,y+.82,z0+.03,.2,o.hair||'#5a3418',{d:1,sy:.8})}
const boat=new THREE.Group();sc.add(boat);
/* boats to unlock: hull and deck colors, then whatever is bolted on */
const eyes=(m,y,z,w)=>[-1,1].forEach(s=>{m.ball(s*w,y,z,.1,'#fff',{d:1});m.ball(s*w*1.12,y+.02,z-.07,.05,'#111',{d:0})});
const BOATS=[
 {name:'Sunrise',a:'#ff8a1e',b:'#ffc23a'},
 {name:'Sea Glass',a:'#1fa89c',b:'#d8fff4',f(m){for(let i=-2;i<3;i++)m.box(0,.4,i*.3-1.2,.5-Math.abs(i)*.06,.03,.1,'#1fa89c')}},
 {name:'Banana',a:'#ffd72e',b:'#fff0a0',f(m){m.ball(0,.34,-2.15,.17,'#6b4a1e',{d:1,sz:1.5});m.ball(0,.3,2.15,.15,'#6b4a1e',{d:1,sz:1.4});m.ball(0,.27,-1.7,.26,'#ffd72e',{d:1,sz:1.9})}},
 {name:'Flamingo',a:'#ff6fa5',b:'#ffc4da',f(m){m.cyl(0,.75,-1.75,.12,.17,1.1,'#ff6fa5',8,{rx:-.12});m.ball(0,1.36,-1.86,.23,'#ff8cb8',{d:2,sz:1.15});m.cone(0,1.28,-2.16,.1,.42,'#26333c',6,{rx:-1.95});eyes(m,1.42,-1.98,.17);[-1,1].forEach(s=>m.ball(s*.42,.32,.9,.3,'#ff8cb8',{d:1,sx:.4,sz:2}))}},
 {name:'Gator',a:'#4c8f35',b:'#7cbf4d',f(m){m.box(0,.36,-1.85,.52,.16,1,'#4c8f35');for(let i=0;i<4;i++)[-1,1].forEach(s=>m.cone(s*.24,.24,-2.25+i*.24,.04,.13,'#fff',4,{rx:Math.PI}));[-1,1].forEach(s=>m.ball(s*.2,.5,-1.35,.15,'#4c8f35',{d:1}));eyes(m,.57,-1.44,.2);for(let i=0;i<4;i++)m.cone(0,.42,1.25+i*.24,.11,.24,'#35682a',4)}},
 {name:'Shark',a:'#5d7484',b:'#dfe9ee',f(m){m.cone(0,.72,1.45,.36,.85,'#5d7484',4,{sx:.22,rx:.35});m.cone(0,.62,2.2,.2,.6,'#5d7484',4,{sx:.25,rx:.6});m.ball(0,.24,-1.95,.34,'#5d7484',{d:2,sz:1.5,sy:.8});for(let i=-2;i<3;i++)m.cone(i*.1,.12,-2.36+Math.abs(i)*.06,.045,.13,'#fff',4,{rx:Math.PI});eyes(m,.36,-2.05,.26)}},
 {name:'Neon',a:'#1a1440',b:'#33247a',glow(m){[-1,1].forEach(s=>m.ball(s*.36,.22,0,1,'#ff3fd0',{d:2,sx:.05,sy:.05,sz:1.9}));for(let i=0;i<5;i++)m.box(0,.41,-1.75+i*.22,.36-i*.02,.03,.08,'#38f4ff')}}];
let hullM=null;
function useBoat(i){const B=BOATS[i];if(hullM)boat.remove(hullM);hullM=new THREE.Group();const m=new Mod();m.ball(0,.12,0,1,B.a,{d:3,sx:.44,sy:.26,sz:2.35});m.ball(0,.17,0,1,B.b,{d:3,sx:.37,sy:.24,sz:2.1});m.ball(0,.22,.25,1,'#26333c',{d:2,sx:.3,sy:.2,sz:.68});m.box(0,.34,-1.35,.05,.05,.5,'#26333c');m.box(0,.38,.82,.4,.36,.1,'#26333c');m.box(0,.36,1.35,.34,.16,.4,'#1f8f8a');if(B.f)B.f(m);hullM.add(m.mesh());if(B.glow){const g=new Mod();B.glow(g);hullM.add(g.mesh(true))}boat.add(hullM)}
function boatIcon(x,B,i){x.rotate(.6);x.fillStyle=B.a;x.beginPath();x.ellipse(0,0,7.5,19,0,0,TAU);x.fill();x.fillStyle=B.b;x.beginPath();x.ellipse(0,0,5,15.5,0,0,TAU);x.fill();x.fillStyle='#26333c';x.beginPath();x.ellipse(0,3,3.6,6,0,0,TAU);x.fill();
 if(i===2){x.fillStyle='#6b4a1e';x.beginPath();x.arc(0,-18,3,0,TAU);x.arc(0,18,3,0,TAU);x.fill()}if(i===3){x.fillStyle='#ff6fa5';x.beginPath();x.arc(0,-14,5,0,TAU);x.fill();x.fillStyle='#26333c';x.fillRect(-1.5,-22,3,5)}if(i>=4&&i<6){x.fillStyle=B.a;x.beginPath();x.arc(0,-14,6,0,TAU);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(-3,-14,2,0,TAU);x.arc(3,-14,2,0,TAU);x.fill()}if(i===6){x.strokeStyle='#ff3fd0';x.lineWidth=1.6;x.beginPath();x.ellipse(0,0,6.5,18,0,0,TAU);x.stroke();x.strokeStyle='#38f4ff';for(let k=0;k<3;k++){x.beginPath();x.moveTo(-2.5,-13+k*3);x.lineTo(2.5,-13+k*3);x.stroke()}}}
const torso=new THREE.Group();torso.position.set(0,.22,.4);boat.add(torso);{const m=new Mod();person(m,0,0,0,{vest:'#e8382b',vest2:'#ffd94a',skin:'#d99a6c',hat:'#f4e3b8'});torso.add(m.mesh())}
const paddle=new THREE.Group();paddle.position.set(0,.72,-.02);boat.add(paddle);{const m=new Mod();m.cyl(0,0,0,.035,.035,2.7,'#20282e',6,{rz:Math.PI/2});[-1,1].forEach(s=>{m.box(s*1.5,0,0,.52,.24,.05,'#ffe14a',{ry:s*.2});m.box(s*1.72,0,0,.1,.2,.055,'#fff',{ry:s*.2})});paddle.add(m.mesh())}
const arms=[-1,1].map(s=>{const m=new Mod();m.cyl(0,-.3,0,.07,.06,.6,'#d99a6c',6);const a=m.mesh();a.position.set(s*.25,.78,.36);boat.add(a);return a});

const GEO={};const model=(k,f,glow)=>{if(!GEO[k]){const m=new Mod();f(m);GEO[k]=m.geo()}return new THREE.Mesh(GEO[k],glow?GLOW:LMAT)};
const COLS=['#f4f1e6','#e0523a','#2c8fb0','#f0b83a','#3d9c70'];
const hull=(m,x0,z0,L,W,H,col,ry)=>{const q=(a,b,c)=>{const co=Math.cos(ry||0),si=Math.sin(ry||0);return[x0+a*co+c*si,b,z0-a*si+c*co]};const B=(a,b,c,w,h,d,cl,rx)=>{const p=q(a,b,c);m.box(p[0],p[1],p[2],w,h,d,cl,{ry:ry||0,rx:rx||0})};B(0,H/2,L*.1,W,H,L*.75,col);B(0,H/2,-L*.33,W*.72,H,L*.2,col);B(0,H*.52,-L*.45,W*.36,H*.92,L*.12,col);B(0,H+.04,L*.08,W*1.05,.09,L*.8,'#fff');return B};
const MAKE={
 pile(m,q){m.cyl(0,.7,0,.26,.3,2.6,'#6b5138',7);m.cyl(0,1.75,0,.29,.29,.35,'#f2ead8',7);m.cyl(0,.1,0,.34,.34,.3,'#3e4b38',7);if(q%2===0){m.ball(0,2.25,.05,.3,'#8a7a6a',{sz:1.35,sy:.9});m.ball(0,2.62,-.3,.14,'#f4ecd8',{});m.box(0,2.5,-.62,.09,.08,.55,'#f0a030',{rx:-.35});m.box(0,2.5,-.28,.1,.3,.1,'#f4ecd8')}},
 crab(m){m.ball(0,.18,0,.34,'#ff5a3c',{d:1});m.cyl(0,.18,0,.36,.36,.14,'#fff',9);m.cyl(0,.6,0,.03,.03,.6,'#333',5)},
 oyster(m,q){const R=rng(q+4);for(let i=0;i<16;i++)m.ball((R()-.5)*3,.02+R()*.14,(R()-.5)*1.9,.24+R()*.3,['#8b8578','#a39a88','#6f6a60','#cfc6b4'][i%4],{d:0,sy:.6,ry:R()*6});m.cyl(.7,.8,0,.04,.04,1.6,'#fff',5);m.box(.7,1.4,0,.5,.34,.04,'#ff9a1e')},
 float(m,q){const c=['#ff7fae','#ffd23a','#5fd0c0'][q%3];m.add(new THREE.TorusGeometry(.62,.24,7,14),c,Mod.m(0,.16,0,{rx:Math.PI/2}));if(q%3===0){m.cyl(0,.62,-.72,.1,.13,.9,c,6);m.ball(0,1.1,-.8,.19,c,{});m.cone(0,1.05,-1.06,.08,.3,'#26333c',5,{rx:-1.9})}person(m,0,.12,.05,{vest:'#e8b088',vest2:'#e8b088',skin:'#f0b490',hat:q%3===1?'#fff':0,hair:'#c98a3a'});m.box(.1,.8,-.18,.3,.06,.06,'#111')},
 pontoon(m,q){[-1,1].forEach(s=>m.cyl(s*.95,.18,0,.3,.3,5,'#cfd8dc',8,{rx:Math.PI/2}));m.box(0,.52,0,2.6,.14,5,'#e9e2d2');[-1.25,1.25].forEach(s=>m.box(s,.95,0,.06,.6,4.9,COLS[1+q%4]));m.box(0,.95,-2.45,2.5,.6,.06,COLS[1+q%4]);[[-1.1,-.9],[1.1,-.9],[-1.1,1.7],[1.1,1.7]].forEach(p=>m.cyl(p[0],1.6,p[1],.04,.04,2.1,'#ddd',5));m.box(0,2.65,.4,2.7,.12,3.1,COLS[1+q%4]);person(m,-.5,.6,-1.3,{vest:'#fff',skin:'#d99a6c',hat:'#f4e3b8'});person(m,.55,.6,.4,{vest:'#ff8fa8',vest2:'#ff8fa8',skin:'#8a5a3c',hair:'#231a16'});m.box(.5,.75,1.9,.7,.4,.45,'#3aa0d8')},
 jet(m,q){m.ball(0,.3,0,1,['#e8382b','#ffd23a','#3ad07a'][q%3],{d:2,sx:.48,sy:.34,sz:1.35});m.ball(0,.52,-.3,.5,'#1c2630',{d:1,sx:.7,sy:.6,sz:1.2});m.box(0,.95,-.45,.8,.06,.08,'#222');m.box(0,.72,.4,.4,.2,1,'#222');person(m,0,.72,.3,{vest:'#2c8fb0',vest2:'#ffd23a',skin:'#e0a070',hair:'#e8c860'})},
 sail(m,q){const B=hull(m,0,0,5,1.6,.8,COLS[(q+1)%5]);m.cyl(0,3.4,-.3,.05,.07,5.4,'#d8d0c0',6);m.box(0,1.35,1,.06,.06,2.6,'#d8d0c0');const s=(z1,z2,h1,h2,c)=>{const g=new THREE.BufferGeometry();const a=[0,h1,z1,0,h1,z2,0,h2,-.3,0,h1,z2,0,h1,z1,0,h2,-.3].map((v,i)=>i%3===0?(i<9?.02:-.02):v);g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.computeVertexNormals();m.add(g,c)};s(-.25,2.2,1.5,5.9,'#fff');s(-2.3,-.4,1.1,5.2,COLS[1+q%4])},
 ramp(m){m.box(0,.42,0,2.7,.14,3.4,'#ff9a1e',{rx:.3});for(let i=-1;i<=1;i++)m.box(i*.8,.52,0,.34,.1,3.42,'#fff',{rx:.3});[-1,1].forEach(s=>{m.cyl(s*1.05,.1,.2,.26,.26,3.2,'#2c8fb0',8,{rx:Math.PI/2});m.box(s*1.3,.55,-.2,.1,.7,2.8,'#e8382b',{rx:.3})})},
 shell(m,q){if(q===1){m.cyl(0,0,0,.42,.42,.1,'#fff2d2',14,{rx:Math.PI/2});for(let i=0;i<5;i++){const a=i/5*TAU;m.ball(Math.sin(a)*.19,Math.cos(a)*.19,.05,.09,'#d8a860',{d:0,sz:.5,sx:.6})}}else{for(let i=-3;i<=3;i++)m.box(Math.sin(i*.3)*.24,Math.cos(i*.3)*.24,Math.abs(i)*-.02,.15,.52,.13,i%2?'#ff9d86':'#ffd9c2',{rz:-i*.3});m.box(0,-.08,0,.34,.14,.14,'#ff8068')}}};
function markers(side){const m=new Mod(),red=side<0;m.cyl(0,1.1,0,.11,.13,3,'#5d4a36',6);if(red)m.cyl(0,3,0,.75,.75,.12,'#ff3b2a',3,{rx:Math.PI/2});else m.box(0,2.95,0,1.05,1.05,.12,'#18a852');m.box(0,2.92,.08,.3,.4,.05,'#fff');m.cyl(0,.12,0,.45,.5,.36,red?'#ff3b2a':'#18a852',8);return m.geo()}
const MG=[markers(-1),markers(1)];

/* ---------- shoreline chunks ---------- */
const CL=40,CH=[],LAP=24;
/* real places along the way, one 40 m piece each: where in the lap, which bank it needs clear (0 is both), and how to build it */
const board=(g,x0,y,z0,w,h,ry,bg,fg,lines)=>{const q=sign3(w,h,(x,W,H)=>{x.fillStyle=bg;x.fillRect(0,0,W,H);x.strokeStyle=fg;x.lineWidth=7;x.strokeRect(8,8,W-16,H-16);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';lines.forEach((l,i)=>{let z=H/lines.length*.62|0;do x.font=`${z--}px Disp`;while(x.measureText(l).width>W-44);x.fillText(l,W/2,H*(i+.5)/lines.length+(lines.length>1?(i?-6:6):3))})});q.position.set(x0,y,z0);q.rotation.y=ry;g.add(q)};
const oak=(m,x0,z0,h,sp,R)=>{m.cyl(x0,1+h*.24,z0,h*.1,h*.17,h*.5,'#5d4a3a',8);for(let i=0;i<7;i++){const a=i/7*TAU+R()*.4,L=sp*(.7+R()*.3),c=Math.cos(a),q=Math.sin(a);m.cyl(x0+c*L*.45,1+h*.56,z0+q*L*.45,h*.045,h*.08,L,'#66523f',5,{rz:-1.15*c,rx:1.15*q});m.ball(x0+c*L*.85,1+h*.78+R(),z0+q*L*.85,1,['#3d6e35','#4c8240','#2f5c2f'][i%3],{d:1,sx:sp*.42,sy:h*.2,sz:sp*.42});for(let k=0;k<2;k++)m.box(x0+c*L*(.6+k*.35),1+h*.5,z0+q*L*(.6+k*.35),.16,h*.24,.1,'#9aa88a')}m.ball(x0,1+h*.98,z0,1,'#4c8240',{d:1,sx:sp*.62,sy:h*.22,sz:sp*.62})};
const pel=(m,x0,y,z0,k,ry)=>{const M=(a,b,c)=>[x0+(a*Math.cos(ry)+c*Math.sin(ry))*k,y+b*k,z0+(c*Math.cos(ry)-a*Math.sin(ry))*k];let p=M(0,.5,0);m.ball(p[0],p[1],p[2],.5*k,'#b98a58',{d:1,sy:1.15,ry});p=M(0,1.15,.2);m.cyl(p[0],p[1],p[2],.12*k,.17*k,.7*k,'#c99a66',6);p=M(0,1.55,.25);m.ball(p[0],p[1],p[2],.21*k,'#d3a670',{d:1});p=M(0,1.35,.75);m.box(p[0],p[1],p[2],.14*k,.16*k,.95*k,'#a87440',{ry,rx:.45})};
const SIGHTS=[
 {at:2,side:-1,name:'The Pelican Tree',f(m,g,X){/* a dead live oak by the boat ramp, carved into pelicans */
   m.box(X(28),.3,-20,22,1.4,40,'#8fae5e');m.box(X(20),.62,-31,9,.2,7,'#b9b4a8',{rz:-.17});m.cyl(X(23),3.2,-14,1.05,1.75,5.2,'#a57c50',9);m.cyl(X(21.9),6.4,-13.4,.5,.85,3.6,'#a57c50',7,{rz:(X(1)<X(2)?1:-1)*.6});m.cyl(X(24.4),6.9,-14.2,.5,.85,4.4,'#b0865a',7,{rz:(X(1)<X(2)?-1:1)*.5});m.cyl(X(23.1),7,-15,.45,.75,4,'#99714a',7);
   pel(m,X(20.6),7.6,-12.9,2,.5);pel(m,X(25.6),8.7,-14,2.1,-.4);pel(m,X(23.1),8.8,-15,1.8,.1);pel(m,X(22.4),4.4,-12.2,1.3,.3);for(let i=0;i<9;i++){const a=i/9*TAU;m.box(X(23)+Math.cos(a)*2.5,1.15,-14+Math.sin(a)*2.5,.6,.4,.5,'#d8cfba',{ry:a})}
   board(g,X(19.4),2.2,-9.5,4.4,1.5,.5,'#5b3a22','#ffe9b8',['Pelican Tree']);m.cyl(X(19.4),1,-9.6,.1,.1,2,'#5b3a22',5)}},
 {at:4,side:1,name:'The schooner Governor Stone',f(m,g,X){/* two masts, 66 feet overall, built in 1877 */
   m.box(X(32),.3,-20,20,1.4,40,'#cdbf9d');const B=hull(m,X(18.6),-20,15,3.4,1.5,'#f3efe2',0);m.box(X(18.6),.5,-19,3.46,.5,11.4,'#1f4a3a');m.box(X(18.6),1.62,-18.6,3.1,.1,11,'#c79a5e');m.box(X(18.6),2.1,-16.5,1.7,.9,2.6,'#efe6d0');m.cyl(X(18.6),2.5,-28.8,.1,.16,5.4,'#c79a5e',6,{rx:1.25});
   for(const [z0,h] of[[-23,11.5],[-17.6,12.6]]){m.cyl(X(18.6),h/2+1.4,z0,.11,.19,h,'#c79a5e',7);m.cyl(X(18.6),2.9,z0+2.3,.09,.09,4.6,'#c79a5e',5,{rx:Math.PI/2});m.cyl(X(18.6),h*.8,z0+1.5,.08,.08,3.9,'#c79a5e',5,{rx:1.0});const y1=3.1,y2=h*.71,y3=h*.92;const q=new THREE.BufferGeometry(),v=[[y1,.2],[y1,4.4],[y2,.2],[y2,.2],[y1,4.4],[y3,3.1]].flatMap(p=>[0,p[0],p[1]+z0]),w=[];for(let i=0;i<v.length;i+=9)w.push(...v.slice(i,i+9),v[i+6],v[i+7],v[i+8],v[i+3],v[i+4],v[i+5],v[i],v[i+1],v[i+2]);q.setAttribute('position',new THREE.Float32BufferAttribute(w.map((n,i)=>i%3?n:X(18.6)+(((i/9)|0)%2?.02:-.02)),3));q.computeVertexNormals();m.add(q,'#f7ecd2')}
   for(const s of[-1,1]){m.cyl(X(18.6)+s*.8,6.4,-23,.025,.025,10,'#4a3a2a',4,{rz:s*.15});m.cyl(X(18.6)+s*.8,6.9,-17.6,.025,.025,11,'#4a3a2a',4,{rz:s*.14})}m.box(X(18.6),14.2,-17.1,.04,.6,1,'#e8382b');
   board(g,X(24),2.9,-13,5.6,1.8,-.55,'#1f4a3a','#ffe9b8',['Governor Stone','1877']);m.cyl(X(24),1.5,-13.1,.1,.1,2,'#5b3a22',5);for(let k=0;k<2;k++)m.palm(X(27+k*4),1,-9-k*20,5.4,rng(k+2))}},
 {at:6,side:-1,name:"Uncle Ernie's",f(m,g,X){/* an old house with verandas over the water */
   m.box(X(32),.3,-20,20,1.4,40,'#8fae5e');const c=X(26),yl='#f3dd86',tr='#dfe3dc',rf='#7f8b90';m.box(c,3.6,-21,8,5,13,yl);m.box(c,8,-21,8,4,13,yl);for(let i=0;i<8;i++)m.box(c,1.7+i*1.08,-21,8.06,.07,13.06,'#d8bf66');m.box(c,6.05,-21,8.3,.3,13.3,tr);m.box(c,10,-21,8.5,.35,13.5,tr);
   /* gray metal roof with two gables toward the water */
   for(const z0 of[-17.6,-24.4]){for(let i=0;i<9;i++)m.box(c,10.2+i*.31,z0,8.1,.32,6.6-i*.78,yl);m.box(c,11.95,z0-1.8,9.8,.25,4.6,rf,{rx:-.62});m.box(c,11.95,z0+1.8,9.8,.25,4.6,rf,{rx:.62})}
   for(const [q,y] of[[-2.4,3.4],[0,3.4],[2.4,3.4],[-2.4,8],[2.4,8]]){m.box(c+q,y,-14.42,1.5,2,.1,tr);m.box(c+q,y,-14.36,1.2,1.7,.1,'#3c6d85')}m.box(X(24),1.1,-21,13,.3,17,'#a5804f');m.box(X(24.4),5.5,-21,12.6,.25,17,rf,{rz:(X(1)<X(2)?1:-1)*.05});for(let i=0;i<6;i++){m.cyl(X(18.4),3.2,-13.2-i*3.1,.1,.1,4.4,'#fff',5);m.cyl(X(18.4),-.1,-13.2-i*3.1,.18,.2,2.4,'#6b5138',6)}m.box(X(18.4),2,-21,.1,.1,15.6,'#fff');m.box(X(18.4),1.6,-21,.06,.7,15.6,'#e6eef0');
   for(let i=0;i<4;i++){m.box(X(21.9),3.4,-16.4-i*3,.1,1.9,1.3,'#3c6d85');m.box(X(22.9),8.1,-18-i*2,.1,1.5,1,'#3c6d85')}for(let i=0;i<4;i++){m.cyl(X(20),1.9,-15-i*3.8,.55,.55,.1,'#2c8fb0',9);person(m,X(20.9),1.25,-15-i*3.8,{vest:COLS[1+i],skin:['#e0a070','#8a5a3c','#f0b490','#d99a6c'][i],hair:'#5a3418'})}
   const b=new Mod();for(let i=0;i<13;i++)b.ball(X(18.3),5.1-Math.sin(i/2*Math.PI)*.12,-13.4-i*1.27,.13,'#ffe08a',{d:0});g.add(b.mesh(true));board(g,X(25.6),6.05,-14.2,7,1.5,0,'#6f7b78','#ffffff',["Uncle Ernie's"]);m.palm(X(30),1,-6,6,rng(3));m.palm(X(27),1,-36,5.4,rng(4))}},
 {at:7,side:1,name:'Oaks by the Bay Park',f(m,g,X){/* the Old Sentry live oak, the Lion Fountain and the boardwalk over the water */
   m.box(X(32),.3,-20,22,1.4,40,'#7fa552');m.box(X(19.6),.05,-29,4,.8,18,'#f6e8c6');oak(m,X(28.5),-22,9.5,9,rng(6));
   m.box(X(17.2),1,-9,7,.18,1.8,'#a5804f');m.box(X(14.6),1,-13,1.8,.18,9.6,'#a5804f');for(let i=0;i<5;i++)for(const q of[-1,1]){m.cyl(X(14.6)+q*.85,1,-8.8-i*2.1,.07,.09,2.6,'#6b5138',5)}for(const q of[-1,1])m.box(X(14.6)+q*.85,2.1,-13,.08,.1,9.6,'#7d5e38');
   m.cyl(X(23),1.3,-12.5,1.6,1.8,.7,'#d9d2c2',12);m.cyl(X(23),1.68,-12.5,1.4,1.4,.1,'#5fc0d0',12);m.cyl(X(23),2.4,-12.5,.35,.5,1.6,'#e8e1d0',8);m.ball(X(23),3.6,-12.4,.55,'#c9a15a',{d:1});m.ball(X(23),3.6,-12,.36,'#e0bb72',{d:1});m.box(X(23),3.5,-11.6,.24,.2,.3,'#8a6230');
   for(let i=0;i<4;i++){const a=i/4*TAU+.5;m.palm(X(34)+Math.cos(a)*.5,1,-34+Math.sin(a)*.5,4.4+i*.5,rng(9+i))}for(let i=0;i<3;i++){const z0=-28-i*3.2;for(const q of[-1,1])m.cyl(X(22.5)+q*1.1,2,z0+1,.05,.05,2.4,'#ddd',4);m.cone(X(22.5),3.7,z0,2.1,1,['#e0523a','#2c8fb0','#f0b83a'][i],4,{ry:Math.PI/4});m.box(X(22.5),1.6,z0,1.8,.7,.8,'#fff8ea')}
   board(g,X(20),2.7,-4.6,6.4,1.8,-.5,'#5b3a22','#ffe9b8',['Oaks by the Bay']);m.cyl(X(20),1.3,-4.7,.12,.12,1.8,'#5b3a22',5)}},
 {at:11,side:0,name:'Under the Hathaway Bridge',f(m){/* twin spans; the channel runs between two piers */
   for(const z0 of[-13,-27]){m.box(0,13.6,z0,240,1.5,8,'#cfd3d0');m.box(0,14.7,z0+3.9,240,.9,.35,'#e6e8e4');m.box(0,14.7,z0-3.9,240,.9,.35,'#e6e8e4');m.box(0,12.6,z0,240,.6,5,'#a9afae');for(let i=-5;i<5;i++){const a=(i+.5)*24;for(const q of[-1.8,1.8])m.cyl(a,6,z0+q,.85,.95,14,'#c6cac6',8);m.box(a,12.2,z0,3,1,6.6,'#b9bebb');m.box(a,.2,z0,4.6,1.1,7,'#9aa09e')}
    for(let i=0;i<11;i++){const a=-66+i*13+(z0%5);m.box(a,15.3,z0,2.9,.9,1.5,COLS[i%5]);m.box(a,15.95,z0,1.6,.6,1.35,'#27465c')}for(let i=-6;i<=6;i++){m.cyl(i*18,17,z0+3.7,.07,.09,5,'#8d9494',4);m.box(i*18,19.4,z0+3,.16,.12,1.5,'#8d9494')}}}},
 {at:14,side:-1,name:'Grand Lagoon',f(m,g,X){/* the state park fishing pier and pine flatwoods */
   m.box(X(38),-.05,-20,28,.9,40,'#f4e6c4');for(let k=0;k<9;k++){const R=rng(k+40),xx=31+R()*10,zz=-3-k*4.2,h=7+R()*5;m.cyl(X(xx),h*.45,zz,.2,.32,h*.9,'#7a553a',5);m.cone(X(xx),h*.95,zz,2.1,h*.42,'#2f6d45',6);m.cone(X(xx),h*1.15,zz,1.4,h*.3,'#3b7f50',6)}
   m.box(X(21),1.5,-20,17,.2,2.2,'#a5804f');m.box(X(14.2),1.5,-20,2.4,.2,10,'#a5804f');for(let i=0;i<7;i++)for(const q of[-1,1])m.cyl(X(14+i*2.4),.4,-20+q,.12,.14,2.8,'#6b5138',5);for(let i=0;i<5;i++)m.cyl(X(13.1),1.6,-15.4-i*2.3,.1,.12,3.4,'#6b5138',5);m.box(X(13.1),2.5,-20,.1,.12,10,'#7d5e38');
   for(let i=0;i<3;i++){person(m,X(14),1.6,-16.6-i*3.3,{vest:COLS[1+i],skin:['#e0a070','#8a5a3c','#f0b490'][i],hat:i%2?0:'#f4e3b8'});m.cyl(X(12.2),3,-16.6-i*3.3,.02,.035,3.2,'#333',4,{rz:(X(1)<X(2)?1:-1)*.9})}
   board(g,X(20),3.4,-14.6,6.6,1.9,.45,'#5b3a22','#ffe9b8',['St. Andrews','State Park']);m.cyl(X(20),1.6,-14.8,.12,.12,2.4,'#5b3a22',5)}},
 {at:16,side:0,name:'The jetties',f(m,g,X){/* granite rocks both sides of the pass */
   const R=rng(77);for(const s of[-1,1]){for(let i=0;i<64;i++){const h=R();m.ball(s*(11.6+R()*4.6),-.1+h*.9,-R()*40,.7+R()*.75,['#8d8f90','#a5a6a2','#74787a','#b9b7ae'][i%4],{d:0,sy:.75,ry:R()*6})}m.box(s*24,-.05,-20,16,.7,40,'#fbf3df');for(let k=0;k<14;k++)m.cone(s*(20+R()*9),1.1,-R()*40,.12,1.5,k%2?'#a8b45a':'#cdb967',4,{rz:(R()-.5)*.5})}
   /* the old gun mount on its round concrete pad, and a lookout */m.cyl(-23,.7,-26,3.4,3.6,.9,'#c9c5ba',14);m.cyl(-23,1.6,-26,1,1.2,1,'#7d8a7c',9);m.cyl(-22,2.5,-26,.18,.24,5.4,'#6f7c6e',7,{rz:-1.35});
   m.cyl(14.2,2.6,-34,.1,.12,4,'#5d4a36',5);m.box(14.2,4.6,-34,1.1,1.1,.12,'#18a852');}},
 {at:20,side:-1,name:'Panama City Beach across the water',f(m,g,X){/* condo towers and the big wheel at Pier Park */
   const R=rng(12);for(let i=0;i<11;i++){const h=12+R()*17,w=6+R()*4,zz=22-i*9.5,xx=58+R()*10,c=['#f7efe0','#f3d3b5','#cfe4e4','#f6e3a8','#e9c4b8'][i%5];m.box(X(xx),h/2,zz,7,h,w,c);for(let f=1;f<h/2.6;f++)m.box(X(xx-3.55),f*2.5,zz,.12,1,w*.86,'#5b8ea6');m.box(X(xx),h+.4,zz,5,.8,w*.6,'#fff')}m.box(X(60),.1,-20,20,.6,110,'#fff4dc');
   const a=X(46),zz=-46;m.add(new THREE.TorusGeometry(8.6,.22,5,30),'#fff',Mod.m(a,10.4,zz,{ry:.5}));for(let i=0;i<9;i++)m.cyl(a,10.4,zz,.06,.06,17.2,'#dfe8ec',4,{ry:.5,rz:i/9*Math.PI});for(let i=0;i<18;i++){const q=i/18*TAU;m.ball(a+Math.cos(q)*8.6*Math.cos(.5),10.4+Math.sin(q)*8.6,zz-Math.cos(q)*8.6*Math.sin(.5),.7,COLS[1+i%4],{d:1})}for(const q of[-1,1])m.cyl(a+q*2.6,5,zz,.25,.3,11.4,'#cfd8dc',5,{rz:q*.48});m.box(X(47),0,-46,9,.7,9,'#fff4dc')}}];
const sightAt=i=>SIGHTS.findIndex(q=>q.at===i%LAP);
function shore(zn,vr,si){const m=new Mod(),R=rng(zn*31+vr*7+5);const g=new THREE.Group(),SI=SIGHTS[si];if(SI){const sd=SI.side||1;SI.f(m,g,a=>sd*(a-2.6))}
 [-1,1].forEach(s=>{const X=a=>s*(a-2.6);if(SI&&(SI.side===0||(SI.side===s&&SI.at!==20)))return;
  if(zn===0){m.box(X(14.6),.42,-CL/2,2.1,.16,CL,'#a5804f');for(let k=0;k<20;k++)m.box(X(14.6),.51,-1-k*2,2.1,.03,.12,'#7d5e38');for(let k=0;k<5;k++){m.cyl(X(13.6),.6,-4-k*8,.16,.18,2.4,'#6b5138',6);m.cyl(X(13.6),1.7,-4-k*8,.19,.19,.2,'#f2ead8',6)}
   m.box(X(32),.3,-CL/2,20,1.4,CL,'#cdbf9d');m.box(X(23),.9,-CL/2,2.4,.24,CL,'#d8cfba');
   for(let k=0;k<4;k++){const zz=-5-k*10,t=R();m.box(X(17.6),.38,zz+4.6,5,.12,.8,'#a5804f');if(t<.45){hull(m,X(18.2),zz,5.4,1.7,.9,COLS[(R()*5)|0],s*Math.PI/2);m.cyl(X(18.2),3.6,zz,.05,.07,6,'#e8e2d4',6);m.box(X(18.9),1.55,zz,2.6,.2,.22,'#2f6f9f')}else if(t<.75){const B=hull(m,X(18.2),zz,5.6,2,.95,'#fff',s*Math.PI/2);m.box(X(18.4),1.7,zz,1.7,1.4,1.4,'#fff');m.box(X(18.4),1.95,zz,1.74,.5,1.44,'#27465c');m.box(X(18.4),2.5,zz,2.2,.12,1.8,COLS[1+(R()*4)|0]);m.cyl(X(18.4),3.3,zz,.03,.03,1.6,'#ddd',5)}else{hull(m,X(18.2),zz,6.4,2.2,1.1,'#e9efe9',s*Math.PI/2);m.box(X(17),2,zz,1.6,1.8,1.6,'#dfe9ea');m.box(X(17),2.2,zz,1.64,.5,1.64,'#27465c');[-1,1].forEach(q=>m.cyl(X(18.6),3.4,zz+q*1.2,.04,.05,4,'#8a6a42',5,{rx:q*.55}))}}
   for(let k=0;k<3;k++){const zz=-7-k*13,h=3+R()*3.2,w=8+R()*2.5,c=['#f3c9a5','#a9d6cf','#f6e3a8','#f2a69a','#d9e4e8'][(R()*5)|0];if(vr===2&&s===1&&k===1)continue;m.box(X(29.5),1+h/2,zz,8,h,w,c);m.box(X(29.5),1+h+.15,zz,8.6,.3,w+.6,'#fff8ea');m.box(X(29.5),1+h+.7,zz,6,.9,w-1.4,'#b7624a',{});for(let u=0;u<3;u++)for(let f=0;f<Math.floor(h/2.4);f++){m.box(X(25.45),2.3+f*2.3,zz-w/3+u*w/3,.1,1.2,1.1,'#fff8ea');m.box(X(25.4),2.3+f*2.3,zz-w/3+u*w/3,.1,.95,.85,'#3c6d85')}m.box(X(24.7),3.6,zz,1.8,.12,w-1,COLS[1+(R()*4)|0],{rz:s*.3})}
   for(let k=0;k<3;k++)m.palm(X(23),1,-3-k*13-R()*4,4+R()*1.8,R)}
  else if(zn===1){for(let k=0;k<4;k++){const zz=-4-k*10+R()*3,xx=14.5+R()*3;m.ball(X(xx),-.25,zz,1,'#8b8a52',{d:1,sx:2.6,sy:.55,sz:3.2});for(let j=0;j<12;j++){const a=R()*TAU,d=R()*1.8;m.cone(X(xx)+Math.cos(a)*d,.8+R()*.3,zz+Math.sin(a)*d*1.2,.17,1.4+R()*.8,['#7ba23f','#9dbb4d','#5f8c3c','#c2b85e'][(R()*4)|0],4,{rz:(R()-.5)*.3})}if(R()<.45){m.cyl(X(xx),.9,zz,.025,.025,1.5,'#3a3a3a',4);m.ball(X(xx),1.8,zz,.26,'#f7f7f2',{sz:1.5});m.cyl(X(xx),2.2,zz-.35,.04,.05,.75,'#f7f7f2',5);m.cone(X(xx),2.55,zz-.6,.05,.4,'#f0a030',5,{rx:-1.7})}}
   m.ball(X(58),-1,-CL/2,1,'#4d7f52',{d:2,sx:16,sy:3.2,sz:24});for(let k=0;k<7;k++){const xx=46+R()*8,zz=-R()*CL,h=6+R()*4;m.cyl(X(xx),h*.4,zz,.2,.3,h*.8,'#6b4a34',5);m.cone(X(xx),h*.85,zz,2,h*.6,'#2f6d45',6);m.cone(X(xx),h*1.12,zz,1.4,h*.4,'#3b7f50',6)}
   if(vr!==1||s===1){const zz=-22,xx=42;m.box(X(xx),4.6,zz,7,3.2,7,['#f6e3a8','#f2a69a','#a9d6cf'][vr]);m.cone(X(xx),7.4,zz,6.4,2.6,'#7a8b94',4,{ry:Math.PI/4});m.box(X(xx-4.2),3.05,zz,2.4,.2,7.4,'#fff');m.box(X(xx-3.55),4.7,zz,.12,1.4,2.2,'#3c6d85');for(const a of[-3,0,3])for(const b of[-3,3])m.cyl(X(xx+a),1.4,zz+b,.16,.16,3.2,'#c8b89a',5);m.box(X(33),.5,zz,16,.14,1.1,'#a5804f')}}
  else{m.box(X(29),-.05,-CL/2,30,.5,CL,'#fbf3df');m.ball(X(17),-.4,-CL*.3,1,'#fff8e8',{d:2,sx:4,sy:.9,sz:11});m.ball(X(17.4),-.4,-CL*.78,1,'#fff8e8',{d:2,sx:3.6,sy:.85,sz:9});for(let k=0;k<4;k++)m.ball(X(29+R()*9),0,-5-k*10,1,'#fff4dc',{d:2,sx:5+R()*2,sy:2+R()*1.4,sz:6});
   for(let k=0;k<26;k++){const xx=24+R()*11,zz=-R()*CL;m.cone(X(xx),1.5+R()*.8,zz,.12,1.5,k%2?'#a8b45a':'#cdb967',4,{rz:(R()-.5)*.5})}
   for(let k=0;k<3;k++){const zz=-6-k*13+R()*4,xx=19.5+R()*2,c=COLS[1+(R()*4)|0];m.cyl(X(xx),1.4,zz,.05,.05,2.6,'#fff',5,{rz:.12});m.cone(X(xx)-.15,2.8,zz,1.5,.8,c,8,{rz:.12});m.cone(X(xx)-.2,3.12,zz,.75,.42,'#fff',8,{rz:.12});m.box(X(xx+1.3),.32,zz+.3,.9,.08,2,COLS[(R()*5)|0]);if(R()<.7){m.ball(X(xx+1.3),.55,zz-.3,.2,'#e0a070',{});m.box(X(xx+1.3),.45,zz+.35,.42,.2,1.1,'#e0a070')}}
   if(s===(vr%2?1:-1)){hull(m,X(15.7),-20,5,2,.8,'#fff',.2*s);m.box(X(15.7),2.3,-19.6,2.3,.12,2.6,'#2c8fb0');m.cyl(X(15),1.6,-20.6,.04,.04,1.5,'#ddd');m.cyl(X(16.4),1.6,-18.6,.04,.04,1.5,'#ddd')}
   for(let k=0;k<4;k++)m.palm(X(33+R()*5),1,-4-k*10,4.5+R()*2,R)}});
 g.add(m.mesh());
 if(zn===0&&vr===2){const b=new Mod();b.box(25.9,3.6,-20,9,5.4,11,'#ffd257');b.box(25.9,6.5,-20,9.8,.4,11.8,'#fff8ea');b.box(21.3,2.4,-17.6,.12,3,2,'#2b5668');b.box(21.3,2.7,-22,.12,2,4,'#7fc4cf');b.box(20.4,4,-20,2.2,.14,10.6,'#e8472b',{rz:.25});['#ff8a1e','#28b5a8','#ffe14a','#e8382b'].forEach((c,i)=>b.ball(19.6,1.35+i*.42,-25.8,1,c,{d:2,sx:.36,sy:.2,sz:2}));g.add(b.mesh());
  const s=sign3(9.6,2.2,(x,w,h)=>{x.fillStyle='#0f6f7c';x.fillRect(0,0,w,h);x.strokeStyle='#fff';x.lineWidth=8;x.strokeRect(9,9,w-18,h-18);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';let z0=74;do x.font=`${z0--}px Disp`;while(x.measureText(NAME()).width>w-50);x.fillText(NAME(),w/2,h/2+3)});s.position.set(21,7.6,-20);s.rotation.y=-Math.PI/2+.35;g.add(s)}
 sc.add(g);return g}
function chunkAt(i){const zn=((i*CL/ZLEN)|0)%3,vr=i===0?2:i%2,si=sightAt(i),key=si>=0?9+si:zn*3+vr;CH[key]=CH[key]||[];let c=CH[key].find(q=>!q.on);if(!c){const o=CH[key][0];let g;if(o){g=o.g.clone();sc.add(g)}else g=shore(zn,vr,si);c={g};CH[key].push(c)}c.on=1;c.i=i;c.g.visible=true;c.g.position.z=-i*CL+(i===0?6:0);return c}
let live=[];

/* ---------- things on the water ---------- */
let OB=[];const POOL={};
const DIM={pile:[.35,.35],crab:[.4,.4],oyster:[1.5,1],float:[.85,.85],pontoon:[1.45,2.6],jet:[.6,1.3],sail:[.95,2.6],shell:[.95,.9],ramp:[1.25,1.6]};
function put(k,x0,z0,o){const q=(Math.random()*6)|0,vq=k==='shell'?(o&&o.big?1:0):q%({pile:2,oyster:2,float:3,pontoon:4,jet:3,sail:4}[k]||1),key=k+vq,p=POOL[key]=POOL[key]||[];let m=p.pop();if(!m){m=model(key,b=>MAKE[k](b,vq),k==='shell');sc.add(m)}m.visible=true;const e=Object.assign({k,x:x0,z:z0,m,key,vx:0,vz:0,ry:0,ph:rand(0,6)},o);OB.push(e);return e}
const drop=e=>{e.m.visible=false;POOL[e.key].push(e.m);e.dead=1};
const gates=[];
const lv=()=>Math.min(1,z/2200);
function row(d){const zn=((d/ZLEN)|0)%3,w=HALF-1.2,L=lv(),R=Math.random();const sh=(x0,n,sw)=>{for(let i=0;i<n;i++)put('shell',clamp(x0+Math.sin(i*.6)*(sw||0),-w,w),-(d+i*2.6),{big:i===n-1&&Math.random()<.35})};
 /* a ramp, something nasty to fly over, and an arc of shells in the air */
 if(d>150&&Math.random()<.15){const q=rand(-w+2,w-2);put('ramp',q,-d);for(let i=0;i<6;i++)put('shell',q,-(d+4+i*1.9),{big:i===3,h:3.1-Math.pow((i-2.6)/2.6,2)*1.7});for(let i=-1;i<=1;i++)put(zn===0?'pile':zn===1?'crab':'float',clamp(q+i*1.7,-w,w),-(d+8.5));return 24}
 if(R<.2){sh(rand(-w,w),5,rand(0,3));return 13}
 if(zn===0){if(R<.5){const gap=rand(-w+1.5,w-1.5);for(let q=-w;q<=w;q+=2.8)if(Math.abs(q-gap)>2.5-L*.4)put('pile',q,-d+rand(-.6,.6));sh(gap,3);return 17}if(R<.75){put('sail',rand(-w,w),-d,{vz:rand(1,2.4),ry:Math.PI});return 13}put('crab',rand(-w,w),-d);put('crab',rand(-w,w),-d-3);if(Math.random()<.5)put('pile',rand(-w,w),-d-7);return 12}
 if(zn===1){if(R<.42){const s=pick([-1,1]);put('jet',s*(11+rand(0,5)),-d-6,{vx:-s*rand(4.5,6+L*4),ry:s*Math.PI/2,jet:1});return 15}if(R<.65){const q=rand(-w+1,w-1);put('oyster',q,-d);if(L>.2)put('oyster',q>0?q-7:q+7,-d-5);return 14}if(R<.85){for(let i=0;i<4;i++)put('crab',-w+i*(w*2/3)+rand(-1.4,1.4),-d-i*3);return 17}put('sail',rand(-w,w),-d,{vz:rand(1.5,3),ry:Math.PI});return 13}
 if(R<.5){const n=2+(L*3|0);for(let i=0;i<n;i++)put('float',rand(-w,w),-d-i*3.2,{vx:rand(-.6,.6)});return 13+n*2}if(R<.75){const s=pick([-1,1]);put('pontoon',s*rand(2,w),-d,{vx:-s*rand(.6,1.8+L*2),ry:s*Math.PI/2,side:1});return 17}put('pontoon',rand(-w,w),-d,{vz:rand(1.5,3.5),ry:Math.PI});sh(rand(-w,w),4);return 16}
function gate(d){const w=Math.max(2.7,4.2-gateN*.05),q=rand(-HALF+w+.6,HALF-w-.6),g={z:-d,x:q,w,ms:[]};[-1,1].forEach((s,i)=>{const m=new THREE.Mesh(MG[i],LMAT);m.position.set(q+s*w,0,-d);sc.add(m);g.ms.push(m)});gates.push(g);OB.forEach(e=>{if(Math.abs(e.z+d)<7&&e.k!=='shell')drop(e)})}

/* dolphin: swim in its wake for a free tow */
const dol=new THREE.Group();{const m=new Mod();m.ball(0,0,0,1,'#6f8fa6',{d:2,sx:.34,sy:.36,sz:1.25});m.ball(0,-.1,-.1,1,'#d8e6ea',{d:2,sx:.3,sy:.3,sz:1.05});m.cyl(0,-.04,-1.35,.07,.13,.5,'#6f8fa6',6,{rx:Math.PI/2});m.cone(0,.46,.12,.26,.5,'#5a7a92',4,{rx:.5,sx:.3});m.box(0,0,1.3,.95,.06,.34,'#5a7a92');[-1,1].forEach(s=>m.box(s*.42,-.16,-.25,.5,.05,.24,'#5a7a92',{rz:-s*.5,ry:s*.4}));dol.add(m.mesh())}dol.visible=false;sc.add(dol);let dT=0,dNext=150,dPh=0;
const fin=new THREE.Group();{const m=new Mod();m.cone(0,.42,0,.5,1.05,'#5b6a75',4,{sx:.22,rx:.35});m.ball(0,-.25,-.1,1,'#4c5a64',{d:2,sx:.45,sy:.3,sz:1.7});m.cone(0,.2,1.7,.3,.8,'#5b6a75',4,{sx:.2,rx:.6});fin.add(m.mesh())}fin.scale.setScalar(1.35);fin.visible=false;sc.add(fin);
/* foam dots, instanced */
const FN=130,foam=new THREE.InstancedMesh(new THREE.CircleGeometry(1,7),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.62,depthWrite:false}),FN);foam.frustumCulled=false;sc.add(foam);const FO=[...Array(FN)].map(()=>({l:0}));let fi=0;const M4=new THREE.Matrix4(),QF=new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI/2,0,0)),V3=new THREE.Vector3(),VS=new THREE.Vector3();
const spray=(a,b,s,l)=>{const f=FO[fi=(fi+1)%FN];f.x=a;f.z=b;f.s=s;f.l=f.L=l||1};
/* spray droplets */
const DN=70,drops=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshBasicMaterial({color:0xeafcff}),DN);drops.frustumCulled=false;sc.add(drops);const DR=[...Array(DN)].map(()=>({l:0}));let di=0;
const splash=(a,b,n,p)=>{for(let i=0;i<n;i++){const d=DR[di=(di+1)%DN],an=rand(0,TAU);d.x=a;d.y=.1;d.z=b;d.vx=Math.cos(an)*p*rand(.2,.6);d.vz=Math.sin(an)*p*rand(.2,.6)-v*.4;d.vy=p*rand(.6,1.2);d.l=1;d.s=rand(.04,.1)*(p>4?1.5:1)}};

/* ---------- play ---------- */
const SONG={bpm:112,swing:.12,bass:'x..5..x.o..5..x.',k:'x.......x.x.....',s:'....x.......x..x',h:'x.xxx.xxx.xxx.xx',chop:'..x...x...x...x.',len:1,pad:'triangle',lv:'sine',ll:2.6,pan:1,bars:[
 {ch:[48,52,55],lead:[76,0,0,79,0,0,76,0,72,0,74,0,76,0,0,0]},{ch:[53,57,60],lead:[77,0,0,81,0,0,77,0,72,0,0,0,69,0,72,0]},{ch:[55,59,62],lead:[74,0,0,79,0,0,83,0,81,0,79,0,74,0,0,0]},{ch:[48,52,55],lead:[76,0,72,0,67,0,72,0,76,0,0,0,0,0,0,0]},
 {ch:[45,48,52],lead:[72,0,0,76,0,0,81,0,79,0,76,0,72,0,0,0]},{ch:[53,57,60],lead:[69,0,72,0,77,0,0,81,0,0,79,0,77,0,0,0]},{ch:[55,59,62],lead:[79,0,0,74,0,0,71,0,74,0,79,0,83,0,0,0]},{ch:[48,52,55],lead:[84,0,0,79,0,0,76,0,72,0,0,0,0,0,0,0]}]};
function reset(){OB.forEach(drop);OB=[];gates.splice(0).forEach(g=>g.ms.forEach(m=>sc.remove(m)));live.forEach(c=>{c.on=0;c.g.visible=false});live=[];x=yaw=yv=v=bonus=score=held=beat=streak=gateN=draft=inv=lastSide=spin=0;z=0;charge=1;zone=-1;time=32;nextRow=26;nextGate=75;dT=0;dNext=170;air=vy=trick=trickN=0;shark=null;sharkAt=480;seen=-1;fin.visible=false;dol.visible=false;P.length=FL.length=0;mood(1)}
function start(){Snd.on();Goals.begin();reset();on=true;hide();Mus.play(SONG);stat('best',best(0).toLocaleString());$('time').classList.remove('low');word(S.G.W/2,S.G.H*.35,'Paddle!','#ffc23a',46)}
function stroke(s){if(!on)return;if(air>0){if(trick<=0&&vy>-4.5){trick=1;spd=s;trickN++;const pts=60*trickN;bonus+=pts;Goals.add('spins');Goals.top('combo',trickN);word(S.G.W/2,S.G.H*.42,trickN*360+'!  +'+pts,'#ffe14a',34);Snd.tone(500+trickN*140,.22,{type:'sine',to:900+trickN*160,vol:.08})}return}const alt=s!==lastSide,good=charge>.78;const p=(.45+.55*charge)*(alt?1:.72);if(alt&&good){beat=Math.min(12,beat+1);Goals.top('beat',beat);if(beat===6)word(S.G.W/2,S.G.H*.55,'In rhythm!','#ffe14a',28)}else beat=Math.max(0,beat-(good?1:3));
  v+=1.75*p*(1+beat*.025);yv+=s*.95*(.5+.5*charge)*(alt?.8:1);lastSide=s;strokeS=s;strokeT=0;charge=0;const bs=-s;Snd.splash(good?.9:.45);splash(x-bs*-.9,-z-.5,good?6:2,2.6);spray(x+bs*1,-z-.2,.42,1);
  if(good&&alt)Snd.tone([523,587,659,784,880][beat%5],.12,{type:'sine',vol:.035})}
/* s is -1 (left thumb) or 1 (right thumb): the bow swings toward the side you tap */
const c=$('c'),ptr=new Map();const sideOf=e=>e.clientX<c.getBoundingClientRect().left+S.G.W/2?-1:1;
c.addEventListener('pointerdown',e=>{const s=sideOf(e);ptr.set(e.pointerId,s);held=s;heldT=0;stroke(s)});
const up=e=>{ptr.delete(e.pointerId);held=ptr.size?[...ptr.values()].pop():0};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
const KS={ArrowLeft:-1,a:-1,A:-1,ArrowRight:1,d:1,D:1};addEventListener('keydown',e=>{const s=KS[e.key];if(s&&!e.repeat){held=s;heldT=0;stroke(s)}});addEventListener('keyup',e=>{if(KS[e.key]===held)held=0});
$('go').onclick=start;
const scr=(a,y,b)=>S.to2(V3.set(a,y,b));
function chomp(){inv=1.6;v*=.35;time=Math.max(1,time-4);beat=0;shake(16);buzz(90);Snd.thud();splash(x,-z+1,24,5);word(S.G.W/2,S.G.H*.42,'Chomp! -4 sec','#ff8a6a',38);shark=null;sharkAt=z+rand(380,520);Mus.speed(tempo());fin.visible=false}
const tempo=()=>z>ZLEN*6?1.12:z>ZLEN*3?1.06:1;
function hit(e){inv=1.6;v*=.25;beat=0;streak=0;spin=pick([-1,1]);shake(12);buzz(60);Snd.thud();Snd.splash(1.4);splash(x,-z-1,16,4.5);const p=scr(x,1.5,-z);word(p.x,p.y-40,{pile:'Bonk!',crab:'Crab trap!',oyster:'Oyster bar!',float:'Sorry, sir!',pontoon:'Party foul!',jet:'Jet ski!',sail:'Ahoy!'}[e.k],'#ff8a6a',32);x=clamp(x+(x>e.x?1:-1)*.9,-HALF,HALF);if(e.k==='crab'||e.k==='float')e.vx=(e.x>x?1:-1)*4}
let seen=-1;const W2=t=>Math.min(28,Math.max(15,S.G.W*1.55/t.length));
const ZN=['The marina','St. Andrews Bay','Shell Island'];
function step(dt){charge=Math.min(1,charge+dt/.4);strokeT=Math.min(1,strokeT+dt/.36);inv-=dt;spin*=Math.exp(-3*dt);
  if(on){time-=dt;if(held){heldT+=dt;/* holding a side keeps paddling there, slower than tapping */if(heldT>.55&&charge>=1){const s=held;stroke(s);v-=.35}if(heldT>.22){yv+=held*dt*2.6;v-=v*dt*.12}}
    if(air>0){air+=vy*dt;vy-=11*dt;if(trick>0)trick-=dt*2.1;if(air<=0){air=0;vy=0;trick=0;splash(x,-z,26,4.6);for(let i=0;i<10;i++)spray(x+rand(-1,1),-z+rand(-1.6,1.6),rand(.4,.8),1.3);Snd.splash(1.8);shake(7);buzz(30);if(trickN>1)Snd.chime();trickN=0;v=Math.min(14.5,v+2)}}
    yv*=Math.exp(-4.5*dt);yaw+=yv*dt*1.9;yaw*=Math.exp(-1.15*dt);yaw=clamp(yaw,-.95,.95);if(!air)v=Math.max(0,v-v*dt*(.33+(v>13?.3:0)));if(draft>0)v=Math.max(v,Math.min(13.5,v+7*dt));
    x+=Math.sin(yaw)*Math.max(v,2.4)*dt*1.02;z+=Math.cos(yaw)*v*dt;if(Math.abs(x)>HALF){x=Math.sign(x)*HALF;yaw*=.9;if(Math.sign(yaw)===Math.sign(x)){yaw=-Math.sign(x)*.12;v*=.92}}
    while(nextGate<z+150){gate(nextGate);nextGate+=GATE}while(nextRow<z+140){let near=gates.some(g=>Math.abs(-g.z-nextRow)<9);nextRow+=near?9:row(nextRow)*(1.1-lv()*.35)}
    const zi=(z/ZLEN)|0;if(zi!==zone){zone=zi;Goals.top('zone',zi);if(zi>0||z>2)word(S.G.W/2,S.G.H*.28,ZN[zi%3],'#fff',34);if(zi%3===0&&zi>0){Snd.chime();word(S.G.W/2,S.G.H*.36,zi===3?'Sunset lap':zi===6?'Glow water':'Another lap','#ffc23a',26)}if(!shark)Mus.speed(tempo())}
    /* call out the real places as they come up */
    const ci=((z+26)/CL)|0;if(ci!==seen){seen=ci;const q=SIGHTS[sightAt(ci)];if(q&&!shark)word(S.G.W/2,S.G.H*.2,q.name,'#fff3d0',W2(q.name))}
    /* dolphin */
    if(!dT&&z>dNext&&v>3){dT=9;dPh=rand(0,6);dol.visible=true;word(S.G.W/2,S.G.H*.2,'Follow the dolphin!','#8ff0ff',28);Snd.tone(1200,.18,{type:'sine',to:2100,vol:.07});Snd.tone(1700,.14,{type:'sine',to:2500,vol:.05,at:Snd.ac&&Snd.ac.currentTime+.2})}
    draft=Math.max(0,draft-dt*3);if(dT>0){dT-=dt;const lead=6.5+Math.max(0,1-dT)*22,dx=Math.sin(z*.045+dPh)*(HALF-3),hop=Math.sin(z*.55);dol.position.set(dx,hop*.75-.25,-z-lead);dol.rotation.set(Math.cos(z*.55)*.6,-Math.cos(z*.045+dPh)*.3,0);if(Math.random()<dt*22)spray(dx+rand(-.35,.35),-z-lead+1.3,rand(.2,.45),1.3);if(hop<-.55&&Math.random()<dt*20)splash(dx,-z-lead,4,2.4);
      if(Math.abs(x-Math.sin(z*.045+dPh-.3)*(HALF-3))<1.8){draft=1;bonus+=dt*40;Goals.add('dolphin',dt);if(Math.random()<dt*2.5){const p=scr(x,1.6,-z);word(p.x,p.y-20,'+20','#8ff0ff',20)}}if(dT<=0){dT=0;dol.visible=false;dNext=z+rand(190,290)}}
    /* shark: keep a rhythm going to stay ahead of it */
    if(!shark&&z>sharkAt&&time>9&&!dT){shark={gap:10,t:12};word(S.G.W/2,S.G.H*.3,'Shark! Sprint!','#ff8a6a',42);Mus.speed(1.22);[110,117,110,117,110,117].forEach((f,i)=>Snd.tone(f,.2,{type:'triangle',vol:.22,at:Snd.ac&&Snd.ac.currentTime+i*.24}))}
    if(shark){const s=shark;s.t-=dt;s.gap=Math.min(13,s.gap+(v*Math.cos(yaw)-(7.7+lv()*1.3))*dt);s.x=lerp(s.x==null?x:s.x,x,1-Math.exp(-3*dt));fin.visible=true;if(Math.random()<dt*14)spray(s.x+rand(-.2,.2),-z+2.6+(s.gap-1.6)*.42,rand(.15,.35),.9);if(s.gap<1.6&&!air)chomp();else if(s.t<=0){bonus+=300;Goals.add('sharks');word(S.G.W/2,S.G.H*.3,'Outran it! +300','#8dff9a',38);Snd.chime();shark=null;fin.visible=false;sharkAt=z+rand(420,600);Mus.speed(tempo())}}
    /* markers */
    for(const g of gates){if(!g.done&&-z<g.z){g.done=1;if(Math.abs(x-g.x)<g.w+.25){const add=Math.max(7.5,13-gateN*.4);gateN++;streak++;Goals.add('gates');Goals.top('row',streak);time=Math.min(60,time+add);const pts=50*Math.min(5,streak);bonus+=pts;Snd.chime([659,784,988]);word(S.G.W/2,S.G.H*.3,'+'+add.toFixed(0)+' sec','#8dff9a',38);word(S.G.W/2,S.G.H*.38,'+'+pts,'#fff',22);bump('time')}else{streak=0;word(S.G.W/2,S.G.H*.3,'Missed the markers','#ff8a6a',26);Snd.tone(220,.3,{to:150,vol:.1})}}}
    while(gates[0]&&gates[0].z>-z+14)gates.shift().ms.forEach(m=>sc.remove(m));
    for(const e of OB){if(e.dead)continue;e.x+=e.vx*dt;e.z+=e.vz*dt;if(e.z>-z+12||Math.abs(e.x)>19){drop(e);continue}const D=DIM[e.k],dx=Math.abs(e.x-x),dz=Math.abs(e.z+z);if(e.k==='ramp'){if(!air&&dx<D[0]+.2&&dz<D[1]&&v>1){air=.05;vy=6.3+Math.min(1.4,v*.1);v=Math.max(v,8.5);trickN=0;Snd.noise(.3,{f:500,to:2200,vol:.12});word(S.G.W/2,S.G.H*.3,'Tap to spin!','#fff',24)}continue}if(e.k==='shell'){if(dx<D[0]+.35&&dz<1.6&&Math.abs((e.h||0)-air)<1.7){const pts=e.big?50:10;bonus+=pts;Goals.add('shells');const p=scr(e.x,.8,e.z);word(p.x,p.y,'+'+pts,e.big?'#fff2b0':'#ffd0c0',e.big?26:19);burst(p.x,p.y,['#fff','#ffb39c'],e.big?14:6,120);Snd.tone(e.big?1318:988,.12,{type:'sine',vol:.08});drop(e)}continue}
      const a=e.side||e.jet?D[1]:D[0],b=e.side||e.jet?D[0]:D[1];if(!e.near&&e.z>-z+b&&dx<a+1&&inv<=0&&!air){e.near=1;bonus+=25;Goals.add('near');const p=scr(x,1.5,-z);word(p.x,p.y-30,'Close one! +25','#ffe14a',20);Snd.tone(1100,.08,{type:'sine',vol:.05})}if(inv<=0&&air<1&&dx<a+.32&&dz<b+1.25)hit(e);else if(e.jet&&Math.random()<dt*24)spray(e.x-Math.sign(e.vx)*1.2,e.z,rand(.3,.6),1.1);else if((e.vz>0||e.side)&&Math.random()<dt*7)spray(e.x-Math.sign(e.vx||0)*2,e.z-(e.vz?2.4:0),rand(.2,.4),1)}
    OB=OB.filter(e=>!e.dead);score=Math.floor(z)+Math.floor(bonus);if(stat('score',num(score))&&0)0;stat('dist',Math.floor(z)+' m');const ts=Math.max(0,Math.ceil(time));if(stat('time',ts)&&ts<=8){$('time').classList.add('low');Snd.tone(880,.07,{vol:.06})}else if(ts>8)$('time').classList.remove('low');
    if(time<=0){on=false;gameOver('Tide\'s out',`You paddled ${Math.floor(z).toLocaleString()} meters and cleared ${gateN} marker${gateN===1?'':'s'}.`,score)}
  }else{v*=Math.exp(-1.2*dt);z+=v*dt}
  /* scenery */
  const i0=Math.max(0,((z-14)/CL)|0);for(let i=i0;i<i0+5;i++)if(!live.some(q=>q.i===i))live.push(chunkAt(i));live=live.filter(q=>{if(q.i<i0){q.on=0;q.g.visible=false;return false}return true})}
let camB=0;const DOWN=new THREE.Vector3(0,-1,0);const dummy=new THREE.Object3D();
function draw(dt){const t=T0+=dt;mood(1-Math.exp(-.7*dt));skyM.uniforms.t.value=t;const w=waterM.uniforms;w.t.value=t;
  const bob=Math.sin(t*1.7)*.05;boat.position.set(x,bob+.02+air,-z);if(shark)fin.position.set(shark.x==null?x:shark.x+Math.sin(t*3)*.3,0,-z+2+(shark.gap-1.6)*.42);lean=lerp(lean,-yaw*.28-yv*.05,1-Math.exp(-8*dt));boat.rotation.set(air?vy*.05:Math.sin(t*1.3)*.02-v*.003,-yaw-(trick>0?(1-trick)*TAU*spd:0)+spin*Math.sin(t*22)*.35,lean+Math.sin(t*1.1)*.025,'YXZ');boat.visible=!(inv>0&&(t*12|0)%2);
  /* paddle blade enters on the far side from the turn, sweeps back, then recovers */
  const k=strokeT,bs=strokeS,sw=Math.sin(Math.min(1,k)*Math.PI),idle=k>=1;paddle.rotation.set(0,idle?Math.sin(t*1.2)*.05:bs*(.85-1.7*k)*-1*sw,-bs*sw*.62*-1*-1+(idle?Math.sin(t*1.2)*.04:0),'YXZ');paddle.position.z=-.02+(k<1?.25*(k-.5):0);torso.rotation.y=paddle.rotation.y*.45;torso.rotation.z=-bs*sw*.12;
  arms.forEach((a,i)=>{const s=i?1:-1;V3.set(s*.55,0,0).applyEuler(paddle.rotation).add(paddle.position);VS.copy(V3).sub(a.position);const L=VS.length();a.quaternion.setFromUnitVectors(DOWN,VS.normalize());a.scale.y=L/.6});
  for(const e of OB){e.m.position.set(e.x,e.k==='shell'?.75+(e.h||0)+Math.sin(t*3+e.ph)*.12:e.k==='pile'||e.k==='oyster'||e.k==='ramp'?0:Math.sin(t*1.6+e.ph)*.07,e.z);e.m.rotation.set(e.jet?-.08:0,e.k==='shell'?Math.sin(t*2.2+e.ph)*.9:e.ry+(e.k==='float'?t*.4+e.ph:0),e.k==='pile'||e.k==='shell'||e.k==='ramp'?0:Math.sin(t*1.3+e.ph)*.05)}
  FO.forEach((f,i)=>{if(f.l>0){f.l-=dt;const q=f.l/f.L;V3.set(f.x,.03,f.z);VS.setScalar(Math.max(.001,f.s*(1.6-q)*Math.min(1,q*2.5)))}else VS.setScalar(.0001);foam.setMatrixAt(i,M4.compose(V3,QF,VS))});foam.instanceMatrix.needsUpdate=true;foam.material.color.setHex(cur.n>.5?0x5ffff0:0xffffff);
  DR.forEach((d,i)=>{if(d.l>0){d.l-=dt*1.3;d.vy-=9*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;if(d.y<0)d.l=0;dummy.position.set(d.x,d.y,d.z);dummy.scale.setScalar(d.s)}else dummy.scale.setScalar(.0001);dummy.updateMatrix();drops.setMatrixAt(i,dummy.matrix)});drops.instanceMatrix.needsUpdate=true;
  if(v>3&&!air&&Math.random()<dt*v*.9)spray(x+rand(-.3,.3),-z+2.3,rand(.1,.26),.9);
  w.k.value.set(x,-z,air?0:Math.min(1,v/8),0);const tall=S.G.H>S.G.W;const sb=shark?1:0;camB=lerp(camB,sb,1-Math.exp(-2*dt));cam.position.set(x*.82,(tall?4.5:3.5)+air*.45+camB*2,-z+(tall?6.4:5.8)+camB*3.8);cam.lookAt(x*.88+Math.sin(yaw)*1.2,.4+air*.4,-z-(tall?6:7));cam.fov=lerp(cam.fov,(tall?62:52)+Math.max(0,v-8)*1.3+draft*4,1-Math.exp(-4*dt));cam.updateProjectionMatrix();
  water.position.set(0,0,-z-150);w.cam.value.copy(cam.position);dome.position.set(cam.position.x,0,-z);r.render(sc,cam);
  const {x:g,W,H}=S.G;g.clearRect(0,0,W,H);g.save();doShake(g,dt);
  const bz=UI>1?UI*1.15:1;if(on){for(const s of[-1,1]){const px=W/2+s*(W<600?W*.34:W/2-Math.min(W*.16,118*UI)),py=H-(W<600||H<500?Math.min(70,H*.12):Math.min(150,H*.17)),act=lastSide===s?1-strokeT:0,next=lastSide!==s;g.save();g.translate(px,py);g.scale((1+act*.14)*bz,(1+act*.14)*bz);g.globalAlpha=.9;g.fillStyle='rgba(6,48,60,.5)';g.beginPath();g.arc(0,0,34,0,TAU);g.fill();g.lineWidth=6;g.strokeStyle='rgba(255,255,255,.22)';g.stroke();if(next){g.strokeStyle=charge>.78?'#ffe14a':'#fff';g.beginPath();g.arc(0,0,34,-Math.PI/2,-Math.PI/2+TAU*charge);g.stroke()}g.strokeStyle='#fff';g.lineWidth=6;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(-s*5,-12);g.lineTo(s*8,0);g.lineTo(-s*5,12);g.stroke();g.restore()}
    const nx=gates.find(q=>!q.done);if(nx){const p=scr(nx.x,3.6,nx.z);if(!p.b&&-nx.z-z<75){g.fillStyle='rgba(255,255,255,.95)';const yy=Math.max(40,p.y-14+Math.sin(t*5)*4);g.beginPath();g.moveTo(p.x-10,yy-10);g.lineTo(p.x+10,yy-10);g.lineTo(p.x,yy+4);g.fill()}}}
  if(shark&&on){g.save();g.translate(W/2,0);g.scale(UI,UI);const w=Math.min(250,W*.6),a=-w/2,b=16,f=clamp((shark.gap-1.6)/11,0,1);g.fillStyle='rgba(6,30,44,.7)';rr(g,a-10,b-4,w+20,34,17);g.fill();g.fillStyle='rgba(255,255,255,.2)';rr(g,a+34,b+8,w-38,10,5);g.fill();g.fillStyle=f<.35?'#ff5a3c':f<.65?'#ffc23a':'#6fe06a';rr(g,a+34,b+8,Math.max(10,(w-38)*f),10,5);g.fill();g.fillStyle='#cfe0ea';g.beginPath();g.moveTo(a+4,b+22);g.quadraticCurveTo(a+8,b+4,a+22,b+2);g.quadraticCurveTo(a+18,b+12,a+26,b+22);g.fill();g.restore()}
  fx(g,dt,W);g.restore()}
Goals.setup({gearName:'Boat',use:useBoat,gear:BOATS.map((B,i)=>({name:B.name,draw:x=>boatIcon(x,B,i)})),say:(a,b)=>{word(S.G.W/2,S.G.H*.18,a,'#8dff9a',22);if(b)word(S.G.W/2,S.G.H*.25,b,'#ffc23a',24)},goals:[
 {id:'g1',text:'Clear 3 channel markers in one trip',key:'gates',n:3,run:1},{id:'s1',text:'Collect 40 shells',key:'shells',n:40},{id:'b1',text:'Paddle in rhythm 6 strokes in a row',key:'beat',n:6,run:1},
 {id:'z1',text:'Reach St. Andrews Bay',key:'zone',n:1,run:1},{id:'j1',text:'Do 3 spins off ramps',key:'spins',n:3},{id:'n1',text:'Have 10 close calls',key:'near',n:10},
 {id:'d1',text:'Follow the dolphin for 8 seconds',key:'dolphin',n:8},{id:'z2',text:'Reach Shell Island',key:'zone',n:2,run:1},{id:'h1',text:'Outrun a shark',key:'sharks',n:1},
 {id:'g2',text:'Clear 8 markers in a row',key:'row',n:8,run:1},{id:'c1',text:'Spin 3 times in one jump',key:'combo',n:3,run:1},{id:'z3',text:'Paddle into the sunset lap',key:'zone',n:3,run:1},
 {id:'s2',text:'Collect 400 shells',key:'shells',n:400},{id:'c2',text:'Spin 4 times in one jump',key:'combo',n:4,run:1},{id:'g3',text:'Clear 20 markers in one trip',key:'gates',n:20,run:1},{id:'h2',text:'Outrun 10 sharks',key:'sharks',n:10},{id:'d2',text:'Follow dolphins for 60 seconds',key:'dolphin',n:60},{id:'z4',text:'See the glow water',key:'zone',n:6,run:1}]});
reset();stat('best',best(0).toLocaleString());
Object.assign(window.T=window.T||{},{g:()=>({on,x,z,v,score,time,gateN,yaw,OB:OB.length,air,shark:shark&&shark.gap}),warp(d){z=d;nextRow=d+20;nextGate=d+45;OB.forEach(drop);OB=[];time=50;mood(1)},time(n){time=n},sharkNow(){sharkAt=0;dT=0},ramp(){put('ramp',x,-z-9);for(let i=0;i<6;i++)put('shell',x,-(z+13+i*1.9),{big:i===3,h:3.1-Math.pow((i-2.6)/2.6,2)*1.7})},
 /* a simple player: aims for the next markers and steers around what is ahead */
 bot(){const gt=gates.find(q=>!q.done);let tx=gt?gt.x:0;for(const e of OB){const d=-e.z-z;if(e.k!=='shell'&&e.k!=='ramp'&&d>0&&d<13&&Math.abs(e.x+e.vx*d/9-x)<2.4)tx=x+(x>e.x+e.vx*d/9?1:-1)*4}if(charge>.95){const want=clamp((tx-x)*.12,-.6,.6)-yaw;stroke(Math.abs(want)>.17?Math.sign(want):-lastSide||1)}}});
document.fonts.load('30px Disp').then(()=>{CH.forEach(l=>l&&l.forEach(c=>sc.remove(c.g)));CH.length=0;live=[];warmUp()});
/* build the scenery and boats a piece at a time while the start screen is up */
function warmUp(){const Q=[];for(let zn=0;zn<3;zn++)for(const vr of zn?[0,1]:[2,0,1])for(let n=0;n<2;n++)Q.push(()=>{const k=zn*3+vr,L=CH[k]=CH[k]||[];if(L.length<=n){const g=L.length?L[0].g.clone():shore(zn,vr);sc.add(g);g.visible=false;L.push({g,on:0})}});
 SIGHTS.forEach((q,i)=>Q.push(()=>{const k=9+i,L=CH[k]=CH[k]||[];if(!L.length){const g=shore((q.at/8)|0,q.at%2,i);sc.add(g);g.visible=false;L.push({g,on:0})}}));
 for(const [k,n] of Object.entries({pile:2,oyster:2,float:3,pontoon:4,jet:3,sail:4,crab:1,ramp:1,shell:2}))for(let q=0;q<n;q++)Q.push(()=>{const key=k+q,L=POOL[key]=POOL[key]||[];while(L.length<(k==='shell'?8:k==='pile'||k==='crab'?4:1)){const m=model(key,b=>MAKE[k](b,q),k==='shell');m.visible=false;sc.add(m);L.push(m)}});
 Q.push(()=>{const ms=MG.map(g=>{const m=new THREE.Mesh(g,LMAT);sc.add(m);return m});S.warm();ms.forEach(m=>sc.remove(m))});
 (function go(){if(on||!Q.length)return;Q.shift()();setTimeout(go,16)})()}
T.step=step;T.tap=s=>{stroke(s)};T.near=l=>{/* dodge what is straight ahead, otherwise head for the markers */const o=OB.find(e=>e.k!=='shell'&&e.k!=='ramp'&&-e.z-z>0&&-e.z-z<l&&Math.abs(e.x-x)<2);if(o)return x+(x>o.x?3:-3);const g=gates.find(q=>!q.done);return g?g.x:null};T.clean=()=>{P.length=FL.length=0};T.dbg={cam};run(dt=>{step(dt);draw(dt)},()=>S.fit());
}
