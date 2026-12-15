import { LoaderCircle } from "lucide-react"

import { cn } from "@/lib/utils"

interface LoadingStateProps {
    message: string
    className?: string
}

// Indicatore condiviso per il caricamento asincrono dei pannelli.
export function LoadingState({ message, className }: LoadingStateProps) {
    return (
        <div
            role="status"
            className={cn(
                "flex min-h-0 items-center justify-center gap-2 text-xs text-muted-foreground",
                className,
            )}
        >
            <LoaderCircle aria-hidden="true" className="size-4 shrink-0 animate-spin" />
            {message}
        </div>
    )
}
