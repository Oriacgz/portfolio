export const tracks = [
  {file:'k-instrumental.mp3', tint:0xa6b8cb, title:"K."},
  {file:'apocalypse-instrumental.mp3', tint:0x998cae, title:"Apocalypse"},
  {file:'sunsetz-instrumental.mp3', tint:0xe6ae91, title:"Sunsetz"},
  {file:'cry-instrumental.mp3', tint:0x779bb7, title:"Cry"},
  {file:'sweet-instrumental.mp3', tint:0xd5a3a8, title:"Sweet"},
]


// Vite copies public assets unchanged. Discover only the filenames at build time.
declare const __MUSIC_FILES__:string[]
export const audioUrls=tracks.map(({file})=>__MUSIC_FILES__.includes(file)
  ? import.meta.env.BASE_URL+'music/'+file : undefined)

// Dawn, morning, afternoon, sunset, night. Pick once on entry so a clock
// boundary never interrupts playback or overrides a manual choice.
const schedule=[
  [4,0,3,2,1], // January
  [2,4,0,1,3],
  [3,4,1,2,0],
  [4,0,1,2,3],
  [0,4,2,3,1],
  [0,4,3,1,2],
  [3,0,1,2,4],
  [2,4,3,1,0],
  [3,0,4,2,1],
  [0,1,4,2,3],
  [4,3,0,1,2],
  [4,0,2,1,3]  // December
] as const
export function openingTrack(date=new Date()){
  const h=date.getHours()
  const slot=h<5 || h>=20 ? 4 : h<8 ? 0 : h<12 ? 1 : h<17 ? 2 : 3
  const picks=schedule[date.getMonth()]
  const choice=picks[slot]
  if(!audioUrls.some(Boolean)) return choice
  const priority=[...picks.slice(slot),...picks.slice(0,slot),...tracks.keys()]
  return priority.find(i=>audioUrls[i]) ?? choice
}
