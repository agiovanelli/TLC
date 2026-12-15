import { create } from "zustand"

import type {
    CompilerOperation,
    CompilerOperationKind,
    CompilerOperationStatus,
    CompilerOperationError,
} from "@/types/compilerOperation"

type TerminalOperationStatus = Exclude<CompilerOperationStatus, "running">

interface CompilerOperationCompletion {
    status: TerminalOperationStatus
    message?: string
    error?: CompilerOperationError
}

// Rappresenta lo stato osservabile dell’operazione, non il suo controller asincrono.
interface CompilerOperationState {
    operation: CompilerOperation | null

    startOperation: (documentId: string, kind: CompilerOperationKind) => CompilerOperation | null

    updateOperationMessage: (operationId: string, message: string) => boolean

    completeOperation: (operationId: string, completion: CompilerOperationCompletion) => boolean

    succeedOperation: (operationId: string, message?: string) => boolean

    failOperation: (operationId: string, error: CompilerOperationError) => boolean

    cancelOperation: (operationId: string, message?: string) => boolean

    discardOperation: (operationId: string, message?: string) => boolean

    clearOperation: () => void

    isOperationRunning: (operationId?: string) => boolean
}

export const useCompilerOperationStore = create<CompilerOperationState>((set, get) => ({
    operation: null,

    // Consente una sola operazione del compilatore alla volta.
    startOperation: (documentId, kind) => {
        const currentOperation = get().operation

        if (currentOperation?.status === "running") {
            return null
        }

        const operation: CompilerOperation = {
            operationId: crypto.randomUUID(),
            documentId,
            kind,
            status: "running",
            startedAt: Date.now(),
        }

        set({
            operation,
        })

        return operation
    },

    updateOperationMessage: (operationId, message) => {
        const operation = get().operation

        if (!operation || operation.operationId !== operationId || operation.status !== "running") {
            return false
        }

        set({
            operation: {
                ...operation,
                message,
            },
        })

        return true
    },

    // Una risposta tardiva non può modificare un’operazione già terminata.
    completeOperation: (operationId, completion) => {
        const operation = get().operation

        if (!operation || operation.operationId !== operationId || operation.status !== "running") {
            return false
        }

        set({
            operation: {
                ...operation,

                status: completion.status,

                finishedAt: Date.now(),

                message: completion.message,

                error: completion.status === "error" ? completion.error : undefined,
            },
        })

        return true
    },

    succeedOperation: (operationId, message) =>
        get().completeOperation(operationId, {
            status: "success",
            message,
        }),

    failOperation: (operationId, error) =>
        get().completeOperation(operationId, {
            status: "error",
            message: error.message,
            error,
        }),

    cancelOperation: (operationId, message) =>
        get().completeOperation(operationId, {
            status: "cancelled",
            message: message ?? "Operation cancelled",
        }),

    discardOperation: (operationId, message) =>
        get().completeOperation(operationId, {
            status: "discarded",
            message: message ?? "Operation results discarded",
        }),

    clearOperation: () => {
        if (get().operation?.status === "running") {
            return
        }

        set({
            operation: null,
        })
    },

    isOperationRunning: (operationId) => {
        const operation = get().operation

        return (
            operation?.status === "running" &&
            (operationId === undefined || operation.operationId === operationId)
        )
    },
}))
