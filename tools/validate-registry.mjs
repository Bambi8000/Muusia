import fs from "node:fs";
import assert from "node:assert/strict";
import { parseAst } from "rolldown/parseAst";
import { VISIBILITY_RULES, withParameterVisibility } from "../src/defs/parameter-visibility.js";
import { withBrushPlanGuard } from "../src/brush-ink-guard.js";
import { CATALOG } from "../src/defs/catalog.js";

const source = fs.readFileSync("src/App.jsx", "utf8");
const { body } = parseAst(source, { lang: "jsx" });
const record = (name) => {
  const expr = body.flatMap((n) => n.declarations || []).find((d) => d.id.name === name).init;
  return Function("return (" + source.slice(expr.start, expr.end) + ")")();
};
const groups = { gen: record("GEN_GROUPS"), mod: record("MOD_GROUPS") };
const categories = record("CATS");
const help = record("NODE_HELP");
export const definitions = {};
// UI fallback deliberately tolerates old data. Validate the original rules
// directly here, so typos and thrown predicates cannot disappear in that fallback.
export function checkVisibility(d) {
  const values = Object.fromEntries(d.params.map(p=>[p.key,p.def]));
  const rules = VISIBILITY_RULES.filter(r=>r.node===d.key);
  const tests = [];
  for (const pd of d.params) {
    if (pd.panel) assert.ok(Object.hasOwn(values,pd.panel.key), d.key+" missing panel "+pd.panel.key);
    if (pd.showIf == null) continue;
    assert.equal(typeof pd.showIf,"function",d.key+"."+pd.key+" showIf");
    tests.push([pd.key,pd.showIf]);
  }
  for (const rule of rules) for (const key of rule.keys) {
    assert.ok(Object.hasOwn(values,key),d.key+" unknown visibility target "+key);
    tests.push([key,rule.test]);
  }
  const states = [values];
  for (const pd of d.params) {
    const choices = pd.type==="select" ? pd.options : pd.type==="check" ? [!pd.def] : [];
    for (const choice of choices) states.push({...values,[pd.key]:choice});
  }
  for (const state of states) {
    const proxy=new Proxy(state,{get(target,key) {
      if (!Object.hasOwn(target,key)) throw Error(d.key+" visibility reads missing "+String(key));
      return target[key];
    }});
    for (const [key,test] of tests) {
      try { test(proxy); }
      catch (error) { throw Error(d.key+"."+key+" visibility · "+error.message); }
    }
  }
}

export function checkDefinition(d, seen, file) {
  assert.ok(d?.key && typeof d.compute === "function" && Array.isArray(d.params), file);
  assert.ok(
    !Object.hasOwn(seen, d.key) && !["group", "reititys"].includes(d.key),
    "Duplicate or reserved key " + d.key,
  );
  assert.ok(Object.hasOwn(categories, d.cat), "Unknown category " + d.key);
  assert.ok(groups[d.cat] ? Object.hasOwn(groups[d.cat], d.group) : d.group == null, "Unknown group " + d.key);
  assert.ok((d.desc || help[d.key] || "").trim(), "Missing card help " + d.key);
  assert.ok(d.name?.trim(), "Missing name "+d.key);
  checkVisibility(d);
  assert.ok(CATALOG[d.key], "Missing catalog entry " + d.key);
  const keys = new Set();
  for (const p of d.params) {
    assert.ok(p.key && !keys.has(p.key), "Duplicate parameter " + d.key + "." + p.key);
    keys.add(p.key);
    if (["slider", "number"].includes(p.type) && p.def != null)
      assert.ok(
        Number.isFinite(p.def) && !(p.def < p.min || p.def > p.max),
        "Invalid default " + d.key + "." + p.key,
      );
  }
  const node = { type: d.key, params: Object.fromEntries(d.params.map((q) => [q.key, q.def])) };
  for (const side of ["ins", "outs"]) {
    const pins = typeof d[side] === "function" ? d[side](node) : d[side] || [];
    assert.ok(Array.isArray(pins) && (side === "ins" || pins.length > 0), d.key + " " + side);
    for (const pin of pins)
      assert.ok(["value", "paths", "style", "mesh"].includes(pin.type), d.key + " " + pin.type);
  }
}
for (const file of fs
  .readdirSync("src/defs/nodes")
  .filter((f) => f.endsWith(".js"))
  .sort()) {
  const d = (await import("../src/defs/nodes/" + file)).default;
  checkDefinition(d, definitions, file);
  definitions[d.key] = withBrushPlanGuard(withParameterVisibility(d));
}
for (const rule of VISIBILITY_RULES) assert.ok(definitions[rule.node],"Missing visibility node "+rule.node);
assert.deepEqual(
  Object.keys(definitions).sort(),
  Object.keys(CATALOG)
    .filter((k) => !["group", "reititys"].includes(k))
    .sort(),
);
console.log(Object.keys(definitions).length + " node cards · registry, groups, help, parameters and ports OK");
