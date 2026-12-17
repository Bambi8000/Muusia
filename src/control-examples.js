import { studyExamples } from "./study-examples.js";
import { createSurfaceSession } from "./surface-session.js";
import { lessonPdf } from "./lesson-pdf.js";

function threePapers(nodeId) {
  const session=createSurfaceSession();
  return {...session,mode:"freeform",widthMm:240,heightMm:160,
    source:{...session.source,nodeId},
    strips:session.strips.slice(0,3).map((paper,i)=>({...paper,
      centerXmm:40+80*i,centerYmm:80,lengthMm:160,contentMode:"independent"}))};
}

const lessons = studyExamples("Controls and sources",[
  ["pdfimport","A nib and a bitmap","Page 1 contains four pen paths. Change Page to 2 to see why a bitmap has no vector output.",[
    ["pdfimport",{filename:"nib-and-bitmap.pdf",margin:20,layer:3}]
  ]],
  ["surfacecontext","Start on paper two","Open Surface Composer with Grid selected. Each independent paper adds six rows. The canvas alone shows the first paper.",[
    ["surfacecontext",{}],
    ["matem",{op:"A × B",b:6},[[0,0]]],
    ["grid",{vlines:4,margin:12,layer:2},[[1,"p:hlines"]]]
  ]],
  ["thermal_text","A receipt in Finnish","Download a receipt with text above and below the drawing. Select the separate Receipt ASCII card to compare native character art.",[
    ["grid",{hlines:7,vlines:10,margin:12,wave:.7}],
    ["thermal_text",{text:"PÄIVÄ |YÖ",page:"2 · PC850 Multilingual",align:"Center",bold:true},[[0,0]]],
    ["receiptascii",{cols:28,pattern:"Waves",characters:"01+-"}],
    ["thermal_text",{text:"Kiitos käynnistä!",page:"2 · PC850 Multilingual",position:"After"},[[1,0]]]
  ]],
  ["lathe","Move the paper centre","Change the canvas size. The lathe follows its centre. Turn Fit canvas off to use the saved manual position.",[
    ["lathe",{height:86,rings:38,px:68,py:70,mode:"Both"},[],["depth",6,23,"Loop"]]
  ]],
  ["grid","Which value wins?","The Frame rotation drives Grid margin. On frame 6 the wire exceeds 60 mm. Disconnect it to reveal the keyframes.",[
    ["frame",{}],
    ["grid",{vlines:15,hlines:12,margin:10,layer:3},[[0,"p:margin",4]],["margin",10,35,"Loop"]]
  ]],
  ["slice_raster","Behind a closed panel","Expand Parameter sources. The first slice keeps its custom pitch even when Advanced slice settings is closed.",[
    ["slice_raster",{source:"Tone study",pitch1:4.5,advanced:false,margin:16}]
  ]]
]);

export const controlExamples = lessons.map(lesson=>({
  ...lesson,
  frames:["grid","lathe"].includes(lesson.key) ? 24 : 1,
  canvas:["surfacecontext","thermal_text"].includes(lesson.key) ? {W:80,H:160} : lesson.canvas,
  make(defaults) {
    const project=lesson.make(defaults);
    project.nodes.forEach((node,i)=>{
      node.x=32+i*350;
      node.y=28;
      if (node.type==="pdfimport") node.data={svg:structuredClone(lessonPdf)};
      if (node.type==="receiptascii") {node.x=32; node.y=530;}
      if (node.id===9004) node.x=732;
    });
    if (lesson.key==="surfacecontext") project.surface=threePapers(project.outputId);
    project.tutorial=lesson.desc;
    return project;
  }
}));
