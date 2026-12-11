import {

    List,

    CircleX,

    TriangleAlert,

    Info,

    Search,

    X,

} from "lucide-react"

import type { LucideIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

import { cn } from "@/lib/utils"

import { useDiagnosticStore } from "@/stores/diagnosticStore"

import type {

    Diagnostic,

    DiagnosticFilter,

} from "@/types/diagnostic"

import {
    getDiagnosticCounts,
} from "../utils/diagnosticUtils"


interface FilterItem {

    id: DiagnosticFilter

    label: string

    icon: LucideIcon

    color: string
}


const filters: FilterItem[] = [

    {
        id: "all",
        label: "All",
        icon: List,
        color: "text-muted-foreground",
    },

    {
        id: "error",
        label: "Errors",
        icon: CircleX,
        color: "text-error",
    },

    {
        id: "warning",
        label: "Warnings",
        icon: TriangleAlert,
        color: "text-warning",
    },

    {
        id: "info",
        label: "Info",
        icon: Info,
        color: "text-info",
    },
]


interface DiagnosticToolbarProps {

    diagnostics: Diagnostic[]

    disabled: boolean
}


export function DiagnosticToolbar({

    diagnostics,

    disabled,

}: DiagnosticToolbarProps) {

    const severityFilter = useDiagnosticStore(
        (state) => state.severityFilter
    )

    const setSeverityFilter = useDiagnosticStore(
        (state) => state.setSeverityFilter
    )

    const searchQuery = useDiagnosticStore(
        (state) => state.searchQuery
    )

    const setSearchQuery = useDiagnosticStore(
        (state) => state.setSearchQuery
    )

    const counts =
        getDiagnosticCounts(diagnostics)

    return (

        <div className="flex shrink-0 flex-wrap items-center
                        gap-2 border-b bg-panel p-2">

            {/* Severity filters */}

            <div className="flex flex-wrap items-center gap-1">

                {filters.map((filter) => {

                    const Icon = filter.icon

                    const isActive =
                        severityFilter === filter.id

                    return (

                        <Button

                            key={filter.id}

                            variant="ghost"

                            size="sm"

                            disabled={disabled}

                            aria-pressed={isActive}

                            onClick={() =>
                                setSeverityFilter(filter.id)
                            }

                            className={cn(

                                "h-7 gap-1.5 px-2 text-xs",

                                filter.color,

                                isActive && "bg-selection"
                            )}
                        >

                            <Icon className="size-3.5" />

                            {filter.label}

                            <span
                                className="ml-0.5
                                           tabular-nums"
                            >

                                {counts[filter.id]}

                            </span>

                        </Button>
                    )
                })}

            </div>

            <div className="flex-1" />

            {/* Search */}

            <div className="flex h-7 min-w-32 items-center
                            gap-2 rounded-md border
                            bg-workspace px-2">

                <Search
                    className="size-3.5 shrink-0
                               text-muted-foreground"
                />

                <input

                    type="text"

                    aria-label="Filter diagnostics"

                    value={searchQuery}

                    disabled={disabled}

                    onChange={(event) =>
                        setSearchQuery(event.target.value)
                    }

                    placeholder="Filter diagnostics..."

                    className="w-full min-w-0 bg-transparent
                               text-xs outline-none
                               placeholder:text-muted-foreground
                               disabled:opacity-50"
                />

                {searchQuery && (

                    <Button

                        variant="ghost"

                        size="icon-xs"

                        aria-label="Clear diagnostic search"

                        onClick={() => setSearchQuery("")}
                    >

                        <X className="size-3" />

                    </Button>
                )}

            </div>

        </div>
    )
}