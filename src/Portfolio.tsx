import { useEffect, useRef, useState, type MouseEvent, type CSSProperties } from 'react'
import { about, projects, skills } from './content'
import { stops } from './journey'
import { Lettering } from './Lettering'

import { drawLogo } from './logos'

const colors=['#ffd49d','#a3e4ff','#d0c0ff','#a5edd1']
function Relic({index}:{index:number}){
 const art=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{drawLogo(art.current!,index)},[index])
 return <div className="relic" aria-hidden="true"><b>*</b>
  <canvas ref={art} width={540} height={360}/><b>+</b></div>
}
const groups=[...new Set(skills.map(s=>s.group))]
function Skills(){
 const [selected,choose]=useState(skills[0])
 return <>
  {groups.map(group=><div key={group} className="group">
   <small>{group}</small>
   {skills.filter(s=>s.group===group).map(s=><button key={s.name} aria-pressed={s===selected}
     onFocus={()=>choose(s)} onClick={()=>choose(s)}>{s.name}</button>)}
  </div>)}
  <p aria-live="polite" className="example">{selected.example}</p>
 </>
}

function Contact(){
 const [result,set]=useState('')
 async function copy(){
  try{await navigator.clipboard.writeText(about.email);set('Copied')}
  catch{set('Select the address to copy it.')}
 }
 return <>
  <p>Have a project in mind? I would love to hear about it.</p>
  <div className="actions"><a href={'mailto:'+about.email}>{about.email}</a>
   <button onClick={copy} aria-live="polite">{result||'Copy'}</button></div>
  <div className="actions">{about.links.map(l=><a key={l.label} href={l.href}>{l.label}</a>)}
   <a href={about.resume}>Resume</a></div>
 </>
}

type Navigate=(e:MouseEvent<HTMLAnchorElement>)=>void
function Study({project,navigate}:{project:typeof projects[number],navigate:Navigate}){
 const ref=useRef<HTMLDialogElement>(null)
 const close=()=>ref.current?.querySelector<HTMLAnchorElement>('.close')?.click()
 const back='#'+stops[4+projects.indexOf(project)]
 useEffect(()=>{
  const el=ref.current!
  el.showModal()
  return ()=>el.close()
 },[])
 return <dialog className="study" ref={ref} aria-label={project.name}
   onCancel={e=>{e.preventDefault();close()}}
   onClick={e=>{if(e.target===ref.current)close()}}>
  <div>
   <a className="close" href={back} onClick={navigate} aria-label="Close case study">X</a>
   <small>Selected work</small><h2><Lettering text={project.name}/></h2>
   <p>{project.problem} {project.contribution}</p>
   <ol>{project.steps.map(step=><li key={step}>{step}</li>)}</ol>
   <h3>Engineering challenge</h3><p>{project.challenge}</p>
   <h3>Result</h3><p>{project.outcome}</p>
   <small>{project.tools}</small>
   <div className="actions">{project.source&&<a href={project.source}>GitHub</a>}
    <a href={back} onClick={navigate}>Back to landscape</a></div>
  </div>
 </dialog>
}

export function Portfolio({page,progress,navigate}:{page:string,progress:number,navigate:Navigate}){
 const detail=projects.find(p=>page==='work/'+p.slug)
 const touch=useRef([0,0])
 const sections=[
  <><small>{about.role}</small><h1><Lettering text={about.name}/></h1>
   <p>{about.intro[0]}</p><div className="actions">
   <a href="#work" onClick={navigate}>Selected work</a><a href={about.resume}>Resume</a></div></>,
  <><small>01 / About</small><h2><Lettering text="Hello"/></h2>
   <p>I am Apoorva, an Information Technology student in Thane. I work across the stack, from Rust services to the ASCII landscape you see here.</p>
   <p>{about.intro[1]}</p><div className="actions"><a href="#experience" onClick={navigate}>My experience</a></div></>,
  <><small>02 / Experience</small><h2><Lettering text="Milestones"/></h2>
   <ol>{about.journal.map(j=><li key={j.title}><strong>{j.title}</strong><br/>{j.text}</li>)}</ol></>,
  <><small>03 / Skills</small><h2><Lettering text="Toolkit"/></h2><Skills/></>,
  ...projects.map((p,i)=><>
   <Relic index={i}/>
   <small>04 / Selected work &nbsp; {i+1} of {projects.length}</small>
   <h2><Lettering text={p.name}/></h2>
   <p>{p.summary}</p><div className="tools">{p.tools}</div>
   <div className="actions"><a href={'#work/'+p.slug} onClick={navigate}>Case study</a>
   {p.source&&<a href={p.source}>GitHub</a>}</div>
   <div className="actions arrows">
    <a href={'#'+stops[4+(i+projects.length-1)%projects.length]} aria-label="Previous project" onClick={navigate}>&lt;</a>
    <a href={'#'+stops[4+(i+1)%projects.length]} aria-label="Next project" onClick={navigate}>&gt;</a>
   </div>
  </>),
  <><small>05 / Contact</small><h2><Lettering text="Say hello"/></h2><Contact/></>
 ]
 return <div className="chapters">
  {stops.map((id,i)=>{
   const distance=Math.min(1,Math.abs(progress*(stops.length-1)-i))
   return <section key={id} id={id} className={id.split('-')[0]+' chapter'}
    style={{'--project':colors[i-4],'--distance':distance} as CSSProperties}
    onTouchStart={e=>{touch.current=[e.touches[0].clientX,e.touches[0].clientY]}}
    onTouchEnd={e=>{
     if(!id.startsWith('work'))return
     const dx=e.changedTouches[0].clientX-touch.current[0]
     if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(e.changedTouches[0].clientY-touch.current[1]))
      e.currentTarget.querySelectorAll<HTMLAnchorElement>('.arrows a')[dx<0?1:0].click()
    }}>
    <div className="story">{sections[i]}</div>
   </section>
  })}
  {detail&&<Study project={detail} navigate={navigate}/>}
 </div>
}
