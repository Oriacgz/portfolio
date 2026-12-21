// Smoke-grey stripes and pearl highlights, tinted by the radio and the lake light.
const colors=[0,0x151929,0x393745,0x655f69,0x948e91,0xc7bcb3,0xfff1dc,0xd5c9bf,0xc58e91,0x92c0bd,0x495568,0xc9dce7]
const glyphs=' #/:%+*~o@-='

// Three-quarter face. Each character selects a swatch from the shared coat palette.
const face=[
  "    ###                  ###",
  "   #+++#               #++#",
  "  #++:++#              #++:#",
  "  #+oo:++#            #++:o#",
  "  #+ooo:++#          #++:oo#",
  "  #+oooo:++##########++:ooo#",
  "  #+ooooo:+%::%::%::%+:oooo#",
  "  #+ooooo:+%%::%::%::%+:ooo#",
  "  #+oooo:+%%%%::%::%::%+:oo#",
  "  #+oo::+%%%%%%:%::%%:%%+:o#",
  "  #+o:+%%%%%%%%:%%:%%:%%%:+#",
  "  #+:%%%%%%%%%%:%%%%%%%%%%+#",
  " #++%%%%%%%%%%%%%%%%%%%%%%%#",
  " #+%%%%%%%%%%%%%%%%%%%%%%%%%#",
  " #%%%%%%%%%%%%%%%%%%%%%%%%%%#",
  "#%%%%%%%%%%%%%%%%%%%%%%%%%%%%#",
  "#%%%%%::%%%%%%%%%%%%%%%%%%%%%#",
  "#%%::::::%%%%%%%%%%%%%%%%%%%:#",
  "#:::::%%%%%%%%%%%%%%**%%%%%::#",
  "#:%%%%%%%%%%%%%%%%%****%%%%%%#",
  "#%%%%%%%%%%%%%%%********%%%%%#",
  " #%%:::%%%%%*******ooo****%%#",
  " #::::%%%%**********#******%#",
  "  #%%%%%%***********#******%#",
  "  #%%%%%********#***#***#**#",
  "   #%%%**********###*###***#",
  "    #%%%~*****************#",
  "     ##%%~~**************#",
  "       ##~~~***********##",
  "         ##############",
]
const faceCells=face.flatMap((row,y)=>Array.from(row,(ch,i)=>({
  x:i-15,y,color:glyphs.indexOf(ch)
})).filter(cell=>cell.color>0))

