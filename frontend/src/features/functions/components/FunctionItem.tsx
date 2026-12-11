import {
    Braces,
    Plus,
} from "lucide-react"

import { Button } from "@/components/ui/button"

import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip"

import { cn } from "@/lib/utils"

import { useFunctionStore } from "@/stores/functionStore"
import { useDocumentStore } from "@/stores/documentStore"

import { insertTextAtCursor } from "@/services/editorService"

import { createCallTemplate } from "../utils/functionUtils"

import type { FunctionDescriptor } from "@/types/function"

interface FunctionItemProps {

    fn: FunctionDescriptor

    onInsertError: () => void
}

export function FunctionItem({
    fn,
    onInsertError,
}: FunctionItemProps) {

    const selectedFunctionId = useFunctionStore(
        (state) => state.selectedFunctionId
    )

    const setSelectedFunction = useFunctionStore(
        (state) => state.setSelectedFunction
    )

    const activeDocumentId = useDocumentStore(
        (state) => state.activeDocumentId
    )

    const isSelected =
        selectedFunctionId === fn.id

    const parameters = fn.parameters
        .map((parameter) => parameter.languageType)
        .join(", ")

    function handleInsert() {

        const success = insertTextAtCursor(
            createCallTemplate(fn)
        )

        if (!success) {
            onInsertError()
        }
    }

    return (
        <div
            className={cn(

                "group flex min-w-0 items-center",
                "gap-2 rounded-md p-2",

                isSelected

                    ? "bg-selection text-selection-foreground"

                    : "hover:bg-muted"
            )}
        >

            <button

                type="button"

                aria-pressed={isSelected}

                onClick={() =>
                    setSelectedFunction(fn.id)
                }

                className="flex min-w-0 flex-1 items-start
                           gap-2 text-left"
            >

                <Braces
                    className="mt-0.5 size-4 shrink-0
                               text-violet-400"
                />

                <div className="min-w-0 flex-1 space-y-0.5">

                    <p
                        className="truncate text-xs font-medium"
                        title={fn.name}
                    >
                        {fn.name}
                    </p>

                    <p
                        className="truncate font-mono text-[10px]
                                   text-muted-foreground"
                        title={`(${parameters})`}
                    >
                        ({parameters})
                    </p>

                    <p className="text-[10px] text-info">

                        → {fn.returnType}

                    </p>

                </div>

            </button>

            <Tooltip>

                <TooltipTrigger asChild>

                    <span className="shrink-0">

                        <Button

                            variant="ghost"

                            size="icon-xs"

                            aria-label={`Insert call to ${fn.name}`}

                            disabled={!activeDocumentId}

                            onClick={handleInsert}
                        >

                            <Plus className="size-3.5" />

                        </Button>

                    </span>

                </TooltipTrigger>

                <TooltipContent side="right">

                    {activeDocumentId
                        ? "Insert CALL"
                        : "Open a document first"}

                </TooltipContent>

            </Tooltip>

        </div>
    )
}