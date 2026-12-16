import { Pin, EMPTY, applyStyle } from "../helpers.js";

export default {
  key: "tyylita",
    name: "Apply Style", cat: "mod", group: "fillstyle", ins: [Pin("paths"), Pin("style", "Style")], outs: [Pin("paths")],
    params: [],
    compute(ins, p, ctx) {
      const result = applyStyle(ins[0] || EMPTY, ins[1]);
      ctx?.report?.((ins[0]?.paths.length || 0) + " → " + result.paths.length + " strokes · phase " + (ins[1]?.phase || 0) + " mm");
      return result;
    },
  
};
