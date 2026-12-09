import { tourAllows } from './tourWorkflow.js';
import { installItemJourney } from './itemJourney.js';
/* Stuck to Scaled application logic (story, UI, simulation, procedural scene).
   Ported from the single-file Eloqua build. THREE is passed in (three r160 + addons); HOOKS connect the render pipeline. */
/* eslint-disable */
export function startApp(THREE, HOOKS){
HOOKS=HOOKS||{};
(function(){
'use strict';
var REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
function $(id){ return document.getElementById(id); }
function fmt(n){ return Math.round(n).toLocaleString('en-US'); }

/* =====================================================================
   EDIT HERE: SETTINGS
   Everything you are likely to change in Eloqua lives in this block.
   Leave a value as '' to show a clearly labeled placeholder instead.
   ===================================================================== */
var SETTINGS = {
  /* Asset URLs (Eloqua File Storage) */
  assets: {
    logo:        'https://images.aidc.barcodesinc.com/EloquaImages/clients/BarcodesInc/%7Be6158d51-0d82-4ecf-b541-65699597b337%7D_Levata_Logo_GRD_WHT_RGB.png',
    /* Approved single Levata + Zebra white lockup (Brand Library: Levata Zebra Cobrand). Upload to Eloqua and paste the URL here to use it instead of the two separate logos. */
    cobrandLogo: '',
    zebraLogo:   'https://images.go.levata.com/EloquaImages/clients/BarcodesInc/%7B9b70d3b0-fdd1-472a-b426-0b255496ff86%7D_zebra-logo-white.png',
    recv:        'https://images.aidc.barcodesinc.com/Web/BarcodesInc/%7B359b0690-70b0-49bf-9330-7d14ac04eda5%7D_recv.jpg',
    stock:       'https://images.aidc.barcodesinc.com/Web/BarcodesInc/%7Bb9950f57-eb5f-434c-81df-279069a15379%7D_stock.jpg',
    floor:       'https://images.aidc.barcodesinc.com/Web/BarcodesInc/%7B9ee87961-79cc-4d71-b28f-f44f3a8e3d7b%7D_floor.jpg',
    check:       'https://images.aidc.barcodesinc.com/Web/BarcodesInc/%7B66fc3270-3597-42bc-a39c-6626f507984a%7D_check.jpg',
    tag:         'https://images.aidc.barcodesinc.com/Web/BarcodesInc/%7B3430a415-2de3-4347-9fde-ca29211c1a73%7D_tag.jpg',
    tc22rVideo:  'https://images.aidc.barcodesinc.com/Web/BarcodesInc/%7B8b31d64d-7a77-4daa-abed-9861af2b6438%7D_tc22r.mp4',
    fxVideo:     'https://images.aidc.barcodesinc.com/Web/BarcodesInc/%7B497b970f-d17d-45b4-8e03-f8592f5580d9%7D_fx-rfid.mp4',
    tc22rPoster: '',   /* optional still image shown before a video loads */
    fxPoster:    ''
  },
  /* Zebra product images from the Levata Eloqua image library. '' = labeled placeholder. */
  products: {
    tc22r:   'https://images.go.levata.com/EloquaImages/clients/BarcodesInc/%7B0911c4df-5f8c-48b5-9061-961ad7191d0e%7D_TC22R-v2-transparent.png',
    rfd40:   'https://images.go.levata.com/EloquaImages/clients/BarcodesInc/%7Bbe5a70c6-28c5-427f-abce-9901f02bb6a5%7D_Zebra_RFD40.png',
    fx9600:  'https://images.go.levata.com/EloquaImages/clients/BarcodesInc/%7Bd8c44e61-3948-42fd-9ffc-8cda022769fb%7D_fx9600.png',
    zd611r:  'https://images.go.levata.com/EloquaImages/clients/BarcodesInc/%7Bbdf724e8-b91d-414b-963c-b795a6f62383%7D_zebra-zd611r-square.png',
    mc3390xr:'https://images.go.levata.com/EloquaImages/clients/BarcodesInc/%7B7f117210-2b3e-46d6-8fa1-7aa6a174271c%7D_Zebra_MC3390xR.png',
    portal:  'https://images.go.levata.com/EloquaImages/clients/BarcodesInc/%7B5b45fe08-e4bd-4665-8845-f326485b5137%7D_Zebra_Integrated_RFID_Portals.jpg',
    overhead:''   /* no overhead array reader (ATR7000 or similar) image in the library yet */
  },
  /* Stuck to Scaled playbook PDF in File Storage. Chapter links open it at the right page. */
  playbookUrl: '',
  /* Booking link for a stage assessment. Empty = the form collects the request instead. */
  bookingUrl: '',
  /* Zebra's public Lowe's RFID story, linked from the Run stage. */
  lowesUrl: '',
  /* Approved Levata customer story for Run: {name:'', stat:'', text:'', url:''}. Empty name = placeholder. */
  levataStory: {name:'', stat:'', text:'', url:''},
  /* Privacy policy link under the form. */
  privacyUrl: 'https://www.levata.com/privacy-policy',
  /* Eloqua form: build a blank Eloqua form whose field HTML names match "fields", then fill in the three values.
     action is usually https://s{SiteID}.t.eloqua.com/e/f2 */
  eloqua: {
    action: 'https://s365128.t.eloqua.com/e/f2', siteId: '365128', formName: '',   /* formName must match the Eloqua form HTML name exactly */
    fields: { firstName:'firstName', company:'company', email:'emailAddress',
              ask:'s2sRequest', stage:'s2sStage', maxStage:'s2sDeepestStage', quiz:'s2sQuizResult',
              zones:'s2sZonesOpened', dwell:'s2sDwell', tour:'s2sTour', breakIt:'s2sReaderOff',
              stores:'s2sStores', counts:'s2sCountsPerYear', hours:'s2sHoursPerCount',
              utmSource:'utm_source', utmMedium:'utm_medium', utmCampaign:'utm_campaign', utmContent:'utm_content', channel:'s2sChannel' }
  },
  campaign: 'rfid-stuck-to-scaled',  /* matches the playbook's UTM campaign */
  showPlaceholders: true,     /* set false at launch to hide modules still missing inputs */
  showCaptureSummary: false,  /* true shows visitors the engagement data captured (internal demo only) */
  showEstimator: true,
  introOnLoad: true
};
/* Local preview only: the hosted build uses the File Storage URLs above. */
if(window.S2S_LOCAL_ASSETS){ for(var _k in window.S2S_LOCAL_ASSETS) SETTINGS.assets[_k]=window.S2S_LOCAL_ASSETS[_k]; }
/* Production overrides: the Eloqua page sets window.S2S_CONFIG before loading the bundle (same keys as SETTINGS). */
(function merge(a,b){ for(var k in b){ if(b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])&&a[k]&&typeof a[k]==='object') merge(a[k],b[k]); else a[k]=b[k]; } })(SETTINGS, window.S2S_CONFIG||{});
var A = SETTINGS.assets;
var QS = (function(){ var o={}; try{ location.search.replace(/^\?/,'').split('&').forEach(function(p){ if(!p) return; var kv=p.split('='); o[decodeURIComponent(kv[0])]=decodeURIComponent((kv[1]||'').replace(/\+/g,' ')); }); }catch(e){} return o; })();
var KIOSK = QS.kiosk==='1';
function has(v){ return v!=null && String(v).trim()!==''; }
function phOn(){ return SETTINGS.showPlaceholders; }

/* analytics: pushes to GTM dataLayer, gtag and Eloqua page tracking, whichever is on the page */
function track(name, data){
  var d={event:'s2s_'+name}; if(data){ for(var k in data) d[k]=data[k]; }
  try{ (window.dataLayer=window.dataLayer||[]).push(d); }catch(e){}
  try{ if(typeof window.gtag==='function') window.gtag('event','s2s_'+name,data||{}); }catch(e){}
  try{ if(window._elqQ && /^(stage|quiz_result|gate_submit|tour_finish)$/.test(name)) window._elqQ.push(['elqTrackPageView', location.href.split('#')[0]+'#'+name+(data&&data.stage?'-'+data.stage:'')]); }catch(e){}
}

/* =============================== CONTENT =============================== */
var CONTENT = [
 { eyebrow:'Assess, next 90 days', title:'Unstick <em>the pilot.</em>',
   lede:'You are not behind because of the technology. You are behind because <b>no one has defined the next 90 days.</b>',
   installed:['One Zebra TC22R handheld in the stockroom'],
   blockhead:'Why programs stall after a successful pilot',
   blockers:[['01','Reads, not workflows','The pilot proved read accuracy but never touched who counts, how often, and what decision changes.'],
             ['02','Fuzzy ownership','Pilots have project owners. Programs need operational owners. The handoff is where a year disappears.'],
             ['03','An expired business case','The pilot case covered five stores and cycle counting. A chain case needs source tagging, integration and scale gains.']],
   delivers:[['Stage assessment','Where the program sits'],['90-day roadmap','Next increment, dated'],['Named owner','One accountable lead'],['Integration path','Route to POS and inventory']],
   stats:[['76%','Retailers say inventory accuracy needs work'],['50%','Shoppers have left over out-of-stocks'],['71%','Piloting or using AI for inventory']],
   gateH:'Start with the Crawl chapter.', gateP:'Where your program sits, what is blocking it, and what the next 90 days should look like.',
   meet:'Book a stage assessment', inside:'The full playbook, opened at the Crawl chapter, plus the stage assessment checklist.',
   src:'Stockroom handheld' },
 { eyebrow:'Integrate, 90 to 180 days', title:'Connect RFID <em>to operations.</em>',
   lede:'A read nobody acts on is not data. It is a number trapped on a handheld until your systems <b>capture it, trust it, and act on it.</b>',
   installed:['Fixed portal at the dock door','EPC capture at POS','Cycle counts on the sales floor','Live feed to the system of record'],
   blockhead:'What moves reads into trusted data',
   blockers:[['01','EPC at POS','Capture each tag’s unique EPC at the transaction, so the system of record updates live, not at the next count.'],
             ['02','Inventory system of record','Feed a continuous, unit-level count into the system merchandising and replenishment already use.'],
             ['03','The T-log','Stream read events from receiving to floor to checkout, so loss prevention sees movement, not just totals.']],
   delivers:[['Integration map','POS, inventory, event stream'],['Source-tagging plan','Supplier and EPC encoding'],['Acceptance tests','The bar for a store being live'],['Walk roadmap','Sequenced across 90 to 180 days']],
   stats:[['+63%','Checkout speed and accuracy'],['-46%','Customer wait times'],['-31%','Time on inventory counts']],
   gateH:'Jump to the Walk chapter.', gateP:'The integration map, source-tagging plan and acceptance tests that earn a rollout.',
   meet:'Book an integration session', inside:'The full playbook, opened at the Walk chapter, plus the store acceptance test template.',
   src:'POS and portal, EPC capture' },
 { eyebrow:'Scale, chain-wide', title:'Prove <em>the scale case.</em>',
   lede:'Scale is not a bigger pilot. It is a rollout sequenced by evidence, funded by a real business case, and measured by <b>hours your teams reinvest in customers.</b>',
   installed:['Overhead fixed readers','Zone visibility on the floor and in the stockroom','Chain rollout in waves'],
   blockhead:'What running at chain scale takes',
   blockers:[['01','A business case that scales','Chain-level economics with source tagging and integration amortized, not the five-store case that expired.'],
             ['02','Rollout by evidence','Expand in waves as acceptance tests pass, so each store earns the next instead of following a calendar.'],
             ['03','Reinvested hours','Hours recovered from manual counts move to service, selling and fulfillment.']],
   delivers:[['Chain business case','Economics at network scale'],['Wave rollout plan','Evidence-led, store by store'],['Reinvestment model','Where recovered hours go'],['Scale metrics','Accuracy, exceptions, service']],
   stats:[['$53.8M','Potential annual revenue gain at scale'],['-57%','Shrink, waste and loss'],['98%','Inventory visibility at scale']],
   gateH:'Go straight to the Run chapter.', gateP:'The chain business case, wave rollout plan and reinvestment model.',
   meet:'Talk through your scale case', inside:'The full playbook, opened at the Run chapter, plus the reinvestment model worksheet.',
   src:'Chain event stream' }
];
var NAMES = ['Crawl','Walk','Run'];
var ZK = ['recv','stock','floor','check','sys'];
var ZNAME = {recv:'Receiving', stock:'Stockroom', floor:'Sales floor', check:'Checkout', sys:'System of record'};
var ZIMG = {recv:A.recv, stock:A.stock, floor:A.floor, check:A.check, sys:null};
var ZCOPY = {
 recv:[['Cartons arrive unread.','Receiving is checked by hand, if at all. Nothing is captured until stock reaches the back room.'],
       ['A portal reads tagged cartons at the door.','Fixed antennas read tags as the pallet passes. The application checks the reads against the delivery before it records the arrival.'],
       ['Source-tagged and read at every door.','Suppliers encode the tags and every store receives the same way, so arrival records are consistent across the chain.']],
 stock:[['The pilot lives here.','A handheld proves the reads. The counts stay on the device until someone uploads them. Watch the counter above the associate.'],
       ['Cycle counts feed the system.','The same handheld now syncs. Each count is validated and updates shared inventory, so associates start from the latest count.'],
       ['Fewer manual counts.','Overhead readers add zone observations between handheld counts. Hours recovered from counting move to fulfillment.']],
 floor:[['Counted by hand, weekly at best.','The system number and the shelf number drift apart between counts. Out-of-stocks hide in that gap.'],
       ['Unit-level counts replace the snapshot.','Associates cycle count the floor with a handheld, so replenishment works from the latest count of what is on display.'],
       ['Zone visibility between counts.','Overhead readers observe tagged items in each zone, so associates locate stock faster and spend the recovered time with customers.']],
 check:[['Sales come off by SKU.','A barcode scan records a style and size, not which unit sold. The count never fully reconciles.'],
       ['EPC captured at POS.','The register reads the unique tag on each item and the checkout application links it to the completed sale, so inventory updates when the sale is recorded.'],
       ['The T-log streams.','Read events flow from the dock to the register, so loss prevention sees movement, not just totals.']],
 sys:[['Waiting for the next count.','The system of record only changes when someone uploads a manual count.'],
       ['Validated events land here.','A read nobody acts on is not data. The application filters repeat reads and turns receiving, count and sale events into inventory updates.'],
       ['One trusted count across the chain.','The basis for a business case the CFO trusts, and for rolling out store by store as each one proves itself.']]
};
var ZINST = {
 recv:['Nothing reads here yet','Fixed portal, four antennas','Portal plus source-tagged inbound'],
 stock:['One TC22R handheld, not synced','TC22R handheld, synced','Overhead readers plus TC22R'],
 floor:['Manual counts','Handheld cycle counts','Overhead fixed readers'],
 check:['Barcode scanner, SKU only','EPC capture at the register','EPC capture streamed to the T-log'],
 sys:['Manual count uploads','Unit-level event feed','Chain-wide event feed']
};
var ZSTAT = [
 {recv:'blind',stock:'handheld',floor:'blind',check:'sku',sys:'blind'},
 {recv:'live',stock:'live',floor:'counts',check:'live',sys:'live'},
 {recv:'live',stock:'live',floor:'live',check:'live',sys:'live'}
];
var SLABEL = {blind:'Blind',handheld:'Handheld only',sku:'SKU only',counts:'Cycle counts',live:'Live'};
var TOUR = [
 {s:0,f:'stockHero',k:'Crawl, the isolated pilot',h:'The handheld sees it. Shared inventory does not.',p:'One TC22R proves the reads in the stockroom, but its observations stay on the device. The associate still has to search.',d:10,vid:true},
 {s:1,f:'recvHero',k:'Walk, receiving',h:'Record the arrival before put-away.',p:'First, the portal captures tags at receiving. A connected application validates the reads and records the arrival; shelf placement is not confirmed yet.',d:9},
 {s:1,f:'stockHero',k:'Walk, stockroom and floor counts',h:'Make handheld counts useful to the store.',p:'Next, connected handhelds send stockroom and sales-floor counts through the application to shared inventory. These are observations from each count; locations can become stale.',d:11},
 {s:1,f:'checkHero',k:'Walk, checkout',h:'Connect the individual item to its sale.',p:'Next, the checkout application links the tag to a completed sale and updates availability. Reading a tag alone does not mean the item has sold.',d:9},
 {s:1,f:'sys',k:'Walk, shared inventory record',h:'Bring arrival, count and sale together.',p:'These events now feed one shared inventory record. A last observation is a useful starting point, not a guarantee of the current location.',d:10},
 {s:2,f:'floor',k:'Run, continuous zone visibility',h:'Reduce the gaps between manual counts.',p:'Overhead readers add zone observations between handheld counts, helping associates locate merchandise on the floor and in the stockroom.',d:10},
 {s:2,f:'chain',k:'Run, connected stores',h:'Scale a workflow that each store can prove.',p:'Consistent store-level records support availability and replenishment decisions across the chain. Expand as each store passes its acceptance tests.',d:10},
 {s:2,f:'chain',k:'Your next step',h:'Choose where your program should start.',p:'Use Find my stage to identify your starting point, or get the Levata + Zebra RFID Retail Playbook for practical next steps.',d:10,cta:true}
];

/* =============================== STATE =============================== */
var stage=0, maxStage=0, dwell=[0,0,0], zonesOpened={}, openZone=null, sawTour=false, askedFor=null;
var motionPaused=false;
$('btn-motion').addEventListener('click',function(){motionPaused=!motionPaused;this.textContent=motionPaused?'Resume scene motion':'Pause scene motion';this.setAttribute('aria-pressed',String(motionPaused));track('motion_pause',{paused:motionPaused});});
var captured=0, inSys=0, unsynced=0, inSysShown=0;
var tourOn=false, tourIdx=-1, tourT=0, idleT=0;
var W3=null;

/* =============================== RAIL =============================== */
function renderRail(){
  var c=CONTENT[stage];
  $('c-eyebrow').textContent=c.eyebrow; $('c-title').innerHTML=c.title; $('c-lede').innerHTML=c.lede;
  $('c-inst').innerHTML=c.installed.map(function(t){return '<li>'+t+'</li>';}).join('');
  $('c-blockhead').textContent=c.blockhead;
  $('c-blockers').innerHTML=c.blockers.map(function(b){return '<li><i>'+b[0]+'</i><span><strong>'+b[1]+'</strong>'+b[2]+'</span></li>';}).join('');
  $('c-delivers').innerHTML=c.delivers.map(function(d){return '<li><b>'+d[0]+'</b>'+d[1]+'</li>';}).join('');
  $('c-stats').innerHTML=c.stats.map(function(s){return '<div class="stat"><b>'+s[0]+'</b><span>'+s[1]+'</span></div>';}).join('');
  $('g-h').textContent=c.gateH; $('g-p').textContent=c.gateP; $('g-meet').textContent=c.meet; $('g-inside').textContent=c.inside;
  $('hud-stage').textContent=NAMES[stage]; $('log-src').textContent=c.src;
  for(var i=0;i<3;i++) $('s'+i).setAttribute('aria-pressed', i===stage?'true':'false');
  $('chip-sys').className = 'chip'+(stage===0?' warn':'');
  $('now-k').textContent = 'What you are seeing, '+NAMES[stage];
  $('now-t').textContent = NOW[stage];
  renderSOR(); renderBreak(); renderExtras();
}
var NOW=[
 'The associate’s TC22R reads tags in the stockroom, but every read stays on the device. The system of record on the right never moves.',
 'Reads now happen at the dock door, on the sales floor and at the register. Each moving dot is a simulated read event on its way to the application that updates inventory.',
 'Overhead readers observe the floor and stockroom between counts, and every store in the chain reports into one system of record.'
];
var SOR=[
 {t:'Inventory system of record',s:'Manual count',big:'Unverified',sub:'Updates only at the next manual count'},
 {t:'Inventory system of record',s:'Streaming',big:'Demo feed',sub:'Simulated read events, dock to register'},
 {t:'Chain system of record',s:'Streaming',big:'Chain demo',sub:'Simulated read events across connected stores'}
];
var storesLive=1;
/* ---- break the store: switch read points off and watch the system of record go stale ---- */
var OFF={portal:false,pos:false,floor:false,ovh:false}, MISSED={portal:0,pos:0,floor:0,ovh:0}, triedBreak=false;
var BRK=[
 {k:'portal',label:'Dock door portal',min:1,zone:'recv'},
 {k:'pos',label:'Register EPC capture',min:1,zone:'check'},
 {k:'floor',label:'Floor handheld counts',min:1,max:1,zone:'floor'},
 {k:'ovh',label:'Overhead readers',min:2,zone:'floor'}
];
function allows(key){return tourAllows(tourOn,tourIdx,key);}
function zst(k){
  if(tourOn && stage>0 && !allows({recv:'receiving',stock:'counts',floor:stage===2?'overhead':'counts',check:'checkout'}[k]||'receiving')) return 'pending';
  if(stage>=1){
    if(k==='recv' && OFF.portal) return 'offline';
    if(k==='check' && OFF.pos) return 'offline';
    if(k==='floor' && ((stage===1 && OFF.floor) || (stage===2 && OFF.ovh))) return 'offline';
  }
  return ZSTAT[stage][k];
}
SLABEL.offline='Offline'; SLABEL.pending='Not yet';
function anyOff(){ return OFF.portal||OFF.pos||(stage===1&&OFF.floor)||(stage===2&&OFF.ovh); }
function resetBreak(){ OFF={portal:false,pos:false,floor:false,ovh:false}; MISSED={portal:0,pos:0,floor:0,ovh:0}; }
function renderBreak(){
  var b=$('brk-b');
  $('brk').hidden = stage===0;
  if(stage===0){ b.innerHTML=''; $('brk-s').textContent='Nothing to switch off yet. In Crawl the system is already blind everywhere except one handheld.'; $('brk-note').hidden=true; return; }
  $('brk-s').textContent='See what the system loses when one read point fails.';
  b.innerHTML=BRK.filter(function(x){ return stage>=x.min && (!x.max || stage<=x.max); }).map(function(x){
    return '<button class="sw" type="button" data-k="'+x.k+'" aria-pressed="'+(OFF[x.k]?'true':'false')+'"><span>'+x.label+'</span><b>'+(OFF[x.k]?'Off':'On')+'</b></button>'; }).join('');
}
$('brk-b').addEventListener('click', function(e){
  var btn=e.target.closest && e.target.closest('.sw'); if(!btn) return;
  if(tourOn) stopTour();
  var k=btn.getAttribute('data-k'); OFF[k]=!OFF[k]; triedBreak=true;
  if(!OFF[k]) MISSED[k]=0;
  renderBreak(); renderSOR(); if(W3) W3.refresh();
});
function breakNote(){
  var parts=[];
  function pl(n,w){ return n+' '+w+(n===1?'':'s'); }
  if(stage>=1 && OFF.portal) parts.push(MISSED.portal ? pl(MISSED.portal,'carton')+' received but never recorded' : 'Cartons arriving at the dock are no longer recorded');
  if(stage>=1 && OFF.pos) parts.push(MISSED.pos ? pl(MISSED.pos,'item')+' sold but still counted as on the shelf' : 'Sales at the register no longer update the count');
  if(stage===1 && OFF.floor) parts.push('floor counts stopped '+MISSED.floor+'s ago, so the shelf count is going stale');
  if(stage===2 && OFF.ovh) parts.push(MISSED.ovh ? pl(MISSED.ovh,'item movement')+' on the floor went unseen' : 'Movement on the sales floor is no longer seen');
  return parts;
}
function renderSOR(){
  var c=SOR[stage], el=$('sor');
  el.classList.toggle('live', stage>0);
  $('sor-t').textContent=c.t; $('sor-s').textContent=c.s; $('sor-big').textContent=tourOn&&stage>0?'Tour demo':c.big; $('sor-sub').textContent=c.sub;
  $('sor-rows').innerHTML=['recv','stock','floor','check'].map(function(k){ var st=zst(k); return '<li><span>'+ZNAME[k]+'</span><span class="pill '+st+'">'+SLABEL[st]+'</span></li>'; }).join('');
}
function tickSOR(){
  $('sor-n').textContent=fmt(inSysShown);
  var parts=breakNote();
  if(parts.length){
    $('sor-w').textContent=parts.length+' read point'+(parts.length>1?'s':'')+' offline, the count is drifting';
    $('now').classList.add('alert'); $('now-k').textContent='What happens when a reader fails';
    $('now-t').textContent=parts.join('. ')+'. Switching it back on restores new reads. Missed events still need a fresh count or reconciliation.';
    $('brk-note').hidden=false; $('brk-note').textContent='The monitor and this panel now show that zone as Offline.';
    return;
  } else if($('now').classList.contains('alert')){ $('now').classList.remove('alert'); $('now-k').textContent='What you are seeing, '+NAMES[stage]; $('now-t').textContent=NOW[stage]; $('brk-note').hidden=true; }
  $('sor-w').textContent = tourOn&&stage>0 ? 'Only introduced workflows are active' : stage===0 ? (unsynced>0 ? fmt(unsynced)+' reads stuck on the handheld' : 'Waiting on the next manual count')
                         : stage===2 ? 'Stores reporting: '+storesLive+' of 10' : 'Handheld synced, nothing waiting';
}
function setStage(i, fromTour){
  var prev=stage; stage=i; maxStage=Math.max(maxStage,i);
  /* each stage tells its own story: going back resets the counters so Crawl never shows reads in the system */
  if(i===0 || i<prev){ captured=0; inSys=0; inSysShown=0; unsynced=0; }
  if(i!==prev) resetBreak();
  if(!tourOn && prev===0 && i>0 && unsynced>0 && W3){ W3.syncBurst(unsynced); }
  if(!tourOn && i>0 && unsynced>0){ inSys+=unsynced; unsynced=0; }
  renderRail();
  if(i!==prev){ showBanner(i); track('stage',{stage:NAMES[i].toLowerCase()}); try{ history.replaceState(null,'','#'+NAMES[i].toLowerCase()); }catch(e){} }
  if(W3) W3.onStage(i, fromTour);
  if(!fromTour && openZone) showZone(openZone);
  if(itemJourney) itemJourney.refresh();
  $('g-body').hidden=true; $('g-done').hidden=true;
}

/* =============================== CARD =============================== */
var VID={src:A.tc22rVideo,poster:A.tc22rPoster,t:0};
var FXV={src:A.fxVideo,poster:A.fxPoster};
/* Zebra RFID portfolio video, started at the moment that matches each zone (playback start only, file unedited) */
var ZVID={recv:[null,{src:FXV.src,poster:FXV.poster,t:13}, null],
          floor:[null,null,{src:FXV.src,poster:FXV.poster,t:19.5}]};
function setCardImg(src){ setCardMedia(src,null); }
function zoneImg(k){ return (k==='recv' && stage===2) ? A.tag : ZIMG[k]; }
function setCardMedia(src,vid){
  var im=$('card-img'), v=$('card-vid'), snd=$('card-snd');
  if(vid===true) vid=VID;
  $('card-src').hidden=!vid;
  if(vid){
    im.hidden=true; v.hidden=false; snd.hidden=false;
    var seek=function(){ try{ v.currentTime=vid.t||0; }catch(e){} };
    if(v.getAttribute('src')!==vid.src){ if(vid.poster) v.setAttribute('poster',vid.poster); else v.removeAttribute('poster'); v.setAttribute('src',vid.src); v.addEventListener('loadedmetadata',seek,{once:true}); v.load(); }
    else seek();
    if(!REDUCED){ var p=v.play(); if(p&&p.catch) p.catch(function(){}); } else v.setAttribute('controls','');
    return;
  }
  try{ v.pause(); }catch(e){}
  v.hidden=true; snd.hidden=true; v.muted=true; snd.textContent='Sound on';
  if(src){ im.src=src; im.hidden=false; im.onerror=function(){ im.hidden=true; }; } else { im.hidden=true; im.removeAttribute('src'); }
}
$('card-snd').addEventListener('click', function(){
  var v=$('card-vid'); v.muted=!v.muted; this.textContent=v.muted?'Sound on':'Sound off';
  if(!v.muted){ var p=v.play(); if(p&&p.catch) p.catch(function(){}); }
});

/* ---------- Zebra products (images: Levata Eloqua library) ---------- */
var PROD={
  tc22r:{n:'Zebra TC22R',r:'Integrated RFID handheld',img:'tc22r'},
  rfd40:{n:'Zebra RFD40',r:'RFID sled for existing mobile computers',img:'rfd40'},
  fx9600:{n:'Zebra FX9600',r:'Fixed reader behind the dock door portal',img:'fx9600'},
  portal:{n:'Integrated RFID portal',r:'Dock door antennas and reader as one unit',img:'portal',photo:true},
  zd611r:{n:'Zebra ZD611R',r:'Prints and encodes RFID labels',img:'zd611r'},
  mc3390xr:{n:'Zebra MC3390xR',r:'Long-range handheld for back rooms',img:'mc3390xr'},
  overhead:{n:'Overhead array reader',r:'Ceiling-mounted zone visibility',img:'overhead'}
};
function prodHTML(k,extra){ var p=PROD[k], src=(SETTINGS.products||{})[p.img];
  var pic = has(src) ? '<img src="'+src+'" alt="" loading="lazy" onerror="this.outerHTML=\'<span class=phbox>IMAGE BLOCKED</span>\'">' : (phOn()?'<span class="phbox">IMAGE NEEDED</span>':'');
  if(!pic && !has(src) && !phOn()) return '';
  return '<div class="prod'+(p.photo?' photo':'')+'">'+pic+'<div><b>'+p.n+(extra?'<em>'+extra+'</em>':'')+'</b><span>'+p.r+'</span></div></div>'; }
function setProd(list){ var el=$('card-prod'); var h=(list||[]).map(function(k){return prodHTML(k);}).join(''); el.innerHTML=h; el.hidden=!h; }
var ZPROD={recv:[[],['fx9600','portal'],['fx9600','zd611r']], stock:[['tc22r'],['tc22r','zd611r'],['overhead','mc3390xr']], floor:[[],['tc22r'],['overhead']], check:[[],[],[]], sys:[[],[],[]]};
var GEAR=[[['tc22r','In use'],['rfd40','Option']],
          [['tc22r','Synced'],['fx9600','New'],['portal','New'],['zd611r','New']],
          [['overhead','New'],['fx9600',''],['tc22r',''],['mc3390xr','Option']]];
function renderGear(){ var el=$('c-gear'); if(!el) return; el.innerHTML=GEAR[stage].map(function(g){ return prodHTML(g[0],g[1]); }).join(''); }
var HW={
 portal:{label:'Dock door portal',k:'Receiving, the hardware',h:'Dock door RFID portal',
   p:'Antennas on each side of the dock door, cabled to a fixed reader on the wall. Tagged cartons are read as the pallet rolls through, so receiving can be checked before anything is put away.',
   i:'Fixed reader plus four antennas',v:{src:FXV.src,poster:FXV.poster,t:13},prod:['fx9600','portal']},
 ovh:{label:'Overhead readers',k:'Sales floor, the hardware',h:'Overhead fixed RFID readers',
   p:'Ceiling-mounted readers observe tagged items in their zone throughout the day, without anyone walking the aisles. They fill the gaps between periodic cycle counts.',
   i:'Eleven readers covering floor, stockroom and checkout',v:{src:FXV.src,poster:FXV.poster,t:19.5},prod:['overhead']},
 enc:{label:'Tag encoding station',k:'Receiving, the hardware',h:'RFID label printing and encoding',
   p:'Source tagging at the vendor is the goal. For the items that arrive untagged, a desktop RFID printer prints and encodes a label at the receiving bench, so every unit enters the system with a tag.',
   i:'One RFID printer at the receiving bench',img:'zd611r',prod:['zd611r']}
};
function showHW(k){
  $('card-zc').hidden=true;
  var h=HW[k]; openZone=null; zonesOpened[h.label]=true;
  $('card-k').textContent=h.k; $('card-h').textContent=h.h; $('card-p').textContent=h.p; $('card-i').textContent=h.i;
  $('card-inst').hidden=false; $('tnav').hidden=true; $('thint').hidden=true; $('card-bar').hidden=true;
  if(h.v) setCardMedia(null,h.v); else setCardImg(SETTINGS.products[h.img]||'');
  setProd(h.prod);
  $('card').hidden=false; $('now').hidden=true;
}
function showDevice(){
  $('card-zc').hidden=true;
  openZone=null; zonesOpened['TC22R device']=true;
  $('card-k').textContent='Stockroom, the device';
  $('card-h').textContent='Zebra TC22R integrated handheld RFID reader';
  $('card-p').textContent='RFID built into the handheld, so there is no sled to attach. Android, with MDM support and over-the-air management. In a stalled pilot the device works. The workflow around it is what is missing.';
  $('card-i').textContent=stage===0?'Reads stay on the device until someone uploads them':'Synced, counts reach shared inventory';
  $('card-inst').hidden=false; $('card-bar').hidden=true;
  setCardMedia(null,true); setProd(['tc22r','rfd40']);
  $('tnav').hidden=true; $('thint').hidden=true; $('card-bar').hidden=true;
  $('card').hidden=false; $('now').hidden=true;
}
$('hh').addEventListener('click', function(){ if(tourOn) stopTour(); showDevice(); });
function showZone(k){
  openZone=k; zonesOpened[ZNAME[k]]=true;
  var t=ZCOPY[k][stage];
  $('card-k').textContent=ZNAME[k]+', '+NAMES[stage];
  $('card-h').textContent=t[0]; $('card-p').textContent=t[1];
  $('card-i').textContent=ZINST[k][stage]; $('card-inst').hidden=false;
  $('card-bar').hidden=true;
  var zv=ZVID[k]&&ZVID[k][stage];
  if(zv) setCardMedia(null,zv); else setCardImg(zoneImg(k));
  setProd(ZPROD[k]&&ZPROD[k][stage]);
  var zc=ZCHAP[k]; $('card-zc').hidden=!zc; if(zc){ $('card-zc').textContent='In the playbook: '+zc[1]+', page '+zc[2]+' \u203A'; $('card-zc').setAttribute('data-p',zc[2]); $('card-zc').setAttribute('data-c',zc[0]); $('card-zc').setAttribute('data-t',zc[1]); }
  $('tnav').hidden=true; $('thint').hidden=true; $('card-bar').hidden=true;
  $('card').hidden=false; $('now').hidden=true;
}
function showTourCard(step, n){
  $('card-zc').hidden=true; setProd([]);
  $('card-k').textContent='Guided tour, step '+(n+1)+' of '+TOUR.length+', '+step.k;
  $('card-h').textContent=step.h; $('card-p').textContent=step.p;
  $('card-inst').hidden=true;
  $('tnav').hidden=false; $('thint').hidden=false; $('card-bar').hidden=!tourAuto;
  $('t-prev').disabled = n===0;
  $('t-next').innerHTML = n===TOUR.length-1 ? 'Finish' : 'Next &rsaquo;';
  $('t-auto').setAttribute('aria-pressed', tourAuto?'true':'false'); $('t-auto').textContent = tourAuto?'Pause autoplay':'Autoplay';
  $('t-dots').innerHTML = TOUR.map(function(_,i){ return '<i'+(i===n?' class="on"':'')+'></i>'; }).join('');
  var tv = step.vid ? VID : (ZVID[step.f] && ZVID[step.f][step.s]);
  if(tv) setCardMedia(null,tv); else setCardImg(step.f && ZIMG[step.f] ? ZIMG[step.f] : null);
  $('card').hidden=false; $('now').hidden=true;
}
function closeCard(){ $('card').hidden=true; openZone=null; setCardMedia(null,false); $('tnav').hidden=true; $('thint').hidden=true; $('card-bar').hidden=true; $('now').hidden=false; }
$('card-x').addEventListener('click', function(){ if(tourOn) stopTour(); else closeCard(); });

/* =============================== TOUR =============================== */
/* Manual by default: Back / Next. Autoplay advances on a timer and pauses while the visitor drags or zooms.
   Looking around never ends the tour; only Finish, the close button, Escape, or picking a stage yourself does. */
var tourAuto=false, lastInteract=0;
function startTour(auto){
  closeOverlays();
  tourOn=true; sawTour=true; tourAuto=!!auto; track('tour_start',{auto:!!auto});
  $('btn-tour').setAttribute('aria-pressed','true'); $('btn-tour').textContent='Exit tour';
  goStep(0);
}
function stopTour(){
  if(!tourOn) return;
  tourOn=false; tourAuto=false; $('gate').classList.remove('hot');
  $('btn-tour').setAttribute('aria-pressed','false'); $('btn-tour').textContent='Take the guided tour';
  closeCard();if(W3){W3.resetTourEvents();W3.refresh();}renderSOR();
}
function goStep(i){
  tourIdx=(i+TOUR.length)%TOUR.length; tourT=0;
  var s=TOUR[tourIdx];
  captured=0;inSys=0;inSysShown=0;unsynced=0; if(W3)W3.resetTourEvents();$('log-rows').innerHTML='';
  if(s.s!==stage) setStage(s.s,true);
  if(W3){ W3.focus(s.f); W3.cueStep(s.f); }
  if(W3)W3.refresh();renderSOR();
  showTourCard(s,tourIdx);
  $('gate').classList.toggle('hot', !!s.cta);
}
function nextStep(fromAutoplay){
  if(tourIdx>=TOUR.length-1){
    if(fromAutoplay && KIOSK){ goStep(0); return; }
    finishTour(); return;
  }
  goStep(tourIdx+1);
}
function finishTour(){ track('tour_finish'); stopTour(); railOpen(true); var g=$('gate'); g.classList.add('hot'); try{ g.scrollIntoView({behavior:REDUCED?'auto':'smooth',block:'center'}); }catch(e){} setTimeout(function(){ g.classList.remove('hot'); },5000); }
$('t-next').addEventListener('click', function(){ lastInteract=0; nextStep(); });
$('t-prev').addEventListener('click', function(){ if(tourIdx>0){ lastInteract=0; goStep(tourIdx-1); } });
$('t-auto').addEventListener('click', function(){ tourAuto=!tourAuto; tourT=0; showTourCard(TOUR[tourIdx],tourIdx); });
$('btn-tour').addEventListener('click', function(){ if(tourOn) stopTour(); else startTour(false); });
function activity(e){ idleT=0; if(e && e.type!=='keydown' && e.target && e.target.closest && e.target.closest('#scene')) lastInteract=performance.now(); }
['pointerdown','pointermove','keydown','wheel'].forEach(function(ev){ document.addEventListener(ev, activity, {passive:true}); });

for(var si=0;si<3;si++){ (function(i){ $('s'+i).addEventListener('click', function(){ if(tourOn) stopTour(); setStage(i,false); }); })(si); }
document.addEventListener('keydown', function(e){
  if(e.target && /input|textarea/i.test(e.target.tagName)) return;
  if(tourOn){
    if(e.key==='ArrowRight'){ nextStep(); return; }
    if(e.key==='ArrowLeft'){ if(tourIdx>0) goStep(tourIdx-1); return; }
    if(e.key==='Escape'){ stopTour(); return; }
  }
  if(e.key==='1'||e.key==='2'||e.key==='3'){ if(tourOn) stopTour(); setStage(+e.key-1,false); }
});
$('btn-reset').addEventListener('click', function(){ closeCard(); if(W3) W3.focus('stage'); });
var fsBtn=$('btn-fs');
if(document.fullscreenEnabled && document.documentElement.requestFullscreen){
  fsBtn.hidden=false;
  fsBtn.addEventListener('click', function(){
    try{
      if(!document.fullscreenElement){ var p=document.documentElement.requestFullscreen(); if(p&&p.catch) p.catch(function(){ fsBtn.hidden=true; }); }
      else document.exitFullscreen();
    }catch(err){ fsBtn.hidden=true; }
  });
  document.addEventListener('fullscreenchange', function(){ fsBtn.textContent=document.fullscreenElement?'Exit full screen':'Full screen'; });
}

/* =============================== GATE =============================== */
var gateDone=false, gateChapter=null;
try{ gateDone = localStorage.getItem('s2s_gate')==='1'; }catch(e){}
function pdfAt(p){ return SETTINGS.playbookUrl + (p ? '#page='+p : ''); }
function openGate(what, chapter){
  askedFor=what; gateChapter=chapter||null;
  track('gate_open',{ask:what});
  if(gateDone && /^Playbook/.test(what) && has(SETTINGS.playbookUrl)){ window.open(pdfAt(chapter&&chapter.p), '_blank', 'noopener'); return; }
  $('g-done').hidden=true; $('g-body').hidden=false; $('g-err').hidden=true;
  $('g-inside').textContent = chapter ? 'Get the full playbook, opened at Chapter '+chapter.c+(chapter.t?': '+chapter.t:'')+'.' : CONTENT[stage].inside;
  try{ $('g-first').focus({preventScroll:true}); }catch(e){}
}
function revealGate(what, chapter){
  railOpen(true);
  var g=$('gate'); setTimeout(function(){ try{ g.scrollIntoView({behavior:REDUCED?'auto':'smooth',block:'center'}); }catch(e){} }, 300);
  openGate(what, chapter);
}
function withUtm(u, content){
  if(!has(u)) return u; var s=u.indexOf('?')<0?'?':'&';
  return u + s + 'utm_source='+encodeURIComponent(QS.utm_source||'stuck-to-scaled-experience')+'&utm_medium='+encodeURIComponent(QS.utm_medium||'web')+'&utm_campaign='+encodeURIComponent(SETTINGS.campaign)+'&utm_content='+encodeURIComponent(content);
}
function bookOrGate(){
  track('book_click',{stage:NAMES[stage].toLowerCase()});
  if(has(SETTINGS.bookingUrl)){ window.open(withUtm(SETTINGS.bookingUrl,'booking'), '_blank', 'noopener'); return; }
  revealGate(CONTENT[stage].meet.replace(/^Book an? /,'').replace(/^Talk through your /,''));
}
$('g-cta').addEventListener('click', function(){ openGate('Playbook'); });
$('g-meet').addEventListener('click', bookOrGate);
(function(){
  $('g-legal').innerHTML = 'Levata will email you the playbook and may follow up about your RFID program. '+
    (has(SETTINGS.privacyUrl) ? '<a href="'+SETTINGS.privacyUrl+'" target="_blank" rel="noopener">Privacy policy</a>' : (phOn()?'<span class="ph-tag">PLACEHOLDER</span> privacy policy link':''));
})();
function hiddenData(){
  var z=Object.keys(zonesOpened);
  return {
    ask: askedFor||'Playbook', stage: NAMES[stage], maxStage: NAMES[maxStage],
    quiz: quizResult ? quizResult.label : '', zones: z.join('; '),
    dwell: dwell.map(function(s){return Math.round(s);}).join('/'),
    tour: sawTour?'yes':'no', breakIt: triedBreak?'yes':'no',
    stores: $('r-stores').value||'', counts: $('r-counts').value||'', hours: $('r-hours').value||'',
    utmSource: QS.utm_source||'', utmMedium: QS.utm_medium||'', utmCampaign: QS.utm_campaign||SETTINGS.campaign, utmContent: QS.utm_content||'',
    channel: KIOSK?'booth-kiosk':'web'
  };
}
/* Posts to Eloqua through a hidden iframe so the visitor never leaves the experience. */
function postToEloqua(vis){
  var E=SETTINGS.eloqua; if(!has(E.action) || !has(E.siteId) || !has(E.formName)) return false;
  var ifr=$('elq-sink'); if(!ifr){ ifr=document.createElement('iframe'); ifr.name='elq-sink'; ifr.id='elq-sink'; ifr.title='form submission'; ifr.style.display='none'; document.body.appendChild(ifr); }
  var f=document.createElement('form'); f.method='post'; f.action=E.action; f.target='elq-sink'; f.style.display='none';
  function add(n,v){ if(!has(n)) return; var i=document.createElement('input'); i.type='hidden'; i.name=n; i.value=v==null?'':v; f.appendChild(i); }
  add('elqFormName',E.formName); add('elqSiteID',E.siteId); add('elqCampaignId','');
  try{ if(typeof window.GetElqCustomerGUID==='function') add('elqCustomerGUID', window.GetElqCustomerGUID()); }catch(e){}
  add('elqCookieWrite','0');
  var H=hiddenData(), F=E.fields;
  add(F.firstName,vis.first); add(F.company,vis.company); add(F.email,vis.email);
  for(var k in H) add(F[k],H[k]);
  document.body.appendChild(f); f.submit(); setTimeout(function(){ try{ f.parentNode.removeChild(f); }catch(e){} }, 4000);
  return true;
}
function phBox(title, need){ return '<div class="ph" style="padding:10px 12px"><span class="ph-tag">PLACEHOLDER</span><div style="font-size:13px;color:var(--body)">'+title+'</div><div class="ph-need">Needs: '+need+'</div></div>'; }
$('g-form').addEventListener('submit', function(e){
  e.preventDefault();
  var vis={first:$('g-first').value.trim(), company:$('g-company').value.trim(), email:$('g-email').value.trim()};
  var err='';
  if(!vis.first) err='Add your first name.'; else if(!vis.company) err='Add your company.';
  else if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(vis.email)) err='Enter a valid work email, like name@company.com.';
  if(err){ $('g-err').textContent=err; $('g-err').hidden=false; return; }
  var sent = postToEloqua(vis);
  gateDone=true; try{ localStorage.setItem('s2s_gate','1'); }catch(e2){}
  track('gate_submit',{ask:askedFor||'Playbook', stage:NAMES[stage].toLowerCase(), connected:sent});
  $('g-body').hidden=true; $('g-done').hidden=false;
  $('g-thx').textContent = 'Thanks, '+vis.first+'.'+(/^Playbook/.test(askedFor||'Playbook') ? ' Your playbook is ready.' : ' A Levata RFID specialist will be in touch.');
  var acts='';
  var ch=gateChapter || {p:CHAPTERS[stage][0][2]};
  if(has(SETTINGS.playbookUrl)) acts+='<a class="a1" href="'+pdfAt(ch.p)+'" target="_blank" rel="noopener">Open the playbook</a>';
  else if(phOn()) acts+=phBox('Open the playbook button','playbook PDF uploaded to File Storage, URL in SETTINGS.playbookUrl');
  if(has(SETTINGS.bookingUrl)) acts+='<a class="a2" href="'+withUtm(SETTINGS.bookingUrl,'thank-you')+'" target="_blank" rel="noopener">Book a stage assessment</a>';
  else if(phOn()) acts+=phBox('Book a stage assessment button','booking link in SETTINGS.bookingUrl');
  if(!sent && phOn()) acts+='<div class="ph" style="padding:10px 12px"><span class="ph-tag">NOT CONNECTED</span><div style="font-size:13px;color:var(--body)">This submission was not sent to Eloqua.</div><div class="ph-need">Needs: form action, site ID and form name in SETTINGS.eloqua</div></div>';
  $('g-acts').innerHTML=acts;
  $('g-summary').hidden=!SETTINGS.showCaptureSummary;
  var H=hiddenData();
  $('k-ask').textContent=H.ask; $('k-stage').textContent=H.stage; $('k-max').textContent=H.maxStage;
  $('k-zones').textContent=H.zones||'none yet';
  $('k-dwell').textContent=dwell.map(function(s){return Math.round(s)+'s';}).join(' / ');
  $('k-tour').textContent=sawTour?'Yes':'No'; $('k-brk').textContent=triedBreak?'Yes':'No';
  $('k-quiz').textContent=H.quiz||'Not taken'; $('k-stores').textContent=H.stores||'n/a';
  if(KIOSK) setTimeout(function(){ $('g-form').reset(); $('g-done').hidden=true; gateDone=false; }, 25000);
});

