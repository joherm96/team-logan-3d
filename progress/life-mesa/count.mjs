import { buildMesa } from "../../js/world/landmarks/mesa.js";
import { tris, pieceTris } from "../../js/world/landmarks/parts.js";
import { landmarkApproach } from "../../js/map/region.js";
import { heightAt } from "../../js/world/height.js";
const pc = buildMesa();
console.log("tris", pieceTris(pc), "glow", pc.filter(x=>x.glow).reduce((n,q)=>n+q.geos.reduce((a,g)=>a+tris(g),0),0));
console.log(landmarkApproach({id:"mesa",x:-229,z:-171.5,radius:6}));
for (const [u,v] of [[0,14],[0,20],[-8,16],[8,16],[-18,14],[18,14],[-9,13],[9,13]]) console.log(u,v,heightAt(-229+u,-183+v).toFixed(2));
