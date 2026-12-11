import { Table2, RotateCcw } from "lucide-react"

import { IconButton } from "@/components/common/IconButton"
import { SearchInput } from "@/components/common/SearchInput"

import { useSymbolStore } from "@/stores/symbolStore"

import { getSymbolCounts, getSymbolScopes } from "../utils/symbolUtils"

import type { SymbolDescriptor, SymbolKindFilter } from "@/types/symbol"

interface SymbolToolbarProps {
    symbols: SymbolDescriptor[]
    disabled: boolean
}

export function SymbolToolbar({ symbols, disabled }: SymbolToolbarProps) {
    const searchQuery = useSymbolStore((state) => state.searchQuery)

    const setSearchQuery = useSymbolStore((state) => state.setSearchQuery)

    const kindFilter = useSymbolStore((state) => state.kindFilter)

    const setKindFilter = useSymbolStore((state) => state.setKindFilter)

    const scopeFilter = useSymbolStore((state) => state.scopeFilter)

    const setScopeFilter = useSymbolStore((state) => state.setScopeFilter)

    const resetFilters = useSymbolStore((state) => state.resetFilters)

    const counts = getSymbolCounts(symbols)
    const scopes = getSymbolScopes(symbols)

    const effectiveScope = scopes.some((scope) => scope.id === scopeFilter) ? scopeFilter : null

    const hasFilters = searchQuery.length > 0 || kindFilter !== "all" || effectiveScope !== null

    const selectClassName =
        "h-7 max-w-36 rounded-md border bg-workspace " +
        "px-2 text-xs outline-none focus:border-ring " +
        "disabled:opacity-50"

    return (
        <div className="flex shrink-0 flex-wrap items-center gap-2 border-b bg-panel p-2">
            <div className="flex items-center gap-2 px-2 text-xs text-muted-foreground">
                <Table2 className="size-4 text-primary" />

                <span className="tabular-nums">{disabled ? "—" : counts.total} symbols</span>
            </div>

            <div className="h-4 w-px bg-border" />

            <select
                aria-label="Filter by symbol kind"
                value={kindFilter}
                disabled={disabled}
                onChange={(event) => setKindFilter(event.target.value as SymbolKindFilter)}
                className={selectClassName}
            >
                <option value="all">All kinds</option>

                <option value="variable">Variables ({counts.variables})</option>

                <option value="input">Inputs ({counts.inputs})</option>

                <option value="loop-index">Loop indices ({counts.loopIndices})</option>
            </select>

            <select
                aria-label="Filter by scope"
                value={effectiveScope ?? ""}
                disabled={disabled}
                onChange={(event) => setScopeFilter(event.target.value || null)}
                className={selectClassName}
            >
                <option value="">All scopes</option>

                {scopes.map((scope) => (
                    <option key={scope.id} value={scope.id}>
                        {scope.name}
                    </option>
                ))}
            </select>

            <IconButton
                icon={RotateCcw}
                label="Reset symbol filters"
                tooltip="Reset filters"
                disabled={disabled || !hasFilters}
                onClick={resetFilters}
            />

            <div className="flex-1" />

            <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search symbols..."
                label="Search symbols"
                disabled={disabled}
                className="min-w-32"
            />
        </div>
    )
}
