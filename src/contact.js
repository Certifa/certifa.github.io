// The existing relay only accepts the public site. Local previews compose
// a mail draft instead and leave all three fields available for editing.
export function contact(){
  const $=selector=>document.querySelector('.contact-page '+selector)
  const form=$('#form')
  const jump=$('.jump')
  const email=$('#reply'),message=$('#message'),sender=$('#sender')
  const button=$('.send'),status=$('#status'),fallback=$('.fallback')
  const address=$('#inbox').textContent.trim()
  const endpoint='https://forms.certifa.net/submit'
  const live=location.origin==='https://certifa.net'
  const label=live?'Send message':'Open email draft ↗'
  const hint=live?'I usually reply within a couple of days.':'Local preview. Send from your mail app.'
  let timer=0,busy=false
  const pulse=()=>$('#hubStage').dispatchEvent(new Event('signal'))
  const tell=text=>{
    clearTimeout(timer)
    $('#notice').textContent=text
    timer=setTimeout(()=>{$('#notice').textContent=''},2600)
  }

  for(const action of document.querySelectorAll('.contact-page [data-clip]')){
    action.hidden=false
    action.disabled=false
    const id=action.dataset.clip
    const target=$('#'+id)
    const name={inbox:'Email address',handle:'Discord handle',message:'Message',fingerprint:'Fingerprint'}[id]
    if(id==='handle')action.setAttribute('aria-label','Copy Discord handle '+target.textContent)
    action.addEventListener('click',async()=>{
      const text=target===message?message.value:target.textContent
      try{
        await navigator.clipboard.writeText(text)
        tell(name+' copied')
        pulse()
      }catch{
        if(target===message){message.focus();message.select()}
        else{
          const selection=window.getSelection()
          const range=document.createRange()
          range.selectNodeContents(target)
          selection.removeAllRanges()
          selection.addRange(range)
        }
        tell(name+' selected. Copy it manually.')
      }
    })
  }
  function draft(){
    const name=sender.value.trim()
    const subject=name?'Message from '+name:'Message via certifa.net'
    const body=[message.value.trim(),'',name,email.value.trim()].join('\n')
    return 'mailto:'+address+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)
  }
  function setStatus(text,error=false){
    status.textContent=text
    status.classList.toggle('error',error)
  }
  function invalid(field,text){
    field.setAttribute('aria-invalid',String(!!text))
    $('#'+field.getAttribute('aria-describedby')).textContent=text
  }
  function reset(){
    button.textContent=label
    fallback.hidden=true
    setStatus(hint)
  }
  form.addEventListener('input',e=>{
    if(e.target===message||e.target===email)invalid(e.target,'')
    if(!busy)reset()
  })
  form.addEventListener('submit',async e=>{
    e.preventDefault()
    if(busy||form.elements.botcheck.value)return
    const from=email.value.trim()
    const note=message.value.trim()
    const name=sender.value.trim()
    invalid(email,email.validity.valid&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(from)?'':'Enter a valid email address.')
    invalid(message,note?'':'Write a message first.')
    const first=form.querySelector('[aria-invalid=true]')
    if(first){first.focus();return}
    const url=draft()
    $('#draft').href=url
    if(!live){
      fallback.hidden=false
      $('#draft').hidden=true
      setStatus('Finish sending in your mail app. Your text stays here.')
      location.href=url
      return
    }
    busy=true
    for(const field of [sender,email,message])field.readOnly=true
    button.disabled=true
    button.textContent='Sending…'
    setStatus('Sending your message…')
    fallback.hidden=true
    const controller=new AbortController()
    const stop=setTimeout(()=>controller.abort(),15000)
    try{
      const response=await fetch(endpoint,{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({email:from,message:name?'From: '+name+'\n\n'+note:note,botcheck:''}),
        signal:controller.signal
      })
      const result=await response.json().catch(()=>({}))
      if(!response.ok||result.ok!==true){
        if(result.error==='invalid_email'){invalid(email,'Check your email address.');email.focus()}
        else if(result.error==='invalid_message'){invalid(message,'Add a little more detail.');message.focus()}
        else if(result.error==='payload_too_large'){invalid(message,'Please shorten your message.');message.focus()}
        else throw new Error('Unconfirmed')
        setStatus('Please check the highlighted field.',true)
        return
      }
      form.reset()
      pulse()
      setStatus('Message sent. Thanks for getting in touch!')
    }catch{
      setStatus('Couldn’t confirm delivery. Your message is still here.',true)
      fallback.hidden=false
    }finally{
      clearTimeout(stop)
      busy=false
      for(const field of [sender,email,message])field.readOnly=false
      button.disabled=false
      button.textContent=label
    }
  })
  reset()
  form.hidden=false
  jump.hidden=false
  jump.addEventListener('click',()=>{requestAnimationFrame(()=>sender.focus({preventScroll:true}))})
  if(location.hash==='#form')form.scrollIntoView()
}

