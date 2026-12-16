import {geometryExamples} from "./fixtures.mjs";
import {buildStudyPage} from "../lib/study-page.mjs";

const steps={
  girih:[
    "Start at frame 1. Follow the line through an edge midpoint into the next tile. Compare the number of pen strokes with Draw braid switched off.",
    "Switch Draw braid back on and jump to frame 13. Underpass gap opens every second crossing. Try a smaller value for a fine pen.",
    "Enable Draw tile edges, then choose the Braid preview port to isolate the strands. Check joins distinguishes free outer ends from failed joins."
  ],
  tiles:[
    "Select Tiles and drag across Shape map. Painted cells contain circles. The remaining cells use the main Shape.",
    "Move through the timeline. Map shift advances one column at a time. Set Painted shape to Cross and compare the repeating diagonals.",
    "Try a square-looking Superellipse with N set to 8, both sizes at 100% and Rotation at 45°. Show overhangs marks tips before Clip to own cell trims them."
  ],
  plaid:[
    "Zoom in at frame 1. Look along one band and follow the gaps where it passes under the other family.",
    "Set Weft gap to zero, then try 3 mm. Warp gap stays independent. Compare the two planes using Pen per grid.",
    "At frame 13 the grids turn away from you. Check density locates the closest consecutive underpasses on each plane. Watch how much line remains between gaps."
  ],
  linezones:[
    "Set Balance to 1, Dither zones to 1 and Diagonal cuts to zero. Follow a column of dashes through a horizontal border.",
    "Switch Paper phase off and back on. With it on, each zone takes its first line and dash from the same paper grid.",
    "Play Paper offset. One turn advances the grid through both halves of the alternating pattern. Density legend lists the pitches and panel counts."
  ],
  broken_grid:[
    "Compare frames 1 and 24. The unbroken grid gives way to short, shifted marks in a seeded pattern.",
    "At frame 24 raise Intact cells to 50%. Look for small islands of complete cells. Adjacent cells share an edge.",
    "Change Double spacing to match your pen. Check cells reports the number of complete cells and the spacing of doubled marks."
  ],
  chain:[
    "Read Link sizes as a repeating list of scale factors. Replace it with 1 0.6 to alternate large and small links.",
    "Play Alternate tilt. Increase Overlap to 60% and look through the smaller openings.",
    "Keep Hidden lines on. Check openings marks a centre covered by another band. Reduce Overlap until the centre is visible."
  ],
  dazzle:[
    "Set Minimum angle to zero. Check angles outlines patches whose primary stripes differ from a neighbour by less than 10°.",
    "Try 30° and then 75°. The six available directions sometimes leave no solution. The outlines show where the limit was missed.",
    "Play Stripe turn to rotate the entire palette. Switch off Check angles to see the print without guide marks."
  ],
  dice_pips:[
    "In Custom mode drag a dot in Pip layout. Click to add one. Select a point to type its coordinates or remove it.",
    "Play Pip diameter. Check fill compares the actual diameter with Fill pitch. Very small dots may only have room for a single turn.",
    "Switch Pip fill to Outline to compare pen travel. Try a circular frame to bring corner points into the inscribed square."
  ],
  clockface:[
    "Compare frames 1 and 7. The highlighted baton moves a quarter turn, taking its following minute ticks with it.",
    "Set Highlight pen to a contrasting colour. Change the number of hours to see how the accent follows the new divisions.",
    "Switch minute marks to Dots. Check minutes reports the diameter on the fitted drawing. Compare it with the Line setting before plotting."
  ],
  fmrose:[
    "Compare frames 1 and 24. Multiples scales both frequencies while the carrier and modulator stay in a 3 to 2 ratio.",
    "Set the carrier to 5 and modulator to 4. Lower FM index to make the repeating lobes easier to follow.",
    "Change Curve to Maurer. Set Rose n to 5 and Angular step to 71°. Check closure reports 180 steps. First cycle avoids the second pass."
  ],
  mini_squares:[
    "Start at frame 1. Check coverage counts occupied cells, so it stays steady as new outlines appear inside existing squares.",
    "Play Generations. Each complete step unlocks another level up to Nest depth. Try a concentric Nest style.",
    "At frame 24 raise Pen clearance to 1 mm. Look for the smallest branches that stop growing and read the count."
  ],
  nested_circles:[
    "Follow a disc from the outer edge to its centre. At frame 1 the rings gather in the middle. At frame 13 they spread apart.",
    "Increase Spacing to change the outer step. Inner spacing sets a percentage of that step towards the centre.",
    "Add a small central hole and check the reported minimum step. A last ring very close to the inner outline can fill with ink."
  ],
  op_tunnel:[
    "Move from frame 1 to 24. Layer limit reveals successive stripes towards the vanishing point. Zero would show the full tunnel.",
    "At frame 24 set Pen clearance to zero. Compare the dark bands near the centre with a clearance of 0.8 mm.",
    "Try a larger Fill step. The clearance check affects additional fill strokes. Inspect the base stripes separately if you add glitches."
  ],
  pins:[
    "Compare the heads of short and long pins. Four pens divide the length ranking into four groups.",
    "Switch Order pens by length off and on to compare the colour distribution without moving the pins.",
    "Play Chaos. Show overlaps connects intersecting head discs in the preview. Reduce Head size to separate crowded pairs."
  ],
  retromesh:[
    "Start at frame 1 and play Horizon cut. The mesh stays in place as the cut descends.",
    "Pause at frame 13. Check hidden length reports the fraction of line removed. Compare it with the height of the cut.",
    "Try Laser floor and follow the clipped lines. The cut leaves open ends and adds no stroke along the guide."
  ],
  sand_line_hatch:[
    "Compare frames 1 and 24. The spread grows from constant lengths towards many short marks with a few longer ones.",
    "Try Uniform and Long bias at frame 24. Keep the seed fixed and compare the blank spaces.",
    "Read Check lifts before increasing Max Density. It counts moves between the resulting strokes before route optimisation."
  ],
  volcano:[
    "Follow the crater from one side to the other. The base keeps its centre while one flank steepens.",
    "Set Yaw to 90° and compare the front and back slopes. Try Rows in place of Rings.",
    "Raise Check contours to 0.8 mm. Marks identify nearby samples on separate visible strokes. Increase Spacing if too many contours crowd together."
  ]
};

export const geometryIndex=base=>`<section class="section"><div class="index-heading"><h2>Geometry studies</h2><small>17 editable projects</small></div>
<a class="organic-banner" href="${base}geometry/index.html"><img src="${base}geometry/girih-12.svg" alt="Continuous interlaced stars on a hexagonal grid" loading="lazy">
<div><strong>Follow a line across tiles</strong><p>Weave a lattice, paint a repeating cell map and take a pattern into perspective. Each drawing has five selectable frames.</p><span>Explore the studies →</span></div></a></section>`;

export function buildGeometry(site,document){
  return buildStudyPage(site,document,{
    slug:"geometry",series:"Geometry",examples:geometryExamples,steps,
    title:"Geometry and patterns",
    intro:"Follow a single thread through a field of stars. Change the rule in one cell and watch it repeat across the page. Then check which gaps your pen can keep open.",
    summary:"Seventeen editable studies in woven lines, tile patterns, repetition and projection."
  });
}
