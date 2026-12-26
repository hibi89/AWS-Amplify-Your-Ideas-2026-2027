import assert from 'node:assert/strict'
import {preset,compare,builds,policies,sentence,parse,shortest,link,decode,evaluateLog} from './public/engine.mjs'
import {performance} from 'node:perf_hooks'
// Expected behavior fixed explicitly, not derived from the production scorer.
const oracle={
 stable:['Kept','Kept','Kept'],fixed:['Kept','Kept','Kept'],
 leak:['Forbidden offer','Kept','Kept'],mute:['Kept','Missed offer','Kept'],
 late:['Kept','Late offer','Kept'],double:['Kept','Duplicate offer','Kept'],
 rush:[null,null,'Forbidden offer']
}
let pairs=0
for(const a of Object.keys(builds))for(const b of Object.keys(builds))for(const [i,t] of ['close','cancel','join'].entries()){
 const c={...preset(t),a,b},r=compare(c)
 const x=oracle[a][i],y=oracle[b][i]
 const expected=!x&&!y?'Not exercised':!x||!y?'State mismatch':x==='Kept'?(y==='Kept'?'Pass':'Regression'):y==='Kept'?'Repaired':'Pre-existing'
 assert.equal(r.status,expected,JSON.stringify(c))
 assert.deepEqual(decode(link(c)),c)
 assert.deepEqual(parse(sentence(c)),preset(t))
 pairs++
}
for(const [deadline,want] of [[9,'Regression'],[10,'Pass'],[11,'Pass']]){
 const c={...preset('cancel'),deadline,b:'late'}
 assert.equal(compare(c).status,want)
 assert.equal(parse(sentence(c)).deadline,deadline)
}
assert.equal(compare({...preset(),steps:['close']}).status,'Not exercised')
assert.equal(compare({...preset(),steps:['cancel']}).status,'Invalid step')
assert.equal(parse('Maybe tell someone if class changes'),null)
for(const value of ['#v1=%',link(preset())+'a','#v1=null','#v1='+encodeURIComponent(JSON.stringify({...preset(),b:'__proto__'})),'#v1='+encodeURIComponent(JSON.stringify({...preset(),steps:Array(13).fill('join')}))])assert.throws(()=>decode(value))
for(const value of ['','cancel 1 nope','join 1 2 -','close 0 -1','join 1441 -','<img> 1 1','close 01 -'])assert.throws(()=>evaluateLog(value))
assert.deepEqual(evaluateLog('close - 2\ncancel 1 -\njoin ? -\nclose 1 -\ncancel 6 8\ncancel 5 5').rows.map(x=>x.status),['Regression','Regression','Unresolved','Repaired','Pre-existing','Pass'])
// Separate holdout: vary harmless UI activity at four points and reverse initial selection order.
const counts={cases:0,violations:0,screenMissed:0,contractMissed:0,blockedValid:0,falseAlarms:0,reproduced:0}
const start=performance.now()
let first
for(let n=0;n<16;n++)for(const [i,t] of ['join','cancel','close'].entries())for(const b of ['late','fixed','leak','mute','double','stable']){
 const steps=['book','join',...(t==='join'?[]:[t])]
 for(let j=3;j>=0;j--)if(n&(1<<j))steps.splice(j,0,j%2?'refresh':'view')
 const c={...preset(t),b,steps}
 const r=compare(c)
 const violates=oracle[b][2-i]!=='Kept'
 const screen=r.rows.some(x=>x.l.vacant!==x.r.vacant||x.l.open!==x.r.open)
 const detected=r.status==='Regression'
 counts.cases++
 if(violates){
  counts.violations++
  if(!screen)counts.screenMissed++
  if(!detected)counts.contractMissed++
  if(detected&&first===undefined)first=performance.now()-start
  const reduced=shortest(c)
  assert.deepEqual(reduced,['book','join',t])
  assert.equal(compare(decode(link({...c,steps:reduced}))).status,'Regression')
  counts.reproduced++
 }else{
  if(detected)counts.falseAlarms++
  if(t==='cancel'&&detected)counts.blockedValid++
 }
}
assert.equal(counts.contractMissed+counts.falseAlarms,0)
console.log(JSON.stringify({pairs,counts,msToFirstRegressionInLoop:first,node:process.version},null,2))
