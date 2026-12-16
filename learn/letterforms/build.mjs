import {letterformsExamples} from "./fixtures.mjs";
import {buildStudyPage} from "../lib/study-page.mjs";

const steps={
  lattice_type:[
    "Find the two parallel stems of the first A. Compare frames 1 and 13. Only the coloured crossbars should move.",
    "Set Bar pitch to two cells. Switch Shared grid off and on to compare letter-based spacing with one grid across both lines.",
    "Raise Crossbar reach and inspect Check openings. A diamond marks opposing bars with less than the chosen clearance. Try lowering Write to reveal the stems before the details."
  ],
  ribbontype:[
    "Compare frames 1 and 13. Watch the links between the two round letters bend in opposite directions.",
    "Switch off Link letters to see the original ribbons. Switch it back on and put a space between the two o’s to interrupt the band.",
    "Increase Ribbon width and inspect Check folds. Reduce the width or increase Letter spacing if the inner lines bunch up."
  ],
  runes:[
    "Follow the two A’s at the beginning of AAMU. Jump to the last frame to see the refrain in full.",
    "Select Runes and choose Key in the preview port. It pairs each capital with its rune in the order the letters first appear.",
    "Return to Writing and swap two lines of text. Each letter keeps its rune. Change Seed to invent another script."
  ],
  scribbletype:[
    "Compare matching letters in the two rows. Switch off Repeat by letter and look at the ends of the strokes.",
    "Restore the repeat, set Letter variation to 100% and play the timeline. Legibility changes the orbit around each letter.",
    "Bring the letters closer with Tracking and inspect Tail clearance. A diamond marks neighbouring flourishes that touch or approach one another."
  ],
  typegrating:[
    "Pick a rule at the top of the T. Follow its short sideways steps as Grid phase advances.",
    "Switch Lines to Vertical. Compare the same word at two different line pitches.",
    "Turn on Check gaps and reduce Tracking. A negative reading means the projected letter widths overlap before the grid is applied."
  ],
  fragments:[
    "Compare frames 1 and 24. Scatter moves the fragments while the line grid stays fixed.",
    "Lower Fragment keep to shorten each piece. Change Seed to choose new pieces and directions.",
    "Swap the start and end values of Scatter to break the word apart. Switch off Invert to cut the same fragments out of a field of lines."
  ],
  typerain:[
    "Read Laps per lane from left to right. The first column descends once, the second twice, the third waits and the fourth rises.",
    "Try 1 0 −1 to repeat a three-column rhythm. Only whole laps return every lane to its start.",
    "Check seam marks both wrap edges and reports split strokes. Compare 0° with 360° using the Fall slider with animation disabled. The last playback frame stops one step short of the start."
  ],
  lichen:[
    "Choose a boundary between two nearby patches and advance the timeline. Internal cracks vanish as the patches share one ink.",
    "Select Cracks in the preview port to isolate the boundaries. Count patches gives the number of groups still visible on the map.",
    "Set Join patches to 100%. The Cracks port becomes empty. Return to Out to see the remaining texture."
  ],
  stencil:[
    "Select Stencil. Its Regions input receives the letter outlines. Content receives only the Cracks port of Lichen.",
    "Select Lichen and compare the entire network with the lines inside INK. A higher Join patches value leaves fewer boundaries.",
    "Return to Stencil and increase Edge inset to separate the texture from the outlines. Try another word in Lettering."
  ],
  lettering:[
    "Select Lettering to inspect the large SEA outlines. They feed the Mask input of Typewriter Rain.",
    "Select Typewriter Rain and compare two frames. Each run moves horizontally while the mask stays still.",
    "Try smaller glyphs for a sharper edge. The mask tests the centre of each cell, so parts of individual characters may extend outside it."
  ]
};

export const letterformsIndex=base=>`<section class="section"><div class="index-heading"><h2>Letterform studies</h2><small>10 editable projects</small></div>
<a class="organic-banner" href="${base}letterforms/index.html"><img src="${base}letterforms/lattice_type-12.svg" alt="Two rows of lettering with a shared grid of crossbars" loading="lazy">
<div><strong>Build a word stroke by stroke</strong><p>Link letters with ribbons, invent a script and gather scattered fragments into a word. Compare five frames from each animation.</p><span>Explore the studies →</span></div></a></section>`;

export function buildLetterforms(site,document) {
  return buildStudyPage(site,document,{
    slug:"letterforms",series:"Letterforms",examples:letterformsExamples,steps,
    title:"Letters in motion",
    intro:"Pull a ribbon between two letters or watch a word come together line by line. In the last two studies, letter outlines act as windows onto moving patterns.",
    summary:"Ten editable studies in writing, repeating symbols, animated type and texture."
  });
}
