import*as THREE from "three";
import{RIG_FADE_SECONDS}from "../mode.js";
export const FLY_UP_SECONDS=0.9;
export const REDUCED_FADE_SECONDS=0.2;
export const MAP_AT_SECONDS=Math.max(0,FLY_UP_SECONDS - RIG_FADE_SECONDS);
export const easeInOut=(t)=>{
const k=Math.min(1,Math.max(0,t));
return k<0.5 ? 4*k*k*k:1 - Math.pow(-2*k + 2,3)/ 2;
};
export function eyeCam(pose,eyeHeight,fov){
const quat=new THREE.Quaternion().setFromEuler(new THREE.Euler(pose.pitch||0,pose.yaw||0,0,"YXZ"));
return{pos:new THREE.Vector3(pose.x,eyeHeight,pose.z),quat,fov};
}
export function camState(camera){
return{pos:camera.position.clone(),quat:camera.quaternion.clone(),fov:camera.fov};
}
export function createFlight(from,to,dur=FLY_UP_SECONDS){
const d=Math.min(FLY_UP_SECONDS,Math.max(0.001,dur));
const f={
t:0,dur:d,
get k(){return easeInOut(f.t / d);},
get done(){return f.t>=d - 1e-6;},
advance(dt){f.t=Math.min(d,f.t + Math.max(0,dt||0));return!f.done;},
apply(camera){
const end=typeof to==="function" ? to():to;
const k=f.k;
camera.position.lerpVectors(from.pos,end.pos,k);
camera.quaternion.slerpQuaternions(from.quat,end.quat,k);
const fov=from.fov +(end.fov - from.fov)*k;
if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();}
},
};
return f;
}
