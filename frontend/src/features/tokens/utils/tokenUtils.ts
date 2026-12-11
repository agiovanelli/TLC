import type {
    LexerToken,
    TokenReport,
} from "@/types/token"


export const DEFAULT_CHANNEL = 0

export const HIDDEN_CHANNEL = 99

export const EMPTY_TOKENS: LexerToken[] = []


// --------------------------------------------
// Current report
// --------------------------------------------

export function getCurrentTokens(

    report: TokenReport | undefined,

    content: string

): LexerToken[] {

    if (
        !report ||
        report.sourceContent !== content
    ) {

        return EMPTY_TOKENS
    }

    return report.tokens
}


// --------------------------------------------
// Channel label
// --------------------------------------------

export function getChannelLabel(
    channel: number
): string {

    switch (channel) {

        case DEFAULT_CHANNEL:

            return "Default"

        case HIDDEN_CHANNEL:

            return "Hidden"

        default:

            return `Channel ${channel}`
    }
}


// --------------------------------------------
// Token counters
// --------------------------------------------

export function getTokenCounts(
    tokens: LexerToken[]
) {

    const defaultCount = tokens.filter(
        (token) =>
            token.channel === DEFAULT_CHANNEL
    ).length

    return {

        total: tokens.length,

        default: defaultCount,

        hidden: tokens.length - defaultCount,
    }
}


// --------------------------------------------
// Visible lexeme
// --------------------------------------------

export function formatLexeme(
    lexeme: string
): string {

    return lexeme

        .replace(/\\/g, "\\\\")

        .replace(/\r/g, "\\r")

        .replace(/\n/g, "\\n")

        .replace(/\t/g, "\\t")

        .replace(/ /g, "·")
}


// --------------------------------------------
// Search and filter
// --------------------------------------------

export function filterTokens(

    tokens: LexerToken[],

    query: string,

    showHiddenTokens: boolean

): LexerToken[] {

    const normalizedQuery =
        query.trim().toLowerCase()

    return tokens.filter((token) => {

        if (
            !showHiddenTokens &&
            token.channel !== DEFAULT_CHANNEL
        ) {

            return false
        }

        const position = token.range

            ? `${token.range.start.line}:${token.range.start.column}`

            : ""

        const searchableText = [

            token.index,

            token.typeId,

            token.typeName,

            token.lexeme,

            formatLexeme(token.lexeme),

            getChannelLabel(token.channel),

            position,

        ].join(" ").toLowerCase()

        return searchableText.includes(
            normalizedQuery
        )
    })
}