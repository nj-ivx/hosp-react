import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Set to your GitHub Pages repo path. Since this deploys to
// nj-ivx.github.io/hosp/, base must be '/hosp/'. If you ever move
// this to a root user/org site (nj-ivx.github.io itself), change
// this back to '/'.
export default defineConfig({
  plugins: [react()],
  base: '/hosp-react/',
})
