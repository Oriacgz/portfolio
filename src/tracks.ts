export const tracks = [
  {file:'k-instrumental.mp3', tint:0xa6b8cb, title:"K."},
  {file:'apocalypse-instrumental.mp3', tint:0x998cae, title:"Apocalypse"},
  {file:'sunsetz-instrumental.mp3', tint:0xe6ae91, title:"Sunsetz"},
  {file:'cry-instrumental.mp3', tint:0x779bb7, title:"Cry"},
  {file:'heavenly-instrumental.mp3', tint:0xb6cdd3, title:"Heavenly"},
  {file:'nothings-gonna-hurt-you-baby-instrumental.mp3', tint:0xb4a594, title:"Nothing's Gonna Hurt You Baby"},
  {file:'sweet-instrumental.mp3', tint:0xd5a3a8, title:"Sweet"},
  {file:'falling-in-love-instrumental.mp3', tint:0xb39bb7, title:"Falling In Love"},
]


// Vite copies public assets unchanged. Discover only the filenames at build time.
declare const __MUSIC_FILES__:string[]
export const audioUrls=tracks.map(({file})=>__MUSIC_FILES__.includes(file)
  ? import.meta.env.BASE_URL+'music/'+file : undefined)

// Dawn, morning, afternoon, sunset, night. Pick once on entry so a clock
// boundary never interrupts playback or overrides a manual choice.
const schedule=[
  [4,0,5,2,1], // January
  [7,6,0,1,5],
  [4,6,7,2,0],
  [6,4,7,2,5],
  [4,6,2,7,1],
  [0,5,3,1,7],
  [3,0,1,5,3],
  [5,4,3,1,0],
  [4,7,6,2,1],
  [0,7,5,2,3],
  [5,3,0,1,7],
  [4,0,7,1,0]  // December
]
export function openingTrack(date=new Date()){
  const h=date.getHours()
  const slot=h<5 || h>=20 ? 4 : h<8 ? 0 : h<12 ? 1 : h<17 ? 2 : 3
  const picks=schedule[date.getMonth()]
  const choice=picks[slot]
  if(!audioUrls.some(Boolean)) return choice
  const priority=[...picks.slice(slot),...picks.slice(0,slot),...tracks.keys()]
  return priority.find(i=>audioUrls[i]) ?? choice
}
