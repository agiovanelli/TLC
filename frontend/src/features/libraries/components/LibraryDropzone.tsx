import { useRef, useState } from "react"

import type { DragEvent } from "react"

import { UploadCloud } from "lucide-react"

import { cn } from "@/lib/utils"

import {
    importLibraries,
    openLibraryFiles,
} from "@/services/libraryService"

export function LibraryDropzone() {

    const [isDragging, setIsDragging] = useState(false)

    const dragCounter = useRef(0)

    function handleDragEnter(
        event: DragEvent<HTMLButtonElement>
    ) {

        event.preventDefault()

        dragCounter.current++

        setIsDragging(true)
    }

    function handleDragLeave(
        event: DragEvent<HTMLButtonElement>
    ) {

        event.preventDefault()

        dragCounter.current--

        if (dragCounter.current <= 0) {

            dragCounter.current = 0

            setIsDragging(false)
        }
    }

    function handleDragOver(
        event: DragEvent<HTMLButtonElement>
    ) {

        event.preventDefault()

        event.dataTransfer.dropEffect = "copy"
    }

    function handleDrop(
        event: DragEvent<HTMLButtonElement>
    ) {

        event.preventDefault()

        dragCounter.current = 0

        setIsDragging(false)

        if (event.dataTransfer.files.length > 0) {

            importLibraries(
                event.dataTransfer.files
            )
        }
    }

    return (
        <button

            type="button"

            onClick={openLibraryFiles}

            onDragEnter={handleDragEnter}

            onDragLeave={handleDragLeave}

            onDragOver={handleDragOver}

            onDrop={handleDrop}

            className={cn(

                "flex w-full flex-col items-center",
                "gap-2 rounded-lg border border-dashed",
                "px-3 py-6 text-center transition-colors",
                "focus-visible:outline-none",
                "focus-visible:ring-2 focus-visible:ring-ring",

                isDragging

                    ? "border-primary bg-primary/10"

                    : "border-muted-foreground/30 hover:border-primary hover:bg-muted"
            )}
        >

            <UploadCloud

                className={cn(
                    "mb-1 size-7",

                    isDragging
                        ? "text-primary"
                        : "text-muted-foreground"
                )}
            />

            <span className="text-xs font-medium">

                {isDragging
                    ? "Release to import"
                    : "Drop JAR files here"}

            </span>

            <span className="text-xs text-primary">

                {isDragging
                    ? "Import your libraries"
                    : "or browse files"}

            </span>

            <span className="text-[10px] text-muted-foreground">

                .jar files only

            </span>

        </button>
    )
}