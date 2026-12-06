export const GRAVITY=24;
export const JUMP_HEIGHT=1.1;
export const JUMP_SPEED=Math.sqrt(2*GRAVITY*JUMP_HEIGHT);
export const TERMINAL=30;
export const CUT=0.5;
export const COYOTE=0.1;
export const BUFFER=0.12;
export const MAX_SUBSTEP=1 / 60;
export const SNAP=0.35;
export const AIR_TAU=0.5;
export const AIR_DECAY_TAU=0.8;
export const DIP_MAX=0.12;
export const DIP_PER_SPEED=0.012;
export const DIP_TAU=0.12;
export const STEP_SMOOTH_TAU=0.08;
export const dipFor=(speed)=>Math.min(DIP_MAX,DIP_PER_SPEED*Math.max(0,speed));
export function createJump(){
const s={y:0,vy:0,grounded:true,coyote:COYOTE,buffer:0,cut:false,jumped:false};
const out={fired:false,landed:null};
return{
get y(){return s.y;},
get vy(){return s.vy;},
get grounded(){return s.grounded;},
get airborne(){return!s.grounded;},
get buffer(){return s.buffer;},
get coyote(){return s.coyote;},
press(){s.buffer=BUFFER;},
clearBuffer(){s.buffer=0;},
reset(y=0){s.y=y;s.vy=0;s.grounded=true;s.coyote=COYOTE;s.buffer=0;s.cut=false;s.jumped=false;},
step(h,ctx){
out.fired=false;out.landed=null;
const groundY=ctx.groundY;
if(!Number.isFinite(s.y)||s.y<groundY - 50){s.y=groundY;s.vy=0;s.grounded=true;}
if(s.buffer>0&&(s.grounded||(s.coyote>0&&!s.cut&&s.vy<=0&&!s.jumped))){
s.vy=JUMP_SPEED;s.grounded=false;s.buffer=0;s.coyote=0;s.cut=false;s.jumped=true;
out.fired=true;
}else if(s.buffer>0)s.buffer=Math.max(0,s.buffer - h);
if(s.grounded){
s.coyote=COYOTE;
s.jumped=false;
if(groundY>=s.y - SNAP)s.y=groundY;
else{s.grounded=false;s.vy=0;}
if(s.grounded)return out;
}else if(!out.fired)s.coyote -=h;
if(s.vy>0&&!ctx.held&&!s.cut){s.vy*=CUT;s.cut=true;}
const yPrev=s.y;
const vNew=Math.max(-TERMINAL,s.vy - GRAVITY*h);
const yNew=yPrev +((s.vy + vNew)/ 2)*h;
if((s.vy + vNew)/ 2<=0){
const hit=ctx.landing ? ctx.landing(yPrev,yNew):(yNew<=groundY ? groundY:null);
if(hit!==null&&hit!==undefined){
out.landed=Math.max(0,-vNew);
s.y=hit;s.vy=0;s.grounded=true;s.coyote=COYOTE;s.cut=false;
return out;
}
}
s.y=yNew;s.vy=vNew;
return out;
},
};
}
