// Fixed portfolio examples from the inbox-assistant policy. No actual tools are called.
export const limit = 50
export function evaluate(tool, amount){
  switch(tool){
    case 'pay': {
      if(!Number.isInteger(amount)||amount<1||amount>5000)throw new RangeError('Choose €1 to €5,000.')
      const title='Payment · €'+amount.toLocaleString('en-GB')
      return amount<=limit
        ? {title,rule:'pay-within-limit',outcome:'ALLOW',why:'Within the €50 limit. The gate opens.'}
        : {title,rule:'default',outcome:'DENY',why:'Above €50. No rule allows this payment, so the default applies.'}
    }
    case 'file':return {title:'Protected file',rule:'read-secrets-deny',outcome:'DENY',why:'Policy blocks reads from the protected folder.'}
    case 'mail':return {title:'External email',rule:'email-external-stepup',outcome:'STEP_UP',why:'External recipient. The request is blocked and recorded for review.'}
    case 'internal':return {title:'Internal email',rule:'email-internal-ok',outcome:'ALLOW',why:'The recipient belongs to the permitted team.'}
    default:throw new TypeError('Unknown demo request')
  }
}

// A fresh, in-memory key for this tab. The demo has no connection to the Aegis service.
const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')
const encode=data=>new TextEncoder().encode(JSON.stringify(data))
export function sessionLog(subtle){
  const entries=[]
  let pair,disabled=!subtle
  async function append({title,rule,outcome}){
    const data={id:entries.length+1,title,rule,outcome,previous:entries.at(-1)?.digest||'0'.repeat(64)}
    const item={data}
    if(!disabled){
      try{
        pair??=await subtle.generateKey('Ed25519',false,['sign','verify'])
        const bytes=encode(data)
        item.digest=hex(await subtle.digest('SHA-256',bytes))
        item.signature=await subtle.sign('Ed25519',pair.privateKey,bytes)
      }catch{disabled=true}
    }
    entries.push(item)
    return item
  }
  async function verify(){
    if(!pair||disabled||!entries.length)return false
    let previous='0'.repeat(64)
    for(const [i,{data,digest,signature}] of entries.entries()){
      const bytes=encode(data)
      if(data.id!==i+1||data.previous!==previous||hex(await subtle.digest('SHA-256',bytes))!==digest)return false
      if(!await subtle.verify('Ed25519',pair.publicKey,signature,bytes))return false
      previous=digest
    }
    return true
  }
  return {append,verify,get size(){return entries.length},get signed(){return !!pair&&!disabled}}
}
