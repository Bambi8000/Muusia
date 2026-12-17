import fs from "node:fs";
import path from "node:path";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {frame,patch as studyPatch,samples,svg,defs} from "./study-runtime.mjs";

const digest = text => createHash("sha256").update(text).digest("hex");

export function validateStudies(site,slug,examples,count,captures,patch=studyPatch) {
  const built = name => fs.readFileSync(path.join(site,slug,name),"utf8");
  assert.equal(examples.length,count);
  assert.equal(new Set(examples.map(l=>l.key)).size,count);
  for (const lesson of examples) {
    const p = patch(lesson), expected = captures.studies[lesson.key];
    const json = JSON.stringify(p);
    assert.equal(digest(json),expected.patch,lesson.key+" patch differs from Chrome capture");
    if (site) assert.equal(built(lesson.key+".muusia.json"),json);
    for (const n of p.root.nodes) {
      const d = defs[n.type];
      for (const key of Object.keys(n.params)) assert.ok(d.params.some(q=>q.key===key),n.type+"."+key);
      if (n.motion) assert.ok(d.params.some(q=>q.key===n.motion.key && q.type==="slider"));
    }
    for (const e of p.root.edges) {
      const pins = (id,side)=>{
        const node=p.root.nodes.find(n=>n.id===id);
        const spec=defs[node.type][side];
        return typeof spec==="function" ? spec(node) : spec;
      };
      assert.equal(pins(e.from,"outs")[e.fromPort].type,pins(e.to,"ins")[e.toPort].type);
    }
    const hash = createHash("sha256"), unique = new Set();
    assert.equal(p.animation.frames,expected.frames);
    for (let i=0; i<p.animation.frames; i++) {
      const v = frame(p,i), content = svg(v,p.canvas);
      assert.ok(v.paths.length>0,lesson.key+" empty frame "+i);
      for (const line of v.paths) {
        assert.ok(line.pts.length>1 && Number.isInteger(line.layer) && line.layer>=0 && line.layer<12);
        assert.ok(line.pts.every(([x,y])=>x>=0 && x<=p.canvas.W && y>=0 && y<=p.canvas.H),lesson.key+" outside paper "+i);
      }
      hash.update(content);
      unique.add(digest(content));
      if (site && samples.includes(i)) assert.ok(built(lesson.key+"-"+i+".svg")===content,lesson.key+" wrong preview "+i);
    }
    assert.ok(unique.size>=5,lesson.key+" motion does not change the drawing");
    assert.equal(hash.digest("hex"),expected.svgSha256,lesson.key+" changed since the browser export");
  }
  const frames = examples.reduce((total,lesson)=>total+lesson.frames,0);
  console.log(`${slug} studies verified · ${count} projects and ${frames} SVG frames match browser exports`);
}
