import js from "@eslint/js"
import globals from "globals"
import reactHooks from "eslint-plugin-react-hooks"
import reactRefresh from "eslint-plugin-react-refresh"
import tseslint from "typescript-eslint"
import { defineConfig, globalIgnores } from "eslint/config"

export default defineConfig([
    // Esclude gli output generati, non le feature con nomi simili.
    globalIgnores(["dist/**", "dist-ssr/**", "coverage/**"]),
    {
        files: ["**/*.{ts,tsx}"],
        extends: [
            js.configs.recommended,
            tseslint.configs.recommended,
            reactHooks.configs.flat.recommended,
            reactRefresh.configs.vite,
        ],
        languageOptions: {
            globals: globals.browser,
        },
    },

    // La configurazione Vite viene eseguita in ambiente Node.js.
    {
        files: ["vite.config.ts", "vitest.config.ts"],
        languageOptions: {
            globals: globals.node,
        },
    },

    // I test vengono eseguiti in Node e importano esplicitamente le API Vitest.
    {
        files: ["tests/**/*.ts"],
        languageOptions: {
            globals: globals.node,
        },
    },

    // Consente ai componenti shadcn/ui di esportare anche le varianti di stile.
    {
        files: ["src/components/ui/**/*.{ts,tsx}"],
        rules: {
            "react-refresh/only-export-components": [
                "error",
                {
                    allowConstantExport: true,
                    allowExportNames: ["buttonVariants", "tabsListVariants"],
                },
            ],
        },
    },
])
