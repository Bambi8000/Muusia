import {studyExamples} from "./study-examples.js";

const line=(from,to,layer=0)=>["drawn_path",{points:[[from/210,.5],[to/210,.5]],smoothness:0,margin:0,layer}];
const lessons=studyExamples("Paper and timing",[
  ["bleed","Keep a deliberate bleed","Open Plot check on Move / Scale. The right edge extends 2 mm past the sheet. Compare bleed, shift and crop.",[
    ["grid",{hlines:7,vlines:6,margin:12,layer:0}],
    ["move_scale",{dx:14},[[0,0]]]
  ]],
  ["width","Measure a fine stroke","Compare a short 0.4 mm stroke with the line width saved for pen slot 0. The separate Test Card is for recording a real measurement.",[
    ["testcard",{tests:["Line spacing","Line weight sweep"],cols:2,cell:58,layer:0}],
    ["grid",{hlines:2,vlines:2,margin:32}],
    line(104.8,105.2),
    ["merge",{},[[1,0],[2,1]]]
  ]],
  ["retrace","Trace a line twice","The shorter line returns over 60 mm of the first line. Inspect the combined output and compare a second pen slot.",[
    line(35,175),line(135,75),["merge",{},[[0,0],[1,1]]]
  ]],
  ["short","Check a short route","One 100 mm stroke isolates travel, contact and return. Open Plot check and compare the time components.",[
    line(55,155)
  ]],
  ["long","Count the lifts","The grid makes 40 separate strokes. Compare the long route with the one-line test using the same profile.",[
    ["grid",{hlines:40,vlines:0,margin:20,res:4}]
  ]],
  ["service","Budget two pen passes","Two pens share a grid. Inspect Travel Stop and compare manual wait times without sending any commands.",[
    ["grid",{hlines:4,vlines:0,margin:25,layer:0}],
    ["grid",{hlines:0,vlines:5,margin:25,layer:2}],
    ["merge",{},[[0,0],[1,1]]],
    ["travelstop",{every:250,split:true},[[2,0]]]
  ]],
  ["needle","Read a stationary operation","Inspect Needle Test in preview only. The identical XY samples carry depth and must stay together. Review the separate machine test records.",[
    ["needletest",{depthSteps:2,spacingSteps:2,dots:20}]
  ]]
]);
export const paperExamples=lessons.map(lesson=>({
  ...lesson,frames:1,
  make(defaults) {
    const root=lesson.make(defaults);
    root.tutorial=lesson.desc;
    for(const [i,n] of root.nodes.entries()) {
      n.x=30+330*(i%3);
      n.y=i<3?26:640;
      if(i===3) n.x=690;
      if(lesson.key==="width" && i===0) n.collapsed=true;
    }
    return root;
  }
}));
