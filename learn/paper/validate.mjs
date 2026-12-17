import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { paperExamples } from "../../src/paper-examples.js";
import { frame,svg,patch,registerExamples } from "../lib/study-runtime.mjs";

await registerExamples(paperExamples);
const checks=JSON.parse(fs.readFileSync(new URL("./browser-checks.json",import.meta.url)));
export function validatePaper(site) {
  const built=name=>fs.readFileSync(path.join(site,"paper",name),"utf8");
  const guide=built("index.html");
  assert.equal(paperExamples.length,7);
  for (const lesson of paperExamples) {
    const k=lesson.key,p=patch(lesson),record=checks[k];
    const json=built(k+".muusia.json");
    assert.ok(guide.includes('href="'+k+'.muusia.json"'));
    assert.equal(json,JSON.stringify(p));
    assert.equal(createHash("sha256").update(json).digest("hex"),record.patch,k+" differs from browser project");
    const drawing=frame(p,0);
    assert.ok(drawing.paths.length);
    assert.equal(built(k+".svg"),svg(drawing,p.canvas));
    if(k==="needle") assert.match(record.paper,/80 stationary Z operations/);
    else assert.ok(record.seconds>0);
    assert.match(record.paper,k==="bleed"?/right 2 mm/:/Sheet · inside/);
  }
  console.log("Paper and timing · 7 projects and previews checked against the browser fixtures");
}
