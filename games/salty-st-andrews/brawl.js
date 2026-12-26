/* 850 Arcade brawler: a side-scrolling street fight. A game supplies ROSTER, FOES, STAGES and GAME (words, items, music). */
{
const TOP=GAME.top||0,ART_H=300,FLOOR=202,DEEP=86;/* scene canvases are ART_H tall and sit on the bottom of the screen; people walk from FLOOR to FLOOR+DEEP */
/* bosses you have beaten can be picked too: same person, tuned to play like a hero */
const HEROES=GAME.bosses.map(([k,q],i)=>Object.assign({},FOES[k],{boss:0,id:'b-'+k,stage:i},q)),CAST=[...ROSTER,...HEROES];
const has=i=>i<ROSTER.length||(store(GAME.id+'.beat')|0)>>(i-ROSTER.length)&1;
let slow=0,cheer=0;
/* everyone on your side. The first is you; a second is a buddy who runs on the same moves as you do, with made-up button presses */
let TEAM=[],bud=(i=>CAST[i]&&has(i)?i:-1)((store(GAME.id+'.bud')|0)-1);
/* run some code as if somebody else were the hero */const asHero=(q,f)=>{const o=P;P=q;try{f()}finally{P=o}};
let state='menu',pick=(i=>CAST[i]&&has(i)?i:0)(store(GAME.id+'.pick')|0),P=null,E=[],SHOTS=[],ITEMS=[],PROPS=[],FXS=[],BUB=[],cam=0,camLock=null,wave=0,stage=0,S=null,score=0,lives=3,stop=0,shk=0,T=0,goT=0,bossE=null,lastHit=null,combo=0,comboT=0,stats=null,banner=null,flash=0,dim=0,clearT=0,layers=null,mode='story',vs=null,car=null;
const won=()=>store(GAME.id+'.champ');
const Y0=()=>SCR.VH-ART_H,sy=y=>Y0()+FLOOR+y;/* depth to screen */
const alive=e=>e.hp>0;

/* what you have picked up in Last One Standing. Empty everywhere else */
let mob=null,PK=null;const pk=(k,d)=>PK&&PK[k]!=null?PK[k]:d;

/* ---- people ---- */
const ATK={
 jab:{seq:[['jab',.12],['idle0',.08]],on:[0,.09],reach:30,dmg:6,kx:50},
 cross:{seq:[['cross',.14],['idle0',.09]],on:[0,.1],reach:33,dmg:7,kx:60},
 upper:{seq:[['upper0',.08],['upper',.2],['idle0',.1]],on:[.08,.2],reach:30,dmg:13,kx:150,up:190,kd:1},
 kick:{seq:[['kick0',.09],['kick',.17],['idle0',.09]],on:[.09,.22],reach:44,dmg:9,kx:130},
 round:{seq:[['kick0',.08],['kick',.22],['idle0',.12]],on:[.08,.24],reach:46,dmg:14,kx:230,up:130,kd:1},
 rush:{seq:[['dash',.34],['idle0',.1]],on:[0,.34],reach:32,dmg:14,kx:240,up:150,kd:1},
 jkick:{seq:[['jkick',9]],on:[0,9],reach:36,dmg:12,kx:170,up:110,kd:1,air:1},
 swing:{seq:[['over',.08],['swing',.18],['idle0',.1]],on:[.08,.2],reach:54,dmg:15,kx:170,up:80,kd:1}};
function person(c,x,y,team){return{c,x,y,z:0,vx:0,vz:0,dir:team?-1:1,hp:c.hp||100,max:c.hp||100,st:'idle',t:0,team,atk:null,hits:null,inv:0,cd:rand(.5,1.6),say:0,wp:null,uses:0,ph:Math.random()*9,flash:0,poise:c.boss?46:1,k:Math.random()}}
const set=(e,s)=>{e.st=s;e.t=0};
function swing(e,name,over){const a=Object.assign({},ATK[name],over||{});a.name=name;e.atk=a;e.hits=new Set();e.st='atk';e.t=0;if(e.team===0||e.c.boss)SFX.whoosh()}
function posOf(e){const w=e.c.spd||1;switch(e.st){case'grab':return e.t2>0?(e.kn?'knee':'swing'):'grab';case'held':return'hurt';case'block':return'block';case'idle':return(T*2.4+e.ph)%1<.5?'idle0':'idle1';case'walk':if(e.run)return'run'+(((T*13)|0)%6);return'walk'+(((e.ph+T*9*Math.max(.7,w))|0)%8);
  case'atk':{let t=e.t;for(const[s,d]of e.atk.seq){if(t<d)return s;t-=d}return'idle0'}case'wind':return e.c.held?'over':'wind';case'throw':return e.t<.12?'swing':'idle0';
  case'jump':return'jump';case'hurt':return'hurt';case'fall':return'fall';case'down':return'down';case'up':return'up';case'charge':return'dash';case'roar':case'special':return'roar';case'leap':return'jump';case'roll':return'roll'+Math.min(3,e.t/.09|0);case'win':return(T*4|0)%2?'win0':'win1';case'net':return'hurt'}return'idle0'}
let lastWord=0;function say(e,s,t){BUB.push({e,s,t:t||1.7})}

function hurt(e,by,a,dir){if(e.inv>0||e.st==='roll'||!alive(e)||e.st==='down'&&!a.floor||e.st==='gone')return false;
  let d=a.dmg;if(e.team===0)d*=pk('skin',1)*(mob?1+mob.n*.02+Math.max(0,mob.n-12)**2*.004:1)/(e.c.hpk||1);else if(!a.floor||a.name)d*=pk('pow',1)*(a.name==='throw'||a.name==='flying tourist'?pk('toss',1):1);
  /* guarding, in one-on-one fights */if(vs&&!a.breaks&&(e.st==='block'||(e.team===1&&(e.st==='idle'||e.st==='walk')&&Math.random()<.14+vs.i*.035))){e.hp=Math.max(1,e.hp-d*.15);e.x+=dir*7;e.dir=-dir;SFX.clank();float(e.x,sy(e.y)-84,'Blocked','#9fd8ff',14,.5);stop=.03;if(e.team===1){e.st='block';e.t=0}return true}
  if(by&&by.bud&&!by.human)d*=.7;if(e.st==='held'&&a.kd)for(const h of TEAM)if(h.hold===e){h.hold=null;set(h,'idle')}if(e.team===0&&e.hold){letgo(e)}e.hp-=d;e.flash=.09;const px=e.x+dir*-6,py=sy(e.y)-e.z-46-Math.random()*14;
  FXS.push({k:'pow',x:px,y:py,t:0,big:a.kd});burst(px,py,['#fff','#ffd23f','#ff8a3c'],a.kd?12:6,a.kd?150:95);(a.kd?SFX.heavy:SFX.hit)();
  stop=Math.max(stop,a.kd?.085:.045);if(a.kd&&e.team===1){cheer=1;if(by===P&&!vs&&T-(lastWord||0)>1.4&&Math.random()<.5){lastWord=T;float(px,py-22,pickOf(['Pow!','Wham!','Smack!','Bonk!']),'#ff8a3c',24,.55)}}if(!RM)shk=Math.max(shk,a.kd?5:2);
  if(e.team===0){if(!e.bud){combo=0;buzz(30)}e.gain=Math.min(100,e.gain+d*.7);if(Math.random()<.4)SFX.ow()}
  else{if(by&&by.bud)by.gain=Math.min(100,by.gain+(by.human?5.5:4));else if(by===P){combo++;comboT=1.6;stats.best=Math.max(stats.best,combo);P.gain=Math.min(100,P.gain+5.5);score+=Math.round(d*5*(1+Math.min(combo,20)*.05))}lastHit=e;e.seen=3}
  const dead=e.hp<=0,B=e.c.boss;let stag=true;if(B&&!dead){e.poise-=d;if(e.poise>0&&!a.breaks)stag=e.st!=='wind'&&e.st!=='charge'&&e.st!=='leap'&&e.st!=='roar'&&Math.random()<.25&&!a.kd;else e.poise=52}
  if(dead||(stag&&a.kd&&(!B||e.poise===52))){e.st='fall';e.t=0;e.dir=-dir;e.vx=dir*(a.kx||120)*(dead?1.25:1);e.vz=Math.max(a.up||110,dead?185:0);e.bowl=new Set([e]);if(dead)ko(e,by,a)}
  else if(stag){e.st='hurt';e.t=0;e.vx=dir*(a.kx||50);e.stun=e.team===0?.24:.34;if(e.team===1)e.dir=-dir}
  if(e.wp&&a.kd&&e.team===0){e.wp=null}return true}
function ko(e,by,a){e.hp=0;if(e.team===1){if(PK&&PK.snack)for(const h of TEAM)if(alive(h))h.hp=Math.min(100,h.hp+PK.snack);const pts=Math.round(e.c.pts*(1+Math.min(combo,20)*.05));score+=pts;stats.kos++;stats.how[a.tool||a.name||'fists']=(stats.how[a.tool||a.name||'fists']||0)+1;stats.who[e.c.n]=(stats.who[e.c.n]||0)+1;float(e.x,sy(e.y)-e.z-70,'+'+pts,'#fff',15);
    if(vs){stop=.4;flash=.5;SFX.crash();SHOTS=[]}else if(e.c.boss){stop=.35;flash=.5;SFX.crash();SHOTS=[];E.forEach(o=>{if(o!==e&&alive(o)){o.hp=1;hurt(o,null,{dmg:9,kx:160,up:180,kd:1},Math.sign(o.x-e.x)||1)}});bossE=null;clearT=2.6;P.inv=9;Music.stop()}}
  else if(e.bud){SFX.ow();e.wp=null;float(e.x,sy(e.y)-60,'Help me up!','#8ff0e0',15,1.4)}else if(vs){SFX.lose()}else{lives--;stats.lost++;SFX.lose()}
  /* the last one standing falls in slow motion */if(e.team===1&&!vs&&!RM&&!E.some(o=>o!==e&&alive(o)))slow=e.c.boss?.8:.4}

/* a swing lands on anyone in front, near the same depth */
function strike(e,dt){const a=e.atk;if(e.t<a.on[0]||e.t>a.on[1])return;const L=e.team===0?E:TEAM;
  for(const o of L){if(e.hits.has(o)||!alive(o))continue;const dx=(o.x-e.x)*e.dir;if(dx<-8||dx>a.reach+(o.c.b>1.2?9:4)+(e.team===0?pk('arm',0):0)||Math.abs(o.y-e.y)>13||Math.abs(o.z-e.z)>(a.air?62:44))continue;e.hits.add(o);
    if(hurt(o,e,a,e.dir)&&e.team===0&&a.tool&&e.wp&&--e.uses<=0){float(e.x,sy(e.y)-80,'Broke it!','#ff8a5c',14);burst(e.x+e.dir*20,sy(e.y)-46,['#d8a868','#fff'],10,120);e.wp=null}}
  if(e.team===0)for(const o of PROPS){if(o.dead||e.hits.has(o))continue;const dx=(o.x-e.x)*e.dir;if(dx<-10||dx>a.reach+8||Math.abs(o.y-e.y)>15||e.z>40)continue;e.hits.add(o);smash(o)}
  if(e.team===0&&car&&!car.dead&&!e.hits.has(car)){const dx=(car.x-e.x)*e.dir;if(dx>-62&&dx<a.reach+58){e.hits.add(car);bash(a.dmg)}}
  if(e.team===0)for(const s of SHOTS)if(s.team===1&&!s.gone&&Math.abs(s.y-e.y)<14&&(s.x-e.x)*e.dir>-4&&(s.x-e.x)*e.dir<a.reach+10){s.team=0;s.vx=e.dir*260;s.dmg=14;SFX.clank();float(s.x,sy(s.y)-60,'Returned!','#8ff0e0',14);score+=50}}
function smash(o,ch){o.dead=1;if(o.k.boom)boom(o,ch);SFX.crash();burst(o.x,sy(o.y)-14,o.k.cols,16,150);score+=25;stop=.04;const it=o.drop||pickOf(S.drops||GAME.drops);ITEMS.push({k:it,x:o.x,y:o.y,z:12,vz:120,t:0})}

/* a powder keg takes everyone near it along, other kegs too. It never hurts whoever hit it */
function boom(o,ch){SFX.slam();flash=Math.max(flash,.14);if(!RM)shk=Math.max(shk,7);FXS.push({k:'ring',x:o.x,y:o.y,t:0,r:84},{k:'pow',x:o.x,y:sy(o.y)-20,t:0,big:1});burst(o.x,sy(o.y)-20,['#fff','#ffd23f','#ff7a2a','#5a5460'],26,210);if(!ch)float(o.x,sy(o.y)-62,'Kaboom!','#ff8a3c',24,.7);
  for(const e of E)if(alive(e)&&Math.abs(e.x-o.x)<74&&Math.abs(e.y-o.y)<40)hurt(e,P,{dmg:26,kx:230,up:210,kd:1,breaks:1,floor:1,name:'keg'},Math.sign(e.x-o.x)||1);for(const q of PROPS)if(!q.dead&&q.k.boom&&Math.abs(q.x-o.x)<90)smash(q,1)}
/* something under the ship slaps the deck. The shadow shows where, and it flattens sailors just as happily as you */
let SLAPS=[],slapT=0;const SLAM=1.3;
function slapStep(dt){if(camLock!=null&&!clearT&&P.st!=='down'&&E.some(e=>alive(e)&&e.in)&&(slapT-=dt)<=0){slapT=rand(...S.slap);SLAPS.push({x:clamp(P.x+rand(-14,14),cam+30,cam+SCR.VW-30),t:0});SFX.warn()}
  for(const s of SLAPS){s.t+=dt;if(s.hit||s.t<SLAM)continue;s.hit=1;SFX.slam();SFX.wash();if(!RM)shk=8;burst(s.x,sy(20),['#fff','#8fd0e0','#5a8a9a'],12,150);burst(s.x,sy(66),['#fff','#8fd0e0','#5a8a9a'],12,150);let n=0;
    for(const e of[...E,...TEAM])if(alive(e)&&e.z<34&&Math.abs(e.x-s.x)<23&&hurt(e,e.team===1?P:null,{dmg:e.team===1?24:13,kx:150,up:210,kd:1,breaks:1,floor:1,name:'slap'},Math.sign(e.x-s.x)||1)&&e.team===1)n++;if(n)float(s.x,sy(0)-60,n>1?'Squished '+n+'!':'Squished!','#8ff0e0',20,.8);for(const o of PROPS)if(!o.dead&&Math.abs(o.x-s.x)<22)smash(o)}
  SLAPS=SLAPS.filter(s=>s.t<SLAM+1.15)}
/* x is the middle, y the rail it climbs over; k goes from 1 (standing up) to -1 (flat on the deck), q is how much of it is out */
function tentacle(g,x,y,k,q,t,len,wd){const n=28;for(const w of[0,1,2])for(let i=0;i<n;i++){const u=i/n;if(u>q)break;const h=u*len,b=Math.max(2,wd*(1-u*.78)),X=x+Math.sin(u*4.2+t*4)*(k>0?9:4)*u,Y=y-h*k-Math.sin(u*3.1416)*(1-Math.abs(k))*40,s=len/n+2;if(w===0){g.fillStyle='#1b1424';g.fillRect(X-b/2-2|0,Y-s|0,b+4|0,s+3|0)}else if(w===1){g.fillStyle='#8a4a9a';g.fillRect(X-b/2|0,Y-s+1|0,b|0,s+1|0);g.fillStyle='#b878c8';g.fillRect(X-b/2|0,Y-s+1|0,Math.max(1,b*.28)|0,s+1|0)}else if(i%2&&b>4){g.fillStyle='#ffc8d8';g.fillRect(X+b/2-3|0,Y-s/2-1|0,3,3)}}}
function drawSlaps(g,cx,top){for(const s of SLAPS){const X=s.x-cx|0,ry=sy(0)-30,t=s.t;if(!top){if(t<SLAM){const p=t/SLAM;g.fillStyle=`rgba(14,8,34,${.18+p*.32})`;g.fillRect(X-21,sy(0),42,DEEP+8);if((t*(6+p*10)|0)%2){g.fillStyle='#ff5d4a';for(let y=0;y<DEEP+6;y+=8){g.fillRect(X-22,sy(y)|0,2,5);g.fillRect(X+20,sy(y)|0,2,5)}}}
      if(t<SLAM-.14)tentacle(g,X,ry,1,Math.min(1,t/.45),t,128,19)}
    else if(t>=SLAM-.14){const f=clamp((t-SLAM+.14)/.14,0,1),out=t<SLAM+.4?1:Math.max(0,1-(t-SLAM-.4)/.7);if(out>0)tentacle(g,X,ry,1-2*f,out,t*(f<1?1:.4),116,19)}}}

function hero(dt){const e=P,c=e.c,sp=78*c.spd*pk('spd',1);if(PK&&PK.fuse&&alive(e))e.gain=Math.min(100,e.gain+PK.fuse*dt);e.inv-=dt;e.flash-=dt;e.mash=Math.max(0,(e.mash||0)-dt);if(e.chainT>0)e.chainT-=dt;else e.chain=0;
  if(e.gain>=100&&!e.full){e.full=1;SFX.pick()}if(e.gain<100)e.full=0;
  if(['fall','down','up','hurt','net'].includes(e.st)||state!=='play'){e.run=0;return physics(e,dt)}
  if(e.st==='grab')return grabbing(e,dt);
  if(e.st==='win'){e.t+=dt;return}
  const free=e.st==='idle'||e.st==='walk'||e.st==='block';
  if(vs){if(free&&IN.y>.6&&Math.abs(IN.x)<.75&&e.hp>0){if(e.st!=='block')set(e,'block')}else if(e.st==='block')set(e,'idle');if(free&&IN.y<-.65&&!e.upHeld){IN.hit.j=.1;e.upHeld=1}if(IN.y>-.4)e.upHeld=0}
  /* hold one way for a moment to break into a run */if(free&&Math.abs(IN.x)>.8&&Math.abs(IN.y)<.6&&Math.sign(IN.x)===e.dir){e.runT=(e.runT||0)+dt;if(e.runT>(vs?.3:.55))e.run=1}else if(free){e.runT=0;e.run=0}
  if((free||e.st==='jump')&&took('s')){if(e.gain>=100){special(e);return}SFX.warn()}
  /* pull up or down and jump to roll clear */if(e.st==='roll'){e.t+=dt;e.x+=e.rx*dt;e.y+=e.ry*dt;if(e.t>.36){set(e,'idle');e.rcd=.22;burst(e.x,sy(e.y),['#e9dcc0'],3,40)}return bounds(e)}e.rcd=Math.max(0,(e.rcd||0)-dt);
  if(free&&!vs&&Math.abs(IN.y)>.5&&IN.hit.j>0&&!e.rcd){IN.hit.j=0;set(e,'roll');e.inv=Math.max(e.inv,.34);e.ry=Math.sign(IN.y)*118;e.rx=Math.abs(IN.x)>.3?Math.sign(IN.x)*105*c.spd:0;if(e.rx)e.dir=Math.sign(e.rx);SFX.whoosh();burst(e.x,sy(e.y),['#e9dcc0'],4,50);return}
  if(e.st==='special'){e.t+=dt;if(e.t>.62){set(e,'idle')}return physics(e,dt)}
  /* attacks */
  const pp=IN.hit.p>0||(IN.hold.p&&free&&e.mash<=0),kk=IN.hit.k>0||(IN.hold.k&&free&&e.mash<=0);
  if(e.st==='jump'&&(pp||kk)){IN.hit.p=IN.hit.k=0;swing(e,'jkick',{dmg:12*c.pow});e.atk.inair=1}
  else if(free&&e.run&&pp&&!e.wp){IN.hit.p=0;swing(e,'rush',{dmg:14*c.pow});e.run=0;e.runT=0;SFX.jump();e.mash=.3}
  else if(free&&e.run&&kk){IN.hit.k=0;e.st='jump';e.t=0;e.vz=190;e.z=1;e.vx=e.dir*sp*1.9;swing(e,'jkick',{dmg:14*c.pow});e.atk.inair=1;e.vz=190;e.run=0;e.runT=0}
  else if(free&&(pp||kk)){IN.hit[pp?'p':'k']=0;aim(e);if(pp&&e.wp){swing(e,'swing',{dmg:16*c.pow,reach:e.wp==='knife'?40:58,tool:e.wp})}
    else if(pp){e.chain=(e.chain||0)+1;const n=e.chain%4;swing(e,n===0?'upper':n===2?'cross':'jab');e.atk.dmg*=c.pow}
    else{const n=e.chain||0;swing(e,n>=2?'round':'kick');e.atk.dmg*=c.pow;e.chain=n>=2?0:n+1}e.chainT=.75;e.mash=.16}
  else if(free&&took('j')){e.st='jump';e.t=0;e.vz=255;e.z=1;e.vx=IN.x*sp*(e.run?1.8:1.15);e.long=e.run;SFX.jump()}
  if(e.st==='atk'&&e.z<=0&&!e.atk.inair){e.t+=dt;strike(e,dt);const L=e.atk.seq.reduce((a,b)=>a+b[1],0);const early=L-.09;if(e.t>=L||(e.t>early&&(IN.hit.p>0||IN.hit.k>0)))set(e,'idle');e.x+=e.dir*(e.atk.name==='rush'&&e.t<.34?215:e.t<.08?46:0)*dt;return bounds(e)}
  if(e.z>0||e.st==='jump'||(e.atk&&e.atk.inair&&e.st==='atk')){e.t+=dt;if(e.st==='atk')strike(e,dt);e.vz-=640*dt;e.z+=e.vz*dt;e.x+=(e.vx=lerp(e.vx,IN.x*sp*(e.long?1.8:1.15),dt*(e.atk&&e.atk.inair?1:3)))*dt;if(!vs)e.y+=IN.y*40*dt;if(e.z<=0){e.z=0;set(e,'idle');burst(e.x,sy(e.y),['#e9dcc0'],4,40)}return bounds(e)}
  if(e.st==='block')return bounds(e);if(Math.abs(IN.x)>.12||(!vs&&Math.abs(IN.y)>.12)){if(e.st!=='walk')set(e,'walk');e.x+=IN.x*sp*(e.run?1.6:1)*dt;if(!vs)e.y+=IN.y*sp*.66*dt;if(e.run&&T%.11<dt)burst(e.x-e.dir*8,sy(e.y),['#e9dcc0'],1,30);if(tryGrab(e,dt))return;if(Math.abs(IN.x)>.15)e.dir=IN.x>0?1:-1}else if(e.st!=='idle')set(e,'idle');bounds(e);
  for(let i=ITEMS.length;i--;){const o=ITEMS[i];if(o.z>14||Math.abs(o.x-e.x)>17||Math.abs(o.y-e.y)>11)continue;const I=GAME.items[o.k];if(e.bud&&!e.human&&(!I.heal||e.hp>35||P.hp<60))continue;if(I.heal){if(e.hp>=100&&!I.gain)continue;e.hp=Math.min(100,e.hp+I.heal);if(I.gain)e.gain=Math.min(100,e.gain+I.gain);SFX.eat();float(e.x,sy(e.y)-84,I.n,'#8ff06a',15);stats.ate++}else{if(e.wp)continue;e.wp=o.k;e.uses=(I.uses||6)*pk('uses',1);SFX.pick();float(e.x,sy(e.y)-84,I.n+'!','#ffd23f',15)}score+=50;ITEMS.splice(i,1)}}
/* walk into somebody and you've got them: punch to knee, kick (or the third knee) to throw */
function tryGrab(e,dt){if(e.wp||e.run)return false;for(const o of E){if(!alive(o)||(o.c.boss&&!vs)||!['idle','walk','hurt','block'].includes(o.st))continue;const dx=(o.x-e.x)*e.dir;if(dx<-3||dx>20||Math.abs(o.y-e.y)>8||IN.x*e.dir<.3)continue;e.push=(e.push||0)+dt;if(e.push<.13)return false;e.push=0;e.hold=o;e.knees=0;e.t2=0;set(e,'grab');set(o,'held');o.in=1;o.go=0;o.dir=-e.dir;SFX.pick();return true}e.push=0;return false}
function letgo(e){const o=e.hold;e.hold=null;if(o&&o.st==='held'){set(o,'idle');o.cd=.5}}
function grabbing(e,dt){const o=e.hold;e.t+=dt;e.t2=Math.max(0,(e.t2||0)-dt);if(!o||o.st!=='held'||!alive(o)){if(e.t2<=0){e.hold=null;set(e,'idle')}return}
  o.x=e.x+e.dir*20;o.y=e.y-.5;const lim=camLock!=null?camLock:cam;if(o.x<lim+8||o.x>cam+SCR.VW-8){e.x-=e.dir*30*dt}
  const toss=()=>{IN.hit.p=IN.hit.k=0;const d=Math.abs(IN.x)>.3?Math.sign(IN.x):e.dir;e.dir=d;o.x=e.x+d*14;e.kn=0;e.t2=.26;e.hold=null;hurt(o,P,{dmg:15*e.c.pow,kx:300,up:200,kd:1,breaks:1,name:'throw'},d);SFX.whoosh();e.atk={inair:0,seq:[['swing',.26]],on:[9,9],name:'none'};e.hits=new Set();e.st='atk';e.t=0};
  if(e.t2<=0){if(took('k')||took('j'))return toss();if(took('p')){if(++e.knees>=3)return toss();e.kn=1;e.t2=.2;o.hp-=7*e.c.pow;o.flash=.09;combo++;comboT=1.6;stats.best=Math.max(stats.best,combo);e.gain=Math.min(100,e.gain+5);score+=40;SFX.hit();stop=.05;FXS.push({k:'pow',x:o.x-e.dir*4,y:sy(o.y)-38,t:0});lastHit=o;o.seen=3;if(o.hp<=0){o.hp=1;return toss()}}}
  if(e.t>1.7)toss()}
/* small thumb help: turn to, and line up with, the closest target */
function aim(e){let b=null,bd=1e9;for(const o of E){if(!alive(o)||o.st==='down')continue;const dx=o.x-e.x,ax=Math.abs(dx),ay=Math.abs(o.y-e.y);if(ax>56||ay>26)continue;const back=Math.sign(dx)!==e.dir;if(back&&Math.sign(IN.x)===e.dir&&Math.abs(IN.x)>.4)continue;const d=ax+ay*2+(back?30:0);if(d<bd){bd=d;b=o}}if(b){if(Math.abs(b.x-e.x)>4)e.dir=b.x>e.x?1:-1;e.y+=clamp(b.y-e.y,-9,9)}}
function bounds(e){if(vs)e.y=44;e.y=clamp(e.y,2,DEEP-4);if(e.team===0){const r=camLock!=null?camLock+SCR.VW:S.len;e.x=clamp(e.x,cam+12,Math.min(r,cam+SCR.VW)-12)}else if(e.in)e.x=clamp(e.x,cam+10,cam+SCR.VW-10)}
function physics(e,dt){e.t+=dt;
  if(e.st==='hurt'){e.x+=e.vx*dt;e.vx*=1-7*dt;if(e.z>0){e.vz-=640*dt;e.z=Math.max(0,e.z+e.vz*dt)}if(e.t>e.stun)set(e,'idle')}
  else if(e.st==='net'){if(e.t>2.6)set(e,'idle')}
  else if(e.st==='fall'){e.vz-=620*dt;e.z+=e.vz*dt;e.x+=e.vx*dt;/* a flying body takes out whoever it lands on */if(e.team===1&&Math.abs(e.vx)>90)for(const o of E)if(!e.bowl.has(o)&&alive(o)&&o.st!=='fall'&&Math.abs(o.x-e.x)<20&&Math.abs(o.y-e.y)<13&&e.z<60){e.bowl.add(o);if(hurt(o,P,{dmg:8,kx:110,up:110,kd:1,name:'flying tourist'},Math.sign(e.vx)))float(o.x,sy(o.y)-80,'Strike!','#8ff0e0',15)}
    if(e.z<=0){e.z=0;if(e.vz<-150){e.vz*=-.32;e.vx*=.5;SFX.hit();burst(e.x,sy(e.y),['#e9dcc0','#fff'],6,70)}else{set(e,'down');e.vx=0}}}
  else if(e.st==='down'){if(e.t>(e.hp>0?.55:1)){if(e.hp>0)set(e,'up');else if(e.team===1&&!vs)e.st='gone';else if(vs)e.t=.9;else if(e.bud){/* stand next to a knocked-out buddy to get them up sooner */const h=TEAM[0];if(alive(h)&&Math.abs(h.x-e.x)<26&&Math.abs(h.y-e.y)<16)e.t+=dt*4;if(e.t>7){e.hp=60;e.inv=1.6;set(e,'up');SFX.eat()}}else if(lives>0)revive();else over()}}
  else if(e.st==='up'){if(e.t>.28){set(e,'idle');if(e.team===0)e.inv=Math.max(e.inv,1.1);else e.cd=Math.max(e.cd,.6)}}
  bounds(e)}
function revive(){P.hp=100;P.gain=100;set(P,'idle');P.inv=2.5;P.z=0;FXS.push({k:'ring',x:P.x,y:P.y,t:0,r:130});SFX.slam();E.forEach(o=>{if(alive(o)&&!o.c.boss&&Math.abs(o.x-P.x)<130)hurt(o,null,{dmg:4,kx:190,up:150,kd:1},Math.sign(o.x-P.x)||1)});float(P.x,sy(P.y)-90,GAME.again,'#ffd23f',18,1.3)}

/* ---- specials ---- */
function special(e){e.gain=0;set(e,'special');e.inv=1;flash=.18;banner={s:e.c.spn||GAME.sp[e.c.sp],t:1.1,small:1};shk=RM?0:6;const all=(f)=>E.filter(alive).forEach(f),pw=e.c.pow,hit=(o,d,x)=>hurt(o,P,Object.assign({dmg:d*pw,kx:220,up:200,kd:1,breaks:1,floor:1,name:e.c.sp},x||{}),Math.sign(o.x-e.x)||e.dir);
  const k=e.c.sp;
  if(k==='gator'){SFX.squawk();SHOTS.push({k:'gator',team:0,x:e.x,y:e.y,z:30,vx:e.dir*250,dmg:30*pw,pierce:1,spin:700,wide:26,hit:new Set(),t:0,kd:1,name:k})}
  if(k==='gust'){SFX.wash();for(let i=0;i<34;i++)FXS.push({k:'wind',x:e.x+e.dir*rand(0,60),y:rand(0,DEEP),z:rand(5,80),d:e.dir,t:-i*.012});all(o=>{if((o.x-e.x)*e.dir>-10)hit(o,22,{kx:330,up:160})})}
  if(k==='wave'){SFX.wash();FXS.push({k:'wave',x:cam-60,t:0,hit:new Set(),pw})}
  if(k==='quake'||k==='horn'){(k==='horn'?SFX.fog:SFX.slam)();for(let i=0;i<3;i++)FXS.push({k:'ring',x:e.x,y:e.y,t:-i*.1,r:150});all(o=>{if(Math.abs(o.x-e.x)<(k==='horn'?190:125))hit(o,k==='horn'?27:33)})}
  if(k==='net'){SFX.whoosh();FXS.push({k:'net',x:e.x+e.dir*66,y:e.y,t:0});all(o=>{if(Math.abs(o.x-e.x-e.dir*66)<78&&Math.abs(o.y-e.y)<60){if(o.c.boss){hit(o,34);return}hurt(o,P,{dmg:14*pw,kx:0,name:k},e.dir);if(alive(o)){set(o,'net')}}})}
  if(k==='shells'){for(let i=0;i<9;i++)SHOTS.push({k:'shell',team:0,x:e.x,y:e.y,z:44,vx:(i%3===2?-1:1)*e.dir*rand(210,270),vy:(i-4)*15,dmg:15*pw,spin:900,hit:new Set(),pierce:1,t:0,kd:1,wide:10,name:k});SFX.clank()}
  if(k==='volley'){for(let i=0;i<7;i++)SHOTS.push({k:e.c.vk,team:0,x:e.x,y:e.y,z:44,vx:(i%3===2?-1:1)*e.dir*rand(210,270),vy:(i-3)*18,dmg:18*pw,spin:700,hit:new Set(),pierce:1,t:0,kd:1,wide:12,name:e.c.vk});SFX.whoosh()}
  if(k==='birds'){SFX.squawk();const L=E.filter(alive);for(let i=0;i<7;i++){const o=L.length?L[i%L.length]:null;SHOTS.push({k:'pelican',team:0,dive:1,x:cam-30-i*26,y:o?o.y:rand(10,70),z:170,tx:o?o:null,vx:0,dmg:17*pw,hit:new Set(),pierce:1,t:-i*.09,kd:1,wide:16,name:k})}}
  if(!E.some(alive))score+=0}

/* ---- a real second player can take the buddy over: a second controller, or the other half of the keyboard ---- */
const P2={src:null,x:0,y:0,hold:{},hit:{},quiet:0,main:null,other:-99,prev:{},keys:{}};
const open2=()=>state==='play'&&mode!=='vs'&&TEAM.length>1&&$('ov').hidden&&!PAUSE.on;
const press2=b=>{if(!P2.hold[b])P2.hit[b]=.16;P2.hold[b]=true};
function join2(src){P2.src=src;P2.quiet=0;P2.x=P2.y=0;P2.hold={};P2.hit={};P2.keys={};const b=TEAM[1];b.human=1;b.runT=b.run=0;dispatchEvent(new Event('blur'));SFX.win();buzz(30);if(alive(b))float(b.x+20,sy(b.y)-74,'Player 2 is in!','#8ff0e0',20,1.6);P2.help=src==='keys'?9:0}
function leave2(){if(P2.src==null)return;P2.src=null;P2.x=P2.y=0;P2.hold={};P2.hit={};P2.keys={};const b=TEAM[1];if(b){b.human=0;float(b.x+20,sy(b.y)-74,'The computer takes over','#8ff0e0',15,1.6)}}
/* the site turns every controller into key presses for player one, so it must not see the one player two is holding */
if(navigator.getGamepads){const all=navigator.getGamepads.bind(navigator),hide=i=>open2()&&(P2.src===i||(P2.main!=null?P2.main!==i:T-P2.other<8));P2.pads=()=>{try{return[...all()].filter(Boolean)}catch(e){return[]}};
  try{navigator.getGamepads=()=>{let l;try{l=[...all()]}catch(e){return[]}return l.map(g=>g&&hide(g.index)?null:g)}}catch(e){}}
function pads2(dt){if(!P2.pads)return;const L=P2.pads(),on=open2(),down=g=>g.buttons.some(b=>b.pressed);
  if(P2.main!=null&&!L.some(g=>g.index===P2.main))P2.main=null;if(typeof P2.src==='number'&&!L.some(g=>g.index===P2.src))leave2();
  for(const g of L){const d=down(g),was=P2.prev[g.index];P2.prev[g.index]=d;if(!d||was)continue;if(!on){if(g.index!==P2.src)P2.main=g.index}else if(P2.src==null){if(P2.main==null&&T-P2.other>=8)P2.main=g.index;else if(g.index!==P2.main)join2(g.index)}}
  if(on&&typeof P2.src==='number'){const g=L.find(g=>g.index===P2.src),b=i=>g.buttons[i]&&g.buttons[i].pressed,ax=v=>Math.abs(v||0)>.28?v:0;P2.x=(b(15)?1:0)-(b(14)?1:0)||ax(g.axes[0]);P2.y=(b(13)?1:0)-(b(12)?1:0)||ax(g.axes[1]);PADMAP.forEach(([i,k])=>{if(b(i))P2.now=(P2.now||{}),P2.now[k]=1});for(const k of['p','k','j','s'])if(P2.now&&P2.now[k])press2(k);else P2.hold[k]=false;P2.now=null;if(b(9)&&!P2.start){const q=$('pauseB');q&&!q.hidden?q.click():PAUSE.set()}P2.start=b(9)}
  if(on&&P2.src!=null){P2.quiet=P2.x||P2.y||Object.values(P2.hold).some(Boolean)?0:P2.quiet+dt;if(P2.quiet>25)leave2()}}
const PADMAP=[[2,'p'],[1,'k'],[0,'j'],[3,'s'],[5,'s']];
const KEY2={Comma:'p',Numpad1:'p',Period:'k',Numpad2:'k',Slash:'j',Numpad0:'j',ShiftRight:'s',Numpad3:'s'},KEY1={KeyF:'p',KeyG:'k',KeyH:'j',KeyT:'s'};
for(const n of['pointerdown','keydown'])addEventListener(n,e=>{if(e.isTrusted&&state==='play')P2.other=T},true);
for(const dn of[1,0])addEventListener(dn?'keydown':'keyup',e=>{if(!e.isTrusted||e.metaKey||e.ctrlKey||e.altKey)return;const c=e.code,k=KEY2[c],eat=()=>{e.preventDefault();e.stopImmediatePropagation()};
  if(dn&&k&&!e.repeat&&P2.src==null&&open2()){join2('keys')}
  if(P2.src!=='keys'||!open2())return;
  if(k){dn?press2(k):P2.hold[k]=false;eat()}
  else if(/^Arrow/.test(c)){P2.keys[c]=dn;P2.x=(P2.keys.ArrowRight?1:0)-(P2.keys.ArrowLeft?1:0);P2.y=(P2.keys.ArrowDown?1:0)-(P2.keys.ArrowUp?1:0);eat()}
  else if(KEY1[c]){const b=KEY1[c];if(dn){if(!IN.hold[b])IN.hit[b]=.16;IN.hold[b]=true}else IN.hold[b]=false;eat()}},true);
addEventListener('blur',()=>{P2.x=P2.y=0;P2.hold={};P2.keys={}});
/* run the second player's presses through the same moves */
function second(b,dt){const o={x:IN.x,y:IN.y,hold:IN.hold,hit:IN.hit};IN.x=P2.x;IN.y=P2.y;IN.hold=P2.hold;IN.hit=P2.hit;for(const k in P2.hit)P2.hit[k]-=dt;/* mash to get up sooner */if(!alive(b)&&b.st==='down'&&(took('p')||took('k')))b.t+=.35;asHero(b,()=>hero(dt));IN.x=o.x;IN.y=o.y;IN.hold=o.hold;IN.hit=o.hit}

/* ---- a buddy: decides where to go and what to press, then plays by the same rules as you ---- */
const CHAT=['I got this one.','Behind you!','You owe me lunch.','Was that a tooth?','Good hit!','Meet you at the truck.'];
function buddy(b,dt){const me=TEAM[0],o={x:IN.x,y:IN.y,hold:IN.hold,hit:IN.hit};IN.x=IN.y=0;IN.hold={};IN.hit={};b.ai=(b.ai||0)-dt;b.talk=(b.talk==null?6:b.talk)-dt;
  let t=null,bd=1e9;for(const q of E){if(!alive(q)||!q.in||q.st==='down'||q.st==='fall')continue;const d=Math.abs(q.x-b.x)+Math.abs(q.y-b.y)*1.6+(Math.abs(q.x-me.x)<34&&E.length>1?36:0)-(q===b.on?14:0);if(d<bd){bd=d;t=q}}b.on=t;
  const run=(x,y,near)=>{const dx=x-b.x,dy=y-b.y;if(Math.abs(dx)>near)IN.x=clamp(dx/14,-1,1);if(Math.abs(dy)>3)IN.y=clamp(dy/8,-1,1)};
  const bad=SLAPS.find(q=>!q.hit&&Math.abs(q.x-b.x)<32),wind=E.find(q=>q.st==='wind'&&q.tg===b&&q.t>.12&&Math.abs(q.x-b.x)<70&&Math.abs(q.y-b.y)<16);
  if(bad)IN.x=b.x<bad.x?-1:1;
  else if(wind&&wind.sawBy!==wind.next){wind.sawBy=wind.next;if(Math.random()<.4){IN.y=b.y>DEEP/2?-1:1;IN.hit.j=.16}}
  else if(t){const s=Math.sign(t.x-b.x)||1,gap=Math.abs(t.x-b.x),dy=Math.abs(t.y-b.y);if(gap<36&&dy<9){if(b.ai<=0){const near=E.filter(q=>alive(q)&&Math.abs(q.x-b.x)<110).length;if(b.gain>=100&&(near>1||t.c.boss))IN.hit.s=.16;else{IN.hit[Math.random()<.74?'p':'k']=.16;b.hitsN=(b.hitsN||0)+1}b.ai=b.hitsN%5===0?rand(.5,1):rand(.2,.36)}if(gap<14)IN.x=-s*.28}else run(t.x-s*27,t.y,5)}
  else{const dx=me.x-b.x;run(me.x-(me.dir||1)*36,clamp(me.y+(me.y>DEEP/2?-20:20),6,DEEP-8),16);if(Math.abs(dx)<60)IN.x*=.7;if(b.talk<=0&&!BUB.length&&state==='play'){say(b,pickOf(CHAT));b.talk=rand(14,26)}}
  asHero(b,()=>hero(dt));IN.x=o.x;IN.y=o.y;IN.hold=o.hold;IN.hit=o.hit}

/* ---- foes ---- */
/* with two of you, each foe picks somebody and sticks with them for a bit */
function foe(e,dt){if(TEAM.length<2)return foeRun(e,dt);e.tgT=(e.tgT||0)-dt;if(!e.tg||(e.tgT<=0&&!['wind','atk','charge','leap','held'].includes(e.st))||!alive(e.tg)){e.tgT=rand(1.6,3);const L=TEAM.filter(alive);e.tg=L.length<2?L[0]||TEAM[0]:Math.abs(L[0].x-e.x)*(.6+Math.random()*.7)<=Math.abs(L[1].x-e.x)?L[0]:L[1]}asHero(e.tg,()=>foeRun(e,dt))}
function foeRun(e,dt){const c=e.c;e.flash-=dt;e.inv-=dt;e.cd-=dt;e.say-=dt;e.seen=(e.seen||0)-dt;if(!e.in&&e.x>cam+14&&e.x<cam+SCR.VW-14)e.in=1;
  if(['hurt','fall','down','up','net'].includes(e.st))return physics(e,dt);if(e.st==='held')return;if(e.st==='block'){e.t+=dt;if(e.t>.3)set(e,'idle');return}if(state!=='play'){if(e.st!=='win')e.st='idle';return}
  const dx=P.x-e.x,dy=P.y-e.y,ax=Math.abs(dx),face=dx>0?1:-1,ok=alive(P)&&P.st!=='down'&&P.st!=='fall'&&state==='play';e.t+=dt;
  if(e.st==='atk'){strike(e,dt);if(e.t>=e.atk.seq.reduce((a,b)=>a+b[1],0)){if(e.chainN>0&&e.nextHit&&vs){e.dir=face;return e.nextHit()}set(e,'idle');e.cd=(c.boss?rand(.35,.8):rand(.8,1.9))*GAME.pace(stage)}return}
  if(e.st==='wind'){e.dir=e.lock?e.dir:face;if(e.t>e.wt){e.next()}return}
  if(e.st==='throw'){if(e.t>.34)set(e,'idle');return}
  if(e.st==='roar'){if(e.t>.7)set(e,'idle');return}
  if(e.st==='charge'){e.x+=e.dir*(245)*dt;if(e.t%.06<dt)burst(e.x-e.dir*10,sy(e.y),['#e9dcc0','#fff'],2,50);strike(e,dt);if(e.t>1.05||(e.dir>0?e.x>cam+SCR.VW-14:e.x<cam+14)){set(e,'idle');e.cd=.8}return bounds(e)}
  if(e.st==='leap'){const p=e.t/.8;e.x=lerp(e.lx,e.tx,p);e.y=lerp(e.ly,e.ty,p);e.z=Math.sin(Math.min(1,p)*Math.PI)*120;if(p>=1){e.z=0;SFX.slam();if(!RM)shk=8;FXS.push({k:'ring',x:e.x,y:e.y,t:0,r:78,bad:1});for(const h of TEAM)if(h.z<14&&Math.abs(h.x-e.x)<66&&Math.abs(h.y-e.y)<40)hurt(h,e,{dmg:c.dmg*1.1,kx:200,up:170,kd:1},Math.sign(h.x-e.x)||1);set(e,'idle');e.cd=.9}return}
  if(!ok){wander(e,dt,e.x<P.x?P.x-70-e.k*50:P.x+70+e.k*50,e.k*DEEP);return}
  const busy=E.filter(o=>o!==e&&(o.st==='atk'||o.st==='wind'||o.go)&&alive(o)).length,cap=c.boss?9:GAME.cap(stage,wave)+(TEAM.length>1?1:0);
  if(e.cd<=0&&e.in){
    if(c.boss){const near=ax<c.reach+4&&Math.abs(dy)<12;if(near&&Math.random()<.6){tele(e,.38,()=>hitWith(e));return}
      e.mi=(e.mi||0);const m=c.moves[e.mi%c.moves.length];
      if(m==='charge'){if(Math.abs(dy)>9)return wander(e,dt,e.x,P.y);e.mi++;tele(e,.55,()=>{swing(e,'cross',{seq:[['dash',9]],on:[0,9],reach:26,dmg:c.dmg,kx:220,up:150,kd:1});set(e,'charge')},1);return}
      if(m==='volley'){e.mi++;e.shots=stage>1?4:3;const go=()=>{lob(e,vs?0:(e.shots%2?1:-1)*(e.shots*9));set(e,'throw');if(--e.shots>0){e.st='wind';e.t=0;e.wt=.22;e.next=go}else e.cd=.9};tele(e,.5,go);return}
      if(m==='slam'){e.mi++;tele(e,.45,()=>{e.lx=e.x;e.ly=e.y;e.tx=P.x;e.ty=P.y;set(e,'leap');SFX.jump();FXS.push({k:'mark',x:e.tx,y:e.ty,t:0})});return}
      if(m==='combo'){if(ax>c.reach){e.go=1;e.mi++;return}e.mi++;let n=3;const go=()=>{hitWith(e);e.atk.kd=n===1?1:0;e.atk.kx=n===1?170:30;const at=e.atk;at.seq=[['cross',.1],['idle0',.05]];if(n===1)at.seq=[['upper0',.08],['upper',.2]],at.on=[.08,.2];n--;e.chainN=n;e.nextHit=go};tele(e,.3,go);return}
      if(m==='summon'){e.mi++;if(E.filter(alive).length<4){set(e,'roar');SFX.squawk();say(e,pickOf(c.say));c.adds.forEach((a,i)=>spawn(a,i%2?1:-1));e.cd=1.4}return}
      e.mi++;e.go=1}
    else if(c.throws&&ax>60&&ax<190&&Math.abs(dy)<9&&busy<cap){tele(e,.5,()=>{lob(e,0);set(e,'throw');e.cd=rand(1.6,2.8)*GAME.pace(stage)});return}
    else if(busy<cap)e.go=1}
  if(e.go){if(ax<=c.reach&&ax>3&&Math.abs(dy)<9){e.go=0;tele(e,c.boss?.4:lerp(.5,.36,Math.min(1,stage/2)),()=>hitWith(e));return}
    e.goT=(e.goT||0)+dt;if(e.goT>4){e.go=0;e.goT=0;e.cd=.6}
    wander(e,dt,P.x-face*(c.reach-7),P.y,1)}
  else{let side=e.k>.5?1:-1;const r=c.throws?105:62+e.k*34,lo=cam+18,hi=cam+SCR.VW-18;if(P.x+side*r>hi+14)side=-1;else if(P.x+side*r<lo-14)side=1;wander(e,dt,clamp(P.x+side*r,lo,hi),clamp(P.y+Math.sin(T*.7+e.ph)*34,4,DEEP-6))}
  if(e.say<=0&&Math.random()<dt*.09&&BUB.length<1&&e.in){say(e,pickOf(c.say));e.say=7}}
function hitWith(e){const c=e.c;swing(e,c.atk,{reach:c.reach+6,dmg:c.dmg,kx:c.boss?170:80,kd:c.boss||c.atk==='upper'||c.atk==='swing'?1:0,up:c.boss?130:90});if(!c.boss)e.atk.on=e.atk.on.slice()}
function tele(e,t,next,lock){set(e,'wind');e.wt=t*GAME.pace(stage);e.next=next;e.lock=lock;if(lock)e.dir=P.x>e.x?1:-1;SFX.warn()}
function lob(e,dy){SFX.whoosh();e.dir=P.x>e.x?1:-1;SHOTS.push({k:e.c.throws,team:1,x:e.x+e.dir*18,y:clamp(e.y+(e.c.boss?dy:0),2,DEEP),z:46,vx:e.dir*(e.c.boss?170:150),dmg:e.c.dmg*.8,spin:e.c.throws==='knife'?0:600,t:0,wide:9,hit:new Set()})}
function wander(e,dt,tx,ty,fast){let vx=clamp((tx-e.x)/12,-1,1),vy=clamp((ty-e.y)/8,-1,1);for(const o of E)if(o!==e&&alive(o)){const ox=e.x-o.x,oy=e.y-o.y;if(Math.abs(ox)<22&&Math.abs(oy)<12){vx+=ox/22*.8||.1;vy+=oy>0?.6:-.6}}const s=62*(e.c.spd||1)*(fast?1.18:.85);e.x+=vx*s*dt;e.y=clamp(e.y+vy*s*.62*dt,2,DEEP-4);const mv=Math.abs(vx)+Math.abs(vy)>.25;if(mv&&e.st!=='walk')e.st='walk';if(!mv)e.st='idle';e.dir=P.x>e.x?1:-1}
function spawn(id,side,dly){const c=FOES[id];const e=person(c,side>0?cam+SCR.VW+24+rand(0,30):cam-24-rand(0,30),rand(8,DEEP-10),1);e.max=e.hp=Math.round(c.hp*GAME.tough(stage)*(mob?1+mob.n*.035+Math.max(0,mob.n-12)**2*.003:1)*(TEAM.length>1?c.boss?1.35:1.2:1));if(c.boss){e.y=DEEP/2;e.cd=1.6;bossE=e}E.push(e);return e}

/* ---- run of play ---- */
/* you, and whoever you brought */
function crew(){const c=CAST[pick];P=person(c,40,DEEP*.55,0);P.max=100;P.hp=100;P.gain=30;P.chain=0;TEAM=[P];if(bud>=0&&bud!==pick&&has(bud)){const b=person(CAST[bud],16,DEEP*.25,0);b.max=b.hp=100;b.gain=0;b.chain=0;b.bud=1;b.human=P2.src!=null?1:0;TEAM.push(b)}else P2.src=null;P2.quiet=0;P2.hold={};P2.hit={}}
function begin(n){mode='story';mob=PK=null;vs=null;car=null;stage=n;S=STAGES[n];closePanel();crew();E=[];SHOTS=[];ITEMS=[];FXS=[];BUB=[];PT.length=FL.length=0;SLAPS=[];slapT=S.slap?S.slap[0]*.7:0;cam=0;camLock=null;wave=0;bossE=null;lastHit=null;combo=0;clearT=0;stats={kos:0,best:0,ate:0,how:{},who:{},t:0,lost:0};slow=cheer=0;
  const R=rng(n*77+5);PROPS=[];for(let x=210;x<S.len-120;x+=130+R()*110)PROPS.push({k:GAME.props[S.props[(R()*S.props.length)|0]],x,y:R()<.6?4+R()*14:DEEP-22+R()*14});
  build();state='play';goT=4;banner={s:S.name,sub:S.sub,t:2.4};Music.play(S.song);SFX.go();IN.hit={};warm()}
/* draw the sprites this stage needs a few at a time, so the first punch never stutters */
/* get every pose ready before it is needed, the hero and the first crowd first. Stage one is prepared while the menu is up */
function warm(st){const ids=[];(st||S).waves.forEach(w=>w.l.forEach(i=>ids.includes(i)||ids.push(i)));const q=[];[CAST[pick],...(bud>=0&&bud!==pick?[CAST[bud]]:[]),...ids.map(i=>FOES[i])].forEach(c=>Object.keys(POSE).forEach(p=>(c===CAST[pick]||c===CAST[bud]||!p.startsWith('roll'))&&q.push(()=>sprite(c,p,c.held||null))));warmUp(q,1)}
function step(dt){T+=dt;tickInput(dt);if(stop>0){stop-=dt;return}if(slow>0){slow-=dt;dt*=.38}cheer=Math.max(0,cheer-dt*.8);if(state==='play')stats.t+=dt;hero(dt);if(TEAM[1])(TEAM[1].human?second:buddy)(TEAM[1],dt);for(const e of E)if(e.st!=='gone')foe(e,dt);E=E.filter(e=>e.st!=='gone');
  if(comboT>0){comboT-=dt;if(comboT<=0)combo=0}
  /* shots */for(const s of SHOTS){s.t+=dt;if(s.t<0)continue;if(s.dive){const tx=s.tx?s.tx.x:cam+SCR.VW/2;s.x+=300*dt;s.z=Math.max(24,170-Math.max(0,1-Math.abs(tx-s.x)/120)*146)}else{s.x+=s.vx*dt;if(s.vy)s.y=clamp(s.y+s.vy*dt,2,DEEP)}
    for(const o of(s.team===0?E:TEAM)){if(!alive(o)||s.hit.has(o)||s.gone)continue;if(Math.abs(o.x-s.x)<s.wide+8&&Math.abs(o.y-s.y)<(s.pierce?20:11)&&o.z<s.z+4&&s.z-o.z<82){s.hit.add(o);if(hurt(o,s.team===0?P:null,{dmg:s.dmg,kx:s.kd?220:70,up:s.kd?190:0,kd:s.kd,breaks:s.kd&&s.pierce,name:s.name||'returned mail'},Math.sign(s.vx)||1)&&!s.pierce)s.gone=1}}
    if(s.pierce)for(const o of PROPS)if(!o.dead&&Math.abs(o.x-s.x)<20&&Math.abs(o.y-s.y)<20)smash(o)}
  SHOTS=SHOTS.filter(s=>!s.gone&&s.x>cam-260&&s.x<cam+SCR.VW+80);
  for(const o of ITEMS){o.t+=dt;if(o.z>0||o.vz>0){o.vz-=500*dt;o.z=Math.max(0,o.z+o.vz*dt)}}
  for(const f of FXS){f.t+=dt;if(f.k==='wave'){f.x+=330*dt;E.forEach(o=>{if(alive(o)&&!f.hit.has(o)&&o.x<f.x+30){f.hit.add(o);hurt(o,P,{dmg:26*f.pw,kx:260,up:210,kd:1,breaks:1,floor:1,name:'wave'},1)}})}}
  FXS=FXS.filter(f=>f.t<({pow:.18,ring:.5,wind:.5,wave:2.4,net:2.4,mark:.8}[f.k]));for(const b of BUB)b.t-=dt;BUB=BUB.filter(b=>b.t>0&&b.e.st!=='gone');
  if(banner&&(banner.t-=dt)<=0)banner=null;flash=Math.max(0,flash-dt);shk=Math.max(0,shk-dt*26);
  if(vs){duelStep(dt);return}if(car){bonusStep(dt);return}if(mob){mobStep(dt);return}
  /* waves and the camera */
  if(state!=='play')return;const W=S.waves[wave];const live=E.some(alive);
  if(camLock==null&&W&&P.x>W.x){camLock=clamp(W.x-SCR.VW*.5,cam,S.len-SCR.VW);W.l.forEach((id,i)=>{const b=FOES[id].boss;const e=spawn(id,b?1:i%3===2?-1:1);if(b){banner={s:FOES[id].n,sub:FOES[id].intro,t:3,boss:1};Music.play(S.boss);SFX.fog()}});wave++}
  else if(camLock!=null&&!live&&!clearT){camLock=null;if(S.waves[wave]){goT=2.4;SFX.go();if(Math.random()<.55||P.hp<45)ITEMS.push({k:pickOf(GAME.food),x:cam+SCR.VW*.7,y:rand(20,60),z:60,vz:0,t:0})}}
  if(S.slap)slapStep(dt);
  if(clearT>0){clearT-=dt;if(clearT<1.9&&P.st!=='win'&&P.z<=0){set(P,'win');SFX.win();clearT=1.89}const b=TEAM[1];if(b&&clearT<1.9&&b.st!=='win'&&b.z<=0&&b.st!=='fall'){b.hp=Math.max(b.hp,1);b.hold=null;set(b,'win')}if(clearT<=0)cleared()}
  const want=clamp(P.x-SCR.VW*.42,cam,Math.min(S.len-SCR.VW,camLock!=null?camLock:1e9));cam+=(Math.max(cam,want)-cam)*Math.min(1,dt*5);goT=Math.max(0,goT-dt)}

/* ---- one-on-one ladder: flat 2D, best of three, down to guard ---- */
let RIVALS=null;
function rivals(){const mine=CAST[pick],L=ROSTER.filter(c=>c!==mine).slice(0,3).map((c,i)=>Object.assign({},c,{boss:1,hp:118,dmg:8*c.pow,reach:34,pts:800,atk:'cross',moves:GAME.duel[c.sp].moves,throws:GAME.duel[c.sp].throws,say:GAME.duel[c.sp].say,spd:c.spd}));const F=GAME.ladder.map(k=>Object.assign({},FOES[k],{boss:1,hp:FOES[k].boss?150:104,dmg:Math.min(12,FOES[k].dmg),moves:FOES[k].boss?FOES[k].moves.map(m=>m==='summon'?'combo':m):FOES[k].throws?['volley','combo','charge']:['combo','charge','melee','slam']}));
  return[F[0],L[0],F[1],L[1],L[2],...F.slice(2)]}
function face1(c){return`<canvas data-f width="66" height="66" style="width:84px;height:84px;image-rendering:pixelated;border-radius:10px;background:#4aa8c8"></canvas>`}
function ladder(i,msg){state='menu';Music.stop();if(!i)RIVALS=rivals();const r=RIVALS[i],me=CAST[pick];const o=panel(`<h2>${msg||'1-on-1 ladder'}</h2><p>Fight ${i+1} of ${RIVALS.length}. Best of three. Pull down to block, push up to jump.</p><div style="display:flex;gap:14px;align-items:center;justify-content:center;margin:4px 0 14px"><div style="width:132px">${face1()}<b class="disp" style="display:block;margin-top:6px">${me.n}</b></div><b class="disp" style="font-size:30px;color:#ff5d4a">VS</b><div style="width:132px">${face1()}<b class="disp" style="display:block;margin-top:6px">${r.n}</b></div></div><p>“${r.say[0]}”</p><div style="display:flex;gap:5px;justify-content:center;margin:0 0 16px">${RIVALS.map((q,j)=>`<i style="width:22px;height:9px;border-radius:3px;background:${j<i?'#17b3a6':j===i?'#ffd23f':'#3a5068'}"></i>`).join('')}</div><div class="row"><button class="btn pri" id="go">Fight</button><button class="btn" id="mn">Back</button></div>`);
  const cs=o.querySelectorAll('[data-f]');[me,r].forEach((c,j)=>{const g=cs[j].getContext('2d');if(j){g.translate(66,0);g.scale(-1,1)}portrait(g,c,0,0,66,66)});$('go').onclick=()=>{SFX.sel();duel(i)};$('mn').onclick=()=>{SFX.sel();menu()}}
function arena(k,x){SLAPS=[];S=STAGES[k];stage=k;closePanel();E=[];SHOTS=[];ITEMS=[];FXS=[];BUB=[];PROPS=[];PT.length=FL.length=0;bossE=null;lastHit=null;combo=0;clearT=0;goT=0;banner=null;cam=camLock=clamp(x,0,S.len-SCR.VW);stats={kos:0,best:0,ate:0,how:{},who:{},t:0,lost:0};slow=cheer=0;build();IN.hit={};state='play'}
function duel(i){mob=PK=null;if(!RIVALS||RIVALS.some(r=>r.id===CAST[pick].id))RIVALS=rivals();car=null;mode='vs';vs={i,w:0,l:0,n:0};arena(i%3,[260,470,300][i%3]+i*40);round();Music.play(S.song)}
function round(){const g=(P&&vs.n)?P.gain:0;P=person(CAST[pick],cam+SCR.VW*.24,44,0);TEAM=[P];P.hp=P.max=100;P.gain=vs.n?g:20;P.chain=0;const c=RIVALS[vs.i],o=person(c,cam+SCR.VW*.76,44,1);o.hp=o.max=Math.round(c.hp*(.85+vs.i*.05));o.in=1;o.cd=1;E=[o];vs.o=o;vs.clock=60;vs.n++;vs.st='ready';vs.t=1.5;SHOTS=[];state='hold';banner={s:vs.w===1&&vs.l===1?'Final round':'Round '+vs.n,t:1.1};SFX.go()}
function duelStep(dt){const o=vs.o;vs.t-=dt;
  if(vs.st==='ready'){if(vs.t<=0){vs.st='go';state='play';banner={s:'Fight!',t:.7};SFX.fog()}return}
  if(vs.st==='go'){vs.clock-=dt;/* keep them from standing inside each other */if(P.z<20&&alive(P)&&alive(o)&&Math.abs(o.x-P.x)<13&&!['grab','held'].includes(P.st)&&o.st!=='held'&&o.st!=='charge'){const d=Math.sign(o.x-P.x)||1;o.x+=d*40*dt;P.x-=d*40*dt}
    if(!['atk','jump','fall','down','grab'].includes(P.st)&&Math.abs(IN.x)<.2&&alive(P)&&alive(o))P.dir=o.x>P.x?1:-1;
    const t=vs.clock<=0;if(!alive(P)||!alive(o)||t){const win=t?P.hp/P.max>=o.hp/o.max:alive(P);vs.st='end';vs.t=2.6;vs.win=win;vs.perfect=win&&P.hp>=100;win?vs.w++:vs.l++;banner={s:t?'Time!':vs.perfect?'Perfect!':'K.O.!',t:1.8};if(win){score+=1000+Math.round(P.hp)*10+Math.ceil(Math.max(0,vs.clock))*20+(vs.perfect?2000:0)}state='hold'}return}
  if(vs.st==='end'){if(vs.t<1.6){if(vs.win&&P.z<=0&&P.st!=='win'){P.wp=null;P.hold=null;set(P,'win');SFX.win()}if(!vs.win&&o.z<=0&&alive(o)&&o.st!=='win'){set(o,'win')}}
    if(vs.t<=0){if(vs.w<2&&vs.l<2)return round();duelOver()}}}
function duelOver(){const w=vs.w>1,i=vs.i;Music.stop();if(w)score+=1500*(i+1);const b=best(GAME.id,score);if(w&&i<RIVALS.length-1){vs=null;return ladder(i+1,'You win')}
  state='menu';if(w)store(GAME.id+'.champ',1);const r=RIVALS[i];vs=null;panel(w?`<h2>${GAME.champ}</h2><div class="paper"><small><span>${GAME.press}</span><span>Extra</span></small><strong>${CAST[pick].n} beats everybody in town, one at a time</strong><em>${RIVALS.length} fights, ${RIVALS.length} wins. A parade is planned if anyone can find parking.</em></div><div class="tot">${commas(score)}<span>Your best ${b.toLocaleString('en-US')}</span></div><button class="btn pri" id="mn">Play again</button>`:`<h2>${r.n} wins</h2><p>“${r.say[r.say.length-1]}”</p><div class="tot">${commas(score)}<span>Fight ${i+1} of ${RIVALS.length} · Your best ${b.toLocaleString('en-US')}</span></div><div class="row"><button class="btn pri" id="go">Rematch</button><button class="btn" id="mn">New fighter</button></div><p style="margin:12px auto 0;color:#a9bccb">A rematch costs half your score.</p>`);
  if($('go'))$('go').onclick=()=>{SFX.sel();score=score>>1;duel(i)};$('mn').onclick=()=>{SFX.sel();menu()}}
function duelHud(x,W){const o=vs.o,m=Math.min(W/2,380),c=W/2,w=m-74;for(const[e,d]of[[P,-1],[o,1]]){const a=d<0?c-m+8:c+m-56;x.fillStyle='#120e1c';x.fillRect(a,8,48,48);x.fillStyle=d<0?'#4aa8c8':'#c8604a';x.fillRect(a+2,10,44,44);x.save();x.beginPath();x.rect(a+2,10,44,44);x.clip();if(d>0){x.translate(a+46,0);x.scale(-1,1);portrait(x,e.c,0,10,44,44)}else portrait(x,e.c,a+2,10,44,44);x.restore();
    const L=w-12,q=clamp(e.hp/e.max,0,1);e.show=lerp(e.show==null?1:e.show,q,.1);const bx=d<0?c-26-L:c+26;x.fillStyle='#120e1c';x.fillRect(bx-2,10,L+4,18);x.fillStyle='#4a1c28';x.fillRect(bx,12,L,14);const f=(p,k)=>{x.fillStyle=k;x.fillRect(d<0?bx+L*(1-p):bx,12,L*p,14)};f(e.show,'#ff5a3a');f(q,q<.3?'#ff8a3c':'#ffd23f');x.fillStyle='rgba(255,255,255,.4)';x.fillRect(d<0?bx+L*(1-q):bx,12,L*q,4);
    const n=d<0?vs.w:vs.l;for(let i=0;i<2;i++){x.fillStyle='#120e1c';x.beginPath();x.arc(d<0?c-32-i*17:c+32+i*17,38,7,0,7);x.fill();x.fillStyle=i<n?'#ff5d4a':'#54667a';x.beginPath();x.arc(d<0?c-32-i*17:c+32+i*17,38,4.6,0,7);x.fill()}
    x.font='400 13px Bungee,sans-serif';let nm=e.c.n;const mx=Math.max(70,m-64);if(x.measureText(nm).width>mx)nm=nm.split(' ').slice(-1)[0];word(x,nm,d<0?c-m+8:c+m-8,68,13,'#fff',d<0?'left':'right',3)}
  word(x,Math.max(0,Math.ceil(vs.clock)),c,21,25,vs.clock<10?'#ff5d4a':'#fff');const bw=Math.min(150,W*.36);bar(x,c-m+10,82,bw,7,P.gain/100,P.gain>=100?((T*8|0)%2?'#fff':'#ff5aa5'):'#c23a8a','#ff9acb');word(x,commas(score),c+m-8,86,15,'#fff','right',3)}

/* ---- bonus round: take it out on the thing in your way ---- */
function bonus(n){mob=PK=null;vs=null;mode='bonus';const g=P?P.gain:0;arena(n,n?560:300);P=person(CAST[pick],cam+SCR.VW*.2,50,0);TEAM=[P];P.hp=100;P.max=100;P.gain=0;P.chain=0;car={x:cam+SCR.VW*.58,y:46,hp:300,max:300,time:18,sh:0,got:0,keep:g};banner={s:GAME.wreck.n,sub:GAME.wreck.sub,t:2};Music.play(S.song);SFX.go()}
function bash(d){car.hp=Math.max(0,car.hp-d);car.sh=.12;const p=Math.round(d*30);score+=p;car.got+=p;combo++;comboT=1.6;stop=.04;shk=RM?0:4;(d>12?SFX.crash:SFX.heavy)();buzz(15);const X=car.x-P.dir*(20+Math.random()*30);FXS.push({k:'pow',x:X,y:sy(car.y)-20-Math.random()*26,t:0,big:d>12});burst(X,sy(car.y)-34,GAME.wreck.cols,8,170);if(car.hp<=0&&!car.dead){car.dead=1;car.time=Math.min(car.time,2.2);score+=3000;car.got+=3000;flash=.5;stop=.3;SFX.crash();burst(car.x,sy(car.y)-30,GAME.wreck.cols,40,260);float(car.x,sy(car.y)-90,'Totaled! +3,000','#ffd23f',20,1.6);set(P,'win')}}
function bonusStep(dt){car.time-=dt;car.sh-=dt;if(car.time<=0&&state==='play'){state='clear';Music.stop();SFX.win();const n=stage,t=car.dead;panel(`<h2>${t?'Totaled!':'Time’s up'}</h2><p>${t?GAME.wreck.done:GAME.wreck.half}</p><div class="tot">+${car.got.toLocaleString('en-US')}<span>${commas(score)} so far</span></div><button class="btn pri" id="go">Next: ${STAGES[n+1].name}</button>`);$('go').onclick=()=>{SFX.sel();begin(n+1)}}}

/* ---- Last One Standing: one life, one block of town, and they never stop coming. Pick something up every couple of waves ---- */
const PERKS=[{n:'Heavy hands',d:'Everything you do hits 20% harder.',max:6,f:p=>p.pow=pk('pow',1)*1.2},{n:'Thick skin',d:'You take 18% less damage.',max:5,f:p=>p.skin=pk('skin',1)*.82},{n:'New shoes',d:'Move 14% faster.',max:3,f:p=>p.spd=pk('spd',1)*1.14},{n:'Long arms',d:'Punches and kicks reach farther.',max:2,f:p=>p.arm=pk('arm',0)+9},{n:'Short fuse',d:'Your special charges by itself.',max:3,f:p=>p.fuse=pk('fuse',0)+3.5},{n:'Bowling league',d:'People you throw do 60% more damage.',max:3,f:p=>p.toss=pk('toss',1)*1.6},{n:'Snack break',d:'Every knockout gives back a little health.',max:3,f:p=>p.snack=pk('snack',0)+2},{n:'Lost and found',d:'A weapon every wave, and they last twice as long.',max:1,f:p=>p.uses=2},{n:'Free refill',d:'All your health back, right now.',again:1,f:()=>TEAM.forEach(h=>{if(alive(h))h.hp=100})},{n:'Second wind',d:'One extra life.',max:2,f:()=>lives++}];
const bestMob=()=>store(GAME.id+'.mob')|0;
function mobStart(){mode='mob';vs=car=null;score=0;lives=1;PK={};mob={n:0,q:[],t:1.6,on:0,got:{},best:bestMob()};block(0);crew();P.x=cam+SCR.VW*.42;P.y=DEEP*.55;if(TEAM[1]){TEAM[1].x=cam+SCR.VW*.24;TEAM[1].y=DEEP*.3}banner={s:'Last one standing',sub:'One life. They keep coming. So do you.',t:2.4};SFX.go();warm()}
/* a new part of town after every boss */
function block(k){const st=stats;arena(k,[300,520,620,700][k]);if(mob.n)stats=st;slapT=S.slap?5:0;for(let i=0;i<3;i++)crate();Music.play(S.song)}
function crate(){const x=cam+SCR.VW*(.12+Math.random()*.76);if(P&&Math.abs(x-P.x)<30)return;PROPS.push({k:GAME.props[pickOf(S.props)],x,y:Math.random()<.5?4+Math.random()*10:DEEP-20+Math.random()*12})}
function mobWave(){const n=++mob.n,W=S.waves,pool=[...new Set(W.slice(0,-1).flatMap(w=>w.l))].filter(i=>!FOES[i].boss),big=n%5===0;mob.on=1;mob.gap=0;mob.q=Array.from({length:big?1+Math.min(5,n/5|0):Math.min(14,2+Math.floor(n*.8))},()=>pickOf(pool));if(big)mob.q.unshift(W[W.length-1].l[0]);wave=Math.min(3,n>>1);P.inv=Math.min(P.inv,1);
  if(PROPS.filter(o=>!o.dead).length<2)crate();if(PK.uses)ITEMS.push({k:pickOf(Object.keys(GAME.items).filter(k=>!GAME.items[k].heal)),x:cam+SCR.VW*(.25+Math.random()*.5),y:rand(16,64),z:90,vz:0,t:0});if(!big)banner={s:'Wave '+n,t:1.1,sub:n===mob.best+1&&n>1?'Farther than you have ever been':''};SFX.go()}
function mobStep(dt){if(state!=='play')return;if(S.slap)slapStep(dt);if(clearT>0){clearT-=dt;if(clearT>.9)return;clearT=0;P.inv=1;Music.play(S.song)}
  if(!mob.on){if((mob.t-=dt)<=0)mobWave();return}
  const up=E.filter(alive).length,cap=Math.min(6,3+(mob.n/4|0))+(TEAM.length>1?1:0);mob.gap-=dt;
  if(mob.q.length&&up<cap&&mob.gap<=0){const id=mob.q.shift(),b=FOES[id].boss;mob.gap=b?1.2:rand(.25,.7);spawn(id,b?1:Math.random()<.5?1:-1);if(b){banner={s:FOES[id].n,sub:FOES[id].intro,t:2.6,boss:1};Music.play(S.boss);SFX.fog()}}
  if(!mob.q.length&&!E.length){mob.on=0;mob.t=1.1;score+=250*mob.n;if(mob.n>bestMob())store(GAME.id+'.mob',mob.n);ITEMS=ITEMS.slice(-5);if(mob.n%2||P.hp<45)ITEMS.push({k:pickOf(GAME.food),x:cam+SCR.VW*(.3+Math.random()*.4),y:rand(20,60),z:60,vz:0,t:0});if(mob.n%2===0||mob.n%5===0)perks()}}
function perks(){const L=PERKS.map((p,i)=>i).filter(i=>(mob.got[i]||0)<(PERKS[i].max||9)&&(!PERKS[i].again||P.hp<70)),T3=[];while(T3.length<3&&L.length)T3.push(L.splice(Math.random()*L.length|0,1)[0]);const go=()=>{closePanel();IN.hit={};P2.hit={};if(mob.n%5===0){block((mob.n/5|0)%STAGES.length);P.x=cam+SCR.VW*.42;P.z=0;P.y=DEEP*.55;P.hold=null;set(P,'idle');const b=TEAM[1];if(b){b.x=cam+SCR.VW*.24;b.hold=null;b.z=0;if(!alive(b)){b.hp=60;b.inv=1.5}set(b,'idle')}banner={s:S.name,sub:'New block. Same problem.',t:1.8};mob.t=1.9}};
  if(!T3.length)return go();
  panel(`<h2>Wave ${mob.n} down</h2><p>Take one.</p><style>.perks{display:grid;gap:8px;max-width:440px;margin:0 auto}.perks .pick{padding:10px 14px;text-align:left;min-height:60px}.perks .pick b{margin:0 0 2px;font-size:16px}.perks i{font-style:normal;display:block;color:#dfe9f0;font-size:14px;line-height:1.25}.perks u{float:right;text-decoration:none;color:#8ff0e0;font:400 13px Bungee,sans-serif}@media(orientation:landscape) and (max-height:560px){.perks{grid-template-columns:repeat(3,1fr);max-width:none}}</style><div class="perks">${T3.map(i=>`<button class="pick" data-p="${i}">${mob.got[i]?`<u>x${mob.got[i]+1}</u>`:''}<b>${PERKS[i].n}</b><i>${PERKS[i].d}</i></button>`).join('')}</div>`).querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const i=+b.dataset.p;mob.got[i]=(mob.got[i]||0)+1;PERKS[i].f(PK);SFX.win();go()})}
