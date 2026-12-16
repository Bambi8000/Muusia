import { evaluateAt } from "./App.jsx";
import { PENS } from "./defs/helpers.js";

self.onmessage = ({ data: { root, stack, ctx, targets, pens } }) => {
  try {
    PENS.splice(0, PENS.length, ...pens);
    self.postMessage({ result: evaluateAt(root, stack, ctx, targets) });
  } catch (error) {
    self.postMessage({ error: error.message || String(error) });
  }
};
