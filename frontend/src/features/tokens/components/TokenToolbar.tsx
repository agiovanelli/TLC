import {
    List,
    Eye,
    EyeOff,
    Search,
    X,
} from "lucide-react"

import { Button } from "@/components/ui/button"

import { cn } from "@/lib/utils"

import { useTokenStore } from "@/stores/tokenStore"

import { getTokenCounts } from "../utils/tokenUtils"

import type { LexerToken } from "@/types/token"

interface TokenToolbarProps {

    tokens: LexerToken[]

    disabled: boolean
}

export function TokenToolbar({

    tokens,

    disabled,

}: TokenToolbarProps) {

    const searchQuery = useTokenStore(
        (state) => state.searchQuery
    )

    const setSearchQuery = useTokenStore(
        (state) => state.setSearchQuery
    )

    const showHiddenTokens = useTokenStore(
        (state) => state.showHiddenTokens
    )

    const setShowHiddenTokens = useTokenStore(
        (state) => state.setShowHiddenTokens
    )

    const counts = getTokenCounts(tokens)

    return (

        <div className="flex shrink-0 flex-wrap items-center
                        gap-2 border-b bg-panel p-2">

            {/* Token count */}

            <div className="flex items-center gap-2 px-2
                            text-xs text-muted-foreground">

                <List className="size-4 text-primary" />

                <span className="tabular-nums">

                    {disabled ? "—" : counts.total} tokens

                </span>

            </div>

            <div className="h-4 w-px bg-border" />

            {/* Hidden tokens */}

            <Button

                variant="ghost"

                size="sm"

                disabled={disabled}

                aria-pressed={showHiddenTokens}

                onClick={() =>
                    setShowHiddenTokens(!showHiddenTokens)
                }

                title="Show tokens outside the default channel"

                className={cn(

                    "h-7 gap-1.5 px-2 text-xs",

                    showHiddenTokens &&
                        "bg-selection text-selection-foreground"
                )}
            >

                {showHiddenTokens ? (

                    <Eye className="size-3.5" />

                ) : (

                    <EyeOff className="size-3.5" />

                )}

                Hidden tokens

                <span className="text-muted-foreground">

                    {disabled ? "—" : counts.hidden}

                </span>

            </Button>

            <div className="flex-1" />

            {/* Search */}

            <div className="flex h-7 min-w-32 items-center
                            gap-2 rounded-md border
                            bg-workspace px-2">

                <Search className="size-3.5 shrink-0
                                   text-muted-foreground" />

                <input

                    type="text"

                    aria-label="Search tokens"

                    value={searchQuery}

                    disabled={disabled}

                    onChange={(event) =>
                        setSearchQuery(event.target.value)
                    }

                    placeholder="Search tokens..."

                    className="w-full min-w-0 bg-transparent
                               text-xs outline-none
                               placeholder:text-muted-foreground
                               disabled:opacity-50"
                />

                {searchQuery && (

                    <Button

                        variant="ghost"

                        size="icon-xs"

                        aria-label="Clear token search"

                        onClick={() => setSearchQuery("")}
                    >

                        <X className="size-3" />

                    </Button>
                )}

            </div>

        </div>
    )
}