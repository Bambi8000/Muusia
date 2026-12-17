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
  const {creativeExamples}=await import("../src/creative-examples.js");
  const {registerExamples,frame,svg}=await import("../learn/lib/study-runtime.mjs");
  await registerExamples(creativeExamples);
  const records={studies:{}};
  const browser=await chromium.launch({channel:"chrome",headless:true,args:["--disable-background-networking"]});
  try {
    for(const {key} of creativeExamples) {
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
        const file="dist/learn/creative/"+key+".muusia.json";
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
        if(key==="portrait") {
          const n=p.root.nodes[0];
          delete n.motion;
          Object.assign(n.params,{stringNails:320,stringLines:2400,stringWidth:.012,quality:4,detail:.5});
          await page.reload();
          await load({name:"resume.muusia.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(p))});
          await page.getByText(/thread lines saved/).first().waitFor();
          await button("Cancel").click();
          await button("Resume thread").click();
          await page.getByText(/Fine thread .* [1-9][0-9]* reused/).first().waitFor();
          await page.getByLabel("Optimize route",{exact:true}).uncheck();
          await button("EXPORT SVG (laser / vector)").click();
          const resumed=await download(()=>button("Download .svg").click());
          assert.equal(sha(resumed),sha(svg(frame(p,0),p.canvas)),"resumed SVG differs from cold fit");
          records.resumed=sha(resumed);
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
  const file="learn/creative/browser-checks.json";
  if(process.argv.includes("--record")) fs.writeFileSync(file,JSON.stringify(records,null,2)+"\n");
  else assert.deepEqual(records,JSON.parse(fs.readFileSync(file)));
})().catch(err=>{console.error(err);process.exitCode=1;});
