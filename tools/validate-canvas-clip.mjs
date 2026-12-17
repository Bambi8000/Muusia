import assert from "node:assert/strict";
import { test } from "node:test";
import { graphRuntime, ctx } from "./p4-runtime.mjs";
import { checkedOutput } from "../src/export-check.js";
import { clipToCanvas } from "../src/preview-crop.js";
import { DEFAULT_MACHINE_C } from "../src/machine.js";
import { scanFrame } from "../src/series-load.js";

const sheet = { ...ctx, W:420, H:297 };
const profile = { ...DEFAULT_MACHINE_C, flipY:true, workW:793, workH:813 };
const { evalLevel, toGcode, routeOptimize } = graphRuntime();
const line = (pts, extra) => ({ layer:0, closed:false, pts, ...extra });
const node = (id,type,params={}) => ({ id,type,params });
const edge = (from,to,fromPort=0,toPort=0) => ({from,to,fromPort,toPort});

test("A3 landscape, flipped Y: preserve the visible part and still reject real machine overflow", () => {
  const ps = { paths:[line([[120.59,315.26],[120.59,280]])] };
  assert.match(toGcode(ps,sheet,profile), /Outside work area at X120\.59 Y-18\.26/);
  const drawing = clipToCanvas(ps,sheet);
  assert.deepEqual(drawing.paths[0].pts, [[120.59,297],[120.59,280]]);
  const file = toGcode(drawing,sheet,profile);
  assert.match(file, /^G0 X120\.59 Y0 /m);
  assert.match(file, /^G1 X120\.59 Y17 /m);
  for (const change of [{originY:-1},{workW:100},{originX:700}]) {
    assert.match(toGcode(drawing,sheet,{...profile,...change}), /Outside work area/);
  }
});

test("Torn and two Rect Collages: both Move / Scale and Merge export inside A3", () => {
  const pieces = { pieces:16,minSize:26,maxSize:98,res:.3,margin:0,layout:"Align",gap:9,material:"Pinking",fray:0 };
  const root = {
    nodes:[
      node(1,"grid",{wave:1,vlines:48,hlines:54,margin:6}),
      node(2,"torn",{detail:.8,angle:65,width:24,gape:6,fling:0,chaos:0}),
      node(3,"rectcollage",{...pieces,seed:9148}),
      node(4,"rectcollage",{...pieces,seed:5589}),
      node(5,"move_scale",{dx:30,dy:80.5,scale:78}),
      node(6,"merge")
    ],
    edges:[edge(1,2),edge(2,3),edge(2,4,1),edge(4,5),edge(3,6),edge(5,6,0,1)]
  };
  const result = evalLevel(root,sheet);
  assert.deepEqual(result.errors,{});
  for (const id of [5,6]) {
    const raw = result.out[id][0];
    assert.equal(raw.paths.flatMap(p=>p.pts).filter(q=>q[1]>297).length,1777);
    const drawing = checkedOutput(result,id,0,"single",sheet);
    assert.equal(drawing.paths.length,id===5 ? 185 : 492);
    assert.equal(clipToCanvas(drawing,sheet),drawing);
    for (const ps of [drawing,routeOptimize(drawing,true)]) {
      const file = toGcode(ps,sheet,profile);
      assert.match(file,/; done$/);
      for (const [,x,y] of file.matchAll(/^G[01] X([\d.-]+) Y([\d.-]+)/gm))
        assert.ok(+x>=0 && +x<=420 && +y>=0 && +y<=297);
    }
  }
  assert.equal(result.out[6][0].paths.length,504);
});

test("off-sheet geometry survives between nodes and an entirely blank output stays empty", () => {
  const root = {nodes:[node(1,"grid"),node(2,"move_scale",{dy:350}),node(3,"move_scale",{dy:-350})],
    edges:[edge(1,2),edge(2,3)]};
  const result = evalLevel(root,sheet);
  assert.deepEqual(checkedOutput(result,2,0,"frame",sheet).paths,[]);
  assert.equal(checkedOutput(result,3,0,"stack",sheet).paths.length,result.out[1][0].paths.length);
  assert.ok(result.out[2][0].paths.length);
});

test("split strokes, closed loops, boundaries, pressure, pen order and scheduled stops", () => {
  const service = {every:50, split:true};
  const dot = line([[0,0],[0,0]]);
  const ps = {routed:true,paths:[
    dot, line([[-10,1,0],[10,1,2],[10,3,2],[-10,3,0]],{layer:2,__stop:{msg:"once"},__service:service}),
    line([[3,2],[7,2],[7,9],[3,9]],{closed:true}),line([[-1,1],[1,-1]]),
    line([[5,0],[5,5]]),line([[6,6],[6,6]])
  ]};
  const copy = structuredClone(ps);
  const out = clipToCanvas(ps,{W:5,H:5});
  assert.deepEqual(ps,copy);
  assert.equal(out.routed,true);
  assert.equal(out.paths[0],dot);
  assert.deepEqual(out.paths.slice(1,3).map(p=>p.pts),[[[0,1,1],[5,1,1.5]],[[5,3,1.5],[0,3,1]]]);
  assert.equal(out.paths[1].__stop.msg,"once");
  assert.equal(out.paths[2].__stop,undefined);
  assert.equal(out.paths[2].__service,service);
  assert.equal(out.paths[2].layer,2);
  assert.deepEqual(out.paths[3],line([[3,5],[3,2],[5,2]]));
  assert.equal(out.paths[4],ps.paths[4]);
  assert.equal(out.paths.length,5);
});

test("frame and pen exports use the same visible geometry on secondary ports", () => {
  const ps = {paths:[line([[2,-5],[2,5]]),line([[5,-5],[5,-1]])]};
  const result = {out:{1:[{paths:[]},ps]}};
  for (const mode of ["frame","pens","receipt-frame","stack"]) {
    assert.deepEqual(checkedOutput(result,1,1,mode,sheet).paths,[line([[2,0],[2,5]])]);
  }
  const request = {ctx:sheet,id:1,port:1,pens:[{}],byPen:true};
  assert.equal(scanFrame(request,0,null,()=>result).paths,1);
});

test("preserve safety checks, tool plans and only whole needle punches", () => {
  const bad = {paths:[line([[0,0],[NaN,31]])]};
  assert.match(toGcode(clipToCanvas(bad,sheet),sheet,profile),/Non-finite/);
  const paths = [10,430].map(x=>line([[x,2,.2],[x,2,.2]]));
  for (const key of ["brushInk","inkDecay","brushInkInvalid","inkDecayInvalid"]) {
    const job = {paths,[key]:true};
    assert.equal(clipToCanvas(job,sheet),job);
  }
  const needle = {paths,needleJob:true};
  assert.deepEqual(clipToCanvas(needle,sheet),{paths:[paths[0]],needleJob:true});
  assert.throws(()=>checkedOutput({out:{1:[needle]}},1,0,"pens",sheet),/complete original/);
});
