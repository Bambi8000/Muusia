import {studyExamples} from "./study-examples.js";

const studies=[
  ["girih","Follow a woven star","Trace a strand through neighbouring hexagons. Open a small gap wherever the strand passes underneath.",
    {weave:true,joins:true,cell:30,angle:52},["under",0,3,"Loop"]],
  ["tiles","Paint a second shape","Paint a map of stars and circles, then slide it across the sheet one column at a time.",
    {shape:"Star",other:"Circle",paint:true,cols:12,rows:9,grid:6,cells:["001100","011110","110011","110011","011110","001100"],sizeX:94,sizeY:85,overhang:true,clipCell:true},["mapShift",0,5,"End"]],
  ["plaid","Weave in perspective","Follow the warp and weft on two tilted planes. Each family has its own gap measured on paper.",
    {weave:true,warpGap:1.2,weftGap:2.4,grids:2,bands:1,cellmin:9,cellmax:12,wobble:0,dropout:0,penper:true,densityGuide:true},["yaw",4,63,"Loop"]],
  ["linezones","Carry a dash across zones","Set the origin of the line and dash grids on paper. Watch the same beat continue in neighbouring panels.",
    {anchor:true,legend:true,zones:12,gap:1.5,pitch:2,cell:3,frame:1,solidP:0,ditherP:0.85,diag:0.15},["offset",0,360,"Saw"]],
  ["broken_grid","Break a grid in waves","Let the break move across the page. A seeded set of cells keeps all four sides as the rest dissolve.",
    {cell:6,preserve:15,doubles:0.35,doubleGap:0.7,check:true},["fracture",0,100,"End"]],
  ["chain","Repeat three link sizes","Wrap a repeating size sequence around a ring. Tilt the links and check which openings become obscured.",
    {layout:"Ring",links:12,size:31,band:19,series:"1 0.72 1.15",overlap:28,rot:0,check:true},["tilt",15,68,"Loop"]],
  ["dazzle","Separate stripe directions","Give adjacent patches different stripe angles, then rotate the palette together.",
    {patches:24,spacing:2,blank:0.1,cross:0,wavy:0,avoid:35,check:true},["turn",0,180,"Saw"]],
  ["dice_pips","Arrange a custom face","Drag individual pips to make a constellation. Watch the fill tighten as the dots get smaller.",
    {mode:"Custom",size:116,points:[[.1,.2],[.4,.15],[.89,.12],[.43,.46],[.71,.51],[.17,.77],[.65,.88]],fill:"Spiral",fillPitch:0.65,checkFill:true,pen:6},["pipSize",7,20,"Loop"]],
  ["clockface","Pass the accent pen","Move a second pen around a dial. An hour baton and its following minute ticks travel together as a colour group.",
    {highlight:true,accent:2,check:true,diameter:126,minTick:6,rim:true,wid:6,quarterScale:1.2},["phase",0,360,"Saw"]],
  ["fmrose","Keep a frequency ratio","Scale the carrier and modulator together. Four concentric rings make the change in symmetry easy to see.",
    {ratio:true,fc:3,fm:2,depth:0.45,index:1.6,rings:4,pens:2,showClose:true},["multiple",1,6,"End"]],
  ["mini_squares","Grow nested generations","Fill a fixed mosaic one generation at a time, leaving a minimum pen clearance between successive outlines.",
    {cell:8,nest:3,nestp:1,neststyle:"Mixed",density:0.9,spread:"Full",gap:0.8,clearance:0.65,coverage:true},["generation",0,3,"End"]],
  ["nested_circles","Breathe between rings","Change the spacing towards the centre of each disc. The outer step stays fixed as the inner rings gather and spread.",
    {count:3,spread:28,radius:36,spacing:2.4,measure:true},["inner",35,210,"Loop"]],
  ["op_tunnel","Build a tunnel in layers","Reveal one layer after another. A pen clearance limit removes crowded fill strokes near the vanishing point.",
    {fillStep:0.4,clearance:0.65,edgeGap:4,glitches:0,irregular:0.15,layer:0},["layers",3,36,"End"]],
  ["pins","Sort colours by length","Read short and long pins as different colours. Compare the overlap marks as the rows turn into a scattered field.",
    {pins:78,headPens:4,headSize:5.5,length:26,lenVar:0.7,order:true,overlaps:true},["chaos",0,1,"End"]],
  ["retromesh","Lower the horizon","Sweep a horizontal cut through a projected mesh. The camera stays still while the upper lines disappear.",
    {mode:"Hourglass",rings:18,spokes:26,size:128,measure:true,rx:22},["cut",0,85,"End"]],
  ["sand_line_hatch","Bias the grains","Draw rows of short, uneven marks. Compare the number of pen lifts as variation increases.",
    {profile:"Short bias",lines:58,grain_len:3,density:0.8,lifts:true,margin:16},["variation",0,90,"End"]],
  ["volcano","Move the crater","Slide a crater across its base. Look for tight groups of projected contour lines on the steeper flank.",
    {render:"Rings",size:66,crater:17,spacing:2,rough:0.08,flDepth:0.15,near:0.5},["ecc",-70,70,"End"]]
];

export const geometryExamples=studyExamples("Geometry",studies.map(
  ([key,title,text,params,motion])=>[key,title,text,[[key,params,[],motion]]]
));
