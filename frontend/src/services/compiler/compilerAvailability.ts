// Definisce le precondizioni delle operazioni, condivise tra interfaccia e servizi.
import { getCurrentReport } from "@/lib/analysisUtils"

import {
    isAnalysisSuccessful,
    isGenerationCompatible,
} from "@/features/compiler/utils/compilerReportUtils"

import {
    getSelectedGeneratedCases,
    EMPTY_EXCLUDED_CASE_KEYS,
} from "@/features/generation/utils/generationUtils"

import type { SourceDocument } from "@/types/document"

import type { DocumentAnalysis } from "@/types/analysis"

import type { AnalysisStatus, ExecutionCaseReference } from "@/types/compiler"

export interface CompilerAvailabilityContext {
    document: SourceDocument | undefined

    analysis: DocumentAnalysis | undefined

    analysisStatus: AnalysisStatus | undefined

    clientAvailable: boolean

    isBusy: boolean

    excludedCaseKeys: readonly string[]
}

export interface CompilerActionAvailability {
    enabled: boolean

    reason?: string
}

export interface CompilerAvailability {
    analyze: CompilerActionAvailability

    generate: CompilerActionAvailability

    run: CompilerActionAvailability

    selectedCases: readonly ExecutionCaseReference[]
}

function enabled(): CompilerActionAvailability {
    return {
        enabled: true,
    }
}

function disabled(reason: string): CompilerActionAvailability {
    return {
        enabled: false,

        reason,
    }
}

function disableAll(reason: string): CompilerAvailability {
    return {
        analyze: disabled(reason),

        generate: disabled(reason),

        run: disabled(reason),

        selectedCases: [],
    }
}

export function getCompilerAvailability({
    document,
    analysis,
    analysisStatus,
    clientAvailable,
    isBusy,
    excludedCaseKeys = EMPTY_EXCLUDED_CASE_KEYS,
}: CompilerAvailabilityContext): CompilerAvailability {
    if (!clientAvailable) {
        return disableAll("Compiler client is not available")
    }

    if (isBusy) {
        return disableAll("Another compiler operation is running")
    }

    if (!document) {
        return disableAll("No document selected")
    }

    if (!document.content.trim()) {
        return disableAll("The source document is empty")
    }

    const analyze = enabled()

    const diagnostics = getCurrentReport(analysis?.diagnostics, document)

    const tests = getCurrentReport(analysis?.tests, document)

    if (!diagnostics) {
        return {
            analyze,

            generate: disabled("Analyze the current source first"),

            run: disabled("Analyze the current source first"),

            selectedCases: [],
        }
    }

    if (!isAnalysisSuccessful(analysisStatus, analysis)) {
        return {
            analyze,

            generate: disabled("Resolve analysis errors before generating test cases"),

            run: disabled("Resolve analysis errors before running test cases"),

            selectedCases: [],
        }
    }

    if (!tests || tests.tests.length === 0) {
        return {
            analyze,

            generate: disabled("No valid test declarations available"),

            run: disabled("No valid test declarations available"),

            selectedCases: [],
        }
    }

    const generate = enabled()

    const generation = getCurrentReport(analysis?.generation, document)

    if (!generation || !isGenerationCompatible(generation, analysis)) {
        return {
            analyze,

            generate,

            run: disabled("Generate test cases before running them"),

            selectedCases: [],
        }
    }

    const selectedCases = getSelectedGeneratedCases(generation, excludedCaseKeys).map(
        ({ testId, testCase }) => ({
            testId,

            caseId: testCase.caseId,
        }),
    )

    if (selectedCases.length === 0) {
        return {
            analyze,

            generate,

            run: disabled("Select at least one generated test case"),

            selectedCases,
        }
    }

    return {
        analyze,

        generate,

        run: enabled(),

        selectedCases,
    }
}
