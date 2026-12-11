import {
    Braces,
    Plus,
    X,
    Copy,
    Check,
    CircleAlert,
} from "lucide-react"

import { useState } from "react"

import { Button } from "@/components/ui/button"

import { useDocumentStore } from "@/stores/documentStore"
import { useFunctionStore } from "@/stores/functionStore"

import { insertTextAtCursor } from "@/services/editorService"

import { createCallTemplate } from "../utils/functionUtils"

import type { FunctionDescriptor } from "@/types/function"

interface FunctionDetailsProps {

    fn: FunctionDescriptor

    onInsertError: () => void
}

export function FunctionDetails({
    fn,
    onInsertError,
}: FunctionDetailsProps) {

    const [copied, setCopied] = useState(false)

    const [copyError, setCopyError] = useState(false)

    const activeDocumentId = useDocumentStore(
        (state) => state.activeDocumentId
    )

    const setSelectedFunction = useFunctionStore(
        (state) => state.setSelectedFunction
    )

    const callTemplate = createCallTemplate(fn)

    async function handleCopy() {

        try {

            await navigator.clipboard.writeText(
                callTemplate
            )

            setCopied(true)

            setCopyError(false)

        } catch {

            setCopied(false)

            setCopyError(true)
        }
    }

    function handleInsert() {

        const success =
            insertTextAtCursor(callTemplate)

        if (!success) {
            onInsertError()
        }
    }

    return (
        <section className="w-full min-w-0 border-t bg-panel">

            {/* Header */}

            <header
                className="flex h-9 items-center
                           justify-between border-b px-3"
            >

                <span
                    className="text-[11px] font-semibold
                               uppercase tracking-wide
                               text-muted-foreground"
                >

                    Function details

                </span>

                <Button

                    variant="ghost"

                    size="icon-xs"

                    aria-label="Close function details"

                    onClick={() =>
                        setSelectedFunction(null)
                    }
                >

                    <X className="size-3.5" />

                </Button>

            </header>

            <div className="space-y-4 p-3">

                {/* Function identity */}

                <div className="space-y-2">

                    <div className="flex items-center gap-2">

                        <Braces
                            className="size-5 shrink-0
                                       text-violet-400"
                        />

                        <p className="min-w-0 break-all
                                      text-sm font-semibold">

                            {fn.name}

                        </p>

                    </div>

                    <p
                        className="break-all font-mono text-[11px]
                                   text-muted-foreground"
                    >

                        {fn.className}

                    </p>

                    <p className="font-mono text-[10px]
                                  text-violet-400">

                        public static

                    </p>

                </div>

                {/* Return type */}

                <div className="space-y-2 rounded-md border
                                bg-workspace p-3">

                    <p
                        className="text-[10px] font-medium
                                   uppercase text-muted-foreground"
                    >

                        Return type

                    </p>

                    <div className="flex flex-wrap items-center
                                    justify-between gap-2">

                        <span className="text-xs font-medium text-info">

                            {fn.returnType}

                        </span>

                        <span
                            className="break-all font-mono text-[11px]
                                       text-muted-foreground"
                        >

                            {fn.javaReturnType}

                        </span>

                    </div>

                    {fn.returnType !== "VOID" && (

                        <p className="text-[10px] text-muted-foreground">

                            {fn.returnNullable
                                ? "Nullable"
                                : "Non-nullable"}

                        </p>
                    )}

                </div>

                {/* Parameters */}

                <div className="space-y-3 rounded-md border
                                bg-workspace p-3">

                    <p
                        className="text-[10px] font-medium uppercase
                                   text-muted-foreground"
                    >

                        Parameters ({fn.parameters.length})

                    </p>

                    {fn.parameters.length === 0 ? (

                        <p className="text-xs text-muted-foreground">

                            No parameters required

                        </p>

                    ) : (

                        fn.parameters.map((parameter, index) => (

                            <div
                                key={index}
                                className="min-w-0 space-y-1
                                           border-b pb-2 last:border-0
                                           last:pb-0"
                            >

                                <div
                                    className="flex flex-wrap
                                               items-center justify-between
                                               gap-1"
                                >

                                    <span className="break-all text-xs">

                                        {parameter.name}

                                    </span>

                                    <span className="text-[11px] text-info">

                                        {parameter.languageType}

                                    </span>

                                </div>

                                <div
                                    className="flex flex-wrap
                                               justify-between gap-1
                                               text-[10px]
                                               text-muted-foreground"
                                >

                                    <span className="break-all font-mono">

                                        {parameter.javaType}

                                    </span>

                                    <span>

                                        {parameter.nullable
                                            ? "Nullable"
                                            : "Non-nullable"}

                                    </span>

                                </div>

                            </div>

                        ))
                    )}

                </div>

                {/* CALL template */}

                <div className="space-y-2">

                    <div className="flex items-center justify-between">

                        <p
                            className="text-[10px] font-medium
                                       uppercase text-muted-foreground"
                        >

                            Call template

                        </p>

                        <Button

                            variant="ghost"

                            size="icon-xs"

                            aria-label={
                                copied ? "Copied" : "Copy call template"
                            }

                            onClick={handleCopy}
                        >

                            {copied ? (

                                <Check
                                    className="size-3.5 text-success"
                                />

                            ) : (

                                <Copy className="size-3.5" />
                            )}

                        </Button>

                    </div>

                    <pre
                        className="whitespace-pre-wrap break-all
                                   rounded-md border bg-workspace
                                   p-3 font-mono text-xs"
                    >

                        {callTemplate}

                    </pre>

                    {copyError && (

                        <p
                            role="alert"
                            className="flex items-center gap-1
                                       text-[11px] text-error"
                        >

                            <CircleAlert className="size-3 shrink-0" />

                            Unable to copy the template.

                        </p>
                    )}

                    <Button

                        className="w-full"

                        size="sm"

                        disabled={!activeDocumentId}

                        onClick={handleInsert}
                    >

                        <Plus className="size-3.5" />

                        Insert into editor

                    </Button>

                    {!activeDocumentId && (

                        <p
                            className="text-center text-[10px]
                                       text-muted-foreground"
                        >

                            Open a document to insert this call.

                        </p>
                    )}

                </div>

            </div>

        </section>
    )
}