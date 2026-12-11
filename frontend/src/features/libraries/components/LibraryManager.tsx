import { Package, PackagePlus, CircleAlert, X } from "lucide-react"

import { LibraryDropzone } from "./LibraryDropzone"
import { LibraryItem } from "./LibraryItem"

import { useLibraryStore } from "@/stores/libraryStore"

import { openLibraryFiles } from "@/services/libraryService"

import { formatFileSize } from "@/lib/formatters"

import { EmptyState } from "@/components/common/EmptyState"
import { IconButton } from "@/components/common/IconButton"

export function LibraryManager() {
    const libraries = useLibraryStore((state) => state.libraries)

    const importErrors = useLibraryStore((state) => state.importErrors)

    const clearImportErrors = useLibraryStore((state) => state.clearImportErrors)

    const totalSize = libraries.reduce((total, library) => total + library.size, 0)

    return (
        <div className="flex w-full min-w-0 flex-col overflow-hidden">
            {/* Import area */}

            <div className="p-3">
                <LibraryDropzone />
            </div>

            {/* Import errors */}

            {importErrors.length > 0 && (
                <div
                    role="alert"

                    className="mx-3 mb-3 space-y-2
                               rounded-md border border-error/20
                               bg-error/10 p-2.5"
                >
                    <div className="flex items-center gap-2">
                        <CircleAlert className="size-3.5 shrink-0 text-error" />

                        <span
                            className="flex-1 text-xs font-medium
                                       text-error"
                        >
                            Import failed
                        </span>

                        <IconButton
                            icon={X}
                            label="Dismiss import errors"
                            tooltip={false}
                            onClick={clearImportErrors}
                        />
                    </div>

                    {importErrors.map((error, index) => (
                        <div key={`${error.fileName}-${index}`} className="space-y-1">
                            <p className="break-all text-xs font-medium">{error.fileName}</p>

                            <p className="text-[11px] text-muted-foreground">{error.message}</p>
                        </div>
                    ))}
                </div>
            )}

            {/* Libraries header */}

            <div
                className="flex h-9 items-center
                           justify-between border-y px-3"
            >
                <span
                    className="text-[11px] font-semibold
                               uppercase tracking-wide
                               text-muted-foreground"
                >
                    Libraries ({libraries.length})
                </span>

                <IconButton
                    icon={PackagePlus}
                    label="Import libraries"
                    tooltipSide="right"
                    iconClassName="size-4"
                    onClick={openLibraryFiles}
                />
            </div>

            {/* Libraries list */}

            <div className="flex flex-col gap-1 p-2">
                {libraries.length === 0 ? (
                    <EmptyState
                        icon={Package}
                        title="No libraries imported"
                        description="Import JAR files containing the Java functions used by your tests."
                        className="flex-none gap-3 px-3 py-8"
                    />
                ) : (
                    libraries.map((library) => <LibraryItem key={library.id} library={library} />)
                )}
            </div>

            {/* Summary */}

            {libraries.length > 0 && (
                <div
                    className="mx-3 mt-2 flex items-center
                               justify-between border-t py-3
                               text-[11px] text-muted-foreground"
                >
                    <span>
                        {libraries.length} {libraries.length === 1 ? "library" : "libraries"}
                    </span>

                    <span>{formatFileSize(totalSize)}</span>
                </div>
            )}
        </div>
    )
}
