import path from "node:path"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"

export default defineConfig({
    // Plugin per la trasformazione dei componenti React e degli stili.
    plugins: [react(), tailwindcss()],
    // Alias condiviso con la configurazione TypeScript.
    resolve: {
        alias: {
            "@": path.resolve(import.meta.dirname, "./src"),
        },
    },
})
