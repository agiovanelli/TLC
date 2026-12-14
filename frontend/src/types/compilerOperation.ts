export type CompilerOperationKind = "analyze" | "generate" | "run"

export type CompilerOperationStatus = "running" | "success" | "error" | "cancelled" | "discarded"

export type CompilerOperationErrorKind =
    "CLIENT_UNAVAILABLE" | "TRANSPORT" | "INVALID_RESPONSE" | "COMPILER" | "UNKNOWN"

export interface CompilerOperationError {
    kind: CompilerOperationErrorKind

    message: string

    code?: string
}

export interface CompilerOperation {
    operationId: string

    documentId: string

    kind: CompilerOperationKind

    status: CompilerOperationStatus

    startedAt: number

    finishedAt?: number

    message?: string

    error?: CompilerOperationError
}
