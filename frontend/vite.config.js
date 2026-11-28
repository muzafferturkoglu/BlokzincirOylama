// Vite ayar dosyası
// Vite: web sitesini geliştirirken anında yenileyen ve yayın için derleyen araç.

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173, // geliştirme adresi: http://localhost:5173
  },
  build: {
    rolldownOptions: {
      output: {
        // Büyük kütüphaneler ayrı dosyalara: ilk açılışta tek dev dosya inmez, tarayıcı önbelleği
        // site kodu değişse bile kütüphaneleri yeniden indirmez.
        codeSplitting: {
          groups: [
            { name: "ethers", test: /node_modules[\\/](ethers|@noble|@adraffy)/ },
            { name: "react", test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/ },
          ],
        },
      },
    },
  },
});
