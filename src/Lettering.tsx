import { createContext, memo, useContext, useMemo } from 'react'
import type { Season } from './seasons'

const faces={
 snow:['bold 23px Georgia, serif','###','white','#b3dcff'],
 blossom:['italic bold 24px Georgia, serif','###','#fff7ee','#ffbad2'],
 sun:['900 21px Arial Black, sans-serif','###','#fffde6','#ffcd76'],
 rain:['italic bold 23px Arial, sans-serif','/#/','#ecffff','#8cd9ff'],
 autumn:['bold 25px Times New Roman, serif','###','#fff1cc','#ffab75'],
 fog:['bold 22px Trebuchet MS, sans-serif','###','#fffaff','#cec4ed']
}
export function faceFor(s:Season):keyof typeof faces {
 if(s.snow) return 'snow'
 if(s.rain) return 'rain'
 if(s.fog>.7) return 'fog'
 if(s.petals||s.flowers) return 'blossom'
 if(s.leaves) return 'autumn'
 return 'sun'
}
export const Face=createContext<keyof typeof faces>('snow')

// Sample a small type mask once per face. Only ASCII text reaches the page.
function typeset(text:string,face:keyof typeof faces){
 const [font,ink,top,bottom]=faces[face]
 const mask=document.createElement('canvas')
 mask.height=36
 const pen=mask.getContext('2d')!
 pen.font=font
 const width=Math.ceil(pen.measureText(text).width)+16
 mask.width=width
 pen.font=font
 pen.fillText(text,6,26)
 const pixels=pen.getImageData(0,0,width,36).data
 const lines:string[]=[]
 let left=width,right=0
 for(let y=0;y<36;y++){
  let row=''
  for(let x=0;x<width;x++){
   if(pixels[(width*y+x)*4+3]>92){
    row+=ink[(x+y)%ink.length]
    left=Math.min(left,x)
    right=Math.max(right,x)
   }else row+=' '
  }
  lines.push(row)
 }
 const first=lines.findIndex(line=>line.trim())
 if(first<0)return null
 while(!lines.at(-1)?.trim()) lines.pop()
 return {cols:right-left+1,lines:lines.slice(first).map((line,i,rows)=>
  <span key={i} style={{color:'color-mix(in srgb,'+top+' '+Math.round(100-96*i/rows.length)+'%,color-mix(in srgb,var(--glow) 74%,'+bottom+'))'}}>
   {line.slice(left,right+1)}
  </span>)}
}

export const Lettering=memo(function Lettering({text}:{text:string}){
 const face=useContext(Face)
 const rows=useMemo(()=>typeset(text,face),[text,face])
 return rows?<><span className="reader">{text}</span>
  <span className="letters" data-face={face} style={{fontSize:'min(var(--size),'+(159/rows.cols)+'cqw)'}} aria-hidden="true">{rows.lines}</span></>:text
})
