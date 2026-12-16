import fs from "node:fs/promises";
import path from "node:path";
import {defs, patch as studyPatch, frame, svg, samples} from "./study-runtime.mjs";

export async function buildStudyPage(site,document,{slug,series,examples,steps,title,intro,summary,patch=studyPatch}) {
  const out=path.join(site,slug);
  await fs.mkdir(out,{recursive:true});
  const links=[], studies=[];
  for (const [i,lesson] of examples.entries()) {
    const {key,title,desc}=lesson, project=patch(lesson), name=lesson.nodeLabel ?? defs[key].name;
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
  const body=`<header class="manual-intro"><span class="eyebrow">${examples.length} studies / 24 frames each</span>
    <h1 class="article-title">${title}</h1><p class="article-summary">${intro}</p></header>
    <p>Pick a frame under each drawing. Download the project and open it in Muusia, or find its title under Help → ${series}. Select the last node and play the timeline. The drawings use a 210 × 160 mm sheet.</p>
    <nav class="organic-nav" aria-label="${series} studies">${links.join("")}</nav>
    ${studies.join("")}<a href="../tutorials/index.html">← All tutorials</a>`;
  await fs.writeFile(path.join(out,"index.html"),document(title,summary,body,"../","tutorials"));
  return 1;
}
