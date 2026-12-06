import*as THREE from "three";
import{toon,RAIL_NIGHT}from "../style/materials.js";
import{heightAt}from "./height.js";
import{
ORIGIN,TERRAIN,TIER_DETAIL,TRACK,ROAD,RANCH_ROAD,RIVER,riverPath,roadPath,ranchRoadPath,trackPath,distToPolyline,
}from "./biome-data.js";
const TOWN_R=150;
const clamp01=(v)=>Math.max(0,Math.min(1,v));
const smooth=(t)=>t*t*(3 - 2*t);
const lerp=(a,b,t)=>a +(b - a)*t;
export function ribbonLift(d){return 0.05 + 1.25e-6*d*d;}
const _c=new THREE.Color();
const rgb=(hex)=>{_c.set(hex);return[_c.r,_c.g,_c.b];};
function groundColor(r){
const t=smooth(clamp01((r - 150)/ 110));
const a=rgb(TERRAIN.ground),b=rgb(TERRAIN.desert);
return[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
}
class Builder{
constructor(){this.pos=[];this.col=[];this.idx=[];}
v(x,y,z,c){this.pos.push(x,y,z);this.col.push(c[0],c[1],c[2]);return this.pos.length / 3 - 1;}
tri(a,b,c){this.idx.push(a,b,c);}
get tris(){return this.idx.length / 3;}
}
export function makeTerrain(tier="high"){
const api={tier:null};
const mat=toon();
const mesh=new THREE.Mesh(new THREE.BufferGeometry(),mat);
mesh.name="ground";mesh.receiveShadow=true;mesh.castShadow=false;mesh.userData.noOutline=true;mesh.frustumCulled=false;
let rings,seg,H,ringVerts;
function build(t){
const detail=TIER_DETAIL[t]||TIER_DETAIL.high;
api.tier=TIER_DETAIL[t]? t:"high";
seg=detail.angular;
const nominal=api.tier==="low" ? TERRAIN.ringsLow:TERRAIN.rings;
const k=1 / Math.cos(Math.PI / seg);
rings=nominal.map((r)=>r*k);
const B=new Builder();
const center=B.v(ORIGIN[0],0,ORIGIN[1],rgb(TERRAIN.ground));
ringVerts=[];
H=[];
for(let i=0;i<1;i++){
ringVerts.push(B.pos.length / 3);
H.push([]);
for(let j=0;j<seg;j++){
const a=(j / seg)*Math.PI*2,x=ORIGIN[0]+ rings[i]*Math.cos(a),z=ORIGIN[1]+ rings[i]*Math.sin(a);
const h=0;
H[i].push(h);
B.v(x,h,z,groundColor(nominal[i]));
}
}
for(let j=0;j<seg;j++)B.tri(center,ringVerts[0]+(j + 1)%seg,ringVerts[0]+ j);
for(let i=0;i + 1<1;i++){
for(let j=0;j<seg;j++){
const j1=(j + 1)%seg,a=ringVerts[i]+ j,b=ringVerts[i]+ j1,c=ringVerts[i + 1]+ j,d=ringVerts[i + 1]+ j1;
B.tri(a,b,c);B.tri(b,d,c);
}
}
const terrainTris=B.tris;
api.ribbonVertexStart=B.pos.length / 3;
addRibbons(B,detail);
const g=new THREE.BufferGeometry();
g.setAttribute("position",new THREE.Float32BufferAttribute(B.pos,3));
const dayCol=B.col.slice(),desert=rgb(TERRAIN.desert);
for(let v=0;v<api.ribbonVertexStart;v++){dayCol[v*3]=desert[0];dayCol[v*3 + 1]=desert[1];dayCol[v*3 + 2]=desert[2];}
const night=new THREE.Float32BufferAttribute(B.col,3),day=new THREE.Float32BufferAttribute(dayCol,3);
g.setAttribute("colorNight",night);
g.setAttribute("colorDay",day);
g.setAttribute("color",api.rig==="day" ? day:night);
g.setIndex(B.idx);
g.computeVertexNormals();
g.computeBoundingSphere();
if(mesh.geometry)mesh.geometry.dispose();
mesh.geometry=g;
api.terrainTris=terrainTris;
api.tris=B.tris;
api.ribbonTris=B.tris - terrainTris;
}
function surfaceAt(x,z){
const r=Math.hypot(x - ORIGIN[0],z - ORIGIN[1]);
return r<=TOWN_R ? 0:heightAt(x,z);
}
function strip(B,poly,width,color,{from=0,to=poly.length - 1,extraLift=0,stepEvery=1,maxR=TOWN_R,minR=0,flip=false}={}){
let prev=null;
for(let i=from;i<=to;i +=stepEvery){
const p=poly[i],q=poly[Math.min(to,i + 1)],o=poly[Math.max(from,i - 1)];
const r=Math.hypot(p[0]- ORIGIN[0],p[1]- ORIGIN[1]);
if(r>maxR||r<minR){prev=null;continue;}
let tx=q[0]- o[0],tz=q[1]- o[1];const tl=Math.hypot(tx,tz)||1;tx /=tl;tz /=tl;
const nx=-tz,nz=tx,hw=width / 2;
const L=[p[0]+ nx*hw,p[1]+ nz*hw],R=[p[0]- nx*hw,p[1]- nz*hw];
const y=(pt)=>surfaceAt(pt[0],pt[1])+ ribbonLift(Math.hypot(pt[0]- ORIGIN[0],pt[1]- ORIGIN[1]))+ extraLift;
const a=B.v(L[0],y(L),L[1],color),b=B.v(R[0],y(R),R[1],color);
if(prev){if(flip){B.tri(prev[0],a,prev[1]);B.tri(prev[1],a,b);}else{B.tri(prev[0],prev[1],a);B.tri(prev[1],b,a);}}
prev=[a,b];
}
}
function ties(B,poly,every,width,len,color,maxR=TOWN_R,flip=false){
let acc=0;
for(let i=1;i<poly.length;i++){
acc +=Math.hypot(poly[i][0]- poly[i - 1][0],poly[i][1]- poly[i - 1][1]);
if(acc<every)continue;
acc=0;
const p=poly[i],o=poly[i - 1];
if(Math.hypot(p[0]- ORIGIN[0],p[1]- ORIGIN[1])>maxR)continue;
let tx=p[0]- o[0],tz=p[1]- o[1];const tl=Math.hypot(tx,tz)||1;tx /=tl;tz /=tl;
const nx=-tz,nz=tx,hl=len / 2,hw=width / 2;
const corners=[[p[0]+ nx*hl + tx*hw,p[1]+ nz*hl + tz*hw],[p[0]- nx*hl + tx*hw,p[1]- nz*hl + tz*hw],
[p[0]- nx*hl - tx*hw,p[1]- nz*hl - tz*hw],[p[0]+ nx*hl - tx*hw,p[1]+ nz*hl - tz*hw]];
const ids=corners.map((c)=>B.v(c[0],surfaceAt(c[0],c[1])+ ribbonLift(Math.hypot(c[0]- ORIGIN[0],c[1]- ORIGIN[1]))+ 0.02,c[1],color));
if(flip){B.tri(ids[0],ids[2],ids[1]);B.tri(ids[0],ids[3],ids[2]);}else{B.tri(ids[0],ids[1],ids[2]);B.tri(ids[0],ids[2],ids[3]);}
}
}
function offsetLine(poly,off){
return poly.map((p,i)=>{
const q=poly[Math.min(poly.length - 1,i + 1)],o=poly[Math.max(0,i - 1)];
let tx=q[0]- o[0],tz=q[1]- o[1];const tl=Math.hypot(tx,tz)||1;tx /=tl;tz /=tl;
return[p[0]- tz*off,p[1]+ tx*off];
});
}
function addRibbons(B,detail){
const lowT=api.tier==="low";
strip(B,riverPath,RIVER.widthNear + 2*9,rgb(TERRAIN.bank),{stepEvery:lowT ? 3:2});
strip(B,roadPath,ROAD.width,rgb(TERRAIN.roadDirt),{extraLift:0.01,stepEvery:lowT ? 5:3});
strip(B,ranchRoadPath,RANCH_ROAD.width,rgb(TERRAIN.roadDirt),{extraLift:0.01,stepEvery:3});
const[z0,z1]=TRACK.townZ;
const outside=trackPath.map((p,i)=>({p,i})).filter(({p})=>p[1]<z0||p[1]>z1);
const iN=outside.filter(({p})=>p[1]<z0).map((o)=>o.i),iS=outside.filter(({p})=>p[1]>z1).map((o)=>o.i);
for(const idx of[iN,iS]){
if(!idx.length)continue;
const from=Math.max(0,idx[0]- 1),to=Math.min(trackPath.length - 1,idx[idx.length - 1]+ 1);
const sub=trackPath.slice(from,to + 1);
strip(B,sub,3.2,rgb(TERRAIN.ballast),{stepEvery:2,flip:true});
const near=sub.filter((p)=>Math.hypot(p[0]- ORIGIN[0],p[1]- ORIGIN[1])<=TOWN_R);
if(!lowT){
strip(B,offsetLine(near,0.72),0.14,rgb(RAIL_NIGHT),{extraLift:0.03,stepEvery:2,flip:true});
strip(B,offsetLine(near,-0.72),0.14,rgb(RAIL_NIGHT),{extraLift:0.03,stepEvery:2,flip:true});
}
ties(B,sub,detail.tieEvery,0.28,2.5,rgb(TERRAIN.tie),TOWN_R);
}
}
api.rig="night";
api.setRig=(name)=>{
api.rig=name==="day" ? "day":"night";
const g=mesh.geometry;
if(g.getAttribute("colorDay"))g.setAttribute("color",g.getAttribute(api.rig==="day" ? "colorDay":"colorNight"));
return api;
};
build(tier);
api.mesh=mesh;
api.surfaceAt=surfaceAt;
api.rebuild=(t)=>{if((TIER_DETAIL[t]? t:"high")!==api.tier)build(t);return api;};
Object.defineProperty(api,"rings",{get:()=>rings});
return api;
}
function bary(x,z,[a,b,c]){
const d=(b[2]- c[2])*(a[0]- c[0])+(c[0]- b[0])*(a[2]- c[2]);
if(Math.abs(d)<1e-12)return null;
const w0=((b[2]- c[2])*(x - c[0])+(c[0]- b[0])*(z - c[2]))/ d;
const w1=((c[2]- a[2])*(x - c[0])+(a[0]- c[0])*(z - c[2]))/ d;
const w2=1 - w0 - w1;
const e=-1e-5;
return w0>=e&&w1>=e&&w2>=e ?[w0,w1,w2]:null;
}
