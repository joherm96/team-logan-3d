import{walkable as groundWalkable,heightAt}from "../world/height.js";
import{LIMITS}from "../world/biome-data.js";
import{distanceToCollider}from "../world/layout.js";
import{allSolids}from "../world/solids.js";
export const PERSON_STAND=3;
export const PEOPLE_KEY="People";
export const STR=Object.freeze({people:"People",on:"People: on",off:"People: off",travel:"Travel to"});
const yawToward=(ax,az,tx,tz)=>Math.atan2(-(tx - ax),-(tz - az));
export const SOLID_MARGIN=0.5;
export function solidsClear(x,z,margin=SOLID_MARGIN){
const all=allSolids();
for(let i=0;i<all.length;i++)if(distanceToCollider(all[i],x,z)<margin)return false;
return true;
}
const SOLID_TALL=30;
const SIGHT_H=1.4;
export function seesFigure(x,z,fx,fz){
const all=allSolids().filter((c)=>c.top - SOLID_TALL - heightAt(c.cx ?? c.ax,c.cz ?? c.az)>SIGHT_H),n=Math.ceil(Math.hypot(fx - x,fz - z)/ 0.05);
for(let i=0;i<n;i++){
const t=i / n,px=x +(fx - x)*t,pz=z +(fz - z)*t;
if(Math.hypot(fx - px,fz - pz)<0.5)break;
for(let j=0;j<all.length;j++)if(distanceToCollider(all[j],px,pz)<0)return false;
}
return true;
}
export function personApproach(fig,{walkable=groundWalkable,clear=null}={}){
for(const los of[true,false]){const r=approachPass(fig,walkable,clear,los);if(r)return r;}
return{x:fig.x,z:fig.z + PERSON_STAND,yaw:yawToward(fig.x,fig.z + PERSON_STAND,fig.x,fig.z),pitch:0};
}
function approachPass(fig,walkable,clear,los){
const ok=(x,z)=>walkable(x,z,LIMITS.player)&&solidsClear(x,z)&&(!clear||clear(x,z))&&(!los||seesFigure(x,z,fig.x,fig.z));
const base=Math.atan2(Math.cos(fig.yaw||0),Math.sin(fig.yaw||0));
for(const d of[PERSON_STAND,PERSON_STAND*0.75,PERSON_STAND*0.5,PERSON_STAND*1.5,PERSON_STAND*2,PERSON_STAND*0.35]){
for(let k=0;k<24;k++){
const a=base +(k%2 ? 1:-1)*Math.ceil(k / 2)*(Math.PI / 12);
const x=fig.x + Math.cos(a)*d,z=fig.z + Math.sin(a)*d;
if(ok(x,z))return{x,z,yaw:yawToward(x,z,fig.x,fig.z),pitch:0};
}
}
return null;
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
export const NARROW_PLATE=520;
export const CLUSTER_PX=28;
const PIN_H=22,ICON_W=22,GAP=3;
const textW=(s)=>Math.ceil(String(s).length*6.7 + 20);
export function layoutRegionPins({places=[],people=[],plateW,proj,hubs=[],pinText=(p)=>p.label}={}){
if(!(plateW<NARROW_PLATE))return{mode:"fan",fan:clusterIndex(people),items:[]};
const groups=[];
for(const p of people){
const q=proj(p),g=groups.find((e)=>Math.hypot(e.x - q.x,e.y - q.y)<=CLUSTER_PX);
if(g)g.members.push(p);else groups.push({x:q.x,y:q.y,members:[p]});
}
const raw=[];
for(const p of places){const q=proj(p),l=pinText(p);raw.push({id:p.id,type:"place",label:l,members:[p],x:q.x,y:q.y,w:textW(l)});}
groups.sort((a,b)=>b.members.length - a.members.length);
for(const g of groups){
const n=g.members.length;
const cx=g.members.reduce((a,m)=>a + m.x,0)/ n,cz=g.members.reduce((a,m)=>a + m.z,0)/ n;
const q=proj({x:cx,z:cz});
if(n===1){raw.push({id:g.members[0].id,type:"person",label:g.members[0].label,members:g.members,x:q.x,y:q.y,w:ICON_W});continue;}
let best=null,bd=220;
for(const h of hubs){const d=Math.hypot(h.x - cx,h.z - cz);if(d<bd){bd=d;best=h;}}
const label=(best ? best.name:n + " people")+(best ? " · " + n:"");
raw.push({id:"cluster:" + g.members[0].id,type:"cluster",label,members:g.members,x:q.x,y:q.y,w:textW(label)});
}
const cand=[[0,0]];
for(let r=6;r<=260;r +=6)for(let a=0;a<16;a++){const t=(a / 16)*Math.PI*2;cand.push([Math.round(Math.cos(t)*r*1.3),Math.round(Math.sin(t)*r)]);}
const hit=(a,b)=>a.l<b.r + GAP&&b.l<a.r + GAP&&a.t<b.b + GAP&&b.t<a.b + GAP;
const placed=[];
for(const it of raw){
const mk=(dx,dy)=>({l:it.x + dx - it.w / 2,r:it.x + dx + it.w / 2,t:it.y + dy - PIN_H,b:it.y + dy});
let pick=null;
for(const[dx,dy]of cand){
const rc=mk(dx,dy);
if(rc.l<0||rc.r>plateW||rc.t<0||rc.b>plateW)continue;
if(placed.some((o)=>hit(rc,o.rect)))continue;
pick={dx,dy,rect:rc};break;
}
if(!pick)pick={dx:0,dy:0,rect:mk(0,0)};
placed.push({id:it.id,type:it.type,label:it.label,members:it.members,x:it.x,y:it.y,...pick});
}
return{mode:"cluster",fan:null,items:placed};
}
export const personIconSvg='<svg viewBox="0 0 10 10" width="10" height="10" aria-hidden="true" focusable="false"><circle cx="5" cy="3" r="2.2" fill="currentColor"/><path d="M1 10a4 4 0 0 1 8 0z" fill="currentColor"/></svg>';
