import { ArrowUpRight } from "lucide-react"

import { cn } from "@/lib/utils"

import { revealSourceRange } from "@/services/editorService"

import {

    DEFAULT_CHANNEL,

    getChannelLabel,

    formatLexeme,

} from "../utils/tokenUtils"

import type { LexerToken } from "@/types/token"

interface TokenTableProps {

    tokens: LexerToken[]
}

export function TokenTable({
    tokens,
}: TokenTableProps) {

    function handleNavigate(token: LexerToken) {

        if (token.range) {

            revealSourceRange(token.range)
        }
    }

    return (

        <div className="min-h-0 min-w-0 flex-1 overflow-auto">

            <table className="w-full min-w-140
                              table-fixed border-collapse
                              text-left text-xs">

                {/* Table header */}

                <thead className="sticky top-0 z-10
                                  bg-panel text-muted-foreground">

                    <tr className="border-b">

                        <th className="w-12 px-3 py-2 font-medium">

                            #

                        </th>

                        <th className="w-36 px-3 py-2 font-medium">

                            Type

                        </th>

                        <th className="px-3 py-2 font-medium">

                            Lexeme

                        </th>

                        <th className="w-20 px-3 py-2 font-medium">

                            Type ID

                        </th>

                        <th className="w-24 px-3 py-2 font-medium">

                            Position

                        </th>

                        <th className="w-24 px-3 py-2 font-medium">

                            Channel

                        </th>

                    </tr>

                </thead>

                {/* Token rows */}

                <tbody>

                    {tokens.map((token) => {

                        const isHidden =
                            token.channel !== DEFAULT_CHANNEL

                        const position =
                            token.range?.start

                        return (

                            <tr

                                key={token.index}

                                onClick={() =>
                                    handleNavigate(token)
                                }

                                className={cn(

                                    "border-b border-border/50",
                                    "transition-colors hover:bg-muted/70",

                                    token.range && "cursor-pointer",

                                    isHidden && "bg-muted/20"
                                )}
                            >

                                {/* Index */}

                                <td className="px-3 py-2
                                               text-muted-foreground
                                               tabular-nums">

                                    {token.index}

                                </td>

                                {/* Symbolic type */}

                                <td className="px-3 py-2">

                                    <span

                                        title={token.typeName}

                                        className={cn(

                                            "block truncate font-mono",
                                            "text-[11px] font-medium",

                                            isHidden

                                                ? "text-muted-foreground"

                                                : "text-primary"
                                        )}
                                    >

                                        {token.typeName}

                                    </span>

                                </td>

                                {/* Original text */}

                                <td className="px-3 py-2">

                                    <span

                                        title={formatLexeme(token.lexeme)}

                                        className={cn(

                                            "block truncate font-mono",

                                            isHidden &&
                                                "text-muted-foreground"
                                        )}
                                    >

                                        {formatLexeme(token.lexeme)}

                                    </span>

                                </td>

                                {/* Numeric token type */}

                                <td className="px-3 py-2
                                               text-muted-foreground
                                               tabular-nums">

                                    {token.typeId}

                                </td>

                                {/* Source position */}

                                <td className="px-3 py-2">

                                    {position ? (

                                        <button

                                            type="button"

                                            aria-label={
                                                `Go to line ${position.line}, column ${position.column}`
                                            }

                                            onClick={(event) => {

                                                event.stopPropagation()

                                                handleNavigate(token)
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

                                {/* Channel */}

                                <td className="px-3 py-2">

                                    <span

                                        title={`Channel ${token.channel}`}

                                        className={cn(

                                            "text-[10px]",

                                            isHidden

                                                ? "text-muted-foreground"

                                                : "text-foreground"
                                        )}
                                    >

                                        {getChannelLabel(token.channel)}

                                    </span>

                                </td>

                            </tr>
                        )
                    })}

                </tbody>

            </table>

        </div>
    )
}