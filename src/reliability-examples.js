import { studyExamples } from "./study-examples.js";

const examples = studyExamples("Plot checks", [
  ["wind","Bend a two-pen weave","Wind bends the vertical brush strokes and the ordinary horizontal lines together. Inspect the pressure on the second branch before and after smoothing.",[
    ["grid",{hlines:9,vlines:0,margin:26,layer:0}],
    ["grid",{hlines:0,vlines:15,margin:32,layer:3}],
    ["brush_z",{wave:"Sine",period:32,depth:0.6},[[1,0]]],
    ["merge",{},[[0,0],[2,1]]],
    ["wind",{angle:32,positionX:42,positionY:55,width:68,turbulence:0.24},[[3,0]],["force",3,24,"Loop"]],
    ["smooth",{radius:2,iter:1},[[4,0]]]
  ],"Wind + Smooth"],
  ["echo","Count pauses across echoes","Copy a grid that already carries a Travel Stop interval. Compare the pause count with the same interval applied after Echo.",[
    ["grid",{hlines:3,vlines:3,margin:25,layer:4}],
    ["travelstop",{split:true,every:500},[[0,0]]],
    ["echo",{copies:4,dy:4},[[1,0]],["dx",-4,4,"Loop"]]
  ]],
  ["scanner","Read a moving grid","The scanner sweeps across a grid. Increase its speed and density to find the difference between an empty source and a drawing that exceeds the sample limit.",[
    ["grid",{vlines:20,hlines:14,margin:26,layer:3}],
    ["scanner",{speed:1.5,motionX:13,shake:1},[[0,0]],["phase",0,100,"Saw"]]
  ]],
  ["rectcollage","Keep every piece","Arrange eight swatches on the sheet. Test how finer sampling changes the point count while the piece positions stay fixed.",[
    ["grid",{vlines:18,hlines:18,margin:6,layer:2}],
    ["rectcollage",{minSize:80,maxSize:120,pieces:8,res:1.2,layout:"Align",check:true},[[0,0]],["gap",1,7,"Loop"]]
  ]],
  ["ripple_chain","Follow the last ring","Watch the last row fill. When rings become too dense the outer circles keep their places while the inner rings thin out.",[
    ["grid",{vlines:0,hlines:5,margin:21}],
    ["ripple_chain",{size:12,gap:1.2,drift:0,wave:0,vary:0,scatter:0,satellites:0,layer:3},[[0,0]],["birth",24,100,"End"]]
  ]],
  ["lsystem","Find the last complete generation","Each frame adds one rewrite to a branching plant. The counter shows the last complete generation if a rule grows too long.",[
    ["lsystem",{preset:"Custom",axiom:"F",rules:"F=F[+F]F[-F]F",angle:25,iter:5,browse:true,layer:4}]
  ]],
  ["colour_neighbours","Check neighbouring colours","Move the focus through a field of cells. Compare the coloured output with the links between neighbours that share a pen.",[
    ["adaptive_grid",{minCell:5,maxCell:36,radius:80,detail:84},[],["focusX",16,84,"Loop"]],
    ["colour_neighbours",{colors:3},[[0,0,1]]]
  ]]
]);

// Separate the two branches visually and avoid stacking a long chain of
// modifiers on top of each other in the editor.
export const reliabilityExamples = examples.map(lesson=>({
  ...lesson,
  make(defaults) {
    const project=lesson.make(defaults);
    const positions=lesson.key==="wind" ? [[0,0],[0,1],[1,1],[2,0],[3,0],[4,0]] : null;
    project.nodes.forEach((node,i)=>{
      const [col,row]=positions?.[i] ?? [i,0];
      node.x=32+col*344;
      node.y=28+row*540;
    });
    return project;
  }
}));
