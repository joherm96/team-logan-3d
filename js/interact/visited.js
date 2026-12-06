function emit(win,name,detail){
try{
if(win&&typeof win.dispatchEvent==="function"&&typeof CustomEvent==="function")win.dispatchEvent(new CustomEvent(name,{detail}));
}catch{}
}
export function createVisited(store,win=globalThis.window){
const readLoop=()=>{
const n=store.get("loop",null);
return Number.isInteger(n)&&n>=1 ? n:null;
};
return{
get:()=>store.visited(),
has:(id)=>store.visited().includes(id),
mark(id){
if(typeof id!=="string"||!id)return false;
const had=store.visited().includes(id);
if(had)return false;
store.addVisited(id);
emit(win,"logan:visited",{id});
return true;
},
reset(){store.remove("visited");},
loop:()=>readLoop()?? 1,
startSessionLoop(){
const prev=readLoop();
if(store.session.get("session",null))return prev ?? 1;
store.session.set("session","1");
const n=prev===null ? 1:prev + 1;
store.set("loop",n);
emit(win,"logan:loop",{n});
return n;
},
};
}
