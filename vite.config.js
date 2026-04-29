// vite.config.js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";



export default defineConfig({
  //  Important for deployment in subdirectory
 

  plugins: [
    react(),
    tailwindcss(),
  ],

  /* ---------- Dev server settings ---------- */
  server: {
    host: "0.0.0.0", // allow LAN access
    port: 5110,

    /* --- Optional: proxy API calls --- */
    proxy: {
      "/api": {
       
        changeOrigin: true,
        secure: false,
      },
    },
  },

  /* ---------- Optimize dependencies ---------- */
  optimizeDeps: {
    include: ["axios"],
  },
});
