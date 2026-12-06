import*as THREE from "three";
import{mergeGeometries}from "three/addons/utils/BufferGeometryUtils.js";
import{toon,glow}from "../style/materials.js";
import{addSmoothNormals}from "../style/outline.js";
const _c=new THREE.Color();
export function bakeColor(geo,hex){
let g=geo.index ? geo.toNonIndexed():geo;
if(g===geo)g=geo.clone();
for(const name of Object.keys(g.attributes))if(name!=="position"&&name!=="normal")g.deleteAttribute(name);
if(!g.getAttribute("normal"))g.computeVertexNormals();
_c.set(hex);
const n=g.getAttribute("position").count;
const col=new Float32Array(n*3);
for(let i=0;i<n;i++){col[i*3]=_c.r;col[i*3 + 1]=_c.g;col[i*3 + 2]=_c.b;}
g.setAttribute("color",new THREE.BufferAttribute(col,3));
return g;
}
export function mergeParts(parts,{outline=false}={}){
if(!parts.length)return null;
if(parts.some((p)=>p.geo.getAttribute("colorDay"))){
for(const p of parts)if(!p.geo.getAttribute("colorDay"))p.geo.setAttribute("colorDay",p.geo.getAttribute("color").clone());
}
const geo=mergeGeometries(parts.map((p)=>p.geo),false);
if(geo&&geo.getAttribute("colorDay"))geo.setAttribute("colorNight",geo.getAttribute("color").clone());
if(!geo)throw new Error("merge: attribute mismatch");
if(outline){
const flags=new Uint8Array(geo.getAttribute("position").count);
let o=0;
for(const p of parts){
const n=p.geo.getAttribute("position").count;
if(p.outline)flags.fill(1,o,o + n);
o +=n;
}
addSmoothNormals(geo,flags);
}
geo.computeBoundingBox();
geo.computeBoundingSphere();
return geo;
}
export function mergeChunk(parts,{name="chunk",outline=true,castShadow=true}={}){
const geo=mergeParts(parts,{outline});
if(!geo)return null;
const mesh=new THREE.Mesh(geo,toon());
mesh.name=name;
mesh.castShadow=castShadow;
mesh.receiveShadow=true;
return mesh;
}
export function mergeGlow(parts,name="windowGlow"){
const geo=mergeParts(parts,{outline:false});
if(!geo)return null;
const mesh=new THREE.Mesh(geo,glow());
mesh.name=name;
mesh.userData.windowGlow=true;
mesh.userData.noOutline=true;
mesh.castShadow=false;
mesh.receiveShadow=false;
return mesh;
}
export function chunkKey(x,z,splitZ=40){
return(z<splitZ ? "n":"s")+(x<0 ? "w":"e");
}
