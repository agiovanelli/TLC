import { Variable, LogIn, Repeat, Lock, Pencil } from "lucide-react"

import { AnalysisTable, type AnalysisColumn } from "@/components/analysis/AnalysisTable"

import { SourceLocationButton } from "@/components/analysis/SourceLocationButton"

import { cn } from "@/lib/utils"

import { SYMBOL_KIND_LABELS, SYMBOL_TYPE_COLORS } from "../utils/symbolUtils"

import type { SymbolDescriptor } from "@/types/symbol"

const symbolIcons = {
    variable: Variable,
    input: LogIn,
    "loop-index": Repeat,
}

const columns: AnalysisColumn<SymbolDescriptor>[] = [
    {
        id: "name",
        header: "Name",
        headerClassName: "w-36",
        render: (symbol) => {
            const Icon = symbolIcons[symbol.kind]

            return (
                <div className="flex min-w-0 items-center gap-2">
                    <Icon className="size-3.5 shrink-0 text-primary" />

                    <span title={symbol.name} className="truncate font-mono font-medium">
                        {symbol.name}
                    </span>
                </div>
            )
        },
    },
    {
        id: "type",
        header: "Type",
        headerClassName: "w-28",
        render: (symbol) => (
            <span
                className={cn("font-mono text-[11px] font-medium", SYMBOL_TYPE_COLORS[symbol.type])}
            >
                {symbol.type}
            </span>
        ),
    },
    {
        id: "kind",
        header: "Kind",
        headerClassName: "w-28",
        cellClassName: "text-muted-foreground",
        render: (symbol) => SYMBOL_KIND_LABELS[symbol.kind],
    },
    {
        id: "scope",
        header: "Scope",
        render: (symbol) => (
            <span title={symbol.scopeName} className="block truncate text-muted-foreground">
                {symbol.scopeName}
            </span>
        ),
    },
    {
        id: "mutable",
        header: "Mutable",
        headerClassName: "w-24",
        render: (symbol) => (
            <div className="flex items-center gap-1.5">
                {symbol.mutable ? (
                    <Pencil className="size-3 shrink-0 text-success" />
                ) : (
                    <Lock className="size-3 shrink-0 text-muted-foreground" />
                )}

                <span className="text-[11px] text-muted-foreground">
                    {symbol.mutable ? "Yes" : "No"}
                </span>
            </div>
        ),
    },
    {
        id: "nullable",
        header: "Nullable",
        headerClassName: "w-24",
        render: (symbol) => (
            <span
                className={cn(
                    "text-[11px]",
                    symbol.nullable === true ? "text-warning" : "text-muted-foreground",
                )}
            >
                {symbol.nullable === null ? "Unknown" : symbol.nullable ? "Yes" : "No"}
            </span>
        ),
    },
    {
        id: "declaration",
        header: "Declaration",
        headerClassName: "w-24",
        render: (symbol) => (
            <SourceLocationButton
                range={symbol.declaration}
                label={`Go to declaration of ${symbol.name}`}
            />
        ),
    },
]

interface SymbolTableProps {
    symbols: SymbolDescriptor[]
}

export function SymbolTable({ symbols }: SymbolTableProps) {
    return (
        <AnalysisTable<SymbolDescriptor>
            items={symbols}
            columns={columns}
            getRowKey={(symbol) => symbol.id}
            getSourceRange={(symbol) => symbol.declaration}
            className="min-w-180 table-fixed"
        />
    )
}
