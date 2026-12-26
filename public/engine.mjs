// Synthetic state machines. Neither implementation can read the owner's policy.
export const events={book:'Book the seat',join:'Join waitlist',view:'View schedule',refresh:'Refresh roster',close:'Close class',cancel:'Cancel one booking',reopen:'Reopen class'}
export const builds={stable:'Original',leak:'Vacancy patch',fixed:'Closure fix',mute:'Mute all',late:'Slow queue',double:'Double send',rush:'Early invite'}
export const policies={
 close:'When class closes, never offer the seat to anyone on the waitlist.',
 cancel:'When one booking is cancelled, offer the seat to the next person within 5 minutes.',
 join:'When someone joins a full class waitlist, never offer a seat immediately.'
}
export function preset(trigger='close'){
 return {trigger,deadline:trigger==='cancel'?5:0,a:'stable',b:trigger==='join'?'rush':'leak',steps:trigger==='join'?['view','book','refresh','join']:['view','book','join','refresh',trigger]}
}
export function validate(c){
 if(!c||Object.keys(c).sort().join()!=='a,b,deadline,steps,trigger'||typeof c.trigger!=='string'||!Object.hasOwn(policies,c.trigger)||![c.a,c.b].every(x=>typeof x==='string'&&Object.hasOwn(builds,x))||!Array.isArray(c.steps)||!c.steps.length||c.steps.length>12||!c.steps.every(x=>typeof x==='string'&&Object.hasOwn(events,x))||!Number.isInteger(c.deadline)||(c.trigger==='cancel'?c.deadline<1||c.deadline>60:c.deadline!==0))throw Error('Invalid rehearsal. Choose a starter or open a valid KEEPWORD link.')
 return c
}
export function parse(text){
 const s=text.toLowerCase().replace(/[.,!?]+$/,'').trim().replace(/\s+/g,' ')
 if(/^(when|if) (the )?class (closes|is (closed|cancelled|canceled)),? (never|do not|don't) (notify|text|offer the seat to) (anyone on )?(the )?(waitlist|waitlisted students)$/.test(s))return preset()
 if(s===policies.join.toLowerCase().slice(0,-1))return preset('join')
 const m=s.match(/^(?:when|if) (?:one|a) booking is cancel(?:l)?ed,? (?:offer the seat to|notify) the next person within ([1-9]\d?) minutes?$/)
 if(m&&+m[1]<=60)return {...preset('cancel'),deadline:+m[1]}
 return null
}
export function sentence(c){return policies[c.trigger].replace('5 minutes',c.deadline+' minute'+(c.deadline===1?'':'s'))}
export function simulate(build,steps){
 let open=true,full=false,waiting=false
 return steps.map((event,i)=>{
  const pre={open,full,waiting}
  let valid=true
  switch(event){
   case 'book': if(!open||full)valid=false;else full=true;break
   case 'join': if(!full||waiting||!open)valid=false;else waiting=true;break
   case 'cancel': if(!full||!open)valid=false;else full=false;break
   case 'close': if(!open)valid=false;else {open=false;full=false}break
   case 'reopen': if(open)valid=false;else open=true;break
  }
  // A queued offer does not reserve a seat until accepted.
  const release=event==='close'||event==='cancel'
  let offer=release&&!full&&open
  if(build==='leak')offer=release&&!full
  if(build==='fixed')offer=event==='cancel'&&open&&!full
  if(build==='mute')offer=false
  if(build==='rush'&&event==='join')offer=true
  const inbox=valid&&offer&&waiting?(build==='double'?[1,2]:[build==='late'?10:1]):[]
  if(inbox.length)waiting=false
  return {i,event,pre,valid,open,vacant:Number(!full),waiting,inbox}
 })
}
// The contract grades the selected event against its pre-state. Never infer success from silence.
function grade(c,r){
 if(!r.valid||r.event!==c.trigger)return null
 if(r.event==='close'&&!(r.pre.full&&r.pre.waiting))return null
 if(r.event==='cancel'&&!r.pre.waiting)return null
 const t=r.inbox
 if(c.trigger!=='cancel')return t.length?'Forbidden offer':'Kept'
 return !t.length?'Missed offer':t.length>1?'Duplicate offer':t[0]>c.deadline?'Late offer':'Kept'
}
export function compare(c){
 validate(c)
 const left=simulate(c.a,c.steps),right=simulate(c.b,c.steps)
 const rows=left.map((l,i)=>{
  const r=right[i],a=grade(c,l),b=grade(c,r)
  let status='Outside rule'
  if(!l.valid||!r.valid)status='Invalid step'
  else if(a!==null||b!==null)status=!a||!b?'State mismatch':a==='Kept'?(b==='Kept'?'Pass':'Regression'):(b==='Kept'?'Repaired':'Pre-existing')
  return {l,r,a,b,status}
 })
 const pick=rows.find(x=>['Invalid step','State mismatch'].includes(x.status))||rows.find(x=>x.status==='Regression')||rows.find(x=>x.status==='Pre-existing')||rows.find(x=>x.status==='Repaired')||rows.find(x=>x.status==='Pass')
 return {status:pick?.status||'Not exercised',focus:pick||rows.at(-1),rows}
}
// Exhaust every shorter ordered subsequence. Bound the search to 12 events.
export function shortest(c){
 const {status,focus}=compare(c)
 if(!['Regression','Pre-existing','Repaired'].includes(status))return null
 const signature=x=>JSON.stringify([x.status,x.focus.a,x.focus.b,x.focus.l.pre,x.focus.r.pre,x.focus.l.inbox,x.focus.r.inbox])
 const target=signature({status,focus})
 for(let n=1;n<c.steps.length;n++){
  for(let mask=1;mask<2**c.steps.length;mask++){
   const steps=c.steps.filter((_,i)=>mask&(1<<i))
   if(steps.length===n&&signature(compare({...c,steps}))===target)return steps
  }
 }
 return c.steps.slice()
}
export function suite(c){
 const one=t=>compare({...preset(t),a:c.a,b:c.b,...(t==='cancel'&&c.deadline?{deadline:c.deadline}:{})})
 return {selected:compare(c),close:one('close'),cancel:one('cancel'),join:one('join')}
}
export function link(c){return '#v1='+encodeURIComponent(JSON.stringify(validate(c)))}
export function decode(s){
 if(s.length>1500||!s.startsWith('#v1='))throw Error('Unsupported link')
 return validate(JSON.parse(decodeURIComponent(s.slice(4))))
}

// Each row describes a separate completed drill with the documented prerequisites.
export function evaluateLog(text,deadline=5){
 validate({...preset('cancel'),deadline})
 const lines=text.trim().split(/\r?\n/)
 if(!text.trim()||lines.length>60||text.length>4096)throw Error('Enter 1–60 rows, up to 4096 characters.')
 const rows=lines.map((line,i)=>{
  const [trigger,...columns]=line.trim().split(/\s+/)
  const error=()=>{throw Error('Row '+(i+1)+': use close, cancel or join, then two results. Use - for none, ? for unknown, or whole minutes (0–1440) separated by commas.')}
  if(!Object.hasOwn(policies,trigger)||columns.length!==2)error()
  const verdicts=columns.map(cell=>{
   if(cell==='?')return 'Unknown'
   const times=cell==='-'?[]:cell.split(',')
   if(times.some(x=>! /^(0|[1-9]\d{0,3})$/.test(x)||Number(x)>1440))error()
   return grade({trigger,deadline},{valid:true,event:trigger,pre:{full:true,waiting:trigger!=='join'},inbox:times.map(Number)})
  })
  const [a,b]=verdicts
  const status=verdicts.includes('Unknown')?'Unresolved':a==='Kept'?(b==='Kept'?'Pass':'Regression'):(b==='Kept'?'Repaired':'Pre-existing')
  return {trigger,columns,a,b,status}
 })
 return {source:'Manual observations, not independently verified',deadline,rows,missing:Object.keys(policies).filter(t=>!rows.some(x=>x.trigger===t))}
}
