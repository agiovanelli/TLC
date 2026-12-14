import { create } from "zustand"

import type {
    AnalysisKind,
    AnalysisReportMap,
    AnalysisReports,
    DocumentAnalysis,
} from "@/types/analysis"

import type {
    AnalysisStatus,
    AnalyzeResponse,
    GenerateResponse,
    RunRequest,
    RunResponse,
} from "@/types/compiler"

import type { ExecutionReport } from "@/types/execution"

import {
    areStaticReportsConsistent,
    createLibraryIndependentAnalysis,
    isAnalysisSuccessful,
    isGenerationCompatible,
    isExecutionCompatible,
    isCoverageCompatible,
} from "@/features/compiler/utils/compilerReportUtils"

import { getGeneratedCaseKey } from "@/features/generation/utils/generationUtils"

interface AnalysisState {
    reports: AnalysisReports

    analysisStatuses: Record<string, AnalysisStatus | undefined>

    libraryRevision: number

    setReport: <K extends AnalysisKind>(kind: K, report: AnalysisReportMap[K]) => void

    applyAnalyzeResponse: (response: AnalyzeResponse) => boolean

    applyGenerateResponse: (response: GenerateResponse) => boolean

    applyRunResponse: (request: RunRequest, response: RunResponse) => boolean

    invalidateGenerationReports: (documentId: string) => void

    invalidateExecutionReports: (documentId: string) => void

    invalidateLibraryDependentReports: () => void

    clearDocumentAnalysis: (documentId: string) => void

    clearAllReports: () => void
}

export const useAnalysisStore = create<AnalysisState>((set, get) => ({
    reports: {},

    analysisStatuses: {},

    libraryRevision: 0,

    setReport: (kind, report) =>
        set((state) => ({
            reports: {
                ...state.reports,

                [report.documentId]: {
                    ...state.reports[report.documentId],

                    [kind]: report,
                },
            },
        })),

    applyAnalyzeResponse: (response) => {
        const { reports, status } = response

        if (!areStaticReportsConsistent(reports)) {
            return false
        }

        const documentId = reports.diagnostics.documentId

        set((state) => ({
            reports: {
                ...state.reports,

                [documentId]: {
                    ...reports,
                },
            },

            analysisStatuses: {
                ...state.analysisStatuses,

                [documentId]: status,
            },
        }))

        return true
    },

    applyGenerateResponse: (response) => {
        const generation = response.report

        const documentId = generation.documentId

        const state = get()

        const currentAnalysis = state.reports[documentId]

        const analysisStatus = state.analysisStatuses[documentId]

        if (
            !currentAnalysis ||
            !isAnalysisSuccessful(analysisStatus, currentAnalysis) ||
            !isGenerationCompatible(generation, currentAnalysis)
        ) {
            return false
        }

        const nextAnalysis: DocumentAnalysis = {
            ...currentAnalysis,

            generation,
        }

        delete nextAnalysis.execution

        delete nextAnalysis.coverage

        set((state) => ({
            reports: {
                ...state.reports,

                [documentId]: nextAnalysis,
            },
        }))

        return true
    },

    applyRunResponse: (request, response) => {
        const { execution, coverage } = response

        const documentId = execution.documentId

        const state = get()

        const currentAnalysis = state.reports[documentId]

        const generation = currentAnalysis?.generation

        if (!currentAnalysis || !generation) {
            return false
        }

        if (
            request.requestId !== response.requestId ||
            request.context.source.documentId !== documentId ||
            request.context.source.sourceContent !== execution.sourceContent ||
            request.context.libraryRevision !== state.libraryRevision ||
            request.generationId !== execution.generationId
        ) {
            return false
        }

        if (!isExecutionCompatible(execution, generation)) {
            return false
        }

        if (coverage && !isCoverageCompatible(coverage, execution)) {
            return false
        }

        const generatedCaseKeys = new Set(
            generation.tests.flatMap((test) =>
                test.cases.map((testCase) => getGeneratedCaseKey(test.testId, testCase.caseId)),
            ),
        )

        const requestedCaseKeys = new Set<string>()

        for (const testCase of request.cases) {
            const key = getGeneratedCaseKey(testCase.testId, testCase.caseId)

            if (!generatedCaseKeys.has(key) || requestedCaseKeys.has(key)) {
                return false
            }

            requestedCaseKeys.add(key)
        }

        if (requestedCaseKeys.size === 0) {
            return false
        }

        const executedCaseKeys = new Set<string>()

        for (const result of execution.results) {
            const key = getGeneratedCaseKey(result.testId, result.caseId)

            if (!requestedCaseKeys.has(key) || executedCaseKeys.has(key)) {
                return false
            }

            executedCaseKeys.add(key)
        }

        const executionReport: ExecutionReport = {
            ...execution,

            requestedCases: request.cases.map((testCase) => ({
                testId: testCase.testId,

                caseId: testCase.caseId,
            })),
        }

        const nextAnalysis: DocumentAnalysis = {
            ...currentAnalysis,

            execution: executionReport,
        }

        if (coverage) {
            nextAnalysis.coverage = coverage
        } else {
            delete nextAnalysis.coverage
        }

        set((state) => ({
            reports: {
                ...state.reports,

                [documentId]: nextAnalysis,
            },
        }))

        return true
    },

    invalidateGenerationReports: (documentId) => {
        const currentAnalysis = get().reports[documentId]

        if (!currentAnalysis) {
            return
        }

        const nextAnalysis: DocumentAnalysis = {
            ...currentAnalysis,
        }

        delete nextAnalysis.generation

        delete nextAnalysis.execution

        delete nextAnalysis.coverage

        set((state) => ({
            reports: {
                ...state.reports,

                [documentId]: nextAnalysis,
            },
        }))
    },

    invalidateExecutionReports: (documentId) => {
        const currentAnalysis = get().reports[documentId]

        if (!currentAnalysis) {
            return
        }

        const nextAnalysis: DocumentAnalysis = {
            ...currentAnalysis,
        }

        delete nextAnalysis.execution

        delete nextAnalysis.coverage

        set((state) => ({
            reports: {
                ...state.reports,

                [documentId]: nextAnalysis,
            },
        }))
    },

    invalidateLibraryDependentReports: () =>
        set((state) => {
            const reports: AnalysisReports = {}

            for (const [documentId, analysis] of Object.entries(state.reports)) {
                const independentAnalysis = createLibraryIndependentAnalysis(analysis)

                if (Object.keys(independentAnalysis).length > 0) {
                    reports[documentId] = independentAnalysis
                }
            }

            return {
                reports,

                analysisStatuses: {},

                libraryRevision: state.libraryRevision + 1,
            }
        }),

    clearDocumentAnalysis: (documentId) =>
        set((state) => {
            const reports = {
                ...state.reports,
            }

            const analysisStatuses = {
                ...state.analysisStatuses,
            }

            delete reports[documentId]

            delete analysisStatuses[documentId]

            return {
                reports,

                analysisStatuses,
            }
        }),

    clearAllReports: () =>
        set({
            reports: {},

            analysisStatuses: {},
        }),
}))
