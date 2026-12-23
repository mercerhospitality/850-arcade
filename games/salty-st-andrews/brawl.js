/* 850 Arcade brawler: a side-scrolling street fight. A game supplies ROSTER, FOES, STAGES and GAME (words, items, music). */
{
const TOP=GAME.top||0,ART_H=300,FLOOR=202,DEEP=86;/* scene canvases are ART_H tall and sit on the bottom of the screen; people walk from FLOOR to FLOOR+DEEP */
let state='menu',pick=clamp(store(GAME.id+'.pick')|0,0,3),P=null,E=[],SHOTS=[],ITEMS=[],PROPS=[],FXS=[],BUB=[],cam=0,camLock=null,wave=0,stage=0,S=null,score=0,lives=3,stop=0,shk=0,T=0,goT=0,bossE=null,lastHit=null,combo=0,comboT=0,stats=null,banner=null,flash=0,dim=0,clearT=0,layers=null,credits=0;
const Y0=()=>SCR.VH-ART_H,sy=y=>Y0()+FLOOR+y;/* depth to screen */
const alive=e=>e.hp>0;

/* ---- people ---- */
const ATK={
 jab:{seq:[['jab',.12],['idle0',.08]],on:[0,.09],reach:30,dmg:6,kx:50},
 cross:{seq:[['cross',.14],['idle0',.09]],on:[0,.1],reach:33,dmg:7,kx:60},
 upper:{seq:[['upper0',.08],['upper',.2],['idle0',.1]],on:[.08,.2],reach:30,dmg:13,kx:150,up:190,kd:1},
 kick:{seq:[['kick0',.09],['kick',.17],['idle0',.09]],on:[.09,.22],reach:44,dmg:9,kx:130},
 round:{seq:[['kick0',.08],['kick',.22],['idle0',.12]],on:[.08,.24],reach:46,dmg:14,kx:230,up:130,kd:1},
 jkick:{seq:[['jkick',9]],on:[0,9],reach:36,dmg:12,kx:170,up:110,kd:1,air:1},
 swing:{seq:[['over',.08],['swing',.18],['idle0',.1]],on:[.08,.2],reach:54,dmg:15,kx:170,up:80,kd:1}};
function person(c,x,y,team){return{c,x,y,z:0,vx:0,vz:0,dir:team?-1:1,hp:c.hp||100,max:c.hp||100,st:'idle',t:0,team,atk:null,hits:null,inv:0,cd:rand(.5,1.6),say:0,wp:null,uses:0,ph:Math.random()*9,flash:0,poise:c.boss?46:1,k:Math.random()}}
const set=(e,s)=>{e.st=s;e.t=0};
function swing(e,name,over){const a=Object.assign({},ATK[name],over||{});a.name=name;e.atk=a;e.hits=new Set();e.st='atk';e.t=0;if(e.team===0||e.c.boss)SFX.whoosh()}
function posOf(e){const w=e.c.spd||1;switch(e.st){case'idle':return(T*2.4+e.ph)%1<.5?'idle0':'idle1';case'walk':return'walk'+(((e.ph+T*9*Math.max(.7,w))|0)%8);
  case'atk':{let t=e.t;for(const[s,d]of e.atk.seq){if(t<d)return s;t-=d}return'idle0'}case'wind':return e.c.held?'over':'wind';case'throw':return e.t<.12?'swing':'idle0';
  case'jump':return'jump';case'hurt':return'hurt';case'fall':return'fall';case'down':return'down';case'up':return'up';case'charge':return'dash';case'roar':case'special':return'roar';case'leap':return'jump';case'win':return(T*4|0)%2?'win0':'win1';case'net':return'hurt'}return'idle0'}
const LINES=[];function say(e,s,t){BUB.push({e,s,t:t||1.7})}

function hurt(e,by,a,dir){if(e.inv>0||!alive(e)||e.st==='down'&&!a.floor||e.st==='gone')return false;
  let d=a.dmg;if(e.team===0)d*=1/(e.c.hpk||1);e.hp-=d;e.flash=.09;const px=e.x+dir*-6,py=sy(e.y)-e.z-46-Math.random()*14;
  FXS.push({k:'pow',x:px,y:py,t:0,big:a.kd});burst(px,py,['#fff','#ffd23f','#ff8a3c'],a.kd?12:6,a.kd?150:95);(a.kd?SFX.heavy:SFX.hit)();
  stop=Math.max(stop,a.kd?.085:.045);if(!RM)shk=Math.max(shk,a.kd?5:2);
  if(e.team===0){combo=0;buzz(30);P.gain=Math.min(100,P.gain+d*.7);if(Math.random()<.4)SFX.ow()}
  else{if(by===P){combo++;comboT=1.6;stats.best=Math.max(stats.best,combo);P.gain=Math.min(100,P.gain+5.5);score+=Math.round(d*5*(1+Math.min(combo,20)*.05))}lastHit=e;e.seen=3}
  const dead=e.hp<=0,B=e.c.boss;let stag=true;if(B&&!dead){e.poise-=d;if(e.poise>0&&!a.breaks)stag=e.st!=='wind'&&e.st!=='charge'&&e.st!=='leap'&&e.st!=='roar'&&Math.random()<.25&&!a.kd;else e.poise=52}
  if(dead||(stag&&a.kd&&(!B||e.poise===52))){e.st='fall';e.t=0;e.dir=-dir;e.vx=dir*(a.kx||120)*(dead?1.25:1);e.vz=Math.max(a.up||110,dead?185:0);e.bowl=new Set([e]);if(dead)ko(e,by,a)}
  else if(stag){e.st='hurt';e.t=0;e.vx=dir*(a.kx||50);e.stun=e.team===0?.24:.34;if(e.team===1)e.dir=-dir}
  if(e.wp&&a.kd&&e.team===0){e.wp=null}return true}
function ko(e,by,a){e.hp=0;if(e.team===1){const pts=Math.round(e.c.pts*(1+Math.min(combo,20)*.05));score+=pts;stats.kos++;stats.how[a.tool||a.name||'fists']=(stats.how[a.tool||a.name||'fists']||0)+1;stats.who[e.c.n]=(stats.who[e.c.n]||0)+1;float(e.x,sy(e.y)-e.z-70,'+'+pts,'#fff',15);
    if(e.c.boss){stop=.35;flash=.5;SFX.crash();SHOTS=[];E.forEach(o=>{if(o!==e&&alive(o)){o.hp=1;hurt(o,null,{dmg:9,kx:160,up:180,kd:1},Math.sign(o.x-e.x)||1)}});bossE=null;clearT=2.6;P.inv=9;Music.stop()}}
  else{lives--;SFX.lose()}}

/* a swing lands on anyone in front, near the same depth */
function strike(e,dt){const a=e.atk;if(e.t<a.on[0]||e.t>a.on[1])return;const L=e.team===0?E:[P];
  for(const o of L){if(e.hits.has(o)||!alive(o))continue;const dx=(o.x-e.x)*e.dir;if(dx<-8||dx>a.reach+(o.c.b>1.2?9:4)||Math.abs(o.y-e.y)>13||Math.abs(o.z-e.z)>(a.air?62:44))continue;e.hits.add(o);
    if(hurt(o,e,a,e.dir)&&e.team===0&&a.tool&&e.wp&&--e.uses<=0){float(e.x,sy(e.y)-80,'Broke it!','#ff8a5c',14);burst(e.x+e.dir*20,sy(e.y)-46,['#d8a868','#fff'],10,120);e.wp=null}}
  if(e.team===0)for(const o of PROPS){if(o.dead||e.hits.has(o))continue;const dx=(o.x-e.x)*e.dir;if(dx<-10||dx>a.reach+8||Math.abs(o.y-e.y)>15||e.z>40)continue;e.hits.add(o);smash(o)}
  if(e.team===0)for(const s of SHOTS)if(s.team===1&&!s.gone&&Math.abs(s.y-e.y)<14&&(s.x-e.x)*e.dir>-4&&(s.x-e.x)*e.dir<a.reach+10){s.team=0;s.vx=e.dir*260;s.dmg=14;SFX.clank();float(s.x,sy(s.y)-60,'Returned!','#8ff0e0',14);score+=50}}
function smash(o){o.dead=1;SFX.crash();burst(o.x,sy(o.y)-14,o.k.cols,16,150);score+=25;stop=.04;const it=o.drop||pickOf(GAME.drops);ITEMS.push({k:it,x:o.x,y:o.y,z:12,vz:120,t:0})}

function hero(dt){const e=P,c=e.c,sp=78*c.spd;e.inv-=dt;e.flash-=dt;e.mash=Math.max(0,(e.mash||0)-dt);if(e.chainT>0)e.chainT-=dt;else e.chain=0;
  if(e.gain>=100&&!e.full){e.full=1;SFX.pick()}if(e.gain<100)e.full=0;
  if(['fall','down','up','hurt','net'].includes(e.st)||state!=='play')return physics(e,dt);
  if(e.st==='win'){e.t+=dt;return}
  const free=e.st==='idle'||e.st==='walk';
  if((free||e.st==='jump')&&took('s')){if(e.gain>=100){special(e);return}SFX.warn()}
  if(e.st==='special'){e.t+=dt;if(e.t>.62){set(e,'idle')}return physics(e,dt)}
  /* attacks */
  const pp=IN.hit.p>0||(IN.hold.p&&free&&e.mash<=0),kk=IN.hit.k>0||(IN.hold.k&&free&&e.mash<=0);
  if(e.st==='jump'&&(pp||kk)){IN.hit.p=IN.hit.k=0;swing(e,'jkick',{dmg:12*c.pow});e.atk.inair=1}
  else if(free&&(pp||kk)){IN.hit[pp?'p':'k']=0;aim(e);if(pp&&e.wp){swing(e,'swing',{dmg:16*c.pow,reach:e.wp==='knife'?40:58,tool:e.wp})}
    else if(pp){e.chain=(e.chain||0)+1;const n=e.chain%4;swing(e,n===0?'upper':n===2?'cross':'jab');e.atk.dmg*=c.pow}
    else{const n=e.chain||0;swing(e,n>=2?'round':'kick');e.atk.dmg*=c.pow;e.chain=n>=2?0:n+1}e.chainT=.75;e.mash=.16}
  else if(free&&took('j')){e.st='jump';e.t=0;e.vz=255;e.z=1;e.vx=IN.x*sp*1.15;SFX.jump()}
  if(e.st==='atk'&&e.z<=0&&!e.atk.inair){e.t+=dt;strike(e,dt);const L=e.atk.seq.reduce((a,b)=>a+b[1],0);const early=L-.09;if(e.t>=L||(e.t>early&&(IN.hit.p>0||IN.hit.k>0)))set(e,'idle');e.x+=e.dir*(e.t<.08?46:0)*dt;return bounds(e)}
  if(e.z>0||e.st==='jump'||(e.atk&&e.atk.inair&&e.st==='atk')){e.t+=dt;if(e.st==='atk')strike(e,dt);e.vz-=640*dt;e.z+=e.vz*dt;e.x+=(e.vx=lerp(e.vx,IN.x*sp*1.15,dt*3))*dt;e.y+=IN.y*40*dt;if(e.z<=0){e.z=0;set(e,'idle');burst(e.x,sy(e.y),['#e9dcc0'],4,40)}return bounds(e)}
  if(Math.abs(IN.x)>.12||Math.abs(IN.y)>.12){if(e.st!=='walk')set(e,'walk');e.x+=IN.x*sp*dt;e.y+=IN.y*sp*.66*dt;if(Math.abs(IN.x)>.15)e.dir=IN.x>0?1:-1}else if(e.st!=='idle')set(e,'idle');bounds(e);
  for(let i=ITEMS.length;i--;){const o=ITEMS[i];if(o.z>14||Math.abs(o.x-e.x)>17||Math.abs(o.y-e.y)>11)continue;const I=GAME.items[o.k];if(I.heal){if(e.hp>=100&&!I.gain)continue;e.hp=Math.min(100,e.hp+I.heal);if(I.gain)e.gain=Math.min(100,e.gain+I.gain);SFX.eat();float(e.x,sy(e.y)-84,I.n,'#8ff06a',15);stats.ate++}else{if(e.wp)continue;e.wp=o.k;e.uses=I.uses||6;SFX.pick();float(e.x,sy(e.y)-84,I.n+'!','#ffd23f',15)}score+=50;ITEMS.splice(i,1)}}
/* small thumb help: turn to, and line up with, the closest target */
function aim(e){let b=null,bd=1e9;for(const o of E){if(!alive(o)||o.st==='down')continue;const dx=o.x-e.x,ax=Math.abs(dx),ay=Math.abs(o.y-e.y);if(ax>56||ay>26)continue;const back=Math.sign(dx)!==e.dir;if(back&&Math.sign(IN.x)===e.dir&&Math.abs(IN.x)>.4)continue;const d=ax+ay*2+(back?30:0);if(d<bd){bd=d;b=o}}if(b){if(Math.abs(b.x-e.x)>4)e.dir=b.x>e.x?1:-1;e.y+=clamp(b.y-e.y,-9,9)}}
function bounds(e){e.y=clamp(e.y,2,DEEP-4);if(e.team===0){const r=camLock!=null?camLock+SCR.VW:S.len;e.x=clamp(e.x,cam+12,Math.min(r,cam+SCR.VW)-12)}else if(e.in)e.x=clamp(e.x,cam+10,cam+SCR.VW-10)}
function physics(e,dt){e.t+=dt;
  if(e.st==='hurt'){e.x+=e.vx*dt;e.vx*=1-7*dt;if(e.z>0){e.vz-=640*dt;e.z=Math.max(0,e.z+e.vz*dt)}if(e.t>e.stun)set(e,'idle')}
  else if(e.st==='net'){if(e.t>2.6)set(e,'idle')}
  else if(e.st==='fall'){e.vz-=620*dt;e.z+=e.vz*dt;e.x+=e.vx*dt;/* a flying body takes out whoever it lands on */if(e.team===1&&Math.abs(e.vx)>90)for(const o of E)if(!e.bowl.has(o)&&alive(o)&&o.st!=='fall'&&Math.abs(o.x-e.x)<20&&Math.abs(o.y-e.y)<13&&e.z<60){e.bowl.add(o);if(hurt(o,P,{dmg:8,kx:110,up:110,kd:1,name:'flying tourist'},Math.sign(e.vx)))float(o.x,sy(o.y)-80,'Strike!','#8ff0e0',15)}
    if(e.z<=0){e.z=0;if(e.vz<-150){e.vz*=-.32;e.vx*=.5;SFX.hit();burst(e.x,sy(e.y),['#e9dcc0','#fff'],6,70)}else{set(e,'down');e.vx=0}}}
  else if(e.st==='down'){if(e.t>(e.hp>0?.55:1)){if(e.hp>0)set(e,'up');else if(e.team===1)e.st='gone';else if(lives>0)revive();else over()}}
  else if(e.st==='up'){if(e.t>.28){set(e,'idle');if(e.team===0)e.inv=1.1;else e.cd=Math.max(e.cd,.6)}}
  bounds(e)}
function revive(){P.hp=100;P.gain=100;set(P,'idle');P.inv=2.5;P.z=0;FXS.push({k:'ring',x:P.x,y:P.y,t:0,r:130});SFX.slam();E.forEach(o=>{if(alive(o)&&!o.c.boss&&Math.abs(o.x-P.x)<130)hurt(o,null,{dmg:4,kx:190,up:150,kd:1},Math.sign(o.x-P.x)||1)});float(P.x,sy(P.y)-90,GAME.again,'#ffd23f',18,1.3)}

/* ---- specials ---- */
function special(e){e.gain=0;set(e,'special');e.inv=1;flash=.18;banner={s:GAME.sp[e.c.sp],t:1.1,small:1};shk=RM?0:6;const all=(f)=>E.filter(alive).forEach(f),pw=e.c.pow,hit=(o,d,x)=>hurt(o,P,Object.assign({dmg:d*pw,kx:220,up:200,kd:1,breaks:1,floor:1,name:e.c.sp},x||{}),Math.sign(o.x-e.x)||e.dir);
  const k=e.c.sp;
  if(k==='gator'){SFX.squawk();SHOTS.push({k:'gator',team:0,x:e.x,y:e.y,z:30,vx:e.dir*250,dmg:30*pw,pierce:1,spin:700,wide:26,hit:new Set(),t:0,kd:1,name:k})}
  if(k==='gust'){SFX.wash();for(let i=0;i<34;i++)FXS.push({k:'wind',x:e.x+e.dir*rand(0,60),y:rand(0,DEEP),z:rand(5,80),d:e.dir,t:-i*.012});all(o=>{if((o.x-e.x)*e.dir>-10)hit(o,22,{kx:330,up:160})})}
  if(k==='wave'){SFX.wash();FXS.push({k:'wave',x:cam-60,t:0,hit:new Set(),pw})}
  if(k==='quake'||k==='horn'){(k==='horn'?SFX.fog:SFX.slam)();for(let i=0;i<3;i++)FXS.push({k:'ring',x:e.x,y:e.y,t:-i*.1,r:150});all(o=>{if(Math.abs(o.x-e.x)<(k==='horn'?190:125))hit(o,k==='horn'?27:33)})}
  if(k==='net'){SFX.whoosh();FXS.push({k:'net',x:e.x+e.dir*66,y:e.y,t:0});all(o=>{if(Math.abs(o.x-e.x-e.dir*66)<78&&Math.abs(o.y-e.y)<60){if(o.c.boss){hit(o,34);return}hurt(o,P,{dmg:14*pw,kx:0,name:k},e.dir);if(alive(o)){set(o,'net')}}})}
  if(k==='shells'){for(let i=0;i<9;i++)SHOTS.push({k:'shell',team:0,x:e.x,y:e.y,z:44,vx:(i%3===2?-1:1)*e.dir*rand(210,270),vy:(i-4)*15,dmg:15*pw,spin:900,hit:new Set(),pierce:1,t:0,kd:1,wide:10,name:k});SFX.clank()}
  if(k==='birds'){SFX.squawk();const L=E.filter(alive);for(let i=0;i<7;i++){const o=L.length?L[i%L.length]:null;SHOTS.push({k:'pelican',team:0,dive:1,x:cam-30-i*26,y:o?o.y:rand(10,70),z:170,tx:o?o:null,vx:0,dmg:17*pw,hit:new Set(),pierce:1,t:-i*.09,kd:1,wide:16,name:k})}}
  if(!E.some(alive))score+=0}

/* ---- foes ---- */
function foe(e,dt){const c=e.c;e.flash-=dt;e.inv-=dt;e.cd-=dt;e.say-=dt;e.seen=(e.seen||0)-dt;if(!e.in&&e.x>cam+14&&e.x<cam+SCR.VW-14)e.in=1;
  if(['hurt','fall','down','up','net'].includes(e.st))return physics(e,dt);
  const dx=P.x-e.x,dy=P.y-e.y,ax=Math.abs(dx),face=dx>0?1:-1,ok=alive(P)&&P.st!=='down'&&P.st!=='fall'&&state==='play';e.t+=dt;
  if(e.st==='atk'){strike(e,dt);if(e.t>=e.atk.seq.reduce((a,b)=>a+b[1],0)){set(e,'idle');e.cd=(c.boss?rand(.35,.8):rand(.8,1.9))*GAME.pace(stage)}return}
  if(e.st==='wind'){e.dir=e.lock?e.dir:face;if(e.t>e.wt){e.next()}return}
  if(e.st==='throw'){if(e.t>.34)set(e,'idle');return}
  if(e.st==='roar'){if(e.t>.7)set(e,'idle');return}
  if(e.st==='charge'){e.x+=e.dir*(245)*dt;if(e.t%.06<dt)burst(e.x-e.dir*10,sy(e.y),['#e9dcc0','#fff'],2,50);strike(e,dt);if(e.t>1.05||(e.dir>0?e.x>cam+SCR.VW-14:e.x<cam+14)){set(e,'idle');e.cd=.8}return bounds(e)}
  if(e.st==='leap'){const p=e.t/.8;e.x=lerp(e.lx,e.tx,p);e.y=lerp(e.ly,e.ty,p);e.z=Math.sin(Math.min(1,p)*Math.PI)*120;if(p>=1){e.z=0;SFX.slam();if(!RM)shk=8;FXS.push({k:'ring',x:e.x,y:e.y,t:0,r:78,bad:1});if(P.z<14&&Math.abs(P.x-e.x)<66&&Math.abs(P.y-e.y)<40)hurt(P,e,{dmg:c.dmg*1.1,kx:200,up:170,kd:1},Math.sign(P.x-e.x)||1);set(e,'idle');e.cd=.9}return}
  if(!ok){wander(e,dt,e.x<P.x?P.x-70-e.k*50:P.x+70+e.k*50,e.k*DEEP);return}
  const busy=E.filter(o=>o!==e&&(o.st==='atk'||o.st==='wind'||o.go)&&alive(o)).length,cap=c.boss?9:GAME.cap(stage,wave);
  if(e.cd<=0&&e.in){
    if(c.boss){const near=ax<c.reach+4&&Math.abs(dy)<12;if(near&&Math.random()<.6){tele(e,.38,()=>hitWith(e));return}
      e.mi=(e.mi||0);const m=c.moves[e.mi%c.moves.length];
      if(m==='charge'){if(Math.abs(dy)>9)return wander(e,dt,e.x,P.y);e.mi++;tele(e,.55,()=>{swing(e,'cross',{seq:[['dash',9]],on:[0,9],reach:26,dmg:c.dmg,kx:220,up:150,kd:1});set(e,'charge')},1);return}
      if(m==='volley'){e.mi++;e.shots=stage>1?4:3;const go=()=>{lob(e,(e.shots%2?1:-1)*(e.shots*9));set(e,'throw');if(--e.shots>0){e.st='wind';e.t=0;e.wt=.22;e.next=go}else e.cd=.9};tele(e,.5,go);return}
      if(m==='slam'){e.mi++;tele(e,.45,()=>{e.lx=e.x;e.ly=e.y;e.tx=P.x;e.ty=P.y;set(e,'leap');SFX.jump();FXS.push({k:'mark',x:e.tx,y:e.ty,t:0})});return}
      if(m==='summon'){e.mi++;if(E.filter(alive).length<4){set(e,'roar');SFX.squawk();say(e,pickOf(c.say));c.adds.forEach((a,i)=>spawn(a,i%2?1:-1));e.cd=1.4}return}
      e.mi++;e.go=1}
    else if(c.throws&&ax>60&&ax<190&&Math.abs(dy)<9&&busy<cap){tele(e,.5,()=>{lob(e,0);set(e,'throw');e.cd=rand(1.6,2.8)*GAME.pace(stage)});return}
    else if(busy<cap)e.go=1}
  if(e.go){if(ax<=c.reach&&ax>8&&Math.abs(dy)<9){e.go=0;tele(e,c.boss?.4:lerp(.5,.36,stage/2),()=>hitWith(e));return}
    e.goT=(e.goT||0)+dt;if(e.goT>4){e.go=0;e.goT=0;e.cd=.6}
    wander(e,dt,P.x-face*(c.reach-7),P.y,1)}
  else{let side=e.k>.5?1:-1;const r=c.throws?105:62+e.k*34,lo=cam+18,hi=cam+SCR.VW-18;if(P.x+side*r>hi+14)side=-1;else if(P.x+side*r<lo-14)side=1;wander(e,dt,clamp(P.x+side*r,lo,hi),clamp(P.y+Math.sin(T*.7+e.ph)*34,4,DEEP-6))}
  if(e.say<=0&&Math.random()<dt*.09&&BUB.length<1&&e.in){say(e,pickOf(c.say));e.say=7}}
function hitWith(e){const c=e.c;swing(e,c.atk,{reach:c.reach+6,dmg:c.dmg,kx:c.boss?170:80,kd:c.boss||c.atk==='upper'||c.atk==='swing'?1:0,up:c.boss?130:90});if(!c.boss)e.atk.on=e.atk.on.slice()}
function tele(e,t,next,lock){set(e,'wind');e.wt=t*GAME.pace(stage);e.next=next;e.lock=lock;if(lock)e.dir=P.x>e.x?1:-1;SFX.warn()}
function lob(e,dy){SFX.whoosh();e.dir=P.x>e.x?1:-1;SHOTS.push({k:e.c.throws,team:1,x:e.x+e.dir*18,y:clamp(e.y+(e.c.boss?dy:0),2,DEEP),z:46,vx:e.dir*(e.c.boss?170:150),dmg:e.c.dmg*.8,spin:e.c.throws==='knife'?0:600,t:0,wide:9,hit:new Set()})}
function wander(e,dt,tx,ty,fast){let vx=clamp((tx-e.x)/12,-1,1),vy=clamp((ty-e.y)/8,-1,1);for(const o of E)if(o!==e&&alive(o)){const ox=e.x-o.x,oy=e.y-o.y;if(Math.abs(ox)<22&&Math.abs(oy)<12){vx+=ox/22*.8||.1;vy+=oy>0?.6:-.6}}const s=62*(e.c.spd||1)*(fast?1.18:.85);e.x+=vx*s*dt;e.y=clamp(e.y+vy*s*.62*dt,2,DEEP-4);const mv=Math.abs(vx)+Math.abs(vy)>.25;if(mv&&e.st!=='walk')e.st='walk';if(!mv)e.st='idle';e.dir=P.x>e.x?1:-1}
function spawn(id,side,dly){const c=FOES[id];const e=person(c,side>0?cam+SCR.VW+24+rand(0,30):cam-24-rand(0,30),rand(8,DEEP-10),1);e.max=e.hp=Math.round(c.hp*GAME.tough(stage));if(c.boss){e.y=DEEP/2;e.cd=1.6;bossE=e}E.push(e);return e}

/* ---- run of play ---- */
function begin(n){stage=n;S=STAGES[n];closePanel();const c=ROSTER[pick];P=person(c,40,DEEP*.55,0);P.max=100;P.hp=100;P.gain=30;P.chain=0;E=[];SHOTS=[];ITEMS=[];FXS=[];BUB=[];PT.length=FL.length=0;cam=0;camLock=null;wave=0;bossE=null;lastHit=null;combo=0;clearT=0;stats={kos:0,best:0,ate:0,how:{},who:{},t:0};
  const R=rng(n*77+5);PROPS=[];for(let x=210;x<S.len-120;x+=130+R()*110)PROPS.push({k:GAME.props[S.props[(R()*S.props.length)|0]],x,y:R()<.6?4+R()*14:DEEP-22+R()*14});
  build();state='play';goT=4;banner={s:S.name,sub:S.sub,t:2.4};Music.play(S.song);SFX.go();IN.hit={};warm()}
/* draw the sprites this stage needs a few at a time, so the first punch never stutters */
function warm(){const q=[];const ids=new Set();S.waves.forEach(w=>w.l.forEach(i=>ids.add(i)));[ROSTER[pick],...[...ids].map(i=>FOES[i])].forEach(c=>Object.keys(POSE).forEach(p=>q.push([c,p])));const f=()=>{for(let i=0;i<3&&q.length;i++){const[c,p]=q.shift();sprite(c,p,c.held||null)}if(q.length&&state!=='menu')setTimeout(f,14)};f()}
function step(dt){T+=dt;tickInput(dt);if(stop>0){stop-=dt;return}if(state==='play')stats.t+=dt;hero(dt);for(const e of E)if(e.st!=='gone')foe(e,dt);E=E.filter(e=>e.st!=='gone');
  if(comboT>0){comboT-=dt;if(comboT<=0)combo=0}
  /* shots */for(const s of SHOTS){s.t+=dt;if(s.t<0)continue;if(s.dive){const tx=s.tx?s.tx.x:cam+SCR.VW/2;s.x+=300*dt;s.z=Math.max(24,170-Math.max(0,1-Math.abs(tx-s.x)/120)*146)}else{s.x+=s.vx*dt;if(s.vy)s.y=clamp(s.y+s.vy*dt,2,DEEP)}
    for(const o of(s.team===0?E:[P])){if(!alive(o)||s.hit.has(o)||s.gone)continue;if(Math.abs(o.x-s.x)<s.wide+8&&Math.abs(o.y-s.y)<(s.pierce?20:11)&&o.z<s.z+4&&s.z-o.z<82){s.hit.add(o);if(hurt(o,s.team===0?P:null,{dmg:s.dmg,kx:s.kd?220:70,up:s.kd?190:0,kd:s.kd,breaks:s.kd&&s.pierce,name:s.name||'returned mail'},Math.sign(s.vx)||1)&&!s.pierce)s.gone=1}}
    if(s.pierce)for(const o of PROPS)if(!o.dead&&Math.abs(o.x-s.x)<20&&Math.abs(o.y-s.y)<20)smash(o)}
  SHOTS=SHOTS.filter(s=>!s.gone&&s.x>cam-260&&s.x<cam+SCR.VW+80);
  for(const o of ITEMS){o.t+=dt;if(o.z>0||o.vz>0){o.vz-=500*dt;o.z=Math.max(0,o.z+o.vz*dt)}}
  for(const f of FXS){f.t+=dt;if(f.k==='wave'){f.x+=330*dt;E.forEach(o=>{if(alive(o)&&!f.hit.has(o)&&o.x<f.x+30){f.hit.add(o);hurt(o,P,{dmg:26*f.pw,kx:260,up:210,kd:1,breaks:1,floor:1,name:'wave'},1)}})}}
  FXS=FXS.filter(f=>f.t<({pow:.18,ring:.5,wind:.5,wave:2.4,net:2.4,mark:.8}[f.k]));for(const b of BUB)b.t-=dt;BUB=BUB.filter(b=>b.t>0&&b.e.st!=='gone');
  if(banner&&(banner.t-=dt)<=0)banner=null;flash=Math.max(0,flash-dt);shk=Math.max(0,shk-dt*26);
  /* waves and the camera */
  if(state!=='play')return;const W=S.waves[wave];const live=E.some(alive);
  if(camLock==null&&W&&P.x>W.x){camLock=clamp(W.x-SCR.VW*.5,cam,S.len-SCR.VW);W.l.forEach((id,i)=>{const b=FOES[id].boss;const e=spawn(id,b?1:i%3===2?-1:1);if(b){banner={s:FOES[id].n,sub:FOES[id].intro,t:3,boss:1};Music.play(S.boss);SFX.fog()}});wave++}
  else if(camLock!=null&&!live&&!clearT){camLock=null;if(S.waves[wave]){goT=2.4;SFX.go();if(Math.random()<.55||P.hp<45)ITEMS.push({k:pickOf(GAME.food),x:cam+SCR.VW*.7,y:rand(20,60),z:60,vz:0,t:0})}}
  if(clearT>0){clearT-=dt;if(clearT<1.9&&P.st!=='win'&&P.z<=0){set(P,'win');SFX.win();clearT=1.89}if(clearT<=0)cleared()}
  const want=clamp(P.x-SCR.VW*.42,cam,Math.min(S.len-SCR.VW,camLock!=null?camLock:1e9));cam+=(Math.max(cam,want)-cam)*Math.min(1,dt*5);goT=Math.max(0,goT-dt)}

/* ---- drawing ---- */
const DARK={};
function build(){const R=rng(stage*31+7);layers=S.layers.map(l=>{const w=Math.ceil(l.f*(S.len-200)+SCR.VW+60),c=mk(w,ART_H);const x=c.getContext('2d');l.draw(x,w,rng(11+stage),S);return{f:l.f,c,drift:l.drift||0}})}
function draw(){const g=SCR.g,VW=SCR.VW,VH=SCR.VH,cx=Math.round(cam),oy=Y0();if(!layers)return;g.setTransform(1,0,0,1,0,0);const sh=shk>0?[(Math.random()-.5)*shk|0,(Math.random()-.5)*shk|0]:[0,0];
  S.sky(g,VW,VH,oy,T);const la=S.liveAt==null?layers.length-1:S.liveAt;layers.forEach((l,i)=>{if(i===la&&S.live)S.live(g,cx,oy,T,VW);g.drawImage(l.c,Math.round(-cx*l.f)-(l.drift?Math.round(T*l.drift)%60:0)+sh[0],oy+sh[1])});
  g.translate(sh[0],sh[1]);
  for(const f of FXS){if(f.t<0)continue;const p=f.t/.5;if(f.k==='ring'&&p<1){g.strokeStyle=f.bad?'#ff5d4a':'#fff3c0';g.lineWidth=Math.max(1,5*(1-p));g.beginPath();g.ellipse(f.x-cx,sy(f.y),f.r*p,f.r*p*.34,0,0,7);g.stroke()}
    if(f.k==='mark'){g.strokeStyle='#ff5d4a';g.lineWidth=2;g.beginPath();g.ellipse(f.x-cx,sy(f.y),30+Math.sin(T*20)*4,11,0,0,7);g.stroke()}}
  const L=[];PROPS.forEach(o=>!o.dead&&o.x>cx-40&&o.x<cx+VW+40&&L.push([o.y,()=>o.k.draw(g,o.x-cx|0,sy(o.y)|0,T)]));
  ITEMS.forEach(o=>L.push([o.y-1,()=>{const X=o.x-cx|0,Y=sy(o.y)-(o.z|0);g.fillStyle='rgba(10,8,30,.35)';g.fillRect(X-8,sy(o.y)-1|0,16,3);const bob=o.z<=0?Math.sin(T*5+o.x)*1.6:0;const I=GAME.items[o.k];if(I.heal)I.draw(g,X,Y-8+bob|0);else g.drawImage(prop(o.k,-22),X-64-16*(o.k==='knife'?.4:1)|0,Y-64-8+bob|0);if((T*3+o.x*.1|0)%4===0){g.fillStyle='#fff';g.fillRect(X-7,Y-20,1,5);g.fillRect(X-9,Y-18,5,1)}}]));
  [P,...E].forEach(e=>{if(e.st==='gone'||e.x<cx-90||e.x>cx+VW+90)return;L.push([e.y,()=>{const X=e.x-cx,Y=sy(e.y),sw=(e.c.b>1.2?19:15)*(1-Math.min(.5,e.z/240));g.fillStyle='rgba(12,8,34,.38)';g.beginPath();g.ellipse(X|0,Y|0,sw,sw*.3,0,0,7);g.fill();
    if(e.team===0&&e.inv>0&&e.st!=='special'&&e.st!=='win'&&(T*16|0)%2)return;if(!alive(e)&&e.st==='down'&&(T*14|0)%2)return;
    const w=e.flash>0?'#ffffff':(e.st==='wind'&&(T*14|0)%2?'#ffe9a0':null);const held=e.team===0?e.wp:e.c.held;putSprite(g,e.c,posOf(e),held||null,X+(e.st==='wind'&&e.c.boss?Math.sin(T*60):0),Y-e.z,e.dir,w);
    if(e.st==='net')g.drawImage(prop('net',T*30),X-64|0,Y-64-44|0)}])});
  SHOTS.forEach(s=>{if(s.t<0)return;L.push([s.y+1,()=>{const X=s.x-cx,Y=sy(s.y);g.fillStyle='rgba(12,8,34,.3)';g.fillRect(X-9|0,Y-1|0,18,3);const a=s.spin?s.t*s.spin:(s.vx<0?180:0);g.drawImage(prop(s.k,s.dive?20:a),X-64|0,Y-s.z-64|0)}])});
  L.sort((a,b)=>a[0]-b[0]);for(const l of L)l[1]();
  for(const f of FXS){if(f.t<0)continue;if(f.k==='pow'){const r=(f.big?17:11)*(1-f.t/.18*.4),X=f.x-cx,Y=f.y;for(const[k,c]of[[1,'#ff7a2a'],[.72,'#ffd23f'],[.4,'#fff']]){g.fillStyle=c;g.beginPath();for(let i=0;i<12;i++){const a=i/12*6.283+f.x,q=r*k*(i%2?.5:1.15);g[i?'lineTo':'moveTo'](X+Math.cos(a)*q,Y+Math.sin(a)*q)}g.fill()}}
    if(f.k==='wind'){g.fillStyle='rgba(255,255,255,.8)';g.fillRect(f.x-cx+f.d*f.t*560|0,sy(f.y)-f.z|0,26,1)}
    if(f.k==='net'&&f.t<.5){g.strokeStyle='#efe6c4';g.lineWidth=1;const r=74*Math.min(1,f.t*5),X=f.x-cx,Y=sy(f.y)-24;g.globalAlpha=1-f.t*1.8;for(let i=-4;i<=4;i++){g.beginPath();g.ellipse(X,Y,Math.abs(r*i/4),r*.5,0,0,7);g.stroke();g.beginPath();g.ellipse(X,Y,r,Math.abs(r*.5*i/4),0,0,7);g.stroke()}g.globalAlpha=1}
    if(f.k==='wave'){const X=f.x-cx;for(let i=0;i<9;i++){const yy=oy+FLOOR-58+i*18,o=Math.sin(T*9+i)*5+i*3;g.fillStyle='#1c86b8';g.fillRect(X-150+o,yy,170,19);g.fillStyle='#3cc0dc';g.fillRect(X-96+o,yy,112,19);g.fillStyle='#9ff0f0';g.fillRect(X-20+o,yy,36,19);g.fillStyle='#fff';g.fillRect(X+8+o,yy+((i*7)%9),15,8);g.fillRect(X-60+o,yy+4,24,2)}for(const[a,b,q]of[[8,-60,18],[-16,-66,16],[-42,-60,14],[-70,-54,12],[-96,-52,10]])disc(g,X+a|0,oy+FLOOR+b,q,'#fff');for(const[a,b,q]of[[4,-54,10],[-20,-58,9],[-46,-52,8]])disc(g,X+a|0,oy+FLOOR+b,q,'#bff4f4')}}
  drawParts(g,cx);if(S.front)S.front(g,cx,oy,T,VW,VH);if(flash>0){g.fillStyle=`rgba(255,255,255,${Math.min(.75,flash*2.4)})`;g.fillRect(0,0,VW,VH)}
  g.setTransform(1,0,0,1,0,0);hud(blit(),cx)}
function bar(x,a,b,w,h,p,c1,c2){x.fillStyle='#120e1c';x.fillRect(a-2,b-2,w+4,h+4);x.fillStyle='#3c2430';x.fillRect(a,b,w,h);x.fillStyle=c1;x.fillRect(a,b,w*clamp(p,0,1),h);x.fillStyle=c2;x.fillRect(a,b,w*clamp(p,0,1),h*.38)}
function hud(x,cx){const W=SCR.W,H=SCR.H,s=SCR.s;x.textBaseline='middle';
  x.fillStyle='#120e1c';x.fillRect(8,8,48,48);x.fillStyle='#4aa8c8';x.fillRect(10,10,44,44);x.save();x.beginPath();x.rect(10,10,44,44);x.clip();portrait(x,P.c,10,10,44,44);x.restore();
  const bw=Math.min(190,W*.42);P.show=lerp(P.show==null?100:P.show,P.hp,.12);bar(x,64,12,bw,13,P.show/100,'#ff3b3b','#ff8a6a');x.fillStyle=P.hp<30?'#ff5d4a':'#ffd23f';x.fillRect(64,12,bw*clamp(P.hp/100,0,1),13);x.fillStyle='rgba(255,255,255,.4)';x.fillRect(64,12,bw*clamp(P.hp/100,0,1),4);
  bar(x,64,31,bw*.72,7,P.gain/100,P.gain>=100?((T*8|0)%2?'#fff':'#ff5aa5'):'#c23a8a','#ff9acb');word(x,'×'+lives,64+bw*.72+20,35,13,'#fff');word(x,P.c.n,64,50,13,'#fff','left',3);
  word(x,score.toLocaleString('en-US'),W-10,18,20,'#fff','right');word(x,'Stage '+(stage+1)+' of '+STAGES.length,W-10,37,13,'#8fe0ff','right',3);
  const B=bossE&&alive(bossE)?bossE:null;if(B){const w=Math.min(420,W-32),a=(W-w)/2,b=82;word(x,B.c.n,a,b-9,14,'#ff9a86','left',3);bar(x,a,b,w,12,B.hp/B.max,'#e8342a','#ff8a5c')}
  else if(lastHit&&lastHit.seen>0){const w=Math.min(150,W*.4),a=W-10-w;word(x,lastHit.c.n,W-10,56,13,'#fff','right',3);bar(x,a,66,w,7,lastHit.hp/lastHit.max,'#ff8a3c','#ffd23f')}
  if(P.wp)word(x,GAME.items[P.wp].n+' '+'•'.repeat(P.uses),10,70,13,'#ffd23f','left',3);
  if(combo>2)word(x,combo+' hits!',14,W>600?110:118,18+Math.min(12,combo)*.7,combo>9?'#ff5aa5':'#ffd23f','left');
  for(const b of BUB){const e=b.e,px=clamp((e.x-cx)*s,84,W-84),py=clamp((sy(e.y)-e.z-102*(e.c.t||1))*s,104,H-60);x.font='600 14px Rubik,sans-serif';const w=x.measureText(b.s).width+20;const a=clamp(px-w/2,6,W-w-6);x.fillStyle='#120e1c';x.beginPath();x.roundRect(a-2,py-15,w+4,32,10);x.fill();x.fillStyle='#fff';x.beginPath();x.roundRect(a,py-13,w,28,8);x.fill();x.beginPath();x.moveTo(px-6,py+14);x.lineTo(px+7,py+14);x.lineTo(px,py+24);x.fill();x.fillStyle='#1b1424';x.textAlign='center';x.fillText(b.s,a+w/2,py+1)}
  drawFloats(x,cx);
  if(goT>0&&!banner&&camLock==null&&!clearT&&(T*3|0)%3){word(x,'Go ▸',W-14,H*.42,30,'#ffd23f','right')}
  if(banner){const b=banner,p=Math.min(1,b.t*3),y=H*(b.small?.3:.36);x.globalAlpha=p;if(!b.small){x.fillStyle=b.boss?'rgba(120,16,28,.86)':'rgba(12,20,34,.8)';x.fillRect(0,y-34,W,b.sub?92:68)}let z=Math.min(b.small?24:32,W/10);x.font=`400 ${z}px Bungee,sans-serif`;const m=x.measureText(b.s).width;if(m>W-30)z*=(W-30)/m;word(x,b.s,W/2,y,z,b.small?'#fff':'#ffd23f');if(b.sub){x.font='600 14px Rubik,sans-serif';x.fillStyle='#fff';const ws=b.sub.split(' ');let l='',ln=[];for(const q of ws){if(x.measureText(l+q).width>Math.min(W-30,520)){ln.push(l);l=''}l+=q+' '}ln.push(l);ln.forEach((q,i)=>x.fillText(q.trim(),W/2,y+26+i*18))}x.globalAlpha=1}
  const k=$('ks');if(k)k.classList.toggle('full',P.gain>=100)}

/* ---- screens ---- */
const topOf=o=>Object.entries(o).sort((a,b)=>b[1]-a[1])[0];
function pips(n){return`<svg width="50" height="8" viewBox="0 0 50 8" aria-hidden="true">${[0,1,2,3,4].map(i=>`<rect x="${i*10}" width="8" height="8" rx="2" fill="${i<n?'#ff5d4a':'#3a5068'}"/>`).join('')}</svg>`}
let menuRun=0;
function menu(){state='menu';Music.stop();P=null;const o=panel(`<h2>${GAME.title}</h2><p>${GAME.pitch}</p><div class="picks">${ROSTER.map((c,i)=>`<button class="pick" id="pk${i}" aria-pressed="${i===pick}"><canvas width="112" height="98"></canvas><b>${c.n}</b>${c.tag}<span style="display:grid;grid-template-columns:auto 50px;gap:2px 6px;justify-content:center;align-items:center;margin-top:5px">Hits ${pips(c.bars[0])}Speed ${pips(c.bars[1])}Tough ${pips(c.bars[2])}</span></button>`).join('')}</div><div class="stick"><button class="btn pri" id="go">${GAME.start}</button></div><p style="margin:12px auto 0;color:#a9bccb">${matchMedia('(hover:hover) and (pointer:fine)').matches?'Arrows or WASD move. Z punch, X kick, Space jump, V special.':'Left thumb moves. Punch three times, then kick, for the big finish.'}</p>`);
  const cs=[...o.querySelectorAll('.pick canvas')];o.querySelectorAll('.pick').forEach((b,i)=>b.onclick=()=>{pick=i;store(GAME.id+'.pick',i);o.querySelectorAll('.pick').forEach((q,j)=>q.setAttribute('aria-pressed',j===i));audio();SFX.sel()});
  const id=++menuRun;let fr=0;(function anim(){if(id!==menuRun||state!=='menu')return;fr++;cs.forEach((c,i)=>{const g=c.getContext('2d');g.clearRect(0,0,112,98);const q=i===pick;const po=q?['idle0','jab','cross','upper','kick','win1'][(fr/3|0)%6]:'idle'+((fr/4|0)%2);g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(50,94,18,4,0,0,7);g.fill();putSprite(g,ROSTER[i],po,null,50,94,1)});setTimeout(anim,130)})();
  $('go').onclick=()=>{menuRun++;audio();score=0;lives=3;credits=0;begin(0)}}
function card(){const h=GAME.paper(stats,ROSTER[pick],stage,topOf(stats.how),topOf(stats.who));return`<div class="paper"><small><span>${GAME.press}</span><span>${h.date||''}</span></small><strong>${h.head}</strong><em>${h.sub}</em></div>`}
function cleared(){state='clear';Music.stop();const bonus=2000+Math.round(P.hp)*20+stats.best*50;score+=bonus;const last=stage===STAGES.length-1;if(last)score+=lives*3000;const b=best(GAME.id,score);
  panel(`<h2>${last?GAME.wonT:S.done}</h2>${last?`<p>${GAME.won}</p>`:''}${card()}<div class="tot">${score.toLocaleString('en-US')}<span>${stats.kos} knocked out · best streak ${stats.best} hits · clear bonus ${bonus.toLocaleString('en-US')}${last?`<br>Your best ${b.toLocaleString('en-US')}`:''}</span></div><div class="row"><button class="btn pri" id="go">${last?'Play again':'Next: '+STAGES[stage+1].name}</button></div>`);
  $('go').onclick=()=>{SFX.sel();if(last)menu();else{lives=Math.min(5,lives+1);begin(stage+1)}}}
function over(){if(state!=='play')return;state='over';Music.stop();const b=best(GAME.id,score);panel(`<h2>${GAME.lostT}</h2>${card()}<div class="tot">${score.toLocaleString('en-US')}<span>Your best ${b.toLocaleString('en-US')}</span></div><div class="row"><button class="btn pri" id="go">Get back up</button><button class="btn" id="mn">New fighter</button></div><p style="margin:12px auto 0;color:#a9bccb">Getting back up restarts ${S.name} with half your score.</p>`);$('go').onclick=()=>{SFX.sel();score=score>>1;lives=3;begin(stage)};$('mn').onclick=()=>{SFX.sel();menu()}}

let last=0;function frame(now){requestAnimationFrame(frame);const dt=Math.min(.034,(now-last)/1000||0);last=now;if(!P||!SCR.g||state==='menu')return;if($('ov').hidden)step(dt),stepParts(dt);draw()}
function size(){const w=layers?SCR.VW:0;sizeScreen(236,226,340);if(P&&layers&&SCR.VW!==w){build();cam=clamp(cam,0,S.len-SCR.VW);if(camLock!=null)camLock=clamp(camLock,0,S.len-SCR.VW)}}
window.onStage=size;size();requestAnimationFrame(frame);menu();if(document.fonts&&document.fonts.load)document.fonts.load('14px Bungee').then(()=>P&&build());
/* for automated play tests */window.T850={get s(){return{state,stage,wave,score,lives,hp:P&&P.hp,x:P&&P.x,y:P&&P.y,z:P&&P.z,gain:P&&P.gain,st:P&&P.st,cam,foes:E.filter(alive).map(e=>({n:e.c.n,x:e.x,y:e.y,hp:e.hp,st:e.st})),stats}},step(n){for(let i=0;i<n;i++)if($('ov').hidden&&P){step(1/60);stepParts(1/60)}},draw,begin(n,p){if(p!=null)pick=p;begin(n)},give(o){Object.assign(P,o)},wave(n){wave=n;camLock=null;E=[];cam=S.waves[n].x-160;P.x=S.waves[n].x+2;PROPS=[]}};
}
