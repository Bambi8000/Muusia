// Built distribution only. Playwright writes downloads to a temporary browser
// profile. --record updates the digests after all UI and geometry checks pass.
const {chromium}=require("playwright-core");
const {unzipSync,strFromU8}=require("fflate");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const {pathToFileURL}=require("node:url");
const {createHash}=require("node:crypto");
const sha=data=>createHash("sha256").update(data).digest("hex");

(async()=>{
  const {timelineExamples}=await import("../src/timeline-examples.js");
  const {registerExamples,frame,svg}=await import("../learn/lib/study-runtime.mjs");
  await registerExamples(timelineExamples);
  const records={};
  const browser=await chromium.launch({channel:"chrome",headless:true,args:["--disable-background-networking"]});
  try {
    for(const {key} of timelineExamples) {
      const page=await browser.newPage({viewport:{width:1800,height:1200}});
      const errors=[],downloads=[];
      page.setDefaultTimeout(15000);
      page.on("pageerror",err=>errors.push(err.message));
      page.on("dialog",d=>{errors.push(d.message());return d.dismiss();});
      page.on("download",d=>downloads.push(d.suggestedFilename()));
      const button=name=>page.getByRole("button",{name,exact:true});
      const download=async action=>{
        const [file]=await Promise.all([page.waitForEvent("download"),action()]);
        return fs.readFileSync(await file.path());
      };
      const load=file=>page.locator("input[type=file]").first().setInputFiles(file);
      const replay=data=>page.getByLabel("Replay from manifest",{exact:true}).setInputFiles({
        name:"manifest.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(data))
      });
      const scan=async()=>{
        await button("Check all frames").click();
        return page.locator("[data-series-analysis]").innerText();
      };
      try {
        await page.route(/^https?:/,r=>r.abort());
        await page.goto(pathToFileURL(path.resolve("dist/index.html")).href);
        const file="dist/learn/timeline/"+key+".muusia.json";
        const json=fs.readFileSync(file),p=JSON.parse(json);
        await load(file);
        await page.getByLabel("Optimize route",{exact:true}).uncheck();
        const text=await scan();
        assert.match(text,/Within sheet/);
        if(key==="hold") assert.match(text,/Hold · an intentional/);
        if(key==="end") assert.match(text,/End · the final/);
        if(key==="toggle") assert.match(text,/First → next start · 0 mm · pen assignment changed/);
        if(key==="take") assert.match(text,/First → next start · 16 mm/);
        const bytes=await download(()=>button("SVG × 12").click());
        const members=Object.values(unzipSync(bytes));
        assert.equal(members.length,12);
        const hash=createHash("sha256");
        for(const [i,b] of members.entries()) {
          assert.equal(strFromU8(b),svg(frame(p,i),p.canvas));
          hash.update(b);
        }
        records[key]={patch:sha(json),frames:12,svgSha256:hash.digest("hex")};
        if(key==="lock") {
          p.root.nodes[1].params.travelX=60;
          const reopen=buffer=>load({name:"lock.muusia.json",mimeType:"application/json",buffer});
          await reopen(Buffer.from(JSON.stringify(p)));
          assert.match(await scan(),/Outside sheet · frames 1, 2, 6, 7, 8, 12/);
          await button("Lock series fit").click();
          assert.match(await scan(),/Within sheet/);
          const buffer=await download(()=>button("Save").click());
          const lock=JSON.parse(buffer).root.nodes.at(-1).seriesFit;
          assert.equal(lock.scale,186/270);
          await page.reload();
          await reopen(buffer);
          assert.match(await scan(),/Within sheet/);
        }
        if(key==="loop" || key==="take") {
          const n=key==="loop"?"1":"10";
          const field=page.locator('input[type=number][max="999"]').last();
          await field.fill(n);
          await field.blur();
          assert.match(await scan(),key==="loop"?/Single frame/:/First → next start · 0 mm/);
        }
        if(key==="replay") {
          await page.getByLabel("Animation export order").selectOption("pens");
          await page.getByLabel("Include replay manifest").check();
          const archive=await download(()=>button("SVG × 12").click());
          const files=unzipSync(archive);
          const manifest=JSON.parse(strFromU8(files["manifest.json"]));
          assert.deepEqual(manifest.passes.map(p=>p.pen),[0,2]);
          assert.equal(manifest.replay.takes[0].samples,6);
          assert.equal(manifest.replay.files.length,25);
          for(const row of manifest.replay.files) assert.equal(sha(files[row.name]),row.sha256);
          const buffer=await download(()=>button("Save").click());
          await page.reload();
          await load({name:"saved.muusia.json",mimeType:"application/json",buffer});
          await page.getByText("Start here",{exact:true}).waitFor();
          const second=await download(()=>replay(manifest));
          assert.equal(sha(second),sha(archive));
          records[key].twoPassZipSha256=sha(archive);
          // Local downloads only. The original replay remains independent
          // of the current route checkbox and the current export order.
          await page.getByLabel("Include replay manifest").check();
          for(const kind of ["DXF","G-code"]) {
            const batch=await download(()=>button(kind+" × 12").click());
            const meta=JSON.parse(strFromU8(unzipSync(batch)["manifest.json"]));
            assert.equal(meta.replay.files.length,12);
            const again=await download(()=>replay(meta));
            assert.equal(sha(batch),sha(again));
          }
          const count=downloads.length;
          manifest.replay.files[0].sha256="0".repeat(64);
          await replay(manifest);
          await page.getByText(/Replay mismatch · file contents/).first().waitFor();
          assert.equal(downloads.length,count);
          const changed=JSON.parse(buffer);
          changed.root.nodes.find(n=>n.type==="jitter").params.seed++;
          await page.reload();
          await load({name:"changed.muusia.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(changed))});
          await page.getByText("Start here",{exact:true}).waitFor();
          await replay(JSON.parse(strFromU8(files["manifest.json"])));
          await page.getByText(/Replay mismatch · seeds/).first().waitFor();
          assert.equal(downloads.length,count);
        }
        assert.deepEqual(errors,[]);
        console.log(key,"OK");
      } catch(error) {
        console.error(key,error.message.slice(0,320),errors,(await page.locator("body").innerText()).split("\n").filter(s=>/fail|mismatch|invalid|verified|missing/i.test(s)).slice(-4));
        process.exitCode=1;
      } finally { await page.close(); }
    }
  } finally { await browser.close(); }
  if(process.exitCode) return;
  const file="learn/timeline/browser-checks.json";
  if(process.argv.includes("--record")) fs.writeFileSync(file,JSON.stringify(records,null,2)+"\n");
  else assert.deepEqual(records,JSON.parse(fs.readFileSync(file)));
})().catch(err=>{console.error(err);process.exitCode=1;});
