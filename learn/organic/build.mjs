import fs from "node:fs/promises";
import path from "node:path";
import {defs, organicExamples, patch, frame, svg, samples} from "./fixtures.mjs";

const steps = {
  fur: [
    "Select Fur. Lissajous supplies the host line. Vector Field connects to Field, the second input.",
    "Set Brush to zero, then try −60°. Increase Soft tip to keep more of the stroke straight before it bends.",
    "Use two pens to separate the host from the hairs. Increase Spacing if the crossing fills in."
  ],
  hairs: [
    "Select Hairs and play the timeline. Centre X on Vector Field moves from 30% to 70% and back.",
    "Turn Field influence down to zero. The roots stay put while their direction returns to the local flow.",
    "Raise Check tips to 1 mm. The small guide marks flag nearby tips in the preview only."
  ],
  grid_hairs: [
    "Select Grid Hairs. A wave reaches every cell through the Field input. Compare frames 1 and 13.",
    "Lower Field influence to 40% to let the Tufts pattern compete with the wave.",
    "Set Cell gap to 2 mm. Try Draw grid with a third pen to inspect the border clearance."
  ],
  smoke: [
    "Select Smoke and play Drift. The guides steer two ribbons before the camera rotates and fits them to the sheet.",
    "On Vector Field, change Angle from −90° to −60°. Return to Smoke and compare the lean.",
    "Try three filaments before a full plot. Each filament is a continuous stroke."
  ],
  myco_net: [
    "Select Root Web. Advancing tips join older branches inside the Join radius. Read the joined tip count below the preview.",
    "Compare 0 and 1.1 mm at the same frame. Keep the seed fixed and watch where growth stops.",
    "Colour new branches gives forks born in the second half of the chosen growth interval their own pen."
  ],
  myceliumfill: [
    "Select Mycelium Fill. One Lissajous curve feeds Network. A second, smaller curve feeds Nutrients and never prints on its own.",
    "Set Nutrient boost to zero, then restore 155%. Feed radius widens the band. Field influence bends the strands without moving the centre line.",
    "Play Growth to reveal each line from its start. Check the narrowest gaps at frame 24 before plotting."
  ],
  mold: [
    "Select Mold. Manual growth is animated from 25% to 100%. The colonies start in seed order.",
    "Compare Stagger at zero and 64% on frame 7. Both settings reach the full drawing at frame 24.",
    "Switch to Mycelium to grow branching threads. A lower spore density in Mold mode reduces short pen strokes."
  ],
  spore_print: [
    "Select Spore Print. Under Preview & export choose Dust. Start angle 270° begins the sweep at the top.",
    "Compare frames 7 and 19. The specks that have already landed stay in place as Deposit rises.",
    "Choose Print for gills and dust together. Plot Dust separately only for a deliberate second ink pass."
  ],
  mushroom: [
    "Select Mushroom and use the Out port. The cap is a chanterelle with a folded rim.",
    "Compare frames 1 and 13. At 100% Follow rim the spacing follows the surface distance. At zero the gills use angular spacing.",
    "Increase Gill spacing for a broader nib. Select Mesh to inspect the same cap without its pen texture."
  ],
  blobrings: [
    "Select Blob Rings and play Phase. The centres stay fixed as rings contract and expand.",
    "Set Delay to zero for a shared pulse. Return to 40° to let the movement pass from one blob to the next.",
    "Check the contracted rings at full size. Reduce Breath if adjacent ink lines touch."
  ],
  ink_burst: [
    "Select Ink Burst. The keyframes rotate Direction clockwise from the right.",
    "Pause at frame 7. Compare Direction bias at zero and 75%. Watch the stems and their droplets turn together.",
    "Lower Filament density if ink gathers on the crowded side. Keep the seed unchanged while comparing."
  ],
  lace: [
    "Select Lace and keep Pattern on Braid. Follow one thread to see how it alternates between over and under.",
    "Set Crossing gap to zero, then restore 2.4 mm. Phase turns the ring by one full repeat over the animation.",
    "Try both threads with the same pen. If the crossings close up on paper, widen the gap."
  ],
};

export const organicIndex = base => `<section class="section"><div class="index-heading"><h2>Organic studies</h2><small>12 editable projects</small></div>
<a class="organic-banner" href="${base}organic/index.html"><img src="${base}organic/hairs-12.svg" alt="Curved hairs flowing around a vortex" loading="lazy">
<div><strong>Draw with a shared field</strong><p>Comb a line, grow a network or weave two threads. Compare five frames and open each drawing in Muusia.</p><span>Explore the studies →</span></div></a></section>`;

export async function buildOrganic(site,document) {
  const out=path.join(site,"organic");
  await fs.mkdir(out,{recursive:true});
  const links=[], studies=[];
  for (const [i,lesson] of organicExamples.entries()) {
    const {key,title,desc}=lesson, project=patch(lesson), name=defs[key].name;
    const number=String(i+1).padStart(2,"0");
    links.push(`<a href="#${key}"><span>${number}</span> ${name}</a>`);
    await fs.writeFile(path.join(out,key+".muusia.json"),JSON.stringify(project));
    for (const idx of samples) {
      const drawing=frame(project,idx);
      await fs.writeFile(path.join(out,key+"-"+idx+".svg"),svg(drawing,project.canvas));
    }
    const frames=samples.map(idx=>`<a href="${key}-${idx}.svg" data-sample="${idx+1}" aria-label="Show frame ${idx+1} of ${name}" aria-current="${idx===12}">${idx+1}</a>`).join("");
    studies.push(`<section class="organic-study" id="${key}"><div>
      <span class="eyebrow">${number} / ${name}</span><h2>${title}</h2><p>${desc}</p>
      <ol>${steps[key].map(text=>`<li>${text}</li>`).join("")}</ol>
      <a class="organic-file" download href="${key}.muusia.json">Download ${name} project ↓</a></div>
      <figure><img src="${key}-12.svg" loading="lazy" alt="${title}, frame 13" width="630" height="480">
      <figcaption><span>Frame</span>${frames}<a class="organic-zoom" href="${key}-12.svg" target="_blank" rel="noopener">Full size ↗</a></figcaption></figure></section>`);
  }
  const body=`<header class="manual-intro"><span class="eyebrow">12 studies / 24 frames each</span>
    <h1 class="article-title">Organic motion</h1><p class="article-summary">Let a wave comb a sheet of strokes. Follow a growing root or separate the dust from a spore print.</p></header>
    <p>Pick a frame under each drawing. Download the project and open it in Muusia, or find its title under Help → Organic. Select the last node and play the timeline. The drawings use a 210 × 160 mm sheet.</p>
    <nav class="organic-nav" aria-label="Organic studies">${links.join("")}</nav>
    ${studies.join("")}<a href="../tutorials/index.html">← All tutorials</a>`;
  await fs.writeFile(path.join(out,"index.html"),document("Organic motion","Twelve editable studies in fields, growth and pen drawing.",body,"../","tutorials"));
  return 1;
}
