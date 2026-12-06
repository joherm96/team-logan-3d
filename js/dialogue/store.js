import{clearLegacyMemory,memoryStorage}from "../store.js";
export const TALK_KEY="logan3d.talk";
export const SESSION_KEY="logan3d.talk.session";
function readJson(st,key,fallback){
try{
const raw=st&&st.getItem(key);
if(!raw)return fallback;
const v=JSON.parse(raw);
return v&&typeof v==="object"&&!Array.isArray(v)? v:fallback;
}catch(_e){
try{st&&st.removeItem(key);}catch(_e2){}
return fallback;
}
}
export function createStore(realLocal,realSession,now=()=>Date.now()){
clearLegacyMemory(realLocal,realSession);
const local=memoryStorage(),session=memoryStorage();
const write=(st,key,v)=>{try{st&&st.setItem(key,JSON.stringify(v));}catch(_e){}};
const all=()=>readJson(local,TALK_KEY,{});
const sess=()=>{const s=readJson(session,SESSION_KEY,{greeted:[]});if(!Array.isArray(s.greeted))s.greeted=[];return s;};
return{
get(id){
const r=all()[id]||{};
return{n:Number(r.n)||0,flags:Array.isArray(r.flags)? r.flags.slice():[],last:r.last||null,t:r.t||0};
},
save(id,rec){
const a=all();
a[id]={n:rec.n,flags:[...new Set(rec.flags)],last:rec.last,t:Math.floor(now()/ 1000)};
write(local,TALK_KEY,a);
},
talked(id){return(all()[id]&&Number(all()[id].n)>0)||false;},
talkedCount(){return Object.values(all()).filter((r)=>Number(r&&r.n)>0).length;},
greeted(id){return sess().greeted.includes(id);},
markGreeted(id){const s=sess();if(!s.greeted.includes(id))s.greeted.push(id);write(session,SESSION_KEY,s);},
reset(){try{local&&local.removeItem(TALK_KEY);session&&session.removeItem(SESSION_KEY);}catch(_e){}},
};
}
