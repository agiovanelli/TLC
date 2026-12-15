import { useEffect, useRef } from "react"

import { cn } from "@/lib/utils"

interface SelectionCheckboxProps {
    checked: boolean
    indeterminate?: boolean
    disabled?: boolean
    label: string
    onChange: (checked: boolean) => void
    className?: string
}

export function SelectionCheckbox({
    checked,
    indeterminate = false,
    disabled = false,
    label,
    onChange,
    className,
}: SelectionCheckboxProps) {
    const inputRef = useRef<HTMLInputElement>(null)

    // Lo stato intermedio indica che solo una parte dei casi è selezionata.
    useEffect(() => {
        if (inputRef.current) {
            inputRef.current.indeterminate = indeterminate
        }
    }, [indeterminate])

    return (
        <input
            ref={inputRef}
            type="checkbox"
            checked={checked}
            disabled={disabled}
            aria-label={label}
            aria-checked={indeterminate ? "mixed" : checked}
            onChange={(event) => onChange(event.target.checked)}
            className={cn(
                "size-3.5 shrink-0 cursor-pointer accent-primary",
                "disabled:cursor-not-allowed disabled:opacity-50",
                className,
            )}
        />
    )
}
