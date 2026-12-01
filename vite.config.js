import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite' // Eğer tailwind kullanıyorsanız bu satır olmalı

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(), // Eğer tailwind kullanıyorsanız bu satır olmalı
  ],
  // EN KRİTİK SATIR: Bu ayar dosya yollarının bozulmasını önler
  base: "./",
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "vendor",
              test: /node_modules[\\/]/,
              maxSize: 350_000,
              priority: 10,
            },
          ],
        },
      },
    },
  },
})