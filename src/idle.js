// Run heavy one-off drawing between frames, so it never blocks a scroll.
export const idle=window.requestIdleCallback?.bind(window) ||
  (run=>setTimeout(()=>run({timeRemaining:()=>8}),16))

// 3D scenes take a while to build. Wait for the first pause in scrolling.
export function atPause(run){
  let timer
  const wait=()=>{
    clearTimeout(timer)
    timer=setTimeout(()=>{removeEventListener('scroll',wait);run()},180)
  }
  addEventListener('scroll',wait,{passive:true})
  wait()
}
