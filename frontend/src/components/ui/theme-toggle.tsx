import { Sun, Moon, Monitor, Check } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { useTheme } from "@/hooks/useTheme"

export function ThemeToggle() {

    const { theme, resolvedTheme, setTheme } = useTheme()

    return (
        <DropdownMenu>

            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Change theme"
                >
                    {resolvedTheme === "dark" ? (
                        <Moon className="size-4" />
                    ) : (
                        <Sun className="size-4" />
                    )}
                </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-36">

                <DropdownMenuItem onSelect={() => setTheme("light")}>
                    <Sun className="size-4" />
                    Light
                    {theme === "light" && (
                        <Check className="ml-auto size-4" />
                    )}
                </DropdownMenuItem>

                <DropdownMenuItem onSelect={() => setTheme("dark")}>
                    <Moon className="size-4" />
                    Dark
                    {theme === "dark" && (
                        <Check className="ml-auto size-4" />
                    )}
                </DropdownMenuItem>

                <DropdownMenuItem onSelect={() => setTheme("system")}>
                    <Monitor className="size-4" />
                    System
                    {theme === "system" && (
                        <Check className="ml-auto size-4" />
                    )}
                </DropdownMenuItem>

            </DropdownMenuContent>

        </DropdownMenu>
    )
}