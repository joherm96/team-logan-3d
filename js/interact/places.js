import{createVisited}from "./visited.js";
import{createPrompter}from "./prompt.js";
import{createReader}from "./reader.js";
import{STR}from "./strings.js";
import{createThreshold}from "./threshold.js";
import{createLayers}from "../ui/layers.js";
export const PROMPT_RADIUS=4;
export const KEEP_RADIUS=5;
export const CONE_DEG=35;
export const KEEP_CONE_DEG=45;
export const SWITCH_MARGIN=0.25;
const DEG=Math.PI / 180;
export function buildPlaces(layout){
return layout.places().map((p)=>({
id:p.id,
kind:p.kind,
label:p.label,
sub:p.sub,
x:p.x,
z:p.z,
rot:p.rot,
d:p.d,
approach:{...p.approach},
facing:p.approach.yaw,
radius:PROMPT_RADIUS,
href:p.href,
status:p.status==="coming" ? "coming":"open",
due:p.due||null,
counted:p.kind==="building"&&p.status!=="coming",
}));
}
export function buildStation(layout){
const pr=layout.props().find((q)=>q.type==="station"&&q.w!==undefined);
if(!pr)return null;
const nx=Math.sin(pr.rot),nz=Math.cos(pr.rot);
const ax=pr.x + nx*(pr.d / 2 + 2),az=pr.z + nz*(pr.d / 2 + 2);
return{id:"station",kind:"station",label:"Sweetwater station",sub:null,x:pr.x,z:pr.z,rot:pr.rot,d:pr.d,w:pr.w,
approach:{x:ax,z:az,yaw:pr.rot},facing:pr.rot,radius:PROMPT_RADIUS,href:null,status:"open",due:null,counted:false,platform:pr.platform||null};
}
export function stationProvider(station,enter){
return{
kind:"station",
pick(pose,id){
const h=pickPlace([station],pose,id);
return h&&{kind:"station",id:station.id,ref:station,dist:h.dist,angle:h.angle,score:h.score};
},
model:(ref)=>({id:ref.id,kind:"station",coming:false,key:"E",action:STR.keyCallTrain,label:ref.label,sub:null,text:STR.keyCallTrain}),
activate:()=>enter("key"),
};
}
export function displaySub(place){
return place.kind==="host"||!place.sub ? null:place.sub;
}
export function angleTo(pose,tx,tz){
const dx=tx - pose.x,dz=tz - pose.z;
const len=Math.hypot(dx,dz);
if(len<0.05)return 0;
const dot=(-Math.sin(pose.yaw)*dx - Math.cos(pose.yaw)*dz)/ len;
return Math.acos(Math.max(-1,Math.min(1,dot)))/ DEG;
}
export function pickPlace(places,pose,current=null){
const curId=current&&typeof current==="object" ? current.id:current;
let best=null,keep=null;
for(const p of places){
const dist=Math.hypot(pose.x - p.approach.x,pose.z - p.approach.z);
const angle=angleTo(pose,p.x,p.z);
const score=dist / p.radius + angle / CONE_DEG;
const hit={place:p,dist,angle,score};
if(p.id===curId&&dist<=KEEP_RADIUS&&angle<=KEEP_CONE_DEG)keep=hit;
if(dist<=p.radius&&angle<=CONE_DEG&&(!best||score<best.score))best=hit;
}
if(keep&&(!best||best.place.id===keep.place.id||best.score + SWITCH_MARGIN>=keep.score))return keep;
return best;
}
export function createRegistry(layout,world=null){
const list=buildPlaces(layout);
const byId=new Map(list.map((p)=>[p.id,p]));
const proxies=new Map();
if(world&&Array.isArray(world.targets))for(const t of world.targets)if(t&&t.userData&&t.userData.placeId)proxies.set(t.userData.placeId,t);
return{
list:()=>list.slice(),
get:(id)=>byId.get(id)||null,
has:(id)=>byId.has(id),
counted:()=>list.filter((p)=>p.counted),
proxyFor:(id)=>proxies.get(id)||null,
};
}
export function canWalk(app){
return!app.mode||app.mode.current==="WALK";
}
export function initInteract(app,env={}){
const win=env.win||(typeof window!=="undefined" ? window:undefined);
const doc=env.doc||(typeof document!=="undefined" ? document:undefined);
if(!app.ui&&doc)app.ui=createLayers(doc);
const registry=createRegistry(app.layout,app.world);
const visited=createVisited(app.store,win);
const toast=(text)=>{if(app.hud&&typeof app.hud.toast==="function")app.hud.toast(text);};
const progress=()=>{
const counted=registry.counted();
const seen=new Set(visited.get());
return{loop:visited.loop(),visited:counted.filter((p)=>seen.has(p.id)).length,total:counted.length};
};
const reader=createReader({app,registry,visited,win,doc,toast});
const prompter=createPrompter({
places:registry.list(),
pose:()=>(app.controls ? app.controls.pose():null),
enabled:()=>canWalk(app)&&!reader.isOpen(),
show:(model)=>{if(app.hud&&typeof app.hud.setPrompt==="function")app.hud.setPrompt(model);},
});
const station=buildStation(app.layout);
const stationHandlers=[];
const enterStation=(via)=>{let any=false;for(const fn of stationHandlers)if(fn({via,station})!==false)any=true;return any;};
const threshold=createThreshold(station ?[...registry.list(),station]:registry.list());
let walkId=null;
const interact={
registry,
threshold,
station,
onStation:(fn)=>{stationHandlers.push(fn);},
enterStation,
visited,
reader,
openPlace(id,opts={}){
const place=registry.get(id);
if(!place)return false;
if(place.status==="coming"||!place.href){
toast(STR.comingToast(place.label));
return false;
}
return reader.open(id,opts);
},
closeReader(){reader.close();},
isOpen:()=>reader.isOpen(),
progress,
promptKind:()=>prompter.kind(),
addProvider:(p)=>prompter.addProvider(p),
state:()=>({prompt:prompter.current()? prompter.current().id:null,readerOpen:reader.isOpen(),visited:visited.get(),loop:visited.loop(),door:threshold.state()}),
update(dt){
prompter.update();
const c=app.controls;
if(!c||typeof c.pose!=="function")return;
const r=threshold.update(c.pose(),dt,{active:canWalk(app)&&!reader.isOpen(),walking:!!c.walking,walkId});
const id=r.fire||r.toast;
if(id==="station")enterStation("door");
else if(id)interact.openPlace(id,{via:"door"});
},
get prompt(){return prompter.model();},
onMode(next,prev){
void prev;
if(next!=="READER"&&reader.isOpen())reader.close({fromMode:true});
if(!canWalk(app))prompter.reset();
},
};
if(app.world&&typeof app.world.setVisited==="function")for(const id of visited.get())if(registry.has(id))app.world.setVisited(id);
if(station)prompter.addProvider(stationProvider(station,enterStation));
visited.startSessionLoop();
if(app.bus&&typeof app.bus.on==="function"){
app.bus.on("walk:start",(e)=>{walkId=e&&e.id ? e.id:null;});
app.bus.on("place:open",(e)=>{if(e&&e.id)threshold.opened(e.id,{via:e.via,pose:app.controls&&typeof app.controls.pose==="function" ? app.controls.pose():null});});
app.bus.on("mode:enter",(e)=>{
const back=threshold.modeEnter(e);
if(back&&app.controls&&typeof app.controls.setPose==="function")app.controls.setPose(back);
});
}
const input=app.controls&&app.controls.input;
if(input&&typeof input.on==="function"){
input.on("KeyE",()=>{
if(reader.isOpen()||!canWalk(app))return;
prompter.update();
const cur=prompter.current();
if(cur&&prompter.kind()==="place")interact.openPlace(cur.id);
else if(cur){const p=prompter.picker.providers().find((q)=>q.kind===prompter.kind());if(p&&typeof p.activate==="function")p.activate(cur);}
});
}
if(win&&typeof win.setInterval==="function")interact._timer=win.setInterval(()=>prompter.update(),100);
return interact;
}
