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
  introOnLoad: true
};
//@@ 75-88
var A = SETTINGS.assets;

/* =============================== CONTENT =============================== */
var NAMES = ['People','Pumps','Pills'];
var CONTENT = [
 { eyebrow:'Clinical mobility, patient identity', title:'Right patient, <em>every time.</em>',
   lede:'Care slows down when identity is checked by asking, typing and re-typing. <b>A badge tap and a scan from the clinical handheld do the checking,</b> so clinicians can stay with the patient.',
   installed:['Wristband printing at admission','Badge tap sign-on at shared workstations','Clinical handhelds at the bedside'],
   blockhead:'Where identity checks break down',
   blockers:[['01','Wristbands that will not scan','Smudged or worn bands push staff back to manual checks. The band and the printer matter as much as the scanner.'],
             ['02','Shared devices, slow sign-on','When signing on is slow, workarounds follow. A badge tap keeps each action tied to the person who took it.'],
             ['03','Devices not built for clinical use','Consumer phones are not made for disinfectants, long shifts or constant scanning. Healthcare devices are.']],
   delivers:[['Facility assessment','Walk the unit, map the gaps'],['Deployment and staging','Configured before it arrives'],['Device management','Monitored, updated, supported'],['Media and RFID programs','Wristbands, labels and tags that scan']],
   stats:[['57%','Hospitals surveyed that improved patient admission and assessment in the last two years'],['66%','Of those, the share that cut patient wait times at admission']],
   gateP:'How Levata approaches patient identification, clinical mobility and the devices behind them.',
   src:'Admission, station and bedside' },
 { eyebrow:'Clinical mobility, equipment', title:'Find the pump <em>from your handheld.</em>',
   lede:'Pumps, carts and wheelchairs go missing in hallways, closets and stairwells. <b>Tags and readers keep a last-seen location, and the clinical handheld shows it,</b> so staff spend less time searching.',
   installed:['RFID tags on mobile equipment','Fixed readers at doorways and storage','Last-seen location on the clinical handheld'],
   blockhead:'Why equipment goes missing',
   blockers:[['01','Holding on to equipment','When equipment is hard to find, units keep it close. Visibility makes sharing safe again.'],
             ['02','Buying what you already own','A shortage is often misplaced equipment. An accurate count comes before the next order.'],
             ['03','Missed cleaning and maintenance','Equipment that cannot be found cannot be cleaned or serviced on schedule.']],
   delivers:[['Facility assessment','Walk the unit, map the gaps'],['Deployment and staging','Configured before it arrives'],['Device management','Monitored, updated, supported'],['Media and RFID programs','Wristbands, labels and tags that scan']],
   stats:[['56 min','Weekly time each clinician spent searching for equipment at Hull University Teaching Hospitals before RFID tracking'],['88,000','Staff hours a year Hull reports saving since']],
   gateP:'How Levata approaches clinical mobility, asset tracking and RFID for hospitals.',
   src:'Doorway and storage readers' },
 { eyebrow:'Clinical mobility, medication', title:'Right medication, <em>right patient.</em>',
   lede:'Medication passes through many hands between pharmacy and bedside. <b>Each scan from the clinical handheld is a checkpoint</b> that confirms the right item reached the right patient.',
   installed:['RFID tray check in pharmacy','Medication label printing','Bedside medication scanning'],
   blockhead:'Where medication checks break down',
   blockers:[['01','Manual tray checks','Checking a tray item by item takes pharmacy time and invites misses.'],
             ['02','Labels that fail at the bedside','A label that will not scan sends the nurse back to typing.'],
             ['03','Scans that never reach the record','A scan helps only when the application checks it against the order and records the result.']],
   delivers:[['Facility assessment','Walk the unit, map the gaps'],['Deployment and staging','Configured before it arrives'],['Device management','Monitored, updated, supported'],['Media and RFID programs','Wristbands, labels and tags that scan']],
   stats:[['73%','Hospitals that improved medication administration and report fewer medication errors'],['62%','Hospitals surveyed that improved medication administration and verification in the last two years']],
   gateP:'How Levata approaches medication verification, labeling and scanning from pharmacy to bedside.',
   src:'Pharmacy and bedside' }
];
var GATE={h:'Get the healthcare solution brief.', meet:'Talk to a healthcare specialist', inside:'The Levata Healthcare Solution Brief and the healthcare product linecard.'};
var ZK = ['admit','hall','room','pharm','supply','sys'];
var ZNAME = {admit:'Admissions', hall:'Nurse station and corridor', room:'Patient room', pharm:'Pharmacy', supply:'Equipment and supply room', sys:'Clinical systems'};
var ZSHORT = {admit:'Admissions', hall:'Station', room:'Patient room', pharm:'Pharmacy', supply:'Equipment'};
/* which zones take part in each workflow */
var ZUSE = [{admit:1,hall:1,room:1},{supply:1,hall:1,room:1},{pharm:1,room:1}];
/* zone card copy: one entry per workflow, d = default when the zone is not part of the current workflow */
var ZCOPY = {
 admit:{0:['Identity starts at the front desk.','A wristband is printed with the patient’s barcode at admission. Every later step can confirm the right patient with a scan.'],
        d:['Where the wristband is issued.','Admissions prints the barcode wristband that the bedside scans depend on. See it in the People workflow.']},
 hall:{0:['A badge tap opens the right record.','Clinicians tap a badge to sign on to shared workstations and handhelds, so time goes to the patient instead of passwords.'],
       1:['Doorways record where equipment went.','Fixed readers capture the tag as tagged equipment passes. The location updates as a last-seen room: a starting point for the search, not a guarantee.'],
       d:['The path between pharmacy and bedside.','Sign-on and equipment movement happen here. See them in the People and Pumps workflows.']},
 room:{0:['Scan the wristband before care begins.','A clinical handheld reads the wristband and the application confirms the patient against the record.'],
       1:['The pump at the bedside is accounted for.','A tagged pump in use shows as in use in this room, so no one counts it as missing or available.'],
       2:['Match patient, medication and order.','The nurse scans the wristband, then the medication. The application checks both against the order before the dose is recorded.']},
 pharm:{2:['Check the whole tray in one read.','Tagged medications are read together at a tray station. The application compares the read to the kit list and flags what is missing.'],
        d:['Where medication checks begin.','Pharmacy verifies trays and labels medication before it reaches the unit. See it in the Pills workflow.']},
 supply:{1:['Know what is ready before anyone goes looking.','Tagged pumps are read where they are stored, and supply bins are scanned as they are restocked, so counts come from the room, not from a walk around the unit.'],
         d:['Clean equipment and supplies.','Pumps and supply bins are stored here. See how they are tracked in the Pumps workflow.']},
 sys:{0:['Identity events reach the record.','Wristband issue, sign-on and bedside confirmation arrive as events the clinical applications can act on.'],
      1:['One equipment view.','Stored, in use and last seen come together in one place, on the workstation or the handheld.'],
      2:['Medication checks on the record.','Tray reads and bedside scans arrive as events, so each check is documented when it happens.']}
};
function zcopy(k){ var z=ZCOPY[k]; return z[stage]||z.d||z[0]; }
var ZINST = {
 admit:{0:'Wristband printer at the desk',d:'Wristband printer at the desk'},
 hall:{0:'Badge reader at the nurse station',1:'Fixed RFID readers above the doorways',d:'Workstation on wheels'},
 room:{0:'Clinical handheld, wristband',1:'RFID tag on the infusion pump',2:'Clinical handheld, scanner on the cart'},
 pharm:{2:'RFID tray station, label printer',d:'RFID tray station, label printer'},
 supply:{1:'Fixed RFID reader, tagged pumps, bin labels',d:'Tagged pumps, labeled bins'},
 sys:{d:'Event feed from each scan point'}
};
function zinst(k){ var z=ZINST[k]; return z[stage]||z.d; }
var SLABEL = {live:'Live', idle:'Not in this view', offline:'Offline', partial:'Has gaps'};
var TOUR = [
 {s:0,f:'admit',k:'People, admission',h:'Identity starts with the wristband.',p:'At admission, a wristband is printed with the patient’s barcode. Every later step can confirm the right patient with a scan instead of a question.',d:9},
 {s:0,f:'station',k:'People, clinician sign-on',h:'A badge tap opens the right record.',p:'Clinicians tap a badge to sign on to shared workstations and handhelds, so time goes to the patient instead of passwords.',d:9},
 {s:0,f:'roomHero',k:'People, bedside',h:'The handheld confirms the patient.',p:'The nurse scans the wristband with a healthcare mobile computer and the application confirms the patient against the record. The same device carries the rest of the shift.',d:11},
 {s:1,f:'supply',k:'Pumps, equipment room',h:'Know what is ready before anyone goes looking.',p:'Tagged infusion pumps are read where they are stored, so the available count comes from the room, not from a walk around the unit.',d:10},
 {s:1,f:'door',k:'Pumps, on the move',h:'Each doorway records where equipment went.',p:'Fixed readers capture the tag as a pump passes. The location updates as a last-seen room: a starting point for the search, not a guarantee.',d:11},
 {s:1,f:'sys',k:'Pumps, one equipment view',h:'Find it from the handheld, not the stairwell.',p:'Stored, in use and last seen come together in one view that staff can open on the device they already carry.',d:10},
 {s:2,f:'pharm',k:'Pills, pharmacy',h:'Check the whole tray in one read.',p:'Tagged medications are read together at a tray station. The application compares the read to the kit list and flags what is missing.',d:10},
 {s:2,f:'roomHero',k:'Pills, bedside',h:'Match patient, medication and order.',p:'With the same handheld, the nurse scans the wristband, then the medication. The application checks both against the order before the dose is recorded.',d:10},
 {s:2,f:'all',k:'Your next step',h:'Start with the device in every hand.',p:'Clinical mobility is the thread through all three workflows. Get the Levata Healthcare Solution Brief, or talk with a healthcare specialist about where to start.',d:10,cta:true}
];

