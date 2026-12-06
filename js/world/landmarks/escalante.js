import{heightAt}from "../height.js";
import{box,gable,pyramid,cross,post,mound,rng,footprint,groundMin,piece,conform}from "./parts.js";
import{groundColorAt}from "../chunks.js";
const DX=43,DZ=-799;
export const ESCALANTE=Object.freeze({id:"escalante",x:-420 + DX,z:370 + DZ,steeple:[-395 + DX,398 + DZ],budget:600});
const WOOD=[0x6a5e50,0x5e5448,0x72665a,0x665a4c,0x585046],ROOF=0x4a423a,WHITE=0xd6d2c6,GREY=0x6a665e,DEAD=0x3e362e;
function front(name,x,z,w,d,h,facing,hex){
const foot=footprint(x,z,w,d,facing),y=groundMin(foot)- 0.05,sk=1.2,c=Math.cos(facing),s=Math.sin(facing);
const fx=x + s*(d / 2 - 0.15),fz=z + c*(d / 2 - 0.15);
return piece(name,[
conform(box(w,h + sk,d,x,y - sk,z,hex,facing)),
conform(box(w,h*1.35 + sk,0.3,fx,y - sk,fz,hex - 0x0a0a0a,facing)),
gable(w,1.1,d*0.9,x - s*0.1,y + h,z - c*0.1,ROOF,facing + Math.PI / 2),
],x,z,y,foot);
}
export function buildEscalante(){
const pcs=[],R=rng(2024);
const Z0=372 + DZ;
[[-446,-1],[-430,-1],[-414,-1]].forEach(([x],i)=>pcs.push(front(`front-${i}`,x + DX,Z0 - 10,8 +(i%2),6,4.2 + i*0.3,0,WOOD[i])));
[[-440,1],[-418,1]].forEach(([x],i)=>pcs.push(front(`front-${i + 3}`,x + DX,Z0 + 10,8,6,4.4 + i*0.4,Math.PI,WOOD[i + 3])));
{
const x=-430 + DX,z=343 + DZ,foot=footprint(x,z,7,12),y=groundMin(foot)- 0.05,sk=1.2;
pcs.push(piece("church",[
conform(box(7,5 + sk,12,x,y - sk,z,WHITE)),
gable(7.4,3,12.4,x,y + 5,z,GREY,Math.PI / 2),
box(2.6,4 + sk,2.6,x,y - sk + 5,z + 4.2,WHITE),
pyramid(3,3.2,x,y + 9,z + 4.2,GREY),
cross(1.6,x,y + 12.2,z + 4.2,0xcfc8b8,0,0,0.1),
],x,z,y,foot));
}
{
for(let i=0;i<12;i++){
const x=-442 + DX +(i%6)*2.6 + R()*0.5,z=326 + DZ - Math.floor(i / 6)*3 + R()*0.4,y=heightAt(x,z)- 0.05;
pcs.push(piece(`grave-${i}`,cross(0.9 + R()*0.3,x,y,z,0xcfc8b8,R()*0.5 - 0.25,R()*0.2 - 0.1),x,z,y,[[x,z]]));
}
}
{
const x=-452 + DX,z=384 + DZ,y=heightAt(x,z)- 0.05;
pcs.push(piece("dead-tree",[
post(0.12,0.28,4.2,5,x,y,z,DEAD),
post(0.04,0.09,2.0,4,x,y + 2.8,z,DEAD,-0.9,0.3),
post(0.04,0.09,1.7,4,x,y + 3.2,z,DEAD,0.8,-0.4),
post(0.03,0.07,1.4,4,x,y + 3.6,z,DEAD,-0.5,2.2),
],x,z,y,[[x,z]]));
}
{
const[x,z]=ESCALANTE.steeple,g=heightAt(x,z),foot=[[x,z]];
pcs.push(piece("buried-steeple",[
mound(18,1.2,12,x,g - 0.1,z,groundColorAt(x,z,"night"),groundColorAt(x,z,"day")),
box(3,7.5,3,x,g - 6,z,WHITE),
pyramid(3.2,2.5,x,g + 1.5,z,GREY),
cross(2,x,g + 3.9,z,0xcfc8b8,0.3,0.12,0.15),
box(0.15,0.15,4.2,x + 4.2,g + 0.2,z - 1,GREY,0.2,0,0.5),
],x,z,g,foot,true));
}
return pcs;
}
