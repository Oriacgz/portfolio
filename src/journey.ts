export const stops=['home','projects','experience','toolkit','achievements','contact']
export const labels=['Home','Projects','Experience','Toolkit','Awards','Contact']

export function camera(progress:number){
  const t=Math.min(1,Math.max(0,progress))
  return {descent:t*t*(3-2*t)}
}
