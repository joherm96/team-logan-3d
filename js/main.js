import*as THREE from "three";
import{createBus}from "./bus.js";
import{createStore}from "./store.js";
import{createMode}from "./mode.js";
import{createLayout}from "./world/layout.js";
import{createCameraRig}from "./controls/index.js";
import{initApp}from "./app.js";
import{CAMERA_FAR}from "./world/biome-data.js";
import{installHooks,parseFlags}from "./hooks.js";
import{pickTier,pixelRatio,applyTier,createProbe,exposePerf}from "./perf/tiers.js";
const progressEl=document.getElementById("progress");
const setProgress=(f)=>progressEl&&progressEl.style.setProperty("--p",String(Math.round(f*100))+ "%");
function note(id,text){
if(document.getElementById(id))return;
const d=document.createElement("div");
d.id=id;
d.setAttribute("role","status");
d.style.cssText="position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:50;padding:8px 12px;background:#1d1712e6;color:#f3e6cc;font:14px system-ui,sans-serif;border-radius:6px";
d.innerHTML=text + ': <a href="archive/index.html?why=slow" style="color:#ffd98a">open the archive</a> <button type="button" aria-label="Dismiss" style="margin-left:8px;background:none;border:0;color:inherit;cursor:pointer">x</button>';
d.querySelector("button").onclick=()=>d.remove();
document.body.appendChild(d);
}
async function getJSON(url,fallback){
try{
const r=await fetch(url,{cache:"no-cache"});
return r.ok ? await r.json():fallback;
}catch{
return fallback;
}
}
async function boot(){
if(window.LOGAN_CAPS&&window.LOGAN_CAPS.route)return;
const flags=parseFlags(location.search);
const caps=window.LOGAN_CAPS||(window.LOGAN_CAPS={});
let stored=null;
try{stored=localStorage.getItem("logan3d.quality");}catch{}
const pick=pickTier(location.search,caps,stored);
caps.startTier=pick.tier;
const dpr=window.devicePixelRatio||1;
const slowTimer=flags.test ? 0:setTimeout(()=>note("slow-load","Taking a while"),15000);
setProgress(0.1);
const townRes=await fetch("data/town.json",{cache:"no-cache"});
if(!townRes.ok)throw new Error("data/town.json: HTTP " + townRes.status);
const town=await townRes.json();
const[quotes,manifest]=await Promise.all([getJSON("data/quotes.json",{}),getJSON("archive/manifest.json",[])]);
setProgress(0.3);
const canvas=document.getElementById("view");
const renderer=new THREE.WebGLRenderer({canvas,antialias:pick.tier!=="low"});
renderer.setPixelRatio(pixelRatio(pick.tier,dpr));
renderer.setSize(window.innerWidth,window.innerHeight,false);
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(70,window.innerWidth / window.innerHeight,0.1,CAMERA_FAR);
const layout=createLayout(town);
const app={
three:{renderer,scene,camera,canvas},
layout,
data:{town,quotes,manifest},
bus:createBus(),
store:createStore(),
world:null,controls:null,interact:null,map:null,sound:null,entry:null,hud:null,
mode:null,
cameraRig:null,
};
app.cameraRig=createCameraRig(app);
app.mode=createMode(app);
await initApp(app);
app.mode.init();
setProgress(0.8);
const overview=()=>{
camera.position.set(0,105,125);
camera.lookAt(0,0,35);
};
const applyCamera=()=>{
if(flags.view==="top"){camera.position.set(0,190,40);camera.up.set(0,0,-1);camera.lookAt(0,0,40);return;}
if(app.mode.overview())return overview();
const o=app.cameraRig.frame();
if(o){camera.position.set(o.x,o.y,o.z);camera.rotation.set(o.pitch||0,o.yaw||0,0,"YXZ");return;}
const p=app.controls.pose();
camera.position.set(p.x,app.controls.cameraY(),p.z);
camera.rotation.set(p.pitch||0,p.yaw,0,"YXZ");
};
const render=()=>{applyCamera();renderer.render(scene,camera);};
const chunkAt=()=>{app.chunks.group.visible=app.mode.current!=="MAP";const p=app.controls.pose();app.chunks.update(p.x,p.z,app.world.tier||pick.tier,app.mode.overview()? "overview":"walk");};
app.tick=(dt)=>{
app.mode.update(dt);
if(app.chunks)chunkAt();
app.controls.update(dt);
if(app.interact&&app.interact.update)app.interact.update(dt);
app.world.update(dt);
if(!flags.test)render();
else{
applyCamera();
if(app.map&&typeof app.map.applyCamera==="function")app.map.applyCamera(camera);
camera.updateMatrixWorld();
}
};
window.addEventListener("resize",()=>{
renderer.setSize(window.innerWidth,window.innerHeight,false);
camera.aspect=window.innerWidth / window.innerHeight;
camera.updateProjectionMatrix();
});
const probe=createProbe({
tier:pick.tier,pinned:pick.pinned,
onDrop:(t)=>applyTier(app,t,dpr),
onSlow:()=>note("slow-gpu","This computer is struggling"),
});
const perf={
get tier(){return app.world.tier||probe.tier;},
get avgMs(){return probe.state().avgMs;},
state:()=>({...probe.state(),tier:app.world.tier||probe.tier}),
};
if(flags.test)perf.feed=(ms)=>{for(const v of[].concat(ms))probe.feed(+v);return perf.state();};
app.perf=perf;
const hooks=installHooks(app,flags);
import("./ui/nametags.js").then((m)=>{app.nametags=m.initNametags(app);}).catch((err)=>console.error("nametags:",err));
import("./ui/help.js").then((m)=>{app.help=m.initHelp(app);}).catch((err)=>console.error("help:",err));
import("./interact/landmarks.js").then((m)=>m.initLandmarks(app)).then((l)=>{app.landmarks=l;}).catch((err)=>console.error("landmarks:",err));
import("./world/landmarks/index.js").then((m)=>{app.places=m.initPlaces(app);}).catch((err)=>console.error("places:",err));
import("./world/ambient.js").then((m)=>{app.ambient=m.initAmbient(app);}).catch((err)=>console.error("ambient:",err));
import("./train/index.js").then((m)=>m.initTrain(app)).then((t)=>{app.train=t;}).catch((err)=>console.error("train:",err));
import("./map/region.js").then((m)=>{app.region=m.initRegion(app);}).catch((err)=>console.error("region:",err));
import("./dialogue/index.js").then((m)=>m.initDialogue(app)).then((d)=>{app.dialogue=d;}).catch((err)=>console.error("dialogue:",err));
if(flags.obs||/[?&]perf=1/.test(location.search))exposePerf(window,perf);
let last=performance.now();
renderer.setAnimationLoop((now)=>{
const ms=now - last,dt=Math.min(0.1,ms / 1000);
last=now;
if(!flags.test&&ms<250&&app.mode.current==="WALK"&&!document.hidden)probe.feed(ms);
if(flags.test)render();
else app.tick(dt);
});
render();
performance.mark("first-frame");
import("./world/chunks.js").then(async(m)=>{
const solids=await import("./world/solids.js");
const chunks=m.createChunks({maxBuilds:12,budgetMs:flags.test ? Infinity:6,colliderSource:solids.solidsForChunk});
scene.add(chunks.group);
app.chunks=chunks;
if(app.world&&typeof app.world.register==="function")app.world.register({setRig:(n)=>chunks.setRig(n)});
if(app.hooks)app.hooks.register("chunks",(x,z)=>({
loaded:chunks.stats.loaded,tris:chunks.stats.tris,built:chunks.stats.built,disposed:chunks.stats.disposed,
far:camera.far,tier:app.world.tier||pick.tier,ground:Number.isFinite(x)? chunks.groundAt(x,z):null,
camY:camera.position.y,colliders:chunks.colliders.size,meshes:chunks.group.children.length,
}));
chunkAt();
}).catch((err)=>console.error("chunks:",err));
clearTimeout(slowTimer);
setProgress(1);
document.documentElement.classList.add("ready");
import("./resume.js").then((m)=>m.initResume(app,location.search)).catch((err)=>console.error("resume:",err));
hooks.setReady();
}
boot().catch((err)=>{
console.error("Logan boot failed:",err);
document.documentElement.classList.add("boot-failed");
});
