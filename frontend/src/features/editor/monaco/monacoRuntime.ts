import type * as Monaco from "monaco-editor/editor"

// I servizi possono accedere al runtime senza caricare Monaco in anticipo.
let runtime: typeof Monaco | null = null

export function setMonacoRuntime(monaco: typeof Monaco): void {
    runtime = monaco
}

export function getMonacoRuntime(): typeof Monaco | null {
    return runtime
}
