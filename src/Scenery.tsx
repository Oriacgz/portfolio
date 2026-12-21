import { useEffect, useRef, useState } from 'react'

export function useScenery(active:boolean) {
  const [hidden,hide]=useState(false)
  const toggle=useRef<HTMLButtonElement>(null)


  useEffect(()=>{
    if(!active) {
      hide(false)
      return
    }
    const previous=document.activeElement
    toggle.current?.focus({preventScroll:true})
    let timer:number
    function wake() {
      hide(false)
      clearTimeout(timer)
      timer=window.setTimeout(()=>{
        hide(true)
      },4200)
    }
    const events=['pointermove','pointerdown','keydown','focusin']
    events.forEach(event=>window.addEventListener(event,wake))
    wake()
    return ()=>{
      clearTimeout(timer)
      events.forEach(event=>window.removeEventListener(event,wake))
      if(previous instanceof HTMLElement) previous.focus({preventScroll:true})
    }
  },[active])

  return {toggle,hidden}
}