/* =============================== PLAYBOOK CHAPTERS, PROOF, ESTIMATOR =============================== */
/* EDIT HERE: chapter titles and page numbers follow the playbook draft. Update if the PDF pagination changes. */
var CHAPTERS=[
  [['01','The implementation gap',3],['02','Assess your starting point',4],['03','Plan the next 90 days',5]],
  [['04','Deploy: tags, hardware and store workflows',6],['05','Integrate: from reads to trusted data',8]],
  [['06','Scale: roll out by evidence',9],['07','Measure, optimize and avoid the pitfalls',10]]
];
var ZCHAP={recv:['04','Five workflows: receiving',7], stock:['04','Five workflows: cycle counts',7], floor:['04','Five workflows: replenishment and item locate',7],
           check:['05','EPC at POS and the transaction log',8], sys:['05','From reads to trusted data',8]};
/* EDIT HERE: proof points, as published in the playbook (Zebra success stories). */
var PROOF=[
  {who:'Havan, department stores', stat:'99%+', text:'inventory accuracy, with cycle counting time cut by 97%'},
  {who:'Alpro Pharmacy, Malaysia', stat:'80%', text:'better order fulfillment efficiency, and five times the e-commerce capacity with no added staff'},
  {who:'Sports retailer, Brazil', stat:'+10 pts', text:'of inventory accuracy, reaching 99% on a fully RFID-tagged estate'}
];
function chapBtn(c){ return '<li><button type="button" data-c="'+c[0]+'" data-t="'+c[1]+'" data-p="'+c[2]+'"><i>'+c[0]+'</i><span>'+c[1]+'</span><em>p. '+c[2]+'</em></button></li>'; }
function renderExtras(){
  $('c-chaph').textContent = 'Go deeper: the '+NAMES[stage]+' chapters of the playbook';
  $('c-chap').innerHTML = CHAPTERS[stage].map(chapBtn).join('');
  var run = stage===2;
  $('c-proofwrap').hidden = !run; renderGear();
  if(run){
    var h=PROOF.map(function(p){ return '<div class="pcard"><small>'+p.who+'</small><b>'+p.stat+'</b><span>'+p.text+'</span></div>'; }).join('');
    var S=SETTINGS.levataStory;
    if(has(S.name)) h+='<div class="pcard"><small>'+S.name+'</small><b>'+S.stat+'</b><span>'+S.text+'</span>'+(has(S.url)?'<a href="'+S.url+'" target="_blank" rel="noopener">Read the story</a>':'')+'</div>';
    else if(phOn()) h+='<div class="pcard ph"><span class="ph-tag">PLACEHOLDER</span><small>Levata customer story</small><span>A named Levata retail RFID customer with one approved result.</span><div class="ph-need">Needs: customer approval and the number, in SETTINGS.levataStory</div></div>';
    if(has(SETTINGS.lowesUrl)) h+='<div class="pcard"><small>Lowe’s, with Zebra</small><span>See how Lowe’s uses RFID in its stores.</span><a href="'+SETTINGS.lowesUrl+'" target="_blank" rel="noopener">Watch the story</a></div>';
    else if(phOn()) h+='<div class="pcard ph"><span class="ph-tag">PLACEHOLDER</span><small>Lowe’s RFID story (Zebra)</small><span>Link to Zebra’s public Lowe’s video.</span><div class="ph-need">Needs: Zebra-approved link in SETTINGS.lowesUrl</div></div>';
    $('c-proof').innerHTML=h;
  }
  $('c-roiwrap').hidden = !(run && SETTINGS.showEstimator);
}
$('c-chap').addEventListener('click', function(e){
  var b=e.target.closest && e.target.closest('button'); if(!b) return;
  var ch={c:b.getAttribute('data-c'), t:b.getAttribute('data-t'), p:+b.getAttribute('data-p')};
  track('chapter_click',{chapter:ch.c});
  openGate('Playbook, chapter '+ch.c, ch);
  try{ $('gate').scrollIntoView({behavior:REDUCED?'auto':'smooth',block:'center'}); }catch(err){}
});
$('card-zc').addEventListener('click', function(){
  var ch={c:this.getAttribute('data-c'), t:this.getAttribute('data-t'), p:+this.getAttribute('data-p')};
  track('chapter_click',{chapter:ch.c, from:'zone'});
  revealGate('Playbook, chapter '+ch.c, ch);
});
function calcRoi(){
  var s=+$('r-stores').value, c=+$('r-counts').value, h=+$('r-hours').value;
  if(s>0 && c>0 && h>0){ var tot=s*c*h; $('r-today').textContent=fmt(tot); $('r-save').textContent=fmt(tot*.2)+' to '+fmt(tot*.45); }
  else { $('r-today').innerHTML='&mdash;'; $('r-save').innerHTML='&mdash;'; }
}
['r-stores','r-counts','r-hours'].forEach(function(id){ $(id).addEventListener('input', calcRoi); $(id).addEventListener('change', function(){ track('estimator_input'); }); });

