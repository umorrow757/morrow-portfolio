import { createScrollScene } from './scroll-scene.js?v=20261130-2';
/* Examples page modules (wave 1). Every block guards on its element existing. */
(function(){
  var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1 — living graph, interactive stage version */
  var cv=document.getElementById('ex-graph');
  if(cv){
    var ctx=cv.getContext('2d'),W=0,H=0,nodes=[],mx=-999,my=-999;
    function size(){var r=cv.getBoundingClientRect();W=r.width;H=r.height;var d=Math.min(2,window.devicePixelRatio||1);
      cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0);
      var n=Math.max(30,Math.min(58,Math.floor(W/16)));nodes=[];
      for(var i=0;i<n;i++)nodes.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.6,vy:(Math.random()-.5)*.6,r:1.6+Math.random()*2.6,p:Math.random()*6.28});}
    function frame(t){ctx.clearRect(0,0,W,H);var i,j,a,b,dx,dy,dd;
      for(i=0;i<nodes.length;i++){a=nodes[i];
        for(j=i+1;j<nodes.length;j++){b=nodes[j];dx=a.x-b.x;dy=a.y-b.y;dd=dx*dx+dy*dy;
          if(dd<19600){ctx.strokeStyle='rgba(129,140,248,'+(0.34*(1-dd/19600)).toFixed(3)+')';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}}}
      for(i=0;i<nodes.length;i++){a=nodes[i];var pr=a.r+Math.sin(t/700+a.p)*0.9;
        ctx.fillStyle='rgba(199,210,254,1)';ctx.shadowColor='rgba(129,140,248,.9)';ctx.shadowBlur=8;
        ctx.beginPath();ctx.arc(a.x,a.y,Math.max(.8,pr),0,6.29);ctx.fill();ctx.shadowBlur=0;}
      if(reduced)return;
      for(i=0;i<nodes.length;i++){a=nodes[i];a.x+=a.vx;a.y+=a.vy;
        dx=a.x-mx;dy=a.y-my;dd=dx*dx+dy*dy;
        if(dd<22500&&dd>1){var f=20/Math.sqrt(dd);a.x+=dx*f*.16;a.y+=dy*f*.16;}
        if(a.x<-16)a.x=W+16;if(a.x>W+16)a.x=-16;if(a.y<-16)a.y=H+16;if(a.y>H+16)a.y=-16;}
      requestAnimationFrame(frame);}
    cv.addEventListener('pointermove',function(e){var r=cv.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;});
    cv.addEventListener('pointerleave',function(){mx=-999;my=-999;});
    window.addEventListener('resize',size);
    size();requestAnimationFrame(frame);
  }

  /* 3a — heatmap: weekdays (rows) x months (cols), fictional posting activity */
  var hm=document.getElementById('ex-hm');
  if(hm){
    var seed=[2,1,2,3,3,4,3,2,3,4,4,3, 3,2,3,3,4,4,4,3,4,4,5,4, 2,2,2,3,3,3,3,3,3,4,4,3, 3,3,4,4,4,5,4,4,4,5,5,4, 4,3,4,4,5,5,5,4,5,5,5,5, 5,4,4,5,5,5,4,5,5,5,4,4, 4,3,3,4,4,4,3,4,4,4,3,3];
    var days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
    var html='';
    for(var r=0;r<7;r++)for(var c=0;c<12;c++){var v=seed[r*12+c];html+='<i data-v="'+v+'" title="'+days[r]+', month '+(c+1)+': level '+v+' of 5"></i>';}
    hm.innerHTML=html;
  }

  /* 3b — waffle: work sources, legend isolates a category */
  var wf=document.getElementById('ex-waffle'),lg=document.getElementById('ex-waffle-legend');
  if(wf&&lg){
    var cats=[{k:'direct',n:'Direct clients',v:46,c:'#6366f1'},{k:'retain',n:'Retainers',v:27,c:'#a78bfa'},{k:'prod',n:'Products',v:17,c:'#38bdf8'},{k:'other',n:'Other',v:10,c:'#47548c'}];
    var cells=[],i,j;
    cats.forEach(function(ct){for(i=0;i<ct.v;i++)cells.push(ct);});
    wf.innerHTML=cells.map(function(ct){return '<i data-k="'+ct.k+'" style="background:'+ct.c+'"></i>';}).join('');
    lg.innerHTML=cats.map(function(ct){return '<button type="button" data-k="'+ct.k+'" aria-pressed="false">'+ct.n+' '+ct.v+'%</button>';}).join('');
    lg.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
      var on=b.getAttribute('aria-pressed')==='true';
      lg.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed','false');});
      wf.querySelectorAll('i').forEach(function(cell){cell.style.opacity='1';});
      if(!on){b.setAttribute('aria-pressed','true');
        wf.querySelectorAll('i').forEach(function(cell){cell.style.opacity=cell.getAttribute('data-k')===b.getAttribute('data-k')?'1':'.18';});}});
  }

  /* 4 — direction toggle */
  var box=document.getElementById('dirbox'),ba=document.getElementById('dir-a-btn'),bb=document.getElementById('dir-b-btn'),note=document.getElementById('dir-note');
  if(box&&ba&&bb){
    var NOTES={A:'Direction A is the expressive pass: translucent glass, a colour per series, glow everywhere. Beautiful in a screenshot; tiring in a working tool, and the figures are harder to read.',
               B:'Direction B is the one the Command Center runs: deep navy, figures on near-opaque plates, glow kept on the charts alone, so numbers never fight the decoration.'};
    function set(d){box.className='dirbox dir'+d;ba.setAttribute('aria-pressed',d==='A'?'true':'false');bb.setAttribute('aria-pressed',d==='B'?'true':'false');if(note)note.textContent=NOTES[d];box.style.marginTop='.9rem';}
    ba.addEventListener('click',function(){set('A');});
    bb.addEventListener('click',function(){set('B');});
  }
})();

