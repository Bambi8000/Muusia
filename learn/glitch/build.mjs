import {glitchExamples,patch} from "./fixtures.mjs";
import {buildStudyPage} from "../lib/study-page.mjs";

const steps = {
  glitch: [
    "Compare frames 1 and 13. Protected Y moves the circle down the page. A line that touches it survives even when Drop strokes would remove it.",
    "Increase Protected radius to 45 mm. Look for the straight parts of the lines inside the circle.",
    "Switch off Show dropped strokes to see the gaps as they will print. Check the paper edges if you increase Displacement."
  ],
  glitch3d: [
    "Play the timeline. Depth delay uses the relief to give different parts of the drawing different phases.",
    "Set Depth delay to zero and replay with Drift at zero. Restore the delay and change Relief scale to make the moving areas smaller.",
    "Toggle Color split. With the second pen on, Show overlaps marks the overlap between bands in the preview."
  ],
  glitch_loom: [
    "Watch Max Warp Shift move the rows. Raise Alternate gaps to 3 mm to shorten opposite ends on successive rows.",
    "In the preview port menu choose Warp for loose threads, then Weft for the shifted rows.",
    "Export each port with the same paper size for separate passes. Return to Fabric to check their alignment."
  ],
  flash_distort: [
    "Read the six numbers in Rhythm. A positive value moves a strip along the arrow, zero holds it still and a negative value reverses it.",
    "Try 1 0 −1 0 for alternating shifts and rests. Play Rhythm phase to slide from one beat to the next.",
    "Compare Show closures with Close cut faces switched off. Only closed slices can be filled individually downstream."
  ],
  cellular_mosaic: [
    "Compare frames 1 and 24. Pair influence gradually makes two neighbours share the same displacement.",
    "At frame 24, change Linked seams from Across to Down. Follow a ring across the new seams.",
    "Use Check edges to read the shortest remaining edge. Increase Cell Size if there are too many tiny fragments."
  ],
  origami_glitch_fold: [
    "Look at the three arrows. Each one indicates which half moves on that fold. Play Turn per fold.",
    "Switch off Print intermediate folds to isolate the last state. Earlier stages use real pen strokes when enabled.",
    "Toggle Reverse every other side and compare where the lines collect. Try Fold count 2 for a lighter drawing."
  ],
  torn: [
    "Start at frame 1. Follow the tear across the rings to frame 24. A smaller Detail value gives the advancing edge more points.",
    "Choose Side − and Side + in the preview port menu. Each cuts the result at the straight centre line and leaves the ends open.",
    "Return to Torn. Check width measures the sampled band. Inspect the remaining bridges before plotting."
  ],
  smear: [
    "Compare the streaks near the corners at frames 1 and 13. Edge taper leaves the middle of the edge at full length.",
    "Change From edge to All and Streaks to Free (bridge) to join entries to exits.",
    "Set Bridge limit to 30 mm. The preview flags long crossings while keeping the exported lines intact."
  ],
  magnet: [
    "Play Pole 2 strength. Negative values pull the grid towards the second centre. Positive values push it away.",
    "Look for Show neutral samples where the two forces nearly cancel. Move Pole 2 X closer to the first centre.",
    "Connect an extra drawing to Pole 2. Its first point now places the second pole. Disconnect it to use the coordinates again."
  ],
  tangle: [
    "Compare the left and right sides of the crossing count at frame 1. The first number describes the input.",
    "Play Unwind. The outer rows straighten first. At frame 24 the original grid returns.",
    "Try a rectangular Zone. The count excludes shared endpoints. Reduce the number of source lines if a count is unavailable."
  ],
  squiggle: [
    "Look down one column of steps. Paper X synchronises the height sequence across the rows.",
    "Switch Phase reference to Path and compare the bends. Try a rhythm of 1 0 0 -1 to insert a longer rest.",
    "Increase Period to 15 mm. Each beat now covers more paper. Play Rhythm phase to shift the heights."
  ],
  stripediscs: [
    "Compare the centre stripes at frames 1 and 13. Disc phase slides the pattern by half a spacing.",
    "Turn off Lock disc phase to cut each disc from the background again. A wired drawing always keeps its own pattern.",
    "Restore the lock and raise Check tips to 8 mm. Inspect the short chords near each rim before selecting a frame."
  ],
  barbed_wire: [
    "Pause at frame 13 and inspect the star motifs around each bend.",
    "Set Turn limit to zero, then try 35°. Compare the number of crowded corners and the spacing along the straight parts.",
    "Use Preview reach to check clearance between rows. Reduce the motif length or use fewer rows if they overlap."
  ]
};

export const glitchIndex = base => `<section class="section"><div class="index-heading"><h2>Glitch studies</h2><small>13 editable projects</small></div>
<a class="organic-banner" href="${base}glitch/index.html"><img src="${base}glitch/flash_distort-12.svg" alt="A rosette cut into displaced strips" loading="lazy">
<div><strong>Break a line in rhythm</strong><p>Protect a window, pull loose threads from a drawing or open a diagonal tear. Compare five frames in each study.</p><span>Explore the studies →</span></div></a></section>`;

export function buildGlitch(site,document) {
  return buildStudyPage(site,document,{
    slug:"glitch", series:"Glitch", examples:glitchExamples, patch, steps,
    title:"Glitch and deformation",
    intro:"Start with a simple grid or a loop. Choose where the line should break, how the pieces move and which strokes reach the pen.",
    summary:"Thirteen editable studies in displacement, rhythm, folds and tears."
  });
}
