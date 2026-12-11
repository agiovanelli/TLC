import {
    Search,
    Braces,
    ListCollapse,
    ListTree,
    Package,
    SearchX,
    CircleAlert,
    X,
} from "lucide-react"

import { useMemo, useState } from "react"

import { Button } from "@/components/ui/button"

import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip"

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

    const libraries = useLibraryStore(
        (state) => state.libraries
    )

    const functions = useFunctionStore(
        (state) => state.functions
    )

    const searchQuery = useFunctionStore(
        (state) => state.searchQuery
    )

    const setSearchQuery = useFunctionStore(
        (state) => state.setSearchQuery
    )

    const selectedFunctionId = useFunctionStore(
        (state) => state.selectedFunctionId
    )

    const expandNodes = useFunctionStore(
        (state) => state.expandNodes
    )

    const collapseAll = useFunctionStore(
        (state) => state.collapseAll
    )

    const setActiveSidebar = useWorkspaceStore(
        (state) => state.setActiveSidebar
    )

    const selectedFunction = functions.find(
        (fn) =>
            fn.id === selectedFunctionId &&
            libraries.some(
                (library) => library.id === fn.libraryId
            )
    )

    const isSearching =
        searchQuery.trim().length > 0

    const filteredFunctions = useMemo(

        () => filterFunctions(
            functions,
            searchQuery,
            libraries
        ),

        [functions, searchQuery, libraries]
    )

    const groups = useMemo(() => {

        const grouped = groupFunctions(
            filteredFunctions,
            libraries
        )

        return isSearching

            ? grouped.filter(
                (group) => group.classes.length > 0
            )

            : grouped

    }, [filteredFunctions, libraries, isSearching])

    function handleExpandAll() {

        const ids = groups.flatMap((group) => [

            getLibraryNodeId(group.libraryId),

            ...group.classes.map((cls) =>
                getClassNodeId(
                    group.libraryId,
                    cls.className
                )
            ),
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

                <div
                    className="flex h-8 min-w-0 items-center
                               gap-2 rounded-md border bg-workspace
                               px-2 focus-within:border-ring"
                >

                    <Search
                        className="size-3.5 shrink-0
                                   text-muted-foreground"
                    />

                    <input

                        type="text"

                        aria-label="Search functions"

                        value={searchQuery}

                        onChange={(event) =>
                            setSearchQuery(event.target.value)
                        }

                        placeholder="Search functions..."

                        className="min-w-0 flex-1 bg-transparent
                                   text-xs outline-none
                                   placeholder:text-muted-foreground"
                    />

                    {searchQuery && (

                        <Button

                            variant="ghost"

                            size="icon-xs"

                            aria-label="Clear search"

                            onClick={() =>
                                setSearchQuery("")
                            }
                        >

                            <X className="size-3" />

                        </Button>
                    )}

                </div>

            </div>

            {/* Registry header */}

            <header
                className="flex h-9 min-w-0 items-center
                           justify-between border-y px-3"
            >

                <span
                    className="truncate text-[11px] font-semibold
                               uppercase tracking-wide
                               text-muted-foreground"
                >

                    Registry ({filteredFunctions.length})

                </span>

                <div className="flex shrink-0 items-center gap-0.5">

                    <Tooltip>

                        <TooltipTrigger asChild>

                            <span>

                                <Button

                                    variant="ghost"

                                    size="icon-xs"

                                    aria-label="Expand all"

                                    onClick={handleExpandAll}

                                    disabled={
                                        groups.length === 0 ||
                                        isSearching
                                    }
                                >

                                    <ListTree className="size-3.5" />

                                </Button>

                            </span>

                        </TooltipTrigger>

                        <TooltipContent side="right">

                            Expand all

                        </TooltipContent>

                    </Tooltip>

                    <Tooltip>

                        <TooltipTrigger asChild>

                            <span>

                                <Button

                                    variant="ghost"

                                    size="icon-xs"

                                    aria-label="Collapse all"

                                    onClick={collapseAll}

                                    disabled={
                                        groups.length === 0 ||
                                        isSearching
                                    }
                                >

                                    <ListCollapse className="size-3.5" />

                                </Button>

                            </span>

                        </TooltipTrigger>

                        <TooltipContent side="right">

                            Collapse all

                        </TooltipContent>

                    </Tooltip>

                </div>

            </header>

            {/* Insert error */}

            {insertError && (

                <div
                    role="alert"
                    className="mx-3 mt-3 flex items-start
                               gap-2 rounded-md border border-error/20
                               bg-error/10 p-2 text-[11px] text-error"
                >

                    <CircleAlert className="size-4 shrink-0" />

                    <span className="min-w-0 flex-1">

                        The editor is not ready.
                        Please try again.

                    </span>

                    <Button

                        variant="ghost"

                        size="icon-xs"

                        aria-label="Dismiss error"

                        onClick={() => setInsertError(false)}
                    >

                        <X className="size-3" />

                    </Button>

                </div>
            )}

            {/* No libraries */}

            {libraries.length === 0 ? (

                <div
                    className="flex flex-col items-center
                               gap-3 px-5 py-10 text-center"
                >

                    <div className="rounded-xl bg-muted p-3">

                        <Package
                            className="size-6 text-muted-foreground"
                        />

                    </div>

                    <p className="text-xs font-medium">

                        No libraries imported

                    </p>

                    <p className="text-[11px]
                                  text-muted-foreground">

                        Import a JAR library to discover
                        available Java functions.

                    </p>

                    <Button

                        variant="outline"

                        size="sm"

                        onClick={() =>
                            setActiveSidebar("libraries")
                        }
                    >

                        Go to libraries

                    </Button>

                </div>

            ) : (

                <>

                    {/* Empty registry */}

                    {functions.length === 0 && (

                        <div
                            className="flex flex-col items-center
                                       gap-3 px-5 py-8 text-center"
                        >

                            <Braces
                                className="size-7
                                           text-muted-foreground/60"
                            />

                            <p className="text-xs font-medium">

                                No functions available

                            </p>

                            <p
                                className="text-[11px]
                                           text-muted-foreground"
                            >

                                Discovered functions will appear
                                here after library analysis.

                            </p>

                        </div>
                    )}

                    {/* No search results */}

                    {isSearching &&
                        filteredFunctions.length === 0 && (

                            <div
                                className="flex flex-col items-center
                                           gap-3 px-4 py-8 text-center"
                            >

                                <SearchX
                                    className="size-6
                                               text-muted-foreground"
                                />

                                <p className="text-xs">

                                    No matching functions

                                </p>

                            </div>
                        )}

                    {/* Function tree */}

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