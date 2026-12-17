import fs from "node:fs/promises";
import path from "node:path";
import { timelineExamples } from "../../src/timeline-examples.js";
import { registerExamples,patch,frame,svg } from "../lib/study-runtime.mjs";

await registerExamples(timelineExamples);
const steps={
  loop:["Compare Last → first with First → next start. The return is one regular step. The next cycle starts at the same point.",
    "Try a single frame. Only one drawing is measured. There is no seam to compare."],
  hold:["Look for Hold in the check. It identifies the intentional change of pose. Read the actual distance even when the jump is expected.",
    "Switch the Move X keyframe to Loop. Compare the return step again."],
  end:["End includes both limits. The difference between the two poses is 36 mm. A second cycle is unnecessary.",
    "Move the timeline to frame 12 and read the Move X keyframe value."],
  lock:["Fit (contain) centres every pose separately. Series lock uses a common anchor and scale so the orbit remains visible.",
    "With Series lock selected, increase Travel X to 60 mm. Run Check all frames on Fit to Canvas and inspect the frame numbers outside the sheet.",
    "Choose Lock series fit. Check again, save the project and reopen it. The same scale applies to every sheet."],
  take:["The recorded channel overrides a Move X keyframe. The timeline returns to frame 1. The next-cycle test lets the recording continue so a different period is visible.",
    "At 12 frames the next start is 16 mm away. At 10 it matches. No physical controller is needed."],
  toggle:["Frame sends a pulse every four frames. Three pulses leave Toggle on. The simulated next start uses two pens even though the geometry is unchanged.",
    "Set Frames to 16. Four pulses bring Toggle back to its initial state. Open Pen order and lifts to compare both starts."],
  replay:["The moving grid follows six recorded samples. The second grid uses Jitter with seed 72. Check the two pen slots and lift counts.",
    "Keep the original project and palette. Extract manifest.json, choose Replay from manifest and compare the verified archive. The replay uses the recorded route and export order.",
    "Change the seed and repeat. Muusia reports a mismatch and creates no archive. No commands are sent to a machine."]
};
export const timelineIndex=base=>`<section class="section"><div class="index-heading"><h2>Animation checks</h2><small>7 editable projects</small></div>
<a class="organic-banner" href="${base}timeline/index.html"><img src="${base}timeline/replay.svg" alt="Two crossing grids" loading="lazy">
<div><strong>From the first frame to the next cycle</strong><p>Measure motion, fix the paper position and repeat a set of pen passes.</p><span>Open the seven projects →</span></div></a></section>`;

export async function buildTimeline(site,document) {
  const folder=path.join(site,"timeline");
  await fs.mkdir(folder,{recursive:true});
  const sections=[];
  for(const [i,l] of timelineExamples.entries()) {
    const p=patch(l),k=l.key;
    await fs.writeFile(path.join(folder,k+".muusia.json"),JSON.stringify(p));
    for(const j of [0,6]) await fs.writeFile(path.join(folder,k+(j?"-7":"")+".svg"),svg(frame(p,j),p.canvas));
    sections.push(`<section class="organic-study" id="${k}"><div>
      <span class="eyebrow">0${i+1} / 12 frames</span><h2>${l.title}</h2><p>${l.desc}</p>
      <ol>${steps[k].map(text=>`<li>${text}</li>`).join("")}</ol>
      <a class="organic-file" download href="${k}.muusia.json">Download project ↓</a></div>
      <figure><img src="${k}.svg" alt="${l.title}, frame 1" width="420" height="320">
      <img src="${k}-7.svg" alt="${l.title}, frame 7" width="420" height="320">
      <figcaption>Frame 1 and frame 7 · same 210 × 160 mm sheet</figcaption></figure></section>`);
  }
  const title="From the first frame to the next cycle";
  const body=`<header class="article-header"><span class="eyebrow">Animation checks</span><h1 class="article-title">${title}</h1>
    <p class="article-summary">Open Help → Animation checks or download a project. Under Animate choose Check all frames. Measurements compare ordered path vertices before routing.</p></header>${sections.join("")}`;
  await fs.writeFile(path.join(folder,"index.html"),document(title,"Seven animation studies with downloadable projects.",body,"../","tutorials"));
  return 1;
}