/* =============================== STAGE BANNER =============================== */
var bannerT=null;
function showBanner(i){
  var b=$('sbanner'); b.textContent=NAMES[i]+': '+['Reads stay on the handheld. Inventory needs a manual update.','Receiving, counts and checkout feed the inventory system.','Overhead visibility and connected stores support chain-wide decisions.'][i];
  b.classList.add('on'); clearTimeout(bannerT); bannerT=setTimeout(function(){ b.classList.remove('on'); }, 4500);
}

/* =============================== INTRO + FIND MY STAGE =============================== */
var quizResult=null, quizAns=[];
/* EDIT HERE: question 2 is the three-question test from Chapter 02 of the playbook. */
var QUIZ=[
  {q:'Where is RFID running in your stores today?', a:[['Nowhere yet, or still evaluating',0],['A pilot in a handful of stores',0],['Several stores or categories',1],['Rolling out in waves',2]]},
  {q:'Ask store operations, IT and finance what the next phase is and when it starts. What would you hear?', a:[['Three matching answers, with a date',1,'plan'],['Similar answers, but no date',0,'paused'],['Three different answers, or “good question”',0,'parked']], note:'This is the three-question test from Chapter 02 of the playbook.'},
  {q:'Do RFID reads update POS and your inventory system of record without manual uploads?', a:[['No, counts are uploaded in batches',0],['In some stores',1],['Yes, everywhere RFID is live',2]]}
];
var VERDICT={plan:'Your program has a dated plan.', paused:'Your program is paused, not stuck.', parked:'Your program is parked.'};
function closeOverlays(){ $('intro').hidden=true; $('quiz').hidden=true; }
function showIntro(){ if(!SETTINGS.introOnLoad && !KIOSK) return; $('intro').hidden=false; track('intro_view'); try{ $('i-quiz').focus({preventScroll:true}); }catch(e){} }
function startQuiz(){ quizAns=[]; $('intro').hidden=true; $('quiz').hidden=false; track('quiz_start'); renderQ(0); }
function renderQ(n){
  var Q=QUIZ[n];
  $('q-body').innerHTML='<p class="q-step">Question '+(n+1)+' of 3</p><p class="q-q" id="q-q">'+Q.q+'</p><div class="ovl-acts">'+
    Q.a.map(function(a,i){ return '<button class="obtn" type="button" data-i="'+i+'">'+a[0]+'</button>'; }).join('')+'</div>'+(Q.note?'<p class="q-note">'+Q.note+'</p>':'');
  var bs=$('q-body').querySelectorAll('.obtn');
  for(var i=0;i<bs.length;i++){ bs[i].addEventListener('click', function(){ quizAns[n]=+this.getAttribute('data-i'); if(n<2) renderQ(n+1); else quizDone(); }); }
  try{ bs[0].focus({preventScroll:true}); }catch(e){}
}
function quizDone(){
  var a1=QUIZ[0].a[quizAns[0]], a2=QUIZ[1].a[quizAns[1]], a3=QUIZ[2].a[quizAns[2]];
  var score=a1[1]+a2[1]+a3[1], st= score>=4 ? 2 : score>=2 ? 1 : 0;
  if(a3[1]===0 && st>1) st=1;
  var v=a2[2];
  quizResult={stage:st, verdict:v, label:NAMES[st]+' ('+v+')'};
  track('quiz_result',{stage:NAMES[st].toLowerCase(), verdict:v});
  var first=CHAPTERS[st][0];
  $('q-body').innerHTML='<p class="q-step">Your result</p><span class="q-res-stage">Stage '+(st+1)+' &middot; '+NAMES[st]+'</span>'+
    '<p class="q-q" id="q-q">'+VERDICT[v]+' '+CONTENT[st].title.replace(/<[^>]+>/g,'')+'</p>'+
    (v!=='plan'?'<p class="q-quote">If someone can describe the plan, it is paused. If no one can, it is parked.</p>':'')+
    '<p class="ovl-p" style="margin-bottom:16px">'+CONTENT[st].lede.replace(/<[^>]+>/g,'')+'</p>'+
    '<div class="ovl-acts"><button class="obtn primary" type="button" id="q-go">Show me '+NAMES[st]+' in the store <small>Stage '+(st+1)+'</small></button>'+
    '<button class="obtn" type="button" id="q-pb">Get the playbook <small>Opens at Chapter '+first[0]+'</small></button></div>';
  $('q-go').addEventListener('click', function(){ closeOverlays(); setStage(st,false); });
  $('q-pb').addEventListener('click', function(){ closeOverlays(); setStage(st,false); revealGate('Playbook, chapter '+first[0], {c:first[0], t:first[1], p:first[2]}); });
  try{ $('q-go').focus({preventScroll:true}); }catch(e){}
}
$('i-quiz').addEventListener('click', startQuiz);
$('i-tour').addEventListener('click', function(){ closeOverlays(); startTour(false); });
$('i-explore').addEventListener('click', function(){ closeOverlays(); track('explore'); });
$('q-x').addEventListener('click', closeOverlays);
$('btn-quiz').addEventListener('click', function(){ if(tourOn) stopTour(); startQuiz(); });
document.addEventListener('keydown', function(e){ if(e.key==='Escape' && (!$('intro').hidden || !$('quiz').hidden)) closeOverlays(); });

/* =============================== LAYOUT =============================== */
/* Below 1500px wide the rail becomes a drawer, and the stage overlays shrink based on the stage's own size. */
var shellEl=document.querySelector('.shell'), stageBox=$('stage');
function fitStage(){
  var bar=document.querySelector('.bar'); if(bar) document.documentElement.style.setProperty('--barh', bar.offsetHeight+'px');
  var w=stageBox.clientWidth, h=stageBox.clientHeight;
  stageBox.classList.toggle('compact', w<1180 || h<760);
  stageBox.classList.toggle('tight', w<760 || h<520);
}
function railOpen(on){ shellEl.classList.toggle('rail-open',on); $('btn-rail').setAttribute('aria-expanded',on?'true':'false'); $('btn-rail').textContent=on?'Hide details':'Stage details'; }
$('btn-rail').addEventListener('click', function(){ railOpen(!shellEl.classList.contains('rail-open')); });
$('rail-x').addEventListener('click', function(){ railOpen(false); });
$('btn-pb').addEventListener('click', function(){ revealGate('Playbook'); });
$('brk-h').addEventListener('click', function(){ if(!stageBox.classList.contains('compact')) return; var b=$('brk'); var o=!b.classList.contains('open'); b.classList.toggle('open',o); this.setAttribute('aria-expanded',o?'true':'false'); $('brk-car').innerHTML=o?'Hide &#9652;':'Show &#9662;'; });
document.addEventListener('keydown', function(e){ if(e.key==='Escape' && shellEl.classList.contains('rail-open')) railOpen(false); });
window.addEventListener('resize', fitStage);
if(window.ResizeObserver) new ResizeObserver(fitStage).observe(stageBox);
fitStage();

/* =============================== READ LOG =============================== */
var HEX='0123456789ABCDEF';
function epc(){ var s='3034'; for(var i=0;i<16;i++) s+=HEX[(Math.random()*16)|0]; return s.replace(/(.{4})/g,'$1 ').trim(); }
var LOGSRC=[['HH-2284','STOCK'],['PORTAL-01','RECV'],['POS-03','CHECKOUT'],['OVH-07','FLOOR']];
function pushLog(t){ var r=$('log-rows'), d=document.createElement('div'); d.textContent=t; r.insertBefore(d,r.firstChild); while(r.children.length>8) r.removeChild(r.lastChild); }
function streamRead(){
  if(motionPaused)return;
  if(tourOn)return; // actual demonstrated reads supply the tour log
  var pool = stage===0 ? [LOGSRC[0]] : stage===1 ? LOGSRC.slice(0,3) : LOGSRC;
  var s=pool[(Math.random()*pool.length)|0];
  pushLog(epc()+'  '+s[0]+'  '+s[1]+(stage===0?'  held':'  synced'));
}
for(var li=0;li<8;li++) streamRead();
if(has(A.cobrandLogo)){ $('logo').src=A.cobrandLogo; $('logo').className='logo cobrand'; $('logo').alt='Levata and Zebra Technologies'; $('zlogo').hidden=true; var _bs=document.querySelector('.lockup .bar-sep'); if(_bs) _bs.hidden=true; }
else { $('logo').src = A.logo; $('zlogo').src = A.zebraLogo; }
setInterval(function(){ if(!document.hidden) streamRead(); }, REDUCED?2600:1100);

renderRail();
/* deep links from the playbook, emails and QR codes: #crawl #walk #run #quiz #tour #playbook #book */
(function(){
  var h=(QS.stage||QS.view||(location.hash||'').replace('#','')).toLowerCase();
  var si=['crawl','walk','run'].indexOf(h);
  if(si>0){ setTimeout(function(){ setStage(si,false); }, 300); }
  else if(si===0){ /* already Crawl */ }
  else if(h==='quiz'){ startQuiz(); }
  else if(h==='tour'){ setTimeout(function(){ startTour(false); }, 400); }
  else if(h==='playbook'){ setTimeout(function(){ revealGate('Playbook'); }, 300); }
  else if(h==='book'){ setTimeout(bookOrGate, 300); }
  else showIntro();
})();

/* =====================================================================
   v6 UX: Explore (default), Tour (slim bar), Detail (one panel). Only one panel open at a time.
   Wraps the existing functions instead of rewriting them, so the story, tour steps, form and deep links are unchanged.
   ===================================================================== */
(function(){
  var stg=$('stage'), card=$('card'), rc=document.querySelector('.rightcol'), lower=document.querySelector('.lower'), vid=$('card-vid');
  var minimized=false, clipOn=false;
  /* tour bar extras: clip on request, minimize, resume pill */
  var clipBtn=document.createElement('button'); clipBtn.type='button'; clipBtn.className='t-clip'; clipBtn.id='t-clip'; clipBtn.setAttribute('aria-pressed','false'); clipBtn.textContent='▶ Watch clip';
  $('tnav').insertBefore(clipBtn, $('t-next'));
  var flow=document.createElement('div');flow.className='tour-flow';flow.setAttribute('aria-label','Illustrative integration: reader captures tag, application validates event, inventory record updates');
  flow.innerHTML='<small>Illustrative event flow</small><span>1 · Reader captures tag</span><span>2 · App validates event</span><span>3 · Inventory updates</span>';$('tnav').before(flow);
  var minBtn=document.createElement('button'); minBtn.type='button'; minBtn.className='t-min'; minBtn.id='t-min'; minBtn.setAttribute('aria-label','Minimize the tour'); minBtn.textContent='–';
  card.appendChild(minBtn);
  var resume=document.createElement('button'); resume.type='button'; resume.className='t-resume'; resume.id='t-resume'; resume.hidden=true; stg.appendChild(resume);
  function calm(){ var on=(!card.hidden && !card.classList.contains('tourbar')) || shellEl.classList.contains('rail-open') || clipOn; stg.classList.toggle('calm',on); }
  function setClip(on){ clipOn=!!on; card.classList.toggle('clip',clipOn); clipBtn.setAttribute('aria-pressed',clipOn?'true':'false'); clipBtn.textContent=clipOn?'Hide clip':'▶ Watch clip';
    try{ if(clipOn){ var p=vid.play(); if(p&&p.catch) p.catch(function(){}); } else vid.pause(); }catch(e){}
    if(clipOn) track('tour_clip',{step:tourIdx+1}); calm(); }
  function minimize(on){ minimized=!!on; if(minimized){ setClip(false); card.hidden=true; resume.hidden=false; resume.textContent='Resume tour · Step '+(tourIdx+1)+' of '+TOUR.length; }
    else { card.hidden=false; resume.hidden=true; } }
  clipBtn.addEventListener('click',function(){ setClip(!clipOn); });
  minBtn.addEventListener('click',function(){ minimize(true); track('tour_minimize'); });
  resume.addEventListener('click',function(){ minimize(false); });

  var _showTourCard=showTourCard;
  showTourCard=function(step,n){
    _showTourCard(step,n);flow.hidden=step.s===0||n===7;flow.querySelectorAll('span').forEach(function(el){el.classList.remove('active');});
    card.classList.add('tourbar'); stg.classList.add('touring'); railOpen(false);
    var hasClip=!!(step.vid || (ZVID[step.f] && ZVID[step.f][step.s]));
    clipBtn.hidden=!hasClip; setClip(false);
    rc.classList.toggle('open', step.f==='sys');
    if(minimized){ card.hidden=true; resume.textContent='Resume tour · Step '+(n+1)+' of '+TOUR.length; }
    calm();
  };
  var _stopTour=stopTour;
  stopTour=function(){ var was=tourOn; _stopTour(); if(!was) return; minimized=false; setClip(false); resume.hidden=true; card.classList.remove('tourbar','clip'); stg.classList.remove('touring'); rc.classList.remove('open'); calm(); };

  /* Detail: zone and device cards replace any open panel */
  ['showZone','showHW','showDevice'].forEach(function(name){
    var orig={showZone:showZone,showHW:showHW,showDevice:showDevice}[name];
    var wrapped=function(){ card.classList.remove('tourbar','clip'); var r=orig.apply(null,arguments); railOpen(false); rc.classList.remove('open'); calm(); return r; };
    if(name==='showZone') showZone=wrapped; else if(name==='showHW') showHW=wrapped; else showDevice=wrapped;
  });
  var _closeCard=closeCard; closeCard=function(){ _closeCard(); calm(); };
  var _railOpen=railOpen; railOpen=function(on){ _railOpen(on); if(on){ if(!tourOn) closeCard(); rc.classList.remove('open'); } calm(); };

  /* System of record: compact pill, click for the focused view with break-it and plain-English tag reads */
  var log=document.querySelector('.log');
  if(log){ var why=document.createElement('p'); why.className='log-why'; why.textContent='Illustrative read activity, not a stock ledger. Repeat reads may refer to the same item.'; log.insertBefore(why, $('log-rows')); rc.appendChild(log); var lh=log.querySelector('.log-h span'); if(lh) lh.textContent='Simulated read activity'; }
  $('sor').setAttribute('role','button'); $('sor').setAttribute('tabindex','0'); $('sor').setAttribute('aria-label','Simulated read events. Open details to learn what the counters mean');
  function toggleSor(){ var o=!rc.classList.contains('open'); rc.classList.toggle('open',o); if(o){ if(!tourOn) closeCard(); _railOpen(false); track('sor_open'); } calm(); }
  $('sor').addEventListener('click',toggleSor);
  $('sor').addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); toggleSor(); } });

  /* one caption line; the colour legend sits behind a small ? */
  var q=document.createElement('button'); q.type='button'; q.className='now-q'; q.setAttribute('aria-label','What do the colours mean?'); q.textContent='?';
  $('now').appendChild(q); q.addEventListener('click',function(){ lower.classList.toggle('show-legend'); });

  /* dragging the store during the tour tucks the tour bar away; it resumes where it left off */
  var down=null;
  $('scene').addEventListener('pointerdown',function(e){ down={x:e.clientX,y:e.clientY}; });
  $('scene').addEventListener('pointermove',function(e){ if(!down||!tourOn||minimized) return; if(Math.abs(e.clientX-down.x)+Math.abs(e.clientY-down.y)>10){ minimize(true); down=null; } });
  window.addEventListener('pointerup',function(){ down=null; });

  document.addEventListener('keydown',function(e){ if(e.key!=='Escape') return;
    if(clipOn){ setClip(false); return; }
    if(rc.classList.contains('open') && !tourOn){ rc.classList.remove('open'); calm(); return; }
    if(!card.hidden && !tourOn){ closeCard(); } });
  calm();
})();

/* The item story shares the existing camera, panels and analytics. */
var itemJourney = installItemJourney({
  getQuizStage:function(){return quizResult?quizResult.stage:null;},
  getStage: function(){ return stage; },
  getOffline: function(){ return Object.assign({},OFF); },
  setReader: function(key,off){ if(!Object.prototype.hasOwnProperty.call(OFF,key)) return; OFF[key]=off; if(!off) MISSED[key]=0; triedBreak=true; renderBreak(); renderSOR(); if(W3) W3.refresh(); },
  showChain: function(id,fresh,pickup){ if(W3){W3.itemMarker(-1);W3.selectChain(id,fresh,pickup);} },
  clearChain: function(){if(W3)W3.selectChain(null);},
  quiz: function(){ startQuiz(); },
  playbook: function(){ revealGate('Playbook'); },
  setStage: function(next){ setStage(next,false); },
  prepare: function(){ stopTour(); closeCard(); closeOverlays(); railOpen(false); document.querySelector('.rightcol').classList.remove('open'); },
  focus: function(zone,step){ if(W3) W3.focusItem(step); },
  frame: function(height,width){ if(W3) W3.frameItem(height,width); },
  marker: function(step){ if(W3) W3.itemMarker(step); },
  track: track
});

