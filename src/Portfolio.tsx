import { useState } from 'react'
import { about, projects, skills } from './content'

function Resume() {
  return <a href={about.resume} download>Download resume [v]</a>
}

function Inventory() {
  const [selected,select]=useState(skills[0])
  return <>
    <h2>Skills inventory</h2>
    {[...new Set(skills.map(skill=>skill.group))].map(group=><div className="inventory" key={group}>
      <p><b>$</b> {group}</p>
      {skills.filter(skill=>skill.group===group).map(skill=>
        <button key={skill.name} aria-pressed={selected===skill} onClick={()=>select(skill)}>
          <b aria-hidden="true">{skill.icon}</b> {skill.name}
        </button>)}
    </div>)}
    <p aria-live="polite" className="example">{selected.example}</p>
  </>
}

function Contact() {
  const [status,setStatus]=useState('')
  const links=about.links.filter(link=>link.href)
  async function copy() {
    try {
      await navigator.clipboard.writeText(about.email)
      setStatus('Copied')
    } catch {
      setStatus('Select the address above to copy it manually.')
    }
  }
  return <>
    <h2>Contact</h2>
    {about.email && <p><a href={'mailto:'+about.email}>{about.email}</a> <button onClick={copy}>Copy email</button></p>}
    <p role="status">{status}</p>
    {links.map(link=><p key={link.label}><a href={link.href} target="_blank" rel="noreferrer">{link.label} [ / ]</a></p>)}
    {!about.email && !links.length && <p>Contact details pending.</p>}
    <Resume/>
  </>
}

type Visit = (command:string)=>void

function Prompt({visit}:{visit:Visit}) {
  const [reply,answer]=useState('')
  const [note,unfold]=useState(false)
  return <form className="prompt" onSubmit={event=>{
    event.preventDefault()
    const input=event.currentTarget.elements.namedItem('command') as HTMLInputElement
    const cmd=input.value.trim().toLowerCase()
    input.value=''
    unfold(cmd==='note')
    answer('')
    if(['about','projects','skills','contact'].includes(cmd)) {
      location.hash=cmd==='projects'?'work':cmd
    } else if(['winter','rain','sunset','sit'].includes(cmd)) visit(cmd)
    else if(cmd==='music') {
      document.getElementById('radio-play')?.focus({preventScroll:true})
    } else if(cmd==='help') answer('about / projects / skills / contact / music / winter / rain / sunset / sit / clear. A folded note is tucked under the keys.')
    else if(cmd && cmd!=='clear' && cmd!=='note') answer('Unknown command. Try help.')
    requestAnimationFrame(()=>input.scrollIntoView({block:'nearest'}))
  }}>
    <div role="status">{note?<p className="letter">I left my footprints by the lake. By morning the snow will have kept my secret.</p>:reply}</div>
    <label><b>$</b> <input name="command" aria-label="Terminal command" placeholder="Type help" autoComplete="off" spellCheck={false} maxLength={32}/></label>
    <button type="submit">Run</button>
  </form>
}

export function Portfolio({page,close,visit}:{page:string,close:()=>void,visit:Visit}) {
  const [step,setStep]=useState(0)
  const project=projects.find(item=>page==='work/'+item.slug)
  return <>
    <div className="bar"><span>~/{page}.txt</span><button aria-label="Close panel" onClick={close}>[x]</button></div>
    <div className="screen">
      {page==='about' && <>
        <p><b>$</b> whoami</p>
        <h2>{about.name || about.role}{about.name && <small> / {about.role}</small>}</h2>
        {about.intro.map(line=><p key={line} className="out">{line}</p>)}
        <details><summary>Journal</summary>
          {about.journal.filter(entry=>entry.text).map(entry=><p key={entry.title}><b>{entry.title}</b> {entry.text}</p>)}
        </details>
        <Resume/>
      </>}
      {page==='skills' && <Inventory/>}
      {page==='contact' && <Contact/>}
      {page==='work' && <>
        <h2>Selected work</h2>
        {projects.map(item=><a className="project" key={item.slug} href={'#work/'+item.slug}>
          <b>{item.icon}</b> {item.name} &gt;<small>{item.summary}</small>
        </a>)}
      </>}
      {project && <>
        <a href="#work">&lt; All work</a>
        <h2>{project.name}</h2>
        <p>{project.summary}</p>
        <div className="diagram">
          <small>Example workflow</small>
          <p aria-live="polite">[{'#'.repeat(step+1)}{'.'.repeat(project.steps.length-step-1)}] {project.steps[step]}</p>
          <button onClick={()=>setStep((step+1)%project.steps.length)}>
            {step===project.steps.length-1?'Restart':'Next step >'}
          </button>
        </div>
        <p><b>Problem</b> {project.problem}</p>
        <p><b>Contribution</b> {project.contribution}</p>
        <p><b>Challenge</b> {project.challenge}</p>
        <p><b>Outcome</b> {project.outcome}</p>
        <p>{project.tools}</p>

        {project.source && <a href={project.source} target="_blank" rel="noreferrer">GitHub</a>}
      </>}
      <div className="links">{['about','skills','work','contact'].filter(id=>id!==page).map(id=>
        <a key={id} href={'#'+id}>{id}/</a>)}</div>
      <Prompt visit={visit}/>
    </div>
  </>
}
