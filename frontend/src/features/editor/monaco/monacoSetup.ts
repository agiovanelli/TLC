import { loader } from "@monaco-editor/react"

import * as monaco from "monaco-editor/editor"

import "monaco-editor/features/register.all"

import EditorWorker from
    "monaco-editor/editor/editor.worker?worker"

self.MonacoEnvironment = {
    getWorker() {
        return new EditorWorker()
    },
}

loader.config({
    monaco,
})

export { monaco }