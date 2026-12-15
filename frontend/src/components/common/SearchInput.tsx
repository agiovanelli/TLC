import { Search, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface SearchInputProps {
    value: string
    onChange: (value: string) => void
    placeholder?: string
    label?: string
    disabled?: boolean
    className?: string
}

// Il valore della ricerca è gestito dal componente chiamante.
export function SearchInput({
    value,
    onChange,
    placeholder = "Search...",
    label = "Search",
    disabled = false,
    className,
}: SearchInputProps) {
    return (
        <div
            className={cn(
                "flex h-7 min-w-0 items-center gap-2 rounded-md",
                "border bg-workspace px-2 focus-within:border-ring",
                className,
            )}
        >
            <Search aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />

            <input
                type="text"
                aria-label={label}
                value={value}
                disabled={disabled}
                placeholder={placeholder}
                onChange={(event) => onChange(event.target.value)}
                className="w-full min-w-0 flex-1 bg-transparent
                           text-xs outline-none
                           placeholder:text-muted-foreground
                           disabled:opacity-50"
            />

            {value && (
                <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`Clear ${label.toLowerCase()}`}
                    disabled={disabled}
                    onClick={() => onChange("")}
                >
                    <X className="size-3" />
                </Button>
            )}
        </div>
    )
}
