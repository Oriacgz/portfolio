type Player={
  playVideo():void
  pauseVideo():void
  destroy():void
  setVolume(value:number):void
}
type API={Player:new (node:HTMLElement,options:object)=>Player}
const host=window as Window & {YT?:API,onYouTubeIframeAPIReady?:()=>void}
let pending:Promise<API>|undefined
function load(){
  if(host.YT?.Player) return Promise.resolve(host.YT)
  if(!pending) pending=new Promise<API>((resolve,reject)=>{
    const script=document.createElement('script')
    script.src='https://www.youtube.com/iframe_api'
    host.onYouTubeIframeAPIReady=()=>resolve(host.YT!)
    script.onerror=()=>{pending=undefined;reject()}
    document.head.append(script)
  })
  return pending
}

export function streamCover(container:HTMLElement,track:{video:string},volume:number,
  status:(playing:boolean,message?:string)=>void,ended:()=>void){
  let player:Player|undefined
  let disposed=false,ready=false,wanted=true
  const fail=()=>{if(!disposed) status(false,'Stream unavailable. Try again or select another track.')}
  const timeout=window.setTimeout(fail,15000)
  load().then(api=>{
    if(disposed) return
    const node=document.createElement('div')
    container.replaceChildren(node)
    player=new api.Player(node,{
      host:'https://www.youtube-nocookie.com',videoId:track.video,width:'100%',height:200,
      playerVars:{playsinline:1,rel:0,origin:location.origin},
      events:{
        onReady:()=>{
          if(disposed) return
          clearTimeout(timeout)
          ready=true
          player!.setVolume(volume)
          if(wanted) player!.playVideo()
        },
        onAutoplayBlocked:()=>{if(!disposed) status(false,'Press Play to start the instrumental.')},
        onError:fail,
        onStateChange:({data}:{data:number})=>{
          if(disposed) return
          if(data===1) { player!.setVolume(volume); status(true) }
          if(data===2) status(false)
          if(data===0) ended()
        }
      }
    })
  }).catch(fail)
  return {
    volume(value:number){volume=value;if(ready) player!.setVolume(volume)},
    pause(){wanted=false;if(ready) player!.pauseVideo()},
    play(){wanted=true;if(ready) { player!.setVolume(volume); player!.playVideo() } return ready},
    close(){disposed=true;clearTimeout(timeout);player?.destroy();container.replaceChildren()}
  }
}
