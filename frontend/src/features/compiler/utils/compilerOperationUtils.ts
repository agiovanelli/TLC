import type {
    CompilerOperation,
    CompilerOperationKind,
    CompilerOperationStatus,
} from "@/types/compilerOperation"

export const COMPILER_OPERATION_LABELS: Record<CompilerOperationKind, string> = {
    analyze: "Analysis",
    generate: "Generation",
    run: "Execution",
}

export const COMPILER_OPERATION_ACTION_LABELS: Record<CompilerOperationKind, string> = {
    analyze: "Analyze",
    generate: "Generate",
    run: "Run",
}

export const COMPILER_OPERATION_RUNNING_LABELS: Record<CompilerOperationKind, string> = {
    analyze: "Analyzing",
    generate: "Generating test cases",
    run: "Executing test cases",
}

export const COMPILER_OPERATION_STATUS_LABELS: Record<CompilerOperationStatus, string> = {
    running: "Running",
    success: "Completed",
    error: "Failed",
    cancelled: "Cancelled",
    discarded: "Discarded",
}

export function getCompilerOperationDuration(
    operation: CompilerOperation | null,
    now: number,
): number | undefined {
    if (!operation) {
        return undefined
    }

    const endTime = operation.finishedAt ?? now

    return Math.max(0, endTime - operation.startedAt)
}

export function getCompilerOperationMessage(operation: CompilerOperation | null): string {
    if (!operation) {
        return "Ready"
    }

    if (operation.message) {
        return operation.message
    }

    const label = COMPILER_OPERATION_LABELS[operation.kind]

    switch (operation.status) {
        case "running":
            return `${COMPILER_OPERATION_RUNNING_LABELS[operation.kind]}...`

        case "success":
            return `${label} completed`

        case "error":
            return operation.error?.message ?? `${label} failed`

        case "cancelled":
            return `${label} cancelled`

        case "discarded":
            return `${label} results discarded`
    }
}

export function isCompilerOperationBusy(operation: CompilerOperation | null): boolean {
    return operation?.status === "running"
}

export function isCompilerOperationFinished(operation: CompilerOperation | null): boolean {
    return operation !== null && operation.status !== "running"
}

export function isCompilerOperationForDocument(
    operation: CompilerOperation | null,
    documentId: string | null,
): boolean {
    return operation !== null && documentId !== null && operation.documentId === documentId
}
