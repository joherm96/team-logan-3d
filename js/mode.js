export const MODES=Object.freeze(["LANDING","FLY_IN","WALK","FLY_UP","MAP","READER","TALK","RIDE"]);
export const ALLOWED=Object.freeze({
LANDING:["FLY_IN"],
FLY_IN:["WALK"],
WALK:["FLY_UP","READER","TALK","RIDE"],
FLY_UP:["WALK","MAP"],
MAP:["FLY_UP","READER"],
READER:[],
TALK:["WALK"],
RIDE:["WALK"],
});
export const HANDLES=["world","controls","interact","map","sound","entry","hud"];
export const FLY_IN_SECONDS=0.7;
export const RIG_FADE_SECONDS=0.35;
export const rigFor=(mode,override=null)=>(mode==="LANDING" ? "landing":mode==="MAP" ? "day":override==="day" ? "day":"night");
function createFadeEl(doc){
if(!doc||typeof doc.createElement!=="function"||!doc.body)return null;
const el=doc.createElement("div");
el.id="mode-fade";
el.setAttribute("aria-hidden","true");
el.style.cssText="position:fixed;inset:0;background:#05070f;opacity:0;pointer-events:none;z-index:55";
doc.body.appendChild(el);
return el;
}
export function createMode(app,env={}){
const doc=env.doc!==undefined ? env.doc:(typeof document!=="undefined" ? document:null);
let current="LANDING";
let returnMode=null;
let fly=null;
let fadeEl=null;
let alpha=0;
let dayOverride=null;
const setAlpha=(a)=>{
alpha=a;
if(!fadeEl)fadeEl=createFadeEl(doc);
if(fadeEl)fadeEl.style.opacity=String(a);
};
const setRig=(name)=>{if(app.world&&typeof app.world.setRig==="function")app.world.setRig(name);};
const focusFor=(name)=>{
if(!doc)return;
if(name==="WALK"){
const c=app.three&&app.three.canvas;
if(c&&typeof c.focus==="function"){if(c.tabIndex<0||c.getAttribute("tabindex")===null)c.setAttribute("tabindex","-1");c.focus({preventScroll:true});}
}
};
const mode={
get current(){return current;},
get returnMode(){return returnMode;},
get fading(){return alpha;},
overview(){return current==="LANDING"||current==="MAP"||current==="FLY_UP"||(current==="FLY_IN"&&!!fly&&!fly.switched);},
get dayOverride(){return dayOverride;},
setDayOverride(v){
dayOverride=v==="day" ? "day":null;
if(!fly)setRig(rigFor(current,dayOverride));
return dayOverride;
},
init(){setRig(rigFor(current,dayOverride));},
request(name,args={}){
if(!MODES.includes(name))return false;
const legal=current==="READER" ? name===returnMode:ALLOWED[current].includes(name);
if(!legal)return false;
if(name==="READER")returnMode=current;
const prev=current;
if(app.controls&&typeof app.controls.cancelWalk==="function")app.controls.cancelWalk();
const finishedFly=fly;
fly=null;
if(app.bus)app.bus.emit("mode:exit",{mode:prev,next:name});
current=name;
if(name!=="READER")returnMode=null;
const wantRig=rigFor(name,dayOverride);
if(name==="FLY_IN")fly={t:0,dur:FLY_IN_SECONDS,switched:false,rigTo:wantRig};
else if(prev!=="READER"&&name!=="READER"&&(finishedFly||rigFor(prev,dayOverride)!==wantRig)){
if(doc&&!finishedFly)fly={t:0,dur:RIG_FADE_SECONDS,switched:false,rigTo:wantRig,rigOnly:true};
else{setRig(wantRig);setAlpha(0);}
}
for(const h of HANDLES){
const handle=app[h];
if(handle&&typeof handle.onMode==="function")handle.onMode(name,prev,args);
}
if(app.bus){
app.bus.emit("mode:enter",{mode:name,prev});
if(name==="WALK"&&prev==="FLY_IN"){
const p=app.controls&&app.controls.pose ? app.controls.pose():{};
app.bus.emit("walk:start",{id:null,x:p.x,z:p.z,entry:true});
}
}
if(prev!=="READER")focusFor(name);
return true;
},
update(dt){
if(!fly)return;
fly.t +=Math.max(0,dt||0);
const k=Math.min(1,fly.t / fly.dur);
setAlpha(k<0.5 ? k*2:(1 - k)*2);
if(k>=0.5&&!fly.switched){fly.switched=true;setRig(fly.rigTo);}
if(k>=1){
const done=fly;
fly=null;
setAlpha(0);
if(!done.rigOnly&&current==="FLY_IN")mode.request("WALK");
}
},
};
return mode;
}
