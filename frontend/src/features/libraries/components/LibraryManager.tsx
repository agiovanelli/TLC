// Coordina importazione, analisi e consultazione delle librerie del workspace.
import {
    Package,
    PackagePlus,
    CircleAlert,
    X,
    ScanSearch,
    Square,
    LoaderCircle,
    Braces,
    CircleCheck,
    CircleX,
    Clock,
} from "lucide-react"

import { LibraryDropzone } from "./LibraryDropzone"
import { LibraryItem } from "./LibraryItem"

import { useLibraryStore } from "@/stores/libraryStore"
import { useWorkspaceStore } from "@/stores/workspaceStore"

import { useLibraryDiscovery } from "@/hooks/useLibraryDiscovery"

import { openLibraryFiles } from "@/services/libraryService"

import {
    discoverLibraries,
    cancelLibraryDiscovery,
} from "@/services/compiler/libraryDiscoveryService"

import { formatFileSize } from "@/lib/formatters"

import { EmptyState } from "@/components/common/EmptyState"
import { IconButton } from "@/components/common/IconButton"

import { Button } from "@/components/ui/button"

export function LibraryManager() {
    const importErrors = useLibraryStore((state) => state.importErrors)

    const clearImportErrors = useLibraryStore((state) => state.clearImportErrors)

    const openSidebar = useWorkspaceStore((state) => state.openSidebar)

    const {
        libraries,
        libraryCount,
        functionCount,
        pendingCount,
        readyCount,
        errorCount,
        isDiscovering,
        canDiscover,
        clientAvailable,
        disabledReason,
    } = useLibraryDiscovery()

    const totalSize = libraries.reduce((total, library) => total + library.size, 0)

    function handleDiscovery() {
        void discoverLibraries()
    }

    function handleCancelDiscovery() {
        cancelLibraryDiscovery()
    }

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
                    className="mx-3 mb-3 space-y-2 rounded-md border border-error/20 bg-error/10 p-2.5"
                >
                    <div className="flex items-center gap-2">
                        <CircleAlert className="size-3.5 shrink-0 text-error" />

                        <span className="flex-1 text-xs font-medium text-error">Import failed</span>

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

            <div className="flex h-9 min-w-0 items-center justify-between border-y px-3">
                <span className="truncate text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Libraries ({libraryCount})
                </span>

                <div className="flex shrink-0 items-center gap-0.5">
                    {isDiscovering ? (
                        <IconButton
                            icon={Square}
                            label="Cancel library discovery"
                            tooltipSide="right"
                            onClick={handleCancelDiscovery}
                            className="text-error hover:bg-error/10 hover:text-error"
                        />
                    ) : (
                        <IconButton
                            icon={ScanSearch}
                            label="Discover functions"
                            tooltip={disabledReason ?? "Discover available Java functions"}
                            tooltipSide="right"
                            disabled={!canDiscover}
                            onClick={handleDiscovery}
                        />
                    )}

                    <IconButton
                        icon={PackagePlus}
                        label="Import libraries"
                        tooltipSide="right"
                        iconClassName="size-4"
                        onClick={openLibraryFiles}
                    />
                </div>
            </div>

            {/* Discovery progress */}

            {isDiscovering && (
                <div
                    role="status"
                    className="flex items-center gap-2 border-b bg-primary/5 px-3 py-2 text-[11px] text-primary"
                >
                    <LoaderCircle className="size-3.5 shrink-0 animate-spin" />
                    Discovering Java functions...
                </div>
            )}

            {/* Libraries list */}

            <div className="flex flex-col gap-1 p-2">
                {libraryCount === 0 ? (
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

            {libraryCount > 0 && (
                <div className="mx-3 mt-2 space-y-3 border-t py-3">
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                        <span>
                            {libraryCount} {libraryCount === 1 ? "library" : "libraries"}
                        </span>

                        <span>{formatFileSize(totalSize)}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-[11px]">
                        {pendingCount > 0 && (
                            <span className="flex items-center gap-1 text-muted-foreground">
                                <Clock className="size-3" />
                                {pendingCount} pending
                            </span>
                        )}

                        {readyCount > 0 && (
                            <span className="flex items-center gap-1 text-success">
                                <CircleCheck className="size-3" />
                                {readyCount} ready
                            </span>
                        )}

                        {errorCount > 0 && (
                            <span className="flex items-center gap-1 text-error">
                                <CircleX className="size-3" />
                                {errorCount} failed
                            </span>
                        )}
                    </div>

                    {!clientAvailable && (
                        <p className="text-[11px] text-muted-foreground">
                            Library discovery requires an available compiler client.
                        </p>
                    )}

                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="w-full justify-start gap-2"
                        onClick={() => openSidebar("functions")}
                    >
                        <Braces className="size-3.5" />

                        <span className="flex-1 text-left">Function Explorer</span>

                        <span className="tabular-nums text-muted-foreground">{functionCount}</span>
                    </Button>
                </div>
            )}
        </div>
    )
}
