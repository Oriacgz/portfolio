import type { Skill } from './content'

// Each cell holds a printable ASCII glyph. Zero cuts through all layers.
function draw(name:Skill|'mail'|'cap'|'seal'|'trophy'){
 const grid=Array.from({length:28},()=>new Uint8Array(34))
 function dot(x:number,y:number,c:number){
  const row=grid[Math.round(y)]
  if(row)row[Math.round(x)]=c
 }
 function line(c:number,...points:number[]){
  for(let i=2;i<points.length;i+=2){
   const x=points[i-2],y=points[i-1],dx=points[i]-x,dy=points[i+1]-y
   const n=Math.max(Math.abs(dx),Math.abs(dy),1)
   for(let j=0;j<=n;j++)dot(x+j*dx/n,y+j*dy/n,c)
  }
 }
 function box(x:number,y:number,w:number,h:number,c=2){
  for(let i=0;i<h;i++)line(c,x,y+i,x+w-1,y+i)
 }
 function oval(x:number,y:number,w:number,h:number,c=2){
  for(let i=-h;i<=h;i++){
   const r=Math.round(w*Math.sqrt(1-i*i/(h*h)))
   line(c,x-r,y+i,x+r,y+i)
  }
 }
 function star(x:number,y:number,r:number){
  for(let i=-r;i<=r;i++)oval(x,y+i,Math.floor((r-Math.abs(i))**2/r*.65),1,3)
 }
 function node(x:number,y:number){
  oval(x,y,3,3,2);oval(x,y,1,1,0)
 }
 switch(name){
 case 'Rust':
  for(let i=0;i<16;i++)oval(16+11*Math.cos(i*Math.PI/8),13+11*Math.sin(i*Math.PI/8),2,2)
  oval(16,13,11,11);oval(16,13,9,9,0)
  box(10,8,11,2);box(12,9,3,10);box(19,9,3,5);box(14,13,7,2)
  box(10,18,7,2);box(18,15,3,4);box(20,18,4,2)
  for(const x of [6,26])oval(x,13,1,1,0)
  break
 case 'Python':
  for(let i=0;i<2;i++){
   const c=i+1
   box(11,1,12,10,c);box(9,3,15,9,c);box(9,7,10,1,0)
   box(5,8,8,11,c);box(3,10,5,7,c);box(9,12,2,8,0)
   box(12,3,2,2,0);grid.reverse().forEach(row=>row.reverse())
  }
  break
 case 'JavaScript':
  box(5,2,24,24);box(5,24,24,2,1);box(14,11,3,10,0)
  line(0,9,19,11,22,15,22,16,20);box(10,20,6,2,0)
  for(let i=0;i<2;i++)line(0,26,12+i,21,11+i,19,13+i,20,15+i,25,17+i,26,19+i,24,21+i,20,21+i,18,19+i)
  break
 case 'Java':
  line(2,19,0,13,5,13,7,16,11,14,8,14,5,19,1)
  line(1,22,4,18,7,18,9,20,11)
  for(const y of [14,18,21])line(2,8,y-1,12,y,20,y,23,y-1,20,y+1,12,y+1,8,y)
  line(1,24,14,28,13,29,15,24,19)
  line(2,8,22,3,24,10,25,24,25,30,23,25,26,11,26)
  break
 case 'SQL': case 'DBMS':{
  const x=name==='SQL'?16:12
  for(const y of [19,12,5]){
   oval(x,y+4,10,3,1);box(x-10,y,21,5,1);oval(x,y,10,3)
   box(x-8,y+3,2,2,3);box(x+5,y+3,4,1,2)
  }
  oval(x,5,7,1,1)
  if(x===12){box(16,13,17,12,0);box(17,14,15,10);box(18,17,13,6,0);box(22,17,1,6);box(18,20,13,1)}
  break
 }
 case 'HTML/CSS':
  for(let i=0;i<3;i++){line(2,10,6+i,2,13+i,10,20+i);line(2,23,6+i,31,13+i,23,20+i);line(1,19+i,2,12+i,25)}
  break
 case 'React':
  oval(16,13,3,3,3)
  for(const a of [0,Math.PI/3,-Math.PI/3])for(let t=0;t<6.29;t+=.02){
   const x=14*Math.cos(t),y=5*Math.sin(t)
   dot(16+x*Math.cos(a)-y*Math.sin(a),13+x*Math.sin(a)+y*Math.cos(a),2)
  }
  break
 case 'Node.js':
  for(let i=0;i<2;i++)line(2,16,1+i,27-i,7,27-i,20,16,26-i,5+i,20,5+i,7,16,1+i)
  box(10,10,3,9);box(19,10,3,9);line(2,12,10,19,17,19,18,12,11)
  break
 case 'Express':
  oval(9,14,7,8);oval(9,14,5,6,0);box(3,13,13,2);box(13,15,4,3,0)
  for(let i=0;i<2;i++){line(2,17+i,6,30+i,22);line(2,30+i,6,17+i,22)}
  break
 case 'FastAPI':
  oval(16,13,13,13);for(let y=3;y<24;y++)line(0,y<14?19-y*.8:20-y*.35,y,y<12?21-y*.4:33-y*.9,y)
  break
 case 'Django REST':
  oval(12,14,7,7);oval(13,14,3,3,0);box(16,1,4,21);box(23,1,4,4);box(23,7,4,16)
  line(2,26,22,22,26,18,26,23,22,25,22)
  break
 case 'PostgreSQL':
  for(const x of [8,24]){oval(x,10,7,9,1);oval(x,10,5,7,0)}
  oval(16,10,10,10,2);oval(16,10,8,8,0)
  box(14,14,6,11);box(16,15,2,9,0);line(2,14,24,16,26,19,24)
  line(3,14,16,10,20,6,20,11,22,14,19);line(3,19,16,24,19,29,17,25,21,19,20)
  box(10,9,3,2);box(20,9,3,2)
  break
 case 'MongoDB':
  for(let y=1;y<25;y++){const r=Math.round(7*Math.sin(Math.PI*(y-1)/23)**1.3);line(2,16-r,y,16,y);line(1,17,y,17+r,y)}
  line(3,16,8,16,26)
  break
 case 'Redis':
  for(const y of [19,13,7])for(let i=-6;i<=6;i++){
   const r=Math.round(15-2.4*Math.abs(i));line(i>0?1:2,16-r,y+i,16+r,y+i)
  }
  box(11,5,5,2,0);box(13,4,1,4,0);oval(20,8,3,1,0);line(0,8,8,12,10,14,8,8,8)
  break
 case 'Docker':
  for(let i=0;i<5;i++)for(let j=0;j<[1,2,2,3,1][i];j++)box(2+5*i,11-5*j,4,4)
  line(2,26,14,26,8,29,12,32,12,28,15,26,15)
  for(let i=0;i<10;i++)line(2,1+i*i*.08,16+i,27-i*i*.15,16+i)
  box(6,18,2,2,0);line(1,6,23,15,24,22,21)
  break
 case 'Git':
  for(let i=-13;i<=13;i++)line(2,3+Math.abs(i),13+i,29-Math.abs(i),13+i)
  for(let i=0;i<2;i++)line(0,9+i,4,22+i,17)
  box(15,10,2,10,0);for(const [x,y] of [[16,10],[22,16],[16,20]])oval(x,y,2,2,0)
  break
 case 'GitHub Actions':
  line(1,6,6,13,6,13,21,26,21);line(1,13,6,26,6)
  oval(6,6,5,5);line(0,5,4,8,6,5,8,5,4)
  for(const y of [6,21]){oval(25,y,5,5);oval(25,y,4,4,0);line(3,22,y,24,y+2,28,y-2)}
  break
 case 'Jenkins':
  oval(16,10,9,10,1);oval(15,11,8,9);oval(24,13,2,3)
  box(9,8,3,2,0);box(16,8,3,2,0);line(0,14,9,12,13,15,13);line(0,11,15,14,17,18,15)
  for(let i=0;i<6;i++)line(2,9,21+i,16,24,23,21+i)
  box(15,23,3,3,3)
  break
 case 'GCP':
  oval(17,12,11,10);oval(9,17,8,7);oval(25,17,7,7,1);box(9,17,17,8)
  oval(17,13,6,6,0);oval(9,17,3,3,0);oval(25,17,3,3,0);box(9,16,17,5,0)
  line(1,8,11,13,15,8,13);box(17,21,8,4,1)
  break
 case 'Vercel':
  for(let i=0;i<24;i++)line(2,16-i*.63,2+i,16+i*.63,2+i)
  break
 case 'Postman':
  oval(16,13,13,13,1)
  line(3,4,25,11,13,22,4,26,4,25,9,16,19,4,25)
  line(2,6,23,17,14,20,17,6,23);line(3,11,13,16,18,12,19,11,13)
  node(24,6)
  break
 case 'DSA':
  line(1,16,4,16,8,8,8,8,13,8,20,4,20,4,23)
  line(1,16,8,25,8,25,23);line(1,8,20,13,20,13,23)
  for(const [x,y] of [[16,4],[8,13],[25,13],[4,23],[13,23],[25,23]])node(x,y)
  break
 case 'OOP':
  for(let i=0;i<12;i++){line(1,4,8+i,16,14+i);line(2,17,14+i,28,8+i)}
  for(let i=-6;i<=6;i++)line(3,4+2*Math.abs(i),7+i,28-2*Math.abs(i),7+i)
  line(0,4,8,16,14,28,8);line(0,16,14,16,26);line(1,10,4,22,10,22,14)
  break
 case 'trophy':
  for(const x of [8,25]){oval(x,9,6,6);oval(x,8,4,4,0)}
  box(15,15,4,8,1);box(15,17,2,5)
  oval(16,8,9,10,1);box(7,3,19,6,1);oval(15,8,7,9);box(7,3,16,6)
  box(5,1,23,2,3);box(9,4,2,6,3);star(17,9,4)
  box(11,21,11,2);box(8,23,17,4,1);box(12,24,9,2,3)
  break
 case 'seal':
  for(let i=0;i<9;i++){line(2,10-i*.5,18+i,16-i*.5,18+i);line(1,17+i*.5,18+i,23+i*.5,18+i)}
  for(let i=0;i<14;i++)oval(16+9*Math.cos(i*Math.PI/7),11+9*Math.sin(i*Math.PI/7),2,2)
  oval(16,11,9,9,1);oval(16,11,8,8,3);oval(16,11,7,7,0)
  for(let i=0;i<3;i++)line(2,11,10+i,14,13+i,21,6+i)
  break
 case 'cap':
  oval(16,19,10,5,1);box(6,12,21,8,1);line(2,6,19,13,22,20,22,26,19)
  for(let i=-7;i<=7;i++)line(2,1+2*Math.abs(i),9+i,31-2*Math.abs(i),9+i)
  line(3,1,9,16,16,31,9);line(1,16,9,24,6);line(3,16,9,29,12,29,20)
  oval(16,9,2,1,3);oval(29,20,1,2);box(28,22,3,4)
  break
 case 'mail':
  for(let i=0;i<10;i++)line(1,16-i*1.5,1+i,17+i*1.5,1+i)
  box(2,10,30,17,1);box(6,5,22,15,3);box(7,6,20,13,2)
  for(const y of [8,11,14])box(10,y,y===14?8:13,1,1)
  for(let i=0;i<15;i++){line(1,2,11+i,2+i*1.55,11+i);line(1,31,11+i,31-i*1.55,11+i)}
  for(let i=0;i<10;i++)line(2,16-i*1.55,17+i,17+i*1.55,17+i)
  line(3,2,10,16,19,31,10);line(3,2,26,15,17,18,17,31,26)
  oval(16,18,4,4,1);star(16,18,2)
 }
 return ['+','#','@'].map((glyph,index)=>grid.map(row=>
  Array.from(row,value=>value===index+1?glyph:' ').join('')
 ).join('\n'))
}

const cache=new Map<Parameters<typeof draw>[0],string[]>()
export function layers(name:Parameters<typeof draw>[0]){
 if(!cache.has(name))cache.set(name,draw(name))
 return cache.get(name)!
}
