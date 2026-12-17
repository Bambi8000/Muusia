import {creativeExamples} from "../../src/creative-examples.js";
import {registerExamples} from "../lib/study-runtime.mjs";
import {buildStudyPage} from "../lib/study-page.mjs";

await registerExamples(creativeExamples);
const steps={
  fourier:[
    "Drawing contains the reconstructed outline. Epicycles contains up to ten moving circles per closed contour. Merge combines the two pens.",
    "Try 1, 4 and 16 harmonics. Read the RMS distance from 256 samples of the original contour. A smaller value means closer correspondence.",
    "Change Epicycles output pen. Keep Include epicycles in Drawing off when merging both ports to avoid a second pass over the circles."
  ],
  blobrings:[
    "Compare Combined with Rings and Connectors. Set Pen recolours the connectors before Merge. Switch to Combined alone for the original single pen.",
    "Select Blob Rings and compare frames 1 and 13. Check ring gaps includes extra passes from Weight vary and accounts for Line width.",
    "Increase Ring pitch or reduce Weight vary if the smallest opening is too narrow. The check compares neighbouring bands inside each island before styling."
  ],
  portrait:[
    "Watch the thread grow. The preview refines 128 lines at a time and shows how many lines it reused. Tone touched measures how much of the target the thread reaches.",
    "For a longer test, turn off motion, raise Nails to 250 and set Thread lines to 6000. After the first saved block, try Cancel and Resume thread. Only finished blocks survive.",
    "Change Seed or load another picture to restart. The preview keeps one fit in memory. Saved projects and exports reconstruct the drawing from the source."
  ]
};

export const creativeIndex=base=>`<section class="section"><div class="index-heading"><h2>Creative studies</h2><small>3 editable projects</small></div>
<a class="organic-banner" href="${base}creative/index.html"><img src="${base}creative/blobrings-12.svg" alt="Black ringed shapes connected by blue curves" loading="lazy">
<div><strong>Draw in separate passes</strong><p>Orbit an outline, link breathing rings and build a moon from thread.</p><span>Open the three studies →</span></div></a></section>`;

export function buildCreative(site,document) {
  return buildStudyPage(site,document,{
    slug:"creative",series:"Creative studies",examples:creativeExamples,steps,
    title:"Circles, links and thread",intro:"Separate the parts of a drawing and watch each pass develop.",
    summary:"Three animated projects using Fourier, Blob Rings and Portrait."
  });
}
