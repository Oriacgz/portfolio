import { existsSync, readdirSync } from 'node:fs'
import { defineConfig } from 'vite'

// Keep the MP3s in public/music; only the inventory belongs in the JS bundle.
const music = new URL('./public/music/',import.meta.url)
const files = existsSync(music) ? readdirSync(music) : []
const shots=new URL('./public/shots/',import.meta.url)
const images=existsSync(shots)?readdirSync(shots).filter(f=>/^[a-z]+\.(png|jpe?g|webp|avif)$/i.test(f)):[]
export default defineConfig({
  define:{__SHOTS__:JSON.stringify(images),__MUSIC_FILES__:JSON.stringify(files
    .filter(name=>name.endsWith('-instrumental.mp3')))}
})
