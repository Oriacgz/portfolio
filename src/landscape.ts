import { createTabby } from './tabby'
import { createDeer } from './deer'
import { makePlace } from './places'
import { hourAt,lighting } from './lighting'
import type { Season } from './seasons'
import { camera } from './journey'
const {sin,floor,abs,min,max} = Math
const clamp = (v:number) => min(1,max(0,v))

// Packed RGB keeps the animation loop free of per-cell color objects.
function mix(a:number,b:number,t:number) {
  if(t<=0) return a
  if(t>=1) return b
  const f=t
  const r = (a>>16)*(1-f)+(b>>16)*f
  const g = ((a>>8)&255)*(1-f)+((b>>8)&255)*f
  const blue = (a&255)*(1-f)+(b&255)*f
  return (r<<16)|(g<<8)|floor(blue)
}

// Precompute the exact channel blends for both layers of a glyph.
function channel(target:number,weight:number,shift:number){
  return Int32Array.from({length:256},(_,i)=>
    (floor(i*(1-weight)+target*weight)<<shift) | (shift===16?0xff000000:0))
}
const paperR=channel(7,.16,0),paperG=channel(19,.16,8),paperB=channel(38,.16,16)
const inkR=channel(255,.14,0),inkG=channel(255,.14,8),inkB=channel(255,.14,16)

function glyphMasks() {
  const chars = '.:~+=*#%@/\\^|,-'
  const page=typeof document==='undefined'?new OffscreenCanvas(1,1):document.createElement('canvas')
  page.width = chars.length*4
  page.height = 6
  const pen = page.getContext('2d')!
  pen.font = 'bold 7px monospace'
  for(let i=0;i<chars.length;i++) pen.fillText(chars[i],i*4,5)
  const alpha = pen.getImageData(0,0,page.width,6).data
  return Array.from(chars,(_,i)=>{
    const bits:number[]=[]
    for(let y=0;y<6;y++) for(let x=0;x<4;x++) {
      if(alpha[(y*page.width+i*4+x)*4+3]>75) bits.push(y*4+x)
    }
    return bits
  })
}

export type SceneState={scenic:boolean,season:Season,paused:boolean,tint:number,hour:number}
export type CatState={awake:number,purr:number,meal:number}
export type Input={kind:'move'|'tap'|'leave'|'pine'|'lake',u:number,v:number}
export type Notice={kind:'peak'}|{kind:'cursor',title:string}|{
  kind:'cat',hidden:boolean,left:number,top:number,width:number,height:number
}

