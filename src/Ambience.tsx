import type { Season } from './seasons'
import { useEffect, useRef, useState } from 'react'
import { createAmbience } from './natureAudio'

export function Ambience({progress,season}:{progress:number,season:Season}) {
  const engine = useRef<ReturnType<typeof createAmbience> | null>(null)
  const [enabled,setEnabled] = useState(false)
  const [level,setLevel] = useState(10)
  const [error,setError] = useState(false)
  useEffect(()=>()=>{ void engine.current?.close() },[])
  useEffect(()=>{ engine.current?.move(progress,season) },[progress,season])
  useEffect(()=>{ engine.current?.volume(enabled ? level/100 : 0) },[enabled,level])

  async function toggle() {
    if(enabled) {
      setEnabled(false)
      return
    }
    try {
      engine.current ??= createAmbience()
      engine.current.move(progress,season)
      await engine.current.start()
      setError(false)
      setEnabled(true)
    } catch {
      setError(true)
    }
  }

  return <>
    <div className="radio-row">
      <button aria-pressed={enabled} onClick={toggle}>{enabled?'[x]':'[ ]'} Nature</button>
      <input aria-label="Nature volume" type="range" value={level} onChange={e=>setLevel(+e.target.value)}/>
    </div>
    {error && <small role="alert">Audio unavailable. Try enabling sound again.</small>}
  </>
}

