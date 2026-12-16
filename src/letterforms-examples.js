import {studyExamples} from "./study-examples.js";

const sweep=["phase",0,360,"Saw"];
const single=(type,params,motion)=>[[type,params,[],motion]];

export const letterformsExamples=studyExamples("Letterforms",[
  ["lattice_type","Align the crossbars","Watch one grid move through two lines of type. Keep the junction dots fixed as the bars slide past them.",
    single("lattice_type",{text:"RADIO|RATIO",size:48,shared:true,pitch:1.55,bars:.9,tracking:1.35,
      dots:"Outline",separate:true,barPen:7,dotPen:1,clearance:.5},sweep)],
  ["ribbontype","Bridge the letters","Turn the space between neighbouring letters into a band of parallel lines. Bend the links above and below the baseline.",
    single("ribbontype",{text:"loom",xh:38,spacing:.75,width:.34,gap:.7,baseline:.62,asc:1.65,
      join:true,penCycle:true,check:true},["bow",-48,48,"Loop"])],
  ["runes","Write a secret score","Encode a repeating refrain. Follow the first two symbols through the score, then compare them with the printable key.",
    single("runes",{mode:"Text",text:"AAMU ILTA|ILTA AAMU|AALTO MAA|MAA AALTO|AAMU ILTA",size:17,
      linesp:1.45,complexity:4,seed:3},["write",6,100,"End"])],
  ["scribbletype","Repeat a signature","Compare the two halves of a word. The same letter picks up the same coils, tremor and trailing flourish.",
    single("scribbletype",{text:"ECHO|ECHO",repeat:true,character:92,smode:"Glitch orbit",size:43,
      mess:.95,tails:1,clearance:1.2,track:1.08,loops:6},["legibility",.94,.08,"Loop"])],
  ["typegrating","Shift the whole screen","Move horizontal rules together over a stationary word. Inspect the spacing between its letters before the screen is applied.",
    single("typegrating",{text:"TIDE",gstyle:"Plain",size:44,sw:8,pitch:2.8,dir:"Horizontal",track:1.18,check:true},sweep)],
  ["fragments","Gather scattered strokes","Watch fragments slide back to the same letter skeletons. Try reversing the animation to pull the word apart again.",
    single("typegrating",{text:"FALL|RISE",gstyle:"Fragments",mode:"Break",dir:"Vertical",invert:true,
      size:40,sw:8,pitch:1.1,frag:.9,track:1.05,seed:17},["scatter",34,0,"End"]),"Type Grating · Fragments"],
  ["typerain","Set a rhythm for the rain","Read a repeating pattern of speeds. One column rests while its neighbours move in opposite directions.",
    single("typerain",{fall:true,rates:"1 2 0 -1 3",size:4.5,glyphs:"RAIN/",density:.63,runLen:6,
      bars:.18,slashes:.15,pens:3,check:true},sweep)],
  ["lichen","Erase a border","Follow a small colony as it joins its neighbours. The texture stays in place while the boundaries change.",
    single("lichen",{scale:18,detail:.85,pens:4,density:.9,check:true},["merge",0,96,"End"])],
  ["stencil","Fill letters with cracks","Use the separate crack network as ink inside three bold letters. Watch the pattern thin out as patches join.",[
    ["lettering",{text:"INK",size:65,weight:31,tracking:1.3,margin:15}],
    ["lichen",{scale:9,crackWidth:.72,crackPen:7,detail:0},[],["merge",0,88,"End"]],
    ["stencil",{all:true,res:.55,inset:.5},[[0,0],[1,1,1]]]
  ]],
  ["lettering","Catch rain in a word","Freeze a word as a mask and let rows of smaller letters drift through it at different speeds.",[
    ["lettering",{text:"SEA",size:67,weight:31,tracking:1.3,margin:16}],
    ["typerain",{fall:true,rates:"1 1 2 -1",direction:"Right",size:2.5,glyphs:"SEA",runLen:8,
      density:.85,gap:1,bars:0,slashes:0,pens:3},[[0,0]],sweep]
  ]]
]);
