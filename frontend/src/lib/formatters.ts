import type { RuntimeValue } from "@/types/execution"

// Utilizza unità decimali per mostrare in modo leggibile le dimensioni dei file.
export function formatFileSize(bytes: number): string {
    if (bytes === 0) {
        return "0 B"
    }

    const units = ["B", "KB", "MB", "GB", "TB"]

    const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1000)), units.length - 1)

    const value = bytes / Math.pow(1000, index)

    const decimals = index === 0 ? 0 : 1

    return `${value.toFixed(decimals)} ${units[index]}`
}

// Mantiene la rappresentazione dei valori coerente con la sintassi del linguaggio.
export function formatRuntimeValue(value: RuntimeValue): string {
    if (value === null) {
        return "NULL"
    }

    if (typeof value === "boolean") {
        return value ? "TRUE" : "FALSE"
    }

    if (typeof value === "string") {
        return JSON.stringify(value)
    }

    return String(value)
}

// Formato condiviso delle durate, anche quando il dato non è disponibile.
export function formatDuration(durationMs: number | undefined): string {
    if (durationMs === undefined || !Number.isFinite(durationMs) || durationMs < 0) {
        return "—"
    }

    if (durationMs >= 1000) {
        return `${(durationMs / 1000).toFixed(2)} s`
    }

    return `${Number(durationMs.toFixed(2))} ms`
}
