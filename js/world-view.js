// ===== world-view.js : chunk streaming, instancing, player =====
const R=new THREE.WebGLRenderer({antialias:false});R.setPixelRatio(Math.min(devicePixelRatio,1.25));R.setSize(innerWidth,innerHeight);document.body.appendChild(R.domElement);
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(72,innerWidth/innerHeight,.3,2000);
sc.background=new THREE.Color(0x9cc4e8);sc.fog=new THREE.Fog(0x9cc4e8,250,900);
sc.add(new THREE.HemisphereLight(0xdde8ff,0x555048,.85));const sun=new THREE.DirectionalLight(0xfff0d8,.8);sun.position.set(1,2,1);sc.add(sun);
addEventListener('resize',()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()});
const L=c=>new THREE.MeshLambertMaterial({color:c});
const terr=new THREE.MeshLambertMaterial({vertexColors:true}),water=new THREE.Mesh(new THREE.PlaneGeometry(W.SIZE,W.SIZE).rotateX(-Math.PI/2),new THREE.MeshPhongMaterial({color:0x2a6f9e,transparent:true,opacity:.82}));sc.add(water);
const box=new THREE.BoxGeometry(1,1,1).translate(0,.5,0),trunk=new THREE.CylinderGeometry(.25,.4,3,5).translate(0,1.5,0),pine=new THREE.ConeGeometry(2.2,6,6).translate(0,5.5,0),roof=new THREE.ConeGeometry(.75,1,4).rotateY(Math.PI/4).translate(0,.5,0);
const M={trunk:L(0x5a3d25),pine:L(0x2e6b34),roof:L(0x9b4a32),deck:L(0x55585c),house:[0xd8c7a6,0xb9a58a,0xcfd6da].map(L),tower:[0x8fa3b8,0x6d7885,0xb8a08a,0x546a80].map(L)};
const chunks=new Map();
function inst(g,geo,mat,list){if(!list.length)return;const m=new THREE.InstancedMesh(geo,mat,list.length),o=new THREE.Object3D();list.forEach((t,i)=>{o.position.set(t[0],t[1],t[2]);o.scale.set(t[3],t[4],t[5]);o.updateMatrix();m.setMatrixAt(i,o.matrix)});g.add(m)}
function make(cx,cz,lod){const g=new THREE.Group(),S=W.CH,n=[24,12,6][lod],x0=cx*S,z0=cz*S;
 const geo=new THREE.PlaneGeometry(S,S,n,n).rotateX(-Math.PI/2),p=geo.attributes.position,col=[],c=new THREE.Color();
 for(let i=0;i<p.count;i++){const x=x0+S/2+p.getX(i),z=z0+S/2+p.getZ(i),h=W.height(x,z);p.setXYZ(i,x,h,z);c.setHex(W.COL[W.biome(x,z,h)]).multiplyScalar(.9+W.hash(x|0,z|0)*.18);col.push(c.r,c.g,c.b)}
 geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals();g.add(new THREE.Mesh(geo,terr));
 const tr=[],cr=[],rf=[],bl={},solid=[];
 const put=(k,v)=>(bl[k]=bl[k]||[]).push(v);
 // buildings on a 50 m grid
 for(let a=0;a<5;a++)for(let b=0;b<5;b++){const x=x0+25+a*50,z=z0+25+b*50,h=W.height(x,z),bm=W.biome(x,z,h),r=W.hash(x,z);
  if(W.onRoad(x-18,z)||W.onRoad(x+18,z)||W.onRoad(x,z-18)||W.onRoad(x,z+18)||W.onRoad(x,z))continue;
  if(bm=='city'){const d=1-Math.hypot(x,z)/W.CITY.r,w=18+r*14,ht=8+d*d*90*W.hash(z,x)+r*10;put('t'+(r*4|0),[x,h,z,w,ht,w]);solid.push([x,z,w/2,h+ht])}
  else if(bm=='village'&&r<.7){const w=8+r*5;put('h'+(r*30%3|0),[x,h,z,w,4.5,w]);rf.push([x,h+4.5,z,w,2.6,w]);solid.push([x,z,w/2,h+4.5])}}
 if(lod<2){const step=lod?22:13;for(let x=x0+5;x<x0+S;x+=step)for(let z=z0+5;z<z0+S;z+=step){const jx=x+(W.hash(x,z)-.5)*step,jz=z+(W.hash(z,x)-.5)*step,h=W.height(jx,jz),bm=W.biome(jx,jz,h),r=W.hash(jx*7|0,jz*7|0);
  if(bm=='forest'||(bm=='grass'&&r<.04)){const s=.7+r*.8;tr.push([jx,h,jz,s,s,s]);cr.push([jx,h,jz,s,s,s])}}}
 inst(g,trunk,M.trunk,tr);inst(g,pine,M.pine,cr);inst(g,roof,M.roof,rf);
 for(const k in bl)inst(g,box,(k[0]=='t'?M.tower:M.house)[+k[1]],bl[k]);
 sc.add(g);return{g,lod,solid}}
