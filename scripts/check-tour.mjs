/* Start the Vite dev server. PLAYWRIGHT_MODULE/BROWSER_PATH can select bundled tools. */
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--ignore-gpu-blocklist'],...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{})});
const base=process.env.BASE_URL||'http://127.0.0.1:5173/';
const errors=[];
async function open(kiosk=false){
  const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/src/app/legacy.js*',async route=>{
    const response=await route.fetch();let body=await response.text();
    // Shorten only the final timer in the test response; production timings are untouched.
    body=body.replace('var stage=0, maxStage=0,','TOUR[7].d=.15; window.__restoreTourTiming=()=>{TOUR[7].d=10;};\nvar stage=0, maxStage=0,');
    body=body.replace('function focus(k){','function focus(k){ window.__tourFocus=k;');
    await route.fulfill({response,body});
  });
  await page.goto(base+'?q=low'+(kiosk?'&kiosk=1':'')+'#tour',{waitUntil:'domcontentloaded'});
  await page.locator('.card.tourbar').waitFor();return page;
}
try{
  const page=await open();
  const labels=['Crawl, the isolated pilot','Walk, receiving','Walk, stockroom and floor counts','Walk, checkout','Walk, shared inventory record','Run, continuous zone visibility','Run, connected stores','Your next step'];
  const focuses=['stockHero','recvHero','stockHero','checkHero','sys','floor','chain','chain'];
  const stages=[0,1,1,1,1,2,2,2];
  for(let i=0;i<8;i++){
    assert.match(await page.locator('#card-k').textContent(),new RegExp('step '+(i+1)+' of 8'));
    assert((await page.locator('#card-k').textContent()).endsWith(labels[i]));
    assert.equal(await page.evaluate(()=>window.__tourFocus),focuses[i]);
    assert.equal(await page.locator('#s'+stages[i]).getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('#t-prev').isDisabled(),i===0);
    if(i<7)await page.locator('#t-next').click();
  }
  await page.locator('#t-prev').click();assert.match(await page.locator('#card-k').textContent(),/step 7 of 8/);
  await page.locator('#t-next').click();await page.locator('#t-next').click();
  assert(await page.locator('#card').isHidden());assert(await page.locator('.shell.rail-open').count());
  assert.equal(await page.evaluate(()=>dataLayer.filter(e=>e.event==='s2s_tour_finish').length),1);
  await page.close();
  for(const kiosk of [false,true]){
    const p=await open(kiosk);
    for(let i=0;i<7;i++)await p.locator('#t-next').click();
    await p.locator('#t-auto').click();
    if(kiosk){
      await p.waitForFunction(()=>document.getElementById('card-k').textContent.includes('step 1 of 8'));
      assert.equal(await p.locator('#t-auto').getAttribute('aria-pressed'),'true');
      assert.equal(await p.evaluate(()=>dataLayer.filter(e=>e.event==='s2s_tour_finish').length),0);
      await p.evaluate(()=>window.__restoreTourTiming());
      // An explicit Finish must still finish even with booth autoplay enabled.
      for(let i=0;i<7;i++)await p.locator('#t-next').click();
      await p.locator('#t-next').click();
      await p.locator('#card').waitFor({state:'hidden'});
    }else{
      await p.locator('#card').waitFor({state:'hidden'});
      assert(await p.locator('.shell.rail-open').count());
      assert.equal(await p.evaluate(()=>dataLayer.filter(e=>e.event==='s2s_tour_finish').length),1);
    }
    await p.close();
  }
  assert.deepEqual(errors,[]);
  console.log('PASS: 8-step order, stage/camera targets, Back/Next, manual Finish, normal autoplay completion, booth autoplay loop, explicit booth Finish. No page errors.');
}finally{await browser.close();}

