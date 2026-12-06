import{createInput,activates}from "./input.js";
import{createCollision,PLAYER_RADIUS}from "./collide.js";
import{createJump,MAX_SUBSTEP,AIR_TAU,AIR_DECAY_TAU,DIP_TAU,STEP_SMOOTH_TAU,dipFor}from "./jump.js";
import{createPointer}from "./pointer.js";
import{createWalk,createFadeTeleport,rayFromPose,pickPoint,AUTO_SPEED}from "./path.js";
import{createMarker,createFadeOverlay}from "./marker.js";
export const EYE_HEIGHT=1.65;
export const WALK_SPEED=7;
export const RUN_SPEED=13;
export{AUTO_SPEED};
export const TURN_RATE=1.8;
export const PITCH_LIMIT=(60*Math.PI)/ 180;
export const MAX_DT=0.1;
const ACCEL_TIME=0.12;
const WHEEL_TAU=0.12;
const WHEEL_PX_TO_MPS=0.078;
export{JUMP_HEIGHT,GRAVITY}from "./jump.js";
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
const wrap=(a)=>{a%=Math.PI*2;return a>Math.PI ? a - Math.PI*2:a<-Math.PI ? a + Math.PI*2:a;};
export function initControls(app,env={}){
const win=env.win||globalThis.window;
const doc=env.doc||globalThis.document;
const canvas=env.canvas||(app.three&&app.three.canvas);
const layout=app.layout;
const area=layout.playerArea();
if(area&&area.groundHeight){
const base=area.groundHeight;
area.groundHeight=(x,z)=>(app.chunks ? app.chunks.groundAt(x,z):base(x,z));
}
const collision=createCollision((layout.allColliders||layout.colliders)(),area,{register:()=>(app.chunks ? app.chunks.colliders:null)});
const input=createInput(win,doc);
let pose={...layout.spawn()};
let paused=false;
let vx=0,vz=0;
let wheelV=0;
const jmp=createJump();
let eyeY=0;
let dip=0;
let airSpeed=WALK_SPEED;
let clickResolver=null;
let walk=null;
const marker=env.marker!==undefined ? env.marker:(app.three&&app.three.scene ? createMarker(app.three.scene):null);
const fadeOverlay=env.fade||createFadeOverlay(doc);
const reducedMotion=env.reducedMotion||(()=>!!(win&&typeof win.matchMedia==="function"&&win.matchMedia("(prefers-reduced-motion: reduce)").matches));
let lookSpeed=1;
let removeLookEsc=null;
const saved=app.store&&app.store.get ? app.store.get("controls",null):null;
if(saved&&typeof saved.lookSpeed==="number")lookSpeed=clamp(saved.lookSpeed,1,3);
const isWalkMode=()=>!app.mode||app.mode.current==="WALK";
const active=()=>!paused&&isWalkMode();
const toast=(text)=>{
if(app.hud&&typeof app.hud.toast==="function")app.hud.toast(text);
else if(app.bus)app.bus.emit("toast",{text});
};
const pointer=createPointer({
canvas,doc,
active,
lookSpeed:()=>lookSpeed,
look(dyaw,dpitch){cancelWalkImpl();pose.yaw=wrap(pose.yaw + dyaw);pose.pitch=clamp(pose.pitch + dpitch,-PITCH_LIMIT,PITCH_LIMIT);},
wheel(dyPx,dyaw){
wheelV=clamp(wheelV + dyPx*WHEEL_PX_TO_MPS,-WALK_SPEED,WALK_SPEED);
pose.yaw=wrap(pose.yaw + dyaw);
},
cancelWalk:()=>controls.cancelWalk(),
onLockLost(){
if(removeLookEsc){removeLookEsc();removeLookEsc=null;}
toast("Mouse released. Drag to look, click to walk.");
},
});
function leaveLook(){
if(removeLookEsc){removeLookEsc();removeLookEsc=null;}
pointer.exitLook();
}
function toggleLook(){
if(!active())return;
if(pointer.locked){leaveLook();return;}
pointer.enterLook().then((ok)=>{
if(!ok)return;
if(!active()){pointer.exitLook();return;}
if(!removeLookEsc)removeLookEsc=input.pushEsc(()=>{leaveLook();return true;});
});
}
input.on("Space",()=>{if(active()&&!(walk&&walk.fade))jmp.press();});
input.on("KeyL",toggleLook);
input.on("KeyG",()=>{if(active())controls.setPose(layout.spawn());});
function cancelWalkImpl(){
if(!walk)return;
walk.cancelled=true;
walk=null;
fadeOverlay.set(0);
if(marker)marker.cancel();
}
function advanceWalk(dt){
const w=walk;
if(w.fade){
const f=w.fade.step(dt);
if(f.jump){
const t=w.fade.target;
pose={x:t.x,z:t.z,yaw:t.yaw ?? pose.yaw,pitch:pose.pitch};
vx=vz=wheelV=0;
landAt(jmp.y);
}
fadeOverlay.set(f.alpha);
if(f.done)finishWalk(w);
return;
}
const r=w.path.step(pose,dt,collision,PLAYER_RADIUS,jmp.y);
if(r==="arrived")finishWalk(w);
else if(r==="stuck"){
walk=null;
if(marker){marker.shake();marker.cancel();}
}
}
function finishWalk(w){
walk=null;
fadeOverlay.set(0);
if(marker)marker.arrive();
if(w.onArrive)w.onArrive();
}
function clickRay(ev){
const cam=app.three&&app.three.camera;
const r=canvas&&typeof canvas.getBoundingClientRect==="function" ? canvas.getBoundingClientRect():null;
const w=(r&&r.width)||(win&&win.innerWidth)||1280,h=(r&&r.height)||(win&&win.innerHeight)||720;
const nx=((ev.x -((r&&r.left)||0))/ w)*2 - 1,ny=1 -((ev.y -((r&&r.top)||0))/ h)*2;
const eye=cam&&cam.position ? cam.position.y:EYE_HEIGHT;
return rayFromPose(pose,eye,(cam&&cam.fov)||70,(cam&&cam.aspect)||w / h,nx,ny);
}
function handleClick(ev){
if(!active())return;
const ae=doc&&doc.activeElement;
if(ae&&typeof ae.blur==="function"&&activates(ae))ae.blur();
cancelWalkImpl();
const hit=pickPoint(layout,clickRay(ev));
if(clickResolver){
let used=false;
try{used=!!clickResolver(hit,ev);}catch(err){console.error("clickResolver threw",err);}
if(used)return;
}
if(!hit)return;
if(hit.type==="place"){
if(hit.id&&layout.has(hit.id)){
controls.walkTo(hit.id,{onArrive:()=>{const i=app.interact;if(i&&typeof i.openPlace==="function")i.openPlace(hit.id);}});
}
}else controls.walkTo({x:hit.x,z:hit.z});
}
pointer.onClick(handleClick);
if(win&&typeof win.addEventListener==="function"){
win.addEventListener("keydown",(e)=>{
if(walk&&!/^(Shift|Control|Alt|Meta|Space)/.test(e.code||""))cancelWalkImpl();
},true);
win.addEventListener("blur",()=>jmp.clearBuffer());
}
function landAt(y0=0){
jmp.reset(collision.groundAt(pose.x,pose.z,y0));
eyeY=jmp.y;dip=0;
}
landAt(0);
const heightAbove=()=>Math.max(0,jmp.y - collision.groundAt(pose.x,pose.z,jmp.y));
const controls={
input,
pointer,
eyeHeight:EYE_HEIGHT,
playerRadius:PLAYER_RADIUS,
collision,
setPose(p){
cancelWalkImpl();
vx=vz=wheelV=0;
pose={x:p.x,z:p.z,yaw:p.yaw ?? pose.yaw,pitch:clamp(p.pitch ?? 0,-PITCH_LIMIT,PITCH_LIMIT)};
landAt(0);
},
pose(){
const p={...pose};
if(jmp.y!==0||!jmp.grounded){p.y=jmp.y;p.height=heightAbove();p.airborne=!jmp.grounded;}
return p;
},
vertical:()=>({y:jmp.y,vy:jmp.vy,height:heightAbove(),airborne:!jmp.grounded,eye:controls.cameraY()}),
cameraY(){return(reducedMotion()? jmp.y:eyeY)+ EYE_HEIGHT -(reducedMotion()? 0:dip);},
jump(){if(active()&&!(walk&&walk.fade))jmp.press();},
setClickResolver(fn){clickResolver=typeof fn==="function" ? fn:null;},
walkTo(idOrPose,opts={}){
cancelWalkImpl();
const t=typeof idOrPose==="string" ? layout.approach(idOrPose):idOrPose;
const mine={onArrive:opts.onArrive,cancelled:false};
if(reducedMotion())mine.fade=createFadeTeleport(t);else mine.path=createWalk(t);
walk=mine;
if(marker)marker.show(t.x,t.z);
if(app.bus)app.bus.emit("walk:start",{id:typeof idOrPose==="string" ? idOrPose:null,x:t.x,z:t.z});
return{
cancel(){if(walk===mine)cancelWalkImpl();},
get active(){return walk===mine;},
};
},
cancelWalk:cancelWalkImpl,
get walking(){return!!walk;},
onClick:(fn)=>pointer.onClick(fn),
marker,
pause(){
paused=true;
cancelWalkImpl();
leaveLook();
pointer.cancelDrag();
jmp.clearBuffer();
input.clear();
input.enabled=false;
vx=vz=wheelV=0;
},
resume(){paused=false;input.enabled=true;},
lookMode:()=>pointer.locked,
setLookSpeed(v){
lookSpeed=clamp(Number(v)||1,1,3);
if(app.store&&app.store.set)app.store.set("controls",{lookSpeed,mode:"point"});
},
onMode(next){
cancelWalkImpl();
jmp.clearBuffer();
if(next==="WALK")controls.resume();else controls.pause();
},
update(dt){
dt=clamp(Number.isFinite(dt)? dt:0,0,MAX_DT);
if(marker&&dt>0)marker.update(dt,app.three&&app.three.camera);
if(!active()){vx=vz=wheelV=0;jmp.clearBuffer();return;}
if(dt===0)return;
const land=Math.hypot(pose.x - 0,pose.z - 23)>150;
const n=!jmp.grounded||jmp.buffer>0||land ? Math.ceil(dt / MAX_SUBSTEP - 1e-9):1;
for(let i=0;i<n;i++)stepOnce(dt / n,i===0);
},
};
function stepOnce(h,first){
const k=(c)=>(input.isDown(c)? 1:0);
const turn=k("ArrowLeft")- k("ArrowRight");
const fwd=k("KeyW")+ k("ArrowUp")- k("KeyS")- k("ArrowDown");
const str=k("KeyD")- k("KeyA");
if(turn)pose.yaw=wrap(pose.yaw + turn*TURN_RATE*h);
if(first&&(fwd||str||turn))cancelWalkImpl();
if(walk){
advanceWalk(h);
if(walk&&walk.fade)jmp.clearBuffer();
}else{
const air=!jmp.grounded;
const speed=air ? airSpeed:k("ShiftLeft")||k("ShiftRight")? RUN_SPEED:WALK_SPEED;
if(!air)airSpeed=speed;
const f=Math.sign(fwd),s=Math.sign(str);
const n=Math.hypot(f,s)||1;
const sy=Math.sin(pose.yaw),cy=Math.cos(pose.yaw);
const tx=((-sy*f + cy*s)/ n)*speed;
const tz=((-cy*f - sy*s)/ n)*speed;
if(air){
const a=1 - Math.exp(-h /(f||s ? AIR_TAU:AIR_DECAY_TAU));
vx +=((f||s ? tx:0)- vx)*a;vz +=((f||s ? tz:0)- vz)*a;
}else{
const a=Math.min(1,h / ACCEL_TIME);
if(!f&&!s){vx=vz=0;}
else{vx +=(tx - vx)*a;vz +=(tz - vz)*a;}
}
wheelV*=Math.exp(-h / WHEEL_TAU);
if(Math.abs(wheelV)<0.01)wheelV=0;
const wx=-sy*wheelV,wz=-cy*wheelV;
const dx=(vx + wx)*h,dz=(vz + wz)*h;
if(dx||dz){
const r=collision.move(pose.x,pose.z,dx,dz,PLAYER_RADIUS,jmp.y);
pose.x=r.x;pose.z=r.z;
}
}
const v=jmp.step(h,{
groundY:collision.groundAt(pose.x,pose.z,jmp.y),
held:input.isDown("Space"),
landing:(a,b)=>collision.landingOn(pose.x,pose.z,a,b),
});
if(v.fired&&app.bus)app.bus.emit("player:jump",{y:jmp.y});
if(v.landed!==null){
dip=reducedMotion()? 0:dipFor(v.landed);
if(app.bus)app.bus.emit("player:land",{speed:v.landed,surface:jmp.y>collision.groundHeight(pose.x,pose.z)+ 0.01 ? "wood":"ground"});
}
if((v.landed!==null||collision.dynamicCount)&&collision.blocked(pose.x,pose.z,PLAYER_RADIUS,jmp.y)){
const p=collision.escape(pose.x,pose.z,PLAYER_RADIUS,jmp.y);
pose.x=p.x;pose.z=p.z;
}
if(!jmp.grounded)eyeY=jmp.y;else eyeY +=(jmp.y - eyeY)*(1 - Math.exp(-h / STEP_SMOOTH_TAU));
if(dip){dip*=Math.exp(-h / DIP_TAU);if(dip<1e-4)dip=0;}
}
return controls;
}
