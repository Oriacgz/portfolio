import type { Season } from './seasons'
import { camera } from './journey'

// Filtered stereo noise, slowly modulated to suggest gusts and breaking waves.
export function createAmbience() {
  const context = new AudioContext()
  const master = context.createGain()
  master.gain.value = 0
  master.connect(context.destination)
  const noise = context.createBuffer(2,context.sampleRate*5,context.sampleRate)
  for(let channel=0;channel<2;channel++) {
    const data = noise.getChannelData(channel)
    for(let i=0;i<data.length;i++) data[i]=Math.random()*2-1
  }

  function layer(hz:number, rate:number, pan:number) {
    const source = context.createBufferSource()
    source.buffer = noise
    source.loop = true
    const filter = context.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = hz
    filter.Q.value = .85
    const pulse = context.createOscillator()
    pulse.frequency.value = rate
    const range = context.createGain()
    range.gain.value = hz*.45
    pulse.connect(range).connect(filter.frequency)
    const gain = context.createGain()
    gain.gain.value = 0
    const position = context.createStereoPanner()
    position.pan.value = pan
    source.connect(filter).connect(gain).connect(position).connect(master)
    pulse.start()
    source.start(0,Math.random()*4)
    return gain.gain
  }

  const wind=layer(245,.081,-.22)
  const snow=layer(2200,.134,.25)
  const rain=layer(1450,.31,-.18)
  const waves=layer(640,.19,.4)
  const spray=layer(3700,.23,-.4)
  return {
    start:()=>context.resume(),
    volume(value:number) {
      master.gain.setTargetAtTime(value,context.currentTime,.055)
    },
    move(progress:number,season:Season) {
      const lake=camera(progress).descent
      const now=context.currentTime
      wind.setTargetAtTime((.56-.38*lake)*season.wind,now,.35)
      snow.setTargetAtTime((.035-.02*lake)*season.snow,now,.35)
      rain.setTargetAtTime(.32*season.rain,now,.55)
      waves.setTargetAtTime(.32*lake*(1-season.ice),now,.35)
      spray.setTargetAtTime(.067*lake,now,.35)
    },
    close:()=>context.close()
  }
}