function drop(c){sc.remove(c.g);c.g.traverse(o=>{if(o.isMesh&&o.material===terr)o.geometry.dispose();if(o.isInstancedMesh)o.dispose()})}
// build at most 2 chunks per frame, nearest first
function stream(){const px=Math.floor(P.x/W.CH),pz=Math.floor(P.z/W.CH),need=[],keep=new Set(),lim=W.HALF/W.CH;
 for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){const cx=px+i,cz=pz+j;if(cx<-lim||cx>=lim||cz<-lim||cz>=lim)continue;const d=Math.max(Math.abs(i),Math.abs(j)),lod=d<2?0:d<3?1:2,k=cx+','+cz;keep.add(k);const c=chunks.get(k);if(!c||c.lod!=lod)need.push([d,cx,cz,lod,k])}
 need.sort((a,b)=>a[0]-b[0]);for(const[,cx,cz,lod,k]of need.slice(0,2)){const o=chunks.get(k);if(o)drop(o);chunks.set(k,make(cx,cz,lod))}
 for(const[k,c]of chunks)if(!keep.has(k)){drop(c);chunks.delete(k)}}
const P={x:0,z:60,y:30,vy:0},keys={};let yaw=0,pitch=0,mv=null,lk=null,jx=0,jy=0,jump=0,fast=1;
const blocked=(x,z)=>{for(const c of chunks.values())for(const[bx,bz,r,top]of c.solid)if(Math.abs(x-bx)<r+.5&&Math.abs(z-bz)<r+.5&&P.y<top)return true;return false};
const floor=(x,z)=>Math.max(W.height(x,z),-1.2);
addEventListener('keydown',e=>{keys[e.code]=1;if(e.code=='Space')jump=1});addEventListener('keyup',e=>keys[e.code]=0);
R.domElement.onpointerdown=e=>{const t={id:e.pointerId,x:e.clientX,y:e.clientY};if(e.clientX<innerWidth/2)mv=t;else lk=t};
addEventListener('pointermove',e=>{if(mv&&e.pointerId==mv.id){jx=Math.max(-1,Math.min(1,(e.clientX-mv.x)/50));jy=Math.max(-1,Math.min(1,(mv.y-e.clientY)/50))}if(lk&&e.pointerId==lk.id){yaw-=(e.clientX-lk.x)*.005;pitch=Math.max(-1.3,Math.min(1.3,pitch-(e.clientY-lk.y)*.004));lk.x=e.clientX;lk.y=e.clientY}});
const up=e=>{if(mv&&e.pointerId==mv.id){mv=null;jx=jy=0}if(lk&&e.pointerId==lk.id)lk=null};addEventListener('pointerup',up);addEventListener('pointercancel',up);
document.getElementById('bj').onclick=()=>jump=1;document.getElementById('bf').onclick=e=>{fast=fast>1?1:12;e.target.textContent=fast>1?'خودرو: روشن':'خودرو: خاموش'};
let last=performance.now();
(function loop(n=last){requestAnimationFrame(loop);const dt=Math.min(.05,Math.max(0,(n-last)/1000));last=n;stream();
 const ix=jx+(keys.KeyD?1:0)-(keys.KeyA?1:0),iy=jy+(keys.KeyW?1:0)-(keys.KeyS?1:0),sp=7*fast*dt,fx=-Math.sin(yaw),fz=-Math.cos(yaw),lim=W.HALF-5,cl=v=>Math.max(-lim,Math.min(lim,v));
 const nx=cl(P.x+(fx*iy-fz*ix)*sp),nz=cl(P.z+(fz*iy+fx*ix)*sp);if(!blocked(nx,P.z))P.x=nx;if(!blocked(P.x,nz))P.z=nz;
 const g=floor(P.x,P.z);if(jump&&P.y<=g+.1)P.vy=8;jump=0;P.vy-=18*dt;P.y+=P.vy*dt;if(P.y<g||(P.vy<=0&&P.y-g<1.5)){P.y=g;P.vy=0}
 cam.position.set(P.x,P.y+1.7,P.z);cam.rotation.set(pitch,yaw,0,'YXZ');
 document.getElementById('pos').textContent=W.biome(P.x,P.z,g)+' · '+(P.x|0)+', '+(P.z|0);R.render(sc,cam)})();
