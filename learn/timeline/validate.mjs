import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { timelineExamples } from "../../src/timeline-examples.js";
import { frame,svg,patch,registerExamples } from "../lib/study-runtime.mjs";

await registerExamples(timelineExamples);
const checks=JSON.parse(fs.readFileSync(new URL("./browser-checks.json",import.meta.url)));
export function validateTimeline(site) {
  const built=name=>fs.readFileSync(path.join(site,"timeline",name),"utf8");
  assert.equal(timelineExamples.length,7);
  for (const lesson of timelineExamples) {
    const k=lesson.key,p=patch(lesson),record=checks[k];
    const json=built(k+".muusia.json");
    assert.equal(json,JSON.stringify(p));
    assert.equal(createHash("sha256").update(json).digest("hex"),record.patch,k+" differs from browser project");
    const hash=createHash("sha256");
    assert.equal(record.frames,p.animation.frames);
    for(let i=0;i<record.frames;i++) {
      const drawing=frame(p,i);
      assert.ok(drawing.paths.length && drawing.paths.every(path=>
        path.pts.every(([x,y])=>x>=0 && x<=p.canvas.W && y>=0 && y<=p.canvas.H)),k+" sheet "+(i+1));
      const text=svg(drawing,p.canvas);
      if(i===0 || i===6) assert.equal(built(k+(i?"-7":"")+".svg"),text);
      hash.update(text);
    }
    assert.equal(hash.digest("hex"),record.svgSha256,k+" differs from browser drawing");
  }
  assert.match(checks.replay.twoPassZipSha256,/^[a-f0-9]{64}$/);
  console.log("Animation checks · 7 projects, 14 previews and 84 browser frames verified");
}
