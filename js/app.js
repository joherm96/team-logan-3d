import{initWorld}from "./world/town.js";
import{initControls}from "./controls/index.js";
import{initInteract}from "./interact/places.js";
import{initMap}from "./map/diorama.js";
import{initSound}from "./ui/sound.js";
import{initEntry}from "./ui/entry.js";
import{initHud}from "./ui/hud.js";
export const INIT_ORDER=Object.freeze([
["world","initWorld"],
["controls","initControls"],
["interact","initInteract"],
["map","initMap"],
["sound","initSound"],
["entry","initEntry"],
["hud","initHud"],
]);
export const defaultInits={initWorld,initControls,initInteract,initMap,initSound,initEntry,initHud};
export async function initApp(app,inits=defaultInits){
for(const[key,fn]of INIT_ORDER){
app[key]=await inits[fn](app);
}
return app;
}
