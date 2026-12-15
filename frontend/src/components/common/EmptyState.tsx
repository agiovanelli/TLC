import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

interface EmptyStateProps {
    icon: LucideIcon
    title: string
    description?: string
    iconColor?: string
    className?: string
    iconClassName?: string
    titleClassName?: string
    descriptionClassName?: string
    children?: ReactNode
}

// Presentazione comune per stati vuoti, errori e report non disponibili.
export function EmptyState({
    icon: Icon,
    title,
    description,
    iconColor = "text-muted-foreground/60",
    className,
    iconClassName,
    titleClassName,
    descriptionClassName,
    children,
}: EmptyStateProps) {
    return (
        <div
            className={cn(
                "flex min-h-0 flex-1 flex-col items-center justify-center",
                "gap-2 overflow-auto p-4 text-center",
                className,
            )}
        >
            <Icon aria-hidden="true" className={cn("size-7 shrink-0", iconColor, iconClassName)} />

            <p className={cn("text-xs font-medium", titleClassName)}>{title}</p>

            {description && (
                <p
                    className={cn(
                        "max-w-80 text-[11px] text-muted-foreground",
                        descriptionClassName,
                    )}
                >
                    {description}
                </p>
            )}

            {children}
        </div>
    )
}
