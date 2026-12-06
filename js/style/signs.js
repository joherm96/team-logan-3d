import*as THREE from "three";
import{PAL}from "./materials.js";
export const CELL=Object.freeze({w:1024,h:256});
export const ATLAS=Object.freeze({w:2048,h:2048});
export const GUTTER=4;
export const FONT='"Georgia", "Times New Roman", serif';
export function signLines(place){
if(!place||place.kind==="host")return null;
const line1=typeof place.label==="string" ? place.label.trim():"";
if(!line1)return null;
const line2=typeof place.sub==="string"&&place.sub.trim()? place.sub.trim():null;
return{id:place.id,line1,line2,state:place.status==="coming" ? "coming":"open"};
}
export function collectSigns(places){
return places.map(signLines).filter(Boolean);
}
export const DEPOT_SIGN=Object.freeze({front:Object.freeze({y:3.3,w:6.4,h:1.4}),back:Object.freeze({y:3.15,w:5.2,h:1.1}),off:0.08});
export function extraSigns(props){
const out=[];
for(const pr of props||[]){
if(pr.type==="board"&&typeof pr.text==="string"&&pr.text.trim()){
out.push({id:`board:${pr.index}`,line1:pr.text.trim(),line2:null,state:"open",mounts:[{x:pr.x,y:pr.y,z:pr.z,w:pr.w,h:pr.h,yaw:pr.yaw||0}]});
}else if(typeof pr.sign==="string"&&pr.sign.trim()&&pr.w!==undefined){
const rot=pr.rot||0,nx=Math.sin(rot),nz=Math.cos(rot),reach=pr.d / 2 + DEPOT_SIGN.off;
const f=DEPOT_SIGN.front,b=DEPOT_SIGN.back;
out.push({
id:`${pr.type}:${pr.index}`,line1:pr.sign.trim(),line2:null,state:"open",
mounts:[
{x:pr.x + nx*reach,y:f.y,z:pr.z + nz*reach,w:f.w,h:f.h,yaw:rot},
{x:pr.x - nx*reach,y:b.y,z:pr.z - nz*reach,w:b.w,h:b.h,yaw:rot + Math.PI},
],
});
}
}
return out;
}
export const BOARD_OUT=1.45;
export function placedExtraSigns(props){
return extraSigns(props).map((sg)=>(sg.id.startsWith("board:")
?{...sg,mounts:sg.mounts.map((m)=>({...m,x:m.x + Math.sin(m.yaw)*BOARD_OUT,z:m.z + Math.cos(m.yaw)*BOARD_OUT}))}
:sg));
}
export function layoutAtlas(n){
const cols=Math.floor(ATLAS.w / CELL.w),rows=Math.floor(ATLAS.h / CELL.h);
if(n>cols*rows)throw new RangeError(`sign atlas holds ${cols*rows} signs, got ${n}`);
const cells=[];
for(let i=0;i<n;i++){
const x=(i%cols)*CELL.w,y=Math.floor(i / cols)*CELL.h;
cells.push({
x,y,w:CELL.w,h:CELL.h,
u0:(x + GUTTER)/ ATLAS.w,u1:(x + CELL.w - GUTTER)/ ATLAS.w,
v0:1 -(y + CELL.h - GUTTER)/ ATLAS.h,v1:1 -(y + GUTTER)/ ATLAS.h,
});
}
return cells;
}
const hex=(n)=>"#" + n.toString(16).padStart(6,"0");
function fitFont(ctx,text,weight,maxPx,maxW){
let px=maxPx;
for(;px>12;px -=2){ctx.font=`${weight} ${px}px ${FONT}`;if(ctx.measureText(text).width<=maxW)break;}
ctx.font=`${weight} ${px}px ${FONT}`;
return px;
}
export function drawSign(ctx,cell,lines){
const coming=lines.state==="coming";
const board=hex(coming ? PAL.comingPlate:PAL.signBoard),ink=hex(coming ? PAL.comingText:PAL.signText);
const{x,y,w,h}=cell;
ctx.fillStyle=board;
ctx.fillRect(x,y,w,h);
ctx.strokeStyle=coming ? hex(PAL.comingStrip):ink;
ctx.lineWidth=coming ? 8:10;
ctx.strokeRect(x + 14,y + 14,w - 28,h - 28);
if(coming){
ctx.fillStyle=hex(PAL.comingStrip);
for(const[cx,cy,dir]of[[x + 14,y + 14,1],[x + w - 14,y + h - 14,-1]]){
ctx.beginPath();
ctx.moveTo(cx,cy);ctx.lineTo(cx + dir*150,cy);ctx.lineTo(cx,cy + dir*150);ctx.closePath();
ctx.fill();
}
}
ctx.fillStyle=ink;
ctx.textAlign="center";
ctx.textBaseline="middle";
const maxW=w - 120;
if(lines.line2){
fitFont(ctx,lines.line1,"bold",118,maxW);
ctx.fillText(lines.line1,x + w / 2,y + h*0.38);
fitFont(ctx,lines.line2,"normal",62,maxW);
ctx.fillText(lines.line2,x + w / 2,y + h*0.75);
}else{
fitFont(ctx,lines.line1,"bold",150,maxW);
ctx.fillText(lines.line1,x + w / 2,y + h / 2);
}
}
export function drawAtlas(signs,makeCanvas){
const mk=makeCanvas||((w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c;});
const canvas=mk(ATLAS.w,ATLAS.h);
const ctx=canvas.getContext("2d");
ctx.fillStyle=hex(PAL.signBoard);
ctx.fillRect(0,0,ATLAS.w,ATLAS.h);
const cells=layoutAtlas(signs.length);
signs.forEach((s,i)=>drawSign(ctx,cells[i],s));
return{canvas,cells};
}
export function fitMount(m){
const h=Math.min(m.h,m.w /(CELL.w / CELL.h));
return{...m,h,w:h*(CELL.w / CELL.h)};
}
export function signGeometry(items){
const pos=[],nor=[],uv=[],idx=[];
items.forEach(({mount,cell},i)=>{
const m=fitMount(mount),s=Math.sin(m.yaw||0),c=Math.cos(m.yaw||0);
const hw=m.w / 2,hh=m.h / 2;
const corner=(lx,ly)=>[m.x + lx*c,m.y + ly,m.z - lx*s];
const quad=[[-hw,-hh,cell.u0,cell.v0],[hw,-hh,cell.u1,cell.v0],[hw,hh,cell.u1,cell.v1],[-hw,hh,cell.u0,cell.v1]];
for(const[lx,ly,u,v]of quad){pos.push(...corner(lx,ly));nor.push(s,0,c);uv.push(u,v);}
idx.push(i*4,i*4 + 1,i*4 + 2,i*4,i*4 + 2,i*4 + 3);
});
const g=new THREE.BufferGeometry();
g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
g.setAttribute("normal",new THREE.Float32BufferAttribute(nor,3));
g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
g.setIndex(idx);
g.computeBoundingSphere();
return g;
}
export function createSigns({places,mounts,renderer,makeCanvas,extra=[]}){
if(!makeCanvas&&typeof document==="undefined")return null;
const placeSigns=collectSigns(places).filter((s)=>mounts.has(s.id));
const extras=(extra||[]).filter((s)=>s&&s.line1&&Array.isArray(s.mounts)&&s.mounts.length);
const signs=[...placeSigns,...extras];
if(!signs.length)return null;
const{canvas,cells}=drawAtlas(signs,makeCanvas);
const texture=new THREE.CanvasTexture(canvas);
texture.colorSpace=THREE.SRGBColorSpace;
texture.minFilter=THREE.LinearMipmapLinearFilter;
texture.magFilter=THREE.LinearFilter;
texture.generateMipmaps=true;
const maxA=renderer&&renderer.capabilities&&renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy():1;
texture.anisotropy=Math.min(8,maxA);
texture.needsUpdate=true;
const items=[];
signs.forEach((s,i)=>{
if(i>=placeSigns.length){for(const m of s.mounts)items.push({mount:m,cell:cells[i]});return;}
const m=mounts.get(s.id);
if(!m.both){items.push({mount:m,cell:cells[i]});return;}
const sn=Math.sin(m.yaw||0),cs=Math.cos(m.yaw||0);
items.push({mount:{...m,x:m.x + sn*0.06,z:m.z + cs*0.06},cell:cells[i]});
items.push({mount:{...m,yaw:(m.yaw||0)+ Math.PI,x:m.x - sn*0.06,z:m.z - cs*0.06},cell:cells[i]});
});
const geo=signGeometry(items);
const mat=new THREE.MeshBasicMaterial({map:texture,toneMapped:false});
const mesh=new THREE.Mesh(geo,mat);
mesh.name="signs";
mesh.userData.sign=true;
mesh.userData.noOutline=true;
mesh.castShadow=false;
mesh.receiveShadow=false;
mesh.frustumCulled=false;
mesh.raycast=()=>{};
return{mesh,texture,signs,cells};
}
