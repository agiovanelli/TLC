export type LibraryStatus = "PENDING" | "LOADING" | "READY" | "ERROR"

export type LibraryDiagnosticSeverity = "error" | "warning"

export interface LibraryDiagnostic {
    code: string

    severity: LibraryDiagnosticSeverity

    message: string

    className?: string
}

export interface LibraryAnalysisResult {
    libraryId: string

    status: "READY" | "ERROR"

    diagnostics: LibraryDiagnostic[]
}

export interface JarLibrary {
    id: string

    name: string

    size: number

    importedAt: number

    file: File

    status: LibraryStatus

    diagnostics: LibraryDiagnostic[]
}

export interface LibraryImportError {
    fileName: string

    message: string
}
