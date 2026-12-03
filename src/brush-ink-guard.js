export const hasBrushPlan = ps => !!(ps?.brushInk || ps?.brushInkInvalid || ps?.paths?.some(p=>p.__brushInk));
// Installed for built-ins and custom definitions. Ordinary computations retain
// their exact result object. Physical plan metadata cannot disappear through a
// modifier that reconstructs paths or through an exception/fallback.
export function withBrushPlanGuard(def) {
  const compute=def.compute;
  return {...def,compute(ins,p,ctx,node){
    const physical=(ins||[]).filter(hasBrushPlan);
    let result;
    try { result=compute.call(this,ins,p,ctx,node); }
    catch(e){if(!physical.length)throw e;const pins=typeof def.outs==='function'?def.outs(node):def.outs;const out=pins.map(pin=>pin.type==='paths'?{paths:[],brushInkInvalid:true}:undefined);return out.length>1?out:out[0];}
    if(!physical.length)return result;
    const protect=value=>value?.paths&&!physical.includes(value)?{...value,brushInk:undefined,brushInkInvalid:true}:value;
    return Array.isArray(result)?result.map(protect):protect(result);
  }};
}
