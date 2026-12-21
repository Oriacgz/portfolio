export function hourAt(date=new Date()) {
  return date.getHours()+date.getMinutes()/60+date.getSeconds()/3600+date.getMilliseconds()/3600000
}

// Hour, sky color, night shading, warm light, morning mist.
const keys = [
  [0, 0x0a1231, .78, 0, 0],
  [5, 0x222c58, .68, 0, .09],
  [6, 0xe7a6aa, .33, .35, .25],
  [7, 0xf7d1ab, .09, .22, .32],
  [9, 0x96c8ed, .02, .06, .13],
  [12,0x63b6ef, 0, 0, 0],
  [15,0x82b6df, .04, .12, 0],
  [17,0xf6bc87, .12, .33, 0],
  [18,0xf48c78, .22, .44, .03],
  [19,0x996594, .39, .23, .06],
  [20,0x414980, .56, .05, .06],
  [21,0x192553, .7, 0, .02],
  [24,0x0a1231, .78, 0, 0]
]

export function lighting(hour:number, mix:(a:number,b:number,t:number)=>number) {
  const index=keys.findIndex(key=>key[0]>hour)
  const a=keys[index-1], b=keys[index]
  const t=(hour-a[0])/(b[0]-a[0])
  const ease=t*t*(3-2*t)
  const interpolate=(i:number)=>a[i]+(b[i]-a[i])*ease
  const sun=hour>=6 && hour<19
  const phase=sun?(hour-6)/13:((hour+5)%24)/11
  const altitude=Math.sin(Math.PI*phase)
  const visibility=Math.min(1,altitude*8)
  const darkness=interpolate(2)
  return {
    sky:mix(a[1],b[1],ease), dark:darkness, warmth:interpolate(3),
    mist:interpolate(4), sun, x:.12+.76*phase, y:.91-.68*altitude,
    visibility,
    stars:Math.max(0,Math.min(1,(darkness-.32)/.38)),
    direction:Math.cos(Math.PI*phase)*visibility,
    horizon:mix(0xffd9b5,0x26385e,darkness*1.3)
  }
}
