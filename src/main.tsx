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
import { labels, stops } from './journey'
import './style.css'
import './journey.css'
import './themes.css'

const Winter = lazy(() => import('./Winter'))
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const times=[
  {label:'Dawn',hour:6},{label:'Morning',hour:9},{label:'Afternoon',hour:14},
  {label:'Sunset',hour:18},{label:'Dusk',hour:19.5},{label:'Night',hour:23}
]
const landmarks:Record<string,string[]>={
  home:['  #      ',' # #  #  ','#   ## # ','   #  # #','  #    # ',' #      #','#########'],
  achievements:['#########','# ##### #',' ####### ','  #####  ','    #    ','   ###   ','  #####  '],
  experience:['    #    ',' ########',' ####### ','    #    ','#######  ',' ######  ','    #    '],
  toolkit:['    #    ','   ###   ','   ###   ','#########','   ###   ','   ###   ','    #    '],
  projects:[' ####    ','#    ####','#########','#       #','#       #','#       #','#########'],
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
  const returnHash=useRef('')
  const [page,setPage]=useState('home')
  const [track,setTrack]=useState(openingTrack)
  const [scenic,setScenic]=useState(false)
  function show(hash:string,instant:boolean){
    setMenu(false)
    const raw=hash.slice(1)
    const legacy:Record<string,string>={about:'home',skills:'toolkit',work:'projects',awards:'achievements',
      'work/portfolio':'projects','work-portfolio':'projects'}
    const route=raw.replace(/^work\//,'projects/')
    const project=projects.find(p=>'projects/'+p.slug===route)
    const card=projects.find(p=>'work-'+p.slug===raw||'project-'+p.slug===raw)
    const id=project||card?'projects':stops.includes(raw)?raw:legacy[raw]||'home'
    setPage(project?route:id)
    setScenic(false)
    const target=project||card
    const node=document.getElementById(target?'project-'+target.slug:id)
    if(!project||instant) node?.scrollIntoView({behavior:instant?'instant':'auto',block:target?'center':'start'})
    if(!project && !instant) node?.focus({preventScroll:true})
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
    let tops:number[]=[]
    function measure(){
      tops=chapters.map(el=>el.offsetTop)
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
      }
      setIndex(Math.max(0,tops.findLastIndex(top=>top<=scrollY+innerHeight*.36)))
    }
    const reveal=new IntersectionObserver(entries=>{
      for(const entry of entries){
        entry.target.classList.toggle('in-view',entry.isIntersecting)
        if(entry.isIntersecting)entry.target.classList.add('arrived')
      }
    })
    document.querySelectorAll('[data-reveal]').forEach(el=>reveal.observe(el))
    const observer=new ResizeObserver(measure)
    chapters.forEach(el=>observer.observe(el))
    function preference() { setPaused(motion.matches) }
    function restore(){
      if(returnHash.current && returnHash.current===location.hash){
        setPage(location.hash.slice(1))
        returnHash.current=''
        return
      }
      show(location.hash,true)
    }
    function escape(e:KeyboardEvent){if(e.key==='Escape' && !document.querySelector('#season-panel:popover-open')) setScenic(false)}
    window.addEventListener('keydown',escape)
    window.addEventListener('hashchange',restore)
    history.scrollRestoration='manual'
    if(location.hash) restore()
    motion.addEventListener('change',preference)
    window.addEventListener('scroll',update)
    window.addEventListener('resize',measure)
    measure()
    return ()=>{
      reveal.disconnect()
      observer.disconnect()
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
    if(hash.startsWith('#projects/')){
      const origin=event.currentTarget.closest('article,section')?.id
      returnHash.current=origin?'#'+origin:''
      if(origin && location.hash!=='#'+origin) history.replaceState(null,'','#'+origin)
    }
    if(location.hash!==hash) history.pushState(null,'',hash)
    show(hash,false)
  }
  const active=stops[index]
  const next=stops[(index+1)%stops.length]
  return <Face.Provider value={faceFor(calendar.scene)}><main data-entered={entered} data-month={calendar.name} data-face={faceFor(calendar.scene)} className={[paused?'still':'',scenic?'immersive':'',scenic&&scenery.hidden?'idle':''].join(' ')}>
    <div className="view">
      <Boundary><Suspense fallback={<aside role="status">Loading landscape...</aside>}>
        <Winter scenic={scenic} tint={tracks[track].tint} hour={hour} season={calendar.scene}
          openAbout={()=>{
            if(scenic) return
            if(location.hash!=='#projects') history.pushState(null,'','#projects')
            show('#projects',false)
          }} paused={paused} camera={camera}/>
      </Suspense></Boundary>
    </div>
    <header>
      <button id="menu-toggle" aria-expanded={menu} aria-controls="portfolio-nav" onClick={()=>setMenu(!menu)}>
        {menu?'Close':'Menu'}
      </button>
      <nav id="portfolio-nav" aria-label="Portfolio">
      {stops.map((id,i)=><a onClick={navigate} key={id} href={'#'+id} aria-current={active===id?'location':undefined}>
        <span className="landmark" aria-hidden="true">{landmarks[id].join('\n')}</span>
        {id==='home'?about.name:labels[i]}
      </a>)}
    </nav></header>
    <button className="season-toggle" popoverTarget="season-panel" aria-label="Scene settings: month, weather and time of day">
      Scene<span aria-hidden="true">{month!==-1||weather!==0||hour!==-1?' *':' +'}</span>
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
    <Portfolio page={entered?page:''} navigate={navigate} closeStudy={()=>{
      if(returnHash.current){
        history.back()
        return
      }
      history.replaceState(null,'','#project-'+page.split('/')[1])
      setPage('projects')
    }}/>
    <div className="trail" aria-hidden="true" ref={trail}/>
    <Radio onEnter={()=>setEntered(true)} sky={calendar.scene.sky} index={track} setIndex={setTrack}/>
    <footer className={active==='projects'||active==='toolkit'?'to-side':undefined}>
      <button ref={scenery.toggle} aria-pressed={scenic} onClick={()=>setScenic(!scenic)}>{scenic?'Return to portfolio':'Stay Here'}</button>
      <a onClick={navigate} href={'#'+next}><span aria-hidden="true">{next==='home'?'^ ':'v '}</span>{next==='home'?'Sky':'Next'}</a>
    </footer>
  </main></Face.Provider>
}

createRoot(document.getElementById('root')!).render(<App/>)
