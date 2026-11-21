// Vite ayar dosyası
// Vite: web sitesini geliştirirken anında yenileyen ve yayın için derleyen araç.

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173, // geliştirme adresi: http://localhost:5173
  },
});
