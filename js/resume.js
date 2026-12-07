const SAVE_EVERY=0.5;
const valid=(p)=>!!p&&typeof p==="object"&&Number.isFinite(p.x)&&Number.isFinite(p.z);
export function initResume(app,search){
const st=app.store&&app.store.session;
if(!st)return{saved:null};
let acc=0,last="";
const save=()=>{
if(app.mode.current!=="WALK"||!app.controls)return;
const p=app.controls.pose();
const rec={x:+p.x.toFixed(2),z:+p.z.toFixed(2),yaw:+(p.yaw||0).toFixed(3)};
const s=JSON.stringify(rec);
if(s!==last){last=s;st.set("pos",rec);}
};
const tick=app.tick;
app.tick=(dt)=>{
tick(dt);
acc +=dt;
if(acc>=SAVE_EVERY){acc=0;save();}
};
window.addEventListener("pagehide",save);
const saved=st.get("pos",null);
if(valid(saved)&&/[?&]resume=1(?:&|$)/.test(search)){
app.bus.once("mode:enter",function onWalk(e){
if(e.mode!=="WALK")return app.bus.once("mode:enter",onWalk);
app.controls.setPose({x:saved.x,z:saved.z,yaw:Number.isFinite(saved.yaw)? saved.yaw:undefined,pitch:0});
});
app.mode.request("FLY_IN");
}
return{saved:valid(saved)? saved:null};
}
