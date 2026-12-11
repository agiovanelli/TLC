import {
    FileCode,
    FilePlus,
    FolderOpen,
} from "lucide-react"

import { Button } from "@/components/ui/button"

import {
    SourceEditor,
} from "@/features/editor/components/SourceEditor"

import {
    EditorTabs,
} from "@/features/editor/components/EditorTabs"

import { useDocumentStore } from "@/stores/documentStore"
import { openSourceFiles } from "@/services/fileService"

export function EditorArea() {

    const activeDocumentId = useDocumentStore(
        (state) => state.activeDocumentId
    )

    const createDocument = useDocumentStore(
        (state) => state.createDocument
    )

    return (
        <section
            className="flex h-full min-h-0 min-w-0
                       flex-col bg-workspace"
        >

            <EditorTabs />

            {activeDocumentId ? (

                <div className="min-h-0 min-w-0 flex-1">

                    <SourceEditor />

                </div>

            ) : (

                <div
                    className="flex min-h-0 flex-1 flex-col
                               items-center justify-center
                               gap-5 overflow-auto p-6 text-center"
                >

                    <div className="rounded-2xl bg-muted p-5">

                        <FileCode className="size-10 text-primary" />

                    </div>

                    <div className="space-y-2">

                        <h1 className="text-xl font-semibold">
                            No file open
                        </h1>

                        <p className="text-sm text-muted-foreground">
                            Open or create a source file to get started.
                        </p>

                    </div>

                    <div className="flex items-center gap-2">

                        <Button
                            variant="outline"
                            onClick={createDocument}
                        >
                            <FilePlus className="size-4" />
                            New file
                        </Button>

                        <Button
                            variant="outline"
                            onClick={openSourceFiles}
                        >
                            <FolderOpen className="size-4" />
                            Open file
                        </Button>

                    </div>

                </div>
            )}

        </section>
    )
}