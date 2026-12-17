// Run against npm run build with playwright-core and local Chrome.
// Never connect to a network, a print service or a device.
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

async function check(page,key) {
  const button = name => page.getByRole("button",{name,exact:true});
  const load = file => page.locator("input[type=file]").first().setInputFiles(file);
  const hint = page.getByText("Start here",{exact:true}).first();
  const download = async name => {
    const [file] = await Promise.all([page.waitForEvent("download"),button(name).click()]);
    return fs.readFileSync(await file.path());
  };
  await page.route(/^https?:/,route=>route.abort());
  await page.goto(pathToFileURL(path.resolve("dist/index.html")).href);
  if (key==="help") {
    await page.getByTitle("Help & examples",{exact:true}).click();
    await page.getByText(/A nib and a bitmap/).first().locator("../..").getByRole("button",{name:"Load"}).click();
    assert.match(await hint.locator("..").innerText(),/Frame 1 · Import PDF #9001 · output 1/);
    return;
  }
  if (key==="legacy") {
    await load("dist/learn/examples/tutorial-physical-plot.muusia.json");
    assert.match(await hint.locator("..").innerText(),/Source .*Frame 1 .*output 1/);
    return;
  }
  await load("dist/learn/controls/"+key+".muusia.json");
  await hint.waitFor();
  const card = page.locator('[data-node-id="9001"]');
  if (key==="grid") {
    for(let i=0;i<5;i++) await page.getByTitle("Next frame",{exact:true}).first().click();
    await page.getByText(/Adjusted 75 mm → 60 mm/).first().waitFor();
    await page.getByTitle(/^Guide for the selected/).click();
    const settings=page.locator("details").filter({hasText:"Current settings"}).first();
    await settings.locator("summary").click();
    await settings.getByText(/Adjusted 75 mm → 60 mm/).first().waitFor();
    await page.getByTitle(/^Guide for the selected/).click();
  }
  if (key==="lathe" || key==="slice_raster") {
    await card.getByRole("button",{name:/Parameter sources/}).click();
    const param=key==="lathe"?"px":"pitch1";
    const text=await card.locator("[data-source-key="+param+"]").innerText();
    assert.match(text,key==="lathe"?/Fit canvas .*105 mm/:/Advanced slice settings .*4.5 mm/);
  }
  if (key==="pdfimport") {
    const num=card.locator("input[inputmode=decimal]").first();
    await num.fill("2");
    await num.blur();
    await page.getByText(/No vector paths on this page/).first().waitFor();
  }
  const checkPaper=async()=>{
    await button("Surface Composer").click();
    assert.equal(await page.getByLabel("Paper content mode",{exact:true}).inputValue(),"independent");
    await page.keyboard.press("Escape");
  };
  if(key==="surfacecontext") await checkPaper();
  const buffer=await download("Save");
  assert.ok(JSON.parse(buffer).root.tutorial);
  await page.reload();
  await load({name:"saved.muusia.json",mimeType:"application/json",buffer});
  await hint.waitFor();
  if (key==="thermal_text") {
    const receipt=JSON.parse(await download("DOWNLOAD RECEIPT FILE"));
    assert.deepEqual(receipt.thermalText.map(t=>t.text),["PÄIVÄ \nYÖ","Kiitos käynnistä!"]);
  }
  if (key==="pdfimport") {
    await page.getByText(/No vector paths on this page/).first().waitFor();
    await card.locator("input[type=file]").first().setInputFiles("dist/learn/controls/nib-and-bitmap.pdf");
    await page.getByText(/Page 1\/2 · 84.7 × 63.5 mm/).first().waitFor();
  }
  if(key==="surfacecontext") await checkPaper();
}

(async()=>{
  const browser=await chromium.launch({channel:"chrome",headless:true,args:["--disable-background-networking"]});
  try {
    for(const key of ["grid","slice_raster","lathe","thermal_text","pdfimport","surfacecontext","help","legacy"]) {
      const page=await browser.newPage({viewport:{width:1800,height:1200}});
      const errors=[];
      page.setDefaultTimeout(11000);
      page.on("pageerror",err=>errors.push(err.message));
      page.on("dialog",dialog=>{errors.push(dialog.message());return dialog.dismiss();});
      try {
        await check(page,key);
        assert.deepEqual(errors,[]);
        console.log(key,"OK");
      } catch(error) {
        process.exitCode=1;
        console.error(key,error.message.slice(0,600),errors);
      } finally { await page.close(); }
    }
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;});
