import{angleTo,CONE_DEG,KEEP_CONE_DEG,SWITCH_MARGIN}from "./places.js";
import{ORIGIN,LIMITS}from "../world/biome-data.js";
import{createCard}from "../ui/card.js";
import{createCompass,compassMarks}from "../ui/compass.js";
export const CELL=128;
export const FAR_R=LIMITS.townR;
export const KEEP_PAD=1;
export const EXIT_PAD=2;
export const TRIGGERS=Object.freeze(["enter","press","look"]);
export const VERBS=Object.freeze({sit:"Sit at",pull:"Pull",listen:"Listen at",look:"Look at"});
export const ACTION_NAMES=Object.freeze(["card","dialogue","event","mark","travel","board"]);
export function normalize(e){
if(!e||typeof e.id!=="string"||!e.id||typeof e.label!=="string")return null;
const pos=Array.isArray(e.pos)? e.pos:[e.x,e.z];
if(!Number.isFinite(pos[0])||!Number.isFinite(pos[1]))return null;
const trigger=TRIGGERS.includes(e.trigger)? e.trigger:"press";
const radius=Number.isFinite(e.radius)&&e.radius>0 ? e.radius:6;
const verb=e.verb in VERBS ? e.verb:"look";
return{
id:e.id,label:e.label,x:pos[0],z:pos[1],trigger,verb,radius,
discover:Number.isFinite(e.discover)&&e.discover>0 ? Math.max(e.discover,radius):radius*3,
requires:Array.isArray(e.requires)? e.requires.filter((s)=>typeof s==="string"):[],
actions:Array.isArray(e.actions)? e.actions.filter((a)=>a&&typeof a.type==="string"):[],
card:e.card&&typeof e.card==="object" ? e.card:null,
test:!!e.test,
};
}
export function createHash(items,cell=CELL){
const cells=new Map();
const key=(cx,cz)=>cx*65536 + cz;
for(const it of items){
const reach=Math.max(it.radius,it.discover)+ EXIT_PAD + KEEP_PAD;
for(let cx=Math.floor((it.x - reach)/ cell);cx<=Math.floor((it.x + reach)/ cell);cx++){
for(let cz=Math.floor((it.z - reach)/ cell);cz<=Math.floor((it.z + reach)/ cell);cz++){
const k=key(cx,cz);
if(!cells.has(k))cells.set(k,[]);
cells.get(k).push(it);
}
}
}
const EMPTY=Object.freeze([]);
return{query:(x,z)=>cells.get(key(Math.floor(x / cell),Math.floor(z / cell)))||EMPTY,size:()=>cells.size};
}
export function storeFound(store){
const ids=store.found();
const set=new Set(ids);
return{
has:(id)=>set.has(id),
add:(id)=>{if(set.has(id))return false;const ok=store.addFound(id);if(ok){set.add(id);ids.push(id);}return ok;},
list:()=>ids,
};
}
export const promptText=(it)=>`E · ${VERBS[it.verb]} ${it.label}`;
export function promptModel(it){
const action=promptText(it);
return{id:it.id,kind:"landmark",coming:false,key:"E",action,label:it.label,sub:null,text:action};
}
export const radiusFromTown=(x,z)=>Math.hypot(x - ORIGIN[0],z - ORIGIN[1]);
export function createLandmarks({items=[],found,ui={},emit=()=>{},farR=FAR_R}={}){
const list=items.map(normalize).filter(Boolean);
const hash=createHash(list);
const byId=new Map(list.map((i)=>[i.id,i]));
const actions=new Map();
const inside=new Set();
let far=farR;
let cardFor=null;
const here=new Set(),res={found:[],entered:[]};
const register=(name,fn,o={})=>{actions.set(name,{fn,stub:!!o.stub});};
register("card",(it,a)=>{
const c=a.card||it.card||{title:it.label,body:""};
if(!ui.card)return false;
ui.card.open({id:it.id,title:c.title||it.label,body:c.body||""});
cardFor=it.id;
return true;
});
register("mark",(it,a)=>markFound(a.id||it.id));
for(const n of["dialogue","event","travel","board"])register(n,()=>false,{stub:true});
const met=(it)=>it.requires.every((id)=>found.has(id));
function markFound(id){
const it=byId.get(id);
if(!it||!found.add(id))return false;
emit("landmark:found",{id,label:it.label});
return true;
}
function activate(it){
if(!met(it))return[];
const out=[];
const acts=it.actions.length ? it.actions:(it.card ?[{type:"card"}]:[]);
for(const a of acts){
const reg=actions.get(a.type);
out.push({type:a.type,ok:reg ?!!reg.fn(it,a):false,stub:reg ? reg.stub:true});
}
markFound(it.id);
return out;
}
function update(pose){
res.found.length=0;res.entered.length=0;
if(!pose)return res;
here.clear();
for(const it of hash.query(pose.x,pose.z)){
if(!met(it))continue;
const d=Math.hypot(pose.x - it.x,pose.z - it.z);
if(d<=it.discover&&markFound(it.id))res.found.push(it.id);
if(it.trigger!=="enter")continue;
const was=inside.has(it.id);
if(d<=it.radius||(was&&d<=it.radius + EXIT_PAD)){
here.add(it.id);
if(!was){activate(it);res.entered.push(it.id);}
}
}
inside.clear();
for(const id of here)inside.add(id);
if(cardFor){
const it=byId.get(cardFor);
if(!it||!ui.card||!ui.card.isOpen())cardFor=null;
else if(Math.hypot(pose.x - it.x,pose.z - it.z)>it.radius + EXIT_PAD + KEEP_PAD){ui.card.close();cardFor=null;}
}
return res;
}
function provider(){
const p={
kind:"landmark",
pick(pose,curId){
let best=null,kept=null;
for(const it of hash.query(pose.x,pose.z)){
if(it.trigger==="enter"||!met(it))continue;
const dist=Math.hypot(pose.x - it.x,pose.z - it.z);
const angle=angleTo(pose,it.x,it.z),look=it.trigger==="look";
const h={kind:"landmark",id:it.id,ref:it,dist,angle,score:dist / it.radius +(look ? angle / CONE_DEG:0)};
if(it.id===curId&&dist<=it.radius + KEEP_PAD&&(!look||angle<=KEEP_CONE_DEG))kept=h;
if(dist<=it.radius&&(!look||angle<=CONE_DEG)&&(!best||h.score<best.score))best=h;
}
return kept&&(!best||best.id===kept.id||best.score + SWITCH_MARGIN>=kept.score)? kept:best;
},
model:promptModel,
activate:(it)=>activate(it),
};
return p;
}
return{
items:list,get:(id)=>byId.get(id),hash,register,actions:()=>[...actions.keys()],isStub:(n)=>!!(actions.get(n)||{}).stub,
activate,update,provider,markFound,requiresMet:met,isFar:(pose)=>!!pose&&radiusFromTown(pose.x,pose.z)>far,
setFarR:(r)=>{far=r;},farR:()=>far,foundIds:()=>found.list(),
state:()=>({items:list.map((i)=>i.id),found:found.list(),inside:[...inside],card:cardFor,farR:far}),
};
}
export async function initLandmarks(app,env={}){
const win=env.win||window,doc=env.doc||document;
let data=env.data;
if(!data){
try{const r=await fetch("data/landmarks.json",{cache:"no-cache"});data=r.ok ? await r.json():{items:[]};}catch{data={items:[]};}
}
const testMode=/[?&]test=1/.test((win.location&&win.location.search)||"");
const items=(data.items||[]).filter((e)=>!e.test||testMode);
const emit=(n,p)=>{if(app.bus)app.bus.emit(n,p);};
const input=app.controls&&app.controls.input;
const card=createCard({doc,ui:app.ui,input});
const lm=createLandmarks({items,found:storeFound(app.store),ui:{card},emit,farR:Number.isFinite(data.farR)? data.farR:FAR_R});
const compass=createCompass({doc,ui:app.ui});
const mode=()=>(app.mode ? app.mode.current:"WALK");
const toast=(t)=>{if(app.hud&&app.hud.toast)app.hud.toast(t);};
let rowAdded=false,compassShown=false;
const NO_MARKS=[];
const addRow=()=>{
if(rowAdded)return;
const add=app.hooks&&app.hooks.get&&app.hooks.get("help.addRow");
if(add)rowAdded=add({id:"back",keys:["B"],action:"Back to town",note:"Shows when you are far from town"},"home")||false;
};
function backToTown(){
const c=app.controls;
if(!c||mode()!=="WALK"||!lm.isFar(c.pose()))return false;
card.close();
c.setPose(app.layout.spawn());
toast("Back at the gate");
return true;
}
function frame(){
const c=app.controls;
if(!c)return;
const p=c.pose(),far=lm.isFar(p);
lm.update(p);
if(far)compass.update(p,{far,marks:compassMarks(p,lm.foundIds().map((id)=>lm.get(id)).filter(Boolean))});
else if(compassShown)compass.update(p,{far:false,marks:NO_MARKS});
compassShown=far;
if(app.hud&&app.hud.setFar)app.hud.setFar(far);
if(far)addRow();
}
if(app.interact&&app.interact.addProvider)app.interact.addProvider(lm.provider());
if(app.world&&app.world.register)app.world.register({update:frame});
if(input&&input.on)input.on("KeyB",()=>{backToTown();});
if(app.bus){
app.bus.on("town:back",()=>{backToTown();});
app.bus.on("mode:enter",(e)=>{if(e&&e.mode!=="WALK"){card.close();compass.update({x:0,z:0,yaw:0},{far:false});if(app.hud&&app.hud.setFar)app.hud.setFar(false);}});
}
const api={...lm,card,compass,backToTown,frame};
if(app.hooks){
app.hooks.register("landmarks.state",()=>({...lm.state(),card:card.state(),compass:compass.state()}));
if(testMode)app.hooks.register("landmarks.fixture",(o={})=>{if(Number.isFinite(o.farR))lm.setFarR(o.farR);return lm.state();});
}
return api;
}