/* Wave 2 — appended blocks, same guard pattern. */
(function(){
  /* 5 — linked filtering + table twin */
  var chips=document.getElementById('ex-lane-chips');
  if(chips){
    var bars=document.getElementById('ex-linked-bars');
    var DATA={recruiting:{v:14,c:'#6366f1',x:14},content:{v:9,c:'#a78bfa',x:114},business:{v:12,c:'#38bdf8',x:214}};
    function drawBars(lane){
      var s='';
      Object.keys(DATA).forEach(function(k){var d=DATA[k];var on=lane==='all'||lane===k;var hgt=d.v*8;
        s+='<rect x="'+d.x+'" y="'+(128-hgt)+'" width="72" height="'+hgt+'" rx="6" fill="'+d.c+'" opacity="'+(on?'1':'.18')+'"/>';});
      if(bars)bars.innerHTML=s;}
    drawBars('all');
    chips.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
      var lane=b.getAttribute('data-lane');
      chips.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});
      document.querySelectorAll('#ex-linked-cards .mini-kpi, #ex-linked-list li, #ex-linked-table tbody tr').forEach(function(el){
        el.style.display=(lane==='all'||el.getAttribute('data-lane')===lane)?'':'none';});
      drawBars(lane);});
    var tb=document.getElementById('ex-table-btn'),tt=document.getElementById('ex-linked-table');
    if(tb&&tt)tb.addEventListener('click',function(){var open=tt.hidden;tt.hidden=!open;tb.setAttribute('aria-expanded',open?'true':'false');tb.textContent=open?'Hide data table':'Show data table';});
  }

  /* 7 — agents at work */
  var floor=document.getElementById('ex-agents-floor');
  if(floor){
    var AGENTS=[['Ledger','filing',0],['Verifier','checking',1],['Runner','delivering',0],['Grader','scoring',1],['Studio','rendering',0]];
    function fig(delay,busy){
      return '<svg viewBox="0 0 44 56" style="animation-delay:'+delay+'s" aria-hidden="true"><circle cx="22" cy="10" r="7" fill="#a5b4fc"/><path d="M22 18 v14 M22 24 l-11 6 M22 24 l11 6 M22 32 l-8 16 M22 32 l8 16" stroke="#818cf8" stroke-width="3.4" stroke-linecap="round" fill="none"/><rect x="4" y="46" width="36" height="5" rx="2" fill="#39468f"/></svg>';}
    floor.innerHTML=AGENTS.map(function(a,i){return '<div class="agent-cell">'+fig((i*0.4).toFixed(1),a[2])+'<b>'+a[0]+'</b><span><i class="agent-dot'+(a[2]?' busy':'')+'"></i>'+a[1]+'</span></div>';}).join('');
    var log=document.getElementById('ex-agents-log');
    var LINES=['Ledger filed 3 items.','Verifier is checking a build.','Runner delivered a package.','Grader scored 12 of 12 checks.','Studio rendered a scene.','Ledger reconciled the register.','Verifier passed a deploy gate.'];
    var li=0;
    if(log&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      setInterval(function(){li=(li+1)%LINES.length;log.textContent=LINES[li];},2600);}
  }
})();

