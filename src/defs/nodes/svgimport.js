import { adaptiveSvgText } from "../adaptive-svg.js";
import { Pin, EMPTY, PENS } from "../helpers.js";
import { placeImportedPaths } from "../import-placement.js";
import { parseSvgWithLayers } from "../svg-layer-parser.js";

const adaptiveCache=new WeakMap();

export default {
  key: "svgimport",
    name: "Import SVG", cat: "gen", group: "textimg", ins: [Pin("style", "Style")], outs: [Pin("paths")],
    desc: "Import SVG with layer and colour controls. Adaptive curves measures subdivision accuracy after SVG transforms and before paper placement, using Curve tolerance mm. Raw curve commands are retained in newly imported projects so the tolerance can be changed later. Earlier frozen-path projects keep their stored geometry until reimported. Uniform legacy uses the original importer. Very fine requests exceeding 100k points are refused; increase the tolerance. Unsupported SVG features retain the existing importer limitations.",
    params: [
      { key: "progress", label: "Groups %", type: "slider", min: 0, max: 100, step: 1, def: 100 },
      { key: "curveMode", label: "Curve sampling", type: "select", options: ["Adaptive", "Uniform legacy"], def: "Adaptive" },
      { key: "curveTolerance", label: "Curve tolerance mm", type: "slider", min: .005, max: .5, step: .005, def: .05, showIf: p => p.curveMode === "Adaptive" },
      { key: "filename", label: "SVG file", type: "file", def: "" },
      { key: "fit", label: "Fit", type: "select", options: ["Fit to canvas", "Scale %"], def: "Fit to canvas" },
      { key: "scale", label: "Scale %", type: "slider", min: 1, max: 400, step: 1, def: 100 },
      { key: "margin", label: "Margin mm", type: "slider", min: 0, max: 60, step: 1, def: 10 },
      { key: "offx", label: "Offset X mm", type: "slider", min: -200, max: 200, step: 0.5, def: 0 },
      { key: "offy", label: "Offset Y mm", type: "slider", min: -200, max: 200, step: 0.5, def: 0 },
      { key: "editScale", label: "Size %", type: "slider", min: 1, max: 500, step: 1, def: 100 },
      { key: "rotation", label: "Rotation °", type: "slider", min: -180, max: 180, step: 1, def: 0 },
      { key: "dirs", label: "Directions", type: "select", options: ["Original", "Closed clockwise", "Closed counter-clockwise"], def: "Original" },
      { key: "colmode", label: "Colors", type: "select", options: ["From SVG colors", "Single pen"], def: "From SVG colors" },
      { key: "layer", label: "Pen (if single)", type: "pen", def: 0 },
    ],
    onFile(text) { if(text.length>2000000)throw Error("SVG exceeds 2 MB"); return { ...parseSvgWithLayers(text), sourceText:text }; },
    compute(ins, p, ctx, node) {
      let svg = node && node.data && node.data.svg;
      if(svg?.sourceText && p.curveMode !== "Uniform legacy") {
        const b=svg.bbox, margin=Number(p.margin)||0;
        const sc=(p.fit === "Fit to canvas" ? Math.min((ctx.W-2*margin)/b.w,(ctx.H-2*margin)/b.h) : (Number(p.scale)||100)/100) * Math.max(.01,(Number(p.editScale)||100)/100);
        if(!(sc>0&&Number.isFinite(sc)))return EMPTY;
        const tolerance=Math.max(.005,Math.min(.5,+p.curveTolerance||.05))/sc;
        let entries=adaptiveCache.get(svg);if(!entries){entries=new Map();adaptiveCache.set(svg,entries);}
        if(!entries.has(tolerance)){const text=adaptiveSvgText(svg.sourceText,tolerance);if(entries.size>=4)entries.delete(entries.keys().next().value);entries.set(tolerance,{...parseSvgWithLayers(text),bbox:b});}
        svg=entries.get(tolerance);
      }
      if (!svg) return EMPTY;
      const groupKey = sp => sp.group || svg.layers?.[sp.sourceLayer]?.name || sp.sourceLayer || "root";
      const groups = [...new Set(svg.paths.map(sp => groupKey(sp)))];
      const shown = new Set(groups.slice(0,Math.ceil(groups.length*(p.progress ?? 100)/100)));
      ctx.report?.((svg.width || svg.bbox.w) + " × " + (svg.height || svg.bbox.h) + " · " + shown.size + "/" + groups.length + " groups · " + ([...shown].at(-1) || "—"));
      if (svg.ignored?.length) ctx.report?.("Ignored " + svg.ignored.map(([tag,n])=>tag+" × "+n).join(", "));
      ctx.report?.((svg.colors || []).slice(0,32).map((c,i)=> c + " → " + (1+(p.colmode === "Single pen" ? Math.round(p.layer) : i%PENS.length))).join(" · "));
      return placeImportedPaths(svg, p, ctx, ins[0], (sp) => {
        if (!shown.has(groupKey(sp)) || sp.shapeVisible === false) return false;
        const id = sp.sourceLayer;
        if (id == null) return true; // legacy frozen patches
        return p.visibleLayers?.[id] ?? svg.layers?.[id]?.visible ?? true;
      });
    },
  
};
