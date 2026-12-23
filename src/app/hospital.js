/* People, Pumps, Pills: Levata healthcare 3D experience.
   Application logic (story, UI, simulation, procedural hospital scene). Built on the Stuck to Scaled engine.
   THREE is passed in (three r160 + addons); HOOKS connect the render pipeline. */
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
var IMG='https://images.aidc.barcodesinc.com/EloquaImages/clients/BarcodesInc/', WEB='https://images.aidc.barcodesinc.com/Web/BarcodesInc/';
var SETTINGS = {
  assets: {
    logo: IMG+'%7Be6158d51-0d82-4ecf-b541-65699597b337%7D_Levata_Logo_GRD_WHT_RGB.png'
  },
  /* Device images from the Eloqua image library; shop links from the healthcare landing page. */
  products: {
    hc50: 'https://images.go.levata.com/EloquaImages/clients/BarcodesInc/%7B1747d1f1-e2e9-4f97-8228-15f64678040d%7D_Zebra_HC50.png',
    tc53e: 'https://images.go.levata.com/EloquaImages/clients/BarcodesInc/%7Ba96ded8a-10cf-41da-9bff-49f1d3155257%7D_tc53-e-transparent.png',
    tc501: 'https://images.go.levata.com/EloquaImages/clients/BarcodesInc/%7B08003b6a-c676-40a1-9b63-cc7b4b654d4c%7D_tc501.png',
    ds8288: 'https://images.go.levata.com/EloquaImages/clients/BarcodesInc/%7B908afc71-f9d6-428b-9cf9-93c82430984f%7D_400x400_Zebra_DS8288-HC.png',
    ds8208: 'https://images.go.levata.com/EloquaImages/clients/BarcodesInc/%7B433140ec-67af-4008-a471-886a3b5114a4%7D_ds8208-hc-photography-website-render-utility-back-right-400-transparent.png',
    ds55: 'https://images.go.levata.com/EloquaImages/clients/BarcodesInc/%7Bc58dfd0d-74e4-4c1b-b12e-948dcaa526dd%7D_400x400-Zebra-HC_0003_ds55-labs-presentation-mount-photography-website-right-3x2-3600.png',
    zd411: 'https://images.go.levata.com/EloquaImages/clients/BarcodesInc/%7Bf4b5ba04-3cb5-49bc-892a-9c680fc09336%7D_400x400_Zebra_ZD411-HC.png',
    zq610: 'https://images.go.levata.com/EloquaImages/clients/BarcodesInc/%7B99ef16dd-eab0-4e11-b39e-1a006ee48e43%7D_400x400-Zebra-HC_0007_zq610-plus-hc-front-photography-website-3x2-3600x2400.png',
    omniband: 'https://images.go.levata.com/EloquaImages/clients/BarcodesInc/%7B22bda1e7-c75c-472f-ad60-eb0e10b00cae%7D_400x400-Zebra-HC_0001_omniband-wristband-photography-website-4x3-800.jpg.imgw.1200.1200.png',
    tc22r: 'https://images.go.levata.com/EloquaImages/clients/BarcodesInc/%7B0911c4df-5f8c-48b5-9061-961ad7191d0e%7D_TC22R-v2-transparent.png',
    rfd40: 'https://images.go.levata.com/EloquaImages/clients/BarcodesInc/%7Bbe5a70c6-28c5-427f-abce-9901f02bb6a5%7D_Zebra_RFD40.png',
    fxr90: 'https://images.go.levata.com/EloquaImages/clients/BarcodesInc/%7B59d6fa70-711d-44d0-b94e-fe8e4a96934e%7D_4e4cb0c0a0b34e368a62b456ec7b720e.jpg.zoom.jpg',
    zt411r: 'https://images.go.levata.com/EloquaImages/clients/BarcodesInc/%7Ba2d0be82-ece1-4dc7-adaf-3c3aaefe44c2%7D_Zebra_ZT411.png',
    rfidlabels: 'https://images.go.levata.com/EloquaImages/clients/BarcodesInc/%7Ba1e097ba-1bad-496f-9155-f1969d4cd78c%7D_ARC_Certified_RFID_Labels.png',
    hc501: 'https://images.go.levata.com/EloquaImages/clients/BarcodesInc/%7B7a63a319-3a55-498a-ba18-7e70e3aa671b%7D_Front_of_HC501_Healthcare_Mobile_Computer__-_319_x_319.png',
    kc401: 'https://images.go.levata.com/EloquaImages/clients/BarcodesInc/%7B02af9adf-e60b-428d-878d-20d7c3c255a5%7D_Front_Back_of_KC401_Kiosk_Computer_with_Scanner_400x400.png',
    et401: 'https://images.go.levata.com/EloquaImages/clients/BarcodesInc/%7B99c22e10-7619-4b56-b56b-cbf6e0e56621%7D_Zebra_ET401.png'
  },
  shop: {
    hc50:'https://www.barcodesinc.com/zebra/hc50.htm', tc53e:'https://www.barcodesinc.com/zebra/tc53e.htm', ds8288:'https://www.barcodesinc.com/zebra/ds8288.htm',
    ds55:'https://www.barcodesinc.com/zebra/ds5502-lb.htm', zq610:'https://www.barcodesinc.com/zebra/zq610-plus-hc.htm', omniband:'https://www.barcodesinc.com/zebra/omniband.htm'
  },
  /* Application photos shown at the top of zone cards (Eloqua image library). */
  photos: {
    bedscan: 'https://images.go.levata.com/EloquaImages/clients/BarcodesInc/%7B5f69be70-1baa-4ec1-9989-3f597e854b64%7D_HC201_Healthcare_Scanning_Patient_Wristband.jpeg',
    vial: 'https://images.go.levata.com/EloquaImages/clients/BarcodesInc/%7B370bbb2a-2363-4f2c-a2eb-daacd2c3657f%7D_Nurse_uses_an_HC501_to_scan_a_vial.jpeg',
    pump: 'https://images.go.levata.com/EloquaImages/clients/BarcodesInc/%7Bd036bcc0-97e5-4728-93c5-ae8f769c7867%7D_Nurse_infusion_pump.jpeg',
    carts: 'https://images.go.levata.com/EloquaImages/clients/BarcodesInc/%7Bcecbeb13-2639-4377-8b3a-5387cbc5b06d%7D_Healthcare_crash_carts.jpeg',
    label: 'https://images.go.levata.com/EloquaImages/clients/BarcodesInc/%7Bb7835060-7e21-4d9d-bfd0-90d797f5e42a%7D_Healthcare_Specimen_Label_Application_ZD611t-HC.jpeg',
    kiosk: 'https://images.go.levata.com/EloquaImages/clients/BarcodesInc/%7Bf585e450-0230-4292-afd3-acc97cfddc65%7D_Healthcare_Zebra_KC401_Kiosk_mounted.jpeg',
    mobility: 'https://images.go.levata.com/EloquaImages/clients/BarcodesInc/%7B3b344c35-3f71-4e4a-9aaa-7e275837ac63%7D_clinical_mobility_2_hc50.jpeg'
  },
  /* Gated asset: the Levata Healthcare Solution Brief already in File Storage. */
  briefUrl: WEB+'{bf47c133-3494-4959-b49a-dfaf18bdf09d}_LEVATA_Healthcare_Solution_Brief_3.4.26.pdf',
  linecardUrl: WEB+'{3a8a953e-78e4-42ca-8446-710519d01598}_Levata_Healthcare_Linecard_3.4.26.pdf',
  /* Booking link for a healthcare specialist. Empty = the form collects the request instead. */
  bookingUrl: '',
  privacyUrl: 'https://www.levata.com/privacy-policy',
  /* Eloqua form: build a blank Eloqua form whose field HTML names match "fields", then fill in formName. */
  eloqua: {
    action: 'https://s365128.t.eloqua.com/e/f2', siteId: '365128', formName: '',
    fields: { firstName:'firstName', company:'company', email:'emailAddress',
              ask:'hcRequest', stage:'hcWorkflow', maxStage:'hcWorkflowsViewed',
              zones:'hcZonesOpened', dwell:'hcDwell', tour:'hcTour', breakIt:'hcScanPointOff',
              utmSource:'utm_source', utmMedium:'utm_medium', utmCampaign:'utm_campaign', utmContent:'utm_content', channel:'hcChannel' }
  },
  campaign: 'hc-people-pumps-pills',
  showPlaceholders: true,     /* set false at launch to hide modules still missing inputs */
  showCaptureSummary: false,  /* true shows visitors the engagement data captured (internal demo only) */
  introOnLoad: false          /* false opens straight on the Supply chain side with the scene running; true shows the side chooser first (a kiosk always shows it) */
};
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
var A = SETTINGS.assets;

/* =============================== CONTENT =============================== */
var NAMES = ['Supply chain','Clinical floor'];
var KEYS = ['supply','clinical'];
var CONTENT = [
 { eyebrow:'Supply chain side, RFID', title:'Count it <em>without the walk.</em>',
   lede:'Pumps, supplies and medication trays are counted by people walking the unit. <b>RFID tags and readers do the counting,</b> so supply chain, biomed and pharmacy work from what is actually there.',
   installed:['RFID tags on mobile equipment','Fixed readers at doorways and storage','Handheld RFID for supply bins','RFID tray check in pharmacy'],
   blockhead:'Where the count goes wrong',
   blockers:[['01','Holding on to equipment','When equipment is hard to find, units keep it close. Visibility makes sharing safe again.'],
             ['02','Buying what you already own','A shortage is often misplaced equipment. An accurate count comes before the next order.'],
             ['03','Manual tray and bin checks','Checking item by item takes pharmacy and supply time and invites misses.']],
   delivers:[['Facility assessment','Walk the unit, map the gaps'],['Deployment and staging','Configured before it arrives'],['Device management','Monitored, updated, supported'],['Media and RFID programs','Wristbands, labels and tags that scan']],
   stats:[['56 min','Weekly time each clinician spent searching for equipment at Hull University Teaching Hospitals before RFID tracking'],['88,000','Staff hours a year Hull reports saving since']],
   gateP:'How Levata approaches RFID for hospital equipment, supplies and pharmacy.',
   src:'Equipment room, doorways and pharmacy',
   cross:['Across the hall','The same Levata team equips the clinical floor: wristbands, healthcare handhelds and bedside scanning.','See the clinical floor'] },
 { eyebrow:'Clinical floor, clinical mobility', title:'Right patient, <em>right medication.</em>',
   lede:'Care slows down when identity and medication are checked by asking, typing and re-typing. <b>A badge tap and a scan from the clinical handheld do the checking,</b> so clinicians can stay with the patient.',
   installed:['Wristband printing at admission','Badge tap sign-on at shared workstations','Healthcare handhelds at the bedside','Bedside medication scanning'],
   blockhead:'Where bedside checks break down',
   blockers:[['01','Wristbands and labels that will not scan','A smudged band or label pushes staff back to manual checks. Printer and media matter as much as the scanner.'],
             ['02','Shared devices, slow sign-on','When signing on is slow, workarounds follow. A badge tap keeps each action tied to the person who took it.'],
             ['03','Devices not built for clinical use','Consumer phones are not made for disinfectants, long shifts or constant scanning. Healthcare devices are.']],
   delivers:[['Facility assessment','Walk the unit, map the gaps'],['Deployment and staging','Configured before it arrives'],['Device management','Monitored, updated, supported'],['Media and RFID programs','Wristbands, labels and tags that scan']],
   stats:[['73%','Hospitals that improved medication administration and report fewer medication errors'],['66%','Hospitals that improved patient admission and cut wait times']],
   gateP:'How Levata approaches patient identification, clinical mobility and bedside medication checks.',
   src:'Admission, station and bedside',
   cross:['Across the hall','The same Levata team keeps the supply side counted: RFID for equipment, supply bins and pharmacy trays.','See the supply chain side'] }
];
var GATE={h:'Get the healthcare solution brief.', meet:'Talk to a healthcare specialist', inside:'The Levata Healthcare Solution Brief and the healthcare product linecard.'};
var ZK = ['admit','hall','room','pharm','supply','sys'];
var ZNAME = {admit:'Admissions', hall:'Nurse station and corridor', room:'Patient room', pharm:'Pharmacy', supply:'Equipment and supply room', sys:'Systems of record'};
var ZSHORT = {admit:'Admissions', hall:'Station', room:'Patient room', pharm:'Pharmacy', supply:'Equipment'};
/* which zones take part in each workflow */
var ZUSE = [{supply:1,hall:1,room:1,pharm:1},{admit:1,hall:1,room:1}];
/* zone card copy: one entry per workflow, d = default when the zone is not part of the current workflow */
var ZCOPY = {
 admit:{1:['Identity starts at the front desk.','A wristband is printed with the patient\u2019s barcode at admission. Every later step can confirm the right patient with a scan.'],
        d:['Where the wristband is issued.','Admissions prints the barcode wristband that the bedside scans depend on. See it on the Clinical floor side.']},
 hall:{0:['Doorways record where equipment went.','Fixed readers capture the tag as tagged equipment passes. The location updates as a last-seen room: a starting point for the search, not a guarantee.'],
       1:['A badge tap opens the right record.','Clinicians tap a badge to sign on to shared workstations and handhelds, so time goes to the patient instead of passwords.']},
 room:{0:['The pump at the bedside is accounted for.','A tagged pump in use shows as in use in this room, so no one counts it as missing or available.'],
       1:['Match patient, medication and order.','With one healthcare handheld the nurse scans the wristband, then the medication. The application checks both against the order before the dose is recorded.']},
 pharm:{0:['Check the whole tray in one read.','Tagged medications are read together at a tray station. The application compares the read to the kit list and flags what is missing.'],
        d:['Where medication is prepared.','Pharmacy checks trays and labels medication before it reaches the unit. See the tray check on the Supply chain side.']},
 supply:{0:['Know what is ready before anyone goes looking.','Tagged pumps are read where they are stored, and supply bins are scanned as they are restocked, so counts come from the room, not from a walk around the unit.'],
         d:['Clean equipment and supplies.','Pumps and supply bins are stored here. See how they are tracked on the Supply chain side.']},
 sys:{0:['One view of equipment, supplies and trays.','Stored, in use, last seen and tray results arrive as events, so supply chain, biomed and pharmacy work from the same record.'],
      1:['Identity and medication checks on the record.','Wristband issue, sign-on and bedside scans arrive as events, so each check is documented when it happens.']}
};
function zcopy(k){ var z=ZCOPY[k]; return z[stage]||z.d||z[0]; }
var ZINST = {
 admit:{d:'Wristband printer at the desk'},
 hall:{0:'Fixed RFID readers above the doorways',1:'Badge reader on the shared workstation'},
 room:{0:'RFID tag on the infusion pump',1:'Healthcare handheld, wristband, door kiosk'},
 pharm:{d:'RFID tray station, label printer'},
 supply:{0:'Fixed RFID reader, tagged pumps, bin labels',d:'Tagged pumps, labeled bins'},
 sys:{d:'Event feed from each scan point'}
};
function zinst(k){ var z=ZINST[k]; return z[stage]||z.d; }
var SLABEL = {live:'Live', idle:'Not in this view', offline:'Offline', partial:'Has gaps'};
/* one short tour per side; each ends with a look across the hall at the other side */
var TOURS = [
 [{s:0,f:'supply',k:'Supply chain, equipment room',h:'Know what is ready before anyone goes looking.',p:'Tagged infusion pumps are read where they are stored, and supply bins are read as they are restocked, so counts come from the room, not from a walk around the unit.',d:10},
  {s:0,f:'door',k:'Supply chain, on the move',h:'Each doorway records where equipment went.',p:'Fixed readers capture the tag as a pump passes. The location updates as a last-seen room: a starting point for the search, not a guarantee.',d:11},
  {s:0,f:'pharm',k:'Supply chain, pharmacy',h:'Check the whole tray in one read.',p:'The pharmacist slides a tray of tagged medications into the station and it is read in one pass. Watch for the gap: the application compares the read to the kit list and flags the missing item.',d:12},
  {s:0,f:'sys',k:'Supply chain, one record',h:'Find it from the screen, not the stairwell.',p:'Stored, in use, last seen and tray results come together in one view for supply chain, biomed and pharmacy.',d:10},
  {s:0,f:'all',k:'Across the hall',h:'The same team equips the clinical floor.',p:'RFID keeps the supply side counted. On the clinical floor, Levata supplies the wristbands, healthcare handhelds and bedside scanning. Cross the hall to see it, or get the solution brief.',d:10,cta:true}],
 [{s:1,f:'admit',k:'Clinical floor, admission',h:'Identity starts with the wristband.',p:'Watch the desk: the wristband prints with the patient\u2019s barcode and goes straight onto the wrist. Every later step can confirm the right patient with a scan instead of a question.',d:12},
  {s:1,f:'station',k:'Clinical floor, sign-on',h:'A badge tap opens the right record.',p:'The nurse walks up to a shared workstation and taps her badge. It signs her on, and it locks again when she walks away, so time goes to the patient instead of passwords.',d:10},
  {s:1,f:'roomHero',k:'Clinical floor, bedside',h:'The handheld confirms the patient.',p:'The nurse scans the wristband with a healthcare mobile computer. The screen turns green when the application confirms the patient against the record.',d:10},
  {s:1,f:'roomMed',k:'Clinical floor, medication',h:'Then it checks the medication.',p:'With the same handheld, the nurse scans the medication. The application checks patient and medication against the order before the dose is recorded.',d:10},
  {s:1,f:'all',k:'Across the hall',h:'The same team counts the supply side.',p:'Clinical mobility covers the bedside. In the equipment room and pharmacy, Levata uses RFID to keep pumps, supplies and medication trays counted. Cross the hall to see it, or get the solution brief.',d:10,cta:true}]
];
var TOUR = TOURS[0], toured=[false,false];

/* =============================== STATE =============================== */
var stage=0, maxStage=0, dwell=[0,0], seen=[true,false], zonesOpened={}, openZone=null, sawTour=false, askedFor=null;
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
  $('g-h').textContent=GATE.h; $('g-p').textContent=c.gateP; $('g-meet').textContent=GATE.meet; $('g-inside').textContent=GATE.inside;
  $('hud-stage').textContent=NAMES[stage]; $('log-src').textContent=c.src;
  for(var i=0;i<2;i++) $('s'+i).setAttribute('aria-pressed', i===stage?'true':'false');
  $('now-k').textContent = 'What you are seeing, '+NAMES[stage];
  $('now-t').textContent = NOW[stage];
  var x=$('c-cross'); if(x){ x.innerHTML='<b>'+c.cross[0]+'</b><span>'+c.cross[1]+'</span><button class="bbtn" type="button" id="c-cross-b">'+c.cross[2]+' &rsaquo;</button>'; }
  renderSOR(); renderBreak(); renderGear();
}
var NOW=[
 'Tagged pumps are read in the equipment room and at each doorway they pass, supply bins are read as they are restocked, and pharmacy reads a full medication tray at once. Each moving dot is a simulated read on its way to the record.',
 'A wristband is printed at admission, a nurse taps a badge to sign on, and at the bedside one handheld scans the wristband, then the medication. Each moving dot is a simulated event on its way to the clinical systems.'
];
var SOR=[
 {t:'Systems of record',s:'Streaming',big:'RFID reads',sub:'Simulated equipment, supply and tray reads'},
 {t:'Clinical systems',s:'Streaming',big:'Bedside',sub:'Simulated identity and medication events'}
];
/* ---- switch a scan point off and watch the record fall behind ---- */
var BRK=[
 {k:'store',s:0,label:'Equipment room reader',zone:'supply'},
 {k:'door',s:0,label:'Doorway readers',zone:'hall'},
 {k:'tray',s:0,label:'Pharmacy tray check',zone:'pharm'},
 {k:'sso',s:1,label:'Badge tap sign-on',zone:'hall'},
 {k:'wrist',s:1,label:'Bedside wristband scan',zone:'room'},
 {k:'bcma',s:1,label:'Bedside medication scan',zone:'room'}
];
var OFF={}, MISSED={}, triedBreak=false;
function resetBreak(){ BRK.forEach(function(b){ OFF[b.k]=false; MISSED[b.k]=0; }); }
resetBreak();
function stageBrk(){ return BRK.filter(function(b){ return b.s===stage; }); }
function anyOff(){ return stageBrk().some(function(b){ return OFF[b.k]; }); }
function zst(k){
  if(k==='sys') return anyOff()?'partial':'live';
  if(!ZUSE[stage][k]) return 'idle';
  var off=stageBrk().some(function(b){ return b.zone===k && OFF[b.k]; });
  return off?'offline':'live';
}
function renderBreak(){
  $('brk-s').textContent='See what the record loses when one scan point is missing.';
  $('brk-b').innerHTML=stageBrk().map(function(x){
    return '<button class="sw" type="button" data-k="'+x.k+'" aria-pressed="'+(OFF[x.k]?'true':'false')+'"><span>'+x.label+'</span><b>'+(OFF[x.k]?'Off':'On')+'</b></button>'; }).join('');
}
$('brk-b').addEventListener('click', function(e){
  var btn=e.target.closest && e.target.closest('.sw'); if(!btn) return;
  if(tourOn) stopTour();
  var k=btn.getAttribute('data-k'); OFF[k]=!OFF[k]; triedBreak=true;
  if(!OFF[k]) MISSED[k]=0;
  track('scan_point',{point:k,off:OFF[k]});
  renderBreak(); renderSOR(); if(W3) W3.refresh();
});
var BNOTE={
 wrist:['bedside check done by eye, with no scan on the record','bedside checks done by eye, with no scan on the record','Bedside checks are done by eye, with no scan on the record'],
 sso:['sign-on typed by hand at a shared workstation','sign-ons typed by hand at a shared workstation','Clinicians type each sign-on by hand'],
 door:['equipment move with no location update','equipment moves with no location update','Equipment moves without a location update'],
 store:['storage read missed, so the available count is going stale','storage reads missed, so the available count is going stale','The available count is going stale'],
 bcma:['dose charted with no scan to match patient and order','doses charted with no scan to match patient and order','Doses are charted with no scan to match patient and order'],
 tray:['tray checked by hand, item by item','trays checked by hand, item by item','Trays are checked by hand, item by item']
};
function breakNote(){
  return stageBrk().filter(function(b){ return OFF[b.k]; }).map(function(b){ var n=MISSED[b.k], t=BNOTE[b.k]; return n ? n+' '+(n===1?t[0]:t[1]) : t[2]; });
}
function renderSOR(){
  var c=SOR[stage], el=$('sor');
  el.classList.add('live');
  $('sor-t').textContent=c.t; $('sor-s').textContent=anyOff()?'Has gaps':c.s; $('sor-big').textContent=c.big; $('sor-sub').textContent=c.sub;
  $('sor-rows').innerHTML=['admit','hall','room','pharm','supply'].map(function(k){ var st=zst(k); return '<li><span>'+ZNAME[k]+'</span><span class="pill '+st+'">'+SLABEL[st]+'</span></li>'; }).join('');
  $('chip-sys').className='chip'+(anyOff()?' warn':'');
}
function tickSOR(){
  $('sor-n').textContent=fmt(inSysShown);
  var parts=breakNote();
  if(parts.length){
    $('sor-w').textContent=parts.length+' scan point'+(parts.length>1?'s':'')+' off, the record is falling behind';
    $('now').classList.add('alert'); $('now-k').textContent='What happens without the scan';
    $('now-t').textContent=parts.join('. ')+'. Switching it back on restores new events. What was missed still has to be caught up by hand.';
    $('brk-note').hidden=false; $('brk-note').textContent='The wall monitor and this panel now show that area as Offline.';
    return;
  } else if($('now').classList.contains('alert')){ $('now').classList.remove('alert'); $('now-k').textContent='What you are seeing, '+NAMES[stage]; $('now-t').textContent=NOW[stage]; $('brk-note').hidden=true; }
  $('sor-w').textContent = 'Every scan point on this side is reporting';
}
function setStage(i, fromTour){
  var prev=stage; stage=i; maxStage=Math.max(maxStage,i); seen[i]=true;
  if(i!==prev){ captured=0; inSys=0; inSysShown=0; resetBreak(); $('log-rows').innerHTML=''; }
  renderRail();
  if(i!==prev){ showBanner(i); track('stage',{stage:KEYS[i]}); try{ history.replaceState(null,'',location.pathname+location.search+'#'+KEYS[i]); }catch(e){} }
  if(W3) W3.onStage(i, fromTour);
  if(!fromTour && openZone) showZone(openZone);
  $('g-body').hidden=true; $('g-done').hidden=true;
}

