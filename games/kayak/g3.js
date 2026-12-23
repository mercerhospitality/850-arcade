/* Low-poly 3D helpers on three.js: one merged, vertex-coloured mesh per object. */
const LMAT=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true});
const GLOW=new THREE.MeshBasicMaterial({vertexColors:true});
class Mod{constructor(){this.p=[];this.n=[];this.c=[]}
  add(g,col,m){g=g.index?g.toNonIndexed():g;if(m)g.applyMatrix4(m);const p=g.attributes.position,n=g.attributes.normal,c=new THREE.Color(col);for(let i=0;i<p.count;i++){this.p.push(p.getX(i),p.getY(i),p.getZ(i));this.n.push(n.getX(i),n.getY(i),n.getZ(i));this.c.push(c.r,c.g,c.b)}return this}
  static m(x,y,z,o){o=o||{};return new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx||0,o.ry||0,o.rz||0,'YXZ')),new THREE.Vector3(o.sx||1,o.sy||1,o.sz||1))}
  /* y is the centre for every shape */
  box(x,y,z,w,h,d,col,o){return this.add(new THREE.BoxGeometry(w,h,d),col,Mod.m(x,y,z,o))}
  cyl(x,y,z,r1,r2,h,col,n,o){return this.add(new THREE.CylinderGeometry(r1,r2,h,n||8),col,Mod.m(x,y,z,o))}
  ball(x,y,z,r,col,o){return this.add(new THREE.IcosahedronGeometry(r,o&&o.d!=null?o.d:1),col,Mod.m(x,y,z,o))}
  cone(x,y,z,r,h,col,n,o){return this.add(new THREE.ConeGeometry(r,h,n||7),col,Mod.m(x,y,z,o))}
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));return g}
  mesh(glow){return new THREE.Mesh(this.geo(),glow?GLOW:LMAT)}
  palm(x,y,z,h,q){q=q||Math.random;const L=.5+q();for(let i=0;i<5;i++){const t=i/5;this.cyl(x+t*t*L,y+h*(t+.1),z,.13-.04*t+.04,.17-.04*t+.04,h/5+.05,i%2?'#8a6a45':'#7a5c3b',6,{rz:-t*.25})}const tx=x+L,ty=y+h;for(let i=0;i<8;i++){const a=i/8*TAU+q()*.5,r=1.5+q()*.4,g=i%2?'#3f9a45':'#2f7d3c';this.box(tx+Math.cos(a)*.75,ty+.18,z+Math.sin(a)*.75,r,.06,.42,g,{ry:-a,rz:.12});this.box(tx+Math.cos(a)*1.85,ty-.22,z+Math.sin(a)*1.85,1.15,.05,.3,g,{ry:-a,rz:-.75})}this.ball(tx,ty-.05,z,.2,'#6b4a2a',{d:0});return this}}
/* sign painted on a canvas */
function sign3(w,h,draw){const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);draw(c.getContext('2d'),c.width,c.height);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}))}
/* smooth noise read from a small repeating picture: one lookup instead of sixteen sines for every pixel */
const NTEX=(()=>{const n=256,d=new Uint8Array(n*n),R=rng(77);for(let i=0;i<d.length;i++)d[i]=R()*256;const t=new THREE.DataTexture(d,n,n,THREE.RedFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;return t})();
const NOISE=`uniform sampler2D nt;float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(nt,(i+f+.5)/256.).r;}`;
function stage(fov){const c=$('c'),g=document.createElement('canvas');c.before(g);let r;try{r=new THREE.WebGLRenderer({canvas:g,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:!!window.SHOOT})}catch(e){$('ovP').textContent='This game needs 3D graphics, which this browser has turned off.';$('go').hidden=true;throw e}
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(fov,1,.1,600),S={r,sc,cam,G:null,fit(){S.G=fit(c);r.setPixelRatio(Math.min(1.75,QCAP,devicePixelRatio||1));r.setSize(S.G.W,S.G.H,false);cam.aspect=S.G.W/S.G.H;S.onfit&&S.onfit();cam.updateProjectionMatrix()},
  to2(v){const q=v.clone().project(cam);return{x:(q.x+1)/2*S.G.W,y:(1-q.y)/2*S.G.H,b:q.z>1}}};/* draw every hidden model once behind the start screen, so nothing has to load in the middle of a game */
  S.warm=()=>{const L=[];sc.traverse(o=>{L.push([o,o.visible,o.frustumCulled]);o.visible=true;o.frustumCulled=false});r.render(sc,cam);for(const [o,v,f] of L){o.visible=v;o.frustumCulled=f}r.render(sc,cam)};
  S.fit();new ResizeObserver(()=>S.fit()).observe(c);return S}
