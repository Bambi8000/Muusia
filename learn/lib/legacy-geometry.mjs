// Historical patch downloads omit the controls introduced in 2.223–2.225 and 2.233.
// The graph engine supplies the defaults at evaluation time.
const added={
  blobrings:["checkGap","lineWidth","minGap"],
  typegrating:["phase","scatter","check"],
  scribbletype:["repeat","character","clearance","write"],
  typerain:["fall","rates","phase","check"],
  mushroom:["section","phase"],
  spore_print:["check"],
  potato:["growth","stagger","check"],
  microbes:["divide","check"],
  nested_circles:["inner","measure"],
  tiles:["paint","other","grid","mapShift","cells","overhang"],
  mini_squares:["generation","clearance","coverage"],
  fmrose:["ratio","multiple","first","showClose"]
};
export function legacyGeometryParams(def){
  const keys=added[def.key];
  return keys ? def.params.filter(p=>!keys.includes(p.key)) : def.params;
}