/* =============================== STATE =============================== */
var stage=0, maxStage=0, dwell=[0,0,0], seen=[true,false,false], zonesOpened={}, openZone=null, sawTour=false, askedFor=null;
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
  for(var i=0;i<3;i++) $('s'+i).setAttribute('aria-pressed', i===stage?'true':'false');
  $('now-k').textContent = 'What you are seeing, '+NAMES[stage];
  $('now-t').textContent = NOW[stage];
  renderSOR(); renderBreak(); renderGear();
}
var NOW=[
 'A wristband is printed at admission, a nurse taps a badge to sign on, and the wristband is scanned at the bedside. Each moving dot is a simulated event on its way to the clinical systems.',
 'Tagged pumps are read in the equipment room and at each doorway they pass. The clinical systems keep a last-seen location for each one, and staff can look it up from a handheld.',
 'Pharmacy reads a full medication tray at once, and the nurse scans wristband and medication at the bedside before the dose is recorded.'
];
var SOR=[
 {t:'Clinical systems',s:'Streaming',big:'Patient ID',sub:'Simulated identity and sign-on events'},
 {t:'Clinical systems',s:'Streaming',big:'Equipment',sub:'Simulated location updates'},
 {t:'Clinical systems',s:'Streaming',big:'Medication',sub:'Simulated verification events'}
];
/* ---- switch a scan point off and watch the record fall behind ---- */
var BRK=[
 {k:'wrist',s:0,label:'Bedside wristband scan',zone:'room'},
 {k:'sso',s:0,label:'Badge tap sign-on',zone:'hall'},
 {k:'door',s:1,label:'Doorway readers',zone:'hall'},
 {k:'store',s:1,label:'Equipment room reader',zone:'supply'},
 {k:'bcma',s:2,label:'Bedside medication scan',zone:'room'},
 {k:'tray',s:2,label:'Pharmacy tray check',zone:'pharm'}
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
  $('sor-w').textContent = 'Every scan point in this workflow is reporting';
}
function setStage(i, fromTour){
  var prev=stage; stage=i; maxStage=Math.max(maxStage,i); seen[i]=true;
  if(i!==prev){ captured=0; inSys=0; inSysShown=0; resetBreak(); $('log-rows').innerHTML=''; }
  renderRail();
  if(i!==prev){ showBanner(i); track('stage',{stage:NAMES[i].toLowerCase()}); try{ history.replaceState(null,'',location.pathname+location.search+'#'+NAMES[i].toLowerCase()); }catch(e){} }
  if(W3) W3.onStage(i, fromTour);
  if(!fromTour && openZone) showZone(openZone);
  $('g-body').hidden=true; $('g-done').hidden=true;
}

