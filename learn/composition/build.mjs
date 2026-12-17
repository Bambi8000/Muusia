import {compositionExamples} from "./fixtures.mjs";
import {buildStudyPage} from "../lib/study-page.mjs";

const steps={
  scatter:[
    "Compare frames 1 and 13. Select Scatter and enable Inspect vectors. Each diamond marks the end of a movement.",
    "Pause the motion and try a negative Pull. Watch the centre empty out. Keep Max offset at zero to isolate the field.",
    "Change Falloff from Linear to Sharp and increase Radius. Watch which circles at the edge begin to move."
  ],
  rectcollage:[
    "Compare the edges in frames 1 and 13. Try Pinking for regular teeth. Reduce Cut step if the tips look blunt.",
    "Switch Sizes from Large to Small. Align keeps the top and left edges of neighbouring pieces on a grid.",
    "Try Free placement. Inspect area counts overlapping rectangles only once and includes the blank parts of each piece."
  ],
  zen_garden:[
    "Follow an opening around one stone. Reduce Arc to 40% for shorter rake marks.",
    "Select Rings as the preview and export port to isolate the contours. Return to Garden for the entire drawing.",
    "Increase Tines to four. Inspect comb shows the actual distance between the outside teeth after the spacing limit."
  ],
  cables:[
    "Pick a colour on the left. Compare frames 1 and 13 and trace it to the same port on the right.",
    "Try Parallel and Reverse. Set Shift slots to 1 to move each destination along the edge, wrapping at the last port.",
    "Switch on Inspect crossings. Larger diamonds show busier areas. Tune Waviness to spread the crossings apart."
  ],
  snarl:[
    "Compare frames 1 and 24. The end of each strand nearest the pull moves the most.",
    "Switch Pull from to Start. Change Clump size to bring more of the outer loops into range.",
    "Turn on Inspect buildup. Check the peak length of line in a 5 mm square before increasing Cinch further."
  ],
  colour_scribble:[
    "Pause and set Arc slots to 1 and Hatch slots to 2. Numbers refer to the palette below Colours and wrap through the active slots.",
    "Try 1 1 3 for the arcs. Advance the timeline and watch the bundles turn in place.",
    "Toggle Inspect pairs. Read the busiest pair of physical pens. Assign both gestures to the same pen and compare."
  ],
  radial_burst:[
    "At frame 1 the profile starts on the right. Follow its longest lobe clockwise to frame 7.",
    "Try 100 25 100 25 in Sectors. A zero cuts the profile back to the inner rim.",
    "Increase Inner radius. Inspect rim marks the two closest starting points of rays born at the rim."
  ],
  ripple_chain:[
    "Compare frames 7 and 19. Later rows wait before their first rings appear.",
    "Set Source delay to zero. The rows now start together and all reach full size at frame 24.",
    "Raise Check gap to 0.6 mm. Look for almost tangent circles and increase Ring gap to separate nested rings."
  ],
  wells:[
    "Select Stone to find the three outlines. The second wire into Scatter uses the mean of each outline’s vertices.",
    "Change the Stone seed. Look for circles that switch from one centre to another.",
    "Disconnect Centres and set Centre X to 35%. The field now turns around one manually placed point."
  ],
  fabric:[
    "Select Torn to see the first cut. Change Tear angle and follow the split into Rect Collage.",
    "Select Rect Collage and compare frames 1 and 13. The gutters grow in millimetres as the pieces shrink to fit.",
    "Switch from Pinking to Paper and compare the edges. Enable Keep rest to put the uncut source back on the sheet."
  ],
  halos:[
    "Select Zen Garden. Compare the Garden and Rings ports. Only Rings feeds the next node.",
    "Select Scatter. Compare frames 1 and 13 and look at the relative positions of the open arcs.",
    "Set Arc to 100% in Zen Garden. Try replacing the Rings connection with Garden to move the background lines as well."
  ],
  strings:[
    "Select Cables to find the three routes underneath the beads. Change Pairing to Parallel.",
    "Return to Ripple Chain and compare frames 7 and 24. Move the wave along the cables by adjusting Birth with motion paused.",
    "Reduce Scatter and Ring drift. Use Check gap to find nearly touching rings before plotting."
  ]
};

export const compositionIndex=base=>`<section class="section"><div class="index-heading"><h2>Composition and collage</h2><small>12 editable projects</small></div>
<a class="organic-banner" href="${base}composition/index.html"><img src="${base}composition/rectcollage-12.svg" alt="Woven lines cut into rough-edged rectangles" loading="lazy">
<div><strong>From a grid to a paper mosaic</strong><p>Gather marks around stones, pair cables across a page or cut a woven drawing into swatches.</p><span>Explore the studies →</span></div></a></section>`;

export function buildComposition(site,document) {
  return buildStudyPage(site,document,{
    slug:"composition",series:"Composition",examples:compositionExamples,steps,
    title:"Composition and collage",
    intro:"Start with a field of circles or a woven grid. Follow the same marks as you pull, cut and rearrange them. The last four projects combine these techniques.",
    summary:"Twelve animated studies of attraction, cut paper, pen order and spacing."
  });
}
