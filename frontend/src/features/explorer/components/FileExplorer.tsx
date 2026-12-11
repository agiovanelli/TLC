import {
    FileCode,
    FilePlus,
    FolderOpen,
    ChevronDown,
    ChevronRight,
    Circle,
    X,
} from "lucide-react"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { useDocumentStore } from "@/stores/documentStore"

import {
    openSourceFiles,
    closeSourceDocument,
} from "@/services/fileService"

export function FileExplorer() {

    const [expanded, setExpanded] = useState(true)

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
        <div className="flex flex-col">

            <div className="flex h-9 items-center
                            justify-between border-b px-2">

                <button
                    type="button"
                    className="flex items-center gap-1 text-[11px]
                               font-semibold text-muted-foreground"
                    onClick={() => setExpanded(!expanded)}
                    aria-expanded={expanded}
                >

                    {expanded ? (
                        <ChevronDown className="size-3.5" />
                    ) : (
                        <ChevronRight className="size-3.5" />
                    )}

                    OPEN EDITORS

                </button>

                <div className="flex items-center gap-0.5">

                    <Button
                        variant="ghost"
                        size="icon-xs"
                        aria-label="New file"
                        onClick={createDocument}
                    >
                        <FilePlus className="size-3.5" />
                    </Button>

                    <Button
                        variant="ghost"
                        size="icon-xs"
                        aria-label="Open file"
                        onClick={openSourceFiles}
                    >
                        <FolderOpen className="size-3.5" />
                    </Button>

                </div>

            </div>

            {expanded && (

                <div className="flex flex-col gap-0.5 p-1">

                    {documents.length === 0 && (

                        <div className="flex flex-col items-center
                                        gap-3 px-3 py-8">

                            <FolderOpen
                                className="size-7 text-muted-foreground"
                            />

                            <span
                                className="text-xs text-muted-foreground"
                            >
                                No documents open
                            </span>

                            <Button
                                variant="outline"
                                size="sm"
                                onClick={openSourceFiles}
                            >
                                Open file
                            </Button>

                        </div>
                    )}

                    {documents.map((document) => {

                        const isActive =
                            activeDocumentId === document.id

                        const isDirty =
                            document.content !== document.savedContent

                        return (
                            <div
                                key={document.id}

                                className={cn(
                                    "group flex h-7 items-center",
                                    "gap-1 rounded-md px-2",
                                    isActive
                                        ? "bg-selection text-selection-foreground"
                                        : "hover:bg-muted"
                                )}
                            >

                                <button

                                    type="button"

                                    className="flex min-w-0 flex-1
                                               items-center gap-2
                                               text-left text-xs"

                                    onClick={() =>
                                        setActiveDocument(document.id)
                                    }

                                    title={document.name}

                                    aria-pressed={isActive}
                                >

                                    <FileCode
                                        className="size-3.5 shrink-0
                                                   text-primary"
                                    />

                                    <span className="truncate">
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

                                    className="size-5"
                                >

                                    {isDirty ? (
                                        <>
                                            <Circle
                                                className="size-2
                                                           fill-current
                                                           group-hover:hidden"
                                            />

                                            <X
                                                className="hidden size-3
                                                           group-hover:block"
                                            />
                                        </>
                                    ) : (
                                        <X
                                            className="size-3
                                                       opacity-0
                                                       group-hover:opacity-100
                                                       group-focus-within:opacity-100"
                                        />
                                    )}

                                </Button>

                            </div>
                        )
                    })}

                </div>
            )}

        </div>
    )
}