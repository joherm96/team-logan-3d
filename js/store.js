export const LOCAL_KEYS=Object.freeze({
visited:{key:"logan3d.visited"},
found:{key:"logan3d.found"},
loop:{key:"logan3d.loop"},
music:{key:"logan3d.music"},
controls:{key:"logan3d.controls"},
quality:{key:"logan3d.quality",raw:true},
mode:{key:"logan3d.mode",raw:true},
});
export const SESSION_KEYS=Object.freeze({
"music.pos":{key:"logan3d.music.pos"},
"music.playing":{key:"logan3d.music.playing"},
"music.ts":{key:"logan3d.music.ts"},
session:{key:"logan3d.session"},
});
function memoryStorage(){
const m=new Map();
return{getItem:(k)=>(m.has(k)? m.get(k):null),setItem:(k,v)=>void m.set(k,String(v)),removeItem:(k)=>void m.delete(k)};
}
function safeStorage(getter){
try{
const s=getter();
if(!s)return memoryStorage();
const probe="logan3d.__probe";
s.setItem(probe,"1");
s.removeItem(probe);
return s;
}catch{
return memoryStorage();
}
}
function area(storage,keys){
const spec=(name)=>{
const s=keys[name];
if(!s)throw new TypeError(`store: unknown key "${name}"`);
return s;
};
return{
get(name,fallback=null){
const s=spec(name);
let text;
try{text=storage.getItem(s.key);}catch{return fallback;}
if(text===null||text===undefined)return fallback;
if(s.raw)return text;
try{return JSON.parse(text);}catch{return fallback;}
},
set(name,value){
const s=spec(name);
try{storage.setItem(s.key,s.raw ? String(value):JSON.stringify(value));return true;}catch{return false;}
},
remove(name){
const s=spec(name);
try{storage.removeItem(s.key);}catch{}
},
};
}
export function createStore({local,session}={}){
const ls=local||safeStorage(()=>globalThis.localStorage);
const ss=session||safeStorage(()=>globalThis.sessionStorage);
const store={...area(ls,LOCAL_KEYS),session:area(ss,SESSION_KEYS)};
store.visited=()=>{
const v=store.get("visited",[]);
return Array.isArray(v)?[...new Set(v.filter((x)=>typeof x==="string"))]:[];
};
store.addVisited=(id)=>{
const list=store.visited();
if(!list.includes(id)){list.push(id);store.set("visited",list);}
return list;
};
store.found=()=>{
const v=store.get("found",[]);
return Array.isArray(v)?[...new Set(v.filter((x)=>typeof x==="string"))]:[];
};
store.addFound=(id)=>{
const list=store.found();
if(list.includes(id))return false;
list.push(id);
return store.set("found",list);
};
return store;
}
