import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {EXAMPLES} from "../src/examples.js";
import {defs, natureExamples, patch} from "../learn/nature/fixtures.mjs";
import {validateNature} from "../learn/nature/validate.mjs";
import {isParameterActive} from "../src/defs/parameter-visibility.js";

const ctx = {W:297,H:210,frameIdx:6,frameCount:12};
const defaults = key => Object.fromEntries(defs[key].params.map(p=>[p.key,p.def]));
const compute = (key,params={},context=ctx,ins=[]) => defs[key].compute(ins,{...defaults(key),...params},context);
const paths = (key,params) => {
  const result = compute(key,params);
  return (Array.isArray(result) ? result[0] : result).paths;
};
const hash = data => createHash("sha256").update(JSON.stringify(data)).digest("hex");
// P3.3 primary outputs at the same canvas size and frame.
const reference =
{
  "bluesprig": "bfb2f971ad901a4240b5094d2b5f50629fc95e2bfa6d6a309c92eeb568efd494",
  "burr_cluster": "7e5a8920e621a7c58ace2f710ee81dffc7bea002d7df635f062a0b580015c628",
  "clouds": "2936eea8a822ced7e8860ab7f1f861624bff8ffb18659947d72a63b409116d98",
  "comets": "e46ca5ec26fe65a95dd4af980836fcf939f62977100fcfb5db52b4e5d2dc86cd",
  "fruits": "2b7bce3cf0035ecb9b4b6da969de8089aa61b4dab84108d95c4035174463424d",
  "kaisla": "90940d91ee37c49538a5cca7489ba4c6ded42d4d502102a11bbc39d5d0c8b615",
  "mooncraters": "889154e08d1acd2de5d8ef8569b6c3de5b2e5f67d670b7f2151badc5951a76ab",
  "mushroom": "1b2dc1672ce194a7601496a3c1181cc8841e7c63b37a70812439f86e4d33e9f1",
  "pebble": "b9cd0a2e05f63f7ac82e89c7200b4d7b494c8ae69a5c3d546772e700fec4ab36",
  "potato": "ff4d2fb60556d619154ce916dee48311a538d9e80e6f895c4ea613b01649fde5",
  "reedsnow": "cef8b8510df292b572ad51b39765ad70c46026af1059e9b89ff05495fd277700",
  "rootveg": "e967f05e10e6506cc1088948a0ded2e7d72b5286af780685bea93233b1a990db",
  "skyline": "5a0230b706440b3d4c06b7d29b0fc9f811e533cdb12a7acdbc6d8b4c9baa2006",
  "snowflake": "91ce5cd3e2dacebdc90402750ddc2ff4256d7f748b3d297088be3132c4524928",
  "spore_print": "87059e44d20680016372ce78abb073a93d115380e02f992ed4628c754af78f49",
  "stone": "6b8573eec1ea546f1fb48c44dc79cf2114e43b82815eb211265da94981932bd2",
  "trunks": "91144f75ac3a6f8f95e137ec2670f2dae233194cf76de4e1ba4b0dd6298bb71f",
  // P4.3 Fit canvas matches the original algorithm with cx=148.5, cy=105.
  "wood": "357b8b6a9af0ae16011e360acb7b45346f9673d10a3f14abada65ce634e068c8",
  "fish": "36f01d8226610706cf5a373ceb530b00c83e26d63699d188cd5a594ad4ad27d5",
  "gull_tracks": "bd4256af6855e553c5c44921f56ed725d06f09a3aa1528a5b1ea272d65d2e8d6",
  "hands": "f60a53d2f5df1fd98a5575d6cadd79982b8774da9f763d6d4ac9686d182c5d84",
  "microbes": "4d4543dc429eafb4e00234d9de4cc72c95f3796ae39e20dfbbbb4058696d937c",
  "whale": "47a8eba517475986faf7c122df3d68db9b670c6011899724d443066197d4201a",
  "worm": "9b9f62233f372ec50a538b3b38636ba55bf2f5db45b4625ac4d609c582f19e33"
};
const source={paths:[{pts:[[30,20],[120,130],[200,60],[70,55]],closed:true,layer:2},
  {pts:[[42,65],[103,158],[225,98]],closed:false,layer:4}]};
assert.deepEqual(natureExamples.map(l=>l.key).sort(),Object.keys(reference).sort());
for (const lesson of natureExamples) {
  const k=lesson.key, def=defs[k];
  const before=compute(k,{},ctx,[source]);
  assert.equal(hash(Array.isArray(before)?before[0]:before),reference[k],k+" changed its default drawing");
  const project=patch(lesson);
  assert.deepEqual(EXAMPLES.find(l=>l.name===lesson.name).make(defaults),project.root);
  const {params,motion}=project.root.nodes[0];
  const control=def.params.find(p=>p.key===motion.key);
  assert.ok(isParameterActive(control,params),k+" hidden animation control");
  assert.ok(motion.from>=control.min && motion.to<=control.max);
  for(const param of def.params) {
    const value=params[param.key];
    if(param.options) assert.ok(param.options.includes(value),k+" "+param.key);
    if(param.type==="slider") assert.ok(value>=param.min && value<=param.max,k+" "+param.key);
  }
  // Selection and diagnostic overlays must not change exported geometry.
  const neutral={...params,check:false,...(k==="worm"||k==="pebble"?{gap:0}:{}),...(k==="snowflake"?{nib:0}:{})};
  const selected=compute(k,params,{...ctx,guide:pts=>assert.ok(pts.flat().every(Number.isFinite),k),report:s=>assert.ok(!/NaN|Infinity/.test(s),k)});
  assert.equal(hash(selected),hash(compute(k,neutral)),k+" preview changed the drawing");
}

