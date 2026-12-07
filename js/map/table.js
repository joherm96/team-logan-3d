import*as THREE from "three";
export const DIORAMA_FOV=32;
export const DIORAMA_ELEV=(38*Math.PI)/ 180;
export const TABLE_THICK=4;
export const PLATE_MARGIN=10;
export const FILL=Object.freeze({x:0.62,y:0.74});
export const COLORS=Object.freeze({top:0xd4ad72,ring:0xc49456,street:0xe2c38f,wood:0x5a3a22,here:0x7a1f1a});
export function propPoints(pr){
if(!pr||pr.type==="track"||pr.type==="board")return[];
if(pr.type==="fence")return pr.invisible ?[]:[pr.from,pr.to];
if(Number.isFinite(pr.w)&&Number.isFinite(pr.d)){
const c=Math.cos(pr.rot||0),s=Math.sin(pr.rot||0),pts=[];
for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){
const lx=(u*pr.w)/ 2,lz=(v*pr.d)/ 2;
pts.push([pr.x + lx*c + lz*s,pr.z - lx*s + lz*c]);
}
if(pr.platform)for(const x of pr.platform.x)for(const z of pr.platform.z)pts.push([x,z]);
return pts;
}
if(Number.isFinite(pr.r))return[[pr.x - pr.r,pr.z - pr.r],[pr.x + pr.r,pr.z + pr.r]];
return[];
}
export function plateFor(layout){
let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
const corners=[];
for(const p of layout.places()){
const c=Math.cos(p.rot||0),s=Math.sin(p.rot||0);
for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){
const lx=(u*p.w)/ 2,lz=(v*p.d)/ 2;
const x=p.x + lx*c + lz*s,z=p.z - lx*s + lz*c;
corners.push([x,z]);
x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);
}
}
for(const pr of typeof layout.props==="function" ? layout.props():[]){
for(const[x,z]of propPoints(pr)){
if(!Number.isFinite(x)||!Number.isFinite(z))continue;
corners.push([x,z]);x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);
}
}
const cx=(x0 + x1)/ 2,cz=(z0 + z1)/ 2;
let r=0;
for(const[x,z]of corners)r=Math.max(r,Math.hypot(x - cx,z - cz));
return{cx,cz,r:Math.ceil(r + PLATE_MARGIN)};
}
const tmpCam=new THREE.PerspectiveCamera();
const tmpV=new THREE.Vector3();
export function orbitPos(t,d,az=0,elev=DIORAMA_ELEV,out=new THREE.Vector3()){
return out.set(t.x + Math.sin(az)*Math.cos(elev)*d,t.y + Math.sin(elev)*d,t.z + Math.cos(az)*Math.cos(elev)*d);
}
export function fitDistance(target,points,aspect,fov=DIORAMA_FOV,elev=DIORAMA_ELEV,fill=FILL){
tmpCam.fov=fov;tmpCam.aspect=aspect>0 ? aspect:1;tmpCam.near=1;tmpCam.far=1e5;
tmpCam.updateProjectionMatrix();
const fits=(d)=>{
orbitPos(target,d,0,elev,tmpCam.position);
tmpCam.lookAt(target);
tmpCam.updateMatrixWorld(true);
for(const p of points){
tmpV.copy(p).project(tmpCam);
if(Math.abs(tmpV.x)>fill.x||Math.abs(tmpV.y)>fill.y||tmpV.z>=1)return false;
}
return true;
};
let lo=10,hi=4000;
for(let i=0;i<30;i++){const mid=(lo + hi)/ 2;if(fits(mid))hi=mid;else lo=mid;}
return hi;
}
export function plateRim(plate,extra=[]){
const pts=[];
for(let i=0;i<32;i++){
const a=(i / 32)*Math.PI*2;
const x=plate.cx + Math.cos(a)*plate.r,z=plate.cz + Math.sin(a)*plate.r;
pts.push(new THREE.Vector3(x,0,z),new THREE.Vector3(x,-TABLE_THICK,z));
}
for(const e of extra)pts.push(new THREE.Vector3(e.x,0,e.z));
return pts;
}
export function dioramaCam(plate,d,az=0){
const target=new THREE.Vector3(plate.cx,0,plate.cz);
tmpCam.position.copy(orbitPos(target,d,az));
tmpCam.lookAt(target);
return{pos:tmpCam.position.clone(),quat:tmpCam.quaternion.clone(),fov:DIORAMA_FOV,target};
}
export const LANDING=Object.freeze({fov:52,eye:Object.freeze({x:-4,y:1.7,z:84}),aim:Object.freeze({x:0,y:21,z:0}),drift:0,hFov:90});
export function landingCam(plate,d,az=0,aspect=16 / 9){
void plate;void d;
const target=new THREE.Vector3(LANDING.aim.x,LANDING.aim.y,LANDING.aim.z);
tmpCam.position.set(LANDING.eye.x + az*LANDING.drift,LANDING.eye.y,LANDING.eye.z);
tmpCam.lookAt(target);
const wide=(2*Math.atan(Math.tan((LANDING.hFov*Math.PI)/ 360)/ Math.max(0.3,aspect))*180)/ Math.PI;
return{pos:tmpCam.position.clone(),quat:tmpCam.quaternion.clone(),fov:Math.min(88,Math.max(LANDING.fov,wide)),target};
}
function topTexture(plate,layout,doc){
if(!doc||typeof doc.createElement!=="function")return null;
const N=1024;
const cv=doc.createElement("canvas");
cv.width=cv.height=N;
const g=cv.getContext&&cv.getContext("2d");
if(!g)return null;
const hex=(n)=>"#" + n.toString(16).padStart(6,"0");
const toPx=(x,z)=>[((z - plate.cz)/(2*plate.r)+ 0.5)*N,(0.5 -(x - plate.cx)/(2*plate.r))*N];
const m=N /(2*plate.r);
g.fillStyle=hex(COLORS.top);
g.fillRect(0,0,N,N);
g.strokeStyle=hex(COLORS.ring);
g.globalAlpha=0.35;
for(let r=plate.r*0.3;r<plate.r*0.98;r +=plate.r*0.17){
g.lineWidth=Math.max(2,m*2.2);
g.beginPath();g.arc(N / 2,N / 2,r*m,0,Math.PI*2);g.stroke();
}
g.globalAlpha=1;
const st=layout.street||{};
g.fillStyle=hex(COLORS.street);
if(Array.isArray(st.x)&&typeof st.z_from==="number"&&typeof st.z_to==="number"){
const[ac,ar]=toPx(st.x[0],st.z_from);
const[bc,br]=toPx(st.x[1],st.z_to);
g.fillRect(Math.min(ac,bc),Math.min(ar,br),Math.abs(bc - ac),Math.abs(br - ar));
}
const pl=layout.plate||{};
if(pl.plazaCenter){
const[px,pz]=toPx(pl.plazaCenter[0],pl.plazaCenter[1]);
g.beginPath();g.arc(px,pz,(pl.plazaR||14)*m,0,Math.PI*2);g.fill();
}
const tex=new THREE.CanvasTexture(cv);
tex.colorSpace=THREE.SRGBColorSpace;
tex.anisotropy=4;
return tex;
}
export function makeTable(plate,layout,doc=globalThis.document){
const geo=new THREE.CylinderGeometry(plate.r,plate.r*0.985,TABLE_THICK,96,1,false);
geo.translate(0,-TABLE_THICK / 2 - 0.004,0);
const tex=topTexture(plate,layout,doc);
const top=new THREE.MeshLambertMaterial({color:tex ? 0xffffff:COLORS.top,map:tex});
const side=new THREE.MeshLambertMaterial({color:COLORS.wood});
const mesh=new THREE.Mesh(geo,[side,top,side]);
mesh.name="map:table";
mesh.position.set(plate.cx,0,plate.cz);
mesh.receiveShadow=true;
mesh.userData.noOutline=true;
mesh.visible=false;
return mesh;
}
export function makeHere(){
const group=new THREE.Group();
group.name="map:here";
const mat=new THREE.MeshBasicMaterial({color:COLORS.here,depthTest:false,depthWrite:false,transparent:true,fog:false});
const arrowShape=new THREE.Shape();
arrowShape.moveTo(0,4.2);arrowShape.lineTo(-2.6,-2.4);arrowShape.lineTo(0,-1.1);arrowShape.lineTo(2.6,-2.4);arrowShape.closePath();
const arrow=new THREE.Mesh(new THREE.ShapeGeometry(arrowShape).rotateX(-Math.PI / 2),mat);
arrow.renderOrder=21;
const ringMat=new THREE.MeshBasicMaterial({color:COLORS.here,depthTest:false,depthWrite:false,transparent:true,opacity:0.6,fog:false});
const ring=new THREE.Mesh(new THREE.RingGeometry(4.2,5.0,40).rotateX(-Math.PI / 2),ringMat);
ring.renderOrder=20;
const yawNode=new THREE.Group();
yawNode.add(arrow);
group.add(yawNode,ring);
group.position.y=0.3;
group.visible=false;
let t=0;
return{
group,
set(x,z,yaw){group.position.x=x;group.position.z=z;yawNode.rotation.y=yaw;},
get x(){return group.position.x;},
get z(){return group.position.z;},
get yaw(){return yawNode.rotation.y;},
pulse(dt,still){
t +=dt;
const k=still ? 0.5:(Math.sin(t*4)+ 1)/ 2;
ring.scale.setScalar(1 + 0.35*k);
ringMat.opacity=0.75 - 0.45*k;
},
};
}
