import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base: './' 로 두면 어느 주소 아래에 올려도 파일 경로가 깨지지 않아요.
export default defineConfig({
  base: './',
  plugins: [react()],
})
