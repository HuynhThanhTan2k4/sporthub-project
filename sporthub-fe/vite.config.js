import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        // Backend Spring Boot lắng nghe ở prefix /api (@RequestMapping("/api/..."))
        // nên giữ nguyên đường dẫn chuyển tiếp tới BE, không rewrite.
      },
    },
  },
})
