const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
import assert from 'node:assert/strict';
const b=await chromium.launch({headless:true,...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{}),args:['--enable-webgl','--ignore-gpu-blocklist']});
try{const p=await b.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto('http://127.0.0.1:5173/?q=low#tour',{waitUntil:'domcontentloaded'});await p.locator('.card.tourbar').waitFor();await p.locator('#t-next').click();
await p.locator('#hh').waitFor({state:'hidden'});let labels=await p.locator('#sor-rows').textContent();assert.match(labels,/StockroomNot yet/);assert.match(labels,/CheckoutNot yet/);assert.match(labels,/ReceivingLive/);assert(await p.locator('.tour-flow').isVisible());

await p.locator('#t-next').click();await p.waitForTimeout(500);assert(await p.locator('#hh').isVisible());labels=await p.locator('#sor-rows').textContent();assert.match(labels,/StockroomLive/);assert.match(labels,/CheckoutNot yet/);
await p.locator('#t-next').click();assert.match(await p.locator('#sor-rows').textContent(),/CheckoutLive/);
await p.locator('#t-prev').click();await p.locator('#t-prev').click();await p.locator('#hh').waitFor({state:'hidden'});assert.match(await p.locator('#sor-rows').textContent(),/CheckoutNot yet/);
await p.keyboard.press('Escape');assert.match(await p.locator('#sor-rows').textContent(),/StockroomLive/);assert.match(await p.locator('#sor-rows').textContent(),/CheckoutLive/);assert.deepEqual(errors,[]);console.log('PASS: receiving only, counts next, checkout next, backward resets, Explore restoration; no page errors.');}finally{await b.close();}


