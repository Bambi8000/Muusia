import {natureExamples} from "./fixtures.mjs";
import {buildStudyPage} from "../lib/study-page.mjs";

const steps = {
  bluesprig: [
    "At frame 1, pick a joint near the base and another near the top.",
    "At frame 13, compare the tips on the low branches with those above them. The stem stays in place.",
    "Change the number of branches and replay the opening. The terminal bud always comes last."
  ],
  burr_cluster: [
    "Follow the long bristles around the outside of the burr from frame 1 to frame 13.",
    "Narrow Spike sector to 45° to leave most of the surface bare.",
    "Select Check seams to find double bristles where lobes meet. Reduce the number of spikes if the seams fill in."
  ],
  kaisla: [
    "Follow the highest tip through the five frames. Compare it with the shortest tip.",
    "Set Height lag to zero for a shared gust, then raise it to 180°.",
    "Inspect Multi-pass joints before plotting. A larger pitch reduces the number of strokes along each stalk."
  ],
  reedsnow: [
    "Find the hinge diamonds. Move Hinge towards the base and compare the amount of stalk that bends.",
    "Step through the thaw. Each stem straightens on its own schedule.",
    "Reverse the sign of Snow bend to put the load on the other side."
  ],
  rootveg: [
    "Compare frames 1 and 24. Find the point where each crown meets its carrot.",
    "Animate Tops growth instead of Body growth for a second pass through the season.",
    "Raise Min root until stray short strokes disappear. Longer root hairs remain attached."
  ],
  potato: [
    "Follow a large and a small potato. The shoots first appear on the larger one.",
    "Lower Size delay to zero and replay the growth to start all the shoots together.",
    "Try a stronger irregularity. Check eyes flags eye marks that extend outside the skin."
  ],
  fruits: [
    "Choose Section in Cut. Follow the moving boundary between peel and flesh.",
    "Go to frame 24 and select Seeds in the preview port. Try Avocado to exchange the ring of pips for a single pit.",
    "Return to Out. Shortest fill helps identify tiny strokes left by a partial section."
  ],
  mushroom: [
    "Compare frame 1 with frame 13. The two profiles sample opposite sides of the same cap.",
    "Lower the waviness and repeat the turn. Watch the change near the rim.",
    "Switch off Profile section to recover the full drawing. Follow rim controls gill spacing in this view."
  ],
  spore_print: [
    "Select the print and zoom in at the centre. Inspect gill bases marks the closest two visible starts.",
    "Compare the reported distance at frames 1 and 13 with the width of your nib.",
    "Choose the Dust port and reduce Deposit to expose just one sector of spores."
  ],
  trunks: [
    "Look at the marks on one trunk at frames 1 and 13. The silhouette stays fixed.",
    "Reduce Season strength for a smaller change between winter and summer.",
    "Increase taper and inspect Check crown. A diamond marks bark strokes that may touch near the top."
  ],
  wood: [
    "Read the rings from the centre out. Follow six dry years beginning at year 14.",
    "Move First dry year towards the bark. Keep the end of the drought inside the number of rings.",
    "Show narrow year traces the tightest nominal growth interval. The reported width precedes paper fitting."
  ],
  pebble: [
    "Open Eye layout. Drag one point towards the other and watch the two centres converge.",
    "Compare the tightest turns at frames 1 and 13. Check gap measures corresponding samples one turn apart.",
    "Reduce the number of turns for a broad nib. The editor uses up to three eyes."
  ],
  stone: [
    "Pick a stone with a nearly straight edge and follow its corners through the animation.",
    "Raise Merge below to remove shallower turns. Interior lines still meet the remaining corners.",
    "Inspect hatching lists lengths for the sectors between the interior spokes. Change the hatch density to reduce ink use."
  ],
  clouds: [
    "Track a low cloud and a high cloud across the same frames. Compare how far each travels.",
    "Rotate Light and look for the matching shift in every cloud’s shading.",
    "Check crossings marks intersections of horizontal shading and the cloud outline. Reduce Shadow offset to bring them closer."
  ],
  comets: [
    "Compare the fan direction at frames 1 and 13. Follow a single nucleus around the arc.",
    "Reduce Orbit radius to bring the track closer to the original centre.",
    "Lengthen the tail and inspect Check sheet edge. Shorten it if several strands meet the same paper edge."
  ],
  mooncraters: [
    "Follow the short arcs between a crater floor and its rim. The long closed rings stay fixed.",
    "Change the number of Shadow arcs to control the darkness on the far side.",
    "Keep Outlines and switch to 3D. Check rim bounds marks truncated rims and rings projected below a quarter of their width."
  ],
  skyline: [
    "Select City and leave the texture enabled. Follow the light wave along a row of windows.",
    "Reduce Window cycle to leave more of the window pattern constant.",
    "Choose Roofs in the preview port. Only horizontal roof edges remain, ready to feed another node."
  ],
  snowflake: [
    "Start at frame 1 with the main arms. Watch the first branches finish before the next ones open.",
    "Try depth 2, then depth 3. Compare the smallest branches at frame 24.",
    "Set Check nib to the pen width in millimetres. With open strokes, inspect the shortest branch in nib widths."
  ],
  fish: [
    "Choose a fish with a forked tail. Watch the head and tail through one cycle.",
    "Set Tail lag to zero, then try 180°. Compare the bend near the tail.",
    "Check body boxes highlights possible collisions. Reduce size or count if the actual silhouettes touch."
  ],
  whale: [
    "Follow the fountain from a quiet surface to the peak of a breath at frame 13.",
    "Choose Surface in the preview port and move Waterline to reveal more of the whale.",
    "Return to Lines. Check envelope shows the bounds of the body and spray together."
  ],
  gull_tracks: [
    "Pick the first pair of tracks. They keep their position as the gull walks away.",
    "Increase Pause to four beats and step through the frames after every fourth print.",
    "Change Second foot to another pen or switch off Alternate feet for a single pass."
  ],
  worm: [
    "Follow the legs on opposite sides of a single segment.",
    "Set Pair lag to zero for a shared rhythm. Raise it gradually to send the step along the body.",
    "Inspect Foot gap on a tight bend. Increase leg spacing if adjacent tips come too close."
  ],
  hands: [
    "Compare the starting poses in the two rows. Follow the index finger and little finger on one hand.",
    "Set Finger delay to zero for a simultaneous grip. Raise it to close the fingers in sequence.",
    "Check fingertips highlights nearby projected tips. Turn off Pose strip to work on one starting pose."
  ],
  microbes: [
    "Pick a cell by its colour. Follow its interior marks through the split.",
    "Change the organism type and compare the paired shapes at frame 24. Both inherit the same details.",
    "Inspect membrane estimates the smallest sampled gap. Try a single membrane if the inner lines crowd together."
  ]
};

export const natureIndex = base => `<section class="section"><div class="index-heading"><h2>Nature studies</h2><small>24 editable projects</small></div>
<a class="organic-banner" href="${base}nature/index.html"><img src="${base}nature/fish-12.svg" alt="A school of fish at different phases of a tail beat" loading="lazy">
<div><strong>Follow a season in motion</strong><p>Open a bud, bend a reed in the wind and follow a school of fish. Compare five frames and try each drawing in Muusia.</p><span>Explore the studies →</span></div></a></section>`;

export function buildNature(site,document) {
  return buildStudyPage(site,document,{
    slug:"nature", series:"Nature", examples:natureExamples, steps,
    title:"Growth, seasons and movement",
    intro:"Start with a bare sprig. Follow growth from the first bud to the last berry, then explore how a shared wind, a changing light or a delayed step can move a whole drawing.",
    summary:"Twenty-four editable studies of plants, weather, landscapes and living creatures."
  });
}
