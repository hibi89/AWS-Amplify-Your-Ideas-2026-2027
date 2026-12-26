import {evaluateLog,preset,compare,builds,policies,events,sentence,suite,shortest,parse,link,decode,validate} from './engine.mjs'
const $=id=>document.getElementById(id)
let c,results,timer,toast,position
const ok=s=>s==='Kept'||s==='Pass'||s==='Repaired'
function say(text){clearTimeout(toast);$('toast').textContent=text;toast=setTimeout(()=>$('toast').textContent='',4200)}
function load(){
 $('box').close()
 try{c=location.hash?decode(location.hash):preset()}
 catch{c=preset();history.replaceState(null,'',link(c));say('Invalid test link. Showing the starter instead.')}
 render()
}
function set(next){
 c=validate(next);history.replaceState(null,'',link(c));render()
}
const explanation={close:'The entire class closed.',cancel:'The class is still running.',join:'Sam is waiting for a seat.'}
const names={close:'Class closes',cancel:'One booking cancelled',join:'Waitlist entry'}
function draw(index){
 position=index
 const row=results.selected.rows[index],{l,r,status}=row
 $('tag').textContent=l.open?'OPEN':'CLOSED'
 document.querySelector('.art').dataset.occupied=String(!l.vacant)
 $('tag').classList.toggle('open',l.open)
 $('seat').textContent='0'+l.vacant
 $('label').textContent=l.vacant?'vacant seat':'vacant seats'
 $('hint').textContent=!l.valid||!r.valid?'Step unavailable here.':explanation[l.event]|| (l.waiting?'Sam is on the waitlist.':'No one is waiting.')
 $('action').textContent=String(index+1).padStart(2,'0')+' / '+events[l.event]
 $('status').textContent=status==='Outside rule'?'Step '+(index+1):status
 $('status').className='chip '+(ok(status)||status==='Outside rule'?'':'bad')
 $('inboxes').innerHTML=[l,r].map((x,i)=>{
  const g=i?row.b:row.a,wrong=g&&g!=='Kept',sent=x.inbox.length
  const symbol=sent?'<path d="M3 5h18v14H3zM3 6l9 7 9-7"/>':'<path d="M3 12l3-8h12l3 8v7H3zM3 12h5l1 3h6l1-3h5"/>'
  const title=!x.valid?'Action unavailable':sent?'“Sam, a spot is yours!”':'No offer sent'
  return '<article class="'+(wrong?'wrong':'')+'"><div class="version"><span>'+(i?'B':'A')+'</span>'+builds[i?c.b:c.a]+'</div><div class="result"><span aria-hidden="true" class="bubble">'+'<svg viewBox="0 0 24 24">'+symbol+'</svg>'+'</span><div><b>'+title+'</b><p>'+(g||'Not scored')+' · '+(sent?sent+' offer'+(sent===1?'':'s')+' at +'+x.inbox.join(', +')+' min':'0 offers this step')+'</p></div></div></article>'
 }).join('')
 Array.from($('tape').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
 $('detail').classList.toggle('warn',status==='Regression'||status==='Pre-existing')
 $('detail').textContent=({
  Regression:({close:'The class is closed. Version B mistook an empty seat for permission to invite Sam.',cancel:'The class is open. Version B broke the timing or delivery rule. '+row.b+'.',join:'Sam joined the waitlist. Version B offered a seat that is still booked.'})[c.trigger],
  'Pre-existing':'Both versions violate this rule. Check the original before blaming the patch.',
  'Invalid step':'This sequence cannot run. Edit the steps before drawing a conclusion.',
  'State mismatch':'The versions reached different waitlist states. Inspect earlier steps.',
  Pass:'Both versions kept this promise. Check the other scenarios below.',
  Repaired:'A failed and B kept this promise. Check the other scenarios below.'
 })[status]||'No matching check at this step. The inbox shows only offers caused by this action.'
}
function stop(){clearInterval(timer);timer=null;$('replay').textContent='↻  Replay'}
function render(){
 stop();results=suite(c)
 $('twin').textContent=c.trigger==='cancel'?'Try class closure ⇄':'Try one cancellation ⇄'
 const split={close:['One seat.','Two stories.'],cancel:['Will Sam','get the seat?'],join:['A queue','is not an offer.']}[c.trigger]
 $('headline').innerHTML=split[0]+' <em>'+split[1]+'</em>';$('quote').textContent=sentence(c)
 $('tape').replaceChildren(...c.steps.map((e,i)=>{
  const b=document.createElement('button');b.innerHTML='<span class="stamp">'+String(i+1).padStart(2,'0')+'</span>'+events[e];b.onclick=()=>{stop();draw(i)};return b
 }))
 $('mini').textContent=['Regression','Pre-existing','Repaired'].includes(results.selected.status)?'Find shortest replay →':'Edit steps →'
 $('fix').textContent=c.b==='fixed'?'Restore faulty build ↺':'Test the fix →'
 $('checks').innerHTML=Object.keys(policies).map(t=>{
  const x=results[t]
  return '<button data-case="'+t+'"><b>'+names[t]+' ↗</b><span>A · '+x.focus.a+'</span><span>B · '+x.focus.b+'</span><span class="chip '+(ok(x.status)?'':'bad')+'">'+x.status+'</span></button>'
 }).join('')
 const kept=Object.keys(policies).filter(t=>results[t].focus.b==='Kept').length
 $('summary').textContent=builds[c.b]+' keeps '+kept+' of 3 starter promises. '+(kept===3?'All three pass.':'A fix must preserve legitimate offers too.')+' Selected tape: '+results.selected.status+'.'
 const muted=c.b==='mute'
 $('lesson').textContent=muted?'Sam lost a real seat.':'What if we just turn off every alert?'
 $('consequence').textContent=muted?'The class is open. The seat is free. Sam never gets the invitation. Check the class status before sending.':'Try the shortcut. Watch the closure and cancellation checks together.'
 $('silence').textContent=muted?'Restore valid offers →':'Try “Mute all” →'
 draw(results.selected.focus.l.i)
}
$('checks').onclick=e=>{
 const t=e.target.closest('button')?.dataset.case
 if(t){set({...preset(t),a:c.a,b:c.b,deadline:t==='cancel'?(c.deadline||5):0});window.scrollTo(0,0)}
}
$('fix').onclick=()=>{set({...c,b:c.b==='fixed'?preset(c.trigger).b:'fixed'});say($('summary').textContent)}
$('replay').onclick=()=>{
 if(timer){stop();return}
 draw(0);$('replay').textContent='Ⅱ  Pause'
 if(c.steps.length===1){stop();return}
 timer=setInterval(()=>{draw(position+1);if(position===c.steps.length-1)stop()},850)
}
function modal(title,markup){
 stop();$('dt').textContent=title;$('content').innerHTML=markup
 if(!$('box').open)$('box').showModal()
}
$('dismiss').onclick=()=>$('box').close()
$('guide').onclick=()=>modal('How it works','<p>You run a ceramics studio. Sam wants the next seat. Should a cancelled class trigger the same message as a cancelled booking?</p><ol><li>Inspect A and B. A vacancy check alone misses an unwanted invitation.</li><li>Find the shortest replay. Keep the failure and discard irrelevant steps.</li><li>Test the fix. Open the cancellation check to verify that Sam still gets a real offer.</li></ol><p>These are built-in simulations of a one-seat class and one waiting student. Minutes represent scheduled delivery offsets per event. No live integration or messages. An offer clears the queue without booking a seat.</p><p>Share a link to repeat the test, or export the evidence. Only the structured scenario travels in the URL.</p>')
$('mini').onclick=()=>{
 const steps=shortest(c);if(!steps)return edit()
 modal('Shortest replay','<p>'+c.steps.length+' → '+steps.length+' steps · '+results.selected.status+'</p><ol>'+steps.map(x=>'<li>'+events[x]+'</li>').join('')+'</ol><p>Every shorter subsequence was checked. This preserves both inboxes and the state before the failing action.</p><button id="use" class="primary">Use these steps →</button>')
 $('use').onclick=()=>{set({...c,steps});$('box').close()}
}
const options=(obj,selected)=>Object.entries(obj).map(([k,v])=>'<option value="'+k+'" '+(k===selected?'selected':'')+'>'+v+'</option>').join('')
function edit(){
 let steps=c.steps.slice(),draft
 modal('Rehearsal editor','<label>Starter promise<select id="start">'+options(names,c.trigger)+'</select></label><label>Owner’s wording<textarea id="words" rows="3" maxlength="250"></textarea></label><small>Use a starter sentence. For cancellations, adjust the deadline from 1 to 60 minutes. Unsupported wording needs clarification.</small><div id="draft" role="status"></div><div class="row"><label>A · Baseline<select id="a">'+options(builds,c.a)+'</select></label><label>B · Candidate<select id="b">'+options(builds,c.b)+'</select></label></div><label>Replay order · up to 12 actions</label><p id="order"></p><div class="row"><select aria-label="Action" id="add">'+options(events,'view')+'</select><button id="append">Add</button><button id="undo">Undo</button><button id="clear">Clear</button></div><button class="primary" id="approve">Confirm promise & run →</button>')
 function update(){
  draft=parse($('words').value.trim())
  $('draft').textContent=draft?'Sam · '+names[draft.trigger]+' · '+(draft.deadline?'Exactly one offer within '+draft.deadline+' min. No duplicates.':'Zero offers from this event.'):'Which event and outcome? Choose a starter to clarify. No test will run.'
  $('order').textContent=steps.map(x=>events[x]).join(' → ')||'Add an action to begin.'
  $('approve').disabled=!draft||!steps.length;$('append').disabled=steps.length>=12
 }
 $('words').value=sentence(c);$('words').oninput=update
 $('start').onchange=()=>{const d=preset($('start').value);steps=d.steps;$('words').value=sentence(d);$('b').value=d.b;update()}
 $('undo').onclick=()=>{steps.pop();update()};$('clear').onclick=()=>{steps=[];update()}
 $('append').onclick=()=>{if(steps.length<12)steps.push($('add').value);update()}
 $('approve').onclick=()=>{set({...draft,steps,a:$('a').value,b:$('b').value});$('box').close();window.scrollTo(0,0)}
 update()
}
$('change').onclick=()=>{edit();$('start').focus()};$('edit').onclick=edit
$('reset').onclick=()=>{set(preset());window.scrollTo(0,0)}
$('share').onclick=async()=>{
 const url=location.href.split('#')[0]+link(c)
 try{await navigator.clipboard.writeText(url);say('Replay link copied · use on the same host')}
 catch{modal('Copy this replay','<input aria-label="Replay link" readonly id="url">');$('url').value=url;$('url').select()}
}
$('export').onclick=()=>{
 const a=document.createElement('a');a.download='keepword-'+c.trigger+'.json'
 a.href=URL.createObjectURL(new Blob([JSON.stringify({format:'keepword/1',synthetic:true,policy:sentence(c),input:c,replay:link(c),shortest:shortest(c),results},null,2)],{type:'application/json'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
window.onhashchange=load;load()

$('twin').onclick=()=>{
 const t=c.trigger==='cancel'?'close':'cancel'
 const steps=preset(t).steps
 set({...preset(t),steps,a:c.a,b:c.b});say('Starter drill · '+names[t])
}
$('own').onclick=()=>{
 modal('Check your own results',`<p>Run the same drill on two builds of your booking app. Use a test inbox. Paste only delivery times, never customer details.</p>
 <details><summary>Drill setup and format</summary><p>Start each row with one occupied seat. For <b>close</b> and <b>cancel</b>, add a waiting student first. Close the class or cancel only the booking. For <b>join</b>, have the student join the full class.</p><p>Record offers to that student caused by this action. Use whole minutes from the event, commas for multiple offers, – (type a hyphen) for confirmed silence, or ? if the log is incomplete.</p></details>
 <label>Event &nbsp; · &nbsp; A (before) &nbsp; · &nbsp; B (after)<textarea rows="4" maxlength="4096" id="data" spellcheck="false" placeholder="close - 1&#10;cancel 1 1&#10;join - -"></textarea></label>
 <label>Cancellation deadline in minutes<input id="minutes" type="number" min="1" max="60" value="${c.deadline||5}"></label>
 <small id="source">Local only · Excluded from share links</small>
 <div class="row"><button id="example">Use sample</button><button class="primary" id="grade">Compare observations</button></div><div id="verdict" role="status"></div><button id="report" hidden>Save report ↓</button>`)
 let report,sample=false
 function clear(){
  sample=$('data').value==='close - 1\ncancel 1 1\njoin - -';report=null;$('verdict').replaceChildren();$('report').hidden=true;$('source').textContent=sample?'Sample data · No external log connected':'Local only · Excluded from share links'
 }
 $('data').oninput=clear;$('minutes').oninput=clear
 $('example').onclick=()=>{clear();$('data').value='close - 1\ncancel 1 1\njoin - -';sample=true;$('source').textContent='Sample data · No external log connected'}
 $('grade').onclick=()=>{
  try{
   report=evaluateLog($('data').value,Number($('minutes').value))
   if(sample)report.source='Synthetic example'
   $('verdict').innerHTML=report.rows.map(x=>'<p><b>'+names[x.trigger]+' · '+x.status+'</b><br>A: '+x.a+' → B: '+x.b+'</p>').join('')+(report.missing.length?'<p>Missing drills: '+report.missing.join(', ')+'</p>':'')
   $('report').hidden=false
  }catch(e){$('verdict').textContent=e.message;$('report').hidden=true}
 }
 $('report').onclick=()=>{
  if(!report)return
  const a=document.createElement('a');a.download='keepword-observations.json'
  a.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
}

$('silence').onclick=()=>{
 const muted=c.b==='mute'
 set({...preset('cancel'),a:'stable',b:muted?'fixed':'mute'})
 say(muted?'Real invitations restored · 3/3':'Mute all · Closure passes, cancellation fails')
 document.querySelector('.stage').scrollIntoView({block:'start'})
}
