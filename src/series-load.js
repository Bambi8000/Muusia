import { planStops } from "./travel-plan.js";
import { splitFramePens } from "./frame-export.js";
import { checkedOutput } from "./export-check.js";

// Count geometry at the selected output and lifts between drawable strokes
// in the print plan. A service split can add lifts without changing the art.
export function frameLoad(ps, index) {
  let points = 0;
  for (const path of ps.paths) points += path.pts.length;
  const paths = ps.paths.some(p => p.__service)
    ? planStops(ps.paths.slice().sort((a,b)=>a.layer-b.layer)) : ps.paths;
  const strokes = paths.reduce((n,p)=>n + (p.pts.length >= 2 ? 1 : 0),0);
  return { frame:index+1, paths:ps.paths.length, points, lifts:Math.max(0,strokes-1) };
}

export function seriesLoad(rows) {
  const total = { paths:0, points:0, lifts:0 };
  let peak;
  for (const row of rows) {
    for (const k of Object.keys(total)) total[k] += row[k];
    if (!peak || row.points > peak.points ||
        (row.points === peak.points && row.paths > peak.paths)) peak = row;
  }
  return { count:rows.length, total, peak };
}

export function scanFrame(request, index, indexes, evaluate, route, observe) {
  const { root, stack, ctx, id, port, optimize, preserve } = request;
  const result = evaluate(root, stack, {...ctx,frameIdx:index}, id, indexes);
  const output = checkedOutput(result,id,port,"frame",ctx);
  observe?.(output,result);
  // Sorting only changes the count if a service rule can split a path.
  const measure = drawing => frameLoad(optimize && drawing.paths.some(p=>p.__service)
    ? route(drawing,preserve) : drawing,index);
  if (!request.byPen || output.needleJob || output.inkDecay || output.brushInk)
    return measure(output);
  const passes = splitFramePens(output,request.pens).map(({ps})=>measure(ps));
  return {frame:index+1,...seriesLoad(passes).total};
}