function mobOver(){const n=mob.n,old=mob.best,w=Math.max(0,n-1),got=Object.keys(mob.got).map(i=>PERKS[i].n+(mob.got[i]>1?' x'+mob.got[i]:''));panel(`<h2>Wave ${n}</h2>${card()}<div class="tot">${commas(score)}<span>${stats.kos} knocked out · best streak ${stats.best} hits<br>${w>old?'Your longest run yet: '+w+(w===1?' wave':' waves')+' cleared':'Your longest run: '+old+(old===1?' wave':' waves')+' cleared'}</span></div>${got.length?`<p>Picked up: ${got.join(', ')}.</p>`:''}<div class="stick"><div class="row"><button class="btn pri" id="go">Go again</button><button class="btn" id="mn">New fighter</button></div></div>`);$('go').onclick=()=>{SFX.sel();mobStart()};$('mn').onclick=()=>{SFX.sel();menu()}}

/* ---- drawing ---- */
const DARK={};
function build(){const R=rng(stage*31+7);S.spots=[];layers=S.layers.map(l=>{const w=Math.ceil(l.f*(S.len-200)+SCR.VW+60),c=mk(w,ART_H);const x=c.getContext('2d');l.draw(x,w,rng(11+stage),S);return{f:l.f,c,drift:l.drift||0}})}
let L0=0;function draw(){L0=P?P.x:0;const g=SCR.g,VW=SCR.VW,VH=SCR.VH,cx=Math.round(cam),oy=Y0();if(!layers)return;g.setTransform(1,0,0,1,0,0);const sh=shk>0?[(Math.random()-.5)*shk|0,(Math.random()-.5)*shk|0]:[0,0];
  S.sky(g,VW,VH,oy,T);const la=S.liveAt==null?layers.length-1:S.liveAt;layers.forEach((l,i)=>{if(i===la&&S.live)S.live(g,cx,oy,T,VW,state==='clear'||clearT>0||bossE&&bossE.hp<=0);const X=Math.round(-cx*l.f)-(l.drift?Math.round(T*l.drift)%60:0)+sh[0],a=Math.max(0,-X),w=Math.min(VW-Math.max(0,X),l.c.width-a);if(w>0)g.drawImage(l.c,a,0,w,ART_H,X+a,oy+sh[1]+(S.sway&&l.f<.5&&!RM?Math.round(Math.sin(T*.8)*3):0),w,ART_H)});
  g.translate(sh[0],sh[1]);lively(g,S.spots,cx,oy,T,VW,cheer,L0);
  for(const f of FXS){if(f.t<0)continue;const p=f.t/.5;if(f.k==='ring'&&p<1){g.strokeStyle=f.bad?'#ff5d4a':'#fff3c0';g.lineWidth=Math.max(1,5*(1-p));g.beginPath();g.ellipse(f.x-cx,sy(f.y),f.r*p,f.r*p*.34,0,0,7);g.stroke()}
    if(f.k==='mark'){g.strokeStyle='#ff5d4a';g.lineWidth=2;g.beginPath();g.ellipse(f.x-cx,sy(f.y),30+Math.sin(T*20)*4,11,0,0,7);g.stroke()}}
  if(SLAPS.length)drawSlaps(g,cx,0);
  const L=[];PROPS.forEach(o=>!o.dead&&o.x>cx-40&&o.x<cx+VW+40&&L.push([o.y,()=>o.k.draw(g,o.x-cx|0,sy(o.y)|0,T)]));
  ITEMS.forEach(o=>L.push([o.y-1,()=>{const X=o.x-cx|0,Y=sy(o.y)-(o.z|0);g.fillStyle='rgba(10,8,30,.35)';g.fillRect(X-8,sy(o.y)-1|0,16,3);const bob=o.z<=0?Math.sin(T*5+o.x)*1.6:0;const I=GAME.items[o.k];if(I.heal)I.draw(g,X,Y-8+bob|0);else g.drawImage(prop(o.k,-22),X-64-16*(o.k==='knife'?.4:1)|0,Y-64-8+bob|0);if((T*3+o.x*.1|0)%4===0){g.fillStyle='#fff';g.fillRect(X-7,Y-20,1,5);g.fillRect(X-9,Y-18,5,1)}}]));
  [...TEAM,...E].forEach(e=>{if(e.st==='gone'||e.x<cx-90||e.x>cx+VW+90)return;L.push([e.y,()=>{const X=e.x-cx,Y=sy(e.y),sw=(e.c.b>1.2?19:15)*(1-Math.min(.5,e.z/240));g.fillStyle='rgba(12,8,34,.38)';g.beginPath();g.ellipse(X|0,Y|0,sw,sw*.3,0,0,7);g.fill();
    if(e.team===0&&e.inv>0&&e.st!=='special'&&e.st!=='roll'&&e.st!=='win'&&(T*16|0)%2)return;if(!alive(e)&&e.st==='down'&&!e.bud&&(T*14|0)%2)return;
    const w=e.flash>0?'#ffffff':(e.st==='wind'&&(T*14|0)%2?'#ffe9a0':null);const held=e.team===0?e.wp:e.c.held;putSprite(g,e.c,posOf(e),held||null,X+(e.st==='wind'&&e.c.boss?Math.sin(T*60):0),Y-e.z,e.dir,w);
    if(e.bud&&state==='play'){/* a small bar over your buddy, or how long until they are up */const dn=!alive(e),h=dn?30:(e.c.t||1)*92,q=dn?clamp(e.t/7,0,1):e.hp/100,a=X-14|0,b=Y-e.z-h|0;g.fillStyle='#120e1c';g.fillRect(a-1,b-1,30,5);g.fillStyle=dn?'#8ff0e0':q<.35?'#ff5d4a':'#39d08a';g.fillRect(a,b,28*q|0,3);if(e.human&&!dn){g.fillStyle='#120e1c';g.fillRect(a-1,b+4,30,3);g.fillStyle=e.gain>=100&&(T*8|0)%2?'#fff':'#ff5aa5';g.fillRect(a,b+4,28*e.gain/100|0,2)}}
    if(e.st==='net')g.drawImage(prop('net',T*30),X-64|0,Y-64-44|0)}])});
  SHOTS.forEach(s=>{if(s.t<0)return;L.push([s.y+1,()=>{const X=s.x-cx,Y=sy(s.y);g.fillStyle='rgba(12,8,34,.3)';g.fillRect(X-9|0,Y-1|0,18,3);const a=s.spin?s.t*s.spin:(s.vx<0?180:0);g.drawImage(prop(s.k,s.dive?20:a),X-64|0,Y-s.z-64|0)}])});
  if(car)L.push([car.y,()=>GAME.wreck.draw(g,car.x-cx+(car.sh>0?(Math.random()-.5)*5:0)|0,sy(car.y)|0,1-car.hp/car.max,T)]);
  L.sort((a,b)=>a[0]-b[0]);for(const l of L)l[1]();if(SLAPS.length)drawSlaps(g,cx,1);
  for(const f of FXS){if(f.t<0)continue;if(f.k==='pow'){const r=(f.big?17:11)*(1-f.t/.18*.4),X=f.x-cx,Y=f.y;for(const[k,c]of[[1,'#ff7a2a'],[.72,'#ffd23f'],[.4,'#fff']]){g.fillStyle=c;g.beginPath();for(let i=0;i<12;i++){const a=i/12*6.283+f.x,q=r*k*(i%2?.5:1.15);g[i?'lineTo':'moveTo'](X+Math.cos(a)*q,Y+Math.sin(a)*q)}g.fill()}}
    if(f.k==='wind'){g.fillStyle='rgba(255,255,255,.8)';g.fillRect(f.x-cx+f.d*f.t*560|0,sy(f.y)-f.z|0,26,1)}
    if(f.k==='net'&&f.t<.5){g.strokeStyle='#efe6c4';g.lineWidth=1;const r=74*Math.min(1,f.t*5),X=f.x-cx,Y=sy(f.y)-24;g.globalAlpha=1-f.t*1.8;for(let i=-4;i<=4;i++){g.beginPath();g.ellipse(X,Y,Math.abs(r*i/4),r*.5,0,0,7);g.stroke();g.beginPath();g.ellipse(X,Y,r,Math.abs(r*.5*i/4),0,0,7);g.stroke()}g.globalAlpha=1}
    if(f.k==='wave'){const X=f.x-cx;for(let i=0;i<9;i++){const yy=oy+FLOOR-58+i*18,o=Math.sin(T*9+i)*5+i*3;g.fillStyle='#1c86b8';g.fillRect(X-150+o,yy,170,19);g.fillStyle='#3cc0dc';g.fillRect(X-96+o,yy,112,19);g.fillStyle='#9ff0f0';g.fillRect(X-20+o,yy,36,19);g.fillStyle='#fff';g.fillRect(X+8+o,yy+((i*7)%9),15,8);g.fillRect(X-60+o,yy+4,24,2)}for(const[a,b,q]of[[8,-60,18],[-16,-66,16],[-42,-60,14],[-70,-54,12],[-96,-52,10]])disc(g,X+a|0,oy+FLOOR+b,q,'#fff');for(const[a,b,q]of[[4,-54,10],[-20,-58,9],[-46,-52,8]])disc(g,X+a|0,oy+FLOOR+b,q,'#bff4f4')}}
  drawParts(g,cx);if(S.front)S.front(g,cx,oy,T,VW,VH);if(flash>0){g.fillStyle=`rgba(255,255,255,${Math.min(.75,flash*2.4)})`;g.fillRect(0,0,VW,VH)}
  g.setTransform(1,0,0,1,0,0);hud(blit(),cx)}
