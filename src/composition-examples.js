import {studyExamples} from "./study-examples.js";

const sweep=["phase",0,360,"Saw"];
const stones=["stone",{count:3,size:24,shade:false,margin:36,seed:42}];
const weave=["grid",{wave:0.65,vlines:48,hlines:54,margin:6,layer:4}];
const cable={startMode:"Paired edges",pairing:"Shuffle",count:12,penPer:true,margin:18};
const cut={pieces:12,minSize:26,maxSize:62,layout:"Align",res:0.4,gap:3,check:true};

export const compositionExamples=studyExamples("Composition",[
  ["scatter","Gather a field of circles","Pull a dotted field into a whirlpool. The space between circles changes while each circle keeps its shape.",[
    ["polkadots",{spacing:9,size:2,margin:19,layer:4}],
    ["scatter",{mode:"Uniform",offset:0,rot:0,swirl:64,radius:98,check:true},[[0,0]],["pull",5,94,"Loop"]]
  ]],
  ["rectcollage","Cut a paper mosaic","Set fragments of a woven grid into rows. Follow the fibres at each edge as the cut grows rougher.",[
    weave,["rectcollage",{...cut,material:"Paper",distribution:"Large"},[[0,0]],["fray",0,7,"Loop"]]
  ]],
  ["zen_garden","Open the rake marks","Move a gap along each contour while the comb and stone outlines stay in place.",[
    stones,["zen_garden",{rake:"Waves",spacing:3.6,tines:2,rings:7,arc:72,check:true},[[0,0]],sweep]
  ]],
  ["cables","Pair opposite edges","Follow one coloured cable from left to right. The wave travels while both ports hold still.",[
    ["cables",{...cable,waviness:0.8,wscale:1.2,check:true},[],sweep]
  ]],
  ["snarl","Tighten the last loop","Pull the finishing end of each strand into a knot. A second pen traces the original cores.",[
    ["snarl",{strands:5,length:700,clumps:2,clumpsize:43,clumppen:"On",end:"Finish",check:true},[],["cinch",0,100,"End"]]
  ]],
  ["colour_scribble","Give each gesture a pen","Alternate two colours of arcs and two colours of hatching. Rotate the marks on the same river of starting points.",[
    ["colour_scribble",{layout:"River",bundles:65,density:8,order:"By gesture",arcs:"1 3",hatch:"2 4",colours:4,check:true},[],["turn",-80,80,"Loop"]]
  ]],
  ["radial_burst","Spin a crown of rays","Send a sequence of long and short sectors around a steady inner ring. The individual rays keep their bearings.",[
    ["radial_burst",{innerR:17,spacing:1.7,waveform:"Sine",waveAmp:0.35,wobble:0.05,edgeVar:0.1,margin:17,
      sectors:"100 25 86 55 95 20 65 34 92 48",layer:6,check:true},[],sweep]
  ]],
  ["ripple_chain","Start a wave in stages","Wake the rows one at a time. Watch each row fill from its first point to its last.",[
    ["grid",{vlines:0,hlines:5,margin:23,wave:0.35}],
    ["ripple_chain",{size:10,vary:0.25,drift:0.1,gap:1.1,scatter:0,satellites:0,delay:55,check:0.4,layer:4},[[0,0]],["birth",12,100,"End"]]
  ]],
  ["wells","Split the field","Use three stone outlines as separate centres of attraction. Watch neighbouring circles choose different destinations.",[
    ["polkadots",{spacing:8,size:2.5,margin:24,layer:1}],stones,
    ["scatter",{offset:0,rot:0,pull:72,radius:80,check:true},[[0,0],[1,1]],["swirl",-55,55,"Loop"]]
  ],"Stone + Scatter"],
  ["fabric","Fold a torn grid into swatches","Tear the weave first. Make a second cut with a regular serrated edge and open the gutters between the pieces.",[
    weave,["torn",{fling:0,chaos:0,gape:6,width:24,detail:0.8},[[0,0]]],
    ["rectcollage",{...cut,material:"Pinking",fray:3.5,seed:11},[[1,0]],["gap",0,10,"Loop"]]
  ],"Torn + Rect Collage"],
  ["halos","Release the stone halos","Take only the ring contours from the garden. Lift them away from the unchanged background rake.",[
    stones,["zen_garden",{rings:8,spacing:2.4,arc:84,phase:80,layer:4},[[0,0]]],
    ["scatter",{mode:"Uniform",rot:0,offset:0,radius:90,swirl:18},[[1,0,1]],["pull",0,58,"Loop"]]
  ],"Zen Garden + Scatter"],
  ["strings","Thread beads on cables","Replace three crossing cables with rings. Give each string a different start time and compare the places where rings nearly touch.",[
    ["cables",{...cable,count:3,penPer:false,pairing:"Reverse",margin:25,waviness:0.8}],
    ["ripple_chain",{size:8,spacing:1.1,gap:1,delay:36,check:0.35,layer:7},[[0,0]],["birth",32,100,"End"]]
  ],"Cables + Ripple Chain"]
]);
