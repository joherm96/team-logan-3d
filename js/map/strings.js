export const INDIVIDUAL=Object.freeze([1,3,4,5,7]);
export const STR=Object.freeze({
heading:"Places",
back:"Back to the town",
walk:"Walk there",
read:"Read it",
member:"Open member page",
notPosted:"Not posted yet",
visited:"Visited",
here:"You are here",
close:"Close",
hide:"Hide list",
show:"Show list",
hint:"Click a place, or press M or Esc to go back",
});
const title=(s)=>String(s||"").toLowerCase().replace(/(^|[\s'-])([a-z])/g,(m,a,b)=>a + b.toUpperCase());
export function placeName(p){
if(p.build)return `Build ${p.build} · ${p.sub||""}`.replace(/ · $/,"");
if(p.kind==="host")return String(p.label||p.id);
return title(p.label||p.id);
}
export function placeDetail(p){
if(p.build)return INDIVIDUAL.includes(p.build)? "Individual":"Team";
return p.sub ? String(p.sub):"";
}
export function markerChar(p){
if(p.build)return String(p.build);
const words=String(p.label||p.id).replace(/^the\s+/i,"").trim();
return(words[0]||"?").toUpperCase();
}
export const canRead=(p)=>p.status!=="coming"&&!!p.href;
export function orderPlaces(places){
const rank=(p)=>(p.build ? 0:p.kind==="building" ? 1:p.kind==="host" ? 2:3);
return places
.map((p,i)=>({p,i}))
.sort((a,b)=>rank(a.p)- rank(b.p)||(a.p.build||0)-(b.p.build||0)||a.i - b.i)
.map((x)=>x.p);
}