function bar(x,a,b,w,h,p,c1,c2){x.fillStyle='#120e1c';x.fillRect(a-2,b-2,w+4,h+4);x.fillStyle='#3c2430';x.fillRect(a,b,w,h);x.fillStyle=c1;x.fillRect(a,b,w*clamp(p,0,1),h);x.fillStyle=c2;x.fillRect(a,b,w*clamp(p,0,1),h*.38)}
function hud(x,cx){const W=SCR.W,H=SCR.H,s=SCR.s;x.textBaseline='middle';if(vs)duelHud(x,W);else{
  x.fillStyle='#120e1c';x.fillRect(8,8,48,48);x.fillStyle='#4aa8c8';x.fillRect(10,10,44,44);x.save();x.beginPath();x.rect(10,10,44,44);x.clip();portrait(x,P.c,10,10,44,44);x.restore();
  const bw=Math.min(190,W*.42);P.show=lerp(P.show==null?100:P.show,P.hp,.12);bar(x,64,12,bw,13,P.show/100,'#ff3b3b','#ff8a6a');x.fillStyle=P.hp<30?'#ff5d4a':'#ffd23f';x.fillRect(64,12,bw*clamp(P.hp/100,0,1),13);x.fillStyle='rgba(255,255,255,.4)';x.fillRect(64,12,bw*clamp(P.hp/100,0,1),4);
  bar(x,64,31,bw*.72,7,P.gain/100,P.gain>=100?((T*8|0)%2?'#fff':'#ff5aa5'):'#c23a8a','#ff9acb');word(x,'×'+lives,64+bw*.72+20,35,13,'#fff');word(x,P.c.n,64,50,13,'#fff','left',3);
  word(x,commas(score),W-10,18,20,'#fff','right');word(x,car?'Bonus round':mob?'Wave '+Math.max(1,mob.n):'Stage '+(stage+1)+' of '+STAGES.length,W-10,37,13,'#8fe0ff','right',3);
  const B=bossE&&alive(bossE)?bossE:null;if(B){const w=Math.min(420,W-32),a=(W-w)/2,b=82;word(x,B.c.n,a,b-9,14,'#ff9a86','left',3);bar(x,a,b,w,12,B.hp/B.max,'#e8342a','#ff8a5c')}
  else if(lastHit&&lastHit.seen>0){const w=Math.min(150,W*.4),a=W-10-w;word(x,lastHit.c.n,W-10,56,13,'#fff','right',3);bar(x,a,66,w,7,lastHit.hp/lastHit.max,'#ff8a3c','#ffd23f')}
  if(car)word(x,Math.ceil(car.time),W/2,H*.17+(W>700?30:52),40,car.time<5?'#ff5d4a':'#ffd23f')}
  if(P.wp)word(x,GAME.items[P.wp].n+' '+'•'.repeat(P.uses),10,70,13,'#ffd23f','left',3);
  if(TEAM[1]&&TEAM[1].human&&alive(TEAM[1])&&state==='play'){const b=TEAM[1];word(x,'P2',(b.x-cx-20)*s,(sy(b.y)-b.z-(b.c.t||1)*92+2)*s,13,'#8ff0e0','center',3)}
  if(P2.help>0&&P2.src==='keys'&&state==='play'){P2.help-=1/60;const L=['Player 1:  WASD move,  F punch,  G kick,  Space jump,  T special','Player 2:  arrows move,  comma punch,  period kick,  slash jump,  right Shift special'];x.globalAlpha=Math.min(1,P2.help*2);x.fillStyle='rgba(12,20,34,.82)';x.fillRect(0,H-56,W,56);x.font=`600 ${Math.min(15,W/42)}px Rubik,sans-serif`;x.textAlign='center';L.forEach((q,i)=>{x.fillStyle=i?'#8ff0e0':'#ffd23f';x.fillText(q,W/2,H-39+i*22)});x.globalAlpha=1}
  if(combo>2)word(x,combo+' hits!',14,W>600?110:118,18+Math.min(12,combo)*.7,combo>9?'#ff5aa5':'#ffd23f','left');
  if(!(banner&&banner.small))for(const b of BUB){const e=b.e,px=clamp((e.x-cx)*s,84,W-84),py=clamp((sy(e.y)-e.z-102*(e.c.t||1))*s,104,H-60);x.font='600 14px Rubik,sans-serif';const w=x.measureText(b.s).width+20;const a=clamp(px-w/2,6,W-w-6);x.fillStyle='#120e1c';x.beginPath();x.roundRect(a-2,py-15,w+4,32,10);x.fill();x.fillStyle='#fff';x.beginPath();x.roundRect(a,py-13,w,28,8);x.fill();x.beginPath();x.moveTo(px-6,py+14);x.lineTo(px+7,py+14);x.lineTo(px,py+24);x.fill();x.fillStyle='#1b1424';x.textAlign='center';x.fillText(b.s,a+w/2,py+1)}
  drawFloats(x,cx);
  if(goT>0&&!vs&&!car&&!banner&&camLock==null&&!clearT&&(T*3|0)%3){word(x,'Go ▸',W-14,H*.42,30,'#ffd23f','right')}
  if(banner){const b=banner,p=Math.min(1,b.t*3),y=b.small?Math.max(H*.3,combo>2?152:0):H*.36;x.globalAlpha=p;if(!b.small){x.fillStyle=b.boss?'rgba(120,16,28,.86)':'rgba(12,20,34,.8)';x.fillRect(0,y-34,W,b.sub?92:68)}let z=Math.min(b.small?24:32,W/10);x.font=`400 ${z}px Bungee,sans-serif`;const m=x.measureText(b.s).width;if(m>W-30)z*=(W-30)/m;word(x,b.s,W/2,y,z,b.small?'#fff':'#ffd23f');if(b.sub){x.font='600 14px Rubik,sans-serif';x.fillStyle='#fff';const ws=b.sub.split(' ');let l='',ln=[];for(const q of ws){if(x.measureText(l+q).width>Math.min(W-30,520)){ln.push(l);l=''}l+=q+' '}ln.push(l);ln.forEach((q,i)=>x.fillText(q.trim(),W/2,y+26+i*18))}x.globalAlpha=1}
  const k=$('ks');if(k)k.classList.toggle('full',P.gain>=100)}

