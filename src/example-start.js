import { learnProjects } from "./learn-projects.js";

// Old Learn downloads predate the tutorial field. Match their graph as well
// as their name so an unrelated file of the same name keeps its selection.
export function lessonSignature(name,level) {
  return name+" | "+level.nodes.map(n=>n.type).join(",");
}

export function isLesson(name,level) {
  return !!level.tutorial || learnProjects.has(lessonSignature(name,level));
}

// Named exceptions are shared by the UI and the build check. An unexpected
// empty output must never silently become a new "needs an image" exception.
const images = new Set([
  "Image Compare · Two images, two styles","Spiral Image · One continuous line",
  "Engrave Image · Flow study","Engrave Image · Straight hatch","Engrave Image · Facets",
  "Primitive Image · Geometric portrait","Primitive Image · Six-ink mosaic",
  "Image · Rams contour","Portrait · String art","Portrait · Continuous scribble",
  "Image · Square weave","Image · Organic dots","Image · Short strokes"
]);
const growing = new Set(["L-System · Growing fern","Crystal Growth · Quartz cluster · Animation","venation-animation"]);
const receipt = new Set(["Receipt ASCII · Merge two sizes","Receipt ASCII · Beautiful error","Receipt ASCII · Dense stream"]);

export function exampleKind(name) {
  if (images.has(name)) return "image";
  if (growing.has(name)) return "growth";
  if (receipt.has(name)) return "receipt";
  if (name==="Muusia Learn — blank A4 landscape") return "blank";
  return "drawing";
}
export function exampleStart(name,level,count,defs) {
  const kind=exampleKind(name);
  const target=level.nodes.find(n=>n.id===level.outputId) || level.nodes.at(-1);
  if (!target) return {text:"Blank canvas · add a generator to start."};
  const upstream=new Set([target.id]);
  for (const id of upstream) {
    for (const edge of level.edges || []) if (edge.to===id) upstream.add(edge.from);
  }
  const inputs=level.nodes.filter(n=>upstream.has(n.id) && !level.edges?.some(e=>e.to===n.id));
  const label=n=>(defs[n.type]?.name || n.type)+" #"+n.id;
  const images=level.nodes.filter(n=>upstream.has(n.id) && defs[n.type]?.fileImage);
  const source=kind==="image" ? "Choose an image on "+(images.map(label).join(" and ") || "the source card") :
    kind==="receipt" ? "Native receipt text" : kind==="growth" ? "Growth begins empty" :
    level.tutorial ? String(level.tutorial) : inputs.length ?
    "Source · "+inputs.slice(0,3).map(label).join(", ")+(inputs.length>3 ? " +"+(inputs.length-3) : "") : "Project inputs";
  const port=target.exportPort ?? 0;
  const frame=kind==="growth" ? count : 1;
  const title=defs[target.type]?.name || target.type;
  return {id:target.id,frame, text:source+" · Frame "+frame+" · "+title+" #"+target.id+" · output "+(port+1)};
}
