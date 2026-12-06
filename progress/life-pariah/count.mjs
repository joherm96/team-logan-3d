import { buildScenes } from "../../js/world/landmarks/scenes.js";
import { tris } from "../../js/world/landmarks/parts.js";
for (const s of buildScenes()) if (s.id==="pariah") console.log(s.id, s.piece.geos.reduce((m,g)=>m+tris(g),0), s.piece.geos.length);
