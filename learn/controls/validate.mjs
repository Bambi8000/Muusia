import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { controlExamples } from "../../src/control-examples.js";
import { project } from "./build.mjs";
import { samplePdf } from "./sample-pdf.mjs";
import { frame,svg } from "../lib/study-runtime.mjs";

const checks=JSON.parse(fs.readFileSync(new URL("./browser-checks.json",import.meta.url)));
const digest=value=>createHash("sha256").update(value).digest("hex");

export function validateControls(site) {
  const built=name=>fs.readFileSync(path.join(site,"controls",name));
  assert.deepEqual(built("nib-and-bitmap.pdf"),Buffer.from(samplePdf()));
  assert.equal(controlExamples.length,6);
  for (const lesson of controlExamples) {
    const k=lesson.key,p=project(lesson),record=checks.studies[k];
    const json=built(k+".muusia.json").toString();
    assert.equal(json,JSON.stringify(p));
    assert.equal(digest(json),record.patch,k+" differs from browser project");
    const initial=frame(p,0);
    assert.ok(initial.paths.length);
    assert.equal(built(k+".svg").toString(),svg(initial,p.canvas));
    if(k==="thermal_text") {
      assert.deepEqual(initial.thermalText,record.thermalText);
      continue;
    }
    const hash=createHash("sha256");
    assert.equal(record.frames,p.animation.frames);
    for(let i=0;i<record.frames;i++) {
      const drawing=frame(p,i);
      assert.ok(drawing.paths.length && drawing.paths.every(path=>
        path.pts.every(([x,y])=>x>=0 && x<=p.canvas.W && y>=0 && y<=p.canvas.H)),k+" sheet "+(i+1));
      hash.update(svg(drawing,p.canvas));
    }
    assert.equal(hash.digest("hex"),record.svgSha256,k+" differs from browser drawing");
  }
  console.log("Controls and sources · 6 projects, 51 SVG frames, Finnish receipt blocks and two-page PDF verified");
}