export function createLandscape(canvas:HTMLCanvasElement|OffscreenCanvas,
  width:number,height:number,controls:()=>SceneState,notify:(message:Notice)=>void) {
  const ctx = canvas.getContext('2d',{alpha:false})!
  const aspect = width/height
  const portrait=clamp((.95-aspect)/.5)
  const cols = min(floor(Math.sqrt(155000*aspect*1.35)),max(150+floor(34*portrait),Math.round(width*(.37+.08*portrait))))
  const rows = Math.round(cols/aspect/1.35)
  const shore = floor(rows*.735)
  const stride = canvas.width = cols*4
  canvas.height = rows*6
  const lift=floor(rows*(.55-.12*portrait))
  // Store world rows rather than screen rows. Panning changes only the
  // source rectangle; it does not invalidate every visible glyph.
  const frame = ctx.createImageData(stride,(rows+lift)*6)
  const pixels = new Uint32Array(frame.data.buffer)
  const masks = glyphMasks().map(bits=>bits.map(bit=>floor(bit/4)*stride+bit%4))
  const count = cols*rows
  // Retain the raster between frames. The visible area is still presented
  // each frame, so the independently animated animals never leave trails.
  const painted=new Uint32Array((rows+lift)*cols).fill(0xffffffff)
  // Direct-mapped cache of repeated terrain colors. Verify the full key
  // on every hit; collisions only cost a recalculation.
  const sourceColors=new Int32Array(16384)
  const litColors=new Uint32Array(sourceColors.length)
  const stoneColors=new Uint32Array(count)
  const waterSin=Float64Array.from({length:cols},(_,x)=>sin(x*.072))
  const waterCos=Float64Array.from({length:cols},(_,x)=>Math.cos(x*.072))
  const shadow=new Float64Array(cols)
  const forestColors=new Uint32Array(count)
  const frontColors=new Uint32Array(count)
  let previousSeason:Season|undefined
  const terrain = new Uint32Array(count)
  const forest = new Uint32Array(count)
  const foreground = new Uint32Array(count)
  const banks=new Uint32Array(cols)
  const slopes=new Int8Array(count)
  const symbols = new Uint8Array(count)
  const field = new Uint32Array(count)
  let seed = 217
  function random() {
    seed=seed*16807%2147483647
    return seed/2147483647
  }
  const noiseMap = Float32Array.from({length:65536},random)
  function noise(x:number,y:number) {
    const i=floor(x), j=floor(y)
    const u=x-i,v=y-j
    const a=(j*256+i)&65535
    const top=noiseMap[a]*(1-u)+noiseMap[(a+1)&65535]*u
    const bottom=noiseMap[(a+256)&65535]*(1-u)+noiseMap[(a+257)&65535]*u
    return top*(1-v)+bottom*v
  }

  // Broken ridgelines and slanting bands of snow on the sunlit faces.
  const peaks = [[0,.14,.86],[.25,.31,1.13],[.39,.29,1.5],[.536,.113,1.27],
    [.67,.235,1.28],[.83,.21,1.25],[1,.095,1.2]]
  for(let col=0;col<cols;col++) {
    const x=col/cols+(.51-col/cols)*.48*portrait
    const crags=.065*(noise(x*29,0)-.5)+.029*(noise(x*94,1)-.5)+.012*(random()-.5)
    const edge=abs(col/cols-.51)*2
    const foothill=.663-edge**1.5*.4+noise(x*25,3)*.034
    for(let row=0;row<=shore;row++) {
      const i=row*cols+col
      const y=row/rows
      const n=random()
      symbols[i]=floor(3+n*6)
      const warped=x+.19*y+.066*(noise(x*9,y*8)-.5)+.018*noise(x*48,y*23)
      let ridge=1, summit=0
      for(const [px,py,slope] of peaks) {
        const altitude=py+abs(warped-px)*slope*min(1,aspect+.25)
        if(altitude<ridge) {ridge=altitude; summit=px}
      }
      ridge+=crags
      ridge+=portrait*(.23-.32*ridge)
      if(y<ridge) continue
      const depth=y-ridge
      const dx=warped-summit
      const cut=dx+(dx<0 ? .72 : -.63)*(y-ridge*.34)+.033*noise(x*24,y*16)
      const facet=noise(cut*23,y*4)*.54+noise(cut*73,y*12)*.3+noise(x*140,y*90)*.16
      const sun=.17*clamp(.5-dx*30)
      const ice=clamp((facet+sun-depth*.95-.46)*7)
      const stone=mix(0x34537d,0x8cb0cf,facet+sun)
      const snow=mix(0x99bada,0xfff3ea,facet*.52+sun*2.4)
      let color=mix(stone,snow,ice)
      color=mix(color,0xc3d6e7,(y-.25)*1.85)
      if(y>foothill-random()*.028) {
        color=mix(0x416888,0xa6c4d5,(y-foothill)*3+(.95-edge)*.52+n*.15)
        symbols[i]=11
      } else symbols[i]=n<.48?(dx<0?9:10):floor(n*8)
      slopes[i]=Math.round((noise(cut*23+.04,y*4)-noise(cut*23-.04,y*4))*1000)
      terrain[i]=color
    }
  }

  function pine(layer:Uint32Array,x:number,y:number,h:number,near:boolean) {
    const dark=near?0x10283e:0x294962
    const green=near?0x285165:0x476b80
    const radius=h*(.12+random()*.11)*1.35
    function dot(px:number,py:number,color:number) {
      if(px>=0 && px<cols && py>=0 && py<rows) layer[floor(py)*cols+floor(px)]=color
    }
    for(let j=0;j<h;j++) {
      dot(x,y-j,0x293044)
      if(h>75) dot(x+1,y-j,0x42394a)
    }
    for(let j=h*.88;j>0;j-=max(1,h*.022)) {
      for(const side of [-1,1]) {
        const length=radius*(j/h)**.72*(.38+random()*.81)
        const rise=random()*.38
        for(let k=0;k<=length;k++) {
          const px=x+side*k
          const py=y-h+j+k*.43-rise*k*k/max(1,length)+random()*1.8
          const tips=random()*max(1,h*.052)
          for(let l=0;l<=tips;l++) {
            const tint=mix(dark,green,random()*.8)
            dot(px,py-l,l>tips*.61 && sin(j*.49+k*.3)>.02 && random()>.22?mix(0x7294b6,0xe4edfa,random()):tint)
          }
        }
      }
    }
  }
  for(let depth=0;depth<2;depth++) {
    for(let i=0;i<cols;i++) {
      const x=random()
      const edge=abs(x-.51)*2
      if(edge<.09+depth*.18) continue
      const height=rows*(1-.34*portrait)*(.025+edge*(.08+random()*.29))
      pine(forest,x*cols,shore-depth*rows*.025,height,false)
    }
  }
  for(const side of [0,1]) {
    for(let i=0;i<10;i++) {
      const offset=i===0 ? .105 : random()*.25
      pine(foreground,abs(side-offset)*cols,rows*(.94-offset*.49-.045*portrait),
        rows*(1-.4*portrait)*(.97-offset*2.8)*(i===0 ? 1.06 : .29+random()*.46),true)
    }
    const bankWidth=cols*(.36+.11*portrait)
    for(let j=0;j<bankWidth;j++) {
      const x=side?cols-1-j:j
      const t=j/bankWidth
      const alpineBank=.846+.18*t*t+.04*noise(j*.043,side)
      // Give the animals level ground before the bank curves down to the water.
      const phoneBank=.813+.2*t**2.7+.013*noise(t*6,side)+.008*noise(t*23,side)
      const bank=floor(rows*(alpineBank+(phoneBank-alpineBank)*portrait))
      banks[x]=bank
      for(let y=bank;y<rows;y++) {
        foreground[y*cols+x]=mix(0xd6e5f6,0x395678,(y-bank)/rows*7+random()*.14)
      }
    }
  }


  // One wrapping cloud field spans the sky and the gaps between ridges.
  // Adjacent diagonals reuse fog phases. Test the exact angle before
  // reusing its wave to preserve rounding at channel boundaries.
  const phaseKeys=new Float64Array(2*cols+5*(lift+rows)).fill(NaN)
  const waves=new Float64Array(phaseKeys.length)
  const horizontal=new Float64Array(cols)
  const sky=new Uint32Array((lift+shore+1)*cols)
  const stars=new Float32Array(sky.length)
  for(let y=0;y<=lift+shore;y++){
    const v=(y-lift)/rows, altitude=clamp(-v*rows/lift)
    const air=mix(mix(0x111a36,0x6288ac,(1-altitude)**1.6),0xffddb9,v*2.7)
    for(let x=0;x<cols;x++){
      const u=x/cols,i=y*cols+x
      const sample=(q:number)=>noise(q*10,v*13)*.6+noise(q*24,v*31)*.28+noise(q*62,v*77)*.12
      const span=1-.62*portrait
      const cloud=sample(u*span)*(1-u)+sample((u-1)*span)*u
      const cover=clamp((cloud+v*.74-.56)*13)
      sky[i]=mix(air,mix(0xffebcb,0xc5bcd2,cloud*2-1),cover*(1-altitude*.55))
      if(noiseMap[(i*13+5)&65535]>.993-.01*altitude) stars[i]=(1-cover)*altitude**.6
    }
  }
  const alpine={terrain:terrain.slice(),forest:forest.slice(),foreground:foreground.slice(),
    symbols:symbols.slice(),slopes:slopes.slice()}
  const order=Uint32Array.from({length:count},(_,i)=>i)
  for(let i=count-1;i>0;i--){
    const j=floor(random()*(i+1)),tmp=order[j]
    order[j]=order[i]
    order[i]=tmp
  }
  let target:ReturnType<typeof makePlace>=alpine,place=-1,cursor=0,since=0
  function updatePlace(next:number,time:number,paused:boolean){
    if(place!==next){
      target=makePlace(next,cols,rows,shore,banks,alpine,noise,mix)
      since=place<0?time-7:time
      place=next
      cursor=0
    }
    if(cursor>=count) return
    const t=paused?1:clamp((time-since)/6)
    const end=floor(count*t*t*(3-2*t))
    while(cursor<end){
      const i=order[cursor++]
      terrain[i]=target.terrain[i]
      forest[i]=target.forest[i]
      foreground[i]=target.foreground[i]
      slopes[i]=target.slopes[i]
      symbols[i]=target.symbols[i]
    }
  }

  const drawCat=createTabby(),drawDeer=createDeer()
  const left=cols-32-max(0,floor((cols-150)*.05))
  const groundY=max(floor(rows*(.904-.052*portrait)),banks[left+5]+2)
  const deerLeft=max(1,floor(cols*.1)-11)
  const deerFeet=max(floor(rows*(.905-.052*portrait)),banks[deerLeft+19]+1)
  let lastBase=-1,lastHeight=0
  function positionCat(base:number,curled:boolean){
    const height=curled?13:24
    if(base===lastBase && height===lastHeight) return
    lastBase=base
    lastHeight=height
    notify({kind:'cat',hidden:base>=rows+height-2,left:left/cols,top:(base-height)/rows,
      width:28/cols,height:(height+1)/rows})
  }
  const overlay=new Uint32Array(count),marks=new Uint8Array(count)
  function particle(x:number,y:number,color:number,glyph:number){
    if(x<0||x>=cols||y<0||y>=rows) return
    const i=floor(y)*cols+floor(x)
    overlay[i]=color
    marks[i]=glyph
  }
  const weather=Array.from({length:floor(count/140)},()=>({x:random(),y:random(),speed:.4+random()*.6}))
  const powder=Array.from({length:95},()=>({dx:random()-.5,dy:random()}))
  let offset=0,clock=0,start=-20,tapX=0,tapY=0,burst=-10,branchX=0,branchY=0
  let cursorX=0,parallax=0,hover=-1
  function input({kind,u,v}:Input){
    if(kind==='leave'){hover=-1;cursorX=0;return}
    const x=kind==='pine'?cols*.12:kind==='lake'?cols*.53:floor(u*cols)
    const y=kind==='pine'?rows*.55:kind==='lake'?rows*.83:floor(v*rows)+offset-lift
    const i=y*cols+x
    const area=kind==='pine'||kind==='lake'?kind:foreground[i]||forest[i]?'pine':y>shore?'lake':terrain[i]?'peak':'sky'
    if(kind==='move'){
      cursorX=u-.5
      hover=area==='sky'?-1:i
      notify({kind:'cursor',title:{lake:'Make ripples',pine:'Shake branches',peak:'Open About',sky:''}[area]})
      return
    }
    if(area==='peak') notify({kind:'peak'})
    if(controls().paused) return
    if(area==='lake'){tapX=x;tapY=y;start=clock}
    if(area==='pine'){branchX=x;branchY=y;burst=clock}
  }
  const visibleSky=new Uint8Array(count)
  const weights=Float32Array.from({length:cols},(_,x)=>1+.48*sin(x*.07))
  const spectrum=[0xff827b,0xffbd71,0xffeb8c,0x7fe8aa,0x82cbff,0xb999ed]
  let song=controls().tint,previous=song,accent=song,changed=-10
  let setting=controls().hour, fromHour=0, shownHour=0, switched=-2
  function draw(time:number,progress:number,cat:CatState,now:number,musicTime:number){
    const {season,hour,tint,paused,scenic}=controls()
    const today=new Date()
    const targetHour=hour<0?hourAt(today):hour
    if(setting!==hour){
      setting=hour
      fromHour=shownHour
      switched=time
    }
    // Take the shorter arc across midnight, even if the preview is interrupted.
    const phase=paused?1:clamp((time-switched)/1.6)
    const delta=(targetHour-fromHour+36)%24-12
    shownHour=phase===1?targetHour:(fromHour+delta*phase*phase*(3-2*phase)+24)%24
    const light=lighting(shownHour,mix)
    const startTile=place===season.place ? cursor : 0
    updatePlace(season.place,time,paused)
    if(song!==tint){previous=accent;song=tint;changed=time}
    const t=paused?1:clamp((time-changed)/2)
    accent=mix(previous,song,t*t*(3-2*t))
    clock=time
    // Fade between project light washes without changing the local clock.
    const chapter=progress*8
    const near=(stop:number)=>scenic?0:clamp(1-abs(chapter-stop))
    const book=near(4),flow=near(5),aura=near(6),grove=near(7)
    const pulse=musicTime>=0 && !paused ? .5+.5*sin(musicTime*2) : 0
    offset=Math.round(lift*camera(progress).descent)
    const liftY=lift-offset
    const rain=season.rain*(1-season.showers*clamp(.55+.65*sin(time*.28)))
    const wind=season.wind*(sin(time*.68)+.4*sin(time*1.6))
    const warm=light.warmth,clear=1-season.clouds
    const beam=light.visibility*clear
    const skyTint=mix(mix(light.sky,season.sky,.46*(1-light.dark)),accent,.23*(1-light.dark))
    const cloudTint=mix(0x46546b,0x09132c,light.dark)
    const haze=mix(mix(0xd3e3ed,season.sky,.38),0x182a44,light.dark)
    const fogTint=mix(haze,0x8775ac,aura*.6)
    const lakeTint=mix(season.lake,accent,.35)
    const reflectedLight=light.sun?mix(0xfff7da,0xffa85e,warm*2):0xc8e4ff
    const direction=light.direction*clear*(light.sun ? .22 : .09)
    const drift=(time*.005%1)*cols,shift=floor(drift)
    function cloudSample(row:number,x:number){
      const col=(x+cols-shift)%cols,i=row*cols+col
      const a=sky[i],b=sky[col===0?i+cols-1:i-1]
      return mix(a,b,drift-shift)
    }
    function plant(color:number,i:number){
      const leaf=mix(0x102d30,season.foliage,(color>>16)/255*1.2+.06)
      return mix(mix(leaf,0x60493f,season.bare*.7),color,(season.cover-noiseMap[i&65535])*7+season.cover)
    }
    parallax+=(cursorX-parallax)*.18
    function refreshTile(i:number){
      stoneColors[i]=mix(terrain[i],season.foliage,(1-season.cover)*.23)
      const tree=forest[i]
      forestColors[i]=tree ? (place===11 ? plant(tree,i) : mix(plant(tree,i),tree,.46)) : 0
      frontColors[i]=foreground[i]?plant(foreground[i],i):0
    }
    if(previousSeason!==season){
      for(let i=0;i<count;i++) refreshTile(i)
      previousSeason=season
    }else{
      for(let n=startTile;n<cursor;n++) refreshTile(order[n])
    }
    // Keep the terrain and water loops separate. Water needs the complete
    // field above the shoreline as its reflection source.
    function drawTerrain(){
      for(let x=0;x<cols;x++) shadow[x]=.09+.085*sin(x/cols*14-time*.41)
      const end=min(shore+1,rows-liftY)
      for(let y=0;y<end;y++){
        const sway=wind*max(0,.84-y/rows)**2*cols*.008
        for(let x=0;x<cols;x++){
          const i=y*cols+x
          const moving=y*cols+min(cols-1,max(0,x+Math.round(sway*weights[x]+parallax*cols*.012)))
          const rock=terrain[i]
          visibleSky[i]=0
          if(foreground[moving]) field[i]=frontColors[moving]
          else if(forest[moving]) field[i]=forestColors[moving]
          else if(rock){
            const incidence=slopes[i]*direction/100
            const shade=shadow[x]-incidence
            const shaded=shade<=0?stoneColors[i]:mix(stoneColors[i],0x243c66,shade)
            field[i]=incidence>0?mix(shaded,reflectedLight,incidence):shaded
            if(place===6 && y>rows*(.235+.19*portrait+.009*sin(x*.57)) && target.terrain[i]===rock && abs(x/cols-.5)<.063+.012*y/rows+.056*portrait){
              const foam=clamp((y/rows-.65)*10)
              field[i]=mix(0x568da8,0xe0f5ff,noise(x*.34,y*.055-time*2)*.75+foam*.4)
              symbols[i]=foam>.56?5:12
            }
          }else{
            visibleSky[i]=1
            field[i]=cloudSample(lift+y,x)
          }
        }
      }
    }
    function drawWater(){
      for(let y=shore+1;y<rows-liftY;y++){
        const sway=wind*max(0,.84-y/rows)**2*cols*.008
        const wave=sin(y*1.6+time*1.8)
        const phase=y*.71+time*.88
        const a=sin(phase),b=Math.cos(phase)
        for(let x=0;x<cols;x++){
          const i=y*cols+x
          const moving=y*cols+min(cols-1,max(0,x+Math.round(sway*weights[x]+parallax*cols*.012)))
          const ripple=wave+(waterSin[x]*b+waterCos[x]*a)
          symbols[i]=ripple>0?2:4
          if(foreground[moving]){
            if(banks[x] && y>=banks[x]){
              const ground=mix(season.ground,0x162f33,noiseMap[i&65535]*.24+rain*.42+(y-banks[x])/rows*4)
              field[i]=mix(ground,foreground[moving],(season.cover-noiseMap[i&65535])*4+season.cover)
            }else field[i]=frontColors[moving]
            continue
          }
          const edge=abs(x/cols-.5)*1.28+(y-shore)/rows
          const ice=(season.ice+edge+noiseMap[i&65535]*.045-1)*12
          if(ice>=1){
            field[i]=0xa5c7de
            continue
          }
          const reflected=max(0,min(cols-1,x+floor(ripple*4)))
          const source=field[(2*shore-y)*cols+reflected]
          const shine=noise(x*.039,y*1.14+time*.63)
          let water=mix(source,lakeTint,.42+shine*.27)
          if(shine>.66) water=mix(water,0xe2f6ff,(shine-.66)*2.3)
          if(time-start<2 && abs(Math.hypot(x-tapX,3*(y-tapY))-(time-start)*cols*.14)<2) water=0xe3f8ff
          if(noiseMap[i&65535]<rain*.046 && sin(time*9+i)>.38) water=0xb9d9e9
          field[i]=ice<=0?water:mix(water,0xa5c7de,ice)
        }
      }
    }
    drawTerrain()
    drawWater()

    overlay.fill(0)
    const baseY=groundY+liftY
    positionCat(baseY,now>=cat.awake)
    if(now>=cat.awake && now>=cat.purr && baseY<rows+54){
      for(let i=0;i<4;i++){
        const age=(time*.17+i*.25)%1,size=3+floor(age*4)
        const x0=left+14+floor(age*9+sin(time*1.3+i)*1.4)
        const y0=baseY-15-floor(age*29)
        for(let j=0;j<size;j++) for(const y of [y0,y0-size+1,y0-j]){
          const x=x0+j
          if(y<liftY || y>=rows || x>=cols) continue
          const bg=mix(field[(y-liftY)*cols+x],0x071437,light.dark)
          particle(x,y,mix(bg,mix(0xfff5e8,accent,.42),min(1,age*9,(1-age)*5)),y===y0-j?9:14)
        }
      }
    }
    if(place===6 && cursor>count*.6){
      const spray=mix(0xe8faff,0x395981,light.dark)
      for(let i=0;i<cols*.68;i++){
        const age=(noiseMap[i]+time*.73)%1
        const x=cols*(.5+(noiseMap[i+513]-.5)*(.13+.13*age+.112*portrait))
        const y=shore+liftY+rows*(.012-age*(1-age)*noiseMap[i+906]*.22)
        particle(x,y,mix(spray,0x324b68,age*.86),i%4===0?5:0)
      }
    }
    if(place===8) for(let j=0;j<85;j++){
      const x=floor(cols*(j%2 ? .79 : .19)+(noiseMap[j]-.5)*cols*.23)
      const h=rows*(.04+.086*noiseMap[j+98])*(1-portrait*.5)*(1-.65*abs(noiseMap[j]-.5))
      for(let k=0;k<h;k++) particle(x+(wind*.14+noiseMap[j+14]*.4-.2)*k,shore+liftY-k,mix(0x62682c,0x142335,light.dark),12)
      particle(x+(wind*.14+noiseMap[j+14]*.4-.2)*h,shore+liftY-h,mix(0xf4d082,0x372d4a,light.dark),6)
    }
    const newYear=today.getMonth()===0 && today.getDate()===1
    const streak=(time+(newYear?2:26))%(newYear?4:31)
    if(light.stars>.4 && clear>(newYear ? .65 : .75) && rain<.04 && streak<1.45){
      for(let j=0;j<cols*.075;j++){
        const fade=clamp((1.45-streak)*4)*clamp(streak*7)
        particle(cols*(.21+streak*.29)-j,rows*(.09+streak*.16)-j*.24-offset,
          mix(skyTint,0xfff4cb,fade*(1-j/(cols*.075))),j===0?5:14)
      }
    }
    const bow=season.showers*clamp(1-rain*11)*clamp(1-light.dark*3)*clamp(time/3)
    if(bow>0) for(let x=0;x<cols;x++){
      const dx=(x/cols-.5)*aspect
      if(abs(dx)>.53) continue
      const top=liftY+rows*(.27-Math.sqrt(.53**2-dx**2)),width=max(6,rows*.046)
      for(let j=0;j<width;j++){
        const y=floor(top+j)
        if(y<0||y>=rows||(y>=liftY&&!visibleSky[(y-liftY)*cols+x])) continue
        const under=y<liftY?cloudSample(y+offset,x):field[(y-liftY)*cols+x]
        particle(x,y,mix(under,spectrum[floor(j*6/width)],bow*.47*sin(Math.PI*j/width)),2)
      }
    }
    if(season.festive>.5||newYear) for(const side of [0,1]) for(let i=0;i<45;i++){
      const x=floor(cols*abs(side-.105-.055*sin(i*2.4)*i/45))
      const y=floor(rows*(.28+.21*portrait+i*(.012-.004*portrait)))
      if(foreground[y*cols+x]) particle(x,y+liftY,mix(0x886345,newYear?0xaaffff:0xffed97,.64+.36*sin(time*2+i)),5)
    }
    if(season.cover>.4&&season.snow>0) for(let i=0;i<12;i++){
      const age=time%24-i*.52,x=floor(cols*(.24-i*.015)),y=floor(rows*(.983-i*.006))+i%2
      if(y<rows && age>=0 && age<15 && y>=banks[x])
        particle(x,y+liftY,mix(mix(field[y*cols+x],0x071437,light.dark),0x43536c,(1-age/15)*.92),6)
    }
    for(let x=0;x<cols;x++){
      if(!banks[x]) continue
      const base=banks[x]+liftY,height=floor(noiseMap[x]*rows*.05*season.grass)
      for(let j=1;j<=height;j++) particle(x+wind*j*.2,base-j,season.foliage,12)
      if(height && noiseMap[x+540]>1-season.flowers*.24) particle(x,base-height,x%2?0xffed9e:0xffbed0,5)
      if(season.bare && noiseMap[x]>.95) for(let j=0;j<rows*.095;j++){
        particle(x,base-j,0x503d38,12)
        if(j>rows*.06) particle(x+(j-rows*.06)*.54,base-j,0x503d38,10)
      }
      if(season.ice>.4 && noiseMap[x+192]>.72){
        for(let j=0;j<shore;j++) if(foreground[j*cols+x]&&!foreground[(j+1)*cols+x]){
          for(let k=1;k<rows*.035*noiseMap[x];k++) particle(x,j+k+liftY,0xadc5df,12)
          break
        }
      }
    }
    const debris=season.petals>.1?0xffc6df:season.leaves>.1?0xe28b39:season.cover>.35?0xffffff:season.foliage
    for(const f of weather){
      const x=((f.x+time*.008+wind*f.speed*.024+1)%1)*cols
      const y=((f.y+time*f.speed*.083)%1)*rows
      if(f.speed<.4+rain*.4){
        const drop=(f.y+time*f.speed*.77)%1*rows
        for(let j=0;j<3;j++) particle(x-j*.28,drop+j,0x93b9d2,9)
      }
      if(f.speed<.4+season.snow*.23) particle(x,y,0xffffff,5)
      if(f.speed<.4+(season.petals+season.leaves)*.08) particle(x+sin(time*2+y)*3,y,debris,6)
      if(f.speed<.4+season.insects*.018){
        const flutter=shore+liftY-rows*(.04+.16*f.y)+sin(time*2+x)*3
        const glow=light.dark>.35?0xffefa0:0xffcc72
        particle(x,flutter,glow,5)
        if(light.dark<.35) particle(x+1,flutter+sin(time*12),glow,10)
      }
    }
    const age=time-burst
    if(age<2) for(const mote of powder) if(age<1+mote.dy)
      particle(branchX+mote.dx*cols*(.03+age*.07),branchY+liftY+rows*(age*age*.095-mote.dy*.038),debris,5)

    function composite(){
      const fogAmount=season.fog+.18*near(3)+.22*aura
      for(let x=0;x<cols;x++) horizontal[x]=(x/cols-light.x)*aspect
      sourceColors.fill(-1)
      for(let y=0;y<rows;y++){
        const world=y+offset,depth=clamp(world/(lift+rows*.16)),blend=depth*depth*(3-2*depth)
        const cloudShade=season.clouds*(.57+.21*sin(world*.04+time*.13))
        const distance=abs(world-lift-shore)/rows
        const fog=fogAmount*clamp(1-distance*2.4)
        const reflection=.35+.14*pulse+.3*sin(world*4+time*2)
        const shimmer=sin(world*11+time*1.4)*.018
        const horizonGlow=clamp(1-abs(world-lift)/(.31*rows))**2
        const horizonTint=mix(mix(light.horizon,season.sky,.2),accent,.32)
        const wash=(book+flow+aura+grove)*(.07+.12*clamp(1-distance*1.9))
        const tone=mix(mix(0xffb65c,0x71c7ff,flow),mix(0x211940,0x88ddb4,grove),clamp(aura+grove))
        // Cloud and mountain colors often repeat across a scanline. Only
        // reuse the row lighting before applying position-dependent effects.
        let lastSky=-1,litSky=0
        const dy=(world-lift*light.y)/rows
        for(let x=0;x<cols;x++){
          const id=(world-lift)*cols+x
          const isSky=world<lift||visibleSky[id]===1
          let color=world<lift?cloudSample(world,x):field[id]
          let symbol=isSky?floor(3+noiseMap[((world*cols+x)*7)&65535]*6):symbols[id]
          const dx=horizontal[x]
          if(!isSky){
            const slot=(color^(color>>>11))&16383
            if(sourceColors[slot]!==color){
              sourceColors[slot]=color
              color=mix(color,accent,.12*((color>>8&255)/255))
              if(warm) color=mix(color,0xffb076,warm*((color>>16)/255))
              litColors[slot]=mix(color,0x071437,light.dark)
            }
            color=litColors[slot]
            if(distance<.11&&light.mist) color=mix(color,fogTint,light.mist*(1-distance/.11))
            if(world>lift+shore&&!foreground[id]){
              const glimmer=max(0,1-abs(dx+shimmer)*9)**2*reflection
              if(glimmer>0) color=mix(color,reflectedLight,glimmer*beam*(1-season.ice*.75))
            }
          }else{
            if(color!==lastSky){
              lastSky=color
              color=mix(color,accent,.12*((color>>8&255)/255))
              color=mix(color,0xffb076,warm*blend*((color>>16)/255))
              color=mix(color,0x071437,light.dark*blend)
              color=mix(color,skyTint,.76*(1-blend))
              if(horizonGlow) color=mix(color,horizonTint,horizonGlow*(.13+warm*.68))
              if(cloudShade) color=mix(color,cloudTint,cloudShade)
              litSky=color
            }else color=litSky
            const star=stars[world*cols+x]
            if(star) color=mix(color,0xf4f1ff,star*light.stars*clear*(.8+.4*sin(time*1.7+x)))
            const radius=dx*dx+dy*dy
            if(radius<.013&&beam>0){
              color=mix(color,light.sun?0xffedbd:0xc1defd,.45*beam*(1-radius/.013)**2)
              if(radius<.0011&&(light.sun||(dx-.014)**2+(dy+.009)**2>.00088)){
                color=mix(color,light.sun?0xfff3d9:0xeaf4ff,beam)
                symbol=8
              }
            }
          }
          if(wash) color=mix(color,tone,wash)
          if(hover>=0&&abs(x-hover%cols)<4&&abs(world-lift-floor(hover/cols))<3) color=mix(color,0xf0faff,.17)
          if(fog>0){
            const phase=2*x+5*world
            const angle=x*.02+time*.35+world*.05
            if(phaseKeys[phase]!==angle){
              phaseKeys[phase]=angle
              waves[phase]=.72+.16*sin(angle)
            }
            color=mix(color,fogTint,fog*waves[phase])
          }
          const mark=y*cols+x
          if(overlay[mark]){color=overlay[mark];symbol=marks[mark]}
          const cell=(symbol<<24)|color
          const tile=world*cols+x
          if(painted[tile]===cell) continue
          painted[tile]=cell
          const r=color>>16,g=(color>>8)&255,b=color&255
          const base=world*6*stride+x*4
          const paper=paperR[r]|paperG[g]|paperB[b]
          const ink=inkR[r]|inkG[g]|inkB[b]
          for(let j=base;j<base+6*stride;j+=stride) {
            pixels[j]=pixels[j+1]=pixels[j+2]=pixels[j+3]=paper
          }
          const offsets=masks[color===0xffffff?5:symbol]
          for(let k=0;k<offsets.length;k++) pixels[base+offsets[k]]=ink
        }
      }
    }
    composite()
    ctx.putImageData(frame,0,-offset*6,0,offset*6,stride,rows*6)
    drawDeer(ctx,deerLeft*4,(deerFeet+liftY)*6,time,light.dark)
    if(baseY<rows+25) drawCat(ctx,left*4,baseY*6,time,light.dark,mix(accent,mix(season.sky,light.horizon,.2+warm),.32),cat,now)
  }
  return {draw,input}
}
