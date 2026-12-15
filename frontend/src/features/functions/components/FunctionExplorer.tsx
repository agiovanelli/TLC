// Mostra le funzioni delle librerie disponibili e ne gestisce la consultazione.
import {
    Braces,
    ListCollapse,
    ListTree,
    Package,
    SearchX,
    LoaderCircle,
    ScanSearch,
    CircleX,
    TriangleAlert,
} from "lucide-react"

import { Button } from "@/components/ui/button"

import { EmptyState } from "@/components/common/EmptyState"
import { SearchInput } from "@/components/common/SearchInput"
import { IconButton } from "@/components/common/IconButton"

import { FunctionTree } from "./FunctionTree"
import { FunctionDetails } from "./FunctionDetails"

import { useFunctionStore } from "@/stores/functionStore"
import { useWorkspaceStore } from "@/stores/workspaceStore"

import { useLibraryDiscovery } from "@/hooks/useLibraryDiscovery"

import { discoverLibraries } from "@/services/compiler/libraryDiscoveryService"

import {
    filterFunctions,
    groupFunctions,
    getLibraryNodeId,
    getClassNodeId,
} from "../utils/functionUtils"

export function FunctionExplorer() {
    const {
        libraries,
        libraryCount,
        pendingCount,
        errorCount,
        readyCount,
        isDiscovering,
        clientAvailable,
        canDiscover,
    } = useLibraryDiscovery()

    const functions = useFunctionStore((state) => state.functions)

    const searchQuery = useFunctionStore((state) => state.searchQuery)

    const setSearchQuery = useFunctionStore((state) => state.setSearchQuery)

    const selectedFunctionId = useFunctionStore((state) => state.selectedFunctionId)

    const expandNodes = useFunctionStore((state) => state.expandNodes)

    const collapseAll = useFunctionStore((state) => state.collapseAll)

    const openSidebar = useWorkspaceStore((state) => state.openSidebar)

    const readyLibraries = libraries.filter((library) => library.status === "READY")

    const readyLibraryIds = new Set(readyLibraries.map((library) => library.id))

    const availableFunctions = functions.filter((fn) => readyLibraryIds.has(fn.libraryId))

    const selectedFunction = availableFunctions.find((fn) => fn.id === selectedFunctionId)

    const isSearching = searchQuery.trim().length > 0

    const filteredFunctions = filterFunctions(availableFunctions, searchQuery, readyLibraries)

    const groups = groupFunctions(filteredFunctions, readyLibraries).filter(
        (group) => group.classes.length > 0,
    )

    function handleExpandAll() {
        const ids = groups.flatMap((group) => [
            getLibraryNodeId(group.libraryId),

            ...group.classes.map((cls) => getClassNodeId(group.libraryId, cls.className)),
        ])

        expandNodes(ids)
    }

    function handleDiscovery() {
        void discoverLibraries()
    }

    function renderEmptyState() {
        if (libraryCount === 0) {
            return (
                <EmptyState
                    icon={Package}
                    title="No libraries imported"
                    description="Import a JAR library to discover available Java functions."
                    className="flex-none gap-3 px-5 py-10"
                    iconClassName="size-12 rounded-xl bg-muted p-3"
                    iconColor="text-muted-foreground"
                >
                    <Button variant="outline" size="sm" onClick={() => openSidebar("libraries")}>
                        Go to libraries
                    </Button>
                </EmptyState>
            )
        }

        if (isDiscovering) {
            return (
                <EmptyState
                    icon={LoaderCircle}
                    title="Discovering functions"
                    description="Analyzing imported libraries and identifying compatible Java methods."
                    iconColor="text-primary"
                    iconClassName="animate-spin"
                    className="flex-none gap-3 px-5 py-8"
                />
            )
        }

        if (pendingCount > 0) {
            return (
                <EmptyState
                    icon={ScanSearch}
                    title="Libraries not analyzed"
                    description={
                        clientAvailable
                            ? "Run library discovery to populate the function registry."
                            : "The compiler client is not available. Imported libraries are waiting for analysis."
                    }
                    className="flex-none gap-3 px-5 py-8"
                >
                    {clientAvailable && (
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={!canDiscover}
                            onClick={handleDiscovery}
                        >
                            Discover functions
                        </Button>
                    )}

                    <Button variant="ghost" size="sm" onClick={() => openSidebar("libraries")}>
                        Go to libraries
                    </Button>
                </EmptyState>
            )
        }

        if (errorCount > 0 && readyCount === 0) {
            return (
                <EmptyState
                    icon={CircleX}
                    title="Library discovery failed"
                    description="Review the library diagnostics before retrying discovery."
                    iconColor="text-error"
                    className="flex-none gap-3 px-5 py-8"
                >
                    <Button variant="outline" size="sm" onClick={() => openSidebar("libraries")}>
                        View library diagnostics
                    </Button>
                </EmptyState>
            )
        }

        if (availableFunctions.length === 0) {
            return (
                <EmptyState
                    icon={Braces}
                    title="No compatible functions"
                    description="The analyzed libraries do not expose methods compatible with the supported language types."
                    className="flex-none gap-3 px-5 py-8"
                />
            )
        }

        if (isSearching && filteredFunctions.length === 0) {
            return (
                <EmptyState
                    icon={SearchX}
                    title="No matching functions"
                    className="flex-none gap-3 px-4 py-8"
                    iconClassName="size-6"
                    iconColor="text-muted-foreground"
                    titleClassName="font-normal"
                />
            )
        }

        return null
    }

    return (
        <div className="flex w-full min-w-0 flex-col overflow-hidden">
            {/* Search */}

            <div className="space-y-3 p-3">
                <SearchInput
                    value={searchQuery}
                    onChange={setSearchQuery}
                    placeholder="Search functions..."
                    label="Search functions"
                    disabled={availableFunctions.length === 0}
                    className="h-8"
                />
            </div>

            {/* Registry header */}

            <header className="flex h-9 min-w-0 items-center justify-between border-y px-3">
                <span className="truncate text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Registry ({filteredFunctions.length})
                </span>

                <div className="flex shrink-0 items-center gap-0.5">
                    <IconButton
                        icon={ListTree}
                        label="Expand all"
                        tooltipSide="right"
                        onClick={handleExpandAll}
                        disabled={groups.length === 0 || isSearching}
                    />

                    <IconButton
                        icon={ListCollapse}
                        label="Collapse all"
                        tooltipSide="right"
                        onClick={collapseAll}
                        disabled={groups.length === 0 || isSearching}
                    />
                </div>
            </header>

            {/* Partial discovery results */}

            {errorCount > 0 && readyCount > 0 && (
                <div className="mx-3 mt-3 min-w-0 rounded-md border border-warning/20 bg-warning/5 p-2">
                    <div className="flex items-start gap-2">
                        <TriangleAlert className="mt-0.5 size-3.5 shrink-0 text-warning" />

                        <div className="min-w-0 flex-1 space-y-1">
                            <p className="text-[11px] font-medium text-warning">Partial registry</p>

                            <p className="text-[11px] text-muted-foreground">
                                {errorCount}{" "}
                                {errorCount === 1 ? "library failed" : "libraries failed"} during
                                discovery.
                            </p>

                            <button
                                type="button"
                                onClick={() => openSidebar("libraries")}
                                className="text-[11px] text-primary hover:underline"
                            >
                                View diagnostics
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Empty states */}

            {renderEmptyState()}

            {/* Function tree */}

            {groups.length > 0 && <FunctionTree groups={groups} isSearching={isSearching} />}

            {/* Selected function details */}

            {selectedFunction && (
                <FunctionDetails key={selectedFunction.id} fn={selectedFunction} />
            )}
        </div>
    )
}
