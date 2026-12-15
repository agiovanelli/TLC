// Contratto comune dei report, indipendente dalle singole analisi.
export interface AnalysisReport {
    documentId: string
    sourceContent: string
}
