import { studyExamples } from "./study-examples.js";

const projects = studyExamples("Preview and routing", [
  ["mosaic","Change one layer","A moving grid crosses a fixed tile field. Change the grid spacing while paused and check how many nodes the preview reused.",[
    ["mosaic",{tile:8,irregular:.16,margin:15}],
    ["grid",{vlines:0,hlines:11,margin:25,layer:4},[],["wave",-.6,.6,"Loop"]],
    ["merge",{},[[0,0],[1,1]]]
  ]],
  ["text_roll","Stop a rotating sign","Compare successive views of a turning ribbon. Try cancelling an expensive pose and recalculating it before export.",[
    ["text_roll",{text:"LOOP",construction:"Raised ribbon",time:"Timeline",ribbonLines:30,size:88}]
  ]],
  ["fingerprint","Keep the ridges separate","Ridge fragments make a dense drawing. Inspect the join threshold and see which operations remain available when a group grows.",[
    ["fingerprint",{maxRings:22,seeds:6,gap:3,margin:16},[],["wobble",.1,.7,"Loop"]],
    ["plot_prepare",{preserve:false,join:.2,sort:false},[[0,0]]]
  ],"Fingerprint + Plot Prepare"],
  ["river","Lock the river history","Watch a channel migrate. Lock the order to preserve successive traces within each pen, then compare the reported travel after sorting.",[
    ["river",{steps:170,drawEvery:12,margin:24},[],["rate",.4,1.15,"Loop"]],
    ["travelsort",{lock:true},[[0,0]]]
  ],"River + Travel Sort"],
  ["growth","Compare six growth stages","Six outlines are collected from one simulation. The moving echo uses the last stage. Compare output sizes with the timeline cost.",[
    ["growth",{startR:14,boundR:100,rings:false},[],["iters",25,120,"End"]],
    ["collect_frames",{count:6},[[0,0]]],
    ["echo",{copies:3,dy:2,scale:92,cycle:true},[[1,0,5]],["dx",-3,3,"Loop"]]
  ],"Growth + Collect Frames"],
  ["gif_gcode","Find the heaviest drawing","Turn the built-in animation into contours and shading. Check all 24 drawings, then measure just the contour port.",[
    ["gif_gcode",{source:"Colour demo",columns:96,pitch:3,margin:14}]
  ]],
  ["gif_receipt","Budget a paper strip","Use the same moving colour source for a monochrome receipt. Compare two sampling densities without printing or downloading a strip.",[
    ["gif_receipt",{source:"Colour demo",columns:48,margin:15}]
  ]]
]);

export const performanceExamples = projects.map(lesson=>({
  ...lesson,
  make(defaults) {
    const project=lesson.make(defaults);
    project.nodes.forEach((node,i)=>{
      node.x=32+i*350;
      node.y=28;
    });
    return project;
  }
}));
