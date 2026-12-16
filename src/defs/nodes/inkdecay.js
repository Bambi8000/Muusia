import { Pin } from "../helpers.js";
import { buildInkDecayJob } from "../../ink-decay.js";
import { INK_OPTIMIZATION_MODES } from "../../ink-decay-planner.js";
import { INK_PURGE_LAYOUTS } from "../../ink-decay-layout.js";

const slider = (key, label, min, max, step, def, showIf) => ({ key, label, type: "slider", min, max, step, def, ...(showIf ? { showIf } : {}) });
const artwork = p => p.mode !== "Calibration";
const simulated = p => p.curveSource !== "Calibration LUT";
const purge = p => artwork(p) && p.purgeEnabled;

export default {
  key: "inkdecay", name: "Stamp / Ink Decay", cat: "gen", group: "textimg", fileImage: true, imageMax: 640,
  desc: "Physical single-colour stamping with ink depletion. Load an image or connect point paths. Tone Steps selects usable shades from a simulated or measured curve; diameter stays constant. Calibration makes repeated, numbered sequences with one ink load per series. Edit measured densities and save/import/export profiles in the preview panel. Preview uses expected ink density, not changing dot size. Select this node LAST for G-code: the planned artwork, ink loads and purge stamps have a fixed physical order. Toolpath offers Sequential, Distance Priority, Ink Priority and Balanced. Optimization changes operation order while keeping each point and its tone fixed; overlapping stamps retain their original relative order. Balanced weights travel, loading and purge time. Calibration always uses Sequential. The preview panel compares the plan with Sequential and shows nominal print time, XY distance and ink-use statistics. Use the Stamp Z machine profile. Artwork follows the machine origin/Flip Y; ink and purge positions are absolute machine millimetres. Set the station, purge area and Z limits to measured machine values before exporting. Simulation is not a physical measurement. Ink Residue previews the exact purge impressions as a second artwork, with its own millimetre SVG and operation log. Purge layout offers grid, serpentine, spiral, seeded random and phyllotaxis arrangements; capacity is the number of safe positions that fit. The existing Stamp decorator is a separate tool.",
  ins: [Pin("paths", "Points")], outs: [Pin("paths")],
  params: [
    { key: "mode", label: "Mode", type: "select", options: ["Artwork", "Calibration"], def: "Artwork" },
    { key: "source", label: "Source", type: "select", options: ["Image", "Points", "Tone ramp"], def: "Image", showIf: artwork },
    { key: "file", label: "Image (PNG/JPG)", type: "file", def: "", showIf: p => artwork(p) && p.source !== "Tone ramp" },
    { key: "pointMode", label: "Points from", type: "select", options: ["Vertices", "Path centers"], def: "Vertices", showIf: p => artwork(p) && p.source === "Points" },
    slider("diameter", "Stamp diameter mm", 1, 30, .1, 6),
    slider("spacing", "Point spacing mm", 1, 30, .5, 8),
    slider("margin", "Artwork margin mm", 0, 60, 1, 12),
    slider("toneSteps", "Tone Steps", 1, 32, 1, 8, artwork),
    { key: "optimization", label: "Toolpath", type: "select", options: INK_OPTIMIZATION_MODES, def: "Sequential", showIf: artwork },
    slider("weightTravel", "Travel time weight", 0, 10, .1, 1, p => artwork(p) && p.optimization === "Balanced"),
    slider("weightReload", "Ink loading weight", 0, 10, .1, 1, p => artwork(p) && p.optimization === "Balanced"),
    slider("weightPurge", "Purge weight", 0, 10, .1, 1, p => artwork(p) && p.optimization === "Balanced"),
    { key: "curveSource", label: "Ink curve", type: "select", options: ["Simulated", "Calibration LUT"], def: "Simulated" },
    slider("maxStampsPerLoad", "Max stamps per load", 1, 200, 1, 20),
    slider("decayFactor", "Simulated ink retention", .1, 1, .01, .82, simulated),
    slider("minDensity", "Min density", 0, 1, .01, .08, artwork),
    slider("maxDensity", "Max density", 0, 1, .01, 1, artwork),
    slider("gamma", "Gamma", .1, 4, .05, 1, artwork),
    slider("contrast", "Contrast", .1, 4, .05, 1, artwork),
    slider("whiteCutoff", "White cutoff", 0, 1, .01, .03, artwork),
    { key: "invert", label: "Invert", type: "check", def: false, showIf: artwork },
    slider("calibrationStamps", "Calibration stamps / load", 1, 200, 1, 20, p => !artwork(p)),
    slider("calibrationRepeats", "Calibration repeats", 1, 50, 1, 3, p => !artwork(p)),
    slider("calibrationColumns", "Calibration columns", 1, 40, 1, 20, p => !artwork(p)),
    slider("inkX", "Ink station X (machine)", 0, 2000, .5, 310),
    slider("inkY", "Ink station Y (machine)", 0, 2000, .5, 20),
    { key: "purgeEnabled", label: "Enable purge area", type: "check", def: true, showIf: artwork },
    slider("purgeX", "Purge X (machine)", 0, 2000, .5, 310, purge),
    slider("purgeY", "Purge Y (machine)", 0, 2000, .5, 40, purge),
    slider("purgeWidth", "Purge width mm", 1, 500, 1, 12, purge),
    slider("purgeHeight", "Purge height mm", 1, 2000, 1, 160, purge),
    slider("purgeSpacing", "Purge spacing mm", 1, 40, .5, 8, purge),
    slider("purgeCapacity", "Purge maximum stamps", 1, 10000, 1, 1000, purge),
    { key: "purgeLayout", label: "Purge layout", type: "select", options: INK_PURGE_LAYOUTS, def: "Sequential grid", showIf: purge },
    { key: "purgeSeed", label: "Purge seed", type: "seed", def: 17, showIf: p => purge(p) && ["Random", "Phyllotaxis"].includes(p.purgeLayout) },
    slider("stampZ", "Paper surface Z mm", -20, 100, .1, 0),
    slider("stampDepth", "Stamp depth mm", 0, 5, .05, .2),
    slider("stampDwell", "Stamp dwell ms", 0, 5000, 10, 150),
    slider("inkZ", "Ink pad surface Z mm", -20, 100, .1, 0),
    slider("inkDepth", "Ink loading depth mm", 0, 5, .05, .2),
    slider("inkDwell", "Ink loading dwell ms", 0, 5000, 10, 500),
    slider("inkRepetitions", "Ink loading repetitions", 1, 10, 1, 1),
    slider("loadWait", "Wait after loading ms", 0, 5000, 10, 200),
    slider("travelZ", "Travel Z mm", 0, 100, .1, 3),
    slider("travelSpeed", "XY travel mm/min", 60, 12000, 60, 1800),
    slider("zSpeed", "Z movement mm/min", 10, 3000, 10, 120),
    slider("zMin", "Allowed minimum Z mm", -20, 100, .1, -2),
    slider("zMax", "Allowed maximum Z mm", 0, 200, .1, 10),
    { key: "layer", label: "Preview pen", type: "pen", def: 0 },
  ],
  compute(ins, p, ctx, node) {
    let image = node?.data?.img, points;
    if (p.source === "Tone ramp") image = { w: 64, h: 32, g: Array.from({ length: 2048 }, (_, i) => 1 - (i % 64) / 63) };
    if (p.source === "Points") {
      points = [];
      for (const path of ins[0]?.paths || []) {
        const pts = (path.pts || []).filter(q => Number.isFinite(q[0]) && Number.isFinite(q[1]));
        if (p.pointMode === "Path centers") {
          if (pts.length) points.push({ x: pts.reduce((a, q) => a + q[0], 0) / pts.length, y: pts.reduce((a, q) => a + q[1], 0) / pts.length, ...(image ? {} : { density: 1 }) });
        } else for (const q of pts) points.push({ x: q[0], y: q[1], ...(image ? {} : { density: 1 }) });
      }
    }
    const job=buildInkDecayJob({ image, points, params: p, ctx, profile: node?.data?.inkProfile });
    const plan=job.inkDecay?.optimization;
    if (plan) {
      ctx.report?.(plan.requestedMode+" → "+plan.mode+" · "+plan.objective);
      for (const note of plan.notes || []) ctx.report?.(note);
    }
    return job;
  },
};
