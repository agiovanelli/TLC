import {
    Package,
    Box,
    ChevronDown,
    ChevronRight,
} from "lucide-react"

import { FunctionItem } from "./FunctionItem"

import {
    getLibraryNodeId,
    getClassNodeId,
} from "../utils/functionUtils"

import { useFunctionStore } from "@/stores/functionStore"

import type {
    FunctionLibraryGroup,
} from "@/types/function"

interface FunctionTreeProps {

    groups: FunctionLibraryGroup[]

    isSearching: boolean

    onInsertError: () => void
}

export function FunctionTree({
    groups,
    isSearching,
    onInsertError,
}: FunctionTreeProps) {

    const expandedNodes = useFunctionStore(
        (state) => state.expandedNodes
    )

    const toggleNode = useFunctionStore(
        (state) => state.toggleNode
    )

    return (
        <div className="flex w-full min-w-0 flex-col gap-1 p-2">

            {groups.map((library) => {

                const libraryNodeId =
                    getLibraryNodeId(library.libraryId)

                const isLibraryExpanded =

                    isSearching ||

                    expandedNodes.includes(libraryNodeId)

                const functionCount = library.classes.reduce(
                    (total, cls) =>
                        total + cls.functions.length,
                    0
                )

                return (
                    <div
                        key={library.libraryId}
                        className="min-w-0"
                    >

                        {/* Library node */}

                        <button

                            type="button"

                            aria-expanded={isLibraryExpanded}

                            onClick={() =>
                                toggleNode(libraryNodeId)
                            }

                            disabled={isSearching}

                            className="flex h-8 w-full min-w-0
                                       items-center gap-2 rounded-md
                                       px-2 text-left hover:bg-muted"
                        >

                            {isLibraryExpanded ? (

                                <ChevronDown
                                    className="size-3.5 shrink-0
                                               text-muted-foreground"
                                />

                            ) : (

                                <ChevronRight
                                    className="size-3.5 shrink-0
                                               text-muted-foreground"
                                />
                            )}

                            <Package
                                className="size-4 shrink-0 text-primary"
                            />

                            <span
                                className="min-w-0 flex-1
                                           truncate text-xs font-medium"
                                title={library.libraryName}
                            >

                                {library.libraryName}

                            </span>

                            <span
                                className="shrink-0 text-[10px]
                                           text-muted-foreground"
                            >

                                {functionCount}

                            </span>

                        </button>

                        {isLibraryExpanded && (

                            <div
                                className="ml-3 min-w-0
                                           border-l border-border pl-2"
                            >

                                {library.classes.length === 0 && (

                                    <p
                                        className="px-2 py-3 text-[11px]
                                                   text-muted-foreground"
                                    >

                                        No functions discovered

                                    </p>
                                )}

                                {library.classes.map((cls) => {

                                    const classNodeId =
                                        getClassNodeId(
                                            library.libraryId,
                                            cls.className
                                        )

                                    const isClassExpanded =

                                        isSearching ||

                                        expandedNodes.includes(
                                            classNodeId
                                        )

                                    const simpleClassName =
                                        cls.className.split(".").pop()

                                    return (
                                        <div
                                            key={classNodeId}
                                            className="min-w-0"
                                        >

                                            {/* Class node */}

                                            <button

                                                type="button"

                                                aria-expanded={
                                                    isClassExpanded
                                                }

                                                onClick={() =>
                                                    toggleNode(classNodeId)
                                                }

                                                disabled={isSearching}

                                                className="flex h-8 w-full
                                                           min-w-0 items-center
                                                           gap-2 rounded-md px-2
                                                           text-left hover:bg-muted"
                                            >

                                                {isClassExpanded ? (

                                                    <ChevronDown
                                                        className="size-3.5 shrink-0
                                                                   text-muted-foreground"
                                                    />

                                                ) : (

                                                    <ChevronRight
                                                        className="size-3.5 shrink-0
                                                                   text-muted-foreground"
                                                    />
                                                )}

                                                <Box
                                                    className="size-4 shrink-0
                                                               text-warning"
                                                />

                                                <span
                                                    className="min-w-0 flex-1
                                                               truncate text-xs"
                                                    title={cls.className}
                                                >

                                                    {simpleClassName}

                                                </span>

                                                <span
                                                    className="shrink-0 text-[10px]
                                                               text-muted-foreground"
                                                >

                                                    {cls.functions.length}

                                                </span>

                                            </button>

                                            {isClassExpanded && (

                                                <div
                                                    className="ml-3 min-w-0
                                                               border-l border-border pl-1"
                                                >

                                                    {cls.functions.map((fn) => (

                                                        <FunctionItem

                                                            key={fn.id}

                                                            fn={fn}

                                                            onInsertError={
                                                                onInsertError
                                                            }
                                                        />

                                                    ))}

                                                </div>
                                            )}

                                        </div>
                                    )
                                })}

                            </div>
                        )}

                    </div>
                )
            })}

        </div>
    )
}