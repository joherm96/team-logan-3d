import{walkable as groundWalkable}from "../world/height.js";
import{LIMITS}from "../world/biome-data.js";
import{distanceToCollider}from "../world/layout.js";
import{allSolids}from "../world/solids.js";
export const PERSON_STAND=3;
export const PEOPLE_KEY="People";
export const STR=Object.freeze({people:"People",on:"People: on",off:"People: off",travel:"Travel to"});
const yawToward=(ax,az,tx,tz)=>Math.atan2(-(tx - ax),-(tz - az));
export const SOLID_MARGIN=0.4;
export function solidsClear(x,z,margin=SOLID_MARGIN){
const all=allSolids();
for(let i=0;i<all.length;i++)if(distanceToCollider(all[i],x,z)<margin)return false;
return true;
}
export function personApproach(fig,{walkable=groundWalkable,clear=null}={}){
const ok=(x,z)=>walkable(x,z,LIMITS.player)&&solidsClear(x,z)&&(!clear||clear(x,z));
const base=Math.atan2(Math.cos(fig.yaw||0),Math.sin(fig.yaw||0));
for(const d of[PERSON_STAND,PERSON_STAND*0.75,PERSON_STAND*0.5,PERSON_STAND*1.5,PERSON_STAND*2,PERSON_STAND*0.35]){
for(let k=0;k<24;k++){
const a=base +(k%2 ? 1:-1)*Math.ceil(k / 2)*(Math.PI / 12);
const x=fig.x + Math.cos(a)*d,z=fig.z + Math.sin(a)*d;
if(ok(x,z))return{x,z,yaw:yawToward(x,z,fig.x,fig.z),pitch:0};
}
}
return{x:fig.x,z:fig.z + PERSON_STAND,yaw:yawToward(fig.x,fig.z + PERSON_STAND,fig.x,fig.z),pitch:0};
}
export function peoplePins(figs,opts={}){
return(figs||[]).map((f)=>({
id:"person:" + f.id,kind:"person",ref:f.id,label:f.name||f.id,season:f.season==="S2" ? "S2":"S1",role:f.role||"",
x:f.x,z:f.z,found:true,arrive:personApproach(f,opts),
}));
}
export function clusterIndex(pins,cell=60){
const groups=[],out=new Map();
for(const p of pins){
const g=groups.find((q)=>Math.hypot(q[0].x - p.x,q[0].z - p.z)<=cell);
if(g)g.push(p);else groups.push([p]);
}
for(const g of groups)g.forEach((p,k)=>out.set(p.id,{k,n:g.length}));
return out;
}
export const personIconSvg='<svg viewBox="0 0 10 10" width="10" height="10" aria-hidden="true" focusable="false"><circle cx="5" cy="3" r="2.2" fill="currentColor"/><path d="M1 10a4 4 0 0 1 8 0z" fill="currentColor"/></svg>';
