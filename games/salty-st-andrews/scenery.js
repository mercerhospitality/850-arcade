/* pixel scenery parts for the 850 brawlers. Everything stands on y = 202 (the back edge of the floor). */
const HX=a=>a;
function r(x,a,b,w,h,c){x.fillStyle=c;x.fillRect(a|0,b|0,Math.ceil(w),Math.ceil(h))}
function skyBands(g,W,H,cols,hor){const n=cols.length*4;for(let i=0;i<n;i++){const t=i/n*(cols.length-1),a=cols[t|0],b=cols[Math.min(cols.length-1,(t|0)+1)];g.fillStyle=mixc(a,b,t%1);g.fillRect(0,hor*i/n|0,W,Math.ceil(hor/n)+1)}}
const MXC={};function mixc(a,b,t){t=Math.round(t*8)/8;const k=a+b+t;if(MXC[k])return MXC[k];const p=parseInt(a.slice(1),16),q=parseInt(b.slice(1),16),f=s=>Math.round(lerp(p>>s&255,q>>s&255,t));return MXC[k]=`rgb(${f(16)},${f(8)},${f(0)})`}
function cloud(x,a,b,s,c,c2){r(x,a,b,s*3,s*.7,c2);for(const[i,h]of[[.1,.5],[.7,1],[1.4,1.25],[2.1,.7]])r(x,a+i*s,b-h*s*.6,s*.9,h*s*.6+1,c);r(x,a+2,b,s*3-4,s*.4,c)}
function disc(x,cx,cy,rad,c){for(let i=-rad;i<=rad;i+=2){const h=Math.round(Math.sqrt(rad*rad-i*i)/2)*2;r(x,cx-h,cy+i,h*2,2,c)}}
function sign(x,s,a,b,size,c,al){x.font=`400 ${size}px Bungee,Rubik,sans-serif`;x.textAlign=al||'center';x.textBaseline='middle';x.fillStyle=c;x.fillText(s,a,b)}
function palm(x,a,base,h,lean,dk){const t=dk?'#5a4630':'#8a6540',t2=dk?'#46351f':'#6b4c2e';for(let i=0;i<h;i+=4){const q=i/h,dx=lean*q*q;r(x,a+dx-3+q,base-i-4,6-q*2,4,(i/4|0)%2?t:t2)}const X=a+lean,Y=base-h;const g1=dk?'#1f5a3a':'#2f9148',g2=dk?'#17462e':'#1f7038';for(let f=0;f<9;f++){const an=f/9*6.283+.3,L=30+((f*7)%9);for(let i=0;i<L;i+=2){const q=i/L,px=X+Math.cos(an)*i,py=Y+Math.sin(an)*i*.42-Math.sin(q*3)*9+q*q*18;r(x,px,py,3,5-q*3,f%2?g1:g2);if(i%4===0)r(x,px,py+3,2,5-q*3,g2)}}r(x,X-4,Y-2,3,4,'#7a4a24');r(x,X+1,Y-1,4,4,'#8a5a2c')}
function win(x,a,b,w,h,c,fr){r(x,a-1,b-1,w+2,h+2,fr||'#fff');r(x,a,b,w,h,c);r(x,a+1,b+1,w*.35,h*.35,'rgba(255,255,255,.35)')}
function awn(x,a,b,w,c1,c2){for(let i=0;i<w;i+=8){r(x,a+i,b,Math.min(8,w-i),9,(i/8|0)%2?c1:c2);r(x,a+i+1,b+9,Math.min(6,w-i),3,(i/8|0)%2?c1:c2)}r(x,a,b,w,2,'rgba(255,255,255,.35)')}
function planks(x,w,y,h,c1,c2,ln,R){for(let j=0,b=y;b<y+h;j++){const ph=5+j*1.1;r(x,0,b,w,ph,j%2?c1:c2);r(x,0,b+ph-1,w,1,ln);for(let i=(j*37)%60;i<w;i+=60+j*8){r(x,i,b,1,ph-1,ln);r(x,i+3,b+1,1,1,ln)}b+=ph}for(let i=0;i<w/5;i++)r(x,R()*w,y+R()*h,3+R()*9,1,'rgba(0,0,0,.1)')}
function specks(x,w,y,h,n,cols,R){for(let i=0;i<n;i++)r(x,R()*w,y+R()*h,1+(R()*2|0),1,cols[(R()*cols.length)|0])}
function pelicanSit(x,a,b,k){r(x,a-1,b-14,8,10,'#8d7b68');r(x,a-4,b-10,5,8,'#6f5f50');r(x,a+4,b-22,3,10,'#e9e2d2');r(x,a+3,b-25,6,5,'#f4eedd');r(x,a+8,b-22,k?12:9,3,'#f0a53a');r(x,a+7,b-24,1,1,'#111');r(x,a+1,b-4,1,4,'#5a4a3a');r(x,a+4,b-4,1,4,'#5a4a3a')}
/* loose things to smash */
const SMASH={
 cooler:{cols:['#e8433a','#fff','#8fe0ff'],draw(g,x,y){r(g,x-14,y-3,28,4,'rgba(10,8,30,.35)');r(g,x-13,y-19,26,19,OL);r(g,x-12,y-18,24,17,'#d8332a');r(g,x-12,y-7,24,6,'#a82018');r(g,x-13,y-22,26,6,OL);r(g,x-12,y-21,24,4,'#fff');r(g,x-4,y-12,8,3,'#fff')}},
 bin:{cols:['#5a9a4a','#c9d2d8','#fff'],draw(g,x,y){r(g,x-12,y-2,24,4,'rgba(10,8,30,.35)');r(g,x-10,y-28,20,28,OL);r(g,x-9,y-27,18,26,'#4a8a4a');r(g,x-9,y-27,5,26,'#6fb060');r(g,x-9,y-18,18,2,'#2f6a34');r(g,x-9,y-9,18,2,'#2f6a34');r(g,x-12,y-31,24,5,OL);r(g,x-11,y-30,22,3,'#c9d2d8')}},
 castle:{cols:['#f0d8a0','#d8b878','#fff'],draw(g,x,y){r(g,x-16,y-2,32,4,'rgba(10,8,30,.25)');r(g,x-15,y-12,30,12,'#d8b878');r(g,x-14,y-13,28,10,'#f0d8a0');for(const d of[-14,-3,8]){r(g,x+d,y-22,7,20,'#e6c88c');r(g,x+d,y-24,2,3,'#f6e4b4');r(g,x+d+4,y-24,2,3,'#f6e4b4')}r(g,x-2,y-34,1,11,'#8a5a2c');r(g,x-1,y-34,7,4,'#ff5d4a')}},
 barrel:{cols:['#8a5a30','#c08a4e','#4a3018'],draw(g,x,y){r(g,x-12,y-2,24,4,'rgba(10,8,30,.4)');r(g,x-11,y-30,22,30,OL);r(g,x-10,y-29,20,28,'#8a5a30');r(g,x-9,y-29,6,28,'#a8733e');for(const d of[-24,-7])r(g,x-11,y+d,22,3,'#59606e');r(g,x-9,y-32,18,4,OL);r(g,x-8,y-31,16,2,'#c08a4e')}},
 crate:{cols:['#c7a56a','#8a6a3a','#fff'],draw(g,x,y){r(g,x-14,y-2,28,4,'rgba(10,8,30,.4)');r(g,x-13,y-25,26,25,OL);r(g,x-12,y-24,24,23,'#b8925a');for(const d of[-24,-16,-8])r(g,x-12,y+d,24,1,'#6a4c26');for(let i=0;i<24;i+=2)r(g,x-12+i,y-24+i*.95,3,2,'#8a6a3a');r(g,x-12,y-24,2,23,'#d8b878')}},
 trap:{cols:['#c7a56a','#e87a3a','#fff'],draw(g,x,y){r(g,x-14,y-2,28,4,'rgba(10,8,30,.4)');r(g,x-13,y-20,26,20,OL);r(g,x-12,y-19,24,18,'#3a4a50');for(let i=0;i<24;i+=4)r(g,x-12+i,y-19,1,18,'#d8c890');for(let i=0;i<18;i+=4)r(g,x-12,y-19+i,24,1,'#d8c890');r(g,x-5,y-8,10,5,'#e8553a');r(g,x-8,y-10,3,3,'#e8553a');r(g,x+5,y-10,3,3,'#e8553a')}}};
