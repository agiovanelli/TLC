// Associa al grafo soltanto le informazioni di copertura compatibili con l’ultima esecuzione.
import { isCoverageForExecution } from "@/lib/analysisUtils"

import { useDocumentAnalysis } from "@/hooks/useDocumentAnalysis"

import { createGraphCoverageOverlay } from "@/features/coverage/utils/coverageUtils"

import type { GraphCoverageOverlay } from "@/types/graphCoverage"

interface GraphCoverageResult {
    available: boolean

    overlay: GraphCoverageOverlay | undefined
}

export function useGraphCoverage(
    testId: string | null,
    kind: "BRANCH" | "DEF_USE",
): GraphCoverageResult {
    const { currentReport: coverageReport } = useDocumentAnalysis("coverage")

    const { currentReport: executionReport } = useDocumentAnalysis("execution")

    const { currentReport: generationReport } = useDocumentAnalysis("generation")

    if (
        !testId ||
        !coverageReport ||
        !executionReport ||
        !generationReport ||
        !isCoverageForExecution(coverageReport, executionReport, generationReport)
    ) {
        return {
            available: false,
            overlay: undefined,
        }
    }

    const overlay = createGraphCoverageOverlay(coverageReport, testId, kind)

    return {
        available: overlay !== undefined,
        overlay,
    }
}
