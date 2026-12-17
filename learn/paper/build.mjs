import fs from "node:fs/promises";
import path from "node:path";
import { paperExamples } from "../../src/paper-examples.js";
import { registerExamples,patch,frame,svg } from "../lib/study-runtime.mjs";

await registerExamples(paperExamples);
const steps={
  bleed:["Sheet counts centre points outside the page. Ink footprint adds half a pen width on each side. Machine XY uses the profile origin and Flip Y.",
    "Try 3 mm allowed bleed with the reference width. The geometry stays intact. A machine limit still applies.",
    "Set bleed back to zero. Add Move / Scale or Crop and inspect the new output. The original drawing remains connected."],
  width:["Select Test Card and expand Pen measurements. Use a measured line width only if you have one for this pen and material. A blank width uses a 0.3 mm reference.",
    "Return to Merge. A measured width above 0.4 mm marks the centre stroke as short. Minimum gap and line width are separate measurements."],
  retrace:["In Merge, compare Same-pen retracing with the drawn length. Both passes still contribute to drawing time.",
    "Enable Pen change per input. The coincident strokes belong to different pens and the same-pen count falls to zero."],
  short:["On a local G-code profile, open Plot check. The estimate assumes a start at machine XY zero and uses the profile’s explicit final moves.",
    "After a real test, record elapsed seconds, material, pen slot and drawing name under Short route. Leave unmeasured values blank."],
  long:["Compare travel with Optimize route on and off. Each stroke has contact and lift delays.",
    "Use Long route or Dense lifts for actual observations. Positive error means the estimate was longer than the measured time."],
  service:["With the standard servo profile there is one pen change and four scheduled stops. Each layer starts its own service interval.",
    "Try 15 seconds per change and 5 per pause. The estimate grows by 35 seconds. These inputs affect only the estimate."],
  needle:["Two depth steps and two spacings give four rows of 20 punches. Plot check counts 80 stationary Z operations.",
    "Open Machine Setup. Bed Z, servo, needle and pen changes have separate operator records where supported. A preview cannot confirm physical operation."]
};
export const paperIndex=base=>`<section class="section"><div class="index-heading"><h2>Paper and timing</h2><small>7 editable projects</small></div>
<a class="organic-banner" href="${base}paper/index.html"><img src="${base}paper/service.svg" alt="Two pen passes crossing on the page" loading="lazy">
<div><strong>Check the sheet and the job</strong><p>Read bleed, line width, repeated strokes, service pauses and time estimates.</p><span>Open the seven projects →</span></div></a></section>`;

export async function buildPaper(site,document) {
  const folder=path.join(site,"paper");
  await fs.mkdir(folder,{recursive:true});
  const sections=[];
  for(const [i,l] of paperExamples.entries()) {
    const p=patch(l),k=l.key;
    await fs.writeFile(path.join(folder,k+".muusia.json"),JSON.stringify(p));
    const ps=frame(p,0);
    await fs.writeFile(path.join(folder,k+".svg"),svg(ps,p.canvas));
    const guide=k==="needle"?'<p>Stationary punches have no visible line length in an SVG. Inspect the labelled rows in Muusia.</p>':
      `<img src="${k}.svg" alt="${l.title}" width="420" height="320">`;
    sections.push(`<section class="organic-study" id="${k}"><div>
      <span class="eyebrow">0${i+1} / Plot check</span><h2>${l.title}</h2><p>${l.desc}</p>
      <ol>${steps[k].map(text=>`<li>${text}</li>`).join("")}</ol>
      <a class="organic-file" download href="${k}.muusia.json">Download project ↓</a></div>
      <figure>${guide}<figcaption>${ps.paths.length} paths · 210 × 160 mm · frame 1</figcaption></figure></section>`);
  }
  const title="Check the sheet and the job";
  const body=`<header class="article-header"><span class="eyebrow">Paper and timing</span><h1 class="article-title">${title}</h1>
    <p class="article-summary">Open Help → Paper and timing or download a project. Expand Plot check on the selected output. These examples need no machine connection.</p></header>${sections.join("")}`;
  await fs.writeFile(path.join(folder,"index.html"),document(title,"Seven plot checks with downloadable projects.",body,"../","tutorials"));
  return 1;
}
