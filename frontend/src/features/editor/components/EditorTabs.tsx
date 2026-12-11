import {
    FileCode,
    Plus,
    X,
    Circle,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { useDocumentStore } from "@/stores/documentStore"

import {
    closeSourceDocument,
} from "@/services/fileService"

export function EditorTabs() {

    const documents = useDocumentStore(
        (state) => state.documents
    )

    const activeDocumentId = useDocumentStore(
        (state) => state.activeDocumentId
    )

    const setActiveDocument = useDocumentStore(
        (state) => state.setActiveDocument
    )

    const createDocument = useDocumentStore(
        (state) => state.createDocument
    )

    return (
        <header
            className="flex h-(--tab-height) shrink-0
                       items-stretch border-b bg-panel"
        >

            <div
                className="flex min-w-0 items-stretch
                           overflow-x-auto overflow-y-hidden
                           scrollbar-none"
            >

                {documents.map((document) => {

                    const isActive =
                        activeDocumentId === document.id

                    const isDirty =
                        document.content !== document.savedContent

                    return (
                        <div
                            key={document.id}

                            className={cn(
                                "group flex shrink-0 items-center",
                                "gap-2 border-r border-t-2 px-2",
                                isActive
                                    ? "border-t-primary bg-workspace"
                                    : "border-t-transparent bg-panel"
                            )}
                        >

                            <button
                                type="button"

                                onClick={() =>
                                    setActiveDocument(document.id)
                                }

                                aria-pressed={isActive}

                                title={document.name}

                                className={cn(
                                    "flex h-full items-center gap-2 text-xs",
                                    isActive
                                        ? "text-foreground"
                                        : "text-muted-foreground"
                                )}
                            >

                                <FileCode
                                    className="size-4 text-primary"
                                />

                                <span>
                                    {document.name}
                                </span>

                            </button>

                            <Button
                                variant="ghost"
                                size="icon-xs"

                                aria-label={
                                    `Close ${document.name}`
                                }

                                onClick={() =>
                                    closeSourceDocument(document.id)
                                }

                                className="relative size-5"
                            >

                                {isDirty ? (
                                    <>
                                        <Circle
                                            className="size-2.5
                                                       fill-current
                                                       group-hover:hidden"
                                        />

                                        <X
                                            className="hidden size-3.5
                                                       group-hover:block"
                                        />
                                    </>
                                ) : (
                                    <X className="size-3.5" />
                                )}

                            </Button>

                        </div>
                    )
                })}

            </div>

            <div className="flex shrink-0 items-center px-1">

                <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label="New document"
                    onClick={createDocument}
                >
                    <Plus className="size-4" />
                </Button>

            </div>

        </header>
    )
}