import { Lettering } from './Lettering'
import { useEffect, useRef, useState } from 'react'
import { about } from './content'
import { audioUrls, tracks } from './tracks'

// Keep fine control near silence while retaining full range.
const gain=(percent:number)=>(percent/100)**2
const hasMusic=audioUrls.some(Boolean)
const bars=[3,6,4,8,5,9,4,6,3]
const icons={
  volume:['    #  # ','   ##   #','##### # #','##### # #','##### # #','   ##   #','    #  # '],
  previous:['#      ##','#    ####','#  ######','#########','#  ######','#    ####','#      ##'],
  play:['  ##','  ####','  ######','  #######','  ######','  ####','  ##'],
  pause:Array(7).fill('  ##  ##'),
  next:['##      #','####    #','######  #','#########','######  #','####    #','##      #']
}
function Pixel({rows}:{rows:string[]}){
  return <span className="pixel" aria-hidden="true">{rows.map((row,j)=>
    <span key={j}>{Array.from(row,(ch,i)=><i key={i}>{ch}</i>)}</span>)}</span>
}

export function Radio({sky,index,setIndex,onEnter}:{onEnter:()=>void,sky:number,index:number,setIndex:(i:number)=>void}) {
  const entrance=useRef<HTMLDialogElement>(null)
  const player=useRef<HTMLAudioElement>(null)
  const [playing,setPlaying]=useState(false)
  const [error,setError]=useState('')
  const [open,setOpen]=useState(false)
  const [expanded,setExpanded]=useState(false)
  const details=useRef<HTMLButtonElement>(null)
  const volume=useRef(10)
  const [level,setLevel]=useState(10)
  const radio=useRef<HTMLDivElement>(null)
  const toggle=useRef<HTMLButtonElement>(null)
  const track=tracks[index]
  const accent=[16,8,0].map(shift=>Math.round(80+((sky>>shift)&255)*.49+((track.tint>>shift)&255)*.24))
  function minimize(){
    setExpanded(false)
    setOpen(false)
  }

  useEffect(()=>{
    entrance.current?.showModal()
  },[])

  useEffect(()=>{
    if(!open && !expanded) return
    function outside(event:PointerEvent) {
      if(!radio.current?.contains(event.target as Node)) minimize()
    }
    document.addEventListener('pointerdown',outside)
    return ()=>document.removeEventListener('pointerdown',outside)
  },[open,expanded])

  function select(next:number) {
    const audio=player.current!
    setError('')
    audio.pause()
    setPlaying(false)
    setIndex(next)
    const file=audioUrls[next]
    if(file){
      if(audio.getAttribute('src')!==file) audio.src=file
      audio.volume=gain(volume.current)
      void audio.play().catch(e=>{
        if(e.name!=='AbortError'){
          setError('File unavailable. Choose another instrumental.')

        }
      })
    } else {
      setError('Instrumental audio is not available yet.')
    }
  }
  function pause(){
    player.current?.pause()
    setPlaying(false)
  }
  function enter(music:boolean){
    entrance.current?.close()
    onEnter()
    if(music) select(index)
  }
  function step(direction:number) {
    const available=audioUrls.some(Boolean)
    for(let n=1;n<=tracks.length;n++){
      const next=(index+direction*n+tracks.length)%tracks.length
      if(!available || audioUrls[next]) return select(next)
    }
  }
  return <>
    <dialog ref={entrance} className="entrance" aria-labelledby="welcome" onCancel={()=>enter(false)}>
      <div className="stars" aria-hidden="true">. + . * . + .</div>
      <h2 id="welcome"><Lettering text={about.name}/></h2>
      <p>Somewhere between seasons</p>
      <div className="entry-actions">
        {hasMusic&&<button disabled={!audioUrls[index]} onClick={()=>enter(true)}>Enter with music</button>}
        <button onClick={()=>enter(false)}>Enter silently</button>
      </div>
      {hasMusic&&<small>{track.title} / Instrumental</small>}
    </dialog>
    <audio ref={player} preload="none" onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onEnded={()=>step(1)}/>
    {hasMusic&&<div className="radio" data-expanded={expanded} role="group" aria-label="Music player"
      style={{color:"color-mix(in srgb,var(--glow) 65%,rgb("+accent.join(",")+"))"}} ref={radio}
      onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget)) minimize()}}
      onKeyDown={event=>{
        if(event.key==='Escape' && (open||expanded)){
          event.stopPropagation()
          if(open){
            setOpen(false)
            toggle.current?.focus()
          }else{
            minimize()
            details.current?.focus()
          }
        }
      }}>
      <div className="now-playing">
        <button className="track-details" ref={details} aria-expanded={expanded}
          aria-label={track.title+(expanded?', hide controls':', show controls')}
          onClick={()=>expanded?minimize():setExpanded(true)}/>
        {playing && <span className="wave" aria-hidden="true">
          {bars.map((height,i)=><span key={i} style={{animationDelay:-i*.27+'s'}}>{'#'.repeat(height)}</span>)}
        </span>}
        <span aria-live="polite" title={track.title}>{track.title}</span>
      </div>
      <div className="transport">
        <button aria-label="Previous track" onClick={()=>step(-1)}><Pixel rows={icons.previous}/></button>
        <button id="radio-play" aria-label={playing?'Pause':'Play'} onClick={()=>playing?pause():select(index)}>
          <Pixel rows={playing?icons.pause:icons.play}/>
        </button>
        <button aria-label="Next track" onClick={()=>step(1)}><Pixel rows={icons.next}/></button>
        <button ref={toggle} aria-label="Volume" aria-expanded={open} aria-controls="music-level"
          onClick={()=>setOpen(!open)}><Pixel rows={icons.volume}/></button>
      </div>
      <label id="music-level" hidden={!open}>
        <input aria-label="Music volume" type="range" value={level} onChange={event=>{
          const value=+event.target.value
          volume.current=value
          setLevel(value)
          player.current!.volume=gain(value)
        }}/>
        <output>{level}%</output>
      </label>
      {error && <small role="status">{error}</small>}
    </div>}
  </>
}