/* =============================== CARD =============================== */
var VID={src:'',poster:'',t:0}, ZVID={};
function setCardImg(src){ setCardMedia(src,null); }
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
/* ---------- devices: images and shop links from the Levata healthcare landing page ---------- */
var PROD={
  hc501:{n:'Zebra HC501',r:'Healthcare mobile computer'},
  hc50:{n:'Zebra HC50',r:'Thin, light healthcare mobile computer'},
  tc53e:{n:'Zebra TC53e-HC',r:'Disinfectant-ready clinical mobile computer'},
  tc501:{n:'Zebra TC501',r:'Mobile computer for clinical and support teams'},
  ds8288:{n:'Zebra DS8288-HC',r:'Handheld and hands-free healthcare scanner'},
  ds8208:{n:'Zebra DS8208-HC',r:'Corded healthcare scanner'},
  ds55:{n:'Zebra DS55 Series Labs',r:'Fixed mount scanner for labs and pharmacy'},
  zd411:{n:'Zebra ZD411-HC',r:'2-inch healthcare desktop label printer'},
  zq610:{n:'Zebra ZQ610 Plus-HC',r:'Mobile wristband and label printer'},
  omniband:{n:'Zebra OmniBand',r:'Patient wristbands'},
  tc22r:{n:'Zebra TC22R',r:'Handheld RFID reader'},
  rfd40:{n:'Zebra RFD40-M',r:'RFID sled for a mobile computer'},
  fxr90:{n:'Zebra FXR90',r:'Fixed RFID reader'},
  zt411r:{n:'Zebra ZT411 RFID',r:'RFID printer and encoder'},
  rfidlabels:{n:'Zebra RFID labels',r:'Tags for equipment and supplies'},
  kc401:{n:'Zebra KC401',r:'Kiosk computer for self-service check-in'},
  et401:{n:'Zebra ET401',r:'Tablet for patient experience and rounding'},
  rfidTray:{n:'RFID tray station',r:'Reads a full medication tray at once',g:'RFID'},
  sso:{n:'Badge tap sign-on',r:'Single sign-on for shared devices',g:'SSO'}
};
function prodHTML(k,extra){ var p=PROD[k], src=SETTINGS.products[k], url=SETTINGS.shop[k];
  var pic = p.g ? '<span class="phbox gen">'+p.g+'</span>' : has(src) ? '<img src="'+src+'" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'">' : (phOn()?'<span class="phbox">IMAGE NEEDED</span>':'');
  var name = has(url) ? '<a href="'+withUtm(url,'device-'+k)+'" target="_blank" rel="noopener">'+p.n+'</a>' : p.n;
  return '<div class="prod">'+pic+'<div><b>'+name+(extra?'<em>'+extra+'</em>':'')+'</b><span>'+p.r+'</span></div></div>'; }
function setProd(list){ var el=$('card-prod'); var h=(list||[]).map(function(k){return prodHTML(k);}).join(''); el.innerHTML=h; el.hidden=!h; }
var ZPROD={admit:{1:['zq610','omniband','kc401'],d:['zq610','omniband']}, hall:{0:['fxr90','rfidlabels'],1:['sso','hc50']}, room:{0:['rfidlabels','fxr90'],1:['hc501','hc50','ds8288','omniband']},
           pharm:{0:['rfidTray','ds8288','zt411r'],d:['ds8288','zd411']}, supply:{0:['fxr90','tc22r','rfd40','rfidlabels'],d:['rfidlabels']}, sys:{d:[]}};
