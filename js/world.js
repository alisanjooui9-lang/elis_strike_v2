// ===== world.js : 12x12 km streamed open world (stage 1: terrain, biomes, chunks, LOD) =====
const W=(()=>{
const SIZE=12000,HALF=6000,CH=250,SEA=0;
const hash=(x,z)=>{let h=Math.imul(x|0,374761393)+Math.imul(z|0,668265263);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
const noise=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),f=x-i,g=z-j,u=f*f*(3-2*f),v=g*g*(3-2*g),a=hash(i,j),b=hash(i+1,j),c=hash(i,j+1),d=hash(i+1,j+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const CITY={x:0,z:0,r:1100},VILL={x:-2600,z:2200,r:420},LAKE={x:2400,z:1800,r:800};
const riverX=z=>1600+Math.sin(z/900)*500+Math.sin(z/370)*120;
const ROADS_X=[0,-2600],ROADS_Z=[0,2200];
const onRoad=(x,z)=>ROADS_X.some(r=>Math.abs(x-r)<8)||ROADS_Z.some(r=>Math.abs(z-r)<8);
function height(x,z){
 let h=12+noise(x/700,z/700)*28+noise(x/160,z/160)*6;
 const m=sm(1200,3800,-z-x*.3); // mountains in the north
 if(m>0){const r=1-Math.abs(noise(x/850+7,z/850)*2-1);h+=m*(r*r*420+noise(x/220,z/220)*60)}
 for(const p of[CITY,VILL]){const k=1-sm(p.r,p.r*1.6,Math.hypot(x-p.x,z-p.z));h+=(22-h)*k}
 const lk=1-sm(LAKE.r*.6,LAKE.r*1.2,Math.hypot(x-LAKE.x,z-LAKE.z));h+=(-9-h)*lk;
 const rv=1-sm(30,130,Math.abs(x-riverX(z)));h+=(-5-h)*rv;
 const coast=sm(4600,5500,z);h+=(-12-h)*coast; // southern coast
 return h}
const biome=(x,z,h)=>onRoad(x,z)&&h>0?'road':h<1.5?'sand':Math.hypot(x,z)<CITY.r?'city':Math.hypot(x-VILL.x,z-VILL.z)<VILL.r?'village':h>260?'snow':h>110?'rock':noise(x/500+31,z/500)>.52?'forest':'grass';
const COL={road:0x3a3d40,sand:0xd9c58c,city:0x7d8288,village:0x9a8a5c,snow:0xf2f5f8,rock:0x77716a,forest:0x2f5a2c,grass:0x5f8a3a};
return{SIZE,HALF,CH,SEA,hash,height,biome,onRoad,COL,CITY,VILL}})();
