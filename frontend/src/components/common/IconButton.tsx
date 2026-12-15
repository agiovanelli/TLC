import type { ComponentProps } from "react"
import type { LucideIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

import { cn } from "@/lib/utils"

type BaseButtonProps = Omit<ComponentProps<typeof Button>, "children" | "asChild" | "aria-label">

interface IconButtonProps extends BaseButtonProps {
    icon: LucideIcon
    label: string
    tooltip?: string | false
    tooltipSide?: ComponentProps<typeof TooltipContent>["side"]
    iconClassName?: string
}

export function IconButton({
    icon: Icon,
    label,
    tooltip,
    tooltipSide = "top",
    iconClassName,
    variant = "ghost",
    size = "icon-xs",
    type = "button",
    disabled,
    ...props
}: IconButtonProps) {
    // Mantiene un nome accessibile anche quando il pulsante contiene solo un’icona.
    const button = (
        <Button
            {...props}
            type={type}
            variant={variant}
            size={size}
            disabled={disabled}
            aria-label={label}
        >
            <Icon aria-hidden="true" className={cn("size-3.5", iconClassName)} />
        </Button>
    )

    if (tooltip === false) {
        return button
    }

    // Il contenitore consente il tooltip anche sui pulsanti disabilitati.
    return (
        <Tooltip>
            <TooltipTrigger asChild>
                {disabled ? <span className="inline-flex shrink-0">{button}</span> : button}
            </TooltipTrigger>

            <TooltipContent side={tooltipSide}>{tooltip ?? label}</TooltipContent>
        </Tooltip>
    )
}