/* Command-center switcher + pop-ups pattern set. */
(function(){
  var CENTERS=[
   {id:'creator',tab:'Content creator',name:'Creator command center',sub:'One creator, every platform, one screen.',
    kpis:[['6','Posts this week (of 7 planned)'],['+1,240','Followers this month'],['$3,150','Revenue this month'],['3','Brand deals in negotiation']],
    board:[['Idea → filming → editing → posted','Pipeline: 2 filming, 1 editing, 4 scheduled'],['Brand deal draft','Due Friday — sponsor review'],['Comments waiting','18 unanswered'],['Collab requests','3 waiting']],
    ticker:'Next post due today 6 PM · Brand deal draft due Friday · 3 collab requests waiting',
    proposal:'Your Tuesday posts outperform the week by 40%. Proposal: move the Friday series to Tuesdays for a month.'},
   {id:'owner',tab:'Owner-operated',name:'Small business command center',sub:'The flagship shape: the owner\u2019s whole day at a glance.',
    kpis:[['$8,420','Cash on hand'],['4','Invoices out, 1 overdue'],['9','Jobs on this week\u2019s calendar'],['2','Quotes waiting on a reply']],
    board:[['Today','3 jobs, payroll Friday'],['To-do board','6 open, 2 due today'],['Email digest','4 need a reply, 9 FYI'],['Money','QuickBooks and bank, one view']],
    ticker:'Invoice overdue 6 days · Quote sent, no reply in 3 days · Payroll Friday',
    proposal:'A quote has sat unanswered for 3 days. Proposal: send the follow-up draft I wrote, with the Tuesday slot held.'},
   {id:'restaurant',tab:'Restaurant / bar',name:'Restaurant command center',sub:'Tonight\u2019s service, staffed and stocked.',
    kpis:[['86','Covers booked tonight'],['2','Shifts unfilled Saturday'],['$4,910','Sales today vs $4,480 last week'],['71%','Labor cost pace this week']],
    board:[['Reservations','Party of 12 at 7 PM'],['Staff schedule','2 gaps flagged Saturday'],['Vendor orders','Produce closes 2 PM'],['Running low','2 items 86\u2019d']],
    ticker:'Party of 12 at 7 PM · Produce order closes 2 PM · 2 shifts unfilled Saturday',
    proposal:'Saturday is two servers short and bookings are up 20%. Proposal: offer the two open shifts to your on-call list first.'},
   {id:'ems',tab:'EMS transport',name:'EMS operator command center',sub:'Units, crews and credentials, always current.',
    kpis:[['14','Runs scheduled today'],['5 of 6','Units in service'],['1','Open shift Sunday night'],['3','Certs expiring in 30 days']],
    board:[['Run board','9 completed, 5 to go'],['Crew coverage','1 gap Sunday night'],['Credentials','EMT and medic certs tracked'],['Invoices','6 outstanding, 2 aging']],
    ticker:'Unit 4 back in service · 1 open shift Sunday night · 3 certs expire within 30 days',
    proposal:'Three crew certs expire within 30 days and two of those crew are on Sunday\u2019s run. Proposal: swap Sunday\u2019s crew and book the renewals.'},
   {id:'safety',tab:'Safety consulting',name:'Safety consulting command center',sub:'Modeled on a real safety-placement operation; sample data. Not the firm\u2019s actual business, and not presented as such.',
    kpis:[['7','Consultants on assignment'],['3','Available to place'],['18','Billable days this month'],['2','Certs expiring in 30 days']],
    board:[['Intake queue','New: plant safety audit'],['Placement board','Construction, civil and marine jobs'],['Certifications','OSHA 30 and site tickets tracked'],['Compliance docs','2 pending signature']],
    ticker:'New intake: plant safety audit · 2 consultant certs expire in 30 days · Site visit tomorrow 8 AM',
    proposal:'A plant audit intake matches two available consultants with current certs. Proposal: hold both for the client call tomorrow.'},
   {id:'hospitality-gm',tab:'Hospitality GM',name:'Hospitality GM command center',sub:'A full venue: bays, events, food and beverage, one P&L eye.',
    kpis:[['92%','Bays booked Saturday'],['$21,300','Event revenue this week'],['148','Staff on this week\u2019s rota'],['4.8','Guest rating, trailing 30 days']],
    board:[['Events','2 corporate buyouts this week'],['F&B pace','Kitchen labor 3 pts over plan'],['Facilities','1 bay sensor ticket open'],['Guest experience','3 reviews waiting on reply \u00b7 2 recoveries due']],
    ticker:'Saturday bays at 92% · Corporate buyout Thursday · 2 guest follow-ups due',
    proposal:'Thursday\u2019s buyout ends an hour before peak walk-in. Proposal: hold 6 bays past the event and staff the overlap.'},
   {id:'restaurant-mgr',tab:'Restaurant manager',name:'Restaurant manager command center',sub:'The single-unit version: tonight, this week, this crew.',
    kpis:[['64','Covers booked tonight'],['1','Shift gap this week'],['$3,260','Sales today vs $3,010 last week'],['29%','Labor cost this week']],
    board:[['Tonight','Party of 8 at 6:30 PM \u00b7 wait at 15 min'],['Prep','Soup base low \u00b7 86: salmon, order by 3 PM'],['Crew','New hire shadows Friday'],['Guest book','2 birthdays \u00b7 1 complaint open']],
    ticker:'Party of 8 at 6:30 PM · Order closes 3 PM · New hire shadows Friday',
    proposal:'Friday\u2019s book is up 30% and your new hire shadows that night. Proposal: move her shadow shift to Thursday and add a runner Friday.'},
   {id:'hrbp',tab:'HR business partner',name:'HRBP command center',sub:'The people partner\u2019s day: cases, managers, deadlines.',
    kpis:[['9','ER cases open'],['2','Investigations in flight'],['3','Coaching sessions booked'],['14','Policy acks outstanding']],
    board:[['Cases by stage','Intake 3 \u00b7 Review 4 \u00b7 Action 2'],['Investigations','Oldest at day 6 \u00b7 1 interview to schedule'],['Coaching','3 sessions this week'],['Engagement pulse','2 items flagged for review']],
    ticker:'Review cycle closes Friday · 1 case flagged · 5 starters Monday',
    proposal:'Three managers have not started reviews and the cycle closes Friday. Proposal: send the reminder pack with their team lists attached.'},
   {id:'recruiter',tab:'Recruiter',name:'Recruiter command center',sub:'The sourcing desk: queue, candidates, reqs.',
    kpis:[['23','Follow-ups due today'],['7','Candidates interviewing'],['5','Open reqs'],['24 days','Average time to fill']],
    board:[['Today\u2019s queue','Work top-down, 23 items'],['Pipeline','3 at final stage \u00b7 2 offers out'],['Req aging','1 past its start-date goal'],['Message builder','Templates for text, email, boards']],
    ticker:'Submittals ready for review · Interview loop Thursday · 1 req past goal',
    proposal:'A strong candidate has been quiet for 30 days and a matching req just opened. Proposal: re-engage with the new role, not the old one.'},
   {id:'payroll',tab:'Payroll',name:'Payroll command center',sub:'Every cycle reconciled, every exception explained.',
    kpis:[['212','People on this cycle'],['3','Exceptions to clear'],['Fri 10 AM','Submission deadline'],['$0.00','Unexplained variance']],
    board:[['Exceptions','1 missed clock-out, 1 rate change, 2 garnishments queued'],['Tips and events','Event pool split out and verified'],['Paperwork','4 new hires missing forms'],['Filings','Quarterly packet drafted']],
    ticker:'Submission Friday 10 AM · 3 exceptions open · 2 approvals pending',
    proposal:'One rate in the POS disagrees with the HR record by $0.25. Proposal: pay at the HR rate and log the $1.38 correction for audit.'},
   {id:'construction',tab:'Construction manager',name:'Construction manager command center',sub:'Sites, crews, inspections and change orders.',
    kpis:[['4','Active sites'],['2','Inspections this week'],['6','Change orders pending'],['91%','Schedule adherence']],
    board:[['Today','Concrete pour, Site B, 7 AM'],['Crews','1 sub short on Site C \u00b7 1 milestone slipped'],['Safety','Toolbox talks 5 of 6 \u00b7 0 incidents this week'],['Daily logs','4 of 6 sites in \u00b7 2 missing']],
    ticker:'Pour at Site B 7 AM · 7 RFIs waiting · Rebar lands Friday',
    proposal:'Site C is a sub short and Thursday\u2019s inspection gates the pour. Proposal: pull one finisher from Site A for two days.'},
   {id:'home',tab:'Home / family',name:'Home command center',sub:'The personal one: a household\u2019s day, money and meals on one screen.',
    kpis:[['$412','Bills due before payday'],['Fri','Next payday'],['3','Meals planned this week'],['5','Items on the grocery list']],
    board:[['Today','School run, dentist 3 PM, dinner at home'],['Money','This pay period: net, in and out'],['Meals','Tonight plus the next three days'],['Groceries','List builds itself from the meal plan']],
    ticker:'Bills due before payday $412 · Dentist 3 PM · Grocery run Saturday',
    proposal:'Tonight\u2019s meal needs two items you do not have. Proposal: add them to Saturday\u2019s list and swap tonight to the pantry meal.'},
   {id:'church',tab:'Church / nonprofit',name:'Church command center',sub:'Services, volunteers and the building, in one place.',
    kpis:[['3','Services and events this week'],['$6,240','Giving this month vs $6,800 budget'],['2','Volunteer slots open Sunday'],['5','Facility bookings this week']],
    board:[['Calendar','Bible study Thursday 7 PM'],['Volunteers','2 slots open, welcome team'],['Facilities','Building booked Saturday'],['Attendance','Trend up 3 weeks']],
    ticker:'Bible study Thursday 7 PM · 2 volunteer slots open Sunday · Building booked Saturday',
    proposal:'Sunday\u2019s welcome team is two short and Saturday\u2019s booking ends at 9 PM. Proposal: ask the Saturday crew to stay on the list for Sunday.'}
  ];
  var tabs=document.getElementById('cc-tabs'),view=document.getElementById('cc-view');
  if(tabs&&view){
    function render(c){
      tabs.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-id')===c.id?'true':'false');});
      view.innerHTML=
        '<h3 style="margin:.1rem 0 .2rem">'+c.name+'</h3><p class="ex-note" style="margin:0 0 .8rem">'+c.sub+'</p>'+
        '<div class="mini-kpis">'+c.kpis.map(function(k){return '<div class="mini-kpi"><b>'+k[0]+'</b><span>'+k[1]+'</span></div>';}).join('')+'</div>'+
        '<div class="cc-ticker" aria-label="Today\u2019s ticker">'+c.ticker+'</div>'+
        '<div class="cc-board">'+c.board.map(function(r){return '<div class="cc-row"><b>'+r[0]+'</b><span>'+r[1]+'</span></div>';}).join('')+'</div>'+
        '<div class="cc-proposal"><span class="stage-chip">AI proposal</span><p>'+c.proposal+'</p>'+
        '<div class="legend" style="margin:0"><button type="button" class="cc-confirm">Confirm</button><button type="button" class="cc-dismiss">Dismiss</button></div>'+
        '<p class="ex-note cc-done" hidden></p></div>';
      view.querySelector('.cc-confirm').addEventListener('click',function(){done('Confirmed. Added to today\u2019s list, and the owner\u2019s confirmation is logged.');});
      view.querySelector('.cc-dismiss').addEventListener('click',function(){done('Dismissed. The proposal is parked, not sent, and the AI notes the no.');});
      function done(msg){var d=view.querySelector('.cc-done');d.hidden=false;d.textContent=msg;
        view.querySelector('.cc-confirm').disabled=true;view.querySelector('.cc-dismiss').disabled=true;}
    }
    tabs.innerHTML=CENTERS.map(function(c){return '<button type="button" data-id="'+c.id+'" aria-pressed="false">'+c.tab+'</button>';}).join('');
    tabs.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
      render(CENTERS.find(function(c){return c.id===b.getAttribute('data-id');}));});
    render(CENTERS[0]);
  }

  /* Pop-ups and interface pieces */
  var res=document.getElementById('ui-result');
  function note(t){if(res)res.textContent=t;}
  function wire(openId,boxId,closeIds,onOpen){
    var open=document.getElementById(openId),box=document.getElementById(boxId);
    if(!open||!box)return;
    open.addEventListener('click',function(){box.hidden=false;if(onOpen)onOpen();});
    (closeIds||[]).forEach(function(id){var c=document.getElementById(id);if(c)c.addEventListener('click',function(){box.hidden=true;});});
    box.addEventListener('click',function(e){if(e.target===box)box.hidden=true;});
  }
  wire('ui-modal-btn','ui-modal',['ui-modal-close']);
  var mc=document.getElementById('ui-modal-confirm');
  if(mc)mc.addEventListener('click',function(){document.getElementById('ui-modal').hidden=true;note('Modal confirmed. The action ran only after the person said yes.');});
  var mcl=document.getElementById('ui-modal-close');
  if(mcl)mcl.addEventListener('click',function(){note('Modal cancelled. Nothing ran.');});
  wire('ui-drawer-btn','ui-drawer',['ui-drawer-close']);
  var dr=document.getElementById('ui-drawer-btn');
  if(dr)dr.addEventListener('click',function(){note('Drawer open. The page is still where you left it, behind the panel.');});
  var dc=document.getElementById('ui-drawer-close');
  if(dc)dc.addEventListener('click',function(){note('Drawer closed. Your place never moved.');});
  var tb=document.getElementById('ui-toast-btn'),toasts=document.getElementById('ui-toasts'),tn=0;
  if(tb&&toasts)tb.addEventListener('click',function(){tn++;
    var t=document.createElement('div');t.className='ui-toast';t.textContent='Toast '+(tn)+': saved, no interruption.';
    toasts.append(t);note('Toast fired. It confirms and gets out of the way.');
    setTimeout(function(){t.remove();},3400);});
  /* wizard */
  var wiz=document.getElementById('ui-wizard'),wstep=1;
  var WB=['First, the basics: what is this for? A wizard breaks one long form into short questions, one screen each.',
          'Second, the details that depend on the first answer. Nothing irrelevant is asked, because the path adapts.',
          'Last, review and confirm. Three short steps beat one long page, and completion rates show it.'];
  function wrender(){var s=document.getElementById('ui-wiz-step'),b=document.getElementById('ui-wiz-body');
    if(s)s.textContent=String(wstep);if(b)b.textContent=WB[wstep-1];
    var back=document.getElementById('ui-wiz-back'),next=document.getElementById('ui-wiz-next');
    if(back)back.disabled=wstep===1;if(next)next.textContent=wstep===3?'Finish':'Next';}
  wire('ui-wizard-btn','ui-wizard',['ui-wiz-close'],function(){wstep=1;wrender();});
  var wn=document.getElementById('ui-wiz-next'),wbk=document.getElementById('ui-wiz-back'),wc=document.getElementById('ui-wiz-close');
  if(wn)wn.addEventListener('click',function(){if(wstep<3){wstep++;wrender();}else{wiz.hidden=true;note('Wizard finished. Three steps, no long form.');}});
  if(wbk)wbk.addEventListener('click',function(){if(wstep>1){wstep--;wrender();}});
  if(wc)wc.addEventListener('click',function(){note('Wizard exited. Progress this short does not need saving.');});
})();

