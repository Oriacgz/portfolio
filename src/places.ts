// Horizon samples run west to east. Each band is drawn behind the next.
export const places=[
  'Glacier pass','Twin spires','Cherry valley','Flower meadows',
  'Sunlit headlands','Cedar gorge','Monsoon falls','Misty karsts',
  'Reed islands','Amber canyon','Bare woodland','Alpine lake'
]
const horizons=[
  [.12,.16,.21,.19,.33,.43,.42,.31,.23,.09,.13],
  [.43,.41,.23,.06,.29,.14,.32,.48,.43,.36,.24],
  [.55,.48,.41,.32,.23,.12,.23,.32,.41,.48,.55],
  [.45,.39,.38,.45,.52,.51,.43,.39,.4,.48,.53],
  [.22,.27,.31,.65,.76,.82,.79,.73,.64,.46,.33],
  [.08,.21,.23,.32,.42,.53,.37,.31,.2,.16,.08],
  [.14,.16,.22,.24,.24,.24,.24,.22,.16,.14,.1],
  [.37,.2,.5,.41,.12,.52,.33,.19,.47,.35,.22],
  [.61,.56,.62,.68,.69,.64,.58,.59,.67,.65,.58],
  [.18,.18,.23,.24,.51,.55,.32,.32,.18,.15,.15],
  [.24,.3,.34,.39,.47,.39,.31,.29,.28,.38,.4]
]
// Portrait compositions use fewer, broader silhouettes around the water.
// Sample across the same eleven anchors so rotating blends the framing.
const narrowHorizons=[
  [.34,.36,.38,.43,.52,.55,.54,.49,.41,.37,.33],
  [.55,.49,.42,.32,.41,.47,.42,.36,.41,.48,.52],
  [.55,.51,.47,.43,.37,.30,.36,.42,.47,.52,.55],
  [.48,.46,.45,.47,.51,.56,.58,.56,.52,.49,.47],
  [.47,.49,.53,.61,.73,.81,.79,.71,.61,.55,.52],
  [.32,.36,.4,.47,.5,.56,.51,.45,.41,.34,.3],
  [.28,.32,.36,.39,.4,.4,.4,.37,.33,.3,.29],
  [.46,.43,.36,.38,.49,.55,.49,.33,.32,.42,.46],
  [.57,.55,.56,.59,.62,.65,.64,.61,.56,.54,.55],
  [.31,.32,.33,.42,.49,.55,.54,.45,.38,.37,.36],
  [.38,.4,.44,.47,.51,.54,.5,.45,.41,.4,.37]
]
const stone=[0x84acd0,0x635d82,0x8385ae,0x779c77,0xb08468,0x386366,0x344d61,0x476577,0x728e87,0xa14f3c,0x6c6a7b]
const light=[0xeaf7ff,0xf2c9cb,0xffe4ee,0xf6dc90,0xffd097,0x92bdb4,0x75969c,0xc5e1d9,0xdad68f,0xffbe70,0xcab8ae]
type Grid={terrain:Uint32Array,forest:Uint32Array,foreground:Uint32Array,slopes:Int8Array,symbols:Uint8Array}
type Noise=(x:number,y:number)=>number
type Mix=(a:number,b:number,t:number)=>number

