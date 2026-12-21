import { readdirSync } from 'node:fs'
import { defineConfig } from 'vite'

// Keep the MP3s in public/music; only the inventory belongs in the JS bundle.
export default defineConfig({
  define:{__MUSIC_FILES__:JSON.stringify(readdirSync(new URL('./public/music/',import.meta.url))
    .filter(name=>name.endsWith('-instrumental.mp3')))}
})
