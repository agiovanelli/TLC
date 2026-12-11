import { Braces, ListCollapse, ListTree, Package, SearchX, CircleAlert, X } from "lucide-react"

import { useMemo, useState } from "react"

import { Button } from "@/components/ui/button"

import { EmptyState } from "@/components/common/EmptyState"
import { SearchInput } from "@/components/common/SearchInput"
import { IconButton } from "@/components/common/IconButton"

import { FunctionTree } from "./FunctionTree"
import { FunctionDetails } from "./FunctionDetails"

import { useFunctionStore } from "@/stores/functionStore"
import { useLibraryStore } from "@/stores/libraryStore"
import { useWorkspaceStore } from "@/stores/workspaceStore"

import {
    filterFunctions,
    groupFunctions,
    getLibraryNodeId,
    getClassNodeId,
} from "../utils/functionUtils"

export function FunctionExplorer() {
    const [insertError, setInsertError] = useState(false)

    const libraries = useLibraryStore((state) => state.libraries)

    const functions = useFunctionStore((state) => state.functions)

    const searchQuery = useFunctionStore((state) => state.searchQuery)

    const setSearchQuery = useFunctionStore((state) => state.setSearchQuery)

    const selectedFunctionId = useFunctionStore((state) => state.selectedFunctionId)

    const expandNodes = useFunctionStore((state) => state.expandNodes)

    const collapseAll = useFunctionStore((state) => state.collapseAll)

    const setActiveSidebar = useWorkspaceStore((state) => state.setActiveSidebar)

    const selectedFunction = functions.find(
        (fn) =>
            fn.id === selectedFunctionId &&
            libraries.some((library) => library.id === fn.libraryId),
    )

    const isSearching = searchQuery.trim().length > 0

    const filteredFunctions = useMemo(
        () => filterFunctions(functions, searchQuery, libraries),
        [functions, searchQuery, libraries],
    )

    const groups = useMemo(() => {
        const grouped = groupFunctions(filteredFunctions, libraries)

        return isSearching ? grouped.filter((group) => group.classes.length > 0) : grouped
    }, [filteredFunctions, libraries, isSearching])

    function handleExpandAll() {
        const ids = groups.flatMap((group) => [
            getLibraryNodeId(group.libraryId),

            ...group.classes.map((cls) => getClassNodeId(group.libraryId, cls.className)),
        ])

        expandNodes(ids)
    }

    function handleInsertError() {
        setInsertError(true)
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

            {/* Insert error */}

            {insertError && (
                <div
                    role="alert"
                    className="mx-3 mt-3 flex items-start gap-2 rounded-md border border-error/20 bg-error/10 p-2 text-[11px] text-error"
                >
                    <CircleAlert className="size-4 shrink-0" />

                    <span className="min-w-0 flex-1">
                        The editor is not ready. Please try again.
                    </span>

                    <IconButton
                        icon={X}
                        label="Dismiss error"
                        tooltip={false}
                        iconClassName="size-3"
                        onClick={() => setInsertError(false)}
                    />
                </div>
            )}

            {/* Registry content */}

            {libraries.length === 0 ? (
                <EmptyState
                    icon={Package}
                    title="No libraries imported"
                    description="Import a JAR library to discover available Java functions."
                    className="flex-none gap-3 px-5 py-10"
                    iconClassName="size-12 rounded-xl bg-muted p-3"
                    iconColor="text-muted-foreground"
                >
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setActiveSidebar("libraries")}
                    >
                        Go to libraries
                    </Button>
                </EmptyState>
            ) : (
                <>
                    {functions.length === 0 ? (
                        <EmptyState
                            icon={Braces}
                            title="No functions available"
                            description="Discovered functions will appear here after library analysis."
                            className="flex-none gap-3 px-5 py-8"
                        />
                    ) : isSearching && filteredFunctions.length === 0 ? (
                        <EmptyState
                            icon={SearchX}
                            title="No matching functions"
                            className="flex-none gap-3 px-4 py-8"
                            iconClassName="size-6"
                            iconColor="text-muted-foreground"
                            titleClassName="font-normal"
                        />
                    ) : null}

                    {groups.length > 0 && (
                        <FunctionTree
                            groups={groups}
                            isSearching={isSearching}
                            onInsertError={handleInsertError}
                        />
                    )}
                </>
            )}

            {/* Selected function */}

            {selectedFunction && (
                <FunctionDetails
                    key={selectedFunction.id}
                    fn={selectedFunction}
                    onInsertError={handleInsertError}
                />
            )}
        </div>
    )
}
