import { Face, faceFor } from './Lettering'
import { tracks, openingTrack } from './tracks'
import { useScenery } from './Scenery'
import { months, useCalendar, weatherOptions } from './seasons'
import { places } from './places'
import { Radio } from './Radio'
import { Portfolio } from './Portfolio'
import { about, projects } from './content'
import { Component, type ReactNode, type MouseEvent, lazy, Suspense, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { stops } from './journey'
import './style.css'
import './journey.css'
import './themes.css'

const Winter = lazy(() => import('./Winter'))
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const times=[
  {label:'Dawn',hour:6},{label:'Morning',hour:9},{label:'Afternoon',hour:14},
  {label:'Sunset',hour:18},{label:'Dusk',hour:19.5},{label:'Night',hour:23}
]
const links = ['home','about','experience','skills','work','contact']

const landmarks:Record<string,string[]>={
  home:['  #      ',' # #  #  ','#   ## # ','   #  # #','  #    # ',' #      #','#########'],
  about:['   ###   ','  #####  ','  #####  ','   ###   ','         ',' ####### ','#########'],
  experience:['    #    ',' ########',' ####### ','    #    ','#######  ',' ######  ','    #    '],
  skills:['    #    ','   ###   ','   ###   ','#########','   ###   ','   ###   ','    #    '],
  work:[' ####    ','#    ####','#########','#       #','#       #','#       #','#########'],
  contact:['#########','##     ##','# #   # #','#  # #  #','#   #   #','#       #','#########']
}

class Boundary extends Component<{children:ReactNode}> {
  state = {failed:false}
  static getDerivedStateFromError() { return {failed:true} }
  render() {
    return this.state.failed ? <aside role="status">Scene unavailable. <button onClick={()=>location.reload()}>Retry</button></aside> : this.props.children
  }
}

function App() {
  const [entered,setEntered]=useState(false)
  const [menu,setMenu]=useState(false)
  useEffect(()=>{
    if(!menu) return
    function dismiss(event:Event){
      if(!(event.target instanceof Element && event.target.closest('header'))) setMenu(false)
    }
    function escape(event:KeyboardEvent){
      if(event.key==='Escape'){
        setMenu(false)
        document.getElementById('menu-toggle')?.focus()
      }
    }
    document.addEventListener('pointerdown',dismiss)
    document.addEventListener('focusin',dismiss)
    document.addEventListener('keydown',escape)
    window.addEventListener('scroll',dismiss)
    return ()=>{
      document.removeEventListener('pointerdown',dismiss)
      document.removeEventListener('focusin',dismiss)
      document.removeEventListener('keydown',escape)
      window.removeEventListener('scroll',dismiss)
    }
  },[menu])
  const [page,setPage]=useState('home')
  const [track,setTrack]=useState(openingTrack)
  const [scenic,setScenic]=useState(false)
  function show(hash:string,instant:boolean){
    setMenu(false)
    const route=hash.slice(1)
    const project=projects.find(p=>'work/'+p.slug===route)
    const id=project?project.slug===projects[0].slug?'work':'work-'+project.slug:stops.includes(route)?route:'home'
    setPage(project?route:id)
    setScenic(false)
    document.getElementById(id)?.scrollIntoView({behavior:instant||project?'instant':'auto'})
  }
  const [paused,setPaused] = useState(motion.matches)
  const [index,setIndex]=useState(0)
  const trail=useRef<HTMLDivElement>(null)
  const camera=useRef({progress:0,redraw:()=>{}})
  const scenery=useScenery(scenic)
  const [month,setMonth]=useState(-1)
  const [hour,setHour]=useState(-1)
  const [weather,setWeather]=useState(0)
  const calendar=useCalendar(paused,month,weather)
  useEffect(()=>{
    document.title=about.name+' | '+about.role
    const chapters=stops.map(id=>document.getElementById(id)!)
    let centers:number[]=[]
    function measure(){
      centers=chapters.map(el=>el.offsetTop+el.offsetHeight/2)
      update()
    }
    function update() {
      const y=scrollY+innerHeight/2
      const next=centers.findIndex(c=>c>y)
      const position=next<0?centers.length-1:next===0?0:next-1+(y-centers[next-1])/(centers[next]-centers[next-1])
      // Keep continuous scroll updates off the React render path.
      const progress=position/(centers.length-1)
      if(camera.current.progress!==progress){
        camera.current.progress=progress
        camera.current.redraw()
        if(trail.current) trail.current.style.transform='scaleX('+progress+')'
        setIndex(Math.round(position))
      }
      chapters.forEach((el,i)=>{
        const distance=String(Math.min(1,Math.abs(position-i)))
        if(el.style.getPropertyValue('--distance')!==distance){
          el.style.setProperty('--distance',distance)
          el.classList.toggle('nearby',distance!=='1')
        }
      })
    }
    const observer=new ResizeObserver(measure)
    chapters.forEach(el=>observer.observe(el))
    function preference() { setPaused(motion.matches) }
    function restore(){show(location.hash,true)}
    function escape(e:KeyboardEvent){if(e.key==='Escape') setScenic(false)}
    window.addEventListener('keydown',escape)
    window.addEventListener('hashchange',restore)
    history.scrollRestoration='manual'
    window.addEventListener('popstate',restore)
    if(location.hash) restore()
    motion.addEventListener('change',preference)
    window.addEventListener('scroll',update)
    window.addEventListener('resize',measure)
    measure()
    return ()=>{
      observer.disconnect()
      window.removeEventListener('popstate',restore)
      window.removeEventListener("keydown",escape)
      window.removeEventListener("hashchange",restore)
      history.scrollRestoration='auto'
      motion.removeEventListener('change',preference)
      window.removeEventListener('scroll',update)
      window.removeEventListener('resize',measure)
    }
  },[])
  useEffect(()=>{
    document.documentElement.style.scrollBehavior = paused ? 'auto' : 'smooth'
  },[paused])

  function navigate(event: MouseEvent<HTMLAnchorElement>) {
    if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    const hash = event.currentTarget.hash
    if(hash.startsWith('#work/')){
      const origin=event.currentTarget.closest('section')?.id
      if(origin && location.hash!=='#'+origin) history.replaceState(null,'','#'+origin)
    }
    if(page.startsWith('work/')) history.replaceState(null,'',hash)
    else if(location.hash !== hash) history.pushState(null,'',hash)
    show(hash,false)
  }
  const active=stops[index].split('-')[0]
  const next=stops[(index+1)%stops.length]
  return <Face.Provider value={faceFor(calendar.scene)}><main data-month={calendar.name} data-face={faceFor(calendar.scene)} className={[paused?'still':'',scenic?'immersive':'',scenic&&scenery.hidden?'idle':''].join(' ')}>
    <div className="view">
      <Boundary><Suspense fallback={<aside role="status">Loading landscape...</aside>}>
        <Winter tint={tracks[track].tint} hour={hour} season={calendar.scene}
          openAbout={()=>{
            if(scenic) return
            if(location.hash!=='#about') history.pushState(null,'','#about')
            show('#about',false)
          }} paused={paused} camera={camera}/>
      </Suspense></Boundary>
    </div>
    <header>
      <button id="menu-toggle" aria-expanded={menu} aria-controls="portfolio-nav" onClick={()=>setMenu(!menu)}>
        {menu?'Close':'Menu'}
      </button>
      <nav id="portfolio-nav" aria-label="Portfolio">
      {links.map(id=><a onClick={navigate} key={id} href={'#'+id} aria-current={active===id?'location':undefined}>
        <span className="landmark" aria-hidden="true">{landmarks[id].join('\n')}</span>
        {id==='home'?about.name:id[0].toUpperCase()+id.slice(1)}
      </a>)}
    </nav></header>
    {!scenic && <>
      <button className="season-toggle" popoverTarget="season-panel" aria-label="Scene settings: month, weather and time of day">
        Scene{month!==-1||weather!==0||hour!==-1?' *':' +'}
      </button>
      <div id="season-panel" popover="auto" role="group" aria-label="Scene settings">
        <div className="season-row">
          <span>Landscape</span>
          <button popoverTarget="season-panel" popoverTargetAction="hide" aria-label="Close scene settings">[x]</button>
        </div>
        <div className="scene-location">
          <pre aria-hidden="true">{'     /\\   *\n /\\ /  \\ /\\\n/  V    V  \\'}</pre>
          <span aria-live="polite">{calendar.name} / {places[calendar.scene.place]}</span>
        </div>
        <label>Month
          <select aria-label="Month" value={month} onChange={e=>setMonth(Number(e.target.value))}>
            <option value={-1}>Local month</option>
            {months.map((m,i)=><option key={m.name} value={i}>{m.name}</option>)}
          </select>
        </label>
        <label>Weather
          <select aria-label="Weather" value={weather} onChange={e=>setWeather(Number(e.target.value))}>
            {weatherOptions.map((w,i)=><option key={w.name} value={i}>{i===0?'Seasonal':w.name}</option>)}
          </select>
        </label>
        <fieldset>
          <legend>Time of day</legend>
          <button className="local-time" aria-pressed={hour===-1} onClick={()=>setHour(-1)}>
            Local time
          </button>
          <div className="time-grid">
            {times.map(t=><button key={t.hour} aria-pressed={hour===t.hour}
              onClick={()=>setHour(t.hour)}>{t.label}</button>)}
          </div>
        </fieldset>
        <button className="scene-reset" onClick={()=>{setMonth(-1);setWeather(0);setHour(-1)}}>Reset to automatic</button>
      </div>
    </>}
    <Portfolio page={entered?page:''} navigate={navigate}/>
    <div className="trail" aria-hidden="true" ref={trail}/>
    <Radio onEnter={()=>setEntered(true)} sky={calendar.scene.sky} index={track} setIndex={setTrack}/>
    <footer>
      <button ref={scenery.toggle} aria-pressed={scenic} onClick={()=>setScenic(!scenic)}>{scenic?'Return to portfolio':'Stay Here'}</button>
      <a onClick={navigate} href={'#'+next}>{next==='home'?'^ Sky':'v Next'}</a>
    </footer>
  </main></Face.Provider>
}

createRoot(document.getElementById('root')!).render(<App/>)
