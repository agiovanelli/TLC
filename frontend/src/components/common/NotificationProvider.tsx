import { Toaster } from "sonner"

import { useTheme } from "@/hooks/useTheme"

export function NotificationProvider() {
    const { resolvedTheme } = useTheme()

    return (
        <Toaster
            theme={resolvedTheme}
            position="bottom-right"
            closeButton
            richColors
            visibleToasts={4}
            duration={4000}
            toastOptions={{
                className: "font-sans",
                style: {
                    background: "var(--popover)",
                    color: "var(--popover-foreground)",
                    borderColor: "var(--border)",
                },
            }}
        />
    )
}
