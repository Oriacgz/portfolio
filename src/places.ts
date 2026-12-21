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
  const horizon=horizons[month]
  const cliff=[0,4,6,7,9].includes(month)
  const smooth=[3,8,10].includes(month)
  const {floor,sin,abs,max,min}=Math
  for(let x=0;x<cols;x++){
    const u=x/cols, j=floor(u*10), f=u*10-j
    const k=cliff ? f**4/(f**4+(1-f)**4) : smooth ? f*f*(3-2*f) : f
    const grit=(noise(u*32,month)-.5)*.045+(noise(u*130,month)-.5)*.018
    const top=horizon[j]+(horizon[j+1]-horizon[j])*k+grit*(smooth ? .19 : 1)
    for(let y=0;y<=shore;y++){
      const i=y*cols+x,v=y/rows,d=v-top
      if(d<0) continue
      const texture=noise(x*1.71,y*1.17)
      const grain=noise(u*141,v*93)
      const seam=u+v*(cliff ? .04 : .24)+noise(u*12,v*9)*.034
      const rock=noise(seam*37,v*5)*.55+noise(seam*97,v*14)*.28+grain*.17
      const band=sin(v*133+4*sin(u*8)+rock*3)
      const shade=rock*.65+(horizon[j+1]-horizon[j])*.9+(cliff?band*.1:0)
      let color=mix(stone[month],light[month],shade)
      if(month<=2 && d<.085+rock*.13 && rock>d*3) color=mix(color,0xfff6eb,.58+grain*.35)
      color=mix(color,0xc3d6e7,min(.57,d*.92))
      symbols[i]=cliff ? (band>.4?14:12) : (rock>.52?9:10)
      if(texture>.44) symbols[i]=3+floor(texture*6)
      slopes[i]=Math.round((rock-.5)*125)
      // Overlapping hills and islands, with a clear channel between banks.
      if(!cliff || month===7) for(let layer=0;layer<3;layer++){
        const edge=.51+.086*layer+.063*sin(u*9+month+layer*3)+.036*sin(u*17+layer)+grit*.35
        if(v<edge) continue
        color=mix(stone[month],0x123a43,.18+layer*.23)
        color=mix(color,light[month],(.06+grain*.15+max(0,.05-v+edge)*4))
        symbols[i]=grain>.5?3:5
        if((month===3 || month===2) && grain>.79) color=month===3?0xffeda3:0xffcedd
      }
      if(texture>.6) symbols[i]=floor(texture*9)
      terrain[i]=color
    }
    for(let y=banks[x]||rows;y<rows;y++) foreground[y*cols+x]=original.foreground[y*cols+x]
  }

  let seed=377+month*79
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  function dot(x:number,y:number,color:number){
    if(x>=0 && x<cols && y>=0 && y<rows) foreground[floor(y)*cols+floor(x)]=color
  }
  function tree(u:number,height:number,kind:'pine'|'round'|'bare'|'palm',near=true){
    const root=u*cols, base=near?(banks[floor(root)]||shore):shore
    const h=height*rows*Math.min(1,.52+cols/rows*.46)
    const lean=(rand()-.5)*.24+(kind==='palm' ? .2 : 0)
    const wood=near?0x322a38:0x303244
    function branch(x:number,y:number,length:number,angle:number,level:number){
      const dx=Math.cos(angle)*min(1.35,cols/rows*1.6),dy=sin(angle)
      for(let i=0;i<length;i++){
        const width=floor(length*.088*(1-i/length))
        for(let w=-width;w<=width;w++) dot(x+dx*i+w,y+dy*i,wood)
      }
      x+=dx*length;y+=dy*length
      if(level>0){
        for(const side of [-1,1]) branch(x,y,length*(.55+rand()*.24),angle+side*(.27+rand()*.55),level-1)
      } else if(kind==='round'){
        const radius=min(h,cols*.52)*(.105+rand()*.105)
        for(let j=-radius;j<=radius;j++) for(let i=-radius*1.5;i<radius*1.5;i++){
          if((i*i*.45+j*j)/radius**2>.69+rand()*.42) continue
          const glow=.34-j/radius*.36+rand()*.27+noise((x+i)*.16,(y+j)*.16)*.4
          dot(x+i,y+j,mix(0x142736,0xffedef,glow**3))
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
        const width=(h-j)*(.14+rand()*.23)
        for(let k=-width;k<=width;k++) dot(x+k,base-j+abs(k)*.48+rand()*2,mix(0x172c40,0xdceaf6,rand()**3))
      }
    }
    if(kind==='palm') for(let n=0;n<12;n++){
      const span=min(h,cols*.58)*(.15+rand()*.38)*(n%2?1:-1)
      const arc=h*(.05+rand()*.17)
      for(let j=0;j<abs(span);j++){
        const f=j/abs(span)
        const y=base-h-arc*sin(f*2.7)+h*f*f*(n/28)
        for(let i=0;i<h*(1-f)*rand()*.12;i++) dot(tip+Math.sign(span)*j,y+i,0x314654)
      }
    }
  }
  const density=[18,55,24,10,0,104,46,35,8,16,32][month]
  for(let i=0;i<density;i++){
    const u=rand()
    if(abs(u-.5)<.11) continue
    tree(u,(.04+rand()*.23)*abs(u-.5)*2,month===2||month===3?'round':'pine',false)
  }
  switch(month){
    case 0: tree(.035,.39,'pine');tree(.93,.24,'pine');break
    case 1: tree(.94,.64,'bare');tree(.08,.32,'pine');break
    case 2: tree(.08,.61,'round');tree(.89,.42,'round');break
    case 3: tree(.81,.34,'round');break
    case 4: tree(.08,.54,'palm');tree(.15,.38,'palm');break
    case 5: case 6:
      for(let i=0;i<(month===5?22:9);i++) {
        const inset=rand()*.2
        tree(i%2?inset:1-inset,(.36+rand()*.45)*(1-inset*2),'pine')
      }
      break
    case 7: tree(.92,.49,'round');break
    case 8: break
    case 9: tree(.14,.48,'round');tree(.95,.36,'round');break
    case 10: tree(.09,.68,'bare');tree(.86,.51,'bare');tree(.96,.72,'bare')
  }
  return {terrain,slopes,forest,foreground,symbols}
}
