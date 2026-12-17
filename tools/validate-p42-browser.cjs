// Optional end-to-end probe. Run after npm run build with Chrome and
// playwright-core available to Node. All traffic stays local to the page.
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict'),crypto=require('crypto');
const app=pathToFileURL(path.resolve('dist/index.html')).href;
const sha=b=>crypto.createHash("sha256").update(b).digest("hex");
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking']});
let passed=0;
try {
 const {svg,frame,registerExamples}=await import('../learn/lib/study-runtime.mjs');
 const {performanceExamples}=await import('../src/performance-examples.js');await registerExamples(performanceExamples);
 for(const key of ['gif_receipt','gif_gcode','growth','mosaic','fingerprint','river','text_roll']){
  for(const grouped of (key.startsWith('gif')?[false]:[false,true])){
   const page=await browser.newPage({viewport:{width:1800,height:1200}});
   page.setDefaultTimeout(11000);
   const failures=[],downloads=[];
   page.on('pageerror',err=>failures.push(err.message));
   page.on('download',dl=>downloads.push(dl.suggestedFilename()));
   page.on('dialog',async d=>{console.log('dialog',d.message().slice(0,120));await d.accept()});
   const btn=name=>page.getByRole('button',{name,exact:typeof name==='string'});
   try {
    await page.route(/^https?:/,r=>r.abort());
    await page.goto(app);
    const patch=JSON.parse(fs.readFileSync('dist/learn/performance/'+key+'.muusia.json'));
    const n=patch.root.nodes[0];
    if(key==='mosaic')n.motion={key:"grout",from:.1,to:2,curve:"Loop",cycles:1,phase:0};
    patch.root={nodes:[n],edges:[],bindings:[],outputId:n.id};
    const expected=sha(svg(frame(patch,20),patch.canvas));
    if(grouped)patch.root={nodes:[{id:9200,type:'group',data:patch.root,params:{},x:50,y:50}],edges:[],outputId:9200};
    await page.locator('input[type=file]').first().setInputFiles({name:'stress.muusia.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(patch))});
    const node=page.locator('[data-node-id="'+patch.root.outputId+'"] > div:first-child');
    await node.waitFor({state:'attached'});await node.dispatchEvent('mousedown',{button:0,buttons:1});await page.mouse.up();
    await page.getByLabel('Optimize route',{exact:true}).uncheck();
    const ready=async()=>await page.getByText(/^Reused /).first().waitFor({state:'visible'});
    await ready();
    if(key==='gif_receipt'){
     await btn('Check all frames').click();await btn(/^Cancel check/).click();
     await btn('Check all frames').click();await page.getByText(/Most points · frame/).first().waitFor();
     const summary=await page.getByText(/Most points · frame/).first().innerText();
     assert.match(summary,/frame 2 · 221 paths · 442 points · 220 lifts/);
     await btn('SVG × 24').click();await btn('Cancel export').click();
     await page.getByText(/Export cancelled/).first().waitFor();
    }
    if(key==='gif_gcode'){
      await btn('Check all frames').click();
      await page.getByText(/Most points · frame/).first().waitFor();
      const port=page.getByLabel('Preview and export port');
      await port.selectOption('1');
      await ready();
      assert.equal(await page.getByText(/Most points · frame/).count(),0);
      await port.selectOption('0');
      await ready();
    }
    const burst=await page.evaluate(async()=>{
      const next=document.querySelector('[title="Next frame"]');
      const waiting=()=>[...document.querySelectorAll('[role=status]')].find(e=>e.innerText.includes('Calculating preview'));
      const sleep=ms=>new Promise(r=>setTimeout(r,ms));
      next.click();await sleep(8);
      const pending=waiting();
      if(!pending)throw Error('No pending preview');
      pending.querySelector('button').click();await sleep(15);
      const retry=[...document.querySelectorAll('button')].find(b=>b.textContent==='Recalculate');
      if(!retry)throw Error('No recalculate');
      retry.click();await sleep(2);
      let blocked=0;
      for(let i=1;i<20;i++){
        next.click();await sleep(8);
        const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim().startsWith('SVG ×'));
        if(waiting() && b?.disabled) blocked++;
        // Let one calculation get beyond the 40 ms debounce before editing.
        if(i===2) await sleep(44);
      }
      return blocked;
    });
    await ready();
    await btn('EXPORT SVG (laser / vector)').click();
    const [dl]=await Promise.all([page.waitForEvent('download'),btn(/^Download .*svg/i).click()]);
    const hash=sha(fs.readFileSync(await dl.path()));
    assert.equal(hash,expected);assert.equal(downloads.length,1);assert.deepEqual(failures,[]);assert.equal(burst,19);
    passed++;
    console.log(key,grouped?'group':'single',hash);
   }catch(e){console.log('FAIL',key,grouped,e.message.slice(0,370),failures.slice(0,2));process.exitCode=1;}
   finally{await page.close()}
  }
 }
  assert.equal(passed,12);
}finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1});