/* ---------- Dashboard recreation: category filter ---------- */
(() => {
  const chipsEl = document.getElementById('dash-chips');
  const listEl = document.getElementById('dash-list');
  const txEl = document.getElementById('dash-tx');
  if (!chipsEl || !listEl || !txEl) return;
  const CATS = [
    ['GENERAL_MERCHANDISE', 42, '$3,141.00'],
    ['RENT_AND_UTILITIES', 27, '$2,019.00'],
    ['FOOD_AND_DRINK', 16, '$1,196.52'],
    ['GENERAL_SERVICES', 5, '$374.10'],
    ['ENTERTAINMENT', 5, '$361.00'],
    ['TRAVEL', 3, '$224.36'],
    ['BANK_FEES', 2, '$162.28']
  ];
  const TX = [
    ['Corner Market', 'FOOD_AND_DRINK', '$86.40'], ['City Power & Light', 'RENT_AND_UTILITIES', '$142.18'],
    ['General Store Online', 'GENERAL_MERCHANDISE', '$212.99'], ['Streamly', 'ENTERTAINMENT', '$15.99'],
    ['Landlord — Rent', 'RENT_AND_UTILITIES', '$1,650.00'], ['Fuel Stop 9', 'GENERAL_MERCHANDISE', '$48.20'],
    ['Bakery on 5th', 'FOOD_AND_DRINK', '$23.75'], ['City Transit Pass', 'TRAVEL', '$34.00'],
    ['Account Fee', 'BANK_FEES', '$12.00'], ['Home Services Co', 'GENERAL_SERVICES', '$95.00']
  ];
  let active = null;
  chipsEl.innerHTML = CATS.map(([n]) => '<button class="dash-chip" type="button" data-cat="' + n + '" aria-pressed="false">' + n + '</button>').join('');
  function render() {
    listEl.innerHTML = CATS.map(([n, pc, am], i) =>
      '<div class="dash-row' + (active && active !== n ? ' dim' : '') + '"><span class="rk">' + (i + 1) + '</span><span><span class="nm">' + n + '</span><br><span class="pc">' + pc + '% of spending</span></span><span class="am">' + am + '</span></div>').join('');
    const rows = TX.filter(([, c]) => !active || c === active);
    txEl.innerHTML = rows.map(([t, c, a]) => '<tr><td>' + t + '</td><td>' + c + '</td><td>' + a + '</td></tr>').join('') ||
      '<tr><td colspan="3">No sample transactions in this category.</td></tr>';
    chipsEl.querySelectorAll('.dash-chip').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cat === active)));
  }
  chipsEl.addEventListener('click', (e) => {
    const b = e.target.closest('.dash-chip'); if (!b) return;
    active = active === b.dataset.cat ? null : b.dataset.cat;
    render();
  });
  render();
})();

