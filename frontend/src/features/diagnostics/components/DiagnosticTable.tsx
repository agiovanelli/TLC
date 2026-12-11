import {

    CircleX,

    TriangleAlert,

    Info,

    ArrowUpRight,

} from "lucide-react"

import { cn } from "@/lib/utils"

import { revealSourceRange } from "@/services/editorService"

import {

    PHASE_LABELS,

} from "../utils/diagnosticUtils"

import type {

    Diagnostic,

} from "@/types/diagnostic"


const severityStyles = {

    error: {

        icon: CircleX,

        color: "text-error",
    },

    warning: {

        icon: TriangleAlert,

        color: "text-warning",
    },

    info: {

        icon: Info,

        color: "text-info",
    },
}


interface DiagnosticTableProps {

    diagnostics: Diagnostic[]
}


export function DiagnosticTable({

    diagnostics,

}: DiagnosticTableProps) {

    function handleNavigate(
        diagnostic: Diagnostic
    ) {

        if (diagnostic.range) {

            revealSourceRange(
                diagnostic.range
            )
        }
    }

    return (

        <div className="min-h-0 min-w-0 flex-1 overflow-auto">

            <table className="w-full min-w-100
                              border-collapse text-left text-xs">

                <thead className="sticky top-0 z-10
                                  bg-panel text-muted-foreground">

                    <tr className="border-b">

                        <th className="w-24 px-3 py-2
                                       font-medium">

                            Code

                        </th>

                        <th className="px-3 py-2 font-medium">

                            Message

                        </th>

                        <th className="w-32 px-3 py-2
                                       font-medium">

                            Phase

                        </th>

                        <th className="w-24 px-3 py-2
                                       font-medium">

                            Position

                        </th>

                    </tr>

                </thead>

                <tbody>

                    {diagnostics.map((diagnostic) => {

                        const style =
                            severityStyles[diagnostic.severity]

                        const Icon = style.icon

                        const position =
                            diagnostic.range?.start

                        return (

                            <tr

                                key={diagnostic.id}

                                onClick={() =>
                                    handleNavigate(diagnostic)
                                }

                                className={cn(

                                    "border-b border-border/50",
                                    "transition-colors hover:bg-muted/70",

                                    diagnostic.range &&
                                        "cursor-pointer"
                                )}
                            >

                                {/* Code and severity */}

                                <td className="px-3 py-2
                                               align-top">

                                    <div className="flex items-center
                                                    gap-2">

                                        <Icon

                                            aria-label={
                                                diagnostic.severity
                                            }

                                            className={cn(

                                                "size-3.5 shrink-0",

                                                style.color
                                            )}
                                        />

                                        <span className="font-mono
                                                         text-muted-foreground">

                                            {diagnostic.code}

                                        </span>

                                    </div>

                                </td>

                                {/* Message */}

                                <td className="px-3 py-2
                                               align-top">

                                    <span className="break-words">

                                        {diagnostic.message}

                                    </span>

                                </td>

                                {/* Compiler phase */}

                                <td className="px-3 py-2
                                               align-top
                                               text-muted-foreground">

                                    {PHASE_LABELS[diagnostic.phase]}

                                </td>

                                {/* Source position */}

                                <td className="px-3 py-2 align-top">

                                    {position ? (

                                        <button

                                            type="button"

                                            aria-label={
                                                `Go to line ${position.line}, column ${position.column}`
                                            }

                                            onClick={(event) => {

                                                event.stopPropagation()

                                                handleNavigate(
                                                    diagnostic
                                                )
                                            }}

                                            className="flex items-center
                                                       gap-1 font-mono
                                                       text-primary
                                                       hover:underline"
                                        >

                                            {position.line}:

                                            {position.column}

                                            <ArrowUpRight
                                                className="size-3"
                                            />

                                        </button>

                                    ) : (

                                        <span
                                            className="text-muted-foreground"
                                        >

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