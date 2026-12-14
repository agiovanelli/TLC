import { AnalysisTable, type AnalysisColumn } from "@/components/analysis/AnalysisTable"

import { SourceLocationButton } from "@/components/analysis/SourceLocationButton"

import { cn } from "@/lib/utils"

import { DEFAULT_CHANNEL, formatLexeme, getChannelLabel } from "../utils/tokenUtils"

import type { LexerToken } from "@/types/token"

function isHiddenToken(token: LexerToken): boolean {
    return token.channel !== DEFAULT_CHANNEL
}

const columns: AnalysisColumn<LexerToken>[] = [
    {
        id: "index",
        header: "#",
        headerClassName: "w-12",
        cellClassName: "text-muted-foreground tabular-nums",
        render: (token) => token.index,
    },
    {
        id: "type",
        header: "Type",
        headerClassName: "w-36",
        render: (token) => (
            <span
                title={token.typeName}
                className={cn(
                    "block truncate font-mono text-[11px] font-medium",
                    isHiddenToken(token) ? "text-muted-foreground" : "text-primary",
                )}
            >
                {token.typeName}
            </span>
        ),
    },
    {
        id: "lexeme",
        header: "Lexeme",
        render: (token) => {
            const lexeme = formatLexeme(token.lexeme)

            return (
                <span
                    title={lexeme}
                    className={cn(
                        "block truncate font-mono",
                        isHiddenToken(token) && "text-muted-foreground",
                    )}
                >
                    {lexeme}
                </span>
            )
        },
    },
    {
        id: "type-id",
        header: "Type ID",
        headerClassName: "w-20",
        cellClassName: "text-muted-foreground tabular-nums",
        render: (token) => token.typeId,
    },
    {
        id: "position",
        header: "Position",
        headerClassName: "w-24",
        render: (token) => <SourceLocationButton range={token.range} />,
    },
    {
        id: "channel",
        header: "Channel",
        headerClassName: "w-24",
        render: (token) => (
            <span
                title={`Channel ${token.channel}`}
                className={cn(
                    "text-[10px]",
                    isHiddenToken(token) ? "text-muted-foreground" : "text-foreground",
                )}
            >
                {getChannelLabel(token.channel)}
            </span>
        ),
    },
]

interface TokenTableProps {
    tokens: LexerToken[]
}

export function TokenTable({ tokens }: TokenTableProps) {
    return (
        <AnalysisTable<LexerToken>
            items={tokens}
            columns={columns}
            getRowKey={(token) => token.index}
            getSourceRange={(token) => token.range}
            getRowClassName={(token) => (isHiddenToken(token) ? "bg-muted/20" : undefined)}
            className="min-w-140 table-fixed"
        />
    )
}
