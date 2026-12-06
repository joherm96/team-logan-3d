export const FADE_MS=300;
export function hopPose(platform,doorZ){
const[x0,x1]=platform.x,[z0,z1]=platform.z;
const x=Math.min(x1 - 0.5,x0 + 1.6),z=Math.max(z0 + 1,Math.min(z1 - 1,doorZ));
return{x,z,yaw:0,pitch:0};
}
export const onPlatformRect=(p,platform)=>!!p&&p.x>=platform.x[0]&&p.x<=platform.x[1]&&p.z>=platform.z[0]&&p.z<=platform.z[1];
export function createStationCall(opts){
const{ctl,platform,setPose,pose}=opts;
const dest=hopPose(platform,opts.doorZ);
return{
dest,
enter(via="key"){
const here=pose();
const k=ctl.promptKind();
let called=false;
if(k==="call"){if(opts.onCall)opts.onCall();called=ctl.call(dest);}
const moved=!onPlatformRect(here,platform);
if(moved){
const mid=()=>setPose({...dest});
if(typeof opts.fade==="function")opts.fade(mid);else mid();
}
return{called,moved,to:dest,via};
},
};
}
export function createHopFade(win,reduced){
const doc=win&&win.document;
if(!doc||!doc.body)return null;
let el=null;
return(mid)=>{
if(reduced()){mid();return;}
if(!el){
el=doc.createElement("div");
el.id="station-fade";
el.setAttribute("aria-hidden","true");
el.style.cssText=`position:fixed;inset:0;background:#05070f;opacity:0;pointer-events:none;z-index:54;transition:opacity ${FADE_MS / 2}ms ease-in-out`;
doc.body.appendChild(el);
}
el.style.opacity="1";
win.setTimeout(()=>{mid();el.style.opacity="0";},FADE_MS / 2);
};
}
