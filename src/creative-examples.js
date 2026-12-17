import {studyExamples} from "./study-examples.js";

// A self-contained tone study so Thread lines works on the first frame.
function crescent() {
  const w=64,h=64;
  const g=Array.from({length:w*h},(_,i)=>{
    const x=i%w-31.5,y=Math.floor(i/w)-31.5;
    if(Math.hypot(x-15,y+6)<4) return .85;
    if(Math.hypot(x+3,y)>24 || Math.hypot(x-7,y+6)<21) return .03;
    return +(0.65-0.01*y).toFixed(2);
  });
  return {w,h,g};
}

export const creativeExamples=studyExamples("Creative studies",[
  ["fourier","Orbit a closed contour","Watch red epicycles travel around a fixed outline. Select Fourier to compare its two outputs.",[
    ["drawn_path",{closed:true,smoothness:18,margin:0,points:[[.31,.45],[.42,.25],[.5,.4],[.65,.24],[.69,.55],[.55,.76],[.41,.7]]}],
    ["fourier",{harm:8,epi:false,epiPen:2},[[0,0]],["phase",0,360,"Saw"]],
    ["merge",{},[[1,0,0],[1,1,1]]]
  ]],
  ["blobrings","Join breathing islands","Route the rings to black and their connecting curves to blue. Follow the gap as each island contracts.",[
    ["blobrings",{count:13,seed:34,size:12,cluster:.24,spacing:4,connectors:1,breath:32,lag:40,weight:.45,solid:0,wobble:.17,pitch:2.1,satellites:0,checkGap:true},[],["phase",0,360,"Saw"]],
    ["setpen",{layer:1},[[0,0,2]]],
    ["merge",{},[[0,0,1],[1,1]]]
  ]],
  ["portrait","Build a threaded moon","Reveal a crescent with one continuous thread. An embedded tone map lets you start without a photo.",[
    ["portrait",{mode:"String art",stringFit:"Fine thread",stringNails:96,stringLines:100,stringWidth:.035,detail:0,quality:1,seed:77},[],["stringLines",100,760,"Saw"]]
  ]]
]).map(lesson=>({...lesson,make(defaults){
  const root=lesson.make(defaults);
  root.tutorial=lesson.desc;
  if(lesson.key==="portrait") root.nodes[0].data={img:crescent()};
  for(const [i,n] of root.nodes.entries()) { n.x=25+330*i; n.y=22; }
  return root;
}}));
