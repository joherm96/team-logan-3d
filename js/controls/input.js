const FORM_TAGS=new Set(["INPUT","TEXTAREA","SELECT","OPTION"]);
export const GAME_KEYS=new Set([
"KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","ShiftLeft","ShiftRight","Space",
]);
const ACTIVATING_TAGS=new Set(["BUTTON","A","SUMMARY"]);
export function activates(t){
return ACTIVATING_TAGS.has(t.tagName)||(typeof t.getAttribute==="function"&&t.getAttribute("role")==="button");
}
function ignoreTarget(t,code){
if(!t)return false;
if((code==="Space"||code==="Enter")&&activates(t))return true;
if(typeof t.closest==="function"&&t.closest("[data-no-game-keys]"))return true;
if(FORM_TAGS.has(t.tagName))return true;
return!!t.isContentEditable;
}
export function createInput(win=globalThis.window,doc=globalThis.document){
const down=new Set();
const handlers=new Map();
const escStack=[];
let enabled=true;
const input={
get enabled(){return enabled;},
set enabled(v){enabled=!!v;if(!enabled)down.clear();},
isDown:(code)=>down.has(code),
clear(){down.clear();},
on(code,fn){
if(!handlers.has(code))handlers.set(code,new Set());
handlers.get(code).add(fn);
return()=>handlers.get(code).delete(fn);
},
pushEsc(fn){escStack.push(fn);return()=>input.popEsc(fn);},
popEsc(fn){const i=escStack.lastIndexOf(fn);if(i>=0)escStack.splice(i,1);},
escDepth:()=>escStack.length,
handleKeyDown(e){
if(e.code==="Escape"){
for(let i=escStack.length - 1;i>=0;i--){
if(escStack[i](e)!==false){if(e.preventDefault)e.preventDefault();return true;}
}
return false;
}
if(ignoreTarget(e.target,e.code))return false;
if(e.metaKey||e.ctrlKey||e.altKey)return false;
let used=false;
if(enabled&&GAME_KEYS.has(e.code)){down.add(e.code);used=true;}
const set=handlers.get(e.code);
if(set&&set.size&&!e.repeat){for(const fn of[...set])fn(e);used=true;}
else if(set&&set.size)used=true;
if(used&&e.preventDefault)e.preventDefault();
return used;
},
handleKeyUp(e){down.delete(e.code);},
destroy(){
if(!win)return;
win.removeEventListener("keydown",onDown,true);
win.removeEventListener("keyup",onUp,true);
win.removeEventListener("blur",onBlur);
if(doc)doc.removeEventListener("visibilitychange",onBlur);
},
};
const onDown=(e)=>input.handleKeyDown(e);
const onUp=(e)=>input.handleKeyUp(e);
const onBlur=()=>down.clear();
if(win&&typeof win.addEventListener==="function"){
win.addEventListener("keydown",onDown,true);
win.addEventListener("keyup",onUp,true);
win.addEventListener("blur",onBlur);
if(doc&&typeof doc.addEventListener==="function")doc.addEventListener("visibilitychange",onBlur);
}
return input;
}
