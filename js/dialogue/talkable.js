import{radialProvider,TALK_RADIUS,TALK_KEEP}from "../interact/pick.js";
export{TALK_RADIUS,TALK_KEEP};
export const STOP_SHORT=1.6;
export const keyTalk=(name)=>`E · Talk to ${name}`;
export function talkModel(t){
const action=keyTalk(t.name);
return{id:t.id,kind:"talk",coming:false,key:"E",action,label:t.name,sub:null,text:action};
}
export function talkProvider(items,activate){
const p=radialProvider({kind:"talk",items,model:talkModel});
p.activate=activate;
return p;
}
export function pickTalkable(figures,pose,current=null){
return radialProvider({kind:"talk",items:()=>figures,model:talkModel}).pick(pose,current);
}
export function approachFor(pose,fig,stop=STOP_SHORT){
const dx=fig.x - pose.x,dz=fig.z - pose.z,d=Math.hypot(dx,dz);
if(d<=TALK_RADIUS)return null;
const k=(d - stop)/ d;
return{x:pose.x + dx*k,z:pose.z + dz*k,yaw:Math.atan2(-dx,-dz)};
}
export const yawToward=(px,pz,fx,fz)=>Math.atan2(-(fx - px),-(fz - pz));
