import { reliabilityExamples } from "../../src/reliability-examples.js";
import { registerExamples } from "../lib/study-runtime.mjs";
import { buildStudyPage } from "../lib/study-page.mjs";

await registerExamples(reliabilityExamples);

const steps = {
  wind:[
    "Select Brush Z. Follow the wave in its pressure profile. Only the vertical lines pass through this node.",
    "Select Smooth and compare frames 1 and 13. Try Round corners. Both sets of lines should bend, while pressure stays on the vertical strokes.",
    "SVG shows the shape. For a pressure check, inspect a Bed Z G-code preview offline. Look for varying Z values on the brush pen. A servo ignores pressure."
  ],
  echo:[
    "Select Travel Stop. Split long strokes is on and the interval is 500 mm. Select Echo and pause on frame 1. Six lines become thirty.",
    "In the G-code preview, count TRAVEL STOP markers. Move Travel Stop after Echo and check again with the same routing options. Both orders should give the same count.",
    "Enable Cycle pens. The counter restarts for each pen. With Split long strokes on, changing the route moves the stops but preserves the total per pen. Turn splitting off to compare whole strokes. Inspect the file without sending it to a machine."
  ],
  scanner:[
    "Select Scanner and switch between Smooth and Bands. The grid moves continuously in Smooth. Bands cuts the lines at strip boundaries.",
    "On Grid set both line counts to 60, Margin to 0 and Resolution to 0.5 mm. On Scanner use Smooth and Speed 6. The card reports Incomplete and the sample limit. Try exporting this frame.",
    "Reduce Speed to 1, restore a 26 mm margin and set both line counts to 14. The image returns. Disconnect Drawing to see an Empty result instead."
  ],
  rectcollage:[
    "Pause the motion. Change Gutter to 2 after removing its keyframes. Inspect area measures paper outside the rectangles.",
    "Set both Grid line counts to 60 and Cut step to 0.3 mm. The incomplete result lists how many paths would be missing and stops export.",
    "Increase Cut step to 1.2 mm. Check the bottom row before exporting. A smaller cut step uses more points per piece."
  ],
  ripple_chain:[
    "Compare frames 7 and 24. Look at the last circle in each row, then the last row.",
    "Set Horizontal lines to 12 on Grid and Ring gap to 0.3 mm. Reduced gives the planned point count and the number of rings kept.",
    "Increase Ring gap again. Compare the outer circles at the same frame and check that all rows are still present."
  ],
  lsystem:[
    "Step through frames 1 to 6 with Generation per frame on. The first frame shows the axiom before any rewrites.",
    "Set Iterations to 8. At frame 9 the requested expansion exceeds the character limit. Compare the reported generation with the previous frame.",
    "Reduce Iterations to 5 to complete the cycle. Check the branch spacing on screen before choosing a pen."
  ],
  colour_neighbours:[
    "Check the wire from the Cells output of Adaptive Grid. Each closed region can receive a different pen.",
    "Try two pens and select Conflicts. A line marks a pair that still shares a colour. Return to Colored to see the artwork.",
    "Try Min cell 2 mm, Max cell 12 mm, Detail 100% and Influence radius 240 mm. If analysis is skipped, the original pens remain and an empty Conflicts output is inconclusive. Increase Min cell to resume the check."
  ]
};

export const reliabilityIndex=base=>`<section class="section"><div class="index-heading"><h2>Plot checks</h2><small>7 editable projects</small></div>
<a class="organic-banner" href="${base}reliability/index.html"><img src="${base}reliability/wind-12.svg" alt="A two-pen grid bending in a gust" loading="lazy">
<div><strong>Check a drawing before plotting</strong><p>Trace pressure through a weave, count pauses across copies and recover from a point limit.</p><span>Open the seven studies →</span></div></a></section>`;

export function buildReliability(site,document) {
  return buildStudyPage(site,document,{
    slug:"reliability",series:"Plot checks",examples:reliabilityExamples,steps,
    title:"Check a drawing before plotting",
    intro:"Run each starting project first. Then change one setting and read the selected card. Reduced keeps a complete drawing at lower detail. Incomplete stops export. Skipped means a check could not run. You can do all seven exercises without connecting a plotter.",
    summary:"Seven editable projects for inspecting depth, maintenance intervals, geometry limits and region colours."
  });
}
