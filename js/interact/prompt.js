import{CONE_DEG}from "./places.js";
import{TALK_RADIUS}from "./pick.js";
import{displaySub}from "./places.js";
import{createPicker,placeProvider}from "./pick.js";
import{STR}from "./strings.js";
export function promptModel(place){
const coming=place.status==="coming"||!place.href;
const read=place.kind==="building";
const action=coming ? STR.coming:read ? STR.keyRead(place.label):STR.keyOpen;
return{
id:place.id,
kind:place.kind,
coming,
key:coming ? null:"E",
action,
label:place.label,
sub:displaySub(place),
text:coming ? `${place.label} · ${STR.coming}`:action,
};
}
export function createPrompter({places,pose,enabled,show,providers=[]}){
const picker=createPicker([placeProvider(places,promptModel),...providers]);
let cur=null;
let curKind=null;
let model=null;
const set=(hit)=>{
const id=hit ? hit.id:null,kind=hit ? hit.kind:null;
if(id===(cur&&cur.id)&&kind===curKind)return;
cur=hit ? hit.ref:null;
curKind=kind;
model=hit ? picker.model(hit):null;
if(typeof show==="function")show(model);
};
return{
picker,
addProvider:(p)=>picker.add(p),
update(){
const p=pose();
if(!p||(typeof enabled==="function"&&!enabled()))return set(null);
let hit=picker.pick(p,cur ?{kind:curKind,id:cur.id}:null);
if(hit&&(hit.kind==="talk"||hit.kind==="landmark")){
const candidates=picker.providers().filter((q)=>q.kind==="talk"||q.kind==="landmark")
.map((q)=>q.pick(p,curKind===q.kind&&cur ? cur.id:null)).filter(Boolean);
const score=(h)=>h.dist / TALK_RADIUS + h.angle / CONE_DEG;
hit=candidates.reduce((a,h)=>score(h)<score(a)||
(score(h)===score(a)&&h.kind==="talk")? h:a,hit);
}
set(hit);
},
current:()=>cur,
kind:()=>curKind,
model:()=>model,
reset:()=>set(null),
};
}
