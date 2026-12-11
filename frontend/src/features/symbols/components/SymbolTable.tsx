import {

    Variable,

    LogIn,

    Repeat,

    Lock,

    Pencil,

    ArrowUpRight,

} from "lucide-react"

import { cn } from "@/lib/utils"

import {
    revealSourceRange,
} from "@/services/editorService"

import {

    SYMBOL_KIND_LABELS,

    SYMBOL_TYPE_COLORS,

} from "../utils/symbolUtils"

import type {
    SymbolDescriptor,
} from "@/types/symbol"


const symbolIcons = {

    variable: Variable,

    input: LogIn,

    "loop-index": Repeat,
}


interface SymbolTableProps {

    symbols: SymbolDescriptor[]
}

export function SymbolTable({

    symbols,

}: SymbolTableProps) {

    function handleNavigate(
        symbol: SymbolDescriptor
    ) {

        if (symbol.declaration) {

            revealSourceRange(
                symbol.declaration
            )
        }
    }

    return (

        <div className="min-h-0 min-w-0 flex-1 overflow-auto">

            <table className="w-full min-w-180
                              table-fixed border-collapse
                              text-left text-xs">

                {/* Table header */}

                <thead className="sticky top-0 z-10
                                  bg-panel text-muted-foreground">

                    <tr className="border-b">

                        <th className="w-36 px-3 py-2 font-medium">

                            Name

                        </th>

                        <th className="w-28 px-3 py-2 font-medium">

                            Type

                        </th>

                        <th className="w-28 px-3 py-2 font-medium">

                            Kind

                        </th>

                        <th className="px-3 py-2 font-medium">

                            Scope

                        </th>

                        <th className="w-24 px-3 py-2 font-medium">

                            Mutable

                        </th>

                        <th className="w-24 px-3 py-2 font-medium">

                            Nullable

                        </th>

                        <th className="w-24 px-3 py-2 font-medium">

                            Declaration

                        </th>

                    </tr>

                </thead>

                {/* Symbol rows */}

                <tbody>

                    {symbols.map((symbol) => {

                        const Icon =
                            symbolIcons[symbol.kind]

                        const position =
                            symbol.declaration?.start

                        return (

                            <tr

                                key={symbol.id}

                                onClick={() =>
                                    handleNavigate(symbol)
                                }

                                className={cn(

                                    "border-b border-border/50",

                                    "transition-colors hover:bg-muted/70",

                                    symbol.declaration &&
                                        "cursor-pointer"
                                )}
                            >

                                {/* Name */}

                                <td className="px-3 py-2">

                                    <div className="flex min-w-0
                                                    items-center gap-2">

                                        <Icon className="size-3.5
                                                         shrink-0
                                                         text-primary" />

                                        <span

                                            title={symbol.name}

                                            className="truncate font-mono
                                                       font-medium"
                                        >

                                            {symbol.name}

                                        </span>

                                    </div>

                                </td>

                                {/* Type */}

                                <td className="px-3 py-2">

                                    <span

                                        className={cn(

                                            "font-mono text-[11px] font-medium",

                                            SYMBOL_TYPE_COLORS[symbol.type]
                                        )}
                                    >

                                        {symbol.type}

                                    </span>

                                </td>

                                {/* Kind */}

                                <td className="px-3 py-2
                                               text-muted-foreground">

                                    {SYMBOL_KIND_LABELS[symbol.kind]}

                                </td>

                                {/* Scope */}

                                <td className="px-3 py-2">

                                    <span

                                        title={symbol.scopeName}

                                        className="block truncate
                                                   text-muted-foreground"
                                    >

                                        {symbol.scopeName}

                                    </span>

                                </td>

                                {/* Mutability */}

                                <td className="px-3 py-2">

                                    <div className="flex items-center
                                                    gap-1.5">

                                        {symbol.mutable ? (

                                            <Pencil className="size-3
                                                               shrink-0
                                                               text-success" />

                                        ) : (

                                            <Lock className="size-3
                                                             shrink-0
                                                             text-muted-foreground" />
                                        )}

                                        <span className="text-[11px]
                                                         text-muted-foreground">

                                            {symbol.mutable ? "Yes" : "No"}

                                        </span>

                                    </div>

                                </td>

                                {/* Nullability */}

                                <td className="px-3 py-2">

                                    <span

                                        className={cn(

                                            "text-[11px]",

                                            symbol.nullable === true

                                                ? "text-warning"

                                                : "text-muted-foreground"
                                        )}
                                    >

                                        {symbol.nullable === null

                                            ? "Unknown"

                                            : symbol.nullable

                                                ? "Yes"

                                                : "No"}

                                    </span>

                                </td>

                                {/* Declaration */}

                                <td className="px-3 py-2">

                                    {position ? (

                                        <button

                                            type="button"

                                            aria-label={
                                                `Go to declaration of ${symbol.name}`
                                            }

                                            onClick={(event) => {

                                                event.stopPropagation()

                                                handleNavigate(symbol)
                                            }}

                                            className="flex items-center
                                                       gap-1 font-mono
                                                       text-primary
                                                       hover:underline"
                                        >

                                            {position.line}:

                                            {position.column}

                                            <ArrowUpRight
                                                className="size-3 shrink-0"
                                            />

                                        </button>

                                    ) : (

                                        <span className="text-muted-foreground">

                                            —

                                        </span>
                                    )}

                                </td>

                            </tr>
                        )
                    })}

                </tbody>

            </table>

        </div>
    )
}