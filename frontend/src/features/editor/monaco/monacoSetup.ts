import { loader } from "@monaco-editor/react"

import * as monaco from "monaco-editor/editor"

import "monaco-editor/features/register.all"

import EditorWorker from "monaco-editor/editor/editor.worker?worker"

import { setMonacoRuntime } from "./monacoRuntime"

// Il worker dell’editor viene configurato prima di inizializzare Monaco.
self.MonacoEnvironment = {
    getWorker() {
        return new EditorWorker()
    },
}

// Utilizziamo il runtime locale invece di caricare Monaco da un CDN.
loader.config({
    monaco,
})

setMonacoRuntime(monaco)

export { monaco }