const tipCount = bloom=>paths("bluesprig",{bloom}).length;
assert.ok(tipCount(0)<tipCount(50) && tipCount(50)<tipCount(100));
assert.ok(paths("burr_cluster",{fan:45}).length<paths("burr_cluster").length);
assert.notEqual(hash(paths("kaisla",{wind:16,lag:100})),hash(paths("kaisla",{wind:16,lag:0})));
assert.deepEqual(paths("reedsnow",{load:45,thaw:100}),paths("reedsnow"));
assert.ok(paths("rootveg",{kind:"Carrot",minHair:15}).length<paths("rootveg",{kind:"Carrot"}).length);
assert.deepEqual(paths("rootveg",{kind:"Carrot",foliage:0}).filter(q=>q.layer===4),[]);
const skins=growth=>paths("potato",{eyes:"Arcs (eyes)",growth}).filter(q=>q.closed);
assert.deepEqual(skins(0),skins(100));
for (const kind of ["Apple","Pear","Fig","Starfruit","Avocado","Dragon fruit","Kiwi","Pomegranate"]) {
  const cut={kind,cut:"Section",count:1};
  assert.equal(compute("fruits",{...cut,slice:0})[1].paths.length,0);
  const [whole,seeds]=compute("fruits",{...cut,slice:100});
  assert.ok(seeds.paths.length>0,kind+" missing seeds");
  for (const seed of seeds.paths) assert.ok(whole.paths.includes(seed));
}
for (const species of ["Chanterelle","Black trumpet","Fly agaric","Bolete"]) {
  const section=paths("mushroom",{species,section:true,phase:30});
  assert.equal(section.length,1);
  assert.ok(section[0].closed && section[0].pts.length>20);
}
assert.deepEqual(compute("mushroom",{section:true,phase:90})[1],compute("mushroom")[1]);
assert.deepEqual(compute("spore_print",{check:true})[1],compute("spore_print")[1]);
assert.deepEqual(paths("trunks",{season:100}).filter(q=>q.pts.length>3),paths("trunks").filter(q=>q.pts.length>3));
assert.notEqual(hash(paths("wood",{drought:90})),hash(paths("wood")));
assert.equal(paths("pebble",{manual:true,outline:false,points:[[.2,.3],[.1,.2],[.5,.4],[.65,.4]]}).length,3);
assert.ok(paths("stone",{merge:50}).every(q=>!q.closed || q.pts.length>=3));
for(const [k,settings] of Object.entries({fish:{swim:85},comets:{orbit:12},clouds:{drift:8},worm:{stride:80},
  mooncraters:{style:"Outlines",view:"3D",shadows:3,check:true}})) {
  assert.deepEqual(paths(k,{...settings,phase:0}),paths(k,{...settings,phase:360}));
  assert.notEqual(hash(paths(k,settings)),hash(paths(k,{...settings,phase:90})),k);
}
const city={mode:"City",lights:100};
const roofs=compute("skyline",city)[1].paths;
assert.ok(roofs.length && roofs.every(q=>q.pts[0][1]===q.pts[1][1]));
assert.deepEqual(roofs,compute("skyline",{...city,phase:90})[1].paths);
assert.equal(compute("skyline",city,{W:8,H:8})[1].paths.length,0);
assert.ok(paths("snowflake",{growth:0}).length<paths("snowflake",{growth:100}).length);
const whale={species:"Blue",breath:true,water:45};
const [lines,bodies,surface]=compute("whale",whale);
assert.deepEqual(bodies,compute("whale",{...whale,phase:180})[1]);
assert.ok(surface.paths.length>0 && surface.paths.length<lines.paths.length);
assert.ok(surface.paths.every(q=>q.pts.every(pt=>pt[1]<=ctx.H*.45+1e-8)));
const tracks=walk=>paths("gull_tracks",{walk,alternate:true,trails:1,beat:3,rest:4});
assert.deepEqual(tracks(50),tracks(100).slice(0,tracks(50).length));
assert.equal(new Set(tracks(100).map(q=>q.layer)).size,2);
assert.notEqual(hash(paths("hands",{grip:50,delay:0})),hash(paths("hands",{grip:50,delay:100})));
assert.equal(paths("microbes",{divide:100}).length,paths("microbes").length*2);
validateNature();
console.log("P3.4 · original drawings, controls, motion, guides and output ports verified");