/* =============================== CARD =============================== */
var VID={src:'',poster:'',t:0}, ZVID={};
function setCardImg(src){ setCardMedia(src,null); }
//@@ 297-316

/* ---------- devices: images and shop links from the Levata healthcare landing page ---------- */
var PROD={
  hc501:{n:'Zebra HC501',r:'Healthcare mobile computer'},
  hc50:{n:'Zebra HC50',r:'Thin, light healthcare mobile computer'},
  tc53e:{n:'Zebra TC53e-HC',r:'Disinfectant-ready clinical mobile computer'},
  tc501:{n:'Zebra TC501',r:'Mobile computer for clinical and support teams'},
  ds8288:{n:'Zebra DS8288-HC',r:'Handheld and hands-free healthcare scanner'},
  ds8208:{n:'Zebra DS8208-HC',r:'Corded healthcare scanner'},
  ds55:{n:'Zebra DS55 Series Labs',r:'Fixed mount scanner for labs and pharmacy'},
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
var ZPROD={admit:{0:['zq610','omniband','kc401'],d:['zq610','omniband']}, hall:{0:['sso','hc50'],1:['fxr90'],d:['et401']}, room:{0:['hc501','hc50','omniband'],1:['rfidlabels','fxr90'],2:['ds8288','ds8208','hc50']},
           pharm:{2:['rfidTray','ds55','zq610'],d:['ds55','zq610']}, supply:{1:['fxr90','tc22r','rfd40','rfidlabels'],d:['rfidlabels']}, sys:{d:[]}};
function zprod(k){ var z=ZPROD[k]; return z[stage]||z.d||[]; }
var PH=SETTINGS.photos;
var ZIMG={hall:{0:PH.mobility}, room:{0:PH.bedscan,1:PH.pump,2:PH.vial}, pharm:{2:PH.label}, supply:{1:PH.carts}};
function zimg(k){ var z=ZIMG[k]; return (z&&z[stage])||null; }
var GEAR=[['hc501','hc50','zq610','omniband'],['hc501','fxr90','tc22r','rfidlabels'],['hc501','ds8288','ds55','zq610']];
function renderGear(){ var el=$('c-gear'); if(!el) return; el.innerHTML=GEAR[stage].map(function(g){ return prodHTML(g); }).join(''); }
var HW={
 wb:{label:'Wristband printer',k:'Admissions, the hardware',h:'Wristband printing at the desk',
   p:'A compact printer at the admissions desk prints the barcode wristband on demand. A band that scans the first time at the bedside starts here, with the right printer and the right band.',
   i:'Mobile wristband printer and wristbands',prod:['zq610','omniband']},
 sso:{label:'Badge reader',k:'Nurse station, the hardware',h:'Badge tap sign-on',
   p:'A reader on the workstation lets a clinician sign on with a badge tap. The same badge can unlock shared handhelds, so every scan is tied to the person who made it.',
   i:'Badge readers on workstations and shared devices',prod:['sso','hc50']},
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
   i:'RFID tray station on the pharmacy bench',prod:['rfidTray','ds55']},
 lbl:{label:'Label printer',k:'Pharmacy, the hardware',h:'Medication label printing',
   p:'Labels printed in pharmacy have to scan at the bedside. Matching printer, label material and scanner is part of the work.',
   i:'Healthcare label printer',prod:['zq610','zt411r']}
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
  $('t-next').innerHTML = n===TOUR.length-1 ? 'Finish' : 'Next &rsaquo;';
  $('t-auto').setAttribute('aria-pressed', tourAuto?'true':'false'); $('t-auto').textContent = tourAuto?'Pause autoplay':'Autoplay';
  $('t-dots').innerHTML = TOUR.map(function(_,i){ return '<i'+(i===n?' class="on"':'')+'></i>'; }).join('');
  setCardImg(null);
  $('card').hidden=false; $('now').hidden=true;
}
function closeCard(){ $('card').hidden=true; openZone=null; setCardMedia(null,false); $('tnav').hidden=true; $('thint').hidden=true; $('card-bar').hidden=true; $('now').hidden=false; }
$('card-x').addEventListener('click', function(){ if(tourOn) stopTour(); else closeCard(); });

