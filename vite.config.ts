import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  base: '/day37/',
  build: { outDir: 'dist/day37' },
  plugins: [vue()],
})
