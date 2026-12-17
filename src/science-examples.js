import {studyExamples} from "./study-examples.js";

const turn=["phase",0,360,"Saw"];
const end=(key,from,to)=>[key,from,to,"End"];
const loop=(key,from,to)=>[key,from,to,"Loop"];
const study=(key,title,desc,params,motion)=>[key,title,desc,[[key,params,[],motion]]];

export const scienceExamples=studyExamples("Science",[
  study("galaxy","Wind three spiral arms","Give each arm its own speed. Follow one bright knot while the disc winds around a quieter core.",
    {stars:1150,twist:.8,bulge:16,armw:.09,pitch:72,persp:0,size:100,rates:"1 -1 2",clearance:.35,check:true},turn),
  study("gravity_cascade","Reverse a gravity well","Turn attraction into repulsion. Compare the tracks that stay on the page with those that escape.",
    {launch:"Spiral",orbits:32,pull:3,damping:.002,steps:450,custom:true,strengths:"4 3 6",focus:2,split:true,check:true},loop("gain",-4,12)),
  study("starchart","Accumulate observations","Build a star survey one exposure at a time on a fixed polar grid.",
    {hits:1800,gpen:8,hpen:1,band:2,rings:9,check:true},end("exposure",0,100)),
  study("asteroids","Cross the paper edge","Follow one spinning rock as it leaves the right edge and returns on the left.",
    {motion:true,rates:"1 -2 0 3",count:16,size:32,ship:false,bullets:0,check:true},turn),
  study("nanotubes","Turn nested shells","Look through three nested carbon cages. Two shells rotate around a stationary inner cage.",
    {type:"Onion C60",separate:true,atoms:true,atomR:.65,check:true},["twist",0,360,"Saw"]),
  study("randlines","Grow a weighted fan","Grow a field of strokes from fixed points. Three bearings compete for the same space.",
    {count:240,angles:"Weighted",directions:"-35 35 90",weights:"5 3 1",anchor:true,check:true},loop("length",3,56)),
  study("barcode","Repeat a width score","Read a rhythmic sequence of thick and thin bars. This is a decorative pattern.",
    {repeat:true,code:"1 1 4 2 1 3",gapMin:1.5,gapMax:1.5,fill:.45,hJit:.7,check:true},loop("unit",.5,2.4)),
  study("scan","Sweep a pulse train","Read a sampled pulse across a bank of traces. Compare the delayed rows against a stationary scale.",
    {source:"Samples",samples:"0 .1 0 -.1 0 .4 -1 1.5 -.6 .2 0 .1 0 -.1 .2 .9 -1 .3 -.1 .1 0 0",gain:1.25,lag:2,size:124,annPen:7,check:true},end("sweep",3,100)),
  study("tvnoise","Find the stuck pixels","Watch the snow refresh in small groups. Look for the same coloured cells in each frame.",
    {mode:"Patent TV",signal:"Snow",cell:2.6,hold:68,fault:3,faultPen:7,blackoutChance:0,density:.42,check:true,motion:"Manual"},end("manualFrame",0,23)),
  study("chipdie","Zoom into a chip","Follow one block into the wiring of a processor. Look for the coloured contacts before they leave the frame.",
    {colours:true,cycle:true,block:3,clearance:.5,density:42,size:138},end("zoom",1,5)),
  study("antenna","Rock a rooftop skyline","Drive the whole antenna row with one gust. Each mast stays attached to its roof anchor.",
    {wind:16,mast:59,baseY:78,spacing:27,size:23,heads:3,density:100,check:true},turn),
  study("cagedipole","Fan out the array","Keep the first row fixed while the other rows turn by increasing amounts.",
    {rows:5,perRow:3,wires:8,hoops:2,pitch:28,persp:.45,tolerance:.3},loop("stepAngle",-22,22)),
  study("duga","Separate the radar planes","Pull the aerials and reflector away from the support lattice to see how they line up.",
    {sections:"Low band",towersA:6,detail:"Light",pitchZ:24,wires:5,penDip:1,penScreen:7,pitch:-14,yaw:35,persp:.35,clean:true,check:true},loop("spread",0,95)),
  study("powerpole","Follow the wire sag","Send a rolling terrain profile under a row of wooden poles. The ends of each span follow the insulators.",
    {count:6,hill:33,yaw:74,pitch:4,sag:.16,check:true},turn),
  study("himmeli","Swing a straw mobile","Watch the threads and hanging diamonds share a single pivot. Follow the top knot through a full swing.",
    {model:"Chandelier",complexity:5,swing:25,check:true},turn),
  study("net","Choose the suspension points","Pin the top of a mesh at uneven intervals. Compare the short and long spans as it sags.",
    {pattern:"Triangle",cell:10,suspend:true,pins:"0 16 60 81 100",jit:.12,check:true},loop("sag",1,52)),
  study("origami","Draw each crease once","Construct a decorative fold diagram in order. Alternate two pens to distinguish mountains and valleys.",
    {seed:36,splits:42,folds:true,valley:7,check:true},end("progress",2,100)),
  study("roadmap","Grow a city from one block","Watch local streets spread from a selected block while the river and main routes stay in place.",
    {grow:true,block:14,tolerance:.8,empty:.1,spacing:3.7,roadPen:0,waterPen:1,highways:1},end("reach",2,100)),
  study("scaffolding","Erect a scaffold","Build from the ground up. Watch the braces and platforms arrive at each new level.",
    {lifts:12,bays:9,shape:"Stairs",vary:.45,tube:"Line",decks:"Alternate",deckPen:1,tolerance:.25},end("build",9,100)),
  study("tubes","Fork a tube in space","Turn a side branch around its parent spine and study which tube passes in front.",
    {tubes:2,branch:true,fork:38,colour:true,surface:"Mesh",density:2,longs:7,radius:11,seed:14},turn)
]);
