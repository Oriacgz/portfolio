import { projects } from './content'

export const stops=['home','about','experience','skills',...projects.map((p,i)=>i?'work-'+p.slug:'work'),'contact']
export function camera(progress:number){
  const t=Math.min(1,Math.max(0,progress))
  return {descent:t*t*(3-2*t)}
}
