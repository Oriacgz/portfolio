import type { Season } from './seasons'
import { useEffect, useRef } from 'react'
import { createLandscape } from './landscape'

type Props={paused:boolean,progress:number,season:Season,hour:number,tint:number,openAbout:()=>void}

export default function Winter(props:Props){
  const {paused,progress}=props
  const actions=useRef(props)
  actions.current=props
  const canvas=useRef<HTMLCanvasElement>(null)
  const pet=useRef<HTMLDivElement>(null)
  const cat=useRef({awake:0,purr:0,meal:0})
  const taps=useRef({last:0,count:0})
  const drag=useRef({x:0,y:0,moved:false})
  const timers=useRef<number[]>([])
  const time=useRef(0),cameraPosition=useRef(0)
  const redraw=useRef(()=>{})
  useEffect(()=>()=>{
    timers.current.forEach(clearTimeout)
  },[])
  function respond(action:'pet'|'tap'|'feed'){
    const now=performance.now(),state=cat.current
    if(action==='pet') state.purr=now+1300
    if(action==='tap'){
      const seq=taps.current
      seq.count=now-seq.last<650?seq.count+1:1
      seq.last=now
      if(seq.count>=3){state.awake=now+3600;state.purr=0;seq.count=0}
      else state.purr=now+550
    }
    if(action==='feed'){state.meal=now+2200;state.awake=now+3600}
    timers.current.forEach(clearTimeout)
    timers.current=[]
    if(paused){
      redraw.current()
      for(const until of Object.values(state)) if(until>now)
        timers.current.push(window.setTimeout(()=>redraw.current(),until-now+20))
    }
  }
  useEffect(()=>{
    const element=canvas.current!
    const init=()=>createLandscape(element,()=>actions.current,cat.current,pet.current!)
    let draw=init()
    let last=performance.now(),frame=0,next=last
    const interval=1000/60
    function render(now:number){
      if(!paused) frame=requestAnimationFrame(render)
      if(!paused&&now<next-1) return
      next=Math.max(next+interval,now-interval*.4)
      const elapsed=paused?0:Math.max(0,Math.min(.12,(now-last)/1000))
      time.current+=elapsed
      last=now
      const target=actions.current.progress
      const delta=target-cameraPosition.current
      cameraPosition.current=paused||Math.abs(delta)<.0001?target:cameraPosition.current+delta*(1-Math.exp(-9.56*elapsed))
      draw(time.current,cameraPosition.current)
    }
    function resize(){
      draw=init()
      draw(time.current,cameraPosition.current)
    }
    redraw.current=()=>{if(paused)render(performance.now())}
    render(last)
    window.addEventListener('resize',resize)
    return ()=>{
      cancelAnimationFrame(frame)
      window.removeEventListener('resize',resize)
    }
  },[paused])
  useEffect(()=>{
    if(!paused) return
    redraw.current()
    const timer=window.setInterval(()=>redraw.current(),60000)
    return ()=>window.clearInterval(timer)
  },[paused,progress,props.season,props.hour,props.tint])
  return <>
    <canvas ref={canvas} tabIndex={0} role="img" aria-keyshortcuts="Enter R S"
      aria-label="Mountain lake. Enter opens About, R ripples the lake, S shakes pines."/>
    <div className="cat-zone" ref={pet} hidden>
      <button className="tabby" aria-label="Sleeping cat. Stroke to pet or tap three times to wake."
        onPointerDown={e=>{
          if(e.button!==0||!e.isPrimary) return
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current={x:e.clientX,y:e.clientY,moved:false}
        }}
        onPointerMove={e=>{
          if(!(e.buttons&1)||!e.currentTarget.hasPointerCapture(e.pointerId)) return
          const d=drag.current
          if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<5) return
          d.moved=true
          d.x=e.clientX
          d.y=e.clientY
          if(document.elementFromPoint(d.x,d.y)===e.currentTarget) respond('pet')
        }}
        onClick={e=>{if(!e.detail||!drag.current.moved) respond('tap')}}/>
      <button className="feed" onClick={()=>respond('feed')}>Feed</button>
    </div>
  </>
}
