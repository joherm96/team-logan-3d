export const LEG_SWING=(28*Math.PI)/ 180,HIP_Y=0.9;
export const BODY_R=0.45,MIN_GAP=0.64,PLAYER_GAP=0.78,REACT_R=4,HEAD_MAX=70*Math.PI / 180;
export const ACCEL=1.2,DECEL=1.5,CENTRI=1.3,TURN_MAX=3.0;
export const CULL_R=150;
export const SEP_R=1.1,PLAYER_R=1.8,DOOR_R=1.0,DOOR_ACTIVE=4.0,SUBSTEP=1 / 30;
const TAU=Math.PI*2;
const lerpAngle=(a,b,k)=>a + wrap(b - a)*Math.min(1,k);
const wrap=(a)=>Math.atan2(Math.sin(a),Math.cos(a));
const approach=(a,b,d)=>(Math.abs(b - a)<=d ? b:a + Math.sign(b - a)*d);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const TIER_RANK=(f)=>(f.tiers&&f.tiers.includes("low")? 0:f.tiers&&f.tiers.includes("medium")? 1:2);
export function mulberry32(seed){
let a=seed>>>0;
return()=>{
a=(a + 0x6d2b79f5)>>>0;
let t=a;
t=Math.imul(t^(t>>>15),t|1);
t^=t + Math.imul(t^(t>>>7),t|61);
return((t^(t>>>14))>>>0)/ 4294967296;
};
}
export function nearestOn(c,x,z){
if(c.kind==="circle"){
const dx=x - c.cx,dz=z - c.cz,l=Math.hypot(dx,dz);
return l>1e-9 ?{d:l - c.r,nx:dx / l,nz:dz / l}:{d:-c.r,nx:1,nz:0};
}
if(c.kind==="capsule"){
const ex=c.bx - c.ax,ez=c.bz - c.az,len2=ex*ex + ez*ez;
const t=len2===0 ? 0:clamp(((x - c.ax)*ex +(z - c.az)*ez)/ len2,0,1);
const dx=x -(c.ax + t*ex),dz=z -(c.az + t*ez),l=Math.hypot(dx,dz);
return l>1e-9 ?{d:l - c.r,nx:dx / l,nz:dz / l}:{d:-c.r,nx:0,nz:1};
}
const s=Math.sin(c.rot),co=Math.cos(c.rot),rx=x - c.cx,rz=z - c.cz;
const lx=rx*co - rz*s,lz=rx*s + rz*co;
const qx=clamp(lx,-c.hw,c.hw),qz=clamp(lz,-c.hd,c.hd),ox=lx - qx,oz=lz - qz,l=Math.hypot(ox,oz);
let a,b,d;
if(l>1e-9){a=ox / l;b=oz / l;d=l;}
else{
const px=c.hw - Math.abs(lx),pz=c.hd - Math.abs(lz);
if(px<pz){a=Math.sign(lx)||1;b=0;d=-px;}else{a=0;b=Math.sign(lz)||1;d=-pz;}
}
return{d,nx:a*co + b*s,nz:-a*s + b*co};
}
const boundsOf=(c)=>{
if(c.kind==="circle")return{x:c.cx,z:c.cz,r:c.r};
if(c.kind==="capsule")return{x:(c.ax + c.bx)/ 2,z:(c.az + c.bz)/ 2,r:Math.hypot(c.bx - c.ax,c.bz - c.az)/ 2 + c.r};
return{x:c.cx,z:c.cz,r:Math.hypot(c.hw,c.hd)};
};
const WAVE_C=0.85,WAVE_PEAK=WAVE_C +(1 - WAVE_C)/ 2;
export function footWave(tau){
const f=tau - Math.floor(tau),v=f<0.5 ? 1 - 4*f:-3 + 4*f,a=Math.abs(v);
if(a<=WAVE_C)return v / WAVE_PEAK;
const u=(a - WAVE_C)/(1 - WAVE_C);
return(Math.sign(v)*(WAVE_C +(1 - WAVE_C)*(u - u*u / 2)))/ WAVE_PEAK;
}
export const strideFor=(amp)=>(4*HIP_Y*Math.sin(Math.max(0.05,amp)*LEG_SWING))/ WAVE_PEAK;
function shaderPhase(foot,amp){
const reach=Math.sin(amp*LEG_SWING);
const th=Math.asin(clamp(foot*reach,-1,1));
return Math.asin(clamp(th /(amp*LEG_SWING),-1,1));
}
export function createCrowdSim(opts){
const{figures=[],seed=1337,reducedMotion=false,beats={},doors=[]}=opts;
const obstacles=(opts.obstacles||opts.colliders||[]).map((c)=>({c,b:boundsOf(c),owner:c.owner||null,id:c.id,type:c.type||""}));
const bounds=opts.bounds||{x:[-60,60],z:[-50,96]};
const heightAt=opts.heightAt||(()=>0);
const rng=mulberry32(seed);
const swing=reducedMotion ? 0.5:1;
const log=[];
let clock=0;
const gnodes=((opts.graph&&opts.graph.nodes)||[]).map((n,i)=>({...n,i,adj:[],claimed:null}));
const gid=new Map(gnodes.map((n)=>[n.id,n]));
for(const[a,b]of(opts.graph&&opts.graph.edges)||[]){
const A=gid.get(a),B=gid.get(b);
if(!A||!B)continue;
const len=Math.hypot(A.x - B.x,A.z - B.z);
A.adj.push({to:B.i,len});B.adj.push({to:A.i,len});
}
const isDest=(n)=>n.k==="visit"||n.k==="lean"||n.k==="open"||n.k==="exit";
const exits=gnodes.filter((n)=>n.k==="exit");
const through=(n)=>n.k!=="lean"&&n.k!=="exit";
function plan(from,to,bias){
const dist=new Float64Array(gnodes.length).fill(Infinity),prev=new Int32Array(gnodes.length).fill(-1),done=new Uint8Array(gnodes.length);
dist[from]=0;
for(;;){
let u=-1,best=Infinity;
for(let i=0;i<gnodes.length;i++)if(!done[i]&&dist[i]<best){best=dist[i];u=i;}
if(u<0||u===to)break;
done[u]=1;
if(u!==from&&!through(gnodes[u]))continue;
for(const e of gnodes[u].adj){
const w=e.len*(0.85 + 0.45*Math.abs(Math.sin((u*131 + e.to*71 + bias*17)*0.917)));
if(dist[u]+ w<dist[e.to]){dist[e.to]=dist[u]+ w;prev[e.to]=u;}
}
}
if(!Number.isFinite(dist[to]))return null;
const path=[];
for(let v=to;v>=0;v=prev[v])path.push(v);
return path.reverse();
}
const order=figures.map((f,i)=>i).sort((a,b)=>TIER_RANK(figures[a])- TIER_RANK(figures[b])||a - b);
const makeFig=(f,idx)=>{
const fig={
idx,id:f.id,kind:f.kind||"folk",look:f.look,name:f.name,react:f.react||"head",tiers:f.tiers,
speed:f.speed||1.2,wobble:rng()*TAU,x:0,y:0,z:0,yaw:0,vx:0,vz:0,sp:0,headYaw:0,headTo:0,lookT:6 + rng()*4,lookHold:0,
state:f.post ? "post":"walk",action:"walk",dwellT:0,dwellFace:0,hx:0,hz:0,ox:0,oz:0,
tau:rng(),act:0,armSync:0,broom:false,phase:0,sweepPhase:rng()*TAU,amp:0,legAmp:0,armAmp:0,bend:0,lean:0,raise:0,hidden:false,sway:rng()*TAU,
node:-1,goal:-1,path:[],pi:0,jitter:0,dodge:rng()<0.5 ? 1:-1,picks:0,goneT:0,blockedT:0,arriveT:0,px:0,pz:0,claimedExit:-1,isLeader:false,
leader:null,pairSide:1,away:0,near:false,post:null,waitT:0,goals:[],trail:[],dist:0,
};
if(f.post){
const[x,z,deg,action]=f.post;
fig.x=fig.hx=x;fig.z=fig.hz=z;fig.yaw=fig.dwellFace=(deg*Math.PI)/ 180;fig.action=action||"idle";fig.post={x,z};
}
fig.with=f.with||null;
if(f.route){
fig.route={a:f.route[0],b:f.route[1],toB:true,wait:0};fig.state="route";fig.held=false;
fig.x=fig.route.a[0];fig.z=fig.route.a[1];fig.yaw=Math.atan2(fig.route.b[0]- fig.x,fig.route.b[1]- fig.z);
}
fig.far=false;
fig.open=fig.x<bounds.x[0]+ 2||fig.x>bounds.x[1]- 2||fig.z<bounds.z[0]+ 2||fig.z>bounds.z[1]- 2;
return fig;
};
const figs=figures.map(makeFig);
const byId=new Map(figs.map((f)=>[f.id,f]));
for(const f of figs)if(f.with)f.leader=byId.get(f.with)||null;
const spawnNodes=gnodes.filter((n)=>n.k==="lane"||n.k==="cross"||n.k==="open");
const placed=[];
for(const i of order){
const f=figs[i];
if(f.post||f.leader)continue;
let best=null,bd=-1;
for(let t=0;t<40&&spawnNodes.length;t++){
const n=spawnNodes[Math.floor(rng()*spawnNodes.length)];
const d=Math.min(99,...placed.map((q)=>Math.hypot(n.x - q.x,n.z - q.z)));
if(d>bd){bd=d;best=n;}
}
if(!best)continue;
placed.push(best);
f.x=best.x;f.z=best.z;f.node=best.i;
}
for(const f of figs){
if(!f.leader)continue;
f.x=f.leader.x + 0.85;f.z=f.leader.z;f.node=f.leader.node;
}
const playerNear=(d,p)=>Math.hypot(p.x - d.ax,p.z - d.az)<DOOR_ACTIVE;
const faceOf=(n)=>(n.face!==undefined ?(n.face*Math.PI)/ 180:n.look ? Math.atan2(n.look[0]- n.x,n.look[1]- n.z):0);
function pickGoal(f,p,openOnly){
const cands=[];
let total=0;
for(const n of gnodes){
if(!isDest(n)||n.i===f.node||(n.claimed&&n.claimed!==f))continue;
if(openOnly&&n.k!=="open")continue;
if(n.door&&doors.some((d)=>d.id===n.door&&playerNear(d,p)))continue;
let crowded=0;
for(const o of figs)if(o!==f&&!o.hidden&&Math.hypot(o.x - n.x,o.z - n.z)<12)crowded++;
const w=(n.k==="visit" ? 3:n.k==="lean" ? 2:n.k==="open" ? 2:1.2)/(1 + Math.hypot(n.x - f.x,n.z - f.z)/ 60)/(1 + 0.6*crowded);
cands.push([n,w]);total +=w;
}
let r=rng()*total;
for(const[n,w]of cands)if((r -=w)<=0)return n;
return cands.length ? cands[cands.length - 1][0]:null;
}
function newGoal(f,p){
if(f.goal>=0)gnodes[f.goal].claimed=null;
if(f.node<0)f.node=nearestNode(f.x,f.z);
for(let t=0;t<6;t++){
const g=pickGoal(f,p,f.isLeader);
if(!g)break;
const path=plan(f.node,g.i,++f.picks + f.idx*7);
if(path&&path.length>1){
f.goal=g.i;g.claimed=f;f.path=path;f.pi=1;f.state="walk";f.goals.push(g.id);
if(f.goals.length>60)f.goals.shift();
for(const m of figs)if(m.leader===f){m.path=path;m.pi=Math.min(1,path.length - 1);m.goal=g.i;m.state="walk";m.goals=f.goals;m.dwellT=0;}
return;
}
}
f.state="dwell";f.dwellT=3;f.action="idle";f.hx=f.x;f.hz=f.z;f.ox=f.oz=0;
}
function nearestNode(x,z){
let best=0,bd=Infinity;
for(const n of gnodes){const d=Math.hypot(n.x - x,n.z - z);if(d<bd){bd=d;best=n.i;}}
return best;
}
let P={x:1e9,z:1e9,vx:0,vz:0};
function avoid(f,hxh,hzh,dirx=hxh,dirz=hzh,staticW=1){
let ax=0,az=0;
const probe=(qx,qz,weight)=>{
for(const o of obstacles){
if(o.owner===f.id)continue;
if(Math.hypot(qx - o.b.x,qz - o.b.z)>o.b.r + 1.4)continue;
const{d,nx,nz}=nearestOn(o.c,qx,qz),s=d - BODY_R;
if(s>=0.4)continue;
const k=clamp((0.4 - s)/ 0.4,0,1.4)*1.5*weight*staticW;
ax +=nx*k;az +=nz*k;
const towards=dirx*-nx + dirz*-nz;
if(towards>-0.2){const tdot=dirx*-nz + dirz*nx,sg=Math.abs(tdot)>0.15 ? Math.sign(tdot):f.dodge;ax +=-nz*sg*k*0.9;az +=nx*sg*k*0.9;}
}
};
probe(f.x,f.z,1);
if(f.sp>0.2)probe(f.x + hxh*Math.min(1.2,f.sp*0.8),f.z + hzh*Math.min(1.2,f.sp*0.8),0.7);
for(const o of figs){
if(o===f||o.hidden)continue;
const mate=f.leader===o||o.leader===f,sr=mate ? 0.85:SEP_R;
const dx=f.x - o.x,dz=f.z - o.z,d=Math.hypot(dx,dz);
if(d>=sr||d<1e-6)continue;
const k=(sr - d)/ sr*(mate ? 2.2:1.5);
ax +=(dx / d)*k;az +=(dz / d)*k;
}
for(const o of figs){
if(o===f||o.hidden||f.leader===o||o.leader===f)continue;
const dx=o.x - f.x,dz=o.z - f.z,fw=dx*dirx + dz*dirz,lat=dx*-dirz + dz*dirx;
const closing=Math.max(0,(f.vx - o.vx)*dirx +(f.vz - o.vz)*dirz),reach=1.6 + 1.2*closing;
if(fw<=0||fw>reach||Math.abs(lat)>1.0)continue;
const k=(reach - fw)/ reach*(1.4 - Math.abs(lat)),side=Math.abs(lat)>0.12 ? Math.sign(lat):-1;
ax +=dirz*side*k*1.8;az +=-dirx*side*k*1.8;
}
const segx=P.vx,segz=P.vz,sl2=segx*segx + segz*segz;
const t=sl2>1e-6 ? clamp(((f.x - P.x)*segx +(f.z - P.z)*segz)/ sl2,0,1):0;
const qx=P.x + segx*t,qz=P.z + segz*t,pdx=f.x - qx,pdz=f.z - qz,pd=Math.hypot(pdx,pdz);
if(pd<PLAYER_R&&pd>1e-6){
const k=(PLAYER_R - pd)/ PLAYER_R*2.4;
ax +=(pdx / pd)*k;az +=(pdz / pd)*k;
if(sl2>0.25){const side=Math.sign(segx*pdz - segz*pdx)||1;const m=Math.hypot(segx,segz);ax +=(-segz / m)*-side*k*0.8;az +=(segx / m)*-side*k*0.8;}
else if(pdx*-dirx + pdz*-dirz>0){ax +=dirz*f.dodge*k*1.2;az +=-dirx*f.dodge*k*1.2;}
}
for(const d of doors){
if(!playerNear(d,P))continue;
const ex=d.ax - d.dx,ez=d.az - d.dz,l2=ex*ex + ez*ez;
const u=clamp(((f.x - d.dx)*ex +(f.z - d.dz)*ez)/ l2,0,1),cx=d.dx + ex*u,cz=d.dz + ez*u,dx=f.x - cx,dz=f.z - cz,dd=Math.hypot(dx,dz);
if(dd<DOOR_R&&dd>1e-6){const k=(DOOR_R - dd)/ DOOR_R*1.6;ax +=(dx / dd)*k;az +=(dz / dd)*k;}
}
return[ax,az];
}
function drive(f,dx,dz,h){
const want=Math.min(Math.hypot(dx,dz),f.speed*(f.leader ? 1.35:1));
if(want<0.03){f.sp=approach(f.sp,0,DECEL*h);}
else{
const err=wrap(Math.atan2(dx,dz)- f.yaw);
const turn=Math.min(TURN_MAX,CENTRI / Math.max(f.sp,0.1));
f.yaw=wrap(f.yaw + clamp(err,-turn*h,turn*h));
const align=Math.max(0,Math.cos(err));
const target=want*(Math.abs(err)>1.2 ? 0:align*align);
f.sp=approach(f.sp,target,(target>f.sp ? ACCEL:DECEL)*h);
}
f.vx=Math.sin(f.yaw)*f.sp;f.vz=Math.cos(f.yaw)*f.sp;
}
function followCap(f,mates=false){
const hxh=Math.sin(f.yaw),hzh=Math.cos(f.yaw);
let cap=Infinity;
for(const o of figs){
if(o===f||o.hidden||o.sp<0.2||(!mates&&(f.leader===o||o.leader===f)))continue;
const dx=o.x - f.x,dz=o.z - f.z,fw=dx*hxh + dz*hzh,lat=Math.abs(dx*hzh - dz*hxh);
if(fw>0&&fw<2.2&&lat<0.5)cap=Math.min(cap,o.sp*Math.max(0,hxh*(o.vx /(o.sp||1))+ hzh*(o.vz /(o.sp||1)))+ Math.max(0,fw - 0.85)*1.0);
}
return cap;
}
const hasMate=(f)=>figs.some((m)=>m.leader===f);
function enterDwell(f,face,secs,action){
f.state="dwell";f.dwellT=secs;f.action=action;f.dwellFace=face;f.hx=f.x;f.hz=f.z;f.ox=f.oz=0;
}
function stepWalker(f,h){
const leader=f.leader&&!f.leader.hidden ? f.leader:null;
if(f.leader){
if(!f.path.length)return;
}else if(f.goal<0)newGoal(f,P);
if(leader&&f.state==="dwell"&&leader.state==="walk")f.state="walk";
if(f.state==="dwell"){
if(leader)f.dwellFace=Math.atan2(leader.x - f.x,leader.z - f.z);
else{f.dwellT -=h;if(f.dwellT<=0){f.dwellT=0;newGoal(f,P);}}
}
if(f.state==="dwell"){
f.yaw=wrap(f.yaw + clamp(wrap(f.dwellFace - f.yaw),-2.5*h,2.5*h));
if(f.sp>0.005){
const ns=approach(f.sp,0,DECEL*h),k=ns / f.sp;
f.vx*=k;f.vz*=k;f.sp=ns;f.hx +=f.vx*h;f.hz +=f.vz*h;
}else{f.sp=0;f.vx=f.vz=0;}
return;
}
if(f.state==="gone"||!f.path.length)return;
const n=gnodes[f.path[f.pi]],final=f.pi===f.path.length - 1;
const prevN=gnodes[f.path[f.pi - 1]?? f.path[f.pi]];
let tx=n.x,tz=n.z;
const laneK=(k)=>k==="lane"||k==="cross"||k==="open";
if(!final&&laneK(n.k)&&laneK(prevN.k)){
const ex=n.x - prevN.x,ez=n.z - prevN.z,el=Math.hypot(ex,ez)||1;
const off=f.leader ? -0.7:(hasMate(f)? 0.3:0.25 + f.jitter);
tx +=(-ez / el)*off;tz +=(ex / el)*off;
}
if(final&&f.leader){
const ex=n.x - prevN.x,ez=n.z - prevN.z,el=Math.hypot(ex,ez)||1;
tx +=(-ez / el)*-0.9;tz +=(ex / el)*-0.9;
for(const o of obstacles){if(Math.hypot(tx - o.b.x,tz - o.b.z)>o.b.r + 1)continue;const q=nearestOn(o.c,tx,tz);if(q.d<0.6){tx +=q.nx*(0.6 - q.d);tz +=q.nz*(0.6 - q.d);}}
}
const dist=Math.hypot(tx - f.x,tz - f.z);
const next=f.path[f.pi + 1]!==undefined ? gnodes[f.path[f.pi + 1]]:null;
let turnAng=0;
if(next)turnAng=Math.abs(wrap(Math.atan2(next.x - n.x,next.z - n.z)- Math.atan2(n.x - f.x,n.z - f.z)));
const reach=final ? 0.14:clamp(0.5 + 0.9*(turnAng /(Math.PI / 2)),0.5,1.4);
if(!final&&dist<reach){
f.node=n.i;f.trail.push(n.id);if(f.trail.length>200)f.trail.shift();
f.pi++;f.jitter=(rng()- 0.5)*0.3;
return;
}
f.arriveT=final&&dist<0.8&&f.sp<0.12 ?(f.arriveT||0)+ h:0;
if(final&&(!leader||leader.state==="dwell"||leader.goal!==f.goal)&&((dist<reach&&f.sp<0.5)||f.arriveT>0.8)){
f.node=n.i;f.trail.push(n.id);if(f.trail.length>200)f.trail.shift();
if(n.k==="exit"){f.state="gone";f.hidden=true;f.goneT=12 + rng()*40;f.claimedExit=n.i;gnodes[f.goal].claimed=null;f.goal=-1;f.vx=f.vz=f.sp=0;return;}
enterDwell(f,faceOf(n),n.s ? n.s[0]+ rng()*(n.s[1]- n.s[0]):4 + rng()*8,n.act ? n.act[Math.floor(rng()*n.act.length)]:"idle");
f.hx +=f.vx*h;f.hz +=f.vz*h;
return;
}
let v=f.speed*(1 + 0.05*Math.sin(clock*0.31 + f.wobble));
v*=1 - 0.35*clamp(turnAng /(Math.PI / 2),0,1)*clamp(2.0 - dist,0,1);
if(final)v=Math.min(v,Math.sqrt(2*1.1*Math.max(0,dist - 0.03)));
if(leader&&leader.state==="walk"){
const lh=leader.sp>0.1 ?[leader.vx / leader.sp,leader.vz / leader.sp]:[Math.sin(leader.yaw),Math.cos(leader.yaw)];
const ahead=(f.x - leader.x)*lh[0]+(f.z - leader.z)*lh[1];
const gap=Math.hypot(f.x - leader.x,f.z - leader.z);
v=gap>4 ? f.speed*1.35:clamp(leader.sp - 1.2*ahead,0.15,f.speed*1.35);
}
v=Math.min(v,followCap(f));
const dx=((tx - f.x)/ Math.max(dist,1e-6))*v,dz=((tz - f.z)/ Math.max(dist,1e-6))*v;
const dl=Math.hypot(dx,dz)||1,[px,pz]=avoid(f,Math.sin(f.yaw),Math.cos(f.yaw),dx / dl,dz / dl,final&&dist<1.4 ? 0.2:1);
drive(f,dx + px,dz + pz,h);
}
function respawn(f){
const e=exits.filter((n)=>n.i!==f.claimedExit);
const n=e.length ? e[Math.floor(rng()*e.length)]:gnodes[nearestNode(f.x,f.z)];
f.x=n.x;f.z=n.z;f.node=n.i;f.hidden=false;f.sp=0;f.vx=f.vz=0;
const nx=gnodes[n.adj[0]? n.adj[0].to:n.i];
f.yaw=Math.atan2(nx.x - n.x,nx.z - n.z);
f.goal=-1;f.state="walk";
}
function shuffle(f,h){
const hx=f.state==="post" ? f.post.x:f.hx,hz=f.state==="post" ? f.post.z:f.hz;
const dx=hx - P.x,dz=hz - P.z,d=Math.hypot(dx,dz);
f.away=approach(f.away,d<1.0 ? 0.7:0,1.4*h);
const nx=d>1e-6 ? dx / d:0,nz=d>1e-6 ? dz / d:0;
if(f.away>0&&d<1.0){f.ox=approach(f.ox,nx*f.away,1.6*h);f.oz=approach(f.oz,nz*f.away,1.6*h);}
else{f.ox=approach(f.ox,0,0.7*h);f.oz=approach(f.oz,0,0.7*h);}
f.x=hx + f.ox;f.z=hz + f.oz;
}
function stepRoute(f,h){
const r=f.route;
if(f.held){f.sp=approach(f.sp,0,6*h);f.vx=f.vz=0;return;}
const[ex,ez]=r.toB ? r.b:r.a,[sx,sz]=r.toB ? r.a:r.b,dEnd=Math.hypot(ex - f.x,ez - f.z);
const ux=(ex - sx),uz=(ez - sz),ul2=ux*ux + uz*uz||1,ul=Math.sqrt(ul2);
const u=clamp(((f.x - sx)*ux +(f.z - sz)*uz)/ ul2 + 1.5 / ul,0,1);
const tx=sx + ux*u,tz=sz + uz*u,dx=tx - f.x,dz=tz - f.z,d=Math.hypot(dx,dz);
f.arriveT=dEnd<1&&f.sp<0.12 ?(f.arriveT||0)+ h:0;
if(r.wait>0){r.wait -=h;f.sp=approach(f.sp,0,DECEL*h);f.vx=Math.sin(f.yaw)*f.sp;f.vz=Math.cos(f.yaw)*f.sp;}
else if(dEnd<0.15||f.arriveT>0.8){r.toB=!r.toB;r.wait=1.5;f.arriveT=0;f.sp=0;f.vx=f.vz=0;}
else{
let v=Math.min(f.speed,Math.sqrt(2*1.1*Math.max(0,dEnd - 0.03))+ 0.1);
v=Math.min(v,followCap(f));
const dl=d||1,[px,pz]=avoid(f,Math.sin(f.yaw),Math.cos(f.yaw),dx / dl,dz / dl);
drive(f,(dx / dl)*v + px,(dz / dl)*v + pz,h);
}
f.x +=f.vx*h;f.z +=f.vz*h;
}
function pose(f,h,moved){
f.act +=(moved / h - f.act)*Math.min(1,8*h);
const walking=f.sp>0.05&&f.act>0.1&&f.state!=="post",sweeping=!walking&&f.state!=="walk"&&f.action==="sweep"&&!f.held;
const ampT=walking ? clamp(f.sp / 1.25,0.35,1)*swing:0;
f.amp=approach(f.amp,ampT,(walking&&f.amp<0.3 ? 2.0:walking ? 0.25:2.5)*h);
f.legAmp=f.amp;
if(sweeping)f.armSync=1;else if(f.armAmp<0.02)f.armSync=0;
f.broom=f.armSync>0;
f.armAmp=approach(f.armAmp,walking ? f.amp:sweeping ? 1.25*swing:0,6*h);
if(walking&&f.amp>0.02){
f.tau +=moved / strideFor(f.amp);
f.phase=shaderPhase(footWave(f.tau),f.amp);
}else if(sweeping){f.sweepPhase +=TAU*0.8*h;f.phase=f.sweepPhase;}
f.bend=approach(f.bend,walking||f.state==="walk" ? 0:f.action==="lean" ? -0.14:sweeping ? 0.12:0,1.5*h);
f.sway +=TAU*0.25*h;
f.lean=walking||f.state==="walk"||f.action==="lean" ? 0:0.026*swing*Math.sin(f.sway);
}
function look(f,dt){
const dx=P.x - f.x,dz=P.z - f.z,d=Math.hypot(dx,dz);
const rel=wrap(Math.atan2(dx,dz)- f.yaw);
const inCone=d<REACT_R&&Math.abs(rel)<(100*Math.PI)/ 180;
if(inCone){f.headTo=clamp(rel,-HEAD_MAX,HEAD_MAX);f.lookHold=1.5;}
else if((f.lookHold -=dt)<=0){
if((f.lookT -=dt)<=0){f.lookT=6 + rng()*4;f.headTo=(rng()- 0.5)*1.2;f.lookHold=1.2;}else f.headTo=0;
}
f.near=inCone;
f.headYaw=lerpAngle(f.headYaw,f.headTo,dt / 0.4);
}
function resolve(f){
const pinned=f.state==="post";
for(let pass=0;pass<8;pass++){
const startX=f.x,startZ=f.z;
if(!f.open){f.x=clamp(f.x,bounds.x[0]+ 0.5,bounds.x[1]- 0.5);f.z=clamp(f.z,bounds.z[0]+ 0.5,bounds.z[1]- 0.5);}
if(!pinned){
for(const o of figs){
if(o===f||o.hidden)continue;
const oPinned=o.state==="post"||o.state==="dwell";
if(o.leader===f)continue;
if(!oPinned&&f.leader!==o&&o.idx>f.idx)continue;
const dx=f.x - o.x,dz=f.z - o.z,d=Math.hypot(dx,dz);
if(d>=MIN_GAP)continue;
const nx=d>1e-6 ? dx / d:1,nz=d>1e-6 ? dz / d:0;
f.x +=nx*(MIN_GAP - d);f.z +=nz*(MIN_GAP - d);
}
}
const pdx=f.x - P.x,pdz=f.z - P.z,pd=Math.hypot(pdx,pdz);
if(pd<PLAYER_GAP){const nx=pd>1e-6 ? pdx / pd:1,nz=pd>1e-6 ? pdz / pd:0;f.x=P.x + nx*PLAYER_GAP;f.z=P.z + nz*PLAYER_GAP;}
for(const o of obstacles){
if(o.owner===f.id||Math.hypot(f.x - o.b.x,f.z - o.b.z)>o.b.r + 1)continue;
const{d,nx,nz}=nearestOn(o.c,f.x,f.z);
if(d<BODY_R){f.x +=nx*(BODY_R - d);f.z +=nz*(BODY_R - d);}
}
if(Math.hypot(f.x - startX,f.z - startZ)<1e-9)break;
}
if(Math.hypot(f.x - P.x,f.z - P.z)<PLAYER_GAP - 1e-5){
let best=null,cost=Infinity;
const base=Math.atan2(f.z - P.z,f.x - P.x);
for(let i=0;i<64;i++){
const a=base + i*TAU / 64;
const x=P.x + Math.cos(a)*PLAYER_GAP,z=P.z + Math.sin(a)*PLAYER_GAP;
if(x<bounds.x[0]+ 0.5||x>bounds.x[1]- 0.5||z<bounds.z[0]+ 0.5||z>bounds.z[1]- 0.5)continue;
if(obstacles.some((o)=>o.owner!==f.id&&Math.hypot(x - o.b.x,z - o.b.z)<o.b.r + 1&&nearestOn(o.c,x,z).d<BODY_R - 1e-6))continue;
if(figs.some((o)=>o!==f&&!o.hidden&&Math.hypot(x - o.x,z - o.z)<MIN_GAP))continue;
const d=Math.hypot(x - f.x,z - f.z);
if(d<cost){best={x,z};cost=d;}
}
if(best){f.x=best.x;f.z=best.z;}
}
}
for(const f of figs){
if(f.post){f.y=heightAt(f.x,f.z);continue;}
const g=gnodes[f.node>=0 ? f.node:0],nb=g&&g.adj[0]? gnodes[g.adj[0].to]:null;
f.yaw=nb ? Math.atan2(nb.x - g.x,nb.z - g.z):0;
f.y=heightAt(f.x,f.z);
}
for(const f of figs)if(f.leader)f.yaw=f.leader.yaw;
for(const f of figs)f.isLeader=figs.some((o)=>o.leader===f);
const sim={
figures:figs,graph:{nodes:gnodes},
addFigure(f){
const fig=makeFig(f,figs.length);
figs.push(fig);byId.set(fig.id,fig);
fig.y=heightAt(fig.x,fig.z);
return fig;
},
get time(){return clock;},
step(dt,player={x:1e9,z:1e9,vx:0,vz:0}){
let first=true;
for(let left=dt;left>1e-9;){
const h=Math.min(left,SUBSTEP);
left -=h;
clock +=h;
P={x:player.x,z:player.z,vx:(player.vx||0)*0.8,vz:(player.vz||0)*0.8};
if(first){first=false;for(const f of figs)if(f.open)f.far=Math.hypot(f.x - P.x,f.z - P.z)>CULL_R;}
for(const f of figs){
f.px=f.x;f.pz=f.z;
if(f.far)continue;
if(f.state==="post"){if(!f.held)shuffle(f,h);}
else if(f.state==="route")stepRoute(f,h);
else if(f.state==="gone"){f.goneT -=h;if(f.goneT<=0)respawn(f);}
else{
stepWalker(f,h);
if(f.state==="walk"){f.x +=f.vx*h;f.z +=f.vz*h;}else if(f.state==="dwell")shuffle(f,h);
}
}
for(const f of figs){
if(f.hidden||f.far)continue;
resolve(f);
const moved=Math.hypot(f.x - f.px,f.z - f.pz);
if(f.state==="walk"&&f.sp>0){
const along=((f.x - f.px)*Math.sin(f.yaw)+(f.z - f.pz)*Math.cos(f.yaw))/ h;
if(along<f.sp){f.sp=Math.max(0,along);f.vx=Math.sin(f.yaw)*f.sp;f.vz=Math.cos(f.yaw)*f.sp;}
}
f.blockedT=f.state==="walk"&&moved / h<0.1 ? f.blockedT + h:0;
if(f.blockedT>5){
f.blockedT=0;
if(f.leader){
f.leader=null;
f.goal=-1;
f.goals=[];
}
f.node=nearestNode(f.x,f.z);
newGoal(f,P);
}
f.dist +=moved;
pose(f,h,moved);
look(f,h);
f.y=approach(f.y,heightAt(f.x,f.z),1.5*h + 1e-9);
}
}
},
signal(name,detail){log.push({t:clock,name,detail});if(beats[name])beats[name](sim,detail);},
state:()=>figs.map((f)=>({id:f.id,kind:f.kind,name:f.name,look:f.look,x:f.x,y:f.y,z:f.z,yaw:f.yaw,action:f.state==="walk" ? "walk":f.action,visible:!f.hidden,headYaw:f.headYaw})),
beatLog:()=>log.slice(),
};
return sim;
}
