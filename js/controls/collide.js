import{distanceToCollider,PLAYER_RADIUS}from "../world/layout.js";
export{PLAYER_RADIUS};
const EPS=1e-4;
const GRAD_H=1e-3;
export const STEP=0.35;
const DEFAULT_ORIGIN=[0,23];
export const MAX_SUBSTEP=0.2;
function boundsOf(c){
if(c.kind==="circle")return{x:c.cx,z:c.cz,r:c.r};
if(c.kind==="capsule"){
return{x:(c.ax + c.bx)/ 2,z:(c.az + c.bz)/ 2,r:Math.hypot(c.bx - c.ax,c.bz - c.az)/ 2 + c.r};
}
return{x:c.cx,z:c.cz,r:Math.hypot(c.hw,c.hd)};
}
export function createCollision(colliders,area,opts={}){
const old=!!(area&&area.x&&area.z);
const box=old ? area:area.town||null;
const limit=!old&&Number.isFinite(area.limit)? area.limit:Infinity;
const origin=(!old&&area.origin)||DEFAULT_ORIGIN;
const groundHeight=(old ? opts.groundHeight:area.groundHeight)||(()=>0);
const terrain=old ? null:area.terrain||null;
const list=colliders.map((c)=>({c,b:boundsOf(c),id:c.id}));
const regOf=typeof opts.register==="function" ? opts.register:()=>null;
const entryOf=new WeakMap();
const scratch=[],regScratch=[];
const cand=(x,z,r)=>{
const reg=regOf();
if(!reg||!reg.size)return list;
let hits;
if(typeof reg.nearInto==="function")hits=reg.nearInto(x,z,r,regScratch);
else hits=reg.near(x,z,r);
scratch.length=0;
for(let i=0;i<list.length;i++)scratch.push(list[i]);
for(let i=0;i<hits.length;i++){
const c=hits[i];
let e=entryOf.get(c);
if(!e)entryOf.set(c,(e={c,b:boundsOf(c),id:c.id}));
scratch.push(e);
}
return scratch;
};
const dyn=new Map();
const[x0,x1]=box ? box.x:[-Infinity,Infinity];
const[z0,z1]=box ? box.z:[-Infinity,Infinity];
const radial=limit<Infinity;
const near=(e,x,z,r)=>Math.hypot(x - e.b.x,z - e.b.z)<=e.b.r + r + 0.05;
const topOf=(c)=>(typeof c.top==="number" ? c.top:Infinity);
const outside=(x,z,r)=>{
if(radial){
if(Math.hypot(x - origin[0],z - origin[1])>limit - r + EPS)return true;
}else if(x<x0 + r - EPS||x>x1 - r + EPS||z<z0 + r - EPS||z>z1 - r + EPS)return true;
return!!terrain&&!terrain.walkable(x,z);
};
function blocked(x,z,r=PLAYER_RADIUS,y=0){
if(outside(x,z,r))return true;
for(const e of cand(x,z,r))if(near(e,x,z,r)&&topOf(e.c)>y + STEP&&distanceToCollider(e.c,x,z)<r - EPS)return true;
return false;
}
function resolve(x,z,r=PLAYER_RADIUS,y=0){
for(let pass=0;pass<4;pass++){
let moved=false;
for(const e of cand(x,z,r + 1)){
if(!near(e,x,z,r)||!(topOf(e.c)>y + STEP))continue;
const d=distanceToCollider(e.c,x,z);
if(d>=r)continue;
let gx=distanceToCollider(e.c,x + GRAD_H,z)- distanceToCollider(e.c,x - GRAD_H,z);
let gz=distanceToCollider(e.c,x,z + GRAD_H)- distanceToCollider(e.c,x,z - GRAD_H);
let len=Math.hypot(gx,gz);
if(len<1e-9){gx=x - e.b.x;gz=z - e.b.z;len=Math.hypot(gx,gz);}
if(len<1e-9){gx=0;gz=1;len=1;}
const push=r - d + 1e-4;
x +=(gx / len)*push;
z +=(gz / len)*push;
moved=true;
}
if(radial){
const dx=x - origin[0],dz=z - origin[1],m=Math.hypot(dx,dz),lim=limit - r;
if(m>lim&&m>0){x=origin[0]+(dx / m)*lim;z=origin[1]+(dz / m)*lim;moved=true;}
}else{
const cx=Math.min(Math.max(x,x0 + r),x1 - r);
const cz=Math.min(Math.max(z,z0 + r),z1 - r);
if(cx!==x||cz!==z){x=cx;z=cz;moved=true;}
}
if(!moved)break;
}
return{x,z};
}
function segmentClear(a,b,r=PLAYER_RADIUS,y=0){
const len=Math.hypot(b.x - a.x,b.z - a.z);
const n=Math.max(1,Math.ceil(len / 0.2));
for(let i=0;i<=n;i++){
const t=i / n;
if(blocked(a.x +(b.x - a.x)*t,a.z +(b.z - a.z)*t,r,y))return false;
}
return true;
}
function move(x,z,dx,dz,r=PLAYER_RADIUS,y=0){
const len=Math.hypot(dx,dz);
const n=Math.max(1,Math.ceil(len / MAX_SUBSTEP));
const sx=dx / n,sz=dz / n;
let hit=false;
for(let i=0;i<n;i++){
const nx=x + sx,nz=z + sz;
if(!blocked(nx,nz,r,y)){x=nx;z=nz;continue;}
hit=true;
const p=resolve(nx,nz,r,y);
if(!blocked(p.x,p.z,r,y)){x=p.x;z=p.z;}else break;
}
return{x,z,hit};
}
function groundAt(x,z,y=0){
let g=groundHeight(x,z);
for(const e of cand(x,z,0.1)){
const c=e.c;
if(!c.standable||!(c.top>g)||c.top>y + STEP||!near(e,x,z,0.1))continue;
if(distanceToCollider(c,x,z)<0.1)g=c.top;
}
return g;
}
function landingOn(x,z,yPrev,yNew){
let best=null;
const g=groundHeight(x,z);
if(g>=yNew)best=g;
for(const e of cand(x,z,0.1)){
const c=e.c;
if(!c.standable||!Number.isFinite(c.top)||!near(e,x,z,0.1))continue;
if(c.top<=yPrev + 1e-6&&c.top>=yNew&&(best===null||c.top>best)&&distanceToCollider(c,x,z)<0.1)best=c.top;
}
return best;
}
function escape(x,z,r=PLAYER_RADIUS,y=0){
const p=resolve(x,z,r,y);
if(!blocked(p.x,p.z,r,y))return p;
for(let ring=0.5;ring<=8;ring +=0.5){
const n=Math.max(8,Math.round(ring*12));
for(let i=0;i<n;i++){
const a=(i / n)*Math.PI*2;
const qx=x + Math.cos(a)*ring,qz=z + Math.sin(a)*ring;
if(!blocked(qx,qz,r,y))return{x:qx,z:qz};
}
}
return p;
}
const makeEntry=(id,shape)=>({c:{...shape,id},b:boundsOf(shape),id,dynamic:true});
function addDynamic(id,shape){
if(dyn.has(id))return update(id,shape);
const e=makeEntry(id,shape);
dyn.set(id,e);
list.push(e);
return true;
}
function update(id,shape){
const e=dyn.get(id);
if(!e)return false;
e.c={...shape,id};
e.b=boundsOf(shape);
return true;
}
function remove(id){
const e=dyn.get(id);
if(!e)return false;
dyn.delete(id);
list.splice(list.indexOf(e),1);
return true;
}
return{
resolve,escape,blocked,segmentClear,move,groundAt,landingOn,addDynamic,update,remove,
get count(){return list.length;},
get dynamicCount(){return dyn.size;},
groundHeight,
};
}
export function buildColliders(layout){
return createCollision(layout.colliders(),layout.playerArea());
}
