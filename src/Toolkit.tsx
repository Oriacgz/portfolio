import { useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from 'react'
import { inventory, projects, skills, type Skill } from './content'

import { layers } from './marks'

const symbols={
 people:'     ###/ ##  ###  ##/ ##  ###  ##/    #####/### ##### ###/### ##### ###',
 lid:'  ###########/ ##         ##/ ##=========##/ #############',
 chest:' #############/ #    ###    #/ ##===###===##/ #           #/ #############'
}
export function Sprite({name}:{name:Skill|keyof typeof symbols|'mail'|'trophy'|'cap'|'seal'}){
 if(name==='people'||name==='lid'||name==='chest'){
  return <span className="sprite" aria-hidden="true"><span>{symbols[name].split('/').join('\n')}</span></span>
 }
 return <span className="sprite" aria-hidden="true"><span className="fine-mark">
  {layers(name).map((layer,i)=><i key={i}>{layer}</i>)}
 </span></span>
}

type Props={navigate:(event:MouseEvent<HTMLAnchorElement>)=>void}
export function Toolkit({navigate}:Props){
 const [active,select]=useState<Skill>('Rust')
 const root=useRef<HTMLDivElement>(null)
 const [detail,slug]=skills[active]
 const project=projects.find(p=>p.slug===slug)
 function move(event:KeyboardEvent<HTMLButtonElement>){
  const keys=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End']
  if(!keys.includes(event.key))return
  event.preventDefault()
  const buttons=Array.from(root.current!.querySelectorAll('button'))
  const i=buttons.indexOf(event.currentTarget)
  const {key}=event
  let next=key==='Home'?0:key==='End'?buttons.length-1:key==='ArrowLeft'?i-1:key==='ArrowRight'?i+1:i
  if(key==='ArrowUp'||key==='ArrowDown'){
   const rect=event.currentTarget.getBoundingClientRect()
   let best=Infinity
   buttons.forEach((button,j)=>{
    const box=button.getBoundingClientRect()
    const dy=(box.y-rect.y)*(key==='ArrowUp'?-1:1)
    const score=dy*10+Math.abs(box.x-rect.x)
    if(dy>1&&score<best){best=score;next=j}
   })
  }
  const button=buttons[next]
  if(!button)return
  button.focus({preventScroll:true})
  button.scrollIntoView({behavior:'instant',block:'nearest'})
 }
 return <div className="inventory panel" data-reveal>
  <div className="rack" ref={root} role="toolbar" aria-label="Tools. Use arrow keys to select an item.">
   {inventory.map(([group,names])=><div key={group} className="shelf" role="group" aria-label={group}>
    <small>{group}</small>
    <div className="slots">{names.map((name,i)=>
      <button key={name} className="slot" style={{'--order':i} as CSSProperties} aria-pressed={active===name}
        tabIndex={active===name?0:-1} onFocus={()=>select(name)} onClick={()=>select(name)} onKeyDown={move}>
       <Sprite name={name}/><span>{name}</span>
      </button>)}</div>
   </div>)}
  </div>
  <div className="inspector">
   <div className="loot" key={active} data-tool={active}><Sprite name={active}/></div>
   <div><small>Selected item</small><h3>{active}</h3>
    <p aria-live="polite">{detail}</p>
    {project&&<a className="related" href={'#projects/'+project.slug} onClick={navigate}>{project.name} case study</a>}
   </div>
  </div>
 </div>
}
