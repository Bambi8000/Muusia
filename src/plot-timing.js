// Read only Muusia's own ordinary pen/needle output. This is a feed-rate
// estimate, not a simulator of Klipper macros, acceleration or homing.
const fields=Object.fromEntries(["X","Y","Z","F","P"].map(k=>[k,new RegExp("(?:^|\\s)"+k+"(-?[\\d.]+)","i")]));
export function plotTiming(text,prof,changeSeconds=0,serviceSeconds=0) {
  if(!text || !text.startsWith("; Muusia v") || text.includes("export blocked"))
    return {error:text?.split("\n").slice(0,2).join(" ") || "No machine estimate available."};
  const lines=text.split("\n");
  const start=lines.findIndex(l=>l.includes("pen up (servo)") || l.includes("pen up (bed-Z)"));
  if(start<0 || lines.at(-1)!=="; done") return {error:"Use the dedicated tool time estimate."};
  const end=lines.length-1-String(prof.endG||"").split("\n").filter(l=>l.trim()).length;
  const seconds={draw:0,travel:0,lift:0,settle:0,change:0,service:0,return:0};
  const events={changes:0,pauses:0,dips:0};
  const distance={draw:0,travel:0,service:0,return:0};
  let x=0,y=0,z=null,inService=false,park,feed=prof.feedTravel,partialReturn=false;
  for(let i=start;i<lines.length-1;i++) {
    const line=lines[i],code=line.split(";")[0].trim();
    if(i<end) {
      if(line==="; --- dip ---") {inService=true;events.dips++;}
      if(line==="; --- maintenance pause ---") inService=true;
      if(line==="; --- dip done ---" || line==="; --- resume ---") inService=false;
      if(line.includes(" ; CHANGE PEN ->") || line.includes(" ; TRAVEL STOP — PEN CHANGE:")) events.changes++;
      else if(/; (MAINTENANCE:|TRAVEL STOP:)/.test(line)) events.pauses++;
      if(code.startsWith("SAVE_GCODE_STATE NAME=maint")) park=[x,y];
      if(code.startsWith("RESTORE_GCODE_STATE NAME=maint") && park) {
        const d=Math.hypot(x-park[0],y-park[1]);
        seconds.service+=60*d/prof.feedTravel; distance.service+=d;
        [x,y]=park;
      }
    }
    if(!code) continue;
    if(i>=end && /^G91\b/i.test(code)) {partialReturn=true;break;}
    const field=key=>{
      const match=code.match(fields[key]);
      return match?Number(match[1]):undefined;
    };
    if(/^G4\b/i.test(code)) {
      seconds[i>=end?"return":inService?"service":"settle"]+=(field("P")??0)/1000;
      continue;
    }
    if(!/^G[01]\b/i.test(code)) {
      if(i>=end && !/^(G90|M400)\b/i.test(code)) partialReturn=true;
      continue;
    }
    const nx=field("X")??x,ny=field("Y")??y,nz=field("Z")??z;
    feed=field("F")??feed;
    if(!Number.isFinite(feed)||feed<=0) return {error:"Invalid movement feed."};
    const xy=Math.hypot(nx-x,ny-y);
    const kind=i>=end?"return":inService?"service":/^G0\b/i.test(code)?"travel":xy?"draw":"lift";
    if(kind!=="lift") distance[kind]+=xy;
    seconds[kind]+=60*Math.hypot(xy,z==null?0:nz-z)/feed;
    x=nx;y=ny;z=nz;
  }
  return withWaits({seconds,events,distance,partialReturn},changeSeconds,serviceSeconds);
}

export function withWaits({seconds:base,events,distance,partialReturn},changeSeconds,serviceSeconds) {
  const seconds={...base};
  seconds.change=events.changes*changeSeconds;
  seconds.service+=events.pauses*serviceSeconds;
  const total=Object.values(seconds).reduce((a,b)=>a+b,0);
  if(!Number.isFinite(total)||total<0) return {error:"Invalid duration."};
  return {total,seconds,events,distance,changeSeconds,serviceSeconds,partialReturn};
}
