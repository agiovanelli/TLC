export interface JarLibrary {
    id: string
    name: string
    size: number
    importedAt: number
    file: File
}

export interface LibraryImportError {
    fileName: string
    message: string
}
