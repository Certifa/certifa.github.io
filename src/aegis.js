import {evaluate, limit, sessionLog} from './aegis-model.js'
import {shield} from './aegis-scene.js'

function layers(root){
  const tabs=[...root.querySelectorAll('[role=tab]')]
  function select(index){
    tabs.forEach((tab,i)=>{
      const active=i===index
      tab.setAttribute('aria-selected',String(active))
      tab.tabIndex=active?0:-1
      root.querySelector('#'+tab.getAttribute('aria-controls')).hidden=!active
    })
  }
  tabs.forEach((tab,index)=>{
    tab.addEventListener('click',()=>select(index))
    tab.addEventListener('keydown',e=>{
      const to={ArrowDown:(index+1)%tabs.length,ArrowUp:(index+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1}[e.key]
      if(to===undefined)return
      e.preventDefault()
      select(to)
      tabs[to].focus()
    })
  })
}

// Store only completed slider changes. Queue them so quick releases stay in order.
function audit(root){
  const log=sessionLog(globalThis.crypto?.subtle)
  const list=root.querySelector('.records')
  const verify=root.querySelector('.verify')
  const proof=root.querySelector('.proof')
  let queue=Promise.resolve(),revision=0,lastAmount
  function append(amount){
    if(amount===lastAmount)return
    lastAmount=amount
    const id=++revision
    verify.disabled=true
    proof.textContent='Recording decision…'
    queue=queue.then(async()=>{
      const entry=await log.append(evaluate('pay',amount))
      const {id:number,previous,outcome}=entry.data
      const row=document.createElement('li')
      row.dataset.outcome=outcome
      const link=entry.signature?previous.slice(0,6)+' → '+entry.digest.slice(0,6):'Unsigned'
      for(const field of ['#'+number,'€'+amount,outcome,link]){
        const el=document.createElement('span')
        el.textContent=field
        row.append(el)
      }
      list.prepend(row)
      while(list.childElementCount>3)list.lastElementChild.remove()
      if(id===revision){
        verify.disabled=!log.signed
        proof.textContent=log.signed?'Signed in this tab · Ed25519':'Signing unavailable in this browser.'
      }
    })
  }
  verify.addEventListener('click',async()=>{
    const current=revision
    verify.disabled=true
    proof.textContent='Checking signatures…'
    try{
      const valid=await log.verify()
      if(current===revision)proof.textContent=valid?'Verified '+log.size+' of '+log.size+' records · Ed25519':'Verification failed.'
    }catch{
      if(current===revision)proof.textContent='Verification unavailable.'
    }finally{
      if(current===revision)verify.disabled=!log.signed
    }
  })
  return append
}

export function mount(root){
  layers(root)
  const append=audit(root)
  const slider=root.querySelector('#aegis-amount')
  const value=root.querySelector('label b')
  const verdict=root.querySelector('.decision')
  const amounts=root.querySelectorAll('[data-eur]')
  const checks=root.querySelectorAll('[data-check]')
  const result=root.querySelector('[data-result]')
  const render=shield(root.querySelector('canvas'))
  let blocked
  function display(){
    const n=slider.valueAsNumber
    const denied=evaluate('pay',n).outcome==='DENY'
    for(const field of amounts)field.textContent=String(n)
    for(const field of checks)field.textContent=n+(denied?' > ':' <= ')+limit
    value.textContent='€'+n
    slider.setAttribute('aria-valuetext',n+' euros')
    slider.style.setProperty('--fill',100*(n-1)/(Number(slider.max)-1)+'%')
    if(denied===blocked)return
    blocked=denied
    verdict.textContent=denied?'Blocked':'Allowed'
    result.textContent=denied?'Blocked':'Permitted'
    root.toggleAttribute('data-blocked',denied)
    render(denied)
  }
  slider.addEventListener('input',display)
  slider.addEventListener('change',()=>append(slider.valueAsNumber))
  display()
  append(slider.valueAsNumber)
  root.querySelector('.payment-example').hidden=false
}
