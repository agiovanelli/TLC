import {
    Package,
    Trash2,
    Circle,
} from "lucide-react"

import { Button } from "@/components/ui/button"

import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip"

import { formatFileSize } from "@/lib/formatters"

import {
    requestLibraryRemoval,
} from "@/services/libraryService"

import type { JarLibrary } from "@/types/library"

interface LibraryItemProps {

    library: JarLibrary
}

export function LibraryItem({
    library,
}: LibraryItemProps) {

    return (
        <div
            className="group flex min-w-0 items-center
                       gap-3 rounded-md border border-transparent
                       p-2 transition-colors hover:border-border
                       hover:bg-muted"
        >

            <div
                className="flex size-9 shrink-0 items-center
                           justify-center rounded-md bg-primary/10"
            >

                <Package className="size-5 text-primary" />

            </div>

            <div className="min-w-0 flex-1 space-y-1">

                <p
                    className="truncate text-xs font-medium"
                    title={library.name}
                >

                    {library.name}

                </p>

                <p className="text-[11px] text-muted-foreground">

                    {formatFileSize(library.size)}

                </p>

                <div
                    className="flex items-center gap-1.5
                               text-[10px] text-muted-foreground"
                >

                    <Circle className="size-2" />

                    Not analyzed

                </div>

            </div>

            <Tooltip>

                <TooltipTrigger asChild>

                    <Button

                        variant="ghost"

                        size="icon-xs"

                        aria-label={`Remove ${library.name}`}

                        onClick={() =>
                            requestLibraryRemoval(library.id)
                        }

                        className="shrink-0 text-muted-foreground
                                   hover:bg-error/10 hover:text-error"
                    >

                        <Trash2 className="size-3.5" />

                    </Button>

                </TooltipTrigger>

                <TooltipContent side="right">

                    Remove library

                </TooltipContent>

            </Tooltip>

        </div>
    )
}