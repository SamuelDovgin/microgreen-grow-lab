/* Browser controller: drag and button actions both open the same transition form. */
(() => {
'use strict';
const M=window.GrowPlannerModel, S=window.GrowPlannerStore, W=window.TrayWeightView;
const el=id=>document.getElementById(id), dialog=el('planner-dialog');
const waterWeightKey='grow-lab:planner:show-water-weight';
function readWaterWeightSetting() {
  try { return window.localStorage.getItem(waterWeightKey)==='true'; }
  catch { return false; }
}
let showWaterWeight=readWaterWeightSetting();
const now=()=>Date.now();
const focus=(node, preventScroll=true)=>node?.focus({preventScroll});
const id=()=>crypto.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
const store=S.open({
  storage:{getItem:k=>window.localStorage.getItem(k),setItem:(k,v)=>window.localStorage.setItem(k,v)},
  lock:fn=>navigator.locks?navigator.locks.request(S.KEY,fn):fn()
});
const dateLong=new Intl.DateTimeFormat('en-US',{weekday:'long',month:'long',day:'numeric'});
const dateShort=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric'});
const diaryDate=new Intl.DateTimeFormat('en-US',{dateStyle:'medium'});
const diaryClock=new Intl.DateTimeFormat('en-US',{timeStyle:'short',timeZone:'UTC'});
const agendaDate=new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric'});
const hour=new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit'});
const markClock=new Intl.DateTimeFormat('en-US',{weekday:'short',hour:'numeric',minute:'2-digit'});
const weekday=new Intl.DateTimeFormat('en-US',{weekday:'long'});
const dateOnly=key=>new Date(key+'T12:00');
const dragMedia=window.matchMedia('(hover: hover) and (pointer: fine)');
const labels={past:'Past typical window',check:'Inspect now',today:'Inspect today',tonight:'Inspect tonight',open:'Window open',
  tomorrow:'Possibly tomorrow',early:'Growing',none:'Timing unavailable'};
const laneCopy={
  germination:{icon:'◉',sub:'Covered establishment',empty:'New trays start here.',hint:'Add a tray to record germination.'},
  blackout:{icon:'◒',sub:'Loose cover · no added weight',empty:'No trays in blackout.',hint:'Next after germination.'},
  lights:{icon:'☼',sub:'Lit growth & harvest checks',empty:'No trays under lights.',hint:'Confirm when you move a tray to light.'}
};
let view='board', lastLiveView='board', weekOffset=0, weekAnchor=M.startOfWeek(now()), dragId=null, guidance=null, guidanceError='';
let change=null, returnTo=null, busy=false;
const esc=x=>String(x??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const find=id=>store.current().cycles.find(c=>c.id===id);
const findSprout=id=>M.sproutBatches(store.current()).find(batch=>batch.id===id);
const nextMove={germination:'Begin blackout',blackout:'Move to lights',lights:'Check for harvest'};
const guideText='No reliable standard window stored. Use the crop guide and what you observe.';
const getCardName=c=>c.name===c.cropMethodSnapshot.cropName?'':c.cropMethodSnapshot.cropName;
const flag=p=>p.current==='lights'&&p.status==='open'?'Harvest window open':
  p.current==='lights'&&['early','none'].includes(p.status)?'Growing under lights':
  p.current==='blackout'&&p.status==='none'?'Inspect shoots':labels[p.status];
const timestamp=at=>`<time datetime="${esc(at)}">${esc(M.formatTime(at))}</time>`;
const harvestWeight=c=>c.harvest?.weightG!=null?`${c.harvest.weightG} g`:'';
const harvestPhoto=(src,alt)=>`<img class="harvest-photo" src="${esc(src)}" alt="${esc(alt)}">`;
const trayCount=n=>`${n} ${n===1?'tray':'trays'}`;
// Stage moves are judged in hours, harvests in days.
const stageSpan=p=>p.current==='lights'?M.bandText(p.days,'day'):M.bandText(p.days);
// A weekday places a time within the week. Further out it needs the date.
const weekClock=(at,instant)=>Math.abs(M.dayDelta(at,instant))<7?markClock.format(at):`${agendaDate.format(at)}, ${hour.format(at)}`;
const estimateDates=window=>{
  const text=window.map(at=>dateShort.format(new Date(at)));
  return text[0]===text[1]?text[0]:text.join(' – ');
};
const harvestWindow=p=>p.window?`${p.stageLabel}: ${p.estimated?'about ':''}${stageSpan(p)} after moving to light (${estimateDates(p.window)}).`:
  guideText;
function status(message) { el('live-status').textContent=message; }
function showError(message='') {
  const box=el('planner-error');
  box.hidden=!message;
  box.textContent=message;
  if (message) status(message);
}
function warning() {
  const {issue}=store.refresh();
  el('storage-warning').textContent=issue;
  el('storage-warning').hidden=!issue;
}
function setHTML(target, html) {
  // Keep native focus/drag nodes stable when a clock tick has not changed the content.
  if (target.renderedMarkup===html) return;
  const focused=document.activeElement;
  const key=target.contains(focused)?focused.dataset.focusKey:null;
  const openKeys=new Set([...target.querySelectorAll('details[open] > summary[data-focus-key]')].map(n=>n.dataset.focusKey));
  target.innerHTML=html;
  target.renderedMarkup=html;
  for (const summary of target.querySelectorAll('details > summary[data-focus-key]')) {
    if (openKeys.has(summary.dataset.focusKey)) summary.parentElement.open=true;
  }
  if (key) focus([...target.querySelectorAll('[data-focus-key]')].find(n=>n.dataset.focusKey===key));
}
const button=(text,action,attrs='',classes='')=>`<button type="button" class="pl-button ${classes}" data-action="${action}" ${attrs}>${text}</button>`;
const trayAttrs=(c,location)=>`data-tray="${esc(c.id)}" data-focus-key="${esc(location+'-'+c.id)}"`;
function timingDetails({rows,germination,blackout,blackoutStarter,lookFor}) {
  function estimate(label, timing, fallback, early, late) {
    const {count, median, observed, days, learned, refined, stretched, guide}=timing;
    const runs=`${count} comparable ${count===1?'tray':'trays'}`;
    // Logged trays outrank the guide from the first one. Three let the window drop the extremes.
    const basis=learned?`Middle ${refined?'third':'half'} of ${runs}${stretched?', stretched to 2 hours either side of last time':''}.`:count?
      `${count===1?`2 hours either side of your ${runs}`:`The span of your ${runs}, and at least 2 hours either side of last time`}. Three trays make it a typical window. ${fallback}: ${guide?M.bandText(guide):'no standard time'}.`:
      `${fallback} · still gathering data (${runs}; 3 needed).`;
    const check=days?`Check at ${M.bandText(days)}.`:'Check for readiness as shoots emerge.';
    return `<p><strong>${label}</strong> · ${esc(check)} ${esc(basis)}</p>
      ${count?`<p>Logged ${esc(M.bandText(observed))} · median ${esc(M.bandText([median,median]))}.</p>`:''}
      <p>${esc(early)} ${esc(late)}</p>`;
  }
  return `<details class="stage-timing"><summary>Timing history &amp; why</summary><div class="stage-timing-facts">
    ${estimate('Germination',germination,'Crop guide',
      `Early check: ${lookFor || 'Look for rooted shoots across most of the tray.'}`,
      'Use the later end if emergence is uneven or shoots still lift off the medium.')}
    ${estimate('Blackout',blackout,blackoutStarter?'Starter inspection window':'Crop guide',
      'Early check: move to lights as soon as shoots are rooted and stand on their own.',
      'Use the later end if upright shoots need more cutting length or time to loosen hulls. Move sooner if they start leaning or crowding the cover.')}
    ${rows.length?`<ul class="cues">${rows.map(row=>`<li><strong>${esc(row.name)}</strong> · sown ${timestamp(row.sownAt)}<br>
      Germination ${esc(M.bandText([row.germination,row.germination]))} · ${row.direct?'went straight to lights':row.blackout===null?'blackout started':`blackout ${esc(M.bandText([row.blackout,row.blackout]))}`}
      ${row.germination===0 || row.blackout===0?' · same-time entries':''}${row.lights===null?'':` · under lights ${esc(M.bandText([row.lights,row.lights],'day'))}`}</li>`).join('')}</ul>`:'<p>No completed stages logged for this crop yet.</p>'}
    ${rows.some(row=>row.direct||row.germination===0||row.blackout===0)?'<p>Direct-to-lights and same-time stages are shown for reference. Estimates use positive durations from the blackout path.</p>':''}
    </div></details>`;
}
function plantArt(phase,big) {
  // The vector is an illustration keyed only to recorded phase. It is not a growth measurement.
  const green=phase==='lights', pale=phase==='blackout';
  const shoots=Array.from({length:9},(_,i)=>{
    const x=24+i*14, h=green?23+(i*7)%19:pale?17+(i*5)%13:3+(i*3)%12;
    if (!green&&!pale&&i%3===0) return `<ellipse cx="${x}" cy="54" rx="${big?4:2.4}" ry="2" fill="#c2a366"/>`;
    return `<path d="M${x} 56q-2 -${h*.48} 1 -${h}" fill="none" stroke="${green?'#45804d':pale?'#9c9f69':'#a8a570'}" stroke-width="${big?2.1:1.5}"/>
      <ellipse cx="${x-3}" cy="${55-h}" rx="${big?5:3.5}" ry="${big?2.7:2}" transform="rotate(24 ${x-3} ${55-h})" fill="${green?'#6c9e54':pale?'#d3d29e':'#bbb980'}"/>
      <ellipse cx="${x+4}" cy="${54-h}" rx="${big?5:3.7}" ry="${big?2.6:2}" transform="rotate(-25 ${x+4} ${54-h})" fill="${green?'#498350':pale?'#baba83':'#b0ad7b'}"/>`;
  }).join('');
  return `<svg class="tray-fig" viewBox="0 0 160 76" aria-hidden="true" focusable="false">
    <rect width="160" height="76" fill="${green?'#e7efdd':pale?'#efeee0':'#eeeadb'}"/>
    <ellipse cx="80" cy="65" rx="73" ry="7" fill="#384635" opacity=".09"/>
    <path d="M14 54H146L138 66H22Z" fill="${green?'#42644a':'#6c6f55'}"/>
    <path d="M13 53H147L144 57H16Z" fill="#796647"/>${shoots}<path d="M14 57H146" stroke="#a19c7b"/>
  </svg>`;
}
function card(c,instant,doc,position,histories) {
  const p=M.projection(c,instant,guidance,histories);
  const stage=p.current==='germination'?M.PHASE[p.current]:p.current==='blackout'?'Blackout':'Lights';
  // One time, in the outlook's words. The full window and the exact start are in the tray's details.
  const nextId='board-next-'+position;
  const next=p.due?`<strong>${outlookWhen({when:p.when,stage:p.current,trays:[{p}],at:p.due},instant,', ').join('')}</strong> ${nextMove[p.current]}`:
    {lights:'Harvest timing unavailable',blackout:'Manual blackout'}[p.current] || 'See crop guide';
  let weight='';
  if (showWaterWeight) {
    const descriptionId='board-weight-'+position;
    const attrs=`${trayAttrs(c,'weight-board')} aria-label="${esc('Weight check for '+c.name)}" aria-describedby="${descriptionId}"`;
    weight=button(W.boardGoal(doc,c,p.current,instant,descriptionId),'weight',attrs,'tray-weight-button');
  }
  return `<article class="tray-card${weight?' has-weight':''}" data-drag-tray="${esc(c.id)}" draggable="${dragMedia.matches}">
    <button class="tray-surface tray-open" type="button" data-action="open" ${trayAttrs(c,'board')} aria-label="${esc(c.name+', '+stage+', Day '+p.day+', '+flag(p)+'. Open tray')}" aria-describedby="${nextId}">
      <span class="tray-flag" data-status="${p.status}">${flag(p)}</span>
      ${plantArt(p.current,['pea-basic','sunflower','mung'].includes(c.cropId))}
      <span class="tray-copy">
        <strong class="tray-name">${esc(c.name)}</strong>
        <span class="tray-next" id="${nextId}">${next}</span>
        ${getCardName(c)?`<span class="tray-meta">${esc(getCardName(c))}</span>`:''}
        <span class="tray-meta">${stage} · Day&nbsp;${p.day}${p.current!=='germination'?`&nbsp;· Stage&nbsp;day&nbsp;${p.phaseDay}`:''}</span>
        <span class="tray-meta">Started ${timeTag(p.started,dateShort.format(new Date(p.started)))}</span>
        <span class="tray-handle"><span class="desktop-hint" aria-hidden="true">⠿ Drag or </span>Open tray →</span>
      </span>
    </button>
    ${weight}
  </article>`;
}
function renderBoard(doc,instant,histories) {
  const cycles=M.active(doc);
  setHTML(el('board'),`<div class="lanes">${M.ACTIVE.map(key=>{
    const meta=laneCopy[key], rows=cycles.filter(c=>M.phase(c)===key);
    return `<section class="lane" data-lane="${key}" aria-labelledby="lane-${key}">
      <div class="lane-top"><span class="lane-icon" aria-hidden="true">${meta.icon}</span><div><h3 id="lane-${key}">${M.PHASE[key]}</h3><p class="lane-subtitle">${meta.sub}</p></div><span class="lane-count" aria-label="${rows.length} trays">${rows.length}</span></div>
      <div class="lane-drop" data-default="${meta.hint}">${meta.hint}</div>
      ${rows.length?`<div class="lane-cards">${rows.map((c,i)=>card(c,instant,doc,key+'-'+i,histories)).join('')}</div>`:`<div class="lane-empty">${meta.empty}</div>`}
    </section>`;
  }).join('')}</div><div class="board-help"><span>Open a tray to see its history and record a move.<span class="desktop-hint"> You can also drag it to the next stage.</span></span>
  ${button('＋ Add one tray','add','data-focus-key="add-tray-footer"')}</div>`);
}
function entry(row) {
  const when=row.actual?`<time datetime="${esc(row.at)}">${esc(hour.format(new Date(row.at))+' '+M.zoneAt(row.at))}</time>`:
    `<span>${esc(row.overnight?'overnight, '+markClock.format(new Date(row.at)):estimateDates(row.window))}</span>`;
  return `<li><button type="button" class="agenda-item" data-action="open" ${trayAttrs(row.c,'agenda-'+row.label+'-'+row.at)}>
    <span aria-hidden="true" class="agenda-marker ${row.actual?'actual':''}">${row.actual?'✓':''}</span>
    <span class="agenda-item-copy"><strong>${esc(row.c.name)}</strong> <span class="agenda-tag">${row.actual?'Actual':row.estimated?'Approx. forecast':'Forecast'}</span><br>
    <span class="agenda-detail">${esc(row.label)} · ${when}</span></span>
  </button></li>`;
}
function renderCalendar(doc,instant,histories) {
  const first=M.weekDay(weekAnchor,weekOffset*7), last=M.weekDay(first,6);
  const today=M.dayKey(instant);
  const title=`${dateShort.format(dateOnly(first))} – ${dateShort.format(dateOnly(last))}, ${last.slice(0,4)}`;
  setHTML(el('calendar'),`<div class="week-header"><div><h3>${esc(title)}</h3><div class="week-legend"><span><span class="agenda-marker actual" aria-hidden="true">✓</span> Actual event</span><span><span class="agenda-marker" aria-hidden="true"></span> Forecast check</span></div></div>
    <div class="pl-actions">${button('‹ Previous','prev','aria-label="Previous week" data-focus-key="prev"')}${button('Today','today','data-focus-key="today"')}${button('Next ›','next','aria-label="Next week" data-focus-key="next"')}</div></div>
    <div class="agenda">${M.agenda(doc,first,instant,guidance,histories).map(({key,rows})=>`<section class="agenda-day ${key===today?'today':''}"><h4><time datetime="${key}">${agendaDate.format(dateOnly(key))}</time>${key===today?'<span class="today-tag">Today</span>':''}</h4>
    ${rows.length?`<ul class="agenda-list">${rows.map(entry).join('')}</ul>`:'<p class="agenda-detail">No events</p>'}</section>`).join('')}</div>`);
}
// Oldest to newest, so progress reads left to right. Days under lights help explain a jump or a dip.
function weightTrend(trays, lead='') {
  const weighed=trays.filter(row=>row.weightG!==null), shown=weighed.slice(0,5).reverse();
  if (!shown.length) return '';
  const line=values=>(weighed.length>shown.length?'… → ':'')+values.join(' → ');
  return `<p class="weight-trend">${lead}<strong>${line(shown.map(row=>row.weightG))} g</strong>
    <span>${line(shown.map(row=>timingValue(row.lightDays,1)))} days under lights</span></p>`;
}
const pastNote=({at,note},lead='')=>`<p class="past-note">${lead}<time datetime="${esc(at)}">${dateShort.format(new Date(at))}</time>: “${esc(note)}”</p>`;
function renderHistory(doc) {
  const crops=M.pastCrops(doc);
  setHTML(el('history'),crops.length?crops.map(({cropId,cropName,trays})=>`<section class="past-crop" aria-labelledby="past-${esc(cropId)}">
    <div class="past-crop-head"><h3 id="past-${esc(cropId)}">${esc(cropName)}</h3><span>${trayCount(trays.length)}</span>${weightTrend(trays)}</div>
    <div class="past-list">${trays.map(({c,at,note})=>`<button type="button" class="past-grow" data-action="open" ${trayAttrs(c,'history')}><strong>${esc(c.name)}</strong><span>${M.PHASE[M.phase(c)]}</span>${harvestWeight(c)?`<span>${harvestWeight(c)}</span>`:''}<small>${timestamp(at)}</small>${note?`<span class="past-grow-note">${esc(note)}</span>`:''}</button>`).join('')}</div>
  </section>`).join(''):'<div class="lane-empty">Harvested and ended trays will appear here with their complete history.</div>');
}
const sproutCardId=id=>'sprout-batch-'+id;
function sproutDate(date, at) {
  const clock=at?` at ${diaryClock.format(new Date(at.slice(0,16)+'Z'))}`:'';
  return `<time datetime="${esc(at || date)}">${diaryDate.format(dateOnly(date))}${clock}</time>`;
}
function sproutAge({days,elapsed}) {
  if (elapsed===null) return `${days} calendar ${days===1?'day':'days'}`;
  const minutes=Math.floor(elapsed/60000);
  if (minutes===0) return 'Under 1 min';
  if (minutes<60) return `${minutes} min`;
  const hours=Math.floor(minutes/60);
  if (hours<24) return `${hours} h${minutes%60?` ${minutes%60} min`:''}`;
  const fullDays=Math.floor(hours/24);
  return `${fullDays} ${fullDays===1?'day':'days'}${hours%24?` ${hours%24} h`:''}`;
}
const sproutWindow=p=>diaryDate.formatRange(...p.window.map(dateOnly));
function sproutRows(doc, instant) {
  return [...M.sproutBatches(doc)].sort((a,b)=>Number(!!a.finishedOn)-Number(!!b.finishedOn) ||
    (b.finishedOn || b.startedOn).localeCompare(a.finishedOn || a.startedOn))
    .map(batch=>({batch,p:M.sproutProjection(batch,instant),name:M.SPROUT_TYPES[batch.beanType]}));
}
function renderSprouts(rows) {
  setHTML(el('sprout-batches'),rows.length?`<ul class="sprout-batches">${rows.map(({batch,p,name})=>{
    const label=`${name} batch started ${diaryDate.format(dateOnly(batch.startedOn))}`;
    const attrs=action=>`data-sprout="${esc(batch.id)}" data-focus-key="${esc(action+'-'+batch.id)}" aria-label="${esc(action+' '+label)}"`;
    const target=esc(sproutCardId(batch.id));
    return `<li class="tray-surface sprout-batch" id="${target}" data-focus-key="${target}" tabindex="-1">
      <p class="tray-flag" data-status="${batch.finishedOn?'none':p.flag}">${batch.finishedOn?'Finished':p.status}</p>
      <div class="tray-copy sprout-copy">
        <h3 class="tray-name">${name}</h3>
        <p class="tray-stage">${sproutAge(p)} ${batch.finishedOn?'from soak to finish':'since first soak'}</p>
        <p class="tray-meta">Soak started ${sproutDate(batch.startedOn,batch.startedAt)}</p>
        ${batch.finishedOn?`<p class="tray-meta">Finished ${sproutDate(batch.finishedOn,batch.finishedAt)}</p>`:`
          <p class="tray-meta"><strong>Estimated harvest</strong> · ${sproutWindow(p)}. ${p.harvestBasis}</p>
          <p>${p.cue} ${p.next}</p>
          <p class="tray-meta sprout-care"><strong>After rinsing</strong> · Drain well and empty the catch tray.</p>`}
        ${batch.note?`<p class="note-text">${esc(batch.note)}</p>`:''}
      </div>
      <div class="pl-actions sprout-actions">${batch.finishedOn?'':button('Finish batch','sprout-finish',attrs('Finish'))}
      ${button('Edit batch','sprout-edit',attrs('Edit'),'pl-quiet')}</div>
    </li>`;
  }).join('')}</ul>`:'<p class="sprout-empty">No sprout batches yet.</p>');
}
const outlookTask={germination:what=>`Begin blackout on ${what}`,blackout:what=>`Move ${what} to lights`,lights:what=>`Check ${what} for harvest`};
const clockWords={'12 AM':'midnight','12 PM':'noon'};
const timeTag=(at,text)=>`<time datetime="${esc(at)}">${esc(text)}</time>`;
// "8 PM" reads faster than "8:00 PM".
function clockText(at, format=hour) {
  const text=format.format(new Date(at)).replace(/\s/g,' ').replace(':00','');
  return clockWords[text] ?? text;
}
const clockTag=at=>timeTag(at,clockText(at));
// A round belongs to the evening it starts on, so its small hours keep that evening's name.
const planDate=at=>dateOnly(M.planDay(at));
const dayText=(at,instant)=>(Math.abs(M.planDelta(at,instant))<7?weekday:agendaDate).format(planDate(at));
// The moment, then the one time to aim for: "Tonight around 8 PM" for a round, "Tonight, 8 PM" on a tray's own card.
function outlookWhen({when,stage,trays,at}, instant, about=' around ') {
  const {due}=trays[0].p, away=M.planDelta(due,instant), night=M.atNight(due);
  if (when==='anytime') return ['Any time today',''];
  if (when==='now') return ['Now',` since ${away===0?clockTag(due):away<-1?dayText(due,instant):night?'last&nbsp;night':'yesterday'}`];
  const moment={today:'Later today',tonight:'Tonight'}[when], day=away===1?'Tomorrow':dayText(due,instant);
  if (stage==='lights') return [day,''];
  const timed=trays.find(row=>!row.p.beforeBed);
  return [moment ?? day+(night&&away<7?' night':''),
    !timed?' before&nbsp;bed':at?about+clockTag(at):` from ${clockTag(timed.p.due)}`];
}
const sameDay=trays=>new Set(trays.map(({p})=>M.planDay(p.due))).size===1;
// Each tray's own time, when the heading does not already say it.
function outlookTimes({stage,trays}, instant) {
  const oneDay=sameDay(trays);
  const texts=trays.map(({p:{due,beforeBed}})=>{
    const today=M.planDelta(due,instant)===0;
    if (stage==='lights') return today?'today':dayText(due,instant);
    return beforeBed?'before bed':clockText(due,oneDay||today?hour:markClock);
  });
  return new Set(texts).size>1?texts.map((text,i)=>timeTag(trays[i].p.due,text)):[];
}
// With no last time to match, say whose timing it is and what ready looks like.
const guideTip=({p})=>p.lastAt?'':`${guideName(p)} timing${p.cues[0]?'. '+p.cues[0]:''}`;
// One line on where the timing comes from.
function outlookNote({when,trays}, instant) {
  const [{p}]=trays, solo=trays.length===1, away=M.planDelta(p.due,instant), tips=new Set(trays.map(guideTip));
  if (trays.some(row=>row.p.status==='past')) return `Already done? Open ${solo?'the tray':'each tray'} to log it.`;
  if (!tips.has('')) return tips.size===1?[...tips][0]:'No past trays of these to match yet';
  if (solo && p.beforeBed) return `Last time works out to ${clockText(p.due)}`;
  if (trays.some(row=>row.p.beforeBed)) return 'Close to last time';
  if (when==='anytime' && away<0 && sameDay(trays)) return `Matched last time ${away===-1?'yesterday':'on '+dayText(p.due,instant)}`;
  return 'Matches last time';
}
function outlookGroup(group, instant, isDue) {
  const {when,stage,trays}=group, [moment,clock]=outlookWhen(group,instant), solo=trays.length===1;
  // Keep the number of a second tray, as in "Broccoli 2", on the line with its name.
  const what=solo?esc(trays[0].c.name).replace(/ (\d+)$/,'&nbsp;$1'):trayCount(trays.length);
  const heading=`<span><span class="outlook-when"><strong>${moment}</strong>${clock}</span>
    <span class="outlook-task">${outlookTask[stage](what)}</span></span>`, level=isDue?'h3':'h4';
  const open=c=>`<button type="button" data-action="open" ${trayAttrs(c,'digest')}>`, times=isDue?outlookTimes(group,instant):[];
  // A tip the whole round shares is in the note. Otherwise it goes with its trays, in full on the first of them.
  const tips=trays.map(guideTip), mixed=isDue && new Set(tips).size>1;
  const tip=i=>mixed && tips[i]?`<small>${esc(tips.indexOf(tips[i])===i?tips[i]:tips[i].split('.')[0])}</small>`:'';
  return `<div class="outlook-group" data-when="${when}">
    <${level}>${solo?open(trays[0].c)+heading+'</button>':heading}</${level}>
    ${solo?'':`<ul>${trays.map(({c},i)=>`<li>${open(c)}<span class="outlook-name">${esc(c.name)}${tip(i)}</span>${times[i] ?? ''}</button></li>`).join('')}</ul>`}
    ${isDue?`<p class="outlook-note">${esc(outlookNote(group,instant))}</p>`:''}
  </div>`;
}
function render() {
  if (dragId) return;
  const doc=store.current(), instant=now(), histories=M.timingHistory(doc);
  const {due,next}=M.outlook(doc,instant,guidance,histories), count=M.active(doc).length;
  const sprouts=sproutRows(doc,instant), activeSprouts=sprouts.filter(({batch})=>!batch.finishedOn);
  el('daypart').textContent='Good '+M.daypart(instant);
  // After midnight it is still the same evening round.
  el('outlook-date').dateTime=M.planDay(instant);
  el('outlook-date').textContent=dateLong.format(planDate(instant));
  const groups=(rows,isDue)=>rows.map(group=>outlookGroup(group,instant,isDue)).join('');
  setHTML(el('digest'),`${due.length?`<div class="outlook-due">${groups(due,true)}</div>`:
    count?'<p class="outlook-clear">No trays due today</p>':activeSprouts.length?'':'<p>No active trays or sprout batches to check yet.</p>'}
  ${activeSprouts.length?`<ul class="digest-items">${activeSprouts.map(({batch,p,name})=>`<li><button type="button" data-action="sprout-open"
    data-sprout="${esc(batch.id)}" data-focus-key="${esc('digest-sprout-'+batch.id)}">
    <strong>${name} sprouts · ${p.status}</strong>
    <span>${sproutAge(p)} since first soak · Est. harvest ${sproutWindow(p)}</span><span>${p.cue} ${p.next}</span>
  </button></li>`).join('')}</ul>`:''}
  ${next.length?`<div class="outlook-next"><h3>Coming up</h3>${groups(next,false)}</div>`:''}`);
  el('active-count').textContent=`${count} active ${count===1?'tray':'trays'}`;
  for (const key of ['board','calendar','history']) {
    el(key).hidden=key!==view;
    document.querySelector(`button[data-action="${key}"]`).setAttribute('aria-pressed',String(key===view));
  }
  if (view==='board') renderBoard(doc,instant,histories);
  if (view==='calendar') renderCalendar(doc,instant,histories);
  if (view==='history') renderHistory(doc);
  renderSprouts(sprouts);
}
function chooseView(next) {
  if (next==='history') {
    if (view==='history') view=lastLiveView;
    else { lastLiveView=view; view='history'; }
  } else view=next;
  render();
}
function dialogError(message='') {
  const box=el('dialog-error');
  box.hidden=!message;
  box.textContent=message;
  if (message) box.scrollIntoView({block:'nearest'});
}
function showDialog(mode,title,kicker,content,state, origin=null) {
  const wasOpen=dialog.open;
  if (!wasOpen) returnTo=origin||document.activeElement;
  change={mode, expected:store.current().revision,...state};
  dialog.classList.toggle('drawer',mode==='tray');
  dialog.innerHTML=`<div class="dialog-shell">
    <div class="dialog-head"><div><p class="planner-kicker">${esc(kicker)}</p><h2 id="dialog-title" tabindex="-1" autofocus>${esc(title)}</h2></div>
    ${button('×','close','aria-label="Close dialog"','dialog-close')}</div>
    <div class="dialog-scroll" id="dialog-scroll" tabindex="${mode.startsWith('weight')?'0':'-1'}" role="region" aria-label="Dialog content"><div class="dialog-content">
      <p id="dialog-error" class="pl-alert" role="alert" hidden></p>${content}
    </div></div>
  </div>`;
  if (!wasOpen) dialog.showModal();
  focus(el('dialog-title'));
  el('dialog-scroll').scrollTop=0;
}
function cancel() {
  if (busy) return;
  const c=find(change?.trayId);
  if (change?.mode==='weightSetup' && c) openWeight(c,null,change.fromTray);
  else if (change?.fromTray && c) openTray(c,null,change.backFocus);
  else closeDialog();
}
function openSettings(origin) {
  showDialog('settings','Planner settings','Grow Planner',`
    <label class="planner-checkbox"><input type="checkbox" id="show-water-weight"${showWaterWeight?' checked':''}>
      Show water-weight estimates on microgreen cards
    </label>
    <p class="pl-help">This setting is saved in this browser. You can also open Weight check from any microgreen tray.</p>
  `,{},origin);
}
function focusAfter() {
  if (returnTo?.isConnected && returnTo.getClientRects().length) focus(returnTo);
  else if (returnTo?.dataset.tray) focus([...document.querySelectorAll('[data-tray]')].find(n=>
    n.dataset.tray===returnTo.dataset.tray&&n.dataset.action===returnTo.dataset.action&&n.getClientRects().length)||el('add-tray'));
  else if (returnTo?.dataset.sprout) focus([...el('sprout-batches').querySelectorAll('[data-action="sprout-edit"]')].find(n=>
    n.dataset.sprout===returnTo.dataset.sprout)||el('add-sprout'));
  else focus(el('add-tray'));
  returnTo=null;
}
dialog.addEventListener('keydown',e=>{
  if (e.key!=='Tab') return;
  const targets=[...dialog.querySelectorAll('a[href],button,input,select,textarea,summary,[tabindex="0"]')]
    .filter(n=>!n.disabled && n.getClientRects().length && getComputedStyle(n).visibility!=='hidden');
  const first=targets[0], last=targets.at(-1), current=document.activeElement;
  if (e.shiftKey && (current===first||current===el('dialog-title'))) {e.preventDefault();focus(last,false);}
  else if (!e.shiftKey && current===last) {e.preventDefault();focus(first,false);}
});
dialog.addEventListener('cancel',e=>{e.preventDefault();cancel();});
function closeDialog() {
  dialog.close();
  change=null;
  focusAfter();
}
const quarterMinutes=['00','15','30','45'];
const timeOption=(value,label,selected)=>`<option value="${value}"${value===selected?' selected':''}>${label}</option>`;
function timeFields(heading, instant, earliest=-Infinity) {
  const current=new Date(instant);
  const rounded=instant-current.getMinutes()%15*60000-current.getSeconds()*1000-current.getMilliseconds();
  // Keep the existing time when correcting a record, or the current time if
  // the last quarter hour would put a new transition before its preceding stage.
  const initial=rounded<earliest?instant:rounded;
  const [d,t]=M.localInput(initial).split('T');
  const [h,m]=t.split(':');
  const hours=Array.from({length:24},(_,i)=>timeOption(String(i).padStart(2,'0'),`${i%12||12} ${i<12?'AM':'PM'}`,h));
  const minutes=quarterMinutes.includes(m)?quarterMinutes:[...quarterMinutes,m].sort();
  return `<fieldset style="margin:0;border:0;padding:0;min-width:0"><legend>${esc(heading)}</legend><div class="time-fields">
    <label>Date <input type="date" name="date" value="${d}" required></label>
    <label>Hour <select name="hour" required>${hours.join('')}</select></label>
    <label>Minute <select name="minute" data-initial="${initial}" required>${minutes.map(value=>timeOption(value,value,m)).join('')}</select></label>
  </div><label id="fold-picker" hidden>Which occurrence of this local time? <select name="fold"></select></label>
  <p class="pl-help">Use the local time when it happened. Earlier dates are welcome.</p></fieldset>`;
}
const formFooter=(save,back='Cancel')=>`<div class="pl-actions"><button class="pl-button pl-primary" type="submit">${esc(save)}</button>${button(back,'close')}</div>`;
function editSprout(origin, batch, finishing=false) {
  const today=M.dayKey(now());
  showDialog('sprout',finishing?'Finish sprout batch':batch?'Edit sprout batch':'Add sprout batch','Bean sprout diary',`<form>
    <label>Bean type <select name="beanType" required><option value="">Choose a bean</option>
    ${Object.entries(M.SPROUT_TYPES).map(([value,label])=>timeOption(value,label,batch?.beanType)).join('')}</select></label>
    <div class="fields-two sprout-dates">
      <label>Soak start date <input type="date" name="startedOn" value="${batch?.startedOn ?? today}" max="${today}" required></label>
      <label>Soak time (optional) <input type="time" name="startTime" value="${batch?.startedAt?.slice(11,16) ?? ''}"></label>
    </div>
    <div class="fields-two sprout-dates">
      <label>Finish date <input type="date" name="finishedOn" value="${batch?.finishedOn ?? (finishing?today:'')}" max="${today}" ${finishing?'required':''}></label>
      <label>Finish time (optional) <input type="time" name="finishTime" value="${batch?.finishedAt?.slice(11,16) ?? ''}"></label>
    </div>
    <p class="pl-help">Enter the local times if you know them. Leave the finish date and time blank while the batch is growing.</p>
    <label>Notes (optional) <textarea name="note" maxlength="1500" placeholder="For example, dry seed weight or how the batch turned out">${esc(batch?.note)}</textarea></label>
    ${formFooter(finishing?'Save finish date':'Save batch')}</form>`,{batchId:batch?.id},origin);
}
const sameMinute=(at,initial)=>Date.parse(at)===Math.floor(initial/60000)*60000;
function refreshFold() {
  const form=dialog.querySelector('form');
  if (!form?.elements.date) return;
  const {date,hour,minute}=form.elements;
  const localHour=`${date.value}T${hour.value}`;
  const initial=Number(minute.dataset.initial);
  const initialLocal=M.localInput(initial);
  const extra=[...minute.options].find(option=>!quarterMinutes.includes(option.value));
  if (extra) {
    extra.hidden=extra.disabled=localHour!==initialLocal.slice(0,-3);
    if (extra.disabled&&extra.selected) minute.value=quarterMinutes[Math.floor(Number(extra.value)/15)];
  }
  const picker=el('fold-picker'), fold=form.elements.fold;
  const before=fold.value;
  picker.hidden=true;
  fold.innerHTML='';
  try {
    const matching=M.timeOptions(`${localHour}:${minute.value}`);
    if (matching.length<2) return;
    picker.hidden=false;
    fold.innerHTML=matching.map((at,i)=>`<option value="${at}">${i?'Second':'First'} occurrence · ${esc(M.zoneAt(at))}</option>`).join('');
    const preferred=matching.includes(before)?before:matching.find(at=>sameMinute(at,initial));
    if (preferred) fold.value=preferred;
  } catch { /* Invalid local times receive an explicit validation message on submit. */ }
}
function pastSummary(past) {
  const trend=past?weightTrend(past.trays,'Past harvests: '):'', notes=past?.notes ?? [];
  if (!trend && !notes.length) return '';
  const older=notes.slice(2);
  return `<div class="detail-info past-summary">${trend}${notes.slice(0,2).map(row=>pastNote(row)).join('')}
    ${older.length?`<details><summary>${older.length} older ${older.length===1?'note':'notes'}</summary>${older.map(row=>pastNote(row)).join('')}</details>`:''}</div>`;
}
function startTray(origin) {
  if (!guidance) { showError(guidanceError||'Crop guidance is loading. Try again in a moment.'); return; }
  const crops=[...window.CropData.crops].sort((a,b)=>a.name.localeCompare(b.name));
  showDialog('create','Add one tray','New germination',`<form class="tray-form">
    <label><span>Crop</span><select name="crop" required><option value="">Choose a crop</option>${crops.map(c=>`<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('')}</select></label>
    <div id="crop-timing-preview" hidden></div>
    <label>Tray name <input name="label" maxlength="80" placeholder="e.g. Broccoli A"></label>
    ${timeFields('Actual germination start',now())}
    <label>Note (optional) <textarea name="note" maxlength="1500" placeholder="Anything you want to remember?"></textarea></label>
    ${formFooter('Save tray')}</form>`,{},origin);
  refreshFold();
}
const cuesList=cues=>cues.length?`<ul class="cues">${cues.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>`:'';
function timingValue(days, scale) {
  const rounded=Math.round(days*scale*10)/10;
  return days>0 && rounded===0?'<0.1':rounded;
}
function timingDuration(start, end=start) {
  function durationUnit(scale, unit) {
    const low=timingValue(start,scale), high=timingValue(end,scale);
    if (low===high) return `${low} ${unit}${low===1?'':'s'}`;
    return `${low}–${high} ${unit}s`;
  }
  return `${durationUnit(24,'hour')} (${durationUnit(1,'day')})`;
}
// Hours decide a stage move. A harvest is counted in days once there is a full one.
function spanText(stage, low, high=low) {
  const inDays=stage==='lights' && high>=1;
  const [from,to]=[low,high].map(days=>timingValue(days,inDays?1:24));
  return `${from===to?from:`${from}–${to}`} ${inDays?from===to&&to===1?'day':'days':'h'}`;
}
const guideName=p=>p.current==='blackout' && p.timings.blackoutStarter?'Starter window':'Crop guide';
const harvestedTrays=n=>`${n} harvested ${n===1?'tray':'trays'}`;
const widensHarvest=p=>p.harvestDays.some((days,i)=>days!==p.harvestMethod.days[i]);
// The legend rows are the data: each starts with the same shape that marks it on the bar.
function stageWindowRow(mark, label, value, when) {
  return `<li class="stage-window-row" data-mark="${mark}"><span class="stage-window-what"><strong>${esc(label)}</strong> · ${esc(value)}</span>
    <span class="stage-window-when">${when}</span></li>`;
}
function stageWindowBasis(p) {
  const {count,learned,refined,stretched,guide}=p.timings[p.current];
  if (p.current==='lights') {
    if (!count) return 'Harvest window from the growing method · no past harvest timings for this crop yet';
    return widensHarvest(p)?`Growing method ${spanText('lights',...p.harvestMethod.days)}, widened to cover ${harvestedTrays(count)}`:
      `Harvest window from the growing method · covers ${harvestedTrays(count)}`;
  }
  if (!count) return `${guideName(p)} · no past trays logged for this crop yet`;
  const basis=learned?`Middle ${refined?'third':'half'} of ${count} trays${stretched?' + 2 h around last time':''}`:`Based on ${trayCount(count)}`;
  const differs=guide && (guide[0]!==p.days[0] || guide[1]!==p.days[1]);
  return differs?`${basis} · ${guideName(p).toLowerCase()} ${spanText(p.current,...guide)}`:basis;
}
function stageWindow(p) {
  const [first,last]=p.days, history=p.timings[p.current];
  const elapsed=Math.max(0,p.age), checkpoint=first===last, startMs=Date.parse(p.entry.occurredAt);
  const hasLast=history.last!==null, sameAsAverage=hasLast && history.last===history.average;
  const marks=[];
  if (hasLast) marks.push({mark:'last',label:sameAsAverage?'Last time & average':'Last time',days:history.last});
  if (hasLast && !sameAsAverage) marks.push({mark:'average',label:'Average',days:history.average});
  // Keep the window, every mark and the current tray on one scale, with room left to run late.
  const scaleEnd=Math.max(6/24,last*1.25,Math.max(elapsed,last,...marks.map(m=>m.days))+last*0.1);
  const percent=days=>(100*days/scaleEnd).toFixed(2)+'%';
  const relation=elapsed<first?'before':elapsed>last?'after':'within';
  const kind=p.current!=='lights'&&history.learned?'Typical':'Suggested';
  const label=checkpoint?`${kind} check time`:`${kind} window`;
  const status=checkpoint?{before:'Before check time',within:'At check time',after:'After check time'}[relation]:
    `${{before:'Before',within:'In',after:'Past'}[relation]} ${kind.toLowerCase()} window`;
  // The page clock is not passed in; it is the stage start plus the elapsed time.
  const nowMs=startMs+p.age*M.DAY;
  const clock=days=>{
    const at=new Date(startMs+days*M.DAY);
    return `<time datetime="${esc(at.toISOString())}">${esc(M.dayDelta(at,nowMs)===0?'today '+hour.format(at):weekClock(at,nowMs))}</time>`;
  };
  const span=(...days)=>spanText(p.current,...days);
  // Where you are against a recorded time. A mark still ahead also says when you will reach it.
  const against=days=>elapsed===days?'Matches':elapsed>days?`${span(elapsed-days)} past`:
    `${span(days-elapsed)} before · ${clock(days)}`;
  const windowWhen=checkpoint?against(first):elapsed<first?`Opens in ${span(first-elapsed)} · ${clock(first)}`:
    elapsed<=last?`Closes in ${span(last-elapsed)} · ${clock(last)}`:
    (elapsed-last)*24<0.05?'Just closed':`Closed ${span(elapsed-last)} ago`;
  // Evenly spaced times read faster than labels on the window edges, which the rows already give.
  const [unit,perDay,steps]=p.current==='lights'?['d',1,[1,2,4,7,14]]:['h',24,[6,12,24,48,96]];
  const scale=scaleEnd*perDay, step=steps.find(size=>scale/size<=5) ?? 2*steps.at(-1);
  const ticks=[];
  for (let at=step; at<=scale*0.975; at+=step) ticks.push(at);
  const bar=mark=>{
    const found=marks.find(m=>m.mark===mark);
    return found?`<span class="stage-window-${mark}" style="left:${percent(found.days)}"></span>`:'';
  };
  return `<figcaption class="stage-window-now">
    <span><strong>Now</strong> · ${esc(span(elapsed))}</span>
    <strong class="stage-window-status" data-position="${relation}">${status}</strong>
  </figcaption>
  <div class="stage-window-track" aria-hidden="true" style="--window-start:${percent(first)};--window-width:${percent(last-first)};--window-now:${percent(elapsed)}">
    <span class="stage-window-elapsed"></span>
    <span class="stage-window-band"></span>
    ${bar('average')}${bar('last')}
    <span class="stage-window-marker"></span>
    <span class="stage-window-tick stage-window-origin">0 ${unit}</span>
    ${ticks.map(at=>`<span class="stage-window-tick" style="left:${percent(at/perDay)}">${at} ${unit}</span>`).join('')}
  </div>
  <ul class="stage-window-rows">
    ${marks.map(m=>stageWindowRow(m.mark,m.label,span(m.days),against(m.days))).join('')}
    ${stageWindowRow('window',label,span(first,last),windowWhen)}
  </ul>
  <p class="stage-window-basis">${esc(stageWindowBasis(p))}</p>`;
}
function nextStageTiming(p) {
  if (!p.days) return `<div class="next-stage-timing"><p><strong>Recommended</strong> · ${esc(guideText)}</p></div>`;
  return `<figure class="stage-window" id="stage-window">${stageWindow(p)}</figure>`;
}
function readinessGuide(p) {
  const heading={germination:'When to begin blackout',blackout:'When to move to lights',lights:'What to look for'}[p.current];
  const cues=p.current==='germination'&&p.timings.lookFor?[p.timings.lookFor]:p.cues;
  const timing=p.current==='lights'?`<p>${esc(harvestWindow(p))}</p>${p.days?nextStageTiming(p):''}`:nextStageTiming(p);
  return `<h3>${heading}</h3>${timing}${cuesList(cues)}`;
}
function heightGuide(height) {
  if (!height) return '';
  return `<div class="height-guide"><p><strong>${esc(height.label)}: about ${esc(height.height)} tall.</strong></p>
    <p>${esc(height.cue)}</p><p class="pl-help">Measure from the medium surface to the top of a typical shoot, in several spots. ${esc(height.basis)} <a href="crop-calendar-sources.html#heights-at-every-stage">Height sources &amp; limits</a></p></div>`;
}
function stageHeights(p) {
  return `<details class="stage-heights"><summary>Height recommendations for every stage</summary><dl>
    ${p.stageHeights.map(h=>`<dt>${esc({sow:'Sowing',germination:'End of germination',blackout:'End of blackout',lights:'Under lights → harvest'}[h.phase])}</dt><dd><strong>About ${esc(h.height)}.</strong> ${esc(h.basis)}</dd>`).join('')}
    </dl><p class="pl-help">Shoot height above the medium, not above the tray rim. Ranges guide inspection; leaf stage, rooting and stem strength decide readiness.</p></details>`;
}
function visualGuide(c) {
  const retired = window.CropData.retiredCropIds;
  const cropId = Object.hasOwn(retired, c.cropId) ? retired[c.cropId].cropId : c.cropId;
  const {links, hasExampleDays} = window.GrowStageGuides.forCrop(cropId);
  return `<section class="dialog-section" aria-labelledby="visual-guide-heading">
    <h3 id="visual-guide-heading">Visual growing guide</h3>
    ${hasExampleDays ? '<p class="pl-help">Days shown are examples from sowing. Compare with your tray’s check dates.</p>' : ''}
    <div class="guide-links">${links.map(([label, url]) =>
      `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`).join('')}</div>
  </section>`;
}
function harvestDetail(p) {
  if (!M.ACTIVE.includes(p.current)) return '';
  if (!p.harvest) return '<p>Harvest estimate unavailable for this method or stage path.</p>';
  const [firstDay,lastDay]=p.harvest.map(at=>M.dayDelta(at,p.started));
  const days=firstDay===lastDay ? `day ${firstDay}` : `days ${firstDay}–${lastDay}`;
  const condition=p.current==='lights'?'':p.harvestMethod.sowDays
    ? ' This estimate updates when you record the move to lights.'
    : ' This assumes you move to lights near the suggested window.';
  return `<p><strong>Estimated harvest check: ${esc(estimateDates(p.harvest))}</strong> (${days} from sowing).${condition} <span class="pl-help">Method: ${esc(p.harvestMethod.label)} (${esc(p.harvestMethod.source)})${widensHarvest(p)?`, widened to cover ${harvestedTrays(p.timings.lights.count)}`:''}.</span></p>`;
}
function chronology(p) {
  const rows=[];
  for (const e of p.history) {
    if (e.toPhase==='lights'&&!p.dark)
      rows.push('<li class="estimate">Blackout · skipped on this earlier grow</li>');
    const corrected=e.corrections.length?`<details><summary>Correction history (${e.corrections.length})</summary>
      <p>Originally logged as ${timestamp(e.originalOccurredAt)}</p>
      ${e.corrections.map(item=>`<p>Changed to ${timestamp(item.occurredAt)} · recorded ${timestamp(item.recordedAt)}</p>`).join('')}</details>`:'';
    rows.push(`<li><strong>${M.eventLabel(e.toPhase)} · Actual</strong>
      <dl><dt>Happened</dt><dd>${timestamp(e.occurredAt)}</dd></dl>
      ${e.note?`<p class="note-text">${esc(e.note)}</p>`:''}${corrected}
      <div class="timeline-actions">
        ${button('Correct time','correct',`data-event="${esc(e.id)}" aria-label="Correct time: ${M.eventLabel(e.toPhase)}"`,'pl-quiet')}
        <details class="recorded-time"><summary>Recorded time</summary>${timestamp(e.recordedAt)}</details>
      </div>
      </li>`);
  }
  return rows.join('');
}
function harvestSummary(c) {
  const h=c.harvest;
  return `<section class="dialog-section"><h3>Harvest details</h3>
    ${harvestWeight(c)?`<p>Final harvest weight <strong>${harvestWeight(c)}</strong></p>`:''}
    ${h?.note?`<p class="note-text">${esc(h.note)}</p>`:''}
    ${h?.photo?harvestPhoto(h.photo,`Harvest photo for ${c.name}`):''}
    <div class="pl-actions">${button(h?'Edit harvest details':'Add harvest details','harvest')}</div></section>`;
}
function harvestFields(h={}) {
  return `<fieldset class="harvest-fields"><legend>Harvest details (optional)</legend>
    <label>Final harvest weight (g) <input type="number" name="weightG" min="0" step="any" inputmode="decimal" value="${esc(h.weightG)}"></label>
    <label>Harvest notes <textarea name="harvestNote" maxlength="1500">${esc(h.note)}</textarea></label>
    ${h.photo?`${harvestPhoto(h.photo,'Current harvest photo')}
      <label class="harvest-remove"><input type="checkbox" name="removePhoto"> Remove current photo</label>`:''}
    <label>${h.photo?'Replace harvest photo':'Harvest photo'} <input type="file" name="photo" accept="image/*" aria-describedby="harvest-photo-help"></label>
    <p id="harvest-photo-help" class="pl-help">The planner resizes photos and includes them in backups.</p>
    </fieldset>`;
}
function trayElapsed(p) {
  const since={germination:'sowing',blackout:'starting blackout',lights:'moving to light'}[p.current];
  return `<strong>Day ${p.day}</strong> · ${esc(timingDuration(Math.max(0,p.age)))} since ${since}.`;
}
function refreshStageWindow() {
  const chart=el('stage-window');
  if (!chart || change?.expected!==store.current().revision) return;
  const c=find(change.trayId);
  const p=M.projection(c,now(),guidance,M.timingHistory(store.current()));
  setHTML(chart,stageWindow(p));
  const elapsed=el('tray-elapsed');
  if (elapsed) setHTML(elapsed,trayElapsed(p));
}
function openTray(c,origin=null,backFocus=null) {
  const p=M.projection(c,now(),guidance,M.timingHistory(store.current())), live=M.ACTIVE.includes(p.current);
  const next={germination:['Begin blackout','blackout'],blackout:['Move to lights','lights'],lights:['Mark harvested','harvested']}[p.current];
  const notes=M.notes(c), past=live?M.pastCrop(store.current(),c.cropId):null;
  showDialog('tray',c.name,`${M.PHASE[p.current]} · Tray ${c.id.slice(0,8)}`,`
    <section class="detail-info tray-facts">
      ${getCardName(c)?`<p><strong>${esc(getCardName(c))}</strong></p>`:''}
      <p>Germination started ${timestamp(p.started)}.</p>
      ${live?`<p id="tray-elapsed">${trayElapsed(p)}</p>`:''}
      ${past?.notes.length?pastNote(past.notes[0],'Your note from '):''}
    </section>
    ${live?`<section class="dialog-section">
    ${readinessGuide(p)}
    <div class="pl-actions">${button(next[0],'transition',`data-to="${next[1]}"`,'pl-primary')}</div>
    ${timingDetails(p.timings)}${heightGuide(p.height)}
    ${harvestDetail(p)}<p class="pl-help"><a href="quick-start-source-log.html">Timing sources</a></p></section>`:timingDetails(p.timings)}
    ${visualGuide(c)}
    ${p.current==='harvested'?harvestSummary(c):''}
    <div class="weight-portal">${button((live?'Weight check':'Weight history')+' <span aria-hidden="true">↗</span>','weight','','weight-detail-link')}</div>
    ${stageHeights(p)}
    <section class="dialog-section"><h3>Stage history</h3><ol class="timeline">${chronology(p)}</ol></section>
    <section class="dialog-section"><h3>Tray notes</h3>
      ${notes.length?notes.map(e=>`<div><p class="note-text">${esc(e.note)}</p><p class="pl-help">Recorded ${timestamp(e.recordedAt)}</p></div>`).join(''):'<p class="pl-help">No notes yet.</p>'}
      <div class="pl-actions">${button('Add note','note')}</div>
      ${past?.notes.length?`<h4>Notes from past ${esc(past.cropName)} trays</h4>${past.notes.map(row=>pastNote(row)).join('')}`:''}</section>
    ${live?`<details><summary>More tray actions</summary>${button('End grow','transition','data-to="ended"','danger')}</details>`:''}
    <div class="guide-links"><a href="coir.html">Coir guide ↗</a><a href="grow-log.html">My Grow Log ↗</a></div>
  `,{trayId:c.id},origin);
  if (backFocus) {
    const trigger=[...dialog.querySelectorAll('button')].find(b=>b.dataset.action===backFocus.action &&
      (b.dataset.to||'')===backFocus.to && (b.dataset.event||'')===backFocus.event);
    focus(trigger||el('dialog-title'),false);
  }
}
const track=b=>({action:b.dataset.action,to:b.dataset.to||'',event:b.dataset.event||''});
function openWeight(c,origin=null,fromTray=false) {
  showDialog('weightCheck','Tray weight & watering',c.name+' · Experimental',
    W.content(store.current(),c,now()),{trayId:c.id,fromTray,backFocus:{action:'weight',to:'',event:''}},origin);
  refreshWeightPreview();
}
function openWeightSetup(c) {
  showDialog('weightSetup','Scale setup',c.name,W.setupFields(c),{trayId:c.id,fromTray:change.fromTray});
}
function refreshWeightPreview() {
  const c=change?.mode==='weightCheck'&&find(change.trayId);
  if (!c || !M.ACTIVE.includes(M.phase(c))) return;
  W.renderWeight(el('weight-breakdown'),el('weight-check-form'),el('weight-preview-reading'),store.current(),c,now());
}
function refreshWeightSources(key=null) {
  const c=change&&find(change.trayId);
  if (!c || change.expected!==store.current().revision) return;
  const form=el('weight-setup-form'), source=el('weight-sowing-seed');
  if (form) W.refreshSetup(form,c,key);
  if (source) W.refreshSowingSeed(source,c);
}
function propose(c,to,{source,trigger}) {
  const offer=M.previewTransition(c,to);
  if (!offer.ok) { if (dialog.open) dialogError(offer.reason);else showError(offer.reason); return; }
  const fromTray=source==='drawer', p=M.projection(c,now(),guidance,M.timingHistory(store.current()));
  const naming={
    blackout:['Begin blackout','Confirm moved to blackout'],
    lights:['Move to lights','Confirm moved to lights'],
    harvested:['Mark harvested','Confirm harvest'],
    ended:['End grow','Confirm end grow']
  };
  const [title,save]=naming[to];
  const actionText=to==='blackout'?'Record when you switched to a loose dark cover without weight.':to==='lights'?'Record when you removed the cover and moved this tray into light.':
    to==='harvested'?'Record when you actually harvested. The tray and its records will move to History.':'This will retain the tray as Ended in History.';
  showDialog('transition',`${title}: ${c.name}?`,fromTray?'Record an actual event':'Proposed move',
    `<p>${esc(actionText)}</p><form>
    ${to!=='ended'?`<div class="detail-info">${readinessGuide(p)}
    ${heightGuide(to==='lights'?p.stageHeights.find(h=>h.phase===p.current):p.height)}
    ${to==='harvested'&&(p.status==='early'||p.status==='past')?'<p class="pl-help">This phase is outside the typical window now. You can still record the action you took.</p>':'<p class="pl-help">Use what you observe to decide when to move.</p>'}</div>`:''}
    ${timeFields('Actual event time',now(),Date.parse(p.entry.occurredAt))}
    ${to==='harvested'?harvestFields():''}
    ${to==='ended'?'<label>Reason (optional) <textarea name="note" maxlength="1500"></textarea></label>':''}
    ${formFooter(save)}</form>`,{trayId:c.id,to,source,fromTray,backFocus:trigger&&track(trigger)},source==='drag'?trigger:null);
  refreshFold();
}
function editTime(c,eventId,b) {
  const event=M.effectiveHistory(c).find(e=>e.id===eventId);
  if (!event) return;
  const instant=Date.parse(event.occurredAt);
  showDialog('correct',`Correct time: ${M.eventLabel(event.toPhase)}`,c.name,`<form>
    <p>Keep this stage and correct when it happened. The old time stays in the correction history.</p>
    ${timeFields('Corrected actual time',instant,instant)}${formFooter('Save correction')}</form>`,
    {trayId:c.id,eventId,fromTray:true,backFocus:track(b)});
  refreshFold();
}
function editNote(c,b) {
  showDialog('note','Add note',c.name,`<form><label>Note <textarea name="note" required maxlength="1500"></textarea></label>${formFooter('Save note')}</form>`,
    {trayId:c.id,fromTray:true,backFocus:track(b)});
}
function editHarvest(c,b) {
  showDialog('harvest','Harvest details',c.name,`<form>${harvestFields(c.harvest)}${formFooter('Save harvest details')}</form>`,
    {trayId:c.id,fromTray:true,backFocus:track(b)});
}
async function resizeHarvestPhoto(file) {
  const url=URL.createObjectURL(file), img=new Image();
  try {
    img.src=url;
    try { await img.decode(); }
    catch { throw new Error('Could not open that photo. Choose a JPEG, PNG, or another supported image.'); }
    const canvas=document.createElement('canvas'), ctx=canvas.getContext('2d');
    for (const [size,quality] of [[800,.76],[640,.68],[440,.62],[280,.55]]) {
      const scale=Math.min(1,size/Math.max(img.naturalWidth,img.naturalHeight));
      canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));
      canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
      ctx.fillStyle='#fff';
      ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(img,0,0,canvas.width,canvas.height);
      const photo=canvas.toDataURL('image/jpeg',quality);
      if (photo.startsWith('data:image/jpeg;base64,') && photo.length<=M.MAX_PHOTO_LENGTH) return photo;
    }
    throw new Error('Could not resize that photo. Choose a smaller image.');
  } finally { URL.revokeObjectURL(url); }
}
async function submit(event) {
  const form=event.target;
  if (!(form instanceof HTMLFormElement) || !change || busy) return;
  event.preventDefault();
  const state=change, data=new FormData(form), submitButton=form.querySelector('[type=submit]');
  busy=true;submitButton.disabled=true;
  status('');dialogError();
  try {
    let occurredAt=null;
    if (form.elements.date) {
      const local=`${data.get('date')}T${data.get('hour')}:${data.get('minute')}`;
      occurredAt=data.get('fold')||M.localInstant(local);
      const initial=Number(form.elements.minute.dataset.initial);
      if (sameMinute(occurredAt,initial)) occurredAt=new Date(initial).toISOString();
    }
    const note=data.get('note'), input={trayId:state.trayId,expectedRevision:state.expected,occurredAt,note};
    if (form.elements.weightG) {
      const weight=data.get('weightG'), file=data.get('photo');
      const previous=data.has('removePhoto')?null:find(state.trayId)?.harvest?.photo;
      input.harvest={weightG:weight===''?null:Number(weight),note:data.get('harvestNote'),
        photo:file.name?await resizeHarvestPhoto(file):previous};
    }
    const opts={now:now(),id,guidance};
    const updates={
      create:d=>M.createTray(d,{cropId:data.get('crop'),startedAt:occurredAt,name:data.get('label'),note,
        sowingInputs:W.sowingInputs(data.get('crop'),occurredAt)},opts),
      transition:d=>M.confirmTransition(d,{...input,toPhase:state.to,source:state.source},opts),
      correct:d=>M.correctEvent(d,{...input,eventId:state.eventId,seedBasis:W.seedAt(find(state.trayId).cropId,occurredAt)},opts),
      note:d=>M.addNote(d,input,opts),
      harvest:d=>M.saveHarvest(d,input),
      weightSetup:d=>M.saveWeightSetup(d,{...input,setup:W.readSetup(data,find(state.trayId))},opts),
      weightCheck:d=>M.addWeightCheck(d,{...input,check:W.readCheck(data)},opts),
      sprout:d=>M.saveSproutBatch(d,{batchId:state.batchId,beanType:data.get('beanType'),startedOn:data.get('startedOn'),
        startTime:data.get('startTime'),finishedOn:data.get('finishedOn'),finishTime:data.get('finishTime'),note},opts),
      import:d=>M.importBackup(d,state.backup)
    };
    const before=store.current(), next=await store.commit(state.expected,updates[state.mode]);
    showError();
    warning();
    render();
    status(state.mode==='transition'?M.eventLabel(state.to)+'.':
      state.mode==='weightCheck'?'Weight check saved.':
      state.mode==='sprout'?'Sprout batch saved.':
      state.mode==='import'?'':'Saved.');
    if (state.mode==='import') backupStatus(next===before?'This backup has no new records to add.':'Planner backup imported.');
    const c=find(state.trayId);
    if (['weightSetup','weightCheck'].includes(state.mode) && c) openWeight(c,null,state.fromTray);
    else if (state.fromTray && c) openTray(c,null,state.mode==='transition'?null:state.backFocus);
    else closeDialog();
  } catch (error) {
    dialogError(error.message);
    render();
  } finally { busy=false; submitButton.disabled=false; }
}
function backupStatus(message) {
  el('backup-status').textContent=message;
  el('backup-status').hidden=!message;
  status(message);
}
function exportBackup() {
  const blob=new Blob([store.exportBackup(now())],{type:'application/json'});
  const url=URL.createObjectURL(blob), a=document.createElement('a');
  a.href=url;
  a.download=`grow-lab-planner-${M.dayKey(now())}.json`;
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  backupStatus('Planner backup downloaded.');
}
el('backup-file').addEventListener('change',async event=>{
  const file=event.target.files[0];
  event.target.value='';
  if (!file) return;
  backupStatus('');
  try {
    if (file.size>20*1024*1024) throw new Error('Choose a Grow Planner backup under 20 MB.');
    const backup=M.parse(await file.text());
    // Validate the full proposed merge before asking the grower to confirm it.
    const before=store.current(), next=M.importBackup(before,backup);
    if (next===before) { showError();backupStatus('This backup has no new records to add.');return; }
    const trays=next.cycles.length-before.cycles.length;
    const sprouts=M.sproutBatches(next).length-M.sproutBatches(before).length;
    const additions=[trays&&`${trays} ${trays===1?'tray':'trays'}`,sprouts&&`${sprouts} ${sprouts===1?'sprout batch':'sprout batches'}`].filter(Boolean).join(' and ');
    showDialog('import','Import planner backup','Restore planner records',`<form><p>Add ${additions} from this backup. Identical copies are skipped.</p>${formFooter('Confirm import')}</form>`,
      {backup},document.querySelector('[data-action=import]'));
  } catch (error) { showError(error.message); }
});
document.addEventListener('click',event=>{
  const b=event.target.closest('button[data-action]');
  if (!b || busy) return;
  const action=b.dataset.action, c=find(b.dataset.tray||change?.trayId);
  if (action==='add') startTray(b);
  if (action==='sprout-add') editSprout(b);
  if (action==='sprout-open') {
    const card=el(sproutCardId(b.dataset.sprout));
    if (card) {
      el('sprout-disclosure').open=true;
      focus(card,false);
    }
  }
  if (action==='sprout-edit'||action==='sprout-finish') {
    const batch=findSprout(b.dataset.sprout);
    if (batch) editSprout(b,batch,action==='sprout-finish');
  }
  if (action==='open'&&c) openTray(c,b);
  if (action==='close') cancel();
  if (action==='transition'&&c) propose(c,b.dataset.to,{source:'drawer',trigger:b});
  if (action==='correct'&&c) editTime(c,b.dataset.event,b);
  if (action==='note'&&c) editNote(c,b);
  if (action==='harvest'&&c) editHarvest(c,b);
  if (action==='weight'&&c) openWeight(c,b,dialog.open);
  if (action==='weight-setup'&&c) openWeightSetup(c);
  if (action==='weight-tray'&&c) openTray(c,null,change.backFocus);
  if (action==='weight-seed-load'&&c) W.loadSeed(b.form,c);
  if (['weight-coir-new','weight-coir-old'].includes(action)&&c) W.loadRecipe(b.form,c,action.split('-').at(-1));
  if (['board','calendar','history'].includes(action)) chooseView(action);
  if (action==='settings') openSettings(b);
  if (['prev','next','today'].includes(action)) {
    if (action==='today') {weekOffset=0;weekAnchor=M.startOfWeek(now());}
    else weekOffset+=action==='next'?1:-1;
    render();
  }
  if (action==='export') exportBackup();
  if (action==='import') el('backup-file').click();
});
dialog.addEventListener('submit',submit);
function onTimeEdit(e) {
  if (['date','hour','minute'].includes(e.target.name)) refreshFold();
  if (e.target.form?.id==='weight-check-form') {
    if (e.target.name==='session') e.target.form.dataset.chosenSession='true';
    refreshWeightPreview();
  }
  if (e.target.id==='weight-preview-reading') refreshWeightPreview();
  if (e.target.form?.id==='weight-setup-form') {
    if (e.target.name==='seedG') e.target.form.dataset.followSeed='false';
    if (['dryG','hydrationG'].includes(e.target.name)) e.target.form.dataset.followCoir='false';
  }
}
dialog.addEventListener('input',onTimeEdit);
dialog.addEventListener('change',onTimeEdit);
dialog.addEventListener('change',e=>{
  if (e.target.id==='show-water-weight') {
    showWaterWeight=e.target.checked;
    try {
      window.localStorage.setItem(waterWeightKey,String(showWaterWeight));
      dialogError();
    } catch {
      dialogError('Browser storage could not save this setting. It applies until you reload.');
    }
    render();
    return;
  }
  if (change?.mode!=='create'||e.target.name!=='crop') return;
  const preview=el('crop-timing-preview');
  const timings=M.cropTimings(e.target.value,guidance,M.timingHistory(store.current()));
  preview.hidden=!timings;
  preview.innerHTML=timings?pastSummary(M.pastCrop(store.current(),e.target.value))+timingDetails(timings):'';
});
const lanes=()=>[...el('board').querySelectorAll('[data-lane]')];
function clearDrag() {
  const wasDragging=!!dragId;
  dragId=null;
  for (const lane of lanes()) {
    lane.classList.remove('valid','invalid','over');
    const tip=lane.querySelector('.lane-drop');
    tip.textContent=tip.dataset.default;
  }
  el('board').querySelector('.dragging')?.classList.remove('dragging');
  if (wasDragging) render();
}
el('board').addEventListener('dragstart',e=>{
  const card=e.target.closest('[data-drag-tray]');
  const c=find(card?.dataset.dragTray);
  if (!c||!dragMedia.matches||!e.dataTransfer) {e.preventDefault();return;}
  dragId=c.id;
  card.classList.add('dragging');
  e.dataTransfer.effectAllowed='move';
  e.dataTransfer.setData('text/plain',c.id);
  for (const lane of lanes()) {
    if (M.previewTransition(c,lane.dataset.lane).ok) lane.classList.add('valid');
  }
});
el('board').addEventListener('dragover',e=>{
  const lane=e.target.closest('[data-lane]'), c=find(dragId);
  if (!lane||!c) return;
  e.preventDefault(); // Also accept the drop gesture on an invalid lane to explain why it is unavailable.
  for (const other of lanes()) if (other!==lane) {
    other.classList.remove('over','invalid');
    const tip=other.querySelector('.lane-drop');tip.textContent=tip.dataset.default;
  }
  const offer=M.previewTransition(c,lane.dataset.lane);
  lane.classList.toggle('over',offer.ok);
  lane.classList.toggle('invalid',!offer.ok);
  e.dataTransfer.dropEffect='move';
  lane.querySelector('.lane-drop').textContent=offer.ok?'Drop to propose move':offer.reason;
});
el('board').addEventListener('dragleave',e=>{
  const lane=e.target.closest('[data-lane]');
  if (!lane||!dragId||lane.contains(e.relatedTarget)) return;
  lane.classList.remove('over','invalid');
  const tip=lane.querySelector('.lane-drop');tip.textContent=tip.dataset.default;
});
el('board').addEventListener('drop',e=>{
  const lane=e.target.closest('[data-lane]'), c=find(dragId);
  if (!lane||!c) return;
  e.preventDefault();
  clearDrag();
  const trigger=[...el('board').querySelectorAll('.tray-open')].find(b=>b.dataset.tray===c.id);
  propose(c,lane.dataset.lane,{source:'drag',trigger});
});
document.addEventListener('dragend',clearDrag);
dragMedia.addEventListener('change',render);
window.addEventListener('storage',e=>{
  if (e.key===waterWeightKey||e.key===null) {
    showWaterWeight=readWaterWeightSetting();
    const setting=el('show-water-weight');
    if (setting) setting.checked=showWaterWeight;
    if (e.key===waterWeightKey) render();
  }
  if (e.key===S.KEY||e.key===null) {warning();render();status('Planner records refreshed from this browser.');}
  else if (W.sourceKey(e.key)) {render();refreshWeightPreview();}
  refreshWeightSources(e.key);
});
function refresh() {
  if (!weekOffset) weekAnchor=M.startOfWeek(now());
  warning();render();
  refreshStageWindow();
  if (change?.expected===store.current().revision) refreshWeightPreview();
  refreshWeightSources();
}
document.addEventListener('visibilitychange',()=>{if (!document.hidden) refresh();});
window.addEventListener('pageshow',refresh);
setInterval(refresh,30000);
refresh();
fetch('data/quick-start-growing-guidance.json').then(r=>{if(!r.ok) throw new Error();return r.json();})
  .then(doc=>{
    if(!Array.isArray(doc.crops)) throw new Error();
    guidance=doc;
    render();
    const c=change?.mode==='tray' && find(change.trayId);
    if (c && M.phase(c)==='germination' && c.cropMethodSnapshot.recipeId==='quick-start' && !c.cropMethodSnapshot.germinationDecision) {
      const active=document.activeElement;
      openTray(c,null,active instanceof HTMLButtonElement?track(active):null);
    }
  })
  .catch(()=>{guidanceError='Crop guidance could not load. Reload Grow Planner to add a tray. Saved trays are still available.';showError(guidanceError);});
})();
