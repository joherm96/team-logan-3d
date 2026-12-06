export const TIER_ORDER=Object.freeze(["low","medium","high"]);
const ok=(t)=>TIER_ORDER.includes(t);
export function pickTier(search,caps={},store=null){
const q=new URLSearchParams(search);
for(const t of[q.get("tier"),q.get("quality"),store])if(ok(t))return{tier:t,pinned:true};
return{tier:ok(caps.startTier)? caps.startTier:"high",pinned:false};
}
export const pixelRatio=(tier,dpr=1)=>(tier==="low" ? 0.75:tier==="medium" ? 1:Math.min(dpr||1,1.5));
export const CHUNK_TIERS=Object.freeze({
high:Object.freeze({chunkRadius:6,lod:Object.freeze([64,32,16])}),
medium:Object.freeze({chunkRadius:5,lod:Object.freeze([32,16,8])}),
low:Object.freeze({chunkRadius:4,lod:Object.freeze([16,8,4])}),
});
export const chunkSettings=(tier)=>CHUNK_TIERS[ok(tier)? tier:"high"];
export const lower=(tier)=>TIER_ORDER[Math.max(0,TIER_ORDER.indexOf(tier)- 1)];
export function applyTier(app,tier,dpr=1){
const r=app.three&&app.three.renderer;
if(r)r.setPixelRatio(pixelRatio(tier,dpr));
if(app.world&&app.world.setTier)app.world.setTier(tier);
if(app.bus)app.bus.emit("perf:tier",{tier});
}
export const PROBE=Object.freeze({skip:30,startN:90,startMs:22,windowMs:3000,runMs:28,maxDrops:2,slowMs:50,slowFor:5000});
const median=(a)=>{const s=a.slice().sort((x,y)=>x - y),m=s.length>>1;return s.length%2 ? s[m]:(s[m - 1]+ s[m])/ 2;};
export function createProbe({tier="high",pinned=false,onDrop=()=>{},onSlow=()=>{}}={}){
const P=PROBE,win=[];
let seen=0,sum=0,slowMs=0,started=false;
const p={
tier,pinned,drops:0,avgMs:0,medianMs:0,slow:false,
feed(ms){
if(!(ms>0))return p;
p.avgMs=p.avgMs ? p.avgMs +(ms - p.avgMs)*0.05:ms;
if(++seen<=P.skip)return p;
win.push(ms);sum +=ms;
if(started ? sum<P.windowMs:win.length<P.startN)return p;
p.medianMs=median(win);
const limit=started ? P.runMs:P.startMs,span=sum;
started=true;win.length=0;sum=0;
if(p.tier==="low"){
slowMs=p.medianMs>P.slowMs ? slowMs + span:0;
if(slowMs>=P.slowFor&&!p.slow){p.slow=true;onSlow();}
}else if(!pinned&&p.drops<P.maxDrops&&p.medianMs>limit){
const prev=p.tier;
p.tier=lower(prev);p.drops++;
onDrop(p.tier,prev);
}
return p;
},
state:()=>({tier:p.tier,pinned,drops:p.drops,avgMs:+p.avgMs.toFixed(2),medianMs:+p.medianMs.toFixed(2),slow:p.slow}),
};
return p;
}
export function exposePerf(win,perf){
win.__perf=perf;
const base=win.__logan;
if(!base)return;
const d=Object.getOwnPropertyDescriptors(base);
d.perf={value:perf.state,enumerable:true};
d.state={value:()=>({...base.state(),tier:perf.tier,avgMs:perf.avgMs}),enumerable:true};
Object.defineProperty(win,"__logan",{value:Object.freeze(Object.defineProperties({},d)),configurable:true});
}
