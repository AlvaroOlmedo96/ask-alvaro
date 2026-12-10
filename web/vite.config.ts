import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Local dev → Firebase emulator (functions)
      "/api": {
        target: "http://127.0.0.1:5001/alvaro-olmedo/us-central1",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, "/askAlvaroChat"),
      },
    },
  },
});