/* =============================== TOUR =============================== */
//@@ 403-464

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
  return u + s + 'utm_source='+encodeURIComponent(QS.utm_source||'people-pumps-pills-experience')+'&utm_medium='+encodeURIComponent(QS.utm_medium||'web')+'&utm_campaign='+encodeURIComponent(QS.utm_campaign||SETTINGS.campaign)+'&utm_content='+encodeURIComponent(content);
}
function bookOrGate(){
  track('book_click',{stage:NAMES[stage].toLowerCase()});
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
//@@ 510-525
$('g-form').addEventListener('submit', function(e){
  e.preventDefault();
  var vis={first:$('g-first').value.trim(), company:$('g-company').value.trim(), email:$('g-email').value.trim()};
  var err='';
  if(!vis.first) err='Add your first name.'; else if(!vis.company) err='Add your organization.';
  else if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(vis.email)) err='Enter a valid work email, like name@hospital.org.';
  if(err){ $('g-err').textContent=err; $('g-err').hidden=false; return; }
  var sent = postToEloqua(vis);
  gateDone=true; try{ localStorage.setItem('hc3d_gate','1'); }catch(e2){}
  track('gate_submit',{ask:askedFor||'Solution brief', stage:NAMES[stage].toLowerCase(), connected:sent});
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
  var b=$('sbanner'); b.textContent=NAMES[i]+': '+['Wristband, badge and bedside scan confirm the right patient.','Tags and readers keep a last-seen location for every pump.','Pharmacy and bedside scans check each medication against the order.'][i];
  b.classList.add('on'); clearTimeout(bannerT); bannerT=setTimeout(function(){ b.classList.remove('on'); }, 4500);
}

/* =============================== INTRO =============================== */
function closeOverlays(){ $('intro').hidden=true; }
function showIntro(){ if(!SETTINGS.introOnLoad && !KIOSK) return; $('intro').hidden=false; track('intro_view'); try{ $('i-tour').focus({preventScroll:true}); }catch(e){} }
$('i-tour').addEventListener('click', function(){ closeOverlays(); startTour(false); });
$('i-explore').addEventListener('click', function(){ closeOverlays(); track('explore'); });
document.addEventListener('keydown', function(e){ if(e.key==='Escape' && !$('intro').hidden) closeOverlays(); });

/* =============================== LAYOUT =============================== */
//@@ 661-676
$('btn-pb').addEventListener('click', function(){ revealGate('Solution brief'); });

/* =============================== EVENT LOG =============================== */
function pushLog(t){ var r=$('log-rows'), d=document.createElement('div'); d.textContent=t; r.insertBefore(d,r.firstChild); while(r.children.length>8) r.removeChild(r.lastChild); }
$('logo').onerror=function(){ this.onerror=null; this.src=new URL('media/levata-logo-wht.png', document.baseURI).href; }; $('logo').src = A.logo;

renderRail();
/* deep links from emails and QR codes: #people #pumps #pills #tour #brief #talk */
(function(){
  var h=(QS.stage||QS.view||(location.hash||'').replace('#','')).toLowerCase();
  var si=['people','pumps','pills'].indexOf(h);
  if(si>0){ setTimeout(function(){ setStage(si,false); }, 300); }
  else if(si===0){ /* already People */ }
  else if(h==='tour'){ setTimeout(function(){ startTour(false); }, 400); }
  else if(h==='brief'){ setTimeout(function(){ revealGate('Solution brief'); }, 300); }
  else if(h==='talk'){ setTimeout(bookOrGate, 300); }
  else showIntro();
})();

/* =====================================================================
   Explore (default), Tour (slim bar), Detail (one panel). Only one panel open at a time.
   ===================================================================== */
//@@ 713-779
