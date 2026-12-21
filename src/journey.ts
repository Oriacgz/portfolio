export const stops=[
  {id:'home',title:'Apoorva Puranik',at:0},
  {id:'about',title:'About me',at:.86}
]
export function camera(progress:number){
  const t=Math.min(1,Math.max(0,(progress-.08)/.78))
  return {descent:t*t*(3-2*t)}
}
