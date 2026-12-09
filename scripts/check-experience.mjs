/* Browser regression check. Use an installed playwright package, or PLAYWRIGHT_MODULE=file:///.../index.mjs.
   Start the Vite preview first; BASE_URL defaults to http://127.0.0.1:5173. */
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--ignore-gpu-blocklist'],...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{})});
const errors=[]; const checks=[]; mkdirSync('.review',{recursive:true});
try{
  const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  page.on('pageerror',e=>errors.push(e.message)); page.on('console',m=>{if(m.type()==='warning') console.log('Browser warning:',m.text());});
  // Observe camera and models through the existing render hook without shipping a debug API.
  await page.route('**/src/main.js*',async route=>{
    const response=await route.fetch(); let body=await response.text();
    body=body.replace('startApp(THREE, createRenderHooks(THREE));',`const hooks=createRenderHooks(THREE); const ready=hooks.ready; hooks.ready=c=>{window.__reviewScene=c; window.__reviewTHREE=THREE; ready(c);}; startApp(THREE,hooks);`);
    await route.fulfill({response,body});
  });
  await page.goto(process.env.BASE_URL||'http://127.0.0.1:5173/',{waitUntil:'domcontentloaded'});
  await page.locator('#i-explore').click();
  await page.waitForFunction(()=>window.__reviewScene);
  await page.waitForTimeout(5000);
  await page.locator('#btn-item').click();
  for(let stop=0;stop<3;stop++){
    await page.locator('[data-stop="'+stop+'"]').click();
    await page.waitForTimeout(300);
    const support=await page.evaluate(()=>{
      const {scene}=window.__reviewScene,T=window.__reviewTHREE,box=scene.getObjectByName('journey-shoe-box');
      scene.updateMatrixWorld(true);
      const pos=box.getWorldPosition(new T.Vector3());
      const ray=new T.Raycaster(pos.clone().add(new T.Vector3(0,.001,0)),new T.Vector3(0,-1,0),0,.02);
      const hits=ray.intersectObjects(scene.children,true).filter(hit=>{for(let n=hit.object;n;n=n.parent)if(n===box)return false;return true;});
      return {supported:hits.length>0,parent:box.parent.name};
    });
    assert(support.supported,'Shoe box must rest directly on a physical surface at stop '+stop);
    if(stop===0){
      assert.equal(support.parent,'journey-receiving-pallet');
      const before=await page.evaluate(()=>{const b=window.__reviewScene.scene.getObjectByName('journey-shoe-box');return {local:b.position.toArray(),world:b.getWorldPosition(b.position.clone()).toArray()};});
      await page.waitForTimeout(2500);
      const after=await page.evaluate(()=>{const b=window.__reviewScene.scene.getObjectByName('journey-shoe-box');return {local:b.position.toArray(),world:b.getWorldPosition(b.position.clone()).toArray()};});
      assert.deepEqual(before.local,after.local);assert.notDeepEqual(before.world,after.world,'Box should move with the pallet');
    }
    await page.screenshot({path:'.review/placement-'+stop+'.png'});
  }
  checks.push('Pallet, shelf and table support the box; receiving box travels with the pallet');
  for(let stop=0;stop<4;stop++){
    await page.locator(`[data-stop="${stop}"]`).click();
    await page.waitForTimeout(250);
    const camera=await page.evaluate(()=>window.__reviewScene.camera.position.toArray());
    for(let stage=0;stage<3;stage++){
      await page.locator(`#s${stage}`).click();
      assert.match(await page.locator('#item-title').textContent(),new RegExp(['Crawl','Walk','Run'][stage]));
      assert.match(await page.locator('.journey-question').textContent(),/customer needs size 9/);
      const expected=stage===0?'Unknown':stop===0?'Receiving':stop===1?'Stockroom':stop===2?(stage===1?'Stockroom':'Sales floor'):'Checkout';
      assert.equal(await page.locator('#item-record-location').textContent(),expected);
      assert.equal(await page.locator('#item-outcome').isHidden(),stop!==3);
      assert.equal(await page.locator(`[data-stop="${stop}"]`).getAttribute('aria-pressed'),'true');
      assert.deepEqual(await page.evaluate(()=>window.__reviewScene.camera.position.toArray()),camera,'Stage comparison moved the camera');
    }
  }
  checks.push('All 12 stop/stage combinations retain the item and camera');
  await page.screenshot({path:'.review/journey-laptop.png'});
  await page.locator('#item-next').click();
  assert(await page.locator('#item-journey').isHidden());
  assert(await page.locator('#item-complete').isVisible());
  await page.locator('#item-complete-explore').click();
  assert.equal(await page.evaluate(()=>document.activeElement.id),'btn-item');
  assert(await page.evaluate(()=>dataLayer.some(e=>e.event==='s2s_item_finish')));
  checks.push('Completion records analytics and returns keyboard focus');
  await page.locator('#s2').click();
  await page.locator('#btn-item').click();
  assert.match(await page.locator('#item-title').textContent(),/Receiving · Crawl/);
  await page.locator('#s1').click(); await page.locator('[data-stop="3"]').click();
  await page.locator('#item-reader-toggle').click();
  assert.match(await page.locator('#item-record-state').textContent(),/not recorded/);
  assert.match(await page.locator('#item-title').textContent(),/not recorded/);
  await page.locator('#item-close').click();
  checks.push('Customer record matches all checkpoints and respects disabled checkout reader');
  await page.locator('#s0').click();
  await page.locator('#btn-item').click();
  for(const nextStage of [1,2]){
    await page.locator('[data-stop="3"]').click();
    assert.equal(await page.locator('#item-next').textContent(),'Continue to '+['Crawl','Walk','Run'][nextStage]);
    assert(await page.locator('#item-end').isVisible());
    await page.locator('#item-next').click();
    assert(await page.locator('#item-journey').isVisible());
    assert.match(await page.locator('#item-title').textContent(),new RegExp('Receiving · '+['Crawl','Walk','Run'][nextStage]));
    assert.equal(await page.locator('#s'+nextStage).getAttribute('aria-pressed'),'true');
  }
  await page.locator('[data-stop="3"]').click();
  assert.equal(await page.locator('#item-next').textContent(),'Finish journey');
  await page.locator('#item-next').click();
  await page.locator('#item-complete-explore').click();
  await page.locator('#s0').click();
  await page.locator('#btn-item').click();
  await page.locator('[data-stop="3"]').click();
  await page.locator('#item-end').click();
  await page.locator('#item-complete-explore').click();
  assert(await page.locator('#item-journey').isHidden());
  checks.push('Checkout continues Crawl to Walk to Run; optional End journey and final Finish work');
  await page.locator('#btn-item').click();
  await page.locator('#btn-rail').click();
  assert(await page.locator('#item-journey').isHidden());
  await page.locator('#rail-x').click();
  await page.locator('#btn-item').click();
  await page.keyboard.press('Escape');
  assert(await page.locator('#item-journey').isHidden());
  await page.locator('#btn-tour').click();
  assert(await page.locator('.card.tourbar').isVisible());
  await page.locator('#t-min').click();
  assert(await page.locator('#t-resume').isVisible());
  await page.locator('#t-resume').click();
  assert(await page.locator('.card.tourbar').isVisible());
  await page.keyboard.press('Escape');
  checks.push('Panel replacement, Escape, tour minimize and resume');
  for(const [width,height] of [[390,844],[320,667],[844,390]]){
    await page.setViewportSize({width,height});
    await page.locator('#btn-item').click();
    await page.waitForTimeout(500);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'Horizontal overflow');
    const box=await page.locator('#item-journey').boundingBox();
    assert(box.x>=0 && box.x+box.width<=width+1 && box.y>=0 && box.y+box.height<=height+1,'Panel outside viewport');
    await page.locator('[data-stop="2"]').click();
    await page.locator('#s2').click();
    await page.waitForTimeout(500);
    await page.screenshot({path:`.review/journey-${width}.png`});
    await page.locator('#item-record-heading').scrollIntoViewIfNeeded();
    await page.screenshot({path:`.review/item-record-${width}.png`});
    const nextBox=await page.locator('#item-next').boundingBox();
    assert(nextBox.y>=box.y && nextBox.y+nextBox.height<=box.y+box.height+1,'Next button clipped');
    if(width===844) assert(await page.evaluate(()=>window.__reviewScene.camera.view.offsetX>0 && window.__reviewScene.camera.view.offsetY===0),'Landscape camera should frame beside the panel');
    await page.locator('#s0').click();
    await page.locator('[data-stop="3"]').click();
    await page.waitForTimeout(100);
    const continuation=await page.locator('#item-next').boundingBox();
    assert(continuation.y+continuation.height<=height,'Stage continuation must fit on screen');
    await page.locator('#item-close').click();
  }
  checks.push('390px, 320px and landscape phone layouts');
  await page.setViewportSize({width:1440,height:900});
  await page.locator('#btn-reset').click();
  await page.waitForTimeout(3000);
  await page.screenshot({path:'.review/store-final.png'});
  await page.goto('about:blank');
  await page.goto((process.env.BASE_URL||'http://127.0.0.1:5173/')+'#tour',{waitUntil:'domcontentloaded'});
  await page.waitForSelector('.card.tourbar');
  assert(await page.locator('#intro').isHidden());
  checks.push('#tour starts the tour without the intro overlay');
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({passed:checks,errors},null,2));
}finally{await browser.close();}
