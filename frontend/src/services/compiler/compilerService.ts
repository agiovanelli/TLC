import { useCompilerClientStore } from "@/stores/compilerClientStore"
import { useCompilerOperationStore } from "@/stores/compilerOperationStore"

import { useDocumentStore } from "@/stores/documentStore"
import { useAnalysisStore } from "@/stores/analysisStore"
import { useGenerationStore } from "@/stores/generationStore"
import { useViewerPreferencesStore } from "@/stores/viewerPreferencesStore"

import { EMPTY_EXCLUDED_CASE_KEYS } from "@/features/generation/utils/generationUtils"

import { COMPILER_OPERATION_LABELS } from "@/features/compiler/utils/compilerOperationUtils"

import { createCompilerContext, isCompilerContextCurrent } from "./compilerContext"

import { getCompilerAvailability } from "./compilerAvailability"

import { useLibraryStore } from "@/stores/libraryStore"

import {
    validateAnalyzeResponse,
    validateGenerateResponse,
    validateRunResponse,
} from "./compilerResponseValidator"

import type { CompilerClient } from "./compilerClient"

import type { AnalyzeRequest, GenerateRequest, RunRequest, CompilerContext } from "@/types/compiler"

import type { CompilerOperationKind, CompilerOperationError } from "@/types/compilerOperation"

import type { DocumentAnalysis } from "@/types/analysis"

interface ActiveCompilerOperation {
    operationId: string

    controller: AbortController

    context: CompilerContext

    client: CompilerClient

    previousAnalysis: DocumentAnalysis | undefined
}

// Mantiene il contesto della richiesta e il controllo della cancellazione.
let activeOperation: ActiveCompilerOperation | null = null

// TODO: distinguere gli errori di trasporto e del compilatore nel client concreto.
function getOperationError(error: unknown): CompilerOperationError {
    return {
        kind: "UNKNOWN",

        message: error instanceof Error ? error.message : "An unexpected compiler error occurred",
    }
}

function failInvalidResponse(operationId: string, message: string): void {
    useCompilerOperationStore.getState().failOperation(operationId, {
        kind: "INVALID_RESPONSE",

        message,
    })
}

function getDocumentAvailability(documentId: string) {
    const document = useDocumentStore.getState().documents.find((item) => item.id === documentId)

    const analysisState = useAnalysisStore.getState()

    const analysis = analysisState.reports[documentId]

    const storedSelection = useGenerationStore.getState().selections[documentId]

    const generationId = analysis?.generation?.generationId

    const excludedCaseKeys =
        storedSelection && storedSelection.generationId === generationId
            ? storedSelection.excludedCaseKeys
            : EMPTY_EXCLUDED_CASE_KEYS

    return getCompilerAvailability({
        document,

        analysis,

        analysisStatus: analysisState.analysisStatuses[documentId],

        clientAvailable: useCompilerClientStore.getState().client !== null,

        isBusy:
            useCompilerOperationStore.getState().isOperationRunning() ||
            useLibraryStore.getState().libraries.some((library) => library.status === "LOADING"),

        excludedCaseKeys,
    })
}

function beginOperation(
    documentId: string,
    kind: CompilerOperationKind,
): ActiveCompilerOperation | undefined {
    const availability = getDocumentAvailability(documentId)

    if (!availability[kind].enabled) {
        return undefined
    }

    const client = useCompilerClientStore.getState().client

    const context = createCompilerContext(documentId)

    if (!client || !context) {
        return undefined
    }

    const previousAnalysis = useAnalysisStore.getState().reports[documentId]

    const operation = useCompilerOperationStore.getState().startOperation(documentId, kind)

    if (!operation) {
        return undefined
    }

    const execution: ActiveCompilerOperation = {
        operationId: operation.operationId,

        controller: new AbortController(),

        context,

        client,

        previousAnalysis,
    }

    activeOperation = execution

    return execution
}

