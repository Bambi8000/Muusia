import "./worker-dev.js";
import { scanFrame, seriesLoad } from "./series-load.js";
import { evaluateAt, routeOptimize } from "./App.jsx";
import { PENS } from "./defs/helpers.js";
import { previewCache } from "./preview-cache.js";

if (import.meta.env.DEV) delete self.window;

const begin = previewCache();
self.onmessage = ({ data }) => {
  const { root, stack, ctx, targets, pens, cache = true } = data;
  const start = performance.timeOrigin + performance.now();
  try {
    PENS.splice(0, PENS.length, ...pens);
    if (data.scan) {
      const rows = [], indexes = new WeakMap();
      for (let i=0; i<ctx.frameCount; i++) {
        try { rows.push(scanFrame(data,i,indexes,evaluateAt,routeOptimize)); }
        catch (error) { throw Error("Frame "+(i+1)+" · "+error.message); }
        self.postMessage({ progress:i+1 });
      }
      self.postMessage({ summary:seriesLoad(rows) });
      return;
    }
    const { indexes, stats } = begin(pens,ctx.frameIdx);
    const result = evaluateAt(root, stack, ctx, targets, cache ? indexes : undefined);
    const end = performance.timeOrigin + performance.now();
    self.postMessage({ result, stats, start, end });
  } catch (error) {
    self.postMessage({ error: error.message || String(error) });
  }
};
