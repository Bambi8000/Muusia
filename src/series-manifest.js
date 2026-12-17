// A replay file is a recipe for a project already open in Muusia. Never load
// code, device commands, file names or controller input from the manifest.
const canonical = data => JSON.stringify(data,(_,v)=>
  v && typeof v==="object" && !Array.isArray(v)
    ? Object.fromEntries(Object.keys(v).sort().map(key=>[key,v[key]])) : v);
async function digest(text) {
  if (!globalThis.crypto?.subtle) throw Error("Replay checks need a local file, localhost or HTTPS.");
  const hash=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(text));
  return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,"0")).join("");
}

export function readReplay(manifest) {
  const r=manifest?.replay;
  if(r?.version!==1 || !["svg","dxf","gcode"].includes(r.kind) ||
     ![r.byPen,r.optimize,r.preserve].every(v=>typeof v==="boolean") ||
     manifest.format!==(r.byPen?"muusia-pen-passes":"muusia-frames") ||
     !Array.isArray(r.files)) throw Error("Choose a Muusia animation manifest with replay enabled.");
  return r;
}

export async function replaySettings(request,kind,appVersion,profile,project,expected) {
  const {root,ctx,stack,id,port,byPen,optimize,preserve,pens}=request;
  const seeds=[],takes=[];
  async function collect(level,path) {
    for(const n of level.nodes) {
      const address=[...path,n.id];
      if(n.type==="group") await collect(n.data,address);
      for(const [key,value] of Object.entries(n.params || {}))
        if(/seed/i.test(key) && Number.isFinite(value)) seeds.push({address,key,value});
      if(n.type==="ctrl" && n.take?.play) takes.push({address,layout:n.take.layout,
        samples:n.take.frames.length,sha256:await digest(canonical(n.take.frames))});
    }
  }
  await collect(root,[]);
  // Test observations have no effect on motion or output bytes.
  const operatingProfile={...profile};
  delete operatingProfile.plotChecks;
  const settings={version:1,appVersion,kind,byPen,optimize,preserve,project,
    stack,outputNode:id,outputPort:port,canvasMm:{W:ctx.W,H:ctx.H},
    sourceFrameIndices:Array.from({length:ctx.frameCount},(_,i)=>i),
    seeds,takes,pens:pens.map(({name,c},slot)=>({slot,name,colour:c})),
    machineSha256:await digest(canonical(kind==="gcode"?operatingProfile:ctx.machine)),
    graphSha256:await digest(canonical(root))};
  if(expected) {
    const saved=readReplay(expected);
    for(const key of Object.keys(settings)) if(canonical(saved[key])!==canonical(settings[key]))
      throw Error("Replay mismatch · "+key+". Open the original project and select the recorded output.");
  }
  return settings;
}

// Hash each real serialized member in final print order. Keep the existing
// pen manifest (including null passes) readable by older tools.
export async function sealBatch(files,settings,expected) {
  const entry=files.find(f=>f.name==="manifest.json");
  const manifest=entry ? JSON.parse(entry.text) : {format:"muusia-frames",version:1};
  const members=[];
  for(const file of files) {
    if(file===entry) continue;
    members.push({name:file.name,sha256:await digest(file.text)});
  }
  manifest.replay={...settings,files:members};
  if(expected && canonical(expected)!==canonical(manifest))
    throw Error("Replay mismatch · file contents or print order changed. No archive created.");
  const text=JSON.stringify(manifest,null,2)+"\n";
  if(entry) entry.text=text;
  else files.push({name:"manifest.json",text});
  return files;
}