/* =============================== 3D WORLD =============================== */
function initWorld(){
  var host=$('scene');
  var W=Math.max(1,host.clientWidth), H=Math.max(1,host.clientHeight);
  var SMALL = window.innerWidth<760;
  /* quality tier: ?q=low|med|high overrides; otherwise phones and 4-core machines start at med, and the loop steps down if frames run slow */
  var QFORCE=(QS.q||'').toLowerCase(); if(!/^(low|med|high)$/.test(QFORCE)) QFORCE='';
  var TIER=QFORCE || ((SMALL || (navigator.hardwareConcurrency||8)<=4) ? 'med' : 'high');
  var DPR=window.devicePixelRatio||1, curPR=TIER==='high'?Math.min(DPR,2):TIER==='med'?Math.min(DPR,1.5):1;
  var renderer=new THREE.WebGLRenderer({antialias:true, alpha:true, powerPreference:'high-performance'});
  renderer.setPixelRatio(curPR);
  renderer.setSize(W,H);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.0;
  if('useLegacyLights' in renderer) renderer.useLegacyLights=true;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);

  var V3=THREE.Vector3;
  var scene=new THREE.Scene();
  function C(h){ return new THREE.Color(h).convertSRGBToLinear(); }
  function std(h,r,m){ return new THREE.MeshStandardMaterial({color:C(h), roughness:r==null?.8:r, metalness:m||0}); }
  function bx(w,h,d){ return new THREE.BoxGeometry(w,h,d); }
  function add(geo,mat,x,y,z,parent,noShadow){
    var o=new THREE.Mesh(geo,mat); o.position.set(x||0,y||0,z||0);
    if(!noShadow){ o.castShadow=true; o.receiveShadow=true; }
    (parent||scene).add(o); return o;
  }
  var seed=11; function sr(){ seed=(seed*16807)%2147483647; return (seed-1)/2147483646; }
  var ENV=false;
  if(THREE.RoomEnvironment && TIER!=='low'){ try{ var pmrem=new THREE.PMREMGenerator(renderer); scene.environment=pmrem.fromScene(new THREE.RoomEnvironment(),.04).texture; pmrem.dispose(); ENV=true; }catch(e){} }
  var COL={azure:C('#1898ff'), blue:C('#1f69ff'), violet:C('#784dff'), peri:C('#7070ff'), amber:C('#ffb547'), flash:C('#8fd0ff'), flashV:C('#b9a2ff'), red:C('#ff5a6a')};

  /* ---------- camera + controls ---------- */
  var F=34, aspect=W/H, FOV=26, KD=F/(2*Math.tan(FOV*Math.PI/360));
  /* perspective lens: real depth and foreshortening. "zoom" is kept as KD/distance so framing matches the old presets */
  var camera=new THREE.PerspectiveCamera(FOV,aspect,2,600);
  var _dir=new V3();
  function setZ(z,tg){ tg=tg||target; _dir.subVectors(camera.position,tg); if(_dir.lengthSq()<1e-6) _dir.set(0,1,1); _dir.normalize().multiplyScalar(KD/z); camera.position.copy(tg).add(_dir); }
  function getZ(){ return KD/Math.max(.01,camera.position.distanceTo(target)); }
  var AZ=0.92, POL=0.98, DIST=180;
  var target0=new V3(-8.6,0.8,0);
  camera.position.set(target0.x+DIST*Math.sin(POL)*Math.sin(AZ), target0.y+DIST*Math.cos(POL), target0.z+DIST*Math.sin(POL)*Math.cos(AZ));
  setZ(1.5*fit(),target0); camera.updateProjectionMatrix(); camera.lookAt(target0);
  function fit(){ var a=W/H; return Math.max(.42, Math.min(1, a/1.55)); }

  var controls=null, target=target0.clone();
  if(THREE.OrbitControls){
    controls=new THREE.OrbitControls(camera, renderer.domElement);
    controls.target.copy(target0); target=controls.target;
    controls.enableDamping=true; controls.dampingFactor=.08;
    controls.enablePan=false; controls.minDistance=KD/3.6; controls.maxDistance=KD/.3;
    controls.minPolarAngle=.45; controls.maxPolarAngle=1.22;
    controls.rotateSpeed=.55; controls.zoomSpeed=.8; controls.autoRotateSpeed=.35;
    controls.update();
  }

  if(HOOKS.init) HOOKS.init({renderer:renderer,scene:scene,camera:camera,tier:TIER,W:W,H:H,sun:null});

  /* ---------- lights ---------- */
  scene.add(new THREE.HemisphereLight(C('#eef1ff'), C('#5a4a3c'), ENV?.34:.72));
  var bounce=new THREE.DirectionalLight(C('#ffe9cf'),.18); bounce.position.set(18,6,24); scene.add(bounce);
  var sun=new THREE.DirectionalLight(C('#fff6ea'),1.32);
  sun.position.set(12,32,20); sun.target.position.set(-1,0,0); scene.add(sun); scene.add(sun.target);
  sun.castShadow=true; var smz=TIER==='low'?1024:TIER==='med'?2048:2048; sun.shadow.mapSize.set(smz,smz);
  var shc=sun.shadow.camera; shc.left=-30; shc.right=30; shc.top=24; shc.bottom=-24; shc.near=1; shc.far=100;
  sun.shadow.bias=-.0004; sun.shadow.normalBias=.03; sun.shadow.radius=3;
  var fill=new THREE.DirectionalLight(C('#b9c2ff'),ENV?.18:.32); fill.position.set(-22,14,-12); scene.add(fill);

  /* ---------- canvas textures ---------- */
  var maxAniso=Math.min(8, renderer.capabilities.getMaxAnisotropy());
  function ctex(w,h,draw,rx,ry){
    var c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h);
    var t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=maxAniso;
    if(rx){ t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rx,ry); }
    return t;
  }
  function reTex(t,rx,ry){ var n=t.clone(); n.needsUpdate=true; n.wrapS=n.wrapT=THREE.RepeatWrapping; n.repeat.set(rx,ry); return n; }
  var concreteOld=ctex(8,8,function(g,w,h){
    g.fillStyle='#a6a8ab'; g.fillRect(0,0,w,h);
    var id=g.getImageData(0,0,w,h), d=id.data;
    for(var i=0;i<d.length;i+=4){ var n=(sr()-.5)*16; d[i]+=n; d[i+1]+=n; d[i+2]+=n; }
    g.putImageData(id,0,0);
    for(var k=0;k<16;k++){ var x=sr()*w,y=sr()*h,r=40+sr()*130, gr=g.createRadialGradient(x,y,0,x,y,r);
      gr.addColorStop(0,'rgba(80,82,88,0.10)'); gr.addColorStop(1,'rgba(80,82,88,0)'); g.fillStyle=gr; g.fillRect(x-r,y-r,r*2,r*2); }
    for(var s=0;s<5;s++){ var x2=sr()*w,y2=sr()*h,r2=60+sr()*90, g2=g.createRadialGradient(x2,y2,0,x2,y2,r2);
      g2.addColorStop(0,'rgba(255,255,255,0.10)'); g2.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=g2; g.fillRect(x2-r2,y2-r2,r2*2,r2*2); }
    g.fillStyle='rgba(70,72,78,0.45)'; g.fillRect(0,0,w,2); g.fillRect(0,0,2,h);
  }, 19/4, 16/4);
  /* sealed warehouse concrete: mottling, trowel marks, saw-cut joints, tire scuffs and the odd oil spot */
  var concreteTex=ctex(1024,1024,function(g,w,h){
    g.fillStyle='#9ea1a5'; g.fillRect(0,0,w,h);
    for(var k=0;k<60;k++){ var x=sr()*w,y=sr()*h,r=30+sr()*160, gr=g.createRadialGradient(x,y,0,x,y,r), dk=sr()<.55;
      gr.addColorStop(0,dk?'rgba(70,72,78,0.09)':'rgba(255,255,255,0.07)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(x-r,y-r,r*2,r*2); }
    var id=g.getImageData(0,0,w,h), d=id.data;
    for(var i=0;i<d.length;i+=4){ var n=(sr()-.5)*14; d[i]+=n; d[i+1]+=n; d[i+2]+=n; }
    g.putImageData(id,0,0);
    g.lineCap='round';
    for(var s=0;s<16;s++){ var y0=sr()*h; g.strokeStyle='rgba(40,40,44,'+(0.04+sr()*.06)+')'; g.lineWidth=6+sr()*14; g.beginPath(); g.moveTo(-20,y0); g.bezierCurveTo(w*.3,y0+(sr()-.5)*120,w*.7,y0+(sr()-.5)*120,w+20,y0+(sr()-.5)*60); g.stroke(); }
    for(var o=0;o<4;o++){ var ox=sr()*w,oy=sr()*h,orr=10+sr()*26, og=g.createRadialGradient(ox,oy,0,ox,oy,orr); og.addColorStop(0,'rgba(40,36,30,0.28)'); og.addColorStop(1,'rgba(40,36,30,0)'); g.fillStyle=og; g.beginPath(); g.ellipse(ox,oy,orr*1.4,orr,sr()*3,0,7); g.fill(); }
    g.fillStyle='rgba(58,60,66,0.55)'; g.fillRect(0,0,w,3); g.fillRect(0,0,3,h);
    g.fillStyle='rgba(255,255,255,0.18)'; g.fillRect(0,3,w,1); g.fillRect(3,0,1,h);
  }, 19/4, 16/4);
  var woodTex=ctex(1024,1024,function(g,w,h){
    g.fillStyle='#cdb796'; g.fillRect(0,0,w,h);
    var ph=48;
    for(var y=0;y<h;y+=ph){
      var x=-sr()*300;
      while(x<w){ var L=240+sr()*380, v=(sr()-.5)*24;
        g.fillStyle='rgb('+((208+v)|0)+','+((186+v)|0)+','+((152+v*.8)|0)+')'; g.fillRect(x,y,L,ph);
        g.strokeStyle='rgba(120,88,58,0.10)'; g.lineWidth=1;
        for(var k=0;k<4;k++){ var gy=y+4+sr()*(ph-8); g.beginPath(); g.moveTo(x,gy); g.bezierCurveTo(x+L*.3,gy+(sr()-.5)*5,x+L*.65,gy+(sr()-.5)*5,x+L,gy); g.stroke(); }
        g.fillStyle='rgba(92,66,42,0.30)'; g.fillRect(x,y,2,ph); x+=L; }
      g.fillStyle='rgba(92,66,42,0.26)'; g.fillRect(0,y,w,2);
    }
  }, 23/7, 16/7);
  var tapeTex=ctex(128,32,function(g,w,h){ g.fillStyle='#e8c11e'; g.fillRect(0,0,w,h); g.fillStyle='#1c1c1e';
    for(var x=-h;x<w+h;x+=32){ g.beginPath(); g.moveTo(x,0); g.lineTo(x+14,0); g.lineTo(x+14-h,h); g.lineTo(x-h,h); g.closePath(); g.fill(); } });
  var hatchTex=ctex(64,64,function(g,w,h){ g.fillStyle='rgba(0,0,33,0.55)'; g.fillRect(0,0,w,h); g.strokeStyle='rgba(0,0,33,0.95)'; g.lineWidth=7;
    for(var i=-w;i<w*2;i+=18){ g.beginPath(); g.moveTo(i,0); g.lineTo(i+h,h); g.stroke(); } });
  var slatTex=ctex(64,64,function(g,w,h){ g.fillStyle='#a1a5ab'; g.fillRect(0,0,w,h); g.fillStyle='rgba(60,62,66,.5)'; for(var y=0;y<h;y+=8) g.fillRect(0,y,w,2); }, 1, 3);
  var exitTex=ctex(128,48,function(g,w,h){ g.fillStyle='#c8231c'; g.fillRect(0,0,w,h); g.fillStyle='#fff'; g.font='bold 30px Arial,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('EXIT',w/2,h/2+1); });
  var aoTex=ctex(128,128,function(g,w,h){ g.shadowColor='rgba(0,0,0,0.7)'; g.shadowBlur=26; g.fillStyle='rgba(0,0,0,0.7)'; g.fillRect(30,30,w-60,h-60); });
  var lightboxTex=ctex(512,320,function(g,w,h){ var gr=g.createLinearGradient(0,0,w,h); gr.addColorStop(0,'#784dff'); gr.addColorStop(.6,'#1f69ff'); gr.addColorStop(1,'#1898ff'); g.fillStyle=gr; g.fillRect(0,0,w,h);
    g.fillStyle='rgba(255,255,255,0.14)'; g.beginPath(); g.ellipse(w*.62,h*.62,w*.34,h*.22,-.35,0,Math.PI*2); g.fill();
    g.fillStyle='rgba(255,255,255,0.9)'; g.beginPath(); g.ellipse(w*.62,h*.6,w*.2,h*.07,-.18,0,Math.PI*2); g.fill(); });
  /* shoe box: lid seam, worn edges, end label */
  var shoeboxTex=ctex(128,64,function(g,w,h){ g.fillStyle='#f2f2f2'; g.fillRect(0,0,w,h);
    g.fillStyle='rgba(255,255,255,0.6)'; g.fillRect(0,0,w,h*.32);
    g.fillStyle='rgba(0,0,0,0.28)'; g.fillRect(0,h*.32,w,2);
    g.fillStyle='rgba(0,0,0,0.14)'; g.fillRect(0,0,w,2); g.fillRect(0,h-3,w,3); g.fillRect(0,0,2,h); g.fillRect(w-2,0,2,h);
    g.fillStyle='rgba(255,255,255,0.85)'; g.fillRect(w*.62,h*.5,w*.26,h*.3); g.fillStyle='rgba(0,0,0,0.5)'; for(var b=0;b<9;b++) g.fillRect(w*.64+b*3,h*.56,(b%3)?1:2,h*.16); });
  /* corrugated carton: kraft fibre, center tape, shipping label with barcode, crushed edges */
  var cartonTex=ctex(256,256,function(g,w,h){ g.fillStyle='#c39a68'; g.fillRect(0,0,w,h);
    var id=g.getImageData(0,0,w,h), d=id.data; for(var i=0;i<d.length;i+=4){ var n=(sr()-.5)*12; d[i]+=n; d[i+1]+=n*.9; d[i+2]+=n*.7; } g.putImageData(id,0,0);
    g.fillStyle='rgba(220,190,140,0.55)'; g.fillRect(w*.44,0,w*.12,h); g.fillStyle='rgba(255,255,255,0.18)'; g.fillRect(w*.45,0,w*.02,h);
    g.fillStyle='#f4f2ec'; g.fillRect(w*.62,h*.6,w*.3,h*.28); g.fillStyle='#222';
    for(var b=0;b<16;b++) g.fillRect(w*.64+b*4.2,h*.72,(b%4)?1.5:3,h*.12);
    g.fillRect(w*.64,h*.63,w*.18,3); g.fillRect(w*.64,h*.67,w*.12,2);
    g.strokeStyle='rgba(90,62,30,0.45)'; g.lineWidth=4; g.strokeRect(2,2,w-4,h-4); });
  /* painted concrete block for back-of-house walls */
  var cmuTex=ctex(256,128,function(g,w,h){ g.fillStyle='#e2e3e6'; g.fillRect(0,0,w,h);
    var id=g.getImageData(0,0,w,h), d=id.data; for(var i=0;i<d.length;i+=4){ var n=(sr()-.5)*10; d[i]+=n; d[i+1]+=n; d[i+2]+=n; } g.putImageData(id,0,0);
    g.fillStyle='rgba(120,122,128,0.45)'; g.fillRect(0,0,w,2); g.fillRect(0,h/2,w,2); g.fillRect(0,0,2,h/2); g.fillRect(w/2,0,2,h/2); g.fillRect(w/4,h/2,2,h/2); g.fillRect(w*.75,h/2,2,h/2); });
  /* soft pool of light on the floor under each fixture */
  var poolTex=ctex(128,128,function(g,w,h){ var gr=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(.45,'rgba(255,255,255,.45)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(0,0,w,h); });
  /* radio field falloff: strong at the antenna, gone at the edge of read range */
  var falloffTex=ctex(4,128,function(g,w,h){ var gr=g.createLinearGradient(0,0,0,h); gr.addColorStop(0,'#fff'); gr.addColorStop(.55,'#555'); gr.addColorStop(1,'#000'); g.fillStyle=gr; g.fillRect(0,0,w,h); });
  falloffTex.colorSpace=THREE.NoColorSpace;
  function pool(x,z,w,d,col,o){ var m=new THREE.MeshBasicMaterial({map:poolTex,color:col||0xffffff,transparent:true,opacity:o||.12,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
    var p=new THREE.Mesh(new THREE.PlaneGeometry(w,d),m); p.rotation.x=-Math.PI/2; p.position.set(x,.013,z); p.renderOrder=1; scene.add(p); return p; }
  /* Levata asset plate, the way an integrator labels the hardware it installs */
  var levPlateTex=ctex(256,72,function(g,w,h){ var gr=g.createLinearGradient(0,0,w,0); gr.addColorStop(0,'#784dff'); gr.addColorStop(1,'#1f69ff'); g.fillStyle=gr; g.fillRect(0,0,w,h);
    g.fillStyle='#ffffff'; g.font='800 38px Inter, Arial, sans-serif'; g.textBaseline='middle'; g.textAlign='center'; g.fillText('levata',w/2,h/2-6);
    g.font='600 13px Inter, Arial, sans-serif'; g.fillStyle='rgba(255,255,255,.85)'; g.fillText('RFID DEPLOYMENT',w/2,h-12); });
  var levPlateMat=new THREE.MeshBasicMaterial({map:levPlateTex});
  function ao(w,d,x,z,o){ var m=new THREE.MeshBasicMaterial({map:aoTex,transparent:true,opacity:o||.6,depthWrite:false});
    var p=new THREE.Mesh(new THREE.PlaneGeometry(w,d),m); p.rotation.x=-Math.PI/2; p.position.set(x,.011,z); p.renderOrder=1; scene.add(p); return p; }
  function tape(x0,z0,x1,z1){ var dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz);
    var m=new THREE.Mesh(new THREE.PlaneGeometry(L,.07), new THREE.MeshStandardMaterial({map:reTex(tapeTex,L/.45,1),roughness:.6}));
    m.rotation.x=-Math.PI/2; m.rotation.z=Math.atan2(-dz,dx); m.position.set((x0+x1)/2,.007,(z0+z1)/2); m.receiveShadow=true; scene.add(m); }

  /* ---------- materials ---------- */
  var M={
    base:std('#0a0b3a',.55,.1), wall:std('#ececef',.92), wallSales:std('#e3dacd',.9),
    steel:std('#6e757f',.42,.6), steelDark:std('#454a54',.5,.5), deck:std('#848a94',.48,.5),
    door:std('#6c7178',.55,.35), wood:std('#a87c50',.85), kraft:new THREE.MeshStandardMaterial({map:cartonTex,roughness:.9,name:'kraft'}),
    white:std('#f2f2f4',.55), black:std('#1d1f25',.6), counter:std('#262a34',.5,.1), top:std('#e8e5df',.3),
    yellow:std('#e3b52a',.5), red:std('#c4271f',.45), chrome:std('#c9ced6',.2,.9), glass:std('#a9bccb',.08,.6),
    shelfW:std('#f4f3f0',.5), oak:std('#c9a57a',.55), uph:std('#3a3f4b',.92), pot:std('#2a2c33',.6), leaf:std('#3f6c48',.85),
    readerW:std('#eef0f3',.4,.1)
  };

  /* ---------- diorama base, floors ---------- */
  var slab=add(bx(42.8,1.0,16.8),M.base,-1,-.5,0); slab.castShadow=false;
  var rim=new THREE.LineSegments(new THREE.EdgesGeometry(bx(42.8,1.0,16.8)), new THREE.LineBasicMaterial({color:C('#4b52c8'),transparent:true,opacity:.55}));
  rim.position.set(-1,-.5,0); scene.add(rim);
  var fConc=new THREE.Mesh(new THREE.PlaneGeometry(19,16), new THREE.MeshStandardMaterial({map:concreteTex,roughness:.5}));
  fConc.name='floor:concrete'; fConc.rotation.x=-Math.PI/2; fConc.position.set(-12.5,.003,0); fConc.receiveShadow=true; scene.add(fConc);
  var fWood=new THREE.Mesh(new THREE.PlaneGeometry(23,16), new THREE.MeshStandardMaterial({map:woodTex,roughness:.55})); fWood.name='floor:wood';
  fWood.rotation.x=-Math.PI/2; fWood.position.set(8.5,.003,0); fWood.receiveShadow=true; scene.add(fWood);

  /* ---------- walls and architecture ---------- */
  var capM=std('#20234a',.7);
  [[19.05,.24,-12.5,4.0,-8.1],[23.05,.24,8.5,4.0,-8.1]].forEach(function(c){ add(bx(c[0],.06,c[1]),capM,c[2],c[3]+.03,c[4],null,true); });
  [[.24,5.8,-22.1,4.0,-5.1],[.24,5.8,-22.1,4.0,5.1],[.24,4.4,-22.1,4.0,0]].forEach(function(c){ add(bx(c[0],.06,c[1]),capM,c[2],c[3]+.03,c[4],null,true); });
  [[.22,10.6,-3,2.6,-2.7],[.22,3.2,-3,2.6,6.4]].forEach(function(c){ add(bx(c[0],.06,c[1]),capM,c[2],c[3]+.03,c[4],null,true); });
  /* baseboards */
  var baseM=std('#9a9da6',.6);
  add(bx(19,.12,.04),baseM,-12.5,.06,-7.99,null,true); add(bx(23,.12,.04),std('#7a6b5a',.6),8.5,.06,-7.99,null,true);
  add(bx(19,4,.2),new THREE.MeshStandardMaterial({map:reTex(cmuTex,19/.8,4/.4),roughness:.9}),-12.5,2,-8.1);
  add(bx(23,4,.2),M.wallSales,8.5,2,-8.1);
  var cmuSide=new THREE.MeshStandardMaterial({map:reTex(cmuTex,5.8/.8,4/.4),roughness:.9});
  add(bx(.2,4,5.8),cmuSide,-22.1,2,-5.1); add(bx(.2,4,5.8),cmuSide,-22.1,2,5.1); add(bx(.2,.85,4.4),M.wall,-22.1,3.575,0);
  add(bx(.08,.9,4.4), new THREE.MeshStandardMaterial({map:slatTex,roughness:.55,metalness:.3}), -22.0,2.7,0);
  add(bx(.25,.35,.28),M.black,-21.9,.4,-2.4); add(bx(.25,.35,.28),M.black,-21.9,.4,2.4);
  add(bx(.18,2.6,10.6),M.wall,-3,1.3,-2.7); add(bx(.18,2.6,3.2),M.wall,-3,1.3,6.4);
  (function(){ var g1=new THREE.Group(); g1.position.set(-3,0,2.6); g1.rotation.y=.75; scene.add(g1); add(bx(.05,2.1,1.05),M.door,0,1.05,.525,g1);
    var g2=new THREE.Group(); g2.position.set(-3,0,4.8); g2.rotation.y=-.75; scene.add(g2); add(bx(.05,2.1,1.05),M.door,0,1.05,-.525,g2); })();
  add(bx(1.0,2.15,.06),M.door,-9.7,1.075,-7.97);
  add(bx(.24,.5,.02),M.glass,-9.7,1.55,-7.93,null,true);
  var ex=new THREE.Mesh(new THREE.PlaneGeometry(.46,.17), new THREE.MeshBasicMaterial({map:exitTex,toneMapped:false})); ex.position.set(-9.7,2.45,-7.99); scene.add(ex);
  add(new THREE.CylinderGeometry(.09,.09,.46,14),M.red,-8.6,1.2,-7.88).name='prop:extinguisher';
  var duct=add(new THREE.CylinderGeometry(.18,.18,19,18),std('#c3c7cc',.32,.75),-12.5,3.65,-7.55); duct.rotation.z=Math.PI/2;
  var pipe=add(new THREE.CylinderGeometry(.05,.05,19,10),M.steel,-12.5,3.25,-7.75); pipe.rotation.z=Math.PI/2;
  var lampMat=new THREE.MeshStandardMaterial({color:0xffffff, emissive:C('#f3f6ff'), emissiveIntensity:1.8});
  var fixM=std('#c9ccd2',.35,.6);
  [-10.8,-7.2,-3.95,-18.6].forEach(function(x){ [-3,0.2,3.4].forEach(function(z){
    add(bx(.34,.07,1.34),fixM,x,3.45,z,null,true); add(bx(.28,.012,1.26),lampMat,x,3.41,z,null,true);
    add(bx(.008,.5,.008),M.steel,x,3.73,z-.55,null,true); add(bx(.008,.5,.008),M.steel,x,3.73,z+.55,null,true);
    pool(x,z,3.0,3.8,C('#f4f7ff'),.075); }); });
  var warm=new THREE.MeshStandardMaterial({color:0xffffff, emissive:C('#ffe7c4'), emissiveIntensity:1.6});
  [0.5,4.5,8.5,12].forEach(function(x){ [-3.5,1.5].forEach(function(z){ add(new THREE.CylinderGeometry(.16,.22,.22,16),M.black,x,3.75,z,null,true); add(new THREE.CylinderGeometry(.15,.15,.02,16),warm,x,3.63,z,null,true); add(bx(.01,.6,.01),M.black,x,4.15,z,null,true); pool(x,z,2.6,2.6,C('#ffd9a8'),.07); }); });
  [-7.2,-5.6,-4.0,-2.4,2.8,4.4,6.0,7.2].forEach(function(z){ add(new THREE.CylinderGeometry(.09,.09,.95,14),M.yellow,-15,.475,z); });
  tape(-15.25,-8,-15.25,8);
  tape(-21.8,-2.7,-19.2,-2.7); tape(-21.8,3.5,-19.2,3.5);

  /* ---------- stockroom shelving + shoe boxes (instanced) ---------- */
  var PAL=[['#b8895a',30],['#24262c',20],['#e6e3dc',16],['#8c9097',10],['#3b5a8a',8],['#9b3a32',6],['#4d7d86',4],['#c07a3e',3],['#5f4f8f',2]];
  var PALC=PAL.map(function(p){return [C(p[0]),p[1]];}), PALT=PAL.reduce(function(a,p){return a+p[1];},0);
  function pick(){ var r=sr()*PALT; for(var i=0;i<PALC.length;i++){ r-=PALC[i][1]; if(r<=0) return PALC[i][0]; } return PALC[0][0]; }
  var RUNS=[-12.6,-9.0,-5.4], LEV=[.12,.66,1.2,1.74,2.28];
  var slots=[];
  RUNS.forEach(function(xc,ri){
    [-5.5,-2.75,0,2.75,5.5].forEach(function(z){ [-.39,.39].forEach(function(o){ add(bx(.05,2.32,.05),M.steel,xc+o,1.16,z); }); });
    LEV.forEach(function(y){ add(bx(.82,.03,11.05),M.deck,xc,y,0); });
    ao(1.7,12,xc,0,.55);
    tape(xc+.62,-5.9,xc+.62,5.9); tape(xc-.62,-5.9,xc-.62,5.9);
    for(var li=0;li<4;li++){
      [-1,1].forEach(function(s){
        var z=-5.38, grp=0, col=null, stackMax=3;
        while(z<5.4){
          if(grp<=0){ col=pick(); grp=3+Math.floor(sr()*7); stackMax=sr()<.3?2:3; }
          grp--;
          if(sr()<.05){ z+=.215; continue; }
          var n=stackMax-(sr()<.15?1:0);
          for(var k=0;k<n;k++) slots.push({x:xc+s*.215+(sr()-.5)*.025, y:LEV[li]+.015+.0625+k*.126, z:z, side:s, run:ri, col:col, lbl:true});
          z+=.215;
        }
      });
    }
    var tz=-5.1;
    while(tz<5.2){ if(sr()<.82){ var nn=sr()<.5?2:1; for(var q=0;q<nn;q++) slots.push({x:xc, y:2.295+.16+q*.32, z:tz, side:0, run:ri, col:C(sr()<.85?'#b8895a':'#e6e3dc'), sx:2.1, sy:2.55, sz:2.3, lbl:false}); } tz+=.52; }
  });
  // Reserve a clear section of the middle shelf for the journey item.
  slots=slots.filter(function(b){ return !(b.run===1 && b.y>1.2 && b.y<1.74 && Math.abs(b.z-.8)<.34); });
  var NB=slots.length;
  var boxes=new THREE.InstancedMesh(THREE.RoundedBoxGeometry ? new THREE.RoundedBoxGeometry(.34,.125,.2,2,.012) : bx(.34,.125,.2), new THREE.MeshStandardMaterial({map:shoeboxTex,roughness:.68}), NB);
  boxes.castShadow=true; boxes.receiveShadow=true;
  var dummy=new THREE.Object3D(), boxBase=[], boxPos=new Float32Array(NB*3), boxFlash=new Float32Array(NB), boxActive=[];
  var lblList=[];
  slots.forEach(function(b,i){
    dummy.position.set(b.x,b.y,b.z); dummy.rotation.set(0,0,0); dummy.scale.set(b.sx||1,b.sy||1,b.sz||1); dummy.updateMatrix();
    boxes.setMatrixAt(i,dummy.matrix);
    var c=b.col.clone().multiplyScalar(.88+sr()*.2); boxBase.push(c); boxes.setColorAt(i,c);
    boxPos[i*3]=b.x; boxPos[i*3+1]=b.y; boxPos[i*3+2]=b.z;
    if(b.lbl) lblList.push(b);
  });
  boxes.instanceColor.needsUpdate=true; scene.add(boxes);
  var lbls=new THREE.InstancedMesh(new THREE.PlaneGeometry(.085,.05), std('#f6f6f3',.7), lblList.length);
  lblList.forEach(function(b,i){ dummy.position.set(b.x+b.side*.172,b.y-.012,b.z); dummy.rotation.set(0,b.side>0?Math.PI/2:-Math.PI/2,0); dummy.scale.set(1,1,1); dummy.updateMatrix(); lbls.setMatrixAt(i,dummy.matrix); });
  lbls.receiveShadow=true; scene.add(lbls);
  var coneCand=[]; for(var ci=0;ci<NB;ci++){ if(slots[ci].run===1 && slots[ci].side===1) coneCand.push(ci); }

  /* ---------- carts, pallets ---------- */
  function cart(x,z,ry){ var g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=ry; scene.add(g);
    [[-.45,-.27],[.45,-.27],[-.45,.27],[.45,.27]].forEach(function(p){ add(bx(.03,1.0,.03),M.steelDark,p[0],.55,p[1],g); add(bx(.07,.08,.07),M.black,p[0],.04,p[1],g); });
    add(bx(.95,.03,.58),M.steelDark,0,.3,0,g); add(bx(.95,.03,.58),M.steelDark,0,.9,0,g);
    add(bx(.42,.34,.38),M.kraft,-.2,.49,0,g); add(bx(.36,.26,.32),M.kraft,.24,1.045,.03,g); add(bx(.32,.22,.3),std('#2f62b3',.8),-.18,1.02,-.04,g); }
  cart(-3.9,-6.4,.25); cart(-13.9,6.4,-.2);
  function pallet(parent,x,z){ var g=new THREE.Group(); g.position.set(x,0,z); parent.add(g);
    for(var i=0;i<5;i++) add(bx(1.2,.025,.15),M.wood,0,.137,-.44+i*.22,g);
    [-.5,0,.5].forEach(function(o){ add(bx(.12,.1,1.0),M.wood,o,.07,0,g); }); return g; }
  function stackOn(g,layers,mats){ var list=[];
    for(var L=0;L<layers;L++) for(var a=-1;a<=1;a+=2) for(var b=-1;b<=1;b+=2){
      var m=mats?M.kraft.clone():M.kraft; var c=add(bx(.56,.42,.47),m,a*.29,.36+L*.425,b*.245,g); list.push(c); }
    return list; }
  /* selective pallet racking on the receiving back wall: blue frames, orange beams, wrapped loads */
  (function(){
    var upM=std('#1d4f9c',.45,.55), beamM=std('#e2561d',.45,.45), deckM=std('#8c9199',.5,.6), wrapM=new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.2,roughness:.12,metalness:0,depthWrite:false});
    var loadM=new THREE.MeshStandardMaterial({map:reTex(cartonTex,2,2),roughness:.9,name:'rackLoad'});
    var X0=-19.7, BW=2.2, ZF=-6.85, ZB=-7.85, LV=[1.32,2.55];
    for(var f=0;f<=2;f++){ var x=X0+f*BW;
      [ZF,ZB].forEach(function(z){ add(bx(.08,3.35,.07),upM,x,1.675,z); add(bx(.16,.02,.14),M.steelDark,x,.01,z,null,true); });
      for(var b=0;b<5;b++){ var br=add(bx(.03,.03,1.2),upM,x,.4+b*.62,(ZF+ZB)/2,null,true); br.rotation.x=(b%2?1:-1)*.62; }
      add(bx(.03,.03,1.0),upM,x,.18,(ZF+ZB)/2,null,true); add(bx(.03,.03,1.0),upM,x,3.25,(ZF+ZB)/2,null,true); }
    for(var bay=0;bay<2;bay++){ var cx=X0+BW*(bay+.5);
      LV.forEach(function(y){ add(bx(BW-.08,.11,.05),beamM,cx,y,ZF); add(bx(BW-.08,.11,.05),beamM,cx,y,ZB); add(bx(BW-.1,.02,1.0),deckM,cx,y+.06,(ZF+ZB)/2,null,true); });
      [0,LV[0]+.07,LV[1]+.07].forEach(function(y,li){ [-.55,.55].forEach(function(o,pi){ if(li===2 && bay===1 && pi===1) return;
        var g=new THREE.Group(); g.position.set(cx+o,y,(ZF+ZB)/2); scene.add(g);
        add(bx(1.0,.03,1.15),M.wood,0,.125,0,g); add(bx(1.0,.1,.14),M.wood,0,.06,-.48,g); add(bx(1.0,.1,.14),M.wood,0,.06,.48,g); add(bx(1.0,.1,.14),M.wood,0,.06,0,g);
        var hgt=li===0?1.05:.9; add(bx(.94,hgt,1.08),loadM,0,.14+hgt/2,0,g); var wr=new THREE.Mesh(bx(.97,hgt+.03,1.11),wrapM); wr.position.y=.14+hgt/2; g.add(wr); }); });
    }
    ao(4.9,1.6,X0+BW,(ZF+ZB)/2,.55);
    tape(X0-.1,ZF+.25,X0+2*BW+.1,ZF+.25);
  })();
  /* counterbalance forklift, parked */
  (function(){ var g=new THREE.Group(); g.name='slot:forklift'; g.position.set(-16.85,0,-4.3); g.rotation.y=Math.PI; scene.add(g);
    var body=std('#e3a21a',.42,.25), dark=std('#25272d',.55,.3), tire=std('#121316',.9), fork=std('#3a3d44',.35,.7);
    add(bx(.98,.55,1.45),body,0,.52,-.05,g); add(bx(1.0,.72,.42),dark,0,.64,-.92,g);
    add(bx(.5,.1,.48),dark,0,.85,-.28,g); add(bx(.46,.48,.09),dark,0,1.12,-.5,g);
    [[-.44,.55],[.44,.55],[-.44,-.72],[.44,-.72]].forEach(function(p){ add(bx(.05,1.42,.05),dark,p[0],1.5,p[1],g); });
    add(bx(.96,.04,1.34),dark,0,2.22,-.08,g); for(var s=0;s<5;s++) add(bx(.92,.02,.04),dark,0,2.25,-.6+s*.26,g,true);
    add(bx(.08,2.3,.1),dark,-.3,1.18,.76,g); add(bx(.08,2.3,.1),dark,.3,1.18,.76,g); add(bx(.7,.06,.08),dark,0,2.3,.76,g);
    add(bx(.78,.42,.05),dark,0,.32,.84,g); add(bx(.1,.035,1.1),fork,-.24,.06,1.4,g); add(bx(.1,.035,1.1),fork,.24,.06,1.4,g);
    var sw=add(new THREE.TorusGeometry(.12,.018,6,18),dark,0,1.12,.25,g,true); sw.rotation.x=-1.0;
    [[-.5,.42,.25],[.5,.42,.25],[-.5,-.74,.21],[.5,-.74,.21]].forEach(function(p){ var w=add(new THREE.CylinderGeometry(p[2],p[2],.2,18),tire,p[0],p[2],p[1],g); w.rotation.z=Math.PI/2; });
    add(new THREE.CylinderGeometry(.045,.05,.08,12),new THREE.MeshStandardMaterial({color:C('#3a1c00'),emissive:C('#ff8a1f'),emissiveIntensity:1.2}),0,2.28,-.62,g,true);
    ao(1.7,2.8,-16.85,-4.3,.55); })();
  /* tag encoding bench with a desktop RFID printer */
  var ENC=new V3(-17.7,0,6.85);
  (function(){ var g=new THREE.Group(); g.name='slot:encoding-bench'; g.position.copy(ENC); scene.add(g);
    add(bx(1.7,.05,.72),std('#8a6a48',.6),0,.9,0,g); [[-.8,-.32],[.8,-.32],[-.8,.32],[.8,.32]].forEach(function(p){ add(bx(.05,.88,.05),M.steelDark,p[0],.44,p[1],g); });
    add(bx(1.6,.03,.62),M.steelDark,0,.25,0,g);
    var pr=std('#2b2d33',.45,.2); add(bx(.26,.22,.3),pr,-.35,1.035,0,g); var pp=new THREE.Mesh(new THREE.PlaneGeometry(.14,.04),levPlateMat); pp.position.set(-.35,1.1,.151); g.add(pp); add(bx(.2,.012,.08),std('#f4f2ec',.7),-.35,.94,.19,g);
    add(bx(.02,.07,.1),new THREE.MeshStandardMaterial({color:C('#0b1030'),emissive:C('#1f69ff'),emissiveIntensity:.8}),-.21,1.08,.06,g,true);
    add(new THREE.CylinderGeometry(.07,.07,.1,16),std('#f4f2ec',.7),.05,.975,-.15,g);
    add(bx(.42,.3,.32),M.kraft,.45,1.075,0,g); add(bx(.36,.24,.28),M.kraft,.47,1.345,.01,g);
    ao(2.2,1.2,ENC.x,ENC.z,.45); })();
  /* dock leveler plate at the door */
  (function(){ var pl=add(bx(1.3,.03,2.1),std('#7f858d',.38,.75),-21.35,.016,0,null,true); pl.receiveShadow=true;
    tape(-22,1.12,-20.7,1.12); tape(-22,-1.12,-20.7,-1.12); })();
  [[-19.6,-5.7,3],[-18.2,-5.9,2],[-20.6,6.1,2]].forEach(function(p){ var g=pallet(scene,p[0],p[1]); stackOn(g,p[2],false);
    var wrap=new THREE.Mesh(bx(1.22,p[2]*.425+.03,1.02), new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.16,roughness:.15,depthWrite:false}));
    wrap.position.set(0,.15+p[2]*.2125,0); g.add(wrap); ao(1.6,1.4,p[0],p[1],.5); });

  /* ---------- sales floor ---------- */
  for(var sx=-2.6; sx<=12.6; sx+=1.27) add(bx(.04,2.7,.03),M.steelDark,sx,1.55,-7.98);
  var SHELFY=[.55,.95,1.35,1.75,2.15];
  SHELFY.forEach(function(y){ add(bx(15.2,.025,.3),M.shelfW,5,y,-7.85); });
  var lb=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.5), new THREE.MeshBasicMaterial({map:lightboxTex,toneMapped:false})); lb.name='sign:lightbox';
  lb.rotation.y=Math.PI/2; lb.position.set(-2.88,1.45,-4.6); scene.add(lb);
  add(bx(.03,1.6,2.7),M.black,-2.9,1.45,-4.6,null,true);
  var shoeSlots=[];
  var SPAL=[['#f2f2f2',4],['#1b1c21',4],['#c2382e',2],['#2f62b3',2],['#8a9b6e',1],['#d9a441',1],['#7d4fd6',1],['#9aa3ad',2],['#e98b3a',1]];
  var SPC=SPAL.map(function(p){return [C(p[0]),p[1]];}), SPT=SPAL.reduce(function(a,p){return a+p[1];},0);
  function spick(){ var r=sr()*SPT; for(var i=0;i<SPC.length;i++){ r-=SPC[i][1]; if(r<=0) return SPC[i][0]; } return SPC[0][0]; }
  SHELFY.forEach(function(y){ for(var x=-2.25;x<12.4;x+=.47){ if(sr()<.06) continue; shoeSlots.push({x:x+(sr()-.5)*.05,y:y+.0125,z:-7.82,ry:(sr()-.5)*.25,col:spick()}); } });
  function table(x,z){ add(rbx(1.95,.05,.95,.02),M.oak,x,.74,z); add(rbx(1.7,.7,.75,.03),M.white,x,.355,z); ao(2.4,1.4,x,z,.45);
    for(var i=0;i<3;i++) for(var j=0;j<2;j++) { if(x===2.2 && i===1) continue; shoeSlots.push({x:x-.6+i*.6,y:.765,z:z-.22+j*.44,ry:(sr()-.5)*.9,col:spick()}); } }
  table(2.2,-2.2); table(7.4,-2.2);
  add(bx(2.6,.26,1.2),M.white,5.0,.13,5.6); ao(3,1.6,5.0,5.6,.4);
  for(var pi=0;pi<4;pi++) shoeSlots.push({x:4.1+pi*.6,y:.26,z:5.6,ry:(sr()-.5)*.6,col:spick()});
  function bench(x,z){ add(rbx(1.7,.14,.52,.05),M.uph,x,.42,z); add(bx(1.6,.32,.06),M.black,x,.18,z-.2); add(bx(1.6,.32,.06),M.black,x,.18,z+.2); ao(2,1,x,z,.4); }
  bench(2.2,2.3); bench(7.4,2.3);
  /* ---------- apparel: wall bays, floor racks, folded stacks, mannequin plinths ---------- */
  (function(){
    var GC=['#1d2026','#2f3542','#e9e6df','#8a8f98','#3b5a8a','#6d7f5e','#9b3a32','#c9b48f','#4d6b7a','#a3876a','#5b4e7a','#d8d2c6'].map(function(h){return C(h);});
    var gList=[], fList=[];
    function garment(x,y,z,ry,len){ gList.push({x:x,y:y,z:z,ry:ry,h:len||.72,c:GC[(Math.random()*GC.length)|0]}); }
    function stack(x,y,z,n,ry){ var c=GC[(Math.random()*GC.length)|0]; for(var i=0;i<n;i++) fList.push({x:x,y:y+.022+i*.042,z:z,ry:ry||0,c:c}); }
    var barM=std('#b9bdc4',.25,.85);
    /* back wall bay by checkout: double-hang bars, folded shelf above */
    [[1.78,.68],[1.0,.6]].forEach(function(row){ add(new THREE.CylinderGeometry(.012,.012,6.3,8),barM,16.45,row[0],-7.72,null,true).rotation.z=Math.PI/2;
      for(var gx=13.4;gx<19.5;gx+=.075) garment(gx+(Math.random()-.5)*.02,row[0]-.03-row[1]/2,-7.66,(Math.random()-.5)*.08,row[1]); });
    for(var bx2=13.3;bx2<=19.6;bx2+=2.1) add(bx(.03,2.6,.05),M.steelDark,bx2,1.3,-7.96,null,true);
    add(bx(6.4,.025,.34),M.shelfW,16.45,2.32,-7.82,null,true);
    for(var sx2=13.5;sx2<19.4;sx2+=.42) stack(sx2,2.33,-7.82,3+((Math.random()*3)|0));
    /* left wall: folded apparel shelving and a side-hung bar */
    for(var sy=.45;sy<=2.1;sy+=.55){ add(bx(.32,.025,1.6),M.shelfW,-2.75,sy,-7.0,null,true); for(var sz=-7.6;sz<=-6.4;sz+=.4) stack(-2.75,sy+.012,sz,2+((Math.random()*3)|0),Math.PI/2); }
    add(bx(.03,2.2,.03),M.steelDark,-2.85,1.1,-7.82,null,true); add(bx(.03,2.2,.03),M.steelDark,-2.85,1.1,-6.18,null,true);
    add(new THREE.CylinderGeometry(.012,.012,4.2,8),barM,-2.62,1.62,0,null,true).rotation.x=Math.PI/2;
    for(var lz=-1.95;lz<2.0;lz+=.075) garment(-2.62,1.24,lz+(Math.random()-.5)*.02,Math.PI/2+(Math.random()-.5)*.08,.7);
    /* rolling rack and round rack on the floor */
    (function(cx,cz){ [-.75,.75].forEach(function(o){ add(new THREE.CylinderGeometry(.015,.015,1.6,8),barM,cx+o,.8,cz,null,true); add(bx(.05,.04,.5),barM,cx+o,.04,cz,null,true); });
      add(new THREE.CylinderGeometry(.013,.013,1.5,8),barM,cx,1.58,cz,null,true).rotation.z=Math.PI/2;
      for(var rx=cx-.68;rx<cx+.7;rx+=.07) garment(rx,1.18,cz,(Math.random()-.5)*.1,.74); ao(1.9,.9,cx,cz,.35); })(11.0,-3.6);
    (function(cx,cz){ add(new THREE.CylinderGeometry(.02,.02,1.35,8),barM,cx,.68,cz,null,true); add(new THREE.CylinderGeometry(.28,.3,.03,20),barM,cx,.015,cz,null,true);
      var ring=add(new THREE.TorusGeometry(.55,.012,6,40),barM,cx,1.32,cz,null,true); ring.rotation.x=Math.PI/2;
      for(var a=0;a<Math.PI*2;a+=Math.PI*2/26) garment(cx+Math.cos(a)*.55,.95,cz+Math.sin(a)*.55,Math.PI/2-a,.7); ao(1.6,1.6,cx,cz,.35); })(11.2,3.4);
    /* mannequin plinths (the dressed mannequins are added with the characters) */
    [[0.3,5.7],[9.9,5.7],[13.9,-6.6]].forEach(function(p){ add(new THREE.CylinderGeometry(.34,.36,.12,32),M.white,p[0],.06,p[1]); ao(.9,.9,p[0],p[1],.35); });
    /* bench scene: open shoe box at the shopper's feet */
    add(bx(.34,.11,.2),std('#e6e3dc',.75),2.75,.055,2.95,null,true); add(bx(.36,.02,.22),std('#e6e3dc',.75),2.95,.012,3.15,null,true);
    var gGeo=THREE.RoundedBoxGeometry? new THREE.RoundedBoxGeometry(1,1,1,2,.08) : bx(1,1,1);
    var gm=new THREE.InstancedMesh(gGeo,std('#ffffff',.92),gList.length); var dm=new THREE.Object3D();
    gList.forEach(function(g,i){ dm.position.set(g.x,g.y,g.z); dm.rotation.set(0,g.ry,0); dm.scale.set(.035,g.h,.46); dm.updateMatrix(); gm.setMatrixAt(i,dm.matrix); gm.setColorAt(i,g.c); });
    gm.castShadow=true; gm.receiveShadow=true; scene.add(gm);
    var fGeo=THREE.RoundedBoxGeometry? new THREE.RoundedBoxGeometry(.3,.04,.25,2,.012) : bx(.3,.04,.25);
    var fm=new THREE.InstancedMesh(fGeo,std('#ffffff',.9),fList.length);
    fList.forEach(function(f,i){ dm.position.set(f.x,f.y,f.z); dm.rotation.set(0,f.ry,0); dm.scale.set(1,1,1); dm.updateMatrix(); fm.setMatrixAt(i,dm.matrix); fm.setColorAt(i,f.c.clone().multiplyScalar(.9+Math.random()*.15)); });
    fm.castShadow=true; fm.receiveShadow=true; scene.add(fm);
  })();
  function plant(x,z){ var pg=new THREE.Group(); pg.name='prop:plant'; pg.position.set(x,0,z); scene.add(pg); var sx=x, sz=z; x=0; z=0; add(new THREE.CylinderGeometry(.3,.24,.55,18),M.pot,x,.275,z,pg); [[0,.95,0,.38],[.2,.8,.12,.3],[-.18,.82,-.1,.3],[.05,1.18,.02,.26]].forEach(function(p){ add(new THREE.SphereGeometry(p[3],14,10),M.leaf,x+p[0],p[1],z+p[2],pg); }); }
  plant(12.3,6.9); plant(-2.2,7.0);
  var NS=shoeSlots.length;
  var soleGeo=rbx(.3,.032,.106,.014); soleGeo.translate(0,.016,0);
  var upGeo=(function(){ var s=new THREE.Shape();
    s.moveTo(-.142,0); s.lineTo(.128,0); s.quadraticCurveTo(.152,0,.15,.026); s.quadraticCurveTo(.142,.056,.07,.066);
    s.lineTo(-.01,.088); s.lineTo(-.085,.104); s.quadraticCurveTo(-.148,.112,-.146,.055); s.lineTo(-.142,0);
    var gg=new THREE.ExtrudeGeometry(s,{depth:.07,bevelEnabled:true,bevelThickness:.012,bevelSize:.009,bevelSegments:2,curveSegments:6});
    gg.translate(0,.03,-.035); return gg; })();
  var soles=new THREE.InstancedMesh(soleGeo,std('#f3f3f1',.6),NS), uppers=new THREE.InstancedMesh(upGeo,new THREE.MeshStandardMaterial({roughness:.65}),NS);
  soles.castShadow=uppers.castShadow=true; soles.receiveShadow=uppers.receiveShadow=true;
  var shoeBase=[], shoePos=new Float32Array(NS*3), shoeFlash=new Float32Array(NS), shoeActive=[];
  shoeSlots.forEach(function(s,i){ dummy.position.set(s.x,s.y,s.z); dummy.rotation.set(0,s.ry,0); dummy.scale.set(1,1,1); dummy.updateMatrix();
    soles.setMatrixAt(i,dummy.matrix); uppers.setMatrixAt(i,dummy.matrix); shoeBase.push(s.col.clone()); uppers.setColorAt(i,s.col);
    shoePos[i*3]=s.x; shoePos[i*3+1]=s.y+.06; shoePos[i*3+2]=s.z; });
  uppers.instanceColor.needsUpdate=true; scene.add(soles); scene.add(uppers);
  var wallCand=[]; for(var wi=0;wi<NS;wi++){ if(shoeSlots[wi].z<-7.5) wallCand.push(wi); }

  /* ---------- checkout ---------- */
  add(rbx(1.0,1.0,3.3,.03),M.counter,16.2,.5,1.0); add(rbx(1.12,.05,3.42,.02),M.top,16.2,1.025,1.0); ao(1.8,4,16.2,1.0,.5);
  var screenMat=new THREE.MeshStandardMaterial({color:C('#0b1030'),emissive:C('#1f69ff'),emissiveIntensity:.55,roughness:.3});
  var posTex=ctex(512,320,function(g2,w,h){ g2.fillStyle='#eef1f6'; g2.fillRect(0,0,w,h);
      g2.fillStyle='#1b2340'; g2.fillRect(0,0,w,40); g2.fillStyle='#ffffff'; g2.font='700 20px Inter, Arial, sans-serif'; g2.textBaseline='middle'; g2.fillText('POS  |  Register 1',16,21);
      g2.fillStyle='#53d769'; g2.font='700 16px Inter, Arial, sans-serif'; g2.textAlign='right'; g2.fillText('EPC \u2713 RFID',w-14,21); g2.textAlign='left';
      var items=[['Runner 2 Low, 10.5','$129.00'],['Trail Mid GTX, 9','$159.00'],['Crew sock 3-pack','$18.00'],['Insole, Comfort','$24.00']];
      items.forEach(function(it,i){ var y=66+i*40; g2.fillStyle=i%2?'#ffffff':'#f7f9fc'; g2.fillRect(12,y-16,300,34); g2.fillStyle='#1b2340'; g2.font='600 16px Inter, Arial, sans-serif'; g2.fillText(it[0],22,y); g2.textAlign='right'; g2.fillText(it[1],302,y); g2.textAlign='left'; });
      g2.fillStyle='#ffffff'; g2.fillRect(324,52,176,160); g2.fillStyle='#5a6378'; g2.font='600 15px Inter, Arial, sans-serif'; g2.fillText('Subtotal',338,76); g2.fillText('Tax',338,104);
      g2.fillStyle='#1b2340'; g2.font='800 30px Inter, Arial, sans-serif'; g2.fillText('$355.94',338,172); g2.font='600 13px Inter, Arial, sans-serif'; g2.fillStyle='#5a6378'; g2.fillText('TOTAL',338,140);
      g2.fillStyle='#1f69ff'; g2.fillRect(324,226,176,70); g2.fillStyle='#ffffff'; g2.font='800 24px Inter, Arial, sans-serif'; g2.fillText('PAY',388,262);
      g2.fillStyle='#d8dde8'; g2.fillRect(12,226,300,70); g2.fillStyle='#5a6378'; g2.font='600 14px Inter, Arial, sans-serif'; g2.fillText('Scan or tap item  |  RFID by Levata',24,262); });
  var posScreenMat=new THREE.MeshBasicMaterial({map:posTex,toneMapped:false});
  var padTex=ctex(128,96,function(g2,w,h){ g2.fillStyle='#0b1030'; g2.fillRect(0,0,w,h); g2.fillStyle='#ffffff'; g2.font='800 22px Inter, Arial, sans-serif'; g2.textAlign='center'; g2.textBaseline='middle'; g2.fillText('$355.94',w/2,36); g2.fillStyle='#53d769'; g2.font='700 14px Inter, Arial, sans-serif'; g2.fillText('Tap to pay',w/2,68); });
  var padScreenMat=new THREE.MeshBasicMaterial({map:padTex,toneMapped:false});
  [0.62,2.2].forEach(function(z,ri){
    add(rbx(.22,.018,.2,.008),M.black,16.5,1.059,z); add(rbx(.03,.16,.03,.01),M.black,16.5,1.15,z);
    var mon=new THREE.Group(); mon.position.set(16.5,1.33,z); mon.rotation.z=.18; scene.add(mon);
    add(rbx(.036,.27,.4,.012),M.black,0,0,0,mon); add(rbx(.02,.02,.08,.006),M.black,-.03,-.1,0,mon,true);
    var scr=new THREE.Mesh(new THREE.PlaneGeometry(.37,.235),posScreenMat); scr.rotation.y=Math.PI/2; scr.position.x=.0185; mon.add(scr);
    add(rbx(.15,.02,.42,.006),M.black,16.64,1.062,z+.02,null,true); var keyTop=new THREE.Mesh(new THREE.PlaneGeometry(.13,.39),new THREE.MeshStandardMaterial({color:C('#2b2e36'),roughness:.6})); keyTop.rotation.x=-Math.PI/2; keyTop.position.set(16.64,1.0725,z+.02); scene.add(keyTop);
    var pad=new THREE.Group(); pad.position.set(15.86,1.07,z+(ri===0?.86:.4)); pad.rotation.z=-.5; scene.add(pad);
    add(rbx(.03,.17,.09,.01),M.black,0,.06,0,pad); var ps=new THREE.Mesh(new THREE.PlaneGeometry(.075,.065),padScreenMat); ps.rotation.y=-Math.PI/2; ps.position.set(-.016,.09,0); pad.add(ps);
    add(rbx(.12,.012,.12,.004),M.black,0,-.02,0,pad,true); });
  /* barcode scanner in its stand, cashier side */
  (function(){ var sg=new THREE.Group(); sg.position.set(16.58,1.06,1.55); scene.add(sg);
    add(rbx(.09,.03,.09,.01),M.black,0,.015,0,sg,true); var gh=add(rbx(.05,.12,.04,.015),M.black,0,.09,0,sg,true); gh.rotation.z=.25;
    add(rbx(.07,.05,.06,.018),std('#2b2e36',.4),.02,.16,0,sg,true); })();
  /* the items being bought: folded shirts and a shoe box on the counter */
  var itemGrp=new THREE.Group(); itemGrp.name='checkout-item'; itemGrp.position.set(16.08,1.05,1.12); scene.add(itemGrp);
  [['#2f62b3',0],['#e6e3dc',.045],['#9b3a32',.09]].forEach(function(f){ add(rbx(.3,.04,.24,.012),std(f[0],.85),0,.02+f[1],0,itemGrp,true); });
  add(bx(.3,.11,.19),std('#24262c',.7),.02,.055,-.36,itemGrp,true);
  add(bx(.6,.9,2.4),M.counter,18.7,.45,1.0); add(bx(.66,.04,2.5),M.top,18.7,.92,1.0);
  [[18.6,1.1,.3,'#c2382e'],[18.75,1.08,1.0,'#e6e3dc'],[18.6,1.12,1.7,'#24262c']].forEach(function(b){ add(bx(.4,.32,.18),std(b[3],.8),b[0],b[1],b[2]); });
  var mat=new THREE.Mesh(new THREE.PlaneGeometry(2.4,3.8), std('#2a2d35',.95)); mat.rotation.x=-Math.PI/2; mat.position.set(15.0,.008,1.0); mat.receiveShadow=true; scene.add(mat);
  [3.0,4.3,5.6].forEach(function(z,i){ add(new THREE.CylinderGeometry(.04,.06,1.0,12),M.chrome,14.3,.5,z); add(new THREE.CylinderGeometry(.14,.14,.03,16),M.chrome,14.3,.015,z);
    if(i<2) add(bx(.02,.05,1.26),std('#1f69ff',.6),14.3,.88,z+.65); });

  /* ---------- people ---------- */
  function person(o){
    var g=new THREE.Group(), body=new THREE.Group(); g.add(body);
    var shirt=std(o.shirt,.85), pants=std(o.pants||'#17181d',.8), skin=std(o.skin,.6), hair=std(o.hair||'#1b1512',.9), shoe=std('#141418',.6);
    var legs=[], arms=[];
    [.095,-.095].forEach(function(x){ var lg=new THREE.Group(); lg.position.set(x,.88,0); body.add(lg);
      add(new THREE.CylinderGeometry(.078,.062,.82,12),pants,0,-.41,0,lg);
      var sh=add(new THREE.SphereGeometry(.075,12,8),shoe,0,-.83,.05,lg); sh.scale.set(.85,.5,1.7); legs.push(lg); });
    var hip=add(new THREE.CylinderGeometry(.175,.16,.22,16),pants,0,.93,0,body); hip.scale.z=.68;
    var tor=add(new THREE.CylinderGeometry(.2,.168,.52,18),shirt,0,1.2,0,body); tor.scale.z=.62;
    var shd=add(new THREE.SphereGeometry(.2,18,10),shirt,0,1.44,0,body); shd.scale.set(1.08,.42,.64);
    add(new THREE.CylinderGeometry(.045,.05,.1,10),skin,0,1.55,0,body);
    var head=add(new THREE.SphereGeometry(.108,20,16),skin,0,1.67,.005,body); head.scale.set(.92,1.1,1);
    var hr=add(new THREE.SphereGeometry(.114,20,10,0,Math.PI*2,0,Math.PI*.55),hair,0,1.69,-.01,body); hr.scale.set(.94,1.08,1.02);
    if(o.vest){ var vs=add(new THREE.CylinderGeometry(.212,.182,.46,18),std('#d4e348',.6),0,1.21,0,body); vs.scale.z=.66;
      var st=add(new THREE.CylinderGeometry(.215,.2,.04,18),std('#d9dde2',.25,.6),0,1.1,0,body); st.scale.z=.67; }
    if(o.lanyard){ add(bx(.02,.28,.008),std('#1f69ff',.6),0,1.34,.122,body); add(bx(.07,.095,.008),M.white,0,1.17,.118,body); }
    [.255,-.255].forEach(function(x){ var ag=new THREE.Group(); ag.position.set(x,1.43,0); body.add(ag);
      add(new THREE.CylinderGeometry(.06,.052,.3,10),shirt,0,-.14,0,ag); add(new THREE.CylinderGeometry(.045,.038,.3,10),skin,0,-.43,0,ag); add(new THREE.SphereGeometry(.045,10,8),skin,0,-.6,0,ag,true);
      var hand=new THREE.Object3D(); hand.position.set(0,-.62,0); ag.add(hand); arms.push({g:ag,hand:hand}); });
    var cs=new THREE.Mesh(new THREE.PlaneGeometry(.75,.6), new THREE.MeshBasicMaterial({map:aoTex,transparent:true,opacity:.5,depthWrite:false}));
    cs.rotation.x=-Math.PI/2; cs.position.y=.014; cs.renderOrder=1; g.add(cs);
    scene.add(g);
    var P={g:g, body:body, legs:legs, armR:arms[1], armL:arms[0], head:head, ph:Math.random()*6}; g.userData.person=P; if(o.id) g.name='person:'+o.id; return P;
  }
  function animWalk(p,dt,speed,amp){ p.ph+=dt*speed; var s=Math.sin(p.ph)*amp; p.legs[0].rotation.x=s; p.legs[1].rotation.x=-s; p.body.position.y=Math.abs(Math.sin(p.ph))*.025*(amp>0?1:0); }
  function face(p,dx,dz){ p.g.rotation.y=Math.atan2(dx,dz); }

  /* TC22R-style integrated handheld: pistol grip, body along the arm, RFID head at the front, phone on top */
  var devBlack=std('#16171b',.45,.15), devHead=std('#24262c',.4,.2);
  var devScreen=new THREE.MeshStandardMaterial({color:C('#0b1030'),emissive:C('#1f69ff'),emissiveIntensity:.75,roughness:.2});
  /* TC22R-style integrated RFID handheld, modeled with rounded forms: phone on a sled, angled pistol grip,
     rounded RFID antenna head. Local -y points where the reader is aimed. */
  function rbx(w,h,d,r){ return THREE.RoundedBoxGeometry ? new THREE.RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2-.001,h/2-.001,d/2-.001)) : bx(w,h,d); }
  var devGrey=std('#3a3d45',.3,.4), devLed=new THREE.MeshStandardMaterial({color:C('#0b1a0b'),emissive:C('#53d769'),emissiveIntensity:1.2});
  function handheld(arm){ var dev=new THREE.Group(); dev.name='slot:handheld'; arm.hand.add(dev);
    var grip=add(rbx(.044,.064,.13,.02),devBlack,0,.005,-.03,dev); grip.rotation.x=.28;
    add(rbx(.016,.03,.022,.007),devGrey,0,-.035,.012,dev);
    add(rbx(.078,.22,.062,.022),devBlack,0,-.085,.068,dev);
    add(rbx(.112,.08,.122,.036),devHead,0,-.215,.07,dev);
    add(rbx(.084,.008,.088,.003),devGrey,0,-.257,.07,dev);
    add(rbx(.074,.165,.012,.007),devBlack,0,-.08,.106,dev);
    var scr=new THREE.Mesh(new THREE.PlaneGeometry(.064,.148),devScreen); scr.position.set(0,-.08,.1125); dev.add(scr);
    add(bx(.012,.006,.004),devLed,.026,-.168,.1,dev,true);
    return dev; }
  function coneMesh(arm,len,rad,col){
    var g=new THREE.ConeGeometry(rad,len,32,1,true);
    var m=new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.16,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,toneMapped:false});
    m.alphaMap=falloffTex; m.opacity=.3;
    var c=new THREE.Mesh(g,m); c.position.y=-.62-len/2; arm.g.add(c);
    var g2=new THREE.ConeGeometry(rad*.45,len,24,1,true); var c2=new THREE.Mesh(g2,m.clone()); c2.material.opacity=.2; c2.position.y=-.62-len/2; arm.g.add(c2);
    /* wavefronts: spherical shells that leave the antenna and fade with range */
    var ha=Math.atan(rad/len), shells=[];
    for(var i=0;i<3;i++){ var sm=new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,toneMapped:false});
      var sh=new THREE.Mesh(new THREE.SphereGeometry(1,24,3,0,Math.PI*2,0,ha),sm); sh.rotation.x=Math.PI; sh.position.y=-.62; arm.g.add(sh); shells.push(sh); }
    return {a:c,b:c2,s:shells,len:len,ph:Math.random()}; }
  function waves(cn,dt,on){ cn.ph=(cn.ph+dt*.9)%1; for(var i=0;i<cn.s.length;i++){ var p=(cn.ph+i/cn.s.length)%1, sh=cn.s[i];
    sh.visible=on; if(!on) continue; sh.scale.setScalar(.05+p*cn.len); sh.material.opacity=(1-p)*(1-p)*.42; } }

  var A=person({id:'associate-stock',shirt:'#1f2128',skin:'#b98563',hair:'#1b1512',lanyard:true}); face(A,-1,0);
  var AX=-7.25; A.g.position.set(AX,0,0); handheld(A.armR); var Acone=coneMesh(A.armR,3.0,1.3,COL.violet);
  var Fp=person({id:'associate-floor',shirt:'#1f2128',skin:'#e2b996',hair:'#6b4a2b',lanyard:true}); face(Fp,0,-1); Fp.g.position.set(4,0,-6.55); handheld(Fp.armR); var Fcone=coneMesh(Fp.armR,2.6,1.15,COL.azure);
  var cashier=person({id:'cashier',shirt:'#1f2128',skin:'#8d5a3b',hair:'#151012',lanyard:true}); cashier.g.position.set(17.15,0,1.0); face(cashier,-1,0);
  cashier.armR.g.rotation.x=-.75; cashier.armL.g.rotation.x=-.6;
  var cust=person({id:'customer',shirt:'#4f6f94',pants:'#2d3b55',skin:'#d8a982',hair:'#3a2a1e'}); cust.g.position.set(15.25,0,1.05); face(cust,1,0);
  cust.armR.g.rotation.x=-.85; cust.armL.g.rotation.x=-.85;
  var custBox=add(bx(.34,.125,.2),std('#c2382e',.7).clone(),0,0,0); custBox.position.set(15.62,1.06,1.05);
  var shopper1=person({id:'shopper-1',shirt:'#b65a3c',pants:'#2a2c33',skin:'#f0c7a5',hair:'#c49a5a'}); shopper1.g.position.set(2.2,0,-1.25); face(shopper1,0,-1); shopper1.armR.g.rotation.x=-.9;
  var shopper2=person({id:'shopper-2',shirt:'#5c7b5a',pants:'#c9bfae',skin:'#6f4630',hair:'#0f0b0a'}); shopper2.g.position.set(7.4,0,-1.2); face(shopper2,0,-1);
  var pusher=person({id:'receiver',shirt:'#3b3f48',skin:'#7a4b33',hair:'#120d0b',vest:true});
  pusher.armR.g.rotation.x=-.7; pusher.armL.g.rotation.x=-.7;

  /* ---------- receiving: pallet jack + portal ---------- */
  var jack=new THREE.Group(); scene.add(jack);
  add(bx(1.15,.05,.16),M.black,.0,.05,-.25,jack); add(bx(1.15,.05,.16),M.black,.0,.05,.25,jack);
  add(bx(.24,.32,.6),std('#c4271f',.5),-.72,.2,0,jack);
  var hnd=add(new THREE.CylinderGeometry(.025,.025,1.05,8),M.black,-.92,.72,0,jack); hnd.rotation.z=.42; hnd.name='jack-handle';
  var jp=pallet(jack,0,0); jp.position.y=.06; jp.name='journey-receiving-pallet';
  var cartons=stackOn(jp,2,true);
  // Leave a front corner of the pallet deck clear for the highlighted shoe box.
  cartons=cartons.filter(function(c){ if(c.position.x>0 && c.position.z>0){jp.remove(c);return false;}return true; });
  cartons.forEach(function(c){ c.userData.f=0; c.userData.read=false; });
  /* Dock-door portal, modeled on Zebra's fixed RFID animation: yellow guard posts, slim antenna panels facing the lane,
     fixed reader (FX-style black box with green status bar) on the wall, cabled to the antennas */
  var PORTAL_X=-20.7, JZ=.4;
  var portal=new THREE.Group(); portal.name='slot:dock-portal'; portal.position.set(PORTAL_X,0,JZ); scene.add(portal);
  var cable=std('#121316',.6);
  [-1.32,1.32].forEach(function(z){ var s=z>0?1:-1;
    add(bx(.14,2.6,.14),M.yellow,0,1.3,z,portal); add(bx(.3,.03,.3),M.steelDark,0,.015,z,portal);
    var lp=new THREE.Mesh(new THREE.PlaneGeometry(.13,.037),levPlateMat); lp.rotation.y=Math.PI/2; lp.position.set(.072,1.95,z); portal.add(lp);
    add(bx(.34,1.55,.06),M.readerW,0,1.35,z-s*.11,portal);
    add(bx(.26,1.4,.012),std('#d9dce2',.5),0,1.35,z-s*.145,portal);
    add(bx(.02,.02,.2),cable,0,2.3,z-s*.05,portal); });
  var fxBody=std('#141519',.4,.2);
  /* FX9600 fixed reader (from Zebra's product photo): dark rounded housing, heat-sink fins, badge, four antenna ports */
  add(rbx(.07,.34,.46,.03),fxBody,-1.24,1.55,-3.4,portal);
  var finM=std('#0b0c0f',.5,.3);
  for(var fi=0;fi<11;fi++) add(rbx(.014,.24,.012,.005),finM,-1.198,1.53,-3.6+fi*.036,portal,true);
  add(rbx(.006,.05,.13,.004),std('#050506',.15,.2),-1.19,1.6,-3.36,portal,true);
  for(var fp=0;fp<4;fp++){ add(new THREE.CylinderGeometry(.011,.011,.04,10),std('#9aa0aa',.25,.8),-1.22,1.365,-3.52+fp*.08,portal,true); }
  add(bx(.012,.03,.3),new THREE.MeshStandardMaterial({color:C('#0b1a0b'),emissive:C('#53d769'),emissiveIntensity:1.4}),-1.2,1.67,-3.4,portal);
  add(bx(.022,1.28,.022),cable,-1.24,.7,-3.32,portal,true);
  add(bx(.022,.022,1.94),cable,-1.24,.02,-2.35,portal,true);
  add(bx(1.24,.022,.022),cable,-.62,.02,-1.38,portal,true);
  add(bx(.022,.022,2.65),cable,-.2,2.62,0,portal,true);
  add(bx(.022,1.1,.022),cable,-1.24,2.05,-3.32,portal,true);
  add(bx(1.05,.022,.022),cable,-.72,2.62,-1.32,portal,true);
  var pWaves=[], antLed=[];
  [-1.32,1.32].forEach(function(z){ var s=z>0?1:-1;
    var lm=new THREE.MeshStandardMaterial({color:C('#0b1a0b'),emissive:C('#53d769'),emissiveIntensity:.3}); antLed.push(lm);
    add(bx(.03,.03,.012),lm,.1,2.0,z-s*.147,portal,true);
    for(var i=0;i<2;i++){ var wm=new THREE.MeshBasicMaterial({color:COL.azure,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,toneMapped:false});
      var w=new THREE.Mesh(new THREE.SphereGeometry(1,28,8,0,Math.PI*2,0,1.05),wm); w.rotation.x=s>0?-Math.PI/2:Math.PI/2; w.position.set(0,1.35,z-s*.15); w.visible=false; portal.add(w); pWaves.push({o:w,m:wm,t:1,d:i*.22}); } });
  function portalPulse(){ pWaves.forEach(function(p){ p.t=-p.d; }); antLed.forEach(function(m){ m.emissiveIntensity=2.4; }); }
  function tickPortal(dt){ pWaves.forEach(function(p){ if(p.t>=1){ p.o.visible=false; return; } p.t+=dt*1.5; if(p.t<0){ p.o.visible=false; return; }
      var e=Math.min(1,p.t); p.o.visible=true; p.o.scale.setScalar(.1+e*1.35); p.m.opacity=(1-e)*.5; });
    antLed.forEach(function(m){ m.emissiveIntensity=Math.max(.3,m.emissiveIntensity-dt*4); }); }
  var fieldMat=new THREE.MeshBasicMaterial({color:COL.azure,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,side:THREE.DoubleSide});
  var field=new THREE.Mesh(bx(.9,2.3,2.45),fieldMat); field.position.y=1.17; portal.add(field);
  portal.scale.set(1,.001,1);

  var posHW=new THREE.Group(); scene.add(posHW);
  var padMat=new THREE.MeshBasicMaterial({color:COL.azure,transparent:true,opacity:.0,toneMapped:false,depthWrite:false});
  var pad=new THREE.Mesh(bx(.62,.008,.46),padMat); pad.position.set(15.95,1.055,1.0); posHW.add(pad);
  add(bx(.2,.2,.04),M.readerW,15.75,.75,1.0,posHW);

  /* ---------- overhead readers (run) ---------- */
  var OVH=[[1,-4],[6,-4],[11,-4],[1,1.5],[6,1.5],[11,1.5],[-10.8,-3],[-10.8,3],[-7.2,-3],[-7.2,3],[16.4,2.6]];
  var overhead=new THREE.Group(); scene.add(overhead);
  var domeMat=new THREE.MeshBasicMaterial({color:COL.azure,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,toneMapped:false});
  var domeGeo=new THREE.SphereGeometry(3.0,28,12,0,Math.PI*2,0,Math.PI/2);
  var atrGeo=new THREE.LatheGeometry([new THREE.Vector2(0,.05),new THREE.Vector2(.12,.05),new THREE.Vector2(.165,.042),new THREE.Vector2(.188,.025),new THREE.Vector2(.19,-.02),new THREE.Vector2(.18,-.036),new THREE.Vector2(.15,-.046),new THREE.Vector2(.08,-.052),new THREE.Vector2(0,-.054)],48);
  var haloGeo=new THREE.RingGeometry(.21,.235,64), halo2Geo=new THREE.RingGeometry(.3,.318,64);
  var haloMat=new THREE.MeshBasicMaterial({color:COL.azure,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,side:THREE.DoubleSide});
  var ovhSeam=std('#c9ccd2',.45), ovhDome=std('#f7f8fa',.32), ovhLed=new THREE.MeshStandardMaterial({color:C('#0b1a0b'),emissive:C('#53d769'),emissiveIntensity:1.4});
  var readers=OVH.map(function(p){
    var g=new THREE.Group(); g.name='slot:overhead-reader'; g.position.set(p[0],3.55,p[1]); overhead.add(g);
    add(new THREE.CylinderGeometry(.015,.015,.6,6),M.steel,0,.3,0,g,true);
    /* Zebra ATR7000 overhead reader, as shown in Zebra's product video: round white housing on a drop pole */
    add(atrGeo,M.readerW,0,0,0,g);
    add(new THREE.CylinderGeometry(.193,.193,.014,48,1,true),ovhSeam,0,-.03,0,g,true);
    add(new THREE.CylinderGeometry(.04,.05,.05,16),M.readerW,0,.07,0,g,true);
    add(bx(.022,.006,.022),ovhLed,.15,-.045,0,g,true);
    var halo=new THREE.Mesh(haloGeo,haloMat); halo.rotation.x=-Math.PI/2; halo.position.y=-.055; halo.renderOrder=6; g.add(halo);
    var d=new THREE.Mesh(domeGeo,domeMat); d.rotation.x=Math.PI; g.add(d);
    var cand=[];
    for(var i=0;i<NB;i++){ var dx=boxPos[i*3]-p[0], dz=boxPos[i*3+2]-p[1]; if(dx*dx+dz*dz<7.5) cand.push(['b',i]); }
    for(var j=0;j<NS;j++){ var ex=shoePos[j*3]-p[0], ez=shoePos[j*3+2]-p[1]; if(ex*ex+ez*ez<7.5) cand.push(['s',j]); }
    return {g:g,cand:cand,x:p[0],z:p[1]};
  });
  overhead.scale.set(1,1,1); overhead.visible=false;

  /* ---------- zone overlays ---------- */
  var ZR={recv:[-22,-15],stock:[-15,-3],floor:[-3,13],check:[13,20]};
  var zoneFx={};
  Object.keys(ZR).forEach(function(k){
    var x0=ZR[k][0],x1=ZR[k][1],w=x1-x0;
    var om=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
    var ov=new THREE.Mesh(new THREE.PlaneGeometry(w-.08,15.92),om); ov.rotation.x=-Math.PI/2; ov.position.set((x0+x1)/2,.03,0); ov.renderOrder=2; scene.add(ov);
    var bm=new THREE.MeshBasicMaterial({color:COL.azure,transparent:true,opacity:0,toneMapped:false,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
    var t=.07, cx=(x0+x1)/2;
    [[w-.3,t,cx,-7.85],[w-.3,t,cx,7.85],[t,15.7,x0+.15,0],[t,15.7,x1-.15,0]].forEach(function(b){ var m=new THREE.Mesh(new THREE.PlaneGeometry(b[0],b[1]),bm); m.rotation.x=-Math.PI/2; m.position.set(b[2],.04,b[3]); m.renderOrder=3; scene.add(m); });
    zoneFx[k]={om:om,bm:bm,o:0,b:0};
  });
  var TINT={pending:0,blind:.045,handheld:.035,sku:.035,counts:.02,live:0,offline:.06}, BORD={pending:0,blind:.6,handheld:.5,sku:.5,counts:.55,live:.9,offline:.9};

  /* ---------- system of record node (the readable panel is HTML, top right of the stage) ---------- */
  var dash=new THREE.Group(); dash.position.set(-9.5,7.6,-9.4); scene.add(dash);
  var C_NODE0=C('#82839f'); var nodeMat=new THREE.MeshBasicMaterial({color:C_NODE0.clone(),toneMapped:false});
  var nodeCore=new THREE.Mesh(new THREE.OctahedronGeometry(.7),nodeMat); dash.add(nodeCore);
  var nodeRing=new THREE.Mesh(new THREE.TorusGeometry(1.25,.06,8,48),nodeMat); nodeRing.rotation.x=Math.PI/2; dash.add(nodeRing);
  var nodeRing2=new THREE.Mesh(new THREE.TorusGeometry(1.7,.03,8,48),new THREE.MeshBasicMaterial({color:C('#1898ff'),transparent:true,opacity:0,toneMapped:false})); nodeRing2.rotation.x=Math.PI/2; dash.add(nodeRing2);
  /* the hub above the store is where reads land; a connector line carries the story into the readable panel */
  var C_HUB_D=C('#2a2f63'), C_HUB_L=C('#d6dcff');
  var hubMats=[];
  for(var hp=0;hp<3;hp++){ var hm=new THREE.MeshLambertMaterial({color:C_HUB_D.clone()}); hubMats.push(hm);
    var hb=new THREE.Mesh(bx(3.4-hp*.8,.3,3.4-hp*.8),hm); hb.position.y=-1.3+hp*.44; dash.add(hb); }
  nodeCore.position.y=.35; nodeCore.scale.setScalar(.8);
  nodeRing.position.y=-.9; nodeRing.scale.setScalar(1.55);
  nodeRing2.position.y=-.9; nodeRing2.scale.setScalar(1.3);
  var hubPulse=0;
  /* ---------- the system of record as a wall-mounted ops monitor ---------- */
  dash.children.forEach(function(c){ c.visible=false; });
  dash.position.set(-21.97,2.45,-5.6); dash.rotation.y=Math.PI/2; /* on the receiving wall, facing the camera */
  var MON_W=4.2, MON_H=2.36;
  var monBezel=new THREE.Mesh(bx(MON_W+.16,MON_H+.16,.07), std('#0c0d12',.35,.3)); monBezel.position.z=.04; monBezel.castShadow=true; dash.add(monBezel);
  var monGlowMat=new THREE.MeshBasicMaterial({color:COL.azure,transparent:true,opacity:0,toneMapped:false,depthWrite:false});
  var monGlow=new THREE.Mesh(new THREE.PlaneGeometry(MON_W+.5,MON_H+.5),monGlowMat); monGlow.position.z=.003; dash.add(monGlow);
  var sC=document.createElement('canvas'); sC.width=1024; sC.height=576; var sg=sC.getContext('2d');
  var sTex=new THREE.CanvasTexture(sC); sTex.colorSpace=THREE.SRGBColorSpace; sTex.anisotropy=maxAniso;
  var monScreen=new THREE.Mesh(new THREE.PlaneGeometry(MON_W,MON_H), new THREE.MeshBasicMaterial({map:sTex,toneMapped:false}));
  monScreen.position.z=.08; dash.add(monScreen);
  function rr2(x,y,w,h,r){ sg.beginPath(); sg.moveTo(x+r,y); sg.arcTo(x+w,y,x+w,y+h,r); sg.arcTo(x+w,y+h,x,y+h,r); sg.arcTo(x,y+h,x,y,r); sg.arcTo(x,y,x+w,y,r); sg.closePath(); }
  function drawScreen(){
    var w=1024,h=576, g=sg; g.clearRect(0,0,w,h);
    var bg=g.createLinearGradient(0,0,0,h); bg.addColorStop(0,'#0a0c3a'); bg.addColorStop(1,'#000021'); g.fillStyle=bg; g.fillRect(0,0,w,h);
    var live=stage>0;
    g.fillStyle=live?'#1898ff':'#82839f'; g.fillRect(0,0,w,8);
    g.textBaseline='alphabetic'; g.textAlign='left'; g.fillStyle='#9fa1c4'; g.font='600 30px Inter, sans-serif';
    g.fillText(stage===2?'Chain system of record':'Inventory system of record',44,66);
    g.textAlign='right'; g.font='500 26px Inter, sans-serif'; g.fillStyle=live?'#7cc4ff':'#82839f';
    g.fillText(live?'\u25CF STREAMING':'\u25CB MANUAL COUNT',w-44,64);
    g.textAlign='left';
    var big=tourOn&&stage>0?'Demo': ['Unverified','Demo','Chain demo'][stage];
    if(stage===0) g.fillStyle='#ffb547'; else { var gt=g.createLinearGradient(44,0,520,0); gt.addColorStop(0,'#9a7bff'); gt.addColorStop(1,'#1898ff'); g.fillStyle=stage===2?'#ffffff':gt; }
    g.font='600 118px termina, Inter, sans-serif'; g.fillText(big,40,208);
    g.fillStyle='#c9cbe0'; g.font='400 30px Inter, sans-serif';
    g.fillText(['Updates only at the next manual count','Unit-level feed, dock to register','Inventory visibility at scale'][stage],44,256);
    g.textAlign='right'; g.fillStyle='#9fa1c4'; g.font='500 28px Inter, sans-serif'; g.fillText('Demo read events',w-44,146);
    g.fillStyle=stage===0?'#ffb547':'#ffffff'; g.font='500 76px Inter, sans-serif'; g.fillText(fmt(inSysShown),w-44,226);
    var cols={blind:'#ff7a85',handheld:'#ffb547',sku:'#ffb547',counts:'#a99bff',live:'#4fb3ff'};
    var keys=['recv','stock','floor','check'], tw=(w-88-36)/4;
    cols.offline='#ff5a6a';cols.pending='#9fa1c4';
    keys.forEach(function(k,i){ var x=44+i*(tw+12), y=312, st=zst(k), c=cols[st];
      rr2(x,y,tw,220,18); g.fillStyle='rgba(255,255,255,0.05)'; g.fill(); g.lineWidth=3; g.strokeStyle=c+'aa'; g.stroke();
      g.fillStyle=c; rr2(x,y,tw,12,6); g.fill();
      g.textAlign='left'; g.fillStyle='#ffffff'; g.font='600 34px Inter, sans-serif'; g.fillText(ZNAME[k],x+20,y+74);
      g.fillStyle=c; g.font='600 32px Inter, sans-serif'; g.fillText(SLABEL[st],x+20,y+128);
      var bars=st==='live'?1:st==='counts'?.6:(st==='blind'||st==='offline')?.06:.3;
      g.fillStyle='rgba(255,255,255,0.08)'; rr2(x+20,y+164,tw-40,18,9); g.fill();
      g.fillStyle=c; rr2(x+20,y+164,Math.max(18,(tw-40)*bars),18,9); g.fill(); });
    g.textAlign='right'; g.fillStyle='rgba(201,203,224,.8)'; g.font='600 20px Inter, sans-serif'; g.fillText('Powered by Levata',w-44,h-14); g.textAlign='left';
    sTex.needsUpdate=true;
  }
  drawScreen(); if(document.fonts && document.fonts.ready) document.fonts.ready.then(drawScreen);
  var dashWantY=2.45, dashWantS=1;
  function drawDash(){ if(typeof renderSOR==='function') renderSOR(); }
  drawDash();
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(drawDash);

  /* ---------- packets ---------- */
  var pktGeo=new THREE.SphereGeometry(.08,10,8), pkts=[];
  for(var pk=0;pk<200;pk++){ var pm=new THREE.MeshBasicMaterial({color:COL.azure,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});
    var po=new THREE.Mesh(pktGeo,pm); po.visible=false; po.renderOrder=7; scene.add(po); pkts.push({o:po,m:pm,a:new V3(),live:false,t:0,sp:1,delay:0,kind:'dash'}); }
  var handW=new V3(), shW=new V3(), axis=new V3(), dashA=new V3(), tmpV=new V3(), tmpV2=new V3(), ctrlV=new V3(), upV=new V3();
  function spawn(from,kind,delay){ for(var i=0;i<pkts.length;i++){ var p=pkts[i]; if(!p.live){ p.live=true; p.a.copy(from); p.kind=kind; p.t=0; p.delay=delay||0;
    p.sp=kind==='hand'?1.7:(.5+Math.random()*.25); p.m.color.copy(kind==='hand'?COL.violet:(Math.random()<.5?COL.azure:COL.peri)); return; } } }
  function bez(a,b,t,out){ var d=a.distanceTo(b); ctrlV.addVectors(a,b).multiplyScalar(.5); ctrlV.y+=d*.35+.5; var u=1-t;
    out.set(u*u*a.x+2*u*t*ctrlV.x+t*t*b.x, u*u*a.y+2*u*t*ctrlV.y+t*t*b.y, u*u*a.z+2*u*t*ctrlV.z+t*t*b.z); return out; }

  /* ---------- read ripples ---------- */
  var ripGeo=new THREE.RingGeometry(.86,1,48), ripples=[];
  for(var rp=0;rp<36;rp++){ var rm=new THREE.MeshBasicMaterial({color:COL.azure,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,side:THREE.DoubleSide});
    var ro=new THREE.Mesh(ripGeo,rm); ro.rotation.x=-Math.PI/2; ro.visible=false; ro.renderOrder=4; scene.add(ro); ripples.push({o:ro,m:rm,t:1,s:1}); }
  function ripple(x,y,z,size,col){ for(var i=0;i<ripples.length;i++){ var r=ripples[i]; if(r.t>=1){ r.t=0; r.s=size||.9; r.o.position.set(x,Math.max(.035,y),z); r.m.color.copy(col||COL.azure); r.o.visible=true; return; } } }
  function tickRipples(dt){ for(var i=0;i<ripples.length;i++){ var r=ripples[i]; if(r.t>=1) continue; r.t=Math.min(1,r.t+dt*1.15); var e=1-Math.pow(1-r.t,3);
    r.o.scale.setScalar(.15+e*r.s); r.m.opacity=(1-r.t)*.75; if(r.t>=1) r.o.visible=false; } }

  /* ---------- reads ---------- */
  var tc=new THREE.Color(), tourEvents=[], flowAge=-1, flowPlayed=false;
  function resetTourEvents(){tourEvents=[];flowAge=-1;flowPlayed=false;pkts.forEach(function(p){p.live=false;p.o.visible=false;});ripples.forEach(function(r){r.t=1;r.o.visible=false;});}

  function read(x,y,z,viaHand){
    captured++;
    tmpV.set(x,y,z);
    if(stage===0){ if(viaHand){ unsynced++; if(Math.random()<.4) spawn(tmpV,'hand'); if(Math.random()<.12) ripple(x,y,z,.35,COL.violet); } }
    else { if(tourOn){tourEvents.push(.9);if(!flowPlayed){flowPlayed=true;flowAge=0;}}else inSys++; if(Math.random()<.32) spawn(tmpV,'dash'); if(Math.random()<.14) ripple(x,y,z,.45); }
  }
  function flashBox(i,viaHand){ if(boxFlash[i]>.15) return; if(boxFlash[i]<=0) boxActive.push(i); boxFlash[i]=1; read(boxPos[i*3],boxPos[i*3+1],boxPos[i*3+2],viaHand); }
  function flashShoe(i,viaHand){ if(shoeFlash[i]>.15) return; if(shoeFlash[i]<=0) shoeActive.push(i); shoeFlash[i]=1; read(shoePos[i*3],shoePos[i*3+1],shoePos[i*3+2],viaHand); }
  function decay(arr,act,base,inst,dt,col){ if(!act.length) return;
    for(var j=act.length-1;j>=0;j--){ var i=act[j]; arr[i]-=dt*1.25; var f=Math.max(0,arr[i]); tc.copy(base[i]).lerp(col,f*.92); inst.setColorAt(i,tc); if(arr[i]<=0){ arr[i]=0; act.splice(j,1); } }
    inst.instanceColor.needsUpdate=true; }
  function coneScan(arm,len,rad,cand,isBox,viaHand,prob){
    arm.hand.getWorldPosition(handW); arm.g.getWorldPosition(shW); axis.subVectors(handW,shW).normalize();
    var tanA=rad/len, P=isBox?boxPos:shoePos;
    for(var n=0;n<cand.length;n++){ var i=cand[n];
      tmpV2.set(P[i*3]-handW.x,P[i*3+1]-handW.y,P[i*3+2]-handW.z);
      var al=tmpV2.dot(axis); if(al<.1||al>len) continue;
      var perp2=tmpV2.lengthSq()-al*al, r=al*tanA;
      if(perp2<r*r && Math.random()<prob){ if(isBox) flashBox(i,viaHand); else flashShoe(i,viaHand); } } }

  /* ---------- chain (run) ---------- */
  var chain=[], chainGroup=new THREE.Group(); scene.add(chainGroup);
  var stripeCols=['#b8895a','#24262c','#e6e3dc','#2f62b3','#c2382e'].map(function(h){return std(h,.8);});
  var miniFloor=std('#cdb796',.6);
  /* chain stores: same orientation as the main store (walls back and left, open toward the camera), with a back room and sales floor */
  var miniConc=new THREE.MeshStandardMaterial({map:reTex(concreteTex,1.2,1.6),roughness:.55});
  var miniWood=new THREE.MeshStandardMaterial({map:reTex(woodTex,1.8,1.6),roughness:.55});
  var miniUp=std('#5d636c',.45,.55), miniBody=[std('#1f2128',.8),std('#3b3f48',.8),std('#4f6f94',.8),std('#b65a3c',.8)];
  var storeFrame=std('#1b1d24',.45,.5), storeLot=std('#3a3d43',.9), storeWalk=std('#b8b6b0',.85), storeGlassSolid=std('#22303d',.15,.5);
  var storeGlass=new THREE.MeshStandardMaterial({color:C('#a9c7dd'),transparent:true,opacity:.22,roughness:.05,metalness:.2,depthWrite:false,side:THREE.DoubleSide});
  var storeStripe=new THREE.MeshBasicMaterial({color:C('#e8e8e8'),toneMapped:false});
  var storePool=new THREE.MeshBasicMaterial({map:poolTex,color:C('#ffd9a8'),transparent:true,opacity:.18,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
  var CITIES=['Columbus','Denver','Austin','Charlotte','Phoenix','Nashville','Portland','Tampa','Raleigh'];
  function storeSign(i){ return ctex(1024,86,function(g2,w,h){ g2.fillStyle='#0b0c2a'; g2.fillRect(0,0,w,h);
    var gr=g2.createLinearGradient(0,0,w,0); gr.addColorStop(0,'#784dff'); gr.addColorStop(1,'#1898ff'); g2.fillStyle=gr; g2.fillRect(0,h-6,w,6);
    g2.fillStyle='#ffffff'; g2.font='800 46px Inter, Arial, sans-serif'; g2.textBaseline='middle'; g2.textAlign='left'; g2.fillText(i<2?'STORE '+['B','C'][i]:'STORE '+(101+i*17),28,h/2-2);
    g2.textAlign='right'; g2.fillStyle='#c9cbe0'; g2.font='600 40px Inter, Arial, sans-serif'; g2.fillText(CITIES[i%CITIES.length],w-28,h/2-2);
    g2.textAlign='center'; g2.fillStyle='#a89fff'; g2.font='700 26px Inter, Arial, sans-serif'; g2.fillText('RFID by Levata',w/2,h/2-2); }); }
  for(var mi=0;mi<9;mi++){
    var ang=(mi/9)*Math.PI*2+.3, R=44;
    var g=new THREE.Group(); g.position.set(-1+Math.cos(ang)*R,0,Math.sin(ang)*R*.82); chainGroup.add(g);
    add(bx(11,.7,6.5),M.base,0,-.35,0,g,true);
    var f1=add(new THREE.PlaneGeometry(4.1,6.1),miniConc,-3.25,.004,0,g,true); f1.rotation.x=-Math.PI/2;
    var f2=add(new THREE.PlaneGeometry(6.5,6.1),miniWood,2.05,.004,0,g,true); f2.rotation.x=-Math.PI/2;
    add(bx(10.6,2.4,.14),M.wallSales,0,1.2,-3.05,g,true); add(bx(.14,2.4,6.1),M.wall,-5.3,1.2,0,g,true);
    add(bx(.12,2.0,3.6),M.wall,-1.2,1.0,-1.25,g,true);
    add(bx(10.62,.05,.16),capM,0,2.43,-3.05,g,true); add(bx(.16,.05,6.12),capM,-5.3,2.43,0,g,true);
    /* back room: two shelving runs of stock */
    for(var r=0;r<2;r++){ var rx=-4.2+r*1.5;
      [-2.4,-.4,1.6].forEach(function(z){ add(bx(.05,1.9,.05),miniUp,rx-.3,.95,z,g,true); add(bx(.05,1.9,.05),miniUp,rx+.3,.95,z,g,true); });
      for(var l=0;l<4;l++){ add(bx(.64,.03,4.1),M.deck,rx,.12+l*.5,-.4,g,true); add(bx(.56,.3,3.9),stripeCols[(r*2+l+mi)%5],rx,.29+l*.5,-.4,g,true); } }
    /* sales floor: wall shelving with product, tables, checkout */
    add(bx(6.2,1.7,.3),M.shelfW,2.05,1.05,-2.85,g,true);
    for(var s2=0;s2<3;s2++) add(bx(6.0,.12,.2),stripeCols[(s2+mi+2)%5],2.05,.6+s2*.45,-2.78,g,true);
    add(bx(1.4,.7,.7),M.white,.6,.35,-.6,g,true); add(bx(1.4,.7,.7),M.white,2.8,.35,-.6,g,true);
    add(bx(.8,.95,2.0),M.counter,4.6,.475,1.6,g,true); add(bx(.86,.04,2.06),M.top,4.6,.97,1.6,g,true);
    /* a few people */
    for(var pp=0;pp<3;pp++){ var px=[.2,2.2,3.7][pp], pz=[.9,1.6,1.6][pp];
      add(new THREE.CylinderGeometry(.17,.14,.95,10),miniBody[(pp+mi)%4],px,.95,pz,g,true); add(new THREE.CylinderGeometry(.1,.1,.75,8),M.black,px,.38,pz,g,true);
      add(new THREE.SphereGeometry(.12,12,8),std('#c99a76',.6),px,1.55,pz,g,true); }
    /* storefront: glass front with mullions and doors, solid back-room front, lit sign band */
    add(bx(4.1,2.4,.14),M.wall,-3.25,1.2,3.05,g,true);
    add(bx(.9,1.9,.04),M.door,-3.25,.95,3.13,g,true);
    for(var mx=-1.15;mx<=5.31;mx+=1.29) add(bx(.07,2.4,.12),storeFrame,mx,1.2,3.05,g,true);
    add(bx(6.5,.08,.12),storeFrame,2.05,.04,3.05,g,true); add(bx(6.5,.1,.12),storeFrame,2.05,2.35,3.05,g,true);
    var gl=new THREE.Mesh(new THREE.PlaneGeometry(6.45,2.3),storeGlass); gl.position.set(2.05,1.17,3.06); g.add(gl);
    add(bx(.05,2.1,.06),storeFrame,1.42,1.05,3.1,g,true);
    add(bx(11,.62,.24),storeFrame,0,2.71,3.05,g,true); add(bx(.24,.62,6.3),storeFrame,5.39,2.71,0,g,true);
    var sm=new THREE.MeshStandardMaterial({map:storeSign(mi),emissive:C('#ffffff'),emissiveMap:null,emissiveIntensity:.15,roughness:.4});
    sm.emissiveMap=sm.map;
    var signMesh=new THREE.Mesh(new THREE.PlaneGeometry(6.2,.52),sm); signMesh.position.set(2.05,2.71,3.18); g.add(signMesh);
    /* warm interior glow and window displays */
    [[.6,1.4],[3.4,1.4],[-3.2,0]].forEach(function(p,ii){ var pm=new THREE.Mesh(new THREE.PlaneGeometry(ii<2?3.2:2.6,2.8),storePool); pm.rotation.x=-Math.PI/2; pm.position.set(p[0],.02,p[1]); g.add(pm); });
    [[.1,2.55],[2.0,2.55]].forEach(function(p){ add(bx(1.0,.36,.5),M.white,p[0],.18,p[1],g,true);
      for(var sh=0;sh<3;sh++) add(bx(.26,.1,.12),stripeCols[(sh+mi)%5],p[0]-.32+sh*.32,.41,p[1],g,true); });
    /* sidewalk and parking out front */
    add(bx(11,.7,4.2),storeLot,0,-.35,5.35,g,true);
    add(bx(11,.06,1.2),storeWalk,0,.03,3.75,g,true);
    for(var pk=0;pk<6;pk++){ var st=new THREE.Mesh(new THREE.PlaneGeometry(.06,1.9),storeStripe); st.rotation.x=-Math.PI/2; st.position.set(-4.4+pk*1.8,.012,5.6); g.add(st); }
    [[-2.6,5.6,'#2f3640'],[2.8,5.6,'#9aa3ad'],[4.6,5.6,'#6b2a2a']].forEach(function(cv){ if(Math.random()<.35) return;
      var cb=std(cv[2],.35,.4); add(bx(1.0,.42,1.7),cb,cv[0],.36,cv[1],g,true); add(bx(.9,.3,.95),cb,cv[0],.72,cv[1]+.1,g,true);
      add(bx(.86,.24,.9),storeGlassSolid,cv[0],.73,cv[1]+.1,g,true); });
    /* overhead readers */
    [[-3.4,-.4],[1.2,-.8],[3.6,.6]].forEach(function(p){ add(new THREE.CylinderGeometry(.26,.22,.08,32),M.readerW,p[0],2.6,p[1],g,true); add(new THREE.CylinderGeometry(.262,.262,.016,32,1,true),std('#c9ccd2',.45),p[0],2.58,p[1],g,true); });
    var md=new THREE.Mesh(new THREE.SphereGeometry(2.6,20,10,0,Math.PI*2,0,Math.PI/2),domeMat); md.rotation.x=Math.PI; md.position.set(1,2.9,0); g.add(md);
    g.scale.setScalar(.001); g.visible=false;
    chain.push({g:g,t:Math.random(),lvl:0,sign:sm});
  }

  var selectedStore=-1;
  var storeOutline=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(11.5,3.5,10.5)),new THREE.LineBasicMaterial({color:0x8de8ff,depthTest:false}));
  storeOutline.name='selected-store-outline';storeOutline.renderOrder=10;storeOutline.visible=false;scene.add(storeOutline);
  var storeBadge=new THREE.Sprite(new THREE.SpriteMaterial({depthTest:false}));storeBadge.name='selected-store-availability';storeBadge.scale.set(12,2,1);storeBadge.renderOrder=11;storeBadge.visible=false;scene.add(storeBadge);
  function selectChain(id,fresh,pickup){
    selectedStore=id==='b'?0:id==='c'?1:-1;storeOutline.visible=storeBadge.visible=selectedStore>=0;
    if(selectedStore<0)return;
    var m=chain[selectedStore], name='Store '+id.toUpperCase();m.lvl=1;m.g.visible=true;m.g.scale.setScalar(1);runT=Math.max(runT,2);
    storeOutline.position.copy(m.g.position);storeOutline.position.y=1.4;storeOutline.position.z+=1.8;
    storeBadge.position.copy(m.g.position);storeBadge.position.y=6;
    var caption=pickup?'Illustrative pickup plan':id==='b'?'1 pair · recent read':fresh?'2 pairs · simulated fresh count':'2 pairs · older count';
    if(storeBadge.material.map)storeBadge.material.map.dispose();
    storeBadge.material.map=ctex(900,150,function(ctx,w,h){ctx.fillStyle='#10102d';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#8de8ff';ctx.lineWidth=6;ctx.strokeRect(3,3,w-6,h-6);ctx.fillStyle='#ffffff';ctx.textAlign='center';ctx.font='bold 42px Arial';ctx.fillText(name,w/2,58);ctx.font='30px Arial';ctx.fillText(caption,w/2,112);});storeBadge.material.needsUpdate=true;
    flyTo([m.g.position.x,1.5,m.g.position.z+1],W<600?.65:1.05,1.1,1.05,.8);
  }
  /* ---------- labels ---------- */
  var labelHost=$('labels'), labelEls={};
  var ANCH={recv:new V3(-17.0,2.6,3.0),stock:new V3(-9,3.6,-6.4),floor:new V3(5,3.4,-6),check:new V3(16.6,2.8,-1.2),sys:new V3()};
  ZK.forEach(function(k){ var el=document.createElement('button'); el.type='button'; el.className='zlabel'; el.dataset.zone=k;
    el.innerHTML='<i></i><span>'+ZNAME[k]+'</span><em></em>'; el.addEventListener('click',function(){ if(tourOn) stopTour(); showZone(k); focus(k); $('now').hidden=true; });
    labelHost.appendChild(el); labelEls[k]=el; });
  var HWL=[{k:'portal',a:new V3(PORTAL_X,3.4,JZ),min:1},{k:'ovh',a:new V3(6,4.9,1.5),min:2},{k:'enc',a:new V3(ENC.x,1.9,ENC.z),min:1}], hwEls={};
  HWL.forEach(function(h){ var el=document.createElement('button'); el.type='button'; el.className='zlabel hw'; el.dataset.reader=h.k;
    el.innerHTML='<i></i><span>'+HW[h.k].label+'</span><em>See device</em>';
    el.addEventListener('click',function(){ if(tourOn) stopTour(); showHW(h.k); focus(h.k==='ovh'?'floor':'recv'); });
    labelHost.appendChild(el); hwEls[h.k]=el; });
  function refreshLabels(){ ZK.forEach(function(k){ var st=zst(k); labelEls[k].setAttribute('data-s',st); labelEls[k].querySelector('em').textContent=SLABEL[st]; }); }
  refreshLabels();
  var hh=$('hh'), headW=new V3();

  /* ---------- camera focus ---------- */
  var STAGECAM=[{t:[-8.6,.8,0],z:1.5},{t:[-1,1,0],z:.95},{t:[-1,4,0],z:.42}];
  var FOCUS={stockHero:{t:[-7.25,1.0,.5],z:2.5,p:1.12,a:.22},recvHero:{t:[-19.6,.9,.4],z:2.9,p:1.06,a:1.2},checkHero:{t:[16.0,1.0,1.1],z:3.1,p:1.08,a:.62},recv:{t:[-18.6,1,0],z:2.1},stock:{t:[-8.4,1,0],z:2.0},floor:{t:[5,1,-2.4],z:1.6},check:{t:[16.4,1,1.5],z:2.3},sys:{t:[-1,7.5,-6.5],z:1.35},chain:{t:[-1,2,0],z:.38}};
  // A single highlighted shoe box follows the illustrative journey, without changing read counts.
  var journeyBox=new THREE.Group(); journeyBox.visible=false; journeyBox.name='journey-shoe-box'; scene.add(journeyBox);
  var jb=new THREE.Mesh(new THREE.BoxGeometry(.48,.22,.32),new THREE.MeshStandardMaterial({color:0x784dff,roughness:.7})); jb.position.y=.11; jb.castShadow=true; journeyBox.add(jb);
  var lid=new THREE.Mesh(new THREE.BoxGeometry(.5,.035,.34),new THREE.MeshStandardMaterial({color:0xeeeafa,roughness:.7})); lid.position.y=.235; journeyBox.add(lid);
  var halo=new THREE.Mesh(new THREE.RingGeometry(.4,.46,40),new THREE.MeshBasicMaterial({color:0x76ddff,side:THREE.DoubleSide,depthTest:false})); halo.rotation.x=-Math.PI/2; halo.position.y=.008; halo.renderOrder=10; halo.scale.set(.68,.5,1); journeyBox.add(halo);
  var itemPoints=[[.29,.1495,.245],[-9,1.215,.8],[2.2,.765,-2.2],[16.08,1.19,.76]];
  var itemFrameHeight=0, itemFrameWidth=0;
  function frameItem(height,width){ itemFrameHeight=height; itemFrameWidth=width||0; if(height||width) camera.setViewOffset(W,H,itemFrameWidth/2,height/2,W,H); else camera.clearViewOffset(); }
  function focusItem(step){ journeyBox.updateWorldMatrix(true,false); var p=journeyBox.getWorldPosition(new V3()); flyTo([p.x,p.y+.3,p.z],3,1.2,1.05,.8); }
  function itemMarker(step){
    var points=itemPoints;
    journeyBox.visible=step>=0;
    if(step>=0){ (step===0?jp:scene).add(journeyBox); journeyBox.position.set.apply(journeyBox.position,points[step]); }
  }
  var tween=null;
  var _sph=new THREE.Spherical();
  function flyTo(t,z,dur,pol,az){ _sph.setFromVector3(tmpV.subVectors(camera.position,target)); var th1=null; if(az!=null){ var dth=az-_sph.theta; dth=Math.atan2(Math.sin(dth),Math.cos(dth)); th1=_sph.theta+dth; }
    tween={from:target.clone(),to:new V3(t[0],t[1],t[2]),z0:getZ(),z1:z*fit(),t:0,d:dur||1.5,p0:_sph.phi,p1:pol==null?null:pol,th0:_sph.theta,th1:th1}; }
  function focus(k){
    if(k==='stage'){ var s=STAGECAM[stage]; flyTo(s.t,s.z); }
    else if(k==='sys'){ flyTo([-20,2.2,-4.5], 2.2); }
    else if(FOCUS[k]){ flyTo(FOCUS[k].t,FOCUS[k].z,FOCUS[k].p!=null?2.2:null,FOCUS[k].p,FOCUS[k].a); }
  }
  function ease(t){ return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2; }
  function backOut(t){ var c1=1.4,c3=c1+1; return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2); }

  /* ---------- stage levels ---------- */
  var floorT=0;
  var lv={portal:0,pos:0,ovh:0,floorA:0,chain:0}, runT=0, runTok=0, moveTok=-1;
  function userMovedSince(tok){ return moveTok===tok; }
  function onStage(i,fromTour){
    refreshLabels(); drawDash();
    dashWantY = 2.45; dashWantS = 1; drawScreen();
    runTok++; // cancel any prior stage camera transition
    if(!fromTour){ tween=null; userMoved=true; }
    if(i===2){ runT=-3.4; }
    cartons.forEach(function(c){ c.userData.read=false; });
  }
  /* Tour steps that introduce a workflow start its next event promptly, so the step shows a read instead of waiting for the loop. */
  function cueStep(f){
    if(f==='recvHero'){ jackX=-21.4; jackDir=1; jackHold=.6; cartons.forEach(function(c){ c.userData.go=false; c.userData.read=false; c.scale.setScalar(1); c.visible=true; }); }
    if(f==='checkHero'){ posT=Math.min(posT,1.2); }
  }
  function syncBurst(n){ hand0(); var m=Math.min(40,n); for(var i=0;i<m;i++) spawn(handW,'dash',i*.045); }
  function hand0(){ A.armR.hand.getWorldPosition(handW); }
  function setAuto(){ if(controls) controls.autoRotate=false; }

  /* ---------- loop ---------- */
  var last=performance.now(), clock=0, dashT=0, posT=2, jackX=-21.4, jackDir=1, jackHold=0, Az=0, Adir=1, Fx=1, Fdir=1, Apause=0, Fpause=0;
  var _p=new V3(), ovhT=0, ovhI=0, perfT=0, perfN=0, slowN=0, shadowLow=false;
  function proj(v,el){ _p.copy(v).project(camera); var x=(_p.x*.5+.5)*W, y=(-_p.y*.5+.5)*H;
    var on=x>-80&&x<W+80&&y>-30&&y<H+30; el.style.display=on?'':'none'; if(on){ el.style.left=x+'px'; el.style.top=y+'px'; } return on; }

  /* connector from the hub (in 3D) to the system-of-record panel (HTML) */
  var linkP=$('link-p'), linkC=$('link-c'), stageEl=$('stage'), _h=new V3(), dashOff=0;
  function drawLink(){
    var sor=$('sor');
    if(!sor || sor.offsetParent===null){ linkP.setAttribute('d',''); linkC.setAttribute('r',0); return; }
    _h.copy(dash.position).project(camera);
    var hx=(_h.x*.5+.5)*W, hy=(-_h.y*.5+.5)*H;
    var sr=stageEl.getBoundingClientRect(), pr=sor.getBoundingClientRect();
    var px=pr.left-sr.left, py=pr.top-sr.top+Math.min(64,pr.height/2);
    if(hx>px-20){ linkP.setAttribute('d',''); linkC.setAttribute('r',0); return; }
    var mx=(hx+px)/2;
    linkP.setAttribute('d','M'+hx.toFixed(1)+' '+hy.toFixed(1)+' C'+mx.toFixed(1)+' '+hy.toFixed(1)+' '+mx.toFixed(1)+' '+py.toFixed(1)+' '+px.toFixed(1)+' '+py.toFixed(1));
    linkP.setAttribute('class', stage>0?'live':'');
    linkC.setAttribute('cx',px.toFixed(1)); linkC.setAttribute('cy',py.toFixed(1)); linkC.setAttribute('r',4);
    linkC.setAttribute('class', stage>0?'live':'');
    if(stage>0 && !REDUCED){ dashOff=(dashOff-1.2)%1000; linkP.style.strokeDashoffset=dashOff; }
  }
  function tick(now){
    var rawDt=(now-last)/1000; var dt=Math.min(rawDt,.05); last=now; if(!motionPaused)clock+=dt;
    if(!QFORCE && rawDt<.25 && clock>5){ perfT+=rawDt; perfN++; if(perfT>2.5){ var avg=perfT/perfN; perfT=0; perfN=0; slowN=avg>.031?slowN+1:0;
      if(slowN>=2){ slowN=0; if(HOOKS.degrade && HOOKS.degrade()){ } else if(curPR>1){ curPR=Math.max(1,curPR-.25); renderer.setPixelRatio(curPR); onResize(); }
        else if(!shadowLow){ shadowLow=true; sun.shadow.mapSize.set(1024,1024); if(sun.shadow.map){ sun.shadow.map.dispose(); sun.shadow.map=null; } } } } }
    dwell[stage]+=dt;
    if(!motionPaused){
    if(tourOn){
      if(flowAge>=0){flowAge+=dt;var phase=flowAge<.3?0:flowAge<.9?1:2;document.querySelectorAll('.tour-flow span').forEach(function(el,i){el.classList.toggle('active',flowAge<=1.6&&i===phase);});if(flowAge>1.6)flowAge=-1;}
      for(var ti=tourEvents.length-1;ti>=0;ti--){tourEvents[ti]-=dt;if(tourEvents[ti]<=0){inSys++;tourEvents.splice(ti,1);pushLog('Demo · accepted read event → shared inventory updated');}}
    }
    if(tourOn){ if(tourAuto && performance.now()-lastInteract>2500){ tourT+=dt; $('card-prog').style.width=Math.min(100,tourT/TOUR[tourIdx].d*100)+'%'; if(tourT>TOUR[tourIdx].d) nextStep(true); } }
    else { idleT+=dt; if(KIOSK && idleT>60){ idleT=0; if(stage!==0) setStage(0,false); startTour(true); } }
    var k=1-Math.pow(.002,dt), slow=REDUCED?.45:1;

    /* hardware levels */
    lv.portal+=( (stage>=1?1:0)-lv.portal)*k;
    lv.pos+=((stage>=1&&allows('checkout')?1:0)-lv.pos)*k;
    lv.ovh+=((stage>=2&&allows('overhead')?1:0)-lv.ovh)*k;
    lv.floorA+=((stage>=1&&allows('counts')?1:0)-lv.floorA)*k;
    portal.scale.y=Math.max(.001,lv.portal<.999?backOut(lv.portal):1); portal.visible=lv.portal>.01;
    fieldMat.opacity=OFF.portal?0:lv.portal*(.07+.05*Math.sin(clock*4));
    padMat.opacity=OFF.pos?0:lv.pos*(.22+.12*Math.sin(clock*3)); posHW.visible=lv.pos>.01;
    overhead.visible=lv.ovh>.01; readers.forEach(function(r,i){ var s=Math.max(.001,Math.min(1,lv.ovh*1.3-i*.025)); r.g.scale.setScalar(1.45*(s<1?backOut(s):1)); });
    domeMat.opacity=OFF.ovh?0:lv.ovh*(.03+.015*Math.sin(clock*2.2));
    haloMat.opacity=OFF.ovh?0:lv.ovh*(.32+.14*Math.sin(clock*2.4));
    Fp.g.visible=lv.floorA>.02&&allows('counts'); Fp.g.scale.setScalar(Math.max(.001,lv.floorA));

    /* zone overlays */
    Object.keys(zoneFx).forEach(function(z){ var st=zst(z), f=zoneFx[z]; f.o+=(TINT[st]-f.o)*k; f.b+=(BORD[st]-f.b)*k; f.om.opacity=f.o*Math.max(.35,Math.min(1,(2.3*fit()-getZ())/(1.0*fit()))); f.om.color.copy(st==='blind'||st==='offline'?COL.red:st==='counts'?COL.peri:COL.amber); f.bm.opacity=f.b*(.75+.25*Math.sin(clock*2)); f.bm.color.copy(st==='counts'?COL.peri:(st==='offline'||st==='blind')?COL.red:(st==='handheld'||st==='sku')?COL.amber:COL.azure); });

    /* associate A: stockroom handheld sweep */
    if(Apause>0){ Apause-=dt; animWalk(A,dt,0,0); }
    else { Az+=Adir*dt*(A.real?.85:.42)*slow; if(Az>4.6){Az=4.6;Adir=-1;Apause=1.2;} if(Az<-4.6){Az=-4.6;Adir=1;Apause=1.2;} animWalk(A,dt,7*slow,.22); }
    A.g.position.set(AX,0,Az);
    if(A.real){ A.armR.g.rotation.x=-1.15+Math.sin(clock*1.25*slow)*.3; } else { A.armR.g.rotation.x=-1.45+Math.sin(clock*1.25*slow)*.5; } A.armL.g.rotation.x=.05;
    Acone.a.visible=Acone.b.visible=allows('counts');
    Acone.a.material.opacity=.26+.06*Math.sin(clock*9); waves(Acone,dt*slow,allows('counts'));
    if(allows('counts')) coneScan(A.armR,3.0,1.3,coneCand,true,true,.32*slow);

    /* floor associate (walk+) */
    if(lv.floorA>.5){
      if(Fpause>0){ Fpause-=dt; animWalk(Fp,dt,0,0); }
      else { Fx+=Fdir*dt*(Fp.real?.85:.4)*slow; if(Fx>10.5){Fx=10.5;Fdir=-1;Fpause=1.2;} if(Fx<-1.2){Fx=-1.2;Fdir=1;Fpause=1.2;} animWalk(Fp,dt,7*slow,.22); }
      Fp.g.position.set(Fx,0,-6.55); Fp.armR.g.rotation.x=-1.4+Math.sin(clock*1.1*slow)*.45;
      Fcone.a.material.opacity=(stage===1&&OFF.floor)?0:.24+.06*Math.sin(clock*8); Fcone.b.material.opacity=(stage===1&&OFF.floor)?0:.18; waves(Fcone,dt*slow,!(stage===1&&OFF.floor));
      if(stage===1 && !OFF.floor && allows('counts')) coneScan(Fp.armR,2.6,1.15,wallCand,false,true,.3*slow);
      if(stage===1 && OFF.floor){ floorT+=dt; MISSED.floor=Math.floor(floorT); } else floorT=0;
    }

    /* receiving jack */
    if(jackHold>0){ jackHold-=dt; }
    else {
      jackX+=jackDir*dt*.75*slow;
      if(jackDir>0 && jackX>-15.9){ jackX=-15.9; jackDir=-1; jackHold=1.4; cartons.forEach(function(c){ c.userData.go=true; }); }
      if(jackDir<0 && jackX<-21.4){ jackX=-21.4; jackDir=1; jackHold=1.0; cartons.forEach(function(c){ c.userData.go=false; c.userData.read=false; }); }
    }
    jack.position.set(jackX,0,JZ);
    pusher.g.position.set(jackX-1.35,0,JZ); face(pusher,jackDir>0?1:-1,0); if(jackDir<0){ pusher.g.position.x=jackX-1.6; }
    animWalk(pusher,dt,jackHold>0?0:6.5*slow,jackHold>0?0:.25);
    cartons.forEach(function(c){
      var s=c.scale.x, want=c.userData.go?0.001:1; s+=(want-s)*Math.min(1,dt*5); c.scale.setScalar(Math.max(.001,s)); c.visible=s>.01;
      c.getWorldPosition(tmpV);
      if(lv.portal>.6 && jackDir>0 && !c.userData.read && Math.abs(tmpV.x-PORTAL_X)<.3 && c.visible){ c.userData.read=true; if(OFF.portal){ MISSED.portal++; } else { c.userData.f=1; read(tmpV.x,tmpV.y,tmpV.z,false); fieldMat.opacity=.3; ripple(PORTAL_X,.05,JZ,1.6); portalPulse(); } }
      c.userData.f=Math.max(0,c.userData.f-dt*1.2);
      c.material.emissive.copy(COL.azure).multiplyScalar(c.userData.f*.85);
    });

    /* POS sale */
    if(lv.pos>.6 && allows('checkout')){ posT-=dt; if(posT<=0){ posT=3.6+Math.random()*2.2; if(OFF.pos){ MISSED.pos++; } else { custBox.userData.f=1; padMat.opacity=.8; custBox.getWorldPosition(tmpV); read(tmpV.x,tmpV.y,tmpV.z,false); spawn(tmpV,'dash'); ripple(15.95,1.07,1.0,.8); } } }
    custBox.userData.f=Math.max(0,(custBox.userData.f||0)-dt*1.1);
    custBox.material.emissive.copy(COL.azure).multiplyScalar(custBox.userData.f*.9);

    /* overhead continuous reads */
    if(lv.ovh>.8&&allows('overhead')){ for(var ri=0;ri<readers.length;ri++){ var r=readers[ri]; if(r.cand.length && Math.random()<dt*4.5*slow){ if(OFF.ovh && r.x>-3.5 && r.x<13){ MISSED.ovh+=2; continue; } for(var q=0;q<2;q++){ var c=r.cand[(Math.random()*r.cand.length)|0]; if(c[0]==='b') flashBox(c[1],false); else flashShoe(c[1],false); } } } }

    /* shoppers idle */
    shopper1.head.rotation.y=Math.sin(clock*.5)*.35; shopper1.body.rotation.y=Math.sin(clock*.3)*.08;
    shopper2.head.rotation.y=Math.sin(clock*.4+1)*.4; shopper2.body.position.y=Math.sin(clock*1.2)*.006;
    cashier.armR.g.rotation.x=-.75+Math.sin(clock*2.1)*.08;

    /* chain */
    if(stage===2) runT+=dt;
    storesLive=1;
    chain.forEach(function(m,i){ var want=stage===2&&allows('chain')?Math.max(0,Math.min(1,(runT-.4-i*.18)/.7)):0;
      m.lvl+=(want-m.lvl)*Math.min(1,dt*(stage===2?6:4)); var s=m.lvl; m.g.visible=s>.01; m.g.scale.setScalar(Math.max(.001,s<.999?backOut(s):1));
      if(m.sign){ m.sign.emissiveIntensity+=((s>.9?1.1:.15)-m.sign.emissiveIntensity)*Math.min(1,dt*3); }
      if(s>.9 && allows('chain')){ storesLive++; m.t-=dt; if(m.t<=0){ m.t=.5+Math.random()*1.1; m.g.localToWorld(tmpV.set(1,2.9,0)); spawn(tmpV,'dash'); captured+=3; inSys+=3; } } });

    tickRipples(dt); tickPortal(dt);
    if(lv.ovh>.8 && !OFF.ovh){ ovhT-=dt; if(ovhT<=0){ ovhT=.7; var rr=readers[ovhI++%readers.length]; ripple(rr.x,.04,rr.z,1.5); } }
    /* flashes */
    decay(boxFlash,boxActive,boxBase,boxes,dt,stage===0?COL.flashV:COL.flash);
    decay(shoeFlash,shoeActive,shoeBase,uppers,dt,stage===0?COL.flashV:COL.flash);

    /* dashboard */
    dash.position.y+=(dashWantY-dash.position.y)*k*.8; var ds=dash.scale.x+(dashWantS-dash.scale.x)*k*.8; dash.scale.setScalar(ds);
    nodeMat.color.copy(stage===0?C_NODE0:COL.azure); hubPulse=Math.max(0,hubPulse-dt*2.5);
    nodeRing2.material.opacity=stage>0?Math.min(1,.3+.2*Math.sin(clock*3)+hubPulse*.7):0; nodeRing2.scale.setScalar(1.3+hubPulse*.35);
    monGlowMat.opacity = stage>0 ? Math.min(.9,.18+.1*Math.sin(clock*3)+hubPulse*.6) : 0;
    if(!REDUCED){ nodeCore.rotation.y+=dt*.6; }
    dashA.copy(dash.position);
    inSysShown+=(inSys-inSysShown)*Math.min(1,dt*3); if(Math.abs(inSys-inSysShown)<.5) inSysShown=inSys;
    dashT-=dt; if(dashT<=0){ dashT=.2; tickSOR(); drawScreen(); }

    /* packets */
    A.armR.hand.getWorldPosition(handW);
    var pscale=Math.max(1,1.15/getZ());
    for(var pi2=0;pi2<pkts.length;pi2++){ var p=pkts[pi2]; if(!p.live) continue;
      if(p.delay>0){ p.delay-=dt; p.o.visible=false; continue; }
      p.t+=dt*p.sp; if(p.t>=1){ p.live=false; p.o.visible=false; if(p.kind!=='hand') hubPulse=1; continue; }
      bez(p.a, p.kind==='hand'?handW:dashA, p.t, p.o.position); p.o.visible=true; p.o.scale.setScalar(pscale*(1-.3*p.t)); p.m.opacity=Math.min(1,(1-p.t)*2.5); }

    } // Pause background simulation while keeping navigation and camera available.
    /* camera */
    if(tween){ tween.t+=REDUCED?1:dt/tween.d; var e=ease(Math.min(1,tween.t)); tmpV.lerpVectors(tween.from,tween.to,e); tmpV2.subVectors(tmpV,target);
      camera.position.add(tmpV2); target.copy(tmpV); setZ(tween.z0+(tween.z1-tween.z0)*e); if(tween.p1!=null){ _sph.setFromVector3(tmpV2.subVectors(camera.position,target)); _sph.phi=tween.p0+(tween.p1-tween.p0)*e; if(tween.th1!=null) _sph.theta=tween.th0+(tween.th1-tween.th0)*e; camera.position.copy(target).add(tmpV2.setFromSpherical(_sph)); } if(tween.t>=1) tween=null; }
    if(controls) controls.update(); else camera.lookAt(target);

    if(HOOKS.render) HOOKS.render(); else renderer.render(scene,camera);

    /* overlays */
    ANCH.sys.copy(dash.position); ANCH.sys.y+=1.6; ANCH.sys.x+=.3;
    var far=getZ()<.7*fit();
    ZK.forEach(function(z){ if(far && z!=='sys'){ labelEls[z].style.display='none'; } else proj(ANCH[z],labelEls[z]); });
    HWL.forEach(function(h){ var el=hwEls[h.k]; if(stage<h.min || far || getZ()<(h.k==='enc'?1.6:1.45)*fit()){ el.style.display='none'; } else proj(h.a,el); });
    drawLink();
    A.head.getWorldPosition(headW); headW.y+=.45;
    var hhTxt = stage===0 ? 'On this TC22R <b>'+fmt(unsynced)+'</b> reads<u>See device</u>' : 'TC22R synced, <b>0</b> waiting<u>See device</u>';
    if(stage<2&&allows('counts')){ hh.hidden=false; hh.setAttribute('data-s',stage===0?'held':'sync'); if(hh._t!==hhTxt){ hh.innerHTML=hhTxt; hh._t=hhTxt; } proj(headW,hh); }
    else hh.hidden=true;

    $('hud-cap').textContent=fmt(captured); $('hud-sys').textContent=fmt(inSysShown);

    requestAnimationFrame(tick);
  }

  var userMoved=false;
  if(controls) controls.addEventListener('start', function(){ userMoved=true; tween=null; moveTok=runTok; });
  function onResize(){ W=Math.max(1,host.clientWidth); H=Math.max(1,host.clientHeight); renderer.setSize(W,H); if(HOOKS.resize) HOOKS.resize(W,H); var a=W/H;
    camera.aspect=a;
    if(itemFrameHeight||itemFrameWidth) frameItem(itemFrameHeight,itemFrameWidth);
    if(!userMoved && !tween) setZ(STAGECAM[stage].z*fit());
    camera.updateProjectionMatrix(); }
  setTimeout(onResize,60); setTimeout(onResize,600);
  if(window.ResizeObserver) new ResizeObserver(onResize).observe(host); else window.addEventListener('resize',onResize);

  if(ENV) scene.traverse(function(o){ var m=o.material; if(!m) return; (Array.isArray(m)?m:[m]).forEach(function(mm){ if(mm.isMeshStandardMaterial) mm.envMapIntensity=mm.roughness<.45?.8:.45; }); });
  if(HOOKS.ready) HOOKS.ready({renderer:renderer,scene:scene,camera:camera,tier:TIER});
  requestAnimationFrame(tick);
  return {cueStep:cueStep,selectChain:selectChain,resetTourEvents:resetTourEvents, frameItem:frameItem, focusItem:focusItem, itemMarker:itemMarker, onStage:onStage, focus:focus, setAuto:setAuto, syncBurst:syncBurst, refresh:function(){ refreshLabels(); drawScreen(); }};
}

try{
  if(!THREE) throw new Error('three missing');
  W3=initWorld();
}catch(err){
  $('nogl').hidden=false; $('btn-tour').hidden=true; $('btn-reset').hidden=true;
  if(window.console) console.warn(err);
}
})();

}
