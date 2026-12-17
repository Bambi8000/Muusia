import { isParameterActive } from "./defs/parameter-visibility.js";

const centered = new Set(["growth","lathe","scan","solids","wood"]);
const display = value => typeof value === "number" ? String(+value.toFixed(5))
  : typeof value === "boolean" ? value ? "On" : "Off"
  : Array.isArray(value) ? value.join(", ") : String(value ?? "—");

export function parameterSource(node, pd, params, origins, ctx) {
  const panel = pd.panel;
  const active = isParameterActive(pd,params);
  // Opening the panel must be sufficient. A disabled ink or a missing slice
  // is inactive even when the advanced controls are expanded.
  const other = !active && panel && isParameterActive(pd,{...params,[panel.key]:panel.value});
  const section = other && (panel.value === true ? "Advanced slice settings" : panel.value);
  const automatic = centered.has(node.type) && params.fitCanvas !== false && /^(cx|cy|px|py)$/.test(pd.key);
  const value = automatic ? (pd.key.endsWith("x") ? ctx.W : ctx.H)/2 : params[pd.key];
  const selected = origins?.[pd.key];
  const unit = pd.unit || pd.label?.match(/(?:mm\/s|mm|cm|ms|Hz|°|%|×)(?=\s|$|\))/)?.[0] || "";
  const format = v => display(v)+(unit ? " "+unit : "");
  const stored = params[pd.key];
  const changed = selected || (stored !== pd.def &&
    (typeof stored !== "object" || JSON.stringify(stored) !== JSON.stringify(pd.def)));
  const source = selected?.source || (changed ? "Manual" : "Default");
  const state = automatic ? "Fit canvas" : section ? "Panel · "+section : !active ? "Inactive in this mode" : "";
  const basis = automatic ? selected ? selected.source+" ignored" : "" : source;
  const correction = selected?.corrected && !automatic ? "Adjusted "+format(selected.requested)+" → " : "";
  const text = [state,basis,correction+format(value)].filter(Boolean).join(" · ");
  return { text, section, active, automatic, changed:!!changed, value };
}
