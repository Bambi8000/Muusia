import { travelDistance, orderPaths } from "../../travel-plan.js";
import { Pin, EMPTY } from "../helpers.js";

export default {
  key: "travelsort",
    name: "Travel Sort",
    cat: "mod",
    group: "penout",
    ins: [Pin("paths", "Source")],
    outs: [Pin("paths")],
    params: [
    { key: "lock", label: "Lock source order", type: "check", def: false },
      { key: "reverse", label: "Allow reversing", type: "check", def: true },
      { key: "rotate", label: "Rotate closed starts", type: "check", def: true },
      { key: "bypen", label: "Group by pen", type: "check", def: true }
    ],
    compute(ins, p, ctx) {
      const src = ins[0] || EMPTY;
      if (src.routed) ctx?.report?.("Re-sorting an already routed input.");
      const out = orderPaths(src.paths,p,ctx);
      ctx?.report?.("Pen-up in pen order · " + travelDistance(src.paths).toFixed(1) + " → " + travelDistance(out).toFixed(1) + " mm");
      return { paths: out, routed:true };
    }
  
};
