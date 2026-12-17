import {scienceExamples} from "./fixtures.mjs";
import {buildStudyPage} from "../lib/study-page.mjs";

const steps={
  galaxy:[
    "Compare frames 1 and 7. Find an arm moving against the others. Arm turns lists one signed whole number per arm, repeating as needed.",
    "Try 1 1 1 to lock all three together. A zero holds one arm still. Keep Perspective at zero for a fixed view of the core.",
    "Toggle Inspect core. Increase Core clearance to reduce the number of pen starts inside the preview circle."
  ],
  gravity_cascade:[
    "Look at the highlighted well and compare frames 1 and 13. Negative Focus gain pushes the particles away.",
    "Change Focus well to 1 or 3. Well multipliers follow layout order and repeat when the list is short.",
    "Switch off Separate escapes to compare the same tracks on one pen. A track counts as escaping when it leaves the drawing margin."
  ],
  starchart:[
    "Start at frame 1 with the empty grid. Choose frame 24 to see all the accepted observations.",
    "Lower Observations with motion paused. Earlier points stay in place as later points disappear.",
    "Toggle Grid hits and change the spacing between rings. The count tests the discs against the drawn grid, including its worn gaps."
  ],
  asteroids:[
    "Follow a rock towards the right edge. Its missing outline continues on the left, with the pen lifted between the parts.",
    "Set Drift to None and compare the rotation of the first four rocks. The third has zero turns.",
    "Set Drift to Down. Show crossings marks the centres of rocks that straddle an edge. Compare Orbit at 0° and 360°."
  ],
  nanotubes:[
    "Compare the three pen layers. The middle shell turns once while the outer shell turns twice. Pause at frame 7 to compare the angles.",
    "Enable Inspect atoms and change the view. Two diamonds mark the nearest projected centres.",
    "Switch Structure to Nanotube armchair and turn on Mark seam. Follow the coloured bonds across the rolled sheet."
  ],
  randlines:[
    "Compare frames 1 and 13. Fix starts holds the first point of each stroke as it grows to the margin.",
    "Keep the three angles and swap the weights to 1 3 5. The last bearing now receives the most strokes on average.",
    "Check directions draws a histogram with five-degree bins. Adjust Rotate to turn the whole distribution."
  ],
  barcode:[
    "Find the repeated group of six bars. The third bar is four units wide. Unit sets the millimetres per unit.",
    "Try 1 3 1 2 and change the fill spacing. Set both gap controls to the same value to keep the spaces regular.",
    "Set Nib to match your pen. Check gaps estimates remaining paper between bars. A negative value warns of overlap. Use this pattern for decoration only."
  ],
  scan:[
    "Compare the peaks down the page. Delay per row shifts the same sample sequence in time. Sweep reveals the traces from the left.",
    "Raise Gain with Inspect clipping enabled. Diamonds mark values outside the available amplitude. Choose Scale in the output menu to export the ticks alone.",
    "Set Signal to Path and connect a drawing to Series. The node reads Y positions in point order, with zero at half the sheet height."
  ],
  tvnoise:[
    "Follow a coloured pixel through several frames. Stuck cells stay lit while the surrounding snow changes.",
    "Turn Persistence down to zero. Step Frame # forward and back to reproduce a particular pattern.",
    "Set Persistence to 100%. Inspect changes compares snow occupancy before the rounded screen clips the image. Keep the black frame chance at zero for this test."
  ],
  chipdie:[
    "Compare frames 1 and 24. Block zoom centres a numbered block. Try the Blocks output to see the same crop without the circuitry.",
    "Return to Lines. Change Block number, then adjust Inspect buses to mark parallel bus lines closer than your chosen spacing.",
    "At zoom 1, toggle Cycle pad pens. The two outlines of each contact use the same pen. Neighbouring contacts advance through the palette."
  ],
  antenna:[
    "Compare frames 7 and 19. Watch the mast tops move while their bases stay fixed.",
    "Increase the mast height. Inspect fit places a small diamond at a reduced site and a larger one at a rejected site.",
    "Connect an open path to Roofline to replace the straight baseline. Reduce Wind amplitude if an end mast keeps disappearing."
  ],
  cagedipole:[
    "Find the row at the start of the fan. Its model angle stays fixed as the others rotate progressively.",
    "Try a Turn per row of 10°. The third row turns twice as far as the second.",
    "Look along the wires and increase Check projection. Marked segments have matching endpoint pairs at that resolution."
  ],
  duga:[
    "Compare frames 1 and 13 from an oblique angle. Spread moves the aerials and screen away from the support lattice.",
    "Use Show to isolate Supports, Dipoles, Feeds or Screen. The view keeps the same framing as the complete structure.",
    "Return to All and select Front elevation. Inspect repeats marks coincident segments. Remove repeats skips repeated straight support strokes on the same pen."
  ],
  powerpole:[
    "Follow a span from one insulator to the next. Terrain phase moves the row over a common height wave.",
    "Change Poles to 3 and raise Height wave. Compare the long slopes with the original six-pole row.",
    "Set yaw to 90° and pitch to 0° for a side view. Mark lows shows the lowest projected sample of each wire."
  ],
  himmeli:[
    "Compare frames 7 and 19. Find the top suspension point and watch how far the lower diamonds move.",
    "Increase Swing amplitude and compare the two extremes again. Pendulum sets the phase of a full swing.",
    "Turn on Show knots with Threads enabled. Look for shared endpoints before planning a continuous stroke."
  ],
  net:[
    "Read Pins from left to right as percentages of the top edge. Watch the long central span as Sag increases.",
    "Add 38 between 16 and 60. The added pin divides the long span. For a custom layout, connect paths to Pins to use their starting X positions.",
    "Raise irregularity. Check mesh marks samples where the local grid turns inside out. Reduce sag or irregularity before plotting."
  ],
  origami:[
    "Compare frames 1 and 24. Construction adds splits in the order they were generated.",
    "Turn Fold order off to see each face as a closed path. Turn it back on for a single pass along each crease.",
    "Choose a Valley pen and inspect the smallest highlighted piece. The alternating crease colours are a drawing convention and do not guarantee a foldable model."
  ],
  roadmap:[
    "Find a cluster of local streets that appears early. The main roads and water remain in place throughout the animation.",
    "Change Block number with Growth near 20%. The diamond marks the chosen block centre.",
    "Increase Inspect connections. A highlighted street has neither end near another road at that distance. A crossing in its middle may still connect it."
  ],
  scaffolding:[
    "Compare frames 1, 13 and 24. Erection adds whole lifts from the base without moving the camera.",
    "Switch the shape to Full and compare the top platforms with the stepped version.",
    "Change the viewing angle. Raise Inspect joins to find repeated outlines at the chosen resolution, especially near couplers."
  ],
  tubes:[
    "Follow a thin branch back to a thicker parent. Choose Centres in the output menu to see the spines without the surfaces.",
    "Return to Out. Change Fork at to move both junctions. Branch angle turns each fork around the parent tangent.",
    "Toggle Hidden lines. Pen per tube helps identify the front tube at a crossing and lets you separate it for plotting."
  ]
};

export const scienceIndex=base=>`<section class="section"><div class="index-heading"><h2>Science and structures</h2><small>20 editable projects</small></div>
<a class="organic-banner" href="${base}science/index.html"><img src="${base}science/starchart-12.svg" alt="Observations accumulating on a polar grid" loading="lazy">
<div><strong>From orbits to scaffolds</strong><p>Change a gravity field, trace a signal or assemble a structure one level at a time.</p><span>Explore the studies →</span></div></a></section>`;

export function buildScience(site,document) {
  return buildStudyPage(site,document,{
    slug:"science",series:"Science",examples:scienceExamples,steps,
    title:"Science and structures",
    intro:"Follow a moving point through a field, watch a city spread from one block or trace a branch through a bundle of tubes. These drawing studies use illustrative models.",
    summary:"Twenty animated studies of fields, signals, networks and structures."
  });
}
