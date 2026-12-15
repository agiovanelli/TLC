import { afterEach, beforeEach, describe, expect, it } from "vitest"
import {
    discoverLibraries,
    cancelLibraryDiscovery,
    isLibraryDiscoveryRunning,
} from "@/services/compiler/libraryDiscoveryService"
import { useLibraryStore } from "@/stores/libraryStore"
import { useFunctionStore } from "@/stores/functionStore"
import { useAnalysisStore } from "@/stores/analysisStore"
import { useCompilerClientStore } from "@/stores/compilerClientStore"
import { useCompilerOperationStore } from "@/stores/compilerOperationStore"
import { invalidateLibraryDependentState } from "@/services/libraryStateService"
import {
    createAnalyzeFixture,
    createDiscoveryFixture,
    createLibraryFixture,
    createFunctionFixture,
} from "../fixtures/compilerFixture"
import { createCompilerClientDouble, deferred } from "../helpers/compilerClientDouble"
import { resetStores } from "../helpers/resetStores"
import type { LibraryDiscoveryResponse } from "@/types/compiler"
const libraries = () => useLibraryStore.getState().libraries
const functions = () => useFunctionStore.getState().functions
const pending: Promise<boolean>[] = []
describe("libraryDiscoveryService", () => {
    beforeEach(() => {
        resetStores()
        useCompilerClientStore.getState().setClient(createCompilerClientDouble())
        useLibraryStore.getState().addLibrary(createLibraryFixture())
    })
    afterEach(async () => {
        cancelLibraryDiscovery()
        await Promise.allSettled(pending.splice(0))
        resetStores()
    })
    it("publishes functions only after a valid discovery response", async () => {
        useCompilerClientStore.getState().setClient(
            createCompilerClientDouble({
                async discoverLibraries(request) {
                    return {
                        ...createDiscoveryFixture(request),
                        functions: [createFunctionFixture()],
                    }
                },
            }),
        )
        expect(await discoverLibraries()).toBe(true)
        expect(libraries()[0].status).toBe("READY")
        expect(functions()).toEqual([createFunctionFixture()])
        expect(isLibraryDiscoveryRunning()).toBe(false)
        expect(await discoverLibraries()).toBe(false)
    })
    it("invalidates previous analysis on retry and preserves tokens", async () => {
        useLibraryStore.setState({ libraries: [{ ...libraries()[0], status: "ERROR" }] })
        const response = createAnalyzeFixture()
        useAnalysisStore.getState().applyAnalyzeResponse(response)
        const revision = useAnalysisStore.getState().libraryRevision
        expect(await discoverLibraries()).toBe(true)
        expect(useAnalysisStore.getState().libraryRevision).toBe(revision + 1)
        expect(
            useAnalysisStore.getState().reports[response.reports.diagnostics.documentId],
        ).toEqual({ tokens: response.reports.tokens })
    })
    it("resets libraries and registry on an invalid response", async () => {
        useCompilerClientStore.getState().setClient(
            createCompilerClientDouble({
                async discoverLibraries(request) {
                    return { ...createDiscoveryFixture(request), libraryRevision: -1 }
                },
            }),
        )
        expect(await discoverLibraries()).toBe(false)
        expect(libraries()[0].status).toBe("PENDING")
        expect(functions()).toEqual([])
        expect(isLibraryDiscoveryRunning()).toBe(false)
    })
    it("resets libraries when the compiler rejects discovery", async () => {
        useCompilerClientStore.getState().setClient(
            createCompilerClientDouble({
                async discoverLibraries() {
                    throw new Error("Unavailable")
                },
            }),
        )
        expect(await discoverLibraries()).toBe(false)
        expect(libraries()[0].status).toBe("PENDING")
        expect(isLibraryDiscoveryRunning()).toBe(false)
    })
    it("does not start while another compiler operation is running", async () => {
        useCompilerOperationStore.getState().startOperation("document-1", "analyze")
        expect(await discoverLibraries()).toBe(false)
        expect(libraries()[0].status).toBe("PENDING")
    })
    for (const change of ["cancel", "revision", "client"] as const) {
        it(`aborts discovery and ignores late results: ${change}`, async () => {
            const gate = deferred<LibraryDiscoveryResponse>()
            let response!: LibraryDiscoveryResponse
            let signal: AbortSignal | undefined
            useCompilerClientStore.getState().setClient(
                createCompilerClientDouble({
                    discoverLibraries(request, options) {
                        signal = options?.signal
                        response = {
                            ...createDiscoveryFixture(request),
                            functions: [createFunctionFixture()],
                        }
                        return gate.promise
                    },
                }),
            )
            const running = discoverLibraries()
            pending.push(running)
            try {
                expect(libraries()[0].status).toBe("LOADING")
                expect(await discoverLibraries()).toBe(false)
                if (change === "cancel") expect(cancelLibraryDiscovery()).toBe(true)
                if (change === "revision") invalidateLibraryDependentState()
                if (change === "client")
                    useCompilerClientStore.getState().setClient(createCompilerClientDouble())
                expect(signal?.aborted).toBe(true)
            } finally {
                gate.resolve(response)
            }
            expect(await running).toBe(false)
            expect(libraries()[0].status).toBe("PENDING")
            expect(functions()).toEqual([])
            expect(isLibraryDiscoveryRunning()).toBe(false)
        })
    }
})
