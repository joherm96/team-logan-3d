import*as THREE from "three";
import{Kit,prismGeometry}from "./buildings.js";
import{PAL,RAIL_NIGHT}from "../style/materials.js";
import{TERRAIN}from "./biome-data.js";
const WOOD_LIGHT=0x6b4e3a;
const IRON=0x2b2630;
const STONE=0x6a6e7c;
const STONE_DARK=0x555968;
const WATER=0x25365a;
const cyl=(rt,rb,h,seg=8)=>new THREE.CylinderGeometry(rt,rb,h,seg);
export function barrel(kit,x,z,ry=0){
kit.geo(cyl(0.34,0.34,0.9,8),x,0.45,z,WOOD_LIGHT,{rot:[0,ry,0]});
for(const y of[0.2,0.7])kit.geo(cyl(0.36,0.36,0.06,8),x,y,z,IRON);
kit.geo(cyl(0.3,0.3,0.02,8),x,0.91,z,PAL.wood);
}
export function crate(kit,x,y,z,size=0.7,ry=0){
kit.box(size,size,size,x,y + size / 2,z,WOOD_LIGHT,{rot:[0,ry,0]});
kit.box(size + 0.04,0.06,size + 0.04,x,y + size,z,PAL.wood,{rot:[0,ry,0]});
}
function lamp(kit){
kit.geo(cyl(0.07,0.1,3.0,6),0,1.5,0,IRON);
kit.geo(cyl(0.16,0.16,0.12,6),0,0.06,0,IRON);
kit.box(0.7,0.07,0.07,0,3.0,0,IRON);
kit.box(0.34,0.06,0.34,0,2.62,0,IRON);
kit.glowBox(0.26,0.36,0.26,0,2.82,0,PAL.litDoor);
for(const[sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1]])kit.box(0.03,0.4,0.03,sx*0.14,2.82,sz*0.14,IRON);
kit.geo(new THREE.ConeGeometry(0.28,0.2,4),0,3.12,0,IRON,{rot:[0,Math.PI / 4,0]});
}
function trough(kit){
kit.box(1.9,0.4,0.7,0,0.5,0,PAL.wood);
kit.box(1.7,0.02,0.5,0,0.7,0,WATER);
for(const sx of[-0.8,0.8])kit.box(0.14,0.3,0.6,sx,0.15,0,WOOD_LIGHT);
}
function well(kit){
kit.geo(cyl(1.0,1.1,0.95,12),0,0.475,0,STONE);
kit.geo(cyl(0.78,0.78,0.02,12),0,0.95,0,WATER);
kit.geo(cyl(1.05,1.05,0.1,12),0,0.95,0,STONE_DARK);
for(const sx of[-1,1])kit.box(0.16,2.4,0.16,sx*0.95,1.9,0,PAL.wood);
kit.geo(prismGeometry(2.6,0.9,2.0),0,3.05,0,PAL.roof,{rot:[0,Math.PI / 2,0]});
kit.box(0.12,0.12,2.0,0,2.7,0,PAL.wood);
kit.box(0.02,0.6,0.02,0.2,2.35,0,PAL.grey);
kit.geo(cyl(0.16,0.12,0.2,8),0.2,2.0,0,WOOD_LIGHT);
}
function cactus(kit,seed){
const g=PAL.cactus,g2=0x37604a;
kit.geo(cyl(0.28,0.34,3.0,8),0,1.5,0,g);
kit.geo(new THREE.SphereGeometry(0.28,8,5),0,3.0,0,g);
const flip=seed%2 ? -1:1;
kit.box(0.5,0.26,0.26,flip*0.45,1.6,0,g2);
kit.geo(cyl(0.13,0.15,1.0,6),flip*0.7,2.1,0,g2);
kit.box(0.5,0.24,0.24,-flip*0.42,1.2,0,g2);
kit.geo(cyl(0.12,0.14,0.7,6),-flip*0.66,1.6,0,g2);
}
function watertower(kit){
for(const sx of[-1,1])for(const sz of[-1,1]){
kit.geo(cyl(0.16,0.2,8.2,6),sx*1.6,4.1,sz*1.6,PAL.wood,{rot:[sz*0.05,0,-sx*0.05]});
}
for(const y of[2.5,5.2])for(const s of[-1,1]){
kit.box(3.4,0.14,0.14,0,y,s*1.6,WOOD_LIGHT);
kit.box(0.14,0.14,3.4,s*1.6,y,0,WOOD_LIGHT);
}
for(const s of[-1,1]){
kit.box(0.1,3.6,0.1,0,3.8,s*1.6,WOOD_LIGHT,{rot:[0,0,0.88]});
kit.box(0.1,3.6,0.1,0,3.8,s*1.6,WOOD_LIGHT,{rot:[0,0,-0.88]});
}
kit.box(3.8,0.3,3.8,0,8.3,0,PAL.wood);
kit.geo(cyl(2.6,2.6,3.4,14),0,10.2,0,PAL.brown);
for(const y of[9.2,10.2,11.2])kit.geo(cyl(2.66,2.66,0.12,14),0,y,0,IRON);
kit.geo(new THREE.ConeGeometry(2.9,1.6,14),0,12.7,0,PAL.roof);
kit.box(0.1,8.6,0.1,2.0,4.3,2.0,IRON);
}
function windmill(kit){
kit.geo(cyl(0.7,1.5,9,8),0,4.5,0,PAL.wood);
kit.geo(cyl(0.8,0.8,0.5,8),0,9.3,0,PAL.roof);
kit.geo(new THREE.ConeGeometry(0.9,0.9,8),0,9.9,0,PAL.roof);
kit.box(0.24,0.24,1.0,0,9.0,0.9,IRON);
kit.box(0.5,0.5,0.3,0,9.0,1.45,IRON);
for(let i=0;i<4;i++){
const a=(i*Math.PI)/ 2 + 0.35,c=Math.cos(a),s=Math.sin(a);
kit.box(0.14,4.0,0.06,-s*2.1,9.0 + c*2.1,1.65,WOOD_LIGHT,{rot:[0,0,a]});
kit.box(0.9,3.2,0.04,-s*2.3 + c*0.5,9.0 + c*2.3 + s*0.5,1.62,PAL.trim,{rot:[0,0,a]});
}
kit.box(0.08,0.5,2.4,0,9.3,-1.4,IRON);
kit.box(0.06,1.2,1.0,0,9.3,-2.5,PAL.trim);
}
function fence(kit,pr){
const dx=pr.to[0]- pr.from[0],dz=pr.to[1]- pr.from[1],len=Math.hypot(dx,dz),ry=Math.atan2(-dz,dx);
const k=new Kit(new THREE.Matrix4().makeRotationY(ry).setPosition((pr.from[0]+ pr.to[0])/ 2,0,(pr.from[1]+ pr.to[1])/ 2));
const n=Math.max(1,Math.round(len / 2));
for(let i=0;i<=n;i++){
const t=-len / 2 +(i*len)/ n;
k.box(0.14,1.15,0.14,t,0.575,0,PAL.wood);
k.geo(new THREE.ConeGeometry(0.1,0.12,4),t,1.2,0,PAL.wood,{rot:[0,Math.PI / 4,0]});
}
for(const y of[0.4,0.82])k.box(len,0.09,0.06,0,y,0.06,WOOD_LIGHT);
return k;
}
const DEPOT_WALL=0x7a5a44,DEPOT_TRIM=0xc9b48a,PLATFORM=0x5d4434,PLATFORM_EDGE=0x5e5a54;
export const DEPOT_WALL_H=4.0;
function depot(kit,w,d){
const H=DEPOT_WALL_H,hw=w / 2,hd=d / 2;
kit.box(w,H,d,0,H / 2,0,DEPOT_WALL);
kit.box(w + 0.2,0.35,d + 0.2,0,0.175,0,PAL.wood);
kit.box(w + 0.1,0.16,d + 0.1,0,H - 0.08,0,DEPOT_TRIM);
for(const sx of[-1,1])for(const sz of[-1,1])kit.box(0.22,H,0.22,sx*(hw - 0.05),H / 2,sz*(hd - 0.05),DEPOT_TRIM);
kit.geo(prismGeometry(d + 1.0,1.5,w + 1.0),0,H,0,PAL.roof,{rot:[0,Math.PI / 2,0],outline:true});
kit.box(0.5,1.2,0.5,hw - 2.5,H + 1.4,0,PAL.brown);
for(const side of[1,-1]){
const z=side*(hd + 0.03);
kit.box(1.7,2.6,0.08,side*0.0,1.3,z,PAL.trim);
kit.box(1.4,2.4,0.1,0,1.2,side*(hd + 0.08),PAL.door);
for(const x of[-4.2,4.2]){
kit.box(1.5,1.6,0.08,x,1.9,z,PAL.trim);
kit.glowBox(1.2,1.3,0.04,x,1.9,side*(hd + 0.08),PAL.litWindow);
kit.box(1.2,0.06,0.06,x,1.9,side*(hd + 0.1),PAL.trim);
}
}
kit.box(w + 1.0,0.14,2.5,0,H - 0.25,-(hd + 1.2),PAL.roof,{rot:[-0.12,0,0]});
for(const x of[-hw + 0.6,-hw / 3,hw / 3,hw - 0.6])kit.box(0.12,0.12,1.6,x,H - 0.8,-(hd + 0.6),PAL.wood,{rot:[-0.62,0,0]});
for(const x of[-2.6,2.6]){
kit.box(2.2,0.08,0.38,x,0.46,-(hd + 0.2),PAL.wood);
kit.box(2.2,0.5,0.06,x,0.75,-(hd + 0.04),PAL.wood);
for(const lx of[-0.95,0.95])kit.box(0.08,0.42,0.32,x + lx,0.21,-(hd + 0.2),IRON);
}
crate(kit,-hw + 0.9,0,-(hd + 0.19),0.34);
crate(kit,-hw + 1.32,0,-(hd + 0.19),0.3);
crate(kit,-hw + 1.05,0.34,-(hd + 0.19),0.26);
}
function platform(kit,pf){
const[x0,x1]=pf.x,[z0,z1]=pf.z,cz=(z0 + z1)/ 2,len=z1 - z0;
kit.box(x1 - x0,0.05,len,(x0 + x1)/ 2,0.025,cz,PLATFORM);
kit.box(0.22,0.055,len,x1 - 0.11,0.028,cz,PLATFORM_EDGE);
for(let z=z0 + 1.5;z<z1;z +=3)kit.box(x1 - x0 - 0.3,0.012,0.04,(x0 + x1)/ 2 - 0.1,0.056,z,PAL.wood);
}
function track(kit,pr){
const[ax,az]=pr.from,[bx,bz]=pr.to,len=Math.hypot(bx - ax,bz - az),ry=Math.atan2(bx - ax,bz - az);
const k=new Kit(new THREE.Matrix4().makeRotationY(ry).setPosition((ax + bx)/ 2,0,(az + bz)/ 2));
k.box(3.4,0.3,len,0,0.15,0,TERRAIN.ballast);
const n=Math.floor(len / 2);
for(let i=0;i<=n;i++)k.box(2.5,0.08,0.28,0,0.34,-len / 2 +(i*len)/ n,TERRAIN.tie);
for(const sx of[-0.72,0.72])k.box(0.1,0.12,len,sx,0.44,0,RAIL_NIGHT);
kit.solid.push(...k.solid);
}
export function makeProp(pr){
if(pr.type==="fence"){
if(pr.invisible)return{solid:[],glow:[],pool:null};
const k=fence(new Kit(new THREE.Matrix4()),pr);return{solid:k.solid,glow:k.glow,pool:null};
}
if(pr.type==="board")return{solid:[],glow:[],pool:null};
if(pr.type==="track"){const k=new Kit(new THREE.Matrix4());track(k,pr);return{solid:k.solid,glow:[],pool:null};}
if(pr.type==="station"){
const k=new Kit(new THREE.Matrix4().makeRotationY(pr.rot||0).setPosition(pr.x,0,pr.z));
depot(k,pr.w,pr.d);
const wk=new Kit(new THREE.Matrix4());
if(pr.platform)platform(wk,pr.platform);
return{solid:[...k.solid,...wk.solid],glow:k.glow,pool:null};
}
const kit=new Kit(new THREE.Matrix4().makeRotationY(pr.type==="windmill" ? 0.5:pr.type==="cactus" ?(pr.index||0)*0.9:0).setPosition(pr.x,0,pr.z));
let pool=null;
switch(pr.type){
case "lamp":lamp(kit);pool={x:pr.x,z:pr.z,r:4};break;
case "trough":trough(kit);break;
case "well":well(kit);pool={x:pr.x,z:pr.z,r:4};break;
case "cactus":cactus(kit,pr.index||0);break;
case "watertower":watertower(kit);break;
case "windmill":windmill(kit);break;
default:kit.box(0.8,0.8,0.8,0,0.4,0,PAL.grey);
}
return{solid:kit.solid,glow:kit.glow,pool};
}
export function makeClutter(place,i){
if(place.kind!=="building"||place.variant==="church"||place.variant==="arch")return{solid:[],glow:[]};
const kit=new Kit(new THREE.Matrix4().makeRotationY(place.rot||0).setPosition(place.x,0,place.z));
const z=place.d / 2 + 0.75,x=place.w / 2 - 0.55,s=i%2 ? -1:1;
if(place.status==="coming"){
crate(kit,s*x,0.0,z,0.8,0.2);crate(kit,s*x - s*0.1,0.8,z,0.6,-0.15);
}else if(i%3===0){
barrel(kit,s*x,z);barrel(kit,s*(x - 0.7),z + 0.15,0.4);
}else{
crate(kit,s*x,0,z,0.7,0.15);barrel(kit,s*(x - 0.75),z + 0.1);
}
return{solid:kit.solid,glow:kit.glow};
}
export function buildProps(layout){
const solid=[],glow=[],pools=[],counts={};
for(const pr of layout.props()){
const p=makeProp(pr);
solid.push(...p.solid);glow.push(...p.glow);
if(p.pool)pools.push(p.pool);
counts[pr.type]=(counts[pr.type]||0)+ 1;
}
layout.places().forEach((pl,i)=>{
const c=makeClutter(pl,i);
solid.push(...c.solid);
if(c.solid.length)counts.clutter=(counts.clutter||0)+ 1;
});
return{solid,glow,pools,counts};
}
