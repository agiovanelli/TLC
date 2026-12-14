import { Braces, ListCollapse, ListTree, Package, SearchX } from "lucide-react"

import { useMemo } from "react"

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
    const libraries = useLibraryStore((state) => state.libraries)

    const functions = useFunctionStore((state) => state.functions)

    const searchQuery = useFunctionStore((state) => state.searchQuery)

    const setSearchQuery = useFunctionStore((state) => state.setSearchQuery)

    const selectedFunctionId = useFunctionStore((state) => state.selectedFunctionId)

    const expandNodes = useFunctionStore((state) => state.expandNodes)

    const collapseAll = useFunctionStore((state) => state.collapseAll)

    const openSidebar = useWorkspaceStore((state) => state.openSidebar)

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

    return (
        <div className="flex w-full min-w-0 flex-col overflow-hidden">
            <div className="space-y-3 p-3">
                <SearchInput
                    value={searchQuery}
                    onChange={setSearchQuery}
                    placeholder="Search functions..."
                    label="Search functions"
                    className="h-8"
                />
            </div>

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

            {libraries.length === 0 ? (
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
                        <FunctionTree groups={groups} isSearching={isSearching} />
                    )}
                </>
            )}

            {selectedFunction && (
                <FunctionDetails key={selectedFunction.id} fn={selectedFunction} />
            )}
        </div>
    )
}