export function makePlace(month:number,cols:number,rows:number,shore:number,banks:Uint32Array,
  original:Grid,noise:Noise,mix:Mix):Grid {
  if(month===11) return original
  const count=cols*rows
  const terrain=new Uint32Array(count),forest=new Uint32Array(count)
  const foreground=new Uint32Array(count),slopes=new Int8Array(count)
  const symbols=original.symbols.slice()
  const cliff=[0,4,6,7,9].includes(month)
  const smooth=[3,8,10].includes(month)
  const {floor,sin,abs,max,min}=Math
  const portrait=min(1,max(0,(1.35-cols/rows)/.68))
  const horizon=horizons[month].map((v,j)=>v+(narrowHorizons[month][j]-v)*portrait)
  const spanScale=1-.52*portrait
  const frost=month<2
  const escarpment=month===9||month===4||month===6
  const relief=[.18,.13,.09,.05,.13,.16,.12,.16,.06,.14,.1][month]
  const ridges=new Float32Array(cols)
  for(let x=0;x<cols;x++){
    const u=x/cols
    const warped=max(0,min(.9999,u+(noise(u*14,month+2)-.5)*.035))
    const j=floor(warped*10),f=warped*10-j
    const ease=f*f*(3-2*f)
    const k=cliff ? (1-portrait)*f**4/(f**4+(1-f)**4)+portrait*ease : smooth ? ease : f
    const grit=(noise(u*32,month)-.5)*.058+(noise(u*130,month)-.5)*.025+(noise(x*.78,3)-.5)*.016
    const ridge=horizon[j]+(horizon[j+1]-horizon[j])*k+grit*(smooth ? .24:1)*(1-.47*portrait)
    ridges[x]=ridge
  }
  for(let x=0;x<cols;x++){
    const u=x/cols,edge=abs(u-.5)*2
    const span=max(2,floor(cols*.032))
    const slope=ridges[min(cols-1,x+span)]-ridges[max(0,x-span)]
    const tilt=Math.tanh(slope*19)
    const top=ridges[x]
    const far=max(.055,top-relief*(.32+noise(u*13*spanScale,month)*.56)+.024*sin(u*39*spanScale))
    const summit=month===1 ? (u<.4 ? .3:.5) : .5
    const grainLine=noise(u*91,2)
    for(let y=max(0,floor(rows*min(top,far)));y<=shore;y++){
      const i=y*cols+x,v=y/rows,d=v-top
      const grain=noise(u*141,v*93),texture=noise(x*1.71,y*1.17)
      const crinkle=noise(u*19,v*11)*.028+grain*.005
      const seam=u*spanScale+crinkle+(cliff ? v*.07 : (u< summit ? .56:-.56)*(v-top*.32))
      const rock=noise(seam*34,v*5)*.58+noise(seam*103,v*16)*.28+grain*.14
      const stratum=v+.032*sin(u*14)+.008*sin(u*43)+.004*grain
      const ledge=noise(stratum*110,month)
      const face=rock*1.35-.4-tilt*.29+texture*.09
      const strata=escarpment ? ledge*.32+(ledge>.72 ? .19:0) : 0
      const shade=face+strata
      let color=mix(mix(stone[month],0x10233e,.48),light[month],shade*.74)
      if(d<0){
        color=mix(color,0xc3d6e7,.52+(v-far)*1.4)
      }else{
        if(month<=2){
          const snow=(rock-tilt*.14-.29-d*(month===0 ? .86:1.85))*6
          color=mix(color,mix(0x98b4d3,0xfff6eb,.45+face*.57),snow)
        }
        if(month===7||month===5||month===6){
          const moss=grain*.2+noise(u*53,v*29)*.5+rock*.45
          color=mix(color,0x32614b,(moss-.54)*3+max(0,.07-d)*7)
        }
        color=mix(color,0xc3d6e7,min(.56,d*.82))
      }
      slopes[i]=Math.round(min(124,max(-124,tilt*65+(rock-.5)*120)))
      symbols[i]=texture>.53?floor(texture*9):escarpment?(ledge>.5?14:12):tilt>0?10:9
      // Offset ridgelines leave an open sightline through the valley.
      for(let layer=0;layer<3;layer++){
        const height=(smooth ? .21:cliff ? .12:.18)*(1-layer*.29)
        const bank=.706-height*(.18+edge)+.031*sin(u*13+month+layer*3)+.018*sin(u*29+layer)-grainLine*.014
        if(v<bank || (month===6 && abs(u-.5)<.08) || (month===4 && edge<.55)) continue
        const patch=noise(u*49+layer,v*37)
        const sun=grain*.14+patch*.23+max(0,.06-v+bank)*3
        color=mix(mix(stone[month],0x0c2737,.32+layer*.24),light[month],sun*.68)
        if(month===3||month===8)color=mix(0x254e46,light[month],sun*1.28)
        if((month===3||month===2)&&patch>.63&&texture>.82)color=month===3?0xffeda3:0xffcedd
        symbols[i]=grain>.5?3:5
      }
      terrain[i]=color
    }
    for(let y=banks[x]||rows;y<rows;y++) foreground[y*cols+x]=original.foreground[y*cols+x]
  }

  let seed=377+month*79
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  // Paint far silhouettes first. The nearer boughs break up their edges.
  let layer=forest
  function dot(x:number,y:number,color:number){
    if(x<0||x>=cols||y<0||y>=rows)return
    const i=floor(y)*cols+floor(x)
    layer[i]=color
    symbols[i]=3+((i*17+x*5)&7)
  }
  const canopy=[.33,.32,.25,.16,.11,.44,.32,.24,.12,.21,.34][month]
  for(let depth=0;depth<3;depth++){
    for(let n=0;n<cols*.86;n++){
      const u=rand(),edge=abs(u-.5)*2
      if(edge<.08+depth*.14 || (month===4&&edge<.66) || (month===6&&edge<.18))continue
      const x=u*cols
      const height=canopy*(.6+noise(u*13,depth)*.56)*edge**1.4*(1-portrait*.45)
      const h=rows*(.013+height*(.18+rand()*.39))
      const base=shore-rows*height*(2-depth)*.32
      const tone=(2-depth)*.14+rand()*.13
      const broad=[2,3,4,7,8,9].includes(month)
      const radius=h*(broad ? .48:.19)
      for(let j=0;j<=h;j++){
        const t=j/h
        const width=radius*(broad?Math.sqrt(1-t*t):1-t)*(.57+rand()*.64)
        for(let k=-width;k<=width;k++){
          const lit=t*.16+rand()*.14-k/max(1,radius)*.07
          dot(x+k,base-j+rand()*1.5,mix(0x0b2335,frost?0xbcd4ec:0xe4dfc9,tone+lit))
        }
      }
    }
  }
  // Islets taper into the lake, with a reflected band of sedges.
  if(month===8)for(const center of [.19,.79]){
    for(let n=0;n<cols*.48;n++){
      const x=rand()*2-1
      const h=rows*(1-x*x)*(.028+.088*rand())*(1-portrait*.5)
      for(let j=0;j<h;j++)dot((center+x*.143)*cols+j*.09,shore-j,mix(0x21372d,0xedd783,j/h*.75))
    }
  }
  layer=foreground
  // Rocky outcrops, grasses and reed beds along the waterline.
  const reeds=month===8
  for(const side of [0,1]){
    for(let n=0;n<72;n++){
      const u=rand()*(reeds ? .39:.29)
      const x=floor(abs(side-u)*(cols-1))
      const y=min(rows-1,banks[x]||rows-1)
      const r=(.007+rand()**3*.039)*min(cols,rows)
      for(let j=0;j<r;j++){
        const w=Math.sqrt(1-(j/r)**2)*r*(1.3+rand()*.3)
        for(let k=-w;k<=w;k++){
          const shine=j/r*.54-k/r*.12+rand()*.17
          dot(x+k,y-j,mix(0x18233a,frost?0xf0f8ff:0xa9a4a6,shine))
        }
      }
      if(frost)continue
      const h=rows*(reeds ? .12:.042)*(.3+rand())
      for(let stem=0;stem<6;stem++){
        const lean=rand()-.5
        const len=h*rand()
        for(let j=0;j<len;j++)dot(x+j*lean,y-j,mix(0x192836,0xe7cf83,j/h*.6+rand()*.18))
        if(reeds||month===3)for(let j=0;j<4;j++)dot(x+len*lean,y-len-j,0xfad98f)
      }
    }
  }
  function tree(u:number,height:number,kind:'pine'|'round'|'bare'|'palm'){
    const root=u*cols, base=banks[floor(root)]||shore
    const h=height*rows*(1-.36*portrait)
    const lean=(rand()-.5)*.24+(kind==='palm' ? .2 : 0)+portrait*(.5-u)*(kind==='round' ? -.08:.24)
    const wood=0x322a38
    function branch(x:number,y:number,length:number,angle:number,level:number){
      const dx=Math.cos(angle)*(1.35-.19*portrait),dy=sin(angle)
      for(let i=0;i<length;i++){
        const width=floor(length*.126*(1-i/length))
        for(let w=-width;w<=width;w++) dot(x+dx*i+w,y+dy*i,wood)
      }
      x+=dx*length;y+=dy*length
      if(level>0){
        for(const side of [-1,1]) branch(x,y,length*(.55+rand()*.24),angle+side*(.27+rand()*.55),level-1)
      } else if(kind==='round'){
        const radius=min(h,cols*.52)*(.077+rand()*.089)*(1+.16*portrait)
        for(let j=-radius;j<=radius;j++) for(let i=-radius*1.5;i<radius*1.5;i++){
          if((i*i*.45+j*j)/radius**2>.69+rand()*.42) continue
          const glow=.28-j/radius*.29+rand()*.19+noise((x+i)*.18,(y+j)*.18)*.57
          dot(x+i,y+j,mix(0x142736,0xffedef,glow**2))
        }
      }
    }
    if(kind==='bare'||kind==='round'){
      branch(root,base,h*.39,-Math.PI/2+lean,kind==='bare'?5:4)
      return
    }
    const tip=root+h*lean
    for(let j=0;j<h;j++){
      const x=root+j*lean
      for(let i=0;i<=h*.023;i++) dot(x+i,base-j,wood)
      if(kind==='pine' && j>h*.14){
        const width=h*.22*(1-j/h)**.78*(.48+rand()*.67)
        for(let k=-width;k<=width;k++){
          const tips=rand()*h*.052
          const py=base-j+abs(k)*.43+rand()*1.4
          for(let l=0;l<=tips;l++){
            const gleam=l>tips*.55 && sin(j*.38+k*.25)>.1
            dot(x+k,py-l,mix(0x102337,frost?0xf0f6ff:0x93be8f,gleam ? .58+rand()*.4:rand()*.22))
          }
        }
      }
    }
    if(kind==='palm') for(let n=0;n<19;n++){
      const span=min(h,cols*.58)*(.15+rand()*.38)*(n%2?1:-1)
      const arc=h*(.05+rand()*.17)
      for(let j=0;j<abs(span);j++){
        const f=j/abs(span)
        const y=base-h-arc*sin(f*2.7)+h*f*f*(n/28)
        for(let i=0;i<h*(1-f)*rand()*.12;i++) dot(tip+Math.sign(span)*j,y+i,mix(0x142437,0xbad479,rand()*.4+.31*(1-f)))
      }
    }
  }
  if(frost||month===5||month===6){
    for(const side of [0,1])for(let i=0;i<13;i++){
      const inset=i===0 ? .075:rand()*.255
      const h=(i===0 ? .79:.28+rand()*.41)*(1-inset*2.3)
      tree(abs(side-inset),h*(month===0&&side===1 ? .65:1),'pine')
    }
  }
  switch(month){
    case 1: tree(.94,.67,'bare');break
    case 2: tree(.04,.69,'round');tree(.92,.51,'round');break
    case 3: tree(.04,.46,'round');tree(.89,.36,'round');break
    case 4: tree(.06,.59,'palm');tree(.15,.38,'palm');tree(.96,.48,'palm');break
    case 7: tree(.92,.56,'round');tree(.03,.32,'round');break
    case 8: tree(.035,.52,'round');tree(.97,.27,'round');break
    case 9: tree(.08,.58,'round');tree(.94,.43,'round');break
    case 10:
      for(let i=0;i<16;i++)tree(abs(i%2-rand()*.24),.21+rand()*.37,'bare')
      tree(.09,.78,'bare');tree(.86,.55,'bare');tree(.96,.72,'bare')
  }
  return {terrain,slopes,forest,foreground,symbols}
}
