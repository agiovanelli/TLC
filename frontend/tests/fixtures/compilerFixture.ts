import type {
    AnalyzeResponse,
    CompilerContext,
    LibraryDiscoveryRequest,
    LibraryDiscoveryResponse,
    RunRequest,
    RunResponse,
} from "@/types/compiler"
import type { FunctionDescriptor } from "@/types/function"
import type { JarLibrary } from "@/types/library"
import type { GenerationReport } from "@/types/generation"
import type { SourceDocument } from "@/types/document"
import { createDocumentFixture } from "./documentFixture"
import { createGenerationFixture, createExecutionFixture } from "./reportFixture"

// Le risposte condividono il contesto della richiesta, salvo override espliciti.
export function createContextFixture(
    document = createDocumentFixture(),
    libraryRevision = 0,
): CompilerContext {
    return {
        source: {
            documentId: document.id,
            documentName: document.name,
            sourceContent: document.content,
        },
        libraries: [],
        libraryRevision,
    }
}
export function createAnalyzeFixture(
    requestId = "request-1",
    document: SourceDocument = createDocumentFixture(),
): AnalyzeResponse {
    const source = { documentId: document.id, sourceContent: document.content }
    return {
        requestId,
        status: "SUCCESS",
        reports: {
            diagnostics: { ...source, diagnostics: [] },
            tokens: { ...source, tokens: [] },
            tests: {
                ...source,
                tests: ["test-1", "test-2"].map((testId) => ({
                    testId,
                    testName: testId,
                    inputs: [],
                    instructionCount: 1,
                    assertionCount: 1,
                })),
            },
        },
    }
}
export function createRunRequestFixture(
    generation: GenerationReport = createGenerationFixture(),
    context = createContextFixture(),
): RunRequest {
    return {
        requestId: "run-1",
        context,
        generationId: generation.generationId,
        cases: [{ testId: "test-1", caseId: "case-1" }],
    }
}
export function createRunResponseFixture(
    request: RunRequest,
    generation: GenerationReport,
): RunResponse {
    const { requestedCases, ...execution } = createExecutionFixture(generation)

    void requestedCases
    return {
        requestId: request.requestId,
        execution: {
            ...execution,
            results: request.cases.map((item) => ({
                ...item,
                status: "PASS",
                durationMs: 1,
                assertions: [],
            })),
        },
    }
}
export function createLibraryFixture(id = "library-1"): JarLibrary {
    const file = new File(["jar"], `${id}.jar`)
    return {
        id,
        name: file.name,
        size: file.size,
        file,
        importedAt: 0,
        status: "PENDING",
        diagnostics: [],
    }
}
export function createFunctionFixture(libraryId = "library-1"): FunctionDescriptor {
    return {
        id: "function-1",
        libraryId,
        name: "add",
        className: "Calculator",
        parameters: [{ name: "x", javaType: "int", languageType: "INTEGER", nullable: false }],
        returnType: "INTEGER",
        javaReturnType: "int",
        returnNullable: false,
    }
}
export function createDiscoveryFixture(request: LibraryDiscoveryRequest): LibraryDiscoveryResponse {
    return {
        requestId: request.requestId,
        libraryRevision: request.libraryRevision,
        libraries: request.libraries.map((library) => ({
            libraryId: library.libraryId,
            status: "READY",
            diagnostics: [],
        })),
        functions: [],
    }
}
