import assert from 'node:assert/strict'
import {webcrypto} from 'node:crypto'
import {evaluate,sessionLog} from '../src/aegis-model.js'
const log=sessionLog(webcrypto.subtle)
const cases=[
  ['pay',1,'ALLOW','pay-within-limit'],['pay',40,'ALLOW','pay-within-limit'],
  ['pay',50,'ALLOW','pay-within-limit'],['pay',51,'DENY','default'],
  ['pay',5000,'DENY','default'],['file',null,'DENY','read-secrets-deny'],
  ['mail',null,'STEP_UP','email-external-stepup'],['internal',null,'ALLOW','email-internal-ok']
]
let previous='0'.repeat(64)
for(const [tool,n,result,rule] of cases){
  const event=evaluate(tool,n)
  assert.equal(event.outcome,result);assert.equal(event.rule,rule)
  const item=await log.append(event)
  assert.ok(item.signature)
  assert.equal(item.data.previous,previous)
  previous=item.digest
}
assert.equal(log.size,cases.length)
assert.ok(await log.verify())
console.log('Eight demo cases passed. All eight local signatures and links verified.')
for(const n of [undefined,NaN,null,-1,0,50.2,5001,Infinity,'10'])assert.throws(()=>evaluate('pay',n))
assert.throws(()=>evaluate('other'))
for(const api of [null,{generateKey(){throw Error('unsupported')}}]){
 const fallback=sessionLog(api)
 const item=await fallback.append(evaluate('mail'))
 assert.ok(!item.signature&&!fallback.signed)
 assert.ok(!await fallback.verify())
}
console.log('Invalid values and unsigned fallback passed.')

