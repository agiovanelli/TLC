import type { CompilerClient } from "@/services/compiler/compilerClient"
import {
    createAnalyzeFixture,
    createDiscoveryFixture,
    createRunResponseFixture,
} from "../fixtures/compilerFixture"
import { createGenerationFixture } from "../fixtures/reportFixture"
// Il doppio sostituisce esclusivamente il confine con il backend.
export function createCompilerClientDouble(
    overrides: Partial<CompilerClient> = {},
): CompilerClient {
    return {
        async analyze(request) {
            const { source } = request.context
            return createAnalyzeFixture(request.requestId, {
                id: source.documentId,
                name: source.documentName,
                content: source.sourceContent,
                savedContent: source.sourceContent,
            })
        },
        async generate(request) {
            return {
                requestId: request.requestId,
                report: createGenerationFixture({
                    documentId: request.context.source.documentId,
                    sourceContent: request.context.source.sourceContent,
                    configuration: request.configuration,
                }),
            }
        },
        async run(request) {
            return createRunResponseFixture(
                request,
                createGenerationFixture({
                    documentId: request.context.source.documentId,
                    sourceContent: request.context.source.sourceContent,
                    generationId: request.generationId,
                }),
            )
        },
        async discoverLibraries(request) {
            return createDiscoveryFixture(request)
        },
        ...overrides,
    }
}
// Risolve esplicitamente le richieste, senza timer o attese reali.
export function deferred<T>() {
    let resolve!: (value: T) => void
    const promise = new Promise<T>((complete) => {
        resolve = complete
    })
    return { promise, resolve }
}
