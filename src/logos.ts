// Each mark occupies a single cell in the 90 x 60 ASCII sprite.
const palettes=[
 ['#513652','#99554a','#d59052','#ffd27e','#ffedbf','#fffdf0','#d54954'],
 ['#214061','#307096','#62b9cd','#ace5eb','#defaff','#ffffff','#ffbb44'],
 ['#372855','#62418e','#9065d6','#bf98fa','#ece0ff','#ffffff','#69f6f1'],
 ['#153951','#21637a','#40949c','#8bdac7','#d9f4ce','#ffffff','#ffce80']
]

function sprite(index:number){
 const rows=Array.from({length:60},()=>new Uint8Array(90))
 function dot(x:number,y:number,c:number){
  if(rows[y])rows[y][x]=c
 }
 function rect(x:number,y:number,w:number,h:number,c:number){
  for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)dot(i,j,c)
 }
 function oval(x:number,y:number,w:number,h:number,c:number){
  for(let j=-h;j<=h;j++)for(let i=-w;i<=w;i++)
   if((i/w)**2+(j/h)**2<=1)dot(x+i,y+j,c)
 }
 function star(x:number,y:number,r:number){
  for(let i=-r;i<=r;i++){
   const size=Math.floor((r-Math.abs(i))**2/r*.55)
   rect(x-size,y+i,2*size+1,1,7)
  }
 }
 if(index===0){
  // Curved parchment, gilded binding and a ribbon bookmark.
  for(let x=4;x<=85;x++){
   const u=Math.min(x-4,85-x)
   const bend=Math.round(5*((u-17)/23)**2)
   const top=10+bend+(u<6?5:0)
   rect(x,top+3,1,38,1)
   rect(x,top+4,1,35,2)
   rect(x,top+36,1,2,4)
   if(u<3)continue
   rect(x,top,1,35,3)
   if(u<6)continue
   for(let y=0;y<34;y++){
    const ink=[8,12,16,20,24].includes(y)&&u>=10&&u<35&&(u+y)%13>1&&(y!==24||u<27)
    dot(x,top+y,ink?2:y===0?6:y>29?y%2?3:4:u>37?4:u<9?4:5)
   }
  }
  rect(44,16,2,37,2)
  for(let i=0;i<6;i++)rect(57+i,36,1,19-Math.min(i,5-i),7)
  star(44,6,5);star(22,4,2);star(69,5,3)
 }else if(index===1){
  // Itemized receipt, stacked coins and approval seal.
  rect(22,4,42,48,2);rect(24,5,38,45,5)
  for(let x=24;x<62;x++)rect(x,49,1,4-Math.abs(x%6-3),5)
  rect(28,9,17,3,2);rect(53,9,5,3,3)
  for(let x=28;x<58;x+=4)rect(x,15,2,1,3)
  for(let i=0;i<4;i++){
   rect(28,19+i*5,10+i%3*4,2,3);rect(51,19+i*5,7,2,2)
  }
  for(let y=51;y>=37;y-=7){
   oval(19,y,13,4,1);rect(6,y-4,27,5,2)
   for(let x=9;x<32;x+=3)rect(x,y-3,2,4,7)
   oval(19,y-4,13,4,7);oval(19,y-4,10,3,4);oval(19,y-4,8,2,7)
  }
  ;[16,14,12,11].forEach((r,i)=>oval(65,39,r,r,[1,7,6,2][i]))
  for(let i=0;i<15;i++)rect(57+i,37+(i<5?i:10-i),3,3,6)
  star(75,11,4);star(12,21,3)
 }else if(index===2){
  // Faceted shield with a linked iris and circuit traces.
  for(let y=2;y<=57;y++){
   const w=Math.round(y<12?2.6*(y-2):y<26?26:26*(1-((y-26)/32)**1.8))
   for(let x=-w;x<=w;x++){
    const d=w-Math.abs(x)
    dot(45+x,y,d<2?3:d<4?5:d<6?2:x<0?2:1)
   }
  }
  for(let x=-21;x<=21;x++){
   const h=Math.round(10*(1-(x/21)**2))
   rect(45+x,28-h,1,2*h+1,4)
   if(h>2)rect(45+x,30-h,1,2*h-3,1)
  }
  ;[9,7,5,3].forEach((r,i)=>oval(45,28,r,r,[2,7,3,1][i]))
  oval(42,25,2,2,6)
  for(const dir of [-1,1])for(const i of [-1,0,1]){
   const x=45+dir*(i?33:39),y=27+i*10
   rect(dir>0?70:x,y,i?9:15,1,4)
   oval(x,y,2,2,7)
  }
  star(45,10,3)
 }else{
  // Golden sun, snow lines, firs and their rippled reflection.
  oval(30,18,13,13,7);oval(30,18,11,11,5)
  for(let x=7;x<=83;x++){
   const top=Math.round(Math.min(18+Math.abs(x-27)*.9,6+Math.abs(x-51)*1.12,22+Math.abs(x-68)))
   for(let y=top;y<42;y++)
    dot(x,y,y<22 && y-top<6+Math.round(Math.sin(x)*2) ? (x<51?6:4) : (x<51?3:2))
   for(let y=42;y<57;y++)if(Math.abs(x-45)<38-(y-42)*1.6)
    dot(x,y,(x+y*7)%17<6?4:Math.abs(x-32)<6?7:2)
  }
  for(const [x,h] of [[12,21],[21,14],[72,18],[79,28],[62,12]]){
   for(let i=0;i<h;i++){
    const w=Math.floor(i*.24+i%6*.4)
    rect(x-w,42-h+i,2*w+1,1,1)
    if(i%6<2)rect(x-w,42-h+i,w,1,3)
   }
  }
  star(69,9,3)
 }
 return rows
}

export function drawLogo(canvas:HTMLCanvasElement,index:number){
 const grid=sprite(index)
 const ctx=canvas.getContext('2d')!
 ctx.clearRect(0,0,canvas.width,canvas.height)
 ctx.font='bold 10px monospace'
 const palette=['','#101c35',...palettes[index]]
 grid.forEach((row,y)=>row.forEach((value,x)=>{
  const edge=!value&&(row[x-1]||row[x+1]||grid[y-1]?.[x]||grid[y+1]?.[x])
  if(!value&&!edge)return
  ctx.fillStyle=edge?palette[1]:palette[value+1]
  for(const dx of [-1,1])for(const dy of [0,1])
   ctx.fillText('#',x*6+dx,y*6+6+dy)
 }))
}
