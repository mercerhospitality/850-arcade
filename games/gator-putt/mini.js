/* 850 Arcade mini kit: loop, menus and pixel sprites for the small games. Sits on kit850.js and fighters.js. */
const PIXC={};
/* a small hard-edged sprite drawn once, origin in the middle */
function pix(k,w,h,fn){if(PIXC[k])return PIXC[k];const x=scratch(0,w*4,h*4);x.scale(4,4);x.translate(w/2,h/2);fn(x);x.restore();return PIXC[k]=crisp(x.canvas,w,h,w*4,h*4)}
function put(g,s,x,y,o){o=o||{};const w=s.width,h=s.height;if(!o.r&&!o.f&&!o.s&&!o.sx&&!o.sy){g.drawImage(s,Math.round(x-w/2),Math.round(y-h/2));return}g.save();g.translate(Math.round(x),Math.round(y));if(o.r)g.rotate(o.r);g.scale((o.f?-1:1)*(o.sx||o.s||1),o.sy||o.s||1);g.drawImage(s,-w/2,-h/2);g.restore()}
function box(g,a,b,w,h,c){g.fillStyle=c;g.fillRect(Math.round(a),Math.round(b),Math.ceil(w),Math.ceil(h))}
function txt(x,s,px,py,size,col,al){x.font=`600 ${size}px Rubik,sans-serif`;x.textAlign=al||'center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=4;x.strokeStyle='#16121e';x.strokeText(s,px,py);x.fillStyle=col||'#fff';x.fillText(s,px,py)}
/* speech bubble in screen pixels */
function say(x,s,px,py){x.font='600 13px Rubik,sans-serif';const w=x.measureText(s).width+16;px=clamp(px,w/2+4,SCR.W-w/2-4);x.fillStyle='#16121e';x.beginPath();x.roundRect(px-w/2-2,py-14,w+4,28,9);x.fill();x.fillStyle='#fff';x.beginPath();x.roundRect(px-w/2,py-12,w,24,8);x.moveTo(px-5,py+11);x.lineTo(px+5,py+11);x.lineTo(px,py+19);x.fill();x.fillStyle='#1c1826';x.textAlign='center';x.textBaseline='middle';x.fillText(s,px,py+1)}
const num=commas;
const UI={st:'menu',t:0,shake:0,ban:null};
function banner(a,b){UI.ban={a,b,t:2.2}}
function drawBanner(x){const b=UI.ban;if(!b)return;const k=clamp(b.t*3,0,1)*clamp((2.2-b.t)*5,0,1),W=SCR.W;x.globalAlpha=k;x.fillStyle='rgba(12,20,30,.78)';x.fillRect(0,SCR.H*.27,W,b.b?72:52);word(x,b.a,W/2,SCR.H*.27+27,Math.min(30,W*1.5/b.a.length),'#ffd23f');if(b.b)txt(x,b.b,W/2,SCR.H*.27+54,15);x.globalAlpha=1}
/* newspaper front page shown at the end of a round */
const paper=(head,sub)=>`<div class="paper"><small><span>The 850 Gazette</span><span>Late edition</span></small><strong>${head}</strong><em>${sub}</em></div>`;
const Pads=()=>document.querySelectorAll('#pad.drive button');
function mini(G){
  window.onStage=()=>{sizeScreen(...G.view());G.size&&G.size();window.T850&&draw()};
  const c=$('c');let id=null;const at=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)/SCR.k,(e.clientY-r.top)/SCR.k]};
  c.addEventListener('pointerdown',e=>{if(id!==null||UI.st!=='play')return;id=e.pointerId;try{c.setPointerCapture(id)}catch(_){}audio();G.down&&G.down(...at(e));e.preventDefault()});
  c.addEventListener('pointermove',e=>{if(e.pointerId===id)G.move&&G.move(...at(e));else if(id===null&&UI.st==='play'&&G.hover)G.hover(...at(e))});
  const up=e=>{if(e.pointerId!==id)return;id=null;G.up&&G.up(...at(e))};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
  Pads().forEach(b=>{const k=b.dataset.b,on=e=>{try{b.setPointerCapture(e.pointerId)}catch(_){}b.classList.add('on');IN.hold[k]=true;IN.hit[k]=.16;audio();e.preventDefault()},off=()=>{b.classList.remove('on');IN.hold[k]=false};b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off)});
  const D=1/60;let acc=0,odd=0;
  const step=()=>{UI.t+=D;UI.shake=Math.max(0,UI.shake-D*2.4);if(UI.ban&&(UI.ban.t-=D)<=0)UI.ban=null;if(UI.st==='play'){tickInput(D);G.step(D)}else G.idle&&G.idle(D);stepParts(D)};
  const draw=()=>{const g=SCR.g;if(!g)return;g.setTransform(1,0,0,1,0,0);if(UI.shake>0&&!RM)g.setTransform(1,0,0,1,Math.round(rand(-4,4)*UI.shake),Math.round(rand(-4,4)*UI.shake));G.draw(g);const x=blit();if(UI.st==='play'){G.hud(x);drawBanner(x)}};
  /* the game moves in even 1/60 s steps; a screen that refreshes faster only redraws when something moved, and menus redraw half as often */
  const loop=t=>{requestAnimationFrame(loop);let n=0;const dt=frameTime(t);if(!window.T850.hold&&!PAUSE.on){acc+=dt;while(acc>=D-1e-4){acc-=D;step();n++}}if(n&&(UI.st==='play'||(odd^=1)))draw()};
  window.T850=Object.defineProperties({hold:false,G,step(n){for(let i=0;i<n;i++)step()},draw,ui:UI},Object.getOwnPropertyDescriptors(G.hook||{}));
  onStage();G.menu();const prep=()=>G.warm&&warmUp(G.warm(),1);window.warmGame=prep;prep();requestAnimationFrame(loop)}
function play(){window.warmGame&&warmGame();closePanel();UI.st='play';UI.ban=null;IN.hold={};IN.hit={};PT.length=FL.length=0}