/* ---- screens ---- */
const topOf=o=>Object.entries(o).sort((a,b)=>b[1]-a[1])[0];
function pips(n){return`<svg width="50" height="8" viewBox="0 0 50 8" aria-hidden="true">${[0,1,2,3,4].map(i=>`<rect x="${i*10}" width="8" height="8" rx="2" fill="${i<n?'#ff5d4a':'#3a5068'}"/>`).join('')}</svg>`}
let menuRun=0;
function menu(){state='menu';mob=PK=null;P2.src=null;Music.stop();P=null;warm(STAGES[0]);const mouse=matchMedia('(hover:hover) and (pointer:fine)').matches,G=grades();
  const o=panel(`<h2>${GAME.title}</h2><p class="pitch">${GAME.pitch}</p><div class="fighters${HEROES.length>3?' quad':''}">${CAST.map((c,i)=>`<button class="pick${i<ROSTER.length?'':' side'}${has(i)?'':' shut'}" id="pk${i}" aria-pressed="${i===pick}"${has(i)?'':` aria-label="Locked. Beat ${c.n} to pick ${c.fem?'her':'him'}"`}><canvas width="112" height="98"></canvas><b>${has(i)?c.sn||c.n:'?'}</b></button>`).join('')}</div><div class="who" id="who" aria-live="polite"></div><style>#bud{display:flex;align-items:center;justify-content:center;gap:8px;padding:4px 10px;min-height:44px}#mob{line-height:1.1}#mob small{display:block;font:600 12px/1.2 Rubik,sans-serif;color:#8ff0e0}@media(max-width:699px){#go{order:-3}#bud{order:-2}#go,#bud,#duel,#mob{flex:1 1 40%;max-width:none;padding-left:8px;padding-right:8px;font-size:min(15px,4vw)}}</style><div class="stick"><div class="row" style="flex-wrap:wrap"><button class="btn pri" id="go">${GAME.start}</button><button class="btn" id="bud"></button><button class="btn" id="duel">1-on-1 ladder</button><button class="btn" id="mob">Last one standing${bestMob()?`<small>Best: ${bestMob()} ${bestMob()===1?'wave':'waves'}</small>`:''}</button></div></div><p class="tips">${mouse?'Arrows or WASD move. Z punch, X kick, Space jump, V special. Walk into someone to grab them. Up or down with Space rolls clear.':'Walk into people to grab them, then kick to throw. Keep going one way to run. Up or down with Jump rolls clear.'}<span id="tip2"></span>${G.some(g=>g!=='-')?` Best grades: ${STAGES.map((q,i)=>`${q.name} <b>${G[i]==='-'?'none yet':G[i]}</b>`).join(', ')}.`:''}</p>`);
  const cs=[...o.querySelectorAll('.pick canvas')],bs=[...o.querySelectorAll('.pick')];
  const about=i=>{const c=CAST[i];$('who').innerHTML=has(i)?`<span>${c.tag}</span><i>Hits ${pips(c.bars[0])}</i><i>Speed ${pips(c.bars[1])}</i><i>Tough ${pips(c.bars[2])}</i>`:`<span>Beat the boss of ${STAGES[c.stage].name} to play as ${c.fem?'her':'him'}.</span>`};about(pick);
  /* who comes along. Each tap goes to the next one you can pick */const bt=()=>{if(bud===pick)bud=-1;const b=$('bud');b.innerHTML=bud<0?'<span>Bring a buddy</span>':`<canvas width="34" height="34" style="border-radius:8px;background:#4aa8c8"></canvas><span>Buddy: ${CAST[bud].sn||CAST[bud].n}</span>`;if(bud>=0)portrait(b.firstChild.getContext('2d'),CAST[bud],0,0,34,34);store(GAME.id+'.bud',bud+1);$('tip2').textContent=bud<0?'':` A friend can take over your buddy: press any button on a second controller${mouse?', or the comma key':''}, once the fight starts.`};bt();
  $('bud').onclick=()=>{audio();SFX.sel();do{bud++;if(bud>=CAST.length)bud=-1}while(bud>=0&&(bud===pick||!has(bud)));bt();warm(STAGES[0])};
  bs.forEach((b,i)=>b.onclick=()=>{audio();about(i);if(!has(i)){SFX.warn();return}if(i===bud)bud=pick;pick=i;bt();store(GAME.id+'.pick',i);bs.forEach((q,j)=>q.setAttribute('aria-pressed',j===i));SFX.sel();warm(STAGES[0])});
  const id=++menuRun;let fr=0;(function anim(){if(id!==menuRun||state!=='menu')return;fr++;cs.forEach((c,i)=>{const ok=has(i);if(fr>1&&!ok)return;const g=c.getContext('2d');g.clearRect(0,0,112,98);const q=i===pick;const po=q?['idle0','jab','cross','upper','kick','win1'][(fr/3|0)%6]:'idle'+((fr/4|0)%2);g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(50,94,18,4,0,0,7);g.fill();putSprite(g,CAST[i],ok?po:'idle0',null,50,94,1,ok?null:'#4a6680')});setTimeout(anim,130)})();
  $('go').onclick=()=>{menuRun++;audio();score=0;lives=3;begin(0)};$('duel').onclick=()=>{menuRun++;audio();score=0;lives=3;SFX.sel();ladder(0)};$('mob').onclick=()=>{menuRun++;audio();SFX.sel();mobStart()}}
