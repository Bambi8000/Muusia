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
  const {limitsExamples}=await import("../src/limits-examples.js");
  const {registerExamples,frame,svg}=await import("../learn/lib/study-runtime.mjs");
  await registerExamples(limitsExamples);
  const records={studies:{}};
  const browser=await chromium.launch({channel:"chrome",headless:true,args:["--disable-background-networking"]});
  try {
    for(const {key} of limitsExamples) {
      const page=await browser.newPage({viewport:{width:1800,height:1200}});
      const errors=[],downloads=[];
      page.setDefaultTimeout(35000);
      page.on("pageerror",err=>errors.push(err.message));
      page.on("dialog",d=>{errors.push(d.message());return d.dismiss();});
      page.on("download",d=>downloads.push(d.suggestedFilename()));
      const button=name=>page.getByRole("button",{name,exact:true});
      const download=async action=>{
        const [file]=await Promise.all([page.waitForEvent("download"),action()]);
        return fs.readFileSync(await file.path());
      };
      const load=file=>page.locator("input[type=file]").first().setInputFiles(file);
      try {
        await page.route(/^https?:/,r=>r.abort());
        await page.goto(pathToFileURL(path.resolve("dist/index.html")).href);
        const file="dist/learn/limits/"+key+".muusia.json";
        const json=fs.readFileSync(file),p=JSON.parse(json);
        await load(file);
        await page.getByLabel("Optimize route",{exact:true}).uncheck();
        await page.getByText("Calculating preview…",{exact:false}).first().waitFor({state:"hidden"});
        const bytes=await download(()=>button("SVG × 24").click());
        const members=Object.values(unzipSync(bytes));
        assert.equal(members.length,24);
        const hash=createHash("sha256");
        for(const [i,b] of members.entries()) {
          assert.equal(strFromU8(b),svg(frame(p,i),p.canvas));
          hash.update(b);
        }
        records.studies[key]={patch:sha(json),frames:24,svgSha256:hash.digest("hex")};
        if(key==="seamless_tile"){
          const reload=async()=>{
            await page.reload();
            await load({name:"tile.muusia.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(p))});
            await page.getByText("Calculating preview…",{exact:false}).first().waitFor({state:"hidden"});
          };
          Object.assign(p.root.nodes[0].params,{hlines:60,vlines:60,res:1.5});
          await reload();
          await page.getByRole("alert").filter({hasText:/Incomplete.*118000/}).first().waitFor();
          const exportSVG=button("EXPORT SVG (laser / vector)");
          if(await exportSVG.isEnabled())await exportSVG.click();
          assert.equal(await button("Download .svg").count(),0);
          assert.equal(downloads.length,1);
          p.root.nodes[1].params.view="Single unit";
          await reload();
          await page.getByLabel("Optimize route",{exact:true}).uncheck();
          await exportSVG.click();
          const recovered=await download(()=>button("Download .svg").click());
          assert.equal(sha(recovered),sha(svg(frame(p,0),p.canvas)));
          records.recovered=sha(recovered);
        }
        assert.deepEqual(errors,[]);
        console.log(key,"OK");
      } catch(error) {
        console.error(key,error.message.slice(0,450),errors,(await page.locator("body").innerText()).split("\n").filter(s=>/fail|mismatch|invalid|thread|missing|error/i.test(s)).slice(-4));
        process.exitCode=1;
      } finally { await page.close(); }
    }
  } finally { await browser.close(); }
  if(process.exitCode) return;
  const file="learn/limits/browser-checks.json";
  if(process.argv.includes("--record")) fs.writeFileSync(file,JSON.stringify(records,null,2)+"\n");
  else assert.deepEqual(records,JSON.parse(fs.readFileSync(file)));
})().catch(err=>{console.error(err);process.exitCode=1;});
