import { useContext, useEffect, useRef, useState, type MouseEvent } from 'react'
import { about, projects, type Project } from './content'
import { Face, Lettering } from './Lettering'
import { drawLogo } from './logos'
import { Toolkit, Sprite } from './Toolkit'

type Navigate=(event:MouseEvent<HTMLAnchorElement>)=>void
type Props={page:string,navigate:Navigate,closeStudy:()=>void}

const newTab={target:'_blank',rel:'noopener noreferrer'}

declare const __SHOTS__:string[]
function Art({project}:{project:Project}){
 const canvas=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{
  const el=canvas.current!
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let visible=false,frame=0,timer:number|undefined
  function sync(){
   clearInterval(timer)
   if(!visible||document.hidden||reduced.matches){
    drawLogo(el,project.slug)
    return
   }
   timer=window.setInterval(()=>{
    frame=(frame+1)%18
    drawLogo(el,project.slug,frame)
   },190)
  }
  drawLogo(el,project.slug)
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()})
  observer.observe(el)
  reduced.addEventListener('change',sync)
  document.addEventListener('visibilitychange',sync)
  return ()=>{
   clearInterval(timer)
   observer.disconnect()
   reduced.removeEventListener('change',sync)
   document.removeEventListener('visibilitychange',sync)
  }
 },[project.slug])
 return <canvas className="emblem" aria-hidden="true" ref={canvas} width={540} height={360}/>
}

function Ornament(){
 const face=useContext(Face)
 const art={snow:'-*-',rain:'///',blossom:'-@-',sun:'-o-',fog:'~~~',autumn:'<+>'}
 return <span aria-hidden="true" className="ornament">{art[face]}</span>
}

function Heading({title,number}:{title:string,number:string}){
 return <div className="section-name">
  <small aria-hidden="true"><Ornament/> -- {number} -- <Ornament/></small>
  <h2><Lettering text={title}/></h2>
 </div>
}

function Home({navigate}:{navigate:Navigate}){
 return <>
 <style>{`
  .home-intro { max-width:68ch; text-wrap:pretty; line-height:1.42 }
  .intro-below { display:none }
  @media(max-width:760px){
   .chapter.home { padding-block:72px 92px }
   .home-intro { font-size:16px }
  }
  @media(max-height:650px), (max-width:360px) and (max-height:760px){
   .hero .home-intro { display:none }
   .intro-below { display:block; width:min(68ch,92vw); margin:auto; box-sizing:border-box; font:17px/1.55 system-ui,sans-serif; color:var(--hover) }
  }
 `}</style>
 <section className="chapter home" id="home" tabIndex={-1}>
  <div className="hero" data-reveal>
   <h1><Lettering text={about.name}/></h1>
   <p className="pitch">{about.headline}</p>
   <p className="home-intro">{about.introduction}</p>
   <p className="byline">{about.role} <span aria-hidden="true"> / </span> Rust, Python, JavaScript <span aria-hidden="true"> / </span> Class of 2027</p>
   <div className="signs">
    <div className="sign panel" data-reveal><Sprite name="people"/><div><strong>150+</strong>users served</div></div>
    <div className="sign panel" data-reveal><Sprite name="trophy"/><div><strong>SIH 2025</strong>National Finalist</div></div>
   </div>
   <div className="actions"><a href="#projects" onClick={navigate}>See what I've built</a><a href={about.resume} {...newTab}>Resume</a></div>
  </div>
 </section>
 <p className="intro-below panel" data-reveal>{about.introduction}</p>
 </>
}

function Quest({project:p,index,navigate}:{project:Project,index:number,navigate:Navigate}){
 const [failed,setFailed]=useState(false)
 const featured=index<2
 const file=featured&&!failed?__SHOTS__.find(key=>key.split('.')[0]===p.slug):undefined
 return <article className={'panel quest '+(featured?'featured':'compact')+(index===1?' reverse':'')}
  id={'project-'+p.slug} tabIndex={-1} aria-labelledby={p.slug+'-title'} data-reveal>
  <div className={file?'art framed':'art'}>
   {file&&<img src={import.meta.env.BASE_URL+'shots/'+file}
     loading="lazy" alt={p.name+' application interface'} onError={()=>setFailed(true)}/>}
   <Art project={p}/>
  </div>
  <div className="brief">
   {featured&&<small>Quest 0{index+1}</small>}
   <h3 id={p.slug+'-title'}>{p.name}</h3>
   <p className="hook">{p.headline}</p>
   {featured&&<p>{p.problem}</p>}
   <p>{p.summary}</p>
   {featured&&<strong className="proof">{p.result}</strong>}
   <ul className="tags" aria-label="Technology">{p.tags.map(tag=><li key={tag}>{tag}</li>)}</ul>
  </div>
  {featured&&<ol className="flow" aria-label="Workflow">
   {p.steps.map((step,i)=><li key={step}>
    {i>0&&<span className="arrow" aria-hidden="true">--&gt;</span>}
    <span className="stage"><span aria-hidden="true">[</span>{step}<span aria-hidden="true">]</span></span>
   </li>)}
  </ol>}
  <div className="actions">
   <a href={'#projects/'+p.slug} onClick={navigate} aria-label={p.name+' case study'}>Case study</a>
   <a href={p.source} {...newTab} aria-label={p.name+' on GitHub'}>GitHub</a>
  </div>
 </article>
}

