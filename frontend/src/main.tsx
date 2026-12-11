import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import { TooltipProvider } from "@/components/ui/tooltip"
import { ThemeProvider } from "@/app/providers/ThemeProvider"

import "./index.css"
import App from "./App.tsx"

createRoot(document.getElementById("root")!).render(
    <StrictMode>

        <ThemeProvider defaultTheme="dark">

            <TooltipProvider delayDuration={300}>

                <App />

            </TooltipProvider>

        </ThemeProvider>

    </StrictMode>,
)