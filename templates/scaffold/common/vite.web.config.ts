import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
import { defineConfig } from "vite-plus";

export default defineConfig({
  plugins: [react({ compiler: true }), tailwindcss()],
  server: {
    host: "localhost",
    port: 5173,
    strictPort: true,
{{#if api}}
    proxy: {
      "/api": {
        target: "http://localhost:3001",
        changeOrigin: true,
      },
    },
{{/if}}
  },
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "src"),
    },
  },
});
