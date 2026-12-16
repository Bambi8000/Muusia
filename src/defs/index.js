import { withBrushPlanGuard } from "../brush-ink-guard.js";
/* Auto-assembled node registry (Era C0). Drop a node file into ./nodes to add it. */
import { withParameterVisibility } from "./parameter-visibility.js";
const mods = import.meta.glob("./nodes/*.js", { eager: true });
export const DEFS_NODES = {};
for (const p of Object.keys(mods).sort()) {
  const d = mods[p].default;
  if (!d?.key || typeof d.compute !== "function" || !Array.isArray(d.params))
    throw new Error("Invalid node definition in " + p);
  if (Object.hasOwn(DEFS_NODES, d.key) || ["group","reititys"].includes(d.key))
    throw new Error("Duplicate or reserved node key " + d.key + " in " + p);
  DEFS_NODES[d.key] = withBrushPlanGuard(withParameterVisibility(d));
}