/* ---------- Motion sampler ---------- */
(() => {
  const count = document.getElementById('m-count');
  const bar = document.getElementById('m-bar');
  const draw = document.getElementById('m-draw');
  const slide = document.getElementById('m-slide');
  const btn = document.getElementById('m-replay');
  if (!count || !btn) return;
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let raf = 0;
  function play() {
    cancelAnimationFrame(raf);
    if (draw) draw.classList.remove('go');
    if (slide) slide.classList.remove('go');
    if (bar) bar.style.width = '0';
    if (reduced) {
      count.textContent = '1,240';
      if (bar) bar.style.width = '78%';
      if (draw) draw.classList.add('go');
      if (slide) slide.classList.add('go');
      return;
    }
    const t0 = performance.now(), dur = 1200, target = 1240;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      count.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))).toLocaleString('en-US');
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    requestAnimationFrame(() => {
      if (bar) bar.style.width = '78%';
      if (draw) draw.classList.add('go');
      if (slide) slide.classList.add('go');
    });
  }
  btn.addEventListener('click', play);
  play();
})();

/* ---------- Agent City (anonymized showcase) ---------- */
(() => {
  const cv = document.getElementById('city-canvas');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const W = cv.width, H = cv.height;
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DIST = [
    { name: 'District One', x: 18, y: 16, w: 412, h: 208, tone: '#101f3d' },
    { name: 'District Two', x: 450, y: 16, w: 412, h: 208, tone: '#0e1c33' },
    { name: 'District Three', x: 18, y: 240, w: 412, h: 204, tone: '#0e1c33' },
    { name: 'District Four', x: 450, y: 240, w: 412, h: 204, tone: '#101f3d' }
  ];
  const B = [
    { n: 'Project One', d: 0, x: 62, y: 66, w: 96, h: 62, c: '#6366F1' },
    { n: 'Project Two', d: 0, x: 196, y: 96, w: 84, h: 50, c: '#38BDF8' },
    { n: 'Project Three', d: 0, x: 316, y: 60, w: 88, h: 70, c: '#34D399' },
    { n: 'Project Four', d: 1, x: 500, y: 84, w: 92, h: 58, c: '#FBBF24' },
    { n: 'Project Five', d: 1, x: 640, y: 62, w: 84, h: 66, c: '#FB7185' },
    { n: 'Project Six', d: 1, x: 742, y: 110, w: 88, h: 48, c: '#A5B4FC' },
    { n: 'Project Seven', d: 2, x: 84, y: 300, w: 90, h: 60, c: '#38BDF8' },
    { n: 'Project Eight', d: 2, x: 250, y: 330, w: 96, h: 52, c: '#F472B6' },
    { n: 'Project Nine', d: 3, x: 520, y: 306, w: 88, h: 64, c: '#34D399' },
    { n: 'Project Ten', d: 3, x: 690, y: 336, w: 100, h: 54, c: '#6366F1' }
  ];
  const door = (b) => [b.x + b.w / 2, b.y + b.h + 12];
  const FIGS = [];
  for (let i = 0; i < 11; i++) {
    const a = B[i % B.length], b = B[(i + 3) % B.length];
    FIGS.push({ a, b, t: (i * 0.173) % 1, sp: 0.028 + (i % 4) * 0.007, dir: i % 2 ? 1 : -1, hue: ['#E7ECF7', '#A5B4FC', '#7DD3FC', '#FBCFE8'][i % 4] });
  }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#081120'; ctx.fillRect(0, 0, W, H);
    for (const d of DIST) {
      ctx.fillStyle = d.tone; rr(d.x, d.y, d.w, d.h, 14); ctx.fill();
      ctx.strokeStyle = 'rgba(70,96,160,.5)'; ctx.lineWidth = 1; rr(d.x, d.y, d.w, d.h, 14); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(99,102,241,.20)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (const f of FIGS) {
      const [x1, y1] = door(f.a), [x2, y2] = door(f.b);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo((x1 + x2) / 2, (y1 + y2) / 2 + 26); ctx.lineTo(x2, y2); ctx.stroke();
    }
    for (const b of B) {
      const pulse = 0.75 + 0.25 * Math.sin(now / 900 + b.x);
      ctx.fillStyle = '#16263f'; rr(b.x, b.y, b.w, b.h, 7); ctx.fill();
      ctx.strokeStyle = b.c; ctx.globalAlpha = pulse; ctx.lineWidth = 1.6; rr(b.x, b.y, b.w, b.h, 7); ctx.stroke(); ctx.globalAlpha = 1;
      ctx.fillStyle = b.c; rr(b.x, b.y, b.w, 12, 6); ctx.fill();
      ctx.fillStyle = 'rgba(255,214,120,.85)';
      for (let wy = 0; wy < 2; wy++) for (let wx = 0; wx < 3; wx++)
        if ((wx * 7 + wy * 13 + b.x) % 3) ctx.fillRect(b.x + 10 + wx * 22, b.y + 20 + wy * 16, 7, 6);
      ctx.fillStyle = '#DCE6FF'; ctx.font = '600 11px system-ui'; ctx.textAlign = 'center';
      ctx.fillText(b.n, b.x + b.w / 2, b.y + b.h + 24); ctx.textAlign = 'left';
    }
    for (const f of FIGS) {
      const [x1, y1] = door(f.a), [x2, y2] = door(f.b);
      const t = f.dir > 0 ? f.t : 1 - f.t;
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + 26;
      const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
      const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2;
      const bob = reduced ? 0 : Math.abs(Math.sin(now / 170 + f.a.x)) * 2.4;
      ctx.strokeStyle = f.hue; ctx.fillStyle = f.hue; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y - 13 - bob, 3.4, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x, y - 9 - bob); ctx.lineTo(x, y - 2 - bob);
      ctx.moveTo(x, y - 6 - bob); ctx.lineTo(x - 3.6, y - 3 - bob); ctx.moveTo(x, y - 6 - bob); ctx.lineTo(x + 3.6, y - 3 - bob);
      ctx.moveTo(x, y - 2 - bob); ctx.lineTo(x - 3.2, y + 3); ctx.moveTo(x, y - 2 - bob); ctx.lineTo(x + 3.2, y + 3); ctx.stroke();
      ctx.fillStyle = '#FFD166'; ctx.fillRect(x + 3.4, y - 8 - bob, 3.4, 4.4);
    }
    for (const d of DIST) {
      ctx.fillStyle = 'rgba(8,17,32,.88)'; rr(d.x + 8, d.y + 8, 118, 20, 6); ctx.fill();
      ctx.fillStyle = '#A9BEEA'; ctx.font = '700 12px system-ui'; ctx.fillText(d.name.toUpperCase(), d.x + 14, d.y + 22);
    }
  }
  let raf = 0, running = false;
  function loop(now) {
    for (const f of FIGS) { f.t += f.sp / 60; if (f.t > 1) { f.t = 0; const nb = B[Math.floor(Math.random() * B.length)]; f.a = f.b; f.b = nb === f.a ? B[(B.indexOf(nb) + 4) % B.length] : nb; } }
    draw(now);
    if (running) raf = requestAnimationFrame(loop);
  }
  if (reduced) { draw(0); return; }
  const io = new IntersectionObserver((es) => {
    const vis = es[0].isIntersecting;
    if (vis && !running) { running = true; raf = requestAnimationFrame(loop); }
    if (!vis && running) { running = false; cancelAnimationFrame(raf); }
  }, { threshold: 0.05 });
  io.observe(cv);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && running) { running = false; cancelAnimationFrame(raf); }
  });
})();


/* ---------- W1-B scroll choreography (Astra kernel, ASTRA_BUILD_W1B) ---------- */
(() => {
  const stages = document.querySelectorAll('.stage');
  if (!stages.length) return;
  const scenes = [];
  stages.forEach((root) => {
    const scene = createScrollScene({
      root,
      reducedMotion: () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      onProgress(_progress, frame) {
        root.style.setProperty('--scene-y', (frame.channels.y * 0.55).toFixed(1) + 'px');
        root.style.setProperty('--scene-graph-progress', String(frame.channels.graph));
      }
    });
    scene.mount();
    scenes.push(scene);
  });
  window.addEventListener('pagehide', () => scenes.forEach((sc) => { try { sc.destroy(); } catch (_) {} }), { once: true });
})();
