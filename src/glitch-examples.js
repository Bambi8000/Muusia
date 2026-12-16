import { studyExamples } from "./study-examples.js";

const rows = (n=31) => ["grid",{vlines:0,hlines:n,margin:22,res:1}];
const petals = (m,rings) => ["superformula",{m,rings,n1:2.1,n2:7,n3:7,margin:23}];
const weave = ["lissajous",{fx:5,fy:6,turns:1,margin:24,layer:0}];
const effect = (type,params,motion) => [type,params,[[0,0]],motion];

export const glitchExamples = studyExamples("Glitch",[
  ["glitch","Protect a moving window","Move a circular window through broken lines. The strokes inside it keep their original position.",
    [rows(50),effect("glitch",{amount:64,amp:5,skip:35,lock:28,cx:50,ghost:true},["cy",25,75,"Loop"])]],
  ["glitch3d","Delay the relief","Give near and far parts of a projected drawing different timing. A second pen traces a displaced echo.",
    [rows(42),effect("glitch3d",{delay:235,glitch:0.5,relief:0.75,split:true,splitPen:6,overlap:true,scale:70})]],
  ["glitch_loom","Unpick the fabric","Break a looping line into displaced rows and loose ends, then export each group independently.",
    [weave,effect("glitch_loom",{pitch:8,shift:12,fray:0.44,fray_len:9,gap:1.2},["shift",2,18,"Loop"])]],
  ["flash_distort","Repeat a strip rhythm","Slide cut sections of a rosette to a repeating six-beat pattern. Inspect which strokes close each slice.",
    [petals(7,12),effect("flash_distort",{angle:18,segs:22,widthMode:"Uniform",shiftMode:"Rhythm",shift:12,rhythm:"1 0 -1 0 0.6 -0.6",closures:true},["phase",0,360,"Saw"])]],
  ["cellular_mosaic","Stitch neighbouring cells","Pair fragments along one axis and watch the seams close as their offsets converge.",
    [["nested_circles",{count:3,spacing:2.6,radius:36,spread:22}],effect("cellular_mosaic",{scale:15,shatter:12,pair:"Across",measure:true},["link",0,100,"End"])]],
  ["origami_glitch_fold","Keep the fold history","Fold one family of lines three times. Draw the earlier stages alongside the last fold.",
    [rows(17),effect("origami_glitch_fold",{passes:3,turn:54,alternate:true,angle:24,distortion:0.05,history:true,offset:8},["turn",32,79,"Loop"])]],
  ["torn","Open a diagonal tear","Run a tear through a set of rings. Preview each side separately without adding a stroke along the cut.",
    [petals(3,19),effect("torn",{progress:100,angle:-26,width:23,detail:0.8,fling:22,gape:6,ragged:0.8,measure:true},["progress",0,100,"End"])]],
  ["smear","Feather an edge","Stretch a curve into vertical streaks. Shorten the strokes near the two ends of the edge.",
    [["lissajous",{fx:9,fy:10,turns:1,margin:21,layer:6}],effect("smear",{zx:26,zy:54,zw:158,zh:58,edge:"Top",mode:"Vertical"},["taper",0,100,"Loop"])]],
  ["magnet","Balance two poles","Bend a grid around two poles. Let the second pole pass from attraction to repulsion.",
    [["grid",{vlines:33,hlines:23,margin:18,res:1}],effect("magnet",{second:true,px:73,py:80,x2:137,y2:80,radius:68,strength:22,neutral:true},["power",-19,26,"End"])]],
  ["tangle","Unwind from the outside","Release a tangle at its edges while the centre remains distorted. Compare crossings as it clears.",
    [rows(26),effect("tangle",{shape:"Circle",cx:105,cy:80,zw:116,strength:27,scale:0.085,countCross:true},["unwind",0,100,"End"])]],
  ["squiggle","Synchronise stepped waves","Apply one sequence of heights to many curves and align the beats on the paper.",
    [["zigzag",{wave:"Sine",rows:16,period:52,amp:4,margin:21}],effect("squiggle",{mode:"Rhythm",amp:3.2,period:9,rhythm:"1 0 -1 0 0.4 -0.4",lock:"Paper X"},["phase",0,360,"Saw"])]],
  ["stripediscs","Lock the stripe phase","Centre the same stripe pattern in every disc, then move it one spacing over a complete cycle.",
    [["stripediscs",{sync:true,cols:4,rows:3,spacing:3.3,radius:18,radVar:0.14,penMode:"Disc pen",penDisc:6,stepA:-36,gap:0.8,tips:5},[],["phase",0,360,"Saw"]]]],
  ["barbed_wire","Leave corners clear","Place small star motifs along a zigzag. Thin out crowded bends without shifting the rest of the pattern.",
    [["zigzag",{rows:5,amp:7,period:30,margin:22}],effect("barbed_wire",{spacing:8,twist:8,length:3.2,bounds:true,bendLimit:48,vary:0.25},["length",1.3,5.6,"Loop"])]],
]);
