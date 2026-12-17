import "./worker-dev.js";
import { seriesScan } from "./series-analysis.js";
import { evaluateAt, routeOptimize } from "./App.jsx";
import { PENS } from "./defs/helpers.js";
import { threadSession } from "./defs/portrait-string-art.js";
import { previewCache } from "./preview-cache.js";

if (import.meta.env.DEV) delete self.window;

const begin = previewCache();
self.onmessage = ({ data }) => {
  const { root, stack, ctx, targets, pens, cache = true } = data;
  const start = performance.timeOrigin + performance.now();
  try {
    PENS.splice(0, PENS.length, ...pens);
    if (data.scan) {
      const scan = seriesScan(data,evaluateAt,routeOptimize);
      for (let i=0; i<ctx.frameCount; i++) {
        try { scan.step(); }
        catch (error) { throw Error("Frame "+(i+1)+" · "+error.message); }
        self.postMessage({ progress:i+1 });
      }
      self.postMessage(scan.finish());
      return;
    }
    const { indexes, stats } = begin(pens,ctx.frameIdx);
    if (data.threadNode) {
      // Structured clone preserves the reference within this request.
      ctx[threadSession] = (node,source) => node === data.threadNode ? {
        source, saved:data.threadFit,
        save:fit => self.postMessage({threadFit:fit})
      } : undefined;
    }
    const result = evaluateAt(root, stack, ctx, targets, cache ? indexes : undefined);
    const end = performance.timeOrigin + performance.now();
    self.postMessage({ result, stats, start, end });
  } catch (error) {
    self.postMessage({ error: error.message || String(error) });
  }
};
