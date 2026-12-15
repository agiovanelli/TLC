import type * as Monaco from "monaco-editor/editor"

let runtime: typeof Monaco | null = null

export function setMonacoRuntime(monaco: typeof Monaco): void {
    runtime = monaco
}

export function getMonacoRuntime(): typeof Monaco | null {
    return runtime
}
