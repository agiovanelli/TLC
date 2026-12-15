import path from "node:path"
import { defineConfig } from "vitest/config"

export default defineConfig({
    // Usa gli stessi alias del frontend senza avviare i plugin grafici di Vite.
    resolve: {
        alias: {
            "@": path.resolve(import.meta.dirname, "./src"),
        },
    },
    test: {
        environment: "node",
        include: ["tests/{unit,integration}/**/*.test.ts"],
        globals: false,
        isolate: true,
        clearMocks: true,
        restoreMocks: true,
        coverage: {
            provider: "v8",
            reporter: ["text", "html", "lcov"],
            reportsDirectory: "./coverage",
            // Misura la logica applicativa, non i componenti grafici o i tipi.
            include: [
                "src/lib/**/*.ts",
                "src/features/**/utils/**/*.ts",
                "src/stores/**/*.ts",
                "src/services/**/*.ts",
            ],
        },
    },
})
