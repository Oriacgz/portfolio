import { tracks, openingTrack } from './tracks'
import { useScenery } from './Scenery'
import { months, useCalendar, weatherOptions } from './seasons'
import { places } from './places'
import { Radio } from './Radio'
import { Portfolio } from './Portfolio'
import { about, projects } from './content'
import { Component, type ReactNode, type MouseEvent, lazy, Suspense, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { stops } from './journey'
import './style.css'

const Winter = lazy(() => import('./Winter'))
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const times=[
  {label:'Dawn',hour:6},{label:'Morning',hour:9},{label:'Afternoon',hour:14},
  {label:'Sunset',hour:18},{label:'Dusk',hour:19.5},{label:'Night',hour:23}
]
const links = ['home','about','skills','work','contact']

class Boundary extends Component<{children:ReactNode}> {
  state = {failed:false}
  static getDerivedStateFromError() { return {failed:true} }
  render() {
    return this.state.failed ? <aside role="status">Scene unavailable. <button onClick={()=>location.reload()}>Retry</button></aside> : this.props.children
  }
}

function App() {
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
  const [page,setPage]=useState('about')
  const [track,setTrack]=useState(openingTrack)
  const [scenic,setScenic]=useState(false)
  function show(hash:string,instant:boolean){
    setMenu(false)
    const route=hash.slice(1)
    const id=links.includes(route)||projects.some(p=>'work/'+p.slug===route)?route:'home'
    setPage(id==='home'?'about':id)
    setScenic(false)
    if(id==='home'||scrollY<innerHeight*1.82)
      document.getElementById(id==='home'?'home':'about')?.scrollIntoView({behavior:instant?'instant':'auto'})
  }
  const [paused,setPaused] = useState(motion.matches)
  const [progress,setProgress] = useState(0)
  const scenery=useScenery(scenic,progress)
  const [month,setMonth]=useState(-1)
  const [hour,setHour]=useState(-1)
  const [weather,setWeather]=useState(0)
  const preview=scenic && scenery.settings.month>=0
  const calendar=useCalendar(paused,preview?scenery.settings.month:month,preview?0:weather)
  useEffect(()=>{
    document.title=about.name+' | '+about.role
    let height=innerHeight
    let fraction=scrollY/Math.max(1,document.documentElement.scrollHeight-height)
    function update() {
      const range=Math.max(1,document.documentElement.scrollHeight-innerHeight)
      if(height!==innerHeight){
        height=innerHeight
        window.scrollTo({top:fraction*range,behavior:'instant'})
      }
      fraction=Math.min(1,Math.max(0,scrollY/range))
      setProgress(fraction)
    }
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
    window.addEventListener('resize',update)
    update()
    return ()=>{
      window.removeEventListener('popstate',restore)
      window.removeEventListener("keydown",escape)
      window.removeEventListener("hashchange",restore)
      history.scrollRestoration='auto'
      motion.removeEventListener('change',preference)
      window.removeEventListener('scroll',update)
      window.removeEventListener('resize',update)
    }
  },[])
  useEffect(()=>{
    document.documentElement.style.scrollBehavior = paused ? 'auto' : 'smooth'
  },[paused])

  function navigate(event: MouseEvent<HTMLAnchorElement>) {
    if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    const hash = event.currentTarget.hash
    if(location.hash !== hash) history.pushState(null,'',hash)
    show(hash,false)
  }
  const arrived=progress>.7 && !scenic
  const active=arrived?page.split('/')[0]:'home'
  return <main className={[paused?'still':'',scenic?'immersive':'',scenic&&scenery.hidden?'idle':''].join(' ')}>
    <div className="view">
      <Boundary><Suspense fallback={<aside role="status">Loading landscape...</aside>}>
        <Winter tint={tracks[track].tint} hour={scenic && scenery.settings.sunset ? 18 : hour} season={calendar.scene}
          openAbout={()=>{
            if(scenic) return
            if(location.hash!=='#about') history.pushState(null,'','#about')
            show('#about',false)
          }} paused={paused} progress={scenery.view}/>
      </Suspense></Boundary>
    </div>
    <header>
      <button id="menu-toggle" aria-expanded={menu} aria-controls="portfolio-nav" onClick={()=>setMenu(!menu)}>
        {menu?'[x] Close':'[=] Menu'}
      </button>
      <nav id="portfolio-nav" aria-label="Portfolio">
      {links.map(id=><a onClick={navigate} key={id} href={'#'+id} aria-current={active===id?'location':undefined}>
        {id==='home'?about.name:id[0].toUpperCase()+id.slice(1)}
      </a>)}
    </nav></header>
    {!scenic && <>
      <button className="season-toggle" popoverTarget="season-panel" aria-label="Scene settings: month, weather and time of day">
        Scene{month!==-1||weather!==0||hour!==-1?' *':' +'}
      </button>
      <div id="season-panel" popover="auto" role="group" aria-label="Scene settings"
        style={{color:'rgb('+[16,8,0].map(shift=>Math.round(128+((calendar.scene.sky>>shift)&255)*.5)).join(',')+')'}}>
        <div className="season-row">
          <span>~/scene</span>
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
            {hour===-1?'[x]':'[ ]'} Local time
          </button>
          <div className="time-grid">
            {times.map(t=><button key={t.hour} aria-pressed={hour===t.hour}
              onClick={()=>setHour(t.hour)}>{t.label}</button>)}
          </div>
        </fieldset>
        <button className="scene-reset" onClick={()=>{setMonth(-1);setWeather(0);setHour(-1)}}>Reset to automatic</button>
      </div>
    </>}
    {stops.map(stop=><section key={stop.id} id={stop.id} tabIndex={-1}
      style={{top:stop.at*260+'vh'}} aria-label={stop.title}/>)}
    <h1 style={{opacity:scenic?0:Math.max(0,1-progress*5)}} aria-hidden={scenic||progress>.2}>
      {about.name}<small>{about.role}</small>
    </h1>
    <article key={page} className={'terminal'+(arrived?' shown':'')} inert={!arrived} aria-label={page}>
      <Portfolio page={page} visit={command=>{
        scenery.preview({month:command==='winter'?11:command==='rain'?6:-1,
          position:command==='sunset' ? .34 : -1,sunset:command==='sunset'})
        setScenic(true)
      }} close={()=>setScenic(true)}/>
    </article>
    <Radio sky={calendar.scene.sky} index={track} setIndex={setTrack}/>
    <footer>
      <button ref={scenery.toggle} aria-pressed={scenic} onClick={()=>setScenic(!scenic)}>{scenic?'Return to portfolio':'Stay Here'}</button>
      <a onClick={navigate} href={arrived?'#home':'#about'}>{arrived?'^ Back to the sky':'v Descend to the lake'}</a>
    </footer>
  </main>
}

createRoot(document.getElementById('root')!).render(<App/>)
