import { test } from "node:test";
import assert from "node:assert/strict";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";
import { extractPdfVectors } from "../src/defs/pdf-import.js";
import { samplePdf } from "../learn/controls/sample-pdf.mjs";
import { definitions,checkVisibility } from "./validate-registry.mjs";
import { graphRuntime,ctx } from "./p4-runtime.mjs";
import { parameterSource } from "../src/parameter-source.js";
import { controlExamples } from "../src/control-examples.js";
import { readSurfaceSession } from "../src/surface-session.js";
import { prepareSurfaceSource } from "../src/surface-source.js";
import { evaluatePaperContent, paperLocalPaths } from "../src/surface-content.js";
import { checkedOutput } from "../src/export-check.js";
import { describeNode } from "../src/muusia-guide.js";
import { exampleStart, isLesson } from "../src/example-start.js";

const { evaluateAt }=graphRuntime();
const defaults=k=>Object.fromEntries(definitions[k].params.map(p=>[p.key,p.def]));
const lesson=key=>controlExamples.find(l=>l.key===key).make(defaults);
const execute=(root,patch={})=>evaluateAt(root,[],{...ctx,W:210,H:160,...patch});
const source=(n,key,values,origins)=>parameterSource(n,definitions[n.type].params.find(p=>p.key===key),values,origins,ctx);

for(const type of ["growth","lathe","scan","solids","wood"]) {
  test(type+" ignores both hidden coordinates across sheet changes and preserves manual placement",()=>{
    const [x,y]=["lathe","solids"].includes(type)?["px","py"]:["cx","cy"];
    const params=defaults(type);
    const compute=(W,H,delta)=>{
      const result=definitions[type].compute([],{...params,...delta},{...ctx,W,H});
      return (Array.isArray(result)?result:[result]).flatMap(out=>out.paths);
    };
    for(const [W,H] of [[210,160],[297,210],[160,210]]) {
      const expected=compute(W,H,{[x]:W/2,[y]:H/2});
      assert.ok(expected.length);
      assert.deepEqual(compute(W,H,{[x]:0}),expected);
      assert.deepEqual(compute(W,H,{[y]:390}),expected);
      assert.ok(expected.every(path=>path.pts.every(([a,b])=>a>=0&&a<=W&&b>=0&&b<=H)));
    }
    const manual=compute(297,210,{fitCanvas:false})[0].pts[0];
    const moved=compute(297,210,{fitCanvas:false,[x]:130,[y]:90})[0].pts[0];
    assert.ok(Math.hypot(moved[0]-manual[0],moved[1]-manual[1])>1);
  });
}
test("effective margin records wire precedence, units, correction and disconnect",()=>{
  const root=lesson("grid"), n=root.nodes.at(-1), time={frameIdx:5,frameCount:24};
  const get=()=>{
    const r=execute(root,time);
    return source(n,"margin",r.pvals[n.id],r.origins[n.id]);
  };
  assert.match(get().text,/Wire #9001 · port 5 · overrides keyframe · Adjusted 75 mm → 60 mm/);
  root.edges=[];
  assert.match(get().text,/Keyframe .*mm/);
  delete n.motion;
  assert.equal(get().text,"Manual · 10 mm");
});
test("hidden panels and inactive modes have different meanings",()=>{
  const n=lesson("slice_raster").nodes[0];
  assert.match(source(n,"pitch1",n.params).text,/Advanced slice settings .*4.5 mm/);
  assert.match(source(n,"pitch1",{...n.params,raster1:"Off"}).text,/Inactive/);
  const avatar={type:"avatar3d"},p=defaults(avatar.type);
  const pd=definitions.avatar3d.params.find(x=>x.panel && x.panel.value!==p.area);
  assert.equal(source(avatar,pd.key,p).section,pd.panel.value);
  const lathe=lesson("lathe").nodes[0];
  assert.equal(source(lathe,"px",lathe.params).value,ctx.W/2);
});
test("invalid visibility references fail at build time",()=>{
  assert.throws(()=>checkVisibility({key:"probe",params:[{key:"flag",showIf:p=>p.missing}]}),/missing/);
});
test("PDF source and saved vectors agree, bitmap page explains the empty result",async()=>{
  const root=lesson("pdfimport"), n=root.nodes[0];
  const pdf=await extractPdfVectors(pdfjs,samplePdf());
  assert.deepEqual(JSON.parse(JSON.stringify(pdf)),n.data.svg);
  const first=execute(root);
  assert.equal(first.out[n.id][0].paths.length,4);
  assert.match(first.issues[n.id][0],/84.7 × 63.5 mm/);
  n.params.page=2;
  const second=execute(root);
  assert.equal(second.out[n.id][0].paths.length,0);
  assert.match(second.issues[n.id].join(" "),/No vector paths/);
});
test("independent content on paper two survives a resumed range and a round trip",async()=>{
  const root=lesson("surfacecontext");
  const session=readSurfaceSession(JSON.parse(JSON.stringify(root.surface)));
  const fallback=execute(root,{W:80,H:160});
  assert.match(fallback.issues[9001][0],/fallback/);
  const evaluate=(W,H,stack,id,surface)=>evaluateAt(root,stack,{...ctx,W,H,surface},id).out[id][0];
  const all=session.strips.map(p=>evaluatePaperContent(session,p,evaluate));
  assert.deepEqual(all.map(s=>s.paths.length),[10,16,22]);
  const paper=session.strips[1];
  const resume=paperLocalPaths(await prepareSurfaceSource(session,evaluate),session,paper,80,160);
  const original=paperLocalPaths({forPaper:()=>({paths:all[1]})},session,paper,80,160);
  assert.ok(resume.paths.length);
  assert.deepEqual(resume,original);
  assert.notDeepEqual(resume,paperLocalPaths({forPaper:()=>({paths:all[0]})},session,paper,80,160));
});
test("receipt preserves accents and placement, ASCII stays independent",()=>{
  const root=lesson("thermal_text");
  const result=execute(JSON.parse(JSON.stringify(root)),{W:80,H:160});
  const output=checkedOutput(result,root.outputId,0,"receipt");
  assert.deepEqual(output.thermalText.map(b=>[b.position,b.text,b.page]),[
    ["before","PÄIVÄ \nYÖ",2],["after","Kiitos käynnistä!",2]]);
  assert.ok(result.out[9003][0].receiptText.lines.length);
  assert.throws(()=>checkedOutput(result,root.outputId,0,"single"),/receipt/);
});
test("opening instructions distinguish growth, empty templates and image sources",()=>{
  const start=name=>exampleStart(name,lesson("grid"),24,definitions);
  assert.equal(start("L-System · Growing fern").frame,24);
  assert.match(start("Image · Rams contour").text,/Choose an image/);
  assert.match(exampleStart("",{nodes:[]},1,definitions).text,/Blank/);
});

test("Guide and cards agree on effective values, units and sources",()=>{
  for(const [key,control] of [["lathe","px"],["grid","margin"],["slice_raster","pitch1"]]) {
    const root=lesson(key),node=root.nodes.at(-1),canvas={W:210,H:160,frameIdx:5,frameCount:24};
    const {out,pvals,origins}=execute(root,canvas);
    const guide=describeNode(node,root,definitions,{},out,pvals,{origins,canvas});
    const row=guide.parameters.find(p=>p.key===control);
    const pd=definitions[key].params.find(p=>p.key===control);
    assert.deepEqual(row.info,parameterSource(node,pd,pvals[node.id],origins[node.id],canvas));
    assert.equal(row.value,row.info.value);
  }
  assert.equal(isLesson("01 / Contour type",{nodes:[{type:"grid"}]}),false);
});
