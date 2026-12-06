export async function loadData(name,fallback=null,env={}){
const f=env.fetch||(typeof fetch==="function" ? fetch:null);
try{
const r=f&&(await f(`data/${String(name).replace(/\.json$/,"")}.json`,{cache:"no-cache"}));
return r&&r.ok ? await r.json():fallback;
}catch{
return fallback;
}
}
