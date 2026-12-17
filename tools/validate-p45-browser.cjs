// Temporary Chrome contexts only. Synthetic form input never reaches a device.
const {chromium}=require("playwright-core");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const {pathToFileURL}=require("node:url");
const {createHash}=require("node:crypto");
const sha=data=>createHash("sha256").update(data).digest("hex");

(async()=>{
  const {paperExamples}=await import("../src/paper-examples.js");
  const records={};
  const browser=await chromium.launch({channel:"chrome",headless:true,args:["--disable-background-networking"]});
  try {
    for(const {key} of paperExamples) {
      const page=await browser.newPage({viewport:{width:1800,height:1200}});
      const errors=[];
      page.setDefaultTimeout(7500);
      page.on("pageerror",err=>errors.push(err.message));
      page.on("dialog",d=>{errors.push(d.message());return d.dismiss();});
      const button=name=>page.getByRole("button",{name,exact:true});
      const save=async()=>{
        const [file]=await Promise.all([page.waitForEvent("download"),button("Save").click()]);
        return JSON.parse(fs.readFileSync(await file.path()));
      };
      const select=async id=>{
        const node=page.locator('[data-node-id="'+id+'"] > div:first-child');
        await node.waitFor({state:"attached"});
        await node.dispatchEvent("mousedown",{button:0,buttons:1});
        await page.mouse.up();
      };
      const paper=page.locator("[data-paper-check]"),time=page.locator("[data-plot-timing]");
      const open=async()=>{
        await page.locator("summary").filter({hasText:"Plot check ·"}).first().click();
        return paper.innerText();
      };
      const seconds=async()=>Number((await time.innerText()).match(/estimate ([\d.]+) s/)[1]);
      try {
        await page.route(/^https?:/,r=>r.abort());
        await page.goto(pathToFileURL(path.resolve("dist/index.html")).href);
        const file="dist/learn/paper/"+key+".muusia.json";
        const json=fs.readFileSync(file),p=JSON.parse(json);
        await page.locator("input[type=file]").first().setInputFiles(file);
        await select(p.root.outputId);
        await page.getByLabel("Optimize route",{exact:true}).uncheck();
        const text=await open();
        records[key]={patch:sha(json),paper:text.replace(/ +\n/g,"\n")};
        if(key!=="needle") {
          assert.match(await time.innerText(),/Servo Untested/);
          records[key].seconds=await seconds();
        }
        if(key==="bleed") {
          assert.match(text,/right 2 mm/);
          assert.match(text,/right 2.15 mm/);
          const input=paper.getByLabel("Allowed bleed mm");
          await input.fill("3");
          assert.match(await paper.innerText(),/Within allowed bleed/);
          assert.equal(await paper.locator("button").count(),0);
          await input.fill("0");
          await paper.getByRole("button",{name:/Add Move/}).click();
          const saved=await save(),added=saved.root.nodes.at(-1),edge=saved.root.edges.at(-1);
          assert.equal(saved.root.nodes.length,p.root.nodes.length+1);
          assert.equal(added.type,"move_scale");
          assert.ok(Math.abs(added.params.dx+2.15)<1e-6);
          assert.equal(edge.from,p.root.outputId);
          assert.equal(edge.to,added.id);
          assert.match(await open(),/Ink footprint · inside/);
          await select(p.root.outputId);
          await open();
          await paper.getByRole("button",{name:/Add Crop/}).click();
          assert.match(await open(),/Ink footprint · inside/);
          const cropped=await save();
          assert.equal(cropped.root.nodes.at(-1).type,"crop");
          assert.equal(cropped.root.edges.at(-1).from,p.root.outputId);
        }
        if(key==="width") {
          assert.match(text,/Reference width 0.3 mm · 0 short/);
          await select(9001);
          await page.locator("summary").filter({hasText:"Pen measurements"}).click();
          await page.getByLabel(/Measured line width/).fill("0.5");
          await button("Save measured values").click();
          await select(p.root.outputId);
          assert.match(await open(),/Measured width 0.5 mm · 1 short/);
        }
        if(key==="retrace") assert.match(text,/retracing · 60 mm/);
        if(key==="short") {
          await time.getByText("Record actual duration").click();
          await time.getByLabel("Material").fill("Synthetic");
          await time.getByLabel("Test drawing").fill("Fixture");
          await time.getByLabel("Measured seconds").fill("10");
          await time.getByText("Save observation").click();
          await time.getByText(/Observations · 1/).click();
          assert.match(await time.innerText(),/actual 10 s · error/);
          const hardware=page.locator("[data-machine-checks]");
          if(!await hardware.isVisible()) await page.locator("[data-machine-setup]").click();
          await hardware.getByText("Record a physical test").click();
          await hardware.getByLabel("Material").fill("Synthetic");
          await hardware.getByLabel("Test drawing").fill("Fixture");
          await hardware.getByLabel("Observed result").selectOption("Fail");
          await hardware.getByLabel("Observation",{exact:true}).fill("Synthetic failure");
          await hardware.getByText("Save observation").click();
          assert.match(await hardware.innerText(),/Servo · Fail/);
          const saved=await save();
          assert.equal(saved.machines[saved.machineIdx].plotChecks.length,2);
          await page.reload();
          await page.locator("input[type=file]").first().setInputFiles({
            name:"synthetic.muusia.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(saved))
          });
          await select(p.root.outputId);
          await open();
          assert.match(await time.innerText(),/Servo Fail \(slot 0\)/);
        }
        if(key==="long") assert.ok(await seconds()>records.short.seconds);
        if(key==="service") {
          assert.match(await time.innerText(),/1 pen change ·/);
          assert.match(await time.innerText(),/4 pauses/);
          await time.getByLabel("Seconds per pen change").fill("15");
          await time.getByLabel("Seconds per service pause").fill("5");
          assert.ok(Math.abs(await seconds()-records[key].seconds-35)<.001);
        }
        if(key==="needle") {
          assert.match(text,/80 stationary Z operations/);
          assert.equal(await paper.locator("button").count(),0);
          assert.equal(await time.count(),0);
        }
        assert.deepEqual(errors,[]);
        console.log(key,"OK");
      } catch(error) {
        console.error(key,error.message.slice(0,600),errors,records[key]);
        process.exitCode=1;
      } finally { await page.close(); }
    }
  } finally { await browser.close(); }
  if(process.exitCode) return;
  const file="learn/paper/browser-checks.json";
  if(process.argv.includes("--record")) fs.writeFileSync(file,JSON.stringify(records,null,2)+"\n");
  else assert.deepEqual(records,JSON.parse(fs.readFileSync(file)));
})().catch(err=>{console.error(err);process.exitCode=1;});
