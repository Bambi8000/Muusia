import fs from "node:fs/promises";
import path from "node:path";
import { controlExamples } from "../../src/control-examples.js";
import { registerExamples,patch,frame,svg,defs } from "../lib/study-runtime.mjs";
import { samplePdf } from "./sample-pdf.mjs";

await registerExamples(controlExamples);
export function project(lesson) {
  const p=patch(lesson);
  if (p.root.surface) {
    p.surface=p.root.surface;
    delete p.root.surface;
  }
  return p;
}
const instructions = {
  pdfimport:[
    "Select Import PDF. Page 1 of the embedded sample shows a pen nib on an 84.7 × 63.5 mm page.",
    "Switch to Page 2. A bitmap fills that page in a PDF reader. The node only imports drawn paths, so the canvas clears and the card explains why.",
    "Download the two-page source below and load it with Choose PDF to repeat the import."
  ],
  surfacecontext:[
    "The canvas reports a fallback. Paper # is 1, so Math sends 6 to Horizontal lines. Four vertical lines complete the grid.",
    "Keep Grid selected. Open Surface Composer and inspect the three strips in Independent Content. Count 6, 12 and 18 horizontal lines.",
    "Start the range on strip 2. Its paper number stays 2 and its 12 rows keep their positions. Compare with the second strip of the full layout."
  ],
  thermal_text:[
    "Select the final Thermal Text card. The preview below shows the image layer. The printer adds the words PÄIVÄ and YÖ before the grid and Kiitos käynnistä! after it.",
    "Choose Download receipt file and inspect the two text blocks in order. Save and reopen the project. Compare the accents and placement. Verify character page 2 on your own printer before printing.",
    "Select the separate Receipt ASCII card. Its pattern consists of native characters. Use Download ESCPOS to inspect that version. No print command is needed."
  ],
  lathe:[
    "Open Parameter sources. The sheet centre is 105 × 80 mm. Change the width to 240 mm. The centre moves to 120 × 80 mm.",
    "Turn Fit canvas off. The saved position is 68 × 70 mm. Edit it and turn Fit canvas back on.",
    "Play the timeline. Depth changes while the centre stays fixed. The same placement rule applies to Growth, Seismic, Solids and Wood Rings."
  ],
  grid:[
    "Select Grid on frame 1. Frame output 5 supplies rotation in degrees to the numerical Margin input. The wire takes priority over the keyframes.",
    "Step to frame 6. The incoming 75 is limited to 60 mm. Inspect both values on the card. Muusia passes the number without converting the units.",
    "Drag the Margin input wire away. The keyframes now animate the margin from 10 to 35 mm. Remove the animation to return to the saved value."
  ],
  slice_raster:[
    "Use the built-in Tone study on frame 1. Open Parameter sources and find Slice 1 raster pitch. Its value is 4.5 mm.",
    "Open Advanced slice settings and change the pitch to 2 mm. Close the panel. The closer lines remain in the drawing.",
    "Set the first raster to Off. Its pitch now becomes inactive. The other slices still draw."
  ]
};
export const controlsIndex=base=>`<section class="section"><div class="index-heading"><h2>Controls and sources</h2><small>6 editable projects</small></div>
<a class="organic-banner" href="${base}controls/index.html"><img src="${base}controls/lathe.svg" alt="Profile and rings of a turned form" loading="lazy">
<div><strong>Follow a value to the drawing</strong><p>Trace wires and keyframes, read PDF pages and check what reaches each sheet or receipt.</p><span>Open the six projects →</span></div></a></section>`;

export async function buildControls(site,document) {
  const folder=path.join(site,"controls");
  await fs.mkdir(folder,{recursive:true});
  await fs.writeFile(path.join(folder,"nib-and-bitmap.pdf"),samplePdf());
  const sections=[];
  for(const [i,l] of controlExamples.entries()) {
    const p=project(l), k=l.key;
    await fs.writeFile(path.join(folder,k+".muusia.json"),JSON.stringify(p));
    const ps=frame(p,0);
    await fs.writeFile(path.join(folder,k+".svg"),svg(ps,p.canvas));
    sections.push(`<section class="organic-study" id="${k}"><div>
      <span class="eyebrow">0${i+1} / ${defs[k].name}</span>
      <h2>${l.title}</h2><p>${l.desc}</p><ol>${instructions[k].map(text=>`<li>${text}</li>`).join("")}</ol>
      <a class="organic-file" download href="${k}.muusia.json">Download ${defs[k].name} project ↓</a>
      ${k==="pdfimport"?'<p><a download href="nib-and-bitmap.pdf">Download two-page PDF ↓</a></p>':""}</div>
      <figure><img src="${k}.svg" loading="lazy" alt="${l.title}" width="630" height="480">
      <figcaption>Frame 1 · Output 1 · ${ps.paths.length} paths · ${p.canvas.W} × ${p.canvas.H} mm</figcaption></figure></section>`);
  }
  const title="Follow a value to the drawing";
  const body=`<header class="article-header"><span class="eyebrow">Controls and sources</span><h1 class="article-title">${title}</h1>
    <p class="article-summary">Open any project from Help → Controls and sources or download it here. The selected output starts on frame 1. No printer connection is needed.</p></header>
    ${sections.join("")}<h2>Before sending a drawing to a plotter</h2>
    <p>Continue with <a href="../reliability/index.html#wind">the two-pen pressure study</a> and <a href="../reliability/index.html#echo">the maintenance pause study</a>. Check the G-code preview offline.</p>`;
  await fs.writeFile(path.join(folder,"index.html"),document(title,"Six projects for reading controls and outputs.",body,"../","tutorials"));
  return 1;
}
