import{ORIGIN,RIVER,FORD,LIMITS,RELIEF,riverPath,distToPolyline}from "./biome-data.js";
export const SLOPE_MAX=0.75;
const clamp01=(v)=>Math.min(1,Math.max(0,v));
const smooth=(t)=>t*t*(3 - 2*t);
const lerp=(a,b,t)=>a +(b - a)*t;
function hash2(ix,iz){
let h=(Math.imul(ix,374761393)+ Math.imul(iz,668265263)+ 1013904223)|0;
h=Math.imul(h^(h>>>13),1274126177);
return((h^(h>>>16))>>>0)/ 4294967296;
}
function valueNoise(x,z){
const ix=Math.floor(x),iz=Math.floor(z),fx=smooth(x - ix),fz=smooth(z - iz);
return lerp(lerp(hash2(ix,iz),hash2(ix + 1,iz),fx),lerp(hash2(ix,iz + 1),hash2(ix + 1,iz + 1),fx),fz);
}
const fbm=(x,z)=>0.62*valueNoise(x / 190,z / 190)+ 0.28*valueNoise(x / 85 + 17,z / 85 - 9)+ 0.1*valueNoise(x / 40 - 5,z / 40 + 31);
export const radiusOf=(x,z)=>Math.hypot(x - ORIGIN[0],z - ORIGIN[1]);
export function heightAt(x,z){
const r=radiusOf(x,z);
if(r<=RELIEF.from)return 0;
const ramp=smooth(clamp01((r - RELIEF.from)/(RELIEF.full - RELIEF.from)));
let h=RELIEF.max*ramp*fbm(x,z);
h*=smooth(clamp01(riverDistance(x,z)/ 60));
return h + LIMITS.rimMax*smooth(clamp01((r - LIMITS.rimFrom)/(LIMITS.rimTo - LIMITS.rimFrom)));
}
export function slopeAt(x,z,h=0.5){
const gx=(heightAt(x + h,z)- heightAt(x - h,z))/(2*h);
const gz=(heightAt(x,z + h)- heightAt(x,z - h))/(2*h);
return Math.hypot(gx,gz);
}
export const riverDistance=(x,z)=>distToPolyline(riverPath,x,z);
export const riverWidthAt=(x,z)=>lerp(RIVER.widthNear,RIVER.widthFar,clamp01((radiusOf(x,z)- LIMITS.townR)/(LIMITS.rimFrom - LIMITS.townR)));
export const isFord=(x,z)=>FORD.at.some((p)=>Math.hypot(x - p[0],z - p[1])<=FORD.halfLen);
export function walkable(x,z,limit=LIMITS.player){
if(radiusOf(x,z)>=limit)return false;
if(slopeAt(x,z)>=SLOPE_MAX)return false;
return riverDistance(x,z)>riverWidthAt(x,z)*0.5||isFord(x,z);
}
export const terrain=Object.freeze({walkable});
