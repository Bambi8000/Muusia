// Help and Learn build the same editable graphs. Input pairs refer to earlier
// node indexes and destination pin numbers. Port 0 stays the drawing output.
const field = (mode, angle=0, motion=["phase",0,360,"Saw"]) =>
  ["vector_field",{mode,angle,spacing:9},[],motion];

export const organicExamples = [
  ["fur","Brush a figure eight","Bend fine strokes along a looping spine. The same wave passes through both halves.",
    [["lissajous",{fx:1,fy:2,turns:1,margin:31,layer:0}], field("Waves"),
     ["fur",{brush:58,tip:70,fieldMix:45,spacing:1.6,length:15,angJit:9,keepCol:false,layer:6},[[0,0],[1,1]]]]],
  ["hairs","Comb a vortex","Guide a field of separate hairs around a moving centre. Check where their tips gather.",
    [field("Vortex",0,["cx",30,70,"Loop"]),
     ["hairs",{count:850,margin:17,length:12,curl:0.32,droop:0.05,tipGap:0.6,fieldMix:96},[[0,2]]]]],
  ["grid_hairs","Carry a wave across cells","Turn a single wave through a grid without crossing the white borders.",
    [field("Waves",15),["grid_hairs",{pattern:"Tufts",cellW:14,cellH:14,count:13,length:155,bend:0.21,fieldMix:100,gap:1.2,colours:2},[[0,1]]]]],
  ["smoke","Bend a ribbon of smoke","Combine a steady upward guide with a moving smoke ribbon. Compare wind and turbulence.",
    [field("Waves",-90,null),["smoke",{streams:2,filaments:7,turb:0.94,fieldMix:45,width:14},[[0,1]],["drift",0,1.5,"End"]]]],
  ["myco_net","Join a root network","Bring searching tips into contact with older branches. Give late forks their own pen.",
    [field("Vortex",15,null),["myco_net",{join:1.1,spawn:15,hyphae:15,step:1.2,branching:0.04,agePens:true,youngPen:6,fieldMix:7,margin:14},[[0,1]],["length",25,90,"End"]]]],
  ["myceliumfill","Feed a network","Use a small closed curve as a nutrient map and watch the filaments swell around it.",
    [["lissajous",{fx:3,fy:4,turns:1,margin:25,layer:0}],["lissajous",{fx:1,fy:1,turns:1,margin:48}],
     field("Waves",15,null),
     ["myceliumfill",{strands:3,width:4,feed:155,radius:19,layer:6,boost:0.4,fieldMix:55},[[0,0],[1,1],[2,2]],["growth",25,100,"End"]]]],
  ["mold","Stagger the colonies","Start the colonies one after another. Follow the leading edge and the slower speckled interior.",
    [["mold",{mode:"Mold",motion:"Manual",stagger:64,spread:42,colonies:6,density:42,bands:7,seed:93},[],["growth",25,100,"End"]]]],
  ["spore_print","Collect a spore print","Sweep a sector of fine dust around a cap. Send only the dust to a second drawing.",
    [["spore_print",{size:60,dust:0.95,dustPen:6,start:270,gap:2.7},[],["deposit",10,100,"End"]]]],
  ["mushroom","Space gills along a rim","Trace a folded cap by surface distance. Compare the drawn gills while keeping the mesh fixed.",
    [["mushroom",{species:"Chanterelle",wavy:1,chaos:0.35,gillsp:2.1,size:93,pitch:21,arc:100},[],["arc",100,0,"Loop"]]]],
  ["blobrings","Breathe in sequence","Contract rings in a travelling pulse. Preserve the centres and let adjacent blobs take turns.",
    [["blobrings",{count:18,breath:50,lag:40,cluster:0.28,size:17,connectors:0},[],["phase",0,360,"Saw"]]]],
  ["ink_burst","Steer an ink burst","Gather the tendrils on one side of the centre, then rotate the direction of the splash.",
    [["ink_burst",{bias:75,tendrils:90,aspect:1,reach:0.44,blob:1.8},[],["direction",0,360,"Saw"]]]],
  ["lace","Weave two threads","Alternate two pens over and under each other. Leave a real opening at every crossing.",
    [["lace",{mode:"Braid",sectors:18,width:25,gap:2.4,second:6,detail:0.85},[],["phase",0,20,"Saw"]]]],
].map(([key,title,desc,steps])=>({
  key, name:"Organic · "+title, title, desc, frames:24, canvas:{W:210,H:160},
  make(defaults) {
    const edges=[];
    const nodes=steps.map(([type,params,wires=[],motion],i)=>{
      const id=9001+i;
      for (const [source,toPort] of wires)
        edges.push({id:"e"+(9101+edges.length),from:9001+source,fromPort:0,to:id,toPort});
      const [key,from,to,curve]=motion||[];
      return {id,type,x:35+(i===steps.length-1 && i ? 350 : 0),y:24+(i<steps.length-1 ? 540*i : 0),
        params:{...defaults(type),...params},
        ...(motion?{motion:{key,from,to,curve,cycles:1,phase:0}}:{})};
    });
    return {nodes,edges,outputId:nodes.at(-1).id};
  },
}));
