import { needleExportError } from "./machine.js";

export function profileTests(prof) {
  if(prof.workflow==="svg-external") return [];
  if(prof.toolMode==="needle") return ["Needle Z"];
  if(prof.toolMode==="stamp" || prof.toolMode==="brush") return [];
  return [prof.zMode==="servo"?"Servo":"Bed Z","Pen change"];
}
export function profileIssues(prof) {
  if(!profileTests(prof).length) return [];
  const problems=[];
  if(![prof.workW,prof.workH,prof.feedDraw,prof.feedTravel].every(v=>Number.isFinite(v)&&v>0))
    problems.push("Check work area and feed rates.");
  if(![prof.originX,prof.originY,prof.penDelayUp,prof.penDelayDown].every(Number.isFinite) ||
     prof.penDelayDown<0 || prof.penDelayUp<0) problems.push("Check origin and settle times.");
  if(prof.toolMode==="needle") {
    const issue=needleExportError({paths:[]},prof);
    if(issue) problems.push(issue);
  } else if(prof.zMode==="servo") {
    if(!prof.servoName?.trim?.() || ![prof.servoUp,prof.servoDown].every(Number.isFinite) || prof.servoUp===prof.servoDown)
      problems.push("Check servo name and distinct up/down positions.");
  } else if(prof.zMode!=="bed" || ![prof.penUp,prof.penDown,prof.zFeed].every(Number.isFinite) ||
    prof.penUp<=prof.penDown || prof.zFeed<=0 || (prof.zHopOn && !(Number.isFinite(prof.zHop)&&prof.zHop>0)))
    problems.push("Check Bed Z contact, lift, hop and Z feed.");
  if(prof.maintOn && !(Number.isFinite(prof.maintEvery) && prof.maintEvery>0)) problems.push("Check the service interval.");
  if(prof.dipOn && !(Number.isFinite(prof.dipEvery) && prof.dipEvery>0)) problems.push("Check the dip interval.");
  return problems;
}

// Session IDs change on file import. Retain the operating settings and device
// identity, but never recursively copy a profile's history into a new entry.
export function settingsOf(prof) {
  return Object.fromEntries(Object.keys(prof).sort().filter(k=>k!=="plotChecks" && k!=="id").map(k=>[k,prof[k]]));
}
export function localDate() {
  const d=new Date();
  return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
}
const text=v=>typeof v==="string" && v.trim().length>0 && v.length<=200;
export const routeTests=["Short route","Long route","Dense lifts","Multiple pens"];
export function validRecord(r) {
  if(typeof r?.date!=="string" || !/^\d{4}-\d{2}-\d{2}$/.test(r.date) || r.date>localDate() ||
     !Number.isFinite(Date.parse(r.date)) || new Date(r.date).toISOString().slice(0,10)!==r.date ||
     !text(r.material) || !text(r.sample) || !Number.isInteger(r.slot) || r.slot<0 || r.slot>=12 ||
     !text(r.pen) || !r.settings) return false;
  if(r.kind==="time") return routeTests.includes(r.test) && Number.isFinite(r.actual) && r.actual>0 &&
    Number.isFinite(r.estimate) && r.estimate>0;
  return r.kind==="hardware" && profileTests(r.settings).includes(r.test) &&
    ["Pass","Fail"].includes(r.result) && text(r.notes);
}
export function recordStatus(prof,pens,slots) {
  const checks=Array.isArray(prof.plotChecks)?prof.plotChecks.filter(validRecord):[];
  const settings=JSON.stringify(settingsOf(prof));
  const matches=r=>JSON.stringify(settingsOf(r.settings))===settings && pens[r.slot]?.name===r.pen && pens[r.slot]?.c===r.colour;
  const rows=checks.map(r=>({...r,current:matches(r)})).sort((a,b)=>b.date.localeCompare(a.date));
  const tests=profileTests(prof).map(test=>{
    const latest=rows.find(r=>r.kind==="hardware" && r.test===test && r.current && (!slots || slots.includes(r.slot)));
    return {test,result:latest?.result || "Untested",date:latest?.date,slot:latest?.slot};
  });
  return {rows,tests,problems:profileIssues(prof)};
}
export function addRecord(prof,entry,pens) {
  const pen=pens[entry.slot];
  const r={...entry,pen:pen?.name,colour:pen?.c,settings:settingsOf(prof)};
  if(!validRecord(r)) throw Error("Enter a valid observation, test date, material, pen and sample.");
  if(r.result==="Pass" && profileIssues(prof).length) throw Error("Check profile settings before recording a pass.");
  const older=Array.isArray(prof.plotChecks)?prof.plotChecks.filter(validRecord):[];
  return {...prof,plotChecks:[r,...older]};
}
export function timingError({estimate,actual}) {
  return {seconds:estimate-actual,percent:100*(estimate-actual)/actual};
}
