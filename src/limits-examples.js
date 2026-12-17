import {studyExamples} from "./study-examples.js";

// Frozen vector documents, just like a saved SVG Batch project. No file picker needed.
function leaves(){
  return ["Birch","Ash","Willow"].map((name,i)=>({
    name:name+".svg",mm:1,bbox:{x:0,y:0,w:40,h:40},
    paths:[
      {layer:0,closed:true,pts:[[0,40],[1,20],[6+i*4,7],[20,1],[40,0],[39,20],[34-i*4,33],[20,39]]},
      {layer:2,closed:false,pts:[[0,40],[40,0]]},
      ...Array.from({length:3+i},(_,j)=>{
        const x=10+j*5;
        return {layer:2,closed:false,pts:[[x-5,40-x-7],[x,40-x],[x+7,40-x+5]]};
      })
    ]
  }));
}

export const limitsExamples=studyExamples("Drawing checks",[
  ["explosion","Move strokes with pressure","The vertical strokes carry Brush Z. Compare Merge and Explosion as the grid opens. Only the positions change.",[
    ["grid",{hlines:9,vlines:0,margin:30}],
    ["grid",{hlines:0,vlines:13,margin:30,layer:2}],
    ["brush_z",{period:18,noiseAmt:0},[[1,0]]],
    ["merge",{},[[0,0],[2,1]]],
    ["explosion",{cx:105,cy:80,zw:108,falloff:"Uniform",spread:24},[[3,0]],["strength",0,21,"Loop"]]
  ]],
  ["blobrings","Keep every ring","Watch the islands breathe. Increase Ring pitch to make a dense drawing fit the point limit on all three outputs.",[
    ["blobrings",{count:18,size:13,pitch:1.6,spacing:2,solid:0,weight:.25,breath:40,connectors:1,lag:24,seed:34},[],["phase",0,360,"Saw"]]
  ]],
  ["shape_packing","Count whole motifs","Grow a field of woven squares. Read Reduced for the number placed and try a smaller Largest size to fit more.",[
    ["grid",{hlines:6,vlines:6,margin:40,wave:.7,layer:1,res:4}],
    ["shape_packing",{count:30,rotate:45,vary:30,gap:2},[[0,0]],["size",12,40,"End"]]
  ]],
  ["seamless_tile","Follow the seam","Watch the lines wrap through a mirrored repeat. Switch Drawing to Single unit for a full-size master.",[
    ["grid",{hlines:8,vlines:5,margin:25,wave:.65,res:3,layer:2}],
    ["seamless_tile",{repeat:"Mirror",width:36,height:28,shiftY:5,scale:112},[[0,0]],["shiftX",-18,18,"End"]]
  ]],
  ["svg_batch","Fit a sheet of leaves","Three embedded SVG designs share two pages. Follow the cell corners as the gap grows. Try a wider cell to see Overflow.",[
    ["svg_batch",{cols:3,rows:2,cellW:50,cellH:54,copies:3,marks:true,labelPen:1},[],["gap",2,14,"Loop"]]
  ]]
]).map(lesson=>({...lesson,make(defaults){
  const root=lesson.make(defaults);
  root.tutorial=lesson.desc;
  if(lesson.key==="svg_batch")root.nodes[0].data={svg:{kind:"svg-batch",files:leaves()}};
  if(lesson.key==="explosion"){
    const positions=[[24,24],[24,554],[350,554],[676,24],[1002,24]];
    for(const [i,n] of root.nodes.entries())[n.x,n.y]=positions[i];
  }
  return root;
}}));