// Accetta la risposta solo se appartiene ancora al contesto corrente.
function canApplyOperationResult(operation: ActiveCompilerOperation): boolean {
    const operationState = useCompilerOperationStore.getState()

    if (!operationState.isOperationRunning(operation.operationId)) {
        return false
    }

    if (operation.controller.signal.aborted) {
        operationState.cancelOperation(operation.operationId)

        return false
    }

    if (!isCompilerContextCurrent(operation.context)) {
        operationState.discardOperation(
            operation.operationId,

            "Results discarded because the source or libraries changed",
        )

        return false
    }

    if (useCompilerClientStore.getState().client !== operation.client) {
        operationState.discardOperation(
            operation.operationId,

            "Results discarded because the compiler client changed",
        )

        return false
    }

    const currentAnalysis = useAnalysisStore.getState().reports[operation.context.source.documentId]

    if (currentAnalysis !== operation.previousAnalysis) {
        operationState.discardOperation(
            operation.operationId,

            "Results discarded because the analysis state changed",
        )

        return false
    }

    return true
}

function handleOperationError(operation: ActiveCompilerOperation, error: unknown): void {
    const state = useCompilerOperationStore.getState()

    if (!state.isOperationRunning(operation.operationId)) {
        return
    }

    if (operation.controller.signal.aborted) {
        state.cancelOperation(operation.operationId)

        return
    }

    if (!canApplyOperationResult(operation)) {
        return
    }

    state.failOperation(
        operation.operationId,

        getOperationError(error),
    )
}

function releaseOperation(operation: ActiveCompilerOperation): void {
    if (activeOperation?.operationId === operation.operationId) {
        activeOperation = null
    }
}

export async function analyzeDocument(documentId: string): Promise<boolean> {
    const operation = beginOperation(
        documentId,

        "analyze",
    )

    if (!operation) {
        return false
    }

    try {
        const request: AnalyzeRequest = {
            requestId: operation.operationId,

            context: operation.context,
        }

        const response = await operation.client.analyze(request, {
            signal: operation.controller.signal,
        })

        if (!canApplyOperationResult(operation)) {
            return false
        }

        if (!validateAnalyzeResponse(request, response)) {
            failInvalidResponse(
                operation.operationId,

                "The compiler returned an invalid analysis response",
            )

            return false
        }

        const applied = useAnalysisStore.getState().applyAnalyzeResponse(response)

        if (!applied) {
            failInvalidResponse(
                operation.operationId,

                "Unable to apply analysis reports",
            )

            return false
        }

        useGenerationStore.getState().clearDocumentSelection(documentId)

        useViewerPreferencesStore.getState().clearExecutionInspection(documentId)

        useCompilerOperationStore.getState().succeedOperation(
            operation.operationId,

            response.status === "SUCCESS"
                ? "Analysis completed"
                : "Analysis completed with source errors",
        )

        return true
    } catch (error) {
        handleOperationError(operation, error)

        return false
    } finally {
        releaseOperation(operation)
    }
}

export async function generateDocumentTests(documentId: string): Promise<boolean> {
    const operation = beginOperation(
        documentId,

        "generate",
    )

    if (!operation) {
        return false
    }

    try {
        const configuration = {
            ...useGenerationStore.getState().configuration,
        }

        const request: GenerateRequest = {
            requestId: operation.operationId,

            context: operation.context,

            configuration,
        }

        const response = await operation.client.generate(request, {
            signal: operation.controller.signal,
        })

        if (!canApplyOperationResult(operation)) {
            return false
        }

        if (!validateGenerateResponse(request, response)) {
            failInvalidResponse(
                operation.operationId,

                "The compiler returned an invalid generation response",
            )

            return false
        }

        if (response.report.generationId === operation.previousAnalysis?.generation?.generationId) {
            failInvalidResponse(
                operation.operationId,

                "The compiler reused a previous generation identifier",
            )

            return false
        }

        const applied = useAnalysisStore.getState().applyGenerateResponse(response)

        if (!applied) {
            failInvalidResponse(
                operation.operationId,

                "Unable to apply generation report",
            )

            return false
        }

        useGenerationStore.getState().clearDocumentSelection(documentId)

        useViewerPreferencesStore.getState().clearExecutionInspection(documentId)

        const generatedCaseCount = response.report.tests.reduce(
            (count, test) => count + test.cases.length,

            0,
        )

        useCompilerOperationStore.getState().succeedOperation(
            operation.operationId,

            `${generatedCaseCount} test cases generated`,
        )

        return true
    } catch (error) {
        handleOperationError(operation, error)

        return false
    } finally {
        releaseOperation(operation)
    }
}

