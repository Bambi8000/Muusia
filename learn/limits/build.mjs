import {limitsExamples} from "../../src/limits-examples.js";
import {registerExamples} from "../lib/study-runtime.mjs";
import {buildStudyPage} from "../lib/study-page.mjs";

await registerExamples(limitsExamples);
const steps={
  explosion:[
    "Compare the two Grid nodes. Only the vertical lines go through Brush Z. Merge brings both pens into one drawing.",
    "Compare frames 1 and 13. Explosion moves whole strokes inside the circle and preserves the pressure samples on each one.",
    "SVG shows the positions. To check pressure offline, compare the Z moves in Bed Z G-code from Merge and Explosion. No printer connection is needed."
  ],
  blobrings:[
    "Select Combined, Rings and Connectors in turn. Each pass follows the same motion.",
    "For a stress test, set the sheet to 420 × 297 mm. Set Seed to 58, Blobs to 60, Size to 40, Spacing to −20, Ring pitch to 0.5 and both Weight vary and Solid cores to 1.",
    "Incomplete stops all three outputs at the first stroke over 120,000 points. Set Size to 12 to restore the complete drawing."
  ],
  shape_packing:[
    "Compare the first and last frames. Copies is the maximum. Reduced means the search placed fewer whole motifs. Those copies are ready to export.",
    "Set both line counts on Grid to 60 and Resolution to 1 mm. The motif exceeds 12,000 points. Incomplete prevents export.",
    "Raise Resolution to 3 mm and return to frame 1. If the total crosses 118,000 points, set Copies to 12. Draw region also uses part of that budget."
  ],
  seamless_tile:[
    "Compare both sides of a mirrored cell as Shift X changes. The rectangular repeat contains four reflected cells.",
    "Set both Grid line counts to 60 and Resolution to 1.5 mm. The nine repeats exceed 118,000 points. Incomplete explains which drawing is too large.",
    "Switch to Single unit to keep the true scale and export just one repeat. Increase Resolution in mm if the master itself is too dense."
  ],
  svg_batch:[
    "Compare Page 1 and Page 2. Three copies of each file fill six slots on the first sheet and three on the second.",
    "Set Cell width to 70 mm. Overflow warns when a cell crosses the sheet margin. Return to 50 mm and inspect the marks.",
    "A page above 240,000 points shows Incomplete and blocks export. Reduce Columns or Rows to split the artwork across more pages. Check Pages before using Timeline."
  ]
};

export const limitsIndex=base=>`<section class="section"><div class="index-heading"><h2>Drawing checks</h2><small>5 editable projects</small></div>
<a class="organic-banner" href="${base}limits/index.html"><img src="${base}limits/svg_batch-12.svg" alt="Six two-colour leaves with cut marks" loading="lazy">
<div><strong>Check a drawing before export</strong><p>Trace pressure, count whole copies and fit repeating patterns on a sheet.</p><span>Open the five studies →</span></div></a></section>`;

export function buildLimits(site,document) {
  return buildStudyPage(site,document,{
    slug:"limits",series:"Drawing checks",examples:limitsExamples,steps,
    title:"Check a drawing before export",intro:"Follow pressure through a move and learn when a dense drawing needs fewer copies or a simpler source.",
    summary:"Five animated projects exploring stroke depth, complete motifs and page limits."
  });
}