/* a letter for each stage: health left, longest streak and time, less for getting knocked out */
function grade(){const q=Math.max(0,P.hp)*.42+Math.min(stats.best,24)/24*30+clamp(1.7-stats.t/(S.len/11),0,1)*28-stats.lost*14;return q>=76?'S':q>=56?'A':q>=36?'B':'C'}
const grades=()=>((store(GAME.id+'.grades')||'')+'-'.repeat(STAGES.length)).slice(0,STAGES.length).split('');
function card(){const h=GAME.paper(stats,CAST[pick],stage,topOf(stats.how),topOf(stats.who));return`<div class="paper"><small><span>${GAME.press}</span><span>${h.date||''}</span></small><strong>${h.head}</strong><em>${h.sub}</em></div>`}
function cleared(){state='clear';Music.stop();const extra=2000+Math.round(P.hp)*20+stats.best*50;score+=extra;const last=stage===STAGES.length-1;if(last)score+=lives*3000;const gr=grade(),G=grades();if('SABC'.indexOf(gr)<'SABC-'.indexOf(G[stage])){G[stage]=gr;store(GAME.id+'.grades',G.join(''))}const bi=ROSTER.length+stage,fresh=CAST[bi]&&!has(bi);if(fresh)store(GAME.id+'.beat',(store(GAME.id+'.beat')|0)|1<<stage);const b=best(GAME.id,score);
  panel(`<h2>${last?GAME.wonT:S.done}</h2>${last?`<p>${GAME.won}</p>`:''}<div class="grade"><b class="g${gr}">${gr}</b><span>${({S:'Untouchable',A:'Barely a scratch',B:'Nicely done',C:'Still counts'})[gr]}<small>${Math.floor(stats.t/60)}:${String(Math.floor(stats.t%60)).padStart(2,'0')} · ${Math.max(0,Math.round(P.hp))}% health left${stats.lost?` · down ${stats.lost===1?'once':stats.lost+' times'}`:''}</small></span></div>${fresh?`<p class="new"><canvas width="60" height="60" id="nf"></canvas><span><b>${CAST[bi].n}</b> has switched sides. Pick ${CAST[bi].fem?'her':'him'} on the fighter screen.</span></p>`:''}${card()}<div class="tot">${commas(score)}<span>${stats.kos} knocked out · best streak ${stats.best} hits · clear bonus ${extra.toLocaleString('en-US')}${last?`<br>Your best ${b.toLocaleString('en-US')}`:''}</span></div><div class="stick"><div class="row"><button class="btn pri" id="go">${last?'Play again':'Next: '+STAGES[stage+1].name}</button></div></div>`);
  if($('nf'))portrait($('nf').getContext('2d'),CAST[bi],0,0,60,60);
  $('go').onclick=()=>{SFX.sel();if(last)menu();else{lives=Math.min(5,lives+1);bonus(stage)}}}