// A separate, finer character grid keeps the landscape resolution unchanged.
export function createTabby() {
  const sheet=typeof document==='undefined'?new OffscreenCanvas(1,1):document.createElement('canvas')
  const w=56,h=72
  sheet.width=w*4
  sheet.height=h*6
  const pen=sheet.getContext('2d')!
  pen.font='bold 7px monospace'
  const cells=new Uint8Array(w*h)
  function dot(x:number,y:number,c:number) {
    if(x>=0 && x<w && y>=0 && y<h) cells[y*w+x]=c
  }
  function oval(x:number,y:number,a:number,b:number,c:number) {
    for(let j=-b;j<=b;j++){
      const span=Math.round(a*Math.sqrt(1-(j/(b+.3))**2))
      for(let i=-span;i<=span;i++) dot(x+i,y+j,c)
    }
  }
  let last=''
  return (ctx:CanvasRenderingContext2D|OffscreenCanvasRenderingContext2D,x:number,y:number,t:number,dark:number,tint:number,
    cat:{awake:number,purr:number,meal:number},now:number)=>{
    const meal=now<cat.meal
    const happy=!meal && now<cat.purr
    const awake=!happy && !meal && now<cat.awake
    const curled=now>=cat.awake
    const lift=meal ? 32+Math.round(Math.sin(t*10)) : curled ? (happy?33:37) : (happy?-1:0)
    const lean=happy?Math.round(2*Math.sin(t*5)):meal?9:0
    const breath=Math.round(Math.sin(t*1.65))
    const ear=happy?3:t%9<.24?2:0
    const blink=awake && t%3.2<.13
    const bites=meal?Math.ceil((cat.meal-now)/750):0
    const shade=Math.round(dark*32)
    const key=[curled,lift,lean,breath,ear,blink,bites,shade,tint].join('/')
    if(key!==last) {
      last=key
      cells.fill(0)
      function line(x:number,y:number,u:number,v:number,c:number,r=0) {
        const n=Math.max(1,Math.abs(u-x),Math.abs(v-y))
        for(let i=0;i<=n;i++) oval(Math.round(x+(u-x)*i/n),Math.round(y+(v-y)*i/n),r,r,c)
      }
      if(curled) {
        // Rounded back, tucked paws and a ringed tail curled under the chin.
        oval(25,54,24,16+breath,1)
        oval(25,54,23,15+breath,3)
        oval(25,52,22,13+breath,4)
        oval(24,47,17,7+breath,5)
        oval(24,50,19,8+breath,4)
        for(const k of [9,15,22,29]) {
          const start=40-breath+Math.round((k-25)**2/48)
          line(k,start,k-3,start+5,2,1)
          line(k-3,start+5,k-3,start+8,3)
        }
        for(const px of [31,41]) {
          oval(px,67,6,3,1)
          oval(px,67,5,2,6)
          dot(px+2,68,2)
          dot(px-1,68,2)
        }
        const curl=[[6,56],[7,60],[10,63],[14,65],[18,66],[22,66],[26,66],[29,65]]
        for(const r of [5,4]) curl.forEach(([x,y],i)=>{
          oval(x,y,r,r,r===5?1:i>=6?6:i%2?4:3)
        })
      } else {
        // Rear leg, shoulder and white bib.
        oval(24,45,17,17,1)
        oval(24,45,16,16,4)
        oval(29,36,13,13,1)
        oval(29,36,12,12,4)
        oval(24,42,12,12,4)
        oval(18,52,11,10,1)
        oval(18,52,10,9,4)
        oval(16,46,9,6,4)
        line(16,45,21,45,2)
        line(21,45,25,49,6)
        for(const [x,y,u,v] of [[18,30,24,35],[13,34,19,40],[10,39,15,43],[9,47,15,50],[9,55,15,54]]) {
          line(x,y,u,v,3,1)
          line(x,y+1,u-2,v,3,1)
        }
        for(const x of [37,29]){
          line(x,44,x-1,60,1,4)
          line(x,44,x-1,60,4,3)
          for(const y of [49,54]) line(x-3,y,x+2,y-2,3,1)
        }
        oval(34,38+breath,5,7,6)
        line(31,39+breath,34,46+breath,6,1)
        line(37,39+breath,34,46+breath,6,1)
        for(const [x,y] of [[21,61],[37,60],[29,61]]){
          oval(x,y,5,3,1)
          oval(x,y,4,2,6)
          for(const i of [-1,2]) line(x+i,y+1,x+i,y+2,2)
        }
        // The striped tail wraps in front of the paws.
        const tail=[[8,58],[7,61],[10,64],[14,65],[18,66],[22,67],[26,67],[30,67],[34,65]]
        for(const radius of [4,3]) tail.forEach(([x,y],i)=>{
          oval(x,y,radius,radius,radius===4?1:i>=7?6:i%2?4:3)
        })
      }
      const cx=(curled?35:30)+lean,cy=18+lift
      if(meal) {
        oval(32,35,10,9,4)
        oval(45,65,9,4,1)
        oval(45,65,8,3,10)
        oval(45,63,9,1,11)
        for(let j=0;j<bites;j++) oval(42+3*j,62,1,1,3)
      }
      // Shift just the tips for the ear flick, keeping the bases attached.
      for(const {x,y,color} of faceCells) {
        const tilt=Math.round(ear*Math.max(0,1-y/9))
        dot(cx+x+Math.sign(x)*tilt,cy+y-17,color)
      }
      for(const side of [-1,1]){
        const ex=cx+4+side*5
        if(awake && !blink){
          const start=side<0 ? -1 : 0
          for(let j=-2;j<=1;j++) line(ex+start,cy+j,ex+1,cy+j,1)
          dot(ex+1,cy-1,6)
        } else {
          line(ex-2,cy,ex+2,cy,1)
          line(ex-1,cy+(happy?-1:1),ex+1,cy+(happy?-1:1),1)
        }
        if(happy) line(ex-2,cy+2,ex+1,cy+2,8)
      }
      line(cx-8,cy+4,cx-2,cy+4,1)
      line(cx-7,cy+9,cx-2,cy+6,1)
      line(cx+12,cy+4,cx+18,cy+4,1)
      line(cx+12,cy+6,cx+16,cy+8,1)
      pen.clearRect(0,0,sheet.width,sheet.height)
      const palette=colors.map((c,index)=>{
        const amount=index===1 ? .04 : (index===4 || index===5) ? .54 : .22
        const f=shade/58
        const channels=[16,8,0].map(shift=>{
          const base=(c>>shift)&255
          const lit=base*(1-amount)+((tint>>shift)&255)*amount
          return Math.round(lit*(1-f)+((0x192c50>>shift)&255)*f)
        })
        return 'rgb('+channels.join(',')+')'
      })
      for(let j=0;j<h;j++) for(let i=0;i<w;) {
        const index=j*w+i,c=cells[index]
        let n=1
        while(i+n<w && cells[index+n]===c) n++
        if(c) {
          pen.fillStyle=palette[c]
          pen.fillRect(i*4,j*6,n*4,6)
          pen.fillStyle='rgba(234,240,250,.13)'
          pen.fillText(glyphs[c].repeat(n),i*4,j*6+5,n*4)
        }
        i+=n
      }
    }
    ctx.drawImage(sheet,x,y-h*2,w*2,h*2)
  }
}
