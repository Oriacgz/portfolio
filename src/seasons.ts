import {useEffect, useMemo, useState} from 'react'

const defaults = {
  place:11, sky:0x96c6ef, foliage:0x76a658, lake:0x337f8a, ground:0x8ca758,
  festive:0, snow:0, cover:0, ice:0, rain:0, showers:0, clouds:0, fog:0,
  wind:.7, petals:0, leaves:0, grass:0, flowers:0, insects:0, bare:0
}
export type Season = typeof defaults
const month = (name:string, values:Partial<Season>)=>({name, scene:{...defaults,...values}})

export const months = [
  month('January',{sky:0x9eb7dc, snow:1, cover:1, ice:.96, fog:.25, wind:1.4, clouds:.32}),
  month('February',{sky:0xc6bfd4, snow:.23, cover:.57, ice:.48, fog:.17, ground:0x837e78, foliage:0x558289}),
  month('March',{sky:0xf2c6d4, petals:.66, foliage:0xffb2c9, ground:0x8c9c69, flowers:.38, grass:.34}),
  month('April',{sky:0x82d9ee, foliage:0x94cb62, grass:.68, flowers:1, insects:.8, wind:.56}),
  month('May',{sky:0xffd287, foliage:0xa6ae48, ground:0xefbd57, lake:0x329697, grass:1, insects:1, wind:.46}),
  month('June',{insects:.65,sky:0x799aaa, rain:.46, showers:.48, clouds:.5, ground:0x5c7442, grass:.7, wind:1.1}),
  month('July',{sky:0x596681, rain:1, clouds:.96, fog:.56, lake:0x385873, foliage:0x418375, ground:0x3c6454, grass:.55, wind:1.65}),
  month('August',{sky:0x83afb3, rain:.55, showers:.76, clouds:.72, fog:.29, foliage:0x58b069, ground:0x488942, grass:1}),
  month('September',{sky:0x9fdbe2, rain:.34, showers:1, clouds:.27, fog:.12, foliage:0xa5b548, lake:0x4297a6, grass:.62}),
  month('October',{sky:0xf2be8c, leaves:.7, foliage:0xe47831, ground:0xd69340, lake:0x446e86, wind:1.22, grass:.4}),
  month('November',{sky:0xadadba, leaves:.18, foliage:0x956244, ground:0x946a50, bare:1, fog:.87, clouds:.44, wind:.46}),
  month('December',{festive:1,sky:0x889fd4, snow:.58, cover:1, ice:.14, wind:1, fog:.09})
].map((item,place)=>({...item,scene:{...item.scene,place}}))

export const weatherOptions = [
  {name:'Seasonal weather', values:{}},
  {name:'Clear', values:{clouds:0,fog:0}},
  {name:'Snow', values:{snow:.88,clouds:.3,fog:.16}},
  {name:'Rain', values:{rain:.83,clouds:.76,fog:.25}},
  {name:'Fog', values:{fog:.98,clouds:.48}}
]

export function useCalendar(paused:boolean,monthIndex:number,weather:number) {
  const [local,setLocal]=useState(()=>new Date().getMonth())
  const selected=useMemo(()=>{
    const base=months[monthIndex<0?local:monthIndex]
    if(!weather) return base
    const scene={...base.scene,snow:0,rain:0,showers:0,...weatherOptions[weather].values}
    return {name:base.name,scene}
  },[local,monthIndex,weather])
  const [scene,setScene]=useState(selected.scene)
  useEffect(()=>{
    function refresh(){ setLocal(new Date().getMonth()) }
    const timer=setInterval(refresh,30000)
    document.addEventListener('visibilitychange',refresh)
    return ()=>{
      clearInterval(timer)
      document.removeEventListener('visibilitychange',refresh)
    }
  },[])
  useEffect(()=>{
    if(paused || scene===selected.scene) {
      setScene(selected.scene)
      return
    }
    // Capture the current blend so a second selection can interrupt smoothly.
    const start=performance.now()
    const timer=setInterval(()=>{
      const t=Math.min(1,(performance.now()-start)/6000)
      if(t===1) {
        setScene(selected.scene)
        clearInterval(timer)
        return
      }
      const result={...scene}
      const ease=t*t*(3-2*t)
      for(const key of Object.keys(scene) as (keyof Season)[]) {
        const from=scene[key], to=selected.scene[key]
        if(key==='place') result.place=to
        else if(key==='sky'||key==='foliage'||key==='lake'||key==='ground') {
          result[key]=0
          for(const shift of [0,8,16]) {
            const a=(from>>shift)&255, b=(to>>shift)&255
            result[key]|=Math.round(a+(b-a)*ease)<<shift
          }
        } else result[key]=from+(to-from)*ease
      }
      setScene(result)
    },60)
    return ()=>clearInterval(timer)
  },[selected,paused])
  return {scene,name:selected.name}
}