function zprod(k){ var z=ZPROD[k]; return z[stage]||z.d||[]; }
var PH=SETTINGS.photos;
var ZIMG={hall:{1:PH.mobility}, room:{0:PH.pump,1:PH.bedscan}, pharm:{0:PH.label}, supply:{0:PH.carts}};
function zimg(k){ var z=ZIMG[k]; return (z&&z[stage])||null; }
var GEAR=[['fxr90','tc22r','rfd40','rfidlabels','zt411r'],['hc501','hc50','ds8288','zd411','zq610','omniband','kc401']];
function renderGear(){ var el=$('c-gear'); if(!el) return; el.innerHTML=GEAR[stage].map(function(g){ return prodHTML(g); }).join(''); }
var HW={
 wb:{label:'Wristband printer',k:'Admissions, the hardware',h:'Wristband printing at the desk',
   p:'A compact printer at the admissions desk prints the barcode wristband on demand. A band that scans the first time at the bedside starts here, with the right printer and the right band.',
   i:'Mobile wristband printer and wristbands',prod:['zq610','omniband']},
 sso:{label:'Badge reader',k:'Shared workstation, the hardware',h:'Badge tap sign-on',
   p:'A reader on the workstation lets a clinician sign on with a badge tap. The same badge can unlock shared handhelds, so every scan is tied to the person who made it.',
   i:'Badge readers on workstations and shared devices',prod:['sso','ds8288','hc50']},
 kiosk:{label:'Room kiosk',k:'Patient room door, the hardware',h:'A kiosk computer at the door',
   p:'A mounted kiosk computer outside the room shows room status at a glance. With its built-in scanner, staff can scan a badge on the way in, and the same device can serve check-in at admissions.',
   i:'Wall-mounted kiosk computer with scanner',prod:['kc401','et401']},
 door:{label:'Doorway reader',k:'Corridor, the hardware',h:'Fixed RFID readers at doorways',
   p:'A reader above the door captures the tag on equipment as it passes, without anyone stopping to scan. Each read updates the last-seen room.',
   i:'Fixed reader and antennas above each doorway',prod:['fxr90','rfidlabels']},
 tag:{label:'Tagged pumps',k:'Equipment room, the hardware',h:'RFID tags on mobile equipment',
   p:'Each pump carries a tag sized and placed for the equipment it sits on. A reader in the room keeps the available count current between uses.',
   i:'Asset tags plus one room reader',prod:['rfidlabels','fxr90','tc22r']},
 tray:{label:'Tray station',k:'Pharmacy, the hardware',h:'RFID medication tray station',
   p:'A tray of tagged medications is placed in the station and read in one pass. The application compares what was read to the kit list.',
   i:'RFID tray station on the pharmacy bench',prod:['rfidTray','ds8288']},
 lbl:{label:'Label printer',k:'Pharmacy, the hardware',h:'Medication label printing',
   p:'Labels printed in pharmacy have to scan at the bedside. Matching printer, label material and scanner is part of the work.',
   i:'Healthcare label printer',prod:['zd411','zt411r']}
};
function cardBase(){ $('card-zc').hidden=true; $('card-inst').hidden=false; $('tnav').hidden=true; $('thint').hidden=true; $('card-bar').hidden=true; setCardImg(null); $('card').hidden=false; $('now').hidden=true; }
function showHW(k){
  var h=HW[k]; openZone=null; zonesOpened[h.label]=true;
  $('card-k').textContent=h.k; $('card-h').textContent=h.h; $('card-p').textContent=h.p; $('card-i').textContent=h.i;
  cardBase(); setProd(h.prod); track('device_open',{device:k});
}
function showDevice(){
  openZone=null; zonesOpened['Clinical handheld']=true;
  $('card-k').textContent='Bedside, the device';
  $('card-h').textContent='Healthcare mobile computers';
  $('card-p').textContent='One device for scanning, secure messaging and the clinical applications. Built for disinfectants and full shifts, and configured by Levata before it reaches the unit.';
  $('card-i').textContent='Clinical handheld carried by the nurse';
  cardBase(); setCardImg(PH.mobility); setProd(['hc501','hc50','tc53e']); track('device_open',{device:'handheld'});
}
$('hh').addEventListener('click', function(){ if(tourOn) stopTour(); showDevice(); });
function showZone(k){
  openZone=k; zonesOpened[ZNAME[k]]=true;
  var t=zcopy(k);
  $('card-k').textContent=ZNAME[k]+', '+NAMES[stage];
  $('card-h').textContent=t[0]; $('card-p').textContent=t[1];
  $('card-i').textContent=zinst(k);
  cardBase(); setCardImg(zimg(k)); setProd(zprod(k)); track('zone_open',{zone:k});
}
function showTourCard(step, n){
  $('card-zc').hidden=true; setProd([]);
  $('card-k').textContent='Guided tour, step '+(n+1)+' of '+TOUR.length+', '+step.k;
  $('card-h').textContent=step.h; $('card-p').textContent=step.p;
  $('card-inst').hidden=true;
  $('tnav').hidden=false; $('thint').hidden=false; $('card-bar').hidden=!tourAuto;
  $('t-prev').disabled = n===0;
  $('t-next').innerHTML = n===TOUR.length-1 ? (toured[1-stage] ? 'Finish' : 'Cross the hall &rsaquo;') : 'Next &rsaquo;';
  $('t-auto').setAttribute('aria-pressed', tourAuto?'true':'false'); $('t-auto').textContent = tourAuto?'Pause autoplay':'Autoplay';
  $('t-dots').innerHTML = TOUR.map(function(_,i){ return '<i'+(i===n?' class="on"':'')+'></i>'; }).join('');
  setCardImg(null);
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
  TOUR=TOURS[stage]; toured[stage]=true; goStep(0);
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
    if(!toured[1-stage] && !fromAutoplay){ var o=1-stage; track('tour_cross',{to:KEYS[o]}); setStage(o,true); TOUR=TOURS[o]; toured[o]=true; goStep(0); return; }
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

for(var si=0;si<2;si++){ (function(i){ $('s'+i).addEventListener('click', function(){ if(tourOn) stopTour(); setStage(i,false); }); })(si); }
document.addEventListener('keydown', function(e){
  if(e.target && /input|textarea/i.test(e.target.tagName)) return;
  if(tourOn){
    if(e.key==='ArrowRight'){ nextStep(); return; }
    if(e.key==='ArrowLeft'){ if(tourIdx>0) goStep(tourIdx-1); return; }
    if(e.key==='Escape'){ stopTour(); return; }
  }
  if(e.key==='1'||e.key==='2'){ if(tourOn) stopTour(); setStage(+e.key-1,false); }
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
var gateDone=false;
try{ gateDone = localStorage.getItem('hc3d_gate')==='1'; }catch(e){}
function isBrief(w){ return /brief/i.test(w||''); }
function openGate(what){
  askedFor=what;
  track('gate_open',{ask:what});
  if(gateDone && isBrief(what) && has(SETTINGS.briefUrl)){ window.open(SETTINGS.briefUrl, '_blank', 'noopener'); return; }
  $('g-done').hidden=true; $('g-body').hidden=false; $('g-err').hidden=true;
  $('g-inside').textContent = isBrief(what) ? GATE.inside : 'Tell us where to reach you and a Levata healthcare specialist will follow up.';
  $('g-submit').textContent = isBrief(what) ? 'Send it' : 'Request a conversation';
  try{ $('g-first').focus({preventScroll:true}); }catch(e){}
}
function revealGate(what){
  railOpen(true);
  var g=$('gate'); setTimeout(function(){ try{ g.scrollIntoView({behavior:REDUCED?'auto':'smooth',block:'center'}); }catch(e){} }, 300);
  openGate(what);
}
function withUtm(u, content){
  if(!has(u)) return u; var s=u.indexOf('?')<0?'?':'&';
  return u + s + 'utm_source='+encodeURIComponent(QS.utm_source||'supply-room-to-bedside-experience')+'&utm_medium='+encodeURIComponent(QS.utm_medium||'web')+'&utm_campaign='+encodeURIComponent(QS.utm_campaign||SETTINGS.campaign)+'&utm_content='+encodeURIComponent(content);
}
function bookOrGate(){
  track('book_click',{stage:KEYS[stage]});
  if(has(SETTINGS.bookingUrl)){ window.open(withUtm(SETTINGS.bookingUrl,'booking'), '_blank', 'noopener'); return; }
  revealGate('Specialist conversation');
}
$('g-cta').addEventListener('click', function(){ openGate('Solution brief'); });
$('g-meet').addEventListener('click', bookOrGate);
(function(){
  $('g-legal').innerHTML = 'Levata will email you the solution brief and may follow up about your healthcare technology plans. '+
    (has(SETTINGS.privacyUrl) ? '<a href="'+SETTINGS.privacyUrl+'" target="_blank" rel="noopener">Privacy policy</a>' : '');
})();
function hiddenData(){
  var z=Object.keys(zonesOpened);
  return {
    ask: askedFor||'Solution brief', stage: NAMES[stage], maxStage: NAMES.filter(function(_,i){ return seen[i]; }).join('; '),
    zones: z.join('; '),
    dwell: dwell.map(function(s){return Math.round(s);}).join('/'),
    tour: sawTour?'yes':'no', breakIt: triedBreak?'yes':'no',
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
  if(!vis.first) err='Add your first name.'; else if(!vis.company) err='Add your organization.';
  else if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(vis.email)) err='Enter a valid work email, like name@hospital.org.';
  if(err){ $('g-err').textContent=err; $('g-err').hidden=false; return; }
  var sent = postToEloqua(vis);
  gateDone=true; try{ localStorage.setItem('hc3d_gate','1'); }catch(e2){}
  track('gate_submit',{ask:askedFor||'Solution brief', stage:KEYS[stage], connected:sent});
  $('g-body').hidden=true; $('g-done').hidden=false;
  $('g-thx').textContent = 'Thanks, '+vis.first+'.'+(isBrief(askedFor||'Solution brief') ? ' Your solution brief is ready.' : ' A Levata healthcare specialist will be in touch.');
  var acts='';
  if(has(SETTINGS.briefUrl)) acts+='<a class="a1" href="'+SETTINGS.briefUrl+'" target="_blank" rel="noopener">Open the solution brief</a>';
  if(has(SETTINGS.linecardUrl)) acts+='<a class="a2" href="'+SETTINGS.linecardUrl+'" target="_blank" rel="noopener">Open the product linecard</a>';
  if(has(SETTINGS.bookingUrl)) acts+='<a class="a2" href="'+withUtm(SETTINGS.bookingUrl,'thank-you')+'" target="_blank" rel="noopener">Talk to a healthcare specialist</a>';
  else if(phOn()) acts+=phBox('Talk to a specialist button','booking link in SETTINGS.bookingUrl');
  if(!sent && phOn()) acts+='<div class="ph" style="padding:10px 12px"><span class="ph-tag">NOT CONNECTED</span><div style="font-size:13px;color:var(--body)">This submission was not sent to Eloqua.</div><div class="ph-need">Needs: the Eloqua form name in SETTINGS.eloqua.formName</div></div>';
  $('g-acts').innerHTML=acts;
  $('g-summary').hidden=!SETTINGS.showCaptureSummary;
  var H=hiddenData();
  $('k-ask').textContent=H.ask; $('k-stage').textContent=H.stage; $('k-max').textContent=H.maxStage;
  $('k-zones').textContent=H.zones||'none yet';
  $('k-dwell').textContent=dwell.map(function(s){return Math.round(s)+'s';}).join(' / ');
  $('k-tour').textContent=sawTour?'Yes':'No'; $('k-brk').textContent=triedBreak?'Yes':'No';
  if(KIOSK) setTimeout(function(){ $('g-form').reset(); $('g-done').hidden=true; gateDone=false; }, 25000);
});

/* =============================== STAGE BANNER =============================== */
var bannerT=null;
function showBanner(i){
  var b=$('sbanner'); b.textContent=NAMES[i]+': '+['RFID keeps equipment, supplies and medication trays counted.','Wristband, badge and one handheld confirm the patient and the medication.'][i];
  b.classList.add('on'); clearTimeout(bannerT); bannerT=setTimeout(function(){ b.classList.remove('on'); }, 4500);
}

/* =============================== INTRO =============================== */
function closeOverlays(){ $('intro').hidden=true; }
function showIntro(){ if(!SETTINGS.introOnLoad && !KIOSK) return; $('intro').hidden=false; track('intro_view'); try{ $('i-tour').focus({preventScroll:true}); }catch(e){} }
function pickSide(i){ closeOverlays(); track('side_pick',{side:KEYS[i]}); if(stage!==i) setStage(i,true); startTour(false); }
$('i-tour').addEventListener('click', function(){ pickSide(0); });
$('i-clin').addEventListener('click', function(){ pickSide(1); });
$('i-explore').addEventListener('click', function(){ closeOverlays(); track('explore'); });
document.addEventListener('click', function(e){ var b=e.target.closest && e.target.closest('#c-cross-b'); if(!b) return; if(tourOn) stopTour(); track('cross',{to:KEYS[1-stage]}); setStage(1-stage,false); });
document.addEventListener('keydown', function(e){ if(e.key==='Escape' && !$('intro').hidden) closeOverlays(); });

/* =============================== LAYOUT =============================== */
var shellEl=document.querySelector('.shell'), stageBox=$('stage');
function fitStage(){
  var bar=document.querySelector('.bar'); if(bar) document.documentElement.style.setProperty('--barh', bar.offsetHeight+'px');
  var w=stageBox.clientWidth, h=stageBox.clientHeight;
  stageBox.classList.toggle('compact', w<1180 || h<760);
  stageBox.classList.toggle('tight', w<760 || h<520);
}
function railOpen(on){ shellEl.classList.toggle('rail-open',on); $('btn-rail').setAttribute('aria-expanded',on?'true':'false'); $('btn-rail').textContent=on?'Hide details':'Details'; }
$('btn-rail').addEventListener('click', function(){ railOpen(!shellEl.classList.contains('rail-open')); });
$('rail-x').addEventListener('click', function(){ railOpen(false); });
$('btn-pb').addEventListener('click', function(){ revealGate('Solution brief'); });
$('brk-h').addEventListener('click', function(){ if(!stageBox.classList.contains('compact')) return; var b=$('brk'); var o=!b.classList.contains('open'); b.classList.toggle('open',o); this.setAttribute('aria-expanded',o?'true':'false'); $('brk-car').innerHTML=o?'Hide &#9652;':'Show &#9662;'; });
document.addEventListener('keydown', function(e){ if(e.key==='Escape' && shellEl.classList.contains('rail-open')) railOpen(false); });
window.addEventListener('resize', fitStage);
if(window.ResizeObserver) new ResizeObserver(fitStage).observe(stageBox);
fitStage();
$('btn-pb').addEventListener('click', function(){ revealGate('Solution brief'); });

/* =============================== EVENT LOG =============================== */
function pushLog(t){ var r=$('log-rows'), d=document.createElement('div'); d.textContent=t; r.insertBefore(d,r.firstChild); while(r.children.length>8) r.removeChild(r.lastChild); }
$('logo').onerror=function(){ this.onerror=null; this.src=new URL('media/levata-logo-wht.png', document.baseURI).href; }; $('logo').src = A.logo;

renderRail();
/* deep links from emails and QR codes: #supply #clinical #tour #brief #talk (older #people #pumps #pills still work) */
(function(){
  var h=(QS.stage||QS.view||QS.side||(location.hash||'').replace('#','')).toLowerCase();
  var si={supply:0,pumps:0,clinical:1,people:1,pills:1}[h];
  if(si===1){ setTimeout(function(){ setStage(1,false); }, 300); }
  else if(si===0){ /* already the supply chain side */ }
  else if(h==='tour'){ setTimeout(function(){ startTour(false); }, 400); }
  else if(h==='brief'){ setTimeout(function(){ revealGate('Solution brief'); }, 300); }
  else if(h==='talk'){ setTimeout(bookOrGate, 300); }
  else showIntro();
})();

/* =====================================================================
   Explore (default), Tour (slim bar), Detail (one panel). Only one panel open at a time.
   ===================================================================== */
(function(){
  var stg=$('stage'), card=$('card'), rc=document.querySelector('.rightcol'), lower=document.querySelector('.lower'), vid=$('card-vid');
  var minimized=false, clipOn=false;
  /* tour bar extras: clip on request, minimize, resume pill */
  var clipBtn=document.createElement('button'); clipBtn.type='button'; clipBtn.className='t-clip'; clipBtn.id='t-clip'; clipBtn.setAttribute('aria-pressed','false'); clipBtn.textContent='▶ Watch clip';
  $('tnav').insertBefore(clipBtn, $('t-next'));
  var flow=document.createElement('div');flow.className='tour-flow';flow.setAttribute('aria-label','Illustrative integration: device captures the scan, application validates it, the record updates');
  flow.innerHTML='<small>Illustrative event flow</small><span>1 · Device captures scan</span><span>2 · App validates it</span><span>3 · Record updates</span>';$('tnav').before(flow);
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
    _showTourCard(step,n);flow.hidden=!!step.cta;flow.querySelectorAll('span').forEach(function(el){el.classList.remove('active');});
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
  if(log){ var why=document.createElement('p'); why.className='log-why'; why.textContent='Illustrative events that show the workflow. Not patient data.'; log.insertBefore(why, $('log-rows')); rc.appendChild(log); var lh=log.querySelector('.log-h span'); if(lh) lh.textContent='Simulated event log'; }
  $('sor').setAttribute('role','button'); $('sor').setAttribute('tabindex','0'); $('sor').setAttribute('aria-label','Simulated events. Open details');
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
  var target0=new V3(-9.5,1,-2.9);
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
  var shc=sun.shadow.camera; shc.left=-32; shc.right=32; shc.top=24; shc.bottom=-24; shc.near=1; shc.far=100;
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
  var aoTex=ctex(128,128,function(g,w,h){ g.shadowColor='rgba(0,0,0,0.7)'; g.shadowBlur=26; g.fillStyle='rgba(0,0,0,0.7)'; g.fillRect(30,30,w-60,h-60); });
  var poolTex=ctex(128,128,function(g,w,h){ var gr=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(.45,'rgba(255,255,255,.45)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(0,0,w,h); });
  /* radio field falloff: strong at the antenna, gone at the edge of read range */
  var falloffTex=ctex(4,128,function(g,w,h){ var gr=g.createLinearGradient(0,0,0,h); gr.addColorStop(0,'#fff'); gr.addColorStop(.55,'#555'); gr.addColorStop(1,'#000'); g.fillStyle=gr; g.fillRect(0,0,w,h); });
  falloffTex.colorSpace=THREE.NoColorSpace;
  function pool(x,z,w,d,col,o){ var m=new THREE.MeshBasicMaterial({map:poolTex,color:col||0xffffff,transparent:true,opacity:o||.12,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
    var p=new THREE.Mesh(new THREE.PlaneGeometry(w,d),m); p.rotation.x=-Math.PI/2; p.position.set(x,.013,z); p.renderOrder=1; scene.add(p); return p; }
  /* Levata asset plate, the way an integrator labels the hardware it installs */
  var levPlateTex=ctex(256,72,function(g,w,h){ var gr=g.createLinearGradient(0,0,w,0); gr.addColorStop(0,'#784dff'); gr.addColorStop(1,'#1f69ff'); g.fillStyle=gr; g.fillRect(0,0,w,h);
    g.fillStyle='#ffffff'; g.font='800 38px Inter, Arial, sans-serif'; g.textBaseline='middle'; g.textAlign='center'; g.fillText('levata',w/2,h/2-6);
    g.font='600 13px Inter, Arial, sans-serif'; g.fillStyle='rgba(255,255,255,.85)'; g.fillText('HEALTHCARE',w/2,h-12); });
  var levPlateMat=new THREE.MeshBasicMaterial({map:levPlateTex});
  function ao(w,d,x,z,o){ var m=new THREE.MeshBasicMaterial({map:aoTex,transparent:true,opacity:o||.6,depthWrite:false});
    var p=new THREE.Mesh(new THREE.PlaneGeometry(w,d),m); p.rotation.x=-Math.PI/2; p.position.set(x,.011,z); p.renderOrder=1; scene.add(p); return p; }
  /* softer light: a slightly lower, warmer key with a wide penumbra, so shadows read as daylight and ceiling panels, not a spotlight */
  /* a visitor's browser remembers whether ambient occlusion held up last time, so a laptop that dropped it does not try again on every visit */
  function aoMem(v){ try{ if(v===undefined) return window.localStorage.getItem('s2s-ao'); window.localStorage.setItem('s2s-ao',v); }catch(e){} return null; }
  var aoTry=aoMem()==='0'?-1:0, aoProbe=-1, probeT=0, probeN=0, frameN=0; renderer.shadowMap.autoUpdate=false; renderer.shadowMap.needsUpdate=true;
  renderer.shadowMap.type=THREE.PCFShadowMap; sun.shadow.radius=3.4; sun.intensity=1.06; sun.color.copy(C('#fff0dc'));
  scene.children.forEach(function(o){ if(o.isHemisphereLight) o.intensity*=.9; });
  function cyl(a,b,h,s){ return new THREE.CylinderGeometry(a,b,h,s||12); }
  function grp(x,z,ry,parent){ var g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=ry||0; (parent||scene).add(g); return g; }
  function glow(hex,emi,int){ return new THREE.MeshStandardMaterial({color:C(hex),emissive:C(emi),emissiveIntensity:int==null?1:int,roughness:.3}); }

  /* ---------- materials ---------- */
  var M={
    base:std('#0a0b3a',.55,.1), wall:std('#e7e3db',.94), wallLow:std('#d6d2c9',.92), trim:std('#7070ff',.6),
    steel:std('#8a9099',.42,.6), steelDark:std('#454a54',.5,.5), deck:std('#c9cdd4',.48,.3),
    door:std('#b9bdc6',.55,.2), white:std('#f4f4f6',.55), black:std('#1d1f25',.6), counter:std('#e9e6e0',.6), top:std('#2b2f3d',.35,.1),
    chrome:std('#c9ced6',.2,.9), glass:std('#a9bccb',.08,.6), oak:std('#c9a57a',.55), uph:std('#4a5a86',.92), pot:std('#2a2c33',.6), leaf:std('#3f6c48',.85),
    readerW:std('#eef0f3',.4,.1), yellow:std('#e3b52a',.5), red:std('#c4271f',.45), blueBin:std('#2f62b3',.6)
  };
  var ledM=glow('#0b1a0b','#53d769',1.4);


  /* ---------- device screens: each one shows what that device would show at that point in the work ---------- */
  function uiHead(g,w,h,title,bar){ g.fillStyle='#eef1f6'; g.fillRect(0,0,w,h); g.fillStyle=bar||'#1b2340'; g.fillRect(0,0,w,h*.16); g.fillStyle='#fff'; g.font='700 '+Math.round(h*.08)+'px Inter, Arial, sans-serif'; g.textBaseline='middle'; g.textAlign='left'; g.fillText(title+'  |  demo',w*.035,h*.085); }
  function uiRow(g,w,h,i,n,lab,st,col){ var rh=h*.8/n, y=h*.19+i*rh; g.fillStyle=i%2?'#ffffff':'#f5f7fb'; g.fillRect(w*.03,y,w*.94,rh-h*.02); g.textBaseline='middle';
    g.fillStyle='#27304d'; g.font='600 '+Math.round(rh*.36)+'px Inter, Arial, sans-serif'; g.textAlign='left'; g.fillText(lab,w*.06,y+rh*.46);
    if(st){ var bw=w*.25; g.fillStyle=col||'#53d769'; g.fillRect(w*.945-bw,y+rh*.16,bw,rh*.58); g.fillStyle='#08210f'; g.font='700 '+Math.round(rh*.32)+'px Inter, Arial, sans-serif'; g.textAlign='center'; g.fillText(st,w*.945-bw/2,y+rh*.46); } }
  function uiTick(g,cx,cy,r,col){ g.fillStyle='#ffffff'; g.beginPath(); g.arc(cx,cy,r,0,7); g.fill(); g.strokeStyle=col; g.lineWidth=r*.26; g.lineCap='round'; g.lineJoin='round'; g.beginPath(); g.moveTo(cx-r*.45,cy+r*.02); g.lineTo(cx-r*.1,cy+r*.36); g.lineTo(cx+r*.48,cy-r*.32); g.stroke(); }
  var SCRN={
    lock:ctex(384,224,function(g,w,h){ g.fillStyle='#0b1030'; g.fillRect(0,0,w,h); g.strokeStyle='#8fa8ff'; g.lineWidth=8; g.beginPath(); g.arc(w/2,h*.36,22,Math.PI,0); g.stroke(); g.fillStyle='#8fa8ff'; g.fillRect(w/2-34,h*.36,68,48);
      g.fillStyle='#fff'; g.font='700 25px Inter, Arial, sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('Tap badge to sign on',w/2,h*.8); }),
    chart:ctex(384,224,function(g,w,h){ uiHead(g,w,h,'Patient record','#1f69ff'); uiRow(g,w,h,0,4,'Signed on by badge','OPEN'); uiRow(g,w,h,1,4,'Room 204  \u00b7  orders'); uiRow(g,w,h,2,4,'Vitals  \u00b7  09:00','DONE'); uiRow(g,w,h,3,4,'Notes'); }),
    mar:ctex(384,224,function(g,w,h){ uiHead(g,w,h,'Medication record'); uiRow(g,w,h,0,4,'Room 204  \u00b7  wristband','MATCH'); uiRow(g,w,h,1,4,'09:00 dose','DUE','#ffb547'); uiRow(g,w,h,2,4,'13:00 dose'); uiRow(g,w,h,3,4,'As needed'); }),
    board:ctex(384,224,function(g,w,h){ uiHead(g,w,h,'Unit board'); g.textBaseline='middle';
      for(var i=0;i<8;i++){ var x=w*.03+(i%4)*w*.238, y=h*.2+((i/4)|0)*h*.39; g.fillStyle='#fff'; g.fillRect(x,y,w*.225,h*.36); g.fillStyle=['#53d769','#53d769','#ffb547','#53d769','#8fa8d8','#53d769','#53d769','#ffb547'][i]; g.fillRect(x,y,w*.225,h*.055);
        g.fillStyle='#27304d'; g.font='700 27px Inter, Arial, sans-serif'; g.textAlign='left'; g.fillText(''+(201+i),x+10,y+h*.17); g.fillStyle='#c5cbd8'; g.fillRect(x+10,y+h*.26,w*.15,6); } }),
    reg:ctex(384,224,function(g,w,h){ uiHead(g,w,h,'Registration'); uiRow(g,w,h,0,4,'Identity checked','DONE'); uiRow(g,w,h,1,4,'Room 204 assigned','DONE'); uiRow(g,w,h,2,4,'Wristband','PRINT','#7cc4ff'); uiRow(g,w,h,3,4,'Barcode issued'); }),
    tray:ctex(384,224,function(g,w,h){ uiHead(g,w,h,'Tray check'); for(var i=0;i<8;i++){ var x=w*.05+(i%4)*w*.15, y=h*.24+((i/4)|0)*h*.34; g.fillStyle=i===5?'#ffb547':'#53d769'; g.fillRect(x,y,w*.125,h*.28); }
      g.fillStyle='#27304d'; g.font='700 40px Inter, Arial, sans-serif'; g.textAlign='left'; g.textBaseline='middle'; g.fillText('7 / 8',w*.68,h*.42); g.font='600 17px Inter, Arial, sans-serif'; g.fillStyle='#5a6488'; g.fillText('read in one pass',w*.66,h*.62); }),
    pump:ctex(160,112,function(g,w,h){ g.fillStyle='#061033'; g.fillRect(0,0,w,h); g.fillStyle='#53d769'; g.fillRect(0,0,w,12); g.fillStyle='#e8f4ff'; g.font='700 52px Inter, Arial, sans-serif'; g.textAlign='left'; g.textBaseline='middle'; g.fillText('125',10,58); g.font='600 20px Inter, Arial, sans-serif'; g.fillStyle='#8fd0ff'; g.fillText('mL/h',104,66); g.fillStyle='#2a4fa0'; g.fillRect(10,92,w-20,8); g.fillStyle='#3fb0ff'; g.fillRect(10,92,(w-20)*.62,8); }),
    hhPat:ctex(128,256,function(g,w,h){ g.fillStyle='#17a058'; g.fillRect(0,0,w,h); uiTick(g,w/2,h*.36,40,'#17a058'); g.fillStyle='#fff'; g.textAlign='center'; g.textBaseline='middle'; g.font='800 20px Inter, Arial, sans-serif'; g.fillText('PATIENT',w/2,h*.68); g.fillText('CONFIRMED',w/2,h*.79); }),
    hhMed:ctex(128,256,function(g,w,h){ g.fillStyle='#17a058'; g.fillRect(0,0,w,h); uiTick(g,w/2,h*.36,40,'#17a058'); g.fillStyle='#fff'; g.textAlign='center'; g.textBaseline='middle'; g.font='800 20px Inter, Arial, sans-serif'; g.fillText('MEDICATION',w/2,h*.68); g.fillText('MATCHES',w/2,h*.79); })
  };

  /* ---------- floors ---------- */
  var vinylTex=ctex(512,512,function(g,w,h){
    g.fillStyle='#e6e8ec'; g.fillRect(0,0,w,h);
    var id=g.getImageData(0,0,w,h), d=id.data; for(var i=0;i<d.length;i+=4){ var n=(sr()-.5)*14; d[i]+=n; d[i+1]+=n; d[i+2]+=n; } g.putImageData(id,0,0);
    for(var k=0;k<400;k++){ g.fillStyle='rgba('+(sr()<.5?'90,96,120':'255,255,255')+','+(0.10+sr()*.15)+')'; g.fillRect(sr()*w,sr()*h,2,2); }
    g.fillStyle='rgba(90,96,120,0.16)'; g.fillRect(0,0,w,2); g.fillRect(0,0,2,h); g.fillRect(0,h/2,w,1); g.fillRect(w/2,0,1,h);
  });
  function grain(g,w,h,amp){ var id=g.getImageData(0,0,w,h), d=id.data; for(var i=0;i<d.length;i+=4){ var n=(sr()-.5)*amp; d[i]+=n; d[i+1]+=n; d[i+2]+=n; } g.putImageData(id,0,0); }
  /* wood-look plank vinyl for the patient room: staggered planks, fine grain, thin joints */
  var plankTex=ctex(1024,1024,function(g,w,h){ var rows=8, rh=h/rows;
    for(var r=0;r<rows;r++){ var x=-((r*.37)%1)*w*.5;
      while(x<w){ var pw=w*(.42+sr()*.2), t=sr(); g.fillStyle='rgb('+Math.round(172+t*24)+','+Math.round(143+t*22)+','+Math.round(108+t*20)+')'; g.fillRect(x,r*rh,pw,rh);
        for(var k=0;k<30;k++){ g.fillStyle='rgba(104,76,46,'+(.04+sr()*.07)+')'; g.fillRect(x+sr()*pw*.3,r*rh+sr()*rh,pw*(.4+sr()*.6),1.2); }
        g.fillStyle='rgba(64,44,26,.4)'; g.fillRect(x,r*rh,2,rh); x+=pw; }
      g.fillStyle='rgba(64,44,26,.34)'; g.fillRect(0,r*rh,w,2); }
    grain(g,w,h,9); });
  /* carpet tile for admissions: quarter-turned tiles, heavy pile noise */
  var carpetTex=ctex(512,512,function(g,w,h){ for(var i=0;i<2;i++) for(var j=0;j<2;j++){ g.fillStyle=(i+j)%2?'#7d889d':'#8791a6'; g.fillRect(i*w/2,j*h/2,w/2,h/2);
        for(var k=0;k<170;k++){ g.fillStyle='rgba('+((i+j)%2?'255,255,255':'30,36,60')+','+(.03+sr()*.05)+')'; if((i+j)%2) g.fillRect(i*w/2+sr()*w/2,j*h/2,1.5,h/2); else g.fillRect(i*w/2,j*h/2+sr()*h/2,w/2,1.5); } }
    grain(g,w,h,30); g.fillStyle='rgba(30,36,60,.3)'; g.fillRect(0,0,w,2); g.fillRect(0,0,2,h); g.fillRect(0,h/2,w,2); g.fillRect(w/2,0,2,h); });
  /* large-format tile for the pharmacy and supply room: mottled field, darker grout */
  var tileTex=ctex(512,512,function(g,w,h){ g.fillStyle='#e3e5e9'; g.fillRect(0,0,w,h);
    for(var k=0;k<70;k++){ g.fillStyle='rgba('+(sr()<.5?'120,126,140':'255,255,255')+','+(.03+sr()*.05)+')'; g.beginPath(); g.ellipse(sr()*w,sr()*h,20+sr()*70,10+sr()*40,sr()*3,0,7); g.fill(); }
    grain(g,w,h,10); g.fillStyle='rgba(96,102,116,.5)'; g.fillRect(0,0,w,3); g.fillRect(0,0,3,h); g.fillRect(0,h/2,w,3); g.fillRect(w/2,0,3,h); });
  var slab=add(bx(42.8,1.0,12.2),M.base,-1,-.5,-2.3); slab.castShadow=false;
  var rim=new THREE.LineSegments(new THREE.EdgesGeometry(bx(42.8,1.0,12.2)), new THREE.LineBasicMaterial({color:C('#4b52c8'),transparent:true,opacity:.55}));
  rim.position.set(-1,-.5,-2.3); scene.add(rim);
  /* zone rectangles: x0, x1, z0, z1 */
  var ZR={supply:[-22,-13,-8,-1.2], pharm:[-13,-4,-8,-1.2], room:[-4,7,-8,-1.2], admit:[7,20,-8,-1.2], hall:[-22,20,-1.2,3.4]};
  /* each room gets the flooring that kind of room really has: [texture, tile size in metres, tint, roughness] */
  var FLOORS={supply:[tileTex,1.6,'#a9aeb8',.5], pharm:[tileTex,1.2,'#b9c0cc',.36], room:[plankTex,1.9,'#ffffff',.46], admit:[carpetTex,1.2,'#ffffff',.96], hall:[vinylTex,2.4,'#b1aa9d',.38]};
  Object.keys(ZR).forEach(function(k){ var r=ZR[k], w=r[1]-r[0], d=r[3]-r[2], F=FLOORS[k];
    var f=new THREE.Mesh(new THREE.PlaneGeometry(w,d), new THREE.MeshStandardMaterial({map:reTex(F[0],w/F[1],d/F[1]),color:C(F[2]),roughness:F[3]}));
    f.rotation.x=-Math.PI/2; f.position.set((r[0]+r[1])/2,.003,(r[2]+r[3])/2); f.receiveShadow=true; scene.add(f); });
  /* corridor border inlay, the darker band hospitals run along both walls */
  (function(){ var m=new THREE.MeshStandardMaterial({color:C('#8f8a82'),roughness:.4});
    [[-1.02,.36],[3.22,.36]].forEach(function(b){ var s=new THREE.Mesh(new THREE.PlaneGeometry(42,b[1]),m); s.rotation.x=-Math.PI/2; s.position.set(-1,.0045,b[0]); s.receiveShadow=true; scene.add(s); }); })();
  /* wayfinding stripe along the corridor */
  (function(){ var m=new THREE.MeshStandardMaterial({color:C('#7070ff'),roughness:.5});
    var s=new THREE.Mesh(new THREE.PlaneGeometry(41.6,.16),m); s.rotation.x=-Math.PI/2; s.position.set(-1,.006,-.55); s.receiveShadow=true; scene.add(s); })();

  /* ---------- walls ---------- */
  var capM=std('#20234a',.7), WH=3.4;
  add(bx(42,WH,.2),M.wall,-1,WH/2,-8.1); add(bx(42.05,.06,.24),capM,-1,WH+.03,-8.1,null,true);
  add(bx(.2,WH,11.4),M.wall,-22.1,WH/2,-2.3); add(bx(.24,.06,11.45),capM,-22.1,WH+.03,-2.3,null,true);
  add(bx(42,.14,.03),M.trim,-1,.95,-7.985,null,true); add(bx(42,.1,.04),std('#9a9da6',.6),-1,.05,-7.98,null,true);
  add(bx(.03,.14,11.4),M.trim,-21.985,.95,-2.3,null,true);
  /* dividers between rooms, cut away low so every room reads from the default camera */
  [-13,-4,7].forEach(function(x){ add(bx(.16,1.5,6.8),M.wallLow,x,.75,-4.6); add(bx(.2,.05,6.84),capM,x,1.525,-4.6,null,true); });
  /* corridor-side half walls with a door opening per room: [zone, gap x0, gap x1] */
  var DOORS={supply:[-18.6,-16.4], pharm:[-7.2,-5.0], room:[2.8,5.0], admit:[8.6,11.6]}, DZ=-1.2;
  Object.keys(DOORS).forEach(function(k){ var r=ZR[k], g=DOORS[k];
    [[r[0],g[0]],[g[1],r[1]]].forEach(function(s){ var w=s[1]-s[0]; if(w<.2) return; add(bx(w,.95,.14),M.wallLow,(s[0]+s[1])/2,.475,DZ); add(bx(w,.05,.18),capM,(s[0]+s[1])/2,.975,DZ,null,true); });
    [g[0],g[1]].forEach(function(x){ add(bx(.1,2.3,.16),M.door,x,1.15,DZ); });
    add(bx(g[1]-g[0]+.1,.14,.16),M.door,(g[0]+g[1])/2,2.3,DZ); });
  /* room signs on the back wall */
  function wallSign(text,x,w){ var t=ctex(768,128,function(g,W2,H2){ g.fillStyle='#14163f'; g.fillRect(0,0,W2,H2); var gr=g.createLinearGradient(0,0,W2,0); gr.addColorStop(0,'#784dff'); gr.addColorStop(1,'#1898ff'); g.fillStyle=gr; g.fillRect(0,H2-10,W2,10);
      g.fillStyle='#ffffff'; g.font='700 62px Inter, Arial, sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(text,W2/2,H2/2-4); });
    var m=new THREE.Mesh(new THREE.PlaneGeometry(w||3.0,(w||3.0)/6), new THREE.MeshBasicMaterial({map:t,toneMapped:false})); m.position.set(x,2.85,-7.985); scene.add(m); }
  wallSign('EQUIPMENT + SUPPLY',-17.5,3.4); wallSign('PHARMACY',-8.5,2.6); wallSign('PATIENT ROOM 204',1.5,3.2); wallSign('ADMISSIONS',13.5,2.6);
  /* wireless access points along the back wall */
  [-20.5,-11.2,-2.4,8.6,18.6].forEach(function(x){ add(rbx(.26,.26,.05,.02),M.readerW,x,3.1,-7.97,null,true); add(bx(.03,.03,.01),ledM,x+.08,3.02,-7.94,null,true); });
  /* ceiling light pools */
  [[-17.5,-4.6],[-8.5,-4.6],[1.5,-4.6],[13.5,-4.6],[-14,1.1],[-4,1.1],[6,1.1],[15,1.1]].forEach(function(p){ pool(p[0],p[1],6,5.5,C('#fff6e6'),.05); });

  /* ---------- instanced items that flash when read ---------- */
  var dummy=new THREE.Object3D(), tc=new THREE.Color();
  function makeInst(geo,mat,list){ var im=new THREE.InstancedMesh(geo,mat,list.length), I={im:im,base:[],flash:new Float32Array(list.length),active:[],list:list};
    list.forEach(function(b,i){ dummy.position.set(b.x,b.y,b.z); dummy.rotation.set(0,b.ry||0,0); dummy.scale.set(1,1,1); dummy.updateMatrix(); im.setMatrixAt(i,dummy.matrix); var c=b.col.clone(); I.base.push(c); im.setColorAt(i,c); });
    im.instanceColor.needsUpdate=true; im.castShadow=true; im.receiveShadow=true; scene.add(im); return I; }
  function flashInst(I,i){ if(I.flash[i]<=0) I.active.push(i); I.flash[i]=1; }
  function decayInst(I,dt){ if(!I.active.length) return;
    for(var j=I.active.length-1;j>=0;j--){ var i=I.active[j]; I.flash[i]-=dt*1.25; var f=Math.max(0,I.flash[i]); tc.copy(I.base[i]).lerp(COL.flash,f*.92); I.im.setColorAt(i,tc); if(I.flash[i]<=0){ I.flash[i]=0; I.active.splice(j,1); } }
    I.im.instanceColor.needsUpdate=true; }
  /* single meshes that glow when read */
  var flashers=[];
  function flashable(m){ m.material=m.material.clone(); m.userData.f=0; flashers.push(m); return m; }
  function flash(m){ m.userData.f=1; }

  /* ---------- equipment + supply room ---------- */
  var binCols=['#2f62b3','#2f62b3','#e3b52a','#c4271f','#8c9097','#f2f2f4'].map(function(h){return C(h);}), binList=[];
  (function(){ var X0=-21.4, X1=-14.2, Z=-7.55, LV=[.3,.85,1.4,1.95];
    for(var x=X0;x<=X1+.01;x+=1.8){ add(bx(.05,2.4,.05),M.steel,x,1.2,Z-.22); add(bx(.05,2.4,.05),M.steel,x,1.2,Z+.22); }
    LV.forEach(function(y){ add(bx(X1-X0+.1,.03,.5),M.deck,(X0+X1)/2,y,Z);
      for(var x2=X0+.25;x2<X1-.1;x2+=.36){ if(sr()<.08) continue; binList.push({x:x2,y:y+.11,z:Z+.02,col:binCols[(sr()*binCols.length)|0]}); } });
    ao(8,1.2,(X0+X1)/2,Z,.5); })();
  /* bins and medication boxes are a few pixels across and there are hundreds of them: one bevel segment is plenty */
  function rbxLow(w,h,d,r){ return THREE.RoundedBoxGeometry ? new THREE.RoundedBoxGeometry(w,h,d,1,r) : bx(w,h,d); }
  var bins=makeInst(rbxLow(.3,.19,.36,.02), std('#ffffff',.6), binList);
  /* bin labels */
  (function(){ var lm=new THREE.InstancedMesh(new THREE.PlaneGeometry(.14,.07), std('#f6f6f3',.7), binList.length);
    binList.forEach(function(b,i){ dummy.position.set(b.x,b.y-.03,b.z+.182); dummy.rotation.set(0,0,0); dummy.scale.set(1,1,1); dummy.updateMatrix(); lm.setMatrixAt(i,dummy.matrix); }); scene.add(lm); })();
  /* infusion pump on a rolling pole */
  var tagMat=new THREE.MeshStandardMaterial({color:C('#0b1030'),emissive:C('#1898ff'),emissiveIntensity:.25,roughness:.4});
  var pumpBody=std('#dfe3ea',.45,.05), bagM=new THREE.MeshStandardMaterial({color:C('#dff0ff'),transparent:true,opacity:.55,roughness:.1,depthWrite:false});
  var pumpScr=new THREE.MeshBasicMaterial({map:SCRN.pump,toneMapped:false});
  function ivPump(x,z,parent,ry){ var g=new THREE.Group(); g.name='slot:ivpole'; g.position.set(x,0,z);   /* pole, base and bag are replaced by prop-ivpole.glb; the pump stays */ g.rotation.y=ry||0; (parent||scene).add(g);
    for(var i=0;i<5;i++){ var a=i/5*Math.PI*2, l=add(bx(.27,.025,.04),M.steelDark,Math.cos(a)*.135,.07,Math.sin(a)*.135,g); l.rotation.y=-a; add(new THREE.SphereGeometry(.028,8,6),M.black,Math.cos(a)*.27,.03,Math.sin(a)*.27,g,true); }
    add(cyl(.014,.014,1.85,8),M.chrome,0,.98,0,g); add(bx(.3,.014,.014),M.chrome,0,1.9,0,g,true);
    var bag=new THREE.Mesh(rbx(.11,.19,.035,.015),bagM); bag.position.set(.12,1.76,0); g.add(bag);
    var body=flashable(add(rbx(.19,.26,.13,.025),pumpBody,0,1.14,.075,g));
    var s=new THREE.Mesh(new THREE.PlaneGeometry(.12,.08),pumpScr); s.position.set(0,1.18,.142); g.add(s);
    var tag=add(bx(.006,.045,.07),tagMat.clone(),.098,1.1,.075,g,true); body.userData.keep=tag.userData.keep=true;
    return {g:g,body:body,tag:tag}; }
  var parked=[-6.6,-5.8,-5.0,-4.2,-3.4].map(function(z){ return ivPump(-14.2,z,null,-Math.PI/2); });
  ao(1.1,4.4,-14.2,-5.0,.4);
  (function(){ var m=new THREE.MeshStandardMaterial({color:C('#1f69ff'),roughness:.5}); [[-14.8,-5.0,.06,4.3],[-14.2,-7.15,1.2,.06],[-14.2,-2.85,1.2,.06]].forEach(function(p){ var t=new THREE.Mesh(new THREE.PlaneGeometry(p[2],p[3]),m); t.rotation.x=-Math.PI/2; t.position.set(p[0],.007,p[1]); scene.add(t); }); })();
  /* supply cart */
  function cart(x,z,ry){ var g=grp(x,z,ry);
    [[-.4,-.24],[.4,-.24],[-.4,.24],[.4,.24]].forEach(function(p){ add(bx(.03,1.0,.03),M.steel,p[0],.55,p[1],g); add(cyl(.04,.04,.04,10),M.black,p[0],.03,p[1],g,true); });
    [.3,.62,.94].forEach(function(y){ add(bx(.86,.025,.54),M.deck,0,y,0,g); });
    add(rbx(.3,.19,.36,.02),M.blueBin,-.2,.42,0,g); add(rbx(.3,.19,.36,.02),M.yellow,.2,.42,0,g); add(rbx(.3,.19,.36,.02),M.white,-.2,.74,0,g); ao(1.3,.9,x,z,.4); return g; }
  cart(-19.6,-3.4,.2);

  /* ---------- pharmacy ---------- */
  var medCols=['#f4f4f6','#f4f4f6','#dfe8f5','#7070ff','#1898ff','#e3b52a','#c4271f'].map(function(h){return C(h);}), medList=[];
  (function(){ var X0=-12.3, X1=-4.7, Z=-7.6, LV=[.5,.9,1.3,1.7,2.1];
    for(var x=X0;x<=X1+.01;x+=1.9) add(bx(.04,2.4,.4),M.white,x,1.2,Z);
    LV.forEach(function(y){ add(bx(X1-X0,.025,.4),M.white,(X0+X1)/2,y,Z);
      for(var x2=X0+.14;x2<X1-.1;x2+=.17){ if(sr()<.1) continue; medList.push({x:x2,y:y+.075,z:Z+.08,col:medCols[(sr()*medCols.length)|0]}); } });
    ao(8,1,(X0+X1)/2,Z,.45); })();
  var meds=makeInst(rbxLow(.13,.13,.1,.012), std('#ffffff',.6), medList);
  add(rbx(5.6,.9,.85,.03),M.counter,-8.6,.45,-4.6); add(rbx(5.7,.04,.95,.015),M.top,-8.6,.92,-4.6); ao(6.4,1.6,-8.6,-4.6,.5);
  /* RFID tray station on the bench */
  var TRAY=new V3(-9.8,.94,-4.6), trayItems=[], trayG=null, trayGap=null;
  var trayFieldM=new THREE.MeshBasicMaterial({color:COL.azure,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,side:THREE.DoubleSide});
  (function(){ var g=new THREE.Group(); g.position.copy(TRAY); scene.add(g);
    /* an open reader pad: dark base, low antenna rails, a front lip with the status light. Open on top so the tray is always in view */
    var padM=std('#2f3646',.5,.2);
    add(rbx(.84,.03,.64,.012),padM,0,.015,0,g); add(rbx(.04,.13,.64,.012),padM,-.42,.08,0,g); add(rbx(.04,.13,.64,.012),padM,.42,.08,0,g); add(rbx(.88,.08,.035,.01),padM,0,.045,.325,g);
    var lp=new THREE.Mesh(new THREE.PlaneGeometry(.3,.05),levPlateMat); lp.position.set(-.1,.05,.344); g.add(lp); add(bx(.12,.016,.01),ledM,.3,.05,.344,g,true);
    trayG=new THREE.Group(); g.add(trayG);
    add(rbx(.6,.03,.44,.012),std('#6e7684',.5),0,.05,0,trayG);
    for(var i=0;i<8;i++){ var c=['#f4f4f6','#7070ff','#1898ff','#e3b52a'][i%4]; trayItems.push(flashable(add(rbx(.11,.1,.09,.012),std(c,.6),-.21+(i%4)*.14,.115,-.09+((i/4)|0)*.18,trayG))); }
    trayGap=new THREE.Mesh(bx(.12,.012,.1),new THREE.MeshBasicMaterial({color:C('#ff5a6a'),transparent:true,opacity:0,toneMapped:false})); trayGap.position.set(-.21+1*.14,.072,.09); trayG.add(trayGap);
    var f=new THREE.Mesh(bx(.76,.2,.58),trayFieldM); f.position.y=.15; g.add(f); })();
  /* label printer and bench monitor */
  var devDark=std('#2b2d33',.45,.2);
  function printer(x,y,z,ry){ var g=new THREE.Group(); g.name='slot:zd411'; g.position.set(x,y,z); g.rotation.y=ry||0; scene.add(g);   /* replaced by zebra-zd411-hc.glb */
    var b=flashable(add(rbx(.26,.22,.3,.02),devDark,0,.11,0,g)); var pp=new THREE.Mesh(new THREE.PlaneGeometry(.14,.04),levPlateMat); pp.position.set(0,.17,.151); pp.userData.standin=true; g.add(pp);
    add(bx(.2,.012,.08),std('#f4f2ec',.7),0,.02,.19,g,true); add(bx(.02,.02,.01),ledM,.09,.07,.151,g,true); return b; }
  var lblPrinter=printer(-7.0,.94,-4.6,0);
  function monitor(x,y,z,ry,tex){ var g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=ry||0; scene.add(g);
    add(rbx(.2,.015,.16,.006),M.black,0,.008,0,g,true); add(rbx(.03,.2,.03,.01),M.black,0,.11,0,g,true); add(rbx(.52,.32,.03,.01),M.black,0,.34,0,g);
    var s=new THREE.Mesh(new THREE.PlaneGeometry(.48,.28), tex?new THREE.MeshBasicMaterial({map:tex,toneMapped:false}):glow('#0b1030','#1f69ff',.6)); s.position.set(0,.34,.017); g.add(s); return g; }
  var ehrTex=ctex(384,224,function(g,w,h){ g.fillStyle='#eef1f6'; g.fillRect(0,0,w,h); g.fillStyle='#1b2340'; g.fillRect(0,0,w,34); g.fillStyle='#fff'; g.font='700 17px Inter, Arial, sans-serif'; g.textBaseline='middle'; g.fillText('Clinical record  |  demo',12,18);
    for(var i=0;i<5;i++){ g.fillStyle=i%2?'#ffffff':'#f7f9fc'; g.fillRect(10,46+i*32,w-20,28); g.fillStyle='#c5cbd8'; g.fillRect(20,56+i*32,120+(i*37)%90,8); g.fillStyle=i===1?'#53d769':'#8fa8d8'; g.fillRect(w-70,54+i*32,44,12); } });
  monitor(-8.4,.94,-4.75,Math.PI,SCRN.tray);
  /* medication cart waiting at the pharmacy door */
  (function(){ var g=grp(-6.1,-2.3,.1); add(rbx(.62,.95,.46,.03),M.white,0,.6,0,g); for(var i=0;i<4;i++) add(bx(.56,.012,.01),M.steelDark,0,.32+i*.2,.232,g,true);
    [[-.26,-.18],[.26,-.18],[-.26,.18],[.26,.18]].forEach(function(p){ add(cyl(.04,.04,.04,10),M.black,p[0],.05,p[1],g,true); }); add(rbx(.66,.03,.5,.01),M.top,0,1.09,0,g); ao(1,.8,-6.1,-2.3,.4); })();

  /* ---------- patient room ---------- */
  var skinA=std('#d8a982',.6), BED=new V3(1.0,0,-5.9);
  var wbMat=new THREE.MeshStandardMaterial({color:C('#ffffff'),emissive:C('#1898ff'),emissiveIntensity:0,roughness:.5});
  var wristband;
  (function(){ var g=grp(BED.x,BED.z,0);
    add(rbx(1.0,.12,2.15,.04),M.steelDark,0,.42,0,g);
    [[-.45,-.98],[.45,-.98],[-.45,.98],[.45,.98]].forEach(function(p){ add(cyl(.03,.03,.36,8),M.steel,p[0],.18,p[1],g); add(cyl(.05,.05,.04,10),M.black,p[0],.03,p[1],g,true); });
    add(rbx(.96,.16,2.05,.06),M.white,0,.56,0,g);
    add(rbx(1.04,.66,.06,.02),std('#cfd3da',.5),0,.78,-1.09,g); add(rbx(1.04,.4,.06,.02),std('#cfd3da',.5),0,.64,1.09,g);
    [-.5,.5].forEach(function(x){ add(rbx(.03,.2,.9,.01),std('#cfd3da',.5),x,.72,-.1,g); });
    add(rbx(.56,.09,.34,.05),std('#fbfbfd',.85),0,.685,-.8,g);
    add(rbx(.96,.32,.98,.1),std('#8fa8d8',.9),0,.8,.6,g);
    /* stand-in patient: replaced by a rigged character in a gown when the character models load */
    var pp=[]; pp.push(add(rbx(.44,.17,.9,.07),std('#bcd9d6',.9),0,.74,-.2,g));
    var hd=add(new THREE.SphereGeometry(.105,18,14),skinA,0,.83,-.82,g); hd.scale.set(.92,1,1.05); pp.push(hd);
    var hr=add(new THREE.SphereGeometry(.11,18,10,0,Math.PI*2,0,Math.PI*.5),std('#8a8f98',.9),0,.84,-.85,g); hr.rotation.x=-.9; pp.push(hr);
    var arm=add(cyl(.04,.035,.5,10),skinA,-.36,.7,-.02,g); arm.rotation.x=Math.PI/2; pp.push(arm); pp.push(add(new THREE.SphereGeometry(.042,10,8),skinA,-.36,.7,.25,g,true));
    pp.forEach(function(m){ m.name='proc:patient'; });
    wristband=add(cyl(.046,.046,.04,16),wbMat,-.36,.7,.15,g,true); wristband.rotation.x=Math.PI/2; wristband.name='slot:wristband';
    ao(1.6,2.7,BED.x,BED.z,.55); })();
  var WRIST=new V3(BED.x-.36,.75,BED.z+.05);
  var bedPump=ivPump(-.05,-7.0,null,.5); ao(.8,.8,-.05,-7.0,.35);
  /* bedside table, wall arm with patient monitor, window, visitor chair */
  add(rbx(.5,.7,.45,.02),M.oak,2.15,.35,-7.45); add(rbx(.56,.03,.5,.01),M.white,2.15,.715,-7.45);
  (function(){ add(bx(.06,.5,.06),M.steel,-.9,1.7,-7.95,null,true); var a=add(bx(.5,.04,.04),M.steel,-.68,1.75,-7.7,null,true); a.rotation.y=-.9;
    var vt=ctex(256,160,function(g,w,h){ g.fillStyle='#04081f'; g.fillRect(0,0,w,h); [['#53d769',40],['#3fb0ff',80],['#ffb547',120]].forEach(function(r){ g.strokeStyle=r[0]; g.lineWidth=3; g.beginPath(); for(var x=0;x<w*.7;x+=4){ var y=r[1]+((x%48)<8?-18:(x%48)<14?12:0)*(r[1]===40?1:.4); if(x===0) g.moveTo(x,y); else g.lineTo(x,y); } g.stroke(); g.fillStyle=r[0]; g.font='700 26px Inter, Arial'; g.fillText(r[1]===40?'72':r[1]===80?'98':'16',w*.76,r[1]+10); }); });
    var mg=new THREE.Group(); mg.name='slot:monitor'; mg.position.set(-.5,1.75,-7.5); mg.rotation.y=.5; scene.add(mg); add(rbx(.5,.34,.05,.015),M.readerW,0,0,0,mg); var s=new THREE.Mesh(new THREE.PlaneGeometry(.44,.28),new THREE.MeshBasicMaterial({map:vt,toneMapped:false})); s.position.z=.027; s.userData.standin=true; mg.add(s); })();
  (function(){ var wm=new THREE.MeshBasicMaterial({color:C('#cfe6ff'),toneMapped:false}); var w=new THREE.Mesh(new THREE.PlaneGeometry(2.2,1.3),wm); w.position.set(4.9,1.85,-7.985); scene.add(w);
    add(bx(2.3,.06,.05),M.white,4.9,2.52,-7.97,null,true); add(bx(2.3,.06,.05),M.white,4.9,1.18,-7.97,null,true); add(bx(.05,1.34,.05),M.white,4.9,1.85,-7.97,null,true); add(bx(.05,1.34,.05),M.white,3.78,1.85,-7.97,null,true); add(bx(.05,1.34,.05),M.white,6.02,1.85,-7.97,null,true); })();
  function chair(x,z,ry){ var g=grp(x,z,ry); add(rbx(.5,.08,.5,.03),M.uph,0,.45,0,g); add(rbx(.5,.5,.07,.03),M.uph,0,.74,-.22,g); [[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2]].forEach(function(p){ add(cyl(.018,.018,.42,6),M.steel,p[0],.21,p[1],g); }); ao(.8,.8,x,z,.35); }
  chair(5.9,-6.9,-.5);
  /* workstation on wheels */
  function wow(x,z,ry,tex){ var g=grp(x,z,ry);
    add(rbx(.5,.05,.5,.02),M.readerW,0,.1,0,g); [[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2]].forEach(function(p){ add(cyl(.04,.04,.04,10),M.black,p[0],.04,p[1],g,true); });
    add(rbx(.07,1.0,.07,.02),M.readerW,0,.62,-.08,g); add(rbx(.62,.04,.46,.015),M.readerW,0,1.08,0,g);
    add(rbx(.03,.3,.03,.01),M.readerW,0,1.25,-.18,g,true); add(rbx(.5,.32,.03,.01),M.black,0,1.5,-.18,g);
    var s=new THREE.Mesh(new THREE.PlaneGeometry(.46,.28),new THREE.MeshBasicMaterial({map:tex||ehrTex,toneMapped:false})); s.position.set(0,1.5,-.163); g.add(s); g.userData.scr=s;
    add(rbx(.34,.015,.12,.005),M.black,-.06,1.108,.08,g,true);
    add(cyl(.042,.036,.06,14),M.readerW,.27,1.13,.1,g,true);   /* holster */
    var sg=new THREE.Group(); sg.name='slot:ds8288'; sg.position.set(.27,1.115,.1); sg.rotation.set(0,Math.PI,-.18); g.add(sg); add(rbx(.05,.15,.05,.015),M.white,0,.075,0,sg,true); add(rbx(.07,.06,.1,.018),M.white,0,.17,.02,sg,true);
    add(rbx(.3,.12,.3,.02),M.readerW,0,.82,.02,g); ao(.9,.9,x,z,.4); return g; }
  wow(-2.3,-3.2,Math.PI,SCRN.mar); var wowScr=wow(8.4,1.9,Math.PI,SCRN.lock).userData.scr;

  /* ---------- admissions ---------- */
  add(rbx(4.8,1.05,.8,.03),M.counter,12.6,.525,-4.4); add(rbx(4.9,.04,.9,.015),M.top,12.6,1.07,-4.4); ao(5.6,1.6,12.6,-4.4,.5);
  monitor(13.3,1.09,-4.55,Math.PI,SCRN.reg);
  function wristPrinter(x,y,z){ var g=new THREE.Group(); g.position.set(x,y,z); scene.add(g);
    add(rbx(.17,.13,.2,.035),std('#f4f4f6',.4),0,.065,0,g);                                   /* white body */
    add(rbx(.172,.03,.202,.012),std('#2f66d0',.45),0,.118,0,g,true);                            /* blue lid band */
    add(rbx(.13,.012,.12,.005),std('#e8eaf0',.5),0,.137,-.02,g,true);               /* media cover */
    var d=new THREE.Mesh(new THREE.PlaneGeometry(.07,.035),glow('#0b1030','#3fb0ff',.8)); d.rotation.x=-Math.PI/2; d.position.set(-.025,.1445,.065); g.add(d);   /* display */
    add(bx(.11,.006,.012),std('#15171d',.5),0,.128,.098,g,true);                    /* media slot */
    add(rbx(.02,.05,.012,.004),std('#15171d',.5),.093,.07,0,g,true);                /* belt clip */
    return flashable(add(bx(.03,.008,.008),ledM.clone(),.055,.143,.075,g,true)); }
  var wbPrinter=wristPrinter(11.95,1.09,-4.62), WBP=new V3(11.95,1.3,-4.62);
  /* the wristband itself: it feeds out of the printer, the clerk carries it across the desk, and it closes round the patient's wrist */
  var bandTex=ctex(256,32,function(g,W2,H2){ g.fillStyle='#ffffff'; g.fillRect(0,0,W2,H2); g.fillStyle='#1f69ff'; g.fillRect(0,0,14,H2);
    g.fillStyle='#111'; for(var i=0;i<26;i++){ var bw=(i*7%3)+1; g.fillRect(150+i*3.6,5,bw,H2-10); }
    g.fillStyle='#333'; g.fillRect(26,8,70,4); g.fillRect(26,16,96,3); g.fillRect(26,23,54,3); });
  var BAND_SLOT=new V3(11.95,1.222,-4.52), bandG=new THREE.Group(); bandG.position.copy(BAND_SLOT); scene.add(bandG);
  var bandM=new THREE.Mesh(new THREE.PlaneGeometry(.26,.03), new THREE.MeshBasicMaterial({map:bandTex,side:THREE.DoubleSide,toneMapped:false}));
  bandM.rotation.set(-Math.PI/2,0,Math.PI/2); bandM.position.z=.13; bandG.add(bandM); bandG.scale.z=.001; bandG.visible=false;
  var wringM=new THREE.MeshStandardMaterial({color:C('#ffffff'),emissive:C('#3fb0ff'),emissiveIntensity:0,roughness:.5,side:THREE.DoubleSide});
  var wring=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.032,20,1,true),wringM); wring.visible=false; scene.add(wring);
  [15.4,16.5,17.6].forEach(function(x){ chair(x,-7.3,0); });
  (function(x,z){ var pg=grp(x,z,0); add(cyl(.3,.24,.55,18),M.pot,0,.275,0,pg); [[0,.95,0,.38],[.2,.8,.12,.3],[-.18,.82,-.1,.3],[.05,1.18,.02,.26]].forEach(function(p){ add(new THREE.SphereGeometry(p[3],14,10),M.leaf,p[0],p[1],p[2],pg); }); })(19,-7.1);

  /* ---------- nurse station ---------- */
  add(rbx(5.6,1.05,.7,.03),M.counter,2,.525,2.5); add(rbx(5.7,.04,.8,.015),M.top,2,1.07,2.5); ao(6.6,1.6,2,2.5,.5);
  /* the station monitors face the staff side, which is also the side the camera sees */
  monitor(1.2,1.09,2.42,0,SCRN.board); monitor(2.7,1.09,2.42,0,SCRN.chart);
  var BADGE=new V3(8.63,1.1,1.78);   /* on the shared workstation in the corridor, where the tap is in plain view */
  var stLedM=new THREE.MeshBasicMaterial({color:C('#ffb547'),toneMapped:false}); (function(){ var l=new THREE.Mesh(bx(.5,.022,.05),stLedM); l.position.set(8.4,1.685,2.08); scene.add(l); })();
  var badgePadM=new THREE.MeshBasicMaterial({color:COL.azure,transparent:true,opacity:0,toneMapped:false,depthWrite:false});
  add(rbx(.16,.03,.12,.01),M.black,BADGE.x,1.105,BADGE.z); (function(){ var p=new THREE.Mesh(bx(.2,.006,.16),badgePadM); p.position.set(BADGE.x,1.125,BADGE.z); scene.add(p); })();
  cart(15.2,2.6,-.3);

  /* ---------- built detail ----------
     Everything below is static dressing. Pieces are collected per material and baked into one mesh each,
     so a few hundred parts cost a handful of draw calls. */
  var DET={}, DP=null, _dM=new THREE.Matrix4(), _dQ=new THREE.Quaternion(), _dE=new THREE.Euler(), _dS=new V3(1,1,1), _dV=new V3();
  function det(geo,mat,x,y,z,ry,rx,rz){ var g=geo.index?geo.toNonIndexed():geo.clone(); _dE.set(rx||0,ry||0,rz||0); _dQ.setFromEuler(_dE); _dV.set(x||0,y||0,z||0); _dM.compose(_dV,_dQ,_dS); if(DP) _dM.premultiply(DP); g.applyMatrix4(_dM);
    var b=DET[mat.uuid]||(DET[mat.uuid]={mat:mat,pos:[],nor:[],uv:[]}); b.pos.push(g.attributes.position.array); b.nor.push(g.attributes.normal.array); b.uv.push(g.attributes.uv.array); g.dispose(); }
  function within(x,y,z,ry,fn){ var q=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry||0,0)); DP=new THREE.Matrix4().compose(new V3(x,y,z),q,new V3(1,1,1)); fn(); DP=null; }
  function bakeDetail(){ function cat(l){ var n=0,i; for(i=0;i<l.length;i++) n+=l[i].length; var o=new Float32Array(n), f=0; for(i=0;i<l.length;i++){ o.set(l[i],f); f+=l[i].length; } return o; }
    Object.keys(DET).forEach(function(k){ var b=DET[k], g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(cat(b.pos),3)); g.setAttribute('normal',new THREE.BufferAttribute(cat(b.nor),3)); g.setAttribute('uv',new THREE.BufferAttribute(cat(b.uv),2));
      var m=new THREE.Mesh(g,b.mat); m.castShadow=!b.mat.transparent; m.receiveShadow=!b.mat.transparent; m.name='detail'; scene.add(m); }); DET={}; }
  function decal(tex,w,h,x,y,z,ry,rx,rz){ var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,toneMapped:false,transparent:true})); m.material.transparent=false; m.position.set(x,y,z); m.rotation.set(rx||0,ry||0,rz||0); scene.add(m); return m; }
  var DM={ wains:std('#cbc5b9',.9), lam:std('#b08d63',.5), lamDark:std('#7d6244',.55), rail:std('#a9865c',.45), kraft:std('#b58d5f',.88), tape:std('#d8c39a',.7), paper:std('#f6f6f1',.85),
    o2:std('#3f8f5a',.4,.3), teal:std('#5c8f96',.92), blanket:std('#5b8fa6',.95), crash:std('#c4271f',.4,.1), amber:std('#c9761f',.3), tote:std('#2f62b3',.6), toteLid:std('#5f8ad1',.6),
    grey:std('#9aa0aa',.6), dark:std('#30333b',.55), tube:std('#eaf3fa',.3), purple:std('#7d6bd0',.7), ltBlue:std('#9cc3ea',.7), art1:std('#7070ff',.8), art2:std('#1898ff',.8), art3:std('#e3b52a',.8),
    glassD:std('#1b2433',.1,.6), frost:std('#f3f7fb',.5),
    glass:new THREE.MeshStandardMaterial({color:C('#bcd6e8'),transparent:true,opacity:.16,roughness:.05,metalness:0,depthWrite:false}),
    frostT:new THREE.MeshStandardMaterial({color:C('#ffffff'),transparent:true,opacity:.42,roughness:.6,depthWrite:false}),
    warm:new THREE.MeshBasicMaterial({color:C('#fff0d2'),toneMapped:false}), cool:new THREE.MeshBasicMaterial({color:C('#dff3ff'),toneMapped:false}) };
  function B(w,h,d,m,x,y,z,ry,rx,rz){ det(bx(w,h,d),m,x,y,z,ry,rx,rz); }
  function R(w,h,d,r,m,x,y,z,ry,rx,rz){ det(rbx(w,h,d,r),m,x,y,z,ry,rx,rz); }
  function Cy(a,b,h,m,x,y,z,rx,rz,sg){ det(cyl(a,b,h,sg||12),m,x,y,z,0,rx,rz); }
  function keyb(x,y,z,ry){ within(x,y,z,ry,function(){ R(.36,.016,.12,.005,M.black,0,.008,0); R(.055,.022,.09,.01,M.black,.28,.011,0); }); }

  /* walls: wainscot on the two full-height walls, a handrail on every corridor-side half wall */
  B(42,.88,.02,DM.wains,-1,.44,-7.992); B(.02,.88,11.4,DM.wains,-21.992,.44,-2.3);
  Object.keys(DOORS).forEach(function(k){ var r=ZR[k], g=DOORS[k], cx=(g[0]+g[1])/2;
    [[r[0],g[0]],[g[1],r[1]]].forEach(function(sg){ var a=sg[0]+.18, b=sg[1]-.18, w=b-a; if(w<.6) return; R(w,.05,.055,.02,DM.rail,(a+b)/2,.8,DZ+.125);
      for(var x=a+.25;x<b;x+=1.3) B(.03,.03,.07,M.steel,x,.775,DZ+.095); });
    /* room name on the lintel */
    var t=ctex(512,64,function(c,W2,H2){ c.fillStyle='#14163f'; c.fillRect(0,0,W2,H2); c.fillStyle='#fff'; c.font='700 34px Inter, Arial, sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillText({supply:'EQUIPMENT + SUPPLY',pharm:'PHARMACY',room:'ROOM 204',admit:'ADMISSIONS'}[k],W2/2,H2/2+1); });
    decal(t,.96,.12,cx,2.3,DZ+.082);
    /* hand sanitiser on the door post */
    within(g[1],1.22,DZ+.085,0,function(){ R(.1,.2,.085,.015,M.white,0,0,.04); B(.05,.02,.04,DM.grey,0,-.11,.06); B(.09,.012,.08,DM.grey,0,-.19,.045); }); });
  /* sliding glass doors, parked open beside each clinical doorway */
  [['supply',1],['pharm',-1],['room',1]].forEach(function(d){ var g=DOORS[d[0]], sd=d[1], x0=sd>0?g[1]-.04:g[0]-1.12, cx=x0+.58, z=DZ-.12;
    B(g[1]-g[0]+1.3,.05,.06,M.steel,(g[0]+g[1])/2+sd*.6,2.22,z);
    B(1.16,2.1,.012,DM.glass,cx,1.1,z); B(1.16,.3,.014,DM.frostT,cx,1.15,z);
    B(.04,2.14,.04,M.steel,x0,1.1,z); B(.04,2.14,.04,M.steel,x0+1.16,1.1,z); B(1.16,.04,.04,M.steel,cx,2.17,z); B(1.16,.06,.04,M.steel,cx,.05,z);
    B(.02,.4,.03,M.chrome,sd>0?x0+.08:x0+1.08,1.15,z+.03); });

  /* ---- patient room ---- */
  B(2.3,1.38,.03,DM.lam,1.0,1.73,-7.975);                                   /* headwall panel */
  B(2.12,.16,.02,M.white,1.0,1.5,-7.955);                                   /* service rail */
  [.15,.35,1.65,1.85].forEach(function(x){ B(.07,.1,.012,DM.grey,x,1.5,-7.942); });
  B(.07,.1,.012,DM.crash,2.0,1.5,-7.942);
  [[.72,DM.o2],[.92,M.white],[1.12,M.yellow]].forEach(function(o){ Cy(.036,.036,.03,o[1],o[0],1.5,-7.94,Math.PI/2); Cy(.018,.018,.05,M.chrome,o[0],1.5,-7.93,Math.PI/2); });
  B(1.7,.07,.1,M.white,1.0,2.31,-7.92); B(1.6,.012,.07,DM.warm,1.0,2.272,-7.92);   /* reading light */
  (function(){ var gl=new THREE.Mesh(new THREE.PlaneGeometry(2.4,1.3),new THREE.MeshBasicMaterial({map:poolTex,color:C('#ffe6bd'),transparent:true,opacity:.34,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false})); gl.position.set(1.0,1.9,-7.955); scene.add(gl); })();
  /* overbed table across the foot of the bed */
  within(1.4,0,-5.02,0,function(){ R(.86,.03,.42,.012,M.oak,0,1.06,0); B(.05,.9,.05,M.steel,.5,.6,0); B(.7,.04,.06,M.steelDark,.2,.1,-.16); B(.7,.04,.06,M.steelDark,.2,.1,.16); B(.06,.04,.38,M.steelDark,.5,.1,0);
    Cy(.035,.03,.09,M.white,-.2,1.12,.05); Cy(.05,.045,.17,DM.ltBlue,.05,1.16,-.06); R(.2,.012,.14,.004,M.black,.25,1.082,.06,.2); });
  /* infusion line from the bag, through the pump, to the patient's arm; power cord from the bed to the headwall */
  det(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(-.246,1.54,-6.88),new V3(-.2,1.3,-6.9),new V3(-.03,1.2,-6.9),new V3(.12,.86,-6.62),new V3(.42,.8,-6.2),new V3(.62,.76,-5.96)]),28,.006,6),DM.tube,0,0,0);
  det(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(1.42,.5,-6.95),new V3(1.6,.2,-7.3),new V3(1.85,.5,-7.8),new V3(1.85,1.45,-7.94)]),20,.008,6),DM.dark,0,0,0);
  /* glove boxes, sharps container, sanitiser and a waste bin by the back wall */
  [[1.26,M.white],[1.4,DM.ltBlue],[1.54,DM.purple]].forEach(function(b){ R(.24,.12,.09,.01,b[1],-3.0,b[0],-7.93); B(.1,.04,.004,DM.dark,-3.0,b[0],-7.883); });
  R(.22,.3,.13,.02,DM.crash,-2.4,1.32,-7.91); B(.22,.04,.14,DM.grey,-2.4,1.49,-7.91); B(.14,.09,.004,DM.paper,-2.4,1.3,-7.843);
  R(.11,.22,.1,.02,M.white,-1.85,1.32,-7.93); B(.05,.02,.04,DM.grey,-1.85,1.2,-7.9);
  Cy(.17,.15,.44,DM.grey,-3.45,.22,-7.5,0,0,18); Cy(.175,.175,.03,DM.dark,-3.45,.455,-7.5,0,0,18);
  /* care board on the side wall */
  (function(){ var t=ctex(768,352,function(g,w,h){ g.fillStyle='#fbfbf8'; g.fillRect(0,0,w,h); g.fillStyle='#1f69ff'; g.fillRect(0,0,w,54); g.fillStyle='#fff'; g.font='700 32px Inter, Arial, sans-serif'; g.textBaseline='middle'; g.textAlign='left'; g.fillText('ROOM 204   YOUR CARE TEAM',22,28);
      g.strokeStyle='#c9cfdb'; g.lineWidth=2; [[0,128,w,128],[0,202,w,202],[0,276,w,276],[w*.5,54,w*.5,h]].forEach(function(l){ g.beginPath(); g.moveTo(l[0],l[1]); g.lineTo(l[2],l[3]); g.stroke(); });
      g.fillStyle='#5a6488'; g.font='700 19px Inter, Arial, sans-serif'; [['TODAY',70],['NURSE',144],['PLAN FOR THE DAY',218],['QUESTIONS',292]].forEach(function(l){ g.fillText(l[0],18,l[1]); });
      [['DOCTOR',70],['DIET',144],['ACTIVITY',218],['GOING HOME',292]].forEach(function(l){ g.fillText(l[0],w*.5+18,l[1]); });
      g.lineCap='round'; g.lineWidth=5; [['#1f4fd0',22,100,250],['#1f4fd0',22,174,190],['#1a8f4c',22,248,310],['#1f4fd0',w*.5+22,100,210],['#1a8f4c',w*.5+22,174,150],['#1f4fd0',w*.5+22,248,260]].forEach(function(m){ g.strokeStyle=m[0]; g.beginPath(); for(var x=0;x<m[3];x+=9){ var y=m[2]+Math.sin(x*.21+m[2])*5; if(x===0) g.moveTo(m[1]+x,y); else g.lineTo(m[1]+x,y); } g.stroke(); }); });
    B(.025,.82,1.74,M.steel,-3.93,1.0,-6.3); decal(t,1.66,.76,-3.914,1.0,-6.3,Math.PI/2); B(.05,.02,.5,M.steel,-3.9,.6,-6.3); })();
  /* clock, window blind and sill, daylight on the floor */
  function clock(x,y){ var t=ctex(128,128,function(g,w,h){ g.fillStyle='#fdfdfb'; g.beginPath(); g.arc(64,64,60,0,7); g.fill(); g.strokeStyle='#22252e'; g.lineWidth=7; g.stroke(); g.lineWidth=3; for(var i=0;i<12;i++){ var a=i/12*Math.PI*2; g.beginPath(); g.moveTo(64+Math.sin(a)*46,64-Math.cos(a)*46); g.lineTo(64+Math.sin(a)*53,64-Math.cos(a)*53); g.stroke(); }
      g.lineCap='round'; g.lineWidth=6; g.beginPath(); g.moveTo(64,64); g.lineTo(64+26,64-18); g.stroke(); g.lineWidth=4; g.beginPath(); g.moveTo(64,64); g.lineTo(64-8,64-44); g.stroke(); });
    var m=new THREE.Mesh(new THREE.CircleGeometry(.17,32),new THREE.MeshBasicMaterial({map:t,toneMapped:false})); m.position.set(x,y,-7.974); scene.add(m); Cy(.178,.178,.02,DM.dark,x,y,-7.988,Math.PI/2,0,28); }
  clock(-2.4,2.5);
  for(var bl=0;bl<7;bl++) B(2.2,.012,.035,DM.paper,4.9,2.46-bl*.055,-7.955,0,.5);
  B(2.2,.05,.05,M.white,4.9,2.5,-7.95); R(2.36,.04,.13,.01,M.oak,4.9,1.15,-7.93);
  pool(4.5,-6.3,3.0,2.6,C('#ffefd2'),.2);

  /* ---- pharmacy ---- */
  within(-12.52,0,-6.2,0,function(){ R(.74,1.92,.72,.03,M.white,0,.96,0); B(.02,1.6,.6,DM.cool,.372,1.04,0); B(.03,1.7,.05,DM.dark,.375,1.04,-.33); B(.03,1.7,.05,DM.dark,.375,1.04,.33); B(.03,.05,.7,DM.dark,.375,1.87,0); B(.03,.05,.7,DM.dark,.375,.21,0);
    [.55,.9,1.25,1.6].forEach(function(y){ B(.03,.015,.6,DM.grey,.378,y,0); for(var v=0;v<7;v++) B(.03,.09+(v%3)*.02,.05,v%4===1?DM.ltBlue:M.white,.385,y+.06,-.24+v*.08); });
    B(.04,.5,.025,M.chrome,.4,1.1,.27); B(.02,.05,.1,M.black,.378,1.8,-.2); B(.022,.018,.03,ledM,.38,1.8,-.22); });
  /* counter fronts, toe kick, things on the bench */
  B(5.5,.1,.02,DM.dark,-8.6,.05,-4.17); for(var df=0;df<6;df++){ var dx=-11.2+df*1.04; if(df>0) B(.012,.78,.008,DM.grey,dx-.26,.5,-4.172); B(.3,.018,.025,M.steel,dx+.26,.78,-4.16); }
  keyb(-8.4,.94,-4.96,Math.PI);
  R(.3,.02,.2,.008,DM.tote,-7.72,.95,-4.48,.15); B(.2,.006,.03,M.steel,-7.7,.966,-4.42,.5);
  /* places for the licensed prop models; each stand-in shows only if its model fails to load */
  function slotAt(id,x,y,z,ry,fn){ var sg=new THREE.Group(); sg.name='slot:'+id; sg.position.set(x,y,z); sg.rotation.y=ry||0; scene.add(sg); if(fn) fn(sg); return sg; }
  for(var pv=0;pv<4;pv++) slotAt('bottle',-7.46+pv*.085,.94,-4.3-(pv%2)*.07,pv*1.3,function(sg){ add(cyl(.02,.02,.08,10),DM.amber,0,.04,0,sg,true); add(cyl(.021,.021,.02,10),M.white,0,.09,0,sg,true); });
  [[-7.3,-4.52,.4],[-8.05,-4.38,2.1]].forEach(function(v){ slotAt('vials',v[0],.94,v[1],v[2],function(sg){ add(cyl(.02,.02,.06,10),M.white,0,.03,0,sg,true); }); });
  slotAt('curtain',3.05,0,-7.5,.12,function(sg){ add(bx(.74,1.5,.03),DM.ltBlue,0,1.05,0,sg); add(bx(.03,1.86,.03),M.steel,-.38,.93,0,sg); add(bx(.03,1.86,.03),M.steel,.38,.93,0,sg); });
  [[-3.05,-3.75],[-8.4,-5.78]].forEach(function(v){ slotAt('stool',v[0],0,v[1],0,function(sg){ add(cyl(.17,.17,.07,18),M.black,0,.53,0,sg); add(cyl(.025,.025,.45,8),M.chrome,0,.28,0,sg); add(cyl(.2,.2,.03,5),M.black,0,.04,0,sg); }); ao(.7,.7,v[0],v[1],.35); });
  ao(1.0,.6,3.05,-7.5,.3);
  /* healthcare barcode scanner upright in its cradle; the stand-in is replaced by zebra-ds8288-hc-upright.glb */
  function scanStand(x,y,z,ry){ var sg=new THREE.Group(); sg.name='slot:ds8288up'; sg.position.set(x,y,z); sg.rotation.y=ry||0; scene.add(sg);
    add(rbx(.12,.03,.13,.012),M.white,0,.015,0,sg,true); add(rbx(.05,.17,.05,.015),M.white,0,.11,0,sg,true); add(rbx(.07,.06,.1,.018),M.white,0,.22,.02,sg,true); }
  scanStand(-10.85,.94,-4.42,.3);
  R(.2,.1,.14,.01,DM.paper,-6.45,.99,-4.5); R(.2,.1,.14,.01,DM.paper,-6.45,.99,-4.34,.1);
  /* totes, a waste bin, shelf-edge label strips */
  R(.62,.32,.42,.03,DM.tote,-5.0,.16,-6.9,.1); R(.64,.03,.44,.01,DM.toteLid,-5.0,.335,-6.9,.1); R(.62,.32,.42,.03,DM.tote,-5.03,.51,-6.88,-.08); R(.64,.03,.44,.01,DM.toteLid,-5.03,.685,-6.88,-.08);
  R(.4,.62,.4,.03,DM.grey,-11.85,.31,-4.6); R(.42,.04,.42,.015,M.yellow,-11.85,.64,-4.6);
  [.5,.9,1.3,1.7,2.1].forEach(function(y){ B(7.6,.03,.006,DM.paper,-8.5,y-.002,-7.396); });
  [.3,.85,1.4,1.95].forEach(function(y){ B(7.3,.035,.006,DM.paper,-17.8,y-.002,-7.296); });

  /* ---- equipment and supply room ---- */
  function carton(x,y,z,w,h,d,ry){ within(x,y,z,ry,function(){ B(w,h,d,DM.kraft,0,h/2,0); B(w+.004,.004,.06,DM.tape,0,h+.001,0); B(.004,h*.4,d*.45,DM.paper,w/2+.002,h*.55,0); }); }
  carton(-15.4,0,-1.95,.62,.46,.5,.05); carton(-15.38,.46,-1.97,.54,.4,.44,-.12); carton(-14.65,0,-1.9,.5,.36,.42,.2);
  [-2.0,-2.3,-2.6,-2.9].forEach(function(z){ Cy(.095,.095,1.1,DM.o2,-21.8,.55,z,0,0,16); det(new THREE.SphereGeometry(.095,14,8,0,Math.PI*2,0,Math.PI/2),DM.o2,-21.8,1.1,z); Cy(.03,.03,.1,M.chrome,-21.8,1.22,z); B(.07,.04,.05,M.chrome,-21.8,1.27,z); });
  B(.04,.03,1.3,M.steel,-21.67,.75,-2.45); B(.04,.03,1.3,M.steel,-21.67,.3,-2.45); B(.04,.8,.03,M.steel,-21.67,.4,-1.82); B(.04,.8,.03,M.steel,-21.67,.4,-3.08);
  (function(){ var t=ctex(768,96,function(g,w,h){ g.clearRect(0,0,w,h); g.fillStyle='#1f69ff'; g.font='800 62px Inter, Arial, sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('CLEAN EQUIPMENT',w/2,h/2+3); });
    var m=new THREE.Mesh(new THREE.PlaneGeometry(3.0,.375),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false})); m.rotation.set(-Math.PI/2,0,Math.PI/2); m.position.set(-14.75,.008,-5.0); m.renderOrder=1; scene.add(m); })();

  /* ---- admissions ---- */
  B(4.62,.82,.02,DM.lam,12.6,.57,-3.992); for(var sl=0;sl<20;sl++) B(.014,.82,.008,DM.lamDark,10.4+sl*.232,.57,-3.982); B(4.7,.1,.02,DM.dark,12.6,.05,-3.99);
  keyb(13.3,1.09,-4.74,Math.PI); scanStand(12.78,1.09,-4.2,-.3);
  R(.24,.012,.32,.004,DM.lamDark,11.1,1.096,-4.18,.25); B(.2,.004,.27,DM.paper,11.1,1.104,-4.18,.25); Cy(.04,.04,.1,DM.dark,10.6,1.14,-4.2); B(.008,.14,.008,DM.tote,10.6,1.2,-4.2,0,.2); B(.008,.14,.008,DM.crash,10.62,1.2,-4.19,0,-.2,.2);
  (function(){ var t=ctex(256,320,function(g,w,h){ g.fillStyle='#ffffff'; g.fillRect(0,0,w,h); var gr=g.createLinearGradient(0,0,w,0); gr.addColorStop(0,'#784dff'); gr.addColorStop(1,'#1898ff'); g.fillStyle=gr; g.fillRect(0,0,w,70); g.fillStyle='#14163f'; g.font='800 54px Inter, Arial, sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('CHECK',w/2,150); g.fillText('IN HERE',w/2,215); g.fillStyle='#5a6488'; g.font='600 22px Inter, Arial, sans-serif'; g.fillText('Have your ID ready',w/2,280); });
    decal(t,.2,.25,14.35,1.225,-4.13,0,-.18); B(.21,.26,.008,M.white,14.35,1.225,-4.137,0,-.18); B(.22,.012,.09,M.white,14.35,1.096,-4.15); })();
  Cy(.035,.035,.14,M.white,13.85,1.16,-4.15); Cy(.012,.012,.05,DM.dark,13.85,1.255,-4.15);
  /* feature wall, framed prints, coffee table, water cooler, leaflet rack, clock */
  B(5.0,1.3,.02,DM.teal,17.0,1.68,-7.985);
  [[15.6,DM.art1],[16.8,DM.art2],[18.0,DM.art3]].forEach(function(f,i){ B(.74,.54,.025,M.black,f[0],1.75,-7.965); B(.66,.46,.01,DM.paper,f[0],1.75,-7.95); B(.36,.24,.006,f[1],f[0]-.06+i*.06,1.72+(i%2)*.06,-7.943); B(.16,.16,.006,[DM.art2,DM.art3,DM.art1][i],f[0]+.14-i*.1,1.83-(i%2)*.1,-7.94); });
  within(16.5,0,-6.05,0,function(){ R(1.0,.04,.5,.015,M.oak,0,.42,0); [[-.44,-.2],[.44,-.2],[-.44,.2],[.44,.2]].forEach(function(p){ B(.03,.4,.03,M.black,p[0],.2,p[1]); }); R(.22,.012,.29,.003,DM.art2,-.2,.446,0,.2); R(.22,.012,.29,.003,DM.paper,-.17,.458,.02,-.1); R(.22,.012,.29,.003,DM.art3,.22,.446,-.03,-.3); });
  within(7.48,0,-7.45,0,function(){ R(.34,1.0,.34,.03,M.white,0,.5,0); Cy(.13,.13,.36,DM.ltBlue,0,1.2,0,0,0,18); Cy(.05,.13,.06,DM.ltBlue,0,1.02,0,0,0,18); B(.2,.02,.1,DM.grey,0,.62,.19); B(.03,.04,.03,DM.tote,-.05,.72,.18); B(.03,.04,.03,DM.crash,.05,.72,.18); });
  within(7.09,0,-5.6,0,function(){ B(.02,.72,.62,DM.dark,0,1.02,0); for(var a=0;a<3;a++) for(var b2=0;b2<3;b2++){ B(.02,.2,.15,[DM.paper,DM.art2,DM.art1,DM.art3,DM.paper,DM.ltBlue,DM.art2,DM.paper,DM.art1][a*3+b2],.02,1.24-a*.22,-.2+b2*.2,0,0,-.12); B(.03,.02,.17,M.steel,.035,1.15-a*.22,-.2+b2*.2); } });
  clock(19.0,2.6);

  /* ---- nurse station ---- */
  B(4.9,.72,.02,DM.dark,2,.62,2.842); B(5.3,.1,.02,DM.dark,2,.05,2.86);
  keyb(1.2,1.09,2.66,0); keyb(2.7,1.09,2.66,0);
  within(3.75,1.09,2.55,-.2,function(){ R(.2,.05,.22,.015,M.black,0,.025,0); R(.05,.04,.2,.015,M.black,-.06,.07,0); B(.08,.004,.08,DM.grey,.04,.052,.02); });
  [DM.tote,DM.crash,M.white,DM.o2,DM.dark].forEach(function(m,i){ B(.055,.3,.24,m,-.35+i*.062,1.24,2.42); B(.03,.1,.004,DM.paper,-.35+i*.062,1.26,2.542); });
  Cy(.04,.035,.09,M.white,.6,1.135,2.6); R(.3,.05,.22,.01,DM.grey,4.3,1.115,2.5); B(.26,.006,.19,DM.paper,4.3,1.144,2.5,.08);
  function taskChair(x,z,ry){ within(x,0,z,ry,function(){ R(.46,.07,.46,.03,M.uph,0,.5,0); R(.44,.5,.06,.03,M.uph,0,.86,.21); B(.04,.22,.04,M.black,0,.56,.21); Cy(.025,.025,.36,M.chrome,0,.28,0);
      for(var i=0;i<5;i++){ var a=i/5*Math.PI*2; B(.3,.03,.04,M.black,Math.cos(a)*.15,.07,Math.sin(a)*.15,-a); Cy(.03,.03,.03,M.black,Math.cos(a)*.3,.03,Math.sin(a)*.3,Math.PI/2); } }); ao(.8,.8,x,z,.35); }
  taskChair(1.25,3.1,.25); taskChair(2.75,3.12,-.3);

  /* ---- corridor ---- */
  /* crash cart against the wall outside the patient room */
  within(-2.4,0,-.8,0,function(){ R(.76,.84,.44,.03,DM.crash,0,.56,0); for(var i=0;i<5;i++){ B(.7,.006,.008,DM.dark,0,.24+i*.165,.222); B(.3,.02,.03,M.chrome,0,.31+i*.165,.232); }
    R(.82,.03,.5,.01,DM.grey,0,1.0,0); R(.32,.22,.24,.03,DM.dark,-.18,1.125,0); B(.14,.1,.004,ledM,-.2,1.15,.122); B(.2,.03,.03,M.yellow,-.18,1.26,0); R(.16,.14,.2,.02,M.white,.24,1.085,0);
    Cy(.055,.055,.6,DM.o2,-.44,.5,.05,0,0,14); B(.03,.03,.4,M.chrome,.43,.95,0); [[-.32,-.17],[.32,-.17],[-.32,.17],[.32,.17]].forEach(function(p){ Cy(.045,.045,.04,M.black,p[0],.05,p[1],0,Math.PI/2); B(.03,.08,.03,M.steelDark,p[0],.11,p[1]); }); });
  ao(1.1,.8,-2.4,-.8,.45);
  /* linen hamper */
  within(6.3,0,-.82,0,function(){ R(.5,.7,.4,.1,DM.tote,0,.5,0); R(.54,.04,.44,.015,DM.grey,0,.87,0); [[-.25,-.2],[.25,-.2],[-.25,.2],[.25,.2]].forEach(function(p){ B(.025,.86,.025,M.steel,p[0],.45,p[1]); Cy(.035,.035,.03,M.black,p[0],.035,p[1],0,Math.PI/2); }); });
  ao(.9,.8,6.3,-.82,.4);
  /* wheelchair parked by admissions */
  within(17.6,0,-.78,Math.PI/2,function(){ R(.46,.05,.42,.015,M.black,0,.5,0); R(.46,.42,.04,.015,M.black,0,.76,-.2); B(.03,.03,.36,M.chrome,-.24,.68,-.02); B(.03,.03,.36,M.chrome,.24,.68,-.02); B(.03,.2,.03,M.chrome,-.24,.58,.16); B(.03,.2,.03,M.chrome,.24,.58,.16);
    [-.28,.28].forEach(function(x){ det(new THREE.TorusGeometry(.29,.02,8,28),M.black,x,.31,-.1,Math.PI/2); det(new THREE.TorusGeometry(.26,.008,6,28),M.chrome,x+(x>0?.03:-.03),.31,-.1,Math.PI/2); Cy(.03,.03,.04,M.chrome,x,.31,-.1,0,Math.PI/2);
      det(new THREE.TorusGeometry(.07,.02,6,14),M.black,x*.8,.09,.3,Math.PI/2); B(.03,.42,.03,M.chrome,x*.8,.3,.25,0,-.25); B(.12,.015,.16,M.steelDark,x*.6,.12,.42); B(.03,.34,.03,M.chrome,x*.86,.94,-.24); B(.03,.03,.12,M.black,x*.86,1.1,-.28); }); });
  ao(1.0,.9,17.6,-.78,.4);
  ao(1.0,1.0,-12.52,-6.2,.45); ao(1.2,.9,-5.0,-6.9,.4); ao(1.5,.9,-15.2,-1.95,.4); ao(1.4,.9,16.5,-6.05,.35); ao(.7,.7,7.48,-7.45,.35); ao(1.2,.8,1.6,-5.02,.3);
  bakeDetail();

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
  /* clinical handheld: a slim healthcare mobile computer held in the hand, scanner at the top edge */
  var hcTex=new THREE.TextureLoader().load(new URL('media/hc501-front.png', (window.S2S_CONFIG&&window.S2S_CONFIG.assetBase)||document.baseURI).href); hcTex.colorSpace=THREE.SRGBColorSpace; hcTex.anisotropy=maxAniso;
  var hcFront=new THREE.MeshBasicMaterial({map:hcTex,toneMapped:false}), hcEdge=std('#2f66d0',.45), hcBack=std('#f4f4f6',.4);
  /* healthcare mobile computer: photo of the device front on a white body with the blue bumper */
  function clinDevice(arm){ var dev=new THREE.Group(); dev.name='slot:hc501'; arm.hand.add(dev);   /* replaced by public/models/zebra-hc501.glb when it loads */
    add(rbx(.092,.184,.016,.007),hcEdge,0,-.06,.03,dev); add(rbx(.084,.176,.018,.007),hcBack,0,-.06,.029,dev);
    var scr=new THREE.Mesh(new THREE.PlaneGeometry(.086,.176),hcFront); scr.position.set(0,-.06,.0392); scr.userData.standin=true; dev.add(scr); return dev; }
  /* kiosk computer (portrait, scanner below) mounted on a wall */
  function kioskTex(){ var c=document.createElement('canvas'); c.width=256; c.height=400; var x=c.getContext('2d');
    x.fillStyle='#0b1030'; x.fillRect(0,0,256,400); x.fillStyle='#1f69ff'; x.fillRect(0,0,256,70);
    x.fillStyle='#fff'; x.font='600 30px Inter, Arial'; x.fillText('ROOM 204',18,46);
    x.font='500 20px Inter, Arial'; x.fillStyle='#c9d4ff'; x.fillText('Care team',18,112); x.fillStyle='#fff'; x.fillText('Nurse on shift',18,142);
    x.fillStyle='#53d769'; x.fillRect(18,176,220,56); x.fillStyle='#06220c'; x.font='600 22px Inter, Arial'; x.fillText('Ready for rounds',30,212);
    x.fillStyle='#784dff'; x.fillRect(18,250,104,104); x.fillStyle='#1898ff'; x.fillRect(134,250,104,104);
    x.fillStyle='#fff'; x.font='500 16px Inter, Arial'; x.fillText('Scan badge',26,340); x.fillText('Room info',146,340);
    var t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=maxAniso; return t; }
  function kiosk(x,y,z,ry){ var g=new THREE.Group(); g.name='slot:kc401'; g.position.set(x,y,z); g.rotation.y=ry||0; scene.add(g);   /* body replaced by zebra-kc401.glb; the room screen stays on top of its display */
    add(bx(.05,.6,.04),M.steel,x,y-.2,z-.04,null,true);
    add(rbx(.21,.33,.03,.012),M.black,0,0,.015,g); add(bx(.12,.2,.03),M.steelDark,0,0,-.005,g,true);
    var sc=new THREE.Mesh(new THREE.PlaneGeometry(.18,.27),new THREE.MeshBasicMaterial({map:kioskTex(),toneMapped:false})); sc.position.set(0,.016,.0325); sc.scale.set(.933,.993,1); g.add(sc);
    add(bx(.08,.008,.004),devLed,0,.152,.031,g,true); add(bx(.08,.008,.004),devLed,0,-.152,.031,g,true);
    var scn=add(rbx(.09,.05,.04,.01),M.black,0,-.185,.022,g); scn.rotation.x=.35; return g; }
  function scrubs(id,col,skin,hair){ return person({id:id,shirt:col,pants:col,skin:skin,hair:hair,lanyard:true}); }
  /* bedside nurse with a clinical handheld */
  var NU=scrubs('nurse-bedside','#2a8f96','#b98563','#1b1512'); NU.g.position.set(BED.x-1.2,0,BED.z+.2); face(NU,1,0);
  var NUdev=clinDevice(NU.armR), devOkM=new THREE.MeshBasicMaterial({map:SCRN.hhPat,transparent:true,opacity:0,toneMapped:false}), devOk=0;
  (function(){ var o=new THREE.Mesh(new THREE.PlaneGeometry(.078,.15),devOkM); o.position.set(0,-.06,.0398); o.rotation.z=Math.PI; o.userData.keep=true; NUdev.add(o); })();
  var NUcone=coneMesh(NU.armR,.75,.2,COL.azure); NU.armR.g.rotation.x=-1.25; NU.armL.g.rotation.x=-.5;
  var medBox=flashable(add(rbx(.09,.07,.05,.012),std('#f4f4f6',.6),0,0,0)); NU.armL.hand.add(medBox); medBox.position.set(0,0,.03); medBox.name='slot:med';
  /* doctor at the foot of the bed */
  var DOC=person({id:'doctor',shirt:'#f4f4f6',pants:'#2d3b55',skin:'#c99a76',hair:'#2a1c14',lanyard:true}); DOC.g.position.set(BED.x-1.25,0,BED.z+1.25); face(DOC,1,-.25); DOC.armR.g.rotation.x=-.5;
  /* station nurse */
  var SN=scrubs('nurse-station','#2a8f96','#e2b996','#6b4a2b'); SN.g.position.set(5.7,0,1.7); face(SN,1,0); SN.armR.g.rotation.x=-.9; SN.armL.g.rotation.x=-.4;
  /* pharmacist in a white coat */
  var PH=person({id:'pharmacist',shirt:'#f4f4f6',pants:'#2d3b55',skin:'#8d5a3b',hair:'#151012',lanyard:true}); PH.g.position.set(-9.8,0,-5.56); face(PH,0,1); PH.armR.g.rotation.x=-.8; PH.armL.g.rotation.x=-.8;
  /* supply tech scanning bins */
  var ST=scrubs('supply-tech','#34406b','#7a4b33','#120d0b'); face(ST,0,-1); /* the supply tech carries an RFID handheld (zebra-tc22r.glb), sized up a little so it reads from the default view */
  var STdev=handheld(ST.armR); STdev.scale.setScalar(1.25); var STcone=coneMesh(ST.armR,1.3,.5,COL.azure);
  /* admissions clerk and an arriving patient */
  var CL=person({id:'clerk',shirt:'#4a5a86',pants:'#1d1f25',skin:'#f0c7a5',hair:'#3a2a1e',lanyard:true}); CL.g.position.set(12.25,0,-5.05); face(CL,0,1); CL.armR.g.rotation.x=-.7; CL.armL.g.rotation.x=-.7;
  var PW=person({id:'patient-wait',shirt:'#7a4b3a',pants:'#3a3f4b',skin:'#e0b08c',hair:'#3a2a1e'}); PW.g.position.set(14.5,0,-6.9); face(PW,0,1); PW.seat=[16.5,-7.16,0,-.03];
  var VI=person({id:'visitor',shirt:'#b65a3c',pants:'#2a2c33',skin:'#6f4630',hair:'#0f0b0a'}); VI.g.position.set(12.3,0,-3.75); face(VI,0,-1); VI.expose=true; CL.expose=true; VI.armR.g.rotation.x=-.5;
  /* transporter moving a pump along the corridor */
  var TR=scrubs('transporter','#6b7280','#d8a982','#3a2a1e'); TR.armR.g.rotation.x=-.9; TR.armL.g.rotation.x=-.9;
  var movePump=ivPump(0,0,null,0);
  /* a pump left at the end of the corridor */
  var strayPump=ivPump(19.1,2.7,null,-2.2); ao(.8,.8,19.1,2.7,.35);

  /* contact shadow under each person: a soft round patch instead of the square one, which read as a dark tile on the new floors */
  (function(){ var bt=ctex(128,128,function(g,w,h){ var gr=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2); gr.addColorStop(0,'rgba(0,0,0,.75)'); gr.addColorStop(.45,'rgba(0,0,0,.4)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(0,0,w,h); });
    scene.traverse(function(o){ if(o.isMesh && o.parent && o.parent.name && o.parent.name.indexOf('person:')===0 && o.material.map===aoTex){ o.material.map=bt; o.material.opacity=.42; o.scale.set(.9,.95,1); } }); })();

  /* ---------- fixed RFID readers: above two doorways, in the equipment room, in the corridor ---------- */
  var fieldMats=[];
  function doorReader(k){ var g=DOORS[k], cx=(g[0]+g[1])/2, grpR=new THREE.Group(); grpR.position.set(cx,0,DZ); scene.add(grpR);
    add(rbx(.5,.1,.2,.02),M.readerW,0,2.44,.02,grpR); add(bx(.03,.02,.01),ledM,.2,2.44,.125,grpR,true);
    var lp=new THREE.Mesh(new THREE.PlaneGeometry(.24,.068),levPlateMat); lp.position.set(-.05,2.44,.122); grpR.add(lp);
    var fm=new THREE.MeshBasicMaterial({color:COL.azure,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,side:THREE.DoubleSide}); fieldMats.push(fm);
    var f=new THREE.Mesh(bx(g[1]-g[0]-.12,2.2,.5),fm); f.position.y=1.12; grpR.add(f);
    return {x:cx,fm:fm,g:grpR,pulse:0}; }
  var DR={supply:doorReader('supply'), room:doorReader('room')};
  var KIOSK=new V3(DOORS.room[1]+.55,1.42,DZ+.09); kiosk(KIOSK.x,KIOSK.y,KIOSK.z,0);
  var atrGeo=new THREE.LatheGeometry([new THREE.Vector2(0,.05),new THREE.Vector2(.12,.05),new THREE.Vector2(.165,.042),new THREE.Vector2(.188,.025),new THREE.Vector2(.19,-.02),new THREE.Vector2(.18,-.036),new THREE.Vector2(.15,-.046),new THREE.Vector2(.08,-.052),new THREE.Vector2(0,-.054)],48);
  var haloMat=new THREE.MeshBasicMaterial({color:COL.azure,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,side:THREE.DoubleSide});
  var domeMat=new THREE.MeshBasicMaterial({color:COL.azure,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,toneMapped:false});
  var poleReaders=[[-15.0,-5.0],[-10,1.1],[16.5,1.3]].map(function(p){ var g=new THREE.Group(); g.position.set(p[0],3.0,p[1]); scene.add(g);
    add(cyl(.015,.015,.5,6),M.steel,0,.28,0,g,true); add(atrGeo,M.readerW,0,0,0,g); add(bx(.022,.006,.022),ledM,.15,-.045,0,g,true);
    var h=new THREE.Mesh(new THREE.RingGeometry(.21,.235,48),haloMat); h.rotation.x=-Math.PI/2; h.position.y=-.055; h.renderOrder=6; g.add(h);
    var d=new THREE.Mesh(new THREE.SphereGeometry(2.4,24,10,0,Math.PI*2,0,Math.PI/2),domeMat); d.rotation.x=Math.PI; g.add(d); g.scale.setScalar(1.3); return {g:g,x:p[0],z:p[1]}; });

  /* ---------- zone overlays ---------- */
  var zoneFx={};
  Object.keys(ZR).forEach(function(k){
    var r=ZR[k], w=r[1]-r[0], d=r[3]-r[2], cx=(r[0]+r[1])/2, cz=(r[2]+r[3])/2;
    var om=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
    var ov=new THREE.Mesh(new THREE.PlaneGeometry(w-.1,d-.1),om); ov.rotation.x=-Math.PI/2; ov.position.set(cx,.03,cz); ov.renderOrder=2; scene.add(ov);
    var bm=new THREE.MeshBasicMaterial({color:COL.azure,transparent:true,opacity:0,toneMapped:false,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
    var t=.07;
    [[w-.3,t,cx,r[2]+.15],[w-.3,t,cx,r[3]-.15],[t,d-.3,r[0]+.15,cz],[t,d-.3,r[1]-.15,cz]].forEach(function(b){ var m=new THREE.Mesh(new THREE.PlaneGeometry(b[0],b[1]),bm); m.rotation.x=-Math.PI/2; m.position.set(b[2],.04,b[3]); m.renderOrder=3; scene.add(m); });
    zoneFx[k]={om:om,bm:bm,o:0,b:0};
  });
  var TINT={idle:0,live:0,offline:.07}, BORD={idle:.0,live:.85,offline:.9};

  /* ---------- clinical systems: a wall-mounted monitor in the corridor ---------- */
  var dash=new THREE.Group(); dash.position.set(-21.97,2.15,1.1); dash.rotation.y=Math.PI/2; dash.scale.setScalar(.9); scene.add(dash);
  var MON_W=4.2, MON_H=2.36;
  var monBezel=new THREE.Mesh(bx(MON_W+.16,MON_H+.16,.07), std('#0c0d12',.35,.3)); monBezel.position.z=.04; monBezel.castShadow=true; dash.add(monBezel);
  var monGlowMat=new THREE.MeshBasicMaterial({color:COL.azure,transparent:true,opacity:0,toneMapped:false,depthWrite:false});
  var monGlow=new THREE.Mesh(new THREE.PlaneGeometry(MON_W+.5,MON_H+.5),monGlowMat); monGlow.position.z=.003; dash.add(monGlow);
  /* one canvas per screen: the west screen always belongs to the supply chain side, the admissions screen to the clinical floor */
  function mkScreen(){ var c=document.createElement('canvas'); c.width=1024; c.height=576; var t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=maxAniso; return {g:c.getContext('2d'),tex:t}; }
  var SCR=[mkScreen(),mkScreen()], sg=SCR[0].g, sTex=SCR[0].tex;
  var monScreen=new THREE.Mesh(new THREE.PlaneGeometry(MON_W,MON_H), new THREE.MeshBasicMaterial({map:sTex,toneMapped:false}));
  monScreen.position.z=.08; dash.add(monScreen);
  /* a second screen on the clinical side, so neither side has to look across the whole unit */
  var dash2=dash.clone(); dash2.position.set(9.5,2.0,-7.93); dash2.rotation.y=0; dash2.scale.setScalar(.84); scene.add(dash2);
  var monGlowMat2=monGlowMat.clone();
  dash2.traverse(function(o){ if(!o.isMesh) return; if(o.material===monGlowMat) o.material=monGlowMat2; else if(o.material.map===SCR[0].tex) o.material=new THREE.MeshBasicMaterial({map:SCR[1].tex,toneMapped:false}); });
  /* the screen for the side you are not on shows what it covers and waits */
  function drawStandby(i){ var g=SCR[i].g, w=1024, h=576; g.clearRect(0,0,w,h); g.fillStyle='#05061c'; g.fillRect(0,0,w,h); g.fillStyle='#2a2d55'; g.fillRect(0,0,w,8);
    g.textBaseline='alphabetic'; g.textAlign='left'; g.fillStyle='#6d7095'; g.font='600 30px Inter, sans-serif'; g.fillText(SOR[i].t+'  |  demo',44,66);
    g.fillStyle='#565a86'; g.font='600 104px termina, Inter, sans-serif'; g.fillText(SOR[i].big,40,200);
    g.fillStyle='#6d7095'; g.font='400 30px Inter, sans-serif'; g.fillText(SOR[i].sub,44,252);
    g.fillStyle='#9fa1c4'; g.font='500 34px Inter, sans-serif'; g.fillText('Switch to '+NAMES[i]+' to see this side live',44,420);
    SCR[i].tex.needsUpdate=true; }
  function dashNow(){ return stage===CLIN?dash2:dash; }
  function rr2(x,y,w,h,r){ sg.beginPath(); sg.moveTo(x+r,y); sg.arcTo(x+w,y,x+w,y+h,r); sg.arcTo(x+w,y+h,x,y+h,r); sg.arcTo(x,y+h,x,y,r); sg.arcTo(x,y,x+w,y,r); sg.closePath(); }
  function drawScreen(){
    sg=SCR[stage].g; sTex=SCR[stage].tex; drawStandby(1-stage);
    var w=1024,h=576, g=sg; g.clearRect(0,0,w,h);
    var bg=g.createLinearGradient(0,0,0,h); bg.addColorStop(0,'#0a0c3a'); bg.addColorStop(1,'#000021'); g.fillStyle=bg; g.fillRect(0,0,w,h);
    var gaps=anyOff();
    g.fillStyle=gaps?'#ffb547':'#1898ff'; g.fillRect(0,0,w,8);
    g.textBaseline='alphabetic'; g.textAlign='left'; g.fillStyle='#9fa1c4'; g.font='600 30px Inter, sans-serif'; g.fillText(SOR[stage].t+'  |  demo',44,66);
    g.textAlign='right'; g.font='500 26px Inter, sans-serif'; g.fillStyle=gaps?'#ffb547':'#7cc4ff'; g.fillText(gaps?'● HAS GAPS':'● STREAMING',w-44,64);
    g.textAlign='left';
    if(gaps) g.fillStyle='#ffb547'; else { var gt=g.createLinearGradient(44,0,560,0); gt.addColorStop(0,'#9a7bff'); gt.addColorStop(1,'#1898ff'); g.fillStyle=gt; }
    g.font='600 104px termina, Inter, sans-serif'; g.fillText(SOR[stage].big,40,200);
    g.fillStyle='#c9cbe0'; g.font='400 30px Inter, sans-serif'; g.fillText(SOR[stage].sub,44,252);
    g.textAlign='right'; g.fillStyle='#9fa1c4'; g.font='500 28px Inter, sans-serif'; g.fillText('Demo events',w-44,146);
    g.fillStyle=gaps?'#ffb547':'#ffffff'; g.font='500 76px Inter, sans-serif'; g.fillText(fmt(inSysShown),w-44,226);
    var cols={live:'#4fb3ff',idle:'#6d7095',offline:'#ff5a6a'};
    var keys=['admit','hall','room','pharm','supply'], tw=(w-88-48)/5;
    keys.forEach(function(k,i){ var x=44+i*(tw+12), y=312, st=zst(k), c=cols[st];
      rr2(x,y,tw,220,18); g.fillStyle='rgba(255,255,255,0.05)'; g.fill(); g.lineWidth=3; g.strokeStyle=c+'aa'; g.stroke();
      g.fillStyle=c; rr2(x,y,tw,12,6); g.fill();
      g.textAlign='left'; g.fillStyle=st==='idle'?'#9fa1c4':'#ffffff'; g.font='600 27px Inter, sans-serif'; g.fillText(ZSHORT[k],x+16,y+72);
      g.fillStyle=c; g.font='600 25px Inter, sans-serif'; g.fillText(st==='idle'?'–':SLABEL[st],x+16,y+122);
      var bars=st==='live'?1:st==='offline'?.06:0;
      g.fillStyle='rgba(255,255,255,0.08)'; rr2(x+16,y+164,tw-32,18,9); g.fill();
      if(bars){ g.fillStyle=c; rr2(x+16,y+164,Math.max(18,(tw-32)*bars),18,9); g.fill(); } });
    g.textAlign='right'; g.fillStyle='rgba(201,203,224,.8)'; g.font='600 20px Inter, sans-serif'; g.fillText('Integrated by Levata',w-44,h-14); g.textAlign='left';
    sTex.needsUpdate=true;
  }
  drawScreen(); if(document.fonts && document.fonts.ready) document.fonts.ready.then(drawScreen);
  var hubPulse=0;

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
  /* ---------- events ---------- */
  var SUP=0, CLIN=1;   /* the two sides of the unit: supply chain (RFID) and clinical floor (mobility) */
  var flowAge=-1;
  function resetTourEvents(){ flowAge=-1; pkts.forEach(function(p){p.live=false;p.o.visible=false;}); ripples.forEach(function(r){r.t=1;r.o.visible=false;}); }
  /* one simulated scan or read. brk = the scan point that can be switched off; st = the side it belongs to (SUP or CLIN) */
  function emit(brk,st,pos,msg,short,kind,popAt){
    if(stage!==st) return false;
    captured++;
    if(brk && OFF[brk]){ MISSED[brk]++; if(MISSPOP[brk]) pop(popAt||pos,MISSPOP[brk],'miss'); return false; }
    if(short) pop(popAt||pos,short,kind);
    inSys++; spawn(pos,'dash'); ripple(pos.x,.05,pos.z,.7);
    /* one full 1-2-3 pass per event; a new event never restarts a pass that is still running */
    if(tourOn&&flowAge<0){ flowAge=0; var f1=document.querySelector('.tour-flow span'); if(f1) f1.textContent=(stage===SUP)?'1 \u00b7 Reader captures tag':'1 \u00b7 Device captures scan'; }
    pushLog(msg); return true;
  }
  function pid(){ return String(400+((Math.random()*60)|0)).padStart(4,'0'); }

  /* ---------- labels ---------- */
  var labelHost=$('labels'), labelEls={};
  var ANCH={admit:new V3(17.2,2.7,-7.5),room:new V3(-2.4,2.7,-7.6),pharm:new V3(-8.5,2.75,-7.2),supply:new V3(-16.2,2.75,-7.4),hall:new V3(.6,1.9,2.5),sys:new V3()};
  ZK.forEach(function(k){ var el=document.createElement('button'); el.type='button'; el.className='zlabel'; el.dataset.zone=k;
    el.innerHTML='<i></i><span>'+ZNAME[k]+'</span><em></em>'; el.addEventListener('click',function(){ if(tourOn) stopTour(); showZone(k); focus(k); $('now').hidden=true; });
    labelHost.appendChild(el); labelEls[k]=el; });
  /* a short caption pops up at the spot where each scan happens; amber when that scan point is switched off */
  var POPS=[]; (function(){ for(var i=0;i<7;i++){ var el=document.createElement('div'); el.className='scanpop'; el.style.display='none'; el.setAttribute('aria-hidden','true'); labelHost.appendChild(el); POPS.push({el:el,a:new V3(),t:9,life:3.6}); } })();
  var MISSPOP={wrist:'Checked by eye, not recorded',sso:'Signed on by typing',door:'No location update',store:'Not counted',bcma:'No scan, not recorded',tray:'Checked by hand'};
  function pop(pos,text,kind){ var best=null, i, q;
    for(i=0;i<POPS.length;i++){ q=POPS[i]; if(q.t<q.life && Math.abs(q.a.x-pos.x)<1.3 && Math.abs(q.a.z-pos.z)<1.3){ best=q; break; } }
    if(!best){ best=POPS[0]; for(i=1;i<POPS.length;i++) if(POPS[i].t>best.t) best=POPS[i]; }
    best.a.copy(pos); best.a.y+=.5; best.t=0; best.el.className='scanpop '+(kind||'ok');
    best.el.innerHTML='<i>'+(kind==='miss'||kind==='warn'?'!':'\u2713')+'</i><span>'+text+'</span>'; }
  function tickPops(dt){ var far=getZ()<.7*fit(); for(var i=0;i<POPS.length;i++){ var q=POPS[i]; if(q.t>=q.life||far){ if(q.el.style.display!=='none') q.el.style.display='none'; if(far) q.t=q.life; continue; }
      q.t+=dt; q.a.y+=dt*.1; if(proj(q.a,q.el)) q.el.style.opacity=Math.min(1,q.t*7)*Math.min(1,(q.life-q.t)*2.5); } }
  var HWL=[{k:'wb',a:new V3(11.95,1.75,-4.62),s:CLIN,f:'admit'},{k:'sso',a:new V3(BADGE.x+1.5,.7,BADGE.z+.5),s:CLIN,f:'station'},{k:'kiosk',a:new V3(KIOSK.x,1.85,KIOSK.z),s:CLIN,f:'door'},
           {k:'door',a:new V3(DR.room.x,2.95,DZ),s:SUP,f:'door'},{k:'tag',a:new V3(-14.2,2.3,-5.0),s:SUP,f:'supply'},
           {k:'tray',a:new V3(TRAY.x-1.0,1.95,TRAY.z+.2),s:SUP,f:'pharm'},{k:'lbl',a:new V3(-7.0,1.6,-4.6),s:SUP,f:'pharm'}], hwEls={};
  HWL.forEach(function(h){ var el=document.createElement('button'); el.type='button'; el.className='zlabel hw'; el.dataset.reader=h.k;
    el.innerHTML='<i></i><span>'+HW[h.k].label+'</span><em>See device</em>';
    el.addEventListener('click',function(){ if(tourOn) stopTour(); showHW(h.k); focus(h.f); });
    labelHost.appendChild(el); hwEls[h.k]=el; });
  function refreshLabels(){ ZK.forEach(function(k){ var st=zst(k); labelEls[k].setAttribute('data-s',st); labelEls[k].querySelector('em').textContent=SLABEL[st]; }); }
  refreshLabels();
  var hh=$('hh'), headW=new V3();

  /* ---------- camera focus ---------- */
  window.__hcFly=function(x,y,z,zoom){ flyTo([x,y,z],zoom,.3); };
  if(/[?&]debug=1/.test(location.search)) window.__hcDbg={scene:scene,renderer:renderer,camera:camera,hooks:HOOKS};
  var STAGECAM=[{t:[-9.5,1,-2.9],z:1.5},{t:[6.2,1,-3.0],z:1.62}];
  var FOCUS={all:{t:[-1,1,-2.3],z:1.02}, admit:{t:[12.6,1,-4.4],z:2.5}, room:{t:[1.8,1,-5.2],z:2.3}, pharm:{t:[-8.6,1,-4.9],z:2.5}, supply:{t:[-17.4,1,-4.8],z:2.3}, hall:{t:[1.5,1,1.2],z:1.8},
             roomHero:{t:[BED.x+.5,1.0,BED.z],z:3.6,p:1.08,a:.8}, roomMed:{t:[BED.x+.5,1.0,BED.z],z:3.6,p:1.08,a:.8}, station:{t:[8.3,1.1,1.5],z:3.2,p:1.05,a:.7}, door:{t:[DR.room.x-1.5,1.2,DZ+.6],z:2.3}};
  var tween=null;
  var _sph=new THREE.Spherical();
  function flyTo(t,z,dur,pol,az){ _sph.setFromVector3(tmpV.subVectors(camera.position,target)); var th1=null; if(az!=null){ var dth=az-_sph.theta; dth=Math.atan2(Math.sin(dth),Math.cos(dth)); th1=_sph.theta+dth; }
    tween={from:target.clone(),to:new V3(t[0],t[1],t[2]),z0:getZ(),z1:z*fit(),t:0,d:dur||1.5,p0:_sph.phi,p1:pol==null?null:pol,th0:_sph.theta,th1:th1}; }
  function focus(k){
    if(k==='stage'){ var s=STAGECAM[stage]; flyTo(s.t,s.z); }
    else if(k==='sys'){ if(stage===CLIN) flyTo([9.5,1.8,-5.4], 2.4); else flyTo([-19.6,2.0,1.1], 2.3); }
    else if(FOCUS[k]){ flyTo(FOCUS[k].t,FOCUS[k].z,FOCUS[k].p!=null?2.2:null,FOCUS[k].p,FOCUS[k].a); }
  }
  function ease(t){ return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2; }
  function backOut(t){ var c1=1.4,c3=c1+1; return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2); }
  var lv=[1,0], runTok=0, moveTok=-1;
  function onStage(i,fromTour){
    refreshLabels(); drawScreen(); runTok++; POPS.forEach(function(q){ q.t=q.life; });
    if(!fromTour){ userMoved=false; focus('stage'); }
  }
  function cueStep(f){
    if(f==='admit'){ ADM.ph='print'; ADM.t=0; ADM.fresh=true; VI.g.position.set(ADM_DESK[0],0,ADM_DESK[1]); face(VI,0,-1); VI.fade=1; wring.visible=false; } if(f==='station'){ SS.ph='tap'; SS.t=-.8; SS.fired=false; SS.open=false; SN.g.position.set(SS_SPOT[0],0,SS_SPOT[1]); face(SN,0,1); }
    if(f==='roomHero'||f==='roomMed'){ BS.ph=f==='roomMed'?'scanM':'scanW'; BS.t=-.8; BS.fired=false; NU.g.position.set(BS_BED[0],0,BS_BED[1]); face(NU,1,0); NUdev.visible=true; medBox.visible=true; }
    if(f==='pharm'){ TS.ph='hold'; TS.t=0; TS.n=2; } if(f==='supply') tStore=.6;
    if(f==='door'){ trSeg=1; trU=.72; trHold=0; trDir=1; }
  }
  function setAuto(){ if(controls) controls.autoRotate=false; }

  /* ---------- loop ---------- */
  var last=performance.now(), clock=0, dashT=0;
  /* ---------- the admission moment: walk in, band prints, clerk bands the wrist, patient heads for the room ---------- */
  var ADM_DESK=[12.3,-3.75], ADM_IN=[[15.6,.45],[10.1,.45],[10.1,-1.8],ADM_DESK], ADM_OUT=[ADM_DESK,[10.1,-1.8],[10.1,.45],[DR.room.x+1.0,.45]];
  var ADM={ph:'in',t:0,seg:0,u:0,fresh:false}, ADM_W=new V3(12.38,1.135,-4.4), ADM_H=new V3(12.38,1.14,-4.5), admV=new V3(), admY=new V3(0,1,0);
  VI.g.position.set(ADM_IN[0][0],0,ADM_IN[0][1]); VI.fade=0; VI.reach={R:ADM_H,wR:0}; CL.reach={R:new V3(),wR:0};
  function pathWalk(P,st,path,dt,speed){ if(st.seg>=path.length-1) return true; var a=path[st.seg], b=path[st.seg+1], L=Math.hypot(b[0]-a[0],b[1]-a[1])||1; st.u+=dt*speed/L;
    if(st.u>=1){ st.seg++; st.u=0; if(st.seg>=path.length-1){ P.g.position.set(b[0],0,b[1]); animWalk(P,dt,0,0); return true; } a=path[st.seg]; b=path[st.seg+1]; }
    P.g.position.set(a[0]+(b[0]-a[0])*st.u,0,a[1]+(b[1]-a[1])*st.u); face(P,b[0]-a[0],b[1]-a[1]); animWalk(P,dt,6.5,.25); return false; }
  function admWalk(path,dt,speed){ return pathWalk(VI,ADM,path,dt,speed); }
  function sm(x){ x=Math.max(0,Math.min(1,x)); return x*x*(3-2*x); }
  function stepAdmission(dt,slow){
    var A=ADM; A.t+=dt;
    if(A.ph==='in'){ VI.fade=Math.min(1,(VI.fade||0)+dt*2.5); if(admWalk(ADM_IN,dt,1.35*slow)){ face(VI,0,-1); A.ph='print'; A.t=0; A.fresh=true; } }
    else if(A.ph==='print'){
      if(A.fresh&&A.t>.7){ A.fresh=false; if(emit(null,CLIN,WBP,'Wristband printed \u00b7 barcode issued at admission','Wristband printed')) flash(wbPrinter); }
      bandG.visible=true; bandG.position.copy(BAND_SLOT); bandG.rotation.set(0,0,0); bandG.scale.z=Math.max(.001,sm((A.t-.7)/2.2));
      CL.reach.R.copy(BAND_SLOT); CL.reach.R.z+=.06; CL.reach.wR=sm((A.t-2.2)/1.0); CL.lean=.16*CL.reach.wR;
      VI.reach.wR=sm((A.t-1.8)/1.2); VI.lean=.2*VI.reach.wR;
      if(A.t>3.4){ A.ph='carry'; A.t=0; } }
    else if(A.ph==='carry'){ var e=sm(A.t/1.8);
      admV.lerpVectors(BAND_SLOT,ADM_W,e); admV.y+=Math.sin(e*Math.PI)*.07; CL.reach.R.copy(admV); CL.reach.wR=1; CL.lean=.16+.1*e; VI.reach.wR=1; VI.lean=.2;
      bandG.position.copy(CL.real&&CL.handR?CL.handR:admV); bandG.position.y+=.012; bandG.scale.z=1-.5*e;
      if(A.t>1.8){ A.ph='wrap'; A.t=0; wringM.emissiveIntensity=2.4; } }
    else if(A.ph==='wrap'){ bandG.visible=false; wring.visible=true;
      CL.reach.wR=1-sm((A.t-1.0)/.8); CL.lean=.26*CL.reach.wR; wringM.emissiveIntensity=Math.max(.25,wringM.emissiveIntensity-dt*1.6);
      if(A.t>2.1){ A.ph='leave'; A.t=0; A.seg=0; A.u=0; } }
    else if(A.ph==='leave'){ CL.reach.wR=0; CL.lean=0; VI.reach.wR=1-sm(A.t/.6); VI.lean=.2*VI.reach.wR; wringM.emissiveIntensity=Math.max(.25,wringM.emissiveIntensity-dt);
      if(A.t>.6){ var done=admWalk(ADM_OUT,dt,1.35*slow); if(!VI.real) wring.visible=false;
        if(done||A.seg>=ADM_OUT.length-2&&A.u>.75){ VI.fade=Math.max(0,VI.fade-dt*2.2); if(VI.fade<=0){ A.ph='wait'; A.t=0; wring.visible=false; } } } }
    else if(A.ph==='wait'){ if(A.t>1.2){ VI.g.position.set(ADM_IN[0][0],0,ADM_IN[0][1]); A.seg=0; A.u=0; A.ph='in'; } }
    /* the band on the wrist follows the forearm once it is on */
    if(wring.visible){ if(VI.real&&VI.wristR){ wring.position.copy(VI.wristR); wring.quaternion.setFromUnitVectors(admY,VI.wristDir); } else { wring.position.copy(ADM_W); wring.rotation.set(Math.PI/2,0,0); } }
  }
  /* ---------- the bedside moment: chart at the workstation, walk to the bed, scan the wristband, scan the medication, give it ---------- */
  var BS_WOW=[-2.3,-3.8], BS_BED=[BED.x-1.2,BED.z+.35], BS_GO=[BS_WOW,[-1.35,-5.0],BS_BED], BS_BACK=[BS_BED,[-1.35,-5.0],BS_WOW];
  var BS={ph:'chart',t:0,seg:0,u:0,fired:false}, bsR=new V3(), bsL=new V3(), bsAim=new V3(), bedOn=false;
  NU.g.position.set(BS_WOW[0],0,BS_WOW[1]); face(NU,0,1); NU.reach={R:bsR,wR:0,L:bsL,wL:0};
  function stepBedside(dt,slow){
    var B=BS, wR=0, wL=0, on=false, nx, nz; B.t+=dt; NU.aimAt=null; NU.lean=0;
    if(B.ph==='chart'){ face(NU,0,1); NUdev.visible=false; medBox.visible=false; bsR.set(BS_WOW[0]-.13,1.15,BS_WOW[1]+.42); bsL.set(BS_WOW[0]+.15,1.15,BS_WOW[1]+.42); wR=wL=1; NU.lean=.08;
      if(B.t>3.0){ B.ph='go'; B.t=0; B.seg=0; B.u=0; } }
    else if(B.ph==='go'){ NUdev.visible=true; medBox.visible=true; if(pathWalk(NU,B,BS_GO,dt,1.25*slow)){ face(NU,1,0); B.ph='scanW'; B.t=0; B.fired=false; } }
    else if(B.ph==='scanW'){ face(NU,1,0); NUdev.visible=true; medBox.visible=true; bsR.set(WRIST.x-.36,WRIST.y+.34,WRIST.z+.05); wR=1; NU.aimAt=WRIST; NU.lean=.1; on=B.t>.7&&B.t<3.0&&!OFF.wrist;
      if(!B.fired&&B.t>1.3){ B.fired=true; if(emit('wrist',CLIN,WRIST,'Wristband scan \u00b7 patient confirmed against the record','Patient confirmed')){ wbMat.emissiveIntensity=2.2; devOk=1; devOkM.map=SCRN.hhPat; } }
      if(B.t>3.6){ B.ph='scanM'; B.t=0; B.fired=false; } }
    else if(B.ph==='scanM'){ nx=NU.g.position.x; nz=NU.g.position.z; bsL.set(nx+.38,1.2,nz-.13); bsR.set(nx+.2,1.4,nz+.17); wR=wL=1; medBox.getWorldPosition(bsAim); NU.aimAt=bsAim; on=B.t>.8&&B.t<3.0&&!OFF.bcma;
      if(!B.fired&&B.t>1.4){ B.fired=true; if(emit('bcma',CLIN,bsAim.clone(),'Medication scan \u00b7 matches the active order','Medication matches the order')){ flash(medBox); devOk=1; devOkM.map=SCRN.hhMed; } }
      if(B.t>3.6){ B.ph='give'; B.t=0; } }
    else if(B.ph==='give'){ bsL.set(BED.x-.42,1.02,BED.z-.1); wL=1; NU.lean=.16*sm(B.t/1.0); if(B.t>1.5) medBox.visible=false; if(B.t>2.6){ B.ph='back'; B.t=0; B.seg=0; B.u=0; } }
    else if(B.ph==='back'){ medBox.visible=false; if(pathWalk(NU,B,BS_BACK,dt,1.25*slow)){ B.ph='chart'; B.t=0; } }
    var k=Math.min(1,dt*5); NU.reach.wR+=(wR-NU.reach.wR)*k; NU.reach.wL+=(wL-NU.reach.wL)*k;
    bedOn=on&&stage===CLIN; NUcone.a.visible=NUcone.b.visible=bedOn; NUcone.a.material.opacity=.3+.08*Math.sin(clock*9); waves(NUcone,dt*slow,bedOn);
    devOk=Math.max(0,devOk-dt*.45); devOkM.opacity=Math.min(1,devOk*1.6);
    wbMat.emissiveIntensity=Math.max(0,wbMat.emissiveIntensity-dt*2.2);
    if(!NU.real){ NU.armR.g.rotation.x+=(((B.ph==='scanW'||B.ph==='scanM')?-1.2:-.3)-NU.armR.g.rotation.x)*k; NU.armL.g.rotation.x+=(((B.ph==='scanM'||B.ph==='give')?-1.05:-.3)-NU.armL.g.rotation.x)*k; }
  }
  /* ---------- the sign-on moment: walk up to the shared workstation, tap the badge, work, walk on; the workstation locks behind her ---------- */
  var SS_SPOT=[8.4,1.32], SS_AWAY=[5.7,1.7], SS_IN=[SS_AWAY,[7.5,1.4],SS_SPOT], SS_OUT=[SS_SPOT,[7.5,1.4],SS_AWAY];
  var stGreen=C('#53d769');
  var SS={ph:'in',t:0,seg:0,u:0,fired:false,open:false}, ssL=new V3(), ssR=new V3(); SN.reach={L:ssL,wL:0,R:ssR,wR:0};
  function stepStation(dt,slow){
    var S=SS, wL=0, wR=0; S.t+=dt; SN.lean=0;
    if(S.ph==='in'){ if(pathWalk(SN,S,SS_IN,dt,1.2*slow)){ face(SN,0,1); S.ph='tap'; S.t=0; S.fired=false; } }
    else if(S.ph==='tap'){ face(SN,0,1); ssL.set(BADGE.x,BADGE.y+.07,BADGE.z-.02); wL=1; SN.lean=.14;
      if(!S.fired&&S.t>1.0){ S.fired=true; if(emit('sso',CLIN,BADGE,'Badge tap \u00b7 clinician signed on','Signed on')) badgeGlow=1; S.open=true; }
      if(S.t>2.4){ S.ph='work'; S.t=0; } }
    else if(S.ph==='work'){ ssL.set(SS_SPOT[0]+.2,1.14,SS_SPOT[1]+.48); ssR.set(SS_SPOT[0]-.08,1.14,SS_SPOT[1]+.48); wL=wR=1; SN.lean=.1; if(S.t>6.5){ S.ph='out'; S.t=0; S.seg=0; S.u=0; S.open=false; } }
    else if(S.ph==='out'){ if(pathWalk(SN,S,SS_OUT,dt,1.2*slow)){ S.ph='away'; S.t=0; } }
    else if(S.ph==='away'){ face(SN,1,0); if(S.t>1.0){ S.ph='in'; S.t=0; S.seg=0; S.u=0; } }
    var k=Math.min(1,dt*5); SN.reach.wL+=(wL-SN.reach.wL)*k; SN.reach.wR+=(wR-SN.reach.wR)*k;
    stLedM.color.copy(S.open?stGreen:COL.amber); wowScr.material.map=S.open?SCRN.chart:SCRN.lock;
    badgeGlow=Math.max(0,badgeGlow-dt*1.2); badgePadM.opacity=lv[CLIN]*(OFF.sso?0:.18+.1*Math.sin(clock*3)+badgeGlow*.6);
    if(!SN.real) SN.armR.g.rotation.x=-.9-badgeGlow*.5;
  }
  /* ---------- the tray moment: the pharmacist slides a tray into the station, it is read in one pass, a missing item shows as a gap ---------- */
  var tsPop=new V3(TRAY.x-.75,TRAY.y-.35,TRAY.z+.3);
  var TS={ph:'hold',t:0,n:0,fired:false,miss:false}, tsR=new V3(), tsL=new V3(), tsW=new V3(); PH.reach={R:tsR,wR:1,L:tsL,wL:1};
  function stepTray(dt,slow){
    var T=TS, e; T.t+=dt;
    if(T.ph==='hold'){ if(T.t<dt*1.5){ T.n++; T.miss=(T.n%3===0); trayItems[5].visible=!T.miss; trayGap.material.opacity=0; } trayG.position.set(0,.22,-.36); if(T.t>1.4){ T.ph='in'; T.t=0; } }
    else if(T.ph==='in'){ e=sm(T.t/1.3); trayG.position.set(0,.22*(1-e),-.36*(1-e)); if(T.t>1.3){ T.ph='read'; T.t=0; T.fired=false; } }
    else if(T.ph==='read'){ trayG.position.set(0,0,0);
      if(!T.fired&&T.t>.6){ T.fired=true; if(emit('tray',SUP,TRAY,T.miss?'Tray read \u00b7 1 item flagged for restock':'Tray read \u00b7 kit complete',T.miss?'1 item missing':'Kit complete',T.miss?'warn':'ok',tsPop)){ trayItems.forEach(flash); trayGlow=1; for(var mi2=0;mi2<5;mi2++) flashInst(meds,(Math.random()*medList.length)|0); } else T.miss=false; }
      if(T.miss&&T.fired) trayGap.material.opacity=.55+.4*Math.sin(clock*8);
      if(T.t>3.4){ T.ph='out'; T.t=0; } }
    else if(T.ph==='out'){ e=sm(T.t/1.3); trayG.position.set(0,.22*e,-.36*e); if(T.miss) trayGap.material.opacity=.55+.4*Math.sin(clock*8); if(T.t>1.3){ T.ph='hold'; T.t=0; } }
    trayG.getWorldPosition(tsW); tsR.set(tsW.x-.2,tsW.y+.1,tsW.z-.2); tsL.set(tsW.x+.2,tsW.y+.1,tsW.z-.2); PH.lean=.3*(1+trayG.position.z/.36);
    trayGlow=Math.max(0,trayGlow-dt*1.1); trayFieldM.opacity=OFF.tray?0:lv[SUP]*(.05+.03*Math.sin(clock*4)+trayGlow*.45);
  }
  var storeN=0, tAdmit=2, tBadge=3.5, tBed=1.5, bedStep=0, tTray=2, trayN=0, tLbl=5, tStore=1.5, tStray=6, tBin=1, tBedPump=4;
  var STx=-18, STdir=1, STpause=0;
  /* transporter path: equipment room door, along the corridor, into the patient room, and back */
  var PATH=[[DR.supply.x,-3.0],[DR.supply.x,.15],[DR.room.x,.15],[DR.room.x,-2.9]], trSeg=0, trU=0, trDir=1, trHold=1, trPrevZ=-3, trPos=new V3();
  var _p=new V3(), perfT=0, perfN=0, slowN=0, shadowLow=false, wbGlow=0, badgeGlow=0, trayGlow=0;
  function proj(v,el){ _p.copy(v).project(camera); var x=(_p.x*.5+.5)*W, y=(-_p.y*.5+.5)*H;
    var on=x>-80&&x<W+80&&y>-30&&y<H+30; el.style.display=on?'':'none'; if(on){ el.style.left=x+'px'; el.style.top=y+'px'; } return on; }
  var linkP=$('link-p'), linkC=$('link-c'), stageEl=$('stage'), _h=new V3(), dashOff=0;
  function drawLink(){
    var sor=$('sor');
    if(!sor || sor.offsetParent===null){ linkP.setAttribute('d',''); linkC.setAttribute('r',0); return; }
    _h.copy(dashNow().position).project(camera);
    var hx=(_h.x*.5+.5)*W, hy=(-_h.y*.5+.5)*H;
    var sr=stageEl.getBoundingClientRect(), pr=sor.getBoundingClientRect();
    var px=pr.left-sr.left, py=pr.top-sr.top+Math.min(64,pr.height/2);
    if(hx>px-20){ linkP.setAttribute('d',''); linkC.setAttribute('r',0); return; }
    var mx=(hx+px)/2;
    linkP.setAttribute('d','M'+hx.toFixed(1)+' '+hy.toFixed(1)+' C'+mx.toFixed(1)+' '+hy.toFixed(1)+' '+mx.toFixed(1)+' '+py.toFixed(1)+' '+px.toFixed(1)+' '+py.toFixed(1));
    linkP.setAttribute('class', anyOff()?'':'live');
    linkC.setAttribute('cx',px.toFixed(1)); linkC.setAttribute('cy',py.toFixed(1)); linkC.setAttribute('r',4);
    linkC.setAttribute('class', anyOff()?'':'live');
    if(!REDUCED){ dashOff=(dashOff-1.2)%1000; linkP.style.strokeDashoffset=dashOff; }
  }
  function stepTransporter(dt,slow){
    if(trHold>0){ trHold-=dt; animWalk(TR,dt,0,0); return; }
    var a=PATH[trSeg], b=PATH[trSeg+1], L=Math.hypot(b[0]-a[0],b[1]-a[1]);
    trU+=trDir*dt*1.05*slow/L;
    if(trU>1){ if(trSeg<PATH.length-2){ trSeg++; trU=0; } else { trU=1; trDir=-1; trHold=2.2; } }
    else if(trU<0){ if(trSeg>0){ trSeg--; trU=1; } else { trU=0; trDir=1; trHold=2.2; } }
    a=PATH[trSeg]; b=PATH[trSeg+1];
    var x=a[0]+(b[0]-a[0])*trU, z=a[1]+(b[1]-a[1])*trU, dx=(b[0]-a[0])*trDir, dz=(b[1]-a[1])*trDir, n=Math.hypot(dx,dz)||1; dx/=n; dz/=n;
    TR.g.position.set(x,0,z); face(TR,dx,dz); animWalk(TR,dt,6.5*slow,.25);
    /* the pump rolls beside the porter, on a fixed side of each corridor segment, and glides round corners */
    var sx=Math.abs(b[1]-a[1])>Math.abs(b[0]-a[0])?.55:0, sz=sx?0:.55, pk=Math.min(1,dt*5);
    movePump.g.position.x+=((x+sx)-movePump.g.position.x)*pk; movePump.g.position.z+=((z+sz)-movePump.g.position.z)*pk;
    /* doorway reads: the pump crosses the reader line */
    var pz=movePump.g.position.z;
    if((trPrevZ-DZ)*(pz-DZ)<0){ var dr=Math.abs(x-DR.supply.x)<1?DR.supply:DR.room, where=dr===DR.supply?'Equipment room door':'Patient room 204 door';
      trPos.set(dr.x,1.1,DZ); if(emit('door',SUP,trPos,'Pump 0417 · last seen · '+where,'Pump 0417 seen at this door')){ dr.pulse=1; flash(movePump.body); ripple(dr.x,.05,DZ,1.4); } }
    trPrevZ=pz;
  }
  function tick(now){
    var rawDt=(now-last)/1000; var dt=Math.min(rawDt,.05); last=now; if(!motionPaused)clock+=dt;
    /* frame pacing: ambient occlusion starts off and comes on once a 2.5 second window averages 51 fps or better. It then gets a
       short trial (about a second, after the first frames settle): below 50 fps it is dropped at once. After the trial it still has
       to hold about 47 fps, so it only stays where it costs nothing a visitor would notice. Without it, a run below 32 fps steps the pixel ratio and then the shadow map down. */
    if(!QFORCE && rawDt<.25 && aoProbe>=0){ aoProbe+=rawDt; if(aoProbe>.45){ probeT+=rawDt; probeN++; }
      if(aoProbe>1.5 && probeN>3){ var pavg=probeT/probeN; aoProbe=-1; perfT=0; perfN=0; slowN=0;
        if(pavg>.020){ if(HOOKS.degrade) HOOKS.degrade(); aoTry=-1; aoMem('0'); } else aoMem('1'); } }
    else if(!QFORCE && rawDt<.25 && clock>5){ perfT+=rawDt; perfN++; if(perfT>2.5){ var avg=perfT/perfN; perfT=0; perfN=0;
      if(aoTry===0 && avg<.0195){ aoTry=(HOOKS.upgrade && HOOKS.upgrade())?1:-1; slowN=0; if(aoTry===1){ aoProbe=0; probeT=0; probeN=0; } }
      else slowN=avg>(aoTry===1?.0215:.031)?slowN+1:0;
      if(slowN>=2){ slowN=0; if(HOOKS.degrade && HOOKS.degrade()){ if(aoTry===1) aoMem('0'); aoTry=-1; } else if(curPR>1){ curPR=Math.max(1,curPR-.25); renderer.setPixelRatio(curPR); onResize(); }
        else if(!shadowLow){ shadowLow=true; sun.shadow.mapSize.set(1024,1024); if(sun.shadow.map){ sun.shadow.map.dispose(); sun.shadow.map=null; } renderer.shadowMap.needsUpdate=true; } } } }
    dwell[stage]+=dt;
    if(!motionPaused){
    if(tourOn){
      if(flowAge>=0){ flowAge+=dt; var phase=flowAge<.8?0:flowAge<1.6?1:2; document.querySelectorAll('.tour-flow span').forEach(function(el,i){ el.classList.toggle('active',flowAge<=2.5&&i===phase); }); if(flowAge>3.3) flowAge=-1; }
      if(tourAuto && performance.now()-lastInteract>2500){ tourT+=dt; $('card-prog').style.width=Math.min(100,tourT/TOUR[tourIdx].d*100)+'%'; if(tourT>TOUR[tourIdx].d) nextStep(true); }
    } else { idleT+=dt; if(KIOSK && idleT>60){ idleT=0; if(stage!==0) setStage(0,false); startTour(true); } }
    var k=1-Math.pow(.002,dt), slow=REDUCED?.45:1;
    for(var s=0;s<2;s++) lv[s]+=((stage===s?1:0)-lv[s])*k;

    /* zone overlays */
    Object.keys(zoneFx).forEach(function(z){ var st=zst(z), f=zoneFx[z]; f.o+=(TINT[st]-f.o)*k; f.b+=(BORD[st]-f.b)*k; f.om.opacity=f.o; f.om.color.copy(COL.red);
      f.bm.opacity=f.b*(.7+.3*Math.sin(clock*2)); f.bm.color.copy(st==='offline'?COL.red:COL.azure); });

    /* CLINICAL: admission wristband, badge tap */
    stepAdmission(dt,slow);
    stepStation(dt,slow);
    stepBedside(dt,slow);
    NU.head.rotation.y=Math.sin(clock*.4)*.15; SN.head.rotation.y=Math.sin(clock*.5)*.2;

    /* SUPPLY: storage read, doorway reads, bedside pump, the pump left in the corridor */
    stepTransporter(dt,slow);
    tStore-=dt; if(tStore<=0){ tStore=2.6+Math.random(); var pp=parked[(Math.random()*parked.length)|0], pn=pid(); storeN=(storeN||0)+1; pp.g.getWorldPosition(tmpV); tmpV.y=1.1; if(emit('store',SUP,tmpV.clone(),'Pump '+pn+' · available · Equipment room',storeN%3===1?'Pump '+pn+' available':null)){ flash(pp.body); } }
    tBedPump-=dt; if(tBedPump<=0){ tBedPump=7; bedPump.g.getWorldPosition(tmpV); tmpV.y=1.1; if(emit('door',SUP,tmpV.clone(),'Pump 0412 · in use · Patient room 204','Pump 0412 in use')) flash(bedPump.body); }
    tStray-=dt; if(tStray<=0){ tStray=9; strayPump.g.getWorldPosition(tmpV); tmpV.y=1.1; if(emit('door',SUP,tmpV.clone(),'Pump 0388 · last seen · East corridor','Pump 0388 last seen here')) flash(strayPump.body); }
    var tagI=.2+lv[SUP]*(.9+.5*Math.sin(clock*4));
    parked.forEach(function(p){ p.tag.material.emissiveIntensity=tagI; }); [movePump,bedPump,strayPump].forEach(function(p){ p.tag.material.emissiveIntensity=tagI; });
    ['supply','room'].forEach(function(d){ var r=DR[d]; r.pulse=Math.max(0,r.pulse-dt*1.6); r.fm.opacity=OFF.door?0:lv[SUP]*(.05+.03*Math.sin(clock*4)+r.pulse*.3); });
    haloMat.opacity=lv[SUP]*(.3+.14*Math.sin(clock*2.4)); domeMat.opacity=lv[SUP]*(.028+.012*Math.sin(clock*2.2));
    /* supply tech sweeps the bins */
    if(STpause>0){ STpause-=dt; animWalk(ST,dt,0,0); } else { STx+=STdir*dt*.45*slow; if(STx>-15.2){STx=-15.2;STdir=-1;STpause=1.2;} if(STx<-20.8){STx=-20.8;STdir=1;STpause=1.2;} animWalk(ST,dt,7*slow,.22); }
    ST.g.position.set(STx,0,-6.45); ST.armR.g.rotation.x=-1.4+Math.sin(clock*1.2*slow)*.35;
    var stOn=stage===SUP; STcone.a.visible=STcone.b.visible=stOn; STcone.a.material.opacity=.26+.06*Math.sin(clock*9); waves(STcone,dt*slow,stOn);
    tBin-=dt; if(stOn && tBin<=0){ tBin=.35; var best=-1, bd=9; for(var bi=0;bi<binList.length;bi++){ var d2=Math.abs(binList[bi].x-STx)+Math.random()*.6; if(d2<bd){ bd=d2; best=bi; } }
      if(best>=0 && bd<.7){ flashInst(bins,best); if(Math.random()<.25){ var b0=binList[best]; tmpV.set(b0.x,b0.y,b0.z); emit(null,SUP,tmpV.clone(),'Supply bin scanned · count updated'); } } }

    /* SUPPLY: pharmacy tray read and label print */
    stepTray(dt,slow);
    tLbl-=dt; if(tLbl<=0){ tLbl=7+Math.random()*2; lblPrinter.getWorldPosition(tmpV); if(emit(null,SUP,tmpV.clone(),'Medication label printed')) flash(lblPrinter); }
    if(!PH.real) PH.armR.g.rotation.x=-.8+Math.sin(clock*1.6)*.12-trayGlow*.3; PH.head.rotation.y=Math.sin(clock*.45)*.25;
    CL.armR.g.rotation.x=-.7+Math.sin(clock*2.1)*.08; VI.head.rotation.y=Math.sin(clock*.5)*.2;

    /* flashes */
    decayInst(bins,dt); decayInst(meds,dt);
    for(var fi=0;fi<flashers.length;fi++){ var fm=flashers[fi]; if(fm.userData.f>0||fm.userData.lit){ fm.userData.f=Math.max(0,fm.userData.f-dt*1.2); fm.material.emissive.copy(COL.azure).multiplyScalar(fm.userData.f*.9); fm.userData.lit=fm.userData.f>0; } }
    tickRipples(dt);

    /* monitor */
    hubPulse=Math.max(0,hubPulse-dt*2.5);
    monGlowMat.opacity=Math.min(.9,.16+.08*Math.sin(clock*3)+hubPulse*.6); monGlowMat.color.copy(anyOff()?COL.amber:COL.azure);
    if(stage===CLIN){ monGlowMat2.opacity=monGlowMat.opacity; monGlowMat2.color.copy(monGlowMat.color); monGlowMat.opacity=.04; } else monGlowMat2.opacity=.04;
    dashA.copy(dashNow().position);
    inSysShown+=(inSys-inSysShown)*Math.min(1,dt*3); if(Math.abs(inSys-inSysShown)<.5) inSysShown=inSys;
    dashT-=dt; if(dashT<=0){ dashT=.2; tickSOR(); drawScreen(); refreshLabels(); }

    /* packets */
    var pscale=Math.max(1,1.15/getZ());
    for(var pi2=0;pi2<pkts.length;pi2++){ var p=pkts[pi2]; if(!p.live) continue;
      if(p.delay>0){ p.delay-=dt; p.o.visible=false; continue; }
      p.t+=dt*p.sp; if(p.t>=1){ p.live=false; p.o.visible=false; hubPulse=1; continue; }
      bez(p.a, dashA, p.t, p.o.position); p.o.visible=true; p.o.scale.setScalar(pscale*(1.25-.3*p.t)); p.m.opacity=Math.min(1,(1-p.t)*2.5); }
    }
    /* camera */
    if(tween){ tween.t+=REDUCED?1:dt/tween.d; var e=ease(Math.min(1,tween.t)); tmpV.lerpVectors(tween.from,tween.to,e); tmpV2.subVectors(tmpV,target);
      camera.position.add(tmpV2); target.copy(tmpV); setZ(tween.z0+(tween.z1-tween.z0)*e); if(tween.p1!=null){ _sph.setFromVector3(tmpV2.subVectors(camera.position,target)); _sph.phi=tween.p0+(tween.p1-tween.p0)*e; if(tween.th1!=null) _sph.theta=tween.th0+(tween.th1-tween.th0)*e; camera.position.copy(target).add(tmpV2.setFromSpherical(_sph)); } if(tween.t>=1) tween=null; }
    if(controls) controls.update(); else camera.lookAt(target);

    /* shadows are redrawn on every other frame, and only once a frame however many passes the pipeline draws */
    if(((frameN++)&1)===0) renderer.shadowMap.needsUpdate=true;
    if(HOOKS.render) HOOKS.render(); else renderer.render(scene,camera);

    /* overlays */
    ANCH.sys.copy(dashNow().position); if(stage===CLIN){ ANCH.sys.y+=1.9; ANCH.sys.x-=1.0; } else { ANCH.sys.y+=1.55; ANCH.sys.x+=.3; }
    var far=getZ()<.7*fit();
    ZK.forEach(function(z){ if(far && z!=='sys'){ labelEls[z].style.display='none'; } else proj(ANCH[z],labelEls[z]); });
    tickPops(dt);
    HWL.forEach(function(h){ var el=hwEls[h.k]; if(stage!==h.s || getZ()<1.05*fit()){ el.style.display='none'; } else proj(h.a,el); });
    drawLink();
    NU.head.getWorldPosition(headW); headW.y+=.3;
    if(stage===CLIN && getZ()>=1.05*fit() && BS.ph!=='scanW' && BS.ph!=='scanM'){ hh.hidden=false; hh.setAttribute('data-s','sync'); if(!hh._t){ hh.innerHTML='Clinical handheld<u>See devices</u>'; hh._t=1; } proj(headW,hh); } else hh.hidden=true;

    $('hud-cap').textContent=fmt(captured); $('hud-sys').textContent=fmt(inSysShown);
    requestAnimationFrame(tick);
  }

  var userMoved=false;
  if(controls) controls.addEventListener('start', function(){ userMoved=true; tween=null; moveTok=runTok; });
  function onResize(){ W=Math.max(1,host.clientWidth); H=Math.max(1,host.clientHeight); renderer.setSize(W,H); if(HOOKS.resize) HOOKS.resize(W,H);
    camera.aspect=W/H;
    if(!userMoved && !tween) setZ(STAGECAM[stage].z*fit());
    camera.updateProjectionMatrix(); }
  setTimeout(onResize,60); setTimeout(onResize,600);
  if(window.ResizeObserver) new ResizeObserver(onResize).observe(host); else window.addEventListener('resize',onResize);

  if(ENV) scene.traverse(function(o){ var m=o.material; if(!m) return; (Array.isArray(m)?m:[m]).forEach(function(mm){ if(mm.isMeshStandardMaterial) mm.envMapIntensity=mm.roughness<.45?.8:.45; }); });
  if(HOOKS.ready) HOOKS.ready({renderer:renderer,scene:scene,camera:camera,tier:TIER});
  requestAnimationFrame(tick);
  return {cueStep:cueStep, resetTourEvents:resetTourEvents, onStage:onStage, focus:focus, setAuto:setAuto, refresh:function(){ refreshLabels(); drawScreen(); }};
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
