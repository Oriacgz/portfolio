import { useEffect, useRef, useState } from 'react'

type Settings = {
  position: number
  month: number
  sunset?: boolean
}

export function useScenery(active:boolean, progress:number) {
  const [settings,set]=useState<Settings>({position:-1,month:-1})
  const [hidden,hide]=useState(false)
  const toggle=useRef<HTMLButtonElement>(null)
  const anchor=settings.position<0 ? progress : settings.position

  useEffect(()=>{
    if(!active) {
      set({position:-1,month:-1})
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

  return {toggle,preview:set,hidden,settings,view:active ? anchor : progress}
}
