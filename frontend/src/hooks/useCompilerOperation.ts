// Espone lo stato delle operazioni del compilatore e le informazioni temporali.
import { useEffect, useState } from "react"

import { useCompilerOperationStore } from "@/stores/compilerOperationStore"

import {
    getCompilerOperationDuration,
    getCompilerOperationMessage,
    isCompilerOperationBusy,
    isCompilerOperationFinished,
} from "@/features/compiler/utils/compilerOperationUtils"

import type { CompilerOperation, CompilerOperationKind } from "@/types/compilerOperation"

interface CompilerOperationView {
    operation: CompilerOperation | null

    isBusy: boolean

    isAnalyzing: boolean

    isGenerating: boolean

    isRunning: boolean

    isFinished: boolean

    message: string
}

export function useCompilerOperation(): CompilerOperationView {
    const operation = useCompilerOperationStore((state) => state.operation)

    const isBusy = isCompilerOperationBusy(operation)

    function isRunningKind(kind: CompilerOperationKind): boolean {
        return isBusy && operation?.kind === kind
    }

    return {
        operation,

        isBusy,

        isAnalyzing: isRunningKind("analyze"),

        isGenerating: isRunningKind("generate"),

        isRunning: isRunningKind("run"),

        isFinished: isCompilerOperationFinished(operation),

        message: getCompilerOperationMessage(operation),
    }
}

interface OperationClock {
    operationId: string

    timestamp: number
}

export function useCompilerOperationElapsedTime(): number | undefined {
    const operation = useCompilerOperationStore((state) => state.operation)

    const runningOperationId = operation?.status === "running" ? operation.operationId : null

    const [clock, setClock] = useState<OperationClock | null>(null)

    useEffect(() => {
        if (runningOperationId === null) {
            return
        }

        const intervalId = window.setInterval(() => {
            setClock({
                operationId: runningOperationId,

                timestamp: Date.now(),
            })
        }, 100)

        return () => {
            window.clearInterval(intervalId)
        }
    }, [runningOperationId])

    if (!operation) {
        return undefined
    }

    const currentTimestamp =
        clock?.operationId === operation.operationId ? clock.timestamp : operation.startedAt

    return getCompilerOperationDuration(operation, currentTimestamp)
}
