import type { Season } from './seasons'
import { useEffect, useRef, useState } from 'react'
import type { Input, Notice } from './landscape'
import type { Frame, renderer } from './renderer'

type Props={scenic:boolean,paused:boolean,camera:{current:{progress:number,redraw:()=>void}},season:Season,hour:number,tint:number,openAbout:()=>void}

export default function Winter(props:Props){
  const {paused,camera}=props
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
  const [fallback,setFallback]=useState(false)
  const update=useRef(()=>{})
  useEffect(()=>{
    const element=canvas.current!
    const music=document.querySelector('audio')
    const notify=(message:Notice)=>{
      if(message.kind==='peak') return actions.current.openAbout()
      if(message.kind==='cursor'){
        element.style.cursor=message.title?'pointer':'default'
        element.title=message.title
        return
      }
      const zone=pet.current!
      zone.hidden=message.hidden
      for(const key of ['left','top','width','height'] as const) zone.style[key]=message[key]*100+'%'
    }
    let worker:Worker|undefined
    let send:ReturnType<typeof renderer>
    // A single frame in flight prevents a slow device queuing stale scroll positions.
    let busy=false,disposed=false
    let pending:Frame|undefined
    function deliver(frame:Frame){
      if(busy){
        pending=frame
        return
      }
      busy=!!worker
      send({type:'frame',frame})
    }
    if(!paused&&!fallback&&typeof Worker!=='undefined'&&element.transferControlToOffscreen){
      try{
        worker=new Worker(new URL('./scene.worker.ts',import.meta.url),{type:'module'})
        worker.onerror=()=>setFallback(true)
        worker.onmessage=({data}:MessageEvent<Notice|{kind:'ready'}>)=>{
          if(data.kind==='ready'){
            busy=false
            if(pending){
              const latest=pending
              pending=undefined
              deliver(latest)
            }
          }else notify(data)
        }
        const surface=element.transferControlToOffscreen()
        worker.postMessage({type:'init',canvas:surface},[surface])
        send=message=>worker!.postMessage(message)
      }catch{
        worker?.terminate()
        setFallback(true)
        return
      }
    }else{
      // Load the main-thread renderer only for reduced motion or fallback.
      const queue:Parameters<typeof send>[0][]=[]
      send=message=>queue.push(message)
      import('./renderer').then(({renderer})=>{
        if(disposed)return
        send=renderer(element,notify)
        for(const message of queue) send(message)
        queue.length=0
      })
    }
    function state(){
      const {season,tint,hour,paused,scenic}=actions.current
      return {season,tint,hour,paused,scenic}
    }
    update.current=()=>send({type:'state',state:state()})
    function size(){
      send({type:'size',width:element.clientWidth,height:element.clientHeight,state:state()})
    }
    size()
    let press:PointerEvent|null=null
    function input(kind:Input['kind'],e?:PointerEvent){
      send({type:'input',input:{kind,u:e?e.offsetX/element.clientWidth:0,v:e?e.offsetY/element.clientHeight:0}})
    }
    element.onpointermove=e=>{if(e.pointerType==='mouse')input('move',e)}
    element.onpointerleave=()=>input('leave')
    element.onpointerdown=e=>{press=e.button===0?e:null}
    element.onpointercancel=()=>{press=null}
    element.onpointerup=e=>{
      const down=press
      press=null
      if(down?.pointerId===e.pointerId&&Math.hypot(e.pageX-down.pageX,e.pageY-down.pageY)<=7)input('tap',e)
    }
    element.onkeydown=e=>{
      if(e.altKey||e.ctrlKey||e.metaKey)return
      if(e.key==='Enter')actions.current.openAbout()
      if(e.key.toLowerCase()==='s')input('pine')
      if(e.key.toLowerCase()==='r')input('lake')
    }
    let last=performance.now(),frame=0,next=last
    function render(now:number){
      if(!paused)frame=requestAnimationFrame(render)
      if(!paused&&now<next-1)return
      const interval=1000/60
      next=Math.max(next+interval,now-interval*.4)
      const elapsed=paused?0:Math.max(0,Math.min(.12,(now-last)/1000))
      time.current+=elapsed
      last=now
      const target=camera.current.progress
      const delta=target-cameraPosition.current
      cameraPosition.current=paused||Math.abs(delta)<.0001?target:cameraPosition.current+delta*(1-Math.exp(-9.56*elapsed))
      deliver({time:time.current,progress:cameraPosition.current,cat:cat.current,
        now:performance.now(),musicTime:music&&!music.paused?music.currentTime:-1})
    }
    function resize(){
      size()
      if(paused)render(performance.now())
    }
    redraw.current=()=>{if(paused)render(performance.now())}
    const view=camera.current
    view.redraw=redraw.current
    render(last)
    window.addEventListener('resize',resize)
    return ()=>{
      disposed=true
      view.redraw=()=>{}
      update.current=()=>{}
      worker?.terminate()
      cancelAnimationFrame(frame)
      window.removeEventListener('resize',resize)
    }
  },[paused,camera,fallback])
  useEffect(()=>{
    update.current()
    if(!paused) return
    redraw.current()
    const timer=window.setInterval(()=>redraw.current(),60000)
    return ()=>window.clearInterval(timer)
  },[paused,props.season,props.hour,props.tint,props.scenic])
  return <>
    <canvas key={paused?'still':fallback?'local':'live'} ref={canvas} tabIndex={0} role="img" aria-keyshortcuts="Enter R S"
      aria-label="Mountain lake. Enter opens Projects, R ripples the lake, S shakes pines."/>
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
