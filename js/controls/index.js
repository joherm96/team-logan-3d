export{initControls,EYE_HEIGHT,WALK_SPEED,RUN_SPEED,AUTO_SPEED}from "./controller.js";
export function createCameraRig(app){
let fn=null;
let at=null;
const clear=()=>{fn=null;at=null;};
const rig={
setOverride(f){fn=typeof f==="function" ? f:null;at=fn&&app.mode ? app.mode.current:null;},
clear,
get active(){return!!fn;},
frame(){
if(!fn)return null;
if(at!==null&&app.mode&&app.mode.current!==at){clear();return null;}
let r=null;
try{r=fn();}catch(err){console.error("cameraRig override threw",err);}
if(!r){clear();return null;}
return r;
},
};
if(app.bus)app.bus.on("mode:exit",(e)=>{if(fn&&at!==null&&e&&e.mode===at)clear();});
return rig;
}