function over(){if(state!=='play')return;state='over';Music.stop();if(mob)return mobOver();const b=best(GAME.id,score);panel(`<h2>${GAME.lostT}</h2>${card()}<div class="tot">${commas(score)}<span>Your best ${b.toLocaleString('en-US')}</span></div><div class="row"><button class="btn pri" id="go">Get back up</button><button class="btn" id="mn">New fighter</button></div><p style="margin:12px auto 0;color:#a9bccb">Getting back up restarts ${S.name} with half your score.</p>`);$('go').onclick=()=>{SFX.sel();score=score>>1;lives=3;begin(stage)};$('mn').onclick=()=>{SFX.sel();menu()}}

let fr=0;function frame(now){requestAnimationFrame(frame);const dt=Math.min(.034,frameTime(now));pads2(dt);if(!P||!SCR.g||state==='menu')return;if($('ov').hidden&&!PAUSE.on)step(dt),stepParts(dt);else if(++fr%4)return;draw()}
function size(){const w=layers?SCR.VW:0;sizeScreen(236,226,340);if(P&&layers&&SCR.VW!==w){/* turned or resized: keep the same spot in the middle */build();const f=q=>clamp(q+(w-SCR.VW)/2,0,S.len-SCR.VW);if(camLock!=null)cam=camLock=f(camLock);else cam=clamp(P.x-SCR.VW*.42,0,S.len-SCR.VW)}}
window.onStage=size;size();requestAnimationFrame(frame);menu();if(document.fonts&&document.fonts.load)document.fonts.load('14px Bungee').then(()=>P&&build());
/* for automated play tests */window.T850={win(){if(state==="play"){if(P.st!=="win")P.z=0;cleared()}},get s(){return{state,stage,wave,score,lives,hp:P&&P.hp,x:P&&P.x,y:P&&P.y,z:P&&P.z,gain:P&&P.gain,st:P&&P.st,cam,foes:E.filter(alive).map(e=>({n:e.c.n,x:e.x,y:e.y,hp:e.hp,st:e.st})),stats}},step(n){for(let i=0;i<n;i++)if($('ov').hidden&&P){step(1/60);stepParts(1/60)}},draw,begin(n,p,q){if(p!=null)pick=p;if(q!=null)bud=q;begin(n)},get team(){return TEAM},get two(){return P2},give(o){Object.assign(P,o)},slap(d){SLAPS=[{x:P.x+d,t:0}];slapT=99},kegs(){const o=E.filter(alive)[0];PROPS=[8,70].map(d=>({k:SMASH.keg,x:o.x+d,y:o.y,dead:0}));SLAPS=[];slapT=99},pop(){smash(PROPS[0])},bonus,duel(i,p){if(p!=null)pick=p;duel(i)},ladder,get vs(){return vs&&{i:vs.i,w:vs.w,l:vs.l,st:vs.st,clock:vs.clock,ohp:vs.o.hp,ox:vs.o.x,ost:vs.o.st,name:vs.o.c.n}},get car(){return car},mobGo(p,q){if(p!=null)pick=p;if(q!=null)bud=q;mobStart()},get mob(){return mob},get pk(){return PK},PERKS,clear(){E=[]},mobAt(n){E=[];mob.q=[];mob.n=n-1;mob.on=0;mob.t=.1},wave(n){wave=n;camLock=null;E=[];cam=S.waves[n].x-160;P.x=S.waves[n].x+2;PROPS=[]}};
}
