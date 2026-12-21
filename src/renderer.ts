import { createLandscape, type SceneState, type CatState, type Notice, type Input } from './landscape'

export type Frame={time:number,progress:number,now:number,musicTime:number,cat:CatState}
export type Command=
 | {type:'init',canvas:OffscreenCanvas}
 | {type:'size',width:number,height:number,state:SceneState}
 | {type:'state',state:SceneState}
 | {type:'frame',frame:Frame}
 | {type:'input',input:Input}

// Both paths share exactly the same grid, glyph masks and interactions.
export function renderer(canvas:HTMLCanvasElement|OffscreenCanvas,notify:(message:Notice)=>void){
 let state:SceneState
 let scene:ReturnType<typeof createLandscape>
 return (message:Exclude<Command,{type:'init'}>)=>{
   switch(message.type){
     case 'size':
       state=message.state
       scene=createLandscape(canvas,message.width,message.height,()=>state,notify)
       break
     case 'state':state=message.state;break
     case 'input':scene.input(message.input);break
     case 'frame':{
       const f=message.frame
       scene.draw(f.time,f.progress,f.cat,f.now,f.musicTime)
     }
   }
 }
}
