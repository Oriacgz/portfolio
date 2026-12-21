// Antlers, ears and eyes are mirrored around the bridge of the nose.
const crown=[
  "   #",
  "  #+#   ##",
  "  #+#  #+#",
  "  #+# #+#",
  " #++# #+#",
  " #+o##+o#",
  "  #oooo#",
  "   ##ooo##",
  " #####oo+o#",
  "#sssss#oo+o#",
  " #ooooo##oo+#",
  " #+wwwos##oo+#",
  "  #+wwwos#####ooo",
  "   #+www#ssssssss",
  "    ####soooooooo",
  "        #o+++oooo",
  "        #+www+ooo",
  "        #+@w@+ooo",
  "        #+@@@+ooo",
  "        #+@@@+ooo",
  "        #o++w+ooo",
  "         #owww===",
  "          #ow=---",
  "           #so===",
  "            #s###",
  "             ####"
]
const body=[
  "          #oosssssss#",
  "          #oooooooss#",
  "          #oo+++ooss#",
  "          #oo+++ooss#",
  "          #o++++ooss##                  #",
  "          #o+++++oosso#                #w#",
  "         #oo+++++ooswso#               #ww#",
  "         #o++++++oosowoo############## #w-#",
  "         #o+++++++osssoowwwoowwwoowwoo##--#",
  "         #o+++++++oswsssssssssssssssssso#-#",
  "         #o+++++++ossswssssswsswswssswss##",
  "         #o+++++++ossssswssssswsssswssss#",
  "         #o+++++++ossssssswsssssssssswss#",
  "          #o++++++ossssssssssssswsssssss#",
  "          #oo+++++ossssssssssss#ssssssws#",
  "          #oso++++ossssssssssss#ssssssss#",
  "           #oso+++ossssoooooooo#ssssssss#",
  "           #ossoo+#sss#++++++++#osssssss#",
  "           #ossss##sss#--------#osssssss#",
  "           #oss#  #oss###########osssss#",
  "           #oss#  #oss#    #ssss##ossss#",
  "           #oss#  #oss#     #sssss#ossss#",
  "           #os#   #oss#      #sssss#ossss#",
  "           #os#   #os#        #ssss##osss#",
  "           #os#   #os#         #sss# #oss#",
  "           #os#   #os#         #ss#  #oss#",
  "           #os#   #os#         #ss#  #os#",
  "           #os#   #os#         #ss#  #os#",
  "           #os#   #os#        #oss#  #os#",
  "           #os#   #os#        #oss#  #os#",
  "           #os#   #os#        #oss#  #os#",
  "           #++#   #++#        #++#   #++#",
  "          #=--#  #=--#       #=--#  #=--#",
  "          #####  #####       #####  #####"
]
const colors:Record<string,number>={
  '#':0x462839,s:0x99552f,o:0xd88b45,'+':0xffda92,w:0xfff6df,
  '@':0x181623,'=':0x244445,'-':0x668e7c
}

export function createDeer(){
  const sheet=typeof document==='undefined'?new OffscreenCanvas(1,1):document.createElement('canvas')
  sheet.width=44*4
  sheet.height=(crown.length+body.length)*6
  const pen=sheet.getContext('2d')!
  pen.font='bold 7px monospace'
  let last=''
  return (ctx:CanvasRenderingContext2D|OffscreenCanvasRenderingContext2D,x:number,y:number,time:number,dark:number)=>{
    const visit=time%83
    if(visit<=13 || visit>=26 || y-120>=ctx.canvas.height) return
    const blink=visit%4<.22
    const shade=Math.round(dark*32)
    const key=shade+'/'+blink
    if(key!==last){
      last=key
      pen.clearRect(0,0,sheet.width,sheet.height)
      const palette:Record<string,string>={}
      for(const [symbol,color] of Object.entries(colors)){
        const amount=shade/48
        const rgb=[16,8,0].map(n=>Math.round(((color>>n)&255)*(1-amount)+((0x182942>>n)&255)*amount))
        palette[symbol]='rgb('+rgb.join(',')+')'
      }
      const head=crown.map((half,j)=>{
        let row=half.padEnd(17)
        if(blink && j>=17 && j<=19) row=row.slice(0,10)+(j===18?'@@@':'ooo')+row.slice(13)
        return row+row.slice(0,-1).split('').reverse().join('')
      })
      head.concat(body).forEach((row,j)=>{
        for(let i=0;i<row.length;i++){
          const symbol=row[i]
          if(symbol===' ') continue
          pen.fillStyle=palette[symbol]
          pen.fillRect(i*4,j*6,4,6)
          pen.fillStyle='rgba(244,236,220,.13)'
          pen.fillText(symbol,i*4,j*6+5,4)
        }
      })
    }
    ctx.save()
    ctx.globalAlpha=Math.min(1,visit-13,26-visit)
    ctx.drawImage(sheet,x,y-120,88,120)
    ctx.restore()
  }
}
