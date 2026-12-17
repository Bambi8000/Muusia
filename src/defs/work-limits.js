// Keep structured information for the graph. Plain compute callers can still
// inspect limitError or collect messages with the existing report callback.
export function workStatus(ctx, state, reason, requested, limit, actual, hint = "") {
  const title = { incomplete:"Incomplete", reduced:"Reduced", skipped:"Skipped", empty:"Empty" }[state];
  const message = [title + " · " + reason, requested != null && "requested " + requested,
    limit != null && "limit " + limit, actual != null && "result " + actual, hint].filter(Boolean).join(" · ");
  if (ctx?.workStatus) ctx.workStatus({state, reason, requested, limit, actual, message});
  else ctx?.report?.(message);
  return message;
}

export function incomplete(ctx, reason, requested, limit, hint, actual = 0) {
  return {paths:[], limitError:workStatus(ctx, "incomplete", reason, requested, limit, actual, hint)};
}

export function checkSource(ctx, paths, maxPaths) {
  if (paths.length > maxPaths)
    return incomplete(ctx, "source paths", paths.length, maxPaths, "Split the input into smaller groups.");
  const points = paths.reduce((sum,p)=>sum+(p?.pts?.length || 0),0);
  if (points > 120000)
    return incomplete(ctx, "source points", points, 120000, "Simplify the source first.");
}

export function sampleStep(ctx, requested, length, paths) {
  const available = Math.max(1,110000-2*paths);
  const step = Math.max(requested, length/available);
  if (step > requested) workStatus(ctx,"reduced","sampling step (mm)",requested,"110000 points",step.toFixed(3));
  return step;
}

// Retain complete paths and both ends of open strokes. Halve the sampling
// density across the whole drawing, including subsequent paths, on overflow.
// Only use this for generated geometry, never to thin physical tool plans.
export function drawingBudget(ctx, limit) {
  const paths = [];
  let requested = 0, total = 0, rounds = 0;
  function thin(path) {
    const {pts,closed} = path;
    const count = Math.max(closed ? 3 : 2, Math.ceil(pts.length/2));
    if (count >= pts.length) return;
    path.pts = Array.from({length:count}, (_,i)=>pts[closed
      ? Math.floor(i*pts.length/count) : Math.round(i*(pts.length-1)/(count-1))]);
    total -= pts.length-count;
  }
  function add(path) {
    requested += path.pts.length;
    total += path.pts.length;
    for (let i=0; i<rounds; i++) thin(path);
    paths.push(path);
    while (total > limit) {
      const before = total;
      paths.forEach(thin);
      if (before === total) throw Error(workStatus(ctx,"incomplete","minimum contour points",total,limit,0,"Reduce density."));
      rounds++;
    }
  }
  function finish() {
    if (rounds) workStatus(ctx,"reduced","points before styling",requested,limit,total,paths.length+" complete paths");
    return paths;
  }
  return {paths, add, finish};
}
