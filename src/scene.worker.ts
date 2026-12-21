import { renderer, type Command } from './renderer'

let handle:ReturnType<typeof renderer>
self.onmessage=({data}:MessageEvent<Command>)=>{
  if(data.type==='init'){
    handle=renderer(data.canvas,notice=>self.postMessage(notice))
    return
  }
  handle(data)
  if(data.type==='frame') self.postMessage({kind:'ready'})
}