/* food */
const FOOD={
 tail:{n:'Gator tail',heal:35,draw(g,x,y){r(g,x-10,y-2,20,9,OL);r(g,x-9,y-1,18,7,'#e8433a');for(let i=-9;i<9;i+=4)r(g,x+i,y-1,2,7,'#fff');for(const[d,e]of[[-8,-6],[-2,-8],[4,-5]]){r(g,x+d,y+e,6,6,'#8a4a18');r(g,x+d+1,y+e+1,4,4,'#d89038')}}},
 tea:{n:'Sweet tea',heal:20,gain:25,draw(g,x,y){r(g,x-6,y-10,12,18,OL);r(g,x-5,y-9,10,16,'#c8742a');r(g,x-5,y-9,10,4,'#f0d0a0');r(g,x-3,y-7,3,3,'#fff');r(g,x+2,y-16,1,9,'#ff5d4a');r(g,x+3,y-11,5,4,'#ffe04a')}},
 dip:{n:'Smoked fish dip',heal:30,draw(g,x,y){r(g,x-9,y-3,18,9,OL);r(g,x-8,y-2,16,7,'#e9eef2');r(g,x-6,y-5,12,4,'#e6c9a0');r(g,x+3,y-9,5,6,'#d89a4a')}},
 oysters:{n:'Dozen raw',heal:35,draw(g,x,y){r(g,x-12,y+1,24,5,OL);r(g,x-11,y+2,22,3,'#c9d2d8');for(let i=-9;i<9;i+=6){r(g,x+i,y-4,6,5,'#8a8478');r(g,x+i+1,y-3,4,3,'#f1ece0')}r(g,x-2,y-9,5,4,'#ffe04a')}},
 shrimp:{n:'Boiled shrimp',heal:30,draw(g,x,y){r(g,x-10,y,20,7,OL);r(g,x-9,y+1,18,5,'#e8b83a');for(const d of[-8,-2,4]){r(g,x+d,y-6,5,6,'#ff8a6a');r(g,x+d+1,y-4,3,3,'#ffd0bc')}}}};
