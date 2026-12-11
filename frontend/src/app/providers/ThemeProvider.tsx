import { useEffect, useState } from "react"
import type { ReactNode } from "react"

import { ThemeContext } from "./ThemeContext"
import type { Theme, ResolvedTheme } from "./ThemeContext"

interface ThemeProviderProps {
    children: ReactNode
    defaultTheme?: Theme
    storageKey?: string
}

function resolveTheme(theme: Theme): ResolvedTheme {
    if (theme !== "system") {
        return theme
    }

    return window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
}

export function ThemeProvider({
    children,
    defaultTheme = "dark",
    storageKey = "workspace-theme",
}: ThemeProviderProps) {

    const [theme, setTheme] = useState<Theme>(() => {
        const storedTheme = localStorage.getItem(storageKey)

        if (
            storedTheme === "light" ||
            storedTheme === "dark" ||
            storedTheme === "system"
        ) {
            return storedTheme
        }

        return defaultTheme
    })

    const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(
        () => resolveTheme("system")
    )

    const resolvedTheme =
        theme === "system" ? systemTheme : theme

    useEffect(() => {
        const media = window.matchMedia(
            "(prefers-color-scheme: dark)"
        )

        function handleChange(event: MediaQueryListEvent) {
            setSystemTheme(event.matches ? "dark" : "light")
        }

        media.addEventListener("change", handleChange)

        return () => {
            media.removeEventListener("change", handleChange)
        }
    }, [])

    useEffect(() => {
        const root = document.documentElement

        root.classList.remove("light", "dark")
        root.classList.add(resolvedTheme)

        root.style.colorScheme = resolvedTheme
    }, [resolvedTheme])

    useEffect(() => {
        localStorage.setItem(storageKey, theme)
    }, [theme, storageKey])

    return (
        <ThemeContext.Provider
            value={{
                theme,
                resolvedTheme,
                setTheme,
            }}
        >
            {children}
        </ThemeContext.Provider>
    )
}