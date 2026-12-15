import { afterEach, beforeEach, describe, expect, it } from "vitest"
import {
    analyzeDocument,
    generateDocumentTests,
    runDocumentTests,
    cancelCompilerOperation,
} from "@/services/compiler/compilerService"
import { useAnalysisStore } from "@/stores/analysisStore"
import { useCompilerClientStore } from "@/stores/compilerClientStore"
import { useCompilerOperationStore } from "@/stores/compilerOperationStore"
import { useDocumentStore } from "@/stores/documentStore"
import { useGenerationStore } from "@/stores/generationStore"
import { getGeneratedCaseKey } from "@/features/generation/utils/generationUtils"
import { resetStores } from "../helpers/resetStores"
import { createCompilerClientDouble, deferred } from "../helpers/compilerClientDouble"
import { createDocumentFixture } from "../fixtures/documentFixture"
import type { AnalyzeResponse, RunResponse } from "@/types/compiler"
import { createAnalyzeFixture } from "../fixtures/compilerFixture"
const document = createDocumentFixture()
const id = document.id
const analysis = () => useAnalysisStore.getState().reports[id]
const operation = () => useCompilerOperationStore.getState().operation
const pendingOperations: Promise<boolean>[] = []
function track(promise: Promise<boolean>) {
    pendingOperations.push(promise)
    return promise
}
describe("compilerService", () => {
    beforeEach(() => {
        resetStores()
        useDocumentStore.setState({ documents: [{ ...document }], activeDocumentId: id })
        useCompilerClientStore.getState().setClient(createCompilerClientDouble())
    })
    afterEach(async () => {
        cancelCompilerOperation()
        // Tutte le richieste differite vengono risolte nel finally del rispettivo test.
        await Promise.allSettled(pendingOperations.splice(0))
        resetStores()
    })
    it("completes analyze, generate and a partial run with real stores", async () => {
        expect(await analyzeDocument(id)).toBe(true)
        expect(await generateDocumentTests(id)).toBe(true)
        useGenerationStore
            .getState()
            .setCasesSelected(id, "generation-1", [getGeneratedCaseKey("test-1", "case-1")], false)
        expect(await runDocumentTests(id)).toBe(true)
        expect(analysis().execution?.requestedCases).toEqual([
            { testId: "test-1", caseId: "case-2" },
            { testId: "test-2", caseId: "case-1" },
        ])
        expect(analysis().execution?.results).toHaveLength(2)
        expect(operation()?.status).toBe("success")
    })
    it("blocks generation and execution after invalid source analysis", async () => {
        useCompilerClientStore.getState().setClient(
            createCompilerClientDouble({
                async analyze(request) {
                    return { ...createAnalyzeFixture(request.requestId), status: "INVALID_SOURCE" }
                },
            }),
        )
        expect(await analyzeDocument(id)).toBe(true)
        expect(await generateDocumentTests(id)).toBe(false)
        expect(await runDocumentTests(id)).toBe(false)
        expect(useAnalysisStore.getState().analysisStatuses[id]).toBe("INVALID_SOURCE")
    })
    it("preserves existing reports when an invalid response arrives", async () => {
        const base = createCompilerClientDouble()
        let invalid = false
        useCompilerClientStore.getState().setClient(
            createCompilerClientDouble({
                async analyze(request) {
                    const result = await base.analyze(request)
                    return invalid ? { ...result, requestId: "wrong" } : result
                },
            }),
        )
        expect(await analyzeDocument(id)).toBe(true)
        const previous = analysis()
        invalid = true
        expect(await analyzeDocument(id)).toBe(false)
        expect(analysis()).toBe(previous)
        expect(operation()?.error?.kind).toBe("INVALID_RESPONSE")
    })
    it("rejects a reused generation identifier and preserves the previous run", async () => {
        expect(await analyzeDocument(id)).toBe(true)
        expect(await generateDocumentTests(id)).toBe(true)
        expect(await runDocumentTests(id)).toBe(true)
        const previous = analysis()
        expect(await generateDocumentTests(id)).toBe(false)
        expect(analysis()).toBe(previous)
        expect(operation()?.error?.kind).toBe("INVALID_RESPONSE")
    })
    it("invalidates previous execution after a new successful generation", async () => {
        const base = createCompilerClientDouble()
        let count = 0
        useCompilerClientStore.getState().setClient(
            createCompilerClientDouble({
                async generate(request) {
                    const response = await base.generate(request)
                    response.report.generationId = `generation-${++count}`
                    return response
                },
            }),
        )
        expect(await analyzeDocument(id)).toBe(true)
        expect(await generateDocumentTests(id)).toBe(true)
        expect(await runDocumentTests(id)).toBe(true)
        useGenerationStore
            .getState()
            .setCasesSelected(id, "generation-1", [getGeneratedCaseKey("test-1", "case-1")], false)
        expect(await generateDocumentTests(id)).toBe(true)
        expect(analysis().generation?.generationId).toBe("generation-2")
        expect(analysis().execution).toBeUndefined()
        expect(useGenerationStore.getState().selections[id]).toBeUndefined()
    })
    it("keeps the run selection snapshot even when checkboxes change during execution", async () => {
        const gate = deferred<RunResponse>()
        const base = createCompilerClientDouble()
        let response: RunResponse | undefined
        useCompilerClientStore.getState().setClient(
            createCompilerClientDouble({
                async run(request) {
                    response = await base.run(request)
                    return gate.promise
                },
            }),
        )
        expect(await analyzeDocument(id)).toBe(true)
        expect(await generateDocumentTests(id)).toBe(true)
        const running = track(runDocumentTests(id))
        // Il client ha acquisito la richiesta; la selezione UI può cambiare.
        try {
            useGenerationStore
                .getState()
                .setCasesSelected(
                    id,
                    "generation-1",
                    [getGeneratedCaseKey("test-1", "case-1")],
                    false,
                )
            await Promise.resolve()
            expect(response).toBeDefined()
        } finally {
            gate.resolve(response!)
        }
        expect(await running).toBe(true)
        expect(analysis().execution?.requestedCases).toHaveLength(3)
    })
    for (const change of ["edit", "close", "client"] as const) {
        it(`discards analysis when the context changes: ${change}`, async () => {
            const gate = deferred<AnalyzeResponse>()
            let response = createAnalyzeFixture()
            useCompilerClientStore.getState().setClient(
                createCompilerClientDouble({
                    analyze(request) {
                        response = createAnalyzeFixture(request.requestId)
                        return gate.promise
                    },
                }),
            )
            const running = track(analyzeDocument(id))
            try {
                if (change === "edit") useDocumentStore.getState().updateDocument(id, "edited")
                if (change === "close") useDocumentStore.getState().closeDocument(id)
                if (change === "client")
                    useCompilerClientStore.getState().setClient(createCompilerClientDouble())
            } finally {
                gate.resolve(response)
            }
            expect(await running).toBe(false)
            expect(analysis()).toBeUndefined()
            expect(operation()?.status).toBe("discarded")
        })
    }
    it("aborts a cancelled operation and ignores a late response", async () => {
        const gate = deferred<AnalyzeResponse>()
        let response = createAnalyzeFixture()
        let signal: AbortSignal | undefined
        useCompilerClientStore.getState().setClient(
            createCompilerClientDouble({
                analyze(request, options) {
                    signal = options?.signal
                    response = createAnalyzeFixture(request.requestId)
                    return gate.promise
                },
            }),
        )
        const running = track(analyzeDocument(id))
        try {
            expect(await analyzeDocument(id)).toBe(false)
            expect(cancelCompilerOperation()).toBe(true)
            expect(signal?.aborted).toBe(true)
        } finally {
            gate.resolve(response)
        }
        expect(await running).toBe(false)
        expect(analysis()).toBeUndefined()
        expect(operation()?.status).toBe("cancelled")
    })
    it("records a transport failure and releases the operation for retry", async () => {
        const base = createCompilerClientDouble()
        let fail = true
        useCompilerClientStore.getState().setClient(
            createCompilerClientDouble({
                async analyze(request) {
                    if (fail) throw new Error("Unavailable")
                    return base.analyze(request)
                },
            }),
        )
        expect(await analyzeDocument(id)).toBe(false)
        expect(operation()?.error).toEqual({ kind: "UNKNOWN", message: "Unavailable" })
        fail = false
        expect(await analyzeDocument(id)).toBe(true)
    })
})
