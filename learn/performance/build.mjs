import { performanceExamples } from "../../src/performance-examples.js";
import { registerExamples } from "../lib/study-runtime.mjs";
import { buildStudyPage } from "../lib/study-page.mjs";

await registerExamples(performanceExamples);

const steps = {
  mosaic:[
    "Pause on frame 1. Select Merge and inspect the tile field under the horizontal lines.",
    "Change Horizontal lines on Grid from 11 to 7. Let the preview finish. Reused counts the fixed Mosaic branch. Changing frames asks both nodes for a new drawing.",
    "For a dense routing test set Mosaic to 2 mm tiles and zero border rows. Select Mosaic with Optimize route on. Look for the 3,000-path sorting limit."
  ],
  text_roll:[
    "Select Text Roll and run the timeline. Watch the raised letters move across the front of the ribbon.",
    "Pause. Raise Horizontal lines to 96 and move View angle quickly. Only the last pose should appear. While Calculating preview is visible, try Cancel.",
    "After cancellation choose Recalculate. If the preview finishes too quickly, start Check all frames and cancel that longer check instead."
  ],
  fingerprint:[
    "Select Plot Prepare. At the starting density, the ridge pieces exceed 600 paths. The join is skipped. Sorting is already off.",
    "Reduce Centers to 1 and Max rings to 8. The limit message disappears. Compare Before lifts and After lifts as you increase Join gap.",
    "Enable Sort travel and compare the reported gap distance. Turn Preserve direction on before plotting strokes that cannot be reversed."
  ],
  river:[
    "Select Travel Sort. The lock keeps the traces in their original order within each pen. G-code still groups pens.",
    "Pause and turn Lock source order off. Compare pen-up travel. Keep the same frame and toggle Allow reversing.",
    "Turn the lock back on to restore the pen sequence within each layer. The two distances should agree."
  ],
  growth:[
    "Select Collect Frames. Its six ports sample the growth curve from early to late. Compare the total and the port with the most points.",
    "Switch Preview and export to port 6. Check all frames measures the selected output over the timeline. It does not step through the six pins.",
    "Select Echo. The wire takes the last growth stage. Scrub the timeline to see the four strokes drift apart. Try cancelling the series check."
  ],
  gif_gcode:[
    "Leave Colour demo selected. Select Drawing and run Check all frames. Read the busiest frame number and the point count.",
    "Select Contours in Preview and export. The previous estimate clears. Run the check again to see the cost without shading.",
    "Return to Drawing and increase Line / dot spacing. Repeat the check. Compare lifts between strokes before choosing a pen."
  ],
  gif_receipt:[
    "Leave the demo on Timeline. At 48 columns run Check all frames. Note the largest drawing and total path count.",
    "Double Detail to 96 columns. Start the scan and press Cancel check. Start again and let all 24 frames finish.",
    "Compare drawing complexity at both densities. Lift counts describe vector strokes. They do not predict the length or speed of a thermal paper strip."
  ]
};

export const performanceIndex=base=>`<section class="section"><div class="index-heading"><h2>Preview and routing</h2><small>7 editable projects</small></div>
<a class="organic-banner" href="${base}performance/index.html"><img src="${base}performance/text_roll-12.svg" alt="The word LOOP on a rotating ribbon" loading="lazy">
<div><strong>Measure a moving drawing</strong><p>Change one branch, check pen travel and find the busiest frame before export.</p><span>Open the seven studies →</span></div></a></section>`;

export function buildPerformance(site,document) {
  return buildStudyPage(site,document,{
    slug:"performance",series:"Preview and routing",examples:performanceExamples,steps,
    title:"Measure a moving drawing",
    intro:"Pause before changing a setting. The preview reports calculation time and reuse in browsers with worker support. Under Animate, Check all frames measures the selected output without creating a file. The frame with the most points can differ from the slowest frame.",
    summary:"Seven editable studies of preview speed, route limits and animation load."
  });
}
