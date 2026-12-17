import { studyExamples } from "./study-examples.js";

const grid = () => ["grid",{hlines:7,vlines:10,margin:30,layer:0,wave:.42}];
const shift = curve => ["move_scale",{},[[0,0]],["dx",-18,18,curve]];
const controller = () => ["ctrl",{layout:"Channels",count:1,source:"Manual",min:-20,max:20}];
const driven = () => ["move_scale",{},[[0,0],[1,"p:dx"]],["dx",-6,6,"End"]];

const lessons=studyExamples("Animation checks",[
  ["loop","Measure a return step","Run Check all frames on Move / Scale. The orbit closes even though the last drawing differs from the first.",[
    grid(),["move_scale",{motion:"Orbit",travelX:14,travelY:12,scaleSwing:0},[[0,0]]]
  ]],
  ["hold","Hold two poses","Check frames 6 and 7. The grid moves 36 mm in one step and holds each pose for six frames.",[
    grid(),shift("Hold")
  ]],
  ["end","Finish a movement","Check the final pose. The last frame reaches +18 mm and ends there.",[
    grid(),shift("End")
  ]],
  ["lock","Keep the orbit on paper","Check Fit to Canvas. Compare the saved series lock with Fit (contain), then calculate a new lock for the entire orbit.",[
    grid(),["move_scale",{motion:"Orbit",travelX:32,travelY:14,scaleSwing:0},[[0,0]]],
    ["fit_canvas",{mode:"Series lock",margin:12},[[1,0]]]
  ]],
  ["take","Find a drifting take","A five-sample Controller recording drives Move X. Check 12 frames, then 10. Only the second length fits whole takes.",[
    grid(),controller(),driven()
  ]],
  ["toggle","Watch a pen change","Check Merge. Frame Toggle changes the second grid’s pen without moving a single point. Compare 12 and 16 frames.",[
    grid(),["grid",{hlines:11,vlines:0,margin:36,wave:-.8,layer:0}],
    ["frame",{bangRate:"1/4"}],["merge",{},[[0,0],[1,1],[2,"p:penPer",6]]]
  ]],
  ["replay","Repeat two ink passes","Select Merge. Use All frames by pen and Include replay manifest. Export SVG, then replay manifest.json from the ZIP.",[
    grid(),controller(),driven(),
    ["grid",{hlines:13,vlines:0,margin:34,wave:-.7,layer:2}],
    ["jitter",{amp:3,seed:72},[[3,0]]],
    ["merge",{},[[2,0],[4,1]]]
  ]]
]);

export const timelineExamples=lessons.map(lesson=>({
  ...lesson,frames:12,
  make(defaults) {
    const root=lesson.make(defaults);
    root.tutorial=lesson.desc;
    for(const [i,n] of root.nodes.entries()) {
      if(n.type==="ctrl") {
        const samples=lesson.key==="take"?[-16,-8,0,8,16]:[-16,-4,12,16,4,-12];
        n.take={layout:"Channels:1",play:true,frames:samples.map(v=>[v])};
      }
      if(n.type==="fit_canvas") n.seriesFit={x:105,y:80,scale:186/214,margin:12};
      const [col,row]=lesson.key==="toggle"?[[0,0],[1,0],[0,1],[2,0]][i]:lesson.key==="replay"?[[0,0],[0,1],[1,0],[0,2],[1,2],[2,0]][i]:[i,0];
      n.x=30+col*344;
      n.y=24+row*610;
    }
    return root;
  }
}));
