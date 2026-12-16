// Paper-space diagnostics never enter a Paths output.
export function mark(ctx, [x, y], r = 1.2) {
  ctx.guide?.([[x-r,y],[x,y-r],[x+r,y],[x,y+r],[x-r,y]]);
}

export function lengthMM(pts) {
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    total += Math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1]);
  }
  return total;
}

export const radians = deg => ((deg || 0) % 360) * Math.PI / 180;
export const unit = n => Math.min(1, Math.max(0, n));

// Generate the mature specimen first so animation never consumes extra random draws.
export function grow(paths, first, [x,y], scale) {
  if (scale >= 1) return;
  if (scale <= 0) { paths.length = first; return; }
  for (let i = first; i < paths.length; i++) {
    paths[i].pts = paths[i].pts.map(([u,v]) => [x+(u-x)*scale,y+(v-y)*scale]);
  }
}