function Study({project,close}:{project:Project,close:()=>void}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{
  const el=ref.current!
  const previous=document.activeElement
  el.showModal()
  return ()=>{
   el.close()
   if(previous instanceof HTMLElement&&previous.isConnected&&previous!==document.body)
    previous.focus({preventScroll:true})
  }
 },[])
 return <dialog className="study panel" ref={ref} aria-labelledby="study-name"
   onCancel={e=>{e.preventDefault();close()}}
   onClick={e=>{if(e.target===ref.current)close()}}>
  <div>
   <button type="button" className="close" onClick={close} aria-label="Close case study">X</button>
   <small>Case study</small><h2 id="study-name"><Lettering text={project.name}/></h2>
   {[['Problem',project.problem],['What I built',project.built],['Hardest challenge',project.challenge],['Result',project.result]].map(([title,text])=>
    <div key={title}><h3>{title}</h3><p>{text}</p></div>)}
   <div className="actions"><a href={project.source} {...newTab}>GitHub</a><button onClick={close}>Back to portfolio</button></div>
  </div>
 </dialog>
}

function Experience(){
 return <section className="chapter" id="experience" tabIndex={-1}>
  <Heading number="02" title="Where I've worked."/>
  <div className="path" data-reveal>
   <span className="marker" aria-hidden="true">*</span>
   <article className="panel signpost">
    <div><small>Jun - Jul 2025</small>
     <h3>Rust Backend Developer Intern</h3>
     <strong>IntelliConnectQ Analytics</strong>
     <p>Built and optimized 5 REST APIs in Rust and Axum to handle requests faster under peak load. Worked with frontend developers on integration.</p>
    </div>
    <div className="rust" aria-hidden="true"><Sprite name="Rust"/><Lettering text="Rust"/></div>
   </article>
  </div>
 </section>
}

function Achievements(){
 return <section className="chapter" id="achievements" tabIndex={-1}>
  <Heading number="04" title="Achievements"/>
  <div className="badges">{([
   ['trophy','SIH 2025','National Finalist'],
   ['seal','Oracle','Java and DBMS Fundamentals, 2024'],
   ['cap','BE IT','A.P. Shah Institute, 2023-2027 / SGPA 7.98']
  ] as const).map(([icon,title,label])=>
   <article className="panel badge" key={title} data-reveal>
    <span aria-hidden="true"><Ornament/> * <Ornament/></span><Sprite name={icon}/><h3>{title}</h3><p>{label}</p>
   </article>)}</div>
 </section>
}

function Contact(){
 const [result,set]=useState('')
 async function copy(){
  try{await navigator.clipboard.writeText(about.email);set('Copied')}
  catch{set('Select the address to copy it.')}
 }
 return <section className="chapter" id="contact" tabIndex={-1}>
  <Heading number="05" title="Contact"/>
  <div className="mailbox panel" data-reveal>
   <div className="letter"><Sprite name="mail"/></div>
   <h3>I'm open to internships and graduate roles. Say hello.</h3>
   <div className="address"><a href={'mailto:'+about.email} {...newTab}>{about.email}</a>
    <button onClick={copy}>Copy</button></div>
   <div role="status">{result}</div>
   <div className="actions">{about.links.map(l=><a key={l.label} href={l.href} {...newTab}>{l.label}</a>)}
    <a href={about.resume} {...newTab}>Resume</a></div>
  </div>
 </section>
}

export function Portfolio({page,navigate,closeStudy}:Props){
 // Leave case studies to the in-page dialog router, including Toolkit links.
 useEffect(()=>{
  const root=document.querySelector('main')
  function openSection(event:globalThis.MouseEvent){
   const link=event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href^="#"]:not([href^="#projects/"])')
   if(!link || event.defaultPrevented || event.button!==0 || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return
   link.target=newTab.target
   link.rel=newTab.rel
   event.stopPropagation()
  }
  root?.addEventListener('click',openSection,true)
  return ()=>root?.removeEventListener('click',openSection,true)
 },[])
 const detail=projects.find(p=>page==='projects/'+p.slug)
 return <div className="chapters">
  <Home navigate={navigate}/>
  <section id="projects" className="chapter" tabIndex={-1}>
   <Heading number="01" title="Things I've built"/>
   <div className="quests">{projects.map((project,index)=>
    <Quest key={project.slug} project={project} index={index} navigate={navigate}/>)}</div>
  </section>
  <Experience/>
  <section id="toolkit" className="chapter" tabIndex={-1}>
   <div className="chest" data-reveal aria-hidden="true"><Sprite name="lid"/><span className="treasure">+ * +</span><Sprite name="chest"/></div>
   <Heading number="03" title="Toolkit"/>
   <Toolkit navigate={navigate}/>
  </section>
  <Achievements/>
  <Contact/>
  {detail&&<Study key={detail.slug} project={detail} close={closeStudy}/>}
 </div>
}