export async function runDocumentTests(documentId: string): Promise<boolean> {
    const availability = getDocumentAvailability(documentId)

    if (!availability.run.enabled) {
        return false
    }

    const cases = availability.selectedCases.map((testCase) => ({
        ...testCase,
    }))

    const generation = useAnalysisStore.getState().reports[documentId]?.generation

    if (!generation || cases.length === 0) {
        return false
    }

    const operation = beginOperation(
        documentId,

        "run",
    )

    if (!operation) {
        return false
    }

    try {
        const request: RunRequest = {
            requestId: operation.operationId,

            context: operation.context,

            generationId: generation.generationId,

            cases,
        }

        const response = await operation.client.run(request, {
            signal: operation.controller.signal,
        })

        if (!canApplyOperationResult(operation)) {
            return false
        }

        const currentGeneration = useAnalysisStore.getState().reports[documentId]?.generation

        if (currentGeneration !== generation) {
            useCompilerOperationStore.getState().discardOperation(
                operation.operationId,

                "Results discarded because the generation changed",
            )

            return false
        }

        if (!validateRunResponse(request, response, generation)) {
            failInvalidResponse(
                operation.operationId,

                "The compiler returned an invalid execution response",
            )

            return false
        }

        if (response.execution.executionId === operation.previousAnalysis?.execution?.executionId) {
            failInvalidResponse(
                operation.operationId,

                "The compiler reused a previous execution identifier",
            )

            return false
        }

        const applied = useAnalysisStore.getState().applyRunResponse(request, response)

        if (!applied) {
            failInvalidResponse(
                operation.operationId,

                "Unable to apply execution reports",
            )

            return false
        }

        useViewerPreferencesStore.getState().clearExecutionInspection(documentId)

        const executedCaseCount = response.execution.results.length

        useCompilerOperationStore.getState().succeedOperation(
            operation.operationId,

            `${executedCaseCount}/${cases.length} selected test cases executed`,
        )

        return true
    } catch (error) {
        handleOperationError(operation, error)

        return false
    } finally {
        releaseOperation(operation)
    }
}

export async function analyzeActiveDocument(): Promise<boolean> {
    const documentId = useDocumentStore.getState().activeDocumentId

    return documentId ? analyzeDocument(documentId) : false
}

export async function generateActiveDocumentTests(): Promise<boolean> {
    const documentId = useDocumentStore.getState().activeDocumentId

    return documentId ? generateDocumentTests(documentId) : false
}

export async function runActiveDocumentTests(): Promise<boolean> {
    const documentId = useDocumentStore.getState().activeDocumentId

    return documentId ? runDocumentTests(documentId) : false
}

export function cancelCompilerOperation(): boolean {
    const operation = activeOperation

    const state = useCompilerOperationStore.getState()

    if (!operation || !state.isOperationRunning(operation.operationId)) {
        return false
    }

    const currentOperation = state.operation

    const label = currentOperation ? COMPILER_OPERATION_LABELS[currentOperation.kind] : "Operation"

    const cancelled = state.cancelOperation(
        operation.operationId,

        `${label} cancelled`,
    )

    if (!cancelled) {
        return false
    }

    releaseOperation(operation)

    operation.controller.abort()

    return true
}
